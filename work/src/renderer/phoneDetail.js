import * as T from 'three';
import {bytes64,chunk} from '../assets.js';
import {PhoneUploads} from './phoneUploads.js';
import {mobileScene} from './mobileBlocks.js';

// Finish values are linear contrast and relief in metres. Keep joints,
// aggregate colour, signs and illumination in the authored campus maps.
const finishes=new Map();
function surface(names,scan,contrast,height){
  for(const name of names.split(' '))finishes.set(name,{scan,contrast,height});
}
surface('path court arcade paver plaza hwPaving footbrick laneStone flags setts step driveTile','paving',.25,.00022);
surface('concrete aggregate cast stone brick facing hwClinker ashlar','mineral',.22,.00019);
surface('clad granite terrazzo podiumTile hwTile lbTile shawTile','mineral',.16,.00012);
surface('tile micro soffit ceramic','mineral',.11,.00007);

// One filtered lookup drives colour, roughness and a surface gradient in
// view space. Mipmaps and the distance fade suppress sparkle on turns.
const grain=`
  #include <map_fragment>
  float relief=0.;
  if(grainWeight>0.){
    float fade=1.-smoothstep(3.,10.,length(vViewPosition));
    float detail=texture2D(grainMap,vMapUv*grainFinish.x).r-128./255.;
    relief=detail*8.*grainWeight*fade;
    diffuseColor.rgb*=1.+grainFinish.y*relief;
  }`;
const bump=`
  #include <normal_fragment_maps>
  if(grainWeight>0.){
    vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
    vec3 a=cross(dy,normal),b=cross(normal,dx);
    float det=dot(dx,a);
    vec3 gradient=(a*dFdx(relief)+b*dFdy(relief))*sign(det)/max(abs(det),1.e-9);
    normal=normalize(normal-clamp(grainFinish.z*gradient,vec3(-.18),vec3(.18)));
    roughnessFactor=clamp(roughnessFactor-relief*grainFinish.y*.4,0.,1.);
  }`;

function coat(material,layer,profile){
  const before=material.onBeforeCompile,key=material.customProgramCacheKey();
  // The campus uses metres for UVs, with a different repeat per finish.
  const metres=profile.scan==='paving'?4:3;
  const params=new T.Vector3(1/(metres*material.map.repeat.x),profile.contrast,profile.height);
  material.customProgramCacheKey=()=>key+'-mobile-grain';
  material.onBeforeCompile=(shader,renderer)=>{
    before.call(material,shader,renderer);
    // Exterior models call the original finish's compile hook from their
    // own weathering hook. The two materials can share one shader here.
    if(shader.uniforms.grainMap)return;
    Object.assign(shader.uniforms,{grainMap:layer.map,grainWeight:layer.weight,grainFinish:{value:params}});
    shader.fragmentShader='uniform sampler2D grainMap; uniform float grainWeight; uniform vec3 grainFinish;\n'+
      shader.fragmentShader.replace('#include <map_fragment>',grain).replace('#include <normal_fragment_maps>',bump);
  };
}

function layer(){
  return {map:{value:null},weight:{value:0}};
}

export class PhoneDetail{
  constructor(world){
    this.world=world;
    this.uploads=new PhoneUploads(world);
    const r=world.renderer,gl=r.getContext();
    this.maxSide=Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),r.capabilities.maxTextureSize);
    this.motionScale=1;
    this.layers={paving:layer(),mineral:layer()};
    this.materials=new WeakSet();
    this.anisotropy=Math.max(1,Math.min(8,r.capabilities.getMaxAnisotropy()));
  }
  ratio(){
    return Math.min(devicePixelRatio,this.maxSide/Math.max(innerWidth,innerHeight),
      Math.sqrt(6400000/(innerWidth*innerHeight)));
  }
  attach(root){
    if(!root||this.maxSide<4096)return;
    root.traverse(o=>{
      const m=o.material;
      if(!o.isMesh||o.userData.print||!m?.isMeshStandardMaterial||!m.map||m.transparent||this.materials.has(m))return;
      const profile=finishes.get(m.name);
      if(!profile||m.map.wrapS!==T.RepeatWrapping)return;
      this.materials.add(m);
      coat(m,this.layers[profile.scan],profile);
    });
  }
  prepare(){
    const w=this.world;
    if(this.drop){clearTimeout(this.drop);this.drop=null}
    if(this.request||this.maxSide<4096||w.stopped||!w.ready||w.zone!=='campus')return;
    this.request=new AbortController();
    const {signal}=this.request;
    this.uploads.upload(()=>Promise.all([this.load(signal),this.prepareReflections(signal)]))
      .catch(error=>console.warn('Textures will upload on first draw',error));
  }
  async prepareReflections(signal){
    // The first street reflection sees the Chi Wah floors through the
    // secondary camera layer, even when hidden from the primary camera.
    // Spread those resident images over the route card and approach.
    const w=this.world;
    await new Promise(requestAnimationFrame);
    if(signal.aborted||!w.district)return;
    const maps=new Set();
    for(const set of w.district.userData.commonsMaps?.values()||[])
      for(const t of set)maps.add(t);
    w.district.traverse(o=>{
      const m=o.material;
      if(o.userData.place==='CWLC'&&(m?.name==='frit'||m?.name==='marble'))
        for(const t of [m.map,m.normalMap,m.bumpMap,m.roughnessMap])maps.add(t);
    });
    for(const t of maps){
      if(!t?.image?.width||!t.version)continue;
      w.renderer.initTexture(t);
      await new Promise(requestAnimationFrame);
      if(signal.aborted)return;
    }
    performance.mark('atlas-reflection-maps-ready');
  }
  async load(signal){
    const versions=JSON.parse(document.documentElement.dataset.structures||'{}');
    // Stream the two original 4K layers serially. ASTC avoids a 64 MiB
    // intermediate RGBA bitmap per layer. Keep R8 as the offline path.
    for(const [key,layer] of Object.entries(this.layers)){
      const name='mobile-detail-'+key;
      let bitmap,texture;
      try{
        const data=await mobileScene(name,versions[name],chunk,signal);
        if(data.isCompressedTexture)texture=data;
        else{
          bitmap=await createImageBitmap(new Blob([bytes64(data)],{type:'image/webp'}),{colorSpaceConversion:'none'});
          texture=new T.Texture(bitmap);texture.format=T.RedFormat;
        }
        if(texture.image.width!==4096||texture.image.height!==4096)throw Error('Unexpected surface dimensions');
        await new Promise(requestAnimationFrame);
        if(signal.aborted){texture.dispose();return}
        texture.name=name;
        texture.wrapS=texture.wrapT=T.RepeatWrapping;
        texture.anisotropy=this.anisotropy;
        texture.flipY=false;
        texture.needsUpdate=true;
        this.world.renderer.initTexture(texture);
        layer.map.value=texture;
        layer.start=performance.now();
        this.world.invalidate();
      }catch(error){
        texture?.dispose();
        if(signal.aborted)return;
        console.warn('Using original campus finish for '+key,error);
      }finally{bitmap?.close()}
    }
  }
  update(){
    const w=this.world;
    if(w.zone!=='campus'||!w.ready)return;
    if(w.interiorRoot!==this.interior){
      this.interior=w.interiorRoot;
      this.attach(this.interior);
    }
    // Fly in before requesting more off-campus models. With a route
    // open the stops are more important than the far side of the city.
    w.camera.userData.pauseCity=!!(this.uploads.deferCity(performance.now())||w.inside||w.queuedWalk||w.ease||
      (w.mode==='walk'&&w.camera.near>=.24)||(w.mode==='orbit'&&document.body.dataset.trip&&!w.sharp));
    this.uploads.update();
    const distance=w.controls.getDistance();
    if(w.mode==='walk'||w.inside||distance<40||document.body.dataset.trip){
      this.prepare();
    }else if(distance>65&&this.request&&!this.drop){
      this.drop=setTimeout(()=>this.clear(),12000);
    }
    if(!this.request)return;
    for(const layer of Object.values(this.layers)){
      if(!layer.map.value||layer.weight.value===1)continue;
      layer.weight.value=T.MathUtils.smoothstep(performance.now()-layer.start,0,220);
      if(layer.weight.value<1)w.invalidate();
    }
  }
  clear(){
    clearTimeout(this.drop);this.drop=null;
    this.request?.abort();this.request=null;
    this.world.camera.userData.pauseCity=false;
    this.interior=null;
    for(const layer of Object.values(this.layers)){
      layer.map.value?.dispose();
      layer.map.value=null;layer.weight.value=0;
    }
  }
}

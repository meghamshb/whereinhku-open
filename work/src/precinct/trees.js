import * as T from 'three';
import {SPECIES,speciesAt} from '../species.js';
import {mobileScene} from '../renderer/mobileBlocks.js';
import {leafy} from './leaves.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

// The same normalised, editable objects are used at every camera angle.
// The scan supplies a crown span and height, not a botanical identification.
export async function decodeTrees(raw,version){
  const loader=new GLTFLoader();
  const pack=await mobileScene('crowns',version,()=>null);
  if(pack?.textures?.length===2&&pack.textures.every(t=>t?.isCompressedTexture)){
    // Intercept only the disposable leaf material before Three decodes its
    // embedded WebPs. The bark and all mesh attributes still come from GLB.
    const [map,normalMap]=pack.textures;
    map.colorSpace=T.SRGBColorSpace;
    map.needsUpdate=normalMap.needsUpdate=true;
    loader.register(parser=>({
      name:'AtlasLeaflets',
      loadMaterial(index){
        if(parser.json.materials[index].name==='Leaflets')
          return Promise.resolve(new T.MeshStandardMaterial({map,normalMap}));
      }
    }));
  }
  const {scene}=await loader.parseAsync(raw,'');
  const forms=new Map();
  let bark,foliage,bedding;
  scene.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const {part,form,lod,stems,volumes}=mesh.userData;
    const key=form+'_'+lod;
    if(!forms.has(key))forms.set(key,{});
    const shape=forms.get(key);
    const g=mesh.geometry;
    g.computeBoundingBox();
    if(part==='trunk'){
      if(!stems?.length||!volumes?.length)throw Error('Missing tree sections in '+key);
      g.userData={stems,volumes};
      bark??=mesh.material;
      bark.map.anisotropy=5;
      bark.bumpMap=bark.map;bark.bumpScale=.013;
      shape.trunk=g;
    }else if(part==='leaves'){
      foliage??=leafMaterial(mesh.material.map,mesh.material.normalMap,'crown');
      // Beds and hedges share the sheet but stand still from the root up.
      bedding??=leafMaterial(mesh.material.map,mesh.material.normalMap,'bed');
      shape.leaves=g;
      const size=g.boundingBox.getSize(new T.Vector3());
      shape.width=(size.x+size.z)*.5;
      shape.height=g.boundingBox.max.y;
    }
  });
  for(const form of ['court',...Object.keys(SPECIES)]){
    for(const lod of ['walk','distance']){
      const item=forms.get(form+'_'+lod);
      if(!item?.trunk||!item.leaves||!item.width||!item.height)throw Error('Incomplete tree model '+form);
    }
  }
  // Gaps between leaves let flecks of sun through to the ground.
  const dapple=new T.MeshDepthMaterial({map:foliage.map,alphaTest:.55,side:T.DoubleSide});
  // Three caches the alpha uniform by material identity. The distant pass
  // uses the visible .246 cutoff, so it must not prime a walking shadow.
  const walkDepth=dapple.clone();
  // These resources live outside the standard material texture slots.
  // The catalogue is shared by several groups retiring with the same zone.
  foliage.addEventListener('dispose',function retire(){
    foliage.removeEventListener('dispose',retire);
    const facing=foliage.userData.facing;
    facing.image?.close?.();
    facing.dispose();
    dapple.dispose();
    walkDepth.dispose();
  });
  return {forms,bark,foliage,bedding,dapple,walkDepth};
}

export function showCanopies(root,on){
  root.traverse(o=>{if(o.name==='Canopies')o.visible=on});
}

function leafMaterial(map,facing,sway){
  map.anisotropy=facing.anisotropy=4;
  const m=new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.246,side:T.DoubleSide});
  m.onBeforeCompile=shader=>{
    // The normals belong to the crown, not to the cutout. Keep the light
    // continuous when a leaf is seen from the underside.
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\nnormal*=faceDirection;');
  };
  return leafy(m,sway,facing);
}

// The distant hillside, satellites, beds and lite renderer share the old kit.
// Only walk specimens and surveyed roadside clumps carry close-up shoots.
export function walkingCrown(mesh,form,depth){
  mesh.customDepthMaterial=depth;
  mesh.userData.shootForm=form;
  // Three copies the visible cutoff to the depth material before each draw.
  // A mipmapped sun view needs wider gaps than a spray at eye level.
  mesh.onBeforeShadow=(_renderer,_mesh,_eye,_sun,_g,material)=>{material.alphaTest=.55};
}

// The shared leaf sheet has eight pages, four across and two up.
export function leafPage(uv,page){
  for(let i=0;i<uv.length;i+=2){
    uv[i]=(page%4+.012+.976*uv[i])/4;
    uv[i+1]=1-(Math.floor(page/4)+1-.012-.976*uv[i+1])/2;
  }
  return uv;
}
const own=(e,n,k)=>{const v=Math.sin(e*12.99+n*78.23+k*37.7)*43758.55;return v-Math.floor(v)};
export function detailedTrees(list,random,models,omit,campus=false){
  const cells=new Map();
  for(const [e,n,z,h,w,form] of list){
    if(omit?.(e,n))continue;
    const far=form==='distance';
    const size=far?110:72;
    const type=form==='court'?'court':speciesAt([e,n,z,h,w]);
    // One in two of the common species is the other specimen.
    const name=type+(!far&&models.forms.has(type+'2_walk')&&own(e,n,1)<.5?'2':'')+(far?'_distance':'_walk');
    const key=[name,Math.floor(e/size),Math.floor(n/size)].join('/');
    if(!cells.has(key))cells.set(key,{name,list:[]});
    cells.get(key).list.push([e,n,z,h,w]);
  }
  const out=[],t=new T.Object3D(),tint=new T.Color();
  for(const {name,list} of cells.values()){
    const shape=models.forms.get(name),species=SPECIES[name.split('_')[0].replace('2','')];
    const wood=new T.InstancedMesh(shape.trunk,models.bark,list.length);
    const crown=new T.InstancedMesh(shape.leaves,models.foliage,list.length);
    for(const m of [wood,crown]){
      const part=m===wood?'trunk':'leaves';
      m.name=name+'_'+part;m.castShadow=true;m.receiveShadow=true;
      m.userData={kind:'tree',part};
      if(part==='trunk'&&!name.endsWith('distance'))m.userData.feet=list.map(([e,n,z,h,w])=>[e,z,-n,w*.5]);
      out.push(m);
    }
    if(campus&&name.endsWith('_walk'))walkingCrown(crown,name,models.walkDepth);
    else crown.customDepthMaterial=models.dapple;
    list.forEach(([e,n,z,h,w],i)=>{
      t.position.set(e,z,-n);
      // Each tree leans a little its own way and is wider one way than the other.
      const a=own(e,n,2)*6.283,lean=.055*own(e,n,3),oval=.9+.2*own(e,n,4);
      t.rotation.set(Math.cos(a)*lean,random()*Math.PI*2,Math.sin(a)*lean);
      t.scale.set(w/shape.width*oval,h/shape.height*(.95+.1*own(e,n,5)),w/shape.width/oval);
      t.updateMatrix();
      if(species)wood.setColorAt(i,tint.setRGB(...species.bark).multiplyScalar(.85+.3*random()));
      wood.setMatrixAt(i,t.matrix);crown.setMatrixAt(i,t.matrix);
      // Young trees are fresh yellow-green, old ones deep and bluish.
      const {tint:c,vary:v}=species||SPECIES.machilus,age=own(e,n,6);
      tint.setHSL(...c.map((x,k)=>x+(random()-.5)*2*v[k]*.8+(age<.16?[-.024,.05,.045][k]:age>.86?[.018,-.05,-.03][k]:0)),T.SRGBColorSpace);
      if(name.startsWith('court'))tint.set(0x607466);
      crown.setColorAt(i,tint.multiplyScalar(2.17));
    });
  }
  return out;
}

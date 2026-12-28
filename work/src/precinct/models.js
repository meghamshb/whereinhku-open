import * as T from 'three';
import {bytes64,chunk,inflate} from '../assets.js';
import {compactGeometry} from './geometry.js';
import {fittedShape,restoreShape} from './modelShapes.js';
import {prepareScene} from './prepareBeds.js';

import {skyline,panes} from './glassShader.js';
export {panes};

// Clear glass on an outside wall: seen from the street it carries the sky and
// the buildings opposite, and from the room behind it stays clear. Near the
// eye the captured surroundings of the court take over.
export function reflecting(shader){
  const court=shader.fragmentShader.includes('uniform vec3 centreOfCourt');
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    if(gl_FrontFacing){
      vec3 toEye=normalize(vViewPosition),world=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
      vec3 pane=floor(world/vec3(1.31,2.3,1.31));
      vec3 tilt=fract(sin(vec3(dot(pane,vec3(12.9,78.2,37.7)),dot(pane,vec3(39.3,11.1,83.1)),dot(pane,vec3(73.1,52.2,9.7))))*43758.5)-.5;
      vec3 n=normalize(normal+tilt*.045);
      float close=1.-smoothstep(260.,620.,length(vViewPosition)),fresnel=.13+.87*pow(1.-clamp(dot(n,toEye),0.,1.),3.2);
      vec3 mirrored=(vec4(reflect(-toEye,n),0.)*viewMatrix).xyz;
      ${skyline}
      float amount=fresnel*.86${court?'*(1.-localLight*(1.-smoothstep(12.,36.,distance(siteP,centreOfCourt))))':''};
      float a=diffuseColor.a,all=a+amount*(1.-a);
      outgoingLight=(outgoingLight*a*(1.-amount)+sky*amount)/max(all,.001);diffuseColor.a=all;
    }
    #include <opaque_fragment>`);
}
// Years of rain and sun: faint streaks down the walls, stains and patches on
// the roofs. The average colour of a surface does not change.
export function weathered(shader){
  shader.fragmentShader=`
    float worn(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.55);
      return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y)-.5;
    }
  `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    {
      vec3 at=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
      vec3 n=normalize((vec4(cross(dFdx(vViewPosition),dFdy(vViewPosition)),0.)*viewMatrix).xyz);
      float away=length(vViewPosition),near=1.-smoothstep(140.,420.,away),upright=1.-smoothstep(.35,.75,abs(n.y));
      vec2 w=vec2(dot(at.xz,normalize(vec2(-n.z,n.x)+1e-5)),at.y);
      float big=worn(w*vec2(.07,.045)+3.7)+.6*worn(w*vec2(.23,.11));
      float run=worn(vec2(w.x*2.3,w.y*.07))+.7*worn(vec2(w.x*5.9,w.y*.16)+9.1);
      float wet=smoothstep(-.1,.45,worn(vec2(w.x*.4,w.y*.035)+21.3));
      float wall=.13*big+near*(.16*run*wet);
      float roof=.2*worn(at.xz*.11)+.17*worn(at.xz*.43+5.1)+near*(.13*worn(at.xz*1.9)+.1*worn(at.xz*6.7));
      float d=mix(roof,wall,upright);
      diffuseColor.rgb*=1.+d;
      // Dirt is a little warmer than clean concrete.
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.02,1.,.965),clamp(-d*5.,0.,1.));
    }`);
}
// A sheet of glass in front of a modelled room: clear face on, and a mirror
// of the sky and the street at a slant.
export function mirror(){
  const m=new T.MeshLambertMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
  m.name='mirror';
  m.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    {
      vec3 toEye=normalize(vViewPosition),world=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
      vec3 pane=floor(world/vec3(1.02,2.1,1.02));
      vec3 tilt=fract(sin(vec3(dot(pane,vec3(12.9,78.2,37.7)),dot(pane,vec3(39.3,11.1,83.1)),dot(pane,vec3(73.1,52.2,9.7))))*43758.5)-.5;
      vec3 n=normalize(normal+tilt*.045);
      float close=1.-smoothstep(260.,620.,length(vViewPosition)),fresnel=.14+.86*pow(1.-clamp(dot(n,toEye),0.,1.),3.2);
      vec3 mirrored=(vec4(reflect(-toEye,n),0.)*viewMatrix).xyz;
      ${skyline}
      outgoingLight=mix(diffuseColor.rgb*.16,sky,.3+.7*fresnel);
      diffuseColor.a=.2+.72*fresnel;
    }
    #include <opaque_fragment>`)};
  return m;
}
// The town around the other campuses. One material for every wall: tiled
// where a building is coloured, rendered where it is grey, cast on its roofs.
async function town(version){
  const kinds=await chunk('finishes-town',version),uniforms={};
  await Promise.all(Object.entries(kinds).map(async([m,[size,mean,data]])=>{
    const t=new T.Texture(await createImageBitmap(new Blob([bytes64(data)],{type:'image/webp'}),{colorSpaceConversion:'none'}));
    t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true;
    uniforms[m]={value:t};uniforms[m+'Mean']={value:new T.Vector4(...mean,1/size)};
  }));
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  material.name='town';material.customProgramCacheKey=()=>'town';
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader='varying vec2 wallAt;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwallAt=uv;');
    weathered(shader);
    shader.fragmentShader=`varying vec2 wallAt;uniform sampler2D plaster,mosaic,concrete;uniform vec4 plasterMean,mosaicMean,concreteMean;
      `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      {
        vec3 c=vColor.rgb;float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),tone=smoothstep(.12,.26,(hi-lo)/max(hi,.02));
        float flat_=smoothstep(.5,.8,abs(normalize((vec4(cross(dFdx(vViewPosition),dFdy(vViewPosition)),0.)*viewMatrix).xyz).y));
        vec3 render=texture2D(plaster,wallAt*plasterMean.w).rgb/plasterMean.rgb;
        vec3 tiles=texture2D(mosaic,wallAt*mosaicMean.w).rgb/mosaicMean.rgb;
        vec3 slab=texture2D(concrete,wallAt*concreteMean.w).rgb/concreteMean.rgb;
        diffuseColor.rgb*=mix(mix(render,tiles,tone),slab,flat_);
      }`);
  };
  return material;
}
const eye=new T.Vector3();
// Buildings modelled from the survey: walls with real openings, frames and
// trims in the campus finishes. They stand in for the photographed surfaces.
// With `first`, only the far versions are read, for the opening view; arrive()
// brings the full ones in later.
export async function models(names=['models','models-north'],{first=false,city=null,camera=null}={}){
  const versions=JSON.parse(document.documentElement?.dataset?.structures||'{}');
  // Each district also has a plain version, for when windows and frames are
  // too small to see. It is optional: without it the full one is trimmed.
  const read=async(name,far,signal)=>{
    const {parts,replaces,raw}=await chunk(name,versions[name],signal);
    if(controller&&(name==='models-far'||name==='models-gap')){
      const shapes=await prepareScene('models',{parts,raw});
      if(shapes)return {parts,replaces,far,shapes};
    }
    return {parts,replaces,far,data:await inflate(raw)};
  };
  const controller=city&&first&&names.length===1&&/^https?:$/.test(location.protocol)?new AbortController():null;
  const splitNorth=controller&&names[0]==='models-north'&&versions['models-north-far']&&versions['models-north-far-tiles'];
  const wanted=splitNorth?[]:names.flatMap(name=>first&&versions[name+'-far']?[read(name+'-far',true)]
    :[read(name),versions[name+'-far']?read(name+'-far',true).catch(()=>null):null]);
  const opening=first&&names.includes('models')&&versions['models-far']&&versions['models-gap'];
  if(opening)wanted.push(read('models-gap'));
  const files=(await Promise.all(wanted)).filter(Boolean);
  const distances=[];let seenFrom,later;
  const choose=at=>{seenFrom=at;for(const f of distances)f(at)};
  const gone=new Set(files.flatMap(f=>f.replaces));
  const local=first||names[0]==='models'||names[0].endsWith('-far')?null:await town(versions['finishes-town']).catch(()=>null);
  const flat=local||new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  function build(materialFor=()=>flat,light=[1,1]){
    const glazing=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    glazing.name='glazing';glazing.onBeforeCompile=panes;
    // The same finishes as the campus, lit by the open sky.
    const own=new Map(),outside=m=>{
      if(!own.has(m)){
        const from=materialFor(m);if(from===flat){own.set(m,from);return from}
        const to=from.clone();
        // Grass, metalwork and lamps keep their own surface.
        const plain=from.userData.worn||['lawn','metal','lit','inox','brushed'].includes(m);
        to.onBeforeCompile=(shader,renderer)=>{from.onBeforeCompile.call(from,shader,renderer);if(!plain)weathered(shader)};
        to.customProgramCacheKey=()=>from.customProgramCacheKey()+(plain?'':'-worn');own.set(m,to);
      }
      return own.get(m);
    };
    const plain=new Set(files.filter(f=>f.far).flatMap(f=>f.parts.map(p=>p.place))),tiles=new Map();
    const make=({parts,data,far,shapes})=>parts.map((p,i)=>{
      const g=shapes?restoreShape(shapes[i],light):fittedShape(p,data,light);
      if(shapes?.[i].compact)g.userData.compacted=true;
      const mesh=new T.Mesh(g,p.m==='glazing'?glazing:outside(p.m));
      mesh.name='Model · '+p.place+' · '+p.m;
      if(!p.place.startsWith('city:'))mesh.userData.place=p.place==='COBT'?'COB':p.place;mesh.userData.kind='buildings';
      if(p.place.startsWith('city:')&&+p.place.split(':')[2]>1)mesh.userData.noTrace=true;
      mesh.castShadow=true;mesh.receiveShadow=true;
      const campus=names.includes('models')&&!p.place.startsWith('city:');
      if(far||plain.has(p.place)){
        if(far)plain.add(p.place);
        const t=tiles.get(p.place)??{near:[],far:[],ball:null,campus};tiles.set(p.place,t);t[far?'far':'near'].push(mesh);
        if(far){mesh.visible=!t.near.length&&first;mesh.userData.noTrace=true}
        else t.ball=t.ball?t.ball.union(g.boundingSphere):g.boundingSphere.clone();
      }else if(p.big&&!campus){
        // Reveals and frames are thinner than a pixel from here on.
        mesh.onBeforeRender=(renderer,scene,camera)=>{
          const s=g.boundingSphere,away=camera.isPerspectiveCamera?eye.setFromMatrixPosition(camera.matrixWorld).distanceTo(s.center)-s.radius:0;
          mesh.trimmed=away>(mesh.trimmed?92:108);g.setDrawRange(0,mesh.trimmed?p.big:Infinity);
        };
      }
      if(controller&&!g.userData.compacted&&p.place.startsWith('city:'))compactGeometry(g);
      if(controller&&mesh.userData.noTrace&&p.place.startsWith('city:')){
        // Off-campus shells still occlude labels and picks. Only their
        // positions and indices are needed for those CPU intersections.
        for(const key of ['color','uv1','normal','uv']){
          g.attributes[key].onUpload(function(){this.array=null});
        }
        mesh.raycast=function(raycaster,intersections){
          // Three also interpolates UVs and normals, even for an occlusion
          // check. Hide released attributes just for that synchronous query.
          const attrs=g.attributes;
          g.attributes={position:attrs.position};
          try{T.Mesh.prototype.raycast.call(this,raycaster,intersections)}
          finally{g.attributes=attrs}
        };
      }
      return mesh;
    });
    const meshes=files.flatMap(make);
    // This phone district is mounted once. geometry() copied every field,
    // so retain only the part list for arrive(), not the inflated sources.
    if(controller)for(const file of files){file.data=null;file.shapes=null}
    // Named campus shells are only for startup. Once their real openings
    // and frames arrive, keep them in both the view and the ray scene when
    // the camera moves. City tiles still switch at their original distances.
    function visibility(at){for(const t of tiles.values()){
      const away=t.ball?at.distanceTo(t.ball.center)-t.ball.radius:0,far=!t.near.length||!t.campus&&away>(t.plain?70:84);
      if(far===t.plain)continue;t.plain=far;
      for(const m of t.near)m.visible=!far;for(const m of t.far)m.visible=far;
    }}
    distances.push(visibility);
    if(first)later=async current=>{
      const had=new Set(files.filter(f=>!f.far).flatMap(f=>f.parts.map(p=>p.place))),added=[];
      if(splitNorth){
        const {signal}=controller,active=()=>current()&&!signal.aborted;
        try{
          const stream=await cityStream('models-north',versions,tiles,make,visibility,city,current,signal,camera,true);
          if(active()){
            distances.push(stream);
            stream(seenFrom??camera?.position);
          }
          return [];
        }catch(error){
          if(!active())return [];
          // A failed or stale companion must not leave holes or duplicate
          // already mounted places. Use the original file for the remainder.
          console.warn('Loading remaining northern silhouettes from original scene',error);
          const file=await read('models-north-far',true,signal);
          if(!active())return [];
          city(make({...file,parts:file.parts.filter(p=>!tiles.get(p.place)?.far.length)}),[]);
        }
        if(!active())return [];
      }
      // One district at a time.
      for(const name of names.filter(n=>versions[n+'-far'])){
        const source=name==='models'&&opening&&versions['models-city']?'models-city':name;
        if(controller&&versions[source+'-tiles']&&versions[source]){
          const {signal}=controller;
          try{
            const stream=await cityStream(source,versions,tiles,make,visibility,city,current,signal,camera);
            if(signal.aborted||!current())return [];
            distances.push(stream);
            continue;
          }catch(error){
            if(signal.aborted||!current())return [];
            console.warn('City tiles unavailable, loading original scene',error);
          }
        }
        const file=await read(source);
        if(!current())return [];
        added.push(...make({...file,parts:file.parts.filter(p=>!had.has(p.place))}));
      }
      for(const t of tiles.values())t.plain=undefined;
      if(seenFrom)choose(seenFrom);
      return added;
    };
    return meshes;
  }
  // Drop the photographs that the models replace.
  function clear(groups){
    for(const group of groups)for(const o of group.children.slice())if(gone.has(o.name+'_'+o.userData.part)){
      group.remove(o);o.geometry.dispose();
      o.material.map?.image?.close?.();o.material.map?.dispose();o.material.dispose();
    }
  }
  return {build,clear,choose,releaseCity:()=>controller?.abort(),arrive:(current=()=>true)=>later?.(current)??[]};
}

// A single queue per district gives silhouettes priority over close detail.
// South already has its opening shells. North can discard both levels.
async function cityStream(name,versions,tiles,make,visibility,change,current,signal,camera,north=false){
  const active=()=>!signal.aborted&&current();
  const shells=new Map();
  if(north){
    const source=name+'-far',index=source+'-tiles';
    const pack=await chunk(index,versions[index],signal);
    if(pack.source!==versions[source]||!pack.count||pack.count!==pack.tiles?.length)throw Error('Stale '+index);
    for(const [i,{place,min,max,version}] of pack.tiles.entries()){
      const key=source+'-tile-'+i;
      if(!version||versions[key]!==version||!place.startsWith('city:')||shells.has(place)||
         min?.length!==3||max?.length!==3||![...min,...max].every(Number.isFinite))throw Error('Invalid '+key);
      const box=new T.Box3(new T.Vector3(...min),new T.Vector3(...max));
      if(box.isEmpty())throw Error('Invalid '+key);
      shells.set(place,{key,box,source:pack.source});
    }
  }
  const index=name+'-tiles';
  const pack=await chunk(index,versions[index],signal);
  if(pack.source!==versions[name]||!pack.tiles?.length)throw Error('Stale '+index);
  const expected=new Set([...(north?shells:tiles).keys()].filter(place=>place.startsWith('city:')));
  const records=pack.tiles.map(({place,center,radius,version},i)=>{
    const key=name+'-tile-'+i,tile=north?{near:[],far:[],ball:null,campus:false}:tiles.get(place);
    if(!version||versions[key]!==version||!tile||(!north&&!tile.far.length)||tile.near.length||
       !expected.delete(place)||center.length!==3||![...center,radius].every(Number.isFinite)||radius<0)
      throw Error('Invalid '+key);
    return {key,place,tile,shell:shells.get(place),ball:new T.Sphere(new T.Vector3(...center),radius)};
  });
  if(expected.size)throw Error('Incomplete '+index);
  if(north)for(const r of records)tiles.set(r.place,r.tile);
  const view=new T.Frustum(),matrix=new T.Matrix4(),margin=new T.Box3();
  let pending,eye;
  function remove(tile,far){
    const old=tile.near.splice(0);
    if(far)old.push(...tile.far.splice(0));
    for(const mesh of old){mesh.removeFromParent();mesh.geometry.dispose()}
    tile.ball=null;tile.plain=true;
    for(const mesh of tile.far)mesh.visible=true;
    return old;
  }
  signal.addEventListener('abort',()=>{
    pending?.request.abort();
    for(const {tile} of records)remove(tile,north);
  },{once:true});
  async function load(job){
    const {record,far,request}=job,{place,tile,shell}=record;
    const key=far?shell.key:record.key;
    const valid=()=>active()&&!request.signal.aborted;
    try{
      const {source,parts,raw}=await chunk(key,versions[key],request.signal);
      if(!valid())return;
      if(source!==(far?shell.source:pack.source)||!parts?.length||parts.some(p=>p.place!==place))throw Error('Stale '+key);
      const data=await inflate(raw);
      if(!valid())return;
      const added=make({parts,data,far});
      tile.plain=undefined;
      visibility(eye);
      change(added,[]);
    }catch(error){
      if(!valid())return;
      record.retry=performance.now()+5000;
      console.warn('City tile unavailable '+key,error);
      const removed=remove(tile,far);
      if(removed.length)change([],removed);
    }finally{
      pending=null;
      if(active())update(eye);
    }
  }
  function update(at){
    if(!active()||!at)return;
    eye=at;
    if(camera)view.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const paused=camera?.userData.pauseCity,now=performance.now();
    let next,best=Infinity;
    for(const record of records){
      const {tile,ball,shell}=record,away=ball.distanceToPoint(at);
      const distance=shell?shell.box.distanceToPoint(at):away;
      const visible=!camera||(shell?view.intersectsBox(shell.box):view.intersectsSphere(ball));
      // Margin around the view keeps shells through small head movements.
      const keep=visible||distance<48||(shell&&view.intersectsBox(margin.copy(shell.box).expandByScalar(24)));
      const dropShell=north&&!keep;
      if((dropShell&&tile.far.length)||(tile.near.length&&(away>120||!keep)))
        change([],remove(tile,dropShell));
      const far=!tile.far.length;
      const wanted=!paused&&(visible||distance<24)&&(far||(!tile.near.length&&away<=92));
      if(pending?.record===record&&!wanted)pending.request.abort();
      if(!wanted||pending||record.retry>now)continue;
      const score=(visible?0:20000)+(far?distance:10000+away);
      if(score<best){next={record,far};best=score}
    }
    if(next){
      pending={...next,request:new AbortController()};
      void load(pending).catch(error=>console.warn('City update failed',error));
    }
  }
  return update;
}

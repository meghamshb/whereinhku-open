import {bytes64,unzip} from './bytes64.js';
import * as T from 'three';
import {mobileScene} from './renderer/mobileBlocks.js';
import {unpack} from './renderer/surveyMesh.js';
export {unpack,level} from './renderer/surveyMesh.js';
import { forModel } from './places.js';
import { forest } from './forest.js';
import details from './detail-index.json';
import {onPlan} from './precinct/routes.js';
import {facadeDepth,groundGrain} from './facade.js';
import {woodland,canopy,prepareCanopy} from './canopy.js';
import {roadPlan,roadMarks,cleanGround,waters,graves} from './roads.js';

const pending=new Map();
globalThis.HKUload=(name,data)=>{
  // A detached script can still execute after a retry of the same scene.
  const script=document.currentScript;
  if(script){
    const request=pending.get(script);
    if(request?.name===name)request.deliver(data);
    return;
  }
  // Script shims without currentScript deliver in request order.
  for(const request of pending.values())if(request.name===name)return request.deliver(data);
};
// The companion files also run as classic scripts offline. On HTTP phones
// parse their JSON directly so WebKit needn't retain compiled scene sources.
function sceneData(name,text){
  const prefix=(text.startsWith('globalThis.')?'globalThis.':'')+'HKUload('+JSON.stringify(name)+',';
  const end=text.lastIndexOf(')');
  if(!text.startsWith(prefix)||end<prefix.length||!/^;?\s*$/.test(text.slice(end+1)))
    throw Error('Invalid scene wrapper');
  return JSON.parse(text.slice(prefix.length,end));
}
export function chunk(name,version,signal){
  return new Promise((resolve,reject)=>{
    if(signal?.aborted)return reject(signal.reason);
    const query=version&&location.protocol!=='file:'?'?v='+version:'';
    const url='scenes/'+name+'.js'+query;
    let script,request;
    const finish=()=>{
      clearTimeout(deadline);
      signal?.removeEventListener('abort',cancel);
      if(script){
        pending.delete(script);
        script.onload=script.onerror=null;
        script.remove();
      }
    };
    const cancel=()=>{request?.abort();finish();reject(signal.reason)};
    const fail=()=>{request?.abort();finish();reject(new Error('Could not read '+name))};
    const deliver=value=>{finish();resolve(value)};
    const deadline=setTimeout(fail,120000);
    signal?.addEventListener('abort',cancel);
    function classic(){
      try{
        script=document.createElement('script');
        pending.set(script,{name,deliver});
        // Scene files call HKUload synchronously, clearing onload on success.
        script.onload=script.onerror=fail;
        script.src=url;
        document.head.append(script);
      }catch(error){finish();reject(error)}
    }
    async function read(){
      let text;
      try{
        const response=await fetch(url,{signal:request.signal});
        if(request.signal.aborted)return;
        if(!response.ok)return fail();
        text=await response.text();
      }catch{
        // Some viewers permit local scripts but block fetch. Keep one deadline.
        if(!request.signal.aborted)classic();
        return;
      }
      if(request.signal.aborted)return;
      try{deliver(sceneData(name,text))}
      catch{fail()}
    }
    if(globalThis.fetch&&globalThis.AbortController&&/^https?:$/.test(globalThis.location?.protocol)&&
        globalThis.matchMedia?.('(pointer: coarse)').matches&&Math.min(innerWidth,innerHeight)<=760){
      request=new AbortController();
      read();
    }else classic();
  });
}
export function sceneChunk(name,version,progress){
  return mobileScene(name,version,chunk,undefined,progress);
}
export {bytes64};
export async function inflate(data){
  return unzip(new Blob([bytes64(data)]).stream());
}
// The three WebP encodings store width and height at different offsets.
function dimensions(bytes){
  const b=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const tag=String.fromCharCode(...bytes.subarray(12,16));
  if(tag==='VP8X')return [(b.getUint32(24,true)&0xffffff)+1,(b.getUint32(27,true)&0xffffff)+1];
  if(tag==='VP8L'){
    const v=b.getUint32(21,true);
    return [(v&0x3fff)+1,(v>>>14&0x3fff)+1];
  }
  if(tag==='VP8 ')return [b.getUint16(26,true)&0x3fff,b.getUint16(28,true)&0x3fff];
  return [0,0];
}
// Smaller city photographs where memory is short.
const modest=globalThis.navigator?.deviceMemory<8;
export async function makeTexture(s,info,lite,full=false){
  const data=bytes64(s);
  const options={colorSpaceConversion:'none',premultiplyAlpha:'none'};
  const cap=full?Infinity:info.kind==='ground'?(lite?1536:4096):
    info.id.startsWith('Skyline')?(lite?1536:modest?2560:4096):
    info.glass&&modest?(lite?512:1024):
    info.id.startsWith('B32242161')?(lite?1024:2560):(lite?512:2560);
  if(!full&&info.size>cap){
    const [w,h]=dimensions(data);
    if(Math.max(w,h)>cap)options[w>h?'resizeWidth':'resizeHeight']=cap;
  }
  const bitmap=await createImageBitmap(new Blob([data],{type:"image/webp"}),options);
  const tex=new T.Texture(bitmap);
  tex.colorSpace=T.SRGBColorSpace;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.flipY=false; tex.anisotropy=lite?2:full||info.glass?16:8;
  tex.needsUpdate=true;
  return tex;
}
// Brightness-only grass, rock and paving at true scale, shared by every zone.
let detailPage;
const groundDetail=()=>detailPage??=chunk('ground',JSON.parse(document.documentElement?.dataset?.structures||'{}').ground).then(async s=>{
  const image=await createImageBitmap(new Blob([bytes64(s)],{type:'image/webp'}),{colorSpaceConversion:'none'});
  const map=new T.Texture(image);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;map.needsUpdate=true;
  return {value:map};
}).catch(()=>null);
export async function readScene(name,lite,onProgress,specimens){
  if(name.endsWith('-trees')){
    const zone=name.split('-')[0],central=zone==='campus'||zone==='north';
    const woods=woodland(central?'canopy':'canopy-'+zone);
    const preparing=zone==='campus'?woods.then(wood=>prepareCanopy(wood,true)):null;
    const [sites,trees,wood]=await Promise.all([chunk(name),specimens,woods]);
    const lone=wood?sites.filter(([e,n])=>!wood.covers(e,n)):sites;
    // Full trees stand along the edge of the woodland, where people see them.
    const group=forest(wood&&zone!=='north'&&!lite?[...lone,...wood.edge]:lone,lite,zone,trees);
    if(wood&&zone!=='north')group.add(canopy(wood,trees,{main:zone==='campus',lite,prepared:await preparing}));
    return group;
  }
  const group=new T.Group();
  group.name=name;
  // Match the page to its buildings, even with an older copy in the cache.
  const versions=JSON.parse(document.documentElement?.dataset?.structures||'{}');
  const zone=name.split('-')[0],land=name.endsWith('-land');
  const content=sceneChunk(name,versions[name]);
  const planRequest=land?roadPlan(zone==='campus'||zone==='north'?undefined:'roads-'+zone):null;
  const detailRequest=land&&!lite?groundDetail():null;
  const {mesh,items,maps,refine}=await content;
  if(refine)group.userData.refine=refine;
  const [raw,plan,detail]=await Promise.all([inflate(mesh),planRequest,detailRequest]);
  let next=0,loaded=0;
  const pool=Array.from({length:6},async()=>{
    while(next<items.length){
      const i=next++;
      const info=items[i];
      const geometry=unpack(info,raw);
      let map;
      try{
        if(maps[i]?.isCompressedTexture){
          map=maps[i];map.colorSpace=T.SRGBColorSpace;
          map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=info.glass?16:8;map.needsUpdate=true;
        }else map=await makeTexture(maps[i],info,lite);
      }
      catch(error){geometry.dispose();throw error}
      maps[i]=null;
      const mat=new T.MeshLambertMaterial({
        color:0xffffff,map,side:T.DoubleSide,flatShading:info.kind!=='ground',
        alphaTest:.4
      });
      if(info.glass){mat.userData.panes={value:map};mat.onBeforeCompile=facadeDepth}
      if(info.kind==='ground'||info.kind==='roads'){
        const road=info.kind!=='ground';
        // The ground is drawn from the survey plan.
        mat.onBeforeCompile=shader=>plan?cleanGround(shader,plan,detail,info.kind):groundGrain(shader,road,road?null:detail);
        mat.customProgramCacheKey=()=>'ground'+info.kind+!!plan+!!detail;
      }
      const obj=new T.Mesh(geometry,mat);
      obj.castShadow=info.kind!=='ground';
      obj.receiveShadow=true;
      obj.name=info.id;
      obj.userData.place=forModel(info.id)?.id;
      obj.userData.kind=info.kind;
      obj.userData.part=info.p;
      if(info.near)obj.userData.near=info.near;
      // Keep the surrounding city in the backdrop while limiting the light
      // transport calculation to buildings close enough to shade campus.
      if(name==='north-structures'&&info.bounds[1]>295&&!obj.userData.place){
        obj.userData.noTrace=true;
      }
      // Backdrop photographs are never read back. Keep only the uploaded copy.
      if(map&&!map.isCompressedTexture&&(obj.userData.noTrace||name==='skyline-structures'))map.onUpdate=()=>{map.image.close();map.onUpdate=null};
      group.add(obj);
      loaded++;
      if(loaded%8===0||loaded===items.length)onProgress?.(loaded/items.length);
    }
  });
  const results=await Promise.allSettled(pool);
  const failed=results.find(result=>result.status==='rejected');
  if(failed){dispose(group);throw failed.reason}
  if(plan&&zone!=='north')group.add(await roadMarks(plan));
  if(plan?.water&&zone!=='campus'&&zone!=='north'){const w=await waters(plan);if(w)group.add(w)}
  if(plan?.stones&&!lite)group.add(await graves(plan));
  return group;
}
export function dispose(group,borrowedTextures){
  if(!group)return;
  group.removeFromParent();
  // A cutaway may share district images. Only their owner may close them.
  const handled=new Set(borrowedTextures);
  group.traverse(o=>{
    if(o.geometry&&!handled.has(o.geometry)){o.geometry.dispose();handled.add(o.geometry)}
    for(const m of Array.isArray(o.material)?o.material:[o.material]){
      if(!m||handled.has(m))continue;
      for(const x of Object.values(m))if(x?.isTexture&&!handled.has(x)){
        x.image?.close?.();x.dispose();handled.add(x);
      }
      m.dispose();handled.add(m);
    }
    if(o.isInstancedMesh)o.dispose();
  });
}

// Keep a single high-resolution facade set resident. Stale requests are
// discarded even if the user changes campus while an image is decoding.
export class DetailTextures {
  constructor(world){
    this.world=world;
    this.versions=JSON.parse(document.documentElement.dataset.facades||'{}');
    this.current=[];
    this.epoch=0;
    this.enabled=false;
  }
  revert(){
    for(const [obj,base,map] of this.current){
      obj.material.map=base;
      map.image.close();map.dispose();
    }
    this.current=[];
    this.loaded=null;
    this.world.invalidate();
  }
  clear(){
    clearTimeout(this.timer);this.timer=null;
    this.landmark=null;this.wanted=null;
    this.epoch++;
    this.download?.abort();
    this.revert();
  }
  show(id){
    if(id==='mbFront')id='MB';
    if(id==='CWLC'||id==='CWCourt')id='CPD';
    if(id==='LIBG'||id==='LBOW'||id==='UCR')id='LIB';
    this.landmark=details[id]?id:null;
    this.update();
  }
  update(){
    if(!this.enabled)return;
    const w=this.world;
    let id=w.inside||w.mode==='map'?null:this.landmark;
    // North-facing walks and the C1 bridge need street and residential surfaces
    // that are outside any selected campus building. Load just the nearby set.
    if(!w.inside&&w.zone==='campus'&&w.mode==='walk'){
      const {x,y,z}=w.camera.position,[e,n]=onPlan(x,z);
      if(e>-325&&e< -251&&n>98&&n<153&&y<76&&
         ((e< -263&&y>59&&(y>62||e> -292))||(e> -279&&n<134&&y>57&&y<61)))id='Station';
      // The west approach brings the lettering into view in both directions.
      else if(e> -251&&e< -199&&n>92&&n<124&&y>55&&y<60)id='YP';
      else if(y>135&&y<147&&e>-305&&e< -277&&n>46&&n<57)id='Harbour';
      else if(y>82&&y<96&&e>-247&&e< -171&&n> -6&&n<8)id='Slope';
      // A station walk or direct room link can cross Chi Wah without ever
      // selecting CPD. Keep its facade visible across both open light wells.
      else if(y>90&&y<107&&e> -338&&e< -244&&n> -5.8&&n<51)id='CPD';
    }
    // Buildings on the main campus are models. Only the ground still has
    // sharper photographs to swap in.
    if(id!=='Station'&&id!=='Slope')id=null;
    if(this.wanted===id)return;
    this.epoch++;
    this.download?.abort();
    this.wanted=id;
    clearTimeout(this.timer);this.timer=null;
    // Restore the base maps before fetching, including on network failure.
    if(this.loaded)this.revert();
    if(id)this.timer=setTimeout(()=>{this.timer=null;this.fetch()},210);
  }
  async fetch(retry=true){
    if(this.busy||this.wanted===this.loaded||!this.wanted)return;
    const id=this.wanted,epoch=this.epoch;
    this.busy=true;
    let mapped=[];
    try{
      // Abort a superseded wait immediately. Bitmap decoding stays serial
      // so two full sets cannot briefly coexist after a fast camera move.
      this.download=new AbortController();
      const images=await chunk('detail-'+id,this.versions[id],this.download.signal);
      this.download=null;
      if(id!==this.wanted||epoch!==this.epoch)return;
      const meshes=[];
      this.world.layers.traverse(o=>{
        if(o.isMesh&&Object.hasOwn(images,o.name+'_'+o.userData.part))meshes.push(o);
      });
      for(const mesh of meshes){
        const image=images[mesh.name+'_'+mesh.userData.part];
        const tex=await makeTexture(image,null,false,true);
        mapped.push([mesh,mesh.material.map,tex]);
        if(this.wanted!==id||epoch!==this.epoch)return;
      }
      if(!mapped.length)throw new Error('No matching facade in the current scene');
      this.loaded=id;
      for(const [mesh,,tex] of mapped)mesh.material.map=tex;
      this.current=mapped;
      mapped=[];
      this.world.invalidate();
    }catch(error){
      if(epoch===this.epoch){
        // One retry for transient network or decode failures. Changing
        // direction cancels it and leaves the base material intact.
        if(retry)this.timer=setTimeout(()=>{this.timer=null;this.fetch(false)},1100);
        else console.warn('Detailed facade unavailable for '+id,error);
      }
    }finally{
      for(const [,,map] of mapped){map.image.close();map.dispose()}
      this.download=null;
      this.busy=false;
      if(epoch!==this.epoch&&this.wanted&&!this.timer)this.fetch();
    }
  }
}

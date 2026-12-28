import * as T from 'three';
import {download} from './download.js';
import {gpuTexture} from './residency.js';

// GPU-native companion scenes are optional. Keep the ordinary scenes for
// desktop, file: launches and devices without ASTC support.
let available=false;
export function enableBlocks(renderer){
  available=renderer.extensions.has('WEBGL_compressed_texture_astc')&&
    renderer.capabilities.maxTextureSize>=8192;
}
const colours=new WeakMap();
export function raySource(texture){
  return colours.get(texture.source);
}

export function decodePack(buffer,version){
  const size=new DataView(buffer).getUint32(0,true);
  let offset=4+size;
  const scene=unpack(new Uint8Array(buffer,4,size),version,length=>{
    const bytes=new Uint8Array(buffer,offset,length).slice();
    offset+=length;
    return bytes;
  });
  if(offset!==buffer.byteLength)throw Error('Invalid mobile scene size');
  return scene;
}

function unpack(header,version,allocate){
  // Revive in the original field order. The encoder writes the lighting
  // atlas and material maps in scene order, with level zero first.
  const data=JSON.parse(new TextDecoder().decode(header));
  if(data.version!==version)throw Error('Stale mobile scene');
  const closeups=[];
  function texture(field,material,index){
    if(!field?.astc)return field;
    const [width,height,levels]=field.astc;
    if(![width,height,levels].every(n=>Number.isInteger(n)&&n>0)||
        width>8192||height>8192||levels>14)throw Error('Invalid mobile image');
    const mips=[];
    for(let i=0;i<levels;i++){
      const w=Math.max(1,width>>i),h=Math.max(1,height>>i);
      const length=16*Math.ceil(w/6)*Math.ceil(h/6);
      mips.push({width:w,height:h,data:allocate(length)});
    }
    const map=new T.CompressedTexture(mips,width,height,T.RGBA_ASTC_6x6_Format);
    if(field.webp)colours.set(map.source,field.webp);
    // These lower levels are also part of the final chain. Keep the CPU
    // copy through the first upload only for textures due to be extended.
    if(field.full){
      const entry={map,material,index,full:field.full,uploaded:false};
      map.onUpdate=()=>{entry.uploaded=true;map.onUpdate=null};
      closeups.push(entry);
    }
    else gpuTexture(map);
    return map;
  }
  const scene=data.scene;
  if(scene.lighting)scene.lighting=texture(scene.lighting);
  if(scene.astc)return texture(scene);
  if(scene.textures){
    scene.textures=scene.textures.map((field,i)=>texture(field,'textures',i));
  }else if(scene.plan){
    scene.plan=texture(scene.plan);
  }else if(scene.people){
    scene.people.forEach((actor,i)=>{actor.map=texture(actor.map,'people',i)});
  }else if(Array.isArray(scene.maps)){
    scene.maps=scene.maps.map((field,i)=>texture(field,'maps',i));
  }else{
    for(const [key,row] of Object.entries(scene.maps))
      for(let i=1;i<row.length;i++)row[i]=texture(row[i],key,i);
  }
  if(closeups.length)scene.closeups=closeups;
  return scene;
}

// Private HTTP packages contain gzip bytes inside the .bin files. Decode
// straight into the final mip arrays, without retaining a whole second pack.
async function streamPack(body,version,size,signal,progress){
  const reader=body.pipeThrough(new DecompressionStream('gzip'),{signal}).getReader();
  let chunk,offset=0,remaining=size,received=0,reported=0;
  function allocate(length){
    if(length>remaining)throw Error('Oversized mobile scene');
    remaining-=length;
    return new Uint8Array(length);
  }
  async function fill(target){
    let at=0;
    while(at<target.length){
      if(!chunk||offset===chunk.length){
        const next=await reader.read();
        if(next.done)throw Error('Truncated mobile scene');
        chunk=next.value;offset=0;
        if(progress){
          received+=chunk.length;
          const percent=Math.min(99,Math.floor(100*received/size));
          if(percent>reported){reported=percent;progress(percent/100)}
        }
      }
      const n=Math.min(target.length-at,chunk.length-offset);
      target.set(chunk.subarray(offset,offset+n),at);
      at+=n;offset+=n;
    }
  }
  try{
    const prefix=allocate(4);
    await fill(prefix);
    const header=allocate(new DataView(prefix.buffer).getUint32(0,true));
    await fill(header);
    const mips=[];
    const scene=unpack(header,version,length=>{
      const bytes=allocate(length);
      mips.push(bytes);
      return bytes;
    });
    if(remaining)throw Error('Invalid mobile scene size');
    for(const mip of mips)await fill(mip);
    // Read through the gzip trailer so a CRC error cannot pass unnoticed.
    if(offset!==chunk.length||!(await reader.read()).done)throw Error('Trailing mobile scene data');
    signal?.throwIfAborted();
    return scene;
  }catch(error){
    reader.cancel().catch(()=>{});
    throw error;
  }finally{reader.releaseLock()}
}

async function fetchPage(key,revision,size,version,signal,progress,priority='auto'){
  signal?.throwIfAborted();
  if(size!==undefined&&(!Number.isSafeInteger(size)||size<4||size>128*1024*1024||
    !globalThis.DecompressionStream))throw Error('Unsupported mobile gzip page');
  return download('scenes/'+key+'.bin?v='+revision,{signal,priority},async(body,stop)=>
    size===undefined?decodePack(await new Response(body).arrayBuffer(),version)
      :streamPack(body,version,size,stop,progress));
}

// Retry a damaged detail page once. Older packages may also supply an
// unsplit archive. New packages carry each mip only once.
async function topLevels(name,version,close,targets,signal,complete){
  for(let attempt=0;attempt<2;attempt++){
    try{
      const {textures}=await fetchPage('focus-'+name,close.version,close.size,version,signal,null,'low');
      if(textures?.length!==targets.length||targets.some(({full:[w,h,count=1]},i)=>{
        const mips=textures[i].mipmaps;
        return mips?.length!==count||mips[0].width!==w||mips[0].height!==h;
      }))throw Error('Mismatched close-up surfaces');
      return textures.map(t=>t.mipmaps);
    }catch(error){
      if(signal.aborted)throw error;
    }
  }
  if(!complete)throw Error('Unavailable detail for '+name);
  const scene=await complete(signal);
  return targets.map(({material,index,full:[w,h,count=1]})=>{
    const texture=scene.people?scene.people[index].map:scene.textures?scene.textures[index]:
      Array.isArray(scene.maps)?scene.maps[index]:scene.maps[material][index];
    const mips=texture.mipmaps.slice(0,count);
    if(mips.length!==count||mips[0].width!==w||mips[0].height!==h)throw Error('Mismatched original surface');
    return mips;
  });
}

// Keep the same materials and transforms. Recreate GPU storage only for
// resident maps, in small batches, without forcing a full redraw per map.
async function refineSurfaces(name,version,close,targets,signal,upload,complete){
  signal.throwIfAborted();
  let i=0;
  try{
    const levels=await topLevels(name,version,close,targets,signal,complete);
    while(i<targets.length){
      await new Promise(requestAnimationFrame);
      signal.throwIfAborted();
      const start=performance.now();
      for(let n=0;i<targets.length&&n<4;n++){
        const {map,uploaded}=targets[i],mips=levels[i];
        map.dispose();
        map.image={width:mips[0].width,height:mips[0].height};
        map.mipmaps.unshift(...mips);
        gpuTexture(map);
        map.needsUpdate=true;
        if(uploaded)upload(map);
        i++;
        if(performance.now()-start>3)break;
      }
    }
    performance.mark('atlas-surfaces-'+name);
  }finally{
    // An interrupted fetch or GL error must not pin every overview buffer.
    for(;i<targets.length;i++){
      const {map,uploaded}=targets[i];
      gpuTexture(map);
      if(uploaded)map.onUpdate();
    }
  }
}

export async function mobileScene(name,version,original,signal,progress){
  if(available&&version&&/^https?:$/.test(location.protocol)){
    const {structures,astcGzip,surfaceStreams}=document.documentElement.dataset;
    const key='astc-'+name,revision=JSON.parse(structures||'{}')[key];
    const stream=surfaceStreams&&JSON.parse(surfaceStreams)[name];
    if(revision||stream){
      try{
        const size=astcGzip?JSON.parse(astcGzip)[key]:undefined;
        const complete=revision&&((stop,report)=>fetchPage(key,revision,size,version,stop,report));
        let scene;
        if(stream){
          try{
            const {overview,close}=stream;
            const base=await fetchPage('start-'+name,overview.version,overview.size,version,signal,progress);
            if(!base.closeups?.length)throw Error('Invalid overview');
            const targets=base.closeups;
            delete base.closeups;
            base.refine=(stop,upload)=>refineSurfaces(name,version,close,targets,stop,upload,complete);
            scene=base;
          }catch(error){
            if(!complete||signal?.aborted)throw error;
            console.warn('Using complete '+name,error);
          }
        }
        if(!scene)scene=await complete(signal,progress);
        progress?.(1);
        performance.mark('atlas-astc-'+name);
        return scene;
      }catch(error){
        if(signal?.aborted)throw error;
        console.warn('Using original '+name,error);
      }
    }
  }
  const scene=await original(name,version,signal);
  progress?.(1);
  return scene;
}

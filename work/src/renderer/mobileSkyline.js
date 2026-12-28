import * as T from 'three';
import {gpuGeometry,gpuTexture} from './residency.js';
import {unzip} from '../bytes64.js';
import {download} from './download.js';
import {facadeDepth} from '../facade.js';

function skylineMesh(buffer,pack,index){
  const size=new DataView(buffer).getUint32(0,true);
  const header=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,size)));
  const {item,format}=header;
  if(header.source!==pack.source||header.astc!==pack.astc||header.i!==index||item.kind!=='buildings')
    throw Error('Stale skyline item');
  const {n,faces,bounds:b}=item,[width,height,levels]=format;
  if(![n,faces,width,height,levels].every(x=>Number.isInteger(x)&&x>0)||levels>14||width>8192||height>8192)
    throw Error('Invalid skyline dimensions');
  // All attributes and mips are views of this single item, not the whole city.
  const start=4+Math.ceil(size/4)*4;
  const Index=n>65535?Uint32Array:Uint16Array;
  const indices=new Index(buffer,start+Math.ceil(10*n/4)*4,faces*3);
  let offset=indices.byteOffset+indices.byteLength;
  const mips=[];
  for(let i=0;i<levels;i++){
    const w=Math.max(1,width>>i),h=Math.max(1,height>>i);
    const length=16*Math.ceil(w/6)*Math.ceil(h/6);
    mips.push({width:w,height:h,data:new Uint8Array(buffer,offset,length)});
    offset+=length;
  }
  if(offset!==buffer.byteLength)throw Error('Invalid skyline size');
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(new Uint16Array(buffer,start,3*n),3,true));
  geometry.setAttribute('uv',new T.BufferAttribute(new Uint16Array(buffer,start+6*n,2*n),2,true));
  geometry.setIndex(new T.BufferAttribute(indices,1));
  // Positions are normalized survey codes. The mesh matrix restores metres
  // while the map's UV transform restores the exact survey rectangle.
  geometry.boundingBox=new T.Box3(new T.Vector3(),new T.Vector3(1,1,1));
  geometry.boundingSphere=geometry.boundingBox.getBoundingSphere(new T.Sphere());
  const map=new T.CompressedTexture(mips,width,height,T.RGBA_ASTC_6x6_Format);
  map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
  map.offset.set(b[3],b[4]);map.repeat.set(b[8],b[9]);
  map.anisotropy=item.glass?16:8;map.needsUpdate=true;
  const material=new T.MeshLambertMaterial({map,side:T.DoubleSide,flatShading:true,alphaTest:.4});
  if(item.glass){material.userData.panes={value:map};material.onBeforeCompile=facadeDepth}
  const mesh=new T.Mesh(geometry,material);
  mesh.position.set(b[0],b[2],-b[1]-b[6]);
  mesh.scale.set(b[5],b[7],b[6]);
  mesh.name=item.id;mesh.userData.kind=item.kind;mesh.userData.part=item.p;
  mesh.raycast=()=>{};mesh.receiveShadow=true;
  return mesh;
}

// False requests the ordinary scene path. Zone teardown already owns all
// attached objects, so a late response must never repopulate that group.
export async function streamSkyline(renderer,group,{camera,current,invalidate,signal,uploads}){
  if(!/^https?:$/.test(location.protocol)||!renderer.extensions.has('WEBGL_compressed_texture_astc')||
     renderer.capabilities.maxTextureSize<8192)return false;
  const versions=JSON.parse(document.documentElement.dataset.structures||'{}');
  const key='mobile-skyline',astc=versions['mobile-skyline-source']??versions['astc-skyline-structures'];
  if(!versions[key]||!versions['skyline-structures']||!astc)return false;
  const active=()=>!signal?.aborted&&current();
  const read=async(name,ext,size)=>{
    const url='scenes/'+name+'.'+ext+'?v='+versions[name];
    if(size!==undefined){
      if(!Number.isSafeInteger(size)||size<4||size>128*1024*1024)throw Error('Invalid skyline length');
      const bytes=await download(url,{signal,priority:'low'},unzip);
      if(bytes.byteLength!==size)throw Error('Truncated '+name);
      return bytes;
    }
    const response=await fetch(url,{signal});
    if(!response.ok)throw Error('Missing '+name);
    return ext==='json'?response.json():response.arrayBuffer();
  };
  const skyline=new T.Group();skyline.name='skyline-structures';
  try{
    if(!active())return true;
    const pack=await read(key,'json');
    if(pack.source!==versions['skyline-structures']||pack.astc!==astc||
       !pack.items?.length||pack.items.some((t,i)=>!t.version||t.version!==versions[key+'-'+i]))return false;
    const pending=pack.items.map(({bounds:b},i)=>({i,box:new T.Box3(
      new T.Vector3(b[0],b[2],-b[1]-b[6]),new T.Vector3(b[0]+b[5],b[2]+b[7],-b[1]))}));
    // A settled portrait camera sees only part of the panorama. Leave
    // the rest unrequested until the user turns or rotates the phone.
    const view=new T.Frustum(),matrix=new T.Matrix4();
    const needed=()=>{
      if(!camera.isPerspectiveCamera)return true;
      view.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      return pending.some(item=>view.intersectsBox(item.box));
    };
    while(pending.length){
      await uploads?.waitForView(signal,needed);
      if(!active())return true;
      pending.sort((a,b)=>a.box.distanceToPoint(camera.position)-b.box.distanceToPoint(camera.position));
      const index=uploads&&camera.isPerspectiveCamera?pending.findIndex(item=>view.intersectsBox(item.box)):0;
      if(index<0)continue;
      const [{i}]=pending.splice(index,1),load=()=>read(key+'-'+i,'bin',pack.items[i].uncompressed);
      const data=await (uploads?uploads.upload(load):load());
      if(!active())return true;
      const mesh=skylineMesh(data,pack,i);
      gpuGeometry(mesh);gpuTexture(mesh.material.map);
      if(!skyline.parent)group.add(skyline);
      skyline.add(mesh);invalidate();
    }
    return true;
  }catch(error){
    if(!active())return true;
    skyline.removeFromParent();
    for(const mesh of skyline.children){
      mesh.geometry.dispose();mesh.material.map.dispose();mesh.material.dispose();
    }
    console.warn('Using original skyline',error);
    return false;
  }
}

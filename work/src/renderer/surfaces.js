import * as T from 'three';
import {raySource} from './mobileBlocks.js';
import {bytes64} from '../bytes64.js';
import {rayFocus,nearbyFaces} from './mobileRayScene.js';

// A small atlas for secondary intersections. The primary pass keeps every
// original texture at its native resolution. UV wrapping is per cell.
export const side=8,cell=384,atlasSize=4096;
// Fixed cells for wrapping material textures, shelves for unique printed
// labels in the two remaining margins. Keep RGBA so text can be cut out
// against the actual glazing or wall hit farther along the same ray.
function printedUVs(jobs,ctx,size){
  const maps=new Set();
  for(const {o} of jobs)if(o.userData.print&&o.material.map?.image?.width&&!o.material.map.isCompressedTexture)maps.add(o.material.map);
  const factor=size/atlasSize,edge=side*cell*factor;
  const images=[...maps].sort((a,b)=>b.image.height-a.image.height);
  for(let scale=.5*factor;scale>=.12*factor;scale*=.8){
    const rects=new Map();
    const strips=[[edge,0,size,edge],[0,edge,size,size]];
    let i=0,x=edge,y=0,next=0;
    for(const map of images){
      const w=Math.max(12,Math.ceil(map.image.width*scale)),h=Math.max(12,Math.ceil(map.image.height*scale));
      if(x+w+8>strips[i][2]){x=strips[i][0];y=next}
      if(y+h+8>strips[i][3]||x+w+8>strips[i][2]){
        if(++i===strips.length)break;
        [x,y]=strips[i];next=y;
        if(y+h+8>strips[i][3]||x+w+8>strips[i][2])break;
      }
      rects.set(map,{x:x+4,y:y+4,w,h});
      x+=w+8;
      next=Math.max(next,y+h+8);
    }
    if(rects.size<images.length&&scale*.8>=.12*factor)continue;
    for(const [map,{x,y,w,h}] of rects){
      ctx.save();ctx.translate(x,y);
      if(map.flipY){ctx.translate(0,h);ctx.scale(1,-1)}
      ctx.drawImage(map.image,0,0,w,h);ctx.restore();
    }
    return rects;
  }
}
async function atlas(jobs,signal,size,printSize){
  const tile=cell*size/atlasSize;
  const slots=new Map(),canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const release=()=>{canvas.width=canvas.height=1};
  try{
    const ctx=canvas.getContext('2d',{alpha:true});
    ctx.imageSmoothingQuality='high';
    const priority=o=>o.userData.district?0:o.userData.kind?o.userData.place?2:3:1;
    const sorted=jobs.filter(j=>j.uv&&j.o.material.map&&!j.o.userData.print).sort((a,b)=>priority(a.o)-priority(b.o));
    for(const {o} of sorted){
      if(slots.size===side*side)break;
      const tex=o.material.map,im=tex.image;
      if(!im?.width||slots.has(tex)||im.data)continue;
      const source=raySource(tex);
      if(tex.isCompressedTexture&&!source)continue;
      signal.throwIfAborted();
      const image=source?await createImageBitmap(new Blob([bytes64(source)],{type:'image/webp'}),
        {resizeWidth:tile,resizeHeight:tile,colorSpaceConversion:'none'}):im;
      const k=slots.size;
      ctx.save();
      ctx.translate(k%side*tile,Math.floor(k/side)*tile);
      if(tex.flipY){ctx.translate(0,tile);ctx.scale(1,-1)}
      try{signal.throwIfAborted();ctx.drawImage(image,0,0,tile,tile)}
      finally{ctx.restore();if(source)image.close()}
      slots.set(tex,k);
    }
    signal.throwIfAborted();
    // Keep indoor signs in the same slots as desktop, including padding.
    // Scaling only the raster avoids losing labels to the smaller shelves.
    if(printSize!==size)ctx.scale(size/printSize,size/printSize);
    const prints=printedUVs(jobs,ctx,printSize);
    const texture=new T.CanvasTexture(canvas);
    texture.flipY=false;texture.colorSpace=T.SRGBColorSpace;
    if(size<atlasSize){
      texture.onUpdate=release;
      texture.addEventListener('dispose',release);
    }
    return {slots,texture,prints};
  }catch(error){release();throw error}
}
function tintFor(obj){
  if(obj.userData.kind==='ground')return [.29,.337,.226];
  if(obj.userData.kind==='buildings')return [.53,.47,.394];
  if(obj.userData.kind==='tree')return [.106,.285,.061];
  if(obj.userData.kind)return [.4,.41,.38];
  return obj.material.color?.toArray()||[.4,.4,.4];
}
// BVH construction changes the index order, never the vertex order.
// Fill the final RGBA32F layout in place so a walk does not need a second
// full-size copy of its tints and UVs in the ray worker.
export function vertexTexture(count){
  const size=Math.ceil(Math.sqrt(count))||1;
  const texture=new T.DataTexture(new Float32Array(4*size*size),size,size,T.RGBAFormat,T.FloatType);
  texture.internalFormat='RGBA32F';
  texture.needsUpdate=true;
  return texture;
}
export async function collectedGeometry(root,signal,view){
  signal.throwIfAborted();
  const focus=view&&!view.indoor&&rayFocus(view),bounds=new T.Box3();
  const identityMatrix=new T.Matrix4();
  let jobs=[];
  let verts=0,indices=0,irradiance=null;
  function append(o,g,m,canopy=false){
    const a=g.attributes;
    if(!a?.position)return;
    let lowerBound=0;
    if(focus){
      if(o.userData.gpuOnly||!a.position.array)return;
      if(!g.boundingBox)g.computeBoundingBox();
      const box=m.equals(identityMatrix)?g.boundingBox:bounds.copy(g.boundingBox).applyMatrix4(m);
      lowerBound=box.distanceToPoint(focus.point);
      if(lowerBound>focus.radius)return;
    }
    const c=a.color?.count===a.position.count?a.color:null;
    const light=o.userData.district&&o.material.aoMap?a.uv1:null;
    jobs.push({o,lowerBound,a:a.position,c,uv:canopy?null:a.uv,light,i:g.index,m:m.clone()});
  }
  root.updateWorldMatrix(true,true);
  const tree=new T.IcosahedronGeometry(.445,0);
  const crown=new T.IcosahedronGeometry(1,0);
  tree.scale(.885,.76,.88);tree.translate(0,.694,0);
  root.traverseVisible(o=>{
    if(!o.isMesh||!o.geometry||o.isLine||o.userData.noTrace)return;
    const mat=o.material;
    if(mat.isLineMaterial||mat.transparent&&mat.opacity<.9&&!o.userData.print)return;
    for(let p=o.parent;p;p=p.parent)if(p.userData.noTrace)return;
    if(o.userData.print){
      if(o.isInstancedMesh){
        const m=new T.Matrix4();
        for(let i=0;i<o.count;i++){
          o.getMatrixAt(i,m);
          append(o,o.geometry,m.premultiply(o.matrixWorld));
        }
      }else append(o,o.geometry,o.matrixWorld);
      return;
    }
    if(o.isInstancedMesh){
      if(o.userData.kind!=='tree')return;
      // Trace a separate volume for each group of leaf cards. They cast
      // dappled shadows while rays passing between boughs can reach the sun.
      const m=new T.Matrix4(),branch=new T.Matrix4();
      const lobes=o.geometry.userData.volumes;
      if(!lobes&&o.userData.part!==1)return;
      // Nearby roadside crowns are replaced by solid shoots. Trace the
      // complete surveyed volumes even when the far batch has no instances.
      const all=o.userData.volumeMatrices;
      for(let i=0;i<(all?all.length/16:o.count);i++){
        if(all)m.fromArray(all,i*16);else o.getMatrixAt(i,m);
        m.premultiply(o.matrixWorld);
        if(lobes){
          for(const [x,y,z,r] of lobes){
            branch.makeScale(1.149*r,.965*r,1.151*r).setPosition(x,y,z).premultiply(m);
            append(o,crown,branch,true);
          }
        }else append(o,tree,m,true);
      }
    }else if(mat.isMeshStandardMaterial||mat.isMeshLambertMaterial||o.name==='Interior · lamp'||mat.name==='lit'||mat.name==='display'){
      append(o,o.geometry,o.matrixWorld);
    }
  });
  // Jobs retain their attributes. Neither temporary mesh needs GPU state.
  tree.dispose();crown.dispose();
  if(focus)jobs=await nearbyFaces(jobs,focus,signal);
  signal.throwIfAborted();
  if(!jobs.length)throw new Error('The scene has no surfaces to trace.');
  // The BVH reorders indices but preserves vertex numbers. A single range
  // comparison identifies city shells without sampling the tint texture.
  let shellVertices=0;
  const order=o=>o.userData.passage?-1:o.userData.print?1:0;
  jobs.sort((a,b)=>order(a.o)-order(b.o));
  const size=focus?1024:view?.indoor?2048:atlasSize;
  const printSize=view?.indoor?atlasSize:size;
  const {slots,texture,prints}=await atlas(jobs,signal,size,printSize);
  jobs=jobs.filter(j=>!j.o.userData.print||prints.has(j.o.material.map));
  for(const j of jobs){
    if(j.light)irradiance=j.o.material.aoMap;
    j.count??=j.a.count;
    verts+=j.count;
    indices+=j.corners?j.count:j.i?.count??j.count;
    if(j.o.userData.passage)shellVertices+=j.count;
  }
  if(!verts){texture.dispose();throw new Error('The scene has no printable surfaces to trace.')}
  let printStart=verts;
  const array=new Float32Array(3*verts),ind=new Uint32Array(indices);
  let v=0,k=0,remaining=8192,start=performance.now();
  async function handBack(){
    if(globalThis.scheduler?.yield)await globalThis.scheduler.yield();
    else await new Promise(resolve=>setTimeout(resolve,0));
    signal.throwIfAborted();
    start=performance.now();
  }
  // The worker needs only positions and indices. Keep the same vertex
  // offsets for the surface maps, which can be filled while it sorts faces.
  const pt=new T.Vector3();
  try{
    signal.throwIfAborted();
    for(const j of jobs){
      if(j.o.userData.print)printStart=Math.min(printStart,v);
      j.offset=v;
      const a=j.a;
      if(!j.corners&&a.isBufferAttribute&&!a.normalized&&a.itemSize===3&&a.array instanceof Float32Array&&j.m.equals(identityMatrix)){
        array.set(a.array,v*3);
      }else for(let i=0;i<j.count;i++){
        pt.fromBufferAttribute(a,j.corners?j.corners[i]:i).applyMatrix4(j.m).toArray(array,(v+i)*3);
        if(--remaining===0){
          remaining=8192;
          if(performance.now()-start>7)await handBack();
        }
      }
      const indices=j.corners?null:j.i,count=indices?.count??j.count;
      for(let i=0;i<count;i++){
        ind[k++]=(indices?indices.getX(i):i)+v;
        if(--remaining===0){
          remaining=8192;
          if(performance.now()-start>7)await handBack();
        }
      }
      v+=j.count;
    }
  }catch(error){texture.dispose();throw error}
  const tint=vertexTexture(verts),uv=vertexTexture(verts);
  async function fillSurfaces(){
    signal.throwIfAborted();
    const color=tint.image.data,coords=uv.image.data;
    for(const j of jobs){
      const v=j.offset;
      const mat=j.o.material,map=mat.map,key=j.uv?slots.get(map):undefined;
      const rect=prints.get(map);
      const base=key===undefined?tintFor(j.o):mat.color.toArray();
      const scale=mat.isMeshBasicMaterial?(mat.name==='display'?1.91:5.18):1;
      // w identifies the texture slot, baked irradiance and light emission.
      const tag=rect?(mat.isMeshBasicMaterial?257:256):
        mat.isMeshBasicMaterial?-1:(j.light?128:0)+(key===undefined?0:key+1);
      for(let k=0;k<j.count;k++){
        const n=(v+k)*4,i=j.corners?j.corners[k]:k;
        if(j.c)pt.fromBufferAttribute(j.c,i).multiplyScalar(scale).toArray(color,n);
        else {color[n]=base[0];color[n+1]=base[1];color[n+2]=base[2]}
        color[n+3]=tag;
        if(rect){
          coords[n]=(rect.x+.5+(rect.w-1)*j.uv.getX(i))/printSize;
          coords[n+1]=(rect.y+.5+(rect.h-1)*j.uv.getY(i))/printSize;
        }else if(key!==undefined){
          coords[n]=j.uv.getX(i)*map.repeat.x+map.offset.x;
          coords[n+1]=j.uv.getY(i)*map.repeat.y+map.offset.y;
        }
        if(j.light){
          coords[n+2]=j.light.getX(i);
          coords[n+3]=j.light.getY(i);
        }
        // A single campus mesh can have several hundred thousand vertices.
        // Check the time within it as well as between small instanced parts.
        if(--remaining===0){
          remaining=8192;
          if(performance.now()-start>7)await handBack();
        }
      }
    }
  }
  return {buffers:{position:array,index:ind.subarray(0,k)},fillSurfaces,tint,coords:uv,texture,irradiance,shellVertices,printStart};
}

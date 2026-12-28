import * as T from 'three';

// Only secondary rays use this stream. Even an indexed mesh covering the
// entire campus can contribute at most 196608 corners (8.25 MiB for XYZ,
// tint, UV and index). No source-sized scratch array or mesh clone.
const limit=65536;
export function rayFocus({camera,target}){
  const range=camera.position.distanceTo(target);
  const point=target.clone();
  // On foot include the pavement and facades just ahead of the viewer.
  if(range<8)point.addScaledVector(camera.getWorldDirection(new T.Vector3()),5);
  return {point,radius:Math.max(48,Math.min(350,range*1.5))};
}

export async function nearbyFaces(jobs,{point,radius},signal){
  // Max heap. Replace the farthest face as closer faces arrive, independent
  // of the order of city tiles, tree instances and large merged batches.
  const distances=new Float64Array(limit),faces=new Uint32Array(limit),owners=[];
  let size=0;
  function keep(distance,job,face){
    if(distance>radius*radius||size===limit&&distance>=distances[0])return;
    let i;
    if(size<limit){
      i=size++;
      while(i){
        const parent=(i-1)>>1;
        if(distances[parent]>=distance)break;
        distances[i]=distances[parent];owners[i]=owners[parent];faces[i]=faces[parent];
        i=parent;
      }
    }else{
      i=0;
      while(2*i+1<size){
        let child=2*i+1;
        if(child+1<size&&distances[child+1]>distances[child])child++;
        if(distances[child]<=distance)break;
        distances[i]=distances[child];owners[i]=owners[child];faces[i]=faces[child];
        i=child;
      }
    }
    distances[i]=distance;owners[i]=job;faces[i]=face;
  }

  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),identity=new T.Matrix4();
  // Distance to the triangle's box, not to its nearest corner. A floor
  // spanning the view can have every corner well outside the search.
  function axis(v,x,y,z){
    return Math.max(0,Math.min(x,y,z)-v,v-Math.max(x,y,z));
  }
  function distance(x,y,z,u,v,w,r,s,t){
    const dx=axis(point.x,x,u,r),dy=axis(point.y,y,v,s),dz=axis(point.z,z,w,t);
    return dx*dx+dy*dy+dz*dz;
  }
  let remaining=4096,start=performance.now();
  for(const j of jobs){
    // The search radius shrinks as the nearest set fills. Reuse the
    // transformed box test made during collection to reject whole batches.
    if(size===limit&&j.lowerBound>Math.sqrt(distances[0])+1e-6)continue;
    const count=j.i?.count??j.a.count;
    const raw=j.a.itemSize===3&&!j.a.normalized&&!j.a.isInterleavedBufferAttribute&&
      j.a.array instanceof Float32Array&&j.m.equals(identity)?j.a.array:null;
    const id=j.i?.array;
    for(let i=0;i<count;i+=3){
      if(raw){
        const x=3*(id?id[i]:i),y=3*(id?id[i+1]:i+1),z=3*(id?id[i+2]:i+2);
        keep(distance(raw[x],raw[x+1],raw[x+2],raw[y],raw[y+1],raw[y+2],raw[z],raw[z+1],raw[z+2]),j,i);
      }else{
        a.fromBufferAttribute(j.a,j.i?j.i.getX(i):i).applyMatrix4(j.m);
        b.fromBufferAttribute(j.a,j.i?j.i.getX(i+1):i+1).applyMatrix4(j.m);
        c.fromBufferAttribute(j.a,j.i?j.i.getX(i+2):i+2).applyMatrix4(j.m);
        keep(distance(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z),j,i);
      }
      if(--remaining===0){
        remaining=4096;
        if(performance.now()-start>7){
          if(globalThis.scheduler?.yield)await globalThis.scheduler.yield();
          else await new Promise(resolve=>setTimeout(resolve,0));
          signal.throwIfAborted();
          start=performance.now();
        }
      }
    }
  }
  for(let i=0;i<size;i++){
    const j=owners[i];
    j.count=(j.count||0)+3;
  }
  const selected=jobs.filter(j=>j.count);
  for(const j of selected){j.corners=new Uint32Array(j.count);j.count=0}
  for(let i=0;i<size;i++){
    const j=owners[i];
    for(let k=faces[i];k<faces[i]+3;k++)j.corners[j.count++]=j.i?j.i.getX(k):k;
  }
  return selected;
}

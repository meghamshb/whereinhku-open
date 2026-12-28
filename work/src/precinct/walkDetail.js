import {unzip} from '../bytes64.js';
import {download} from '../renderer/download.js';
import {Box3,Vector3,Matrix4,Frustum} from 'three';

// The same packed part numbers drive signs, openings and facade trims.
// Keep the opening shells resident. Decode only one nearby building at a
// time and retain a margin so turning back cannot evict it immediately.
export function walkDetail(pack,version,{mount,unmount,current,signal,camera}){
  if(pack.source!==version||!pack.tiles?.length)throw Error('Stale precinct index');
  const tiles=pack.tiles.map((t,i)=>{
    if(t.name!=='walk-'+i||!/^[a-f0-9]{16}$/.test(t.version)||!t.parts?.length||
       t.bounds?.length!==6||!t.bounds.every(Number.isFinite)||!Number.isInteger(t.length)||t.length<=0)
      throw Error('Invalid precinct tile '+i);
    return {...t,box:new Box3(new Vector3().fromArray(t.bounds),new Vector3().fromArray(t.bounds,3))};
  });
  let pending,eye,start,waiting=[];
  // Reserve parallel requests for the confirmed origin. Responses stay
  // compressed until their turn in the single inflate and mount queue.
  const requests=new Map();
  function requestTile(t){
    if(requests.has(t))return requests.get(t);
    const request=new AbortController();
    const response=download('scenes/'+t.name+'.bin?v='+t.version,
      {signal:request.signal,priority:start?'high':'auto',idle:7000},body=>new Response(body).blob())
      .catch(error=>({error}));
    const job={tile:t,request,response};
    requests.set(t,job);
    return job;
  }
  const view=new Frustum(),matrix=new Matrix4();
  const active=()=>!signal.aborted&&current();
  function finish(){
    for(const resolve of waiting)resolve();
    waiting=[];
  }
  function release(t){
    const meshes=t.meshes;
    t.meshes=null;
    if(meshes)unmount(meshes);
  }
  signal.addEventListener('abort',()=>{
    for(const job of requests.values())job.request.abort();
    requests.clear();
    finish();
    for(const t of tiles)release(t);
  },{once:true});
  async function load({tile:t,request,response}){
    const valid=()=>active()&&!request.signal.aborted;
    try{
      const result=await response;
      if(!valid())return;
      if(result.error)throw result.error;
      const bytes=await unzip(result.stream());
      if(bytes.byteLength!==t.length)throw Error('Truncated '+t.name);
      if(!valid())return;
      t.meshes=await mount(t.parts,bytes,valid);
      if(!valid())release(t);
    }catch(error){
      if(!valid())return;
      t.retry=performance.now()+5000;
      t.failedStart=start;
      console.warn('Keeping opening geometry for '+t.name,error);
    }finally{
      requests.delete(t);pending=null;
      if(active())update();else finish();
    }
  }
  function update(at){
    if(!active())return;
    if(at)eye=at;
    if(camera)view.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    let next,best=Infinity;
    const nearby=start?[]:null;
    const now=performance.now();
    for(const t of tiles){
      const d=eye?t.box.distanceToPoint(eye):Infinity;
      const approach=start?t.box.distanceToPoint(start):Infinity;
      const close=approach<28;
      const visible=!camera||view.intersectsBox(t.box);
      if(t.meshes){
        if(approach>=28&&d>(visible?98:48)&&!(t.hold>now))release(t);
        continue;
      }
      if(t.retry>now||start&&t.failedStart===start)continue;
      if(close)nearby.push({tile:t,approach});
      if(!close&&d>=(visible?64:32))continue;
      const score=close?approach-100:d;
      if(score<best){best=score;next=t}
    }
    const starting=!!nearby?.length;
    if(!starting)finish();
    for(const [tile,job] of requests){
      if(job===pending||start&&tile.box.distanceToPoint(start)<28)continue;
      job.request.abort();requests.delete(tile);
    }
    if(starting){
      nearby.sort((a,b)=>a.approach-b.approach);
      for(const {tile} of nearby){
        if(requests.size>=4)break;
        requestTile(tile);
      }
    }
    if(pending){
      // Let nearby work finish across small turns. A route start gets
      // priority over a fetch queued for the previous camera.
      const t=pending.tile;
      if((!start||t.box.distanceToPoint(start)>=28)&&
         (starting||!eye||t.box.distanceToPoint(eye)>90))pending.request.abort();
    }else if(next){
      pending=requestTile(next);
      void load(pending).catch(error=>{finish();console.warn('Walk update failed',error)});
    }
    return starting;
  }
  function focus(point){
    // startTrip releases focus before the camera flies to the first point.
    // Keep those already loaded meshes through that short transition.
    if(!point&&start)for(const t of tiles){
      if(t.meshes&&t.box.distanceToPoint(start)<28)t.hold=performance.now()+3000;
    }
    start=point?new Vector3().fromArray(point):null;
    return update();
  }
  return {update,focus,ready(point){
    if(!focus(point))return null;
    return new Promise(resolve=>waiting.push(resolve));
  }};
}

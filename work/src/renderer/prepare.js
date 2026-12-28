import {MeshBVHUniformStruct} from 'three-mesh-bvh';
import {collectedGeometry} from './surfaces.js';

// The HTML contains the exact worker for this viewer, including offline.
// Reuse its source across rooms, but never share mutable mesh buffers.
let source;
function workerText(){
  return source??=JSON.parse(document.getElementById('rayWorker').textContent);
}
function buildTree(text,buffers,signal){
  return new Promise((resolve,reject)=>{
    const url=URL.createObjectURL(new Blob([text],{type:'text/javascript'}));
    let worker;
    try{worker=new Worker(url,{name:'HKU • ray mesh'})}
    finally{URL.revokeObjectURL(url)}
    const abort=()=>done(signal.reason);
    const timeout=setTimeout(()=>done(Error('Ray geometry took longer than 45 s')),45000);
    function done(error,value){
      clearTimeout(timeout);
      signal.removeEventListener('abort',abort);
      worker.terminate();
      if(error)reject(error);
      else resolve(value);
    }
    signal.addEventListener('abort',abort,{once:true});
    worker.onmessage=e=>done(null,e.data);
    worker.onerror=e=>done(Error(e.message||'Ray mesh could not be built'));
    worker.onmessageerror=()=>done(Error('Ray texture transfer failed'));
    try{worker.postMessage(buffers,Object.values(buffers).map(a=>a.buffer))}
    catch(error){done(error)}
  });
}
export async function prepare(root,signal,view){
  const source=workerText();
  signal.throwIfAborted();
  const {buffers,fillSurfaces,texture,tint,coords,irradiance,shellVertices,printStart}=await collectedGeometry(root,signal,view);
  try{
    signal.throwIfAborted();
    const triangles=buffers.index.length/3;
    const [data]=await Promise.all([buildTree(source,buffers,signal),fillSurfaces()]);
    signal.throwIfAborted();
    const model=new MeshBVHUniformStruct();
    for(const [key,raw] of Object.entries(data)){
      Object.assign(model[key],raw);
      model[key].needsUpdate=true;
    }
    return {model,tint,coords,atlas:texture,baked:irradiance,triangles,shellVertices,printStart};
  }catch(error){
    texture.dispose();tint.dispose();coords.dispose();
    throw error;
  }
}

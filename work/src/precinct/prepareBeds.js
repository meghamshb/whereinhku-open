import {inflate} from '../assets.js';

// Share one short-lived worker across the opening jobs. Limit the phone to
// one decompression workspace and hand ownership of the final buffers back.
let source,worker,idle,queue=Promise.resolve();
function stop(){
  worker?.terminate();
  worker=null;
}
export function prepareScene(kind,input){
  const script=globalThis.document?.getElementById?.('bedWorker');
  if(!script||typeof Worker==='undefined')return Promise.resolve(null);
  const task=queue.then(async()=>{
    clearTimeout(idle);
    if(!worker){
      source??=await inflate(script.textContent);
      const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
      try{worker=new Worker(url,{name:'WhereInHKU campus'})}
      finally{URL.revokeObjectURL(url)}
    }
    return new Promise(resolve=>{
      function finish(result){
        clearTimeout(timer);
        worker.onmessage=worker.onmessageerror=worker.onerror=null;
        if(result)idle=setTimeout(stop,1000);
        else stop();
        resolve(result);
      }
      const timer=setTimeout(()=>finish(null),8000);
      worker.onmessage=event=>finish(event.data);
      worker.onmessageerror=()=>finish(null);
      worker.onerror=event=>{event.preventDefault();finish(null)};
      performance.mark('atlas-'+kind+'-start');
      try{worker.postMessage({kind,...input})}
      catch{finish(null)}
    });
  }).catch(()=>{stop();return null});
  // Never hold on to the last reply through the queue.
  queue=task.then(result=>{performance.mark('atlas-'+kind+(result?'-prepared':'-fallback'))});
  return task;
}
export function prepareBeds(sites,lite){
  return prepareScene('beds',{sites,lite});
}

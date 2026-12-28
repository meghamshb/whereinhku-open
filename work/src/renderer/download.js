// Give a slow link as much total time as it needs, but never let a dead
// connection hold a walk. Fetch resolves at the headers, so the deadline
// must cover the last byte as well. Keep cancellation owned by the caller.
export async function download(url,{signal,priority='auto',idle=15000},read){
  signal?.throwIfAborted();
  const controller=new AbortController();
  const cancel=()=>controller.abort(signal.reason);
  signal?.addEventListener('abort',cancel,{once:true});
  let timer;
  function progress(){
    clearTimeout(timer);
    timer=setTimeout(()=>controller.abort(new DOMException('No scene data received','TimeoutError')),idle);
  }
  try{
    progress();
    const response=await fetch(url,{priority,signal:controller.signal});
    if(!response.ok)throw Error('Unavailable '+url);
    progress();
    const body=response.body.pipeThrough(new TransformStream({
      transform(chunk,stream){progress();stream.enqueue(chunk)}
    }),{signal:controller.signal});
    const result=await read(body,controller.signal);
    controller.signal.throwIfAborted();
    return result;
  }finally{
    clearTimeout(timer);
    signal?.removeEventListener('abort',cancel);
  }
}

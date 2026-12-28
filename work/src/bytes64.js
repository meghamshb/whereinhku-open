import {gunzipSync} from 'three/addons/libs/fflate.module.js';

// The same gzip scene format is used by the viewer and its geometry worker.
// Older WebGL2 browsers still need a way to read it without native streams.
export async function unzip(stream){
  if(globalThis.DecompressionStream){
    return new Response(stream.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }
  const bytes=new Uint8Array(await new Response(stream).arrayBuffer());
  const out=gunzipSync(bytes);
  return out.byteLength===out.buffer.byteLength?out.buffer:out.slice().buffer;
}
export function bytes64(s){
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);
  const b=atob(s),a=new Uint8Array(b.length);
  for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);
  return a;
}

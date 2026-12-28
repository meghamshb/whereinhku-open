import * as T from 'three';
import {bytes64,inflate} from '../assets.js';
import {panes,reflecting} from './models.js';

// Panes of the library that stand in the open air, found once by measuring
// the sky above them (studio/facades/exposed.mjs). Two bits per triangle say
// whether it does, and which side is out. They leave their part and return as
// glass that reflects; everything indoors keeps its own.
export async function windows(marks){
  const bits=new Map(await Promise.all(Object.entries(marks||{}).map(async([k,b])=>[+k,new Uint8Array(await inflate(b))])));
  const own=new Map();
  function material(from,m){
    if(!own.has(m)){
      const to=from.clone(),clear=m==='glass'||m==='pane';
      to.onBeforeCompile=(shader,r)=>{from.onBeforeCompile.call(from,shader,r);clear?reflecting(shader):panes(shader,m==='paint')};
      to.customProgramCacheKey=()=>from.customProgramCacheKey()+'-outside-'+m;own.set(m,to);
    }
    return own.get(m);
  }
  // Must run on the whole part, before any other trim renumbers it.
  function split(geometry,index){
    const mark=bits.get(index);if(!mark)return null;
    const ix=geometry.index.array,stay=[],go=[];
    for(let i=0,t=0;i<ix.length;i+=3,t++){
      const side=mark[t>>2]>>(t%4*2)&3;
      if(!side)stay.push(ix[i],ix[i+1],ix[i+2]);
      else if(side===1)go.push(ix[i],ix[i+1],ix[i+2]);
      else go.push(ix[i],ix[i+2],ix[i+1]);
    }
    if(!go.length)return null;
    const outer=geometry.clone();outer.setIndex(new T.BufferAttribute(new ix.constructor(go),1));
    geometry.setIndex(new T.BufferAttribute(new ix.constructor(stay),1));
    return outer;
  }
  return {split,material};
}

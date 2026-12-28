import {bedGeometry} from './planting.js';
import {prepareShape} from './modelShapes.js';
import {preparePatch} from './terrainPatch.js';
import {bytes64,unzip} from '../bytes64.js';
import {canopyGrid,canopyBuffers} from '../renderer/canopyGrid.js';

// Only structured data crosses threads. Three materials, the WebGL
// context and the live scene stay with the renderer.
self.onmessage=async({data})=>{
  try{
    if(data.kind==='canopy'){
      const result=canopyGrid(data);
      self.postMessage(result,canopyBuffers(result));return;
    }
    let batches;
    if(data.kind==='models'||data.kind==='terrain'){
      const raw=await unzip(new Blob([bytes64(data.raw)]).stream());
      const prepare=data.kind==='terrain'?preparePatch:prepareShape;
      batches=data.parts.map(p=>prepare(p,raw));
    }else{
      batches=bedGeometry(data.sites,data.lite,'instances');
    }
    self.postMessage(batches,batches.flatMap(b=>Object.values(b.fields).map(a=>a.buffer)));
  }catch{self.postMessage(null)}
};

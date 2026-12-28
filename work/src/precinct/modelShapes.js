import {Box3,BufferAttribute,BufferGeometry,Sphere,Vector3} from 'three';
import {geometry,compactGeometry} from './geometry.js';
import {fitTangLanding} from './tangCourt.js';
import {fitTsuiRoof} from './tsuiShell.js';
import {fitSwireRails} from './swireRamp.js';
import {seatFlyover} from './flyoverPiers.js';

export function fittedShape(p,data,light){
  const g=geometry(p,data,light);
  fitTsuiRoof(p,g);
  fitSwireRails(p,g);
  seatFlyover(p,g);
  fitTangLanding(p,g);
  return g;
}

// The open-sky UV pair is shared by every vertex. The main thread gets
// its value from the lawn after the model job has already started.
export function prepareShape(p,data){
  const g=fittedShape(p,data,[1,1]);
  // Keep independent corners for the final Centennial exterior trim.
  const compact=!['CRT','CJT','CCT','CPD:bridge'].includes(p.place);
  if(compact)compactGeometry(g);
  const {position,normal,color,uv}=g.attributes;
  const {min,max}=g.boundingBox,{center,radius}=g.boundingSphere;
  return {compact,min:min.toArray(),max:max.toArray(),center:center.toArray(),radius,
    fields:{position:position.array,normal:normal.array,color:color.array,uv:uv.array,index:g.index.array}};
}
export function restoreShape({fields,min,max,center,radius},light){
  const {position,normal,color,uv,index}=fields;
  const g=new BufferGeometry();
  g.setAttribute('position',new BufferAttribute(position,3));
  g.setAttribute('uv',new BufferAttribute(uv,2));
  const sky=new BufferAttribute(new Uint16Array(2*position.length/3),2,true);
  if(sky.count){
    sky.setXY(0,light[0],light[1]);
    const pairs=new Uint32Array(sky.array.buffer);
    pairs.fill(pairs[0]);
  }
  g.setAttribute('uv1',sky);
  g.setAttribute('normal',new BufferAttribute(normal,3,true));
  g.setAttribute('color',new BufferAttribute(color,3,true));
  g.setIndex(new BufferAttribute(index,1));
  g.boundingBox=new Box3(new Vector3(...min),new Vector3(...max));
  g.boundingSphere=new Sphere(new Vector3(...center),radius);
  return g;
}

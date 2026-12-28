import {BufferAttribute,BufferGeometry,Sphere,Vector3} from 'three';
import {unpack,level} from '../renderer/surveyMesh.js';
import {fitBank} from './campusTerrain.js';

// Only send the replacement pieces, in the same order as the scene.
// The remaining ground and the roads still get their normal fitting pass.
export function preparePatch({key,info,ground},bytes){
  const g=unpack(info,bytes);
  if(ground){level(g);fitBank(g)}
  const {position,normal,uv,campusCut}=g.attributes;
  const fields={position:position.array,normal:normal.array,uv:uv.array,index:g.index.array};
  if(campusCut)fields.cut=campusCut.array;
  const {center,radius}=g.boundingSphere;
  return {key,fields,center:center.toArray(),radius};
}

export function restorePatch({fields,center,radius}){
  const {position,normal,uv,index,cut}=fields,g=new BufferGeometry();
  g.setAttribute('position',new BufferAttribute(position,3));
  g.setAttribute('uv',new BufferAttribute(uv,2));
  g.setAttribute('normal',new BufferAttribute(normal,3));
  g.setIndex(new BufferAttribute(index,1));
  if(cut)g.setAttribute('campusCut',new BufferAttribute(cut,2,true));
  g.boundingSphere=new Sphere(new Vector3(...center),radius);
  return g;
}

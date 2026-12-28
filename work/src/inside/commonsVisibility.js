// A floor may block sight of the next set of desks. Test the entire
// projected box, including its top, and leave a margin at every opening.
import {Frustum,Matrix4,Vector3} from 'three';
import {inRing} from './batch.js';

export const secondaryLayer=1;
function slab(height,outline,holes){
  const edges=[];
  for(const ring of [outline,...holes])for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
    edges.push([Math.min(x,u),Math.min(z,v),Math.max(x,u),Math.max(z,v)]);
  }
  return (eye,{min,max})=>{
    if((eye.y-height)*(min.y-height)>=0||(eye.y-height)*(max.y-height)>=0)return false;
    const a=(height-eye.y)/(min.y-eye.y),b=(height-eye.y)/(max.y-eye.y);
    const x0=eye.x+Math.min((min.x-eye.x)*a,(min.x-eye.x)*b)-.04;
    const z0=eye.z+Math.min((min.z-eye.z)*a,(min.z-eye.z)*b)-.04;
    const x1=eye.x+Math.max((max.x-eye.x)*a,(max.x-eye.x)*b)+.04;
    const z1=eye.z+Math.max((max.z-eye.z)*a,(max.z-eye.z)*b)+.04;
    // A box that touches any edge (even a hole entirely inside the
    // projection) cannot be certified hidden. Keep it in the render.
    for(const [x,z,u,v] of edges)if(x<=x1&&u>=x0&&z<=z1&&v>=z0)return false;
    const p=[x0,z0];
    return inRing(p,outline)&&!holes.some(r=>inRing(p,r));
  };
}

export function floorView(group,meshes,plan,roof,openings){
  const below=slab(-.351,plan.outline,plan.voids);
  const above=slab(roof,plan.outline,openings);
  const eye=new Vector3(),view=new Matrix4(),frustum=new Frustum();
  for(const m of meshes){
    m.geometry.computeBoundingBox();
    m.geometry.boundingBox.expandByScalar(.12);
    m.layers.enable(secondaryLayer);
  }
  return (camera,map)=>{
    group.updateWorldMatrix(true,false);
    group.worldToLocal(eye.copy(camera.position));
    view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(group.matrixWorld);
    frustum.setFromProjectionMatrix(view);
    for(const m of meshes){
      const box=m.geometry.boundingBox;
      // The main camera uses layer zero. Keep off-screen geometry in
      // shadow maps, reflection probes and the tracer's object traversal.
      if(!frustum.intersectsBox(box)||(map&&box.distanceToPoint(eye)>135)||below(eye,box)||above(eye,box))m.layers.disable(0);
      else m.layers.enable(0);
    }
  };
}

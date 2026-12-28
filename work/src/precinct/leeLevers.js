import {cos,sin,onPlan} from './grid.js';

// scripts/precinct/jl_corridor.py, classroom(106). A pair of 121 mm
// grips originally points across the leaf seam. R7 library-more stores
// each polygon separately. Only rotate the two grip cylinders (faces
// 50–72 and 125–147), leaving the hubs, locks and wired glass intact.
const grips=[[184,-66.933,1],[438,-66.781,-1]];
const height=95.91+1.043;
export function trimLeeLevers(shape,{place,m,i,n,faces}){
  if(place!=='JL:first'||m!=='inox'||i!==3586||n!==1304||faces!==372)return;
  const {position,normal}=shape.attributes;
  if(position.count!==n||normal.count!==n)return;
  // Check both spans before writing either one. Repeated calls and a
  // future scene with corrected hardware must leave its geometry alone.
  for(const [first,pivot,sign] of grips){
    let span=0;
    for(let v=first;v<first+78;v++){
      const [east,north]=onPlan(position.getX(v),position.getZ(v));
      const run=(north-pivot)*sign;
      if(Math.abs(east+.94)>.0153||Math.abs(position.getY(v)-height)>.0153||
        run<-.0002||run>.1212)return;
      span=Math.max(span,run);
    }
    if(span<.1208)return;
  }
  // A half-turn around the local east axis reverses north and height.
  // This is a proper rotation, preserving winding and face orientation.
  for(const [first,pivot] of grips)for(let v=first;v<first+78;v++){
    const x=position.getX(v),z=position.getZ(v);
    const across=2*(onPlan(x,z)[1]-pivot);
    position.setXYZ(v,x-sin*across,2*height-position.getY(v),z+cos*across);
    const a=normal.getX(v),c=normal.getZ(v),d=2*(sin*a-cos*c);
    normal.setXYZ(v,a-sin*d,-normal.getY(v),c+cos*d);
  }
  position.needsUpdate=normal.needsUpdate=true;
  shape.computeBoundingBox();shape.computeBoundingSphere();
}

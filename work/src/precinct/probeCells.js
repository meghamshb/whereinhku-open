import {Vector3} from 'three';
import {grid,onPlan} from './grid.js';

// Volumes are inscribed in the public corridor polygons at build time.
// Keep them in plan space. Rotation, floor datums and units must match
// the parallax projection in reflections.js.
export function probeCells(boxes){
  const cells=new Map();
  for(const [left,bottom,right,top,floor,height] of boxes){
    if(!(right>left&&top>bottom&&height>2&&Number.isFinite(floor)))throw Error('Invalid reflection volume');
    const cx=(left+right)*.5,cy=(bottom+top)*.5;
    const [x,y]=grid(cx,cy);
    const point=new Vector3(x,floor+1.62,-y);
    cells.set(point,{cx,cy,hx:(right-left)*.5,hy:(top-bottom)*.5,floor,height});
  }
  function pick(p,current){
    if(p.y<97||p.y>116)return;
    const [a,b]=onPlan(p.x,p.z);
    if(a< -402||a> -236||b< -21||b>69)return;
    let chosen,min=Infinity;
    for(const [v,{cx,cy,hx,hy,floor,height}] of cells){
      if(p.y<floor+.085||p.y>floor+height+.015)continue;
      // Small overlap at a jamb keeps a probe alive through a turn.
      // Bias the current cell to avoid recapturing six views on every step.
      const u=Math.abs(a-cx),w=Math.abs(b-cy);
      const boundary=Math.max(u-hx,w-hy,0);
      if(boundary>1.85)continue;
      const score=boundary*4+Math.hypot(u,w)*.35-(v===current?1.1:0);
      if(score<min){min=score;chosen=v}
    }
    return chosen;
  }
  return {pick,get:v=>cells.get(v)};
}

export function stackedPodium(p){
  if(p.y<96||p.y>116.4)return false;
  const [a,b]=onPlan(p.x,p.z);
  return a>=-401&&a<=-238&&b>=-20&&b<=68;
}

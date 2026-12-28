import {grid,onPlan} from './routes.js';
import {knowlesFloor,ground,plaza} from './knowlesGrade.js';
import {cymFloor} from './cymPlan.js';
import {tangFloor} from './tangCourt.js';
import {asianFloor} from './diningPlan.js';
import {shops} from './centennial.json';
import {shaw} from './levels.json';

function inside([x,y],ring){
  let result=false;
  let [px,py]=ring.at(-1);
  for(const [qx,qy] of ring){
    if((qy>y)!==(py>y)&&x<(px-qx)*(y-qy)/(py-qy)+qx)result=!result;
    px=qx;py=qy;
  }
  return result;
}
// Only mapped public spaces extend the walking strips, with the height of
// each entry level carried all the way through the test.
export function walkable(polys){
  return (p,height)=>{
    const tc=tangFloor(p,height);
    if(tc!==undefined)return tc??undefined;
    const xy=onPlan(...p);
    const floor=cymFloor(xy,height);
    if(floor!==undefined)return floor;
    const asian=asianFloor(xy,height);
    if(asian!==undefined)return asian??undefined;
    const kb=knowlesFloor(xy,height);
    if(kb!==undefined)return kb??undefined;
    const lobby=xy[0]>95.7&&xy[0]<111.16&&xy[1]>20.55&&xy[1]<33.55;
    for(const [e,[outline,...holes]] of polys){
      // A curved stair uses one short, oriented ramp per tread. Ordinary
      // ramps have a single grid axis and flat landings just a height.
      let h=e;
      if(Array.isArray(e))h=e.length===5?e[0]+e[1]*(xy[0]-e[3])+e[2]*(xy[1]-e[4]):
        e[0]+e[1]*(xy[e[3]??0]-e[2]);
      if(lobby&&h===plaza)h=ground;
      if(Math.abs(h-height)>.49||!inside(xy,outline))continue;
      if(!holes.some(r=>inside(xy,r)))return h;
    }
  };
}

const entries={
  'food-CCOutletB':{plane:shops.CCOutletB,axis:0,bay:0,slide:.825,radius:2.075},
  iw:{plane:[10.701,-37.2,91.61],axis:1,bay:.493,slide:-.97,radius:7.4},
  RHT:{plane:[115.77,shaw.doors-.087,91.61],axis:0,bay:.345,slide:-.686,radius:3.36},
  LIB:{plane:[7.02,26.63,89.635],axis:1,bay:1.946,slide:1.685},
  LIBG:{plane:[51.08,28.84,80.91],axis:0,bay:.669,slide:-1.337}
};
// Move the actual leaf, glazing stripe, dots and stainless return together.
// The central fixed panel and outer frames stay still.
export function doorAnimator(items,hinges=[]){
  const doors=items.map(({object,code,side})=>{
    const {plane,axis,bay,slide,radius=2.32}=entries[code];
    const pos=plane.slice();pos[axis]+=side*bay;
    const a=grid(0,0,0),b=axis?grid(0,-slide*side,0):grid(-slide*side,0,0);
    object.userData.noTrace=true;
    return {object,pos,radius,dx:b[0]-a[0],dz:a[1]-b[1],fraction:0};
  });
  // Keep handles and printed lettering out of the static bounce mesh.
  // The glazing pass uses the live world matrix of each moving pane.
  for(const {object} of hinges)object.userData.noTrace=true;
  return (w,dt)=>{
    const p=w.camera.position,[x,y]=onPlan(p.x,p.z);
    let change=false;
    for(const d of doors){
      const [a,b,h]=d.pos;
      const open=w.mode==='walk'&&!w.inside&&Math.abs(p.y-h-1.625)<.82&&Math.hypot(a-x,b-y)<d.radius;
      if(d.fraction===Number(open))continue;
      d.fraction=Math.min(1,Math.max(0,d.fraction+dt*(open?2.26:-1.285)));
      const u=d.fraction*d.fraction*(3-2*d.fraction);
      d.object.position.set(u*d.dx,0,u*d.dz);
      change=true;
    }
    // Open the pair together on approach from either side. A little
    // hysteresis prevents chatter when a walker stops at the threshold.
    for(const door of hinges){
      const [x,y,z]=door.threshold;
      const near=w.mode==='walk'&&!w.inside&&Math.abs(p.y-y-1.625)<.74&&
        Math.hypot(p.x-x,p.z-z)<(door.fraction>0?1.866:1.623);
      if(door.fraction===Number(near))continue;
      door.fraction=Math.min(1,Math.max(0,door.fraction+dt*(near?3.71:-1.57)));
      const u=door.fraction;
      door.object.rotation.y=door.turn*u*u*(3-2*u);
      change=true;
    }
    if(change)w.invalidate();
  };
}

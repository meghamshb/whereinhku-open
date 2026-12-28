import {grid,onPlan} from './grid.js';

// MC_CYMAC_01 looks back towards the large planter. The seats are returns
// along the west wall. Fit that recess between the wall and the bins below.
export const porchLevel=92.128;
// The tactile line remains the route anchor. Fit the sign and the door
// in the same bay so the sightline tracks the actual panel edges.
export const officeStop=[156.62,-42.811,porchLevel];
export const officeWindow={x:156.33,width:1.71,depth:44.04,door:157.788};

// Frame the two signs from the approach, staying on the tactile strip.
export function cymArrival(trip,aspect){
  if(trip.end.id==='cyUG')return {arrivalSpan:36};
  if(trip.end.id!=='cyOffice')return;
  const leg=trip.legs.at(-1);
  if(leg?.kind!=='walk'||leg.metres<2.9)return;
  const stopShort=leg.from.id==='cyDirectory'?2.53:2.37;
  const [x,,z]=trip.position(trip.total-stopShort).xyz;
  // Bisect the sightlines to the two ends. Looking at the midpoint
  // clips the nearer end on narrow displays.
  const endFace=[0,0];
  const front=officeWindow;
  for(const [u,v] of [[front.x-front.width/2,front.depth],[front.door+.139,43.998]]){
    const [e,n]=grid(u,-v,0);
    const d=Math.hypot(x-e,z+n);
    endFace[0]+=(x-e)/d;
    endFace[1]+=(z+n)/d;
  }
  return {stopShort,endFace,arrivalSpan:36,aimAt:aspect<.93?.132:.193,
    turnIn:Math.min(2.2,leg.metres-stopShort)};
}

const bed=[147.54,-46.455],radius=.982;
const ring={
  micro:[1.631,91.510,92.797],
  granite:[1.651,92.765,92.839],
  stone:[1.544,92.837,92.849]
};
export function fitPorchBed(shape,part){
  const spec=ring[part.m];
  if(part.place!=='CYMAC'||!spec)return;
  const [r,low,high]=spec;
  const p=shape.attributes.position,scale=radius/1.631;
  const [x,n]=grid(148.612,-46.537,0),[newX,newN]=grid(...bed,0);
  let changed=false;
  for(let i=0;i<p.count;i++){
    const y=p.getY(i);
    if(Math.min(Math.abs(y-low),Math.abs(y-high))>.001)continue;
    const dx=p.getX(i)-x,dz=p.getZ(i)+n;
    if(Math.abs(Math.hypot(dx,dz)-r)>.001)continue;
    p.setXYZ(i,newX+dx*scale,y,-newN+dz*scale);
    changed=true;
  }
  if(changed){shape.computeBoundingSphere();shape.computeBoundingBox()}
}

export function porchPlant(site){
  const [x,h,z]=site.at;
  if(h<92.4||h>92.77)return site;
  const [e,n]=onPlan(x,z);
  if(site.kind==='shrubs'&&Math.hypot(e-150.385,n+45.34)<.005)
    return {...site,spread:.579};
  const palm=site.kind==='palm';
  if(palm?Math.hypot(e-148.48,n+46.177)>.005:site.kind!=='shrubs'||Math.hypot(e-148.612,n+46.537)>.005)return site;
  const [a,b]=grid(bed[0],bed[1]+(palm?.16:0),h);
  return {...site,at:[a,h,-b],spread:radius-.133};
}

export function porchFloor(e,n,h){
  // The sloping handrail continues beyond both edges of the upper slab.
  // Include its short horizontal ends on the Shaw and CYM landings.
  if(e>150.83&&e<151.4&&n> -49.25&&n< -47.15){
    const level=91.61+.518*Math.max(0,Math.min(1,(n+48.734)/1.031));
    const along=Math.max(0,-48.974-n,n+47.44);
    if(Math.abs(h-level)<.32&&Math.hypot(e-151.116,along)<.228)return null;
  }
  if(Math.abs(h-porchLevel)>.42||n< -48.37||n> -44.55||e<146.44||e>151.49)return;
  if(e>150.84&&e<151.36&&n< -47.305)return null;
  if(e<147.34||Math.hypot(e-bed[0],n-bed[1])<radius+.34||Math.hypot(e-150.385,n+45.34)<1.04)return null;
  // The parapet continues to E151.04. Its inner face is at N−48.1665.
  // Leave 28 cm at that edge and turn back before the open stair corner.
  const behindParapet=e<150.75;
  if(n<(behindParapet?-47.88:-47.43)||n> -44.92)return null;
  return porchLevel;
}

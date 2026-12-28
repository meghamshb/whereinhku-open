import {Vector3,MathUtils} from 'three';
import {grid} from './routes.js';

function site(e,n,h){
  const [x,y]=grid(e,n,h);
  return new Vector3(x,h,-y);
}

// Street wings, rear lift block, forecourt steps and the cap over the clock.
// Keep the orbit direction used on the rest of the approach. In a window
// with a room card, framing against the full canvas hides half the west wing.
const bounds=[];
for(const e of [-3,81]){
  for(const n of [65,134])for(const z of [57.4,78.8])bounds.push(site(e,n,z));
  bounds.push(site(e,140,57.4));
}
bounds.push(site(38.96,129,98.865),site(38.96,144.66,57.42));

export function mainOverview(view,fov,frame){
  return fitOverview(site(38.96,103,70),bounds,view,fov,frame);
}

// Lands Department Building layer, Pok Fu Lam Road. These extents are
// already in scene metres. The directory labels sit above the rooftops.
const halls={
  HKU136:[-277.62,-262.12,89.81,125.45,66.7,143,.89,1.161],
  HKU91:[-233.22,-217.63,123.67,159.67,60.9,123.7,.981,1.193],
  HKU79:[-280.7,-241.4,127.36,153.03,65.3,72.8,.632,.879]
};
export const villageHalls=new Set(Object.keys(halls));
export function hallOverview(id,fov,frame){
  const [west,east,south,north,base,roof,az,tilt]=halls[id];
  // The long portrait sightlines at the desktop angles cross the two
  // Centennial towers. Look over the roofs once the card is below.
  const phone=frame.width<=760;
  const view=phone&&id==='HKU91'?{az:1.31,tilt:1.04}:
    phone&&id==='HKU136'?{az,tilt:.715}:{az,tilt};
  const center=new Vector3((west+east)/2,(base+roof)/2,-(south+north)/2);
  const corners=[];
  for(const x of [west-3,east+3])for(const n of [south-4,north+3]){
    for(const h of [base-2,roof+8])corners.push(new Vector3(x,h,-n));
  }
  // Allow the selected roof label to clear the search and category bar.
  // See the 57 px label and 133/87 px exclusion in ui.js.
  const top=Math.max(frame.top,(phone?133:87)+57+10);
  if(frame.bottom>top+90){
    if(id==='HKU91')corners.push(new Vector3(-224.1,132,-136.5));
    return fitOverview(center,corners,view,fov,{...frame,top});
  }
  return fitOverview(center,corners,view,fov,frame);
}

// Look back at Tang Chi Ngong across the brick court. Include the full
// staircase, side bays and eaves, keeping them clear of the place card.
export function tangOverview(fov,frame){
  const front=new Vector3(463.94,75.8,-83.862),limits=[];
  for(const e of [-10.67,10.67])for(const n of [-2.46,1.12]){
    for(const y of [-6.53,7.16])
      limits.push(front.clone().add(new Vector3(.99677*e+.080295*n,y,.080295*e-.99677*n)));
  }
  for(const x of [458.29,471.68])limits.push(new Vector3(x,69.45,-90.06));
  return fitOverview(front,limits,{az:2.706,tilt:1.203},fov,frame);
}

function fitOverview(center,limits,{az,tilt},fov,{width,height,left,right,top,bottom}){
  const back=new Vector3().setFromSphericalCoords(1,tilt,az);
  const across=new Vector3(Math.cos(az),0,-Math.sin(az));
  const up=new Vector3().crossVectors(back,across);
  const points=limits.map(p=>p.clone().sub(center));
  const scale=2*Math.tan(MathUtils.degToRad(fov/2))/height;

  // At range r every projected coordinate (x-shift)/(r-depth)
  // must lie between lo and hi. Intersect these constraints along each
  // screen axis, then take the closest range that satisfies both.
  function fit(axis,from,to){
    const lo=from*scale,hi=to*scale;
    const start=Math.max(...points.map(p=>p.dot(axis)+hi*p.dot(back)));
    const end=Math.min(...points.map(p=>p.dot(axis)+lo*p.dot(back)));
    return {range:(start-end)/(hi-lo),shift:r=>(start+end-r*(hi+lo))/2};
  }
  const x=fit(across,left-width/2,right-width/2);
  const y=fit(up,height/2-bottom,height/2-top);
  const range=Math.max(x.range,y.range);
  center.addScaledVector(across,x.shift(range)).addScaledVector(up,y.shift(range));
  return {az,tilt,center:center.toArray(),range};
}

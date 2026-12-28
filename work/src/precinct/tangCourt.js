// Metres in the actual city:3:0 shell. Unlike the campus room plans,
// these points are already in the world grid. Face the north doorway.
const sin=.0802949,cos=.9967712;
export const tangOrigin=[463.94,69.587,-83.862],tangYaw=Math.atan2(sin,-cos);
export const landing=69.79034-tangOrigin[1]+.007;
export const firstEdge=2.372,riserRun=.371,stairHalf=2.024;
export const padEnd=firstEdge-2*riserRun;
export const rampEnd=6.18;
export const rampHeight=x=>landing*Math.max(0,Math.min(1,(rampEnd-x)/(rampEnd-stairHalf)));
export const tangSeatLine=x=>6.032-.535*Math.max(0,1-(x/1.51)**2)**2;
export const tangStart={
  xyz:[tangOrigin[0]+4.8*sin,tangOrigin[1],tangOrigin[2]-4.8*cos],
  bearing:180+Math.asin(sin)*180/Math.PI,pitch:4.15
};

export function tangLocal(e,z){
  return [(tangOrigin[0]-e)*cos+(tangOrigin[2]-z)*sin,
          (e-tangOrigin[0])*sin+(tangOrigin[2]-z)*cos];
}

// Use null only at actual obstructions. Beyond the local courtyard
// defer to any existing floor at its own height, including the lower road.
export function tangFloor([e,z],h){
  if(e<454||e>475||z< -91.5||z> -82.5||Math.abs(h-69.68)>.51)return;
  const [x,d]=tangLocal(e,z);
  if(x< -8.71||x>7.726||d>6.61||d<-.6)return;
  if(d<.361||Math.abs(x)<1.57&&d<.601)return null;
  if(d>5.79||x<4.75&&d>tangSeatLine(x)-.205)return null;
  // The handrail is on the open edge of the west ramp and has a
  // curved return beyond the slope. Never cross it to get to the steps.
  if(x>stairHalf-.205&&x<rampEnd+.22&&Math.abs(d-padEnd)<.202)return null;
  if(x>stairHalf&&x<rampEnd&&d<padEnd)return tangOrigin[1]+rampHeight(x);
  if(Math.abs(x)<stairHalf&&d<firstEdge){
    if(d<padEnd)return tangOrigin[1]+landing;
    return tangOrigin[1]+landing*(d<firstEdge-riserRun?2:1)/3;
  }
  return tangOrigin[1];
}

// The surveyed landing is one unsplit slab down to the paving. Shorten
// only the front of that prism so that the two lower treads can be seen.
export function fitTangLanding(part,mesh){
  if(part.place!=='city:3:0'||!['concrete','plaster'].includes(part.m))return;
  const p=mesh.attributes.position;
  let changed=false;
  for(let i=0;i<p.count;i++){
    const y=p.getY(i),e=p.getX(i),z=p.getZ(i);
    if(y<69.348||y>69.799||e<462||e>466.2||z< -86.45||z> -85.93)continue;
    const [x,d]=tangLocal(e,z);
    if(Math.abs(Math.abs(x)-2.012)>.025||d<2.295||d>2.38)continue;
    const f=Math.sign(x)*(stairHalf-.007)-x,k=padEnd-.017-d;
    p.setXYZ(i,e-f*cos+k*sin,y,z-f*sin-k*cos);
    changed=true;
  }
  if(changed){mesh.computeBoundingBox();mesh.computeBoundingSphere()}
}

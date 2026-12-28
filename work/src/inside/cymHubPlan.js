// CYMAC_G G02 outline and clear opening on the archived HKU drawing.
// Z grows from the back wall towards the camera in the CEDARS hall photo.
// The approach is local to this reconstruction, never a campus connector.
// The lobby depth is a camera fit. Both banks and the sign are visible
// together in the CEDARS photo, with a short stretch of tile in front.
const w=5.405,d=8.178,centre=.0705,opening=1.36,depth=d+7.48;
const machines=[];
function bank(x,z,colours){
  for(const [i,colour] of colours.entries()){
    machines.push({x,z:z+i*1.086,colour,face:[-Math.sign(x),0],beverages:colour===blue||colour===white});
  }
}
const blue=0x3079a1,white=0xe3e5da,red=0xb01c36;
bank(2.231,1.157,[blue,blue,white,white,0x3c3130,red]);
bank(2.041,d+1.35,[0x339e9c,white,0xb82e32]);
bank(-2.103,d+1.855,[white,0x9a143c]);
const tables=[],ledges=[],chairs=[];
for(const [i,z] of [2.081,5.395].entries()){
  const x=i?-.278:-.439;
  tables.push({x,z});
  ledges.push({x:-2.44,z});
  // Three seats at each round top and three at each wall ledge.
  for(let k=-1;k<=1;k++){
    const a=.17+i*.27+k*2*Math.PI/3;
    chairs.push({x:x+.711*Math.sin(a),z:z+.711*Math.cos(a),yaw:a+Math.PI});
    chairs.push({x:-1.883,z:z+k*.66,yaw:-Math.PI/2});
  }
}
export const hubPlan={w,d,centre,opening,depth,machines,tables,ledges,chairs,
  camera:[[-1.102,1.625,7.472],[.55,1.259,4.602]],
  frontage:[[centre,1.625,depth-.499],[centre,1.008,d]]};

export function canVisitHub(x,z){
  const pad=.196;
  if(Math.abs(x)>w/2-.028-pad||z<pad||z>depth-pad)return false;
  if(Math.abs(z-d)<.0875+pad&&Math.abs(x-centre)>opening/2-pad)return false;
  if(Math.hypot(x-1.289,z-d-.259)<.326+pad)return false;
  // The column and the end of the right bank enclose a dead pocket.
  if(x>1.289&&z>d&&z<d+1.35)return false;
  if(machines.some(m=>Math.abs(x-m.x)<.47+pad&&Math.abs(z-m.z)<.527+pad))return false;
  if(ledges.some(t=>Math.abs(x-t.x)<.25+pad&&Math.abs(z-t.z)<1.082+pad))return false;
  if(tables.some(t=>Math.hypot(x-t.x,z-t.z)<.44+pad))return false;
  return !chairs.some(c=>Math.hypot(x-c.x,z-c.z)<.35+pad);
}

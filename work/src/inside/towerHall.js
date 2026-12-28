import {liftWall} from './batch.js';

// HKU TELI CC_RRST_05 and _11 show the inverse of CC_CJT_11's contrast.
// Both inserts and their light wells follow the existing shaft faces.
export function towerHall(b,upper,plan,style){
  const banks=plan.blocks.filter(o=>o.kind==='lift').map(liftWall);
  const left=banks.find(bank=>bank.n[0]===1),right=banks.find(bank=>bank.n[0]===-1);
  const x0=left.wall[0],x1=right.wall[0],x=(x0+x1)/2;
  const z=left.wall[1],length=left.wide,z0=z-length/2,z1=z+length/2;
  const dark=style==='arts'?0x85563f:0xb88a75,light=0xfff1d9;
  const margin=style==='arts'?.574:.611;
  const plank=(a,c,colour)=>b.plate([[a,z0],[c,z0],[c,z1],[a,z1]],.008,colour,'stageWood');
  plank(x0,x0+margin,style==='arts'?light:dark);
  plank(x0+margin,x1-margin,style==='arts'?dark:light);
  plank(x1-margin,x1,style==='arts'?light:dark);
  b.box([x,z],.009,x1-x0,.004,.028,0xbbb5a5,'brushed');

  // The two bright strips sit above the ribs. The existing floor-light
  // atlas receives their footprint without a real-time light per bay.
  const width=x1-x0-.91,run=length-.334;
  for(const side of [-1,1]){
    const edge=x+side*width*.5;
    upper.box([edge+side*.23,z],2.949,.46,.211,length,0xf4ede3);
    upper.box([edge,z],2.934,.044,.216,run,0xe6ddc9,'brushed');
    upper.box([edge-side*.17,z],3.021,.34,.037,run,0xfff7db,'lamp');
    upper.box([x,z+side*(length-.167)/2],2.949,width,.211,.167,0xf4ede3);
  }
  upper.box([x,z],3.021,width-.68,.037,run,style==='arts'?0xe9dabe:0xede9dd,'lamp');
  const bays=Math.round(run/.434);
  for(let i=1;i<bays;i++){
    upper.box([x,z-run/2+i*run/bays],2.94,width,.151,.042,0xeee5d6);
  }
  return ([u,v])=>u>x0-.3&&u<x1+.3&&v>z0-.56&&v<z1+.56;
}

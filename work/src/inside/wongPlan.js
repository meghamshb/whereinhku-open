// HKU Law publishes a capacity of 300. The fourteen curved centre
// rows, break in the bank and control booth are visible on the 2/F
// drawing. Block counts, pitches and stage height are fitted estimates.
import floors from './plans.json';
import {addRow,finishVenue,makeVenue} from './venue.js';
import {roomSection} from './roomSection.js';
import {diff,unit} from './batch.js';

const court=floors.find(f=>f.id==='CPD_2').rooms.find(r=>r.codes.includes('CCT-2/F'));
const banks=[
  [3,9,3],[4,10,4],[4,10,4],[4,11,4],[5,11,5],[5,12,5],[5,12,5],
  [5,13,5],[5,13,5],[5,14,5],[5,14,5],[5,15,5],[6,15,6],[4,11,4]
];

export function wongPlan(item){
  const [l,r]=court.doors;
  const [u,t]=unit(diff(r.at,l.at));
  const shape=roomSection(court,[-t,u]);
  const plan=makeVenue(shape,{
    wong:true,cpdTheatre:true,hall:true,fixed:true,folding:true,
    height:6.304,seatWidth:.538,seatBounds:{front:.388,back:.323},
    curve:.0165,wallDepths:{front:.38,lining:.175},
    doorPaint:0x845035,floor:[0x8e7563,'stripe'],
    colour:()=>0xb62d3d,
    screen:[4.68,2.6325],centres:[0],lectern:[-3.84,2.052]
  });
  const v=plan.venue;
  for(const [i,row] of banks.entries()){
    const rear=i>=7;
    const z=4.527+i*.931+(rear?.887:0);
    // The two radial aisles shift at the cross-aisle. Keep the extra
    // distance flat so both halves can be entered from the same landing.
    addRow(plan,z,i*.161,row,rear?1.037:1.089,{start:z-.466});
  }
  const deck=[[-5.571,.74],[5.571,.74],[5.571,2.254]];
  for(let i=1;i<=28;i++){
    const x=5.571-i*11.142/28;
    deck.push([x,2.955-.0226*x*x]);
  }
  v.platform={deck,height:.198,steps:[]};
  for(let i=3;i<deck.length;i++){
    const [a,z]=deck[i-1],[b,w]=deck[i];
    v.obstacles.push({stage:true,x:(a+b)/2,z:Math.max(z,w)/2,w:a-b,d:Math.max(z,w)});
  }
  // Include the projecting stainless sill in the walk boundary.
  const face=19,sill=.133,depth=1.532;
  v.obstacles.push({x:0,z:face+(depth-sill)/2,w:7.783,d:depth+sill,face,booth:true});
  for(const door of v.doors)door.look=[0,1.522,1.479];
  return finishVenue(plan,item,[4.38,14.13],[-1.137,1.713,.961]);
}

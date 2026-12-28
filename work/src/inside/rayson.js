// The doors are opposite the two stepped aisles. Keep both in plan order,
// even though local +x points west when looking from the rear at the stage.
import floors from './plans.json' with {type:'json'};
import {roomSection} from './roomSection.js';
import {makeVenue,addRow,finishVenue} from './venue.js';

const room=floors.find(p=>p.id==='RHT_1').rooms.find(r=>r.codes.includes('RHT'));
export const hasRaysonSeats=item=>item?.b==='RHT'&&item.code==='RHT';

export function raysonSeats(item){
  const shape=roomSection(room,[0,-1]);
  const plan=makeVenue(shape,{
    rayson:true,illustrated:true,height:6.64,seatWidth:.53,
    wallDepths:{side:.163,door:.306},
    seatBounds:{front:.43,back:.321},
    // ITS RHT-1 to RHT-3 show violet cushions in curved timber shells.
    // Use the fixed chair with the exposed wood rear.
    colour:(i,j)=>[0x675587,0x615184,0x69598d][(i+j)%3],
    floor:[0x958987,'vinyl'],fixed:true,folding:true,
    lectern:[-3.387,2.397]
  });
  // TELI MC_RHF_56–64 shows straight banks, shortened front rows,
  // a transverse gap and the last row standing clear of the rear wall.
  // Row ends and rises are fitted, the 297 total is the ITS capacity.
  const aisle=shape.doors[1].at[0]-shape.doors[0].at[0]-14*plan.seatWidth;
  for(let i=0;i<12;i++){
    const z=6.009+i*1.011+(i>=6?.944:0)+(i===11?.421:0);
    const banks=i===0?[4,8,4]:i===1?[5,13,5]:i===11?[5,14,5]:[6,14,6];
    const gap=aisle+(14-banks[1])*.5*plan.seatWidth;
    const start=z-.611;
    addRow(plan,z,i*.185,banks,gap,{start});
  }
  // The deck and side stairs share their outlines with the cutaway.
  // Keep the whole assembly out of the audience walk.
  const r=shape.w/2,apron=4.421,depth=3.664,front=4.284,height=.394;
  const deck=[[-r,0],[r,0],[r,depth],[apron,depth],[apron,front],[-apron,front],[-apron,depth],[-r,depth]];
  const steps=[];
  for(const sign of [-1,1])for(let i=0;i<2;i++){
    const d=(front-depth)/2;
    steps.push({x:sign*(apron+r)/2,z:depth+(i+.5)*d,w:r-apron,d,h:(2-i)*height/3});
  }
  plan.venue.platform={deck,steps,height,front,apron};
  plan.venue.obstacles.push({x:0,z:front/2,w:shape.w,d:front,stage:true});
  for(const [i,door] of shape.doors.entries())door.look=[door.at[0]*.48,1.746,i?3.3:3.1];
  return finishVenue(plan,item,[.391,shape.d-.89],[0,1.881,2.232]);
}

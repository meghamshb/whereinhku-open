import floors from './plans.json';
import {roomSection} from './roomSection.js';
import {makeVenue} from './venue.js';

// Four depth planes in the rear photo. Positions are estimated in metres
// relative to the photographed double doors. This is a furniture state,
// never a capacity or a route back to the P6 lift.
export function idsRoom(){
  const room=floors.find(p=>p.id==='GH_P6').rooms.find(r=>r.codes.includes('P603'));
  const shape=roomSection(room,[0,1]);
  const plan=makeVenue(shape,{
    ids:true,height:3.436,seatWidth:.667,seatBounds:{front:.358,back:.327},
    wallDepths:{lining:.124,door:.162},whiteFixtures:true,
    qualification:'The P6 sign and double doors are shown in the HKU photographs. The room size and chair positions are estimates. The route from the lift is unconfirmed.',
    board:{x:1.318,y:2.025,w:6.435,h:1.654},
    desk:{x:.381,z:1.502,w:2.08,d:.86},
    cabinet:{x:-5.145,z:1.568,w:.554,d:1.48},
    stripe:8.912
  });
  const v=plan.venue;
  v.obstacles.push(v.desk,v.cabinet);
  // The clear strip sits to the right of the lectern centre. The
  // unoccupied position in front of the wood doors is visible from
  // the rear. Leave the tablets stowed against the chair frames.
  const spacing=.727;
  const lines=[
    [3.956,.149,1.547],
    [5.598,.245,1.657],
    [7.276,.263,1.647],
    [8.933,.159,1.488]
  ];
  for(const [row,[z,left,right]] of lines.entries()){
    const blocks=[];
    const bank=(first,count)=>{
      blocks.push({x:first+(count-1)*spacing/2,w:spacing*count,count});
      for(let j=0;j<count;j++){
        plan.seats.push({row,x:first+j*spacing,z,tier:0,angle:0,shade:0x555658});
      }
    };
    if(row===0){
      bank(left-6*spacing,3);
      bank(left-2*spacing,3);
    }else bank(left-6*spacing,7);
    bank(right,5);
    plan.rows.push({z,tier:0,blocks});
  }
  v.doors[0].look=[.662,1.058,5.694];
  plan.maxTier=0;
  plan.camera=[[.535,1.625,11.373],[.795,1.059,1.263]];
  plan.fov=79;
  return plan;
}

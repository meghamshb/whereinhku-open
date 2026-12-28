// P4 is the rear landing. HKU lists 280 fixed raked seats. The ITS
// WLGH photographs show the stage, lectern and stepped audience.
// The counts per bank, dimensions and risers are estimates.
import floors from './plans.json';
import {roomSection} from './roomSection.js';
import {addRow,makeVenue,finishVenue} from './venue.js';

export const hasGraduateSeats=item=>item?.b==='GH'&&item.code==='WLGH';

export function graduateSeats(item){
  const sheet=floors.find(p=>p.id==='GH_P4');
  const room=sheet.rooms.find(r=>r.codes.includes(item.code));
  const shape=roomSection(room,[0,-1]);
  const centre=-1.084;
  const plan=makeVenue(shape,{
    graduate:true,highBack:true,fixed:true,folding:true,seatWidth:.536,height:6.58,
    wallDepths:{door:.201},
    seatBounds:{front:.43,back:.321},
    // Straight, regular risers leave the light field's blue channel for daylight.
    linearRake:{stage:4.849,pitch:.915,rise:.207},
    colour:()=>0x8a755d,floor:[0xc2b8a7,'vinyl'],centres:[centre],screen:[4.996,3.122]
  });
  const v=plan.venue;
  const {stage,pitch,rise}=v.linearRake;
  // The two aisles stay in line. Extra places appear only at the
  // tapering end of each row as the eastern wall widens towards P4.
  for(let i=0;i<14;i++){
    const side=i<4?4:i<10?5:6;
    const start=stage+pitch*i;
    addRow(plan,start+.584,rise*i,[5,10,side],1.132,
      {centre:centre+(side-5)*v.seatWidth*.5,start});
  }
  // Keep movement on the audience floor. The platform and the return
  // steps project in front of the curtains and below the lectern.
  const r=4.804,height=.495;
  const lip=Array.from({length:31},(_,i)=>{
    const u=r*(1-i/15);
    return [centre+u,3.697-.254*(u/r)**2];
  });
  const deck=[[centre-r,.051],[centre+r,.051],...lip];
  const steps=[0,1].map(i=>({x:centre+r-.678,z:3.577+i*.267,w:1.236,d:.281,h:(2-i)*height/3}));
  // The floor cutaway draws this stand inside the existing stage block.
  const stand={x:centre+3.017,z:2.491,w:1.334,d:.86,stand:true};
  v.platform={x:centre,r,height,deck,steps,stand};
  v.pillars=[4.16,8.57,12.98,17.39].map(z=>({x:-shape.w/2+.023,z,w:.406,d:.406}));
  v.obstacles.push({x:centre,z:2.007,w:9.88,d:4.014,stage:true},stand,...v.pillars);
  for(const x of [centre-4.861,centre+4.861])
    v.obstacles.push({x,z:1.794,w:.303,d:3.531,stage:true});
  v.doors[0].look=[centre,2.386,1.134];
  return finishVenue(plan,item,[centre+.576,18.697],[centre,2.287,1.9]);
}

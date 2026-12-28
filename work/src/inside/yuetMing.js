import floors from './plans.json';
import charts from './seats.json';
import {makeVenue,finishVenue} from './venue.js';
import {roomSection} from './roomSection.js';

export function yuetMing(item){
  const room=floors.find(p=>p.id==='CYCC_5').rooms.find(r=>r.codes.includes(item.code));
  const shape=roomSection(room,[1,0]);
  const plan=makeVenue(shape,{
    fixed:true,folding:true,highBack:true,seatWidth:.48,seatBounds:{front:.429,back:.285},
    height:7.36,curve:.014,wallDepths:{door:.201,side:.144},
    doorPaint:0x975437,floor:[0x696864,'vinyl'],
    // ITS CYCC501 teaching setup, separate from the hireable cinema rig.
    screen:[12*.3048,9*.3048],centres:[0],auditorium:true,
    qualification:'The two passages and 354 seats follow the CEDARS plans. This shows the portable teaching screen. The rake, rigging and positions of movable equipment are estimated.'
  });
  const v=plan.venue;
  // The chart is scanned in image order. Sort each bank independently
  // before fitting the rows to continuous, walkable curved treads.
  const banks=[[],[],[]];
  for(const [x,y] of charts.auditorium)banks[x<260?0:x<680?1:2].push([x,y]);
  for(const bank of banks)bank.sort((a,b)=>a[1]-b[1]);
  for(let row=0;row<15;row++){
    // Both side doors open onto one level landing, rows E through G.
    const z=4.536+.735*row,tier=.146*(row-Math.min(2,Math.max(0,row-4)));
    if(tier>v.levels.at(-1).y)v.levels.push({start:z-.44,y:tier});
    const blocks=[];
    for(const [i,bank] of banks.entries()){
      const count=i===1&&row?12:6;
      // Allow room for the door leaves along the outer aisles. Translate
      // each side bank as a unit without compressing individual seats.
      const xs=bank.splice(0,count).map(([x])=>(x-472)*.01745+(1-i)*.423);
      blocks.push({x:(Math.min(...xs)+Math.max(...xs))/2,w:count*v.seatWidth,count});
      for(const x of xs)plan.seats.push({x,z:z-v.curve*x*x,tier,row,angle:Math.atan(2*v.curve*x),shade:0xa22630});
    }
    plan.rows.push({z,tier,blocks,steps:[-3.43,3.43]});
  }
  const deck=[[-5.65,.56],[5.65,.56],[5.65,2.46],[3.42,2.75],[0,3.05],[-3.42,2.75],[-5.65,2.46]];
  const steps=[-1,1].flatMap(s=>[0,1].map(i=>({x:s*4.79,z:2.65+i*.266,w:1.07,d:.275,h:(2-i)*.17})));
  // The cutaway shows just the apron. CEDARS lists a stage about 11 m
  // wide by 7.43 m deep and an opening 11.81 m wide by 6 m high.
  v.platform={height:.51,deck,steps,depth:7.43,opening:11.81};
  v.obstacles.push({x:0,z:1.53,w:8.02,d:3.06,stage:true},
    {x:0,z:1.436,w:11.72,d:2.872,stage:true},...steps.map(step=>({...step,stage:true})));
  for(const door of v.doors){
    door.inset=.514;
    door.look=[Math.sign(door.at[0])*2.68,1.85,.49];
  }
  return finishVenue(plan,item,[-3.43,15.428],[-2.78,2.51,1.5]);
}

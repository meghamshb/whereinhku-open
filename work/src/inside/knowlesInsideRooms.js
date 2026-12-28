// KB223's two lateral entrances retain the plan order. Capacity and
// furniture types come from ITS. Row pitches and bank counts are fitted,
// since neither the safety plan nor ITS publishes a seating chart.
import floors from './plans.json';
import {roomSection} from './roomSection.js';
import {rectangular,makeVenue,finishVenue,addRow} from './venue.js';

export const hasKnowlesSeats=item=>item?.b==='KB'&&['KB132','KB223'].includes(item.code);

function theatre(item){
  const room=floors.find(p=>p.id==='KB_2').rooms.find(r=>r.codes.includes(item.code));
  const shape=roomSection(room,[0,-1]);
  const plan=makeVenue(shape,{
    knowles:true,height:5.019,seatWidth:.558,fixed:true,table:true,
    wallDepths:{front:.317,door:.156},
    seatBounds:{front:.528,back:.321},
    // ITS rear view, 14 March 2025. Bands of red and burgundy
    // upholstery cross several adjacent seats within each row.
    colour:(i,j,k)=>(k+2*Math.floor(i/2))%14<7?0xde2735:0x821533,
    floor:[0x534d4c,'carpet'],
    doorPaint:0xe0bb90,lectern:[0,1.094],screen:item.appearance.screen,
    // Fit the board between both lowered screens for concurrent use.
    centres:[-2.832,2.832],boardCentre:0,audienceMonitor:[0,7.338]
  });
  const cross=shape.doors[0].at[1];
  for(const door of shape.doors)door.look=[0,1.719,cross-.697];
  // A level passage connects the doors between the two sets of desks.
  for(let i=0;i<3;i++){
    const z=cross-3.42+.953*i;
    addRow(plan,z,.159*i,i===2?[4,8,4]:[3,8,3],.881,{start:z-.562});
  }
  for(let j=0;j<11;j++){
    const z=cross+1.484+.833*j;
    addRow(plan,z,.318+.153*j,[4,8,4],.881,{start:z-.558});
  }
  const front=plan.rows.find(row=>row.z>cross);
  for(const bank of front.blocks)for(const side of [-1,1]){
    const x=bank.x+side*(bank.w/2-.015),z=front.z-.181;
    plan.venue.obstacles.push({x,z,w:.057,d:.726,cheek:true,tier:front.tier});
  }
  return finishVenue(plan,item,[.155,plan.d-.367]);
}

function classroom(item){
  // ITS KB132, 14 March 2025. The left exit is visible from inside.
  // Its connection to the lift lobby remains unconfirmed.
  const plan=makeVenue(rectangular(14.08,11.94),{
    knowles:true,estimated:true,caseRoom:true,seminar:true,height:3.375,seatWidth:.749,
    wallDepths:{front:.358,side:.235},
    curve:.036,colour:(i,j)=>(i*3+j)%7===5?0x9f3536:0x363435,
    floor:[0xe0cfa2,'vinyl'],lectern:[-2.481,.946],documentCart:[-1.615,.953],
    screen:item.appearance.screen,centres:[-3.32,3.32]
  });
  for(const [i,banks] of [[5,6],[6,6],[6,6],[6,7],[6,7],[7,6],[7,7]].entries()){
    const centre=(banks[1]-banks[0])*plan.seatWidth*.5;
    addRow(plan,3.267+1.269*i,0,banks,1.089,{centre});
  }
  plan.venue.obstacles.push({x:1.241,z:1.287,w:1.31,d:.546,mobileBoard:true});
  plan.venue.obstacles.push({x:0,z:plan.d-.091,w:11.94,d:.182});
  return finishVenue(plan,item,[.117,plan.d-.614]);
}

export function knowlesSeats(item){
  if(!hasKnowlesSeats(item))throw Error('No Knowles classroom for '+item?.code);
  return item.code==='KB223'?theatre(item):classroom(item);
}

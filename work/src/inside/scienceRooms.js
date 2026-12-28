// Door order and the outline come from the registered floor drawing.
// ITS records the furniture type and capacity, not a seating chart.
import floors from './plans.json';
import {roomSection,theatreSpan} from './roomSection.js';
import {makeVenue,addRow,finishVenue,displayCentres} from './venue.js';
import {chairShade,pigments} from './colours.js';

const scienceFloors=new Set(['JL_G','CYC_LG1','CYP_LG1']);
const rooms=new Map();
for(const sheet of floors)if(scienceFloors.has(sheet.id)){
  for(const room of sheet.rooms){
    if(!room.outline||!room.doors?.length)continue;
    for(const code of room.codes)rooms.set(code,{room,b:sheet.b});
  }
}
export const hasScienceSeats=item=>!!item&&/^(JLG01|CYCP1|CYPP[234])$/.test(item.code)&&
  rooms.get(item.code)?.b===item.b;

function classroom(item,room){
  // The east door opens onto the rear cross-aisle. Reserve a continuous
  // side aisle past both ends of the loose tables, parallel to the windows.
  const shape=roomSection(room,[0,1]);
  const plan=makeVenue(shape,{
    science:true,faculty:true,seatWidth:.548,height:3.206,
    wallDepths:{front:.317,side:.195,door:.156},
    screen:item.appearance.screen,centres:[0],floor:[0xf4eee1,'tile'],
    colour:(row,j)=>chairShade(item,row,j),lectern:[1.352,.882],doorPaint:0xd9c198
  });
  const v=plan.venue;
  for(let i=0;i<5;i++){
    const z=2.371+i*.996;
    addRow(plan,z,0,[7],0);
    v.obstacles.push({desk:true,x:0,z:z-.459,w:3.836,d:.408});
  }
  v.doors[0].look=[0,1.561,.308];
  return finishVenue(plan,item,[-.252,shape.d-.536],[0,1.448,.561]);
}

export function scienceSeats(item){
  if(!hasScienceSeats(item))throw Error('No science room for '+item?.code);
  const {room}=rooms.get(item.code);
  return item.code==='JLG01'?classroom(item,room):theatre(item,room);
}

// The P1 doorway opens onto a side aisle. The P2 and P3 rooms flare
// into the space either side of a shared service recess. Widen only
// the bank beside the recess to keep the two inner aisles continuous.
function seating(plan,code,centre){
  if(code==='CYCP1'){
    // The east door is set into the side wall, one tread forward of
    // the rear pair of corners. Keep the last two banks short there
    // and move those two places to the wider front of the room.
    for(let i=0;i<12;i++){
      const z=2.718+.848*i;
      const count=i<2?14:i<10?13:12;
      addRow(plan,z,.172*i,[count],0,{start:z-.556,centre:centre+(i>=10?.25:0)});
    }
    return;
  }
  if(code==='CYPP4'){
    for(let i=0;i<11;i++){
      const z=3.325+.991*i,outer=i<9?4:5;
      addRow(plan,z,.194*i,[outer,8,4],1.052,
        {centre:centre+.18-(outer-4)*plan.seatWidth/2,start:z-.604});
    }
    return;
  }
  const p2=code==='CYPP2';
  for(let i=0;i<13;i++){
    // The full writing ledge must clear the service wall before the
    // end bank expands. The two rooms have different recess widths.
    const extra=p2?(i<8?0:i<10?1:2):(i<7?0:i<9?1:2);
    const banks=p2?[4+extra,6,4]:[3,5,3+extra];
    const z=3.108+.888*i;
    addRow(plan,z,.178*i,banks,1.022,
      {centre:centre+(p2?-1:1)*extra*plan.seatWidth/2,start:z-.568});
  }
}

function theatre(item,room){
  const {code,appearance}=item;
  const shape=roomSection(room,code==='CYCP1'?[0,-1]:[0,1]);
  const [left,right]=theatreSpan(shape.outline,.112);
  const centre=(left+right)/2;
  // A side vestibule extends beyond P4's last row. Find the rear
  // wall on the room centreline for the ceiling and capture camera.
  const [,audienceDepth]=theatreSpan(shape.outline.map(([x,z])=>[z,x]),0);
  // All four rear views show dual projection. P4's inventory gives
  // two modes, so its card has no single screen count or size. Select
  // the 235 × 366 cm pair here with the larger screen retracted.
  const screen=code==='CYPP4'?[3.66,2.35]:appearance.screen;
  const centres=displayCentres({screens:2},screen[0]).map(x=>x+centre);
  // ITS rear views 01-1.png, 01.png, cypp3_1.png and 01-2.png. The
  // cases nearly touch. Desk offsets are fitted against the screen widths.
  const desk={CYCP1:-2.5,CYPP2:3.5,CYPP3:-2.1,CYPP4:3.9}[code];
  // ITS marks P2 seating as fixed without naming a colour. The orange
  // and brown in 02.png and 03.png are visual references for this model.
  const shades=(code==='CYPP2'?['orange','brown']:appearance.seats).map(name=>pigments[name]);
  const plan=makeVenue(shape,{
    science:true,fixed:true,table:true,audienceDepth,seatWidth:code==='CYCP1'?.5:.548,
    wallDepths:{front:.317,door:code==='CYCP1'?.156:.108},
    // The full-height fabric back curves farther behind the mount than
    // the low wooden shell. Reserve its top roll in the walking surface.
    highBack:true,seatBounds:{front:.528,back:.321},
    height:code==='CYCP1'?4.957:5.286,doorPaint:0xc2aa84,
    colour:(i,j,index)=>shades[(i+2*j+index)%5<2?0:1],
    floor:[0x645d55,'carpet'],lectern:[centre+desk,1.01],
    screen,centres
  });
  seating(plan,code,centre);
  const look=[centre,2.017,.579];
  for(const door of shape.doors)door.look=look;
  return finishVenue(plan,item,[centre,plan.rows.at(-1).z+.886],look);
}

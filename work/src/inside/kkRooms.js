// Doorways and footprints follow the dated HKU sheets. Only the central
// venues have a published capacity. Treat all row positions as estimates.
import floors from './plans.json';
import {roomSection} from './roomSection.js';
import {makeVenue,addRow,finishVenue} from './venue.js';
import {kkFaculty} from './kkFaculty.js';

const locations=new Map(floors.filter(f=>f.b==='KK').flatMap(f=>
  f.rooms.map(r=>[r.codes[0],{room:r,source:f.source,year:f.sourceName}])));
export const hasKKRoom=item=>item?.b==='KK'&&locations.has(item.code);

const red=0x982532,grey=0x656873;
const colours={
  KKLG107:[0x888785,0xc33c3f,0x186069],KKLG110:[red,grey],KKLG111:[0x5a904f]
};

// Modest differences between the rooms matter. 102 and 104 have
// opposite-handed rear recesses. 106 and 111 are side-entry rooms.
const lower={
  KKLG101:{rear:1, seatWidth:.543,first:2.476,pitch:1.067,blocks:[3,6],count:5},
  KKLG102:{rear:-1,seatWidth:.525,first:1.943,pitch:.749, blocks:[6,7],count:7},
  KKLG103:{rear:-1,seatWidth:.527,first:2.014,pitch:.876, blocks:[6,6],count:6},
  KKLG104:{rear:-1,seatWidth:.527,first:1.943,pitch:.749, blocks:[7,6],count:7},
  KKLG105:{rear:1, seatWidth:.552,first:2.363,pitch:1.14, blocks:[5,4],count:5},
  KKLG106:{rear:-1,seatWidth:.526,first:2.13, pitch:.914, blocks:[4,4],count:8},
  KKLG107:{rear:1, seatWidth:.514,first:1.55, pitch:.713, blocks:[4,4],count:4},
  KKLG110:{rear:1, seatWidth:.551,first:1.892,pitch:.797, blocks:[5,4],count:5},
  KKLG111:{rear:-1,seatWidth:.556,first:2.115,pitch:.913, blocks:[4,4],count:6}
};

function flat(item,room){
  const key=item.code;
  const {rear,seatWidth,first,pitch,blocks,count}=lower[key];
  const shape=roomSection(room,[0,rear]);
  const coloursHere=colours[key]||[red];
  const narrow=key==='KKLG107',offset=key==='KKLG101';
  const plan=makeVenue(shape,{
    height:narrow?3.025:3.259,seatWidth,screen:item.appearance.screen,lower:true,
    floor:[0xeee6cb,'vinyl'],tablet:0xe6a54e,doorPaint:0x8c3941,
    colour:(i,j,k)=>coloursHere[(k+Math.floor(i*2.72)+j%2)%coloursHere.length],
    lectern:[-shape.w*.5+(narrow?.763:.974),narrow?.781:.945]
  });
  const v=plan.venue;
  for(let i=0;i<count;i++){
    const banks=blocks.slice();
    if(i===count-1){
      if(key==='KKLG102')banks[1]--;
      if(key==='KKLG104')banks[0]--;
      if(key==='KKLG103'||key==='KKLG111'){banks[0]--;banks[1]--}
    }
    if(key==='KKLG106'&&!i)banks[1]++;
    const aisle=narrow?.779:offset?1.171:key==='KKLG106'?.8:.967;
    const centre=key==='KKLG106'?.287:0;
    addRow(plan,first+pitch*i,0,banks,aisle,{centre});
  }
  // Rear-left doors and a wider offset aisle in the Jan 2026 seminar.
  if(offset)addRow(plan,7.817,0,[3],0,{centre:1.708});
  if(key==='KKLG106'||key==='KKLG111')v.doors[0].look=[0,1.363,key==='KKLG106'?4.177:1.576];
  if(key==='KKLG107')v.doors[0].look=[-.618,1.273,3.684];
  if(key==='KKLG105')v.qualification='HKU’s summary and inventory disagree about fixed seating. This model uses loose chairs.';
  if(offset)v.obstacles.push({x:2.99,z:1.219,w:.5,d:.726,cabinet:true});
  return finishVenue(plan,item,[.069,shape.d-.589],[0,1.478,.5]);
}

function curve(item,room){
  const accent={KK101:0x74935c,KK102:0x32634b,KK201:0xaf5025,KK202:0xe58038}[item.code];
  const odd=item.code.endsWith('1');
  const first=item.code.startsWith('KK1');
  const shape=roomSection(room,[0,odd?-1:1]);
  const centres=odd?[-3.29,3.314]:[-2.739,5.356];
  // The even-numbered rooms have an exit between the board and the
  // second screen. Keep their existing, slightly offset desk position.
  const desk=odd?(centres[0]+centres[1])/2:1.178;
  const plan=makeVenue(shape,{
    hall:true,height:3.46,seatWidth:.59,curve:.029,canopy:first?0x91a962:0xbf8744,
    fixed:true,folding:true,highBack:true,screen:item.appearance.screen,
    seatBounds:{front:.252,back:.312},wallDepths:{front:.335,lining:.218},
    centres,lectern:[desk,1.321],table:true,
    // Exit towards a side passage on sheets 6 and 7. This is not
    // a second public entrance. Keep it out of the destination list.
    sideExit:odd?6.17:3.52,
    doorPaint:0x413835,monitors:[0],floor:[first?0xb08e73:0xc3b291,'loopPile'],
    colour:(i,j,k)=>(k*17+i*3+j)%13<2?accent:0x404d5b
  });
  // The rear photographs show steps in line with the console. Divide
  // the same 120 seats around that aisle as the room widens.
  for(const [i,count] of [13,13,15,15,15,15,17,17].entries()){
    const z=3.214+1.069*i;
    const left=Math.ceil(count/2)+(odd?0:1),right=count-left;
    const centre=desk+(right-left)*plan.seatWidth/2;
    addRow(plan,z,.118*i,[left,right],1.396,{start:z-.641,centre});
  }
  plan.venue.doors[0].look=[1.051,1.44,4.372];
  return finishVenue(plan,item,[desk,11.269],[desk,1.238,.749]);
}

function lowerTheatre(item,room){
  const plan=makeVenue(roomSection(room,[0,-1]),{
    lowerTheatre:true,height:3.873,seatWidth:.566,fixed:true,screen:item.appearance.screen,
    lectern:[3.711,1.103],table:true,monitors:[-2.839,2.839],floor:[0xdcd4ba,'vinyl'],
    colour:(i,j,k)=>(k*19+i*11)%7<3?0x446b93:0x777a7c
  });
  for(let i=0;i<10;i++){
    const z=3.266+i*1.008;
    addRow(plan,z,.126*i,i<6?[4,5,4]:[4,6,4],.936,{start:z-.621,centre:.125});
  }
  plan.venue.doors[0].look=[.116,1.416,3.603];
  return finishVenue(plan,item,[.57,13.469]);
}

export function kkRoom(item){
  const {room,source,year}=locations.get(item.code);
  const plan=item.code==='KKLG109'?lowerTheatre(item,room):
    lower[item.code]?flat(item,room):item.central?curve(item,room):kkFaculty(item,room);
  Object.assign(plan.venue,{kk:true,year,source});
  return plan;
}

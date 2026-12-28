// The Examinations Office drawings establish the teaching wall and aisle
// pattern. ITS inventories describe equipment, not numbered seating plans.
// The row counts, spacing, rises and finishes below are reconstructions.
import floors from './plans.json';
import {podiumPanels} from './wallPanels.js';
import {podiumSection as section,theatreSpan} from './roomSection.js';
import {makeVenue,addRow,finishVenue} from './venue.js';
import {podiumMonitors,podiumStand} from './podiumStudios.js';

// Each index is the teaching wall in the original outline, before rotation.
const fronts={
  'LG.18':2,'LG.34':2,'LG.46':2,'LG.59':1,
  '1.21':5,'1.24':4,'2.16':4,'2.37':3,'2.42':3,'2.58':0,
  '3.04':1,'3.28':0,'3.29':0,'4.17':2
};
const rooms=new Map();
for(const sheet of floors)if(sheet.b==='CPD')for(const room of sheet.rooms){
  for(const code of room.codes)if(Object.hasOwn(fronts,code.slice(4)))rooms.set(code,room);
}
export const hasPodiumTheatre=item=>item?.b==='CPD'&&rooms.has(item.code);


function theatre(item,shape,options){
  const {frontSpan}=shape;
  const [left,right]=frontSpan;
  const {width,gap=.34,centre=(left+right)/2,lectern,colour,seatWidth,height}=options;
  const centres=item.screens===2?[centre-(width+gap)/2,centre+(width+gap)/2]:[centre];
  const carpet=item.appearance.carpet;
  const plan=makeVenue(shape,{
    cpdTheatre:true,frontSpan,centres,screen:[width,width*.58],height,seatWidth,
    fixed:!item.appearance.tables,folding:true,
    colour,lectern,table:item.appearance.stand!=='stand',standInRoom:item.appearance.stand==='both',
    doorPaint:0x794431,monitors:podiumMonitors(shape,item.appearance.monitors),
    floor:carpet?[0x646a6d,'carpet']:[options.floor??0xc6c3ba,'vinyl'],
    seatBounds:{front:.41,back:.311},wallDepths:{front:.355,door:.162}
  });
  plan.venue.panels=podiumPanels(plan.venue,item);
  // Keep the stand by the AV table where the front aisle permits it.
  // In the smaller rooms with two front doors, park it across the aisle.
  if(plan.venue.standInRoom){
    const [x,z]=lectern;
    plan.venue.obstacles.push(podiumStand(options.standX??x+1.221,z));
  }
  return plan;
}

// Where the two doors share one corridor elevation, a level side aisle
// reaches the back without taking the visitor through a stepped bank.
function passages({venue:v,d},x){
  v.sidePassage={x,y:0};
  const start=v.levels[1].start;
  const depth=v.outline.map(([x,z])=>[z,x]);
  for(const side of [-1,1]){
    const u=side*x;
    const back=Math.min(...[-.037,.037].map(dx=>theatreSpan(depth,u+dx)[1]))-.008;
    const end=Math.min(d,back);
    v.obstacles.push({guard:true,x:u,z:(start+end)/2,w:.072,d:end-start});
  }
}

function complete(item,plan,eye){
  const v=plan.venue;
  const centre=(v.centres[0]+v.centres.at(-1))/2;
  const look=[centre,1.89,.413];
  for(const door of v.doors){
    door.look=door.at[1]<plan.d*.33?[centre,1.39+v.levels.at(-1).y*.38,plan.d*.52]:look;
    // Look down the low passage at a rear side door. A direct sightline
    // to the board here would instead terminate in the guard wall.
    if(v.sidePassage&&door.at[1]>plan.d*.5)
      door.look=[Math.sign(door.at[0])*(v.sidePassage.x+.379),1.423,2.617];
    if(door.exitOnly)door.look=[centre,1.41+door.rise,door.at[1]-1.17];
  }
  return finishVenue(plan,item,eye,look);
}

const charcoal=0x38393b,slate=0x64666a;
function lowerHall(item,shape){
  const plan=theatre(item,shape,{
    width:4.337,height:4.947,seatWidth:.51,floor:0x68686a,lectern:[-3.17,1.118],
    colour:(i,j,k)=>i>=9||i<2?charcoal:(k+2*j+i)%7<3?0x992435:k%4?0xc12636:0xec604e
  });
  // The 2015 Fudan photographs show charcoal and red pedestal chairs in
  // front. Fit the 97 fixed places first. Six of the remaining 53 places
  // are inferred because ITS separately lists only 47 loose chairs.
  for(let i=0;i<14;i++){
    const z=2.621+.845*i,short=i<2||i===9||i===10;
    const offset=plan.seats.length;
    addRow(plan,z,.143*i,[5,short?5:6],.792,{centre:short?-.255:0,start:z-.45});
    if(i>=9)for(const seat of plan.seats.slice(offset))seat.loose=true;
  }
  passages(plan,3.318);
  return complete(item,plan,[-.255,14.483]);
}

function splitRow(plan,z,tier,[a,b],aisle,centre,loose=false){
  const first=plan.seats.length;
  addRow(plan,z,tier,[a,b],aisle,{centre:centre+(b-a)*plan.seatWidth/2,start:z-.446});
  if(loose)for(const seat of plan.seats.slice(first))seat.loose=true;
}

function lowerWedge(item,shape){
  const plan=theatre(item,shape,{
    width:3.11,height:4.122,seatWidth:.548,lectern:[-2.101,1.056],
    colour:(i,j,k)=>k%3===1?charcoal:i%3?slate:0x858583
  });
  // The angled side narrows toward the rear. Keep the centre aisle
  // straight and shorten the end blocks where the side walls converge.
  for(let i=0;i<9;i++){
    const banks=i<5?[5,6]:i<8?[5,5]:[4,4];
    splitRow(plan,2.677+.928*i,.153*i,banks,.942,.572,i<2);
  }
  return complete(item,plan,[.572,10.957]);
}

function greyAndBlue(item,shape){
  const plan=theatre(item,shape,{
    width:2.62,gap:.504,height:3.541,seatWidth:.502,floor:0xd9d3c9,lectern:[-2.006,.915],
    colour:(i,j,k)=>i===0?0x949594:[0x333c4c,0x2c67a4,0x878891,0x1d3760][(i+j+Math.floor(k/4))%4]
  });
  // The CETL photo and ITS detail support 16 grey tablet chairs ahead
  // of 64 fixed chairs. Retain the listed flat floor here.
  splitRow(plan,2.342,0,[8,8],.705,.295,true);
  for(const seat of plan.seats)seat.frame=0xb2b4b3;
  for(let i=1;i<5;i++)splitRow(plan,2.342+.78*i,0,[6,7],1.029,.295);
  addRow(plan,6.242,0,[12],0);
  for(const x of [-4.331,3.818])plan.venue.obstacles.push({pier:true,x,z:6.337,w:.587,d:.598});
  return complete(item,plan,[0,6.942]);
}

function greenTheatre(item,shape){
  const plan=theatre(item,shape,{
    width:3.692,height:4.189,seatWidth:.55,floor:0xbdbfb9,lectern:[-1.479,.99],standX:2.13,
    colour:(i,j,k)=>i===0?k%2?slate:charcoal:i<3||i===9?charcoal:(i+2*j)%5<2?0x95b783:0x19534a
  });
  // The rear green pier takes one place out of each of the last two
  // wider banks. The walking aisle passes to its right.
  splitRow(plan,2.622,0,[3,4],1.002,.739,true);
  for(let i=1;i<10;i++){
    const z=2.622+.932*i;
    if(i<8)splitRow(plan,z,.156*i,[6,i<6?5:4],1.002,.739);
    else splitRow(plan,z,.156*i,[5,4],1.552,.464);
  }
  const pier={pier:true,x:-.028,z:10.546,w:.47,d:.68,colour:0x90a897};
  plan.venue.obstacles.push(pier);
  plan.venue.pierMonitor=pier;
  return complete(item,plan,[.739,11.895]);
}

function mokSauKing(item,shape){
  const plan=theatre(item,shape,{
    width:3.075,centre:.039,height:4.074,seatWidth:.561,lectern:[-1.614,.962],standX:1.49,floor:0xd9cba9,
    colour:(i,j,k)=>i===0||i===8?charcoal:(k+2*j+i)%5===1?0xdf5643:0x9e1939
  });
  for(let i=0;i<9;i++){
    const size=i===0?4:i<3?5:6;
    splitRow(plan,2.541+.877*i,.151*i,[size,size],1.103,0);
  }
  return complete(item,plan,[0,10.264]);
}

function shawTheatre(item,shape){
  const plan=theatre(item,shape,{
    width:5.147,height:5.16,seatWidth:.519,floor:0xbdbdb5,lectern:[-3.928,1.168],
    colour:(i,j)=>i<4||i>=11?charcoal:(i+2*j)%5<2?0x739e72:0x215e50
  });
  // Six front seats, flanked from the second row by the two narrow
  // banks visible in the 2018 CETL photographs. The two spare loose
  // chairs in the inventory are outside the 174 bookable places.
  for(let i=0;i<15;i++){
    const z=3.723+1.012*i;
    addRow(plan,z,.161*i,i?[3,6,3]:[6],.79,{start:z-.521});
  }
  passages(plan,4.017);
  return complete(item,plan,[.311,19.102]);
}

function yuChunKeung(item,shape){
  const plan=theatre(item,shape,{
    width:3.701,gap:3.276,height:4.28,seatWidth:.599,floor:0xd6d0c2,lectern:[-2.076,1.074],
    colour:(i,j,k)=>i===0?0x999396:[0x959196,0x153768,0x1c66ab,0x292f48,0x737178][(i+j+Math.floor(k/3))%5]
  });
  // 2013 opening and 2024 CITE photos show a rake despite the flat/loose
  // headline. Fit the nine bands to the external rear landing elevation.
  const v=plan.venue,top=v.doors.find(d=>d.exitOnly).rise;
  v.curve=.021;
  const banks=[[3,8,3],[4,9,4],[4,10,4],[5,10,5],[5,11,5],[5,12,5],[4,12,4],[4,12,4],[12]];
  for(const [i,sizes] of banks.entries()){
    const z=3.043+.886*i;
    addRow(plan,z,i*top/8,sizes,1.1,{centre:.69,start:z-.456});
  }
  for(const side of [-1,1])v.obstacles.push({pier:true,x:.69+side*4.76,z:10.3,w:.605,d:.562});
  return complete(item,plan,[.69,10.857]);
}

// The white writing surface stops at each aisle. One independent desk
// footprint per table is used by the room, overhead cutaway and walk.
function deskRow(plan,z,tier,banks,aisle,centre,{depth=.402,finish,steps}={}){
  const before=plan.seats.length,front=.289+depth;
  addRow(plan,z,tier,banks,aisle,{centre,start:z-front-.053,steps});
  for(const seat of plan.seats.slice(before))Object.assign(seat,{loose:true,desk:true});
  for(const bank of plan.rows.at(-1).blocks){
    plan.venue.obstacles.push({
      desk:true,x:bank.x,z:z-.289-depth/2,w:bank.w-.035,d:depth,tier,finish
    });
  }
}

function clippedClassroom(item,shape){
  const plan=theatre(item,shape,{
    width:2.961,gap:1.473,centre:1.32,height:3.642,seatWidth:.709,
    lectern:[-2.074,1.144],colour:()=>0xb52b37
  });
  // The old plan shows the clipped corner and progressively shorter
  // rows. The four grey tables come from the current ITS inventory.
  for(const [i,size] of [7,7,6,4].entries()){
    deskRow(plan,3.053+i*1.414,.182*i,[size],0,1.241+.769*i,{depth:.51,finish:'grey'});
  }
  return complete(item,plan,[3.681,8.232]);
}

function lowerTables(item,shape){
  const plan=theatre(item,shape,{
    width:3.451,height:4.018,seatWidth:.703,lectern:[-1.301,1.046],standX:1.736,
    colour:(i,j,k)=>[0xb6323e,0x834f38,charcoal][(i+j+Math.floor(k/4))%3]
  });
  for(let i=0;i<8;i++){
    const size=i<2?3:4;
    deskRow(plan,2.913+i*1.116,.144*i,[size,size],1.094,0);
  }
  return complete(item,plan,[0,11.428]);
}

function upperTables(item,shape){
  const plan=theatre(item,shape,{
    width:3.047,height:4.078,seatWidth:.61,lectern:[-3.749,1.089],
    colour:(i,j)=>[charcoal,0xb93547,0x659dba][(2*i+Math.floor(j/2))%3]
  });
  const v=plan.venue,top=v.doors.find(d=>d.exitOnly).rise;
  // Movable furniture is listed as flat. The two external door levels
  // disagree with a single slab. This stepped fit between them is inferred.
  for(let i=0;i<7;i++)deskRow(plan,3.044+i*1.123,top*(i+1)/7,[10],0,-1.067);
  for(const x of [-5.144,3.011])v.obstacles.push({pier:true,x,z:8.91,w:.51,d:.583});
  return complete(item,plan,[-1.067,10.944]);
}

function mobileRow(plan,z,tier,banks,aisle){
  const first=plan.seats.length;
  addRow(plan,z,tier,banks,aisle);
  for(const seat of plan.seats.slice(first))seat.loose=true;
}

// The November 2026 Shaw Prize photographs show three writing surfaces
// per tier in 1.21 and mobile tablet seats at floor level. Additional
// companion rows fit the booking count. The counts per tier are estimates.
function shawTables(item,shape){
  const upper=item.code==='CPD-2.16';
  const plan=theatre(item,shape,{
    width:3.467,height:4.08,seatWidth:.516,lectern:[-3.804,.991],floor:0xbdbbb7,
    colour:(i,j,k)=>upper?(k<18?k%2?charcoal:slate:(k+i)%5<3?0x326e9f:0x163e6d):
      (k%12===3?0x678aaa:k%8===3?0x724c40:k%7===1?slate:charcoal)
  });
  const aisle=.831;
  if(upper){
    // ITS itemises 18 grey/black loose seats separately from 82 blue.
    for(const z of [2.473,3.271])mobileRow(plan,z,0,[2,5,2],aisle);
  }else mobileRow(plan,2.691,0,[3,5,3],aisle);
  for(let i=0;i<4;i++){
    const z=4.596+2.149*i,tier=.292*(i+1);
    deskRow(plan,z,tier,[4,6,4],aisle,0,{finish:'powered'});
    if(i<(upper?2:3))mobileRow(plan,z+.827,tier,upper?[4,5,4]:[3,5,3],aisle);
  }
  if(!upper){
    plan.venue.obstacles.push({pier:true,x:-3.443,z:11.797,w:.638,d:.588,colour:0xa4b9a4});
    plan.venue.warningAisles=plan.rows[1].steps;
  }
  passages(plan,4.547);
  return complete(item,plan,[0,11.98]);
}

function redTables(item,shape){
  const plan=theatre(item,shape,{
    width:3.446,height:3.846,seatWidth:.517,lectern:[-1.963,.941],
    colour:(i,j,k)=>(k+j+i)%5<3?0xa42a34:0x754638
  });
  const aisle=.827;
  // This room has a much shorter left wall at the rear. Shorten just
  // that bank and keep the right and middle desks on the original axes.
  for(const z of [2.386,3.139])mobileRow(plan,z,0,[4,6,4],aisle);
  for(let i=0;i<4;i++){
    const z=4.224+1.838*i,tier=.184*(i+1);
    const last=i===3;
    deskRow(plan,z,tier,last?[1,6,4]:[4,6,4],aisle,last?1.5*plan.seatWidth:0,
      {finish:'powered',depth:.36});
    if(!last)mobileRow(plan,z+.753,tier,i?[3,5,3]:[4,5,4],aisle);
  }
  passages(plan,4.566);
  return complete(item,plan,[2.642,11.216]);
}

function horseshoe(item,shape){
  const plan=theatre(item,shape,{
    width:2.632,gap:.427,height:3.375,seatWidth:.544,lectern:[-1.685,.965],
    colour:()=>0x2b2c2f
  });
  // Two U-shaped groups open to page left. Use the three current tables
  // for the inner U. The four side runs face the centre of the room.
  const inner=1.691,outer=3.106;
  for(const [count,x] of [[5,outer],[4,inner]]){
    for(let i=0;i<count;i++){
      const z=3.903-(count-i-1)*plan.seatWidth;
      mobileRow(plan,z,0,[1,1],2*x-plan.seatWidth);
      for(const seat of plan.seats.slice(-2)){
        seat.angle=Math.sign(seat.x)*Math.PI/2;
        seat.desk=x===inner;
      }
    }
  }
  for(const side of [-1,1]){
    plan.venue.obstacles.push({desk:true,x:side*1.201,z:3.087,w:2.171,d:.396,
      angle:side*Math.PI/2,tier:0,finish:'white'});
  }
  deskRow(plan,4.994,.16,[5],0,0,{depth:.372,finish:'white'});
  const offset=plan.seats.length;
  addRow(plan,6.131,.32,[7],0,{start:5.529});
  for(const seat of plan.seats.slice(offset))seat.loose=true;
  return complete(item,plan,[0,6.752]);
}

export function podiumTheatre(item){
  if(!hasPodiumTheatre(item))throw Error('No Central Podium theatre for '+item?.code);
  const name=item.code.slice(4),shape=section(rooms.get(item.code),fronts[name]);
  if(name==='LG.18')return lowerHall(item,shape);
  if(name==='LG.34')return lowerWedge(item,shape);
  if(name==='LG.46')return clippedClassroom(item,shape);
  if(name==='LG.59')return lowerTables(item,shape);
  if(name==='1.21'||name==='2.16')return shawTables(item,shape);
  if(name==='1.24')return redTables(item,shape);
  if(name==='2.37')return greyAndBlue(item,shape);
  if(name==='2.42')return greenTheatre(item,shape);
  if(name==='2.58')return mokSauKing(item,shape);
  if(name==='3.04')return shawTheatre(item,shape);
  if(name==='3.28')return yuChunKeung(item,shape);
  if(name==='3.29')return upperTables(item,shape);
  if(name==='4.17')return horseshoe(item,shape);
}

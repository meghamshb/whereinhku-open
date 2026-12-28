// Flat Central Podium rooms. HKU's capacity is the number of places to
// show. The ITS chair inventory can include spares or fall short of it.
// The historical plan constrains orientations and aisles, not exact rows.
import floors from './plans.json';
import {podiumPanels} from './wallPanels.js';
import {podiumSection,theatreSpan} from './roomSection.js';
import {makeVenue,addRow,finishVenue} from './venue.js';
import {chairShade} from './colours.js';

// Edge numbers refer to the unrotated teaching wall on the floor sheet.
// A scalar in a row list is a single block. Two numbers leave an aisle.
const tutorials={
  'LG.16':{edge:1,rows:[6,6,6,7],first:1.98,pitch:.83,x:.44,eye:[-1.98,4.88]},
  'LG.17':{edge:1,rows:[[5,5],[5,5],[5,5],[5,5]],first:2.07,pitch:.801,x:-.23,eye:[-.23,4.95]},
  'LG.20':{edge:4,rows:[5,5,5],first:2.13,pitch:.938,x:.41,eye:[1.975,4.573]},
  'LG.21':{edge:2,rows:[5,5,5,5],first:2.31,pitch:1.041,x:-.252,width:.559,eye:[-.73,6.58]},
  'LG.35':{edge:0,rows:[5,6,5],first:2.29,pitch:.94,x:-.4,eye:[-.73,4.88]},
  // The small bay off the stair recess is the entrance. Keep the three
  // rows parallel to the long west wall, clear of the return at the bay.
  'LG.36':{edge:5,rows:[8,8,6],first:1.75,pitch:.7,x:-1.02,drift:-.24,width:.535,eye:[-2.36,4.26]},
  'LG.37':{edge:2,rows:[[4,4],[4,5],[4,4]],first:1.822,pitch:.741,x:.603,width:.525,eye:[.38,3.92]},
  'LG.39':{edge:1,rows:[[4,4],[4,5],[4,4]],first:2.246,pitch:.973,x:-.384,eye:[-.3,4.94]},
  'LG.40':{edge:1,rows:[7,7,7],first:1.957,pitch:.776,x:-.48,eye:[-.39,4.172]},
  'LG.41':{edge:3,rows:[7,8,7],first:2.052,pitch:.872,x:.417,eye:[.341,4.43]},
  'LG.42':{edge:1,rows:[[3,4],[3,4],[3,4]],first:2.034,pitch:.862,x:-.487,eye:[-.75,4.32]},
  'LG.63':{edge:2,rows:[[5,6],[5,6],[5,6],[6,6]],first:2.029,pitch:.818,x:.16,width:.54,eye:[.06,5.09]},
  'LG.64':{edge:0,rows:[6,7,6,6],first:1.89,pitch:.833,x:-.36,eye:[-.33,4.92]},
  '1.19':{edge:2,rows:[4,4,4,4],first:1.893,pitch:.794,x:.283,eye:[-1.37,4.74]},
  '1.20':{edge:2,rows:[4,4,4,4],first:1.986,pitch:.815,x:-.28,eye:[1.41,4.8]},
  '1.22':{edge:3,rows:[7,8,7],first:1.87,pitch:.757,x:.09,eye:[-2.93,3.53]},
  '1.23':{edge:1,rows:[6,7,7],first:1.818,pitch:.719,x:-.08,eye:[2.61,3.2]},
  '1.42':{edge:3,rows:[6,7,6,6],first:1.842,pitch:.724,x:-.457,width:.541,eye:[2.345,4.146],aimX:.53},
  '1.43':{edge:3,rows:[[2,3],[2,3],[2,3],[2,3]],first:1.808,pitch:.744,width:.502,aisle:.697,lectern:[.735,.818],standX:-1.227,eye:[-.251,4.09]},
  '1.44':{edge:3,rows:[5,5,5,5,5],first:1.639,pitch:.619,x:.382,width:.501,eye:[-1.28,4.04]},
  '1.45':{edge:0,rows:[[3,4],[3,4],[3,3]],first:1.931,pitch:.714,x:.09,eye:[.18,4.13]},
  '2.14':{edge:1,rows:[6,6,6,7,7,6,6,6],first:2.035,pitch:.73,x:.398,width:.519,eye:[.07,7.68]},
  '2.17':{edge:0,rows:[4,4,4,4,4],first:1.979,pitch:.824,x:.04,drift:-.136,eye:[-.18,5.998]},
  '2.18':{edge:0,rows:[4,4,4,4,4],first:2.014,pitch:.83,x:-.155,drift:.128,eye:[-.05,6.097]},
  '2.38':{edge:3,rows:[5,6,6,5],first:1.786,pitch:.72,x:-.336,width:.549,eye:[1.867,3.984]},
  '2.39':{edge:0,rows:[7,7,6],first:1.887,pitch:.735,x:-.327,width:.539,eye:[-2.682,3.933]},
  '2.40':{edge:0,rows:[5,5,5],first:1.862,pitch:.739,x:.387,eye:[.22,3.96]},
  '2.41':{edge:0,rows:[5,6,5],first:1.869,pitch:.742,x:.629,eye:[-1.562,3.765]},
  '2.45':{edge:0,rows:[[5,5],[5,5],[5,5],[5,5],[5,5]],first:2.436,pitch:.919,x:.284,eye:[.29,6.849]},
  '2.46':{edge:1,rows:[[4,4],[4,5],[4,4]],first:1.916,pitch:.757,x:-.264,eye:[-.24,3.721]},
  '2.47':{edge:1,rows:[[4,4],[4,5],[4,4]],first:1.912,pitch:.76,x:.061,width:.547,eye:[.031,3.832]},
  '2.48':{edge:3,rows:[[4,4],[5,4],[4,4]],first:1.853,pitch:.73,x:-.076,width:.536,eye:[-.07,3.671]},
  '3.01':{edge:2,rows:[[4,6],[4,6],[4,6],[4,6],[4,6]],first:1.609,pitch:.609,width:.511,aisle:.85,eye:[-.511,4.073]},
  '3.06':{edge:0,rows:[4,4,4,4,4],first:2.25,pitch:.894,x:.17,eye:[.137,6.411]},
  '3.15':{edge:3,rows:[[5,5],[5,5],[5,5],[5,5]],first:2.082,pitch:.784,x:-.342,width:.558,eye:[-.19,5.211]},
  '3.16':{edge:3,rows:[[4,5],[5,5],[5,5],[5,4]],first:2.107,pitch:.833,x:.287,width:.557,eye:[.309,5.112]}
};
// The four equal bays at the learning centre share a rear-left entrance.
for(const n of [21,22,23,24])tutorials['3.'+n]={
  edge:3,rows:[5,5,5,5,5],first:1.969,pitch:.788,x:.347,width:.561,eye:[-1.484,5.223]
};

const special={
  'LG.07':0,'LG.08':0,'LG.09':2,'LG.10':2,
  'LG.60':0,'LG.61':4,'LG.62':3,
  'G.01':1,'G.02':0,'G.03':3,
  '2.19':4,'3.07':0,'3.25':3,'3.27':0,'3.41':3,'4.16':2
};
const rooms=new Map();
for(const sheet of floors)if(sheet.b==='CPD')for(const room of sheet.rooms){
  for(const code of room.codes){
    const name=code.slice(4);
    const edge=tutorials[name]?.edge??special[name];
    if(edge!==undefined)rooms.set(code,{room,name,edge});
  }
}
export const hasPodiumStudio=item=>item?.b==='CPD'&&rooms.has(item.code);

// The wheeled stand has its own top and castors beside the AV table.
export function podiumStand(x,z){
  return {stand:true,x,z,w:.587,d:.608};
}

// The ceiling brackets sit just behind the display line in venueTeaching.
// Use the span there, since LG.46 and LG.61 narrow behind the board.
export function podiumMonitors({outline,d},count){
  if(!count)return;
  const [left,right]=theatreSpan(outline,d*.52);
  const pitch=Math.min((right-left)*.74/count,3.78);
  return Array.from({length:count},(_,i)=>(left+right)/2+(i-(count-1)/2)*pitch);
}

// The projector count is independent of the type of projection surface.
// LG.21 and 3.27 list a projector without a separate electric screen.
function studio(item,shape,options){
  const {frontSpan}=shape,[left,right]=frontSpan;
  const {carpet,stand='both',monitors=0}=item.appearance;
  const count=item.screens||1;
  const height=options.height??(shape.w>7?3.51:3.235);
  const centre=(left+right)/2;
  const pitch=options.screenPitch??(right-left-.65)/count;
  const width=Math.min(options.screenWidth??2.464,pitch-.277);
  const centres=Array.from({length:count},(_,i)=>centre+(i-(count-1)/2)*pitch);
  const side=options.side??(shape.doors[0].at[0]<0?1:-1);
  // The side panels can taper several decimetres between the board
  // and the end of a lectern, especially on the Cheng Yu Tung side.
  const [lo,hi]=theatreSpan(shape.outline,1.37);
  const x=side===1?Math.min(hi,right)-1.148:Math.max(lo,left)+1.148;
  const lectern=options.lectern??[x,options.first<1.9?.811:.931];
  const plan=makeVenue(shape,{
    cpdStudio:true,frontSpan,height,seatWidth:options.width??.584,
    seatBounds:{front:options.tables?.255:.361,back:.248},
    wallDepths:{front:.355,door:.18},approachOnly:shape.approachOnly,
    fixed:false,screen:[width,width*.5625],centres,wallProjection:item.screens===0,
    lectern,table:stand!=='stand',standInRoom:stand==='both',
    floor:carpet?[0x717375,'carpet']:[0xe4dfd4,'vinyl'],
    doorPaint:0x794431,monitors:podiumMonitors(shape,monitors),
    colour:(row,j,k)=>chairShade(item,row,j+k,0x414248)
  });
  const v=plan.venue;
  v.panels=podiumPanels(v,item);
  if(v.standInRoom)v.obstacles.push(podiumStand(options.standX??lectern[0]-side*1.221,lectern[1]));
  return plan;
}

function complete(item,plan,eye,aimX){
  const {venue:v,d}=plan;
  const centre=(v.centres[0]+v.centres.at(-1))/2;
  const look=[aimX??centre,1.492,.387];
  for(const door of v.doors){
    const [x,z]=door.at;
    // Look diagonally across the audience from a front entrance. The
    // teaching wall is behind the visitor in those rooms.
    door.look=z<d*.34?[-x*.17,1.247,d*.572]:look;
  }
  return finishVenue(plan,item,eye,look);
}

function tutorial(item,shape,spec){
  const plan=studio(item,shape,spec);
  const {rows,first,pitch,x=0,drift=0,aisle=.876}=spec;
  for(const [i,n] of rows.entries()){
    const banks=Array.isArray(n)?n:[n];
    addRow(plan,first+i*pitch,0,banks,aisle,{centre:x+i*drift});
  }
  for(const seat of plan.seats)seat.tablet=true;
  return complete(item,plan,spec.eye,spec.aimX);
}

// Lecture Hall II has a teaching wall on each outside edge. The five-seat
// wings turn inward, leaving two open paths past the centre block to the
// operable partition. The ITS count adds two places in the last two rows.
function lectureHall(item,shape){
  const plan=studio(item,shape,{height:4.642,width:.5,screenWidth:3.55,screenPitch:3.87});
  plan.venue.lectureHallII=true;
  for(let i=0;i<8;i++){
    const start=plan.seats.length;
    addRow(plan,2.978+i*.939,0,[5,i<6?11:12,5],.705);
    const seats=plan.seats.slice(start);
    for(const [j,seat] of seats.entries()){
      seat.tablet=true;
      if(j>=5&&j<seats.length-5)continue;
      const side=Math.sign(seat.x);
      const u=j<5?2-j:j-(seats.length-3);
      seat.angle=side*.168;
      seat.z-=u*.5*Math.sin(.168);
      seat.x-=side*u*.5*(1-Math.cos(.168));
    }
  }
  return complete(item,plan,[.124,10.513]);
}

// Tables and swivel chairs use the same local frame as the walk collision
// boxes. For group work the facing seats flank the long edge of each top.
function desk(plan,x,z,w,d,style,angle=0){
  plan.venue.obstacles.push({desk:true,x,z,w,d,angle,style});
}
function bank(plan,x,z,count,angle,pitch,tablet=false){
  const {rows,seats,venue:v}=plan;
  const row=rows.length;
  rows.push({z,tier:0,blocks:[{x,w:count*pitch,count,angle}],steps:[]});
  for(let i=0;i<count;i++){
    const t=(i-(count-1)/2)*pitch;
    seats.push({x:x+t*Math.cos(angle),z:z-t*Math.sin(angle),tier:0,row,angle,tablet,
      shade:v.colour(row,i,seats.length)});
  }
}
function island(plan,x,z,left,right,style,paired=false){
  const pitch=style==='walnut'?.634:.625;
  const width=Math.max(left,right)*pitch;
  const depth=paired?1.058:style==='walnut'?1.041:style==='grey'?.666:.749;
  const turn=Math.PI/2;
  if(paired){
    for(const s of [-1,1])desk(plan,x+s*depth/4,z,width,depth/2-.014,style,turn);
  }else desk(plan,x,z,width,depth,style,turn);
  const offset=depth/2+(style==='grey'?.295:.339);
  bank(plan,x-offset,z,left,-turn,pitch);
  bank(plan,x+offset,z,right,turn,pitch);
}

function innovation(item,shape,name){
  const plan=studio(item,shape,{
    tables:true,width:.523,height:name==='3.41'?4.07:3.56,
    screenWidth:name==='3.41'?3.395:2.847,
    screenPitch:name==='3.41'?4.26:undefined
  });
  if(name==='3.41'){
    // Four presentation positions face twelve large, dark-topped tables.
    for(const x of [-6.39,-2.13,2.13,6.39]){
      island(plan,x,3.181,3,3,'walnut');
      island(plan,x,5.977,4,4,'walnut');
      island(plan,x,8.819,3,3,'walnut');
    }
    return complete(item,plan,[0,10.37]);
  }
  if(name==='LG.60'){
    // The entrance is at the end of a narrow projecting bay. Keep that
    // stem open right up to the last two pairs of tables.
    for(const x of [-3.033,0,3.033])island(plan,x,2.965,3,3,'grey',true);
    for(const x of [-1.433,1.66])island(plan,x,5.361,3,3,'grey',true);
    return complete(item,plan,[2.881,9.926]);
  }
  if(name==='LG.61'||name==='LG.62'){
    const slender=name==='LG.61';
    const rows=slender?[[ -2.29,.553],[-2.29,.553],[-2.29,.553],[-2.29,.553]]:
      [[-3.28,0,3.28],[-3.28,0,3.28],[0,3.28]];
    for(const [i,xs] of rows.entries())for(const [j,x] of xs.entries()){
      const z=slender?2.698+2.135*i:3.178+2.571*i;
      const short=i===rows.length-1;
      island(plan,x,z,short&&j===0?1:2,short&&j===1?1:2,'silver',true);
    }
    return complete(item,plan,slender?[-.811,10.338]:[.24,9.583]);
  }
  const blue=name==='G.01';
  const style=blue?'grey':'lime';
  for(let i=0;i<3;i++){
    const centre=blue?-.427+i*.276:-.027-i*.075;
    const spacing=blue?1.165:1.236;
    const z=blue?2.784+2.273*i:2.813+1.979*i;
    island(plan,centre-spacing,z,2,blue&&i===1?1:2,style);
    island(plan,centre+spacing,z,blue&&i!==1?1:2,2,style);
  }
  if(!blue)island(plan,-.272,8.807,2,2,style);
  return complete(item,plan,blue?[.562,9.899]:[-.314,10.133]);
}

function seminar(item,shape,name){
  const plan=studio(item,shape,{tables:true,width:.524});
  if(name==='3.07'){
    for(let i=0;i<5;i++){
      const z=2.425+i*1.039;
      for(const sign of [-1,1]){
        const x=.211+sign*1.402;
        const n=i===0?2:3;
        desk(plan,x,z-.522,1.826,.459,'birch');
        bank(plan,x,z,n,0,.597);
      }
    }
    return complete(item,plan,[.197,6.766]);
  }
  const long=name==='3.25';
  for(let i=0;i<(long?5:4);i++){
    const z=2.328+i*(long?1.083:1.042);
    const count=long||i===3?3:4;
    if(count===4)for(const s of [-1,1])desk(plan,.211+s*.596,z-.524,1.17,.446,'birch');
    else desk(plan,.211,z-.524,1.81,.446,'birch');
    bank(plan,.211,z,count,0,.589);
  }
  return complete(item,plan,long?[-1.255,6.852]:[-1.484,5.361]);
}

function blueTheatre(item,shape){
  const plan=studio(item,shape,{
    width:.574,height:4.027,screenWidth:3.518,screenPitch:4.093,lectern:[-2.964,.996]
  });
  // The 2.19 inventory lists twelve tables. The four stepped desk tiers
  // photographed in 1.21 do not establish a rake here. Leave the rear
  // banks loose and shorten the last at the cut-off corner.
  for(let i=0;i<8;i++){
    const z=i<4?2.871+i*1.284:7.731+(i-4)*.928;
    const banks=i===7?[2,6,3]:i===6?[2,6,4]:i===5?[3,6,5]:[4,6,4];
    const centre=(banks[2]-banks[0])*plan.seatWidth/2;
    const first=plan.seats.length;
    addRow(plan,z,0,banks,.965,{centre});
    if(i<4)for(const {x,w} of plan.rows[i].blocks)desk(plan,x,z-.663,w-.021,.518,'wheat');
    else for(const seat of plan.seats.slice(first))seat.tablet=true;
  }
  return complete(item,plan,[.087,11.674]);
}

function tamChamber(item,shape){
  const plan=studio(item,shape,{width:.599,height:3.942,screenWidth:2.517,lectern:[1.473,.916]});
  for(let i=0;i<8;i++){
    const n=[8,9,9,10,10,10,8,6][i];
    const centre=i<6?.466:.106;
    const start=plan.seats.length;
    addRow(plan,2.583+i*1.065,0,[Math.floor(n/2),Math.ceil(n/2)],1.029,
      {centre:centre+n%2*plan.seatWidth/2});
    for(const seat of plan.seats.slice(start))seat.tablet=true;
  }
  return complete(item,plan,[.03,11.403]);
}

function horseshoe(item,shape){
  const plan=studio(item,shape,{width:.511,height:3.588,screenWidth:2.768,lectern:[2.01,.91]});
  // The archived plan shows two nested horseshoes facing page left.
  // Three white tops form the outside U. Mobile writing chairs inside
  // it can turn towards the speakers without blocking the front entry.
  for(const s of [-1,1]){
    desk(plan,s*2.021,3.326,3.556,.496,'white',s*Math.PI/2);
    bank(plan,s*2.674,3.326,6,s*Math.PI/2,.594);
    bank(plan,s*1.178,3.052,3,s*Math.PI/2,.632,true);
  }
  desk(plan,0,5.39,4.539,.514,'white');
  bank(plan,0,6.073,8,0,.569);
  bank(plan,0,4.495,4,0,.611,true);
  return complete(item,plan,[.031,6.911]);
}

export function podiumStudio(item){
  if(!hasPodiumStudio(item))throw Error('No flat Central Podium room for '+item?.code);
  const {name,room,edge}=rooms.get(item.code);
  const shape=podiumSection(room,edge);
  // Step through the half of the leaf away from the teaching wall.
  if(name==='LG.37')shape.doors[0].entryOffset=.16;
  if(room.approachOnly)shape.approachOnly=true;
  if(tutorials[name])return tutorial(item,shape,tutorials[name]);
  if(/^LG\.(07|08|09|10)$/.test(name))return lectureHall(item,shape);
  if(name==='G.02')return tamChamber(item,shape);
  if(name==='2.19')return blueTheatre(item,shape);
  if(name==='4.16')return horseshoe(item,shape);
  if(name==='3.07'||name==='3.25'||name==='3.27')return seminar(item,shape,name);
  return innovation(item,shape,name);
}

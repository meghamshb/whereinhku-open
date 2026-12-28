import {roomSection,theatreSpan} from './roomSection.js';
export {theatreSpan};
// Teaching wall coordinates in metres. Local x is audience right and z
// runs from the board to the rear. Keep the recesses and chamfer from
// the CSCL floor guide. The furniture is fitted to it, never vice versa.
import floors from './plans.json';

const rooms=new Map(floors.filter(p=>p.b==='LE').flatMap(p=>p.rooms.map(r=>[r.codes[0],r])));
export const hasExtensionSeats=item=>item?.b==='LE'&&rooms.has(item.code);

// Teaching wall normals are inferred. HKU's LE3 photographs put a door
// on audience left. LE9 needs a long wall for a 2.59 m screen. Two doors
// and an angled flank rule out the short end of that room.
const north=[0,1],east=[-1,0],west=[1,0],south=[0,-1];
const sections={
  //         face, rows, seat centres, first row, row pitch, centre aisle
  LE1:[north,14,.553,3.116,.971,.934],
  LE2:[north,11,.566,2.362,.856,.948],
  LE3:[west, 10,.598,2.325,.812,1.118],
  LE4:[north,10,.561,2.197,.792,.961],
  LE5:[north,11,.501,2.035,.717,.891],
  LE6:[west, 10,.557,2.089,.837,.947],
  LE7:[east,  9,.574,2.256,.897,1.037],
  LE8:[east,  9,.582,2.091,.868,.966],
  LE9:[south,10,.546,2.104,.757,.967]
};
// Fourteen estimated rows with ten seats in the front centre bank.
// Occupied event photos show the two side aisles and the centre run.
// Narrow the outer banks with the faceted shell. LE9 loses a whole
// block progressively as its long diagonal approaches the rear door.
const sideBank=[5,7,8,9,9,9,9,8,8,7,7,6,6,5];
const angledBank=[8,8,8,7,6,6,5,4,3,2];

// ITS photographs show the refit. The older chair-colour fields still
// describe red or mixed seats. Keep capacities and the plan independent.
const finishes={
  LE2:{floor:0xe0e78e,chair:0xc8c7bd},
  LE3:{floor:0x788db6,chair:0xded9cd},
  LE4:{floor:0x78d2db,chair:0xd6d7cf},
  LE5:{floor:0xf2df91,chair:0xcccac7},
  LE6:{floor:0xeac08e,chair:0x728492,frontBay:-1},
  LE7:{floor:0xadd795,chair:0x85878b,left:true,frontBay:1,darkBacking:true},
  LE8:{floor:0xe8d8e5,chair:0x788480,left:true,frontBay:1},
  LE9:{floor:0xe9ccc4,chair:0x627d7f,soffit:.52}
};

function arrangement(code,capacity,count,i){
  if(code==='LE1')return [sideBank[i],10,sideBank[i]];
  if(code==='LE9')return [3,angledBank[i]];
  const size=Math.floor(capacity/count)+(i<capacity%count?1:0);
  // Keep the aisle continuous. Place a short final row inside the
  // return at the back of each lower gallery classroom.
  const right=Math.ceil(size/2);
  return code==='LE7'||code==='LE8'?[right,size-right]:[size-right,right];
}

export function extensionSeats(item){
  const {code,capacity}=item;
  const [n,count,seatWidth,first,pitch,aisle]=sections[code];
  const {w,d,doors,outline}=roomSection(rooms.get(code),n);
  const tiered=code==='LE1',finish=finishes[code],tables=code==='LE6';
  const rise=tiered?.178:0,maxTier=rise*(count-1);
  const height=tiered?5.697:3.737;
  const rows=[],seats=[];
  const centre=code==='LE9'?-1.71:tables?.359:code==='LE8'?-.407:code==='LE7'?-.276:code==='LE3'?.235:0;
  for(let i=0;i<count;i++){
    const tier=rise*i,z=first+pitch*i;
    const size=arrangement(code,capacity,count,i);
    // Drift with the asymmetric rear walls on either side of the hall.
    const x=tiered?.065+Math.max(0,i-4)*.078:centre;
    const steps=tiered?[-1,1].map(k=>x+k*(seatWidth*5+aisle/2)):[x];
    const blocks=[],desks=[];
    let left=steps[0]-aisle/2-size[0]*seatWidth;
    for(const length of size){
      const width=length*seatWidth,mid=left+width/2;
      blocks.push({x:mid,w:width,count:length});
      for(let j=0;j<length;j++){
        const x=left+(j+.5)*seatWidth;
        const shade=tiered?(Math.sin(46.41*seats.length+13.08*i)>.14?0xa9a29b:0xc12a3f):finish.chair;
        seats.push({x,z,tier,row:i,shade});
        // LE6 lists tables. Its three gallery views show one dark
        // writing surface per chair with clear space between them.
        if(tables)desks.push({x,w:.444});
      }
      left+=width+aisle;
    }
    rows.push({tier,z,steps,blocks,desks});
  }
  if(seats.length!==capacity)throw Error(code+' seat layout needs review against HKU capacity');
  const lectern=tiered?[3.557,1.285]:[finish.left?-2.463:code==='LE3'?2.687:2.463,1.075];
  const vestibule=rooms.get(code).vestibule;
  const projector=tiered?6.05:code==='LE3'?4.668:4.269;
  // LE1 can use either its central projector or the pair. The gallery
  // shows both smaller screens down at the same time.
  const screen=tiered?[3.73,2.26]:item.appearance.screen;
  const centres=tiered?[-1.927,1.927]:[0];
  const extension={n,outline,doors,vestibule,lectern,tiered,modern:!tiered,finish,tables,
    projector,screen,centres,tableDepth:.322,tableOffset:.263};
  const camera=[[tiered?.659:centre,1.625+maxTier,d-(tiered?2.978:code==='LE9'?1.112:.756)],
    [0,tiered?1.536:1.52,.5]];
  return {extension,w,d,height,camera,seats,rows,seatWidth,pitch,rise,maxTier,stage:first-pitch*.5};
}

// The ceiling blades, light strips and suspended displays share a grid.
export function ceilingGrid({d,extension:e}){
  const end=e.finish.soffit?d-1.91:d-.242;
  const rows=Math.ceil((end-.314)/.216);
  return {end,rows,at:i=>.314+(end-.314)*i/rows};
}

// A single piecewise-linear section feeds the two room views. Each tread
// is clipped at changes of wall slope, including the LE1 vestibules.
export function theatreTiers({rows,stage,pitch,extension:{outline},d}){
  const levels=rows.map((r,i)=>({z:i?stage+i*pitch:0,tier:r.tier}));
  const cuts=[...new Set([...outline.map(p=>p[1]),...levels.map(r=>r.z)])].sort((a,b)=>a-b);
  const bands=[];
  for(const [i,z] of cuts.entries()){
    if(z>=d)break;
    const end=cuts[i+1],a=theatreSpan(outline,z+.00001),b=theatreSpan(outline,end-.00001);
    const tier=levels.findLast(r=>r.z<=z).tier;
    bands.push({tier,outline:[[a[0],z],[a[1],z],[b[1],end],[b[0],end]]});
  }
  return bands;
}

// IME and the 1/F evacuation plan locate the outside doors. Teaching
// walls and rows are fitted to dated event pictures. The 2017 T6/T7
// chart informs the fan and two aisles, while current ITS capacity wins.
import floors from './plans.json';
import {roomSection,theatreSpan} from './roomSection.js';
import {rectangular,makeVenue,finishVenue,addRow,displayCentres} from './venue.js';

const rooms=new Map(floors.filter(p=>p.b==='MW').flatMap(p=>p.rooms.map(r=>[r.codes[0],r])));
const colours={
  MWT1:[0xc3283d,0xbd5940,0xe3a63a],MWT2:[0x8a9a64],MWT3:[0x805641,0xd0ae85],
  MWT4:[0x65697a],MWT5:[0xb5d442],MWT6:[0x657c94],MWT7:[0x563452,0x83536f,0xb47f9b],
  MW103:[0x9f4455,0x415a8b,0x3e4162],MW325:[0x9e272d]
};
export const hasMengSeats=item=>item?.b==='MW'&&Object.hasOwn(colours,item.code);

function large(item){
  const first=item.code==='MWT1';
  const cross=first?9.291:11.475;
  const shape=first?rectangular(15.481,20.329,[-1,1].map(s=>({
    at:[s*7.7405,cross],face:[s,0],w:1.425,edge:s===1?1:3
  }))):roomSection(rooms.get(item.code),[-1,0]);
  const plan=makeVenue(shape,{
    illustrated:true,estimated:first,height:6.329,seatWidth:.552,curve:first?.0021:.013,
    colour:i=>colours[item.code][first?(i<7?0:i<12?1:2):0],
    lectern:[-3.129,1.269],table:true,fixed:true,cross,screen:item.appearance.screen
  });
  const v=plan.venue;
  const counts=first?[16,16,16,16,16,16]:[14,15,16,16,17,17];
  for(const [i,n] of counts.entries()){
    const z=(first?3.273:4.874)+i*.952;
    const array=first?[n/2,n/2]:[Math.floor((n-9)/2),9,Math.ceil((n-9)/2)];
    addRow(plan,z,i*.168,array,first?1.269:1.014,{start:z-.574,centre:first?0:-.164});
  }
  for(let j=0;j<10;j++){
    const z=cross+1.249+.918*j;
    addRow(plan,z,1.008+j*.174,[5,first&&j===9?11:10,5],1.041,{start:j?z-.568:cross-.921});
  }
  if(!first){
    // Both public approaches run behind a separate flank partition
    // before turning into the cross-aisle. Keep the vestibules level.
    v.sidePassage={x:7.22,y:1.008};
    for(const door of v.doors){
      const side=Math.sign(door.at[0]);
      door.look=[side*7.92,2.511,cross-.641];
      const recess=plan.d-2.052;
      v.obstacles.push({x:side*7.392,z:recess,w:.344,d:.194,jamb:true});
      v.obstacles.push({x:side*9.319,z:recess,w:.382,d:.194,jamb:true});
      door.portal={x:side*8.344,z:recess,w:1.56};
      const start=cross+.502;
      v.obstacles.push({x:side*7.22,z:(start+plan.d)/2,w:.162,d:plan.d-start});
    }
  }
  // The rear seats block a centred start. Follow the left aisle, including
  // the slight shift for T1's extra place in the last row.
  const aisle=plan.rows.at(-1).steps[0];
  return finishVenue(plan,item,[aisle,plan.d-.625],[first?-2.31:-1.32,1.954,.713]);
}

function court(item){
  const plan=makeVenue(roomSection(rooms.get(item.code),[0,1]),{
    height:5.283,seatWidth:.568,curve:.0153,colour:i=>colours.MWT3[i<5?0:1],
    fixed:true,illustrated:true,lectern:[-3.079,1.045],table:true,screen:item.appearance.screen
  });
  for(let i=0;i<10;i++){
    const z=3.022+i*.943;
    addRow(plan,z,.201*i,[i<3?12:13],0,{start:z-.609});
  }
  plan.venue.rearScreen=plan.d-1.511;
  plan.venue.obstacles.push({x:0,z:plan.venue.rearScreen,w:7.252,d:.146,booth:true});
  for(const door of plan.venue.doors){
    door.look=[door.at[0]*.753,2.872,8.483];
    door.portal={x:door.at[0],z:plan.venue.rearScreen,w:door.w};
  }
  return finishVenue(plan,item,[4.34,12.198],[1.23,1.573,.745]);
}

function twin(item){
  const grey=item.code==='MWT4';
  const shape=roomSection(rooms.get(item.code),[0,1]);
  // T4 narrows on the right at the teaching end. Centre the pair and
  // the writing board on that wall, leaving the trolley to the right.
  const [left,right]=theatreSpan(shape.outline,.01),centre=(left+right)/2;
  const plan=makeVenue(shape,{
    seatWidth:.621,colour:()=>colours[item.code][0],
    podium:true,swivel:true,screen:item.appearance.screen,
    bow:.002,raftGap:.54,height:4.035,
    lectern:[grey?-4.02:-3.94,1.046],documentCart:[grey?4.36:4.199,.78],
    boardCentre:centre,centres:displayCentres(item,item.appearance.screen[0]).map(x=>x+centre),
    floor:[grey?0xceb582:0xbda77e,'vinyl'],tablet:0xf5f5fa
  });
  // Three broad terraces with two timber dividers and access at the
  // wall on either side. Small row offsets keep the tablets clear.
  for(let i=0;i<8;i++){
    const bay=i<3?0:i<6?1:2;
    const z=2.726+.994*i+bay*.773;
    addRow(plan,z,bay*.371,[i<2?13:14],0,{start:z-.645,centre:grey?Math.min(0,-.391+i*.061):0});
    if(i===3||i===6)plan.venue.obstacles.push({x:0,z:z-.731,w:8.926,d:.083,panel:true});
  }
  // The door centres line up with the last chair backs. Enter on the
  // outside of each opening and look down the gap beside the dividers.
  for(const door of plan.venue.doors){
    const side=Math.sign(door.at[0]);
    door.entryOffset=side*(door.w/2-.27);
    door.look=[side*5.04,1.56,.78];
  }
  return finishVenue(plan,item,[-5.12,12.11],[-1.28,1.573,.745]);
}

function fan(item){
  const six=item.code==='MWT6';
  const plan=makeVenue(roomSection(rooms.get(item.code),[0,-1]),{
    height:5.457,seatWidth:.525,curve:.018,bow:.013,illustrated:six,
    colour:i=>colours[item.code][six?0:Math.floor(i/3)],
    lectern:[six?-3.372:-3.269,1.079],fixed:true,table:true,platformRail:six,screen:item.appearance.screen
  });
  const middle=[8,9,9,10,11,11,12,13,13];
  const short=[0,1,1,2,2,2,2,2,2];
  const left=six?short:[0,3,3,3,3,3,3,3,2];
  const right=six?short:[0,3,3,3,3,3,3,0,0];
  for(let i=0;i<9;i++){
    const z=2.886+.909*i;
    const extra=(right[i]-left[i])*.525/2;
    const centre=(six?.298:-.223)*Math.max(0,1-i*.211);
    addRow(plan,z,i*.201,[left[i],middle[i],right[i]],.949,{start:z-.602,centre:centre+extra});
  }
  // The 2017 projection booth sat between the two access passages.
  // Reserve a setback behind the last chairs, never route through it.
  const v=plan.venue;
  const depth=1.398,z=plan.d-depth;
  const [r,l]=v.doors;
  const inner=l.at[0]+l.w/2,end=r.at[0]-r.w/2;
  v.obstacles.push({x:(inner+end)/2,z:z+depth/2,w:end-inner,d:depth,booth:true});
  for(const door of v.doors){
    door.portal={x:door.at[0],z,w:door.w};
    door.look=[door.at[0]*.727,2.613,7.44];
  }
  // Start on the stair through the fan, just ahead of the booth.
  const aisle=plan.rows.at(-1).steps[six?1:0];
  return finishVenue(plan,item,[aisle,10.906],[aisle*.54,1.573,.745]);
}

function flat(item){
  const small=item.code==='MW325';
  const shape=small?rectangular(7.895,8.911):roomSection(rooms.get(item.code),[0,1]);
  const plan=makeVenue(shape,{
    estimated:small,height:3.659,seatWidth:.614,
    colour:(i,j)=>small?colours.MW325[0]:colours.MW103[(i+j)%2?0:i%3?1:2],
    screen:item.appearance.screen,wallDepths:{front:.32,side:small?.218:.136,lining:.123},
    ...(small?{
      tablet:0xffe8c9,tubular:true,curtains:true,
      lectern:[1.499,.969],table:true,avRack:{x:2.771,z:.89,w:.634,d:.721},
      qualification:'The teaching desk and closed teal door follow room photographs. The seating layout and room dimensions are approximate. The 3/F corridor approach is unconfirmed.'
    }:{
      // A short, stepped desk to the left, separate visualiser to the
      // right. The only registered door remains the central rear pair.
      centres:[.19],lectern:[-1.948,1.079],table:true,documentCart:[2.527,.841],
      seatBounds:{front:.319,back:.307}
    })
  });
  for(let i=0;i<(small?5:8);i++)addRow(plan,2.462+1.086*i,0,[small?4:3,4],1.009);
  if(small)for(const seat of plan.seats.slice(1,4)){
    seat.shade=0x254052;
    seat.tablet=0x363537;
  }
  return finishVenue(plan,item,[small?0:-.311,plan.d-(small?.768:1.799)]);
}

export function mengSeats(item){
  switch(item.code){
    case 'MWT1':case 'MWT2':return large(item);
    case 'MWT3':return court(item);
    case 'MWT4':case 'MWT5':return twin(item);
    case 'MWT6':case 'MWT7':return fan(item);
    case 'MW103':case 'MW325':return flat(item);
    default:throw Error('No Meng Wah classroom for '+item.code);
  }
}

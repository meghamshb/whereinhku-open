import {rectangular,makeVenue,addRow,finishVenue} from './venue.js';
import {along} from './batch.js';

export const hasEliotSeats=item=>item?.b==='EH'&&['EH101','EH102'].includes(item.code);

// The ITS galleries show timber writing tablets on loose chairs. EH102
// is amber in the photographs, though both inventories list three colours.
const amber=0xffa113,red=0xc01d2f;
function eliotColour(row,column,index){
  if(index===23)return 0x265970;
  if(index%7===1)return 0x82172e;
  return (index+row+column*2)%5<2?red:amber;
}

// E02 does not locate these two rooms. The photographed leaves below
// belong to the room studies only, never the corridor or its routes.
export function eliotSeats(item){
  const large=item.code==='EH101';
  const shape=rectangular(large?9.34:7.62,large?11.12:8.94);
  const plan=makeVenue(shape,{
    estimated:true,height:3.56,seatWidth:.692,tubular:true,tablet:0xe3a368,
    wallDepths:{front:.33,side:.205},blinds:true,
    seatBounds:{front:.402,back:.259},
    colour:large?eliotColour:()=>amber,floor:[0xdddcd1,'vinyl'],
    screen:item.appearance.screen,centres:[0],
    lectern:[large?-2.33:-.47,.96],table:true,
    avRack:{x:large?-3.69:-1.95,z:.792,w:.695,d:.68},
    qualification:'Check the room signs on the 1/F corridor. The doors are unnumbered on the heritage drawing. Furniture positions and dimensions are estimates.'
  });
  const rows=large?7:5;
  for(let i=0;i<rows;i++){
    const z=2.837+i*1.166;
    addRow(plan,z,0,large&&i>=2?[4,4]:[3,3],1.096);
  }
  return finishVenue(plan,item,[0,shape.d-.68],[0,1.489,.275]);
}

const oak=0xa96635,trim=0x824a28,cream=0xede8dd,steel=0xbab9ae;

// EH101 has timber louvres above the leaves. EH102 has a painted
// leaf in a thin metal frame with an overhead closer instead.
function closedDoor(part,x,hand,timber){
  const frame=timber?trim:0x6a6966,finish=timber?'walnut':'metal';
  part(x,1.09,.045,1.116,2.18,.073,0x382e26);
  part(x,1.075,.083,1.01,2.15,.03,timber?oak:0x889134,timber?'walnut':'labPaint');
  const top=timber?2.63:2.18;
  for(const side of [-1,1])part(x+side*.546,top/2,.083,.064,top,.072,frame,finish);
  part(x,2.18,.088,1.14,.063,.074,frame,finish);
  const vision=x+hand*.19;
  part(vision,1.48,.102,timber?.154:.234,.824,.014,trim,'walnut');
  part(vision,1.48,.112,timber?.116:.196,.785,.009,0x344148,'glass');
  const grip=x+hand*.414;
  part(grip,.971,.113,.061,.212,.036,steel,'brushed');
  part(grip-hand*.063,1.02,.146,.154,.022,.053,steel,'brushed');
  if(timber){
    part(x,2.415,.048,1.046,.41,.055,0x33221b);
    for(let i=0;i<9;i++)part(x,2.236+i*.043,.09,1.044,.016,.036,oak,'walnut');
    part(x,2.417,.099,.038,.428,.043,trim,'walnut');
    part(x,2.628,.087,1.146,.055,.066,trim,'walnut');
  }else{
    part(x+.287,2.094,.136,.318,.084,.084,0x494a43,'metal');
    part(x+.148,2.144,.177,.282,.018,.022,0x40413d,'metal');
  }
}

// Keep the low rear sills and frames within the 72 mm walk margin.
function windowBay(b,{part,p,n},x,w,blind){
  const bottom=blind?1.244:1.137,top=2.792,y=(bottom+top)/2,h=top-bottom;
  part(x,y,.011,w,h,.018,0xbedaeb,'window');
  for(const s of [-1,1])part(x+s*w/2,y,.029,.047,h,.055,cream,'labPaint');
  part(x,bottom,.035,w+.102,.039,.069,oak,'walnut');
  part(x,top,.036,w+.04,.083,.065,cream,'metal');
  if(blind){
    part(x,y+.074,.039,w-.044,h-.153,.016,0xd0d7db,'fabric');
    for(let i=0;i<14;i++)part(x,bottom+.159+i*.099,.049,w-.046,.012,.009,0xb1bdc5,'metal');
    part(x,bottom+.147,.049,w-.044,.024,.032,steel,'metal');
  }else{
    for(const level of [1.51,2.198])part(x,level,.027,w,.039,.038,cream,'labPaint');
    part(x,1.855,.027,.039,.652,.038,cream,'labPaint');
    for(const s of [-1,1])part(x+s*w*.351,2.487,.027,.034,.539,.038,cream,'labPaint');
  }
  b.lighting.opening(along(p,n,x+w/2),along(p,n,x-w/2));
}

function bluePanel(part,x,w,h){
  part(x,h/2,.009,w,h,.016,0xa3a9b5,'plaster');
  part(x,1.71,.034,w-.314,1.535,.038,oak,'walnut');
  const count=Math.ceil(w/1.62),span=(w-.403)/count;
  for(let i=0;i<count;i++)
    part(x+(i+.5-count/2)*span,1.71,.058,span-.009,1.443,.017,0x537d92,'fabric');
}

function coolingUnit(part,w){
  const x=.099*w;
  part(x,2.94,.138,1.293,.393,.276,0xeeeef1,'labPaint');
  part(x,2.781,.275,1.169,.063,.023,0x393b40,'metal');
  part(x,2.748,.267,1.201,.017,.06,0xcdced1,'metal');
  for(const y of [2.754,2.822])
    part((x-.644-w/2)/2,y,.039,w/2+x-.644,.061,.068,cream,'labPaint');
  part(-.47,1.367,.023,.042,2.734,.041,cream,'labPaint');
}

// Wall directions are local to a student facing the projection screen.
// Sizes and offsets fit the estimated room, not a surveyed floor plan.
export function eliotWall(b,plan,item,wall){
  const {part,n,w}=wall,large=item.code==='EH101';
  const front=n[1]>.9,rear=n[1]<-.9,left=n[0]>.9;
  if(front){
    if(!large)closedDoor(part,2.55,-1,false);
    const side=large?-1:1;
    part(side*1.869,1.365,.059,.196,.541,.115,cream,'labPaint');
    for(let i=0;i<3;i++)
      part(side*1.869,1.206+i*.154,.12,.148,.081,.016,steel,'metal');
    // The screen casing stands off the plaster above the whiteboard.
    for(const x of [-1.081,1.081])part(x,2.39,.106,.078,.102,.212,steel,'brushed');
    const rack=plan.venue.avRack;
    b.box([rack.x,rack.z],1.292,.476,.176,.376,0xe6e4df,'labPaint');
    b.box([rack.x,rack.z+.19],1.285,.359,.051,.012,0x575854,'metal');
  }else if(rear){
    if(large){
      windowBay(b,wall,w/2-.779,1.298,false);
      coolingUnit(part,w);
    }else{
      for(const x of [-1.97,-.46])windowBay(b,wall,x,.796,true);
    }
  }else if(large){
    if(left)bluePanel(part,-w*.25,w*.5,plan.height);
    else for(const s of [-1,1])closedDoor(part,s*(w/2-1.14),-s,true);
  }else if(left){
    for(const s of [-1,1])windowBay(b,wall,s*(w/2-1.619),2.19,true);
  }else bluePanel(part,0,w,plan.height);
  if(front||rear){
    part(0,.192,.027,w,.105,.051,0xf5f1e6,'labPaint');
    part(0,.167,.054,w,.008,.005,0xb2a99a);
  }
}

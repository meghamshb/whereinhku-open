// HKU CITE, 3 May 2025, https://instem.cite.hku.hk/twd2025/
// Photos 01–03 show RMS101, 04–05 show RMS104. Only the teaching ends
// are visible. The crop keeps the aspect ratios of the 2011 CSCL plan.
import {makeVenue,rectangular} from './venue.js';
import {placeShawFurniture} from './shawFurniture.js';

const ivory=0xf5f0e6,trim=0xd9d6cd,skirt=0x29292a,ink=0x222327;
const turn=2.89,returnDepth=1.13,front=.63;

export function shawWorkshop(item){
  const first=item.code==='RMS101';
  const shape=first?rectangular(8.4,6):rectangular(6,5.4);
  const left=-shape.w/2+.035,right=first?turn:shape.w/2-.035;
  const plan=makeVenue(shape,{
    shaw:true,estimated:true,height:2.97,frontSpan:[left,right],
    screen:first?[2.90,1.71]:[2.74,1.70],screenLow:first?1.04:1.035,centres:[first?-.79:-.35],
    qualification:'This shows the teaching area in HKU’s May 2025 photos. Its extent and furniture positions are estimated. The full room, capacity and entrance are unconfirmed.'
  });
  const {obstacles}=plan.venue;
  obstacles.push({x:(left+right)/2,z:front/2,w:right-left,d:front});
  if(first){
    // Allow for the telephone and handle projecting beyond the return.
    const x0=turn-.13,x1=plan.w/2,z=returnDepth+.1;
    obstacles.push({x:(x0+x1)/2,z:z/2,w:x1-x0,d:z});
  }
  placeShawFurniture(plan,item);
  plan.maxTier=0;
  plan.fov=first?78:79;
  plan.camera=first?[[-.38,1.625,4.66],[.36,1.46,.36]]:[[-.94,1.625,3.54],[.18,1.40,.33]];
  return plan;
}

function wire(b,points,dia=.008,col=ink){
  for(let i=1;i<points.length;i++)b.pipe(points[i-1],points[i],dia,col);
}

function ceiling(b,{w,d,height:h,venue:v},first){
  b.plate(v.outline,h,0xeeeae1,'plaster',[],true);
  // 1200 × 600 mineral tiles, recessed front trough and louvred lights.
  for(let x=1.2-w/2;x<w/2-.01;x+=1.2)b.box([x,d/2],h-.006,.019,.012,d,0xc6c4bf);
  for(let z=.6;z<d-.01;z+=.6)b.box([0,z],h-.009,w,.012,.017,0xd1cec6);
  for(const x of [-1.2,0,1.2]){
    b.box([x,.555],h-.024,1.19,.026,.185,0xafa799,'brushed');
    for(const side of [-1,1])b.box([x,.555+side*.088],h-.042,1.19,.047,.018,ivory);
  }
  for(const x of [-2.4,0,2.4])for(const z of [1.5,d-1.5]){
    b.box([x,z],h-.02,1.178,.032,.316,0xaaa79f,'brushed');
    b.box([x,z],h-.039,1.114,.012,.266,0xfff9ed,'lamp');
    b.box([x,z],h-.052,1.115,.018,.011,trim);
    for(let i=-8;i<=8;i++)b.box([x+i*.063,z],h-.052,.007,.024,.268,trim);
  }
  for(const x of [-1.2,1.2]){
    b.post([x,.915],h-.013,.024,.174,trim,'metal');
    b.post([x,.915],h-.026,.008,.142,0x737578,'brushed');
  }
  if(first){
    b.box([2.4,.905],h-.022,1.15,.026,.565,0x96948e);
    for(let i=-8;i<=8;i++)b.box([2.4,.905+i*.031],h-.044,1.142,.032,.018,ivory);
  }
}

function speakerPair(b,{screen,centres}){
  for(const s of [-1,1]){
    const x=centres[0]+s*(screen[0]/2+.339);
    b.box([x,.109],2.65,.193,.243,.171,0xd7d2c7);
    b.box([x,.198],2.65,.172,.224,.013,0xaaa9a3,'acoustic');
    b.box([x,.207],2.693,.028,.028,.007,0x424140);
    wire(b,[[x-s*.247,2.837,.214],[x-s*.239,2.664,.09],[x-s*.228,2.553,.079],
      [x-s*.2,2.513,.078],[x-s*.145,2.484,.078],[x-s*.088,2.486,.078],
      [x-s*.039,2.539,.079]],.014,0x535452);
  }
}

function sockets(b,x,y,z,connected=false){
  b.box([x,z],y,.157,.082,.024,0xfcf9f2);
  for(const side of [-1,1]){
    const u=x+side*.038;
    b.box([u,z+.013],y+.013,.007,.014,.004,0x47433f);
    for(const s of [-1,1])b.box([u+s*.012,z+.013],y-.009,.012,.006,.004,0x46494c);
  }
  b.box([x,z+.013],y,.011,.015,.006,connected?0xb73128:0x286789);
  if(connected){
    b.cushion([x-.038,z+.032],y,.047,.046,.041,ink,'solid');
    wire(b,[[x-.038,y,z+.05],[x-.039,y-.071,z+.063],[x-.078,.785,z+.097],
      [x-.129,.765,z+.108],[x-.215,.761,z+.074]]);
    b.post([x-.215,z+.074],.761,.004,.038,0x755022);
  }
}

function worktop(b,[left,right],first){
  const width=right-left,mid=(left+right)/2,gold=0xffc332;
  b.box([mid,.32],.736,width,.048,.577,gold,'labPaint');
  b.pipe([left,.736,front-.024],[right,.736,front-.024],.048,gold,'labPaint');
  b.box([mid,.505],.683,width,.058,.055,0xc5842f);
  b.lighting?.stamp([mid,.268],width,.523,[0,1],0,.417,.53);
  const n=Math.round(width/1.06);
  for(let i=0;i<n;i++){
    const x=left+(i+.5)*width/n;
    b.box([x,.058],.399,.045,.623,.042,trim,'metal');
    b.box([x,.307],.69,.046,.046,.53,trim,'metal');
    b.deck([x,.132,.066],[x,.68,.521],.041,.042,trim,'metal');
  }
  b.box([mid,.063],.902,width,.154,.062,0xe5e1da,'labPaint');
  for(const y of [.843,.961])b.box([mid,.096],y,width,.032,.019,ivory);
  for(const x of first?[-3.27,-2.17,-1.07,.03,1.13,2.23]:[-2.54,-1.57,-.60,.37,1.34,2.31]){
    sockets(b,x,.902,.099,first?x===1.13:x===-.60||x===1.34);
    b.box([x+.124,.102],.902,.078,.083,.018,ivory);
    for(const y of [.881,.921])b.box([x+.124,.113],y,.046,.012,.006,0x527274);
  }
  for(const x of [-.755,1.342])sockets(b,x,.285,.048);
}

function workstation(b,x,tall=false,behind=false){
  // In 104 only the lower part of the centre display can be seen with
  // the blind deployed. Keep the whole bezel behind its moving bar.
  const z=behind?.193:.285,w=tall?.361:.522,h=tall?.598:.323,y=.822+h/2;
  b.box([x,z],.773,.261,.026,.173,ink);
  b.box([x,z-.037],.856,.057,.16,.048,0x35363a,'metal');
  b.box([x,z],y,w,h,.053,ink);
  b.box([x,z+.029],y+.005,w-.034,h-.044,.007,behind?0x202a9f:tall?0x8288ac:0x707d89,'lamp');
  b.box([x,z+.03],.834,.012,.004,.005,0x82bb7f);
  b.box([x,.444],.771,.388,.022,.138,ink);
  for(let i=0;i<5;i++)b.box([x,.393+i*.024],.785,.371,.007,.017,0x464748);
  b.oval([x+.264,.441],.777,.058,.035,.097,ink);
  wire(b,[[x+.264,.777,.405],[x+.248,.766,.318],[x+.183,.766,.287],
    [x+.133,.766,.224],[x+.132,.802,z-.032],[x+.121,.864,z-.018]]);
}

function desktop(b,x,display,z){
  const side=Math.sign(display-x);
  b.box([x,.187],.896,.243,.272,.102,ink);
  b.box([x,.241],.896,.223,.251,.012,0x333339,'metal');
  for(let j=0;j<6;j++)b.box([x+.073,.249],.818+j*.015,.041,.006,.006,ink);
  b.box([x+.082,.249],.978,.01,.008,.005,0x9dbe76);
  wire(b,[[x+side*.11,.947,.157],[x+side*.176,.89,.15],[x+side*.2,.796,.146],
    [x+side*.25,.766,.17],[x+side*.33,.766,.191],[x+side*.43,.773,.13],
    [display,.851,z-.018]]);
}

function phone(b,h){
  // The handset and controls face across the worktop on the inside of
  // the return. The twin surface conduits turn underneath the counter.
  const side=[-1,0];
  b.box([turn-.027,.328],1.423,.153,.215,.061,0xd1bfa3,'solid',side);
  for(let row=0;row<4;row++)for(let col=0;col<3;col++)
    b.box([turn-.061,.323+col*.021],1.443-row*.022,.014,.013,.012,0x797266,'solid',side);
  b.box([turn-.062,.344],1.481,.068,.028,.012,0x635f53,'solid',side);
  b.cushion([turn-.088,.283],1.422,.042,.18,.045,0xc9b795,'labPaint');
  for(const y of [1.334,1.51])b.cushion([turn-.069,.283],y,.064,.058,.057,0xcdbca1,'labPaint');
  wire(b,[[turn-.079,1.318,.28],[turn-.08,1.13,.268],[turn-.072,1.10,.281],
    [turn-.061,1.108,.315],[turn-.044,1.324,.326]],.008,0x968875);
  for(const z of [.876,.923]){
    wire(b,[[turn-.022,h,z],[turn-.022,.676,z],[turn-.022,.624,z-.014],
      [turn-.022,.594,z-.047],[turn-.022,.594,.049]],.023,trim);
    for(const y of [.836,1.856,2.673])b.box([turn-.023,z],y,.031,.02,.033,0xc4c2b8);
  }
  b.box([turn-.046,.91],1.312,.224,.092,.092,ivory,'solid',side);
  for(const y of [1.312,1.414])b.box([turn-.092,.873],y,.071,.081,.018,ink,'solid',side);
  b.box([turn-.049,.882],1.415,.084,.104,.089,trim,'solid',side);
}

function doorway(b,{w,height:h}){
  const end=w/2,mid=(turn+end)/2,z=returnDepth;
  // A closed leaf represents the photographed opening. There is no
  // confirmed threshold from which to continue into the corridor.
  b.box([mid,z/2],h/2,end-turn,h,z,ivory,'plaster');
  b.box([mid,z],.048,end-turn,.096,.027,skirt);
  b.box([turn,z/2],.048,.028,.096,z,skirt);
  for(const [x,width] of [[3.385,.762],[3.972,.298]]){
    b.box([x,z+.019],1.043,width,2.086,.041,0x67412b,'walnut');
    for(const s of [-1,1])b.box([x+s*(width/2-.018),z+.04],1.055,.041,2.11,.057,0x533624,'walnut');
    b.box([x,z+.039],2.091,width,.051,.059,0x593824,'walnut');
  }
  b.box([3.093,z+.049],1.023,.048,.184,.02,0xc1b397,'brushed');
  b.pipe([3.093,1.06,z+.05],[3.093,1.06,z+.087],.019,trim,'metal');
  b.pipe([3.087,1.06,z+.086],[3.206,1.06,z+.086],.022,trim,'metal');
  b.box([3.972,z+.043],1.023,.138,1.362,.014,0x251d18);
  for(let j=0;j<31;j++)b.box([3.972,z+.056],.377+.043*j,.14,.021,.024,0x614839,'walnut');
  phone(b,h);
}

function partition(b,{w,d,height:h}){
  const n=Math.round(d/1.12),width=d/n;
  b.box([w/2-.041,d/2],h/2,.021,h,d,0x554f43);
  for(let i=0;i<n;i++){
    const z=(i+.5)*width;
    b.box([w/2-.054,z],h/2,.022,h-.056,width-.016,0xf4eee0,'plaster');
    b.box([w/2-.066,z],.969,.004,.005,width-.016,0xc5bbaa);
  }
}

export function shawShell(b,plan,item){
  const {w,d,height:h,venue:v}=plan,first=item.code==='RMS101';
  b.plate(v.outline,0,0x57585b,'vinyl');
  for(const z of [0,d]){
    b.box([0,z],h/2,w,h,.066,ivory,'plaster');
    b.box([0,z],.049,w,.098,.094,skirt);
  }
  for(const s of [-1,1]){
    b.box([s*w/2,d/2],h/2,.068,h,d,ivory,'plaster');
    b.box([s*(w/2-.038),d/2],.049,.068,.098,d,skirt);
  }
  ceiling(b,plan,first);
  speakerPair(b,v);
  worktop(b,v.frontSpan,first);
  if(first){
    doorway(b,plan);
    workstation(b,1.932);
    desktop(b,1.414,1.932,.285);
    for(const x of [2.303,2.739])b.box([x,.292],.663,.016,.108,.352,ink,'metal');
    b.box([2.521,.292],.637,.453,.086,.348,ink);
    b.box([2.521,.469],.638,.427,.069,.008,0x373737,'metal');
    for(let i=0;i<6;i++)b.box([2.393+i*.048,.476],.638,.013,.008,.008,0x889867);
  }else{
    partition(b,plan);
    workstation(b,-.22,false,true);
    desktop(b,-1.18,-.22,.193);
    workstation(b,1.658,true);
    desktop(b,2.345,1.658,.285);
  }
}

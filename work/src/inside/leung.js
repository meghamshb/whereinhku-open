// The Curve, HKU TELI's KK Leung tour. Use the published classroom numbers
// and gate sides. Furniture, scale and the limits of the foyer are estimates.
import * as T from 'three';
import {add,along,edges,bounds,liftWall} from './batch.js';
import {seat,desk} from './furniture.js';
import {sign,downlight} from './fixtures.js';
import {leungSlip} from './entrances.js';

const steel=0xbec2bd,frame=0x44413f,plaster=0xf4e9d4,ink=0x291d1c;
const xyz=(p,y)=>[p[0],y,p[1]];
function letters(c,text,x,y,font,color='#22221d',weight=550){
  c.fillStyle=color;c.font=weight+' '+font+'px Inter, Arial, sans-serif';
  c.textBaseline='middle';c.fillText(text,x,y);
}
function sheet(b,p,n,height,w,h,header=false){
  b.box(p,height,w,h,.005,0xf1eee1,'solid',n);
  if(header)b.box(add(p,n,.004),height+.42*h,w,.13*h,.003,0x407187,'solid',n);
  for(let j=0;j<5;j++){
    const line=w*(j===4?.41:j===1?.67:.82);
    b.box(add(along(p,n,line/2-w*.413),n,.004),height+h*(.224-.118*j),line,.006,.002,0x98948d,'solid',n);
  }
}
function plate(b,parent,p,n,num){
  b.box(p,1.68,.277,.192,.015,steel,'brushed',n);
  sign(parent,add(p,n,.009),n,1.68,.264,.176,(c,w,h)=>leungSlip(c,w,h,num),1.5);
}
function stripedPane(b,above,a,z,deep){
  b.strip(a,z,1.17,2.312,.038,deep?0x465058:0xc5dae2,'frost');
  b.strip(a,z,2.146,.324,.041,deep?0x292e32:0x687881,'glass');
  for(let j=0;j<21;j++)b.strip(a,z,.296+j*.081,.044,.043,deep?0x505452:0xbed1d9,'glass');
  for(const y of [.047,2.329])b.strip(a,z,y,.076,.082,steel,'brushed');
  b.strip(a,z,2.509,.295,.12,plaster);
  above.strip(a,z,2.982,.664,.119,plaster);
}
// The curved front uses striped glazing. Continue around the enclosed room.
export function curveDoor(b,above,parent,room,active){
  const {at:p,face:n,w,edge}=room.doors[0],num=room.sign;
  const here=(x,z)=>add(along(p,n,x),n,z);
  const deep=num.startsWith('2');
  const part=(x,y,z,width,height,depth,color,key='solid')=>b.box(here(x,z),y,width,height,depth,color,key,n);
  edges(room.outline,(a,z,len,v,i)=>{
    if(room.openEdges.includes(i)){
      b.strip(a,z,1.322,2.64,.101,0xf0e0c8,'fibre');
      b.strip(a,z,.082,.125,.112,frame);
      above.strip(a,z,2.967,.672,.107,plaster);
      return;
    }
    if(i===edge){
      stripedPane(b,above,a,here(-w/2,0),deep);
      stripedPane(b,above,here(w/2,0),z,deep);
    }else{
      stripedPane(b,above,a,z,deep);
      if(i%3===1)b.box(a,1.17,.021,2.27,.021,steel,'brushed');
    }
  });
  for(const side of [-1,1])part(side*(w/2+.01),1.173,0,.067,2.348,.124,steel,'brushed');
  part(0,2.334,0,w+.029,.065,.124,steel,'brushed');
  part(0,2.509,0,w+.008,.295,.12,plaster);
  above.box(p,2.982,w+.008,.664,.119,plaster,'solid',n);
  part(0,.021,.028,w,.019,.157,active?0xb48647:steel,'brushed');
  part(0,1.156,0,w-.044,2.277,.079,0x533536,'walnut');
  part(.29,2.22,.083,.263,.052,.091,steel,'brushed');
  // Horizontal pull and two circular mounts to the visitor's left.
  for(const x of [-.426,-.251]){
    b.pipe(xyz(here(x,.039),1.071),xyz(here(x,.056),1.071),.061,steel,'metal');
    b.pipe(xyz(here(x,.056),1.071),xyz(here(x,.124),1.071),.023,steel,'metal');
  }
  b.pipe(xyz(here(-.438,.124),1.071),xyz(here(-.24,.124),1.071),.026,steel,'metal');
  b.pipe(xyz(here(-.426,.039),.987),xyz(here(-.426,.058),.987),.065,steel,'metal');
  part(-.426,.987,.061,.008,.022,.007,ink);
  part(-.375,1.19,.044,.087,.088,.007,steel,'brushed');
  sign(parent,here(-.375,.05),n,1.19,.087,.088,(c,W,H)=>{
    c.textAlign='center';letters(c,'拉',W*.5,H*.34,H*.53);letters(c,'PULL',W*.5,H*.789,H*.223);
  },1);
  plate(b,parent,here(0,.047),n,num);
  sheet(b,here(0,.044),n,1.447,.346,.209);
  if(num!=='201')sheet(b,here(0,.044),n,1.193,.338,.214,true);
  // Small wall terminal on the glass panel nearest the gate.
  part(-.904,1.266,.052,.492,.488,.061,steel,'brushed');
  part(-.904,1.266,.085,.457,.45,.014,0xe9e3d7);
  part(-.904,1.316,.096,.226,.174,.014,0x414447);
  part(-.904,1.312,.106,.204,.141,.009,0xd7eff7,'lamp');
  part(-.848,1.151,.099,.091,.119,.015,frame);
  part(-.848,1.192,.11,.072,.007,.01,0x6eeec9,'lamp');
}
function pane(parent,p,n,w,h,y,color,opacity){
  const material=new T.MeshStandardMaterial({color,transparent:true,opacity,depthWrite:false,
    side:T.DoubleSide,roughness:.18,metalness:.04});
  const glass=new T.Mesh(new T.PlaneGeometry(w,h),material);
  glass.name='The Curve · glass';glass.rotation.y=Math.atan2(...n);
  glass.position.set(...xyz(p,y));parent.add(glass);
}
function gate(b,above,parent,at,outer,span){
  b.box(at(0,0),.019,span,.021,.109,steel,'brushed');
  b.box(at(0,0),2.486,span,.126,.144,steel,'brushed');
  above.box(at(0,0),2.626,span,.157,.203,plaster);
  // In the tour the glass pair is closed. Open the leaves into the hall
  // and leave the central passage unobstructed, with matching walk masks.
  for(const s of [-1,1]){
    const hinge=.907*s;
    pane(parent,at(1.25*s,0),[0,1],.675,2.309,1.268,0x8cbdc0,.201);
    pane(parent,at(hinge,-.441),[1,0],.878,2.309,1.268,0xa5ced0,.147);
    for(const y of [.074,2.401]){
      b.box(at(1.25*s,0),y,.689,.084,.052,steel,'brushed');
      b.box(at(hinge,-.441),y,.057,.084,.888,steel,'brushed');
    }
    b.box(at(1.566*s,0),1.236,.051,2.465,.052,steel,'brushed');
    b.box(at(hinge,-.879),1.242,.014,2.307,.012,0x799593,'glass');
    for(const pull of [hinge-.066,hinge+.066])b.post(at(pull,-.786),1.238,1.018,.027,steel,'metal');
    for(const h of [.814,1.655])
      b.pipe(xyz(at(hinge-.066,-.786),h),xyz(at(hinge+.066,-.786),h),.021,steel,'metal');
  }
  const n=[0,outer];
  b.box(at(-1.36,0),1.932,.352,.583,.061,0x443264);
  sign(parent,at(-1.36,-.033),n,2.082,.323,.19,(c,W,H)=>{
    c.textAlign='center';letters(c,'LES',W/2,H/2,H*.581,'#fff7e9',600);
  },1.7);
  sheet(b,at(-1.36,-.035),n,1.811,.286,.27,true);
}
function tileBank(b,parent,bank,first){
  const {edge,n,wide}=liftWall(bank);
  const bay=wide/3;
  const locate=(x,z)=>add(along(edge,n,x),n,z);
  const face=(x,y,z,w,h,d,col,key='solid')=>b.box(locate(x,z),y,w,h,d,col,key,n);
  const tints=first?[0xd5a58a,0xe6b69b,0xdeab91,0xd7aa90,0xd9a286]:[0x6a7172,0x626968,0x5a6261,0x717877,0x656e6b];
  // Narrow, vertically set ceramic tiles between the six original lift skins.
  for(let j=0;j<4;j++){
    const span=bay-1.68,width=span*(j===0||j===3?.5:1);
    const start=(j-1.5)*bay-(j===0?0:span/2);
    const cols=Math.round(width/.124);
    face(start+width/2,1.346,-.018,width,2.629,.031,first?0xe2ceb7:0x878883);
    for(let i=0;i<cols;i++)for(let r=0;r<11;r++){
      const index=(i*31+r*7+i*r*3+j)%tints.length;
      face(start+(i+.5)*width/cols,.214+r*.231,.001,width/cols-.004,.228,.013,tints[index],'ceramic');
    }
    face(start+width/2,.058,.005,width,.109,.02,0x54483f);
  }
  if(!first)return;
  // MC_KKL_21 shows opposite arrows on the two facing walls.
  const at=locate(bay*.5,.025);
  face(bay*.5,1.741,.015,.723,.286,.017,0xd6b782,'brushed');
  sign(parent,at,n,1.741,.697,.27,(c,W,H)=>{
    const grad=c.createLinearGradient(0,0,W,H);
    grad.addColorStop(0,'#b99b73');grad.addColorStop(.61,'#e9d8b5');grad.addColorStop(1,'#b39975');
    c.fillStyle=grad;c.fillRect(0,0,W,H);
    for(let i=0;i<2;i++){
      const left=(n[0]<0)===(i===0),y=H*(.25+.5*i);
      letters(c,left?'←':'→',W*(left?.026:.804),y,H*.334,'#201c17',770);
      letters(c,'Lecture Room',W*.221,y-H*.064,H*.119);
      letters(c,'課室',W*.465,y+H*.084,H*.12);
      letters(c,i?'102':'101',W*.586,y,H*.249);
    }
  },2.58);
}
function vent(above,p,y){
  above.box(p,y,.602,.024,.607,0x817a6f,'metal');
  for(let i=0;i<5;i++){
    const w=.569-.085*i,q=y-.018-i*.007;
    above.box(p,q,w,.008,w,0xd2cabc,'metal');
    above.box(p,q-.003,w-.026,.009,w-.026,0x616160,'metal');
  }
}
function hall(b,above,parent,plan){
  const lifts=plan.blocks.filter(o=>o.kind==='lift');
  const {y0,y1,c}=bounds(lifts[0].outline),z=c[1];
  b.plate(plan.outline,.005,plan.key==='1'?0xf4d56e:0xffd39c,'ceramic');
  const width=bounds(lifts.find(l=>l.face==='w').outline).x0-bounds(lifts.find(l=>l.face==='e').outline).x1;
  b.box([0,z],.008,y1-y0,.01,width,0xe5eaef,'oak',[1,0]);
  above.box([0,z],2.729,width,.144,y1-y0,0xf2e7d5);
  for(let i=-2;i<=2;i++){
    downlight(null,above,[0,z+i*2.085],2.637);
    if(i!==2)vent(above,[0,z+i*2.085+1.04],2.639);
  }
  for(const obj of lifts)tileBank(b,parent,obj,plan.key==='1');
}
function curveFloor(b,at,first,door){
  const begin=Math.abs(door.at[1])-5-door.w/2;
  // The coloured strip begins at the two door jambs. Its sweep and width
  // farther into the study area are interpolated from the panoramas.
  const left=[],right=[],hue=first?0xe9a050:0xa8acaa;
  for(let i=0;i<=36;i++){
    const t=i/36,u=-1.596+t*12.768;
    const bend=1-Math.exp(-t*6.35);
    const v=begin+bend*((first?3.841:3.208)-begin-1.71*t**3);
    left.push(at(u,v));right.push(at(u,v+door.w+bend*(1.701-door.w)));
  }
  b.plate([...left,...right.reverse()],.009,hue,'ceramic');
  const ends=[.513,.513,.736,.37,.513,.513,.272,.272,.576,.576,.871,.871,.366,.366];
  for(let i=0;i<ends.length;i++){
    const k=3.192/ends.length;
    b.box(at(1.596-(i+.5)*k,ends[i]/2),.008,ends[i],.01,k-.001,0xe5eaef,'oak',[1,0]);
  }
}
function exposed(above,at){
  const ceiling=0x292729;
  above.box(at(2.856,3.57),3.401,16.632,.117,7.14,ceiling);
  for(let i=-3;i<=6;i++){
    const x=i*1.64;
    above.box(at(x,3.52),3.222,.188,.241,6.94,0x343335);
    for(const v of [1.31,5.12])downlight(null,above,at(x,v),3.089);
  }
  for(const v of [2.79,3.018,3.22]){
    above.pipe(xyz(at(-5.36,v),3.112),xyz(at(11.11,v),3.112),.132,0x363737,'metal');
    for(let j=-2;j<=4;j++)above.pipe(xyz(at(j*2.18,v),3.112),xyz(at(j*2.18+.044,v),3.112),.148,0x78736a,'metal');
  }
  for(const u of [.84,6.42])vent(above,at(u,4.06),3.235);
}
function study(b,above,parent,room,plan){
  const first=plan.key==='1',s=room.doors[0].face[0],z=room.outline[0][1];
  const at=(u,v)=>[u*s,z-v*s];
  const toward=[0,s];
  const wall=plan.blocks.find(o=>o.kind==='returnWall'&&Math.sign(o.outline[0][0])===s);
  edges(wall.outline.slice(0,-1),(a,q)=>{
    b.strip(a,q,1.32,2.64,.117,plaster);
    b.strip(a,q,.061,.122,.131,frame);
    above.strip(a,q,2.996,.721,.115,plaster);
  },false);
  const end=plan.blocks.find(o=>o.kind==='studyWall'&&Math.sign(o.outline[0][0])===s);
  const {c,w,d}=bounds(end.outline);
  b.box(c,1.326,w,2.652,d,plaster);
  above.box(c,2.995,w,.702,d,plaster);
  const pos=(x,depth)=>at(x,6.2-depth);
  b.box(pos(2.1,.011),.064,w,.128,.033,0x51443c);
  if(room.sign!=='201'){
    const centre=2.44;
    b.box(pos(centre,.041),1.189,1.82,2.38,.089,frame);
    for(const k of [-1,1]){
      b.box(pos(centre+k*.431,.097),1.17,.851,2.296,.035,0x443032,'walnut');
      b.box(pos(centre+k*.09,.12),1.09,.081,.216,.018,steel,'metal');
    }
  }else{
    // The service hatch on the way to 201 uses the same name as door 204.
    const service=bounds(plan.blocks.find(o=>o.kind==='services').outline);
    b.box(service.c,1.322,service.w,2.644,service.d,plaster);
    above.box(service.c,2.98,service.w,.687,service.d,plaster);
    const {c:counter,w:cw}=bounds(plan.blocks.find(o=>o.kind==='counter').outline);
    b.box(counter,1.011,cw,.083,.286,0xdddcd2);
    b.box(pos(counter[0],.038),1.704,cw-.12,1.362,.07,steel,'brushed');
    for(const a of [-1,0,1])b.box(pos(counter[0]+a*.723,.081),1.693,.71,1.281,.028,0xe0e0da,'brushed');
    sign(parent,pos(counter[0],.098),toward,2.22,2.204,.127,(c,W,H)=>{
      c.textAlign='center';letters(c,'Learning Environment Services',W/2,H/2,H*.681);
    },2.204/.127);
    for(const k of [-1,1])sheet(b,pos(counter[0]+k*.647,.1),toward,1.73,.34,.452);
    b.box(pos(5.214,.055),1.178,1.197,2.359,.105,frame);
    b.box(pos(5.214,.12),1.15,1.079,2.285,.05,ink,'walnut');
    b.box(pos(5.652,.186),1.032,.177,.027,.043,steel,'brushed');
    plate(b,parent,pos(5.214,.154),toward,'204');
  }
  gate(b,above,parent,at,s,2*Math.abs(room.outline[0][0]));
  curveFloor(b,at,first,room.doors[0]);
  exposed(above,at);
}
// Linked scallops form the indigo seat just beyond 101.
function wave(b,c){
  const p=t=>[c[0]+2.14*(t-.5),.774-.394*Math.sin(t*2*Math.PI)**2,c[1]+.042];
  for(let i=0;i<36;i++){
    const a=i/36,q=(i+1)/36;
    b.deck(p(a),p(q),.631,.098,0x40377f,'fabric',.019);
    const height=p((a+q)*.5)[1];
    b.box([c[0]+2.14*((a+q)*.5-.5),c[1]+.042],height/2+.018,.061,height-.02,.592,0x322864,'fabric');
  }
}
function details(b,parent,obj){
  const {c,w,d}=bounds(obj.outline),s=Math.sign(c[0]);
  switch(obj.kind){
    case 'blueChair':case 'greenChair':
      seat(b,c,[0,-s],.012,obj.kind==='blueChair'?0x395e98:0x2a7356,true);
      break;
    case 'smallDesk':desk(b,c,[0,1],w-.04,d-.04,true,0xccac89);break;
    case 'violetSeat':wave(b,c);break;
    case 'studyDesk':
      desk(b,c,[0,s],w-.032,d-.046,true,0xcfa875);
      for(const u of [-.541,.541])seat(b,[c[0]+u,c[1]+s*.701],[0,s],.013,0x72736e,true);
      break;
    case 'studyTable':
      b.post(c,.774,.066,1.452,0xebe2cd);
      for(let i=0;i<4;i++){
        const n=[Math.sin(i*Math.PI/2),Math.cos(i*Math.PI/2)];
        const a=add(c,n,.42),z=add(c,n,.56);
        b.pipe(xyz(a,.74),xyz(z,.06),.051,steel,'metal');
        b.post(z,.06,.079,.081,frame);
        seat(b,add(c,n,.982),n,.01,[0xdcc153,0x5c6866,0x769b6e,0xffca56][i],true);
      }
      break;
    case 'amberScreen':
      pane(parent,c,[1,0],d,2.5,1.303,s>0?0xd6d500:0xf66916,.551);
      for(const k of [-1,1]){
        b.box([c[0],c[1]+k*(d/2-.021)],1.311,.072,2.581,.052,frame,'metal');
        b.box(c,1.311+k*1.265,.072,.058,d,frame,'metal');
      }
      break;
    case 'recycling':
      for(const dz of [-.28,.28]){
        const p=[c[0],c[1]+dz];
        b.box(p,.365,.51,.715,.533,0x2869a0);
        b.box(p,.735,.524,.038,.547,0xe7863d);
        b.post(p,.759,.016,.26,0x2f3339);
        sign(parent,add(p,[1,0],.259),[1,0],.501,.201,.198,(c,W,H)=>{
          c.textAlign='center';letters(c,'♻',W/2,H/2,H*.834,'#fff7dd');
        },1);
      }
      break;
    case 'greenBin':
      b.cushion(c,.344,.421,.674,.398,0x175a48,'solid');
      b.cushion(c,.707,.448,.142,.433,0x226e5b,'solid');
      b.box(c,.648,.449,.051,.434,steel,'metal');
      b.box(c,.786,.201,.015,.144,0x233634);
      break;
    case 'silverBin':
      b.post(c,.415,.786,.394,steel,'brushed');
      b.post(c,.815,.018,.405,steel,'metal');
      b.box(add(c,[-1,0],.193),.646,.013,.115,.211,0x242527);
      break;
  }
}
export function curveLobby(b,above,parent,plan){
  hall(b,above,parent,plan);
  for(const room of plan.rooms)if(room.layout==='curve')study(b,above,parent,room,plan);
  for(const obj of plan.blocks)if(obj.custom)details(b,parent,obj);
}

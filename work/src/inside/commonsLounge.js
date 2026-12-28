// Chi Wah, TELI 01–04, 30–34, 39–44. The plan reserves each whole
// group, including the clear space between facing seats.
import * as T from 'three';
import {add,along,tangent} from './batch.js';
import {place,frontage,arc,skin,panel,rounded,white,ash,metal,ink,text} from './commonsParts.js';
import {booth,coffeeTable} from './commonsFurniture.js';
import {clubSeat} from './commonsUpholstery.js';
import {studyChair as chair} from './commonsSeats.js';

const steel=0xa0a29f,teal=0x347584,cream=0xe4dbbf,brick=0xb04245;
const foot=new T.LatheGeometry([[.028,.022],[.207,.022],[.211,.031],[.161,.052],[.079,.081],[.041,.122],[.03,.21]]
  .map(p=>new T.Vector2(...p)),20);
const ring=new T.TorusGeometry(.173,.009,5,20).rotateX(Math.PI/2);
const seat=new T.Shape();
seat.moveTo(-.201,0);seat.lineTo(.201,0);seat.lineTo(.201,.027);
seat.bezierCurveTo(.16,.178,-.16,.178,-.201,.027);seat.closePath();

export function pedestalStool(b,p,n,col){
  // A curved bent-ply saddle, a chromed foot loop and a flared base.
  const a=Math.atan2(...n),m=new T.Matrix4();
  b.emit('metal',foot,m.makeTranslation(p[0],0,p[1]),steel);
  b.post(p,.442,.68,.048,metal,'metal');
  b.post(p,.253,.247,.063,steel,'metal');
  b.emit('metal',ring,m.makeTranslation(p[0],.319,p[1]),metal);
  for(const u of [-1,1])b.box(along(p,n,u*.095),.319,.153,.013,.016,metal,'metal',n);
  b.post(p,.741,.046,.188,steel,'metal');
  b.cushion(p,.776,.399,.039,.342,col,'solid',a);
  const edge=add(p,n,-.154);
  b.relief(edge,.786,n,seat,1,1,.023,col,'solid');
  for(const u of [-1,1]){
    const q=along(p,n,u*.19);
    b.cushion(q,.801,.026,.057,.304,col,'solid',a,.114);
  }
  b.lighting?.stamp(p,.418,.418,n,0,.298,.81);
}

function writingBar({b,above,roof,plan},{c,n,width}){
  const length=width-.816;
  const at=(u,v)=>place(c,n,u,v);
  // A second shelf runs just above the writing surface, over the glass rail.
  b.box(at(0,-.607),.594,length,1.157,.366,0xe1b36d,'veneer',n);
  b.box(at(0,-.684),1.22,length+.043,.162,.248,0xe9bf79,'veneer',n);
  b.box(at(0,-.319),1.045,length+.064,.065,.987,0xf2c375,'veneer',n);
  b.box(at(0,-.452),.961,length,.106,.244,0x967346,'veneer',n);
  b.box(at(0,-.413),.084,length,.124,.053,0x524133,'metal',n);
  for(const s of [-1,1]){
    b.box(at(s*(length/2-.026),-.514),.648,.051,1.27,.631,0xd6ae6b,'veneer',n);
    b.box(at(s*(length/2-.186),-.513),1.14,.034,.191,.428,0xd5a469,'veneer',n);
  }
  for(let i=-3;i<=3;i++){
    const u=i*(length-.864)/6;
    b.box(at(u,-.418),.616,.191,.085,.032,white,'solid',n);
    for(const k of [-1,1])b.box(at(u+.043*k,-.398),.613,.044,.031,.013,0x665d57,'metal',n);
    const a=.119*Math.sin(4.7*i);
    pedestalStool(b,at(u,.482+.046*Math.sin(i*2)),add(n.map(x=>-Math.cos(a)*x),[n[1],-n[0]],Math.sin(a)),0xc28b3d);
  }
  b.lighting?.stamp(at(0,-.52),length,.631,n,0,.531,.74);
  if(plan.key==='1'){
    above.box(at(0,-.426),roof-.35,length+.42,.464,.926,0xf1c569,'veneer',n);
    above.box(at(0,-.417),roof-.09,length+.347,.17,.734,0x6d604a,'solid',n);
    above.box(at(0,-.421),roof-.581,length+.394,.012,.891,0xffdf95,'solid',n);
  }
}

export function settee(b,c,n,w,col=teal,frame=0x30333b){
  const angle=Math.atan2(...n),inside=w-.218;
  const at=(u,v)=>place(c,n,u,v);
  b.cushion(c,.224,w-.048,.294,.744,frame,'fabric',angle);
  b.cushion(at(0,.086),.382,inside,.132,.589,col,'fabric',angle);
  b.cushion(at(0,-.338),.57,w-.076,.626,.128,frame,'fabric',angle);
  b.cushion(at(0,-.212),.652,inside,.537,.187,col,'fabric',angle,-.124);
  b.box(at(0,.376),.351,inside-.029,.012,.009,frame,'fabric',n);
  for(const s of [-1,1]){
    b.cushion(at(s*(w/2-.055),.009),.398,.109,.561,.74,frame,'fabric',angle);
    b.cushion(at(s*(w/2-.056),.018),.676,.096,.034,.688,frame,'fabric',angle);
    for(const v of [-.293,.288])b.post(at(s*(w/2-.146),v),.052,.097,.053,steel,'metal');
  }
  b.lighting?.stamp(c,w-.061,.728,n,0,.37,.93);
}

function tray(b,p,n,w,col,height=.622){
  // Laptop tables have a C leg, so the foot slides under the cushion.
  const v=add(p,n,-.196);
  for(const j of [-1,1])b.box(along(p,n,j*.139),.036,.035,.028,.437,ink,'metal',n);
  b.box(v,.044,.309,.031,.037,ink,'metal',n);
  b.box(v,height*.5,.038,height-.06,.044,steel,'metal',n);
  b.box(p,height-.041,.037,.024,.413,steel,'metal',n);
  panel(b,rounded(p,w,.458,.041,n,3),height-.025,height,col);
  b.lighting?.stamp(p,w-.119,.393,n,0,.627,.431);
}

function pair({b,above,roof},{c,n,width,depth},{kind,variant}){
  const sofa=kind==='tealPair',red=!sofa&&variant===3;
  const t=[n[1],-n[0]],gap=width/2-(sofa?.452:.459);
  for(const s of [-1,1]){
    const pos=along(c,n,gap*s),look=t.map(x=>-s*x);
    if(sofa)settee(b,pos,look,depth-.146);
    else for(const j of [-1,1]){
      const a=j*.187;
      const inward=add(look.map(x=>x*Math.cos(a)),n,-Math.sin(a));
      booth(b,add(pos,n,j*.435),inward,red?brick:cream);
    }
  }
  if(red){
    b.post(c,.252,.469,.064,steel,'metal');
    panel(b,rounded(c,.535,1.02,.256,n),.481,.517,0x544239);
  }else{
    tray(b,place(c,n,-.083,-.475),t,.611,variant===1&&!sofa?0x268fba:white);
    tray(b,place(c,n,.036,.341),t.map(x=>-x),.625,!sofa&&variant!==1?0x438ea3:white,.597);
    if(!sofa){
      const p=add(c,n,.18);
      above.post(p,(roof+2.124)/2,roof-2.124,.008,0x62615d,'metal');
      above.post(p,2.208,.191,.094,metal,'metal');
      for(let j=0;j<6;j++)above.post(p,2.193-j*.025,.028,.174+.041*j,white);
      above.post(p,2.047,.014,.344,0xffffff,'lamp');
    }
  }
}

function petals({b,above,roof,plan},{c,n}){
  for(const s of [-1,1]){
    const q=along(c,n,s*.866);
    const t=[-s*n[1],s*n[0]];
    for(const j of [-1,1]){
      const p=add(q,n,j*.432),angle=Math.atan2(...t)+s*j*.187;
      b.cushion(p,.198,.665,.332,.679,brick,'fabric',angle);
      b.oval(p,.342,.645,.125,.717,0xb95154,'fabric',[0,angle,0]);
      b.cushion(add(p,t,-.248),.524,.597,.588,.149,0xac3d42,'fabric',angle,-.334);
      b.lighting?.stamp(p,.622,.654,n,0,.437,.726);
    }
  }
  coffeeTable(b,c,.384,.487);
  if(plan.key==='2'){
    // The ceiling is recessed over the north lounge (TELI 32 and 33).
    above.post(c,roof-.023,.044,4.492,0x8a8782);
    above.post(c,roof-.042,.063,4.328,white);
    for(const p of arc(c,1.519,0,Math.PI*2,8).slice(1))above.post(p,roof-.084,.022,.084,0xffffff,'lamp');
  }
}

function studyCircle(b,{c,n,width,depth},{places:seats,tint=0x97b681}){
  const rad=Math.min(.69,Math.min(width,depth)/2-.491);
  b.post(c,.387,.714,.103,metal,'metal');
  b.post(c,.051,.042,.553,steel,'metal');
  panel(b,arc(c,rad,0,Math.PI*2,26).slice(1),.734,.768,white);
  for(let i=0;i<seats;i++){
    const theta=i*Math.PI*2/seats,v=add(n.map(x=>x*Math.cos(theta)),[n[1],-n[0]],Math.sin(theta));
    chair(b,add(c,v,rad+.218),v.map(x=>-x),tint);
  }
}

export function lounge(ctx,obj){
  const {b,above,roof,plan}=ctx;
  switch(obj.kind){
    case 'windowTubs':windowTubs(b,obj);break;
    case 'gardenPair':gardenPair(b,obj);break;
    case 'clubLounge':club(ctx,obj);break;
    case 'infoBooths':infoBooths(ctx,obj);break;
    case 'writingBar':writingBar(ctx,frontage(obj));break;
    case 'tealPair':case 'laptopPair':pair(ctx,frontage(obj),obj);break;
    case 'petalChairs':petals(ctx,frontage(obj));break;
    case 'roundStudy':studyCircle(b,frontage(obj),obj);break;
    case 'loungeWall':{
      const low=plan.key==='2';
      panel(b,obj.outline,.004,.123,0x4a433d);
      panel(b,obj.outline,.122,low?.998:1.228,low?0xe0dcd3:0xe8b01c);
      if(!low){
        panel(b,obj.outline,1.226,1.255,ash,'veneer');
        panel(above,obj.outline,roof-.853,roof-.16,0xe8b01c);
      }
      break;
    }
    default:return false;
  }
  return true;
}

// The occasional tables in front of the sofas have an open black
// frame, a lower shelf, and a dark glass top (TELI 40–41).
export function lowTable(b,c,n,width,depth){
  for(const h of [.079,.382]){
    for(const s of [-1,1]){
      b.box(add(c,n,s*depth/2),h,width+.024,.027,.026,ink,'metal',n);
      const end=along(c,n,s*width/2);
      b.box(end,h,.026,.027,depth,ink,'metal',n);
      b.box(add(end,n,(h<.1?-1:1)*depth/2),.202,.028,.369,.028,ink,'metal',n);
    }
  }
  b.box(c,.094,width-.022,.008,depth-.021,0x353435,'solid',n);
  b.box(c,.399,width-.015,.011,depth-.024,0x5f625d,'glass',n);
  b.lighting?.stamp(c,width,depth,n,0,.334,.791);
}
function gardenPair(b,obj){
  const {c,n,width,depth}=frontage(obj),t=tangent(n);
  const q=width/2-.439;
  for(const s of [-1,1]){
    const shade=obj.light&&s===-1?0xdeccb1:0x645252;
    settee(b,along(c,n,s*q),t.map(x=>-s*x),depth-.114,shade,shade);
  }
  lowTable(b,c,n,Math.min(.672,width-2.226),depth-.211);
}

function windowTubs(b,obj){
  const {c,n,width,depth}=frontage(obj),count=obj.places;
  for(let i=0;i<count;i++){
    const q=place(c,n,(i+.5-count/2)*width/count,-depth*.5+.428);
    const a=i%2?.704:-.704;
    const v=add(n.map(x=>x*Math.cos(a)),tangent(n),-Math.sin(a));
    booth(b,q,v,obj.tint??0x756464);
    if(i%2)lowTable(b,place(c,n,(i-count/2)*width/count,.289),n,.553,.508);
  }
}

function infoBooths({b,group,above,roof},obj){
  const {c,n,width,depth}=frontage(obj),w=width/3,back=add(c,n,-depth/2+.061);
  b.box(back,1.293,width,2.581,.095,0xc7e2dc,'solid',n);
  above.box(back,(roof+2.577)/2,width,roof-2.574,.094,0xc7e2dc,'solid',n);
  text(group,add(back,n,.063),n,1.311,width-.197,2.217,'info','#545959',760);
  text(group,add(back,n,.08),n,2.343,5.593,.183,'INFORMATION','#793b3f',490);
  const wine=0x744465;
  for(let i=-1;i<=1;i++){
    const dir=n.map(x=>-x),q=along(c,n,i*w);
    const pos=add(q,n,-.867);
    settee(b,pos,n,w-.073,wine,wine);
    const foot=add(q,n,.088);
    panel(b,rounded(foot,1.488,.741,.369,n),.721,.771,0xb58253,'veneer');
    for(const s of [-1,1]){
      const p=along(foot,n,s*.419);
      b.post(p,.385,.692,.082,metal,'metal');
      b.post(p,.045,.034,.393,metal,'metal');
    }
    settee(b,add(q,n,1.003),dir,w-.368,wine,0x9d6787);
  }
}

// Rounded arms and a rolled, buttoned back distinguish the dark
// leather lounge beside the upright yellow divider in TELI 14–15.
function club({b,above,roof},obj){
  const {c,n}=frontage(obj);
  const edge=[[-2.32,-2.452],[-1.623,-2.591],[-.84,-2.727],[.02,-2.747],
              [.86,-2.675],[1.48,-2.572],[2.253,-2.396]];
  const line=scale=>edge.map(([u,v])=>place(c,n,u,v+scale));
  const wall=[...line(-.096),...line(.095).reverse()];
  panel(b,wall,.008,2.253,0xe3aa2c,'veneer');
  for(const [u,v] of edge.slice(1,-1)){
    b.box(place(c,n,u,v+.094),1.127,.01,2.243,.009,0x9e722a,'solid',n);
  }
  for(let i=0;i<4;i++){
    const a=i*Math.PI*.5+.29,dir=[Math.sin(a),Math.cos(a)];
    const v=dir.map(x=>-x),p=add(c,dir,1.722);
    clubSeat(b,p,v);
  }
  lowTable(b,c,n,1.463,.787);
  for(const s of [-1,1]){
    const pos=place(c,n,1.431*s,.491*s);
    const r=s<0?1.652:1.926;
    const cap=arc(pos,r,0,Math.PI*2,42).slice(1);
    panel(above,cap,roof-.171,roof-.089,0xe4e3db);
    skin(above,cap,roof-.084,roof,0xa09a91);
    for(const p of arc(pos,r*.711,0,Math.PI*2,6).slice(1))above.post(p,roof-.183,.015,.095,0xffffff,'lamp');
  }
}

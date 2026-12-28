// Open desks and lounge furniture on the north side of 2/F. The counters,
// privacy panels and benches follow the court-side views from TELI 36–44.
import * as T from 'three';
import {add,along,tangent} from './batch.js';
import {arc,panel,place,frontage,rounded,spot,stripLight,xyz,metal,ink,white,oak} from './commonsParts.js';
import {studyChair} from './commonsSeats.js';
import {display,monitor,booth,coffeeTable} from './commonsFurniture.js';
import {lowTable,settee} from './commonsLounge.js';
import {frame} from './commonsLandmarks.js';

const red=0x983941,orange=0xc57737,opposite=v=>v.map(x=>-x);
const cheek=new T.Shape();
cheek.moveTo(-.071,0);cheek.lineTo(.071,0);
cheek.bezierCurveTo(.24,.367,.682,.701,.657,.871);
cheek.bezierCurveTo(.611,1.322,-.611,1.322,-.657,.871);
cheek.bezierCurveTo(-.682,.701,-.24,.367,-.071,0);cheek.closePath();

function carrels(ctx,obj){
  const {b,above,roof}=ctx;
  const {c,n,width,depth}=frontage(obj),t=tangent(n);
  const step=width/3;
  const wall=add(c,n,-depth/2+.078);
  const tone=0xe4b586;
  b.box(wall,1.452,width-.032,2.884,.115,white,'solid',n);
  above.box(wall,(2.89+roof)/2,width-.032,roof-2.887,.116,white,'solid',n);
  for(let j=-1;j<=1;j++){
    const q=along(c,n,j*step);
    const out=add(q,n,.944);
    // Paired desks face across a divider, with a flared end panel on
    // the aisle. The photographed yellow seats are on the long edges.
    b.relief(out,.024,n,cheek,1,1,.041,tone,'veneer');
    b.box(q,.741,1.227,.049,1.894,tone,'veneer',n);
    b.box(q,.474,.079,.896,1.898,0x795b4b,'solid',n);
    b.box(q,.973,.027,.427,1.897,tone,'veneer',n);
    b.box(q,1.191,.037,.02,1.897,oak,'veneer',n);
    for(const s of [-1,1]){
      studyChair(b,place(q,n,s*.813,.039+s*.086),t.map(x=>-x*s),0xe7bc36);
      b.box(place(q,n,.287*s,-.488),.769,.068,.015,.107,metal,'brushed',n);
    }
    b.lighting?.stamp(q,1.197,1.829,n,0,.627,.605);
    const lit=along(wall,n,j*step);
    spot(above,add(lit,n,.616),roof-.267);
    b.lighting?.stamp(add(lit,n,.197),.136,.125,n,3,1.198,.893);
  }
  for(const side of [-1,1])frame(ctx,place(wall,n,side*step*.5,.102),n,side+1);
}

function curveScreen(b,obj){
  const {c,n,width}=frontage(obj);
  const path=[];
  for(let j=0;j<=24;j++){
    const s=j/12-1;
    path.push(place(c,n,(width-.21)*s/2,.401-.742*s*s));
  }
  const rim=[...path.map(p=>add(p,n,.065)),...path.reverse().map(p=>add(p,n,-.065))];
  panel(b,rim,.089,1.467,0xbc8053,'veneer');
  panel(b,rim,1.47,1.505,0x6b4936);
  panel(b,rim,.023,.097,ink);
}

function pairedPods(ctx,obj){
  const {b,above,roof}=ctx;
  const {c,n,width:w,depth:d}=frontage(obj);
  const wall=add(c,n,.104-d/2);
  b.box(wall,1.252,w-.096,2.49,.17,0xb77b4d,'veneer',n);
  above.box(wall,2.817,w-.096,.669,.17,0xaf7140,'veneer',n);
  above.box(wall,(roof+3.113)/2,w-.096,roof-3.121,.17,white,'solid',n);
  stripLight(above,place(wall,n,-w/2+.097,.116),place(wall,n,w/2-.097,.116),3.017,.058);
  for(let j=0;j<6;j++)b.box(add(wall,n,.089),.052+j*.439,w-.102,.006,.008,0x714632,'solid',n);
  for(const s of [-1,1]){
    frame(ctx,place(wall,n,.988*s,.126),n,s===1?1:0);
    const origin=place(c,n,s*w*.242,.197);
    const tone=s===1?0xa86439:0xd3e0c1;
    const shape=arc([0,0],1,0,2*Math.PI,42).slice(1).map(([x,z])=>
      place(origin,n,1.089*x*(.777+.25*z*z),.848*z*(.738+.321*x*x)));
    panel(b,shape,.721,.77,tone,s===1?'veneer':'solid');
    b.box(origin,.399,.318,.662,.338,0x56514b,'metal',n);
    b.box(origin,.06,.669,.046,.651,ink,'metal',n);
    for(let i=0;i<4;i++){
      const a=Math.PI*(.25+.5*i);
      const out=add(n.map(x=>Math.cos(a)*x),tangent(n),Math.sin(a));
      monitor(b,add(origin,out,.307),out);
      studyChair(b,add(origin,out,.957),opposite(out),0x86ac57);
    }
    b.lighting?.stamp(origin,1.772,1.429,n,0,.786,.622);
  }
}

// Slender interlocking ribs distinguish the two white chairs at the
// court from the upholstered chairs elsewhere.
function nest(b,obj){
  const {c,n}=frontage(obj);
  for(const s of [-1,1]){
    const p=along(c,n,.462*s),angle=Math.atan2(...n)+s*.43;
    const dir=[Math.sin(angle),Math.cos(angle)];
    const at=(u,v,h)=>xyz(place(p,dir,u,v),h);
    b.post(p,.053,.029,.491,0xb5b3ae,'metal');
    b.post(p,.214,.32,.073,metal,'metal');
    b.cushion(p,.385,.603,.154,.539,0xf3ebdc,'fabric',angle);
    const end=a=>at(.395*Math.sin(a),-.361*Math.cos(a),.697+.152*Math.cos(a));
    for(let j=-9;j<=9;j++){
      const a=j*.223;
      b.deck(at(.109*Math.sin(a),-.107*Math.cos(a),.315),end(a),.069,.027,white);
      if(j<9)b.deck(end(a),end(a+.223),.026,.032,white);
    }
    b.lighting?.stamp(p,.532,.531,n,0,.4,.728);
  }
}

function studyPod({b,above,roof},obj){
  const {c,n,width:w,depth:d}=frontage(obj);
  const at=(x,v)=>place(c,n,x,v);
  b.box(at(0,.091-d/2),1.184,w-.053,2.34,.171,0xd6aa77,'veneer',n);
  above.box(c,2.432,w-.016,.172,d-.044,white,'solid',n);
  above.box(c,2.354,w-.276,.045,d-.154,0xe2d6ba,'solid',n);
  above.box(c,(2.509+roof)/2,w-.147,roof-2.515,d-.184,white,'solid',n);
  for(const s of [-1,1]){
    b.box(at(s*(w/2-.076),0),1.207,.122,2.389,d-.05,white,'solid',n);
    const tone=s===1?0xd78834:0xa1373a;
    const seat=at(s*(w/2-.509),.08);
    b.box(seat,.222,.728,.362,d-.603,tone,'fabric',n);
    const angle=Math.atan2(...n);
    b.cushion(seat,.451,.724,.113,d-.627,tone,'fabric',angle);
    for(let j=0;j<4;j++){
      b.cushion(at(s*(w/2-.229),.08),.625+j*.263,.179,.273,d-.609,tone,'fabric',angle);
    }
    b.lighting?.stamp(seat,.684,d-.646,n,0,.22,.98);
    spot(above,at(0,s*.64),2.311);
  }
  const centre=at(0,.021);
  panel(b,rounded(centre,.892,1.899,.103,n),.738,.791,white);
  for(const s of [-1,1])b.post(add(centre,n,s*.649),.38,.723,.052,ink,'metal');
  if(obj.variant===1)monitor(b,at(0,-.699),n,.791);
}

function cafeSeats(b,obj){
  const {c,n}=frontage(obj);
  settee(b,add(c,n,-.849),n,1.431,obj.variant===1?0x324d7e:red,0x44333f);
  const p=add(c,n,.061);
  b.post(p,.07,.025,.587,ink,'metal');
  b.post(p,.407,.645,.075,0x444046,'metal');
  b.post(p,.733,.046,1.207,white);
  for(const a of [-1.28,0,1.28]){
    const v=add(n.map(k=>k*Math.cos(a)),tangent(n),Math.sin(a));
    studyChair(b,add(p,v,.865),opposite(v),a?0x974556:0x375885);
  }
}

function lounge({b},obj){
  const {c,n,width:w,depth:d}=frontage(obj);
  if(obj.kind==='orangeLounge'){
    for(let i=0;i<5;i++){
      const a=2*Math.PI*i/5+.23,v=add(n.map(k=>k*Math.cos(a)),tangent(n),Math.sin(a));
      booth(b,add(c,v,1.16),opposite(v),orange);
    }
    coffeeTable(b,c,.465,.524);
  }else{
    // Two red benches run below a screen. A second set faces back
    // across the low dark coffee tables instead of into the corridor.
    const wall=add(c,n,-d/2+.114);
    b.box(wall,1.388,w-.131,2.745,.171,white,'solid',n);
    display(b,place(wall,n,w*.29,.136),n,1.915,.927);
    for(let j=-1;j<=1;j++){
      const q=along(c,n,j*(w-.142)/3);
      settee(b,add(q,n,-1.114),n,2.083,red,0x793436);
      settee(b,add(q,n,1.3),opposite(n),1.991,red,0x823234);
      lowTable(b,add(q,n,.052),n,1.836,.612);
    }
  }
}

export function northAisle(ctx,obj){
  switch(obj.kind){
    case 'petalCarrels':carrels(ctx,obj);break;
    case 'curveScreen':curveScreen(ctx.b,obj);break;
    case 'pairPods':pairedPods(ctx,obj);break;
    case 'whiteNest':nest(ctx.b,obj);break;
    case 'cafeSeats':cafeSeats(ctx.b,obj);break;
    case 'studyPod':studyPod(ctx,obj);break;
    case 'bluePier':{
      const {b,above,roof}=ctx;
      const {c}=frontage(obj);
      b.post(c,1.31,2.568,1.208,0x19386f,'metal');
      b.post(c,.063,.106,1.219,metal,'metal');
      above.post(c,(roof+2.591)/2,roof-2.587,1.208,0x19386f,'metal');
      break;
    }
    case 'redLounge':case 'orangeLounge':lounge(ctx,obj);break;
    default:return false;
  }
  return true;
}

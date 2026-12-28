// Shared counters and writing stations. A single footprint controls
// both the collision boundary and the direction the seats face.
import * as T from 'three';
import {add,along,tangent} from './batch.js';
import {place,frontage,arc,panel,rounded,white,metal,ink,oak,xyz,text} from './commonsParts.js';
import {monitor,table,display} from './commonsFurniture.js';
import {studyChair as chair} from './commonsSeats.js';
import {pedestalStool} from './commonsLounge.js';

const golden=0xffce1e,mint=0xa9c393,blue=0x6378a5;
const opposite=v=>[-v[0],-v[1]];
const drum=new T.LatheGeometry([[.24,.039],[.272,.053],[.314,.265],[.388,.65],[.417,.716],[.418,.732]]
  .map(p=>new T.Vector2(...p)),28);

function socket(b,c,n,y=.776){
  b.box(c,y,.226,.011,.074,0x343334,'metal',n);
  for(const s of [-1,0,1]){
    const p=along(c,n,s*.071);
    b.box(p,y+.008,.044,.006,.049,0x606267,'metal',n);
    for(const k of [-1,1])b.box(along(p,n,k*.011),y+.012,.005,.004,.012,ink,'solid',n);
  }
}

function quick({b,group},obj){
  const {c,n,width:w,depth:d}=frontage(obj);
  const long=obj.kind==='quickAccess';
  const at=(u,v)=>place(c,n,u,v-d/2);
  const board=long?0xe3b985:0xb9835b;
  const high=1.041;
  if(!long){
    panel(b,rounded(at(0,.161),w-.026,.269,.123,n),.006,2.745,white);
    text(group,at(0,.327),n,1.95,w*.746,.161,'Quick Access Corner','#903b31');
  }
  const span=w-.102,off=long?.997:0,size=(span-off*2)/obj.places;
  b.box(at(0,.237),.527,span,.996,.383,board,'veneer',n);
  b.box(at(0,.273),1.279,span,.779,.148,board,'veneer',n);
  panel(b,rounded(at(0,.559),span+.042,.841,.081,n),high-.06,high,long?0x854730:0xc28852,'veneer');
  b.box(at(0,.455),.088,span,.141,.039,0x625743,'metal',n);
  if(long){
    const u=-span/2+1.035;
    b.box(at(u,.222),1.261,2.07,2.363,.168,board,'veneer',n);
    for(const [v,label] of [[2.051,'Quick Access Corner'],[1.667,'Scan']]){
      text(group,at(u,.326),n,v,1.73,v>2?.174:.123,label,'#84382c');
    }
    for(const y of [1.3,1.769,2.249])b.box(at(u,.307),y,2.062,.005,.005,0x9b7650,'solid',n);
    b.box(at(u,.614),1.124,1.191,.167,.526,0xe5e0d6,'solid',n);
    b.box(at(u,.619),1.212,1.147,.025,.509,ink,'solid',n);
    b.box(at(u,.602),1.249,1.167,.053,.521,white,'solid',n);
    b.box(at(u-.233,.883),1.131,.392,.036,.014,0x747674,'metal',n);
    pedestalStool(b,at(u-.216,1.273),opposite(n),white);
  }
  for(let i=0;i<obj.places;i++){
    const u=off+(i+.5-obj.places/2)*size;
    if(i)b.box(at(u-size/2,.496),1.323,.033,.566,.433,board,'veneer',n);
    monitor(b,at(u,.569),n,high,long);
    const end=at(u+.124,.409);
    b.pipe(xyz(end,1.028),xyz(at(u+.214,.398),.673),.009,ink);
    if(long)b.box(at(u-.331,.457),.68,.172,.423,.357,0x363734,'solid',n);
    pedestalStool(b,at(u,1.235+.072*Math.sin(i*4)),opposite(n),white);
  }
  b.lighting?.stamp(at(0,.52),span,.875,n,0,.698,.715);
}

function rail({b,plan,above,roof},obj){
  const {c,n,width:w,depth:d}=frontage(obj),upper=plan.key==='2';
  const window=obj.kind==='windowRail';
  const at=(u,v)=>place(c,n,u,v-d/2);
  const tint=obj.cove?0xc59b69:upper?0x564237:0xe0ac56;
  const span=w-.07,step=span/obj.places;
  table(b,at(0,.498),span,.767,n,window?white:tint);
  if(obj.cove){
    // The worktop folds up into the golden service ceiling (TELI 35).
    b.box(at(0,.072),1.213,span,2.32,.116,tint,'veneer',n);
    const path=[[.072,2.366],[.109,2.676],[.203,2.913],[.377,3.134],[.616,3.298],[.878,3.381],[1.146,3.414],[2.717,3.414]];
    for(let i=1;i<path.length;i++){
      const [xa,ya]=path[i-1],[xb,yb]=path[i];
      above.deck(xyz(at(0,xa),ya),xyz(at(0,xb),yb),span,.116,tint,'veneer',.017);
    }
    for(let i=1;i<14;i++)b.box(at(0,.131),i*.186,span,.006,.01,0x775633,'solid',n);
    above.box(at(0,1.763),(roof+3.46)/2,span,roof-3.451,1.924,tint,'veneer',n);
  }else if(!window){
    b.box(at(0,.064),.696,span,1.358,.095,tint,'veneer',n);
    for(let i=0;i<=obj.places;i++){
      const u=(i-obj.places/2)*step;
      b.box(at(u,.369),1.039,.024,.531,.577,tint,'veneer',n);
      b.box(at(u,.064),1.363,.04,.026,.082,metal,'metal',n);
    }
  }
  for(let i=0;i<obj.places;i++){
    const u=(i+.5-obj.places/2)*step,p=at(u,.327);
    if(window)socket(b,p,n);
    else{
      monitor(b,p,n,.77,!upper&&!obj.slim);
      if(!upper&&!obj.slim)b.box(at(u-.327,.363),.493,.177,.41,.399,ink,'solid',n);
    }
    chair(b,at(u,1.088+.055*Math.cos(i*9)),opposite(n),window?mint:upper?blue:0xac4851);
  }
}

function islands(b,obj){
  const {n,width:w,depth:d,c}=frontage(obj);
  const long=obj.kind==='sharedDesk',width=w-(long?1.06:.119);
  const deep=Math.min(1.219,d-1.072),r=deep*.493;
  const top=rounded(c,width,deep,r,n,9);
  panel(b,top,.72,.77,long?0xe5c399:golden,long?'veneer':'solid');
  for(const u of [-1,1]){
    const leg=along(c,n,u*(width/2-r));
    b.post(leg,.391,.674,long?.127:.284,long?metal:0xc89315,long?'metal':'solid');
    b.post(leg,.049,.068,.533,ink,'metal');
    if(long)chair(b,along(c,n,u*(width/2+.203)),tangent(n).map(x=>-u*x),mint);
  }
  const count=long?obj.pairs:2;
  b.box(c,.778,width-.894,.023,.093,0x4b413c,'metal',n);
  for(const s of [1,-1]){
    const v=s===1?n:opposite(n);
    for(let i=0;i<count;i++){
      const u=(i+.5-count/2)*(width-.417)/count;
      chair(b,place(c,v,u,deep/2+.208+.041*Math.sin(1+i*4)),opposite(v),long?mint:0x97917e,true);
      if(!long||i===1||i===count-2)monitor(b,place(c,v,u,.162),v);
      else socket(b,place(c,v,u,.157),v);
    }
  }
  b.lighting?.stamp(c,width-.214,deep-.243,n,0,.736,.717);
}

function drums(b,obj){
  const {n,c,width}=frontage(obj),span=width/obj.places;
  for(let i=0;i<obj.places;i++){
    const p=place(c,n,(i+.5-obj.places/2)*span,-.036);
    b.post(p,.039,.039,.568,metal,'metal');
    b.emit('solid',drum,new T.Matrix4().makeTranslation(p[0],0,p[1]),0xf1bd1e);
    panel(b,arc(p,.419,0,Math.PI*2,27).slice(1),.717,.753,golden);
    b.box(p,.754,.421,.004,.047,0x6d5439,'metal',n);
    b.box(p,.758,.408,.006,.027,ink,'solid',n);
    for(const s of [-1,1]){
      const v=tangent(n).map(x=>-s*x);
      chair(b,place(p,n,.616*s,.086*s),v,obj.tint??0xf4cb21);
    }
    b.lighting?.stamp(p,.563,.563,n,0,.572,.827);
  }
}

export function workstation(ctx,obj){
  switch(obj.kind){
    case 'carrelPair':carrels(ctx.b,obj);break;
    case 'ribbon':case 'bookBench':ribbon(ctx.b,obj);break;
    case 'leafDesk':leafDesk(ctx.b,obj);break;
    case 'pierDesk':case 'highCluster':highCluster(ctx,obj);break;
    case 'whiteRounds':whiteRounds(ctx.b,obj);break;
    case 'quickAccess':case 'quickShelf':quick(ctx,obj);break;
    case 'wallPC':case 'windowRail':rail(ctx,obj);break;
    case 'sharedDesk':case 'yellowIsland':islands(ctx.b,obj);break;
    case 'studyDrums':drums(ctx.b,obj);break;
    default:return false;
  }
  return true;
}

// Zone I. The tall divider is transverse to the window. The low
// returns separate the two readers sharing each side of the table.
function carrels(b,obj){
  const {c,n,width,depth}=frontage(obj),w=width-.08;
  const black=0x312f37,edge=0x65626b,tint=[0x30a7b4,0x268b9a,0xc9c493,0xa9464b];
  b.box(c,.745,w,.051,1.259,black,'solid',n);
  b.box(c,.982,w,.442,.046,black,'solid',n);
  b.box(c,1.203,w+.009,.014,.051,edge,'metal',n);
  b.box(c,.641,.044,1.261,1.266,black,'solid',n);
  for(const s of [-1,1]){
    const side=n.map(x=>s*x);
    const leg=along(c,n,s*(w/2-.029));
    b.box(leg,.416,.048,.782,1.256,black,'solid',n);
    b.box(leg,.044,.052,.067,1.26,ink,'metal',n);
    b.box(add(c,side,.631),.743,w,.024,.009,edge,'metal',n);
    for(let j=0;j<2;j++){
      const q=along(c,side,(j-.5)*w*.5);
      b.box(add(q,side,.038),.846,.273,.091,.033,edge,'metal',side);
      for(const k of [-1,0,1])b.box(place(q,side,k*.071,.058),.846,.057,.06,.009,ink,'solid',side);
      const a=obj.variant*7+(s+1)+j;
      const colour=a%7<4?tint[0]:tint[1+a%3];
      const angle=.093*Math.cos(a*1.69);
      const dir=add(side.map(x=>-x*Math.cos(angle)),tangent(side),Math.sin(angle));
      chair(b,add(q,side,depth/2-.347+.049*Math.sin(a*2.52)),dir,colour);
    }
  }
  b.lighting?.stamp(c,w,1.197,n,0,.648,.717);
}

// The bowed, double-sided shared computer rail has frosted dividers
// and a continuous pale cap. The short yellow return is a separate bay.
function ribbon(b,obj){
  const {c,n,width}=frontage(obj),honey=obj.kind==='bookBench',count=obj.places||5;
  const w=width-.569,step=w/count,curve=2*(honey?-.369:.42);
  const at=(u,v=0)=>place(c,n,u,curve*(u*u/(w*w)*2-.229)+v);
  const top=honey?0xedb734:0xf1c88d,divider=honey?0xffd72b:0xdfe7dc;
  for(let i=0;i<count;i++){
    const u=(i+.5-count/2)*step;
    const angle=Math.atan(4*u*curve/(w*w));
    const v=add(n.map(x=>x*Math.cos(angle)),tangent(n),-Math.sin(angle));
    const pos=at(u),left=at(u-step/2),right=at(u+step/2);
    const w0=step/Math.cos(angle);
    const corners=[add(left,n,-.644),add(right,n,-.644),add(right,n,.644),add(left,n,.644)];
    panel(b,corners,.723,.771,top,'veneer');
    b.strip(left,right,1.036,.553,.044,divider,honey?'solid':'frosted');
    b.strip(left,right,1.317,.031,.064,top,'veneer');
    for(const p of (i?[right]:[left,right])){
      b.box(p,.392,.036,.693,1.22,top,'veneer',v);
      b.box(p,1.052,.032,.536,.068,top,'veneer',v);
    }
    for(const s of [-1,1]){
      const out=v.map(x=>s*x);
      b.strip(add(left,n,s*.626),add(right,n,s*.626),.71,.022,.015,0xb38248,'veneer');
      const q=[(left[0]+right[0])/2,(left[1]+right[1])/2];
      monitor(b,add(q,out,.194),out);
      chair(b,add(q,out,.864+.035*Math.sin(u*4)),opposite(out),honey?0xad454f:0x424249);
    }
    b.lighting?.stamp(pos,w0,1.22,v,0,.739,.655);
  }
}

// Lobed tables at the bridge ends and by the glass (13, 16, 26, 29).
function leafDesk(b,obj){
  const {n,c,width,depth}=frontage(obj),gold=obj.colour==='gold';
  const mintPod=obj.colour==='mint';
  const red=obj.colour==='red';
  const wood=obj.colour!=='white'&&!gold&&!mintPod&&!red;
  const col=red?0x9c3f50:wood?0x995a42:gold?golden:white;
  const side=Math.min(.794,(Math.min(width,depth)-1.091)/2);
  const shape=Array.from({length:36},(_,i)=>{
    const a=i*Math.PI/18,r=side*(.945+.129*Math.cos(a*3+.6));
    return place(c,n,r*Math.cos(a)*1.093,r*Math.sin(a));
  });
  panel(b,shape,.717,.771,col,wood?'veneer':'solid');
  b.post(c,.387,.691,.143,metal,'metal');
  b.post(c,.049,.064,.626,0x65656b,'metal');
  const count=gold||mintPod?3:4;
  for(let i=0;i<count;i++){
    const a=i*2*Math.PI/count+.334,v=add(n.map(x=>x*Math.cos(a)),tangent(n),Math.sin(a));
    if(gold||mintPod)monitor(b,add(c,v,.202),v);
    else if(i===0||i===2)socket(b,add(c,v,.149),v);
    const tint=gold||mintPod?(obj.variant?0xb53d47:mint):wood?0x65535b:0x659094;
    chair(b,add(c,v,side+.194+.036*Math.sin(i*6.19)),opposite(v),tint);
  }
  b.lighting?.stamp(c,side*1.735,side*1.728,n,0,.653,.651);
}

function highCluster({b,above,roof},obj){
  const {c,n,width}=frontage(obj),pair=obj.kind==='highCluster';
  b.box(c,1.293,.846,2.576,1.123,white,'solid',n);
  above.box(c,(roof+2.573)*.5,.846,roof-2.573,1.123,white,'solid',n);
  panel(b,rounded(c,1.677,1.86,.491,n),1.014,1.061,0x9b5031,'veneer');
  b.box(c,.502,1.093,.991,1.322,oak,'veneer',n);
  for(const s of [-1,1]){
    const v=n.map(x=>x*s);
    if(pair)monitor(b,add(c,v,.601),v,1.061);
    pedestalStool(b,place(c,v,.169,1.153),opposite(v),0xe3a934);
    const dir=tangent(v);
    if(!pair){
      pedestalStool(b,add(c,dir,1.092),opposite(dir),0xd49321);
      continue;
    }
    const centre=add(c,dir,width/2-1.15);
    panel(b,rounded(centre,1.946,1.341,.638,dir),1.01,1.061,0xe5af54,'veneer');
    for(const j of [-1,1]){
      const q=along(centre,dir,j*.544);
      b.post(q,.536,1.011,.14,0x4a4743,'metal');
      monitor(b,add(q,dir,-.137),dir,1.061);
      pedestalStool(b,add(q,dir,.821),opposite(dir),0xe3ab39);
    }
  }
}

function whiteRounds(b,obj){
  const {n,c,width}=frontage(obj);
  for(let i=0;i<obj.places;i++){
    const p=along(c,n,((i+.5)/obj.places-.5)*width);
    panel(b,arc(p,.494,0,Math.PI*2,28).slice(0,-1),.726,.766,white);
    b.post(p,.391,.688,.071,metal,'metal');
    b.post(p,.046,.042,.529,metal,'metal');
    for(const s of [-1,1])chair(b,add(p,n,s*.676),n.map(x=>-s*x),0x8e8162);
    b.lighting?.stamp(p,.821,.821,n,0,.578,.67);
  }
}

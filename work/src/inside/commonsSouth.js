// Courtyard-side desks and lounges from TELI 50–59.
import {add,along} from './batch.js';
import {place,frontage,face,arc,panel,rounded,white,ink,metal,xyz,spot,stripLight} from './commonsParts.js';
import {monitor,table} from './commonsFurniture.js';
import {studyChair} from './commonsSeats.js';
import {pedestalStool} from './commonsLounge.js';
import {frame} from './commonsLandmarks.js';

const timber=0xc18754,opposite=v=>v.map(x=>-x);

function rockers(b,c){
  for(let j of [-1,1]){
    const p=add(c,face.e,j*.462),wood=0x774426;
    for(let side of [-1,1]){
      const foot=add(p,face.e,.306*side);
      for(let i=-5;i<5;i++){
        const base=k=>xyz(add(foot,face.s,k*.103),.056+.0043*k*k);
        b.deck(base(i),base(i+1),.042,.048,wood,'veneer');
      }
      for(let k of [-1,1]){
        const top=xyz(add(foot,face.s,.218*k),.713);
        b.deck(xyz(add(foot,face.s,.317*k),.082),top,.034,.043,wood,'veneer');
      }
      b.box(foot,.711,.072,.046,.697,wood,'veneer');
    }
    for(let i=-4;i<=4;i++){
      const slat=add(p,face.e,i*.066);
      b.deck(xyz(add(slat,face.n,.292),.471),xyz(add(slat,face.s,.269),.427),.055,.04,wood,'veneer');
      b.deck(xyz(add(slat,face.s,.269),.427),xyz(add(slat,face.s,.405),1.065),.036,.041,wood,'veneer');
    }
    b.box(add(p,face.s,.399),1.032,.651,.107,.056,wood,'veneer');
    b.lighting?.stamp(p,.63,.551,face.n,0,.46,.547);
  }
}

function macBar({b,above,roof},obj){
  const {c,n,width:w,depth:d}=frontage(obj);
  const at=(u,v)=>place(c,n,u,v-d/2);
  const run=w-.112,step=run/4;
  b.box(at(0,.088),1.178,w-.056,2.324,.143,timber,'veneer',n);
  above.box(at(0,.162),(roof+2.31)*.5,w-.055,roof-2.308,.246,0x943c3b,'solid',n);
  b.box(at(0,.183),1.918,w-.05,.846,.071,0xa6413f,'solid',n);
  panel(b,rounded(at(0,.648),run,1.075,.177,n),.726,.778,0xc38a53,'veneer');
  b.box(at(0,.45),1.495,run,.062,.841,white,'solid',n);
  for(let i=0;i<4;i++){
    const u=step*(i-1.5);
    if(i<3)monitor(b,at(u,.63),n,.779);
    b.box(at(u,.25),.88,.319,.144,.267,ink,'metal',n);
    for(const j of [-.07,0,.07])b.box(at(u+j,.386),.872,.041,.061,.012,metal,'metal',n);
    for(const edge of i?[1]:[-1,1]){
      const x=u+edge*(step/2-.016);
      b.box(at(x,.427),1.118,.038,.691,.533,timber,'veneer',n);
      b.box(at(x,.513),.396,.038,.687,.814,0x875334,'veneer',n);
    }
    studyChair(b,at(u,1.414+.041*Math.sin(i*3.8)),opposite(n),0x3c3946,true);
    b.lighting?.stamp(at(u,.604),step,.931,n,0,.699,.819);
  }
}

function backWall(ctx,obj){
  const {c,n,width:w,depth:d,p}=frontage(obj);
  const {b,above,roof}=ctx;
  b.box(c,1.235,w-.028,2.441,d-.21,white,'solid',n);
  b.box(c,.086,w-.023,.114,d-.189,metal,'metal',n);
  above.box(c,(2.451+roof)/2,w-.028,roof-2.45,d-.21,white,'solid',n);
  frame(ctx,add(p,n,-.069),n,1);
}

function highScreens({b,above,roof},obj){
  const {c,n,width:w,depth:d}=frontage(obj);
  const back=add(c,n,.097-d/2),run=w-.112;
  b.box(back,.944,w-.048,1.809,.138,0xb86f59,'veneer',n);
  const shelf=add(back,n,.493);
  panel(b,rounded(shelf,run,.852,.076,n),1.012,1.059,0x30272d);
  b.box(add(shelf,n,.406),.977,run-.053,.076,.049,ink,'metal',n);
  for(let i=-1;i<=1;i++){
    const q=along(shelf,n,i*run/3);
    b.box(add(q,n,-.248),.56,.102,.933,.117,ink,'metal',n);
    monitor(b,add(q,n,-.161),n,1.061);
    pedestalStool(b,place(q,n,.06*i,.682+.052*Math.sin(i)),opposite(n),0xe99d27);
    stripLight(above,place(q,n,-.526,.39),place(q,n,.512,.39),roof-.396,.071);
  }
  above.box(c,roof-.194,w,.371,d,0xb67d65,'veneer',n);
}

function studioDesks({b,above,roof},obj){
  const {c,n,width:w,depth:d}=frontage(obj);
  const run=w-.164,step=run/4;
  b.box(c,.816,run,1.568,.119,0xc47e66,'veneer',n);
  b.box(c,1.611,run+.016,.036,.138,0x814b3e,'veneer',n);
  const edge=rounded(c,run+.664,d+1.871,1.368,n);
  panel(above,edge,roof-.382,roof-.103,0xb37f69,'veneer');
  for(let i=-11;i<=11;i++){
    const at=u=>place(c,n,u,i*.198);
    const reach=run/2+.244-Math.max(0,Math.abs(i)-6)**2*.027;
    above.strip(at(-reach),at(reach),roof-.388,.011,.009,0x724940);
    if(Math.abs(i)%4===2){
      for(const sign of [-1,1])stripLight(above,at(.354*sign),at(1.564*sign),roof-.409,.059);
    }
  }
  for(const side of [-1,1]){
    const v=n.map(x=>x*side),height=side===1?.779:1.053;
    const shelf=add(c,v,.502);
    panel(b,rounded(shelf,run,.881,.1,v),height-.049,height,0x2e2a2e);
    b.box(add(shelf,v,-.397),height-.125,run-.088,.143,.114,ink,'metal',v);
    for(let i=0;i<4;i++){
      const u=(i-1.5)*step;
      const station=along(shelf,v,u);
      monitor(b,add(station,v,-.084),v,height);
      const seat=place(shelf,v,u,.701+.061*Math.sin(i*5.39));
      if(side===1)studyChair(b,seat,opposite(v),i===3?0x7e9b5f:0x343039,true);
      else pedestalStool(b,seat,opposite(v),0xe5a135);
      b.box(add(station,v,-.061),height-.119,.514,.021,.389,ink,'metal',v);
      if(i%2===0)b.box(place(station,v,-.342,-.146),height*.5,.048,height-.072,.502,ink,'metal',v);
    }
    b.lighting?.stamp(shelf,run-.031,.863,v,0,.708,.622);
  }
}

function counter({b,above,roof},obj){
  const {c,n,width:w,depth:d}=frontage(obj);
  const top=rounded(c,w-.044,d-.052,.432,n,8);
  panel(b,rounded(c,w-.125,d-.107,.407,n),.073,1.002,0xe1a744,'veneer');
  panel(b,rounded(c,w-.189,d-.12,.41,n),.021,.082,ink,'metal');
  panel(b,top,.996,1.034,0xd2d3c8);
  monitor(b,place(c,n,-.442,.082),opposite(n),1.037);
  b.box(place(c,n,.628,.071),1.139,.427,.188,.314,white,'solid',n);
  b.lighting?.stamp(c,w-.203,d-.227,n,0,.617,.863);
  const circle=arc(c,2.368,0,Math.PI*2,48).slice(1);
  panel(above,circle,roof-.508,roof-.126,white);
  panel(above,arc(c,2.028,0,Math.PI*2,48).slice(1),roof-.532,roof-.509,0xd0cbbd);
  panel(above,arc(c,1.984,0,Math.PI*2,48).slice(1),roof-.538,roof-.531,white);
  for(let j=0;j<6;j++){
    const a=j*Math.PI/3;
    spot(above,place(c,n,1.719*Math.cos(a),1.719*Math.sin(a)),roof-.558);
  }
}

function shortTables(ctx,obj){
  const {b,above}=ctx;
  const {c,n,width:w,depth:d}=frontage(obj);
  const wall=add(c,n,.153-d/2);
  const gold=w>4;
  b.box(wall,1.324,w-.036,2.61,.16,gold?0xd8a557:0xa86c4f,'veneer',n);
  b.box(wall,.093,w-.03,.142,.193,metal,'metal',n);
  const count=gold?2:1;
  for(let i=0;i<count;i++){
    const q=along(wall,n,(i+.5-count/2)*w/count);
    frame(ctx,add(q,n,.122),n,i);
    const width=w/count-.097;
    table(b,add(q,n,.542),width,.758,n,white);
    for(const side of [-1,1]){
      const seat=place(q,n,side*.548,1.103);
      studyChair(b,seat,opposite(n),gold?0x9e4252:0x62a378);
    }
  }
  const light=w/2-.124;
  above.box(wall,2.697,w-.034,.149,.37,white,'solid',n);
  stripLight(above,place(wall,n,-light,.142),place(wall,n,light,.142),2.61,.044);
}

function bridgeDesks(b,obj){
  const {n,c,width:w}=frontage(obj),blue=obj.colour==='blue';
  const tint=blue?0x36819b:0xcc6534;
  // Keep the central spine, aisle and front seats parallel to the glass.
  // A larger rounded leaf on each end faces the carpet (TELI 57–59).
  panel(b,rounded(c,w-.066,1.268,.345,n),.715,.774,tint);
  b.box(c,1.075,w-.387,.633,.089,tint,'solid',n);
  b.box(c,1.394,w-.381,.009,.099,0x7a6e62,'metal',n);
  b.box(c,.547,w-.538,.365,.096,metal,'metal',n);
  for(const side of [n,opposite(n)]){
    for(const s of [-1,1]){
      const p=place(c,side,s*(w/2-.437),.413);
      b.post(p,.38,.712,.083,metal,'metal');
      b.post(p,.043,.041,.113,ink);
      const divider=place(c,side,s*(w/2-.324),.168);
      b.box(divider,1.082,.063,.642,.303,tint,'solid',side);
    }
    for(let i=-1;i<=1;i++){
      const q=along(c,side,i*1.246);
      const active=!blue||side===n;
      const colour=blue?0xb6ce65:i===1?0xac4c52:0x3484a4;
      b.box(add(q,side,.049),.841,.212,.083,.046,0x465050,'metal',side);
      if(active)monitor(b,add(q,side,.201),side,.775);
      else panel(b,rounded(add(q,side,.36),1.229,.584,.16,side),.775,.798,white);
      studyChair(b,add(q,side,.852+.032*i),opposite(side),active?colour:0x554869);
    }
  }
  b.lighting?.stamp(c,w-.33,1.187,n,0,.61,.711);
}

export function southAisle(ctx,obj){
  switch(obj.kind){
    case 'macBack':backWall(ctx,obj);break;
    case 'macBar':macBar(ctx,obj);break;
    case 'highScreens':highScreens(ctx,obj);break;
    case 'studioDesks':studioDesks(ctx,obj);break;
    case 'shortTables':shortTables(ctx,obj);break;
    case 'servicePod':counter(ctx,obj);break;
    case 'bridgeDesks':bridgeDesks(ctx.b,obj);break;
    case 'rockers':rockers(ctx.b,frontage(obj).c);break;
    default:return false;
  }
  return true;
}

import {add,along} from './batch.js';
import {chairShade} from './colours.js';
import {desk} from './furniture.js';
import {mainStudySeats} from './mainClassroom.js';

const graphite=0x414345,aluminium=0xb6bab8;
const normal=[0,1];

function auditoriumSeat(b,seat,i,item,plan){
  const {x,z,tier,row,angle,loose}=seat;
  const n=[Math.sin(angle),Math.cos(angle)];
  const hall=plan.hall,grand=plan.grand;
  const wood=grand||plan.p4;
  const w=grand?.498:hall?.404:loose?.439:.477;
  const colour=chairShade(item,row,i,0x5b6972);
  const end=wood?0xc17c43:graphite;
  const at=(across,depth)=>add(along([x,z],n,across),n,depth);
  const box=(a,z,y,width,h,d,col=graphite,key='solid')=>b.box(at(a,z),tier+y,width,h,d,col,key,n);
  const shell=(z,y,width,h,d,color,surface,tilt)=>b.cushion(at(0,z),tier+y,width,h,d,color,surface,angle,tilt);
  if(loose){
    for(const side of [-1,1]){
      const edge=side*w*.426;
      box(edge,.176,.41,.02,.78,.025,aluminium,'metal');
      box(edge,-.177,.218,.026,.422,.024,aluminium,'metal');
      box(edge,0,.405,.03,.024,.39,aluminium,'metal');
      box(edge,.182,.023,.041,.037,.044,graphite);
      box(edge,-.18,.023,.041,.037,.044,graphite);
    }
    shell(0,.439,w,.06,.412,colour,'solid',.016);
    shell(.194,.698,w,.32,.046,colour,'solid',.101);
    if(item.appearance?.tables===false){
      box(w*.521,-.028,.535,.028,.306,.043,aluminium,'metal');
      box(w*.412,-.171,.702,.293,.023,.359,0xe4e0d5);
      box(w*.522,-.112,.673,.031,.032,.207,aluminium,'metal');
    }
    return;
  }
  box(0,.026,.233,.124,.41,.22,graphite,'metal');
  box(0,.026,.032,.231,.056,.316,graphite,'metal');
  box(0,.049,.412,w*.93,.078,.349,graphite);
  shell(-.006,.48,w,.099,.429,colour,'fabric',.044);
  shell(.232,.713,w,.517,.062,wood?0xb17148:0x474749,wood?'oak':'solid',.132);
  shell(.184,.741,w*.966,.48,.092,colour,'fabric',.132);
  for(const k of [-1,1]){
    box(k*w*.511,.069,.573,.027,.304,.17,graphite,'metal');
    box(k*w*.518,.022,.733,.054,.039,.387,end,wood?'oak':'solid');
  }
  if(!hall&&item.appearance?.tables===false){
    box(w*.492,-.13,.748,.031,.053,.104,aluminium,'metal');
    box(w*.294,-.242,.765,.273,.027,.32,0xe4ccb2,'oak');
  }
}

function carpetedSteps(b,plan,item){
  const {w,rows,stage,pitch,rise,d,maxTier,hall,seats}=plan;
  const carpet=item.appearance?.carpet||hall;
  const fabric=carpet?'fabric':'solid';
  const col=hall?0x716258:carpet?0x7b7775:0xbbae98;
  if(hall){
    const depth=plan.grand?.981:.786;
    const width=plan.grand?.671:.49;
    for(const {x,z,tier,angle} of seats){
      b.box([x,z],tier/2,width,tier,depth,col,fabric,[Math.sin(angle),Math.cos(angle)]);
    }
    if(plan.grand){
      for(let j=-14;j<=14;j++){
        const x=.931*j,z=29.64-x*x*.009;
        const front=z-.935;
        const n=[-x*.017,-1];
        const h=4.31;
        b.box([x,(d+front)*.5],h-.27,.946,.54,d-front,col,fabric);
        b.box([x,front],h-.39,.983,1.548,.213,0xd99d64,'oak',n);
        b.box([x,front],h+.43,.983,.097,.294,0x976439,'oak',n);
        b.box([x,front],h+.671,.985,.034,.042,graphite,'metal',n);
        for(const side of [-.43,.43])b.box([x+side,front],h+.551,.034,.244,.04,graphite,'metal',n);
      }
    }
    return;
  }
  if(!rise)return;
  for(const row of rows){
    const {tier,z,steps}=row;if(!tier)continue;
    const start=z-pitch*.5;
    b.box([0,z],tier*.5,w,tier,pitch+.002,col,fabric);
    b.box([0,start],tier-.026,w,.041,.029,0x53504f,'metal');
    for(const x of [-w*.5+.716,...steps,w*.5-.716]){
      b.box([x,start+.023],tier+.005,.765,.012,.065,0xbcb090);
      b.box([x,start-.021],tier-.069,.229,.026,.014,0xffdfab,'lamp');
    }
  }
  b.box([0,(stage+pitch*rows.length+d)*.5],maxTier/2,w,maxTier,d-stage-pitch*rows.length+.004,col,fabric);
}

export function audience(b,plan,item){
  if(plan.main?.tablets||plan.main?.singleDesks)return mainStudySeats(b,plan);
  carpetedSteps(b,plan,item);
  for(const {z,tier,desks} of plan.rows){
    for(const table of desks){
      const segments=Math.ceil(table.w/2.07);
      const width=table.w/segments;
      for(let i=0;i<segments;i++){
        const x=table.x+width*(i-(segments-1)/2);
        const depth=plan.main?.tableDepth??(plan.rise?.288:.539);
        const offset=plan.main?.tableOffset??(plan.rise?.213:.322);
        desk(b,[x,z-offset],normal,width-.011,depth,true,plan.p4?0xc6946e:0xf1e4d2,.748,tier);
        if(plan.rise)b.box([x,z-.337],tier+.593,width-.073,.208,.037,0x995c34,'oak');
      }
    }
  }
  for(const [i,point] of plan.seats.entries())auditoriumSeat(b,point,i,item,plan);
}

// CPD pedestal seats have individual feet, tall upholstered backs and
// writing tablets folded into the arm. Loose classroom chairs have an open
// grip and a separate castor base. Reuse the seat pans and swept profiles.
import {Matrix4} from 'three';
import {add,along} from './batch.js';
import {forms,shell,upholstered} from './leSeating.js';
import {mobileChair,mobileStand} from './podiumStudioSeating.js';

const graphite=0x292a2c,steel=0x777a7c,aluminium=0xc0c1bd;

function highBack(){
  return shell([
    [.068,.088,.036],[.169,.282,.052],[.212,.325,.041],[.221,.336,.016],
    [.22,.333,-.024],[.193,.318,-.048],[.126,.234,-.062],[.049,.092,-.067]
  ],(u,v,w,h,lip)=>{
    const x=u*w,y=.76+v*h-.013*u*u;
    return [x,y,.191+(y-.76)*.146-.78*x*x+lip-.014*Math.cos((y-.74)*10)];
  });
}

function pedestal(b,seat,n,at){
  const {x,tier:y,z,angle,shade}=seat;
  b.post([x,z],y+.013,.026,.242,graphite,'metal');
  b.post([x,z],y+.212,.38,.122,graphite,'metal');
  b.box(at(0,.019),y+.358,.419,.093,.279,graphite,'metal',n);
  b.cushion(at(0,.148),y+.43,.438,.157,.095,shade,'fabric',angle);
  for(const side of [-1,1]){
    const u=side*.223;
    b.cushion(at(u,.024),y+.412,.039,.405,.377,shade,'fabric',angle);
    b.box(at(u,.041),y+.568,.045,.081,.249,graphite,'metal',n);
    b.cushion(at(u,-.018),y+.619,.052,.043,.38,graphite,'leather',angle);
  }
  // Stow the paddle to the right of the seat, leaving the aisle clear.
  b.cushion(at(.235,-.086),y+.397,.019,.267,.296,graphite,'labPaint',angle);
  const [a,c]=at(.235,-.184);
  b.post([a,c],y+.563,.077,.029,steel,'brushed');
  b.lighting.stamp([x,z],.188,.183,n,0,.221,.91);
}

function writingDesk(b,{x,z,tier:y,w,d,angle=0,finish}){
  const n=[Math.sin(angle),Math.cos(angle)];
  const at=(u,t)=>add(along([x,z],n,u),n,t);
  const part=(u,h,t,width,thick,depth,col,key='metal')=>
    b.box(at(u,t),h+y,width,thick,depth,col,key,n);
  const grey=finish==='grey',white=finish==='white';
  const top=grey?0xb5b6b1:0xf7f6ef,fascia=white?0xe1e0da:grey?0x909393:0xc38954;
  part(0,.729,0,w,.054,d,fascia,white||grey?'labPaint':'oak');
  part(0,.757,0,w-.003,.014,d-.002,top,'labPaint');
  part(0,.521,-d/2+.037,w-.133,.356,.028,fascia,white||grey?'labPaint':'oak');
  part(0,.349,-d/2+.034,w-.134,.021,.043,steel);
  const spans=Math.max(1,Math.floor(w/1.72));
  for(let i=0;i<=spans;i++){
    const u=(i/spans-.5)*(w-.194);
    part(u,.384,.014,.041,.679,.097,aluminium,'brushed');
    part(u,.048,0,.069,.052,d-.044,steel);
    for(const side of [-1,1])part(u,.012,side*(d/2-.052),.062,.024,.054,graphite);
  }
  if(finish==='powered')for(const side of [-1,1]){
    // In the Shaw Prize photographs each table has a pale outlet face
    // mounted immediately under the lip on the timber side.
    const u=side*(w/2-.253),t=-d/2+.012;
    part(u,.643,t,.202,.093,.019,0xe9e6da,'labPaint');
    for(const shift of [-.047,.047]){
      part(u+shift,.657,t-.011,.007,.02,.005,graphite);
      for(const dx of [-.018,.018])part(u+shift+dx,.632,t-.011,.015,.006,.005,graphite);
    }
  }
  b.lighting.stamp([x,z],w,d,n,0,.376,.471);
}

function guard(b,plan,{x,z,d}){
  const {levels}=plan.venue;
  for(let i=1;i<levels.length;i++){
    const {start,y}=levels[i],end=levels[i+1]?.start??z+d/2;
    if(start>=z+d/2)break;
    const stop=Math.min(end,z+d/2),span=stop-start;
    // Cover the riser ends along the lower entrance aisle. The reveal
    // and steel cap continue to the back wall above the top platform.
    const at=[x,(start+stop)/2];
    b.box(at,y*.5,.058,y,span,0x868380,'labPaint');
    b.box(at,y+.394,.031,.801,span-.006,0xbebfbc,'metal');
    b.box(at,y+.813,.064,.051,span,0x554a42,'metal');
    b.box([x,start+.019],y+.396,.058,.818,.038,steel,'brushed');
  }
}

export function podiumTheatreDetails(b,plan){
  const {venue:v,seats,height}=plan;
  const fixed=forms({tiered:true}),mobile=forms({modern:true});
  fixed.back.dispose();fixed.back=highBack();
  const pose=new Matrix4();
  for(const seat of seats){
    if(seat.loose){
      mobileChair(b,seat,mobile,pose,!seat.desk);
      continue;
    }
    const {x,tier:y,z,angle}=seat;
    const n=[Math.sin(angle),Math.cos(angle)];
    const at=(dx,dz)=>add(along([x,z],n,dx),n,dz);
    pose.makeRotationY(angle).setPosition(x,y,z);
    upholstered(b,fixed,pose,seat,'fabric');
    pedestal(b,seat,n,at);
    b.lighting.stamp([x,z],.347,.371,n,0,.468,.65);
  }
  for(const o of v.obstacles){
    if(o.desk)writingDesk(b,o);
    if(o.stand)mobileStand(b,o);
    if(o.guard)guard(b,plan,o);
    if(o.pier)b.box([o.x,o.z],height/2,o.w,height,o.d,o.colour??0xf5f3ec,'plaster');
  }
  // The 1.21 aisle photo shows alternating tape wrapped over the lip
  // of the two steps from the flat apron up to the first desk tier.
  for(const x of v.warningAisles||[])for(const {start,y} of v.levels.slice(1,3)){
    for(let i=-8;i<=8;i++)
      b.box([x+i*.048,start+.011],y-.021,.048,.057,.066,i%2?0x292921:0xffcc32);
  }
  for(const mould of [fixed,mobile])for(const part of Object.values(mould))part.dispose();
}

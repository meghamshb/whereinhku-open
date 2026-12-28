// Zone R is arranged around the store. From the waiting side the mural
// is hidden. The activity side looks across blue tablet seats to a screen.
import {add,along,tangent} from './batch.js';
import {place,frontage,panel,rounded,white,metal,ink,jamb,pane,text,type,print,spot,xyz} from './commonsParts.js';
import {table,display,monitor} from './commonsFurniture.js';
import {settee,lowTable} from './commonsLounge.js';
import {studyChair,swivelChair} from './commonsSeats.js';

const walnut=0x643c32,navy=0x263964;
const opposite=n=>n.map(x=>-x);

export function waiting({b,above,group,roof},r){
  const {c,n,width:w,depth:d}=frontage(r),back=opposite(n);
  const end=add(c,n,.091-d/2),a=add(end,n,.843);
  b.box(add(end,n,.423),1.311,w-.013,2.608,.833,white,'solid',n);
  above.box(add(end,n,.423),(roof+2.61)/2,w-.013,roof-2.609,.833,white,'solid',n);
  b.box(add(a,n,-.005),.067,w-.039,.111,.017,metal,'metal',n);
  text(group,add(a,n,.018),n,2.195,w-.373,.162,'CAES   ·   Communication Support Services','#263548');
  b.box(add(a,n,.014),1.681,.518,.182,.026,metal,'brushed',n);
  text(group,add(a,n,.031),n,1.681,.312,.133,'2.64','#1a2a31');
  // Dark-lacquered express counter, lit along its spine (TELI 45).
  const tableAt=add(a,n,1.699);
  panel(b,rounded(tableAt,2.887,.731,.196,n),.072,.74,0xe0aa6e,'veneer');
  panel(b,rounded(tableAt,2.908,.74,.207,n),.73,.777,0x96633a,'veneer');
  panel(b,rounded(tableAt,2.801,.643,.166,n),.775,.784,0x313538);
  b.box(tableAt,.981,2.672,.401,.019,ink,'metal',n);
  b.box(tableAt,1.186,2.684,.012,.027,metal,'metal',n);
  for(let j=-1;j<=1;j++){
    const light=along(tableAt,n,j*.946);
    above.post(light,(roof+2.216)/2,roof-2.216,.011,metal,'metal');
    above.post(light,2.227,.165,.135,0xffffff,'lamp');
    above.post(light,2.313,.031,.099,metal,'metal');
    if(j)studyChair(b,place(tableAt,n,j*.619,-.545),n,0x687684);
  }
  // The opposite flank has a timber door and a graphic field. The
  // ink drawing here is original, not a reproduction of the mural.
  const q=along(end,back,(w-.91)/2-.046);
  b.box(q,1.218,.931,2.414,.03,0x492c26,'veneer',back);
  b.box(add(q,back,.014),1.211,.866,2.356,.021,walnut,'veneer',back);
  b.box(place(q,back,-.313,.053),1.053,.122,.027,.048,metal,'metal',back);
  const field=along(end,back,-.497);
  print(group,add(field,back,.012),back,1.399,w-1.046,2.69,(g,W,H)=>{
    // A two-tone print of a clock tower and the arcade, framed by trees.
    // All paths are local so the sign stays available offline.
    g.save();g.scale(W/1000,H/1000);
    const paper='#ddd9cf',ink='#29282a';
    g.fillStyle=paper;g.fillRect(0,0,1000,1000);
    g.fillStyle='#b6b2ac';
    for(let i=0;i<79;i++){
      const top=421-97*Math.sin(i*.088)-84*Math.pow(Math.sin(i*6.315+1.711),2);
      g.fillRect(i*13,top,11,500);
    }
    function arch(x,y,width,height,tint){
      g.fillStyle=tint;g.beginPath();g.moveTo(x,y);
      g.lineTo(x,y-height+width/2);g.arc(x+width/2,y-height+width/2,width/2,Math.PI,2*Math.PI);
      g.lineTo(x+width,y);g.closePath();g.fill();
    }
    g.fillStyle=ink;g.fillRect(0,514,1000,346);
    for(let i=0;i<12;i++){
      const x=i*84;
      arch(x+1,829,77,161,paper);arch(x+7,829,65,153,ink);
      g.fillStyle=paper;g.fillRect(x+6,551,62,67);g.fillStyle=ink;g.fillRect(x+12,555,51,56);
      g.fillStyle=paper;g.fillRect(x+34,554,5,61);g.fillRect(x+12,581,52,3);
      g.fillRect(x,713,14,7);
    }
    for(let i=0;i<7;i++)g.fillRect(0,519+i*17,1000,i%2?1:3);
    g.fillStyle=ink;g.fillRect(371,339,258,508);g.fillRect(409,294,182,81);
    arch(415,304,170,151,ink);
    for(let j=-2;j<=2;j++)arch(482+j*36,332,29,58,paper);
    g.fillStyle=ink;g.fillRect(414,228,171,11);g.fillRect(492,111,16,76);
    for(const y of [334,342,500,521,546,632]){
      g.fillStyle=paper;g.fillRect(358,y,284,7);
    }
    g.beginPath();g.arc(500,419,62,0,2*Math.PI);g.fill();
    g.strokeStyle=ink;g.lineWidth=8;g.beginPath();g.moveTo(461,393);g.lineTo(500,419);g.lineTo(528,374);g.stroke();
    for(const s of [-1,0,1]){
      arch(464+s*81,852,72,186,paper);arch(472+s*81,852,56,178,ink);
    }
    for(const side of [-1,1]){
      g.save();g.translate(side<0?0:1000,0);g.scale(-side,1);
      for(let j=0;j<23;j++){
        const r=.39+.61*Math.abs(Math.cos(j*6.77+side));
        const x=12+j*13.31,y=73+Math.abs(Math.sin(j*71+side))*263;
        g.lineWidth=3+18*r;g.strokeStyle=ink;
        g.beginPath();g.moveTo(22,867);g.bezierCurveTo(159,538,62,428,x,y);g.stroke();
        g.fillStyle=j%3?'#353638':'#1f2124';
        for(let k=0;k<13;k++){
          g.beginPath();g.ellipse(x+57*Math.cos(k*31),y+53*Math.sin(k*4),39*r,15*r,k+.9,0,2*Math.PI);g.fill();
        }
      }
      g.restore();
    }
    g.fillStyle=ink;g.fillRect(0,851,1000,149);
    type(g,'Dream Chasers',500,918,58,698,paper,520,'center');
    g.restore();
  });
  for(const j of [-1,1])spot(above,place(end,back,j*.911,.781),roof-.561);
}

function advising({b,above,group,roof},obj){
  const {c,p,width:w,depth:d,n}=frontage(obj);
  const step=w/obj.numbers.length;
  const at=(u,v)=>place(p,n,u,v);
  b.box(at(0,.081-d),1.344,w,2.684,.147,white,'solid',n);
  above.box(c,2.814,w,.263,d,white,'solid',n);
  above.box(at(0,-.071),(roof+2.902)/2,w,roof-2.9,.146,white,'solid',n);
  for(let i=0;i<obj.numbers.length;i++){
    const mid=(i+.5-obj.numbers.length/2)*step;
    const entry=mid+(i%2?1:-1)*(step/2-.552);
    const leaf=at(entry,-.142);
    jamb(b,at(mid-step/2+.03,-.171),at(mid+step/2-.03,-.171),2.692,1.579);
    pane(b,at(mid-step/2+.03,-.137),at(mid+step/2-.03,-.137),.28,1.579,'etch');
    for(const j of i?[1]:[-1,1]){
      const divider=along(c,n,mid+j*(step/2-.048));
      b.box(divider,1.358,.087,2.695,d-.042,white,'solid',n);
    }
    b.box(leaf,1.336,.978,2.675,.116,0x482722,'veneer',n);
    b.box(add(leaf,n,.046),1.128,.911,2.214,.043,walnut,'veneer',n);
    const latch=i%2?-.354:.354;
    b.box(place(leaf,n,latch,.077),1.041,.052,.216,.03,metal,'metal',n);
    b.box(place(leaf,n,latch*.884,.105),1.069,.123,.027,.047,metal,'metal',n);
    const plate=place(leaf,n,-latch*.391,.079);
    b.box(plate,1.625,.307,.127,.017,0xc7cece,'brushed',n);
    text(group,add(plate,n,.012),n,1.636,.217,.084,'2.'+obj.numbers[i],'#223037');
    const desk=at(mid,.681-d);
    table(b,desk,1.31,.604,n,0xe9c8a1);
    studyChair(b,add(desk,n,.584),opposite(n),0x426783);
    spot(above,at(mid,-1.122),2.669);
  }
}

function activity(b,obj){
  const {c,n}=frontage(obj);
  for(const side of [-1,1]){
    const normal=tangent(n).map(x=>-side*x);
    settee(b,along(c,n,side*1.342),normal,1.872,navy,0x24283e);
  }
  lowTable(b,add(c,n,.271),n,1.377,.684);
  const post=add(c,n,-.763);
  b.box(post,.094,1.086,.087,.407,ink,'metal',n);
  for(const i of [-1,1]){
    const leg=along(post,n,i*.367);
    b.post(leg,.747,1.298,.037,ink,'metal');
    for(const s of [-1,1])b.post(add(leg,n,s*.163),.052,.06,.071,ink);
  }
  display(b,post,n,1.519,1.391);
}

function tablets(b,obj){
  const {c,n}=frontage(obj);
  for(let row=0;row<4;row++)for(let col=0;col<4;col++){
    const u=(col-1.5)*.954+(col<2?-.121:.121);
    const spin=.036*Math.sin(4.87*row+col)-u*.03;
    const dir=add(n.map(k=>k*Math.cos(spin)),tangent(n),Math.sin(spin));
    swivelChair(b,place(c,n,u,(1.5-row)*1.289-.131+.046*Math.sin(col+4*row)),dir,0x238cb6,true);
  }
}

function stacks({b,above,roof},obj){
  const {c,n,width:w}=frontage(obj);
  const tall=obj.wall,magazine=obj.kind==='periodicals';
  const count=Math.floor(w/(magazine?1.091:.734)),unit=w/count;
  const levels=tall?6:4,h=levels*.321+.121;
  const back=add(c,n,-.193);
  b.box(back,h/2,w,h,.037,white,'solid',n);
  if(tall){
    above.box(c,(h+roof)*.5,w,roof-h,.427,white,'solid',n);
    for(let i=-1;i<=1;i++)spot(above,place(c,n,i*1.922,.92),roof-.112);
  }
  b.box(c,.071,w-.013,.078,.367,0xc1bdb4,'solid',n);
  const spines=[0x354059,0x62909c,0x9f7d5d,0x844740,0xdad9c8,0xb7ac7e,0x933b24,0x534758];
  for(let i=0;i<=count;i++){
    const pos=along(c,n,unit*(i-count/2));
    b.box(pos,h/2,.024,h,.425,white,'solid',n);
  }
  for(let j=0;j<=levels;j++){
    const y=.097+.321*j;
    b.box(c,y,w,.033,.436,white,'solid',n);
    if(j===levels)continue;
    for(let i=0;i<count;i++){
      if(!tall&&!magazine&&(i+j*3)%4===1)continue;
      const q=along(c,n,(i+.5-count/2)*unit);
      if(magazine){
        b.box(place(q,n,0,.13),y+.08,unit-.026,.113,.016,metal,'brushed',n);
        for(let l=-1;l<=1;l++){
          const offset=place(q,n,l*.273,.071);
          b.box(offset,y+.142,.233,.249,.051,0xe9e2d5,'solid',n);
          b.box(add(offset,n,.028),y+.218,.218,.056,.011,spines[(i+j+2+l)%8],'solid',n);
        }
      }else{
        // Pairs of volumes share a spine. Keep these batched even at
        // eye height, where the narrow highlights separate the covers.
        const pieces=9+(3*i+7*j)%5,span=(unit-.081)/pieces;
        for(let k=0;k<pieces;k++){
          const h=.199+.046*Math.sin(k*2.685+i+.43*j);
          const mid=place(q,n,(k+.5-pieces/2)*span,.012*Math.sin(k*1.181));
          b.box(mid,y+.017+h/2,span-.004,h,.252,spines[(3*j+i+5*k)%8],'solid',n);
          if(k%3===0)b.box(add(mid,n,.129),y+.061,span-.015,.015,.009,0xd0c9ba,'solid',n);
        }
      }
    }
  }
}

// A large shared screen faces the room from the window edge. The end
// seats on the two red tables have their backs to the short edges.
function mediaDesk({b},obj){
  const {c,n,width:w}=frontage(obj),t=tangent(n);
  const width=w-1.042,depth=1.094,tone=obj.tint;
  const centre=add(c,n,-.158);
  panel(b,rounded(centre,width,depth,.295,n),.724,.772,tone);
  panel(b,rounded(centre,width-.036,depth-.036,.28,n),.709,.724,0x45434b);
  for(const j of [-1,1]){
    const leg=along(centre,n,j*width*.273);
    b.post(leg,.393,.635,.102,metal,'metal');
    b.box(leg,.066,.073,.066,.783,metal,'metal',n);
    for(const side of [-1,1])b.box(add(leg,n,.349*side),.041,.087,.03,.084,ink,'solid',n);
    const seat=along(centre,n,j*(width/2+.212));
    studyChair(b,seat,t.map(x=>-j*x),tone);
  }
  const pos=add(centre,n,-.454);
  b.box(pos,.794,.503,.039,.158,ink,'metal',n);
  b.box(pos,.973,.069,.337,.056,ink,'metal',n);
  display(b,pos,n,1.249,1.091);
  b.box(centre,.776,.906,.008,.193,ink,'solid',n);
  for(let j=-1;j<=1;j++){
    const port=along(centre,n,.196*j);
    b.post(port,.783,.009,.112,metal,'brushed');
    b.post(port,.789,.007,.084,0x8c8c8c,'metal');
    b.box(port,.793,.051,.005,.009,ink,'solid',n);
    const seat=place(centre,n,j*.687,.771+.047*Math.sin(j+tone));
    studyChair(b,seat,opposite(n),tone);
  }
  b.lighting?.stamp(centre,width-.16,.876,n,0,.625,.613);
}

function express({b},obj){
  const {c,n,width:w}=frontage(obj);
  table(b,c,w-.159,.891,n,white);
  monitor(b,along(c,n,-.213),n);
  for(let i of [-1,1])for(let j of [-1,1]){
    studyChair(b,place(c,n,i*.487,.694*j),n.map(x=>-x*j),0xb7c450);
  }
}

function screen({b,above,roof},obj){
  const {c,n,width:w}=frontage(obj);
  b.box(c,1.251,w-.013,2.485,.207,white,'solid',n);
  b.box(add(c,n,.094),.088,w-.016,.138,.037,0xcac4ba,'metal',n);
  above.box(c,(2.481+roof)/2,w-.013,roof-2.477,.208,white,'solid',n);
  for(const j of [-1,1]){
    const lamp=place(c,n,j*1.53,.914);
    above.post(lamp,(roof+2.71)/2,roof-2.71,.049,metal,'metal');
    above.box(lamp,2.744,.428,.157,.298,0xe7e3d7,'solid',n);
    const lens=along(lamp,n,.091*j);
    above.pipe(xyz(add(lens,n,-.131),2.74),xyz(add(lens,n,-.172),2.74),.093,ink);
    above.pipe(xyz(add(lens,n,-.17),2.74),xyz(add(lens,n,-.176),2.74),.067,0x495961,'glass');
    for(let k=0;k<6;k++)above.box(place(lamp,n,(.028*k-.034)*j,.152),2.761,.012,.057,.012,ink,'solid',n);
  }
}

export function academicWing(ctx,obj){
  switch(obj.kind){
    case 'advising':advising(ctx,obj);break;
    case 'tabletChairs':tablets(ctx.b,obj);break;
    case 'muralSeats':activity(ctx.b,obj);break;
    case 'shelves':case 'periodicals':stacks(ctx,obj);break;
    case 'projectors':screen(ctx,obj);break;
    case 'mediaDesk':mediaDesk(ctx,obj);break;
    case 'express':express(ctx,obj);break;
    case 'couch':{
      const {c,n,width:w}=frontage(obj);
      settee(ctx.b,c,n,w-.072,obj.tint,obj.tint);
      break;
    }
    default:return false;
  }
  return true;
}

import * as T from 'three';
import {sign} from './fixtures.js';
import {Batch} from './batch.js';
import {mainBoards} from './mainClassroom.js';

const black=0x2c3132,aluminium=0xa8aaa7,oak=0xa96035,paper=0xf3eee2,n=[0,1];
// A room identifier for wayfinding. Leave names, bookings and class
// content off the screen. The light falls off at the edges of the fabric.
function standby(c,w,h,code){
  const field=c.createLinearGradient(0,0,0,h);
  field.addColorStop(0,'#c6c9c8');
  field.addColorStop(.052,'#e2e5e4');
  field.addColorStop(.43,'#f2f4f2');
  field.addColorStop(.915,'#e5e7e3');
  field.addColorStop(1,'#d3d4ce');
  c.fillStyle=field;c.fillRect(0,0,w,h);
  const falloff=c.createLinearGradient(0,0,w,0);
  for(const s of [0,1]){
    falloff.addColorStop(s,'rgba(48,54,62,.12)');
    falloff.addColorStop(.045+.91*s,'rgba(48,54,62,.065)');
    falloff.addColorStop(.36+.28*s,'rgba(48,54,62,0)');
  }
  c.fillStyle=falloff;c.fillRect(0,0,w,h);
  // Three ceiling pools are visible across the lowered screens of
  // T1 and T2. Paint this spill once when the room is opened.
  if(code==='MWT1'||code==='MWT2'){
    c.save();c.scale(1,1.41);
    for(const u of [.149,.5,.851]){
      const x=w*u,y=h*.066;
      const spot=c.createRadialGradient(x,y,0,x,y,w*.221);
      spot.addColorStop(0,'rgba(255,255,250,.85)');
      spot.addColorStop(.55,'rgba(255,254,244,.33)');
      spot.addColorStop(1,'rgba(255,254,244,0)');
      c.fillStyle=spot;c.fillRect(0,0,w,h);
    }
    c.restore();
  }
  // Size the type before drawing so long codes keep their proportions.
  const size=Math.min(h*.31,w*1.11/code.length);
  c.fillStyle='#374351';
  c.font='650 '+size+'px Inter, Arial, sans-serif';
  c.textAlign='center';c.textBaseline='alphabetic';
  c.fillText(code,w/2,h/2+size*.36);
}

export function projectedSlide(group,x,y,z,w,h,item){
  const aspect=w/h;
  const pixels=Math.min(512,Math.floor(960/aspect));
  return sign(group,[x,z],n,y,w,h,(c,W,H)=>standby(c,W,H,item.code),aspect,false,pixels);
}
export function clock(parent,b,x,y){
  b.pipe([x,y,.029],[x,y,.116],.341,black);
  sign(parent,[x,.12],n,y,.33,.33,(c,w,h)=>{
    c.translate(w/2,h/2);
    c.fillStyle='#f0ecdf';c.beginPath();c.arc(0,0,w*.487,0,Math.PI*2);c.fill();
    for(let a=0;a<60;a++){
      c.fillStyle='#333638';c.fillRect(-1,-.44*h,a%5?2:5,a%5?8:18);c.rotate(Math.PI/30);
    }
    c.rotate(Math.PI/3);c.fillRect(-3,-.357*h,6,.379*h);
    c.rotate(-Math.PI*.654);c.fillRect(-6,-.231*h,12,.241*h);
    c.fillStyle='#952628';c.beginPath();c.arc(0,0,8,0,2*Math.PI);c.fill();
  },1);
}
export function lectern(parent,b,item,x,z,y=0){
  const a=item.appearance||{};
  const table=a.stand==='table'||a.stand==='both',leg=table?.78:1.006;
  const part=(dx,dz,h,w,t,d,c,m)=>b.box([x+dx,z+dz],y+h,w,t,d,c,m);
  const wide=table?1.73:.837;
  const chest=wide*(table?.644:.943);
  const side=table?-.297:0;
  part(side,0,leg*.49,chest,leg,.63,0xe7c097,'oak');
  part(side,0,.067,chest+.021,.128,.65,black,'metal');
  part(side,.319,leg*.58,chest*.84,leg*.546,.02,0x98613c,'oak');
  part(side,.337,leg*.61,chest*.84,.019,.028,0xf1d1a9,'oak');
  part(0,0,leg,wide,.053,.762,0x444445,'metal');
  part(0,.008,leg+.035,wide-.015,.019,.752,0xffe3bf,'oak');
  if(table){
    part(wide*.464,0,leg/2,.044,leg,.472,aluminium,'brushed');
    part(wide*.464,0,.055,.078,.046,.668,black,'metal');
  }
  const offset=table?-.121:0;
  part(offset,.075,leg+.169,.056,.238,.056,aluminium,'metal');
  part(offset,.072,leg+.327,.478,.288,.049,black);
  part(offset,.039,leg+.327,.451,.263,.022,0x415e63,'glass');
  part(offset,.102,leg+.36,.219,.017,.013,0x808685,'brushed');
  part(offset,-.194,leg+.066,.41,.029,.144,black);
  const ax=x-wide*.421;
  b.pipe([ax,y+leg+.051,z-.123],[ax,y+leg+.391,z-.241],.016,0x242426,'metal');
  b.pipe([ax,y+leg+.391,z-.241],[ax,y+leg+.45,z-.353],.017,0x242426,'metal');
  b.oval([ax,z-.355],leg+y+.449,.046,.05,.097,0x1c1f20,'solid',[.5,0,0]);
  if(a.camera&&table){
    part(.532,-.018,leg+.063,.334,.034,.405,0xefefde);
    part(.536,.206,leg+.286,.043,.468,.046,aluminium,'metal');
    part(.536,.036,leg+.496,.047,.049,.381,aluminium,'metal');
    part(.536,-.137,leg+.471,.071,.055,.083,black);
  }
  if(a.stand==='both')lectern(parent,b,{appearance:{stand:'stand'}},-x,z);
}

function board(b,kind,x,w,y){
  b.box([x,.083],y,w+.057,1.278,.084,aluminium,'brushed');
  b.box([x,.146],y,w,1.213,.035,/chalk|black/.test(kind)?0x36514a:kind.includes('glass')?0xd7e8e0:paper,kind.includes('glass')?'glass':'solid');
  b.box([x,.157],y-.637,w+.018,.021,.154,aluminium,'metal');
  for(let i=0;i<3;i++)b.box([x+w*.182+i*.16,.191],y-.611,.136,.022,.022,[0xcc3322,black,0x394c7a][i]);
}
function stage(b,plan){
  const {w,grand,stage,height}=plan;
  const depth=stage-.078;
  b.box([0,depth*.5],.256,w-.6,.512,depth,grand?0xffe7bd:0xcfa67d,'oak');
  b.box([0,depth],.475,w-.597,.09,.116,0xe5bc8c,'oak');
  const span=w-(grand?5.57:2.589);
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const y=.128*(4-i);
      b.box([side*(w*.5-.941),depth+.15+i*.273],y*.5,1.154,y,.278,0xb67844,'oak');
    }
    if(grand)continue;
    for(let i=0;i<8;i++){
      b.post([side*(span*.5+.147*i),.85],height*.5,height-.325,.21,i%2===1?0x592824:0x682721,'fabric');
    }
  }
}

export function teaching(group,b,plan,item){
  const {w,d,height,p4,grand,hall}=plan;
  const a=item.appearance||{},raised=hall?.512:0;
  if(raised)stage(b,plan);
  if(grand)return null;
  const sc=Number(item.screens)||1;
  const display=plan.main&&(a.display75||a.display85);
  const cw=Math.min((w-.997)/sc-.184,(a.screen?.[0]||(p4?6.3:hall?6.59:a.display85?1.882:3.477)));
  const ch=Math.min(a.screen?.[1]||cw*(a.display85?.563:.608),height-raised-1.231);
  const low=raised+(p4?.588:plan.main?.screenBase??.886);
  const cy=low+ch*.5;
  const boardInfo=a.boards?.split(' & ').flatMap(v=>Array.from({length:parseInt(v)||1},()=>v))||[];
  if(boardInfo.length&&!display&&!mainBoards(b,plan)){
    const width=Math.min(3.44,(w-1.428)/boardInfo.length);
    for(const [index,type] of boardInfo.entries()){
      board(b,type,(index-(boardInfo.length-1)/2)*width,width-.069,1.56+raised);
    }
  }
  const slides=new T.Group();slides.name='Display surfaces';group.add(slides);
  const flat=new Batch(slides,b.shared);
  for(let k=0;k<sc;k++){
    const x=(k-(sc-1)/2)*(cw+.193);
    const y=cy+ch/2+.094;
    if(display){
      // Wall bracket, touch bezel and stylus tray. The display is also
      // the digital whiteboard in MB100.
      b.box([x,.12],cy,.78,.504,.247,black);
      b.box([x,.254],cy,cw+.074,ch+.07,.046,black);
      b.box([x,.286],low-.055,.64,.025,.09,0x595c60,'brushed');
      for(let i=0;i<2;i++)b.pipe([x-.264+i*.194,low-.039,.302],[x-.128+i*.194,low-.039,.302],.017,i?0x514642:0x99886a);
      b.box([x+cw/2-.104,.284],low-.022,.015,.007,.008,0x9fe2bd,'lamp');
      projectedSlide(slides,x,cy,.282,cw,ch,item);
      continue;
    }
    b.box([x,.257],y,cw+.216,.144,.14,aluminium,'brushed');
    flat.box([x,.259],cy,cw+.09,ch+.093,.046,black);
    flat.box([x,.26],low-.046,cw+.129,.046,.078,black);
    projectedSlide(slides,x,cy,.284,cw,ch,item);
    if(a.display85)continue;
    const z=Math.min(d*.51,cw*1.48+.49);
    const h=height-.451;
    b.post([x,z],h+.22,.486,.047,aluminium,'brushed');
    b.box([x,z],h,.481,.155,.384,0xe2e1de);
    b.box([x+.092,z-.18],h-.037,.22,.036,.053,black);
    b.pipe([x-.135,h,z-.18],[x-.135,h,z-.236],.136,black);
    b.pipe([x-.135,h,z-.234],[x-.135,h,z-.241],.087,0xc5e5ff,'lamp');
  }
  flat.flush();
  if(a.clock)clock(group,b,w*.5-.599,Math.min(2.846,height-.44));
  if(a.stand!=='none'){
    const [x,z]=plan.main?.lectern||[-w*(p4?.302:.243),hall?2.575:1.291];
    lectern(group,b,item,x,z,raised);
  }
  if(display)return null;
  for(const side of [-1,1]){
    const x=side*(w/2-.234);
    b.box([x,.162],height-.65,.246,.553,.279,black);
    b.box([x,.306],height-.65,.226,.519,.02,0x4e5254,'acoustic');
  }
  return boardInfo.length?slides:null;
}

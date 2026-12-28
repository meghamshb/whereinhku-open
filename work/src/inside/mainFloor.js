// Orientation landmarks for the three cutaways. The full-height halls and
// galleries are already in the campus model used for the eye-level walk.
import {Group} from 'three';
import {Batch,add,bounds} from './batch.js';
import {galleryRise,rearHeight} from '../precinct/mainBuilding.js';
import paths from '../precinct/mbPaths.json';
import {hallLeaves} from './heritage.js';
import rooms from '../precinct/mbRooms.json';

const pos=(plan,e,n)=>[plan.gridOrigin[0]-e,n-plan.gridOrigin[1]];
const stone=0xdbc9ae,brass=0xbc985f,wood=0x754634;

// Put the tutorial rooms, lift enclosure, leaf fixtures and wall signs on
// one raised platform. These groups share the parent drawing's materials.
export function raisedGallery(b,above,plan){
  if(plan.id!=='MB_1'&&!plan.galleryRise)return;
  const raised=batch=>{
    const frame=new Group();
    frame.position.y=plan.galleryRise??galleryRise;
    batch.parent.add(frame);
    return new Batch(frame,batch.shared);
  };
  const lower=raised(b),upper=raised(above);
  return {
    batches:[lower,upper,lower.parent],
    contains(outline){
      if(!outline)return false;
      if(plan.galleryRise)return true;
      const {c:[x,y]}=bounds(outline);
      return rearHeight(plan.gridOrigin[0]-x,plan.gridOrigin[1]+y)===galleryRise;
    },
    finish(){lower.flush();upper.flush()}
  };
}

function rearSteps(b,p){
  const lift=galleryRise;
  const [west,east]=[paths.westRise[2][0],paths.eastRise[2][0]];
  b.box(pos(p,(west+east)/2,74.032),lift/2,east-west,lift,10.5,0xc0aa90,'olive');
  b.box(pos(p,38.961,66.839),lift/2,15.811,lift,3.942,stone);
  for(const rise of [paths.westRise,paths.eastRise]){
    const [x,y]=rise[1],step=(rise[2][0]-x)/8;
    for(let i=0;i<8;i++){
      const h=lift*(i+1)/8;
      b.box(pos(p,x+step*(i+.5),y),h/2,Math.abs(step),h,3.38,stone);
      b.box(pos(p,x+step*(i+.09),y),h+.003,.028,.008,3.375,brass,'metal');
    }
    for(const n of [y-1.541,y+1.541]){
      const at=(t,z)=>[p.gridOrigin[0]-x-t*8*step,z+t*lift,n-p.gridOrigin[1]];
      b.pipe(at(0,.89),at(1,.89),.064,wood,'walnut');
      for(let j=0;j<=8;j++)b.pipe(at(j/8,.021),at(j/8,.884),.031,brass,'metal');
    }
  }
  const [[x,y],[end]]=paths.rearRamp.slice(5,7);
  const start=pos(p,x,y),finish=pos(p,end,y);
  b.deck([start[0],0,start[1]],[finish[0],lift,finish[1]],1.694,.184,0xb8afa3);
  b.box(pos(p,(49.037+end)/2,y),lift/2,end-49.037,lift,1.693,stone);
  for(const side of [-1,1]){
    const z=start[1]+side*.792;
    b.pipe([start[0],.971,z],[finish[0],lift+.971,z],.053,wood,'walnut');
    for(let i=0;i<=8;i++){
      const t=i/8;
      b.post([start[0]*(1-t)+t*finish[0],z],lift*t+.477,.969,.036,brass,'metal');
    }
  }
}

// The height difference is between the front galleries. The short rise to
// the tutorial rooms is outside the auditorium. Keep both views of the
// stage on the same datum as the 1/F parquet in mb_hall.py.
export const hallDepth=rooms.front2.z-rooms.hall.z;

function lokeYew(b,p){
  const upper=p.id==='MB_2',base=upper?-hallDepth:0;
  const at=(x,n)=>pos(p,38.961-x,n);
  const front=rooms.hall.wall-26.2;
  const dark=0x4d2a21;
  if(upper){
    const lip=111.787,end=119.928;
    b.box(at(0,(end+lip)/2),-.375,15.575,.75,end-lip,wood,'walnut');
    b.box(at(0,lip),.297,15.475,1.783,.221,dark,'walnut');
    b.box(at(0,lip),1.182,15.539,.119,.367,brass,'metal');
    for(let j=0;j<6;j++){
      const n=lip+1.675+j*.917,h=.178*(j+1);
      b.box(at(0,n),h/2,10.48,h,.918,wood,'walnut');
      for(const side of [-1,1])for(let k=0;k<8;k++){
        const x=side*(.818+k*.531);
        b.box(at(x,n),h+.227,.414,.45,.339,dark,'walnut');
        b.box(at(x,n),h+.441,.464,.105,.403,0xa36570,'fabric');
        b.box(at(x,n+.221),h+.518,.448,.76,.088,0x985f6b,'fabric');
      }
    }
    b.box(at(0,end-.091),1.335,15.58,2.67,.181,wood,'walnut');
    b.box(at(0,96.47),base-.139,15.575,.278,38.14,0xdfba93,'oak');
    b.box(at(0,77.524),base+3.931,15.58,7.862,.248,stone);
    b.box(at(0,rooms.hall.wall),base+2.249,15.58,4.498,.231,wood,'walnut');
    for(const side of [-1,1])b.box(at(7.607*side,98.664),base+3.928,.376,7.856,42.528,0xffedd6);
    const q=at(0,120.516);
    b.box(q,.648,.59,1.283,.59,wood,'walnut');
    b.box(q,.855,.271,.167,.599,brass,'metal');
    b.oval(q,1.431,.451,.324,.307,0x523e2a,'metal');
    b.oval(q,1.693,.276,.351,.253,0x523e2a,'metal');
  }
  // Keep cut faces below the sawn-off walls on each drawing.
  const height=upper?7.82:2.625;
  b.box(at(0,front-3.348),base+.498,11.941,.939,6.692,0xb8794e,'oak');
  b.box(at(0,front),base+.901,11.99,.123,.247,wood,'walnut');
  const drape=(x,n,w,t,count)=>{
    for(let i=0;i<count;i++){
      const u=x+((i+.5)/count-.5)*w;
      b.box(at(u,n+.067*Math.cos(i*2.5)),base+(t+.967)/2,w/count+.006,t-.967,.156,
        [0xe9bd9c,0xd99f71,0xb57d51,0xf1c79e][i%4],'fabric');
    }
  };
  drape(0,front-5.5,8.474,Math.min(height,6.99),48);
  if(upper){
    b.box(at(0,front-2.246),1.338,8.376,2.158,.257,0xd1a068,'fabric');
    b.box(at(0,front-1.713),2.459,9.17,.244,.699,stone);
  }
  for(const side of [-1,1]){
    b.box(at(5.094*side,front-1.713),base+height/2,1.794,height,.668,stone);
    drape(3.887*side,front-2.66,.67,Math.min(height,6.482),5);
    for(let i=0;i<6;i++){
      const h=.161*(i+1);
      b.box(at(6.713*side,front+.162-i*.353),base+h/2,1.467,h,.36,0x85272b,'fabric');
    }
    for(let j=0;j<=8;j++){
      const n=87.515+j*4.018;
      if(!upper&&n>rooms.hall.wall)break;
      b.box(at(7.068*side,n),base+height/2,.732,height,.545,0xf1e5cb);
      for(const h of [.236,height-.238])b.box(at(7.054*side,n),base+h,.789,.175,.733,stone);
      if(j===8)continue;
      const centre=n+2.009;
      if(upper){
        const y=base+7.016;
        b.oval(at(7.361*side,centre),y,.191,1.386,1.386,dark);
        b.oval(at(7.268*side,centre),y,.089,1.087,1.087,0x728983);
        b.box(at(7.211*side,centre),y,.031,1.059,.05,dark);
        b.box(at(7.211*side,centre),y,.031,.05,1.059,dark);
      }
      if(j===7)continue;
      const exit=j===1||j===6,h=Math.min(height,6.211);
      b.box(at(7.319*side,centre),base+.79,.215,1.58,3.541,wood,'walnut');
      b.box(at(7.205*side,centre),base+h/2,.182,h,2.011,dark,'walnut');
      for(const k of [-1,1]){
        b.box(at(7.105*side,centre+.469*k),base+h/2,.061,h-.123,.848,exit?0x603123:wood,'walnut');
        if(exit)b.box(at(7.043*side,centre+.104*k),base+1.354,.098,.422,.051,brass,'metal');
      }
    }
  }
}

function vestibule(b,p){
  const n=119.795;
  const [[,width],...sides]=rooms.hall.rooms.LYH;
  // The cutaway starts with the central doors open. The two side
  // entrances to the hall are reached from inside this vestibule.
  for(const [e,w] of sides){
    const s=Math.sign(e-38.961);
    hallLeaves((u,y,v,a,h,d,c,m)=>b.box(pos(p,e+u,n+v),y,a,h,d,c,m),w,false);
    const a=38.961+s*width/2,end=e-s*w/2,x=(a+end)/2;
    b.box(pos(p,x,n),1.298,Math.abs(a-end),2.596,.274,0xe8d5bb);
    b.box(pos(p,x,n+.184),1.529,1.658,1.304,.102,wood,'walnut');
    b.box(pos(p,x,n+.251),1.524,1.544,1.173,.033,0x1c4539);
    b.box(pos(p,x,n-.189),1.433,1.697,1.721,.152,wood,'walnut');
    for(let i=0;i<10;i++)b.box(pos(p,x,n-.272),.796+i*.136,1.09,.023,.015,brass,'metal');
    b.box(pos(p,38.961+6.524*s,n),1.298,.634,2.596,.274,0xe8d5bb);
    b.box(pos(p,38.961+s*width/2,n-.54),1.142,.151,2.277,width/2,wood,'walnut');
  }
  b.box(pos(p,38.961,n),2.454,width+.231,.283,.285,wood,'walnut');
}

export function mainLanding(b,plan){
  if(plan.id==='MB_G')return;
  if(plan.id==='MB_1'){
    rearSteps(b,plan);
    vestibule(b,plan);
  }
  lokeYew(b,plan);
  const lo=119.838-plan.gridOrigin[1],hi=122.598-plan.gridOrigin[1];
  b.plate([[-7.87,lo],[7.87,lo],[7.87,hi],[-7.87,hi]],.006,0xffffff,'heritage');
  for(const y of [lo,hi]){
    b.box([0,y],.012,15.74,.014,.056,wood);
    b.box([0,y+.062],.011,15.74,.012,.044,0xebba69);
  }
}

export function fountainCourt(b,p,hole){
  const {c}=bounds(hole);
  if(c[1]>0)return false;
  b.plate(hole,-.426,0xe5d3b8,'paving');
  const centre=c[0]<0?pos(p,54.376,87.224):pos(p,23.42,87.299);
  const at=(angle,r)=>add(centre,[Math.sin(angle),Math.cos(angle)],r);
  b.post(centre,-.325,.202,4.81,stone);
  b.post(centre,-.217,.026,4.41,0x57968e);
  for(let j=0;j<32;j++){
    const angle=j*Math.PI/16,n=[Math.sin(angle),Math.cos(angle)];
    b.box(at(angle,2.31),-.209,.458,.161,.204,j%3?0xe4d8c1:stone,'solid',n);
    if(j%4)continue;
    const stream=t=>{
      const [x,z]=at(angle,1.925-1.124*t);
      return [x,-.135+t*(1-t)*1.894,z];
    };
    for(let i=1;i<=6;i++)b.pipe(stream((i-1)/6),stream(i/6),.039,0xafd4d6);
  }
  b.post(centre,-.007,.415,.187,0x6d6646,'metal');
  b.oval(centre,.202,.215,.342,.215,0x97d2dc);
  return true;
}

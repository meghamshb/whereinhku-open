// HKU Giving's empty-theatre photograph shows the coved ceiling,
// flanking displays, warm panels and offset aisles. The 2/F plan fixes
// the envelope. Vertical dimensions and AV placement are fitted.
import * as T from 'three';
import {add,along,edges,inRing,Batch} from './batch.js';
import {roomWalls} from './roomWalls.js';
import {venueTiers} from './venueTiers.js';
import {projection} from './leTeaching.js';
import {projectedSlide} from './teaching.js';
import {sign} from './fixtures.js';

const honey=0xe5ae74,pale=0xeac497,tobacco=0x985635,brass=0xcaa261;
const fabric=0x695951,bone=0xfff2df,black=0x242225,steel=0xb8aea2;

function walls(b,plan){
  const {height:h,venue:v,maxTier}=plan;
  roomWalls(b,plan,(part,p,n,w,edge)=>{
    // The rear vestibules are inset into the two ends of the booth.
    // A door on the stage-right wall serves the side passage only.
    const side=edge<3||edge>=6&&edge<=10;
    const count=Math.max(1,Math.round(w/(side?2.265:1.14)));
    const pitch=w/count;
    for(let j=0;j<count;j++){
      const x=(j+.5)*pitch-w/2;
      for(let k=0;k<5;k++)
        part(x,(k+.5)*h/5,.027,pitch-.008,h/5-.008,.046,j%2?honey:pale,'walnut');
      if(!side||pitch<1.01)continue;
      const wide=pitch-.463;
      const panelHeight=h-1.319;
      part(x,panelHeight/2+.53,.063,wide,panelHeight,.041,fabric,'acoustic');
      part(x,panelHeight/2+.53,.087,wide-.038,.007,.012,0x584a42);
      if(edge===7&&j===0){
        part(x,1.211,.102,1.074,2.422,.053,0x48261b);
        part(x,1.182,.128,.984,2.344,.039,tobacco,'walnut');
        part(x+.387,1.062,.152,.027,.321,.021,steel,'brushed');
        const u=x+wide/2+.121,y=2.618;
        const pos=along(p,n,u);
        const [a,c]=add(pos,n,.066),[e,f]=add(pos,n,.095);
        b.pipe([a,y,c],[e,y,f],.339,brass);
        sign(b.parent,add(pos,n,.101),n,y,.328,.328,(ctx,width,height)=>{
          ctx.translate(width/2,height/2);
          ctx.fillStyle='#fff9e9';ctx.beginPath();ctx.arc(0,0,width*.48,0,Math.PI*2);ctx.fill();
          ctx.fillStyle='#41372e';
          for(let i=0;i<12;i++){ctx.fillRect(-1,-height*.418,2,height*.065);ctx.rotate(Math.PI/6)}
          ctx.fillRect(-1,-height*.31,2,height*.307);ctx.rotate(2.12);ctx.fillRect(-2,-height*.212,4,height*.212);
        },1);
      }
    }
    part(0,h-.655,.084,w,.079,.097,0xffe6b8,'lamp');
  });
  const booth=v.obstacles.find(o=>o.booth);
  const z=booth.face;
  const width=booth.w,height=h-maxTier;
  b.box([0,z+.766],maxTier+height/2,width,height,1.532,tobacco,'walnut');
  for(let i=-2;i<=2;i++){
    const x=i*(width/5);
    b.box([x,z-.017],maxTier+height*.446,width/5-.016,height*.864,.041,0x785440,'walnut');
    b.box([x,z-.043],maxTier+1.723,width/5-.091,1.057,.028,black);
    b.box([x,z-.063],maxTier+1.723,width/5-.132,.973,.016,0x344042,'glass');
  }
  b.box([0,z-.074],maxTier+1.181,width,.039,.118,steel,'brushed');
}

function ceiling(b,{height:h,venue:v}){
  b.plate(v.outline,h,bone,'plaster');
  // Each suspended band follows the fan. Find both ends on the actual
  // taper of the floor, including where the two rear vestibules return.
  const arc=q=>{
    const point=x=>[x,q-.013*x*x];
    const end=sign=>{
      let a=0,z=10;
      for(let i=0;i<15;i++){
        const x=(a+z)*.5;
        if(inRing(point(x*sign),v.outline))a=x;else z=x;
      }
      return sign*(a-.103);
    };
    const l=end(-1),r=end(1);
    return Array.from({length:25},(_,i)=>point(l+(r-l)*i/24));
  };
  for(let i=0;i<9;i++){
    const q=1.525+i*1.901,y=h-1.286+i*.113;
    const front=arc(q),back=arc(q+1.757);
    b.plate([...front,...back.slice().reverse()],y,bone,'plaster');
    edges(front,(a,c)=>b.strip(a,c,y+.092,.186,.024,pale,'labPaint'),false);
    edges(back,(a,c)=>{
      b.strip(a,c,y+.064,.128,.048,0xffefcf,'lamp');
      b.strip(a,c,y+.023,.046,.079,pale);
    },false);
    const row=arc(q+.918);
    for(let k=2;k<24;k+=2){
      const p=row[k];
      if(Math.abs(p[0])<.36&&Math.abs(p[1]-6.19)<.84)continue;
      b.post(p,y-.012,.049,.21,0x967e69,'metal');
      b.post(p,y-.039,.011,.145,0xfff8ea,'lamp');
      if(k%6===0){
        const slot=[p[0]+.408,p[1]];
        b.post(slot,y-.012,.027,.285,0xbfa88e,'metal');
        b.post(slot,y-.027,.014,.243,0xa08c75,'acoustic');
      }
    }
  }
}

function rostrum(b,{venue:v}){
  const {deck,height}=v.platform;
  b.plate(deck,height,0xe8c294,'planks');
  edges(deck,(a,c)=>{
    b.strip(a,c,height/2,height,.028,0x9b633d,'walnut');
    b.strip(a,c,height-.008,.019,.061,brass,'brushed');
  });
  const [x,z]=v.lectern;
  const part=(dx,y,dz,w,t,d,col,key='walnut')=>b.box([x+dx,z+dz],y+height,w,t,d,col,key);
  part(0,.513,0,.856,1.02,.563,0x843c25);
  part(0,.06,0,.917,.12,.589,0x642b1c);
  part(0,1.035,0,.931,.085,.614,tobacco);
  for(let i=-8;i<=8;i++)part(.047*i,.36,.294,.025,.539,.031,0xa65334);
  part(0,.712,.294,.856,.017,.026,brass,'brushed');
  part(0,1.163,-.139,.078,.264,.068,black,'metal');
  part(0,1.334,-.124,.537,.33,.055,black);
  part(0,1.334,-.161,.504,.293,.013,0x414549,'glass');
  for(const side of [-1,1]){
    b.pipe([x+side*.355,1.245,z],[x+side*.26,1.564,z-.224],.014,black);
    b.oval([x+side*.26,z-.224],1.564,.041,.046,.074,black);
  }
}

function front(group,b,plan,item){
  const {height:h}=plan;
  const width=11.142;
  b.box([0,.707],h/2,width,h,.107,0x986e47,'walnut');
  for(let i=-4;i<=4;i++){
    for(let j=0;j<5;j++)
      b.box([i*width/9,.782],(j+.5)*1.064,width/9-.011,1.055,.048,honey,'walnut');
  }
  for(const y of [1.054,2.129,3.193,4.254])
    b.box([0,.818],y,width,.015,.018,0xe7dbb8,'brushed');
  for(const s of [-1,1]){
    const u=s*3.532;
    b.box([u,.889],2.671,2.277,1.322,.127,black);
    b.box([u,.958],2.671,2.189,1.232,.024,0x34383b,'glass');
    b.box([u,.976],2.046,.064,.009,.012,0x86aeb5,'lamp');
    const x=s*5.159;
    for(const side of [-1,1])b.post([x+.149*side,1.103],4.229,1.843,.027,black,'metal');
    for(let j=0;j<5;j++){
      const z=1.12-.024*(j-1.19)**2,y=3.37-.228*j;
      b.box([x,z],y,.459,.216,.322,black);
      b.box([x,z+.168],y,.413,.194,.018,0x32302d,'acoustic');
    }
  }
  const [w,t]=plan.venue.screen,cy=2.878;
  b.box([0,.942],cy+t/2+.083,w+.124,.134,.222,bone,'metal');
  b.post([0,6.19],4.818,1.042,.053,bone,'metal');
  projection(b,0,4.319,6.19);
  const slides=new T.Group();group.add(slides);
  slides.name='Projection · '+item.code;
  const roller=new Batch(slides,b.shared);
  roller.box([0,.967],cy,w+.094,t+.081,.034,black);
  roller.box([0,.982],cy-t/2-.063,w+.127,.041,.052,black);
  roller.flush();
  projectedSlide(slides,0,cy,.996,w,t,item);
  return slides;
}

export function wongTheatre(group,b,plan,item){
  venueTiers(b,plan);
  walls(b,plan);
  ceiling(b,plan);
  rostrum(b,plan);
  return front(group,b,plan,item);
}

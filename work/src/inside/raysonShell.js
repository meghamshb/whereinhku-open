// Local +z runs up the rake towards the glazed foyer. The fittings here
// follow the TELI views from the stage, both aisles and the back wall.
import {Group,Matrix4,PlaneGeometry} from 'three';
import {Batch,edges} from './batch.js';
import {sign} from './fixtures.js';
import {exitHead} from './leClassroom.js';
import {lectern,projectedSlide} from './teaching.js';
import {projection} from './leTeaching.js';
import {venueTiers} from './venueTiers.js';

const black=0x242123,trim=0x69615c,aluminium=0xc4c1b8;
const maple=0xc48a4a,ochre=0xb17a3d,warm=0xffeed4;

function doubleDoors(b,x,z,y,side,width){
  const part=(u,h,depth,w,t,d,col,key)=>
    b.box([x+u,z+depth*side],y+h,w,t,d,col,key);
  part(0,1.131,.021,width+.143,2.272,.124,0x533421,'walnut');
  part(0,2.192,.113,width,.067,.092,0x805130,'walnut');
  for(const s of [-1,1]){
    part(s*width*.25,1.081,.081,width/2-.013,2.145,.086,maple,'oak');
    part(s*width*.5,1.091,.127,.052,2.221,.133,ochre,'oak');
    part(s*width*.25,.023,.127,width/2-.01,.027,.023,aluminium,'metal');
    if(side===1){
      // On the stage side both leaves have full-height steel push
      // plates. Only the foyer doors have the projecting pulls.
      part(s*.109,1.081,.13,.202,2.094,.015,aluminium,'brushed');
      continue;
    }
    const at=x+s*.122;
    for(const h of [.711,1.873])
      b.pipe([at,y+h,z+.112*side],[at,y+h,z+.214*side],.026,aluminium,'brushed');
    b.post([at,z+.214*side],y+1.292,1.184,.039,aluminium,'brushed');
  }
  part(0,.013,.154,width,.024,.19,aluminium,'brushed');
  exitHead(b.parent,b,[x,z],[0,side],y+2.421);
}

function rear(b,{w,d,height:h,maxTier:y,venue:v}){
  b.box([0,d+.069],h/2,w,h,.139,0x766856);
  b.box([0,d-.02],y+.493,w,.986,.039,0xd9d6d1,'plaster');
  for(let k=0;k<4;k++)for(let j=0;j<8;j++){
    const x=(j-3.5)*w/8;
    b.box([x,d-.019],y+.99+(k+.5)*.879,w/8-.009,.868,.043,
      [0xb8afa7,0xbfb6ac,0xc7baac,0xbeb7b0][k],'acoustic');
  }
  for(const offset of [.083,.992,2.78])
    b.box([0,d-.045],y+offset,w,offset<1?.106:.053,.047,offset<.1?maple:trim,'walnut');
  for(const {at:[x],w:width} of v.doors)doubleDoors(b,x,d-.067,y,-1,width);
  // The projection aperture and the smaller view slots flank the doors.
  for(const [x,h,width,height] of [[0,2.958,3.68,.45],[-2.493,1.238,1.135,.553],[-5.969,1.238,.953,.482]]){
    b.box([x,d-.079],y+h,width+.093,height+.083,.059,trim,'walnut');
    b.box([x,d-.116],y+h,width,height,.015,0x1f2325,'glass');
    b.box([x,d-.152],y+h-height*.5,width,.029,.154,0xc38a51,'oak');
  }
  for(const {at:[x]} of v.doors){
    const s=Math.sign(x);
    b.pipe([x+s*.919,y+2.422,d-.067],[x+s*.919,y+2.422,d-.161],.118,0x973630,'metal');
    b.box([x+s*.919,d-.119],y+1.246,.112,.126,.089,0x9e382e);
  }
}

function wallClock(b,x,z){
  const y=3.091;
  b.pipe([x,y,z],[x+.082,y,z],.363,0xb19660,'metal');
  sign(b.parent,[x+.085,z],[1,0],y,.346,.346,(c,w,t)=>{
    c.translate(w/2,t/2);c.fillStyle='#e9ddb8';c.beginPath();c.arc(0,0,w*.49,0,2*Math.PI);c.fill();
    c.fillStyle='#483725';
    for(let i=0;i<12;i++){c.fillRect(-2,-.446*t,4,t*.079);c.rotate(Math.PI/6)}
    c.rotate(-Math.PI/3);c.fillRect(-3,-.287*t,6,.297*t);
    c.rotate(Math.PI*.75);c.fillRect(-2,-.381*t,4,.382*t);
  },1);
}

function wings(b,{w,d,height:h}){
  for(const s of [-1,1]){
    const side=s*w/2,n=[-s,0];
    const panel=(z,y,t,width,height,depth,c,m)=>
      b.box([side-s*t,z],y,width,height,depth,c,m,n);
    panel(d/2,h/2,-.084,d,h,.171,0xe0d9d2,'plaster');
    for(const y of [1.357,2.873,4.539])
      panel(4.04,y,.008,8.08,.049,.029,ochre,'walnut');
    // Full-height honey-coloured reflectors with a cut-back lower row
    // over the last banks. The channels between panels remain visible.
    for(let i=0;i<10;i++){
      const z=8.06+(i+.5)*1.087,base=i<5?0:2.828;
      panel(z,(h+base)/2,.054,1.087,h-base,.103,0x705033,'walnut');
      panel(z,(h+base)/2,.124,1.072,h-base,.067,i%3?maple:0xc99050,'oak');
    }
    for(const y of [1.76,5.59]){
      panel(5.804,y,.058,1.216,.693,.08,black,'metal');
      for(let j=-6;j<=6;j++)panel(5.804,y+j*.05,.118,1.171,.019,.04,trim,'metal');
    }
    // The side lighting rails and four individual stage lights.
    for(const dz of [-.53,.53]){
      const z=5.804+dz;
      b.pipe([side-s*.13,2.666,z],[side-s*.13,4.531,z],.041,black,'metal');
      for(const y of [3.008,4.093]){
        panel(z,y,.23,.063,.049,.286,black,'metal');
        const a=[side-s*.337,y+.07,z+.184],p=[side-s*.49,y-.071,z-.163];
        b.pipe(a,p,.166,black,'metal');
        b.pipe(p,[p[0]-s*.014,p[1]-.011,p[2]-.034],.119,0x58616a,'glass');
      }
    }
    if(s===-1)wallClock(b,side+.063,3.984);
  }
}

// The heavy dark curtain gathers at the deck. A continuous pleated
// surface keeps the highlights joined as the viewer crosses an aisle.
function curtain(b,top){
  const width=9.954,height=4.302;
  const cloth=new PlaneGeometry(width,height,28*8,7);
  const {position,uv}=cloth.attributes;
  for(let i=0;i<position.count;i++){
    const u=uv.getX(i),v=uv.getY(i),hem=(1-v)**6;
    const fold=28*2*Math.PI*u+.43*Math.sin(35*u)+hem*1.36*Math.sin(21*u);
    const z=.24+(.082+.043*hem)*Math.cos(fold)+.021*Math.cos(2*fold)+.054*hem;
    position.setZ(i,z);
    uv.setXY(i,u*width/1.3,v*height/1.3);
  }
  cloth.computeVertexNormals();
  b.emit('fabric',cloth,new Matrix4().makeTranslation(0,top+height/2,0),0x392d32);
  cloth.dispose();
}

function stage(b,{w,height:h,venue:v},item){
  const {deck,steps,height:top,front,apron}=v.platform;
  b.box([0,-.064],h/2,w,h,.129,0x875332,'oak');
  b.plate(deck,top,0xd6a36d,'oak');
  edges(deck,(a,c)=>b.strip(a,c,top/2,top,.018,0xae7748,'oak'));
  for(const {x,z,w,d,h} of steps){
    b.box([x,z],h/2,w,h,d,0xa4907f,'vinyl');
    b.box([x,z+d/2],h,w,.023,.037,aluminium,'brushed');
  }
  for(let i=0;i<8;i++)b.box([0,front+.008],.031+.044*i,apron*2,.021,.019,0x8a572c,'walnut');
  for(const s of [-1,1]){
    doubleDoors(b,s*6.387,.042,top,1,1.389);
    b.box([s*5.096,.191],h/2,.262,h,.318,ochre,'oak');
  }
  curtain(b,top);
  b.box([0,.242],4.788,10.23,.193,.322,0x673e2b,'walnut');
  lectern(b.parent,b,item,...v.lectern,top);
  b.box([-2.01,2.36],top+.369,1.816,.738,.627,0xbd8248,'oak');
  b.box([-2.01,2.36],top+.755,1.849,.042,.668,0xdca268,'oak');
  b.box([-2.01,2.685],top+.114,1.795,.159,.014,ochre,'walnut');
  // Moveable board with feet to the right of the curtain.
  b.box([5.69,1.223],top+1.462,2.571,1.308,.092,0x9d978b,'brushed');
  b.box([5.69,1.279],top+1.462,2.492,1.224,.027,0xeceae5,'labPaint');
  for(const x of [4.439,6.941]){
    b.post([x,1.219],top+.537,.965,.049,aluminium,'brushed');
    b.box([x,1.219],top+.093,.064,.043,.597,aluminium,'metal');
    for(const z of [.967,1.469])b.oval([x,z],top+.051,.062,.094,.094,black);
  }
}

function projectionRig(b,item,h){
  const slides=new Group();
  slides.name='Projection · '+item.code;
  b.parent.add(slides);
  const single=new Group();
  single.name='RHT · centre roller';
  const active=new Batch(slides,b.shared),middle=new Batch(single,b.shared);
  for(const [x,z] of [[0,7.586],[-3.02,12.727],[3.02,12.727]]){
    b.post([x,z],h-.306,.61,.049,black,'metal');
    projection(b,x,h-.688,z,x===0,x===0?middle:active);
  }
  // ITS RHT-2 shows the larger centre roller in front of both smaller
  // ones. Leave it stowed in dual mode so neither image is occluded.
  const soffit=h-.647-1.269/2,offset=2.02,depth=.57,width=3.6,height=2.3;
  function housing(x,z,width){
    b.box([x,z],soffit+.005,width+.121,.084,.178,0xd9d2c5,'metal');
    b.box([x,z],soffit-.043,width+.041,.016,.113,black,'metal');
    b.box([x,z],soffit-.058,width,.024,.043,aluminium,'metal');
  }
  function roller(screens,x,z,y,w,h){
    housing(x,z,w);
    const high=soffit-.065,low=y-h/2-.047;
    screens.box([x,z],(low+high)/2,w+.1,high-low,.034,black,'metal');
    screens.box([x,z],low-.018,w+.136,.042,.052,trim,'metal');
  }
  const centre=3.42;
  for(const x of [-offset,offset])roller(active,x,depth,centre,width,height);
  active.flush(true);
  const left=projectedSlide(slides,-offset,centre,depth+.026,width,height,item);
  const right=left.clone();
  right.position.x=-left.position.x;
  slides.add(right);
  // HKU's single 4.80 × 3.20 m surface has the same top sightline.
  // Switch the active projector lens together with the hanging fabric.
  const mid=centre-(3.2-height)/2;
  roller(middle,0,1.21,mid,4.8,3.2);
  middle.flush(true);
  projectedSlide(single,0,mid,1.236,4.8,3.2,item);
  single.visible=false;
  slides.add(single);
  slides.userData.selectScreen=mode=>{
    for(const part of slides.children)part.visible=(part===single)===(mode==='centre');
  };
  return slides;
}

// Flown arrays at the two ends of the stage lighting rail, RHT-1 and
// RHT-3. The lower cabinets aim down towards the front seats.
function speakers(b,x,h){
  for(const s of [-1,1])
    b.post([x+s*.287,4.97],h-.157,.314,.046,black,'metal');
  for(let j=0;j<3;j++){
    const y=h-.497-.372*j,z=5.038-.043*j*j,pitch=.036+.139*j;
    const at=d=>[x,y-d*Math.sin(pitch),z+d*Math.cos(pitch)];
    b.deck(at(-.301),at(.286),.771,.383,0x202024,'metal');
    b.deck(at(.286),at(.303),.739,.358,0x29272a,'acoustic');
  }
}

function rig(b,{w,d,height:h},item){
  b.box([0,d/2],h+.047,w,.102,d,black,'plaster');
  b.box([0,2.148],h-.647,w,1.269,4.296,0xeee4d8,'plaster');
  for(const side of [-1,1])speakers(b,side*6.86,h);
  for(let j=0;j<2;j++)for(let i=-5;i<=5;i++){
    const p=[i*1.282,.867+j*2.445];
    b.post(p,h-1.311,.061,.143,0x81756e,'metal');
    b.post(p,h-1.343,.015,.111,warm,'lamp');
  }
  for(let j=0;j<9;j++){
    const z=5.185+j*1.871;
    b.box([0,z],h-.103,w,.119,.444,0x1a191b,'metal');
    for(let i=-5;i<=5;i++){
      const x=i*1.422;
      b.box([x,z],h-.161,1.157,.06,.214,trim,'metal');
      if(j<8)b.box([x,z],h-.197,1.114,.019,.148,0xfff7ec,'lamp');
      b.post([x+.671,z],h-.186,.053,.141,trim,'metal');
      b.post([x+.671,z],h-.217,.016,.096,warm,'lamp');
    }
  }
  for(let i=-3;i<=3;i++){
    const x=i*1.367;
    b.post([x,4.553],h-.289,.577,.06,black,'metal');
    b.pipe([x,h-.571,4.641],[x,h-.843,4.273],.227,black,'metal');
  }
  return projectionRig(b,item,h);
}

export function raysonShell(b,plan,item){
  venueTiers(b,plan);
  stage(b,plan,item);
  wings(b,plan);
  rear(b,plan);
  return rig(b,plan,item);
}

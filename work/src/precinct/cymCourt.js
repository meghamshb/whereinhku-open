import {Color,Group,MeshStandardMaterial,DoubleSide} from 'three';
import {sign} from '../inside/fixtures.js';
import {Batch} from '../inside/batch.js';
import {advanceCym,flushCym} from './cymPorch.js';
import {grid,gridYaw} from './grid.js';
import {terrace,landing,plaza,foot,east,north,rise,run,seats,posts,postLine} from './cymCourtPlan.js';

// HKU TELI MC_CYMAC_68–70 and MC_CYMF_03–04. Dimensions match the
// existing stair and planter edges. Do not cut a route through the wall.
const enamel=0xb73526,stone=0xd4c2ab,cream=0xede4cd,metal=0x70675c;
function rail(b,a,c,h){
  const d=Math.hypot(a[0]-c[0],a[1]-c[1]),count=Math.ceil(d/1.47);
  b.strip(a,c,h+.235,.49,.186,0xa07862,'facing');
  b.strip(a,c,h+.494,.038,.204,stone);
  for(let i=0;i<=count;i++){
    const p=a.map((x,j)=>x+(c[j]-x)*i/count);
    b.post(p,h+.72,.461,.049,enamel,'metal');
    b.post(p,h+.526,.032,.083,metal,'metal');
  }
  for(const level of [.578,.74,.953]){
    b.pipe([a[0],h+level,a[1]],[c[0],h+level,c[1]],level>.9?.066:.036,enamel,'metal');
  }
}
function redSteps(b){
  const point=(u,v,y)=>[foot[0]+u*east-v*north,y,-foot[1]-u*north-v*east];
  const pitch=run/16,step=rise/16;
  for(let i=0;i<16;i++){
    const u=i*pitch,h=terrace+(i+.5)*step;
    // Flush pink treads and the pale outer nosing on each existing step.
    b.deck(point(u,0,h),point(u+pitch,0,h),2.25,.033,0xf2e5d0,'mosaic');
    // The existing riser reaches 0.85 mm in front of the nominal step.
    b.deck(point(u-.005,0,h-.074),point(u+.015,0,h-.074),2.232,.169,0xedd1bb,'facing');
    b.deck(point(u-.008,0,h+.01),point(u+.046,0,h+.01),2.23,.026,0xfff6e6);
    for(const j of [.057,.075])b.deck(point(u+j,0,h+.017),point(u+j+.006,0,h+.017),2.22,.005,0x948879);
  }
  for(const side of [-1,1]){
    // Retain the release's three enamel tubes. Carry the low cheeks
    // under them in the same plane as the sloped structural deck.
    const v=side*1.191;
    b.deck(point(0,v,terrace+.064),point(run,v,landing+.064),.212,.675,0x926f59,'facing');
    b.deck(point(0,v,terrace+.49),point(run,v,landing+.49),.231,.042,0xc6ae91);
    const n=-17.86+v;
    rail(b,[214.61,-n],[217.76,-n],landing);
  }
  // Paving sits over the exact seam between the precinct slab and the
  // older model. Their two surfaces differ by about one millimetre.
  b.box([216.237,17.76],landing-.027,3.323,.091,2.692,0xfff0dc,'mosaic');
  rail(b,[217.76,16.669],[217.76,19.051],landing);
}
function apron(b){
  // The walking strip towards Physics runs south of the stair. Close the
  // wedge behind the lower flight without changing the canteen turn.
  b.box([212.86,20.27],terrace-.145,6.48,.34,2.874,0xe7ddcc,'paving');
  b.box([209.97,18.205],terrace-.061,1.763,.192,3.29,0xfff0df,'mosaic');
  b.box([209.291,19.058],terrace-.061,1.764,.184,1.873,0xfff1dc,'mosaic');
  rail(b,[209.12,16.75],[210.83,16.881],terrace);
  for(let col=0;col<4;col++)for(let row=0;row<23;row++){
    b.post([210.317+.071*col,17.294+.07*row],terrace+.041,.015,.037,0xafa486,'metal');
  }
  // A separate line of raised guides continues under the cover. It does
  // not cross the turning space at the foot of the stairs.
  for(let i=0;i<4;i++)b.strip([208.19,21.367+.066*i],[216.04,21.367+.066*i],terrace+.033,.014,.025,0xbbb39d,'metal');
  for(const e of posts){
    const p=[e,-postLine];
    b.post(p,terrace+1.555,3.091,.474,cream);
    b.post(p,terrace+.104,.173,.558,stone,'facing');
    b.post(p,terrace+.198,.026,.508,metal);
    b.post(p,terrace+2.947,.214,.526,0xcfc6b4);
  }
  b.box([211.521,20.17],terrace+2.982,10.202,.236,.391,0xc0b9a8);
  for(let e=206.87;e<216.46;e+=.883){
    b.box([e,21.553],terrace+2.958,.179,.274,3.03,0xcac4b0);
  }
}
function frontage(b){
  // Clear and coloured panels in deep frames. The recess is behind the
  // strong blue, green and amber films seen from the red stair turn.
  const start=206.412,end=216.617,pitch=(end-start)/10,mid=(start+end)/2;
  const tint=[0x45925d,0x11637b,0xaa7424,0xac792e,0x2c7d4b,0x989a82,0x046289,0x479421,0xb8c397,0xe19c29];
  b.box([mid,23.187],terrace+1.41,end-start,2.82,.073,0x878b7a);
  b.box([206.424,24.274],terrace+1.415,.088,2.83,2.454,cream,'facing');
  b.box([mid,22.817],terrace+2.74,end-start,.409,.697,0x393d3c);
  for(let i=0;i<10;i++){
    const e=start+pitch*(i+.5);
    b.box([e,23.079],terrace+1.307,pitch-.012,2.492,.029,0xa4b8b6,'window');
    // Narrow gaps and diagonal changes of film on the stair-side leaves.
    const lo=e-pitch/2+.007,hi=e+pitch/2-.007;
    const section=(a,c,r,s,ink)=>{
      const g=b.group('film'),j=g.v.length/3,colour=new Color(ink);
      for(const [x,h] of [[lo,a],[lo,r],[hi,s],[hi,c]]){
        g.v.push(x,terrace+h,23.051);g.n.push(0,0,-1);
        g.c.push(colour.r,colour.g,colour.b);g.uv.push(0,0);
      }
      g.i.push(j,j+1,j+2,j,j+2,j+3);
    };
    const cut=[1.72,1.35,.96,.58,.25],l=cut[i-5],r=cut[i-4];
    if(i>=5&&i<9){
      section(.054,.054,l,r,tint[i+1]);section(l,r,2.557,2.557,tint[i]);
    }else section(.054,.054,2.557,2.557,tint[i]);
  }
  for(let i=0;i<=10;i++){
    b.box([start+pitch*i,23.057],terrace+1.309,.012,2.5,.028,metal,'metal');
  }
  for(const seam of [4,7]){
    const x=start+pitch*seam;
    for(const side of [-1,1]){
      const at=x+.059*side;
      b.post([at,22.947],terrace+1.21,1.27,.028,0xddd8ca,'brushed');
      for(const h of [.61,1.81])b.pipe([at,terrace+h,22.947],[at,terrace+h,23.077],.026,0xc9c2af,'brushed');
      for(const h of [.117,2.32])b.box([x+side*(pitch-.09),23.032],terrace+h,.153,.079,.062,0xb3ae9c,'metal');
    }
  }
  // MC_CYMAC_68 shows the low wordmark on the western set of doors.
  sign(b.parent,[start+pitch*3.36,23.024],[0,-1],terrace+.459,3.54,.75,(c,w,h)=>{
    c.textAlign='center';c.textBaseline='middle';c.font='200 '+h*.975+'px Arial, sans-serif';
    const colours=['#f6aa31','#59b77d','#edb142','#f6b933','#3894a4'];
    for(const [i,letter] of [...'CYMCC'].entries()){
      c.fillStyle=colours[i];c.fillText(letter,w*(.1+.2*i),h*.55,w*.203);
    }
  },4.72,true);
  for(let i=0;i<73;i++)b.box([start+.077+.1396*i,22.813],terrace+2.541,.044,.11,.701,0xc4bfb3,'metal');
  for(const y of [.047,2.495])b.box([mid,23.024],terrace+y,end-start,.09,.112,metal,'metal');
  b.box([mid,22.971],terrace+.035,end-start,.092,.178,0xb5ada2,'paving');
}
function bench(b,line,side){
  const [[e,n],[x,z]]=line,dx=x-e,dz=n-z,len=Math.hypot(dx,dz);
  const at=(t,s)=>[e+t*dx+side*dz*s/len,-n+t*dz-side*dx*s/len];
  const h=plaza+.028;
  b.strip(at(0,.255),at(1,.255),h+.283,.568,.277,0xa4846f,'facing');
  b.strip(at(0,.255),at(1,.255),h+.596,.061,.315,stone);
  b.strip(at(.026,.059),at(.974,.059),h+.227,.454,.181,0x604a3c);
  b.strip(at(.015,0),at(.985,0),h+.377,.043,.425,0xb7a997);
  for(let i=0;i<3;i++)b.strip(at(i/3+.002,0),at((i+1)/3-.002,0),h+.431,.075,.472,0xfffbf0,'terrazzo');
}

function* buildCourt(x,n){
  const court=new Group();court.name='CYM · terrace and fountain seating';
  court.position.set(x,0,-n);court.rotation.y=gridYaw;
  const b=new Batch(court);
  b.shared.set('film',new MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.62,
    side:DoubleSide,depthWrite:false,roughness:.32}));
  redSteps(b);apron(b);frontage(b);
  seats.forEach((line,i)=>bench(b,line,i?-1:1));
  yield* flushCym(b);
  for(const m of court.children){
    Object.assign(m.userData,{district:true,place:'CYCC',decoration:true,noTrace:true});
    m.raycast=()=>{};
    if(m.material.transparent)m.castShadow=false;
  }
  return court;
}

export function cymCourt(parent){
  const [x,n]=grid(0,0,0),[cx,cn]=grid(221,-22,0);
  let court,build;
  return eye=>{
    const dist=(eye.x-cx)**2+(eye.z+cn)**2,level=Math.abs(eye.y-103)<28;
    const near=level&&dist<76**2;
    // Desktop can link the terrace materials on approach. Phones retain
    // the original allocation boundary as well as the same reveal.
    const prepare=parent.userData.prepareCourt;
    if(!court){
      if(!near&&!(prepare&&level&&dist<88**2)){build=null;return}
      build??=buildCourt(x,n);
      court=advanceCym(build,near);
      if(!court)return;
      build=null;
      parent.add(court);
      if(!near){court.visible=false;prepare(court)}
    }
    if(court)court.visible=near;
  };
}

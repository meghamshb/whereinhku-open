import {Group} from 'three';
import {grid,gridYaw} from './grid.js';
import {cymOffice} from './cymOffice.js';
import {Batch} from '../inside/batch.js';
import {porchLevel as upper} from './cymPorchPlan.js';

// TELI MC_CYMAC_01, HKU Physics p.7 and Art History p.2. Local Z is
// south. Keep the existing three steps, tactile plates and black doors.
function recess(b){
  // Raise only the return behind the bins. The remainder of Shaw Podium
  // and the rail at the edge of the lawn are on the lower level.
  b.box([148.745,46.451],upper-.34,4.585,.677,3.791,0xcfb39e,'facing');
  b.box([148.746,48.257],upper-.077,4.584,.918,.181,0xd3b6a3,'facing');
  b.box([148.746,48.26],upper+.393,4.593,.036,.209,0xb59d8b);
  b.box([146.454,46.454],upper+.11,.264,1.401,3.801,0xd8bda5,'facing');
  b.box([146.451,46.454],upper+.827,.291,.054,3.811,0xb29b83);
  // Two pale seats on short returns. Leave a reveal under the lip.
  for(const z of [45.105,47.792]){
    b.box([146.729,z],upper+.209,.314,.408,1.012,0x977861,'facing');
    b.box([146.791,z],upper+.38,.441,.04,1.02,0x5d4939);
    b.box([146.807,z],upper+.425,.491,.066,1.03,0xfff8e5,'terrazzo');
  }
  const outline=[[146.53,44.556],[158.185,44.556],[158.185,47.693],
    [151.024,47.693],[151.024,48.344],[146.53,48.344]];
  b.plate(outline,upper+.004,0xffffff,'shawSquares');
}

function stair(b){
  const rail=0x956853;
  const lo=91.61;
  const point=(z,y)=>[151.116,y,z];
  const start=point(48.806,lo+.889),end=point(47.608,upper+.889);
  b.pipe(start,end,.057,rail,'metal');
  for(const [i,[e,h,z]] of [start,end].entries()){
    const floor=i?upper:lo,q=z+(i?-.168:.168);
    const post=[e,q];
    b.pipe([e,h,z],[e,h,q],.057,rail,'metal');
    b.post(post,(floor+h)*.5,h-floor+.032,.057,rail,'metal');
    b.post(post,floor+.024,.048,.116,0x7b6251,'metal');
  }
  const pitch=1.031/3;
  for(let i=0;i<3;i++){
    const z=48.734-i*pitch,h=lo+(upper-lo)*(i+.5)/3;
    b.plate([[151.04,z],[155.32,z],[155.32,z-pitch],[151.04,z-pitch]],h+.006,0xf6eee1,'shawSquares');
    b.box([153.18,z-.041],h+.009,4.284,.009,.061,0x846e5b);
    b.box([153.18,z-.02],h+.014,4.284,.004,.008,0xb9a68d);
  }
}

// White transverse beams are visible looking back from the court, below
// the existing soffit. Preserve the lights and clearances of the lower bay.
function soffit(b){
  const ivory=0xf2ecdf;
  for(const x of [151.124,154.11,157.04])b.box([x,51.933],95.229,.102,.299,4.034,ivory);
  for(let i=0;i<5;i++)b.box([154.089,50.078+i*.93],95.251,5.973,.248,.075,ivory);
  for(const x of [152.55,155.57]){
    b.box([x,51.495],95.361,1.814,.027,.25,0xfff0cd,'lamp');
    b.box([x,53.356],95.361,1.814,.027,.25,0xfff0cd,'lamp');
  }
}

// CEDARS, Busking Area, two views facing the window and stairs. The
// charging cabinet fits on the existing raised edge, off the through line.
// No temporary performance setup, adverts or maintenance notice.
function buskingLanding(b){
  const h=85.911,x=143.56;
  const white=0xf6f4e9,graphite=0x1a1e24;
  const box=(e,z,y,w,t,d,tint,key)=>b.box([e,z],h+y,w,t,d,tint,key);
  b.plate([[142.76,38.044],[145.431,38.044],[145.431,43.755],[142.76,43.755]],h+.004,0xffffff,'gridTile');
  box(142.99,40.076,.009,.445,.009,2.785,0x777364,'fabric');
  // Wide foot, side service panel, portrait display and three battery bays.
  box(x,44,.099,.792,.054,.533,white);
  box(x,44.053,1.037,.69,1.821,.308,white);
  box(x+.348,44.037,.883,.008,.073,.155,graphite);
  box(x,43.891,1.385,.603,.855,.017,0x35cde0);
  box(x,43.879,1.417,.561,.669,.011,0x61e2ee);
  box(x,43.868,1.368,.313,.297,.014,0xfcda63);
  b.box([x,43.855],h+1.413,.118,.248,.027,0x154e63,'solid',[0,1],.61);
  b.box([x,43.837],h+1.413,.099,.197,.011,0x92ecf0,'solid',[0,1],.61);
  box(x,43.883,.584,.602,.48,.023,0xd3dfe0);
  for(const dx of [-.188,0,.188])for(let row=0;row<5;row++){
    const y=.447+row*.073;
    box(x+dx,43.864,y,.153,.049,.019,0x72939e);
    box(x+dx,43.852,y,.125,.017,.008,0x4a6376);
    box(x+dx+.053,43.849,y,.021,.01,.01,0x71eeff,'lamp');
  }
  box(x,43.884,.236,.599,.122,.027,0x47bdcc);
  // The screen is higher and farther from the glazed doors than the cabinet.
  box(144.78,44.208,2.214,.314,.773,.224,graphite);
  box(144.78,44.077,2.071,1.113,.661,.095,graphite);
  box(144.78,44.022,2.071,1.058,.596,.016,0x101c29,'metal');
  box(144.78,44.254,1.661,.184,.087,.12,0x8e8877,'metal');
  for(const y of [.189,.245,.301])box(144.395,44.297,y,1.947,.031,.041,0xcabfae);
  box(143.072,44.297,1.376,.041,2.593,.042,0xcabfae);
  box(143.925,44.297,2.528,1.735,.018,.04,0x675e55);
}

// Use the actual batch order so newly added finishes also get a separate
// update for their first canvas paint. flush reuses these same materials.
export function* flushCym(b){
  for(const key of b.parts.keys()){
    yield;
    b.material(key);
  }
  yield;
  b.flush(true);
}

// Detached work has no renderer resources. Dropping the iterator on exit
// releases partial geometry without ever submitting it for shader prep.
export function advanceCym(build,near){
  let step=build.next();
  while(near&&!step.done)step=build.next();
  return step.value;
}

function* buildPorch(){
  const [x,n]=grid(0,0,0);
  const court=new Group();court.name='CYM · Shaw Podium entrance';
  court.position.set(x,0,-n);court.rotation.y=gridYaw;
  const b=new Batch(court);
  recess(b);stair(b);soffit(b);buskingLanding(b);
  yield;
  cymOffice(b,court);
  yield* flushCym(b);
  for(const mesh of court.children){
    Object.assign(mesh.userData,{district:true,place:'CYMAC',decoration:true,noTrace:true});
    mesh.raycast=()=>{};
    if(mesh.name==='Interior · shawSquares')mesh.castShadow=false;
  }
  return court;
}

export function cymPorch(parent){
  const [cx,cn]=grid(151,-47,0);
  let court,build;
  return eye=>{
    const dist=(eye.x-cx)**2+(eye.z+cn)**2,level=Math.abs(eye.y-93)<21;
    const near=level&&dist<57**2;
    const prepare=parent.userData.prepareNearby;
    if(!court){
      if(!near&&!(prepare&&level&&dist<69**2)){build=null;return}
      build??=buildPorch();
      court=advanceCym(build,near);
      if(!court)return;
      build=null;
      parent.add(court);
      if(!near){court.visible=false;prepare(court)}
    }
    court.visible=near;
  };
}

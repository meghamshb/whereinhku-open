import {Group} from 'three';
import {Batch} from '../inside/batch.js';

// HKU Estates, Lady Ho Tung Hall (105). The packed road wall is a single
// reflective ribbon, including behind the opaque piers. Work between the
// surveyed sills. Window divisions and the shade projection are photo fits.
const limestone=0xd8cec2,render=0xded5ca,edge=0xe3ded4,
      reveal=0x877e76,sash=0x8d9a9a,shadow=0x535c5b;
const windows=[
  [73.462,75.362],[76.462,78.262],[79.162,81.162],[81.962,83.862],
  [84.762,86.862],[87.562,89.462],[90.362,92.162],[93.062,95.062],
  [95.862,97.762],[98.762,100.462],[101.562,103.662],[104.262,106.062],
  [107.162,108.962],[109.962,111.662],[112.662,114.462],[115.462,117.262],
  [118.362,120.162],[121.462,123.162]
];
function lady(b,detail){
  // X runs north along the road, Z points out from the windows. The
  // existing vertical metal is 0.20 m proud of the wall at X 0, 3 and 6.45.
  function wall(a,c,y,z,tint=limestone){
    if(!detail)b.box([(a+c)/2,.137],(y+z)/2,c-a,z-y,.202,tint);
  }
  for(const [a,c] of [[0,3.17],[4.51,7.37],[21.04,21.85],[22.94,23.7]])wall(a,c,72.46,123.32);
  wall(0,6.56,123.32,130.645);
  wall(0,6.56,69.78,72.46);
  const fields=[[3.17,4.51,2],[7.37,11.96,5],[11.96,21.04,10],[21.85,22.94,2]];
  let last=72.46;
  for(const [lo,hi] of windows){
    const head=hi-.07;
    for(const [a,c,n] of fields){
      const x=(a+c)/2,w=c-a;
      const sill=lo+(n===10?.44:.055);
      wall(a,c,last,sill,n>2?render:limestone);
      if(!detail)continue;
      b.box([x,.124],sill+.023,w,.046,.266,edge);
      b.box([x,.089],head-.025,w,.05,.141,shadow,'metal');
      for(let i=0;i<=n;i++){
        if(i===0&&n===10)continue;
        const jamb=i===0||i===n;
        b.box([a+i*w/n,jamb?.102:.077],(sill+head)/2,jamb?.079:.045,head-sill,jamb?.16:.108,sash,'metal');
      }
      b.box([x,.082],head-.431,w,.045,.111,sash,'metal');
    }
    // Twin slim slats over the long bank, plus a short separate hood
    // above the last window. A recessed rail ties the slats together.
    for(const y of [head,head-.536]){
      if(!detail)b.box([14.2,.441],y,14.316,.09,.801,shadow,'metal');
      if(!detail)b.box([14.2,.824],y+.014,14.333,.099,.064,edge,'metal');
    }
    if(detail)for(const x of [7.42,11.96,16.49,20.99]){
      b.box([x,.542],head-.257,.066,.552,.095,reveal,'metal');
      b.box([x,.369],head-.604,.07,.076,.664,shadow,'metal');
    }
    if(!detail)b.box([22.39,.38],head,1.344,.128,.594,render);
    last=head;
  }
  for(const [a,c] of fields)wall(a,c,last,123.32);
  // This stone return is present in the detailed geometry. Its far version
  // leaves a slit looking through to the opposite wall, 9.65 m behind it.
  if(!detail)b.box([24.68,-1.768],86.877,.94,27.94,.074,0xafa69f);
}

function ladyLedges(b){
  // Follow the two existing faces around the recessed corner. The lower
  // floors do not follow the regular 2.80 m window pitch.
  for(const y of [72.382,75.791,78.456,81.337,84.048,87.001,89.748,92.526,95.454,
                  98.137,100.915,103.758,106.484,109.359,112.248,114.891,117.742,120.563]){
    b.strip([-219.124,-152.189],[-218.292,-157.655],y-.177,.361,.069,0xe4d575);
    b.strip([-218.294,-157.654],[-223.098,-158.391],y-.177,.36,.07,0xd6c65c);
  }
}

// Starr Hall (104) folds twice across this bank. Preserve each real pane
// and the coral end slabs. The simplified glazing is 21 cm farther out,
// so the returns run through both planes of glass.
function starr(b,detail){
  function bay(a,c,base,h,n){
    const dx=c[0]-a[0],dz=c[1]-a[1],len=Math.hypot(dx,dz),face=[-dz/len,dx/len];
    const at=(t,d)=>[a[0]+dx*t+face[0]*d,a[1]+dz*t+face[1]*d];
    for(let i=0;i<22;i++){
      const y=base+2.8*i;
      if(!detail)b.box(at(.5,.121),y,len+.105,.075,.336,render,'solid',face);
      if(!detail)continue;
      b.box(at(.5,.113),y+h-.037,len,.072,.259,reveal,'metal',face);
      for(let j=0;j<=n;j++){
        b.box(at(j/n,.113),y+h/2,.049,h,.253,sash,'metal',face);
      }
      if(h>1)b.box(at(.5,.115),y+h-.345,len,.04,.245,sash,'metal',face);
    }
  }
  bay([-264.647,-106.080],[-264.29,-108.693],75.616,1.4,3);
  bay([-264.268,-108.695],[-263.337,-111.464],75.816,1.2,3);
  bay([-263.217,-112.115],[-262.839,-114.587],75.573,1.304,3);
  bay([-262.734,-115.279],[-262.492,-116.86],76.246,.631,2);
  if(detail)return;
  // Lining behind two open joints on the low-detail skin. Stay inside
  // the mosaic and plaster returns so the detailed surface wins depth.
  b.strip([-263.353,-98.752],[-263.215,-99.680],106.3,47.71,.065,0xb0aaad);
  b.strip([-264.619,-105.647],[-264.582,-105.892],91.50,4.89,.066,0xb7aea3);
}

// The broad piers and reveals change the silhouette and colour even from
// the other side of the valley. Leave these in the frustum at both LODs.
// Only the slender frame members depend on the viewer's distance.
function build(parent,detail){
  const village=new Group(),front=new Group(),folded=new Group();
  village.name=detail?'Student Village I · frames':'Student Village I · Pokfulam Road';
  front.position.set(-221.171,0,-128.527);
  front.rotation.y=Math.atan2(.989495069,.144566621);
  village.add(front,folded);
  const b=new Batch(front);
  lady(b,detail);b.flush(true);
  if(!detail){
    const returns=new Batch(village,b.shared);
    ladyLedges(returns);returns.flush(true);
  }
  const end=new Batch(folded,b.shared);
  starr(end,detail);end.flush(true);
  village.traverse(o=>{
    if(!o.isMesh)return;
    const place=o.parent===folded?'HKU136':'HKU91';
    Object.assign(o.userData,{place,district:true,noTrace:true,decoration:true});
    o.raycast=()=>{};
  });
  parent.add(village);
  return village;
}

export function villageShell(parent){
  return build(parent,false);
}
export function villageExterior(parent){
  let frames;
  return eye=>{
    const close=(eye.x+244)**2+(eye.y-99)**2+(eye.z+124)**2<223**2;
    if(close&&!frames)frames=build(parent,true);
    if(frames)frames.visible=close;
  };
}

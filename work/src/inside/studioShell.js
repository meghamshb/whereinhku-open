import * as T from 'three';
import {add,along,dist,mid} from './batch.js';
import {wallPanels} from './wallPanels.js';
import {doorway,exitHead,joinery} from './leClassroom.js';

const iron=0x37393a,black=0x202123,white=0xffffff;
const sides=[-1,1];
function drape(b,at,n,width,h){
  // Alternate the pitch slightly to avoid a repeated sawtooth silhouette.
  const count=Math.ceil(width/.183)*4;
  let previous;
  for(let i=0;i<=count;i++){
    const u=i/count;
    const fold=Math.cos(i*Math.PI*.5+Math.sin(u*17)*.28);
    const pt=add(along(at,n,width*(u-.5)),n,fold*.049);
    if(i)b.strip(previous,pt,h/2,h,.019,fold>.2?0x28292b:0x212223,'fabric');
    previous=pt;
  }
}

function guard(b,{a,b:end,kind},v){
  const back=kind==='return',width=dist(a,end);
  const h=back?v.levels.at(-1).y:v.landing;
  const part=t=>[a[0]+t*(end[0]-a[0]),a[1]+t*(end[1]-a[1])];
  const base=t=>back?h:h*Math.max(0,Math.min(1,1.43*t-.077));
  const count=Math.ceil(width/1.344);
  for(let j=0;j<count;j++){
    const t=j/count,u=(j+1)/count;
    const p=part(t),q=part(u);
    const from=base(t),to=base(u);
    b.post(p,(from+1.016)/2,from+1.016,.049,iron,'metal');
    for(let k=1;k<=7;k++)
      b.pipe([p[0],from+k*.145,p[1]],[q[0],to+k*.145,q[1]],k===7?.047:.014,0x807978,'metal');
  }
  b.post(end,(h+1.016)/2,h+1.016,.049,iron,'metal');
}

function soundBooth(b,v){
  const base=v.landing,top=v.height;
  const part=joinery(b,[0,19.30],[0,-1],base);
  part(0,(top-base)/2,-1.067,6.64,top-base,2.134,0x303134,'plaster');
  part(0,1.97,.014,2.917,1.338,.065,0x887868,'brushed');
  part(0,1.97,.054,2.84,1.272,.026,black);
  part(0,1.974,.069,2.754,1.153,.012,0x484f51,'glass');
  part(0,1.291,.087,2.937,.048,.164,0x716050,'metal');
  for(const sign of sides){
    part(sign*.802,1.97,.089,.026,1.194,.052,iron,'metal');
  }
  for(const {at,inward:n,hinges} of v.soundLocks){
    const sign=Math.sign(at[0]),head=base+2.246;
    const span=dist(...hinges);
    b.box(at,(top+head)/2,span+.043,top-head,.154,0x323334,'plaster',n);
    b.box(at,head,span+.06,.05,.178,iron,'metal',n);
    exitHead(b.parent,b,at,n,head+.184);
    for(const p of hinges)b.box(p,base+1.121,.065,2.255,.183,0x858178,'metal',n);
    const hatch=[[3.32*sign,19.395],...hinges,[5.061*sign,21.41],[3.32*sign,21.43]];
    b.plate(hatch,3.718,0x464749,'plaster');
    const lamp=[sign*4.41,20.52];
    b.post(lamp,3.705,.031,.22,iron,'metal');
    b.post(lamp,3.681,.021,.154,white,'lamp');
    b.lighting.stamp(lamp,1.11,1.12,[0,1],1,1.54,.88);
  }
}

function lantern(b,x,z,tx,tz){
  const p=[x,4.795,z],direction=new T.Vector3(tx-x,-4.795,tz-z).normalize();
  const at=t=>[x+direction.x*t,p[1]+direction.y*t,z+direction.z*t];
  const yaw=Math.atan2(direction.x,direction.z),n=[Math.sin(yaw),Math.cos(yaw)];
  b.post([x,z],5.108,.303,.044,iron,'metal');
  // The bail turns with the lamp and clamps to the overhead pipe.
  for(const sign of sides){
    const [u,d]=along([x,z],n,sign*.144),[a,q]=along([x,z],n,sign*.104);
    b.pipe([u,4.792,d],[u,5.00,d],.026,iron,'metal');
    b.pipe([u,4.792,d],[a,4.792,q],.049,0x666667,'metal');
  }
  b.box([x,z],5.005,.319,.024,.034,iron,'metal',n);
  b.box([x,z],5.234,.065,.091,.081,black,'metal',n);
  b.pipe(at(-.155),at(.106),.248,black,'metal');
  b.pipe(at(.097),at(.218),.188,iron,'metal');
  b.pipe(at(.213),at(.270),.222,black,'metal');
  b.pipe(at(.27),at(.28),.186,0xb6b4ae,'metal');
  b.pipe(at(.28),at(.284),.157,white,'lamp');
}

// Fixed seats photographed with the pans folded upright. The side
// cheeks, rather than a tablet arm, support the pivot of the pan.
export function studioSeats(b,{seats}){
  for(const {x,z,angle,tier,shade} of seats){
    const n=[Math.sin(angle),Math.cos(angle)];
    const at=(u,v)=>along(add([x,z],n,v),n,u);
    const pad=(u,y,v,w,h,d,tint,tilt=0)=>b.cushion(at(u,v),tier+y,w,h,d,tint,'fabric',angle,tilt);
    const metal=(u,y,v,w,h,d)=>b.box(at(u,v),tier+y,w,h,d,iron,'metal',n);
    pad(0,.697,.159,.459,.637,.129,shade,.175);
    pad(0,.473,-.061,.419,.414,.114,0xed7a4f,-.201);
    metal(0,.218,.064,.092,.435,.102);
    metal(0,.019,.047,.231,.038,.354);
    for(const side of sides){
      const u=side*.227;
      pad(u,.438,.006,.044,.449,.405,0xce5433);
      pad(u,.669,-.008,.048,.047,.41,shade);
      const [a,d]=at(u,.015),[p,q]=at(side*.254,.015);
      b.pipe([a,tier+.345,d],[p,tier+.345,q],.063,iron,'metal');
    }
    b.lighting.stamp([x,z],.291,.31,n,0,.431,.798);
  }
}

function grid(b,h){
  // LX bars and cross pipes follow the CEDARS overhead lighting plan.
  const pipe=([x,z],[u,v])=>b.pipe([x,5.243,z],[u,5.243,v],.056,0x525354,'metal');
  for(const x of [-6.365,-2.029,-1.34,1.34,2.029,6.365]){
    pipe([x,4.63],[x,17.36]);
    for(const z of [4.63,9.19,13.34,17.36])b.post([x,z],(h+5.244)/2,h-5.244,.041,iron,'metal');
  }
  // The motorised scenery and LX bars are lower than the fixed grid.
  for(const [z,r] of [[1.892,4.5],[3.142,6]]){
    b.pipe([-r,3.2,z],[r,3.2,z],.059,iron,'metal');
    for(const x of [-r*.96,0,r*.96])b.post([x,z],(3.2+h)/2,h-3.2,.015,iron,'metal');
  }
  for(const z of [4.63,9.19,13.34,17.36]){
    const r=6.46;
    pipe([-r,z],[r,z]);
    b.box([0,z],h-.072,r*2,.144,.381,0x323436,'plaster');
  }
  // Aim the light at the floor. A point lamp on the same bar lights
  // the ceiling above it and leaves a bright disc over the audience.
  function focus(x,z,tx,tz,power,angle,edge,range){
    const spot=new T.SpotLight(white,power,range,angle,edge,1.77);
    spot.position.set(x,4.53,z);spot.target.position.set(tx,0,tz);
    b.parent.add(spot,spot.target);
  }
  for(const x of [-4.37,-1.464,1.464,4.37]){
    lantern(b,x*.72,4.63,x,4.932);
    b.lighting.stamp([x,4.932],.105,.102,[0,1],1,1.744,1);
    focus(x*.72,4.63,x,4.932,57,.31,.58,8);
  }
  for(const k of sides){
    for(const x of [1.11,3.18,4.49])lantern(b,k*x,9.19,k*x*.43,8.25);
    for(const z of [10.04,11.10,12.31,14.36])lantern(b,6.365*k,z,-1.2*k,z*.78);
    lantern(b,k*1.34,13.34,k*.872,9.01);
    for(const x of [.512,2.86])lantern(b,k*x,17.36,k*1.5,11.01);
    focus(k*2.86,17.36,k*1.5,11.01,54,1.19,.92,17.0);
    b.lighting.stamp([2.714*k,14.834],2.86,4.66,[0,1],1,5.3,.872);
    b.box([k*4.678,9.14],4.732,.415,.571,.421,0x212024,'metal');
    b.box([k*4.678,9.357],4.732,.371,.514,.037,iron,'acoustic');
  }
  lantern(b,0,4.63,0,10.5);
  for(const sign of sides){
    lantern(b,sign*.36,9.19,sign*.21,10.01);
    lantern(b,sign*6.319,9.19,sign*1.45,5.358);
  }
  focus(0,9.19,0,10.01,27,.97,.89,12.8);
  // Fill the last row from above, away from the booth glazing.
  focus(0,13.34,0,17.31,19,.94,.81,11.8);
  b.lighting.stamp([0,18.68],8.2,1.21,[0,1],1,3.85,.63);
  for(const z of [4.63,9.19,13.34,17.36])for(const x of [-3.12,0,3.12])
    b.lighting.stamp([x,z],.105,.073,[0,1],3,1.15,.903);
}

export function studioShell(b,plan){
  const {venue:v,height:h}=plan;
  const timber=b.material('stageWood');
  timber.bumpScale=.019;
  timber.roughnessMap=timber.map;
  timber.roughness=.561;
  for(const {ring,y,edges} of v.bands){
    b.plate(ring,y,y?0x49494b:0x574844,y?'carpet':'stageWood');
    for(const [a,c,dy] of edges){
      b.strip(a,c,y-dy/2,dy,.022,0x43383a);
      b.strip(a,c,y-.009,.019,.048,0x8e8175,'metal');
    }
  }
  b.plate(v.outline,h,0x36383a,'plaster');
  for(const {door,p,n,w} of wallPanels(v)){
    if(door)doorway(b.parent,b,plan,door,true,v.landing);
    else{
      b.box(add(p,n,-.043),h/2,w+.018,h,.109,0x292b2c,'plaster',n);
      if(p[1]>8&&p[1]<18)drape(b,add(p,n,.047),n,w,h);
    }
  }
  for(const o of v.obstacles){
    if(o.pier){
      b.post([o.x,o.z],h/2,h,.7,0x5c585b,'plaster');
      b.post([o.x,o.z],.081,.161,.71,iron,'metal');
    }else if(o.kind==='leaf'){
      const n=[Math.sin(o.angle),Math.cos(o.angle)];
      const part=joinery(b,[o.x,o.z],n,v.landing);
      part(0,1.117,0,o.w,2.222,o.d,0x393b3e);
      for(const side of sides){
        part(0,.109,side*.031,o.w-.021,.176,.01,0x85837f,'brushed');
        part(.265,1.108,side*.033,.073,.38,.013,0x898885,'metal');
        part(.265,1.109,side*.076,.023,.3,.035,0xa19784,'brushed');
        for(const y of [.973,1.245])part(.265,y,side*.05,.024,.024,.043,iron,'metal');
      }
    }else if(o.kind==='curtain'){
      const n=[Math.sin(o.angle),Math.cos(o.angle)];
      drape(b,mid(o.a,o.b),n,o.w,h-.017);
    }else if(o.kind==='jamb')b.strip(o.a,o.b,h/2,h,.149,0x333435,'plaster');
    else if(o.kind)guard(b,o,v);
  }
  soundBooth(b,v);
  grid(b,h);
}

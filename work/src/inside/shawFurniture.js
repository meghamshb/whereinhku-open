import {CatmullRomCurve3,LatheGeometry,Matrix4,PlaneGeometry,TubeGeometry,Vector2,Vector3} from 'three';
import {add,along} from './batch.js';
import {forms,shell} from './leSeating.js';
import {fitting} from './looseFurniture.js';

const lime=0xa6be3d,blue=0x39addb,orange=0xf17b43;
const white=0xf5f3ea,frame=0xbbb9b1,steel=0x9da4a7,ink=0x262729;
const sides=[-1,1];

// HKU workshop photos 02, 03 and 05, May 2025. An illustrative grouping
// of movable pieces only. They do not describe the room's capacity.
export function placeShawFurniture(plan,item){
  const pieces=plan.shawFurniture=[];
  function place(kind,x,z,angle,w,d,shade,dx=0,dz=0){
    pieces.push({kind,x,z,angle,w,d,shade});
    const n=[Math.sin(angle),Math.cos(angle)];
    const [u,v]=along(add([x,z],n,dz),n,dx);
    plan.venue.obstacles.push({x:u,z:v,w,d,angle});
  }
  if(item.code==='RMS101'){
    // The right-hand tablet projects beyond the rolling base.
    const chair=(x,z,angle,shade)=>place('tablet',x,z,angle,.78,.83,shade,.052,-.064);
    chair(-2.34,1.16,.012,lime);
    chair(-1.42,1.15,-.017,blue);
    place('work',1.86,1.05,-.1,.57,.58,ink);
    chair(-2.71,2.77,-.38,lime);
    chair(-1.62,2.84,-.175,blue);
    chair(.49,2.68,.185,orange);
    chair(1.59,2.69,.43,blue);
  }else if(item.code==='RMS104'){
    place('table',1.83,1.81,Math.PI/2,1.56,.8,white);
    for(const z of [1.25,1.88,2.51])place('pale',2.57,z,Math.PI/2,.52,.55,0xe7e5de);
  }
}

// One moulded skin, from the rolled front edge to the top of the back.
// The side edges rise into the two shallow, outward-turning arm rests.
function bucket(){
  const rows=[
    [.422,-.208,.192,.01,.019,0],[.448,-.228,.206,.012,.019,0],
    [.461,-.186,.221,.014,.012,0],[.445,-.11,.224,.022,.01,.025],
    [.433,-.04,.234,.031,0,.106],[.43,.043,.259,.034,-.01,.133],
    [.438,.113,.252,.032,-.026,.129],[.461,.16,.235,.026,-.038,.102],
    [.507,.187,.222,.018,-.044,.066],[.573,.195,.213,.009,-.05,.02],
    [.631,.204,.21,.002,-.051,0],[.773,.232,.195,-.003,-.046,0],
    [.836,.247,.187,-.004,-.035,0],[.855,.25,.164,-.005,-.032,0],
    [.852,.259,.163,-.005,-.032,0]
  ];
  const across=[-.963,-1,-.93,-.81,-.58,-.31,0,.31,.58,.81,.93,1,.963];
  const g=new PlaneGeometry(1,1,across.length-1,rows.length-1);
  let i=0;
  for(const [y,z,w,rise,curl,arm] of rows)for(const u of across){
    const edge=Math.abs(u)===.963?.009:0;
    g.attributes.position.setXYZ(i++,w*u,y+rise*u*u+arm*u**6-edge,z+curl*u*u+(z>.15?edge:0));
  }
  g.computeVertexNormals();
  return g;
}

function tabletForms(){
  const elbow=new CatmullRomCurve3([
    [0,.386,.012],[.23,.386,-.056],[.301,.401,-.084],
    [.332,.445,-.108],[.34,.507,-.117],[.34,.669,-.117]
  ].map(p=>new Vector3(...p)));
  return {
    bucket:bucket(),
    tablet:shell([[.97,.703],[1,.699],[1,.686],[.972,.681]],
      (u,v,r,y)=>[.17+.25*u*r,y,-.255-.176*v*r+.013*u],false,24),
    arm:new TubeGeometry(elbow,14,.014,8),
    rim:new LatheGeometry([[.261,.06],[.3,.06],[.307,.067],[.307,.087],
      [.302,.093],[.265,.093],[.261,.088],[.261,.06]].map(p=>new Vector2(...p)),28),
    // Three bent ribs bridge the pivot and the rim of the storage tray.
    rib:shell([[.03,.337,0,.015,.046],[.114,.337,0,.015,.045],
      [.159,.32,.009,.013,.039],[.187,.285,.013,.007,.036],
      [.245,.139,.013,.005,.034],[.253,.11,.015,.004,.038],[.262,.084,.022,.002,.045]],
      (u,v,r,y,dr,dy,w)=>[r+dr*v,y+dy*v,w*u],false,12)
  };
}

function wheel(f,x,z,cutaway){
  f.pipe([x-.017,.025,z],[x+.017,.025,z],.05,ink,'solid');
  f.part(x,.051,z,.024,.035,.026,ink);
  if(!cutaway)f.pipe([x-.018,.025,z],[x+.018,.025,z],.022,0x71716e);
}

function tabletChair(b,o,g,pose,cutaway){
  const f=fitting(b,o),p=[o.x,o.z];
  b.emit('labPaint',g.bucket,pose,o.shade);
  b.emit('labPaint',g.tablet,pose,white);
  b.emit('metal',g.arm,pose,steel);
  b.post(f.at(.34,-.117),.669,.033,.047,steel,'metal');
  b.post(p,.386,.088,.115,0x6c6d6a,'metal');
  b.emit('labPaint',g.rim,pose,frame);
  b.post(p,.074,.021,.544,0x575655);
  for(let i=0;i<3;i++)
    b.emit('labPaint',g.rib,pose.clone().multiply(new Matrix4().makeRotationY(Math.PI/2+i*2*Math.PI/3)),frame);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    wheel(f,.279*Math.sin(a),.279*Math.cos(a),cutaway);
  }
  b.lighting?.stamp(p,.32,.32,f.n,0,.273,.73);
}

function sideChair(b,o,g,pose,cutaway){
  const f=fitting(b,o),pale=o.kind==='pale';
  if(pale){
    b.emit('labPaint',g.base,pose,o.shade);
    b.emit('labPaint',g.back,pose,o.shade);
  }else{
    f.pad(0,.443,-.02,.451,.052,.436,ink,'fabric');
    f.pad(0,.688,.21,.455,.339,.035,ink,'fabric',.143);
  }
  for(const s of sides){
    const x=s*.184;
    f.pipe([x,.418,-.16],[x,.418,.16],.026,ink);
    f.pipe([x,.41,.134],[x*.82,.61,.174],.022,ink);
    for(const t of sides){
      const a=s*.209,z=t*.208;
      f.pipe([a,pale?.056:.009,z],[x,.419,t*.144],.022,pale?steel:ink);
      if(pale)wheel(f,a,z,cutaway);
      else f.part(a,.012,z,.026,.024,.027,ink);
    }
    if(!pale){
      f.pipe([x,.42,-.11],[s*.237,.627,-.117],.022,ink);
      f.pipe([s*.237,.627,-.117],[s*.212,.627,.205],.022,ink);
    }
  }
  b.lighting?.stamp([o.x,o.z],.29,.3,f.n,0,.24,.53);
}

function mobileTable(b,o,pose,cutaway){
  const f=fitting(b,o),end=o.w/2-.19;
  const top=shell([[.985,.751],[1,.746],[1,.723],[.983,.719]],
    (u,v,r,y)=>[u*r*o.w*.5,y,-v*r*o.d*.5],false,32);
  b.emit('labPaint',top,pose,white);
  top.dispose();
  f.part(0,.609,0,2*end,.043,.05,0x4f5050,'metal');
  for(const s of sides){
    const x=s*end;
    f.part(x,.696,0,.074,.053,.48,ink,'metal');
    f.part(x,.642,0,.051,.121,.064,steel,'metal');
    for(const t of sides){
      const z=t*.276;
      f.pipe([x,.637,0],[x,.131,z*.9],.042,frame);
      f.pipe([x,.14,z*.89],[x,.055,z],.042,frame);
      wheel(f,x,z,cutaway);
    }
  }
  b.lighting?.stamp([o.x,o.z],o.w*.76,o.d*.63,f.n,0,.33,.39);
}

export function shawFurniture(b,plan,item,cutaway=false){
  const g=item.code==='RMS101'?tabletForms():forms({modern:true},24);
  const pose=new Matrix4();
  for(const o of plan.shawFurniture){
    pose.makeRotationY(o.angle).setPosition(o.x,0,o.z);
    if(o.kind==='tablet')tabletChair(b,o,g,pose,cutaway);
    else if(o.kind==='table')mobileTable(b,o,pose,cutaway);
    else sideChair(b,o,g,pose,cutaway);
  }
  for(const geo of Object.values(g))geo.dispose();
}

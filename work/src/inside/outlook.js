import * as T from 'three';
import {chunk} from '../assets.js';
import {onFloor,edges,add} from './batch.js';

// Local panoramas of the surrounding municipal 3D model. One illustration
// per building, never a source of door, floor or route coordinates.
const files=new Map();
async function read(id){
  const name='view-'+id;
  if(!files.has(name))files.set(name,chunk(name).catch(e=>{files.delete(name);throw e}));
  return files.get(name);
}
export function attachOutlook(model,plan,w){
  if(plan.id==='COB_LG2')return; // No basement skyline.
  if(model.outlook)return model.outlook;
  return model.outlook=(async()=>{
    const encoded=await read(plan.b);
    if(!model.group.parent)return;
    const src=new Image();
    src.src='data:image/jpeg;base64,'+encoded;
    await src.decode();
    if(!model.group.parent)return;
    const image=new T.Texture(src);image.colorSpace=T.SRGBColorSpace;
    image.wrapS=T.RepeatWrapping;image.needsUpdate=true;
    const surface=new T.MeshBasicMaterial({map:image,depthWrite:false,transparent:true,opacity:.818,
      fog:false,side:T.BackSide,toneMapped:false});
    const sky=new T.Mesh(new T.SphereGeometry(722,40,24),surface);
    sky.rotation.y=Math.PI*.5+(plan.north||0)*Math.PI/180;
    sky.scale.z=-1;
    sky.userData.noTrace=true;
    sky.name='Illustrative campus skyline';
    sky.frustumCulled=false;sky.renderOrder=-10;
    sky.onBeforeRender=()=>{
      surface.opacity=w.quality==='dusk'?.708:.824;
      surface.color.setHex(w.quality==='warm'?0xffe3c1:w.quality==='dusk'?0x938ba7:0xffffff);
    };
    model.top.add(sky);w.invalidate();
  })().catch(e=>{
    console.warn('Unable to show the campus outlook for',plan.b,e.message);
    model.outlook=null;
  });
}

// On the archived 8/F drawing the west end by 828 is a pair of
// doors into an enclosed stair. Both layers must omit the old window.
export function enclosedStairEnd(plan,a,z){
  return plan.id==='HW_8'&&a[0]===z[0]&&a[0]===plan.outline[0][0];
}

// MC_MWC_11 looks across the landing from the timber doors. The two lift
// shafts meet the glass blocks. Only the central lights overlook the campus.
function mengWahWindow(upper,x){
  const left=6.142,right=10.583,mid=(left+right)/2;
  const frame=0x443737,n=[1,0];
  const bar=(z,y,w,h,d,col,key)=>upper.box([x-.066,z],y,w,h,d,col,key,n);
  upper.lighting?.opening([x,left],[x,right]);
  const glass=upper.material('glassBlock');
  glass.emissive.setHex(0x566372);
  glass.emissiveMap=glass.map;
  for(const side of [-1,1]){
    bar(mid+side*((right-left)/2-.7),1.53,1.4,3.06,.146,0xe6ecff,'glassBlock');
    bar(mid+side*.736,1.53,.17,3.06,.201,0xe3ddd1);
    bar(mid+side*.628,1.53,.05,2.87,.133,frame,'metal');
  }
  for(const y of [.06,3.007])bar(mid,y,1.31,.12,.209,0xdfd9d0);
  for(const y of [.144,1.043,1.84,2.519,2.924])bar(mid,y,1.219,.053,.133,frame,'metal');
  upper.plate([[x,left],[-3.528,left],[-3.528,right],[x,right]],3.062,0xcac3be,'fibre',[],true);
}

// The CJT 11/F end window faces the aisle. On the drawing, the two solid
// returns behind the shafts adjoin the switch room and the store.
function clubWindow(upper){
  const x=4.623,z=10.686,dark=0x605a54;
  upper.lighting?.opening([x-1.255,z],[x+1.255,z]);
  const wall=(u,y,w,h,col=0xffffff,key='liftPanel')=>upper.box([u,z+.046],y,w,h,.161,col,key);
  for(const [a,b] of [[.1,x-1.263],[x+1.263,9.078]])wall((a+b)/2,1.535,b-a,3.07);
  wall(x,.432,2.526,.864);
  wall(x,2.803,2.526,.534,0xf4ede2,'solid');
  for(const dx of [-1.246,0,1.246])wall(x+dx,1.698,.054,1.686,dark,'metal');
  for(const h of [.883,2.512])wall(x,h,2.526,.046,dark,'metal');
  upper.box([x,z-.052],.837,2.64,.056,.312,0xf4ead9);
}

// Only sections where the mapped corridor actually reaches the edge need
// a view boundary. Frames are decorative and outside the collision mask.
export function perimeterFinish(upper,plan){
  if(plan.exterior||['cba','colonial','science','biology','mwt1','mwCourt','mwPlaza','oval','crit','kk','mw3'].includes(plan.theme))return;
  const railing=plan.theme==='brick'||plan.theme==='iw2'||plan.b==='LE';
  edges(plan.outline,(p,q,len,dir)=>{
    if(enclosedStairEnd(plan,p,q))return;
    if(plan.id==='MW_4-common'&&p[0]===-7.594&&p[0]===q[0]){
      mengWahWindow(upper,p[0]);
      return;
    }
    const normal=[-dir[1],dir[0]];
    const cells=Math.max(1,Math.ceil(len/.263)),step=len/cells;
    let start=0,sign=0;
    const draw=(end)=>{
      const length=(end-start)*step;
      if(!sign||length<.325)return;
      const n=normal.map(v=>v*sign);
      const point=(s,off=.084)=>add(add(p,dir,start*step+s),n,-off);
      const a=point(0),z=point(length);
      if(plan.id==='CJT_11'&&p[1]===10.686&&q[1]===p[1]&&a[0]>4.623&&z[0]<4.623){
        clubWindow(upper);
        return;
      }
      upper.lighting?.opening(a,z);
      const count=Math.ceil(length/(railing?1.417:1.97));
      upper.strip(a,z,.193,.411,.159,railing?0xd2c5b2:0xe6e3dc);
      upper.strip(a,z,.389,.065,.219,0x9d998f);
      upper.strip(a,z,1.023,.063,.088,0x666b68,'metal');
      if(!railing){
        upper.strip(a,z,1.081,.069,.088,0x9ba4a5,'brushed');
        upper.strip(a,z,2.519,.086,.101,0x747879,'metal');
        upper.strip(a,z,3.18,1.236,.178,0xd8d3c8);
      }
      for(let i=0;i<=count;i++){
        const pp=point(i/count*length);
        upper.box(pp,railing?.72:1.491,.059,railing?.627:2.188,.093,0x5f696b,'metal',n);
        if(i===count||!railing)continue;
        for(let j=1;j<9;j++)upper.box(point((i+j/9)/count*length),.704,.02,.579,.02,0x727c78,'metal',n);
      }
    };
    for(let i=0;i<=cells;i++){
      const v=add(p,dir,(i+.5)*step);
      const current=i===cells?0:onFloor(add(v,normal,.192),plan.walk)?1:onFloor(add(v,normal,-.192),plan.walk)?-1:0;
      if(sign!==current){draw(i);sign=current;start=i}
    }
  });
}

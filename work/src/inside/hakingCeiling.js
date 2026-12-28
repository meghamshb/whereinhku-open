// HKU RoboCPS steps 8–11 and the photograph at 305 show a continuous
// centre line of louvred fluorescent trays with sprinklers in the gaps.
// Positions below follow the *corridor* axes, independent of the path.
// One nominal 600 mm module is used throughout. Heights and spacing are
// estimates, including the extent of the plain lift-lobby soffit.
import {Matrix4,PlaneGeometry,Vector3} from 'three';
import {add,along,dist,onFloor} from './batch.js';

const across=[0,1],lengthwise=[1,0];
// [fixed coordinate, first centre, upper limit, pitch, normal]
const rows={
  LG:[[-2.7,-9.6,1.8,2.4],[2.1,-1.8,4.2,2.4,lengthwise]],
  G:[[2.1,3,16.8,2.4],[.9,-29.4,2.4,3],[17.7,1.8,10.8,2.4,lengthwise],
     [20.1,6.6,15.6,2.4,lengthwise],[31.5,4.8,15.6,2.4,lengthwise],[1.5,20.4,31.2,3]],
  '1':[[7.5,-21,19.8,2.4],[-5.1,-11.4,5.4,3,lengthwise],[-2.7,-10.2,4.2,3,lengthwise],
       [8.7,-4.8,5.4,2.4,lengthwise],[5.7,-4.2,5.4,3,lengthwise]],
  '2':[[8.7,-25.8,18,2.4],[-5.1,-16.2,17.4,2.4],[-17.1,-3.6,8.4,2.4,lengthwise],
       [16.5,-3.6,8.4,2.4,lengthwise],[19.5,5.4,14.4,2.4,lengthwise],[31.5,5.4,15,2.4,lengthwise]],
  '3':[[-7.5,-24.6,22.2,2.4],[9.3,-24,19.8,2.4],[21.9,-6,15.6,2.4,lengthwise],
       [-25.5,-5.4,8.4,2.4,lengthwise],[-14.1,-15.6,-9,2.4,lengthwise]],
  '7':[[5.1,-25.2,20.4,2.4],[-5.1,-25.2,12,2.4],[6.9,-3.6,4.8,2.4,lengthwise],
       [21.9,-5.4,5.4,2.4,lengthwise],[-24.9,-3.6,4.8,2.4,lengthwise]],
  '8':[[-7.5,-34.2,26.4,2.4],[28.5,-8.4,9,2.4,lengthwise]]
};

function fits(at,n,walk,w=.592,d=.292){
  for(const i of [-1,0,1])for(const j of [-1,0,1]){
    if(!onFloor(add(along(at,n,i*w),n,j*d),walk))return false;
  }
  return true;
}

export function laboratoryLights(plan){
  const lights=[];
  for(const [fixed,start,end,step,n=across] of rows[plan.key]){
    for(let t=start;t<end-.01;t+=step){
      const at=n===across?[t,fixed]:[fixed,t];
      if(fits(at,n,plan.walk)&&lights.every(l=>dist(l.at,at)>1.83))lights.push({at,n});
    }
  }
  return lights;
}

// A flat luminous face and coplanar white dividers do not need twelve
// triangles each. Leave a physical lip round the opening and keep the
// light-map footprint independent of the number of blades.
const plane=new PlaneGeometry(1,1);
function under(b,p,n,y,w,d,colour,key='solid'){
  const mat=new Matrix4().makeRotationY(Math.atan2(n[0],n[1]));
  mat.multiply(new Matrix4().makeRotationX(Math.PI/2));
  mat.scale(new Vector3(w,d,1)).setPosition(p[0],y,p[1]);
  b.emit(key,plane,mat,colour);
}

const diffuserHeight=2.676;
function tray(b,p,n){
  b.box(p,2.696,1.198,.029,.598,0xc9c7bc,'metal',n);
  under(b,p,n,2.679,1.166,.567,0x787a75);
  under(b,p,n,diffuserHeight,1.139,.547,0xbecbd5,'lamp');
  b.lighting?.fixture(p,diffuserHeight,1.139,.012,.547,'lamp',n);
  // Two bright tubes and their silver reflectors show through the
  // cross-blades. Only the complete fitting contributes to the light map.
  for(const s of [-1,1]){
    const tube=add(p,n,s*.132);
    under(b,tube,n,2.675,1.133,.147,0xdce8f1,'lamp');
    under(b,tube,n,2.673,1.131,.046,0xffffff,'lamp');
  }
  for(let j=-5;j<=5;j++)under(b,along(p,n,j*.095),n,2.667,.009,.559,0xd3d7d6,'metal');
  b.box(p,2.67,1.154,.018,.009,0xd4d9d9,'metal',n);
}

function soffit(b,p,w,d,spots){
  b.box(p,2.652,w,.103,d,0xf5f1e8,'plaster');
  for(const spot of spots){
    b.post(spot,2.601,.016,.206,0x8b8881,'metal');
    b.post(spot,2.591,.011,.17,0xfff9e9,'lamp');
  }
}

export function laboratoryCeiling(above,plan){
  if(above.lighting)above.lighting.labDiffuser=diffuserHeight;
  above.plate(plan.outline,2.709,0xf3eee5,'fibre',plan.voids);
  const lights=laboratoryLights(plan);
  const free=(p,n)=>fits(p,n,plan.walk,.28,.28)&&lights.every(l=>dist(p,l.at)>.82);
  for(const [i,{at,n}] of lights.entries()){
    tray(above,at,n);
    const p=along(at,n,.9);
    if(free(p,n)){
      above.post(p,2.69,.038,.074,0xc2bbb0,'metal');
      above.post(p,2.651,.057,.028,0x6d4332,'metal');
      above.post(p,2.621,.009,.048,0xafa594,'metal');
    }
    if(i%4!==2)continue;
    const vent=add(along(at,n,.3),n,1.2);
    if(!free(vent,n))continue;
    above.box(vent,2.696,.595,.031,.595,0xe0dfd6,'solid',n);
    under(above,vent,n,2.677,.53,.53,0x777670);
    for(let j=-7;j<=7;j++)under(above,along(vent,n,j*.034),n,2.672,.019,.53,0xc4c3b8);
  }
  if(plan.key==='1'){
    soffit(above,[21.54,10.6],2.78,12.58,[[21.45,5.53],[21.45,8.07],[21.45,10.61],[21.45,13.15],[21.45,15.69]]);
    soffit(above,[-26.86,7.09],8.92,4.21,[[-23.88,6.36],[-26.21,7.42],[-28.84,6.36]]);
  }
}

// CEDARS lists people and loose furniture separately. The equipment is
// stored or in use as in the reference photographs, never a grid of seats.
import floors from './plans.json';
import {roomSection} from './roomSection.js';
import {makeVenue,rectangular} from './venue.js';

const left=Math.PI/2,right=-left,back=Math.PI;
const tableLength=1.8288,depth=.6096;
const setups={CY302:projectorRoom,CY105:hall,CY101:practice,CY102:music,CY103:band,CY104:study,CYG04:meeting};
export const hasAmenities=item=>item?.b==='CYMAC'&&Object.hasOwn(setups,item.code);

// A door visible in a room photograph is not a confirmed route into it.
// Only the 3/F drawing and the photographed approach to 105 have arrivals.
function room(w,area,x,width){
  return rectangular(w,area/w,[{at:[x,area/w],face:[0,1],edge:2,w:width}]);
}

function arrange(shape,code,eye,aim,height,fov){
  const estimated=code!=='CY302'&&code!=='CY105';
  const plan=makeVenue(shape,{
    amenity:code,estimated,height,whiteFixtures:true,wallDepths:{lining:.094,door:.181},
    qualification:(code==='CY302'?'The two entrances follow the 3/F plan. ':
      code==='CY105'?'The entrance follows the photographed lobby. The hall proportions are estimated. ':
      'The proportions and entrance are estimated. The walk stops at a nearby landmark. ')+
      'Furniture is movable. The layout is an example.'
  });
  plan.maxTier=0;
  plan.camera=[[eye[0],1.625,eye[1]],aim];
  plan.fov=fov;
  const put=(kind,x,z,w,d,angle=0,details={})=>{
    plan.venue.obstacles.push({kind,x,z,w,d,angle,...details});
  };
  const tables=(x,z,n,angle=0)=>{
    for(let i=0;i<n;i++){
      const gap=(tableLength+.012)*(i-(n-1)/2);
      put('table',x+gap*Math.cos(angle),z-gap*Math.sin(angle),tableLength,depth,angle);
    }
  };
  const stack=(x,z,n,count,angle=0)=>{
    for(let i=0;i<n;i++){
      const gap=.55*(i-(n-1)/2);
      put('chairs',x+gap*Math.cos(angle),z-gap*Math.sin(angle),.508,.604,angle,{count});
    }
  };
  const piano=(x,z,a)=>{
    put('piano',x,z,1.51,.622,a);
    put('bench',x+.712*Math.sin(a),z+.712*Math.cos(a),.622,.344,a);
  };
  return {plan,put,tables,stack,piano};
}

export function amenityRoom(item){
  return setups[item.code](item.code);
}

function projectorRoom(code){
  const drawing=floors.find(p=>p.id==='CYCC_3').rooms.find(r=>r.codes.includes(code));
  const shape=roomSection(drawing,[0,1]);
  const {plan,put,tables,stack}=arrange(shape,code,[-4.897,6.413],[2.67,1.309,2.971],2.832,83);
  for(const door of shape.doors)door.look=[3.854,1.405,3.45];
  // Long window wall with a structural pier between the mobile panels.
  for(const z of [.017,8.804])put('pier',2.447,z,.7,.7);
  tables(5.999,4.644,3,right);
  tables(-6.01,5.228,2,left);
  tables(-4.735,.489,1);
  tables(4.055,8.369,1,back);
  tables(-1.107,8.355,1,back);
  tables(-6.004,1.074,1,left);
  stack(-2.438,.531,5,8);
  stack(3.925,7.635,5,8,back);
  for(const x of [-.303,1.259,3.726])put('mirror',x,.475,1.52,.6);
  put('board',5.497,.576,1.632,.599);
  put('board',-4.792,7.368,1.481,.552,back);
  return plan;
}

function hall(code){
  const shape=room(19.1,313,6.996,1.62);
  const {plan,put,tables,stack,piano}=arrange(shape,code,[6.715,shape.d-1.081],[.984,.677,5.033],3.678,97);
  shape.doors[0].look=[2.087,1.002,6.982];
  for(const x of [-4.5,4.5])put('pier',x,5.29,.682,.682);
  tables(0,12.678,4,back);
  for(const x of [-3.377,3.377])tables(x,8.661,4,x<0?left:right);
  for(const x of [-6.355,-2.21,2.21,6.355])stack(x,.685,5,8);
  stack(-8.88,5.66,5,8,left);
  // The handrail stands off the wall well beyond the mirror face.
  put('barre',9.307,8.2,.416,15.46);
  piano(-6.857,shape.d-.399,back);
  return plan;
}

function practice(code){
  const shape=room(9.75,78,-3.8,1.522);
  const {plan,put,tables,stack,piano}=arrange(shape,code,[-3.997,7.119],[-2.779,1.19,1.666],2.868,91);
  stack(-2.939,.608,5,6);
  tables(-1.756,7.548,1,back);
  for(let i=0;i<4;i++)put('folded',-.916+i*.626,1.186,tableLength,.57,left);
  for(let i=0;i<3;i++)put('folded',4.26-i*.62,1.248,tableLength,.57,right);
  for(const z of [3.97,5.971])put('board',4.416,z,1.656,.604,right);
  piano(.493,7.573,back);
  return plan;
}

function music(code){
  const shape=room(4,20,-1.237,.935);
  // The acoustically lined wall faces the sofa. The far folding table
  // leaves a passage alongside the keyboard bench.
  const {plan,put,piano,stack}=arrange(shape,code,[-1.55,4.48],[.376,1.023,2.04],2.58,87);
  piano(1.58,3.068,right);
  stack(1.554,1.552,1,4,right);
  stack(-.287,.51,1,1);
  put('table',-.342,1.66,1.524,.762,left,{fixed:true});
  put('sofa',-1.554,1.541,1.514,.754,left);
  put('dryer',-1.742,3.04,.373,.354,left);
  return plan;
}

function band(code){
  const shape=room(6,33,-2.29,.925);
  const {plan,put,piano}=arrange(shape,code,[-2.427,4.921],[.263,1.224,.684],2.647,91);
  put('drums',1.563,1.334,2.217,1.929,-.365);
  put('keys',2.294,3.421,1.34,.433,right);
  put('armchair',2.569,4.461,.556,.565,-1.91);
  put('table',-.971,5.103,1.676,.61,back,{wood:true});
  for(const x of [-1.318,-.592])put('armchair',x,4.433,.563,.557);
  piano(-2.555,2.921,left);
  put('cajon',-2.538,1.816,.324,.362,.26);
  for(const [x,z,a,w] of [[-1.536,1.569,.66,.482],[-.544,2.858,.021,.381],[.668,4.692,-.511,.626]])
    put('amp',x,z,w,.271,a);
  put('mic',.035,2.198,.596,.554);
  for(const [x,z,a] of [[.725,2.991,.03],[1.509,2.798,.599]])put('stand',x,z,.537,.501,a);
  return plan;
}

// CEDARS lists 104 and 104(A) together. The two photographs face in
// opposite directions in the same room. Use the ceiling grid and the
// internal window for scale, never the combined 78 square metres.
function study(code){
  const w=5.4,d=9.6;
  const shape=rectangular(w,d,[{at:[-1.99,d],face:[0,1],edge:2,w:1.017}]);
  const {plan,put}=arrange(shape,code,[-1.934,9.131],[.843,1.036,3.412],2.571,93);
  plan.venue.qualification='This is the photographed study area. The dimensions are estimated. The combined capacity covers 104 and 104(A). The door is unconfirmed. Tap your HKU student or staff card to enter.';
  const desk=(x,z,sign)=>{
    put('table',x,z,1.524,.61,0,{braced:true});
    for(const side of [-1,1])put('chairs',x+side*.366,z+sign*.571,.501,.51,sign>0?back:0,{count:1});
  };
  for(let i=0;i<5;i++){
    desk(-1.825,.931+i*1.527,1);
    desk(1.825,d-.931-i*1.527,-1);
  }
  desk(0,.4,1);
  desk(0,d-.4,-1);
  put('chairs',1.105,.445,.506,.599,0,{count:2});
  put('chairs',-1.105,d-.445,.506,.599,back,{count:3});
  return plan;
}

function meeting(code){
  const shape=rectangular(5.52,32/5.52,[{at:[2.76,1.408],face:[1,0],edge:1,w:1.013}]);
  const {plan,put,stack}=arrange(shape,code,[-.419,shape.d-1.119],[.158,1.186,1.267],2.755,98);
  for(const z of [1.729,2.346,2.963])put('table',0,z,tableLength,depth);
  stack(-2.338,1.092,1,8,left);
  stack(-2.338,1.676,1,7,left);
  for(const x of [-1.819,-.135])put('mirror',x,shape.d-.402,1.596,.616,back);
  put('board',2.305,4.568,1.678,.537,right);
  return plan;
}

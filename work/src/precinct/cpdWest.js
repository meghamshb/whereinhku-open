import {Group,MeshStandardMaterial,DoubleSide} from 'three';
import plans from '../inside/plans.json';
import {grid,gridYaw} from './grid.js';
import {Batch} from '../inside/batch.js';
import {courtArms,universityName} from './cpdArms.js';

// G/F sheet, east edge of the context block beside the western lawn.
// +X follows the wall north. The brick recess faces the lawn (+Z).
const plan=plans.find(p=>p.b==='CPD'&&p.key==='G');
const [north,south]=plan.blocks[1].outline.slice(3,5);
const dx=north[0]-south[0],dn=south[1]-north[1];
const width=Math.hypot(dx,dn);
const [east,n]=grid(plan.gridOrigin[0]+(south[0]+north[0])/2,
  plan.gridOrigin[1]-(south[1]+north[1])/2,0);
const origin=[east,plan.streetHeight,-n];
const yaw=gridYaw+Math.atan2(dn,dx);

// Tile courses and expansion joints follow the same datum round the
// returns. The packed facing map repeats in metres, not box fractions.
function brickwork(b){
  const inside=9.264,lip=(width-inside)/2,lintel=4.556,top=7.28;
  // Both packed upper shells reach 306 mm in front of the plan at
  // the north end. Keep the returns, lintel and coping clear of them.
  const front=.325,tile=0xd18b67;
  b.box([0,.003],top/2,width,top,.176,tile,'wall');
  for(const side of [-1,1]){
    const x=side*(width-lip)/2;
    b.box([x,front-.125],lintel/2,lip,lintel,.25,tile,'wall');
    b.box([side*(inside/2-.018),.095],lintel/2,.038,lintel,.019,0x563927);
  }
  b.box([0,front-.125],(top+lintel)/2,width,top-lintel,.25,tile,'wall');
  b.box([0,front-.121],lintel-.012,inside,.028,.236,0x76442e);
  for(const x of [-3.017,3.017]){
    b.box([x,.095],lintel/2,.025,lintel,.008,0x97705a);
    b.box([x,front+.006],(top+lintel)/2,.038,top-lintel,.012,0xbba392);
  }
  b.box([0,front-.127],top+.034,width+.036,.068,.284,0x99796b,'metal');
  const {v,n,uv}=b.group('wall');
  for(let j=0,i=0;j<v.length;j+=3,i+=2){
    uv[i]=Math.abs(n[j])>.5?v[j+2]:v[j];
    uv[i+1]=Math.abs(n[j+1])>.5?v[j+2]:v[j+1];
  }
}

function westPanel(facing){
  const g=new Group();
  g.name='CPD · West courtyard';g.position.set(...origin);g.rotation.y=yaw;
  const wall=new MeshStandardMaterial({
    vertexColors:true,side:DoubleSide,map:facing[0],roughness:.76,
    bumpMap:facing[1],bumpScale:.005
  });
  const b=new Batch(g,new Map([['wall',wall]]));
  brickwork(b);
  courtArms(b,g,3.748,.099);
  universityName(g,2.432,.107);
  b.flush(true);
  g.traverse(o=>{
    if(!o.isMesh)return;
    Object.assign(o.userData,{district:true,place:'CPD',decoration:true,noTrace:true});
  });
  return g;
}

// As on the north face of Tang, leave the relief and lettering out of
// the initial upload until a walk or the overview brings them into view.
export function cpdWest(parent,maps){
  let panel;
  return eye=>{
    const near=(eye.x-east)**2+(eye.y-origin[1])**2+(eye.z+n)**2<122**2;
    if(near&&!panel){
      panel=westPanel(maps.get('facing'));
      parent.add(panel);
    }
    if(panel)panel.visible=near;
  };
}

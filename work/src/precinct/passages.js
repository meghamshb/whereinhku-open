// Landmark details for walks that leave the cutaway and use the full
// district. Each fit uses the same drawing and transform as the route.
import {Group,Vector3} from 'three';
import {knowlesFloor} from './knowlesGrade.js';
import {cymBlocked} from './cymPlan.js';
import {tangFloor} from './tangCourt.js';
import {asianFloor} from './diningPlan.js';
import {onPlan} from './grid.js';
import {dispose} from '../assets.js';
import {Batch,inRing} from '../inside/batch.js';
import {campusFrame} from '../inside/routeFloor.js';
import {podiumLockers} from '../inside/podiumLockers.js';
import {streetObstacles} from '../inside/streetObstacles.js';
import {leeDetails} from '../inside/leeDetails.js';
import {knowlesLobby} from './knowlesLobby.js';
import plans from '../inside/plans.json';

// The 3.21 and 3.24 TALIC photos show one continuous warm edge and a
// white skirting, including the thresholds. Keep the original door sets.
function teachingWing(b){
  const start=21.229,end=38.862,z=26.276;
  const span=end-start,centre=(start+end)*.5;
  b.box([centre,z+.157],.012,span,.007,.289,0xd6a87b,'oak');
  b.box([centre,z+.307],.013,span,.006,.011,0x674c37);
  // Two physical wall runs in each classroom bay, leaving the timber
  // door sets and their metal thresholds completely clear.
  for(let i=0;i<4;i++){
    const x=start+i*4.451;
    for(const [a,c] of [[x,x+.097],[x+1.307,x+4.28]]){
      b.box([(a+c)*.5,z+.021],.052,c-a,.094,.037,0xf5f1e7);
    }
  }
  // The grey ceiling grid belongs on the other side of the junction.
  // Follow the slot in the existing survey and keep the two light rows
  // in their original positions under a shallow plaster soffit.
  const x0=20.95,x1=39.034,z1=30.861;
  b.box([(x0+x1)/2,(z+z1)/2],3.32,x1-x0,.032,z1-z,0xf8f4ed);
  b.box([(x0+x1)/2,27.736],3.304,x1-x0,.009,.078,0x846e55);
  b.box([(x0+x1)/2,27.736],3.299,x1-x0,.005,.042,0x312d27);
  for(let i=0;i<6;i++)for(const depth of [26.785,29.824]){
    const at=[21.6065+i*3.221,depth];
    b.post(at,3.303,.017,.158,0x716e69,'metal');
    b.post(at,3.293,.006,.124,0xfff8e9,'lamp');
  }
}

export function passages(parent,knowlesCovers){
  const sections=[];
  function section(id,x,z,draw,covers){
    const plan=plans.find(p=>p.id===id);
    const frame=campusFrame(plan);
    const centre=new Vector3(x,1.5,z).applyMatrix4(frame);
    let group;
    sections.push(eye=>{
      const distance=centre.distanceToSquared(eye);
      const height=Math.abs(eye.y-centre.y);
      const near=distance<=32*32&&height<=4.1;
      if(covers)for(const panel of covers)panel.visible=!near;
      if(!near){
        if(group){
          group.visible=false;
          if(distance>52*52||height>9){dispose(group);group=null}
        }
        return;
      }
      if(!group){
        group=new Group();
        group.name='Walk fittings · '+id;
        group.applyMatrix4(frame);
        const b=new Batch(group);
        draw(b,group,plan);
        b.flush(true);
        group.traverse(o=>{
          if(!o.isMesh)return;
          Object.assign(o.userData,{district:true,place:plan.b,noTrace:true,decoration:true});
          o.castShadow=false;
          o.raycast=()=>{};
        });
        parent.add(group);
      }
      group.visible=true;
    });
  }
  section('CPD_3',12,-16,podiumLockers);
  section('CPD_3',30,26,teachingWing);
  section('KB_1',0,1,knowlesLobby,knowlesCovers);
  section('JL_1',0,0,leeDetails);
  section('JL_G',0,0,leeDetails);
  const masks=Object.entries(streetObstacles).map(([id,rings])=>{
    const plan=plans.find(p=>p.id===id);
    return {h:plan.streetHeight,local:campusFrame(plan).invert(),rings};
  });
  const point=new Vector3();
  // A free campus walk also permits movement near a route segment. Keep
  // its physical clearance identical to moving within the floor drawing.
  parent.userData.blockedByFittings=(p,h)=>{
    if(tangFloor(p,h)===null)return true;
    const plan=onPlan(...p);
    if(cymBlocked(plan,h)||asianFloor(plan,h)===null||knowlesFloor(plan,h)===null)return true;
    for(const mask of masks){
      if(Math.abs(h-mask.h)>.49)continue;
      point.set(p[0],h,p[1]).applyMatrix4(mask.local);
      if(mask.rings.some(r=>inRing([point.x,point.z],r)))return true;
    }
    return false;
  };
  return eye=>{for(const choose of sections)choose(eye)};
}

import * as T from 'three';
import {grid,gridYaw} from '../precinct/routes.js';
import {buildInterior,destinations} from './interior.js';

// The cutaway sits exactly where this drawing meets the full campus.
// Both walks can use the same camera, pins, arrow positions and compass.
export function campusFrame(plan){
  const [e,n,h]=grid(...plan.gridOrigin,plan.streetHeight);
  const yaw=gridYaw+T.MathUtils.degToRad(plan.streetYaw||0);
  return new T.Matrix4().makeRotationY(yaw).setPosition(e,h,-n);
}

// A two-level trip is shown as a pair of drawings with the lift banks
// aligned. Only the overview moves. Walks use measured campus positions.
export function floorSheets(trip){
  const {startItem:from,endItem:to,points,skip}=trip;
  const a=destinations.get(from.code),b=destinations.get(to.code);
  if(!a||!b||!['KK','CPD'].includes(a.plan.b)||a.plan.b!==b.plan.b)return;
  const pair=a.plan!==b.plan;
  if(skip.size!==(pair?1:0))return;
  const [split=points.length]=skip;
  const podium=a.plan.b==='CPD';
  const offset=podium?-(Math.max(a.plan.size[0],b.plan.size[0])*.5+7):21;
  const sheets=(pair?[a,b]:[b]).map(({plan,room},i)=>{
    const frame=campusFrame(plan);
    // The archived K.K. Leung plans have south at the top. Depart on
    // the left, then pick up the second line at the same lift on the right.
    const dx=pair?(i?-offset:offset):0,dy=a.plan.streetHeight-plan.streetHeight;
    frame.premultiply(new T.Matrix4().makeTranslation(dx,dy,0));
    const outline=plan.outline.map(([x,z])=>new T.Vector3(x,1,z).applyMatrix4(frame).toArray());
    return {plan,room,frame,outline,dx,dy};
  });
  const trail=points.map(([x,y,z],i)=>{
    const {dx,dy}=sheets[i<split?0:1];
    const spur=sheets[i<split?0:1].plan.spur;
    const flat=spur&&y>=a.plan.streetHeight-dy&&y<=a.plan.streetHeight-dy+spur.rise+.001;
    return [x+dx,flat?a.plan.streetHeight:y+dy,z];
  });
  if(trail.some(p=>Math.abs(p[1]-a.plan.streetHeight)>.02))return;
  const lifts=pair?[trail[split-1],trail[split]]:[];
  return {sheets,trail,lifts,outline:sheets.flatMap(s=>s.outline)};
}

export function routeFloor(world,trip){
  const layout=floorSheets(trip);
  if(!layout)return;
  const root=new T.Group();
  const models=layout.sheets.map(({plan,room,frame},i)=>{
    const model=buildInterior(plan,room);
    model.group.applyMatrix4(frame);
    if(i)model.ground.visible=model.grid.visible=false;
    root.add(model.group);
    return model;
  });
  world.scene.add(root);
  function show(on){
    root.visible=on;
    world.inside=on;
    world.interiorRoot=on?root:null;
    world.layers.visible=!on;
    world.controls.minDistance=on?3.9:world.exteriorMin;
    world.light(world.quality);
  }
  show(true);
  return {...layout,show,remove(){
    if(root.visible)show(false);
    root.removeFromParent();
    for(const model of models)model.remove();
  }};
}

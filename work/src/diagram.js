import {add,along,bounds,inRing} from './inside/batch.js';
import {zones,pinList} from './places.js';
import {onPlan,gridYaw} from './precinct/routes.js';
import campus from './campusThumb.json';
import sassoon from './sassoonThumb.json';
import cyberport from './cyberportThumb.json';
import dental from './dentalThumb.json';
import north from './northThumb.json';
const thumbs={campus:[[...campus[0],...north[0]],[...campus[1],...north[1]]],sassoon,cyberport,dental};

export function mapArt(zone){
  const layer=document.createElement('canvas');
  layer.width=2480;layer.height=2100;
  const ctx=layer.getContext('2d');
  ctx.fillStyle='#b2c69d';ctx.fillRect(0,0,2480,2100);
  const [x,y,z]=zones[zone].center;
  ctx.translate(1240-2*x,1050-2*z);ctx.scale(2,-2);
  const [polys,walks]=thumbs[zone]||[[],[]];
  function trace(routes,closed){
    ctx.beginPath();
    for(const path of routes){
      ctx.moveTo(...path[0]);
      for(let i=1;i<path.length;i++)ctx.lineTo(...path[i]);
      if(closed)ctx.closePath();
    }
  }
  ctx.strokeStyle='#e8e6cf';ctx.lineWidth=26;ctx.lineCap='round';ctx.lineJoin='round';
  trace(walks,false);ctx.stroke();
  ctx.lineWidth=6;ctx.strokeStyle='#fffced';ctx.stroke();
  for(const group of polys){
    trace([group],true);ctx.lineWidth=9;ctx.strokeStyle='#ece8d7';ctx.stroke();
    ctx.fillStyle='#d7cebc';ctx.fill();ctx.lineWidth=1.7;ctx.strokeStyle='#b8ad99';ctx.stroke();
  }
  return layer;
}

function plot(ctx,points,close=false){
  if(!points?.length)return false;
  ctx.beginPath();ctx.moveTo(...points[0]);
  for(const p of points.slice(1))ctx.lineTo(...p);
  if(close)ctx.closePath();
  return true;
}
function line(ctx,path,color,width,close=false){
  if(!plot(ctx,path,close))return;
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function shape(ctx,path,fill,stroke,width){
  if(!plot(ctx,path,true))return;
  ctx.fillStyle=fill;ctx.fill();
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
}
function spot(ctx,[x,z],color,r,w){
  ctx.beginPath();ctx.arc(x,z,r,0,2*Math.PI);
  ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#fffdf8';ctx.lineWidth=w;ctx.stroke();
}
function route(ctx,points,u,skip){
  if(!points?.length)return;
  ctx.beginPath();
  for(const [i,p] of points.entries()){
    if(i===0||skip?.has(i))ctx.moveTo(...p);
    else ctx.lineTo(...p);
  }
  ctx.strokeStyle='#fffffb';ctx.lineWidth=7*u;ctx.stroke();
  ctx.strokeStyle='#d3272c';ctx.lineWidth=3.75*u;ctx.stroke();
  spot(ctx,points[0],'#1c1c1e',5.7*u,2.5*u);
  spot(ctx,points.at(-1),'#d3272c',5.7*u,2.5*u);
}
export function drawPlan(ctx,plan,room,active,u){
  const wall=Math.max(.14,1.25*u);
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.save();
  ctx.shadowBlur=8;ctx.shadowColor='#2332262d';
  shape(ctx,plan.outline,'#fffdf7','#545d56',wall);
  ctx.restore();
  for(const poly of plan.voids)shape(ctx,poly,'#bed0a9','#6f8978',wall*.72);
  for(const el of plan.blocks){
    const stairs=el.kind==='stairs'||el.kind==='mwt1stairs',lift=el.kind==='lift';
    const box=bounds(el.outline);
    shape(ctx,el.outline,el.kind==='planter'?'#92af8e':el.kind==='locker'?'#f3d778':stairs?'#e9efe9':lift?'#c6dcd6':'#d4d6d0','#999f94',wall*.63);
    if(stairs||lift){
      ctx.save();ctx.clip();
      const {c:[x,z],w,d}=box;
      if(stairs){
        const n=Math.min(32,Math.ceil(Math.max(w,d)/.42));
        for(let i=1;i<n;i++){
          const t=i/n-.5;
          line(ctx,w>d?[[x+w*t,z+d*.5],[x+w*t,z-d*.5]]:[[x-w*.5,z+d*t],[x+w*.5,z+d*t]],el.kind==='mwt1stairs'?'#a45129':'#899d91',wall*.4);
        }
      }else{
        for(const dir of [-1,1])line(ctx,[[x-w*.5,z-d*.5*dir],[x+w*.5,z+d*.5*dir]],'#6c968b',wall*.48);
      }
      ctx.restore();
    }
  }
  for(const r of [...(plan.spaces||[]),...plan.rooms]){
    if(!r.outline)continue;
    const chosen=r===room;
    const color=chosen?'#f1c8b4':r.codes.length?'#dfeae6':'#e4e7e1';
    shape(ctx,r.outline,color,chosen?'#9f4542':'#6a807a',wall);
    for(const i of r.openEdges||[])line(ctx,[r.outline[i],r.outline[(i+1)%r.outline.length]],color,wall*1.14);
    if(r.approachOnly)continue;
    for(const d of r.doors){
      const a=along(d.at,d.face,-d.w*.49),b=along(d.at,d.face,d.w*.49);
      line(ctx,[a,b],'#fffdf7',wall*1.38);
      line(ctx,[a,b],d===active?'#d3272c':'#827064',Math.max(.08,u));
      line(ctx,[add(a,d.face,-.13),add(a,d.face,.13)],'#423c37',wall);
      line(ctx,[add(b,d.face,-.13),add(b,d.face,.13)],'#423c37',wall);
    }
  }
  for(const item of plan.lines){
    if(item.kind==='portal'){
      for(const pt of item.points)spot(ctx,pt,'#8b6945',Math.max(u,.1),.03);
    }else line(ctx,item.points,item.kind==='wall'?'#5c655c':'#898f8b',wall);
  }
  route(ctx,active.route,u);
  if(active.face&&!room.approachOnly)line(ctx,[along(active.at,active.face,-active.w*.52),along(active.at,active.face,active.w*.52)],'#d3272c',Math.max(4*u,.2));
}
export function positionArrow(ctx,x,z,yaw,r,color='#1c1c1e'){
  ctx.save();ctx.translate(x,z);ctx.rotate(-yaw);
  ctx.beginPath();ctx.moveTo(0,-r*1.32);ctx.lineTo(r*.82,r);ctx.lineTo(0,r*.58);ctx.lineTo(-r*.82,r);ctx.closePath();
  ctx.lineWidth=r*.26;ctx.lineJoin='round';ctx.fillStyle=color;ctx.strokeStyle='#fff';
  ctx.shadowColor='#33292676';ctx.shadowBlur=5;ctx.stroke();ctx.fill();ctx.restore();
}

// One plan projection for a room walk and the last leg of a campus
// route. The camera and floor plan use different grid norths.
export function floorInset(ctx,plan,room,active,[x,z],yaw){
  const u=Math.min(37,Math.max(14,Math.max(...plan.size)*.62))/332;
  ctx.fillStyle='#d8ded4';ctx.fillRect(0,0,332,332);
  ctx.save();
  ctx.translate(166,166);ctx.scale(1/u,1/u);ctx.translate(-x,-z);
  drawPlan(ctx,plan,room,active,u*1.58);
  positionArrow(ctx,x,z,yaw,u*21.5);
  ctx.restore();
}
function groundInset(ctx,areas,[x,z],yaw,trip,here){
  // A wider context outside keeps the two basins and sheltered path visible.
  const u=(here.water?39:24)/332;
  ctx.fillStyle='#d8ded4';ctx.fillRect(0,0,332,332);
  ctx.save();
  ctx.translate(166,166);ctx.scale(1/u,1/u);ctx.translate(-x,-z);
  ctx.lineJoin='round';
  for(const area of areas){
    shape(ctx,area.outline,'#fffdf7','#566862',u*3.2);
    for(const obstacle of area.blocks)shape(ctx,obstacle,'#d4d9cf','#7e9083',u*1.52);
    for(const bed of area.planting||[])shape(ctx,bed,'#b6d0a5','#6f9071',u*1.45);
    for(const basin of area.water||[])shape(ctx,basin,'#a7d2d6','#477e8b',u*2.11);
    if(area.stairs)shape(ctx,area.stairs,'#c3ded5','#538678',u*1.46);
  }
  // Keep only the stretch on this level. Drawing the whole journey
  // would show the two stair flights running back across reception.
  if(trip){
    const points=[],skip=new Set();
    let previous=-2;
    for(const [i,[px,h,pz]] of trip.points.entries()){
      if(Math.abs(h-here.height)>.64)continue;
      if(previous!==i-1||trip.skip?.has(i))skip.add(points.length);
      const [e,n]=onPlan(px,pz);
      points.push([e,-n]);previous=i;
    }
    route(ctx,points,u*1.56,skip);
  }
  positionArrow(ctx,x,z,yaw,u*21.5);
  ctx.restore();
}
export function campusInset(ctx,art,zone,controls,walker,yaw,levels,insets){
  // Pick the level from the live position, including when someone steps
  // off the guided path. On stairs or outside, keep the campus context.
  if(walker.going&&zone==='campus'&&insets?.length){
    const [e,n]=onPlan(...walker.pos),pos=[e,-n];
    const here=insets.find(p=>Math.abs(walker.y-p.height)<.35&&inRing(pos,p.outline));
    if(here){
      groundInset(ctx,insets.filter(p=>p.height===here.height),pos,yaw-gridYaw,walker.trip,here);
      return here.label;
    }
  }
  const plan=walker.going&&zone==='campus'&&levels.find(p=>Math.abs(walker.y-p.streetHeight)<.35);
  if(plan){
    const [e,n]=onPlan(...walker.pos);
    const pos=[e-plan.gridOrigin[0],plan.gridOrigin[1]-n];
    if(inRing(pos,plan.outline)&&!plan.voids.some(v=>inRing(pos,v))){
      const from=plan.rooms.find(r=>r.codes.includes(walker.trip?.start.id));
      const room=from||plan.rooms.find(r=>r.codes.includes(walker.trip?.end.id));
      const route=from?from.route.slice().reverse():room?.route;
      floorInset(ctx,plan,room,{route},pos,yaw-gridYaw);
      return 'Chi Wah · '+plan.key+'/F';
    }
  }
  const {x,z}=controls.target;
  const u=walker.going?104/332:Math.max(235,controls.getDistance()*1.6)/320;
  ctx.fillStyle='#bccfa9';ctx.fillRect(0,0,332,332);
  ctx.save();ctx.translate(166,166);ctx.scale(1/u,1/u);ctx.translate(-x,-z);
  if(art){
    const [east,,south]=zones[zone].center;
    ctx.drawImage(art,east-620,south-525,1240,1050);
  }
  if(walker.going&&walker.trip){
    ctx.lineJoin='round';ctx.lineCap='round';
    route(ctx,walker.route,u*1.8,walker.trip.skip);
  }
  ctx.restore();
  positionArrow(ctx,166,166,yaw,walker.going?18:22);
}

// Uses the same perspective camera and orbit controls as the 3D viewer, constrained
// to a plan view. Coordinates below are in metres except for labels and line widths.
export class Diagram{
  constructor(world){
    this.world=world;this.ctx=world.canvas.getContext('2d');
  }
  draw(place,inside,trip){
    const w=this.world,ctx=this.ctx;
    const p=w.project([0,0,0]),scale=innerHeight/(Math.tan(w.camera.fov*Math.PI/360)*2*w.controls.getDistance());
    const ratio=w.canvas.width/innerWidth;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.fillStyle=w.inside?'#eef1ed':'#bccfa9';ctx.fillRect(0,0,innerWidth,innerHeight);
    ctx.lineJoin='round';ctx.lineCap='round';
    ctx.translate(p.x,p.y);ctx.scale(scale,scale);
    if(w.inside){drawPlan(ctx,inside.plan,inside.room,inside.active,1/scale);return}
    if(w.zone!==this.zone){this.zone=w.zone;this.art=mapArt(this.zone)}
    const [x,y,z]=zones[this.zone].center;
    ctx.drawImage(this.art,x-620,z-525,1240,1050);
    for(const b of pinList)if(b.zone===this.zone){
      const q=[b.xyz[0],b.xyz[2]],chosen=b===place||place?.food&&!place.modelled&&place.id!=='UCR'&&place.host===b.id;
      spot(ctx,q,chosen?'#d3272c':'#78665d',(chosen?7:3.5)/scale,(chosen?2.5:1.15)/scale);
    }
    if(trip)route(ctx,trip.points.map(([x,y,z])=>[x,z]),1/scale,trip.skip);
  }
  pick(x,y){
    let near=null,best=23;
    for(const b of pinList)if(b.zone===this.world.zone){
      const p=this.world.project(b.xyz);
      const d=Math.hypot(p.x-x,p.y-y);
      if(d<best){near=b;best=d}
    }
    return near;
  }
}

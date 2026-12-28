import * as T from 'three';
import {$,icon} from './ui.js';
import {PACE,EYE,LEVEL,walkLens,screenControls,walkingMinutes} from './scale.js';
import {unit,diff,dist,add} from './inside/batch.js';
const clamp=T.MathUtils.clamp;
const guidedDescents=new Set(['hwFoot','hwDrive4','hwLanding5','hwCross4','a1Overpass','ghCourt','ghBend','ghRise','ghReturn','ghstairs','mbApron',
  'mbFork','mbWest','mbEntrance','mbHalf','mbStairE','mbStairW','mbLeft','mbRight','mbLowE','mbLowW','mbThird','mbStairs2','kkSteps','cyWindow','cyMusic','kkSouth',
  'physicsTurn','physicsFoot']);
const inExtension=node=>/^le[A-Z]|^LE[1-9]?$/.test(node.id);
const extensionFlight=leg=>leg?.kind==='stairs'&&Math.abs(leg.from.xyz[1]-leg.to.xyz[1])>.5&&inExtension(leg.to);
const down=(keys,...names)=>names.some(x=>keys.has(x))?1:0;
const heading=(a,b)=>Math.atan2(a[0]-b[0],a[1]-b[1]);
const turn=(from,to,k)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*k;

// The rear lift opens onto a close wall on the two teaching floors.
// Use the direction of the first walking segment on either side of the landing.
function mainGalleryHeading(leg){
  if(leg?.kind!=='walk'||(leg.from.id!=='mbLift1'&&leg.from.id!=='mbLift2'))return;
  const [x,,z]=leg.from.xyz,[a,,b]=leg.points[1];
  return Math.atan2(x-a,z-b);
}
export const lengthOf=path=>path.reduce((s,p,i)=>s+(i?dist(p,path[i-1]):0),0);
export function alongPath(path,d){
  for(let i=1;i<path.length;i++){
    const len=dist(path[i-1],path[i]);
    if(len>=d)return add(path[i-1],unit(diff(path[i],path[i-1])),Math.max(0,d));
    d-=len;
  }
  return path[path.length-1].slice();
}

// On stair returns, looking straight ahead briefly centres a wall.
// Begin the half turn before the landing, following the inside handrail.
function cornerTurn(leg,t){
  if(leg?.kind!=='stairs')return;
  const {from,to}=leg;
  const kk=from.id==='kkSteps'||to.id==='kkSteps';
  const cym=from.id==='cyWindow'&&to.id==='cyMusic'||from.id==='cyMusic'&&to.id==='cyWindow';
  if(kk||cym){
    // The central pair of points spans the level walk across the well.
    // Lead the bend by one stride in either direction, even after a seek.
    const points=leg.points,mid=points.length/2;
    let centre=leg.t0;
    for(let i=1;i<=mid;i++){
      const [x,y,z]=points[i],[a,b,c]=points[i-1];
      centre+=Math.hypot(x-a,y-b,z-c)*(i===mid?.5:1);
    }
    const dt=t-centre;
    if(dt< -7.65||dt>3.2)return;
    return {sign:from.id==='kkAtrium'||from.id==='cyWindow'?1:-1,
      turn:T.MathUtils.smoothstep(dt,-3.93,.73),
      weight:T.MathUtils.smoothstep(dt,-7.65,-6.55)*(1-T.MathUtils.smoothstep(dt,1.79,3.2))};
  }
  const side=leg.to.id.slice(-1);
  if(side!=='E'&&side!=='W')return;
  const up=leg.from.id==='mbStair'+side&&leg.to.id==='mbUpper'+side;
  if(!up&&!(leg.from.id==='mbUpper'+side&&leg.to.id==='mbStair'+side))return;
  const run=t-leg.t0;
  // The lower flight has a longer approach in the gallery. The two
  // turn points are at 11.0 and 10.1 m when measured along the walk.
  const left=(up?11:10.1)-run;
  if(left>5.74||left<-3.02)return;
  return {sign:(side==='E')===up?1:-1,turn:T.MathUtils.smoothstep(-left,-3.225,1.086),
    weight:T.MathUtils.smoothstep(left,-3.02,-1.87)*(1-T.MathUtils.smoothstep(left,4.41,5.74))};
}

// Between the two short East Gate flights the upper window is directly
// ahead. Keep the treads visible until the turn side is clear. Ease back
// to the normal viewing angle after the landing, whichever way it turns.
function eastSteps(trip,leg,t){
  if(leg.from.id==='mbUnderpass'&&leg.to.id==='mbApron')
    return T.MathUtils.smoothstep(t,leg.t1-5.6,leg.t1-1.44);
  if(leg.from.id==='mbApron'&&leg.to.id==='mbFork')return 1;
  if(leg.from.id==='mbFork'&&leg.to.id!=='mbApron'&&leg.t0>0&&
     trip.position(leg.t0-.001).leg?.from.id==='mbApron')
    return leg.to.id==='mbFront'?1-T.MathUtils.smoothstep(t,leg.t0+2.4,leg.t0+5.65):
      1-T.MathUtils.smoothstep(t,leg.t0,leg.t0+2.935);
  return 0;
}

// A common drag, keyboard and touch controller for room approaches and campus walks.
// The owner decides which points are walkable, and at what height.
export class Walker {
  constructor(world,onLeave){
    this.world=world;this.leave=onLeave;
    this.keys=new Set();
    this.mapLabel=world.canvas.getAttribute('aria-label');
    this.bind(world.canvas);
  }
  start({route,at,atEnd=false,yaw,pitch,frame,aimAt,lookAt,eye,canStand,endFace,endPitch=-.041,turnIn,maxLookAhead,
    stopShort=0,arrivalSpan=0,metresAfter=0,autoplay=false,caption='',inside=false,arrive,trip,follow}){
    const cam=this.world.camera;
    this.intro=null;this.metresAfter=metresAfter;
    this.clearPrompt();
    $('walkCue').replaceChildren();
    $('walkAhead').textContent=inside?caption:'';
    $('walkEta').hidden=true;
    this.going=true;this.route=route;this.canStand=canStand;
    this.height=eye||(()=>0);this.trip=trip;this.follow=follow;this.lookAt=lookAt;
    this.arrive=arrive;this.endFace=endFace;this.endPitch=endPitch;
    this.turnIn=turnIn??(inside?1.7:3.41);
    this.maxLookAhead=maxLookAhead;
    this.length=trip?trip.total-stopShort:route?lengthOf(route):0;
    this.t=atEnd?this.length:0;this.headBob=0;
    this.pos=(at||route.at(atEnd?-1:0)).slice();
    this.y=this.height(this.pos,undefined,this.t);
    this.yaw=yaw??(route&&route.length>1?heading(this.pos,lookAt||alongPath(route,1.55)):0);
    this.aimAt=aimAt;this.pitch=pitch??LEVEL;
    this.world.walkSpan=arrivalSpan;this.world.walkApproach=0;
    this.keys.clear();this.drag=null;
    this.inside=inside;this.frame=frame;this.ended=atEnd;this.roaming=false;
    this.world.mode='walk';this.world.controls.enabled=false;this.world.ease=null;
    // Free walks and links opened before the district loaded skip route planning.
    if(!inside)this.world.optics?.prepareWalk();
    cam.clearViewOffset();cam.near=.055;walkLens(this.world);
    $('walkHud').hidden=false;$('walkTitle').textContent=caption;
    $('playWalk').hidden=!route;$('restartWalk').hidden=!route;
    $('walkProgress').hidden=!route;
    document.body.dataset.walk='yes';
    this.setAuto(autoplay);
    this.positionCamera();
    this.world.invalidate(true);
    $('world').focus({preventScroll:true});
  }
  setAuto(state){
    if(!this.auto)this.pace=PACE;
    this.auto=!!(state&&this.route&&!this.ended);
    const play=$('playWalk');
    play.innerHTML=icon(this.auto?'pause':this.roaming?'route':'play')+
      '<span>'+(this.roaming?'Return':'Resume')+'</span>';
    play.title=this.auto?'Pause walk':this.roaming?'Return to route':this.ended?'Replay walk':'Follow path';
    play.setAttribute('aria-label',play.title);
    play.dataset.state=this.auto?'playing':'stopped';
    const hud=$('walkHud'),canvas=this.world.canvas;
    if(this.route)hud.dataset.guide=this.ended?'arrived':this.auto?'moving':'paused';
    else delete hud.dataset.guide;
    const done=this.ended&&!!this.route;
    $('leaveWalk').querySelector('span').textContent=done?'Done':'End';
    $('leaveWalk').setAttribute('aria-label',done?'Done':'End walk');
    const paused=hud.dataset.guide==='paused';
    $('walkNext').hidden=!this.route||this.inside&&this.ended;
    // Keep one exit, including its keyboard shortcut and focus order.
    // The bottom sheet belongs to an arrival or an unguided visit.
    if(paused){
      this.clearPrompt();
      const prompt=$('walkPrompt');
      prompt.textContent=this.gesture()+(this.roaming?' to return':' to resume');
      prompt.hidden=false;
      if($('leaveWalk').parentElement!==$('walkStrip'))$('walkStrip').append($('moreWalk'),$('leaveWalk'));
    }else{
      if(!this.auto||!this.hintTimer)this.clearPrompt();
      if($('leaveWalk').parentElement!==$('walkBar')){
        $('walkBar').prepend($('leaveWalk'));
        $('walkBar').append($('moreWalk'));
      }
    }
    if(this.route&&!this.ended){
      canvas.setAttribute('role','button');
      canvas.setAttribute('aria-controls','walkNext');
      canvas.setAttribute('aria-label',this.auto?'Pause walk':this.roaming?'Return to route':'Resume walk');
      canvas.setAttribute('aria-keyshortcuts','Enter Space');
    }else{
      for(const key of ['role','aria-controls','aria-keyshortcuts'])canvas.removeAttribute(key);
      canvas.setAttribute('aria-label',this.mapLabel);
    }
  }
  gesture(){
    return matchMedia('(pointer:coarse)').matches?'Tap map':'Click map';
  }
  clearPrompt(){
    clearTimeout(this.hintTimer);this.hintTimer=null;
    $('walkPrompt').hidden=true;
  }
  hintPause(){
    if(this.hintShown||!this.auto)return;
    this.hintShown=true;
    const prompt=$('walkPrompt');
    prompt.textContent=this.gesture()+' to pause';prompt.hidden=false;
    this.hintTimer=setTimeout(()=>this.clearPrompt(),4200);
  }
  estimate(leg){
    const eta=$('walkEta');
    if(this.ended||this.roaming){eta.hidden=true;return}
    // Don't count a ride as walking. The indoor guide takes over the
    // final corridor's distance when it reaches the building.
    const walked=leg?leg.walked+(leg.transfer?0:this.t-leg.t0):this.t;
    const minutes=walkingMinutes((this.trip?.metres??this.length)-walked+this.metresAfter);
    if(!minutes){eta.hidden=true;return}
    const arrival=Math.floor(Date.now()/60000)+minutes;
    if(!eta.hidden&&minutes===this.minutes&&arrival===this.arrivalMinute)return;
    this.minutes=minutes;this.arrivalMinute=arrival;
    const when=new Date(arrival*60000),clock=$('walkArrival');
    $('walkDuration').textContent=minutes+' min';
    clock.dateTime=when.toISOString();
    clock.textContent=when.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
    clock.setAttribute('aria-label','Estimated arrival '+clock.textContent);
    eta.hidden=false;
  }
  stop(){
    if(!this.going)return;
    this.world.district?.userData.lift?.();
    this.land(false);
    this.going=false;this.frame=null;this.follow=null;this.trip=null;this.route=null;this.drag=null;
    // A route's clearance callback can retain the entire former floor.
    this.canStand=this.height=this.arrive=null;
    this.world.walkSpan=0;this.world.walkApproach=0;
    this.keys.clear();this.setAuto(false);
    document.body.removeAttribute('data-walk');
    document.body.removeAttribute('data-walk-more');$('moreWalk').setAttribute('aria-expanded','false');
    $('walkHud').hidden=true;$('walkStatus').textContent='';
    const {camera,controls}=this.world;
    controls.enabled=true;camera.fov=44;camera.near=.24;camera.updateProjectionMatrix();
    this.world.mode='orbit';this.world.invalidate(true);
  }
  reset(){
    this.ended=false;this.roaming=false;this.t=0;
    this.pos=this.route[0].slice();this.y=this.height(this.pos,undefined,0);
    this.yaw=this.transitionYaw(heading(this.pos,this.lookAt||alongPath(this.route,1.53)));this.pitch=LEVEL;this.headBob=0;
    this.setAuto(false);this.positionCamera();
  }
  point(t){
    if(!this.trip)return alongPath(this.route,t);
    const p=this.trip.position(t).xyz;
    return [p[0],p[2]];
  }
  arrivalYaw(normal){
    if(!this.endFace)return normal;
    const left=this.length-this.t;
    // The last step at Graduate House widens to the left. Keep looking
    // up the flight as the walker steps out to see the doorway on the right.
    if(this.trip?.end?.id==='GH'&&left<7){
      const flight=heading(this.point(this.length-7),this.point(this.length-3));
      normal=turn(normal,flight,1-T.MathUtils.smoothstep(left,4.5,7));
    }
    const k=1-T.MathUtils.smoothstep(left,0,this.turnIn);
    return turn(normal,Math.atan2(...this.endFace),k);
  }
  // Several flights finish against walls. Look
  // through the bend and down at the treads, including when scrubbing.
  descentWeight(){
    if(!this.trip)return 0;
    const {leg}=this.trip.position(this.t);
    if(leg?.kind!=='stairs'||leg.to.xyz[1]>=leg.from.xyz[1]||
       !guidedDescents.has(leg.to.id))return 0;
    // Changing the look-ahead in one frame jerks the view sideways when
    // the next segment turns. Ease it over the first and last stride.
    return T.MathUtils.smoothstep(Math.min(this.t-leg.t0,leg.t1-this.t),0,1.33);
  }
  // The guide glides along straights and slows for bends, stairs and the door,
  // so a five minute walk plays in about a minute.
  cruise(dt){
    if(!this.trip)return 2.4*this.autoFactor;
    const {leg}=this.trip.position(this.t),left=this.length-this.t;
    let want=9;
    if(leg?.transfer||this.trip.position(this.t+3).lift||this.trip.position(this.t).lift)want=3.4;
    else{
      const here=this.point(this.t),mid=this.point(Math.min(this.length,this.t+3)),far=this.point(Math.min(this.length,this.t+10));
      const straight=dist(here,mid)>.3&&dist(mid,far)>.3?heading(here,mid):this.yaw;
      const next=dist(mid,far)>.3?heading(mid,far):straight;
      const off=a=>Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));
      want=T.MathUtils.lerp(9,4.2,T.MathUtils.smoothstep(Math.max(off(next-straight),off(straight-this.yaw)),.15,.95));
      if(leg?.kind==='stairs'||leg?.kind==='escalator')want=Math.min(want,5);
      want=Math.min(want,1.8+left*.55);
    }
    const pace=this.pace||PACE;
    this.pace=T.MathUtils.lerp(pace,want,1-Math.exp(-dt*(want<pace?3.6:1.5)));
    return this.pace*this.autoFactor;
  }
  walkingTarget(distance){
    if(this.lookAt)return this.lookAt;
    const leg=this.trip?.position(this.t).leg;
    // Clear the dropped kerb before pointing into the retaining wall.
    // The two turns are opposite in the return direction. Look along
    // the next pavement while crossing, easing back by the next step.
    if(leg?.to.id==='mbUnderpass'&&leg.from.id==='mbApron'||
       leg?.from.id==='mbUnderpass'&&leg.to.id==='mbApron'){
      const at=leg.to.id==='mbApron'?this.t-leg.t0:leg.t1-this.t;
      const weight=1-T.MathUtils.smoothstep(Math.abs(at-6.85),.62,5.97);
      distance=T.MathUtils.lerp(distance,5.61,weight);
    }
    if(leg){
      distance=T.MathUtils.lerp(distance,3.12,eastSteps(this.trip,leg,this.t));
      // Keep the same sight line on seek and playback through the short
      // LE turns. Ease back to the normal lead on the connecting walks.
      const from=inExtension(leg.from),to=inExtension(leg.to);
      if(from||to){
        const entered=this.t-leg.t0,left=leg.t1-this.t;
        const weight=from&&to?1:T.MathUtils.smoothstep(from?left:entered,0,2.8);
        const flight=leg.kind==='stairs'?T.MathUtils.smoothstep(Math.min(entered,left),0,2.8):0;
        distance=T.MathUtils.lerp(distance,2.8+1.15*flight,weight);
      }
    }else if(this.maxLookAhead!=null)distance=Math.min(distance,this.maxLookAhead);
    return this.point(Math.min(this.length,this.t+distance));
  }
  guidedPitch(level,descending){
    const {trip,t}=this;
    if(trip){
      const cur=trip.position(t),target=trip.position(t+3.6);
      if(!cur.leg?.transfer&&(!target.leg?.transfer||target.lift)){
        const height=target.lift?target.leg.from.xyz[1]:target.xyz[1];
        let slope=Math.atan2(height-cur.xyz[1],3.6);
        if(descending){
          // Ease into and out of each descent over one stride. A level
          // landing partway down should keep the next step visible.
          const before=trip.position(Math.max(cur.leg.t0,t-.93));
          const after=trip.position(Math.min(cur.leg.t1,t+2.21));
          const drop=before.xyz[1]-after.xyz[1];
          slope-=.431*descending*T.MathUtils.smoothstep(drop,.03,1.227);
        }
        level=clamp(slope*.84+LEVEL,-.65-.131*descending,.53);
        if(cur.leg)level=T.MathUtils.lerp(level,-.329,eastSteps(trip,cur.leg,t));
        // Aim at the next steps instead of the wall beyond the landing.
        // Ease in before the first riser and recover for the exit signs.
        const on=extensionFlight(cur.leg)?T.MathUtils.smoothstep(cur.leg.t1-t,0,2.7):0;
        const near=extensionFlight(target.leg)?T.MathUtils.smoothstep(t-target.leg.t0,-3.6,0):0;
        if(on||near){
          const rise=height-cur.xyz[1];
          const flight=on?cur.leg:target.leg;
          const gaze=flight.to.xyz[1]>flight.from.xyz[1]?
            -.295+.158*T.MathUtils.smoothstep(rise,.65,1.89):
            -.476-.312*T.MathUtils.smoothstep(-rise,0,1.14);
          level=T.MathUtils.lerp(level,gaze,Math.max(on,near));
        }
        const bend=cornerTurn(cur.leg,t);
        if(bend)level=T.MathUtils.lerp(level,descending?-.602:-.461,
          bend.weight*4*bend.turn*(1-bend.turn));
      }
    }
    if(this.aimAt!==undefined)level=T.MathUtils.lerp(level,this.aimAt,1-T.MathUtils.smoothstep(this.length-t,0,5));
    return level;
  }
  transitionYaw(normal){
    if(!this.trip)return normal;
    const {leg,lift,index}=this.trip.position(this.t);
    if(lift){
      const exit=mainGalleryHeading(this.trip.legs[index+1]);
      if(exit===undefined)return lift.yaw;
      // Start as the passenger crosses the open doors. Leave a short
      // hold as the landing comes into view, including at fast playback.
      return turn(lift.yaw,exit,T.MathUtils.smoothstep(this.t,leg.t1-2.65,leg.t1-.7));
    }
    if(!leg.transfer){
      // For a modelled ride, look into the doors before reaching them and give the
      // passenger time to see the landing before turning onto the bridge.
      const left=leg.t1-this.t,entered=this.t-leg.t0;
      // Look through the short dogleg rather than swinging back towards
      // the Conference Centre doors immediately after turning away.
      if(leg.to.id==='ghCourt'&&leg.from.id==='ghBend'&&this.trip.end.id==='GH'&&left<6.5){
        const steps=heading(this.pos,this.point(leg.t1+2.72));
        return turn(normal,steps,1-T.MathUtils.smoothstep(left,2.83,6.5));
      }
      const bend=cornerTurn(leg,this.t);
      if(bend){
        const entry=heading(this.point(leg.t0+4.1),this.point(leg.t0+6.1));
        return turn(normal,entry+bend.sign*Math.PI*bend.turn,bend.weight);
      }
      const boarding=left<3.1&&this.trip.position(leg.t1).lift;
      if(boarding)return turn(normal,boarding.yaw,1-T.MathUtils.smoothstep(left,0,3.1));
      const leaving=entered<1.441&&this.trip.position(leg.t0-.001).lift;
      if(leaving){
        const exit=mainGalleryHeading(leg);
        // MB127 stops less than a stride after leaving the lift.
        const blend=exit===undefined?1.441:Math.min(1.441,this.length-leg.t0);
        return turn(exit??leaving.yaw,normal,T.MathUtils.smoothstep(entered,0,blend));
      }
      return normal;
    }
    if(this.t<(leg.t0+leg.t1)/2){
      const n=this.world.street.facing(leg.from.id);
      return n?Math.atan2(...n):normal;
    }
    if(leg.t1>=this.length-.01)return this.endFace?Math.atan2(...this.endFace):normal;
    // Leave a lift looking down the new walkway, even when the two lift
    // markers are on opposite sides of the same building.
    const next=this.point(leg.t1+2.25);
    return dist(next,this.pos)>.025?heading(this.pos,next):normal;
  }
  seek(t){
    if(!this.going||!this.route)return;
    this.roaming=false;
    this.t=clamp(t,0,this.length);
    this.ended=this.length>0&&this.t===this.length;
    this.setAuto(false);
    this.pos=this.point(this.t);this.y=this.height(this.pos,undefined,this.t);
    const descending=this.descentWeight();
    const ahead=this.walkingTarget(T.MathUtils.lerp(2.8,4.73,descending));
    this.yaw=dist(this.pos,ahead)>.05?heading(this.pos,ahead):this.endFace?Math.atan2(...this.endFace):heading(this.point(Math.max(0,this.t-5)),this.pos);
    this.yaw=this.transitionYaw(this.arrivalYaw(this.yaw));
    this.pitch=this.guidedPitch(this.inside&&this.t>this.length-.21?this.endPitch:LEVEL,descending);
    this.positionCamera();
    if(this.ended)this.arrive?.();
  }
  stepAlong(){
    if(!this.going||!this.route)return;
    if(this.intro)this.positionCamera();
    if(this.roaming){
      // A side trip keeps its place. Only Restart goes back to the start.
      this.seek(this.t);
      if(this.ended)return;
    }else if(this.ended)this.reset();
    this.setAuto(!this.auto);
  }
  remaining(leg){
    const end=leg?Math.min(leg.t1,this.length):this.length;
    return Math.ceil(end-this.t);
  }
  // A flight from the map comes first. Any input lands it at once.
  flyIn(flight,landed){this.intro={flight,landed}}
  land(smooth){
    const {intro}=this;if(!intro)return;
    this.intro=null;
    intro.landed(smooth);
    this.world.camera.clearViewOffset();
    this.world.camera.near=.055;walkLens(this.world);
  }
  positionCamera(){
    this.land(false);
    const {camera,controls}=this.world;
    if(this.world.walkSpan){
      // Widen only the final approach, including when scrubbing backward.
      const t=1-T.MathUtils.smoothstep(this.length-this.t,0,6);
      if(t!==this.world.walkApproach){this.world.walkApproach=t;walkLens(this.world)}
    }
    camera.position.set(this.pos[0],this.y+EYE+this.headBob,this.pos[1]);
    camera.rotation.order='YXZ';camera.rotation.set(this.pitch,this.yaw,0);
    controls.target.set(this.pos[0],this.y+1.025,this.pos[1]);
    if(this.frame){
      camera.applyMatrix4(this.frame);
      controls.target.applyMatrix4(this.frame);
    }
    camera.updateMatrixWorld();
    this.world.invalidate();
    const step=this.trip?.position(this.t);
    this.world.district?.userData.lift?.(step?.cars);
    if(this.route){
      this.estimate(step?.leg);
      const bar=$('walkProgress');
      bar.value=this.t/Math.max(this.length,.01);
      bar.style.setProperty('--at',bar.value*100+'%');
      const leg=step?.leg,remaining=this.remaining(leg);
      const progress=this.ended?'End of route':leg?.transfer?leg.guide:
        remaining+(remaining===1?' metre':' metres')+(leg?' to '+leg.to.name:' left');
      const label=this.roaming?'Off route. Saved position, '+progress:progress;
      if(bar.getAttribute('aria-valuetext')!==label)bar.setAttribute('aria-valuetext',label);
    }
    this.follow?.(step);
  }
  slide(v,dt){
    const old=this.pos;
    for(const delta of [v,[v[0],0],[0,v[1]]]){
      if(Math.hypot(...delta)<.0001)continue;
      const to=add(old,delta);
      const ok=this.canStand(to,this.y,old);
      if(ok){
        if(!this.roaming){
          this.roaming=true;this.ended=false;
          this.setAuto(false);
        }
        this.pos=Array.isArray(ok)?ok:to;
        const h=this.height(this.pos,this.y,this.t);
        if(Number.isFinite(h))this.y=T.MathUtils.lerp(this.y,h,Math.min(1,dt*13));
        break;
      }
    }
  }
  update(now,dt){
    if(!this.going)return;
    const keys=this.keys;
    if(this.intro){
      if(!keys.size&&!this.intro.flight.step(dt,now))return;
      this.land(!keys.size);this.positionCamera();
      return;
    }
    let f=down(keys,'KeyW','ArrowUp')-down(keys,'KeyS','ArrowDown'),
        r=down(keys,'KeyD')-down(keys,'KeyA'),
        rot=down(keys,'ArrowLeft','KeyQ')-down(keys,'ArrowRight','KeyE'),
        pitch=down(keys,'PageUp')-down(keys,'PageDown');
    let moving=Math.hypot(f,r);
    // The lift owns translation while the doors or car are moving. The
    // passenger can still pause, look around, or scrub either direction.
    if(moving>.007&&this.trip?.position(this.t).lift)moving=0;
    if(moving>.007||rot||pitch){
      if(this.auto)this.setAuto(false);
      const speed=PACE*dt*(down(keys,'ShiftRight','ShiftLeft')?1.95:1)/Math.max(1,moving);
      this.yaw+=rot*dt*1.82;
      this.pitch=clamp(this.pitch+pitch*dt,-1.2,1.22);
      const cos=Math.cos(this.yaw),sin=Math.sin(this.yaw);
      if(moving>.007)this.slide([speed*(r*cos-f*sin),speed*(-f*cos-r*sin)],dt);
    }else if(this.auto){
      const speed=this.cruise(dt);
      this.t=Math.min(this.length,this.t+dt*speed);
      const descending=this.descentWeight();
      // Look into a bend before reaching it, further ahead the faster it goes.
      const look=T.MathUtils.lerp(this.trip?clamp(2.2+speed*.72,3.2,7):clamp(speed*.72,1.25,5),4.73,descending);
      const ahead=this.walkingTarget(look);
      this.pos=this.point(this.t);
      this.y=this.height(this.pos,this.y,this.t);
      const left=this.length-this.t;
      const targetYaw=this.arrivalYaw(dist(this.pos,ahead)>.025?heading(this.pos,ahead):this.yaw);
      const fade=this.trip?.position(this.t).fade||0;
      // Settle into the arrival pose over the last metre. At full
      // progress the camera and controls are final, even if the tab blurs.
      const settle=1-T.MathUtils.smoothstep(left,0,1);
      const facing=this.yaw;
      this.yaw=turn(facing,this.transitionYaw(targetYaw),fade>.89?1:Math.max(settle,1-Math.exp(-dt*(this.trip?8.5:6.8))));
      // Never whip round. A sharp bend is a quick, steady pan.
      const pan=2.8*dt*Math.max(1,this.autoFactor);
      if(this.trip&&fade<=.89&&!settle)this.yaw=facing+clamp(this.yaw-facing,-pan,pan);
      const nextPitch=this.guidedPitch(this.inside&&left<1.65?this.endPitch:LEVEL,descending);
      // Tilt towards stairs as quickly as they arrive.
      const tilt=this.trip?5*Math.max(1,speed/2.6):5;
      this.pitch=T.MathUtils.lerp(this.pitch,nextPitch,Math.max(settle,1-Math.exp(-dt*tilt)));

      moving=left>0?1:0;
      if(left===0){
        this.ended=true;this.setAuto(false);
        // Only continuous playback can advance to another leg. Seeking
        // to the end leaves the landing available for inspection.
        this.arrive?.('playback');
        if(!this.going)return;
      }
    }else if(!this.headBob&&!this.needsUpdate)return;
    this.needsUpdate=false;

    this.headBob=moving&&this.bob&&!(this.auto&&this.trip)&&!matchMedia('(prefers-reduced-motion:reduce)').matches?Math.sin(now*.011)*.018:0;
    this.positionCamera();
  }
  bind(canvas){
    this.bob=true;
    this.autoFactor=1;
    screenControls(this,$);
    const keys=['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ShiftLeft','ShiftRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown'];
    window.addEventListener('keydown',e=>{
      if(!this.going||e.metaKey||e.ctrlKey||e.altKey||e.target.closest('input,textarea,select,dialog'))return;
      if(keys.includes(e.code)){this.keys.add(e.code);e.preventDefault()}
      const mapEnter=e.key==='Enter'&&e.target===canvas&&this.route&&!this.ended;
      if((e.code==='Space'||mapEnter)&&!e.repeat&&!e.target.closest('button,a')){e.preventDefault();this.stepAlong()}
    });
    window.addEventListener('keyup',e=>this.keys.delete(e.code));
    window.addEventListener('blur',()=>{this.keys.clear();this.drag=null});
    // A completed primary tap toggles guidance. Once a gesture has moved
    // or gained a second pointer, returning to its start is still a drag.
    const moved=(e,d)=>Math.hypot(e.clientX-d.startX,e.clientY-d.startY)>(e.pointerType==='touch'?8:5);
    canvas.addEventListener('pointerdown',e=>{
      if(!this.going)return;
      if(this.drag){this.drag.tap=false;return}
      this.drag={x:e.clientX,y:e.clientY,id:e.pointerId,startX:e.clientX,startY:e.clientY,
        start:e.timeStamp,tap:e.isPrimary&&e.button===0&&this.route&&!this.ended};
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove',e=>{
      const drag=this.drag;
      if(!this.going||drag?.id!==e.pointerId)return;
      if(drag.tap&&!moved(e,drag))return;
      drag.tap=false;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      drag.x=e.clientX;drag.y=e.clientY;
      this.yaw-=dx*.0032;this.pitch=clamp(this.pitch-dy*.0032,-1.32,1.29);
      this.needsUpdate=true;
    });
    for(const evt of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evt,e=>{
      const drag=this.drag;
      if(e.pointerId!==drag?.id)return;
      this.drag=null;
      if(evt==='pointerup'&&drag.tap&&!this.ended&&!moved(e,drag)&&e.timeStamp-drag.start<650)this.stepAlong();
    });
    canvas.addEventListener('click',e=>{
      // Assistive activation has no preceding pointer sequence.
      if(e.detail===0&&this.going&&this.route&&!this.ended)this.stepAlong();
    });
    const progress=$('walkProgress');
    progress.oninput=e=>this.seek(this.length*+e.target.value);
    // Keep precise pointer scrubbing. A native .0001 key step is effectively
    // invisible on a short route, so arrow keys move at walking scale.
    progress.onkeydown=e=>{
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];
      if(!d)return;
      e.preventDefault();
      this.seek(this.t+d*Math.min(1,this.length/5));
    };
    $('playWalk').onclick=()=>{
      this.stepAlong();
      if(this.auto)canvas.focus({preventScroll:true});
    };
    $('restartWalk').onclick=()=>this.reset();
    $('moreWalk').onclick=()=>{
      const open=document.body.toggleAttribute('data-walk-more');
      $('moreWalk').setAttribute('aria-expanded',open);
      this.world.invalidate();
    };
    $('leaveWalk').onclick=()=>this.leave();
  }
}

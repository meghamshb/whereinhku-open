import * as T from 'three';
import {indoorDestination,buildInterior,routePose,activeDoor,niceLabel,floorLevels,evidence,accuracy} from './interior.js';
import {onFloor,inRing,add,dist,bounds,unit,diff,edges} from './batch.js';
import {byCode,placeOf,floorName} from '../places.js';
import {pathWithHeight,floorHeight} from './landmarks.js';
import {directTrip,roomDoors} from './connections.js';
import {transferTrip,toLobby,gateApproach} from './transfer.js';
import {attachOutlook} from './outlook.js';
import {campusFrame} from './routeFloor.js';
import {streetObstacles} from './streetObstacles.js';
import {frameEntrance} from '../precinct/teachingDoors.js';
import {Track} from '../track.js';
import {action,$,icon,esc,toast} from '../ui.js';

function nearWall(p,area,radius){
  for(const [x,z] of [[0,0],[radius,0],[0,radius],[-radius,0],[0,-radius]]){
    if(!onFloor([p[0]+x,p[1]+z],area))return true;
  }
  return false;
}
const turnAngle=(a,b)=>Math.atan2(a[0]-b[0],a[1]-b[1]);
function approachWarning(item,room){
  if(item.historical)return 'Earlier plan. Check the current floor directory.';
  if(room.approachOnly)return room.approachHint||room.notes;
  if(item.inferredFloor)return 'Floor inferred · Check the directory first';
}
// One location caption and evidence line for both door approaches and transfers.
export function walkCaption(item,plan,room,active,departure,advance,fromCampus=false){
  const level=plan.exterior?'Frontage':plan.levelLabel||floorName(room.targetFloor?plan.floor||plan.key:item.floor);
  const trail=$('walkEvidence');
  trail.hidden=false;
  const warning=approachWarning(item,room);
  const atDoor=active.face&&!room.approachOnly&&!item.historical;
  trail.classList.toggle('estimate',!departure&&!atDoor);
  if(departure){
    const p=departure;
    trail.innerHTML=icon(p.stairs?'layers':'navigation-2')+'<div>'+esc(p.label)+'<small>'+esc(p.campus?'From '+p.origin.code:p.fromFloor+' → '+p.toFloor)+'</small></div>';
    const btn=$('continueFloor');
    btn.innerHTML='<span>'+esc(p.campus?'Campus route':'Continue on '+p.toFloor)+'<small>'+esc(p.item.code||p.item.name)+'</small></span>'+icon('arrow-right');
    btn.onclick=()=>advance(p,true);
    btn.hidden=false;
  }else{
    // The walk title already gives the code. Retain distinct door and landmark labels.
    const name=atDoor?active.label:room.landmark;
    const entry=fromCampus&&(active.entry||room.entry);
    // The final campus step already explained the lift or stairs. Once the
    // floor loads, show where the walk resumes, even for a shared landing.
    if(fromCampus)toast('Walk resumes · '+(entry?.startsWith(level+' ')?entry:level+(entry?' · '+entry:'')));
    const caption=[entry&&'From '+entry,name!==item.code&&name].filter(Boolean).join(' · ');
    const status=evidence(item.code);
    const detail=warning||(room.targetFloor?'Door unconfirmed':room.openSpace?room.openLabel||'Open work area':
      room.approachHint||(status==='plan'?'':accuracy[status][0]+(['area','landmark'].includes(status)?' · Door unconfirmed':'')));
    trail.innerHTML=icon(atDoor?'door-open':plan.exterior?'building-2':'map-pin')+
      '<div>'+esc(caption)+'<small>'+esc(detail)+'</small></div>';
    trail.hidden=!caption&&!detail;
  }
  return item.code+'  ·  '+(room.targetFloor?'Class on '+floorName(item.floor):level);
}

// The plan includes everything needed for these walks. Their window
// outlooks load separately, without using the campus scene.
export function independentFloor(plan){
  return !!plan&&!plan.exterior&&plan.streetHeight==null&&plan.theme!=='commons';
}

export class RoomView{
  constructor(world,walker,api){
    this.world=world;this.walker=walker;this.api=api;
    this.north=$('compass').firstChild.innerHTML;
    $('returnCampus').onclick=()=>api.leave();
    this.onResize=()=>this.frame();
    $('areaHint').onclick=()=>{this.exitWalk();this.focus(false)};
  }
  open(target,which,origin,part,preferences){
    const link=directTrip(origin,target,which,preferences?.fromDoor);
    const passage=!link&&(transferTrip(origin,target,which,preferences?.fromDoor)||(part==='out'&&toLobby(origin,target,preferences?.fromDoor)));
    const outgoing=!!passage&&part==='out';
    if(passage)passage.preferences={...preferences,...roomDoors(passage)};
    const item=outgoing?origin:target;
    const data=indoorDestination(item.code,preferences?.arrivalNode);
    if(!data)return false;
    const {world}=this;
    const {plan,room}=data;
    if(this.model)this.close();
    this.link=link;
    this.passage=passage||null;this.outgoing=outgoing;
    this.item=item;this.plan=plan;this.room=room;
    this.which=outgoing?passage.sourceIndex:passage?.index??link?.index??which??0;
    this.active=outgoing?passage.out:passage?.active||link?.active||
      gateApproach(plan,room,this.which,preferences?.arrivalNode)||activeDoor(room,this.which);
    if(origin&&!link&&!passage)toast('No direct corridor on this plan. Showing the usual approach.');
    if(world.directoryOnly)this.model=plan;
    else{
      const maps=plan.theme==='commons'?world.district?.userData.commonsMaps:null;
      this.model=buildInterior(plan,room,maps);
      world.interiorRoot=this.model.group;
      world.scene.add(this.model.group);world.layers.visible=false;world.decor.visible=false;
    }
    world.exterior=plan.exterior;world.inside=true;world.mode='orbit';world.ease=null;
    world.controls.minDistance=3.9;world.controls.maxDistance=590;
    world.light(world.quality);
    this.track=null;
    if(!world.directoryOnly&&this.active.route)this.track=new Track(this.model.group,pathWithHeight(plan,this.active.route),plan.streetHeight==null);
    document.body.dataset.inside='yes';$('mapCredit').hidden=!plan.osm;
    const compass=$('compass');
    compass.firstChild.innerHTML=icon('view');compass.firstChild.classList.add('drawing');
    compass.title='Reset floor orientation';compass.setAttribute('aria-label',compass.title);
    $('indoorPanel').hidden=false;
    this.setupFloors();
    this.markers();
    this.frame();this.focus(!!room.landmark,0);
    window.addEventListener('resize',this.onResize);
    return true;
  }
  setupFloors(){
    const fs=$('floorStack');fs.replaceChildren();
    const levels=floorLevels(this.plan.b).map(p=>this.plan.alternateFor===p.id?this.plan:p).filter(p=>p.rooms.some(r=>byCode.has(r.codes[0])));
    const num=p=>p.floor==='LG'?-1:p.key.startsWith('LG')?-Number(p.key.slice(2)||1):p.key.startsWith('G')?0:parseInt(p.key)||0;
    levels.sort((a,b)=>num(a)-num(b));
    for(const l of levels){
      const full=l.title||floorName(l.floor||l.key);
      const label=l.tab||(l.exterior?'Frontage':floorName(l.floor||l.key));
      const code=l.rooms.find(r=>byCode.has(r.codes[0])).codes[0];
      const btn=action(fs,esc(label),()=>{if(l!==this.plan)this.api.change(byCode.get(code));else this.focus(true)},{title:full});
      btn.setAttribute('aria-pressed',l===this.plan);
    }
    fs.hidden=levels.length<=1;
  }
  frame(){
    if(!this.plan||this.walker.going||this.world.preview)return;
    const {camera}=this.world;
    const w=innerWidth,h=innerHeight;
    const small=w<=760&&(h>555||w<=h),low=h<=555;
    const x=small?0:Math.min(198,w*.203);
    const y=small?Math.min(h*.134,111):low?1:17;
    camera.setViewOffset(w,h,-x,y,w,h);
    this.world.invalidate();
  }
  focus(all=false,time=615){
    // Reframing the floor supersedes any walk waiting on district detail.
    this.world.queuedWalk=null;
    const pose=routePose(this.plan,this.room,this.active,all);
    this.all=all;
    this.world.fly(pose,time);
  }
  // The site, camera, arrows and on-screen marker share one rigid transform.
  // Route progress and steering stay in drawing coordinates.
  enterStreet(){
    const {world,plan,model,track}=this;
    if(plan.streetHeight==null||!world.district||world.zone!=='campus')return;
    if(this.streetFrame)return this.streetFrame;
    const frame=campusFrame(plan);
    world.layers.add(track.group);
    track.group.applyMatrix4(frame);
    model.group.visible=false;
    world.layers.visible=true;
    world.inside=false;
    world.interiorRoot=null;
    this.streetFrame=frame;
    return frame;
  }
  leaveStreet(){
    if(!this.streetFrame)return;
    const {world,model,track}=this;
    model.group.add(track.group);
    track.group.position.set(0,0,0);
    track.group.quaternion.identity();
    track.group.scale.setScalar(1);
    model.group.visible=true;
    world.layers.visible=false;
    world.inside=true;
    world.interiorRoot=model.group;
    this.streetFrame=null;
  }
  startWalk(auto,atDoor=false,fromCampus=false){
    if(this.world.directoryOnly){this.focus(atDoor?false:true);return}
    const {world,plan,room,active,model}=this;
    const needsCampus=world.zone!=='campus'||!independentFloor(plan);
    if(world.deferWalk(()=>{
      if(this.model===model&&this.active===active)this.startWalk(auto,atDoor,fromCampus);
    },needsCampus)){
      if(world.pending&&!world.preview&&!world.stopped)toast('Loading this part of campus…');
      return;
    }
    if(!active.route){toast('No connected corridor is documented for this entrance.');return}
    const frame=this.enterStreet();
    const obstacles=frame&&streetObstacles[plan.id]||model.group.userData.obstacles;
    if(!frame)attachOutlook(this.model,plan,world);
    this.model.top.visible=true;this.model.labels.visible=false;
    this.model.grid.visible=false;
    this.model.ground.visible=false;
    this.track?.walking(true);
    const route=active.route;
    const target=active.at||route[route.length-1];
    const atEntry=active.face&&!room.approachOnly;
    const stop=active.stop||route.at(-1);
    let aim=this.outgoing?active.aim:room.lookAt||(atEntry||room.approachOnly?target:room.labelAt||target);
    // Unverified areas have no entrance marker. Face down the wall
    // towards the area so that the corridor remains visible.
    if(!this.outgoing&&room.outline&&!atEntry&&!room.approachOnly&&plan.theme!=='commons'){
      let near=Infinity,closest,dir;
      edges(room.outline,(a,z,len,v)=>{
        const delta=diff(stop,a);
        const point=add(a,v,T.MathUtils.clamp(v[0]*delta[0]+v[1]*delta[1],0,len));
        const gap=dist(stop,point);
        if(gap<near){near=gap;closest=point;dir=v}
      });
      const toward=diff(room.labelAt,closest);
      const offset=toward[0]*dir[0]+toward[1]*dir[1];
      aim=add(closest,dir,(offset<0?-1:1)*Math.max(1.79,Math.min(4.11,Math.abs(offset))));
    }
    const n=unit(diff(stop,aim)),outside=!atEntry;
    const center=outside&&dist(stop,aim)<.2?unit(diff(route.at(-2)||route[0],target)):n;
    const endFace=this.outgoing?center:frameEntrance(center,this.item.code,this.which,world.camera.aspect);
    let at=route[0],yaw;
    if(atDoor){
      at=stop;
      yaw=Math.atan2(...endFace);
      if(!this.outgoing&&room.vantage){at=room.vantage;yaw=turnAngle(at,room.vantageAim||aim)}
    }else if(!this.outgoing&&!auto&&room.foyer&&plan.theme!=='iw2'&&dist(at,room.foyer[0])<1.2){
      // Use a documented sightline only if we are at that foyer. A
      // room-to-room walk must retain its own start and heading.
      if(!this.link&&!this.passage)yaw=turnAngle(at,room.foyer[1]);
    }
    if(!atDoor&&!this.outgoing&&plan.theme==='mwt1')yaw=turnAngle(at,room.vantageAim);
    const mode=evidence(this.item.code);
    this.areaMark=null;
    const hint=$('areaHint');
    hint.hidden=true;
    if(!this.outgoing&&mode==='area'&&plan.theme!=='conference'){
      // A single floating label, distinct from any physical door sign. Aim
      // along the visible side of the room, never through another block.
      const pos=room.vantageAim||aim;
      const center=dist(pos,stop)>.3?pos:add(stop,endFace,-2.96);
      // At the shared lab stops the physical number is at eye height.
      this.areaMark=[center[0],plan.b==='HW'?.984:1.445,center[1]];
      if(frame)this.areaMark=new T.Vector3(...this.areaMark).applyMatrix4(frame).toArray();
      hint.classList.toggle('areaPlan',plan.theme==='commons');
      hint.innerHTML=plan.theme==='commons'?icon('layers')+'Show in 3D':icon('square-dashed')+'<span>'+esc(this.item.code)+'<small>'+
        (room.openSpace?room.openLabel||'Open work area':'Room area · Door unconfirmed')+'</small></span>'+icon('layers');
    }
    const caption=walkCaption(this.item,plan,room,active,this.outgoing?this.passage:null,this.api.next,fromCampus);
    const endPitch=this.outgoing?this.passage.pitch??-.102:room.arrivalPitch??-.041;
    // This is a short lateral approach. The angled door stays in sight
    // while we move along the railing, even when replaying the walk.
    const lookAt=this.outgoing?undefined:plan.theme==='iw2'?target:
      room.fixedFocus&&!this.link&&!this.passage?aim:undefined;
    // A destination pin opens a view of the end of the walk. Preserve
    // that viewpoint until Replay, including when it is offset from the line.
    const pitch=atDoor?(this.outgoing||room.arrivalPitch!=null?endPitch:plan.exterior?.089:atEntry?-.041:-.102):undefined;
    this.walker.start({inside:true,frame,endPitch,route:active.stop?route.slice(0,-1):route,at,yaw,pitch,lookAt,endFace,
      atEnd:atDoor,autoplay:auto,arrivalSpan:!this.outgoing&&this.item.code==='RHT'?36:0,
      // The G04 return is only 1.32 m wide. Keep G03's near wall out
      // of the centre of the view until the camera reaches the corner.
      maxLookAhead:plan.id==='CYMAC_G'?1.55:undefined,
      // Look into the recessed 1/F lab doors before passing the near
      // jamb. Keep the initial heading on short room-to-room walks.
      turnIn:plan.id==='HW_1'&&atEntry&&!this.outgoing?
        T.MathUtils.clamp(dist(route[0],stop)*.55,1.7,3.35):undefined,
      eye:p=>floorHeight(plan,p),
      canStand:(p,height,old)=>!nearWall(p,plan.walk,.218)&&!plan.walkObstacles?.some(r=>inRing(p,r))&&
        !obstacles?.some(r=>inRing(p,r))&&Math.abs(floorHeight(plan,p)-floorHeight(plan,old))<.42,
      caption,
      arrive:()=>toast(this.outgoing?this.passage.instruction:
        plan.id==='CYCC_5'&&atEntry?'Yuet Ming Auditorium · Double doors · '+active.label:approachWarning(this.item,room)||
        (this.link&&plan.connectAreas&&room.approachHint)||
        (atEntry?'Approaching '+this.item.code+' · Check the door sign':room.notes||'End of the documented approach'))});
    world.light(world.quality);
    this.api.modeButtons('walk');
  }
  exitWalk(){
    $('areaHint').hidden=true;
    $('walkEvidence').hidden=true;
    $('continueFloor').hidden=true;$('continueFloor').onclick=null;
    this.walker.stop();
    this.leaveStreet();
    this.model.top.visible=false;this.model.labels.visible=true;this.model.grid.visible=true;this.model.ground.visible=true;
    this.track?.walking(false);this.world.light(this.world.quality);
    this.frame();this.world.mode='orbit';
    this.world.controls.enableRotate=true;
    this.world.controls.mouseButtons.LEFT=T.MOUSE.ROTATE;this.world.controls.touches.ONE=T.TOUCH.ROTATE;
    this.focus(this.all,0);
    this.api.modeButtons('orbit');
  }
  close(){
    if(!this.model)return;
    this.world.queuedWalk=null;
    $('areaHint').hidden=true;
    $('walkEvidence').hidden=true;
    $('continueFloor').hidden=true;$('continueFloor').onclick=null;
    if(this.walker.going)this.walker.stop();
    this.leaveStreet();
    this.model.remove?.();this.model=null;
    this.item=this.plan=this.room=this.track=this.link=this.passage=null;this.outgoing=false;
    $('levelLabels').replaceChildren();$('indoorPanel').hidden=true;
    const compass=$('compass');
    compass.firstChild.innerHTML=this.north;compass.firstChild.classList.remove('drawing');
    compass.title='Face north';compass.setAttribute('aria-label',compass.title);
    document.body.removeAttribute('data-inside');$('mapCredit').hidden=true;
    const {world}=this;
    window.removeEventListener('resize',this.onResize);
    world.camera.clearViewOffset();
    world.interiorRoot=null;
    world.layers.visible=true;world.decor.visible=true;
    world.exterior=false;world.inside=false;world.mode='orbit';
    world.controls.enabled=true;world.controls.enableRotate=true;
    world.controls.mouseButtons.LEFT=T.MOUSE.ROTATE;world.controls.touches.ONE=T.TOUCH.ROTATE;
    world.controls.minDistance=world.exteriorMin;world.controls.maxDistance=995;
    world.light(world.quality);world.invalidate(true);
  }
  click(x,y){
    const ray=new T.Raycaster();
    ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},this.world.camera);
    const p=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());
    if(!p)return;
    const r=this.plan.rooms.find(d=>d.outline&&inRing([p.x,p.z],d.outline));
    if(r&&byCode.has(r.codes[0]))this.api.change(byCode.get(r.codes[0]));
  }
  markers(){
    const box=$('levelLabels');box.replaceChildren();
    this.pins=[];
    const put=(p,h,label,type,symbol,fn,priority=0)=>{
      const b=action(box,(symbol?icon(symbol):'')+esc(label),fn,{className:'levelPin '+type,hidden:true});
      b.style.visibility='hidden';b.hidden=false;
      this.pins.push({pos:[p[0],h,p[1]],el:b,priority,w:Math.max(38,label.length*7.9+(symbol?39:18))});
    };
    const {plan,room,active}=this;
    const start=active.entry||room.entry,entry=active.route?.[0]||plan.entries[start];
    put(active.at||room.labelAt,.22+floorHeight(plan,active.at||room.labelAt),this.outgoing?this.passage.label:room.landmark||this.item.code,'dest',active.face&&!room.approachOnly&&!this.item.historical?'door-open':'map-pin',()=>this.startWalk(false,true),10);
    put(entry,.23+floorHeight(plan,entry),start,'start','navigation-2',()=>this.startWalk(true),9);
    const itinerary=this.link||this.passage;
    if(!this.outgoing)for(const [k,d] of room.doors.filter(d=>d.route).entries()){
      if(k!==this.which&&(!itinerary||itinerary.options.includes(k)))put(d.at,.19,d.label||'Door '+(k+1),'other','door-open',()=>this.api.change(this.item,k,itinerary?.origin,undefined,roomDoors(itinerary)||{arrivalNode:active.via}),8);
    }
    for(const r of plan.rooms){
      if(r===room||r===this.link?.source||r.landmark||!byCode.has(r.codes[0]))continue;
      const pos=r.labelAt||r.arrival;
      put(pos,1.47+(plan.id==='MB_1' ? floorHeight(plan,pos) : 0),niceLabel(r),'other','',()=>this.api.change(byCode.get(r.codes[0])),4);
    }
    for(const obj of plan.blocks){
      if(!obj.label||this.outgoing&&obj.label===this.passage.label)continue;
      put(bounds(obj.outline).c,2.7,obj.label,'landmark',obj.kind==='lift'?'arrows-up-from-line':'layers',()=>this.focus(true),2);
    }
    for(const p of plan.pois)put(p.at,.49+floorHeight(plan,p.at),p.label,'landmark',p.kind==='stairs'?'layers':'arrow-up-right',()=>this.focus(true),1);
    this.pins.sort((a,b)=>b.priority-a.priority);
  }
  showArea(){
    if(!this.areaMark)return;
    const label=$('areaHint');
    const p=this.world.project(this.areaMark);
    const small=innerHeight<495;
    const nearby=dist(this.walker.pos,this.active.route.at(-1))<3.54;
    label.hidden=!nearby||p.z>1||p.z<0||p.x<0||p.y<0||p.x>innerWidth||p.y>innerHeight;
    if(label.hidden)return;
    if(innerWidth<=760&&this.plan.theme!=='commons'){
      // On a phone the label sits above the walking controls.
      label.style.left=label.style.top='';
      return;
    }
    const pad=label.offsetWidth/2+12;
    if(this.plan.theme==='commons'){
      // Keep the glass-mounted number readable at the end of a walk.
      label.style.left=(innerWidth-pad-12)+'px';
      label.style.top=(innerHeight-label.offsetHeight/2-38)+'px';
      return;
    }
    label.style.left=Math.round(T.MathUtils.clamp(p.x,pad,innerWidth-pad))+'px';
    // Leave the sightline to the sign clear on documented corridor approaches.
    const offset=this.room.approachHint&&!small?Math.min(innerHeight*.15,120):0;
    label.style.top=Math.round(T.MathUtils.clamp(p.y+offset,small?131:212,innerHeight-(small?105:173)))+'px';
  }
  draw(){
    if(!this.plan)return;
    const world=this.world;
    const small=innerWidth<=760&&(innerHeight>555||innerWidth<=innerHeight),walker=this.walker;
    if(walker.going){this.showArea();return}
    $('compass').firstChild.style.transform='rotate('+(world.controls.getAzimuthalAngle())+'rad)';
    const reserved=[];
    const panel=$('detail').getBoundingClientRect();
    const cap=Math.min(innerHeight-(small?104:98),small&&panel.top>0?panel.top-7:Infinity);
    for(const pin of this.pins){
      const p=world.project(pin.pos);
      const x=p.x,y=p.y;
      const h=pin.priority>7?50:22;
      const l=x-pin.w/2,r=x+pin.w/2;
      const show=p.z<1&&p.z>-1&&l>5&&r<innerWidth-5&&y<cap&&y>h+62&&
        !(r>innerWidth-195&&y<145&&small)&&
        !(l<panel.right+4&&y<panel.bottom+40&&y>panel.top&&!small)&&
        !(r>innerWidth-80&&y>innerHeight-350&&!small)&&
        !reserved.some(o=>o.left<r+6&&o.right>l-6&&y-h<o.y+6&&y>o.y-o.h-6);
      pin.el.hidden=!show;
      if(show){
        reserved.push({left:l,right:r,h,y});
        pin.el.style.visibility='visible';
        pin.el.style.left=Math.round(x)+'px';pin.el.style.top=Math.round(y)+'px';
      }
    }
  }
}

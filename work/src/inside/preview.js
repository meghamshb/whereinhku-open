import * as T from 'three';
import {canPreview} from './layout.js';
import {venueEntry} from './venue.js';
import {classroomWalk,hasWalkControls} from './classWalk.js';
import {commonsPreview} from './commons.js';
import {classroom} from './roomShell.js';
import {swireDining} from './swireDining.js';
import {vendingHub} from './cymHub.js';
import {roomDetails} from './colours.js';
import {dispose} from '../assets.js';
import {external} from '../cards.js';
import {placeOf,floorName,capacityLabel} from '../places.js';
import {esc,$} from '../ui.js';

const limit=T.MathUtils.clamp;
function viewpoint(plan){
  if(plan.camera)return plan.camera;
  const {w,d,height,stage,maxTier}=plan;
  return [[-w*.079,Math.min(height-.714,maxTier+1.712),d-.711],[0,1.709,stage*.43]];
}
function facts(item,plan){
  if(plan.dining)return '<strong>'+esc(item.address)+'</strong><p>'+esc(item.scope)+'</p>'+
    '<div class="links">'+external(item.source,item.sourceTitle||'HKU Catering')+'</div>';
  const b=placeOf(item),a=item.appearance||{};
  const official=item.code==='LE3'?'HKU lists dark red seats. Photos from March 2026 show the grey chairs used here.':
    plan.venue?.rayson?'The HKU gallery shows violet upholstery and timber backs. The written inventory lists grey seats.':
    plan.main?.tablets?'The HKU photos show individual chairs with wooden writing tablets.':
    plan.main?.singleDesks?'The HKU photos show separate desks and three entrances opposite the teaching wall.':
    item.code==='CYPP2'?'The HKU gallery shows orange and brown upholstered seats.':
    plan.extension?.finish?'The chairs and floor follow the HKU gallery. Its seating colours differ from the written inventory.':
    roomDetails(item);
  const display=a.display75||a.display85;
  const size=display?(a.display75?'75-inch':'85-inch')+' interactive display':item.screens===2?'Two projection screens':'Projection screen';
  const screen=plan.extension?.tiered?'Two side screens · 3.73 × 2.26 m · Centre screen retracted · 4.55 × 2.72 m':
    plan.venue?.auditorium?'Portable screen · 12 × 9 ft · 3.66 × 2.74 m':
    plan.venue?.rayson?'Dual · 3.60 × 2.30 m each · Centre · 4.80 × 3.20 m':
    item.code==='CYPP4'?'Two side screens · 3.66 × 2.35 m · Centre screen retracted · 4.88 × 3.00 m':
    a.screen?size+' · '+a.screen.join(' × ')+' m':'';
  const sub=[b.name,floorName(item.floor),item.capacity?capacityLabel(item):''].filter(Boolean).join(' · ');
  const spec=plan.main&&item.support?.find(url=>url.startsWith('https://its.hku.hk/teaching-space/'));
  const links=[external(spec||item.source,'HKU room')];
  if(plan.grand)links.push(external('https://muse.hku.hk/about-grand-hall/','Hall photos'));
  if(plan.p4)links.push(external('https://www.biosch.hku.hk/ecoshore/files/photo%20gallery/group_photo.jpg','2018 photograph'));
  if(plan.photo)links.push(external(plan.photo,'ITS room photo'));
  if(plan.extension)links.push(external('https://archive.isls.org/conferences/cscl/2011/upload/Conf_program_final.pdf#page=45','2011 floor plan'));
  if(item.code==='LE3')links.push(external('https://aiedlab.hku.hk/post/9-march-2026-prof-cecilia-chan-and-her-team-were-invited-by-the-hku-admissions-office-to-present','LE3 photos'));
  if(plan.extension?.tiered)links.push(external('https://www.hko.gov.hk/tc/hkonews/sl20180502.htm','LE1 photos'));
  if(item.b==='MW'&&plan.venue&&!plan.venue.estimated)
    links.push(external('https://saasresearch.hku.hk/share/Conference/ime2012/IME2012-HKU-map.pdf#page=4','2012 floor plan'));
  const v=plan.venue;
  if(v?.kk)links.push(external(v.source,v.year));
  const description=plan.blackBox?'The stage and movable seating show one event layout. The west doors are the public entrance.':
    v?.approachOnly?'Look beside 1.43. The layout is estimated and the door is unconfirmed.':
    v?.qualification&&!v.kk?v.qualification:v?.graduate?
    'HKU photos show the entrance. The shape of the hall, seating and finishes are estimates.':v?.kk?[
    'The entrance follows an archived HKU floor plan. Check the current room sign.',
    v.outlineOnly?'Only the room outline is known. Furniture is omitted and finishes are approximate.':
      v.faculty?'The seating, equipment and finishes are estimates. Capacity is unconfirmed.':
      'HKU lists the capacity and equipment. The arrangement, steps and finishes are estimated.',
    v.qualification
  ].filter(Boolean).join(' '):plan.venue?.estimated?
    (item.code==='KB132'?'Directions stop at the two lifts on 1/F.':item.code==='MWT1'?'Directions stop at the stair landing beside the LG1 foyer.':'Directions stop at the 3/F lifts.')+
    ' The entrance is unconfirmed. This reconstruction uses HKU’s capacity and equipment list.' :
    plan.venue?'Entrances follow the HKU floor plans. Seat positions, steps and finishes are reconstructed. Check the sign before entering.' :
    plan.extension?
    'The outline and entrances follow the 2011 conference plan. HKU lists the capacity and equipment. Seating positions, teaching wall and finishes are estimates.' :
    plan.main ? plan.main.n ?
    'Capacity and equipment follow HKU’s room list. Entrances match the floor view. Furniture positions and finishes are estimated.' :
    'This example shows the listed furniture and equipment. The room shape and doorway are unconfirmed. Directions stop in the shared corridor.' :
    plan.chart?'Seat locations follow the published chart. Heights, materials and fittings are approximate.':
    plan.camera?
    (plan.study?'Study room capacity follows the ITS list. The room has a display'+(plan.board?' and a whiteboard.':'.'):'Teaching equipment follows the ITS photos.')+
    ' The layout is reconstructed. Check the numbered sign in the corridor.':
    'This is a visual aid. The room shape, furniture positions and decoration are illustrative. Use the floor view to find the entrance.';
  return '<strong>'+esc(sub)+'</strong>'+[official,screen,description].filter(Boolean).map(s=>'<p>'+esc(s)+'</p>').join('')+
    '<div class="links">'+links.join('')+'</div>';
}

export class Preview{
  constructor(world,restore,copyLocation){
    this.w=world;this.restore=restore;this.write=copyLocation;
    const dialog=this.dialog=$('preview'),look=$('previewLook');
    dialog.oncancel=e=>{e.preventDefault();this.close()};
    $('closePreview').onclick=()=>this.close();
    $('showFacts').onclick=()=>{
      $('previewFacts').hidden=!$('previewFacts').hidden;
      $('showFacts').setAttribute('aria-expanded',!$('previewFacts').hidden);
    };
    $('previewFrontage').onclick=()=>{
      this.frontage=!this.frontage;
      this.resetView();
    };
    this.keys=new Set();
    window.addEventListener('blur',()=>this.keys.clear());
    dialog.onkeyup=e=>this.keys.delete(e.code);
    dialog.onkeydown=e=>{
      if(e.ctrlKey||e.altKey||e.metaKey)return;
      if(this.walk&&/^Key[WASD]$/.test(e.code)){
        e.preventDefault();this.keys.add(e.code);
      }
      const movement={ArrowLeft:[.097,0],ArrowRight:[-.097,0],ArrowUp:[0,.079],ArrowDown:[0,-.079]}[e.key];
      if(movement){e.preventDefault();this.look(...movement)}
      if(e.key==='+'||e.key==='=')this.zoom(-5);
      if(e.key==='-')this.zoom(5);
      if(e.key==='Home')this.resetView();
    };
    look.onpointerdown=e=>{
      if(this.drag||e.button!==0)return;
      this.drag=[e.clientX,e.clientY,e.pointerId];
      look.setPointerCapture(e.pointerId);
    };
    look.onpointermove=e=>{
      const start=this.drag;if(!start||e.pointerId!==start[2])return;
      const rate=this.w.camera.fov*.018/innerHeight;
      this.look((e.clientX-start[0])*rate,(e.clientY-start[1])*rate);
      start[0]=e.clientX;start[1]=e.clientY;
    };
    look.onpointercancel=look.onlostpointercapture=look.onpointerup=e=>{if(e.pointerId===this.drag?.[2])this.drag=null};
    look.onwheel=e=>{e.preventDefault();this.zoom(limit(e.deltaY*.064,-5,5))};
    window.addEventListener('resize',()=>{if(this.scene)this.resetView()});
  }
  zoom(delta){
    const {camera}=this.w;
    camera.fov=limit(camera.fov+delta,29,105);
    camera.updateProjectionMatrix();this.w.invalidate();
  }
  look(dx,dy){
    const {rotation}=this.w.camera;
    rotation.order='YXZ';
    rotation.y+=dx;
    rotation.x=limit(rotation.x+dy,-1.541,1.541);
    this.w.invalidate();
  }
  update(dt){
    if(!this.walk||!this.keys.size)return;
    const {rotation,position:p}=this.w.camera;
    const key=k=>Number(this.keys.has(k));
    const forward=key('KeyW')-key('KeyS'),right=key('KeyD')-key('KeyA');
    if(!forward&&!right)return;
    const scale=dt*1.388/Math.hypot(forward,right);
    const sin=Math.sin(rotation.y),cos=Math.cos(rotation.y);
    const x=p.x+scale*(cos*right-sin*forward),z=p.z-scale*(sin*right+cos*forward);
    // Slide along the desk instead of getting stuck when approaching
    // obliquely. The world's 60 ms step limit keeps each move under 9 cm.
    if(this.walk.clear(x,p.z,p.y))p.x=x;
    if(this.walk.clear(p.x,z,p.y))p.z=z;
    if(this.walk.height)p.y=1.625+this.walk.height(p.x,p.z,p.y);
    this.w.invalidate();
  }
  resetView(){
    const {camera}=this.w;
    const {plan}=this.scene;
    const entry=this.walk?this.walk.entry(this.door):plan.venue?.rayson?venueEntry(plan,this.door):null;
    const [where,facing]=this.frontage?plan.frontage:entry??viewpoint(plan);
    $('previewFrontage').textContent=this.frontage?'Inside room':'View entrance';
    camera.clearViewOffset();camera.position.fromArray(where);
    camera.rotation.order='YXZ';camera.lookAt(...facing);
    camera.fov=limit((plan.fov??(plan.study?87:72))/Math.sqrt(camera.aspect*1.065),56,96);
    camera.updateProjectionMatrix();
    if(entry&&plan.venue?.swivel){
      // Keep W aligned with the side aisle. Slide the frame just enough
      // to include the far edge of the paired screens in a narrow window.
      const {centres,screen}=plan.venue,side=where[0]<0?1:-1;
      const far=side>0?Math.max(...centres):Math.min(...centres);
      camera.updateMatrixWorld();
      const edge=new T.Vector3(far+side*screen[0]/2,2,.31).project(camera);
      const shift=limit((side*edge.x-.88)/2,0,.37);
      if(shift)camera.setViewOffset(innerWidth,innerHeight,side*shift*innerWidth,0,innerWidth,innerHeight);
    }
    this.w.controls.target.fromArray(facing);
    this.w.invalidate(true);
  }
  open(item,door){
    const w=this.w;
    if(w.directoryOnly||this.scene||!item?.diningRoom&&!canPreview(item))return;
    const local=item.b==='CWLC';
    if(local&&!w.district)return;
    // The old doorway image cannot be used once the camera moves inside.
    // Release it before constructing the classroom's meshes and maps.
    if(w.phone)w.stage?.release();
    const scene=item.diningRoom?(item.slug==='CYMGF'?vendingHub():swireDining(item)):
      local?commonsPreview(item.code,hasWalkControls()?w.district:null):classroom(item);
    if(!scene){w.invalidate();return}
    w.queuedWalk=null;
    if(w.ease)w.fly(w.ease.to,0);
    this.before={camera:w.camera.clone(),target:w.controls.target.clone(),enabled:w.controls.enabled,
      layers:w.layers.visible,decor:w.decor.visible,interiorRoot:w.interiorRoot,mode:w.mode,inside:w.inside,exterior:w.exterior};
    this.scene=scene;this.frontage=false;w.preview=true;w.roomReflection=scene.plan.reflection;
    this.walk=hasWalkControls()?(scene.walk??classroomWalk(scene.plan)):null;
    this.door=local||scene.plan.venue?.estimated||scene.plan.venue?.approachOnly?undefined:door;
    if(w.interiorRoot)w.interiorRoot.visible=false;
    w.layers.visible=local;w.decor.visible=false;w.controls.enabled=false;
    if(scene.group)w.scene.add(scene.group);
    w.interiorRoot=scene.group||null;w.mode='walk';w.inside=!local;w.exterior=false;
    w.camera.near=.036;w.camera.far=128;
    this.resetView();w.light(w.quality);
    if(!local)w.ambient.intensity=scene.plan.grand?1.38:scene.plan.p4?2.11:scene.plan.extension||scene.plan.venue?2.256:2.507;
    $('previewTitle').innerHTML=scene.plan.dining?esc(item.name)+'<span>'+esc(item.diningRoom.label)+'</span>':esc(item.code)+'<span>Room preview</span>';
    const v=scene.plan.venue;
    $('previewNote').textContent=scene.plan.dining?item.level+' · Estimated layout':scene.plan.blackBox?'Black Box Theatre · Seating varies by event':v?.outlineOnly?'Room outline · Furniture unconfirmed':
      v?.shaw?'Workshop layout · Door unconfirmed':
      v?.ids?'Movable chairs · Example layout':
      v?.amenity?capacityLabel(item)+(v.estimated?' · Door unconfirmed':' · Movable furniture'):
      v?.studio303?item.capacity+' seats · Charted layout':v?.faculty&&!item.capacity?'Estimated layout · Capacity unconfirmed':v?.estimated||v?.approachOnly?
      item.capacity+' seats · Door unconfirmed':scene.plan.venue||scene.plan.extension||scene.plan.main?.n?
      item.capacity+' seats · Estimated arrangement':scene.plan.main?'Example room · Door unconfirmed':
      scene.plan.grand?item.capacity+' seats · Charted layout':
      local?(scene.plan.study?item.capacity+' seats · Reconstructed layout':'Reconstructed from HKU photos'):scene.plan.chart?'Charted seating · Estimated finishes':
      item.appearance?.seats?'Illustrative layout · HKU seat colours':'Illustrative room and seating';
    $('previewFacts').innerHTML=facts(item,scene.plan);
    $('previewFacts').hidden=true;$('showFacts').setAttribute('aria-expanded',false);
    $('previewFrontage').hidden=!scene.plan.frontage;
    const move=this.walk?'WASD to move · ':'';
    $('previewLook').setAttribute('aria-label',move+'Drag to look around or use the arrow keys');
    $('notice').textContent='';
    document.body.dataset.preview='yes';
    this.dialog.showModal();
    if(this.walk)$('previewLook').focus({preventScroll:true});
    this.base=location.hash;
    this.write();
  }
  close(navigating=false){
    if(!this.scene)return;
    const w=this.w,old=this.before;
    delete document.body.dataset.preview;
    this.dialog.close();
    w.preview=false;w.roomReflection=null;
    dispose(this.scene.group);this.scene=null;this.drag=null;
    this.keys.clear();this.walk=null;this.door=undefined;this.controlsHint=null;
    w.camera.copy(old.camera);w.camera.aspect=innerWidth/innerHeight;w.camera.updateProjectionMatrix();
    w.controls.enabled=old.enabled;w.controls.target.copy(old.target);
    w.layers.visible=old.layers;w.decor.visible=old.decor;
    w.interiorRoot=old.interiorRoot;
    if(w.interiorRoot)w.interiorRoot.visible=true;
    w.inside=old.inside;w.exterior=old.exterior;w.mode=old.mode;w.light(w.quality);
    this.restore();this.before=null;
    if(!navigating){
      if(history.state?.previewBase===this.base)history.back();
      else {this.base=null;this.write(true)}
    }
  }
}

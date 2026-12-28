import * as T from 'three';
import {doorViews} from './precinct/routes.js';
import {teachingDoors,teachingStops} from './precinct/teachingDoors.js';
import {arrivalNodeFor,arrivalWalk} from './inside/arrivalWalk.js';
import {lengthOf} from './walk.js';
import {walkingMinutes} from './scale.js';
import {extensionDoor,extensionStops} from './precinct/libraryExtension.js';
import {galleryArrival,mainStops} from './precinct/mainBuilding.js';
import {cymArrival} from './precinct/cymPorchPlan.js';
import {hasCabin,liftBank} from './precinct/stationLift.js';
import {buildings,getPlace,mainCampus,placeOf,atRoomDoor,titleFor,floorName} from './places.js';
import {stop,journey,asDestination,nodes,xz,destinationNote} from './network.js';
import {routeFloor} from './inside/routeFloor.js';
import {Track} from './track.js';
import {Flight,behind,dissolve,still} from './flight.js';
import {StreetLayer} from './street.js';
import {$,action,esc,icon,portraitSheet,toast} from './ui.js';
import {destinations,accuracy,evidence} from './inside/interior.js';
import {directTrip,roomDoors,drawing,continuousWalk,previewEntrance,floorDoorChoice} from './inside/connections.js';
import {transferTrip,toLobby,onSameSite} from './inside/transfer.js';
import {podiumRoom} from './cards.js';
import {hasWalkControls} from './inside/classWalk.js';
import {bounds,dist,unit,diff} from './inside/batch.js';
const indoorMetres=floor=>floor?.automatic?floor.metres:0;
const badge=k=>k==='lift'?'arrows-up-from-line':k==='stairs'||k==='escalator'?'layers-2':'footprints';
// The direction of a leg over its first or last few metres, on the ground.
function bearing(points,end,reach=4){
  const list=end?points.slice().reverse():points,a=list[0];
  const b=list.find(p=>Math.hypot(p[0]-a[0],p[2]-a[2])>reach)||list.at(-1);
  return end?[a[0]-b[0],a[2]-b[2]]:[b[0]-a[0],b[2]-a[2]];
}
// The arrow beside a step: what the wording says, else how the path bends
// from the leg before it.
const spoken=leg=>/\b(?:turn|bear)\s+(?:sharply\s+|slightly\s+|hard\s+)?(left|right)\b/i.exec(leg.guide||'');
function maneuver(leg,before){
  if(leg.kind==='lift'||leg.kind==='stairs'||leg.kind==='escalator')return badge(leg.kind);
  const said=spoken(leg);
  if(said)return 'corner-up-'+said[1].toLowerCase();
  if(!before)return 'arrow-up';
  // The step before may already have turned this corner. Then only its last
  // stride counts, or the same turn is announced twice.
  const [ax,az]=bearing(before.points,true,spoken(before)?1.2:4),[bx,bz]=bearing(leg.points);
  const angle=Math.atan2(ax*bz-az*bx,ax*bx+az*bz);
  return Math.abs(angle)<.6?'arrow-up':angle>0?'corner-up-right':'corner-up-left';
}
// One short line per step. The full wording stays for screen readers and hover.
const verbs={'arrow-up':'Continue to','corner-up-left':'Turn left towards','corner-up-right':'Turn right towards'};
function headline(leg,before){
  if(leg.kind==='lift'||leg.kind==='stairs'||leg.kind==='escalator')return 'Take the '+leg.kind+' to '+leg.to.name.replace(/ · [^·]*approach$/i,'');
  const arrow=maneuver(leg,before);
  return (arrow==='arrow-up'&&!before?'Head to':verbs[arrow])+' '+leg.to.name;
}
const metres=d=>d<10?Math.round(d)+' m':'~'+Math.round(d/5)*5+' m';
const university='https://www.estates.hku.hk/campus-information/campus-accessibility/';
function line(parent,className,html=''){
  const el=document.createElement('div');el.className=className;
  el.innerHTML=html;parent.append(el);return el;
}
const levelLabel=item=>floorName(item.floor)+(item.inferredFloor?' (inferred)':'');
// Continuous buildings keep the campus walk all the way to the entrance.
export function floorRoute(origin,item,{toDoor,fromDoor}={},directoryOnly=false){
  const plan=destinations.get(item?.code)?.plan;
  const corridor=plan?.connectAreas&&plan===destinations.get(origin?.code)?.plan;
  if(!corridor&&drawing(origin)===drawing(item)&&(continuousWalk(origin)||continuousWalk(item)||(!directoryOnly&&item.b==='LE')))return {};
  const direct=directTrip(origin,item,toDoor,fromDoor);
  if(direct)return {direct};
  const transfer=transferTrip(origin,item,toDoor,fromDoor);
  return {transfer,internal:transfer||onSameSite(origin,item)};
}

export class Navigate{
  constructor(world,walker,api){
    Object.assign(this,{world,walker,api});
    this.next=$('walkCue');
    this.draft=false;
    world.controls.addEventListener('start',()=>{this.manualView=true});
    window.addEventListener('resize',()=>{
      if(!this.trip||this.walker.going||this.draft)return;
      this.frame();
      if(!this.manualView&&this.world.mode==='orbit'&&!this.world.inside)this.refit(0);
    });
  }
  clear(){
    this.world.queuedWalk=null;
    this.world.district?.userData.walkDetail?.focus(null);
    if(this.walker.going&&!this.walker.inside)this.stop(false);
    this.world.camera.far=3300;this.trip=null;this.floorWalk=null;this.draft=false;this.focusIndex=null;
    this.track?.remove();this.track=null;
    this.cutaway?.remove();this.cutaway=null;
    $('routePins').replaceChildren();$('routePins').hidden=true;
    document.body.removeAttribute('data-trip');
    this.world.camera.clearViewOffset();
    this.world.invalidate();
  }
  arrival(item,trip){
    if(this.world.directoryOnly)return null;
    const floor=arrivalWalk(item,trip);
    if(floor){
      // A point beyond a camera stop is the sign to face, not a walking segment.
      const {route,stop}=floor.active;
      floor.metres=lengthOf(stop?route.slice(0,-1):route);
    }
    return floor;
  }
  open(item,origin,preferences){
    const {direct,transfer,internal}=floorRoute(origin,item,preferences,this.world.directoryOnly);
    if(direct){this.api.inside(item,direct.index,origin,undefined,preferences);return}
    this.clear();
    this.item=item;
    // A floor transfer has its own legs. Pin the selected entrance on the
    // overview without drawing a campus walk from one door to another.
    const pin=transfer&&nodes.get(item.b==='LE'?extensionDoor(item.code,transfer.index):
      teachingDoors.get(item.code)?.[transfer.index]);
    const trip=this.trip=pin?journey(pin,pin):journey(internal?stop(item):origin,item,preferences);
    if(!trip){toast('Choose a start on the same campus.');return}
    trip.startItem=origin;trip.endItem=item;
    trip.internal=!!internal;
    trip.passage=transfer||(!internal&&toLobby(origin,item,preferences?.fromDoor));
    if(floorDoorChoice(origin)&&preferences?.fromDoor!=null)trip.preferences.fromDoor=preferences.fromDoor;
    if(floorDoorChoice(item)&&preferences?.toDoor!=null)trip.preferences.toDoor=preferences.toDoor;
    Object.assign(trip.preferences,roomDoors(trip.passage));
    this.floorWalk=this.arrival(item,trip);
    this.api.writeAddress();
    this.world.controlsFor('orbit');this.api.modeButtons('orbit');
    document.body.dataset.trip='yes';
    if(trip.legs.length&&!this.world.directoryOnly){
      this.cutaway=routeFloor(this.world,trip);
      // On the Main Building and Library stairs the route follows the pitch line.
      // Clear the actual tread noses without moving the camera or pins.
      const raised=new Set();
      for(const leg of trip.legs){
        if(leg.kind!=='stairs'||![leg.from,leg.to].some(n=>/^(mb|le[A-Z])/.test(n.id)))continue;
        for(let i=1;i<leg.points.length;i++){
          const a=leg.points[i-1],b=leg.points[i];
          if(Math.abs(a[1]-b[1])>.12)raised.add(a).add(b);
        }
      }
      const trail=trip.points.map(p=>[p[0],p[1]+(raised.has(p)?.212:.109),p[2]]);
      this.track=new Track(this.world.decor,trail,false,trip.skip,this.cutaway?.trail);
    }
    const pins=$('routePins');pins.hidden=false;
    this.pins=[];
    const sheets=this.cutaway;
    for(const pos of sheets?.lifts||[]){
      const marker=line(pins,'transferPin',icon('arrows-up-from-line'));
      marker.title='Lift bank';
      this.pins.push({pos,button:marker});
    }
    for(const [i,node] of [trip.start,trip.end].entries()){
      if(!i&&trip.internal)continue;
      const name=i?item.code||node.name:origin===buildings.KK?node.name:titleFor(origin);
      const suffix=sheets?.lifts.length?' · '+floorName((i?item:origin).floor):
        sheets&&origin===item?' · '+teachingStops.get(node.id).label:'';
      const button=action(pins,icon(i?'map-pin':'navigation-2')+esc(name+suffix),()=>i?this.api.select(item):this.chooser(),{className:'levelPin '+(i?'dest':'start')});
      this.pins.push({pos:sheets?sheets.trail.at(i?-1:0):node.xyz,button});
    }
    this.details();this.api.placePanel();this.frame();
    // Start a shared link on the route itself. There is no previous
    // campus view to animate from while the opening frame is still up.
    this.refit(this.cutaway||!document.body.dataset.ready?0:undefined);
    if(trip.legs.length){
      this.world.district?.userData.walkDetail?.focus(trip.points[0]);
      this.world.optics?.scheduleWalk(()=>this.trip===trip);
    }
  }
  arrivalPlan(){
    const {startItem,preferences,end}=this.trip;
    const {fromDoor,toDoor}=preferences;
    const sameCorridor=drawing(this.item)!=='CPD'||this.trip.legs.length===1;
    const from=sameCorridor&&teachingStops.has(end.id)&&directTrip(startItem,this.item,toDoor,fromDoor)?startItem:undefined;
    // An entrance choice is independent of the stairs or lift used to reach it.
    // Use the last floor entrance in the walk, even if it was several turns ago.
    const plan=destinations.get(this.item.code)?.plan;
    const arrivalNode=from?this.trip.legs.at(-1)?.gate||end.id:arrivalNodeFor(plan,this.trip);
    this.api.inside(this.item,preferences.toDoor,from,undefined,{...preferences,arrivalNode});
  }
  walkInside(floor){
    if(this.walker.going)dissolve(this.world,1.04,450);
    this.api.walkInside(this.item,floor.index,{...this.trip.preferences,arrivalNode:floor.arrivalNode});
  }
  details(){
    const trip=this.trip,panel=$('detail'),item=this.item;
    this.draft=false;panel.replaceChildren();panel.hidden=false;panel.scrollTop=0;
    const header=document.createElement('header');header.className='routeHead';panel.append(header);
    action(header,icon('arrow-left'),()=>this.api.select(item),{className:'back',ariaLabel:'Back to place details',title:'Back to place details'});
    const suffix=(place,node,index)=>{
      if(trip.internal||!Number.isInteger(index))return '';
      if(place.b==='MB')return ' · Door '+(index+1);
      const title=extensionStops.get(node.id)?.label||teachingStops.get(node.id)?.label;
      return title?' · '+title:'';
    };
    const doors=previewEntrance(item)&&hasWalkControls()&&destinations.get(item.code)?.room.doors;
    const door=doors?.length>1?'':suffix(item,trip.end,trip.preferences.toDoor);
    line(header,'heading','<h1>Directions<span class="sr-only"> to '+esc(titleFor(item)+door)+'</span></h1>');
    action(header,icon('x'),()=>this.api.select(null),{title:'Close directions',className:'closer',ariaLabel:'Close directions'});
    const origin=trip.startItem;
    const originName=origin===buildings.KK?trip.start.name:titleFor(origin);
    const from=suffix(origin,trip.start,trip.preferences.fromDoor);
    const ends=parent=>{
      action(parent,'<i>'+icon(trip.start.id.match(/^(A1|A2|C1)$/)?'train-front':'navigation-2')+'</i><span><small>From</small> <b>'+esc(originName)+'</b><small>'+esc(from)+'</small></span>'+icon('chevron-down'),()=>this.chooser(),{className:'origin',id:'origin',title:'Change starting point'});
      const goal='<i>'+icon('map-pin')+'</i><span><small>To</small> <b>'+esc(titleFor(item))+'</b><small>'+esc(door)+'</small>'+
        (item.code?' <em>'+esc(placeOf(item).name+' · '+levelLabel(item))+'</em>':'')+'</span>';
      action(parent,goal+icon('chevron-down'),()=>this.api.plan(origin,item,'to',trip.preferences),{className:'tofield',title:'Change destination'});
    };
    const card=line(panel,'trip');
    ends(card);
    if(trip.internal){this.reverse(card,trip);this.indoorSteps(panel,item,trip);return}
    const floor=this.floorWalk,total=trip.metres+indoorMetres(floor);
    let eta;
    if(trip.metres){
      eta=line(card,'eta','<b>'+
        walkingMinutes(total)+' min</b><small>'+esc(metres(total).replace('~',''))+'</small>');
    }
    const buttons=line(panel,'actions');
    if(!trip.legs.length&&floor){
      action(buttons,icon('footprints')+esc(floor.action),()=>this.startTrip(),{className:'primary',id:'startTrip'});
    }
    if(trip.legs.length){
      if(!this.world.directoryOnly)action(eta||buttons,(trip.metres?icon('navigation-2'):'')+'Start walk',()=>this.startTrip(),{className:'primary',id:'startTrip'});
    }
    // Playing the route is the preview. The text itinerary is the fallback
    // when the device cannot draw a walk or there is no connected path.
    const back=asDestination(origin);
    if(back&&(back!==item||trip.start!==trip.end))this.reverse(card,trip,back);
    if(!this.world.directoryOnly&&(trip.legs.length||floor))return;
    const more=trip.legs.length?line(eta?card:panel,'steps'):panel;
    if(trip.metres){
      let viaLabel;
      // Name the route by its longest stretches, in walking order.
      const place=n=>n.name.split(' · ')[0].replace(/ (corner|junction|entrance|door|lobby|landing)$/i,'').replace(/^Composite$/,'Composite Building');
      const known=[trip.start,trip.end].map(place).concat(item.code?placeOf(item).name:titleFor(item));
      const spans=new Map();
      for(const leg of trip.legs){
        const name=place(leg.to);
        if(!known.includes(name)&&!/^[A-C]\d$/.test(name)&&!leg.transfer)spans.set(name,(spans.get(name)||0)+leg.metres);
      }
      const longest=[...spans].filter(([,m])=>m>25).sort((a,b)=>b[1]-a[1]).slice(0,2).map(([n])=>n);
      const names=[...spans.keys()].filter(n=>longest.includes(n));
      if(names.length)viaLabel='Via '+names.join(' and ');
      if(viaLabel)line(more,'routeVia',esc(viaLabel));
    }
    if(destinations.has(item.code)&&!trip.legs.length)action(buttons,icon('layers')+(destinations.get(item.code).room.targetFloor?'Lift approach':evidence(item.code)==='entry'?'Frontage':'Floor view'),()=>this.arrivalPlan(),{className:floor?'secondary':'primary',id:'routeInside'});
    const {preferences}=trip;
    const location=placeOf(item);
    const via=new Set([trip.start,...trip.legs.map(e=>e.to)].map(n=>mainStops.get(n.id)?.code||n.id));
    const meng=[item,back].some(i=>i&&(i.b==='MW'||i.host==='MW'||i.id==='MW'));
    const tip=via.has('MB113G')?'Check the signed route to MB113G. The final turn by 109 may have changed.':
      via.has('MB239A')?'The 239A stop shows the west corridor only. Check the room sign.':
      via.has('mbEntrance')&&via.has('MB')?'This route includes stairs. See HKU’s access guide for assistance between the Library and G/F.':
      via.has('leDrop')&&via.has('leWestFoot')?'Follow the Library wall above the parking bays. Part of this narrow path is estimated. Check access on site.':
      via.has('leDrop')||via.has('leWestFoot')?'Use the Library side of University Drive. There are stairs from LG3 to LG2. Check the signs at the landing.':
      via.has('leEastBelow')&&via.has('leEast')||via.has('leWestBelow')&&via.has('leWest')?
        'The New Wing lift connects G/F and LG1. This walk uses stairs between LG1 and LG2.':
      drawing(item)==='CPD'||drawing(origin)==='CPD'?'Follow the room numbers when you reach the corridor.':
      item.b==='KK'||origin.b==='KK'?'K.K. Leung doors follow 2014–18 drawings. Renovations may change access. Check the current signs.':
      meng?'Meng Wah plans are approximate. Check the signs at the landing.':
      item.b==='LE'||origin.b==='LE'?'LE entrances follow a 2011 floor plan. Check the signs at the door.':
      ['mbThird','mbRearE','mbRearW','mbRampTop'].some(key=>via.has(key))?'The rear slopes and stairs are approximate. Check access signs at the landing.':
      location.campus==='Queen Mary Hospital'||location.id==='PPDH'?'This approach is approximate. Follow current hospital entrance signs.':
      via.has('eastArch')?'Follow the signs at East Gate for the rebuilt escalators and lifts.':
      via.has('kbCorner')?'Inside Knowles, bends and floor levels are approximate. Follow G/F signs for the bridge.':
      trip.stationChange==='lift'?'The C1 lift landing is approximate. Other steps may remain.':
      trip.libraryChange==='lift'?'Uses library lifts. Other steps may remain.':
      'Approximate walk. Check posted directions as you go.';
    const liftNames={
      A1:'lift L09',HW:'the Haking Wong lift',LE:'the New Wing lift',MB:'the Main Building rear lift',
      MW:'the Meng Wah lift',KK:'the K.K. Leung lift',JL:'the James Hsioung Lee lift',TECH:'the Tech Landmark lift',
      KB:'the Knowles lift between G/F and 2/F',KBN:'the Knowles lift between G/F and 1/F',
      CRT:'the Run Run Shaw lift',CCT:'the Cheng Yu Tung lift',CJT:'the Jockey Club lift'
    };
    const rides=trip.legs.filter(hasCabin).map(leg=>liftNames[liftBank(leg)]||'a lift');
    const ride=rides.length>0;
    const skipped=trip.legs.some(leg=>leg.transfer&&!hasCabin(leg));
    const distance=trip.skip.size?metres(trip.metres)+' mapped. '+
      (ride?'The walk includes '+rides.join(' and ')+'. ':'')+(skipped?(ride?'Other transfers are skipped. ':'Gaps mark skipped transfers. '):''):'';
    const advice=!trip.legs.length&&trip.end.id==='CWLC'?'Both locations use the Chi Wah G/F lobby.':
      !trip.legs.length?'Both locations use the same approach. Check the floor connections below.':
      !trip.metres&&!ride?'This transfer has no mapped walking path. Follow the posted signs.':distance+tip;
    const stairs=meng&&trip.legs.some(e=>e.kind==='stairs');
    const escalator=meng&&trip.legs.some(e=>e.kind==='escalator');
    const warning=stairs&&escalator?'Includes stairs and escalators. ':stairs?'Includes stairs. ':escalator?'Includes an escalator. ':'';
    if(warning||advice)line(more,'tiny'+(trip.metres?' guide':''),esc(warning+advice));
    const rows=line(more,'itinerary');
    if(trip.passage)this.departure(rows);
    else if(origin.poi)line(rows,'leadout','Start at '+esc(trip.start.name)+', the mapped approach for '+esc(origin.name)+'.');
    else if(origin.code){
      const exit=atRoomDoor(origin,trip.start)?'':' Follow the exit signs to '+esc(trip.start.name)+'.';
      line(rows,'leadout','Start from '+esc(origin.code)+' on '+esc(levelLabel(origin))+'.'+exit);
    }
    // Carrying straight on is not a new instruction. Only turns, stairs and
    // lifts start a step.
    const steps=[],own=leg=>leg.transfer||['lift','stairs','escalator'].includes(leg.kind);
    for(const [i,leg] of trip.legs.entries()){
      const step=steps.at(-1);
      if(step&&!own(leg)&&!own(step.first)&&maneuver(leg,trip.legs[i-1])==='arrow-up'){
        step.last=leg;step.metres+=leg.metres;step.guides.push(leg.guide);
      }else steps.push({index:i,first:leg,last:leg,metres:leg.metres,guides:[leg.guide]});
    }
    for(const {index,first,last,metres:length,guides} of steps){
      const before=trip.legs[index-1],l=first;
      const title=headline({...first,to:last.to},before);
      const step=action(rows,'<i>'+icon(maneuver(first,before))+'</i><span><b class="step">'+esc(title)+'</b><span class="guide">'+esc(guides.join(' '))+'</span>'+
        (first.transfer?'':'<small>'+esc(metres(length))+'</small>')+'</span>',
        ()=>this.world.directoryOnly?this.world.fly({center:last.to.xyz,range:123}):this.startTrip(first.t0),
        {className:'leg',title:(this.world.directoryOnly?'Focus on ':'Walk from ')+(this.world.directoryOnly?last.to.name:first.from.name)});
      step.dataset.leg=index;
    }
    const text=destinationNote(item,trip.end);
    if(floor?.automatic){
      const entry=floor.active.entry||floor.room.entry;
      const level=floor.room.targetFloor?floorName(floor.plan.floor||floor.plan.key):levelLabel(item);
      const title=level+(entry?' · '+entry:'');
      action(rows,'<i>'+icon('footprints')+'</i><span><b class="step">'+esc(title)+'</b><small>'+esc(metres(floor.metres))+'</small></span>',
        ()=>this.walkInside(floor),{className:'leg',title:'Walk from '+title});
    }
    const detail=item.poi||item.code||doorViews[location.id]!==undefined?text:'Arrive near '+location.name+'. Check the local signs for the entrance.';
    const handoff=item.code&&placeOf(item).zone==='campus'&&!atRoomDoor(item,trip.end);
    const stopName=floor?.automatic?(floor.room.landmark||(floor.kind==='area'?item.code+' area':item.code)):trip.end.name;
    const noteClass=handoff&&!floor?.automatic?'arrivalNote':'guide';
    const arrived=line(rows,'leg end','<i>'+icon('map-pin')+'</i><span><b class="step">'+esc('Arrive at '+(handoff?stopName:titleFor(item)))+'</b><span class="'+noteClass+'">'+esc(detail)+'</span></span>');
    if(floor&&!floor.automatic)action(arrived.lastChild,esc(floor.action)+icon('chevron-right'),()=>this.walkInside(floor));
    if(item.code){
      const indoor=destinations.has(item.code);
      const status=accuracy[evidence(item.code)][0];
      if(indoor)action(arrived.lastChild,esc(status)+icon('chevron-right'),()=>this.arrivalPlan(),trip.legs.length?{id:'routeInside'}:{});
    }
  }
  departure(parent){
    const {passage:p,startItem:origin,preferences}=this.trip;
    action(parent,'<i>'+icon('door-open')+'</i><span>'+esc(origin.code+(p.sourceLabel?' · '+p.sourceLabel:'')+' to '+p.label)+'<small>'+esc(p.fromFloor+' · '+metres(p.outMetres)+' · Then follow exit signs to '+this.trip.start.name)+'</small></span>'+icon('chevron-right'),()=>this.api.inside(this.item,0,origin,'out',preferences),{className:'row',id:'departCampus'});
  }
  indoorSteps(panel,item,trip){
    const origin=trip.startItem,p=trip.passage;
    const s=destinations.get(origin.code),t=destinations.get(item.code);
    const kind=evidence(item.code);
    const landmark=kind==='landmark'?t.room.landmark:null;
    const endpoint=landmark||(kind==='area'?item.code+' area':item.code);
    const reminder=landmark?'Check signs for '+item.code:accuracy[kind][0];
    const out=()=>this.api.inside(item,p.index,origin,'out',roomDoors(p));
    const enter=()=>this.api.inside(item,p?.index??trip.preferences.toDoor,p?origin:undefined,undefined,roomDoors(p));
    const start=()=>this.api.inside(origin,trip.preferences.fromDoor);
    const buttons=line(panel,'actions');
    if(p)action(buttons,icon('route')+'First leg',out,{className:'primary',id:'routeOut'});
    if(t)action(buttons,icon('layers')+esc(t.room.targetFloor?t.room.landmark:floorName(item.floor)+' plan'),enter,{className:p?'secondary':'primary',id:'routeInside'});
    if(!p&&!t&&s)action(buttons,icon('layers')+esc(s.room.targetFloor?s.room.landmark:'Start floor'),start,{className:'primary'});
    const rows=line(panel,'itinerary');
    if(p){
      const a=evidence(origin.code);
      const side=p.sourceLabel?' · '+p.sourceLabel:'';
      const start=origin.code+(['area','landmark'].includes(a)?' approach':side);
      action(rows,'<i>'+icon('navigation-2')+'</i><span>'+esc(start+' → '+p.label)+'<small>'+esc(p.fromFloor+' · '+metres(p.outMetres))+'</small></span>'+icon('chevron-right'),out,{className:'leg'});
      line(rows,'leg','<i>'+icon(p.stairs?'layers-2':'arrows-up-from-line')+'</i><span>'+esc(p.instruction)+'<small>Change floors on site</small></span>');
      action(rows,'<i>'+icon('map-pin')+'</i><span>'+esc(p.end.label+' → '+endpoint)+'<small>'+esc(p.toFloor+' · '+metres(p.metres)+' · '+reminder)+'</small></span>'+icon('chevron-right'),enter,{className:'leg end'});
    }else{
      const a=levelLabel(origin),b=levelLabel(item);
      const entry=t?.room.entry;
      const uncertain=origin.inferredFloor||item.inferredFloor;
      const guide=uncertain?'Check the floor directory for '+item.code+'. The route between these rooms is unconfirmed.':
        a===b?'Stay on '+b+'. The public plans do not show a connecting corridor.':
        'Go from '+a+' to '+b+' using the posted signs. The link between these floors is unconfirmed.';
      line(rows,'leadout',esc(guide));
      if(s)action(rows,'<i>'+icon('layers')+'</i><span>'+esc(origin.code)+'<small>'+esc(s.room.targetFloor?s.room.landmark+' only':a+' · '+accuracy[evidence(origin.code)][0])+'</small></span>'+icon('chevron-right'),start,{className:'leg'});
      const text='<i>'+icon('map-pin')+'</i><span>'+esc(landmark?landmark+' only':(entry?'From '+entry+' to ':'Find ')+endpoint)+'<small>'+esc(t?.room.targetFloor?'Check '+item.code+' on '+b:b+' · '+reminder)+'</small></span>';
      if(t)action(rows,text+icon('chevron-right'),enter,{className:'leg end'});
      else line(rows,'leg end',text);
    }
  }
  reverse(card,trip,back=trip.startItem){
    const {toDoor,fromDoor}=trip.preferences;
    action(card,icon('arrow-up-down')+'<span class="sr-only">Reverse</span>',()=>this.api.directions(back,this.item,{...trip.preferences,toDoor:fromDoor,fromDoor:toDoor}),{id:'reverseTrip',title:'Swap start and destination'});
  }
  chooser(focusId){
    const {startItem,preferences}=this.trip;
    this.api.plan(startItem,this.item,'from',preferences);
    if(focusId)$(focusId)?.focus({preventScroll:true});
  }
  startSettings(panel,destination){
    const trip=this.trip;
    if(!trip||trip.endItem!==destination)return;
    const {startItem:origin,preferences}=trip;
    const liftSwitch=(id,label,help)=>{
      const switcher=action(panel,icon('arrows-up-from-line')+'<span>'+esc(label)+'</span><i aria-hidden="true"></i>',()=>{
        this.open(this.item,origin,{...preferences,[id]:!preferences[id]});
        this.chooser(id);
      },{id,className:'liftSwitch'});
      switcher.setAttribute('role','switch');
      switcher.setAttribute('aria-checked',String(preferences[id]));
      switcher.setAttribute('title',help);
    };
    if(trip.stationChange)liftSwitch('stationLift','C1 footbridge lift','Take the side lift between G and F. The route on campus can still use escalators.');
    if(trip.libraryChange)liftSwitch('libraryLift',trip.libraryChange==='bypass'?'Avoid Library stairs':'Library lifts','Use lifts for the Upper University Street link and Library Extension when they are on this route. Other steps may remain.');
    if(trip.passage&&!trip.internal&&!this.world.directoryOnly)this.departure(panel);
  }
  frame(){
    const w=innerWidth,h=innerHeight,bottom=portraitSheet();
    const panel=$('detail').getBoundingClientRect();
    const side=!bottom&&h<=555;
    // The clear area on a phone runs to the actual edge of the sheet.
    // Preserve 60 px above the path for labels and 18 below for the dots.
    this.sheetTop=bottom?panel.top:h;
    this.phoneFrame=bottom||side;
    this.routeWidth=side?w-panel.right:w;
    const dx=bottom?0:side?panel.right/2:Math.min(184,w*.18);
    const dy=bottom?Math.max(0,(h-this.sheetTop-42)/2):0;
    this.world.camera.setViewOffset(w,h,-dx,dy,w,h);
    if(this.pins&&(this.world.directoryOnly||!this.cutaway)){
      // Text can wrap and the phone type size changes at the breakpoint.
      // Measure only on layout changes, never in the animation loop.
      for(const pin of this.pins)pin.button.hidden=false;
      for(const pin of this.pins){
        pin.width=pin.button.offsetWidth;
        pin.height=pin.button.offsetHeight;
      }
    }
    this.world.invalidate();
  }
  pose(){
    const pts=this.cutaway?.outline||this.trip.points;
    const box=new T.Box3().setFromPoints(pts.map(p=>new T.Vector3(...p)));
    const center=box.getCenter(new T.Vector3()).toArray();
    const w=this.phoneFrame?Math.max(130,this.routeWidth-130):Math.max(161,innerWidth-618);
    const h=this.phoneFrame?Math.max(74,this.sheetTop-78):Math.max(90,innerHeight-278);
    const scale=innerHeight/(2*Math.tan(22*Math.PI/180));
    const tilt=.581;
    let range=this.cutaway?16:86;
    for(const [x,y,z] of pts){
      const dy=y-center[1],dz=(z-center[2])*(this.cutaway?-1:1);
      const up=dy*Math.sin(tilt)-dz*Math.cos(tilt),depth=dy*Math.cos(tilt)+dz*Math.sin(tilt);
      range=Math.max(range,depth+2.2*scale*Math.max(Math.abs(x-center[0])/w,Math.abs(up)/h));
    }
    return {center,range,az:this.cutaway?Math.PI:0,tilt};
  }
  refit(time=710){
    this.manualView=false;
    const pose=this.pose();
    this.world.controls.maxDistance=Math.max(995,pose.range*1.28);this.world.camera.far=Math.max(3300,pose.range+1390);this.world.camera.updateProjectionMatrix();
    this.world.fly(pose,time);
  }
  draw(){
    if(this.walker.going||!this.trip)return;
    const reserved=[];
    const marks=this.pins.map(pin=>({...pin,...this.world.project(pin.pos)}));
    for(const mark of marks.slice().reverse()){
      const {button,x,y,z}=mark;
      const lift=button.classList.contains('transferPin');
      const w=mark.width||(lift?26:Math.min(234,button.textContent.length*7+44));
      const l=Math.max(14+w/2,Math.min(x,innerWidth-w/2-14));
      let hide=z>1||z<-1||x<0||x>innerWidth||y<(this.phoneFrame?12:107)||y>(this.phoneFrame?this.sheetTop-8:innerHeight-82);
      let anchor=y;
      if(mark.height&&(this.world.directoryOnly||!this.cutaway)){
        // Map and orbit share the same endpoint layout. Shift the label and
        // point its tip back at that dot. Leave room for a short northbound
        // route to emerge above its start.
        const offset=Math.max(0,w/2-12);
        button.style.setProperty('--tip',Math.round(Math.max(-offset,Math.min(offset,x-l)))+'px');
        const above=y-16-mark.height*.5,below=y+16+mark.height*.5;
        const up=marks[0]===mark&&marks.at(-1).y<y;
        const blocked=mid=>reserved.some(([a,b,width])=>Math.abs(a-l)<(width+w)*.5&&Math.abs(b-mid)<52);
        const alternate=(up||blocked(above)||above-mark.height*.5<(this.phoneFrame?12:116))&&
          below+mark.height*.5<this.sheetTop-8&&!blocked(below);
        button.classList.toggle('below',alternate);
        anchor=alternate?below:above;
      }else if(this.cutaway&&!lift){
        // Opposite doors (925 and 926) project a few pixels apart.
        // Put the labels on opposite sides of their dots.
        const obstructed=mid=>mid<89||mid>innerHeight-64||
          marks.some(m=>m!==mark&&Math.abs(m.x-l)<w/2+14&&Math.abs(m.y-mid)<28)||
          reserved.some(([px,py,pw])=>Math.abs(px-l)<(pw+w)/2&&Math.abs(py-mid)<37);
        const below=obstructed(y-32)&&!obstructed(y+32);
        button.classList.toggle('below',below);
        anchor=y+(below?32:-32);
      }
      const gap=this.cutaway?(lift?28:36):52;
      hide||=reserved.some(([a,b,width])=>Math.abs(a-l)<(width+w)*.5&&Math.abs(b-anchor)<gap);
      button.hidden=hide;
      if(hide)continue;
      reserved.push([l,anchor,w]);
      button.style.left=Math.round(l)+'px';button.style.top=Math.round(y)+'px';
    }
  }
  street(){
    const w=this.world;
    if(!w.street)w.street=new StreetLayer(w);
    w.street.show(true);return w.street;
  }
  environment(){
    const layer=this.street();
    this.preWalk=this.world.state();
    this.preMode=this.world.mode;
    const walker=this.walker;
    const {near,footing}=layer.road;
    const floor=(p,h)=>this.world.district?.userData.floor(p,h);
    this.api.modeButtons('walk');
    return {
      canStand:(p,h,old=p)=>{
        if(this.world.district?.userData.blockedByFittings?.(p,h))return false;
        if(footing(p,h)||floor(p,h)!==undefined)
          return this.world.clearOfTrees?.(old,p,h)??true;
        if(performance.now()-(this.boundary||0)>5100){
          this.boundary=performance.now();toast('Edge of the modelled walkway');
        }
        return false;
      },
      eye:(p,h,t)=>this.trip&&!walker.roaming?this.trip.position(t).xyz[1]:floor(p,h)??footing(p,h)?.h??near(p,h)?.h??h??0
    };
  }
  free(item,start=item?.walkFacing){
    if(this.trip){this.startTrip(0,false);return}
    const w=this.world;
    // The card may be available before the shop interiors have loaded.
    // deferWalk discards a pending start on selection or region changes.
    if(w.deferWalk(()=>this.free(item,start))){
      if(w.pending&&!w.preview)toast('Loading this part of campus…');
      return;
    }
    const nearby=[...nodes.values()].filter(q=>q.zone===w.zone&&q.out.some(e=>!e.transfer));
    const target=w.controls.target.toArray();
    const order=(a,b)=>dist(xz(target),xz(a.xyz))-dist(xz(target),xz(b.xyz));
    const node=stop(item)||nearby.sort(order)[0];
    const edge=node.out.find(e=>!e.transfer),pos=xz(node.xyz);
    // At the station the walk starts facing away from the lift doors.
    const arrival=doorViews[node.id]!==undefined&&node.id!=='C1';
    const face=arrival?this.street().facing(node.id):edge?diff(pos,xz(edge.points[1])):[0,1];
    const env=this.environment();
    // A mapped room can have a walkable floor even when the connecting
    // lift lobby is unverified. Route guidance still ends at the lift.
    const at=start?item:node;
    const xyz=start?.xyz??at.xyz;
    const eye=(p,h,t)=>h===undefined?xyz[1]:env.eye(p,h,t);
    this.walker.start({...env,eye,at:start?xz(xyz):pos,
      yaw:start?-start.bearing*Math.PI/180:Math.atan2(...face),
      pitch:start?start.pitch*Math.PI/180:arrival?doorViews[node.id]:undefined,caption:at.name});
    w.light(w.quality);
  }
  startTrip(t=0,auto=true){
    const {walker,trip,world}=this;
    if(!trip?.legs.length){
      if(this.trip?.passage&&!this.trip.passage.campus)this.api.inside(this.item,this.trip.passage.index,this.trip.startItem,'out',roomDoors(this.trip.passage));
      else if(destinations.has(this.item.code)){
        const floor=auto&&this.floorWalk;
        if(floor)this.walkInside(floor);
        else this.arrivalPlan();
      }
      else toast('You are already at this approach.');
      return;
    }
    const fly=!walker.going&&!world.inside&&!still();
    const detail=world.district?.userData.walkDetail;
    // For a guided flight, use the descent to load the street. A direct
    // jump (including reduced motion) still waits before changing views.
    const glide=world.phone&&detail&&fly;
    if(world.deferWalk(()=>{if(this.trip===trip)this.startTrip(t,auto)},true,glide?null:trip.points[0])){
      if(world.pending&&!world.preview)toast('Loading this part of campus…');
      return;
    }
    const streetReady=glide?detail.ready(trip.points[0]):null;
    if(!glide)detail?.focus(null);
    performance.mark('atlas-walk-start');
    const camera=world.camera,view=camera.view;
    const from=fly&&world.state();
    const offset={x:view?.enabled?view.offsetX:0,y:view?.enabled?view.offsetY:0};
    this.cutaway?.show(false);
    const env=this.environment();
    performance.mark('atlas-walk-street');
    const points=trip.points.map(xz);
    this.track?.walking(true);
    this.prevIndex=-1;
    const endFace=this.world.street.facing(trip.end.id);
    // Both names are on side walls. Start turning before passing the sign.
    const turnIn=({UCR:6.5,YP:10.8})[trip.end.id];
    // Stop far enough back to take in the whole of a wide entrance.
    const narrowCanopy=trip.end.id==='swireCourt'&&camera.aspect<.93;
    const stopShort=trip.end.id==='ttUpper'?Math.min(3.79,trip.total*.4):
      narrowCanopy?Math.min(4.84,trip.total*.65):
      trip.end.id==='swireCourt'?Math.min(2.43,trip.total*.4):
      trip.end.id==='iw'?Math.min(3.9,trip.total*.4):
      trip.end.id==='GH'&&trip.legs.at(-1).from.id==='ghCourt'?1.45:0;
    walker.start({...env,trip,endFace,turnIn,stopShort,aimAt:doorViews[trip.end.id],
      metresAfter:indoorMetres(this.floorWalk),
      arrivalSpan:narrowCanopy||teachingStops.get(trip.end.id)?.code==='RHT'?36:0,
      ...(narrowCanopy?{endFace:[-.9866,.1633],aimAt:.132}:{}),
      ...galleryArrival(trip,endFace),
      ...cymArrival(trip,camera.aspect),
      route:points,caption:titleFor(this.item),follow:step=>this.update(step),arrive:reason=>this.finish(reason)});
    performance.mark('atlas-walk-camera');
    walker.seek(t);if(!walker.ended)walker.setAuto(auto);
    if(walker.auto&&trip.legs.length>1)walker.hintPause();
    if(from&&!walker.ended){
      const at=[walker.pos[0],walker.y,walker.pos[1]];
      this.track?.departing(at,walker.yaw);
      walker.flyIn(new Flight(world,from,behind(at,walker.yaw),offset,world.phone?.85:1.7,streetReady),smooth=>{
        if(glide)detail.focus(null);
        if(smooth)dissolve(world,1.55);
        this.track?.walking(true);
      });
    }
    world.light(world.quality);
  }
  update({fade,leg,index}){
    if(!this.trip||this.walker.ended||!leg)return;
    const curtain=$('transfer');
    curtain.hidden=!(fade>0)||this.walker.roaming;
    if(!curtain.hidden){curtain.style.opacity=fade;curtain.textContent=leg.to.name}
    const manual=this.walker.roaming;
    // A turn is made at the start of its step. Stop announcing it afterwards.
    const before=this.trip.legs[index-1];
    const turned=!manual&&!leg.transfer&&maneuver({...leg,guide:''},before).startsWith('corner')&&
      !/\bturn|\bbear/i.test(leg.guide||'')&&this.walker.t-leg.t0>4;
    const key=manual?'manual':index+(turned?'+':'');
    const distance=manual||leg.transfer?'':this.walker.remaining(leg)+' m';
    if(key===this.prevIndex){
      if(this.distance&&this.distance.textContent!==distance)this.distance.textContent=distance;
      return;
    }
    this.prevIndex=key;
    const focused=this.next.contains(document.activeElement);
    const endFocused=document.activeElement.classList.contains('endLink');
    this.next.replaceChildren();
    const guide=manual?'Exploring the walkway':leg.guide;
    const hint=manual?'Return to the route where you left it.':'Step '+(index+1)+' of '+this.trip.legs.length;
    const counter=distance?'<b>'+distance+'</b> · ':'';
    const turn=manual?guide:turned?verbs['arrow-up']+' '+leg.to.name:headline(leg,before);
    // Announce each maneuver once, never every metre of the countdown.
    $('walkStatus').textContent=turn;
    const main=line(this.next,'direction',icon(manual?'route':turned?'arrow-up':maneuver(leg,before))+'<span>'+(manual?esc(guide):'<b class="step">'+esc(turn)+'</b><span class="guide">'+esc(guide)+'</span>')+'<small>'+counter+esc(hint)+'</small></span>');
    this.distance=main.querySelector('small b');
    if(manual)action(main,icon('rotate-ccw'),()=>this.walker.stepAlong(),
      {title:'Return to route',ariaLabel:'Return to route'});
    const after=!manual&&this.trip.legs[index+1];
    const ahead=$('walkAhead');
    ahead.innerHTML=after?'Then'+icon(maneuver(after,leg)):
      !manual&&this.floorWalk?icon('layers')+esc(destinationNote(this.item,this.trip.end)):'';
    if(destinations.has(this.item.code)&&!atRoomDoor(this.item,this.trip.end)){
      const {room}=destinations.get(this.item.code);
      const prefix=this.item.code==='KB132'?'Lift lobby · ':room.targetFloor?'Lift approach · ':
        this.item.b==='CYP'?'Floor in 3D · ':evidence(this.item.code)==='entry'?'Frontage · ':'Inside ';
      action(this.next,icon('layers')+prefix+esc(this.item.code),()=>this.arrivalPlan(),{className:'endLink early'});
    }
    if(focused)this.next.querySelector(endFocused?'.endLink':'button')?.focus({preventScroll:true});
  }
  finish(reason){
    const floor=this.floorWalk;
    if(floor?.automatic&&reason==='playback'){
      this.walkInside(floor);
      return;
    }
    $('transfer').hidden=true;this.prevIndex=-2;
    const focus=this.next.contains(document.activeElement);
    this.next.replaceChildren();
    const item=this.item;
    const landing=this.trip.end;
    const here=esc(item.diningRoom?item.name+' · '+item.level:'Near '+landing.name);
    const note=esc(item.diningRoom?.arrival||destinationNote(item,landing));
    // The small line in a live direction is reserved for its distance.
    const campus=mainCampus(item);
    const text=campus?'<b class="step">'+here+'</b>'+note:here+'<small>'+note+'</small>';
    const arrival=line(this.next,campus?'direction arrival':'direction',icon('map-pin')+'<span>'+text+'</span>');
    $('walkStatus').textContent=arrival.innerText;
    const mapped=destinations.get(item.code);
    // A signed door is the end of the walk. Only offer a floor handoff for
    // routes that actually need it. Keep the arrival note for identification.
    if(mapped&&!floor&&atRoomDoor(item,landing)){
      if(focus)$('leaveWalk').focus({preventScroll:true});
      return;
    }
    const name=!mapped?(item.code?'Room details':'View place'):item.code==='KB132'?'View lift lobby':mapped.room.targetFloor?'View lift approach':
      atRoomDoor(item,this.trip.end)||item.b==='CYP'?'View floor in 3D':mapped.plan.exterior?'View frontage':'Continue inside';
    const office=item.id==='cyBaby'&&getPlace('cyOffice');
    const links=floor||item.diningStart||item.diningRoom||office?line(this.next,'arrivalLinks'):this.next;
    const walk=floor?action(links,icon('footprints')+esc(floor.action),()=>this.walkInside(floor)):
      item.diningRoom?action(links,icon('armchair')+'See inside',()=>this.api.seeDiningRoom(item)):
      office?action(links,icon('route')+'Route to Office 201',()=>this.api.directions(office,landing)):
      item.diningStart&&action(links,icon('footprints')+'Walk inside',()=>this.api.enterDining(item));
    const end=action(links,icon(mapped?'layers':'info')+(floor?'View floor in 3D':name),
      ()=>mapped?this.arrivalPlan():this.api.select(item),{className:'endLink'});
    if(focus)(walk||end).focus({preventScroll:true});
  }
  stop(restore=true){
    const w=this.world,{walker}=this;
    // Lift out of the walk the way it was entered.
    const lift=restore&&this.trip&&walker.going&&!walker.intro&&!w.inside&&!still()&&
      behind([walker.pos[0],walker.y,walker.pos[1]],walker.yaw);
    if(lift)dissolve(w,.8,500);
    this.walker.stop();w.street?.show(false);
    $('transfer').hidden=true;
    w.controlsFor(this.preMode||'orbit');
    if(this.cutaway&&restore)this.cutaway.show(true);
    else w.light(w.quality);
    this.track?.walking(false);
    this.api.modeButtons(w.mode);
    if(this.trip&&restore){
      this.frame();this.refit(0);
      if(lift&&!this.cutaway){const over=w.state();w.pose(lift);w.fly(over,1300)}
    }
    else if(this.preWalk)w.pose(this.preWalk);
  }
}

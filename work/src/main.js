import {campusAddress} from './campusAddress.js';
import {panels,fromKey,undock} from './tools.js';
import {bottomSheet} from './bottomSheet.js';
import {glyph,tile} from './glyphs.js';
import {Navigate,floorRoute} from './navigate.js';
import {Planner} from './planner.js';
import {nodes,routeOrigin,savedOrigin} from './network.js';
import {RayLighting} from './rays.js';
import {Walker} from './walk.js';
import {Preview} from './inside/preview.js';
import {hasWalkControls,hasWalkPreview} from './inside/classWalk.js';
import {roomDoors,signedDoor,continuousWalk,previewEntrance,floorDoorChoice,doorPair} from './inside/connections.js';
import {RoomView,independentFloor} from './inside/view.js';
import {canPreview} from './inside/layout.js';
import {destinations,floorLevels} from './inside/interior.js';
import {card,setSaved} from './cards.js';
import {World} from './world.js';
import {openingView,finishOpening,releaseOpening,openingProgress} from './opening.js';
import {normalize,atRoomDoor,getPlace,zones,mainCampus,suggest,forModel,placeOf,approachOf,itemKey,titleFor,floorName,byCode,campusName} from './places.js';
import {$,setupIcons,icon,action,esc,toast,overlays} from './ui.js';

setupIcons();
const query=$('query'),detail=$('detail'),results=$('results'),finder=$('finder'),popup=$('popup'),rtStatus=$('rtStatus');
let selected=null,world,active=-1,needsChoice=false,list=[],options=[],inside,preview,walker,campusPose,trip,loading=false;
let indoorOnly=false,opening=null,openingQuery;
// A direct link can start from the embedded model. Guided trips and
// Chi Wah previews need the actual map and its registered furnishings.
function directIndoor(params){
  const item=byCode.get(params.get('room'))||getPlace(params.get('place'));
  if(!mainCampus(item))return false;
  if(['from','fromRoom','fromNode','part','via'].some(key=>params.has(key)))return false;
  if(item.diningRoom)return params.has('preview');
  if(!item.code)return false;
  if(params.has('inside'))return independentFloor(destinations.get(item.code)?.plan);
  return params.has('preview')&&item.b!=='CWLC'&&canPreview(item);
}
// The bar names the open card, ready to edit into the next search.
// Recently opened places sit under the categories.
function home(){
  const panel=$('home');panel.replaceChildren();
  const items=recent.map(fromKey).filter(item=>mainCampus(item)&&item!==selected).slice(0,4);
  if(!items.length)return;
  const title=document.createElement('h2');title.textContent='Recent';panel.append(title);
  for(const item of items)action(panel,suggestion(item),()=>select(item),{className:'row'});
}
function setShortcuts(open){
  const shortcuts=$('shortcuts');
  if(open===!shortcuts.hidden)return;
  if(open){undock(world);closeLighting()}
  shortcuts.hidden=!open;
  $('toggleShortcuts').setAttribute('aria-expanded',String(open));
  world?.invalidate();
}
function nameSearch(){
  query.value=selected?titleFor(selected):'';
  $('clear').hidden=!selected;$('slash').hidden=!!selected;
}
const naming=()=>!!selected&&query.value===titleFor(selected);
function hideFinder(){
  if(opening)document.body.dataset.opening='yes';
  nameSearch();
  finder.hidden=true;query.setAttribute('aria-expanded','false');
  query.removeAttribute('aria-activedescendant');detail.hidden=!selected&&!$('planner');
  world?.invalidate();
}
function closeLighting(){
  popup.hidden=true;$('lighting').setAttribute('aria-expanded','false');
}
function focusDetails(){
  if(detail.hidden||walker.going)return;
  const heading=detail.querySelector('h1');
  if(heading){
    heading.tabIndex=-1;
    heading.focus({preventScroll:true});
  }
}
function suggestion(item,grouped=false){
  const b=placeOf(item);
  let name=esc(titleFor(item)),detail,level='';
  if(item.code){
    // A room code stays first, including when the hall has a donor name.
    if(item.central&&item.name&&item.name!==b.name)name+='<em>'+esc(item.name)+'</em>';
    detail=grouped?'':b.name;
    const floor=esc(floorName(item.floor));
    level='<b class="result-floor">'+floor+(item.inferredFloor?'<small>Inferred</small>':'')+'</b>';
  }else if(item.poi)detail=[item.address,item.access].filter(Boolean).join(' · ');
  else detail=campusName(b)+(b.rooms.length?' · '+b.rooms.length+' room'+(b.rooms.length===1?'':'s'):'');
  const sub=detail?'<small>'+esc(detail)+'</small>':'';
  return (grouped?'':tile(glyph(item)))+'<span>'+name+sub+'</span>'+level+icon('chevron-right');
}
async function selectResult(item){
  const index=signedDoor(item,query.value);
  const typed=normalize(query.value);
  const exact=typed===normalize(item.code);
  if(!await select(item,typed))return;
  if(index!=null&&!exact&&selected===item)showInside(item,index);
}
function onQuery(event){
  setShortcuts(false);
  undock(world);
  if(walker?.auto)walker.setAuto(false);
  walker?.keys.clear();
  // Opening the bar on a named card offers somewhere new to go.
  const q=event?.type!=='input'&&naming()?'':query.value.trim();
  $('clear').hidden=!query.value;$('slash').hidden=!!query.value;
  closeLighting();finder.hidden=false;detail.hidden=true;
  // Keep the mobile back button while the keyboard is open, even before
  // there's a suggestion list to show.
  finder.classList.toggle('idle',!q);
  const {items,choose}=suggest(q);
  list=items;needsChoice=choose;
  query.setAttribute('aria-expanded',String(list.length>0));
  query.removeAttribute('aria-activedescendant');
  $('resultTitle').textContent=choose?'Choose a match':'Search results';
  $('resultCount').textContent=q?list.length+(list.length===1?' match':' matches'):'';
  // If the building itself is a result, its row already names the rooms below.
  const host=list.length>1?placeOf(list[0]):null;
  const grouped=host&&list.every(item=>placeOf(item)===host);
  const caption=$('resultBuilding');
  caption.hidden=!grouped||!list[0].code;
  caption.textContent=grouped?host.name:'';
  results.replaceChildren();active=-1;options=[];
  for(const [i,item] of list.entries()){
    const compact=grouped&&!!item.code;
    const btn=action(results,suggestion(item,compact),()=>selectResult(item),{className:compact?'row compact':'row',id:'option-'+i,tabIndex:-1});
    if(compact)btn.setAttribute('aria-describedby',caption.id);
    btn.setAttribute('role','option');btn.setAttribute('aria-selected','false');
    options.push(btn);
  }
  $('noResults').hidden=!q||list.length!==0;
  results.scrollTop=0;
  world?.invalidate();
}
const savedKey='hku-atlas-saved-v1';
const keyOf=item=>(item.code?'room/':'place/')+itemKey(item);
let bookmarks=new Set();
try{bookmarks=new Set(JSON.parse(localStorage.getItem(savedKey)||'[]'))}catch{}
// Reopening a room is more common than browsing for one.
const recentKey='hku-atlas-recent-v1';
let recent=[];
try{const kept=JSON.parse(localStorage.getItem(recentKey)||'[]');if(Array.isArray(kept))recent=kept}catch{}
function remember(item){
  const k=keyOf(item);
  recent=[k,...recent.filter(x=>x!==k)].slice(0,6);
  try{localStorage.setItem(recentKey,JSON.stringify(recent))}catch{}
}
function save(item){
  const k=keyOf(item);
  if(bookmarks.has(k))bookmarks.delete(k);else bookmarks.add(k);
  try{localStorage.setItem(savedKey,JSON.stringify([...bookmarks]))}
  catch{toast('Bookmarks will last until you close the page.')}
  home();
  const button=detail.querySelector('.pin-action');
  if(button&&selected&&keyOf(selected)===k)setSaved(button,bookmarks.has(k));
}
async function copy(item,onCopied=toast){
  const b=placeOf(item);
  const locationText=item.poi?[item.name,item.address,item.access].filter(Boolean).join(' · '):item.code?[item.code,b.name,floorName(item.floor)+(item.inferredFloor?' (inferred)':''),item.name].filter(Boolean).join(' · '):item.name;
  const text=/^https?:$/.test(location.protocol)?locationText+'\n'+location.href:locationText;
  try{await navigator.clipboard.writeText(text)}
  catch{window.prompt('Copy this location',text);return}
  onCopied('Location copied');
}
function modeButtons(){
  const step=$('stepIn');
  const guided=!hasWalkControls()&&!inside?.model;
  step.title=inside?.model?'Walk on this floor':guided?'Directions':'Start walking';
  step.setAttribute('aria-label',step.title);
  step.innerHTML=guided?icon('route')+'<span>Directions</span>':icon('footprints')+'<span>Walk</span>';
}
function startWalk(){
  undock(world);
  if(inside.model){inside.startWalk(true);return}
  if(walker.going){leaveWalk();return}
  if(selected?.poi&&!selected.walk){toast('There is no walking route for this place.');return}
  if(trip.trip){trip.startTrip();return}
  if(!hasWalkControls()){
    if(selected)directions(selected);
    else plan();
    return;
  }
  if(selected&&destinations.has(selected.code)){showInside(selected);inside.startWalk(true)}else visit(selected);
}
function leaveWalk(){
  if(inside.model)inside.exitWalk();
  else{
    trip.stop();
    if(selected?.diningStart&&!trip.trip)writeAddress(true);
  }
}
async function leaveIndoor(){
  const prev=selected;
  if(!inside.model)return;
  if(indoorOnly&&!await openCampus())return;
  inside.close();modeButtons();
  world.pose(campusPose||world.initialPose());campusPose=null;
  if(prev){card(prev,api);panelSize.place();world.focus(approachOf(prev))}
  writeAddress();
}
function showInside(item,door,origin,part,preferences){
  if(!destinations.has(item.code)&&!(part==='out'&&destinations.has(origin?.code))){select(item);return}
  if(indoorOnly&&!independentFloor(destinations.get(item.code)?.plan)){
    // A building can have both a self-contained upper floor and a lobby
    // connected to the street. Keep the current floor until the map loads.
    openCampus().then(ok=>{if(ok)showInside(item,door,origin,part,preferences)});
    return;
  }
  if(!inside.model){trip.clear();world.controlsFor('orbit');campusPose=world.state()}
  if(walker.going)walker.stop();
  selected=item;hideFinder();closeLighting();
  if(!inside.open(item,door,origin,part,preferences)){select(item);return}
  modeButtons();writeAddress();
  card(item,api);world.invalidate();
  return true;
}
function walkInside(item,door,preferences){
  if(showInside(item,door,undefined,undefined,preferences))inside.startWalk(true,false,true);
}
function visit(item){
  hideFinder();closeLighting();
  trip.free(item);
}
// The dining previews are separate photo studies. Release the guided walk
// before opening one so its link can also be opened without campus data.
async function seeDiningRoom(item){
  if(selected!==item||!item.diningRoom||!await select(item))return;
  if(selected===item)openPreview(item);
}
async function enterDining(item){
  if(world.directoryOnly||!item.diningStart)return;
  // A finished route still owns the walker and its playback controls.
  // Return to the place before switching to a free walk in the aisle.
  if(trip.trip&&!await select(item))return;
  if(selected!==item)return;
  hideFinder();closeLighting();
  trip.free(item,item.diningStart);
  writeAddress(true,{dining:true});
}
function directions(item,origin,preferences){
  if(inside.model){
    inside.close();world.pose(campusPose||world.initialPose());campusPose=null;modeButtons();
  }
  selected=item;
  if(!origin){
    if(trip.trip)trip.clear();
    return plan(null,item,'from',preferences);
  }
  hideFinder();closeLighting();
  trip.open(item,origin,preferences);
}
const planner=new Planner({
  row:suggestion,
  settings:(panel,destination)=>trip.startSettings(panel,destination),
  directoryOnly:()=>world.directoryOnly,
  go:directions,
  close(){if(trip.trip){trip.details();focusDetails()}else select(selected)},
  dismiss:()=>select(null)
});
// Open the trip and go straight into its walk.
function walkTo(item,origin){
  directions(item,origin);
  if(!world.directoryOnly&&(trip.trip?.legs.length||trip.floorWalk))trip.startTrip();
}
async function plan(from=null,to=null,focus='from',preferences){
  if(loading)return;
  if(!to&&!await select(null))return;
  hideFinder();closeLighting();panelSize.reset();
  trip.draft=!!trip.trip;
  planner.open(from,to,focus,preferences);
}
function continueRoute(p,walk=false){
  if(p.campus){
    directions(p.item,p.origin,p.preferences);
    if(walk&&(trip.trip?.legs.length||trip.floorWalk))trip.startTrip();
  }else{
    showInside(p.item,p.index,p.origin,undefined,roomDoors(p));
    if(walk&&inside.model)inside.startWalk(true);
  }
}
// A landing can open an estimated room, but must never advertise a door.
// In a cutaway the coordinates are in the floor's frame.
const roomLandings=new Map([['MWT1','MWT1'],['MW325','mw3'],['KB132','kbNorth1'],
  ['CY101','cyMusic'],['CY102','cyMusic'],['CY103','cyMusic'],['CY104','cyMusic'],['CYG04','cyGround']]);
for(const [code,{room,plan}] of destinations){
  if(room.approachOnly||plan.theme==='commons'&&!room.openSpace)roomLandings.set(code,code);
  // These lobby and corridor stops exist only in the floor guide.
  if(['EH101','EH102','RMS101','RMS104','TT403','TT404'].includes(code))roomLandings.set(code,null);
}
const openPreview=(item,door)=>preview.open(item,roomLandings.has(item.code)?undefined:door);
function atClassroom(){
  if(!walker.going||!hasWalkPreview(selected))return false;
  // Touch offers the room preview only at a confirmed final landing.
  if(!hasWalkControls()&&(!walker.ended||world.directoryOnly||placeOf(selected).zone!=='campus'))return false;
  if(inside.model){
    const door=inside.active;
    if(inside.outgoing||!door?.at||!door.face&&!roomLandings.has(selected.code))return false;
    return walker.ended||walker.roaming&&Math.hypot(walker.pos[0]-door.at[0],walker.pos[1]-door.at[1])<2.38;
  }
  const landing=roomLandings.get(selected.code);
  // A free walk starts at the landmark without creating a trip.
  const end=trip.trip?.end??(!walker.route&&nodes.get(landing));
  if(!end)return false;
  if(roomLandings.has(selected.code)){
    if(end.id!==landing)return false;
  }else if(!atRoomDoor(selected,end)||!destinations.get(selected.code)?.room.doors.length)return false;
  const [x,h,z]=end.xyz;
  return walker.ended||(!walker.route||walker.roaming)&&Math.abs(walker.y-h)<.335&&Math.hypot(walker.pos[0]-x,walker.pos[1]-z)<2.21;
}
// These buildings record the chosen entrance in both directions.
const hasDoorChoice=item=>floorDoorChoice(item)||
  (item?.b==='MB'||previewEntrance(item))&&destinations.get(item.code)?.room.doors.length>1;
const api={
  select,focusDetails,walkTo,inside:showInside,leave:leaveIndoor,visit,enterDining,directions,copy,save,next:continueRoute,
  async startFrom(item){
    if(indoorOnly&&!await openCampus())return;
    const toDoor=inside.outgoing?inside.passage.preferences.toDoor:
      inside.item===item&&hasDoorChoice(item)?inside.which:undefined;
    directions(item,undefined,{toDoor});
  },
  preview:item=>openPreview(item,previewEntrance(item)&&inside.item===item?inside.which:undefined),
  directoryOnly:()=>world.directoryOnly,zoom:()=>inside.focus(false),
  walk:auto=>inside.startWalk(auto),saved:item=>bookmarks.has(keyOf(item)),
  current:()=>inside.model?inside:null,close:()=>select(null)
};
async function openCampus(){
  if(loading)return false;
  lockViewer(true);
  if(walker.going)walker.setAuto(false);
  const ok=await loadCampus();
  if(world.stopped)return false;
  lockViewer(false);
  // A newer Back/Forward destination takes priority over the action that
  // opened the map. readAddress drains its own queue when already active.
  if(repeat){
    if(!reading){repeat=false;await readAddress()}
    return false;
  }
  // A closed standalone preview has no floor underneath to come back to.
  if(!ok&&!inside.model)recovery('Unable to open the campus map.');
  return ok;
}
async function loadCampus(){
  if(world.zone==='campus'&&!indoorOnly)return true;
  if(loading)return false;
  loading=true;
  const overlay=$('regionLoad');overlay.hidden=false;
  overlay.firstElementChild.textContent='Opening '+zones.campus.name;
  overlay.lastElementChild.value=0;
  try{
    await world.start(p=>overlay.lastElementChild.value=p);
    indoorOnly=false;
    return true;
  }catch(error){
    toast('Unable to load '+zones.campus.name+'. Keep the scenes folder beside index.html.');
    console.error(error);return false;
  }finally{overlay.hidden=true;loading=false}
}
function writeAddress(replace=false,{dining=false}={}){
  if(reading)return;
  const params=new URLSearchParams();
  if(selected){
    params.set(selected.code?'room':'place',itemKey(selected));
    if(dining&&selected.diningStart)params.set('inside','1');
    if(inside.model){
      params.set('inside','1');
      if(inside.plan.alternateFor)params.set('via',inside.plan.arrivalNode);
      else if(inside.active.via)params.set('via',inside.active.via);
      const link=inside.passage||inside.link;
      if(link)params.set('from',link.origin.code);
      if(inside.outgoing)params.set('part','out');
      // A campus departure displays the origin floor. Its active index
      // belongs to the source, not the classroom across campus.
      const arrival=link?.campus?link.preferences.toDoor:link?.index??inside.which;
      if(arrival!=null&&(arrival||link)&&!roomLandings.has(selected.code))params.set('door',String(arrival+1));
    }else if(trip.trip){
      const start=routeOrigin(trip.trip);
      params.set(start.code?'fromRoom':'fromNode',itemKey(start));
    }
    const leg=inside.model?inside.link||inside.passage:trip.trip;
    const origin=inside.model?leg?.origin:leg?.startItem;
    const doors=inside.model?roomDoors(leg):leg?.preferences;
    if(doors?.fromDoor!=null&&hasDoorChoice(origin)){
      params.set('fromDoor',String(doors.fromDoor+1));
    }
    if(!inside.model&&doors?.toDoor!=null&&hasDoorChoice(selected)){
      params.set('door',String(doors.toDoor+1));
    }
    const preferences=inside.model?inside.passage?.preferences:trip.trip?.preferences;
    if(preferences?.stationLift)params.set('c1','lift');
    if(preferences?.libraryLift)params.set('library','lift');
  }
  if(world.preview){
    params.set('preview','1');
    if(preview.door!=null)params.set('entry',String(preview.door+1));
  }
  const hash=params.size?'#'+params.toString():'';
  if(hash===location.hash)return;
  const href=location.href.split('#')[0]+hash;
  try{history[replace?'replaceState':'pushState'](world.preview?{previewBase:location.hash}:null,'',href)}catch{location.hash=hash}
}
// Ground-level bookmarks use the same orbit controls as a place search.
// Keep them separate from destinations so a room or route always wins.
const gardenViews=new Map([
  ['lily-pond',{center:[300,91,-.5],range:12.80445,az:.92490,tilt:1.78565}],
  ['pond-garden',{center:[286,94.5,0],range:15.06652,az:-2.64765,tilt:1.77125}],
  ['university-drive',{center:[177.5,94.6,45],range:19.57575,az:-2.44685,tilt:1.64237}],
  // Keep both standing views inside the street-level polar limit (1.81).
  ['roadside',{center:[166.88025,61.29694,-145.14637],range:14.82026,az:.68573,tilt:1.809}],
  ['branch',{center:[167.11695,97.18710,45.02666],range:10,az:1.052719,tilt:1.802796}],
  ['canopy',{center:[191,94,72],range:15.96527,az:-2.44685,tilt:1.779}]
]);
// Normalize both startup and Back/Forward before resolving a room or
// launching an indoor preview. Use the filtered URL even if file: history
// cannot be rewritten.
function normalizeCampusAddress(){
  const url=campusAddress(new URL(location.href));
  if(url.href!==location.href){
    try{history.replaceState(history.state,'',url)}catch{}
  }
  return url.hash;
}
let reading=false,repeat=false;
async function readAddress(){
  if(loading||reading){repeat=true;return}
  reading=true;
  let restore=false;
  try{
    const live=normalizeCampusAddress();
    if(preview.scene)preview.close(true);
    if(preview.base===live){preview.base=null;return}
    preview.base=null;
    const params=new URLSearchParams(live.slice(1));
    const id=params.get('place');
    const item=byCode.get(params.get('room'))||getPlace(id)||null;
    if(!item&&(params.has('room')||id))toast('Unknown place. Try the search field.');
    if($('sheet').open)$('sheet').close();
    if(indoorOnly&&!directIndoor(params)&&!await openCampus()){
      restore=true;return;
    }
    if(!await select(item)||selected!==item)return;
    if(!item){
      const view=gardenViews.get(params.get('view'));
      if(view&&params.size===1&&!world.directoryOnly&&world.zone==='campus')world.fly(view,0);
      return;
    }
    const preferences={libraryLift:params.get('library')==='lift',stationLift:params.get('c1')==='lift'};
    const source=byCode.get(params.get('from'));
    const door=(room,key)=>{
      const number=params.get(key);
      if(!/^[1-9]\d*$/.test(number))return;
      const i=Number(number)-1;
      if(destinations.get(room?.code)?.room.doors[i]?.route)return i;
    };
    const entry=params.has('preview')?door(item,'entry'):undefined;
    const arrival=door(item,'door')??(previewEntrance(item)?entry:undefined);
    const from=source||byCode.get(params.get('fromRoom'));
    if(hasDoorChoice(from))preferences.fromDoor=door(from,'fromDoor');
    if(hasDoorChoice(item))preferences.toDoor=arrival;
    const departure=params.get('part')==='out'&&source&&placeOf(source).zone===placeOf(item).zone;
    // Older links split continuous walks at the lobby. A podium room can
    // still have a real first leg when continuing to an upper tower floor.
    if(departure&&params.has('inside')&&(continuousWalk(source)||source.b==='LE'&&item.b!=='LE')&&
       !floorRoute(source,item,preferences,world.directoryOnly).transfer){
      directions(item,source,preferences);
    }else if((item.code||departure)&&params.has('inside')){
      showInside(item,arrival,source,departure?'out':undefined,{...preferences,arrivalNode:params.get('via')});
    }else if((!item.poi||item.walk)&&(params.has('fromRoom')||params.has('fromNode'))){
      const start=byCode.get(params.get('fromRoom'))||savedOrigin(params.get('fromNode'));
      const otherDoor=doorPair(item)&&preferences.toDoor!=null&&preferences.fromDoor!=null&&preferences.toDoor!==preferences.fromDoor;
      if(start&&(!start.poi||start.walk)&&(start!==item||otherDoor)&&placeOf(start).zone===placeOf(item).zone)
        directions(item,start,preferences);
      else toast('Choose a start on this campus.');
    }else if(item.diningStart&&params.has('inside')){
      await enterDining(item);
    }
    if((item.code||item.diningRoom)&&params.has('preview')&&!inside.outgoing&&(!trip.trip||hasWalkPreview(item))){
      const routeDoor=inside.model?inside.which:trip.trip?.preferences.toDoor;
      openPreview(item,previewEntrance(item)?routeDoor??arrival:entry);
    }
  }finally{
    reading=false;
    if(repeat){repeat=false;await readAddress()}
    else if(restore&&!world.stopped)writeAddress(true);
  }
}
// A newer link can win while the map is loading. Only the selection that
// completed may continue with a camera move, a door choice or a planner.
async function select(item,typed){
  // Directions use graph nodes for individual lift and station landings.
  if(item?.out)item=getPlace(item.id)||item;
  if(loading||item&&!mainCampus(item))return false;
  undock(world);
  if(opening){
    openingQuery=typed;opening.choose(item);
    document.body.dataset.opening='yes';
    query.blur();query.value=item?titleFor(item):'';
    $('clear').hidden=!item;$('slash').hidden=!!item;
    finder.hidden=true;detail.hidden=true;query.setAttribute('aria-expanded','false');
    query.removeAttribute('aria-activedescendant');
    return false;
  }
  if(indoorOnly&&!reading&&!await openCampus())return false;
  setShortcuts(false);
  if(item!==selected){$('notice').textContent='';panelSize.reset()}
  if(inside.model){inside.close();world.pose(campusPose||world.initialPose());campusPose=null}
  trip.clear();
  world.controlsFor('orbit');modeButtons();selected=item;
  closeLighting();hideFinder();
  query.blur();
  if(item)remember(item);
  home();
  detail.hidden=!item;
  card(item,api);
  // Fit against the final card height before focus reads its top edge.
  // The observer catches later rebuilds, but runs after this call stack.
  panelSize.place();
  if(repeat&&!reading){repeat=false;await readAddress();return false}
  writeAddress();
  if(indoorOnly||!item||!placeOf(item).xyz)world.invalidate();
  else world.focus(approachOf(item));
  return true;
}
async function region(zone){
  if(zone!=='campus'||!await select(null))return;
  hideFinder();
  if(await loadCampus())world.recenter();
}
const reset=()=>region('campus');
function rayProgress(){
  const {enabled,supported,goal}=world.rays;
  // Use completed frames reported by the GPU, not submitted strips.
  const samples=+rtStatus.dataset.samples;
  if(!supported)return 'Requires WebGL float buffers';
  if(!enabled||!samples)return 'Lighting refines when still';
  return (samples===goal?'Ray traced':'Refining light')+' · '+samples+' of '+goal+' samples';
}
function rayStatus(on,samples,goal,triangles,error){
  rtStatus.dataset.samples=String(samples);
  rtStatus.dataset.triangles=String(triangles||0);
  rtStatus.classList.toggle('complete',samples===goal);
  const light=$('lighting');
  light.setAttribute('aria-label',on?'Lighting and map settings · '+(samples===goal?'Ray traced':'Ray tracing on'):'Lighting and map settings');
  if(!popup.hidden)rtStatus.textContent=rayProgress();
  if(error)toast('Ray tracing unavailable. Standard lighting is active.');
}
function toggleRays(){
  world.rays.set(!world.rays.enabled);closeLighting();
  toast(world.rays.enabled?'Ray tracing on · Stop moving to refine light':'Ray tracing off');
}
function photoMode(on){
  world.photo=on;
  document.body.classList.toggle('photo',on);
  closeLighting();
  for(const track of [trip.track,inside.track])if(track)track.group.visible=!on;
  if(on){
    (world.preview?$('previewLook'):$('world')).focus({preventScroll:true});
    toast('Press H or Esc to show controls');
  }
  world.invalidate();
}
function lightingOptions(){
  const rays=world.rays;
  if(!rays)return;
  rtStatus.textContent=rayProgress();
  const toggle=action(popup,'<i>'+icon('sparkles')+'</i><span>Ray tracing</span>'+(rays.enabled?icon('check'):''),toggleRays,{className:'row toggle',disabled:!rays.supported,id:'toggleRays'});
  toggle.querySelector('span').append(rtStatus);
  toggle.setAttribute('aria-pressed',rays.enabled);
  if(rays.supported){
    const fine=rays.enabled&&rays.fine;
    const quality=action(popup,'<i>'+icon('aperture')+'</i><span>High detail<small>Full resolution · 96 samples</small></span>'+(fine?icon('check'):''),()=>{
      rays.setFine(!fine);closeLighting();
      toast(!fine?'High detail · Hold still for 96 samples':'Standard ray tracing · 32 samples');
    },{className:'row',id:'fineRays'});
    quality.setAttribute('aria-pressed',String(fine));
  }
  if(!world.directoryOnly&&hasWalkControls()){
    action(popup,'<i>'+icon('eye-off')+'</i><span>Hide controls<small>Press H to show or hide</small></span>',()=>photoMode(true),{className:'row',id:'hideControls'});
  }
}
const panelSize=bottomSheet(detail,()=>world?.invalidate());
function nav(){
  panels({world,walker,api,bookmarks,hideFinder,closeLighting});
  window.addEventListener('keydown',e=>{
    if(opening||$('hud').inert||world.directoryOnly||$('sheet').open||$('screenDialog').open||e.target.closest('input,select,textarea')||e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.key.toLowerCase()==='h'||(world.photo&&e.key==='Escape')){
      e.preventDefault();e.stopImmediatePropagation();
      if(!e.repeat)photoMode(!world.photo);
    }else if(world.photo&&['/','m','Tab'].includes(e.key))photoMode(false);
  },true);
  window.addEventListener('hashchange',()=>{if(world.photo)photoMode(false)});
  query.oninput=onQuery;query.onfocus=onQuery;
  query.onclick=()=>{if(finder.hidden)onQuery();if(naming())query.select()};
  for(const button of document.querySelectorAll('[data-search]'))button.onclick=()=>{
    query.focus();query.value=button.dataset.search;onQuery({type:'input'});
  };
  query.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();if(finder.hidden)onQuery();if(!list.length)return;
      options[active]?.setAttribute('aria-selected','false');
      active=e.key==='ArrowDown'?(active+1)%list.length:active<=0?list.length-1:active-1;
      const row=options[active];
      row.setAttribute('aria-selected','true');
      row.scrollIntoView({block:'nearest'});query.setAttribute('aria-activedescendant',row.id);
    }
    if(e.key==='Enter'&&list.length&&!finder.hidden){
      e.preventDefault();
      if(active<0&&needsChoice){
        if(query.value&&!naming())$('resultTitle').textContent='Choose with the arrow keys';
        return;
      }
      selectResult(list[Math.max(active,0)]).then(focusDetails);
    }
  };
  $('backSearch').onclick=()=>{
    query.blur();hideFinder();
    if(selected)focusDetails();
    else $('world').focus({preventScroll:true});
  };
  // Mobile keyboards shrink the visual viewport independently of CSS vh.
  const viewport=window.visualViewport;
  if(viewport){
    const fit=()=>{
      document.documentElement.style.setProperty('--visible-height',Math.round(viewport.height)+'px');
      document.documentElement.style.setProperty('--visible-top',Math.round(viewport.offsetTop)+'px');
      detail.classList.toggle('shortViewport',viewport.height<330);
    };
    viewport.addEventListener('resize',fit);viewport.addEventListener('scroll',fit);fit();
  }
  $('clear').onclick=()=>{
    query.value='';
    if(document.activeElement===query)onQuery();else query.focus();
  };
  document.querySelector('.brand').onclick=reset;
  const toggle=$('toggleShortcuts');
  toggle.onclick=()=>setShortcuts($('shortcuts').hidden);
  // Restore focus to the disclosure before a shortcut opens a sheet.
  $('shortcuts').addEventListener('click',event=>{
    if(!event.target.closest('button'))return;
    setShortcuts(false);
    toggle.focus({preventScroll:true});
  },true);
  $('seeWay').onclick=()=>plan();
  $('libraries').onclick=()=>{undock(world);query.focus();query.value='Library';onQuery({type:'input'})};
  home();
  window.addEventListener('keydown',e=>{
    const docked=!!document.body.dataset.explore;
    if($('hud').inert||$('sheet').open&&!docked||$('screenDialog').open||world.preview)return;
    if(e.key==='Escape'){
      e.preventDefault();
      if(!$('shortcuts').hidden){setShortcuts(false);toggle.focus({preventScroll:true});return}
      if(docked){undock(world);return}
      if(!finder.hidden){query.blur();hideFinder()}
      else if(!popup.hidden){closeLighting();$('lighting').focus()}
      else if($('mini').getAttribute('aria-expanded')==='true'&&$('mini').getClientRects().length)$('mini').click();
      else if(walker.going)leaveWalk();
      else if(inside.model)leaveIndoor();
      else if($('planner')&&!detail.hidden)planner.close();
      else if($('roomMore')?.getAttribute('aria-expanded')==='true'&&!detail.hidden){
        $('roomMore').click();$('roomMore').focus();
      }
      else if(trip.draft)trip.details();
      else if(trip.trip)select(selected);
      else select(null);
      return;
    }
    if(e.target.closest('input,textarea,select,dialog')||e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.key.toLowerCase()==='m'&&!opening&&!inside.model&&!$('mapThumb').hidden){
      if(walker.going&&!document.body.hasAttribute('data-walk-more'))$('moreWalk').click();
      if($('mini').getClientRects().length)$('mini').click();
    }
    if(e.key==='/'){
      e.preventDefault();
      if(opening)document.body.dataset.opening='search';
      if(!query.getClientRects().length)onQuery();
      query.focus();query.select();
    }
  });
  document.addEventListener('pointerdown',e=>{
    if(world.preview)return;
    if(!$('shortcuts').hidden&&!e.target.closest('#searchDeck'))setShortcuts(false);
    if(!finder.hidden&&!e.target.closest('#left'))hideFinder();
    if(!e.target.closest('#popup,#view'))closeLighting();
  });
  document.addEventListener('focusin',e=>{
    if(!$('shortcuts').hidden&&!e.target.closest('#searchDeck'))setShortcuts(false);
    if(!finder.hidden&&!e.target.closest('#left'))hideFinder();
    if(!popup.hidden&&!e.target.closest('#popup,#lighting'))closeLighting();
  });
  // After a keyboard action replaces the card, keep the next tab stop there.
  detail.addEventListener('click',e=>{
    if(e.detail===0&&!e.target.isConnected&&document.activeElement===document.body)focusDetails();
  });
  popup.addEventListener('click',()=>{
    if(popup.hidden&&!world.photo)$('lighting').focus({preventScroll:true});
  });
  $('lighting').onclick=()=>{
    if(!popup.hidden){closeLighting();return}
    $('lighting').setAttribute('aria-expanded','true');
    popup.hidden=false;popup.replaceChildren();
    for(const [id,label,symbol] of [['noon','Daylight','sun'],['warm','Golden hour','sunset'],['dusk','Dusk','moon-star']]){
      const choice=action(popup,'<i>'+icon(symbol)+'</i><span>'+label+'</span>'+(world.quality===id?icon('check'):''),()=>{
        world.light(id);closeLighting();
        $('lighting').innerHTML='<i>'+icon(symbol)+'</i><span>View</span><i>'+icon('chevron-down')+'</i>';
      },{className:'row'});
      choice.setAttribute('aria-pressed',String(world.quality===id));
    }
    lightingOptions();
    action(popup,'<i>'+icon('sliders-horizontal')+'</i><span>Map settings<small>Areas, labels and trees</small></span>'+icon('chevron-right'),()=>{
      // Return here, not to the closed menu, when the settings close.
      closeLighting();$('lighting').focus({preventScroll:true});$('options').click();
    },{className:'row toggle',id:'openSettings'});
    popup.querySelector('button').focus({preventScroll:true});
  };
  $('stepIn').onclick=startWalk;
  $('mini').onclick=()=>{
    const button=$('mini'),open=button.getAttribute('aria-expanded')!=='true';
    button.setAttribute('aria-expanded',String(open));
    button.title=(open?'Shrink':'Enlarge')+' aerial view (M)';
    button.setAttribute('aria-label',button.title);
    world.invalidate();
  };
  $('closer').onclick=()=>world.fly({range:Math.max(world.controls.minDistance,world.state().range*.72)},320);
  $('further').onclick=()=>world.fly({range:Math.min(world.controls.maxDistance,world.state().range*1.45)},320);
  $('recenter').onclick=()=>inside.model?inside.focus(false):trip.trip?trip.refit():selected?world.focus(approachOf(selected)):world.recenter();
  $('compass').onclick=()=>world.fly({az:0});
  let start;
  $('world').addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY]});
  $('world').addEventListener('click',e=>{
    if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)return;
    if(walker.going)return;
    if(inside.model){inside.click(e.clientX,e.clientY);return}
    if(world.photo||trip.cutaway)return;
    const b=world.pick(e.clientX,e.clientY);if(b)select(b);
  });
}
function lockViewer(locked){
  for(const id of ['world','labels','levelLabels','hud'])$(id).inert=locked;
}
function recovery(message){
  if(world?.stopped)return;
  if(opening?.item){
    const item=opening.item;
    const next=new URL(location.href);
    if(item!==initialDestination(next.hash))
      next.hash=new URLSearchParams({[item.code?'room':'place']:item.code||item.id});
    try{history.replaceState(null,'',next)}catch{}
  }
  opening=null;
  releaseOpening();
  delete document.body.dataset.opening;
  lockViewer(true);
  window.removeEventListener('hashchange',readAddress);
  delete document.body.dataset.ready;
  if(walker?.going)walker.setAuto(false);
  for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
  const splash=$('splash');
  splash.classList.remove('done');
  splash.removeAttribute('aria-hidden');
  splash.setAttribute('role','alert');
  splash.innerHTML='<div class="mark"><em>WhereIn</em>HKU</div><span>'+esc(message)+'</span><small>Check your connection and try loading the 3D view again.</small>';
  action(splash,'Try again',()=>location.reload(),{className:'recover'});
  splash.querySelector('button').focus();
  world?.stop();
}
function initialDestination(hash){
  const params=new URLSearchParams(hash.slice(1));
  return byCode.get(params.get('room'))||getPlace(params.get('place'));
}
async function boot(){
  try{
    const original=normalizeCampusAddress();
    world=new World($('world'));
    if(!world.directoryOnly)world.canvas.addEventListener('webglcontextlost',e=>{
      e.preventDefault();
      recovery('The graphics session stopped.');
    });
    if(world.directoryOnly){
      $('directoryNotice').hidden=false;
      $('retry3d').onclick=()=>location.reload();
    }
    // Phones use the campus irradiance atlas and the cached sun shadow.
    // Even the shared private launcher's rt=on is desktop-only.
    if(world.directoryOnly||world.phone)$('lighting').hidden=true;
    else{
      world.rays=new RayLighting(world,rayStatus);
      world.rays.startForPage(new URL(location.href));
    }
    walker=new Walker(world,leaveWalk);
    inside=new RoomView(world,walker,{leave:leaveIndoor,change:showInside,modeButtons,next:continueRoute});
    trip=new Navigate(world,walker,{select,inside:showInside,walkInside,enterDining,seeDiningRoom,modeButtons,writeAddress,directions,plan,placePanel:panelSize.place});
    preview=new Preview(world,()=>{
      if(inside.model)inside.frame();
      else if(indoorOnly&&!reading)select(selected);
    },writeAddress);
    const enter=$('enterRoom');
    // Directions can wrap to several lines before or after a floor transfer.
    // Keep the destination marker above the live height of the directions.
    new ResizeObserver(([entry])=>{
      const height=entry.target.offsetHeight;
      if(height)document.body.style.setProperty('--walk-height',height+'px');
    }).observe($('walkDock'));
    enter.onclick=()=>{
      if(!atClassroom())return;
      walker.keys.clear();walker.setAuto(false);
      const door=inside.model?inside.which:trip.trip?.preferences.toDoor??0;
      openPreview(selected,hasWalkControls()||selected.code==='RHT'?door:undefined);
    };
    const hud=overlays(world,select,walker,floorLevels('CWLC'),focusDetails);
    world.onDraw=()=>{
      if(world.preview)return;
      const arrived=atClassroom();
      if(enter.hidden===arrived)enter.hidden=!arrived;

      if(world.directoryOnly)return;
      if(inside.model)inside.draw();else{hud(selected);trip.draw()}};
    world.onTick=(now,dt)=>world.preview?preview.update(dt):walker.update(now,dt);
    const showProgress=openingProgress();
    const params=new URLSearchParams(original.slice(1));
    indoorOnly=!world.directoryOnly&&directIndoor(params);
    const shared=initialDestination(original);
    // Make the destination visible while a route loads. A standalone room
    // already skips the campus. Retain all the parameters of a shared walk.
    const quick=!world.directoryOnly&&!indoorOnly&&(!original||mainCampus(shared));
    if(quick){
      world.zone='campus';nav();
      opening=openingView(shared);
    }else{
      delete document.body.dataset.opening;
      lockViewer(true);
    }
    if(indoorOnly){
      world.zone='campus';world.ready=true;showProgress(1);
    }else await world.start((p,phase)=>{
      showProgress(p);
      if(phase)opening?.phase(phase);
    });
    if(world.stopped)return;
    const picked=opening?.item;
    opening=null;
    if(!quick)nav();
    modeButtons();
    window.addEventListener('hashchange',readAddress);
    if(location.hash&&(!quick||picked===shared||location.hash!==original))await readAddress();
    else if(quick&&shared&&!picked)writeAddress(true);
    else if(picked&&finder.hidden&&!$('sheet').open){
      const door=openingQuery&&signedDoor(picked,openingQuery);
      if(await select(picked,openingQuery)&&door!=null&&openingQuery!==normalize(picked.code))showInside(picked,door);
    }
    requestAnimationFrame(()=>{
      if(world.stopped)return;
      finishOpening();
      document.body.dataset.ready='yes';
      performance.mark('atlas-view-ready');
      // Wait for the first paint, then start the walk packs during the fade.
      requestAnimationFrame(()=>world.reveal?.());
      lockViewer(false);
    });
  }catch(err){
    if(world?.stopped)return;
    console.error(err);
    recovery('Unable to open the 3D scene.');
  }
}
boot();

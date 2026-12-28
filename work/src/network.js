import {buildGraph,findPath,len,libraryRide,avoidForLift,stationRide,stationEscalator} from './routing.js';
import {teachingStops,teachingDoors} from './precinct/teachingDoors.js';
import {podiumArrival,podiumLeg,upperPodium} from './precinct/podium.js';
import {kkArrival,kkLeg} from './precinct/kkLeung.js';
import {mengArrival,mengLeg} from './precinct/mengWah.js';
import {hasCabin,liftBank,liftFrame,rideLength} from './precinct/stationLift.js';
import {extensionArrival,extensionDoor,extensionStops} from './precinct/libraryExtension.js';
import {galleryLegs,mainDoor,mainStops} from './precinct/mainBuilding.js';
import {scienceEntrance} from './precinct/shaw.js';
import {physicsTurns} from './precinct/yuet.js';
import {mainCampus} from './campus.js';
import {cyberport,sassoon,dental} from './otherCampuses.js';
import {buildings,placeOf,approachOf,floorName,getPlace,hakingApproaches} from './places.js';

export const xz=p=>[p[0],p[2]];
const between=(a,b,t)=>a.map((x,k)=>x+(b[k]-x)*t);
const clamp=(a,l=0,h=1)=>Math.min(h,Math.max(l,a));
export const {nodes,links}=buildGraph({campus:mainCampus,cyberport,dental,sassoon});
// Give the turn while the doors are still ahead. For travellers continuing
// straight, retain the grade break but skip the extra turn instruction.
function passageLegs(edges){
  const legs=edges.slice();
  function straight(index,guide){
    const start=legs[index],end=legs[index+1];
    legs.splice(index,2,{...start,to:end.to,guide,
      points:[...start.points,...end.points.slice(1)],
      metres:start.metres+end.metres,cost:start.cost+end.cost});
  }
  // UG/F is a real stop. Continue round the rail in a single camera
  // turn unless someone is actually starting or ending on the landing.
  const ug=legs.findIndex(e=>e.to.id==='cyUG');
  if(ug>=0&&ug+1<legs.length)straight(ug,legs[ug].from.id==='cyWindow'
    ?'Go up towards the window. Follow the curved handrail back up to 1/F, opposite Room 102.'
    :'Descend towards the arched window. Turn back round the curved rail and go down to G/F.');
  const office=legs.findIndex(e=>e.to.id==='cyOffice');
  if(office>=0&&office+1<legs.length)straight(office,legs[office].from.id==='CYMAC'
    ?'Go through the black-framed doors. Turn right along the wall to Lift 5.'
    :'Follow the tactile strip past the stair rail. Leave by the black-framed doors for Shaw Podium.');
  const i=legs.findIndex(e=>e.to.id==='oldWingTurn');
  if(i<0||i+1===legs.length)return legs;
  const a=legs[i],b=legs[i+1];
  if(a.from.id==='LBOW'){
    legs[i]={...a,guide:b.to.id==='UCR'
      ?'Face the glass doors and turn left along the café windows.'
      :'Face the glass doors and turn right towards the square.'};
  }else if(b.to.id!=='LBOW'){
    straight(i,b.to.id==='UCR'
      ?'Enter the passage by the steps. Walk straight to the café on your right.'
      :b.guide);
  }
  const cafe=legs.findIndex(e=>e.to.id==='UCR');
  if(cafe>=0&&cafe+1<legs.length){
    const next=legs[cafe+1].to.id;
    straight(cafe,next==='oldWingTurn'?'Pass the café on your left. Turn right opposite the glass doors.'
      :next==='libSquare'?'Pass the café on your left and continue straight through to the square.'
      :'Walk past the café on your right to the end of the passage.');
  }
  return legs;
}
export function stop(item){
  if(!item)return;
  if(typeof item==='string')return nodes.get(item);
  if(item.out)return item;
  if(item.poi)return nodes.get(item.walk);
  if(item.code==='RHT')return nodes.get('rhtEast');
  if(item.code==='KB132')return nodes.get('kbNorth1');
  if(item.code&&nodes.has(item.code))return nodes.get(item.code);
  if(item.b==='KB'&&item.floor==='2'){
    return nodes.get(['KB201','KB202','KB216'].includes(item.code)?'kbCastingWest':'kbLift2');
  }
  const b=approachOf(item);
  if(b.id==='DMY')return nodes.get('WMW'); // first shared street entrance, then covered concourse
  if(item.b==='CYMAC'&&item.floor==='1')return nodes.get('cyMusic');
  if(item.b==='CYMAC'&&item.floor==='G')return nodes.get('cyGround');
  if(['CYCC','CYMAC'].includes(item.b)&&item.floor==='3')return nodes.get('cyRooms');
  if(item.b==='CYP'&&item.floor&&item.floor!=='LG1')return nodes.get('physicsGround');
  if(b.entrance)return nodes.get(b.entrance);
  if(item.code==='MW405-406')return nodes.get('mwLift4');
  // Only floors through 6/F have a traced Meng Wah lift landing.
  if(item.b==='MW'&&item.floor==='7')return nodes.get('mwLiftG');
  if(item.b==='MW')return nodes.get(item.code==='MW325'?'mw3':'mwFloor'+item.floor);
  if(item.b==='TT'&&item.code)return nodes.get('ttUpper');
  if(item.b==='KB')return nodes.get('kbEnquiries');
  return nodes.get(b.id);
}
export const starts={
  campus:['A2','C1','EAST','A1','a1Street','a1Overpass','a1West','B2','SYS','LIB','LIBG','MB','mbFront','HW','hwLifts4','hwLiftsG','hwstairs','CPD','CWLC','RHT','CYMAC'],
  sassoon:['pok','qm','med','threeGate','3SR','HKJC','QNC'],
  cyberport:['cp4','CP4A','CP4B'],dental:['hospitalRoad','PPDH']
};
// The directory item "HW" follows the nearest approach, while the
// graph node "HW" is a fixed point on 5/F. Pin the selected landing
// when sharing a walk so a reload cannot silently move its origin.
export function routeOrigin(trip){
  return trip.startItem===buildings.HW?trip.start:trip.startItem;
}
// Use the matching directory entry when reversing a specific approach.
export function asDestination(origin){
  return origin?.out?getPlace(origin.id==='HW'?'hwLifts5':origin.id):origin;
}
export function savedOrigin(key){
  const place=getPlace(key);
  return key==='HW'||place?.landing?stop(place):place||nodes.get(key);
}
export function hakingLandings(query){
  return hakingApproaches(query).map(stop);
}
export function recommend(item){
  const destination=stop(item);
  const b=item.food?buildings[item.host]||item:placeOf(item);
  let key=b.campus==='Western District'?'B2':b.zone==='campus'?b.campus==='Centennial'||b.id==='YP'?'C1':
    ['TT','HHY'].includes(b.id)?'EAST':'A2':b.zone==='sassoon'?b.campus==='Queen Mary Hospital'?'qm':['LAB','WMW','DMY'].includes(b.id)?'med':'pok':starts[b.zone][0];
  if(item.host==='A1'||b.id==='KBSB'||item.id==='HW'||item.id==='hwLiftsG'||(item.b==='HW'&&['LG','G','1','2'].includes(item.floor)))key='A1';
  if(item.b==='MB'&&['MB121','MB122','MB113C','MB113G','MB217','MB218'].includes(item.code))key='EAST';
  if(nodes.get(key)===destination)key=starts[b.zone].find(k=>k!==key);
  return nodes.get(key);
}
export function shortest(start,end,preferences){
  return findPath({teachingStops,upperPodium},start,end,preferences);
}
// An explicit starting point is fixed. Buildings and classrooms can have
// several public approaches. The picker and router must agree about them.
export function routeApproaches(item,other,door){
  if(item?.b==='MB'&&Number.isInteger(door)&&door>0){
    const id=mainDoor(item.code,door);
    if(mainStops.has(id))return [nodes.get(id)];
  }
  const node=stop(item);
  const entries=teachingDoors.get(item?.code);
  if(entries){
    const selected=entries[door]?[entries[door]]:entries.filter(id=>!teachingStops.get(id).exitOnly);
    return selected.map(id=>nodes.get(id));
  }
  if(item?.b==='LE'&&extensionStops.has(item.code)){
    const other=nodes.get(extensionDoor(item.code,1));
    if(other){
      if(door===1)return [other];
      if(door!==0)return [node,other];
    }
  }
  if(item?.out||item?.landing||typeof item==='string')return [node];
  if(node?.id==='hwFacultyG'||node?.id==='hwFaculty5')return [nodes.get('hwFacultyG'),nodes.get('hwFaculty5')];
  // Inside KK, its short name means the Knowles-side entrance.
  // Between buildings, allow a walk to end at the first public lobby.
  if(item===buildings.KK&&other?.b!=='KK'){
    return [node,nodes.get('kkSouth'),nodes.get('kkLiftLG2')];
  }
  if(node?.id==='HW')return [node,nodes.get('hwLiftsG'),nodes.get('hwLifts4')];
  if(item?.b==='MW'&&item.floor==='7')return [node,nodes.get('mwLift1')];
  if(node?.id==='physicsGround'&&item?.b==='CYP')return [node,nodes.get('physicsLift')];
  if(item?.b==='CRT'&&node?.id==='CRT')return [node,nodes.get('cpdRRSLG')];
  if(item?.b==='CJT'&&node?.id==='CJT')return [node,nodes.get('jcLG')];
  if(item?.b==='CCT'&&node?.id==='CCT')return [node,nodes.get('cytLG')];
  if(node?.id==='TT')return [node,nodes.get('ttUpper')];
  if(node?.id==='3SR')return [node,nodes.get('threeGate')];
  return [node];
}
export function journey(startItem,endItem,preferences={}){
  const from=routeApproaches(startItem,endItem,preferences.fromDoor);
  const to=routeApproaches(endItem,startItem,preferences.toDoor);
  function choose(prefs){
    let best;
    for(const start of from)for(const end of to){
      const edges=shortest(start,end,prefs);
      if(!edges)continue;
      const cost=edges.reduce((sum,e)=>sum+e.cost,0);
      if(!best||cost<best.cost)best={start,end,edges,cost};
    }
    return best;
  }
  const picked=choose(preferences);
  if(!picked)return null;
  const {start,end,edges}=picked;
  const segments=[],points=[start.xyz],legs=[],skip=new Set();
  let total=0,metres=0;
  for(const raw of galleryLegs(passageLegs(edges))){
    const previous=legs.at(-1);
    const edge=podiumLeg(previous,kkLeg(previous,mengLeg(previous,raw)));
    // A lift has playback time but contributes no walking distance.
    const t0=total,walked=metres;
    for(const p of edge.points.slice(1)){
      const a=points.at(-1);
      const l=hasCabin(edge)?rideLength(edge):edge.transfer?4.25:len(a,p);
      if(l<.001)continue;
      if(edge.transfer)skip.add(points.length);
      segments.push({a,b:p,t0:total,t1:total+l,edge,index:legs.length});
      total+=l;if(!edge.transfer)metres+=l;points.push(p);
    }
    legs.push({...edge,t0,t1:total,walked});
  }
  // Keep the empty car on the boarding floor before the rider arrives and
  // leave it on the alighting floor afterwards, including during a seek.
  const rides=legs.filter(hasCabin).map(leg=>({
    bank:liftBank(leg),leg,before:liftFrame(leg,0).lift,after:liftFrame(leg,1).lift
  }));
  function position(t){
    if(!segments.length)return {xyz:start.xyz};
    const seg=segments.find(s=>s.t1>t)||segments.at(-1);
    const f=clamp((t-seg.t0)/(seg.t1-seg.t0));
    const cars={};
    const leg=legs[seg.index];
    for(const ride of rides)cars[ride.bank]=t<ride.leg.t1?ride.before:ride.after;
    if(hasCabin(leg)){
      const frame=liftFrame(leg,f);
      cars[liftBank(leg)]=frame.lift;
      return {...frame,fade:0,index:seg.index,leg,t,cars};
    }
    const p=between(seg.a,seg.b,seg.edge.transfer?Number(f>=.5):f);
    const fade=seg.edge.transfer?clamp(2.5-Math.abs(.5-f)*5):0;
    return {xyz:p,fade,index:seg.index,leg,t,cars};
  }
  let libraryChange=legs.some(libraryRide)?'lift':legs.some(avoidForLift)?'walk':undefined;
  // Avoiding the Library stairs sometimes sends the guide via East Gate
  // instead. Keep that choice and its switch on reload, without claiming
  // there's a Library lift on the alternative route.
  if(preferences.libraryLift&&!libraryChange&&choose({...preferences,libraryLift:false})?.edges.some(avoidForLift)){
    libraryChange='bypass';
  }
  const stationChange=legs.some(stationRide)?'lift':legs.some(stationEscalator)?'walk':undefined;
  // The first few metres are shared. Give the turn before walking under the blade.
  if(start.id==='C1'&&stationChange==='lift')legs[0].guide='On G, look for the yellow lift sign on your left.';
  scienceEntrance(legs);
  physicsTurns(legs);
  const used={stationLift:stationChange==='lift',libraryLift:libraryChange==='lift'||libraryChange==='bypass'};
  for(const [node,key] of [[start,'fromDoor'],[end,'toDoor']]){
    // Preserve the actual opening even when the walk picked the
    // closest entrance. Reversing or reloading must start there.
    const room=teachingStops.get(node.id);
    if(room&&teachingDoors.get(room.code).length>1)used[key]=room.index;
    const le=extensionStops.get(node.id);
    if(le?.label)used[key]=le.index;
    const door=mainStops.get(node.id);
    if(door?.index!=null&&door.index===preferences[key])used[key]=door.index;
  }
  return {start,end,startItem,endItem,legs,points,skip,total,metres,position,libraryChange,stationChange,preferences:used};
}
export const radius=e=>e.width?e.width:e.style==='turnlink'?1.01:e.style==='city'?1.24:e.kind==='stairs'||e.kind==='escalator'?1.4:e.kind==='slope'?1.58:e.style==='sys'?4:e.kind==='bridge'?1.75:e.style==='plaza'?3.05:2.13;
export function pavement(zone){
  const segments=[];
  for(const e of links){
    if(e.zone!==zone||e.transfer)continue;
    for(let i=1;i<e.points.length;i++){
      const a=e.points[i-1],b=e.points[i],x=b[0]-a[0],z=b[2]-a[2];
      segments.push({x,z,a,b,w:radius(e),edge:e,d2:Math.max(.0001,x*x+z*z)});
    }
  }
  // A lift-only stop still needs a small landing of its own. Otherwise a
  // free walk snaps to another level or a neighbouring road on the first step.
  const landings=[];
  for(const node of nodes.values()){
    if(node.zone!==zone)continue;
    const edge=node.out.find(e=>e.transfer);
    if(!edge)continue;
    const p=node.xyz;
    const landing={x:0,z:0,a:p,b:p,w:edge.width??1.84,edge,d2:1};
    if(!node.out.some(e=>!e.transfer))segments.push(landing);
    // Public landings that are already modelled have their own cutouts.
    // A generic transfer mask punches through neighbouring door frames.
    if(node.out.some(e=>e.style==='site'))continue;
    landings.push({...landing,w:edge.width??(['C1','c1base','A1'].includes(node.id)?4.12:2.68)});
  }
  // At street junctions a narrow path can be closest to the walker
  // even while the wider pavement still supports both feet. Key by route
  // nodes, not individual bends. The K.K. Leung crossing turns 1.3 m
  // after the junction, still within the width of University Drive.
  const junctions=new Map();
  if(zone==='campus')for(const s of segments){
    if(s.edge.transfer)continue;
    for(const node of [s.edge.from,s.edge.to]){
      if(!junctions.has(node))junctions.set(node,[]);
      junctions.get(node).push(s);
    }
  }
  function near([x,z],h,branches=segments,level){
    let best,score=Infinity;
    for(const s of branches){
      const dx=x-s.a[0],dz=z-s.a[2],u=clamp((dx*s.x+dz*s.z)/s.d2);
      const y=s.a[1]+(s.b[1]-s.a[1])*u;
      const gap=h===undefined?0:Math.abs(y-h);
      const lateral=Math.hypot(dx-u*s.x,dz-u*s.z);
      if(level!==undefined&&(Math.abs(y-level)>.18||lateral>=s.w-.19||gap>=.91))continue;
      const d=lateral+gap*.91;
      if(d<score){best={d:lateral,h:y,w:s.w,rise:gap,projected:[s.a[0]+u*s.x,s.a[2]+u*s.z],segment:s};score=d}
    }
    return best;
  }
  function footing(p,h){
    const q=near(p,h);
    if(!q||q.rise>=.91)return;
    if(q.d<q.w-.19)return q;
    if(!junctions.size||q.segment.edge.transfer)return;
    const {from,to}=q.segment.edge;
    return near(p,h,[...junctions.get(from),...junctions.get(to)],q.h);
  }
  return {segments,near,footing,landings};
}
// Keep the uncertainty visible when a timetable gives a room number only.
export function destinationNote(item,arrival){
  const note=arrivalDirections(item,arrival);
  return item.inferredFloor?'Confirm '+floorName(item.floor)+' first. This level is inferred. '+note:note;
}
function arrivalDirections(item,arrival){
  if(item.id==='CWLC')return 'You are in the ground-floor lobby. Check access at the gates before using the stairs.';
  if(item.b==='CWLC'&&arrival?.id===item.code){
    if(item.code==='CAES waiting area')return 'Wait by the sofas outside 2.64 in Zone R. The mural is on the far side.';
    if(item.code==='CPD-2.75')return 'Look for 2.75 on the maroon doors beside the curtains. Check which entrance is open.';
    if(item.code==='CPD-2.77')return 'Check the 2.77 sign on the recessed doors opposite the group desks.';
    if(item.code==='Service Counter 1')return 'Look for the service desk in Zone E.';
    return 'Check the '+item.code+' sign on '+floorName(item.floor)+'. The exact door is unconfirmed.';
  }
  if(teachingStops.get(item.code)?.b==='CPD')return podiumArrival(arrival?.id||item.code);

  if(item.id==='UCR')return 'The café door is beside the backlit lettering in the Old Wing passage.';
  if(item.id==='LBOW')return 'You’re at the Old Wing opening beside Sun Yat-sen Steps, opposite the glass doors.';
  if(item.id==='TL3')return 'These are the G/F glass doors of Tech Landmark III.';
  if(item.id==='cyBaby')return 'Collect the key at Office 201 on 2/F first. Follow signs for Room 106 on 1/F.';
  if(item.id==='cyOffice')return 'Look for the service window marked General Office, Room 201.';
  if(item.id==='cyUG')return 'Face the arched window. Look left for the busking area and power bank rental.';
  if(item.poi)return [item.address+'.',item.guide||'Follow the signs here for '+item.name+'.',item.modelled?'The storefront position is approximate.':'',item.access].filter(Boolean).join(' ');
  const b=placeOf(item),f=item.code?floorName(item.floor):'';
  if(arrival?.id==='cbLift')return 'Use the lift for '+f+'. Check the floor directory for '+item.code+'. The final doorway is unconfirmed.';
  if(item.code==='EH101'||item.code==='EH102')return 'Take the main stairs to 1/F. Check the corridor signs for '+item.code+'. The exact door is unconfirmed.';
  if(item.code==='CBA')return 'Look for the cream pair of doors beside the silver A.';
  if(item.code==='CBC')return 'You are at the right-hand pair of cream doors, next to the silver C. Go through and turn right for the lecture theatre.';
  if(item.b==='LIB'&&item.floor==='G')return 'Enter on G/F by Sun Yat-sen Place. Turn right in the lobby to continue inside.';
  if(b.id==='mbFront')return 'Enter under the central arch. From the rear bridge, HKU advises arranging assistance for step-free access.';
  if(b.id==='MB'){
    if(!item.code)return 'From the Library bridge, turn right before the steps for the lift. The steps go down to 3/F.';
    if(item.code==='MBG07')return 'Look for MG07 beside the wooden doors at the foot of the stairs.';
    if(item.code==='LYH')return mainStops.get(arrival?.id)?.index?
      'The timber side doors open into Loke Yew Hall. Check which entrance is open for your event.':
      'The glazed centre doors open into Loke Yew Hall. Check the event signs before entering.';
    if(item.code==='MB239A')return 'You’re in the west corridor near the former 239 suite. Check the A or B suffix. The exact door is unconfirmed.';
    if(item.code==='MB113G')return 'Look for MB113G on the outer East Wing balcony. Access via the corner by 109 is unconfirmed.';
    if(item.code==='MB218')return 'Look for the Convocation Room plaque beside the tall timber doors.';
    if(item.code==='MB100')return 'Check the MB100 sign at the clock tower. The final landing is approximate.';
    return 'Check the '+item.code+' sign on '+f+'. The entrance position is estimated from the floor plan.';
  }
  if(b.id==='HHY')return 'The portico faces Main Building across the forecourt. Two shallow steps lead up to the wooden doors. Check posted access signs.';
  if(item.b==='LIB'&&item.floor==='3')return 'Enter Main Library on 2/F from the Green Roof. Take the lift to 3/F and follow the MPZ signs.';
  if(b.id==='LIB')return 'Cross the Green Roof to the glass doors marked Main Library. The book return is on your right.';
  if(b.id==='EAST')return 'Use the white arch by Bonham Road. Follow campus signs for escalators to the East Gate lifts.';
  if(b.id==='KB'&&!item.code)return 'Enter the G/F arcade on the Knowles side of Sun Yat-sen Place.';
  if(b.id==='KK'&&!item.code){
    if(arrival?.id==='kkLiftLG2')return 'You’re in the LG2 lift lobby. Check the directory before taking a lift.';
    if(arrival?.id==='kkSouth')return 'Enter the G/F south doors beside the terrace. The open stair is just inside.';
    return 'Enter on G/F at the end of the covered bridge.';
  }
  if(b.id==='LILY')return 'The path ends beside Lily Pond in Mong Kwok Ping Garden.';
  if(b.id==='SYS')return 'The broad brick steps face Sun Yat-sen Place. With the steps ahead, Knowles is on the left and the library is on the right.';
  if(b.id==='LIBG')return 'The glass entrance faces the covered walk. Look for MAIN LIBRARY on the timber wall inside.';
  if(item.code==='RHT')return arrival?.id==='rhtWest'
    ?'Use the second pair of wooden doors, past the bronze bust on 1/F.'
    :'Use the first pair of wooden doors, beside the Rayson Huang Theatre sign on 1/F.';
  if(b.id==='RHT')return 'Enter the sliding doors opposite the kiosk. Take the stairs inside to the theatre on 1/F.';
  if(item.code==='Innovation Wing Two')return 'Find the angled glass doors of Innovation Wing Two opposite the campus map on Shaw Podium.';
  if(b.id==='RRS'&&item.code){
    const cue=item.code==='RR101'?'Statistics computer lab, Room 101':
      item.code==='RR210'?'Mathematics seminar room 210':
      item.code==='RR320A'?'Room 320A beyond 319':
      item.code==='RRS321'?'Learning Lab, Rooms 321–322':'Room '+item.code.slice(2);
    return 'Use Run Run Shaw Building 邵逸夫樓 beside the noticeboards west of HSBC. Check the '+f+' directory for '+cue+'.';
  }
  if(b.id==='RMS'&&item.code){
    const entry='Enter Runme Shaw 邵仁枚樓 just east of Rayson Huang Theatre. ';
    if(item.code==='RMS101')return entry+'Leave the 1/F lift lobby on the theatre side. Check for 101 straight ahead, beside the foyer doors.';
    if(item.code==='RMS104')return entry+'Leave the 1/F lift lobby on the theatre side. Turn right past the washrooms and check on the left for 104 by the stairs.';
    if(item.floor==='4')return entry+'Take the lifts to 4/F. Check the corridor on the washroom side for '+item.code.slice(3)+'.';
    return entry+'Check the '+f+' directory for '+(item.code==='RMS303-304'?'the joint 303–304 booking.':'Room '+item.code.slice(3)+'.');
  }
  if(b.id==='RRS')return 'Use the Run Run Shaw Building entrance beside the noticeboards, west of HSBC.';
  if(b.id==='RMS'&&!item.code)return 'The Runme Shaw lobby is the next entrance east of Rayson Huang Theatre.';
  if(b.id==='iw'||arrival?.id==='iw'||(b.id==='HOC'&&approachOf(item).id==='iw'))return 'Innovation Wing One is for registered members. Check in at reception.';
  if(item.code==='HOC118')return 'By the lifts, check the 1/F directory for Physics Lab 118. An older plan places it between 117 and 119. Follow current signs.';
  if(item.code==='HOC203')return 'Take the Hui Oi Chow lifts to 2/F. Turn right as you leave the lifts and look beside the stairs for Physics Lab 203.';
  if(item.code==='HOC207'||item.code==='HOC216'){
    const side=item.code==='HOC207'?'the passage opposite 224 and 225':'the far stairs past 217';
    return 'Take the lift to 2/F. Look for Chemistry Lab '+item.code.slice(3)+' by '+side+'.';
  }
  if(item.code==='HOC412')return 'Take the lift to 4/F. Look beside the lifts for conference room 412, across from 410.';
  if(b.id==='HOC')return item.code
    ?'At the lifts inside, check the directory for '+item.code+' on '+f+' ('+item.name+').'
    :'The lifts are straight ahead through the glass doors.';
  if(b.id==='TT'&&!item.code)return arrival?.id==='ttUpper'?'The link from Swire enters T.T. Tsui on 3/F.':'Enter Fung Ping Shan for the T.T. Tsui exhibitions. The indoor museum link is omitted.';
  if(b.id==='YP')return 'Look for the double doors under the red canopy, left of the driveway. Check access on site.';
  if(b.id==='JL'&&!item.code)return 'Use the entrance beneath the silver building name, to the right of the museum globe.';
  if(b.id==='A1')return 'On G, face the station lifts. L09 is at the far right for Haking Wong and Kadoorie.';
  if(item.code==='HWG13/G14')return 'Look for G13 across from the stair. Confirm the shared entrance locally. G14 is not marked on this floor plan.';
  if(b.id==='HW'&&!item.code&&arrival?.id==='hwLifts4')return 'You are at the public lifts on 4/F. Follow the signs for Lower University Street and Union Restaurant.';
  if(b.id==='HW'&&!item.code)return arrival?.id==='hwLiftsG'?
    'You are at the G/F lifts. The Kadoorie link is outside the lift lobby, up four steps.':
    'You are at the 5/F lifts. Take a lift to G/F for the A1 bridge and Kadoorie.';
  if(item.code==='2S-18')return 'Take a passenger lift to 2/F. Follow SOUTH 南座 towards the Biodiversity Museum, Room 2S-18. Look for white double doors with round windows.';
  if(b.id==='GH'&&!item.code)return 'At the upper glass landing, check the signs for your destination.';
  if(b.id==='KBSB'&&!item.code)return 'Passenger lifts face each other here. The North and South directory stands beside the glass railing beyond the lifts.';
  if(b.id==='MW')return mengArrival(item,arrival?.id);
  if(b.id==='LE')return extensionArrival(arrival?.id||item.code)||'Take the stairs or lift to LG1 for the lecture rooms and Main Building bridge.';
  if(!item.code&&b.id==='HKP')return 'At Hong Kong Plaza 香港商業中心, 188 Connaught Road West, check your section in the lift directory. HKP12 is on 12/F and HKP31 is on 31/F.';
  if(!item.code&&b.id==='PP')return 'At Pacific Plaza 太平洋廣場, 418 Des Voeux Road West, confirm the floor and room in the lift directory.';
  if(!item.code)return b.zh;
  switch(b.id){
    case 'MH':{
      const onward=item.floor==='G'?'Look for the verandah on G/F.':'Check the stairs to '+f+'.';
      return arrival?.id==='MH'?onward:'Use the Meng Wah lifts to 3/F. Cross the bridge to May Hall. '+onward;
    }
    case 'CJT':case 'CCT':case 'CRT':{
      const room=item.code==='CRT-7.45'?'School of English Seminar Room 745':
        item.code==='CJT-10.13'?'C. P. Lo GIS Lab, 10.13':item.code==='CCT-11/F'?'the conference space':
        item.code.replace(/^(CJT-|CCT-|CRT-|CYTT )/,'');
      return 'Use the '+b.name.replace(/^The /,'')+' lifts for '+f+'. Check the directory there for '+room+'.';
    }
    case 'CWLC':return 'Enter Chi Wah Learning Commons. Follow the internal floor signs for '+f+'.';
    case 'KB':
      if(item.code==='KB132')return 'At the 1/F lifts, check the directory for 132. The door is unconfirmed.';
      if(item.code==='KB223')return 'Look for the 223 sign at the theatre doors.';
      if(item.floor==='UG')return 'Check the Knowles directory for UG. Look for '+item.code.slice(2)+' · '+item.name+'.';
      if(item.floor==='2'){
        if(item.code==='KB208B')return 'Facing away from the three lifts on 2/F, turn right. Look opposite 210 and 211 for the laser lab marked 208B.';
        if(item.code==='KB203')return 'Facing away from the three lifts on 2/F, turn left. Check the studio corridor between 204 and 201 for 203.';
        if(['KB204','KB205'].includes(item.code))return 'Round the left end of the three-lift bank on 2/F. Check the adjacent CAD lab signs for '+item.code.slice(2)+'.';
        return 'On 2/F, look for '+item.code.slice(2)+' on the directory opposite the advising office in Room 212.';
      }
      if(item.code==='KB317')return 'Check the 3/F directory for 317. An older plan shows two far stair landings beside 315B and 319B. Ask which entrance is open.';
      if(item.code==='KB416')return 'Use the 4/F lift lobby. Look round the corner by 417 for 416, separate from Lecture Hall 419.';
      if(item.code==='KB426')return 'Check access to the Architecture computer lab on 4/F. Look at the right end of the three-lift lobby for 426.';
      if(item.code==='KB526')return 'On 5/F take the corridor past 532 and 527B. Check the signs near 536 for Lecture Theatre 526.';
      if(item.code==='KB528')return 'Take the lift to 5/F. Look across the three-lift lobby from 530 and 531 for 528. Check the sign carefully beside 528A.';
      if(item.code==='KB606')return 'On 6/F take the 617 side of the lobby. Check the corner between 605 and 607 for 606.';
      if(item.code==='KB622'||item.code==='KB623')return 'On the 6/F Landscape Architecture floor, look for '+item.code.slice(2)+' between Studios 1 and 2. Confirm access near 634.';
      if(item.code==='KB719')return 'On 7/F, face away from the three lifts. Look left for 719 beside iLab (715). Check the current signs.';
      if(item.code==='KB720')return 'Check the current 7/F directory for 720. The room labels on the old plan may have changed.';
      if(item.code==='KB730')return 'On 7/F, look for Lecture Theatre 730. Confirm the number at the lift lobby.';
      return 'Check which Knowles lift serves '+f+'. Look for Room '+item.code.slice(2)+
        (item.floor==='6'?' on the Landscape Architecture floor.':item.floor==='3'?' on the Architecture floor.':' on the landing directory.');
    case 'KK':return kkArrival(arrival?.id||item.code)||'Check the current '+f+' directory.';
    case 'CB':return 'Enter Chow Yei Ching on G/F from the upper walkway. Go down the short steps. Pass Theatre A on your left and turn left at the lifts.';
    case 'COB':return 'The outdoor route ends at the 1/F arcade. Follow the signs to LG2. The floor plan starts at the LG2 lift lobby.';
    case 'JL':
      if(teachingDoors.has(item.code))return item.floor==='1'?
        'Look for the blue door marked '+item.code.slice(2)+'.':
        'Check the sign for '+item.code.slice(2)+'. This entrance follows an older HKU plan.';
      return 'Check the blue directory on your left for '+item.code+' on '+f+'.';
    case 'TT':return 'Enter on 3/F from the Swire link. Pass the blue rail on your left and follow the lobby signs for the lift to '+f+'.';
    case 'CYP':
      if(teachingDoors.has(item.code))return 'Check the '+item.code.slice(3)+' sign on this landing. The entrance follows an older HKU plan.';
      if(item.floor==='LG1')return 'Check the '+item.code.slice(3)+' signs by the red stairs.';
      return 'Take the lift '+(arrival?'from '+(arrival.id==='physicsLift'?'LG1':'G/F')+' ':'')+'to '+f+'. Look for Physics seminar room '+item.code.slice(3)+'.'+
        (item.code==='CYP518A'?' Room 518 is the department office. Check for 518A beside it.':item.code==='CYP522'?' Look past 518A, before 525.':'');
    case 'CYC':
      if(item.code==='CYCP1')return 'Check the P1 sign. The entrance follows an older HKU plan.';
      return 'Enter Chemistry on G/F. Follow the lift or stair signs for '+f+'. Check the directory for '+item.code+'.';
    case 'CYCC':case 'CYMAC':
      if(item.code==='CY105')return 'On 1/F, face the wide stair opposite Music Room 102. Go right along the curved planter. Turn left around the wooden seat for 105.';
      if(item.code==='CY101')return 'At the 1/F stairs opposite 102, look beside the steps for the multi-purpose room marked 101.';
      if(item.code==='CY102')return 'On 1/F, look opposite the wide stairs for Music Room 102 beside the CYM Admin 5 noticeboard. The door is unconfirmed.';
      if(item.code==='CY103')return 'On 1/F, go past the piano room 102 towards the lift. Look in the short passage for Band Room 103. The door is unconfirmed.';
      if(item.code==='CY104')return 'On 1/F, pass 102 towards the lift. At the round column, check the passage on your right for 104. Follow current signs for 104(A). Tap your HKU card. The door is unconfirmed.';
      if(item.code==='CYG04')return 'Stay on G/F. Check the directory by the lift for G04 beside G03. The door is unconfirmed.';
      return item.floor==='3'?'At the 3/F steps, follow signs for '+(item.code==='Studio 303'?'the studio foyer beyond the planters.':'Room 302 beside the washrooms.'):'Look for the Yuet Ming Auditorium signs by the 5/F landing.';
    case 'KBSB':return 'In the central lift lobby, take a passenger lift to '+f+'. Follow signs to the '+(item.code.includes('S-')?'South':'North')+' Wing.';
    case 'DMY':return 'From the faculty entrance, follow the covered passage past the William M.W. Mong doors. Turn right into the Administration Wing and use the stairs or lift to 1/F.';
    case 'WMW':return item.code==='TechMezz'?'Enter the Medical Library on LG1. Use the library lift for the mezzanine.':'At 21 Sassoon Road, enter William M.W. Mong Block and follow the signs for '+f+'.';
    case 'LAB':return 'Head along the covered passage for the Laboratory Block. Use the lift lobby for '+f+'. Check the yellow directory.';
    case '3SR':return arrival?.id==='threeGate'?'Enter at No. 3 on G/F. Use the escalators to the 2/F lobby for the upper floors. Look for '+f+'.':'From the 2/F automatic doors, use the lift or escalator to '+f+'. Look for the numbered room at the landing.';
    case 'HKJC':return 'Find the No. 5 entrance and follow the G/F signs for the seminar rooms.';
    case 'GH':
      if(item.code==='WLGH')return 'Look for the Wang Gungwu Lecture Hall sign beside the timber doors on P4.';
      if(arrival?.id!=='GH')return 'From University Drive take the stairs marked Graduate House to the glass entrance.';
      return 'At the glass entrance, check the directory for '+item.floor+' and follow signs for '+item.code+'.';
    case 'PP':
      if(item.code==='PP105')return 'At Pacific Plaza 太平洋廣場, 418 Des Voeux Road West, check the directory for Room 105. Confirm the venue on your timetable.';
      return 'At Pacific Plaza 太平洋廣場, 418 Des Voeux Road West, check the lift directory for '+f+'. Look for '+
      (item.code==='CDS Seminar Room'?item.code:'MSc Student Commons, Room '+item.code.slice(2))+'.';
    case 'HKP':return 'At Hong Kong Plaza 香港商業中心, 188 Connaught Road West, check the lifts for '+f+'. Look for MSc Commons HKP'+item.floor+', Room '+item.code.slice(3)+'.';
    case 'HW':{
      const lobby=(arrival||stop(item))?.id==='hwFacultyG'?'G/F':'5/F';
      const ride='At the pair of lifts on '+lobby+', take a lift to '+f+'. ';
      if(item.code==='HW828')return 'Take the lift to 8/F. Look past 826 for 8-28, opposite 802. Ask at the DASE office in 8-17 if needed.';
      if(item.code==='HWLG04'||item.code==='HWLG05')return ride+'The mapped route ends by LG14. Check the signs for the lab entrance.';
      if(item.code==='HW210')return ride+'Go past 218A to the far junction. Check the 2-10 sign for lab access.';
      if(item.code==='HW329')return ride+'Use the short corridor. Look for 329 opposite 335, before 328.';
      if(item.code==='HW310A'||item.code==='HW310B')return ride+'Pass 314 and turn left at 312. Look for 310 across from 315, then check for A or B.';
      return ride+'Check the sign for '+item.code+'.';
    }
    default:
      if(b.campus==='Queen Mary Hospital'||b.id==='PPDH')return 'The preview ends at the building approach. Check the current public entrance and visitor directions at reception.';
      return 'Check the directory at '+b.name+' for '+f+' and follow the posted room signs.';
  }
}

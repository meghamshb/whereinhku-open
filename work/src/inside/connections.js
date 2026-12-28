import {activeDoor,destinations} from './interior.js';
import {teachingDoors} from '../precinct/teachingDoors.js';
import {journey} from '../network.js';
import {lengthOf} from '../walk.js';
import {hakingCode,extensionEntrance,normalize} from '../places.js';

// CPD hosts the theatre catalogued under CRT and the former moot
// court under CCT. Use the drawing for those two room-level aliases.
export function drawing(item){
  return destinations.get(item?.code)?.plan.b||item?.b;
}
// A mapped theatre need not imply a connected building. The other
// Knowles floors, for example, have their own lift-to-room guides.
export const continuousWalk=item=>['MB','MW','KK','CYP'].includes(item?.b)||
  item?.code==='KB132'||teachingDoors.has(item?.code);
export const previewEntrance=item=>item?.b==='LE'||item?.b==='CYCC'||['CY302','CY105','P603'].includes(item?.code)||teachingDoors.has(item?.code);
// These floor guides choose a door after the campus graph reaches the lobby.
export const floorDoorChoice=item=>(item?.b==='HW'||item?.b==='CYCC'||item?.code==='CY302'||item?.b==='KB'&&!continuousWalk(item))&&
  destinations.get(item.code)?.room.doors.length>1;
export function doorPair(item){
  if(teachingDoors.get(item?.code)?.length>1)return destinations.get(item.code).room.doors;
}

// A single timetable listing can cover two signs. Match only the exact
// component number so the combined code still uses the shorter approach.
export function signedDoor(item,query){
  if(item?.b==='LE')return extensionEntrance(item,query);
  if(item?.code==='MW401-402'){
    const name=normalize(query);
    if(name==='MW401')return 0;
    if(name==='MW402')return 1;
    return;
  }
  if(item?.b!=='HW')return;
  const doors=destinations.get(item.code)?.room.doors;
  if(!doors||doors.length<2)return;
  const name=hakingCode(query).replace(/^HW/,'');
  const index=doors.findIndex(d=>d.route&&d.label&&name===d.label);
  if(index>=0)return index;
}

// Preserve selected viewpoints only for plans with directed departures.
// Other buildings retain their shortest documented starting approach.
export function roomDoors(route,reverse=false){
  if(!route)return;
  const {origin,item}=route;
  const departure=origin.b==='HW'||floorDoorChoice(origin)||previewEntrance(origin);
  if(route.campus)return departure?{fromDoor:route.sourceIndex}:undefined;
  // A tower floor may have no selectable departure, while the podium
  // destination does. The reverse trip must still start at that door.
  if(!departure&&!doorPair(item))return;
  return reverse?{fromDoor:route.index,toDoor:route.sourceIndex}:
    {fromDoor:route.sourceIndex,toDoor:route.index};
}

// Paths between openings stay in the corridor. The two-door drawings
// store one line. A three-door theatre has a separate line for each pair.
function betweenDoors({plan,room},fromDoor,which){
  if(!Number.isInteger(fromDoor)||!room.doors[fromDoor]?.route)return [];
  const [code]=room.codes,paths=[];
  for(const [i,door] of room.doors.entries()){
    if(i===fromDoor||!door.route)continue;
    const key=Math.min(i,fromDoor)+'-'+Math.max(i,fromDoor);
    const path=room.doors.length===2?plan.doorLinks?.[code]:plan.doorPairs?.[code]?.[key];
    if(path)paths.push([i,[fromDoor,i<fromDoor?path.slice().reverse():path]]);
  }
  return paths.some(([i])=>i===which)?paths:[];
}

function corridorPaths(source,target,fromDoor,which){
  const {plan,room}=source;
  const [start]=room.codes,[end]=target.room.codes;
  if(start===end)return betweenDoors(source,fromDoor,which);
  const departures=plan.departures?.[start];
  if(departures&&fromDoor!=null)return Object.entries(departures[fromDoor]?.[end]||{});
  // The shortest line in the drawing may start at an exit. Use only
  // public entrances unless the departure was explicitly selected.
  if(departures&&room.doors.some(d=>d.exitOnly))
    return room.doors.flatMap((d,i)=>d.exitOnly?[]:Object.entries(departures[i]?.[end]||{}));
  return Object.entries(plan.links?.[start]?.[end]||{});
}

// Both LE floor drawings share entrances and stairs with the 3D walk.
// Pick them once from the campus graph, including unspecified doors.
export function extensionConnection(origin,item,toDoor,fromDoor){
  if(origin.b!=='LE'||item.b!=='LE')return;
  const walk=journey(origin,item,{fromDoor,toDoor});
  if(!walk)return;
  const landing=walk.legs.find(l=>l.to.id==='leEastBelow'||l.to.id==='leWestBelow');
  const gate=landing&&(landing.to.id==='leEastBelow'?'le1':'le3');
  return {...walk.preferences,gate};
}

/** A verified corridor in one drawing. Different levels, detached plans,
 * co-located aliases and shared-only landings cannot be joined this way. */
export function directTrip(origin,item,which,fromDoor){
  const source=destinations.get(origin?.code),target=destinations.get(item?.code);
  if(!source||source.plan!==target?.plan)return;
  const walk=extensionConnection(origin,item,which,fromDoor);
  if(walk)({fromDoor,toDoor:which}=walk);
  const alternatives=corridorPaths(source,target,fromDoor,which).map(([key,[sourceIndex,path]])=>{
    const index=+key;
    const d=activeDoor(target.room,index);
    const route=d.stop?[...path,d.route.at(-1)]:path;
    // The last sightline points at the door. Walking stops short of it.
    const metres=lengthOf(path);
    const active={...d,entry:origin.code,route,stop:d.stop?path.at(-1):undefined};
    const sourceDoor=activeDoor(source.room,sourceIndex);
    const sourceLabel=source.room.doors.length>1?sourceDoor.label||'Door '+(sourceIndex+1):'';
    return {origin,source:source.room,sourceIndex,sourceLabel,active,index,metres};
  });
  alternatives.sort((a,b)=>a.metres-b.metres);
  const best=alternatives.find(o=>o.index===which)||alternatives.find(o=>!o.active.exitOnly);
  if(best)return {...best,options:[...new Set(alternatives.map(o=>o.index))]};
}

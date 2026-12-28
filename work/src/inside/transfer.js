import {destinations,activeDoor} from './interior.js';
import {approachOf,atRoomDoor,floorName,placeOf} from '../places.js';
import {stop} from '../network.js';
import {continuousWalk,extensionConnection} from './connections.js';
import {lengthOf} from '../walk.js';
import {bounds,dist,liftWall,along,diff} from './batch.js';

const names={
  may:'Main stairs',main:'Main stairs',le1:'LE1 stairs',le3:'LE3 stairs',iw:'Main stairs',blue:'Blue escalators',
  green:'Green escalators',blueReturn:'Blue escalators',blueSteps:'Blue stairs',jcSteps:'Glass lobby stair',
  rrs:'Run Run Shaw lifts',cyt:'Cheng Yu Tung lifts',jc:'Jockey Club lifts',wmw:'Main lifts',
  kk:'K.K. Leung lifts',hw:'Lift lobby',lab:'Laboratory lifts',qpb:'Lift lobby',sr:'Lift lobby'
};
const stairKeys=new Set(['may','main','le1','le3','iw','blue','green','blueReturn','blueSteps','jcSteps']);
export function onSameSite(a,b){
  if(!a?.code||!b?.code)return false;
  if(a.b===b.b){
    // Include the mapped part of a walk between a campus doorway and
    // a room with only a plan. These do not share a single floor map.
    if(continuousWalk(a)!==continuousWalk(b))return false;
    // The wing has its own entrance and no public interior link to the lifts.
    if(a.b==='HOC')return approachOf(a).id===approachOf(b).id;
    // These stairs are walked in the building, including the CYM 1/F stop.
    if(a.b==='CWLC'||a.b==='CYMAC')return a.floor===b.floor;
    return true;
  }
  const plan=destinations.get(a.code)?.plan;
  return !!plan&&plan===destinations.get(b.code)?.plan;
}
const headTo=(key,level,from)=>{
  if(['green','blueReturn','blueSteps','jcSteps'].includes(key))return 'Take the '+names[key]+' to '+level+'.';
  if(key==='blue'&&[level,from].includes('3/F'))return 'Use the blue-zone stairs or escalators to '+level+'. The tower lifts skip 1/F and 2/F.';
  if(key==='blue')return 'Use the blue escalators to '+level+'. The Run Run Shaw lifts skip 1/F and 2/F.';
  if(stairKeys.has(key))return 'Take the '+(key==='le1'||key==='le3'?names[key]:'main stairs')+' to '+level+'.';
  const bank={jc:'Jockey Club Tower',cyt:'Cheng Yu Tung Tower',rrs:'Run Run Shaw Tower',lab:'laboratory'}[key];
  return 'Take the '+(bank?bank+' ':'')+'lift to '+level+'. Check the stops on the panel.';
};
function aimForGate(key,gate,plan,toFloor){
  const kind=stairKeys.has(key)?'stairs':'lift';
  const objects=plan.blocks.filter(o=>o.kind===kind);
  if(kind==='lift'){
    const candidates=[];
    for(const obj of objects){
      const {edge,n,wide}=liftWall(obj);
      const side=diff(gate.at,edge);
      if(side[0]*n[0]+side[1]*n[1]<.14)continue;
      const count=obj.count||Math.max(1,Math.round(wide/2.25));
      for(let k=0;k<count;k++)candidates.push(along(edge,n,wide*((k+.5)/count-.5)));
    }
    candidates.sort((a,b)=>dist(a,gate.at)-dist(b,gate.at));
    if(candidates[0]&&dist(gate.at,candidates[0])<7.9)return candidates[0];
  }
  if(key==='main'&&plan.key==='1'&&toFloor==='2'){
    const left=objects.find(o=>o.flight==='return');
    if(left)return bounds(left.outline).c;
  }
  const choices=objects.filter(o=>key!=='blue'||o.label==='Blue escalators').map(o=>bounds(o.outline).c);
  choices.sort((a,b)=>dist(a,gate.at)-dist(b,gate.at));
  return choices[0]&&dist(choices[0],gate.at)<13?choices[0]:gate.at;
}
function landingPitch(key,source,toFloor){
  if(source.id==='CPD_G'&&key==='blue')return .146;
  if(key==='main')return source.key==='G'?-.085:toFloor==='2'?-.174:-.409;
  if((key==='le1'||key==='le3')&&source.key==='LG1')return -.39;
  return -.122;
}
function options(gate,room){
  const paths=gate.paths?.[room.codes[0]];
  return Object.entries(paths||{}).map(([number,path])=>{
    const index=+number;
    const door=activeDoor(room,index);
    const route=door.stop?[...path,door.route.at(-1)]:path;
    const active={...door,entry:gate.label,route,stop:door.stop?path.at(-1):undefined};
    return {index,metres:lengthOf(route),active};
  });
}
export function gateApproach(plan,room,index,key){
  if(!Object.hasOwn(plan.gates||{},key))return;
  const choice=options(plan.gates[key],room).find(p=>p.index===index);
  if(choice)return {...choice.active,via:key};
}
function doorway(room,index){
  return room.doors.length>1?activeDoor(room,index).label||'Door '+(index+1):'';
}
// Banks are explicit pairs of public floor-plan landmarks. Only the horizontal
// legs have geometry. A transfer is a deliberate stop to check the floor sign.
export function transferTrip(origin,item,which,fromDoor){
  const s=destinations.get(origin?.code),t=destinations.get(item?.code);
  if(!s?.plan.gates||!t?.plan.gates||s.plan===t.plan||origin.floor===item.floor)return;
  const walk=extensionConnection(origin,item,which,fromDoor);
  if(walk)({fromDoor,toDoor:which}=walk);
  const choices=[];
  for(const [key,start] of Object.entries(s.plan.gates)){
    if(walk&&walk.gate!==key)continue;
    const end=t.plan.gates[key];
    if(!end)continue;
    const paths=options(start,s.room).filter(p=>fromDoor==null?!p.active.exitOnly:p.index===fromDoor);
    if(!paths.length)continue;
    const from=paths.sort((a,b)=>a.metres-b.metres)[0];
    for(const to of options(end,t.room)){
      const length=from.metres+to.metres;
      // Prefer the bank specified by the room guide for near-ties.
      const score=length+(end.label===t.room.entry?0:8)+(start.label===s.room.entry?0:4);
      choices.push({key,start,end,from,to,score});
    }
  }
  choices.sort((a,b)=>a.score-b.score);
  const best=choices.find(o=>o.to.index===which)||choices.find(o=>!o.to.active.exitOnly);
  if(!best)return;
  const {key,start,end,from,to}=best;
  const label=names[key],toFloor=floorName(item.floor);
  const sourceLabel=doorway(s.room,from.index);
  return {origin,item,key,source:s.room,sourceIndex:from.index,sourceLabel,
    label,instruction:headTo(key,toFloor,floorName(origin.floor)),stairs:stairKeys.has(key),
    toFloor,fromFloor:floorName(origin.floor),start,end,active:to.active,index:to.index,
    options:[...new Set(choices.map(o=>o.to.index))].sort(),metres:to.metres,outMetres:from.metres,
    pitch:landingPitch(key,s.plan,item.floor),
    out:{at:start.at,aim:aimForGate(key,start,s.plan,item.floor),route:[...from.active.route].reverse(),entry:origin.code}};
}

// A campus journey can begin in a mapped room. Retrace only the documented
// approach to its lobby. A lobby does not imply a known exterior exit.
export function toLobby(origin,item,fromDoor){
  const source=destinations.get(origin?.code);
  if(!source||source.plan.exterior||onSameSite(origin,item)||placeOf(origin).zone!==placeOf(item).zone)return;
  const {room,plan}=source;
  // A registered campus doorway already starts at its room. Returning to
  // a common lobby first would restart the outside walk back at the door.
  if(room.landmark||atRoomDoor(origin,stop(origin)))return;
  if(!room.outline&&!(room.lobbyReturn&&room.status==='area'))return;
  const choices=(room.doors.length?room.doors:[room]).map((d,i)=>({d,i})).filter(({d})=>d.route);
  for(const choice of choices)choice.m=lengthOf(choice.d.route);
  const best=choices.find(o=>o.i===fromDoor)||choices.sort((a,b)=>a.m-b.m)[0];
  if(!best||best.m<1)return;
  const {d,i,m}=best,entry=d.entry||room.entry;
  const gate=Object.entries(plan.gates||{}).find(([,g])=>g.label===entry);
  const aim=gate?aimForGate(gate[0],gate[1],plan):d.route[0];
  return {origin,item,source:room,sourceIndex:i,sourceLabel:doorway(room,i),fromFloor:floorName(origin.floor),
    label:entry,outMetres:m,index:0,instruction:'At '+entry+', follow building exit signs to the campus route.',
    out:{at:d.route[0],aim,route:[...d.route].reverse(),entry:origin.code},campus:true};
}

import {atRoomDoor,placeOf} from '../places.js';
import {landing as podiumLanding} from '../precinct/podium.js';
import {activeDoor,destinations,indoorDestination} from './interior.js';
import {gateApproach} from './transfer.js';

// Both the floor overview and its walk must use the entrance actually passed.
export function arrivalNodeFor(plan,trip){
  const {legs,end}=trip;
  const gate=legs.at(-1)?.gate;
  if(gate)return gate;
  // "iw" names both the campus entrance and an internal stair. On G/F
  // the walk starts at reception. The stair is for transfers from LG.
  if(plan?.id==='HOC_G'&&end.id==='iw')return;
  if(plan?.gates){
    const gates=Object.keys(plan.gates);
    for(let i=legs.length-1;i>=0;i--){
      const id=legs[i].from.id;
      const key=gates.find(g=>(plan.b==='CPD'?podiumLanding(plan.key,g):plan.graphGates?.[g]??g)===id);
      if(key)return key;
    }
  }
  return end.id;
}

// The campus walk already reaches these plans' final landmarks. Replaying
// the floor overview would move the visitor backwards along the same route.
const reached=new Set(['cbLift','kbNorth1','mw3']);
// These short views start at a local sign or a point outside a room. There
// is no mapped connection from the lift. Offer them separately at arrival.
const localViews=new Map([
  ['KB_2-AAO','Walk from 212'],['KB_3','View exhibition corridor'],
  ['KB_4-KF','View reading area'],['CRT_11','View mapped door'],['GH_P6','Walk from P603 sign']
]);

export function arrivalWalk(item,trip){
  if(!item?.code||!trip?.end||!trip.legs||trip.endItem?.code!==item.code||trip.internal||
     (trip.legs.at(-1)?.to??trip.start)!==trip.end||atRoomDoor(item,trip.end)||
     item.historical||placeOf(item)?.zone!=='campus'||reached.has(trip.end.id))return null;
  const primary=destinations.get(item.code);
  if(!primary)return null;
  const arrivalNode=arrivalNodeFor(primary.plan,trip);
  const {plan,room}=indoorDestination(item.code,arrivalNode);
  // Centennial lift plans end at the campus stop. CCT 11/F starts inside
  // the conference room, and the Chemistry plan shows only the frontage.
  if(plan.exterior||plan.id==='CCT_11'||plan.arrivalNode===trip.end.id||
     room.arrivalNode===trip.end.id||room.approachOnly)return null;
  const kind=room.status||plan.status;
  const door=kind==='plan'||kind==='photo'||kind==='mapped';
  const index=trip.preferences?.toDoor??0;
  if(!Number.isInteger(index)||index<0)return null;
  const start=activeDoor(room,index);
  if(door){
    // activeDoor cycles indices for browsing. Never change a chosen entrance.
    if(start!==room.doors[index]||!start.face||start.exitOnly||room.landmark||
       room.targetFloor||room.openSpace||item.inferredFloor)return null;
  }else if(!['area','landmark'].includes(kind)||index!==0||room.doors.length)return null;
  const active=Object.hasOwn(plan.gates||{},arrivalNode)?
    gateApproach(plan,room,index,arrivalNode):start;
  if(!active?.at||!active.route||active.route.length<(active.stop?3:2))return null;
  const local=localViews.get(plan.id);
  const action=local||(door?'Walk to door':kind==='area'?'Walk to area':room.targetFloor?'Walk to lifts':'Walk to landmark');
  return {plan,room,active,index,arrivalNode,kind,action,automatic:!local&&!item.inferredFloor};
}

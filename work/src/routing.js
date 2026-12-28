// 3D coordinates are transformed once at the source boundary.
const xyz=([x,n,h])=>[x,h,-n];
const diff=(a,b)=>a.map((x,i)=>x-b[i]);
export const len=(a,b)=>Math.hypot(...diff(a,b));

export function buildGraph(zones){
  const nodes=new Map(),links=[];
  for(const [zone,define] of Object.entries(zones)){
    function at(id,e,n,h,name){
      if(nodes.has(id))throw new Error('Duplicate walking destination '+id);
      nodes.set(id,{id,zone,name,xyz:xyz([e,n,h]),out:[]});
    }
    function link(a,b,kind,forward,reverse,[style='',width,backVia,reverseKind=kind],...via){
      const from=nodes.get(a),to=nodes.get(b);
      if(!from||!to)throw new Error('Missing endpoints for '+a+' / '+b);
      const points=[from.xyz,...via.map(xyz),to.xyz];
      const transfer=style==='transfer';
      // Two parallel escalators have different centrelines and landing turns.
      // Keep the reverse direction as a separate physical walk for clearance,
      // overview lines, directions and manual movement.
      function travel(a,b,line,kind){
        const metres=line.slice(1).reduce((sum,p,i)=>sum+len(p,line[i]),0);
        const cost=transfer?Math.max(18,metres):metres*(kind==='stairs'?1.25:1);
        return {points:line,kind,style,width,from:a,to:b,zone,transfer,cost,metres};
      }
      const out=travel(from,to,points,kind);
      const back=travel(to,from,backVia?[to.xyz,...backVia.map(xyz),from.xyz]:points.slice().reverse(),reverseKind);
      // Twin escalators have different bends at their landings. Use the same
      // routing cost in both directions, retaining the actual walk on each
      // side. Otherwise the extra metre can switch the entire campus approach.
      if(backVia&&kind==='escalator'&&reverseKind===kind)out.cost=back.cost=(out.cost+back.cost)/2;
      links.push(out);
      if(backVia)links.push(back);
      from.out.push({...out,guide:forward});
      to.out.push({...back,guide:reverse});
    }
    define({at,link});
  }
  return {nodes,links};
}

const escalator=e=>e.kind==='escalator'&&(e.from.id==='libraryHigh'||e.to.id==='libraryHigh');
const libraryStairs=e=>e.kind==='stairs'&&(e.from.id==='LE'||e.to.id==='LE');
export const avoidForLift=e=>escalator(e)||libraryStairs(e);
export const libraryRide=e=>e.transfer&&[e.from.id,e.to.id].some(id=>id==='liftWest'||id==='leUpperLift');
const touches=(edge,id)=>edge.from.id===id||edge.to.id===id;
export const stationRide=e=>e.transfer&&touches(e,'c1LiftF');
export const stationEscalator=e=>e.kind==='escalator'&&touches(e,'c1turn');
export function findPath({teachingStops,upperPodium},start,end,{libraryLift=false,stationLift=false}={}){
  if(!start||!end||start.zone!==end.zone)return null;
  if(start===end)return [];
  const useRoof=upperPodium(start)||upperPodium(end);
  const distances=new Map([[start,0]]),via=new Map(),open=new Set([start]);
  while(open.size){
    let next;
    for(const v of open)if(!next||distances.get(v)<distances.get(next))next=v;
    if(next===end)break;
    open.delete(next);
    // Use main entrances for through journeys. The west side lobby
    // is a short approach to Lift 5 on both sides of its glass doors.
    // The roadside strip between the two LG3 stair feet is partly
    // inferred. Use it for a walk along that frontage, not as a
    // shortcut between classrooms while the galleries are available.
    if(next.id==='leRail'&&![start.id,end.id].every(id=>id==='leWestFoot'||id==='leDrop'))continue;
    if(next!==start&&(next.id==='3SR'||['KK','CPD'].includes(teachingStops.get(next.id)?.b)))continue;
    if(next.id==='liftTurn'&&next!==start&&start.id!=='lv5'&&end.id!=='lv5')continue;
    for(const edge of next.out){
      // Use the signed outside walk around HW. The public lift lobby
      // is for a lift ride or an actual stop, not a shortcut past A2.
      if(next.id==='HW'&&next!==start&&!via.get(next).transfer&&!edge.transfer)continue;
      // A1 and A2 are separate starts on the campus surface. Do not
      // replace the real lift ride with a jump through the station.
      if(edge.kind==='station'&&touches(edge,'A1')&&![start.id,end.id].includes('A2')&&![start.id,end.id].includes('B2'))continue;
      // A trip to the foot of Ramp B from the high side must use the
      // ramp itself. The steps otherwise win by a few metres.
      if(touches(edge,'kkSouth')&&touches(edge,'kkTerrace')&&
        (start.id==='kkRamp'||end.id==='kkRamp'))continue;
      if(!useRoof&&upperPodium(edge.to))continue;
      if(libraryLift&&avoidForLift(edge))continue;
      // New Wing lift 1 on Estates route 7 comes out immediately beside the east LE3 doors. Even
      // here leave it opt-in so switching back restores the stair walk.
      if(!libraryLift&&edge.transfer&&touches(edge,'leUpperLift')&&
        ![start.id,end.id].includes('leLowerLift'))continue;
      if(stationLift?stationEscalator(edge):stationRide(edge))continue;
      const d=distances.get(next)+edge.cost;
      if(!(distances.get(edge.to)<=d)){
        via.set(edge.to,edge);distances.set(edge.to,d);
        open.add(edge.to);
      }
    }
  }
  if(!via.has(end))return null;
  const path=[];
  for(let v=end;v!==start;v=via.get(v).from)path.unshift(via.get(v));
  return path;
}

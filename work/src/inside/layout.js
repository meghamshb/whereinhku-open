import {hasCommonsRoom} from './commonsWalk.js';
import {blackBoxPlan} from './blackBox.js';
import {grandPlan} from './grandLayout.js';
import {hasKKRoom,kkRoom} from './kkRooms.js';
import {hasTeachingSeats,teachingSeats} from './teachingRooms.js';
import {hasExtensionSeats,extensionSeats} from './leRooms.js';
import {hasMainSeats,mainSeats} from './mainRooms.js';

// Local section coordinates: x across the stage, z back into the audience.
// A row plan for visual recognition. It is never imported by the router.
export function layout(item){
  if(hasKKRoom(item))return kkRoom(item);
  if(hasTeachingSeats(item))return teachingSeats(item);
  if(hasMainSeats(item))return mainSeats(item);
  if(hasExtensionSeats(item))return extensionSeats(item);
  if(item.code==='CPD-LG.01')return grandPlan(item);
  if(item.code==='CPD-LG.54')return blackBoxPlan(item);
  const p4=item.code==='CYPP4';
  const capacity=item.capacity;
  const fixed=item.seating==='fixed',tiered=item.terraced;
  const tables=item.appearance?.tables;
  const count=p4?10:Math.max(3,Math.round(Math.sqrt(capacity/(tables&&!tiered?1.87:1.59))));
  const columns=Math.ceil(capacity/count);
  const seatWidth=tiered?.584:tables?.753:.657;
  const pitch=p4?1.001:tiered?.956:tables?1.369:.982;
  const gaps=columns>14?2:columns>6?1:0,aisle=tiered?.971:1.061;
  const seats=[],rows=[];
  const stage=tiered?3.165:capacity>69?2.654:2.212;
  const width=Math.max(item.screens===2?9.39:6.9,columns*seatWidth+2.45+aisle*gaps);
  const d=stage+pitch*count+1.408;
  const rise=tiered?Math.min(.184,2.32/(count-1)):0;
  const maxTier=(count-1)*rise;
  const height=Math.max(maxTier+3.12,(item.appearance?.screen?.[1]||2.22)+1.59);
  for(let row=0;row<count;row++){
    const n=Math.floor(capacity/count)+(row>=count-capacity%count?1:0);
    const groups=gaps===0?[n]:gaps===1?[Math.floor(n/2),Math.ceil(n/2)]:
      [Math.round(n*.23),n-2*Math.round(n*.23),Math.round(n*.23)];
    const tier=rise*row,z=stage+(row+.5)*pitch;
    let left=-(seatWidth*n+gaps*aisle)/2;
    const desks=[],steps=[];
    for(const [j,size] of groups.entries()){
      if(!size)continue;
      const w=size*seatWidth;
      if(tables)desks.push({x:left+w/2,w:w-.025});
      for(let i=0;i<size;i++){
        const x=left+(i+.5)*seatWidth;
        seats.push({x,z:z+(tables?.179:0),row,tier,angle:0,
          loose:!fixed&&(!tiered||row===count-1||item.seating==='loose')});
      }
      if(j<gaps)steps.push(left+w+aisle/2);
      left+=w+aisle;
    }
    rows.push({z,tier,desks,steps});
  }
  return {w:width,d,height,stage,seats,rows,pitch,seatWidth,maxTier,rise,p4};
}
export function canPreview(item){
  return !!item?.central||item?.code==='CPD-LG.54'||item?.code==='CCT-2/F'||hasKKRoom(item)||hasMainSeats(item)||hasTeachingSeats(item)||
    hasCommonsRoom(item);
}

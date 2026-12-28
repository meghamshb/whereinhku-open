import {hasCommonsRoom} from './commonsWalk.js';
import {grandWalk} from './grandLayout.js';
import {venueWalk} from './venue.js';
import {hasKKRoom} from './kkRooms.js';
import {hasTeachingSeats} from './teachingRooms.js';
import {inRing} from './batch.js';
import {hasMainWalk} from './mainRooms.js';
import {hasExtensionSeats} from './leRooms.js';

// The preview owns the movable furniture. Keep these limits separate
// from directions, which end at the entrance on the campus model.
export const hasWalkControls=()=>!matchMedia('(pointer:coarse)').matches;

export const hasWalkPreview=item=>item?.code==='CPD-LG.01'||item?.code==='CPD-LG.54'||hasMainWalk(item)||hasExtensionSeats(item)||hasTeachingSeats(item)||hasKKRoom(item)||hasCommonsRoom(item);

function theatreWalk({extension:e,rows,stage,pitch,rise,d},block){
  block(...e.lectern,e.tiered?1.78:1.491,.796);
  // A low writing paddle is within each seat's lateral envelope.
  for(const {blocks,desks,z} of rows){
    for(const bank of blocks)block(bank.x,z-.076,bank.w,.664);
    for(const table of desks)block(table.x,z-e.tableOffset,table.w,e.tableDepth);
  }
  // Through the inner pair at Hui Pun Hing. Keep both short lobbies
  // distinct from the rear landing and the sides of the exit cases.
  if(e.tiered)for(const {at:[x,z]} of e.doors){
    const dir=Math.sign(x);
    block(x-dir*.888,z-e.vestibule/2,.121,e.vestibule);
    for(const s of [-1,1])block(x+s*.723,z-e.vestibule+.366,.077,.762);
  }
  const sides=e.outline.map(([x,z],i)=>{
    const [u,v]=e.outline[(i+1)%e.outline.length],dx=u-x,dz=v-z;
    return {x,z,dx,dz,norm:dx*dx+dz*dz};
  });
  function inside(x,z){
    if(z<.564||!inRing([x,z],e.outline))return false;
    for(const wall of sides){
      const dx=x-wall.x,dz=z-wall.z;
      const t=Math.min(1,Math.max(0,(dx*wall.dx+dz*wall.dz)/wall.norm));
      if((dx-t*wall.dx)**2+(dz-t*wall.dz)**2<.334**2)return false;
    }
    return true;
  }
  function height(x,z){
    if(!rise)return 0;
    // Ease the eye over each riser while keeping the platforms flat.
    const step=(z-stage)/pitch;
    const row=Math.min(rows.length-1,Math.max(0,Math.round(step)));
    if(row===0||step>row+.211)return rows[row].tier;
    return rows[row-1].tier+rise*Math.max(0,(step-row+.211)/.422);
  }
  function entry(index){
    const door=e.doors[index];
    if(!door)return;
    const [u,v]=door.at,[nx,nz]=door.face;
    const x=u-nx*.651,z=v-nz*.651;
    const y=height(x,z);
    const target=z<d*.36?[.432,1.361,d*.413]:[0,1.412,1.005];
    return [[x,y+1.625,z],target];
  }
  return {inside,entry,height};
}

export function classroomWalk(plan){
  if(plan.commonsWalk)return plan.commonsWalk;
  if(plan.grand)return grandWalk(plan);
  if(plan.venue)return venueWalk(plan);
  if(!plan.main?.n&&!plan.extension)return null;
  const {w,d,rows,seats,main}=plan;
  const blocks=[];
  function block(x,z,width,depth){
    blocks.push({x,z,halfW:width*.5,halfD:depth*.5});
  }
  if(plan.extension){
    const {inside,entry,height}=theatreWalk(plan,block);
    return {clear:(x,z)=>inside(x,z)&&aisle(x,z),entry,height};
  }
  if(main.lectern)block(...main.lectern,.87,.785);
  for(const {z,desks} of rows)for(const table of desks)
    block(table.x,z-main.tableOffset,table.w,main.tableDepth);
  for(const s of seats){
    block(s.x,s.z,.461,.496);
    if(!main.tableDepth)block(s.x+.179,s.z-.17,.302,.377);
  }
  // Test the distance to the closest point on each footprint. Rounded
  // corners allow a turn from the door aisle into a row.
  function clear(x,z){
    if(z<.54||z>d-.379||Math.abs(x)>w/2-.412)return false;
    return aisle(x,z);
  }
  function aisle(x,z){
    for(const box of blocks){
      const dx=Math.max(0,Math.abs(x-box.x)-box.halfW);
      if(dx>.242)continue;
      const dz=Math.max(0,Math.abs(z-box.z)-box.halfD);
      if(dx*dx+dz*dz<.242**2)return false;
    }
    return true;
  }
  function entry(index){
    const door=main.doors[index];
    if(!door)return;
    const x=door.x-door.side*.536,z=door.side?door.z:door.z-.516;
    return [[x,1.625,z],[0,1.367,door.side?d*.414:plan.stage*.7]];
  }
  return {clear,entry};
}

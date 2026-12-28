// A section in metres. Rows, treads, light and walking must follow the
// same curve, including a flat aisle cutting across a stepped lecture room.
import {inRing} from './batch.js';

export function rectangular(w,d,doors=[]){
  return {outline:[[-w/2,0],[w/2,0],[w/2,d],[-w/2,d]],w,d,doors};
}

export function elevation(plan,x,z,smooth=false){
  const {levels,curve,sidePassage}=plan.venue;
  if(sidePassage&&Math.abs(x)>sidePassage.x)return sidePassage.y;
  const at=z+curve*x*x;
  for(let i=levels.length-1;i>0;i--){
    const {start,y,dist}=levels[i];
    const u=dist?dist(x,z):at-start;
    if(!smooth){
      if(u>=0)return y;
    }else if(u>=-.147){
      const t=Math.min(1,(u+.147)/.294);
      return levels[i-1].y+(y-levels[i-1].y)*t;
    }
  }
  return 0;
}

// Interior doors stay open. Their projecting leaves still occupy the
// lobby on the approach side. T3 folds only the wall-side leaf back.
export function portalSides(v,{x,z,w}){
  return [-1,1].map(side=>{
    const u=x+side*w/2;
    const post={x:u,z,w:.048,d:.184};
    const leaf=v.rearScreen&&side*x<0?null:{x:u,z:z+.473,w:.036,d:.842};
    return {side,post,leaf};
  });
}

// A case-room desk runs continuously past the outermost chairs. Its
// cheeks are vertical in plan, even at the angled ends of a bank.
export function caseDesk(curve,row,{x,w}){
  const n=Math.ceil(w/.326);
  const pos=(a,r)=>[a,row.z-curve*a*a-r];
  const edge=r=>Array.from({length:n+1},(_,j)=>pos(x-w*.5+w*j/n,r));
  return {n,pos,edge};
}
function ringSegments(ring,radius){
  return ring.map(([x,z],i)=>{
    const [u,b]=ring[(i+1)%ring.length];
    const dx=u-x,dz=b-z;
    return {x,z,dx,dz,len:dx*dx+dz*dz,margin:radius**2};
  });
}

// A seated viewer can start at a doorway even without movement controls.
export function venueEntry(plan,i){
  const v=plan.venue;
  const door=v.doors[i];
  if(!door||v.estimated||v.approachOnly)return;
  const [u,b]=door.at,[a,c]=door.face;
  // A door in a tight corner may need a small shift along the leaf
  // to clear the adjoining teaching wall (LG.37).
  const offset=door.entryOffset??0,inset=door.inset??.634;
  const x=u-inset*a+offset*c,z=b-inset*c-offset*a;
  return [[x,elevation(plan,x,z,true)+1.625,z],door.look||[0,1.478,z<plan.d*.371?plan.d*.597:.691]];
}

export function venueWalk(plan){
  const {venue:v,seats}=plan;
  const radius=.242;
  const blocks=v.obstacles.slice();
  for(const {portal} of v.doors){
    if(!portal)continue;
    for(const {post,leaf} of portalSides(v,portal)){
      blocks.push(post);
      if(leaf)blocks.push(leaf);
    }
  }
  // Seat centres mark the mounts. The back roll and writing surface
  // project different distances behind and ahead of that point.
  const chair=v.seatBounds,desk=v.caseRoom||v.lab||v.seminar;
  const offset=chair?(chair.front-chair.back)*.5:desk?.222:v.fixed?.127:v.faculty?0:.081;
  const d=chair?chair.front+chair.back:desk?1.168:v.fixed?.821:.687;
  const w=chair?v.seatWidth:v.seatWidth-.019;
  for(const seat of seats){
    const {x,z,angle}=seat;
    // The back, lowered shelf or tablet and armrests all count. Use
    // the rotated footprint so the ends of a curved row stay walkable.
    const [a,b]=[Math.sin(angle),Math.cos(angle)];
    blocks.push({x:x-offset*a,z:z-offset*b,w,d,angle});
  }
  const segments=ringSegments(v.outline,radius+(v.wallDepths?.lining??.072));
  // Floor drawings end at the structural wall. Keep shoulders clear of
  // the linings and handles projecting into the occupied space.
  const trim=v.wallDepths;
  if(trim?.side)for(const wall of segments)
    if(wall.dx===0)wall.margin=(trim.side+radius)**2;
  if(trim?.door)for(const {edge} of v.doors)
    segments[edge].margin=Math.max(segments[edge].margin,(trim.door+radius)**2);
  // Recesses, windows and joinery may occupy only part of an angled
  // wall. Reserve the fitted span, keeping adjacent unlined aisles open.
  for(const {p,n,w,depth} of v.panels||[]){
    if(!depth)continue;
    const dx=w*n[1],dz=-w*n[0];
    segments.push({x:p[0]-dx/2,z:p[1]-dz/2,dx,dz,len:w*w,margin:(depth+radius)**2});
  }
  const front=trim?.front?trim.front+radius:.461;
  if(v.caseRoom)for(const row of plan.rows)for(const bank of row.blocks){
    const {edge}=caseDesk(v.curve,row,bank);
    // Include the projecting front rail and the width of the end cheeks.
    // With half a metre between the edges, the margins fill the entire top.
    segments.push(...ringSegments([...edge(.33),...edge(.82).reverse()],.27));
  }
  const bounds=blocks.map(box=>({
    ...box,c:Math.cos(box.angle||0),s:Math.sin(box.angle||0),r:Math.hypot(box.w,box.d)/2+.251
  }));
  function clear(x,z){
    if(z<front||!inRing([x,z],v.outline))return false;
    for(const p of segments){
      const u=x-p.x,b=z-p.z;
      const t=Math.min(1,Math.max(0,(u*p.dx+b*p.dz)/p.len));
      if((u-t*p.dx)**2+(b-t*p.dz)**2<p.margin)return false;
    }
    for(const box of bounds){
      const u=x-box.x,b=z-box.z;
      if(Math.abs(u)>box.r||Math.abs(b)>box.r)continue;
      const dx=Math.max(0,Math.abs(u*box.c-b*box.s)-box.w*.5);
      const dz=Math.max(0,Math.abs(u*box.s+b*box.c)-box.d*.5);
      if(dx*dx+dz*dz<radius**2)return false;
    }
    return true;
  }
  const height=(x,z)=>elevation(plan,x,z,true);
  const entry=i=>venueEntry(plan,i);
  return {entry,height,clear};
}

export function addRow(plan,at,tier,banks,aisle,{centre=0,start,steps=0}={}){
  const {venue:v,seats,rows}=plan;
  const index=rows.length;
  const origin=v.levels.at(-1).y;
  if(tier>origin){
    const n=steps||Math.ceil((tier-origin)/.211);
    for(let j=1;j<=n;j++)
      v.levels.push({start:start-(n-j)*.287,y:origin+(tier-origin)*(j/n)});
  }
  const width=banks.reduce((sum,n)=>sum+n*v.seatWidth,0)+(banks.length-1)*aisle;
  let left=centre-width/2;
  const row={z:at,tier,blocks:[],steps:[]};
  for(const [k,size] of banks.entries()){
    const w=size*v.seatWidth;
    if(size){
      row.blocks.push({x:left+w/2,w,count:size});
      for(let j=0;j<size;j++){
        const x=left+v.seatWidth*(j+.5),z=at-v.curve*x*x;
        seats.push({x,z,tier,row:index,angle:Math.atan(2*v.curve*x),shade:v.colour(index,j,seats.length)});
      }
    }
    left+=w;
    if(k<banks.length-1)row.steps.push(left+aisle/2);
    left+=aisle;
  }
  rows.push(row);
}

export function makeVenue(shape,details){
  const {w,d,outline,doors}=shape;
  const venue={outline,doors,n:shape.n,curve:0,levels:[{start:0,y:0}],obstacles:[],...details};
  return {venue,w,d,height:venue.height,seatWidth:venue.seatWidth,rows:[],seats:[]};
}

export function finishVenue(plan,item,eye,look){
  const {venue:v,seats,rows}=plan;
  if(seats.length!==item.capacity)throw new Error(item.code+' seating differs from the listed capacity');
  if(v.avRack)v.obstacles.push(v.avRack);
  if(v.lectern){
    const [x,z]=v.lectern;
    v.obstacles.push({x,z,w:v.podium?1.628:v.table?1.738:.978,d:.868});
  }
  if(v.documentCart){
    const [x,z]=v.documentCart;
    v.obstacles.push({x,z,w:.678,d:.619});
  }
  plan.stage=rows[0].z-.612;
  plan.maxTier=v.levels.at(-1).y;
  const [x,z]=eye;
  plan.camera=[[x,1.625+elevation(plan,x,z,true),z],look||[0,1.573,.745]];
  return plan;
}

export function displayCentres(item,width){
  if(item.screens===2)return [-width/2-.106,width/2+.106];
  return [item.appearance?.concurrent?1.244:item.code==='MWT7'?1.038:item.code==='MWT6'?.659:0];
}

import {bounds,inRing} from './batch.js';
import {onPlan} from '../precinct/grid.js';
import plans from './plans.json';

const enclosed=new Set(plans.filter(p=>p.b==='CWLC')
  .flatMap(p=>p.rooms.filter(room=>!room.openSpace).flatMap(room=>room.codes)));
export const hasCommonsRoom=item=>item?.b==='CWLC'&&enclosed.has(item.code);

// The visitor stays in the existing district, with furniture already
// batched by material and bay. Derive overhead occupancy from the actual
// floor triangles. This includes swivel feet, panes and the monitor stand
// without maintaining a second set of room-specific furniture positions.
const shoulder=.242;

function project(geometry,cells,nx,nz,x0,z0,step){
  const co=geometry.attributes.position.array,indices=geometry.index.array;
  const x1=x0+nx*step,z1=z0+nz*step;
  // Slice the projected triangle into strips one cell deep, retaining
  // vertical triangles too. A glass partition can be just one face.
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3;
    const ax=co[a],bx=co[b],cx=co[c];
    if(Math.max(ax,bx,cx)<x0||Math.min(ax,bx,cx)>x1)continue;
    const az=co[a+2],bz=co[b+2],cz=co[c+2];
    const lo=Math.min(az,bz,cz),hi=Math.max(az,bz,cz);
    if(hi<z0||lo>z1)continue;
    const ay=co[a+1],by=co[b+1],cy=co[c+1];
    if(Math.max(ay,by,cy)<.068||Math.min(ay,by,cy)>1.948)continue;
    const start=Math.max(0,Math.floor((lo-z0)/step)),end=Math.min(nz-1,Math.floor((hi-z0)/step));
    for(let row=start;row<=end;row++){
      const z=z0+row*step;
      let left=x1,right=x0;
      const edge=(u,v,s,t)=>{
        if(Math.max(v,t)<z||Math.min(v,t)>z+step)return;
        const d=t-v,k=d?(s-u)/d:0;
        const p=v>=z&&v<=z+step?u:u+((v<z?z:z+step)-v)*k;
        const q=t>=z&&t<=z+step?s:s+((t<z?z:z+step)-t)*k;
        left=Math.min(left,p,q);right=Math.max(right,p,q);
      };
      edge(ax,az,bx,bz);edge(bx,bz,cx,cz);edge(cx,cz,ax,az);
      const first=Math.max(0,Math.floor((left-x0)/step));
      const last=Math.min(nx-1,Math.floor((right-x0)/step));
      if(last>=first)cells.fill(1,row*nx+first,row*nx+last+1);
    }
  }
}

// Pad by a disc, including the uncertainty of two points within their
// respective grid cells. Two short passes avoid stamping a disc at every
// occupied point in dense stacks of furniture.
function clearance(cells,nx,nz,step){
  const radius=shoulder/step+Math.SQRT2,span=Math.ceil(radius);
  const distance=new Uint8Array(cells.length);
  for(let row=0;row<nz;row++){
    const start=row*nx,end=start+nx;
    let d=0;
    for(let i=start;i<end;i++)distance[i]=d=cells[i]?0:Math.min(span,d+1);
    d=0;
    for(let i=end-1;i>=start;i--)distance[i]=d=Math.min(distance[i],d+1);
  }
  const free=new Uint8Array(cells.length);
  for(let i=nx*span;i<cells.length-nx*span;i++){
    if(distance[i]<radius)continue;
    let j=1;
    while(j<span){
      const x=Math.min(distance[i+j*nx],distance[i-j*nx]);
      if(x*x+j*j<radius*radius)break;
      j++;
    }
    if(j===span)free[i]=1;
  }
  return free;
}

// Label each connected patch. A partition or two rows of chairs may
// split a room in half, with useful aisles on either side.
function aisles(free,nx){
  const queue=new Int32Array(free.length),parts=[];
  let count=0;
  for(let i=0;i<free.length;i++){
    if(!free[i])continue;
    const start=count;
    queue[count++]=i;free[i]=0;
    for(let j=start;j<count;j++){
      const k=queue[j];
      for(const q of [k-1,k+1,k-nx,k+nx]){
        if(!free[q])continue;
        queue[count++]=q;free[q]=0;
      }
    }
    parts.push(queue.subarray(start,count));
  }
  return parts.sort((a,b)=>b.length-a.length);
}

export function commonsWalk(p,room,meshes,eye,target){
  // The strip behind study chairs can be only a few centimetres wider
  // than the visitor. Keep the larger teaching rooms on a coarser grid.
  const step=room.layout==='study'?.0125:.025;
  const {x0:x,y0:z,w,d}=bounds(room.outline);
  const pad=Math.ceil(shoulder/step+Math.SQRT2),xmin=x-pad*step,zmin=z-pad*step;
  const nx=Math.ceil(w/step)+2*pad,nz=Math.ceil(d/step)+2*pad;
  const point=i=>[xmin+step*(i%nx+.5),zmin+step*(Math.floor(i/nx)+.5)];
  const cells=new Uint8Array(nx*nz);
  for(let i=0;i<cells.length;i++)if(!inRing(point(i),room.outline))cells[i]=1;
  for(const g of meshes)project(g,cells,nx,nz,xmin,zmin,step);
  const free=clearance(cells,nx,nz,step);
  function open(a,b){
    const i=Math.floor((a-xmin)/step),j=Math.floor((b-zmin)/step);
    return i>=0&&i<nx&&j>=0&&j<nz&&free[j*nx+i]===1;
  }
  // Prefer the photographed angle with space for a first step. Ignore
  // pockets smaller than a seat and its legroom, except in the studio
  // where the largest space between tripods is under half a square metre.
  const parts=aisles(free,nx);
  let best=Infinity,spawn,selected;
  for(const part of parts){
    if(part!==parts[0]&&part.length*step*step<.56)break;
    for(const i of part)free[i]=1;
    for(const i of part){
      const [a,b]=point(i);
      let cost=Math.hypot(a-eye[0],b-eye[1]);
      if(cost>=best)continue;
      const u=target[0]-a,v=target[1]-b,len=Math.hypot(u,v);
      for(let j=1;j<=Math.round(.375/step);j++){
        const t=j*step;
        if(!len||!open(a+t*u/len,b+t*v/len)){cost+=1-t;break}
      }
      if(cost<best){spawn=[a,b];best=cost;selected=part}
    }
    for(const i of part)free[i]=0;
  }
  if(!selected)return;
  for(const i of selected)free[i]=1;
  function clear(e,s){
    const [east,north]=onPlan(e,s);
    return open(east-p.gridOrigin[0],p.gridOrigin[1]-north);
  }
  return {spawn,clear,height:()=>p.streetHeight+.015,entry:()=>undefined};
}

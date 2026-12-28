// HKU Estates, Podium on Level 3, and the Faculty of Law's west elevation.
// The packed survey already supplies each tower's openings, stepped returns,
// sun shelves and end walls. The separate library screens put a second,
// differently spaced opaque wall with random blinds in front of those windows.
import {BoxGeometry,Color,InstancedMesh,Matrix4,MeshStandardMaterial} from 'three';
import {onPlan} from './grid.js';
import {panes} from './glassShader.js';

const datum={CRT:140.2,CJT:145.15,CCT:139.6}; // scripts/models/specs.py, tower()
export function redundantCentennialScreen({place}){
  return place==='CRT:fins'||place==='CJT:fins'||place==='CCT:fins';
}

// Faces in geometry.js have independent vertices. Keep the original indices,
// UVs and all triangles at the ends of clipped bays. Use the actual edge for
// the frame axis, including on the curved west wall of Cheng Yu Tung Tower.
function rectangles(g,visit){
  const {position:p,normal:n}=g.attributes,ix=g.index.array;
  for(let j=0;j<ix.length;){
    const k=ix[j],quad=ix[j+3]===k;
    j+=quad?6:3;
    if(!quad||Math.abs(n.getY(k))>.025)continue;
    const a=Math.abs(p.getY(k+1)-p.getY(k))<.002?k+1:k+3;
    if(Math.abs(p.getY(a)-p.getY(k))>.002)continue;
    const dx=p.getX(a)-p.getX(k),dz=p.getZ(a)-p.getZ(k),w=Math.hypot(dx,dz);
    if(w<.3)continue;
    const scale=(dx*n.getZ(k)-dz*n.getX(k)>0?1:-1)/w;
    const low=Math.min(p.getY(k),p.getY(k+2)),high=Math.max(p.getY(k),p.getY(k+2));
    visit({k,w,low,high,h:high-low,u:dx*scale,v:dz*scale,
      x:(p.getX(k)+p.getX(k+2))/2,z:(p.getZ(k)+p.getZ(k+2))/2});
  }
}

// On the two long elevations the original generic tray cuts straight through
// the vision glass. Seat its thin edge within the measured projecting shelf.
function shelves(g,top){
  const p=g.attributes.position;
  for(let k=0;k<p.count;k++){
    const y=p.getY(k),d=top-y;
    if(d<1.89||d>27)continue;
    const level=d-4*Math.round((d-1.96)/4);
    if(Math.abs(level-1.9)<.003||Math.abs(level-2.02)<.003)p.setY(k,y+.37);
  }
  p.needsUpdate=true;
}

// Each horizontal blade is packed as a front, upper and lower returns and
// two ends (engine.Wall.box). Lift the blade off its back and slope its nose.
// Only transform complete five-face runs, never clipped openings or LODs.
function blades(g,top,put){
  const {position:p,normal:n}=g.attributes;
  rectangles(g,f=>{
    const {k,w,high,h,x,z,u,v}=f;
    if(w<2||Math.abs(h-.1)>.002||k+20>p.count)return;
    const d=top-high-.05,band=d-4*Math.round((d-.55)/4);
    if(band<-.004||band>1.104||Math.abs(band/.22-Math.round(band/.22))>.01)return;
    if(n.getY(k+4)<.98||n.getY(k+8)>-.98)return;
    for(let a=k;a<k+20;a++){
      const depth=(p.getZ(a)-z)*u-(p.getX(a)-x)*v;
      if(Math.abs(p.getY(a)-high+.05)>.051||depth<-.123||depth>.003)return;
    }
    for(let a=k;a<k+20;a++){
      const depth=(p.getZ(a)-z)*u-(p.getX(a)-x)*v;
      p.setXYZ(a,p.getX(a)-v*.176,high-.05+(p.getY(a)-high+.05)*.65-(depth+.06)*.22,p.getZ(a)+u*.176);
      if(Math.abs(n.getY(a))>.98){
        const t=n.getY(a)/Math.hypot(1,.22);
        n.setXYZ(a,-v*.22*t,t,u*.22*t);
      }
    }
    if(band>.01)return;
    const bays=Math.max(1,Math.round(w/2.98));
    for(let i=0;i<=bays;i++)put(f,(w-.068)*(i/bays-.5),high-.605,.043,1.294,.366,.057,0x687278);
  });
  p.needsUpdate=n.needsUpdate=true;
}

function glazing(mesh,top,put){
  // The stock procedurally shaded blinds repeat every 3.15 m. The survey
  // has 4 m storeys and already supplies different colours for each pane.
  // A deferred tower can share an already lit far material. Always start
  // with the unwrapped pane shader, then let the world light this clone.
  const glass=mesh.material.clone();
  glass.onBeforeCompile=shader=>panes(shader,false);
  glass.customProgramCacheKey=()=>'centennial-survey-glass';
  mesh.material=glass;
  const uprights=[];
  rectangles(mesh.geometry,f=>{
    if(Math.abs(f.h-2.32)>.006||f.w>2.25||f.low<99)return;
    const d=top-f.low-3.55;
    if(Math.abs(d-4*Math.round(d/4))>.008)return;
    // The transom is about 3 m above the foot of the frit band.
    put(f,0,f.low+1.35,f.w,.048,.155,.073,0x849496);
    if(mesh.userData.place!=='CCT')return;
    const [e,n]=onPlan(f.x,f.z);
    if(e>-391.4||n< -7.3||n>13||f.v<.4)return;
    for(const s of [-f.w/2,f.w/2]){
      const x=f.x+s*f.u,z=f.z+s*f.v;
      const post=uprights.find(q=>Math.hypot(q.x-x,q.z-z)<.15);
      if(post){post.low=Math.min(post.low,f.low);post.high=Math.max(post.high,f.high)}
      else uprights.push({...f,x,z});
    }
  });
  // The curved Law front has silver lower framing and taller clay blades
  // above. Keep the upper crown, stair slots and curved returns open.
  for(const f of uprights){
    const start=Math.max(f.low-.08,100.31),end=Math.min(f.high+1.39,139.76);
    const split=Math.min(end,Math.max(start,120));
    if(split>start)put(f,0,(start+split)/2,.078,split-start,.204,.102,0xadbabd);
    if(end>split)put(f,0,(split+end)/2,.141,end-split,.624,.312,0xad654d);
  }
}

function bridge(g,put){
  // Long faces only. Leave both returns, glass, walk surface, lamps and
  // underside joints intact. The two clay fascias have a recessed panel grid.
  rectangles(g,f=>{
    if(Math.abs(f.w-30.331)>.035||f.h<.95||f.h>1.35)return;
    const [e]=onPlan(f.x,f.z);
    if(Math.abs(e+298.38)>.012&&Math.abs(e+288.21)>.012)return;
    const rows=Math.round(f.h/.194),cols=Math.round(f.w/.69);
    for(let i=1;i<cols;i++)put(f,f.w*(i/cols-.5),f.low+f.h/2,.013,f.h,.012,.004,0x754a36);
    for(let i=1;i<rows;i++)put(f,0,f.low+f.h*i/rows,f.w,.011,.009,.007,0x784e39);
    put(f,0,f.low+.017,f.w,.034,.095,.038,0x684136);
  });
}

export function fitCentennialExterior(mesh,place=mesh.userData.place){
  const top=datum[place],m=mesh.material.name;
  if(mesh.userData.noTrace||(!top&&place!=='CPD:bridge'))return;
  const instances=[];
  function put({x,z,u,v},s,y,w,h,d,depth,tint){
    instances.push([new Matrix4().set(u*w,0,-v*d,x+u*s-v*depth,
      0,h,0,y,v*w,0,u*d,z+v*s+u*depth,0,0,0,1),tint]);
  }
  if(place==='CPD:bridge'){
    if(m==='clad')bridge(mesh.geometry,put);
  }else if(m==='glazing')glazing(mesh,top,put);
  else if(place!=='CCT'&&m==='clad')shelves(mesh.geometry,top);
  else if(place!=='CCT'&&m==='brushed')blades(mesh.geometry,top,put);
  if(!instances.length)return;
  const parts=new InstancedMesh(new BoxGeometry(),new MeshStandardMaterial({roughness:.56,metalness:.13}),instances.length);
  const colour=new Color();
  instances.forEach(([matrix,tint],i)=>{parts.setMatrixAt(i,matrix);parts.setColorAt(i,colour.setHex(tint))});
  parts.name='Centennial · '+place+' · '+m;
  Object.assign(parts.userData,{place:mesh.userData.place,noTrace:true,decoration:true});
  parts.castShadow=parts.receiveShadow=true;parts.raycast=()=>{};
  mesh.add(parts); // follows this specific wall through every LOD transition
}

import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {gpuGeometry} from './renderer/residency.js';
import {chunk} from './assets.js';
import {bedLeaf} from './precinct/planting.js';
import {leafPage} from './precinct/trees.js';
import {buildGeometry,propMaterial,getProps} from './precinct/props.js';

// Street lamps, hydrants, fences, low walls and shrubs, each standing where
// the Lands Department survey places it.
const CELL=48;
const paint=(g,hex)=>{
  const c=new T.Color(hex),n=g.attributes.position.count,a=new Float32Array(n*3);
  for(let i=0;i<n;i++)c.toArray(a,i*3);
  g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g.index?g.toNonIndexed():g;
};
const pipe=(r0,r1,h,x,y,z,hex,sides=8)=>paint(new T.CylinderGeometry(r1,r0,h,sides).translate(x,y+h/2,z),hex);
const block=(w,h,d,x,y,z,hex)=>paint(new T.BoxGeometry(w,h,d).translate(x,y+h/2,z),hex);
function roadLamp(){
  const steel=0x9a9fa1,arm=paint(new T.CylinderGeometry(.035,.045,1.9,6).rotateZ(-Math.PI/2+.12).translate(.92,8.9,0),steel);
  return mergeGeometries([pipe(.14,.13,.9,0,0,0,0x84898b),pipe(.085,.05,8,0,.85,0,steel),arm,
    block(.62,.09,.24,2.05,8.96,0,0x6f7578),block(.46,.02,.18,2.05,8.94,0,0xf1ecd8)]);
}
function pathLamp(){
  const green=0x1d3a2e;
  return mergeGeometries([pipe(.11,.09,.45,0,0,0,green),pipe(.05,.04,3,0,.4,0,green),pipe(.07,.13,.1,0,3.38,0,green),
    pipe(.11,.15,.34,0,3.48,0,0xece6d2),pipe(.2,.02,.17,0,3.82,0,green)]);
}
function hydrant(){
  // Hong Kong's street hydrants: fresh water red, salt water yellow.
  return mergeGeometries([pipe(.13,.13,.06,0,0,0,0xffffff,10),pipe(.09,.085,.62,0,.05,0,0xffffff,10),pipe(.12,.12,.05,0,.64,0,0xffffff,10),
    pipe(.095,.03,.12,0,.69,0,0xffffff,10),paint(new T.CylinderGeometry(.055,.055,.34,8).rotateZ(Math.PI/2).translate(0,.5,0),0xffffff)]);
}
// Straight pieces between surveyed points, following the ground.
function segments(lines,visit){
  for(const line of lines)for(let i=0;i<line.length-1;i++){
    const [ax,an,az]=line[i],[bx,bn,bz]=line[i+1],l=Math.hypot(bx-ax,bn-an);
    if(l<.2)continue;
    visit(l,i===line.length-2,ax,an,az,bz-az,(bx-ax)/l,(bn-an)/l);
  }
}
function runs(lines,make){
  const parts=[];
  segments(lines,(l,last,ax,an,az,rise,c,s)=>{
    const bars=[];
    make(l,last,(...args)=>bars.push(block(...args)));
    const shape=mergeGeometries(bars),p=shape.attributes.position;
    const nm=shape.attributes.normal;
    for(let k=0;k<p.count;k++){
      const x=p.getX(k),y=p.getY(k),z=p.getZ(k),nx=nm.getX(k),nz=nm.getZ(k);
      p.setXYZ(k,ax+c*x+s*z,az+rise*x/l+y,-(an+s*x-c*z));nm.setXYZ(k,c*nx+s*nz,nm.getY(k),-s*nx+c*nz);
    }
    parts.push(shape);
  });
  return parts.length?mergeGeometries(parts):null;
}
function railing(l,last,bar){
  const green=0x2c4a3b;
  bar(l,.05,.05,l/2,1.06,0,green);
  bar(l,.035,.035,l/2,.12,0,green);
  bar(.06,1.12,.06,0,0,0,green);
  if(last)bar(.06,1.12,.06,l,0,0,green);
  for(let k=1,n=Math.round(l/.19);k<n;k++)bar(.018,.94,.018,l*k/n,.13,0,green);
}
function lowWall(l,last,bar){
  bar(l+.02,1.15,.2,l/2,-.35,0,0xa9a496);
  bar(l+.04,.07,.3,l/2,.8,0,0xc3beb0);
}

// Write directly into one indexed mesh. The survey has thousands of bars,
// so collecting and merging a geometry per bar spikes memory on phones.
function indexedRuns(lines,make){
  let count=0;
  segments(lines,(l,last)=>make(l,last,()=>count++));
  if(!count)return null;
  const unit=new T.BoxGeometry(),{position,normal}=unit.attributes;
  const vertices=position.count*count;
  const p=new Float32Array(vertices*3),n=new Float32Array(p.length),rgb=new Float32Array(p.length);
  const ix=vertices>65535?new Uint32Array(count*unit.index.count):new Uint16Array(count*unit.index.count);
  const tint=new T.Color(),f=Math.fround;
  let vertex=0,index=0;
  segments(lines,(l,last,ax,an,az,rise,c,s)=>{
    make(l,last,(w,h,d,tx,ty,tz,hex)=>{
      tint.setHex(hex);
      for(const i of unit.index.array)ix[index++]=vertex+i;
      for(let i=0;i<position.count;i++){
        // Match BoxGeometry's Float32 rounding before and after translation.
        const x=f(f(position.getX(i)*w)+tx),y=f(f(position.getY(i)*h)+(ty+h/2)),z=f(f(position.getZ(i)*d)+tz);
        const nx=normal.getX(i),nz=normal.getZ(i),j=3*vertex++;
        p[j]=ax+c*x+s*z;p[j+1]=az+rise*x/l+y;p[j+2]=-(an+s*x-c*z);
        n[j]=c*nx+s*nz;n[j+1]=normal.getY(i);n[j+2]=-s*nx+c*nz;
        tint.toArray(rgb,j);
      }
    });
  });
  const g=new T.BufferGeometry();
  g.setIndex(new T.BufferAttribute(ix,1));
  for(const [key,a] of [['position',p],['normal',n],['color',rgb]])g.setAttribute(key,new T.BufferAttribute(a,3));
  return g;
}
function shrub(seed,cards,leaf){
  let s=seed;const rand=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  const p=[],n=[],uv=[],c=[],ix=[];
  for(let i=0;i<cards;i++){
    const up=.06+.94*Math.pow(rand(),.8),turn=rand()*Math.PI*2,flat=Math.sqrt(1-up*up*.82)*(.62+.38*rand());
    const at=new T.Vector3(Math.cos(turn)*flat*.62,up*.82,Math.sin(turn)*flat*.62),size=.63+.32*rand();
    const q=new T.Quaternion().setFromEuler(new T.Euler((rand()-.3)*1.5,rand()*6.283,(rand()-.5)*.9)),k=p.length/3;
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      const w=new T.Vector3((u-.5)*size,(v-.35)*size,0).applyQuaternion(q).add(at);w.y=Math.max(.01,w.y);p.push(w.x,w.y,w.z);
      const out=w.clone().multiplyScalar(.9);out.y+=.35;out.normalize();n.push(out.x,out.y,out.z);uv.push(u,v);
      const shade=(.12+.98*Math.min(1,w.y*.8+Math.hypot(w.x,w.z)*.42)**1.5)*(.86+.28*(i*7%cards)/cards);c.push(shade,shade,shade);
    }
    ix.push(k,k+1,k+2,k,k+2,k+3);
  }
  const g=new T.BufferGeometry();
  leafPage(uv,bedLeaf[leaf].page);
  for(let i=0;i<c.length;i++)c[i]*=bedLeaf[leaf].gain[i%3];
  for(const [name,a,k] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',c,3]])g.setAttribute(name,new T.Float32BufferAttribute(a,k));
  g.setIndex(ix);return g;
}
export async function details(specimens,streaming=false){
  const versions=JSON.parse(document.documentElement?.dataset?.structures||'{}'),[data,{bedding:leaf}]=await Promise.all([chunk('details',versions.details),specimens]);
  const group=new T.Group();group.name='Street details';
  const owned=[],cells=[];
  const metal=new T.MeshLambertMaterial({vertexColors:true});
  owned.push(metal);
  const dummy=new T.Object3D(),tint=new T.Color();
  function place(shape,material,sites,put,reach,shadow){
    owned.push(shape);
    // One batch for each patch of ground, so that far ones cost nothing.
    const by=new Map();
    for(const s of sites){const k=Math.floor(s[0]/CELL)+':'+Math.floor(s[1]/CELL);by.has(k)?by.get(k).push(s):by.set(k,[s])}
    for(const list of by.values()){
      const o=new T.InstancedMesh(shape,material,list.length);
      list.forEach((s,i)=>{dummy.rotation.set(0,0,0);dummy.scale.setScalar(1);put(s,dummy,tint.set(0xffffff));dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);o.setColorAt(i,tint)});
      o.computeBoundingSphere();o.castShadow=shadow;o.receiveShadow=true;o.raycast=()=>{};o.userData={noTrace:true,decoration:true};
      group.add(o);owned.push(o);cells.push([o,reach]);
    }
  }
  const stand=(s,o)=>{o.position.set(s[0],s[2],-s[1]);o.rotation.y=s[3]};
  const pd=getProps();
  const makeLod=(name,sites,put,nearR,farR,shadow,loC,hiC)=>{
    const desc=pd?.data?.models?.[name];
    if(!desc||!sites.length)return false;
    const gHi=buildGeometry(pd.raw,desc.slice(0,4)),gLo=buildGeometry(pd.raw,desc.slice(4,8));
    const mat=propMaterial();
    owned.push(gHi,gLo,mat);
    const by=new Map();
    for(const s of sites){const k=Math.floor(s[0]/CELL)+':'+Math.floor(s[1]/CELL);by.has(k)?by.get(k).push(s):by.set(k,[s])}
    // Street lighting is constant across cells. Give the shared LOD pair
    // enough light samples for the largest draw, keeping per-cell transforms.
    const share=streaming||by.size===1;
    function lighting(size){
      const loArr=new Float32Array(size*3),hiArr=new Float32Array(size*3);
      for(let i=0;i<size;i++){
        loArr[i*3]=loC[0];loArr[i*3+1]=loC[1];loArr[i*3+2]=loC[2];
        hiArr[i*3]=hiC[0];hiArr[i*3+1]=hiC[1];hiArr[i*3+2]=hiC[2];
      }
      return [new T.InstancedBufferAttribute(loArr,3),new T.InstancedBufferAttribute(hiArr,3)];
    }
    const lights=share&&lighting(Math.max(...Array.from(by.values(),list=>list.length)));
    for(const list of by.values()){
      const [loAttr,hiAttr]=lights||lighting(list.length);
      const mk=geo=>{
        const o=new T.InstancedMesh(geo,mat,list.length);
        list.forEach((s,i)=>{dummy.rotation.set(0,0,0);dummy.scale.setScalar(1);put(s,dummy,tint.set(0xffffff));dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);o.setColorAt(i,tint)});
        o.geometry.setAttribute('aLightLo',loAttr);o.geometry.setAttribute('aLightHi',hiAttr);
        o.computeBoundingSphere();o.castShadow=shadow;o.receiveShadow=true;o.raycast=()=>{};o.userData={noTrace:true,decoration:true};
        group.add(o);owned.push(o);return o;
      };
      const gh=share?gHi:gHi.clone(),gl=share?gLo:gLo.clone();
      if(!share)owned.push(gh,gl);
      const hiM=mk(gh),loM=mk(gl);loM.visible=false;
      cells.push([hiM,nearR,0],[loM,farR,nearR]);
    }
    return true;
  };
  const streetLo=[.24,.24,.24],streetHi=[.33,.33,.33];
  if(!makeLod('roadLamp',data.lamps.filter(l=>l[4]),stand,58,520,true,streetLo,streetHi))place(roadLamp(),metal,data.lamps.filter(l=>l[4]),stand,520,true);
  if(!makeLod('pathLamp',data.lamps.filter(l=>!l[4]),stand,44,260,true,streetLo,streetHi))place(pathLamp(),metal,data.lamps.filter(l=>!l[4]),stand,260,true);
  if(!makeLod('hydrant',data.hydrants,(s,o,c)=>{o.position.set(s[0],s[2],-s[1]);c.set(s[3]?0xc9a21c:0xb01f1a)},36,140,false,streetLo,streetHi))place(hydrant(),metal,data.hydrants,(s,o,c)=>{o.position.set(s[0],s[2],-s[1]);c.set(s[3]?0xc9a21c:0xb01f1a)},140,false);
  for(const [lines,make] of [[data.fences,railing],[data.walls,lowWall]]){
    const g=streaming?indexedRuns(lines,make):runs(lines,make);if(!g)continue;
    const o=new T.Mesh(g,metal);o.castShadow=o.receiveShadow=true;o.raycast=()=>{};o.userData={noTrace:true,decoration:true};group.add(o);owned.push(g);
    if(streaming)gpuGeometry(o);
  }
  const plants=Array.from({length:data.shrubs.length/5},(_,i)=>data.shrubs.slice(i*5,i*5+5));
  const hues=[[.232,.35,.235],[.222,.36,.245],[.25,.28,.215],[.215,.36,.255]];
  for(const kind of [0,1,2,3])place(shrub(1920+kind*77,34,['azalea','laurel','fig','laurel'][kind]),leaf,plants.filter(p=>p[4]===kind),(s,o,c)=>{
    const r=(s[0]*12.9898+s[1]*78.233)%1,t=Math.abs(r);
    o.position.set(s[0],s[2]-.04,-s[1]);o.rotation.y=t*6.283;o.scale.set(s[3]*(1.05+.3*t),s[3]*(.8+.4*((t*7)%1)),s[3]*1.15);
    const h=hues[kind];c.setHSL(h[0]+(t-.5)*.03,h[1],h[2]*(.86+.26*((t*13)%1)),T.SRGBColorSpace).multiplyScalar(2.1);
  },190,false);
  group.userData.update=camera=>{
    const lens=camera.fov/50;
    for(const [o,reach,minR=0] of cells){const d=camera.position.distanceTo(o.boundingSphere.center)-o.boundingSphere.radius;o.visible=d>=minR/lens&&d<reach/lens}
  };
  group.userData.release=()=>{group.removeFromParent();for(const o of owned)o.dispose?.()};
  return group;
}

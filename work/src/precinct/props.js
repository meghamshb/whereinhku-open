import * as T from 'three';
import {chunk,inflate} from '../assets.js';

// Campus outdoor props modelled in Blender (studio/props/models.py) and
// packed into scenes/props.js. Each model has a detailed near mesh (LOD 1)
// and a lighter far mesh (LOD 0), drawn with instancing in spatial cells.
const CELL=32,NEAR_REACH=26,FAR_REACH=230;
const srgbByte=Uint16Array.from({length:256},(_,i)=>{
  const s=i/255;return Math.round(65535*(s<=.04045?s/12.92:((s+.055)/1.055)**2.4));
});

function buildGeometry(raw,[o,nv,ni,top]){
  let at=o;
  const i16=(size,scale)=>{
    const src=new Int16Array(raw,at,nv*size),out=new Float32Array(nv*size);
    at+=src.byteLength;
    for(let i=0;i<size;i++)for(let p=0;p<nv;p++)out[p*size+i]=src[i*nv+p]*scale;
    return new T.BufferAttribute(out,size);
  };
  const pos=i16(3,top/32767),uv=i16(2,1/2000);
  const ix=new Uint16Array(raw,at,ni).slice();at+=ni*2;
  const i8=(size)=>{
    const src=new Int8Array(raw,at,nv*size),out=new Float32Array(nv*size);
    at+=src.byteLength;
    for(let i=0;i<size;i++)for(let p=0;p<nv;p++)out[p*size+i]=src[i*nv+p]/127;
    return new T.BufferAttribute(out,size);
  };
  const norm=i8(3);
  const u8c=(size)=>{
    const src=new Uint8Array(raw,at,nv*size),out=new Uint16Array(nv*size);
    at+=src.byteLength;
    for(let i=0;i<size;i++)for(let p=0;p<nv;p++)out[p*size+i]=srgbByte[src[i*nv+p]];
    return new T.BufferAttribute(out,size,true);
  };
  const u8n=(size)=>{
    const src=new Uint8Array(raw,at,nv*size),out=new Uint8Array(nv*size);
    at+=src.byteLength;
    for(let i=0;i<size;i++)for(let p=0;p<nv;p++)out[p*size+i]=src[i*nv+p];
    return new T.BufferAttribute(out,size,true);
  };
  const col=u8c(3),attr=u8n(4);
  const g=new T.BufferGeometry();
  g.setAttribute('position',pos);
  g.setAttribute('normal',norm);
  g.setAttribute('uv',uv);
  g.setAttribute('aColor',col);
  g.setAttribute('aAttr',attr);
  g.setIndex(new T.BufferAttribute(ix,1));
  g.computeBoundingSphere();
  return g;
}

function propMaterial(grounded=true){
  const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.55,metalness:0,side:T.DoubleSide});
  m.name='Campus props';
  m.customProgramCacheKey=()=>'hku-props-v2'+grounded;
  m.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>',`#include <common>
attribute vec3 aColor;
attribute vec4 aAttr;
attribute vec3 aLightLo;
attribute vec3 aLightHi;
varying vec3 vPropCol;
varying vec4 vPropAttr;
varying vec2 vPropUv;
varying vec3 vPropWorldN;
varying vec3 vPropLo;
varying vec3 vPropHi;
varying vec3 vPropDye;
varying vec3 vPropAt;`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
vPropCol=aColor;
vPropAt=position;
vPropAttr=aAttr;
vPropUv=uv;
vPropLo=aLightLo;
vPropHi=aLightHi;
#ifdef USE_INSTANCING_COLOR
  vPropDye=instanceColor;
#else
  vPropDye=vec3(1.);
#endif
vec3 pwn=objectNormal;
#ifdef USE_INSTANCING
  pwn=mat3(instanceMatrix)*pwn;
#endif
vPropWorldN=normalize(mat3(modelMatrix)*pwn);`);
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>',`#include <common>
varying vec3 vPropCol;
varying vec4 vPropAttr;
varying vec2 vPropUv;
varying vec3 vPropWorldN;
varying vec3 vPropLo;
varying vec3 vPropHi;
varying vec3 vPropDye;
varying vec3 vPropAt;
float pNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  float a=dot(i,vec3(1.,57.,113.));
  vec4 h=vec4(a,a+1.,a+57.,a+58.);
  vec4 u=fract(sin(h)*43758.5453),v=fract(sin(h+113.)*43758.5453);
  vec4 w=mix(u,v,f.z);vec2 t=mix(w.xz,w.yw,f.x);return mix(t.x,t.y,f.y);}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
float pKind=floor(vPropAttr.x*12.75+.5);
vec3 pBase=mix(vPropCol,vPropDye,vPropAttr.w);
float pGrain=0.;
if(pKind>.5&&pKind<1.5){
  float f1=sin(vPropUv.y*58.+sin(vPropUv.x*4.2)*1.6);
  float f2=sin(vPropUv.y*155.+vPropUv.x*1.7);
  pGrain=f1*.1+f2*.05;
  pBase*=1.+pGrain;
  float pAge=smoothstep(.42,.72,pNoise(vPropAt*vec3(2.6,11.,7.)));
  pBase=mix(pBase,vec3(dot(pBase,vec3(.3,.6,.1)))*vec3(1.05,1.,.92),pAge*.45);
  pBase*=1.-.18*smoothstep(.62,.8,pNoise(vPropAt*19.+31.));
}
float pWorn=vPropAttr.z;
if(pWorn>.01){
  float pChip=smoothstep(.35,.75,pNoise(vPropAt*31.));
  pBase=mix(pBase,mix(pBase*1.5+.03,vec3(.46,.44,.4),.3),pWorn*(.3+.6*pChip));
}
float pN=pNoise(vPropAt*9.)*.65+pNoise(vPropAt*47.)*.35;
pBase*=.9+.2*pN;
${grounded?`float pFoot=1.-smoothstep(.02,.2+.16*pNoise(vPropAt*13.),vPropAt.y);
pBase=mix(pBase,pBase*.5+vec3(.018,.014,.008),pFoot*.8);`:''}
diffuseColor.rgb=pBase;`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
float pKR=floor(vPropAttr.x*12.75+.5);
if(pKR<.5)roughnessFactor=.44;
else if(pKR<1.5)roughnessFactor=.68-pGrain*.4;
else if(pKR<2.5)roughnessFactor=.28;
else if(pKR<3.5)roughnessFactor=.52;
else if(pKR<4.5)roughnessFactor=.42;
else if(pKR<5.5)roughnessFactor=.88;
else if(pKR<6.5)roughnessFactor=.82;
else if(pKR<7.5)roughnessFactor=.3;
else if(pKR<8.5)roughnessFactor=.86;
else roughnessFactor=.12;
roughnessFactor=clamp(roughnessFactor-vPropAttr.z*.18+(pNoise(vPropAt*6.)-.5)*.22,.08,.96);`)
      .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
float pKM=floor(vPropAttr.x*12.75+.5);
metalnessFactor=(pKM>1.5&&pKM<2.5)?.42:(pKM>2.5&&pKM<3.5)?.1:(pKM>8.5)?.15:0.;`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
float pKE=floor(vPropAttr.x*12.75+.5);
if(pKE>6.5&&pKE<7.5)totalEmissiveRadiance+=vPropCol*.72;`)
      .replace('#include <aomap_fragment>',`#include <aomap_fragment>
float pUp=smoothstep(-.3,.7,normalize(vPropWorldN).y);
vec3 pFill=mix(vPropLo,vPropHi,pUp)*3.*mix(.28,1.,vPropAttr.y);
reflectedLight.indirectDiffuse*=pFill;`);
  };
  return m;
}

// A soft dark patch where an object meets the ground.
function contactMaterial(opacity){
  const N=64,data=new Uint8Array(N*N*4);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const u=Math.max(Math.abs((x+.5)/N*2-1)-.35,0)/.65,v=Math.max(Math.abs((y+.5)/N*2-1)-.35,0)/.65,t=Math.min(Math.hypot(u,v),1);
    data.set([0,Math.round(255*Math.sqrt(1-t*t*(3-2*t))),0,255],(y*N+x)*4);
  }
  const map=new T.DataTexture(data,N,N);map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
  return new T.MeshBasicMaterial({color:0x000000,alphaMap:map,opacity,transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-60});
}
const WALL=/^(ac|board|case|directoryBoard|notePost|frame|pushPin)/,ROUND=/^(parasol|streetlamp|roadLamp|pathLamp|lantern|bollard|hydrant|drumBin|tubeBin|noteBase|bistro|pebble)/,OPEN=/^(picnic|bench|benchFlat|gardenSeat|terraceTable|cafe|bistro|ironSeat|redTable|parasol)/;

export {buildGeometry,propMaterial};
let loadedProps=null;
export const getProps=()=>loadedProps;

export async function campusProps(version){
  const data=await chunk('props',version).catch(()=>null);
  if(!data)return null;
  const raw=await inflate(data.raw);
  loadedProps={data,raw};
  const material=propMaterial(),wallMaterial=propMaterial(false),openShadow=contactMaterial(.6),solidShadow=contactMaterial(.75),plane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  const group=new T.Group();group.name='Campus · props';
  const owned=[material,wallMaterial,openShadow,solidShadow,plane],pairs=[],geos=new Map();

  const cutMap=new Map();
  for(const [k,runs] of Object.entries(data.cut||{})){
    const nv=runs[0],mask=new Uint8Array(nv);
    let pos=0;
    for(let i=1;i<runs.length;i+=2){pos+=runs[i];const len=runs[i+1];mask.fill(1,pos,pos+len);pos+=len}
    cutMap.set(+k,mask);
  }
  const drops=(data.drop||[]).map(p=>new T.Vector3(...p));

  const dummy=new T.Object3D(),tint=new T.Color(),shadows=[];
  for(const [name,list] of Object.entries(data.sites||{})){
    const desc=data.models[name];
    if(!desc||!list.length)continue;
    const gHi=buildGeometry(raw,desc.slice(0,4)),gLo=buildGeometry(raw,desc.slice(4,8));
    geos.set(name,[gHi,gLo]);owned.push(gHi,gLo);
    gHi.computeBoundingBox();
    const box=gHi.boundingBox,ground=Math.abs(box.min.y)<.04&&!WALL.test(name);
    // Split large sets (like wall ACs) into spatial cells so far cells cull cleanly.
    const byCell=new Map();
    if(list.length>12){
      for(const s of list){
        const key=Math.floor(s[0]/CELL)+':'+Math.floor(s[2]/CELL);
        if(!byCell.has(key))byCell.set(key,[]);
        byCell.get(key).push(s);
      }
    }else byCell.set('all',list);
    for(const rows of byCell.values()){
      const loArr=new Float32Array(rows.length*3),hiArr=new Float32Array(rows.length*3);
      rows.forEach((s,i)=>{
        loArr[i*3]=s[8]/255;loArr[i*3+1]=s[9]/255;loArr[i*3+2]=s[10]/255;
        hiArr[i*3]=s[11]/255;hiArr[i*3+1]=s[12]/255;hiArr[i*3+2]=s[13]/255;
      });
      const loAttr=new T.InstancedBufferAttribute(loArr,3),hiAttr=new T.InstancedBufferAttribute(hiArr,3);
      const mk=(geo,hi)=>{
        const m=new T.InstancedMesh(geo,ground?material:wallMaterial,rows.length);
        rows.forEach((s,i)=>{
          dummy.position.set(s[0],s[1],s[2]);
          dummy.rotation.set(0,s[3],0);
          dummy.scale.set(s[4],s[5],s[6]);
          dummy.updateMatrix();
          m.setMatrixAt(i,dummy.matrix);
          m.setColorAt(i,tint.setHex(s[7]));
        });
        m.geometry.setAttribute('aLightLo',loAttr);
        m.geometry.setAttribute('aLightHi',hiAttr);
        m.computeBoundingSphere();
        m.castShadow=hi||name.startsWith('streetlamp')||name==='parasol'||name==='pathLamp';
        m.receiveShadow=true;
        m.raycast=()=>{};
        m.userData={district:true,decoration:true,noTrace:true};
        group.add(m);owned.push(m);
        return m;
      };
      // Clone geometry attributes per cell only when splitting multiple cells.
      const hiM=mk(byCell.size>1?gHi.clone():gHi,true);
      const loM=mk(byCell.size>1?gLo.clone():gLo,false);
      if(byCell.size>1)owned.push(hiM.geometry,loM.geometry);
      loM.visible=false;
      const small=name==='acWall'||name==='acWindow';
      if(ground){
        const o=new T.InstancedMesh(plane,OPEN.test(name)?openShadow:solidShadow,rows.length),pad=.16;
        const w=box.max.x-box.min.x,d=box.max.z-box.min.z,cx=(box.max.x+box.min.x)/2,cz=(box.max.z+box.min.z)/2;
        rows.forEach((s,i)=>{
          const c=Math.cos(s[3]),n=Math.sin(s[3]),x=cx*s[4],z=cz*s[6];
          dummy.position.set(s[0]+x*c+z*n,s[1]+.05,s[2]-x*n+z*c);
          dummy.rotation.set(0,s[3],0);
          const round=ROUND.test(name)?.62:1;
          dummy.scale.set(w*s[4]*round+pad*2,1,d*s[6]*round+pad*2);
          dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);
        });
        o.computeBoundingSphere();o.renderOrder=1;o.raycast=()=>{};o.userData={district:true,decoration:true,noTrace:true};
        group.add(o);owned.push(o);shadows.push([o,small?28:90]);
      }
      pairs.push([hiM,loM,small?28:NEAR_REACH,small?140:FAR_REACH]);
    }
  }

  // Remove the replaced simple faces from library.js part i.
  function cut(shape,partIndex){
    const mask=cutMap.get(partIndex);
    if(!mask||!shape.index)return;
    const ix=shape.index.array,keep=[];
    for(let i=0;i<ix.length;i+=3){
      if(!mask[ix[i]]&&!mask[ix[i+1]]&&!mask[ix[i+2]])keep.push(ix[i],ix[i+1],ix[i+2]);
    }
    if(keep.length<ix.length)shape.setIndex(new T.BufferAttribute(new ix.constructor(keep),1));
  }
  const keepMark=mark=>!drops.some(p=>Math.hypot(mark.at[0]-p.x,mark.at[1]-p.y,mark.at[2]-p.z)<.08);
  const choose=eye=>{
    for(const [o,far] of shadows){const s=o.boundingSphere;o.visible=eye.distanceTo(s.center)-s.radius<far}
    for(const [hi,lo,nearR,farR] of pairs){
      const s=hi.boundingSphere,d=eye.distanceTo(s.center)-s.radius;
      hi.visible=d<nearR;
      lo.visible=d>=nearR&&d<farR;
    }
  };
  return {group,cut,keepMark,choose,boards:data.boards||[],raw,models:data.models,release:()=>{for(const o of owned)o.dispose?.()}};
}

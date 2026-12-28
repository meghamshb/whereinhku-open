import {passageTest} from './renderer/passage.js';
import {faces} from './precinct/routes.js';
import {teachingStops,frameEntrance} from './precinct/teachingDoors.js';
import {pathside} from './pathside.js';
import {landingDirections} from './landings.js';
import {arcades,floorEnd} from './arcades.js';
import * as T from 'three';
import {nodes,links,pavement,xz,radius} from './network.js';
import {Batch,add,along,diff,unit,dist,tangent,paint} from './inside/batch.js';
import {dispose} from './assets.js';

const iron=0x5a6462,rail=0x949c9c,ivory=0xebe8db,coal=0x23302e;
const raise=(p,y)=>[p[0],p[1]+y,p[2]];
const shift=(p,n,w)=>[p[0]+n[0]*w,p[1],p[2]+n[1]*w];
const lerp=(a,z,t)=>a.map((q,i)=>q+(z[i]-q)*t);

// Some public city meshes seal the bridge entrances and the public arcades.
// Only during the street view, open the walking volume in these outer shells.
// Two height layers let two stacked paths cross in the same horizontal cell.
function streetBounds(road){
  const box=new T.Box3(),point=new T.Vector3();
  for(const {a,b} of road.segments){
    box.expandByPoint(point.fromArray(a));
    box.expandByPoint(point.fromArray(b));
  }
  return box.expandByScalar(6);
}
function visitShells(group,box,visit){
  group.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh||!o.userData.kind||o.userData.kind==='tree')return;
    const bs=o.geometry.boundingSphere;
    if(bs&&box.intersectsSphere(bs))visit(o);
  });
}
function passageShader(m,u,source=m){
  // Compose with the texture correction on the hillside road sheets.
  const before=source.onBeforeCompile,key=source.customProgramCacheKey();
  m.onBeforeCompile=(shader,renderer)=>{
    before.call(source,shader,renderer);
    Object.assign(shader.uniforms,u);
    shader.vertexShader='varying vec3 realPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrealPoint=position;');
    shader.fragmentShader=passageTest+'\nvarying vec3 realPoint;uniform float inStreet;\n'+shader.fragmentShader.replace(
      '#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\nif(inStreet>.5&&inPassage(realPoint))discard;');
  };
  m.customProgramCacheKey=()=>key+'-hku-arcades';
  m.needsUpdate=true;
}

// Walks cut through sealed shells. Compile these exact variants while the
// route is still being chosen, without cutting the overview, creating the
// street mask, changing the ray geometry or touching any live material.
export function passagePrograms(world){
  const group=new T.Group(),variants=new Map();
  visitShells(world.layers,streetBounds(pavement(world.zone)),o=>{
    const m=o.material;
    let variant=variants.get(m);
    if(!variant){
      // Material.copy serializes userData, which can contain entire texture
      // atlases. The real source supplies its own uniforms in onBeforeCompile.
      variant=new m.constructor().copy(Object.create(m,{userData:{value:{}}}));
      // Three's standard-material copy resets defines. A bank with the
      // campus cut otherwise compiles a second program during the descent.
      if(m.defines)variant.defines={...m.defines};
      passageShader(variant,{},m);
      variants.set(m,variant);
    }
    group.add(new T.Mesh(o.geometry,variant));
  });
  return {group,release(){for(const m of variants.values())m.dispose()}};
}

function passageMask(road,group){
  const lo=streetBounds(road);
  const x0=Math.floor(lo.min.x),z0=Math.floor(lo.min.z),res=2;
  const width=Math.ceil((lo.max.x-x0)*res),height=Math.ceil((lo.max.z-z0)*res);
  const map=new Float32Array(width*height*2).fill(-100);
  const closest=new Float32Array(map.length).fill(100);
  for(const s of [...road.segments,...road.landings]){
    const {a,b,w,x,z,d2}=s;
    if(s.edge.style==='site')continue;
    const circle=s.edge.style==='cym'?w+1.35:s.edge.transfer?w+.78:!s.edge.style||s.edge.style==='city'||s.edge.style==='sys'?w+.463:w+.95;
    const minX=Math.floor((Math.min(a[0],b[0])-x0-circle)*res);
    const maxX=Math.ceil((Math.max(a[0],b[0])-x0+circle)*res);
    const minZ=Math.floor((Math.min(a[2],b[2])-z0-circle)*res);
    const maxZ=Math.ceil((Math.max(a[2],b[2])-z0+circle)*res);
    for(let j=minZ;j<=maxZ;j++)for(let i=minX;i<=maxX;i++){
      const dx=x0+(i+.5)/res-a[0],dz=z0+(j+.5)/res-a[2];
      const u=T.MathUtils.clamp((dx*x+dz*z)/d2,0,1);
      const d=Math.hypot(dx-x*u,dz-z*u);
      if(d>circle)continue;
      const y=a[1]+u*(b[1]-a[1]);
      let k=2*(j*width+i);
      if(map[k]>0&&Math.abs(y-map[k])>3.64)k++;
      if(closest[k]>d){map[k]=y;closest[k]=d}
    }
  }
  const texture=new T.DataTexture(map,width,height,T.RGFormat,T.FloatType);
  texture.needsUpdate=true;
  const u={maskTex:{value:texture},originXZ:{value:new T.Vector4(x0,z0,res/width,res/height)},inStreet:{value:0}};
  const modified=new Set();
  const modify=m=>{
    if(modified.has(m))return;
    modified.add(m);
    passageShader(m,u);
  };
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
  modify(depth);
  visitShells(group,lo,o=>{
    o.userData.passage=true;
    modify(o.material);
    if(o.castShadow)o.customDepthMaterial=depth;
  });
  return {texture,origin:u.originXZ.value,get active(){return !!u.inStreet.value},set:on=>u.inStreet.value=Number(on),remove:()=>{texture.dispose();depth.dispose()}};
}
function lamp(b,p,y,n){
  b.box(p,y,.63,.046,.248,iron,'metal',n);
  b.box(p,y-.027,.579,.021,.213,0xfff3d1,'lamp',n);
}
function planter(b,p,n,y,w,seed){
  b.box(p,y+.315,w,.62,.86,0x9b593c,'paving',n);
  b.box(p,y+.642,w+.052,.084,.93,0xc3baa7,'solid',n);
  b.box(p,y+.691,w-.11,.023,.77,0x4d4430,'solid',n);
  const count=Math.ceil(w*2.84);
  for(let i=0;i<count;i++){
    const at=along(p,n,((i+.5)/count-.5)*(w-.06));
    for(let j=0;j<2;j++){
      const a=seed+i*5.97+j*1.85;
      const hue=[0x5c7838,0x3b5f37,0x728838,0x507841,0x718d41][(seed+i*3+j)%5];
      const h=.438+.223*Math.abs(Math.cos(a*2));
      b.leaf(add(at,n,(j-.5)*.33),y+.65+h*.48,.56,h,.566,hue,23);
    }
  }
}
function steps(b,a,z,w,escalator){
  const v=unit(diff(xz(z),xz(a))),n=[-v[1],v[0]];
  const rise=z[1]-a[1],l=dist(xz(a),xz(z));
  const count=Math.max(2,Math.round(Math.abs(rise)/.158));
  for(let j=0;j<count;j++){
    const p=lerp(a,z,(j+.5)/count);
    b.box(xz(p),p[1]-.135,l/count+.004,.27,w*2+.095,escalator?0x657071:0xafa99b,'metal',n);
    b.box(add(xz(p),v,-Math.sign(rise)*l/count*.395),p[1]+.007,.041,.014,w*2,escalator?0xf5c752:0x6e685a,'solid',n);
  }
  b.deck(raise(a,-.235),raise(z,-.235),2*w+.11,.232,0x858178);
  for(const side of [-1,1]){
    // End the handrail before the turning space at a tight landing.
    const trim=o=>{
      const vectors=b.ends.get(o).vectors;
      const crossing=vectors.some(([x,z])=>(x*n[0]+z*n[1])*side>.48);
      return crossing?Math.min(l*.31,w*.71)/l:0;
    };
    const x=shift(lerp(a,z,trim(a)),n,(w-.08)*side);
    const y=shift(lerp(z,a,trim(z)),n,(w-.08)*side);
    if(escalator)b.deck(raise(x,.497),raise(y,.497),.082,.943,0x5f787a,'glass');
    b.pipe(raise(x,1.03),raise(y,1.03),escalator?.09:.052,escalator?0x212321:rail,'metal');
    for(let j=0;j<=l/1.35;j++){
      const p=lerp(x,y,j/Math.ceil(l/1.35));
      b.post(xz(p),p[1]+.53,1.1,.048,rail,'metal');
    }
  }
}
function walkway(group,b,e,a,z,j){
  const v=unit(diff(xz(z),xz(a))),n=[-v[1],v[0]];
  const l=dist(xz(a),xz(z)),w=radius(e),width=w+.33;
  const {kind,style}=e;
  const shade=style==='sys'||style==='visitor';
  const covered=!!style&&!shade&&style!=='turnlink';
  const upper=['street','u-east','station','footbridge'].includes(style);
  const front=['arcade','shaw','podium','library','knowles','mb'].includes(style);
  if(l<.02)return;
  if((kind==='stairs'||kind==='escalator')&&Math.abs(z[1]-a[1])/l>.14){
    steps(b,a,z,w,kind==='escalator');
    if(style==='cym'||style==='library')b.deck(raise(a,3.15),raise(z,3.15),width*2+.49,.157,0xf9efe4,'ceiling',.12);
    floorEnd(b,a,w+.26,'tile');floorEnd(b,z,w+.26,'tile');
    return;
  }
  const material=kind==='slope'||kind==='walk'?'tile':'paving';
  const tint=material==='tile'?0xbabcb8:0xffffff;
  b.deck(raise(a,-.12),raise(z,-.12),2*width,.24,tint,material,style==='cym'?.064:Math.min(.3,l*.15));
  for(const p of [a,z])floorEnd(b,p,width+.14,material);
  if(!covered)return;
  const count=Math.max(1,Math.round(l/4.9)),bay=l/count;
  for(const side of [-1,1]){
    const pa=shift(a,n,width*side),pz=shift(z,n,width*side);
    b.deck(raise(pa,3.206),raise(pz,3.206),.23,.24,ivory,'metal');
  }
  if(!upper){
    b.deck(raise(a,3.249),raise(z,3.249),2*width+.61,.177,0xf1eedf,'ceiling',1.8);
  }
  for(let i=0;i<count;i++){
    const origin=lerp(a,z,(i+.5)/count);
    const y=origin[1],c=xz(origin);
    if(front||style==='footbridge')lamp(b,c,y+3.106,n);
    if(bay>2.3){
      for(const side of [-1,1]){
        const p=add(c,n,width*side);
        const thick=front?.34:.193;
        b.box(p,y+1.61,thick,3.22,thick,style==='shaw'?0x9c6053:ivory,'solid',n);
        b.box(p,y+.169,thick+.053,.332,thick+.053,iron,'metal',n);
        if(front){
          b.box(p,y+3.03,thick+.133,.241,thick+.133,ivory,'solid',n);
          if(style==='arcade'||style==='knowles'){
            const panel=add(c,n,(width-.073)*side);
            b.box(panel,y+1.53,.196,2.94,.235,0xe6ded2,'solid',n);
          }
        }
      }

    }
    b.box(c,y+3.133,.153,.15,2*width+.19,ivory,'metal',n);
    if(upper){
      const repeats=Math.max(1,Math.round(bay/.774));
      for(let k=0;k<repeats;k++){
        const p=lerp(a,z,(i+(k+.5)/repeats)/count);
        b.box(xz(p),p[1]+3.236,.063,.123,2*width+.12,0xd0d9d8,'metal',n);
      }
    }
  }
  if(upper||style==='arcade'||style==='podium'){
    const path=shift(a,n,-.845),end=shift(z,n,-.845);
    b.deck(raise(path,.005),raise(end,.005),.334,.01,0xc4bdb2,'solid');
    for(const dx of [-.109,-.04,.029,.098])b.deck(raise(shift(path,n,dx),.014),raise(shift(end,n,dx),.014),.023,.013,0x89908a,'metal');
  }
}

function build(group,zone){
  const b=new Batch(group);let counter=0;
  b.ends=new Map();
  const connect=(p,to,width)=>{
    if(!b.ends.has(p))b.ends.set(p,{vectors:[],width});
    const end=b.ends.get(p);
    end.vectors.push(unit(diff(xz(to),xz(p))));
    end.width=Math.max(end.width,width);
  };
  for(const e of links)if(e.zone===zone&&!e.transfer){
    for(let i=1;i<e.points.length;i++){
      const p=e.points[i-1],q=e.points[i],w=radius(e)+.35;
      connect(p,q,w);connect(q,p,w);
    }
  }
  for(const e of links){
    if(e.zone!==zone||e.transfer||e.style==='site')continue;
    for(let i=1;i<e.points.length;i++)walkway(group,b,e,e.points[i-1],e.points[i],counter++);
  }
  arcades(group,b,zone,planter);
  b.flush();
}
export class StreetLayer{
  constructor(world){
    this.zone=world.zone;
    this.road=pavement(this.zone);
    this.mask=passageMask(this.road,world.layers);
    this.group=new T.Group();this.group.name='Walking surfaces';
    pathside(this.group,this.road);
    build(this.group,this.zone);
    this.group.visible=false;
    world.layers.add(this.group);
    this.world=world;
  }
  facing(id){
    const entry=teachingStops.get(id);
    if(entry)return frameEntrance(faces[id],entry.code,entry.index,this.world.camera.aspect);
    return faces[id]||landingDirections[id]||({CJT:[1,-.13],MW:[.55,-.84],MB:[-.05,1],KK:[-1,.03],A2:[0,1],CCT:[.8,-.6],leLow:[-1,0]})[id];
  }
  show(on){
    this.group.visible=on;this.mask.set(on);
    this.world.invalidate(true);
  }
  remove(){this.mask.remove();dispose(this.group)}
}

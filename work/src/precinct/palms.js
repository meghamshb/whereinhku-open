import * as T from 'three';
import {surveyNormals} from '../renderer/surveyNormals.js';

// Slender ringed palms with separate arching fronds and paired leaflets.
// These are opaque curved triangles in both the viewer and the ray scene.
const {sin,cos,PI}=Math;
const unit=(angle,y=0)=>new T.Vector3(cos(angle),y,sin(angle));
const up=new T.Vector3(0,1,0);
function batch(vertices,indices){
  const p=new Float32Array(vertices*3),uv=new Float32Array(vertices*2),rgb=new Float32Array(vertices*3);
  const ix=vertices>=65536?new Uint32Array(indices):new Uint16Array(indices);
  let vertex=0,index=0;
  return {
    stems:[],
    get index(){return vertex},
    point(v,c,tint,u=0,w=0){
      const k=vertex*3;
      p[k]=v.x;p[k+1]=v.y;p[k+2]=v.z;
      rgb[k]=c.r*tint;rgb[k+1]=c.g*tint;rgb[k+2]=c.b*tint;
      uv[vertex*2]=u;uv[vertex*2+1]=w;
      vertex++;
    },
    strip(k,n){
      for(let j=k;j<k+n-1;j++){
        ix[index++]=j;ix[index++]=j+n;ix[index++]=j+1;
        ix[index++]=j+1;ix[index++]=j+n;ix[index++]=j+n+1;
      }
    },
    mesh(material){
      if(vertex>vertices||index>indices)throw Error('Palm exceeded reserved geometry');
      const g=new T.BufferGeometry();
      for(const [key,array,n] of [['position',p,3],['color',rgb,3],['uv',uv,2]])
        g.setAttribute(key,new T.BufferAttribute(vertex===vertices?array:array.slice(0,vertex*n),n));
      if(this.stems.length)g.userData.stems=this.stems;
      const used=vertex<65536&&ix instanceof Uint32Array?new Uint16Array(ix.subarray(0,index)):index===indices?ix:ix.slice(0,index);
      g.setIndex(new T.BufferAttribute(used,1));
      g.setAttribute('normal',surveyNormals(g.attributes.position.array,used));
      const m=new T.Mesh(g,material);
      m.castShadow=m.receiveShadow=true;
      m.userData.decoration=true;
      return m;
    }
  };
}
function stem(wood,at,h,r,rand){
  const bend=unit(2*PI*rand()).multiplyScalar((rand()*.042+.007)*h);
  const barkColour=new T.Color(0xe7c7b0),shaft=new T.Color(0x83a966);
  const count=Math.ceil(h/.113);
  let k;
  const center=t=>at.clone().addScaledVector(up,h*t).addScaledVector(bend,t*t);
  function ring(t,thick,shade){
    const point=center(t);
    const start=wood.index;
    const c=t<.905?barkColour:shaft;
    for(let i=0;i<=10;i++){
      const u=i/10,v=point.clone().addScaledVector(unit(u*2*PI),thick);
      wood.point(v,c,shade,u,t*h*.623);
    }
    if(k!==undefined)wood.strip(k,11);
    k=start;
  }
  for(let i=0;i<6;i++)wood.stems.push([...center(i/6).toArray(),...center((i+1)/6).toArray(),r*(i?1.14:1.54)]);
  ring(-.032,r*1.84,.48);
  for(let j=0;j<count;j++){
    const t=j/count;
    const size=r*(1.094-t*.21+Math.exp(-t*31)*.46+.067*sin(11*t));
    ring(t,size,.55+rand()*.12);
    ring(t+.15/count,size*1.072,.961+rand()*.172);
    ring(t+.91/count,size,.855+rand()*.147);
  }
  ring(1.034,.734*r,.627);
  return center(1);
}
function leaf(fronds,q,r,v,width,droop,c){
  // Slight twist and pale tips break the radial symmetry in grazing light.
  const p=new T.Vector3();
  const point=(s,b,tint,stage)=>{
    p.copy(q).addScaledVector(r,s).addScaledVector(v,b*width).addScaledVector(up,-droop*s*s);
    fronds.point(p,c,tint);
    if(stage)fronds.strip(fronds.index-4,2);
  };
  point(0,-.5,.64);point(0,.5,.83);
  point(.547,-.603,.93);point(.577,.644,1.09,true);
  point(1,.224,1.2);point(.92,.312,1.17,true);
}
function crown(fronds,center,w,r,rand){
  const angle=rand()*2*PI,ochre=new T.Color(0xb7ab64);
  for(let j=0;j<18;j++){
    const yaw=angle+j*2.39996+(rand()-.5)*.386;
    const a=unit(yaw),side=unit(yaw+PI/2);
    const pitch=.373+j/17*1.572;
    const reach=w*(.407+.121*rand())*sin(pitch);
    const rise=w*(.398+.063*rand())*cos(pitch);
    const bow=w*(.042+.072*j/18);
    const wind=w*(rand()-.5)*.135;
    const base=center.clone().addScaledVector(up,r*(.836-j*.127));
    const c=new T.Color().setHSL(.229+.075*rand(),.326+.32*rand(),.212+rand()*.127,T.SRGBColorSpace);
    if(j===17)c.lerp(ochre,.53);
    const at=t=>base.clone().addScaledVector(a,t*reach).addScaledVector(up,t*rise+4*t*(1-t)*bow)
      .addScaledVector(side,wind*t*t);
    for(let i=0;i<=11;i++){
      const t=i/11,k=fronds.index,pt=at(t);
      for(const s of [-1,1]){
        fronds.point(pt.clone().addScaledVector(side,s*w*.0057*(1-.84*t)),ochre,.564+t*.31);
      }
      if(i)fronds.strip(k-2,2);
    }
    const n=20+Math.floor(rand()*6);
    for(let i=0;i<n;i++){
      for(const s of [-1,1]){
        const t=.142+.834*(i+.25+rand()*.442)/n;
        const u=Math.sqrt(Math.max(0,sin(PI*t)));
        const length=(.084+rand()*.032)*w*u;
        const axis=side.clone().multiplyScalar(s*length).addScaledVector(a,(.319+.457*t)*length);
        axis.y=length*(.349-t*.301+rand()*.45);
        const tangent=at(t+.01).sub(at(t-.01)).normalize();
        leaf(fronds,at(t),axis,tangent,w*(.0072+rand()*.0041)*(.65+.35*u),length*(.783+.542*rand()),
          c.clone().multiplyScalar((.615+.557*rand())*(1.409-.03*j)));
      }
    }
  }
}
export function palms(group,sites,rand,tex){
  if(!sites.length)return;
  const cells=new Map();
  const cell=([x,,z])=>Math.floor(x/67)+','+Math.floor(z/67);
  for(const {at,w,h} of sites){
    const key=cell(at);
    if(!cells.has(key))cells.set(key,{rings:0,fronds:0,palms:0});
    const size=cells.get(key);
    size.rings+=2+3*Math.max(0,Math.ceil((h-w*.37)/.113));
    size.fronds+=18;
    size.palms++;
  }
  // Count rings exactly. Each frond has 12 rib pairs and at most 25
  // leaf pairs. Reserve that maximum to avoid replaying random draws.
  for(const [key,{rings,fronds,palms}] of cells){
    const wood=batch(rings*11,(rings-palms)*60);
    const leaves=batch(fronds*(24+50*6),fronds*(66+50*12));
    cells.set(key,[wood,leaves]);
  }
  for(const {at,w,h} of sites){
    const [x,y,z]=at,[wood,fronds]=cells.get(cell(at));
    const r=.079+h*.006;
    const center=stem(wood,new T.Vector3(x,y,z),h-w*.37,r,rand);
    crown(fronds,center,w,r,rand);
  }
  const wood=new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.008,side:T.DoubleSide,vertexColors:true,roughness:.87});
  const foliage=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.647});
  for(const [trunk,crown] of cells.values())group.add(trunk.mesh(wood),crown.mesh(foliage));
}

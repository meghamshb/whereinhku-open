import * as T from 'three';
import list from './escalators.json';
import {grid} from './grid.js';
import {escalator,assemble} from './escalator.js';

const scene=p=>{const [e,n,h]=grid(...p);return [e,h,-n]};
const parts=new Set(['metal','inox','paint','rib','glass','lit']);
// Tactile studs, canopy lights and guards that pass through the same space.
const keep=new Set([0xbcbfba,0x848a83,0x575455,0xaaa9a2,0x797d7b,0x73716d,0x86c8ff,0xc0ddff,0xfff8e1,0xfff3de,0xacafaa]);
const curve=new T.Color();
const tone=(r,g,b)=>curve.setRGB(r,g,b,T.LinearSRGBColorSpace).getHex();

// The compiled district carries a plain version of every machine. Lift those
// faces out, keep the light that was baked on them, and set the detailed
// machine in the same place.
export function escalators(){
  const units=list.map(spec=>{
    const a=scene(spec.foot),b=scene(spec.top),x=b[0]-a[0],z=b[2]-a[2],length=Math.hypot(x,z);
    const axis=[x/length,z/length],right=[-axis[1],axis[0]];
    const [p,q]=spec.pad,rise=b[1]-a[1],short=spec.width===1.676?1:.5;
    const ends=(spec.plate||[short,short]).map(v=>v+.01);
    return {spec,foot:a,axis,right,length,rise,light:[],
      nominal:t=>Math.min(1,Math.max(0,(t-p)/(length-p-q)))*rise,ends,
      box:new T.Box3().setFromPoints([new T.Vector3(...a),new T.Vector3(...b)]).expandByVector(new T.Vector3(2.4,1.2,2.4))};
  });
  function trim(geometry,{m,place}){
    if(!parts.has(m))return;
    const near=units.filter(u=>u.spec.place===place&&u.box.intersectsBox(geometry.boundingBox));
    if(!near.length)return;
    const {position:p,color:c,uv1,normal}=geometry.attributes,index=geometry.index.array,left=[];
    for(let i=0;i<index.length;i+=3){
      let owner=null;
      for(const u of near){
        let inside=true,st=0,sh=0;
        for(let k=0;k<3&&inside;k++){
          const j=index[i+k],x=p.getX(j)-u.foot[0],z=p.getZ(j)-u.foot[2];
          const t=x*u.axis[0]+z*u.axis[1],v=x*u.right[0]+z*u.right[1],h=p.getY(j)-u.foot[1]-u.nominal(t);
          inside=t>-u.ends[0]&&t<u.length+u.ends[1]&&Math.abs(v)<u.spec.width/2+.05&&h>-1&&h<1.09;
          st+=t/3;sh+=h/3;
        }
        if(!inside)continue;
        const j=index[i];
        if(keep.has(tone(c.getX(j),c.getY(j),c.getZ(j))))break;
        owner=u;
        if(uv1&&m!=='glass'&&m!=='lit'&&m!=='paint'){
          const at=k=>[uv1.getX(index[i+k]),uv1.getY(index[i+k])],[a,b,d]=[at(0),at(1),at(2)];
          u.light.push([st,sh,normal.getY(j),(a[0]+b[0]+d[0])/3,(a[1]+b[1]+d[1])/3]);
        }
        break;
      }
      if(!owner)left.push(index[i],index[i+1],index[i+2]);
    }
    if(left.length<index.length)geometry.setIndex(new T.BufferAttribute(new index.constructor(left),1));
  }
  function build(material){
    const meshes=[];
    for(const u of units){
      const {spec,length,rise,light}=u;
      const shape=escalator({...spec,length,rise});
      const shaded=(geometry,set,m)=>{
        // Nearest baked patch along the machine that faces the same way.
        const uv=new Float32Array(set.p.length/3*2),seen=new Map();
        for(let i=0;i<uv.length/2;i++){
          const t=set.p[i*3],h=set.p[i*3+1]-u.nominal(t),up=set.n[i*3+1];
          const key=m==='plate'?(t<length/2?'low':'high'):Math.round(t*3)+','+Math.round(h*4)+','+Math.round(up);
          if(!seen.has(key)){
            let best=null,limit=Infinity;
            for(const l of light){
              const d=Math.abs(l[0]-t)+Math.abs(l[1]-h)*1.2+Math.abs(l[2]-up)*1.5;
              if(d<limit){limit=d;best=l}
            }
            seen.set(key,best||[0,0,0,.5,.5]);
          }
          const l=seen.get(key);uv[i*2]=l[3];uv[i*2+1]=l[4];
        }
        geometry.setAttribute('uv1',new T.BufferAttribute(uv,2));
      };
      for(const [m,geometry] of assemble(shape,u.foot,u.axis,u.right,shaded)){
        const mesh=new T.Mesh(geometry,material(m));
        mesh.name='Library precinct · '+spec.place+' · escalator '+m;
        mesh.userData.place=spec.place.split(':')[0];mesh.userData.district=true;
        mesh.castShadow=!mesh.material.transparent;mesh.receiveShadow=true;
        meshes.push(mesh);
      }
    }
    return meshes;
  }
  return {trim,build};
}

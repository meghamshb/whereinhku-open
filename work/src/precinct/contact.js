import {unzip} from '../bytes64.js';
import * as T from 'three';
// Soft shade on the ground around every trunk and under every crown. A small
// round skirt is laid over the ground itself, so slopes and steps keep it.
const RINGS=[0,.09,.2,.42,.72,1],DEEP=[.78,.72,.5,.38,.26,0],TURNS=12,CELL=2;
export function contact(root){
  const feet=[],blocks=new Map();
  root.traverse(o=>{if(o.userData.feet)feet.push(...o.userData.feet)});
  if(!feet.length)return null;
  const stride=1+(RINGS.length-1)*TURNS,count=feet.length*stride;
  // Keep double precision until the final upload. Rounding positions
  // earlier can change which side of a triangle a point falls on.
  const p=new Float64Array(count*3),alpha=new Float32Array(count*4);
  let k=0;
  for(const [x,y,z,R] of feet){
    const reach=Math.max(1.4,Math.min(7,R));
    for(let j=0;j<RINGS.length;j++)for(let i=0;i<(j?TURNS:1);i++){
      const a=i/TURNS*Math.PI*2,r=reach*RINGS[j]*(1+(j>2?.13*Math.sin(3*a+x)+.09*Math.sin(5*a+z):0)),px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;
      p[k*3]=px;p[k*3+1]=-1e6;p[k*3+2]=pz;alpha[k*4+3]=DEEP[j];
      // Each 32 m block owns its 16 x 16 sample cells. The low four
      // bits give the local cell even for negative grid coordinates.
      const u=Math.floor(px/CELL),v=Math.floor(pz/CELL),key=(u>>4)*4096+(v>>4);
      let block=blocks.get(key);
      if(!block)blocks.set(key,block={lo:y,hi:y,cells:new Array(256)});
      block.lo=Math.min(block.lo,y);block.hi=Math.max(block.hi,y);
      (block.cells[(u&15)*16+(v&15)]??=[]).push(k,y);
      k++;
    }
  }
  // The highest upward face near the foot of the tree carries each point.
  root.updateMatrixWorld(true);
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),identityMatrix=new T.Matrix4();
  root.traverse(o=>{
    const g=o.geometry;
    if(!o.isMesh||o.isInstancedMesh||!g?.attributes.position||o.userData.kind==='tree'||o.userData.decoration||!(o.userData.kind==='ground'||o.userData.district))return;
    const q=g.attributes.position,t=g.index,n=t?t.count:q.count,m=o.matrixWorld;
    const identity=m.equals(identityMatrix);
    const box=g.boundingBox;
    // Packed district meshes already have local bounds. For transformed
    // or unbounded geometry keep the original world-space triangle path.
    if(identity&&box){
      const {min,max}=box;
      // Two barycentric weights can each be as low as -1e-4.
      const reach=2.2+.0002*(max.y-min.y)+1e-6;
      let near=false;
      for(let u=Math.floor(min.x/32);u<=Math.floor(max.x/32)&&!near;u++)
        for(let v=Math.floor(min.z/32);v<=Math.floor(max.z/32);v++){
          const block=blocks.get(u*4096+v);
          if(block&&max.y>=block.lo-reach&&min.y<=block.hi+reach){near=true;break}
        }
      if(!near)return;
    }
    for(let i=0;i<n;i+=3){
      a.fromBufferAttribute(q,t?t.getX(i):i);
      b.fromBufferAttribute(q,t?t.getX(i+1):i+1);
      c.fromBufferAttribute(q,t?t.getX(i+2):i+2);
      if(!identity){a.applyMatrix4(m);b.applyMatrix4(m);c.applyMatrix4(m)}
      const x0=Math.min(a.x,b.x,c.x),x1=Math.max(a.x,b.x,c.x),z0=Math.min(a.z,b.z,c.z),z1=Math.max(a.z,b.z,c.z);
      const d=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z);
      if(Math.abs(d)<1e-6||x1-x0>400||z1-z0>400)continue;
      const u0=Math.floor(x0/CELL),u1=Math.floor(x1/CELL),v0=Math.floor(z0/CELL),v1=Math.floor(z1/CELL);
      for(let bx=u0>>4;bx<=u1>>4;bx++)for(let bz=v0>>4;bz<=v1>>4;bz++){
        const block=blocks.get(bx*4096+bz);
        if(!block)continue;
        const endX=Math.min(u1,bx*16+15),endZ=Math.min(v1,bz*16+15);
        for(let u=Math.max(u0,bx*16);u<=endX;u++)for(let v=Math.max(v0,bz*16);v<=endZ;v++){
          const list=block.cells[(u&15)*16+(v&15)];if(!list)continue;
          for(let w=0;w<list.length;w+=2){
            const k=list[w]*3,x=p[k]-c.x,z=p[k+2]-c.z,s=((b.z-c.z)*x+(c.x-b.x)*z)/d,r=((c.z-a.z)*x+(a.x-c.x)*z)/d;
            if(s<-1e-4||r<-1e-4||s+r>1.0001)continue;
            const h=s*a.y+r*b.y+(1-s-r)*c.y;
            if(Math.abs(h-list[w+1])<2.2&&h>p[k+1])p[k+1]=h;
          }
        }
      }
    }
  });
  // Leave out patches that hang over an edge.
  const keep=[];
  function face(i,j,k){
    const a=p[i*3+1],b=p[j*3+1],c=p[k*3+1],lo=Math.min(a,b,c);
    if(lo>-1e5&&Math.max(a,b,c)-lo<1.1)keep.push(i,j,k);
  }
  for(let first=0;first<count;first+=stride){
    for(let j=1;j<RINGS.length;j++)for(let i=0;i<TURNS;i++){
      const u=first+1+(j-1)*TURNS+i,v=i===TURNS-1?u-i:u+1;
      if(j===1)face(first,v,u);
      else {face(u-TURNS,v,u);face(u-TURNS,v-TURNS,v)}
    }
  }
  for(let i=1;i<p.length;i+=3)p[i]=p[i]<-1e5?0:p[i]+.035;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(alpha,4));g.setIndex(keep);
  return shadeMesh(g);
}
function shadeMesh(g){
  const o=new T.Mesh(g,new T.MeshBasicMaterial({color:0x0c1206,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,side:T.DoubleSide}));
  // Flecks of sun between the shadows of leaves; close to the trunk it is solid.
  o.material.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 floorAt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloorAt=position.xz;');
    s.fragmentShader='varying vec2 floorAt;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      {
        vec2 q=floorAt+.35*sin(floorAt.yx*2.3+1.);
        float f=sin(q.x*5.1+q.y*2.2)*sin(q.y*4.7-q.x*1.9)+.6*sin(q.x*9.7-q.y*6.1)*sin(q.y*11.3+q.x*4.3);
        float fade=1.-smoothstep(25.,70.,1./max(gl_FragCoord.w,1e-4));
        diffuseColor.a*=mix(1.,mix(1.3,.25,smoothstep(.05,.6,f)),fade*(1.-smoothstep(.42,.62,diffuseColor.a)));
      }`);
  };
  o.name='Shade under trees';o.renderOrder=1;o.raycast=()=>{};o.userData={noTrace:true,decoration:true};
  return o;
}

// Only the initial full campus has a baked page. Its source stamp covers
// the ground and precinct inputs. Verify the live tree order as well, since
// an optional canopy may have failed independently of the viewer build.
export async function mobileContact(root){
  if(!/^https?:$/.test(location.protocol))return contact(root);
  const versions=JSON.parse(document.documentElement.dataset.structures||'{}');
  const revision=versions['mobile-contact'],source=versions['mobile-contact-source'];
  if(!revision||!source)return contact(root);
  const request=new AbortController(),timeout=setTimeout(()=>request.abort(),4000);
  try{
    const response=await fetch('scenes/mobile-contact.bin?v='+revision,{signal:request.signal});
    if(!response.ok)throw Error('Missing contact shadows');
    const data=await unzip(response.body);
    const header=new DataView(data),trees=header.getUint32(16,true),width=header.getUint32(20,true);
    const count=trees*(1+(RINGS.length-1)*TURNS),offset=24+trees*16,start=offset+28*count;
    if(new TextDecoder().decode(new Uint8Array(data,0,16))!==source||!trees||
      (width!==2&&width!==4)||start>data.byteLength||(data.byteLength-start)%(3*width))
      throw Error('Invalid contact shadow page');
    const feet=new Float32Array(data,24,trees*4);
    let k=0;
    root.traverse(o=>{
      for(const row of o.userData.feet||[])for(const component of row)
        if(Math.fround(component)!==feet[k++])throw Error('Changed tree positions');
    });
    if(k!==feet.length)throw Error('Missing trees');
    const Index=width===2?Uint16Array:Uint32Array,indices=new Index(data,start);
    for(let i=0;i<indices.length;i++)if(indices[i]>=count)throw Error('Invalid contact face');
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(data,offset,3*count),3));
    g.setAttribute('color',new T.BufferAttribute(new Float32Array(data,offset+12*count,4*count),4));
    g.setIndex(new T.BufferAttribute(indices,1));
    root.updateMatrixWorld(true);
    performance.mark('atlas-contact-baked');
    return shadeMesh(g);
  }catch(error){
    console.warn('Computing contact shadows locally',error);
    return contact(root);
  }finally{clearTimeout(timeout)}
}

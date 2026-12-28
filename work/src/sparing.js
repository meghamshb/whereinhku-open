import * as T from 'three';

// The campus is modelled down to handrails and lamp trims. From the air most
// of that is finer than a pixel. Pieces too small to see are left out, and
// larger ones drop their slivers, until the camera comes close again.
const SLIVER=.11;
export class Sparing{
  constructor(root){
    this.items=[];
    this.add(root);
  }
  remove(meshes){
    const gone=new Set(meshes);
    this.items=this.items.filter(i=>!gone.has(i.o));
  }
  add(root){
    const at=new T.Vector3(),scratch=[];
    root.updateWorldMatrix(true,true);
    root.traverse(o=>{
      if(!o.isMesh||o.userData.gpuOnly||o.isInstancedMesh||o.name.startsWith('Model · ')||!o.frustumCulled||Array.isArray(o.material))return;
      const g=o.geometry;if(!g.boundingSphere)computeSphere(g);
      const {center,radius}=g.boundingSphere;if(!(radius>0))return;
      at.copy(center).applyMatrix4(o.matrixWorld);
      const r=radius*o.matrixWorld.getMaxScaleOnAxis();
      const custom=o.onBeforeRender!==T.Object3D.prototype.onBeforeRender;
      this.items.push({o,x:at.x,y:at.y,z:at.z,r,mask:o.layers.mask,big:custom?0:slivers(g,scratch),state:0});
    });
  }
  // 0 whole, 1 without slivers, 2 left out.
  update(camera,on,renderHeight){
    // Measure trim in actual drawing-buffer pixels. A mullion that is
    // subpixel in CSS can still cover two columns of a high-DPI canvas.
    const e=camera.matrixWorld.elements,x=e[12],y=e[13],z=e[14];
    const k=on&&camera.isPerspectiveCamera?renderHeight*camera.projectionMatrix.elements[5]/2:0;
    for(const i of this.items){
      let next=0;
      if(on&&k){
        const d=Math.max(.01,Math.hypot(i.x-x,i.y-y,i.z-z)),px=i.r*k/d;
        if(px<(i.state===2?3.4:2.8))next=2;
        else if(i.big&&SLIVER*k/Math.max(.01,d-i.r)<(i.state?.82:.72))next=1;
      }
      if(next===i.state)continue;
      i.state=next;i.o.layers.mask=next===2?0:i.mask;
      if(i.big)i.o.geometry.setDrawRange(0,next===1?i.big:Infinity);
    }
  }
}
// Generated architectural meshes can arrive without bounds. Match
// Three's box centre and furthest vertex without decoding every component
// through an accessor. Leave morphs and other position formats to Three.
export function computeSphere(g){
  const p=g.attributes.position,q=p?.array;
  if(!(q instanceof Float32Array)||!p.count||q.length!==3*p.count||p.itemSize!==3||
     p.normalized||p.isInterleavedBufferAttribute||
     g.morphAttributes.position||g.computeBoundingSphere!==T.BufferGeometry.prototype.computeBoundingSphere){
    g.computeBoundingSphere();return;
  }
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
  for(let i=0;i<q.length;i+=3){
    const x=q[i],y=q[i+1],z=q[i+2];
    x0=Math.min(x0,x);y0=Math.min(y0,y);z0=Math.min(z0,z);
    x1=Math.max(x1,x);y1=Math.max(y1,y);z1=Math.max(z1,z);
  }
  const c=new T.Vector3((x0+x1)*.5,(y0+y1)*.5,(z0+z1)*.5);
  let r2=0;
  for(let i=0;i<q.length;i+=3){
    const x=c.x-q[i],y=c.y-q[i+1],z=c.z-q[i+2];
    r2=Math.max(r2,x*x+y*y+z*z);
  }
  g.boundingSphere=new T.Sphere(c,Math.sqrt(r2));
}
// Put the wide triangles of a mesh first. Returns how much of the index they
// fill, or zero where there is little to leave out.
const done=new WeakMap();
function slivers(g,scratch){
  const prior=done.get(g);
  if(prior!==undefined)return prior;
  const index=g.index,p=g.attributes.position;let big=0;
  if(index&&index.count>1800&&!g.groups.length&&!p.isInterleavedBufferAttribute){
    // Each traversal reuses two partitions of one buffer per index width.
    // Write forwards in both halves to retain the original triangle order.
    const a=index.array,q=p.array,type=a.BYTES_PER_ELEMENT;
    let work=scratch[type];
    if(!work||work.length<2*a.length){
      work=scratch[type]=new a.constructor(Math.max(2*a.length,work?2*work.length:0));
    }
    let w=0,t=a.length;
    for(let i=0;i<a.length;i+=3){
      const u=a[i]*3,v=a[i+1]*3,s=a[i+2]*3;
      const ax=q[v]-q[u],ay=q[v+1]-q[u+1],az=q[v+2]-q[u+2],bx=q[s]-q[u],by=q[s+1]-q[u+1],bz=q[s+2]-q[u+2],cx=bx-ax,cy=by-ay,cz=bz-az;
      const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,long=Math.max(ax*ax+ay*ay+az*az,bx*bx+by*by+bz*bz,cx*cx+cy*cy+cz*cz);
      if(nx*nx+ny*ny+nz*nz>=SLIVER*SLIVER*long){work[w++]=a[i];work[w++]=a[i+1];work[w++]=a[i+2]}
      else{work[t++]=a[i];work[t++]=a[i+1];work[t++]=a[i+2]}
    }
    if(t-a.length>.2*a.length&&w){
      a.set(work.subarray(0,w));a.set(work.subarray(a.length,t),w);
      index.needsUpdate=true;big=w;
    }
  }
  done.set(g,big);return big;
}

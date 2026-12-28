import * as T from 'three';

// Surface tints arrive as sRGB bytes. The shader and Three's CPU readers
// both expect linear RGB. Retain even the low end of the curve in 16 bits.
const tint=Uint16Array.from({length:256},(_,i)=>{
  const s=i/255;
  return Math.round(65535*(s<=.04045?s/12.92:((s+.055)/1.055)**2.4));
});

export function geometry({o,n,faces},raw,light){
  // bundle.py stores one plane per component. Keep concrete typed arrays
  // in the hot loop and accumulate the box as positions are interleaved.
  const xyz=new Float32Array(raw,o,3*n),tex=new Int32Array(raw,o+12*n,2*n);
  const normals=new Int8Array(raw,o+24*n,3*n),srgb=new Uint8Array(raw,o+27*n,3*n);
  const position=new Float32Array(3*n),uv=new Float32Array(2*n),uv1=new Uint16Array(2*n);
  const normal=new Int8Array(3*n),color=new Uint16Array(3*n);
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
  for(let i=0;i<n;i++){
    const k=3*i,j=n+i,h=2*n+i;
    const x=xyz[i],y=xyz[j],z=xyz[h];
    position[k]=x;position[k+1]=y;position[k+2]=z;
    x0=Math.min(x0,x);y0=Math.min(y0,y);z0=Math.min(z0,z);
    x1=Math.max(x1,x);y1=Math.max(y1,y);z1=Math.max(z1,z);
    uv[2*i]=tex[i]*.0001;uv[2*i+1]=tex[j]*.0001;
    normal[k]=normals[i];normal[k+1]=normals[j];normal[k+2]=normals[h];
    color[k]=tint[srgb[i]];color[k+1]=tint[srgb[j]];color[k+2]=tint[srgb[h]];
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(position,3));
  geo.setAttribute('uv',new T.BufferAttribute(uv,2));
  geo.setAttribute('uv1',new T.BufferAttribute(uv1,2,true));
  geo.setAttribute('normal',new T.BufferAttribute(normal,3,true));
  geo.setAttribute('color',new T.BufferAttribute(color,3,true));
  if(light&&n){
    // Normalize a single open-sky pair with Three, then repeat its bytes.
    geo.attributes.uv1.setXY(0,light[0],light[1]);
    const pairs=new Uint32Array(uv1.buffer);
    pairs.fill(pairs[0]);
  }else{
    const baked=new Uint16Array(raw,o+20*n,2*n);
    for(let i=0;i<n;i++){uv1[2*i]=baked[i];uv1[2*i+1]=baked[n+i]}
  }
  // A polygon with k corners contributes k-2 triangles. Allocate once
  // and leave the reserved primitive-restart index out of 16-bit meshes.
  const corners=new Uint8Array(raw,o+30*n,faces);
  const Index=n<=65535?Uint16Array:Uint32Array;
  if(n<3*faces||n>4*faces)throw Error('Invalid precinct face count');
  const ix=new Index(3*(n-2*faces));
  let v=0,j=0;
  for(let f=0;f<faces;f++){
    const k=corners[f];
    if(k!==3&&k!==4)throw Error('Invalid precinct face size');
    ix[j++]=v;ix[j++]=v+1;ix[j++]=v+2;
    if(k===4){ix[j++]=v;ix[j++]=v+2;ix[j++]=v+3}
    v+=k;
  }
  if(v!==n)throw Error('Inconsistent precinct face lengths');
  geo.setIndex(new T.BufferAttribute(ix,1));
  // Match Three's sphere exactly: furthest point from the box centre.
  geo.boundingBox=new T.Box3(new T.Vector3(x0,y0,z0),new T.Vector3(x1,y1,z1));
  const centre=geo.boundingBox.getCenter(new T.Vector3());
  let r2=0;
  for(let i=0;i<position.length;i+=3){
    const dx=centre.x-position[i],dy=centre.y-position[i+1],dz=centre.z-position[i+2];
    r2=Math.max(r2,dx*dx+dy*dy+dz*dz);
  }
  geo.boundingSphere=new T.Sphere(centre,Math.sqrt(r2));
  return geo;
}

// Run only on finished geometry() parts. Trims and facade builders still
// need the original, independent polygon corners. Share a vertex only when
// every stored component matches, including seams and baked-light UVs.
export function compactGeometry(g){
  const {position,uv,uv1,normal,color}=g.attributes;
  const n=position.count;
  if(n<512||!g.index||Object.keys(g.attributes).length!==5||
     !uv||!uv1||!normal||!color||Object.keys(g.morphAttributes).length)return;
  const matches=(a,type,width)=>a.count===n&&a.itemSize===width&&a.array instanceof type;
  if(!matches(position,Float32Array,3)||!matches(uv,Float32Array,2)||
    !matches(uv1,Uint16Array,2)||!matches(normal,Int8Array,3)||!matches(color,Uint16Array,3))return;
  // Compare float bits, not rounded coordinates. The hash is only a
  // starting slot; coincident corners often have different attributes.
  const words=a=>new Uint32Array(a.array.buffer,a.array.byteOffset,a.array.byteLength/4);
  const p=words(position),u=words(uv),v=words(uv1),b=normal.array,c=color.array;
  let size=1;
  while(size<n*1.5)size*=2;
  const table=new Uint32Array(size),remap=new Uint32Array(n),ids=g.index.array;
  let count=0;
  for(let k=0;k<ids.length;k++){
    const i=ids[k];
    if(remap[i])continue;
    const x=3*i;
    let hash=Math.imul(Math.imul(p[x],31)+p[x+1],31)+p[x+2]|0;
    hash^=u[i*2]^Math.imul(u[i*2+1],31)^v[i];
    hash=Math.imul(hash^(hash>>>16),0x85ebca6b);
    let slot=(hash^(hash>>>13))&(size-1);
    while(table[slot]){
      const j=table[slot]-1,y=j*3;
      if(p[x]===p[y]&&p[x+1]===p[y+1]&&p[x+2]===p[y+2]&&
        u[i*2]===u[j*2]&&u[i*2+1]===u[j*2+1]&&v[i]===v[j]&&
        b[x]===b[y]&&b[x+1]===b[y+1]&&b[x+2]===b[y+2]&&
        c[x]===c[y]&&c[x+1]===c[y+1]&&c[x+2]===c[y+2])break;
      slot=(slot+1)&(size-1);
    }
    if(!table[slot]){table[slot]=i+1;remap[i]=++count}
    else remap[i]=remap[table[slot]-1];
  }
  if(count>n*.98)return;
  // New arrays leave any sibling geometry intact. The stream order and
  // all draw ranges, triangle numbers and precomputed bounds stay fixed.
  const Index=count<=65535?Uint16Array:Uint32Array;
  const index=new Index(ids.length);
  // Reuse the now idle hash table for the inverse mapping.
  for(let k=0;k<ids.length;k++){
    const id=remap[ids[k]]-1;
    index[k]=id;
    table[id]=ids[k];
  }
  // Gather all channels at once while each source corner is hot.
  const xyz=new Float32Array(3*count),tex=new Float32Array(2*count);
  const baked=new Uint16Array(2*count),pairs=new Uint32Array(baked.buffer);
  const normals=new Int8Array(3*count),colors=new Uint16Array(3*count);
  const pos=position.array,coords=uv.array;
  for(let k=0;k<count;k++){
    const i=table[k],x=3*i,y=3*k;
    xyz[y]=pos[x];xyz[y+1]=pos[x+1];xyz[y+2]=pos[x+2];
    tex[2*k]=coords[2*i];tex[2*k+1]=coords[2*i+1];
    pairs[k]=v[i];
    normals[y]=b[x];normals[y+1]=b[x+1];normals[y+2]=b[x+2];
    colors[y]=c[x];colors[y+1]=c[x+1];colors[y+2]=c[x+2];
  }
  g.setAttribute('position',new T.BufferAttribute(xyz,3,position.normalized));
  g.setAttribute('uv',new T.BufferAttribute(tex,2,uv.normalized));
  g.setAttribute('uv1',new T.BufferAttribute(baked,2,uv1.normalized));
  g.setAttribute('normal',new T.BufferAttribute(normals,3,normal.normalized));
  g.setAttribute('color',new T.BufferAttribute(colors,3,color.normalized));
  g.setIndex(new T.BufferAttribute(index,1));
}

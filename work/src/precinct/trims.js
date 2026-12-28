import * as T from 'three';
import {bytes64} from '../assets.js';
import {runs} from './dress.js';

// Sills, head flashings, copings, movement joints and rain marks for every
// wall on campus that stands in the open. Openings and wall tops are measured
// from the models themselves (studio/facades/windows.py), so a part always
// sits on a real edge. Everything is instanced, in tiles that are drawn only
// while the camera is near enough to see parts this small.
const SIZE=48,SEEN=170;
const metal=new Set(['clad','micro','granite','glazing']);
const rows=(text,n)=>{const b=bytes64(text),f=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)),o=[];for(let i=0;i<f.length;i+=n)o.push(f.subarray(i,i+n));return o};
// Section of a sill or coping: falls to a rounded nose, with a throat below.
function profile(points){
  const g=new T.BufferGeometry(),p=[],n=[],id=[],N=points.length;
  for(let i=0;i<N;i++){
    const [y0,z0]=points[i],[y1,z1]=points[(i+1)%N],l=Math.hypot(y1-y0,z1-z0),k=p.length/3;
    const ny=(z1-z0)/l,nz=-(y1-y0)/l;
    for(const [x,y,z] of [[0,y0,z0],[1,y0,z0],[1,y1,z1],[0,y1,z1]]){p.push(x,y,z);n.push(0,-ny,-nz)}
    id.push(k,k+1,k+2,k,k+2,k+3);
  }
  for(const x of [0,1]){
    const k=p.length/3;for(const [y,z] of points){p.push(x,y,z);n.push(x?1:-1,0,0)}
    for(let i=1;i<N-1;i++)x?id.push(k,k+i,k+i+1):id.push(k,k+i+1,k+i);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(id);return g;
}
function sheet(){
  const g=new T.PlaneGeometry(1,1);g.translate(.5,-.5,0);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i));return g;
}
const shapes={
  sill:profile([[-.085,-.12],[-.085,.03],[-.07,.035],[-.07,.045],[-.085,.05],[-.085,.07],[-.03,.075],[-.012,.066],[.004,-.12]]),
  thin:profile([[-.05,-.06],[-.05,.045],[-.012,.05],[0,-.06]]),
  head:profile([[0,-.02],[0,.045],[.012,.045],[.028,-.02]]),
  cap:profile([[-.09,-.01],[-.09,.05],[.03,.056],[.05,-.34],[0,-.34],[0,-.01]]),
  joint:profile([[-.009,-.01],[-.009,.003],[.009,.003],[.009,-.01]])
};
// The roundel on the station lift tower, a lit box standing off the wall.
function roundel(){
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
  g.fillStyle='#a3172f';g.fillRect(0,0,512,512);g.translate(256,256);g.rotate(Math.PI/2);g.strokeStyle='#fff';g.lineWidth=39;g.lineCap='butt';
  g.beginPath();g.moveTo(0,-168);g.lineTo(0,168);g.moveTo(-92,0);g.lineTo(92,0);g.stroke();
  g.beginPath();g.arc(0,-150,96,.02,Math.PI-.02);g.stroke();g.beginPath();g.arc(0,150,96,Math.PI+.02,-.02);g.stroke();
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  const box=new T.CylinderGeometry(1.2,1.2,.22,48),mesh=new T.Mesh(box,[new T.MeshLambertMaterial({color:0x8d9194}),new T.MeshLambertMaterial({map}),new T.MeshLambertMaterial({color:0x8d9194})]);
  mesh.rotation.set(Math.PI/2,0,Math.PI,'YXZ');mesh.rotation.y=Math.PI+.05;mesh.rotation.z=0;
  mesh.position.set(126.72,97.85,-74.1);mesh.name='Station roundel';mesh.castShadow=true;mesh.userData.district=true;mesh.raycast=()=>{};return mesh;
}
// Planted ground behind the East Gate wall, where the terrain has a gap.
function bank({at:[x0,z0],step,w,h,y},material,day){
  const p=[],uv=[],id=new Int32Array(w*h).fill(-1),ix=[];
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(y[j*w+i]){id[j*w+i]=p.length/3;const x=x0+(i+.5)*step,z=z0+(j+.5)*step;p.push(x,y[j*w+i],z);uv.push(x,-z)}
  for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){const [a,b,c,d]=[id[j*w+i],id[j*w+i+1],id[j*w+w+i],id[j*w+w+i+1]];if(a>=0&&c>=0&&b>=0)ix.push(a,c,b);if(b>=0&&c>=0&&d>=0)ix.push(b,c,d)}
  const g=new T.BufferGeometry(),n=p.length/3;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('uv1',new T.Float32BufferAttribute(Array.from({length:n*2},(_,i)=>day[i%2]),2));
  g.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:n},()=>[.138,.188,.076]).flat(),3));
  g.setIndex(ix);g.computeVertexNormals();
  const m=new T.Mesh(g,material('lawn'));m.name='East Gate · bank';m.receiveShadow=true;m.userData.district=true;m.userData.noTrace=true;m.raycast=()=>{};return m;
}
export function trims(data){
  const chosen=[],at=new T.Vector3();
  function build(material,day=[1,1]){
    if(!data)return [];
    const tiles=new Map(),m4=new T.Matrix4(),c=new T.Color();
    const put=(m,shape,x,y,z,ax,az,L,tint,up=false,h=1,out=0)=>{
      const key=Math.floor(x/SIZE)+','+Math.floor(z/SIZE)+','+m+','+shape;
      if(!tiles.has(key))tiles.set(key,{m,shape,list:[],tints:[]});
      const nx=-az,nz=ax,t=tiles.get(key);x+=nx*out;z+=nz*out;
      if(up)m4.set(0,-ax,nx,x, L,0,0,y, 0,-az,nz,z, 0,0,0,1);
      else m4.set(ax*L,0,nx,x, 0,h,0,y, az*L,0,nz,z, 0,0,0,1);
      t.list.push(m4.clone());t.tints.push(tint);
    };
    const F=data.finishes;
    for(const [x,y,z,ax,az,w,h,deep,run,bare,head,f] of rows(data.openings,12)){
      const m=F[f],sheer=metal.has(m)||deep<.05;
      const over=head||bare?.06:0;
      if(bare)put(sheer?'metal':'concrete',sheer?'thin':'sill',x-ax*over,y,z-az*over,ax,az,w+2*over,sheer?0x9b9995:0xb9b2a8);
      if(head)put('metal','head',x-ax*.03,y+h,z-az*.03,ax,az,w+.06,0x8f8d89);
      if(run>.45)put('runs','sheet',x-ax*.08,y-.09,z-az*.08,ax,az,w+.16,0xffffff,false,Math.min(run,1.9),.006);
    }
    for(const [x,y,z,ax,az,L,f] of rows(data.copings,7)){
      const m=F[f],n=Math.max(1,Math.round(L/2.4));
      for(let i=0;i<n;i++)put('metal','cap',x+ax*(L*i/n+.004),y,z+az*(L*i/n+.004),ax,az,L/n-.008,metal.has(m)?0xa3a19d:0xb9b7b2);
      put('runs','sheet',x,y-.09,z,ax,az,L,0xffffff,false,1.9,.006);
    }
    for(const [x,y,z,ax,az,L,up] of rows(data.joints,7))put('paint','joint',x,y,z,ax,az,L,0x3a3533,!!up);
    const marks=runs(true),flat=sheet(),meshes=[roundel()];
    if(data.bank)meshes.push(bank(data.bank,material,day));
    for(const {m,shape,list,tints} of tiles.values()){
      const g=(shape==='sheet'?flat:shapes[shape]).clone(),n=g.attributes.position.count;
      g.setAttribute('uv1',new T.Float32BufferAttribute(Array.from({length:n*2},(_,i)=>day[i%2]),2));
      if(!g.attributes.uv)g.setAttribute('uv',new T.Float32BufferAttribute(Array.from({length:n},(_,i)=>[g.attributes.position.getX(i),g.attributes.position.getZ(i)]).flat(),2));
      g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(n*3).fill(1),3));
      const mesh=new T.InstancedMesh(g,m==='runs'?marks:material(m),list.length);
      list.forEach((q,i)=>{mesh.setMatrixAt(i,q);if(m!=='runs')mesh.setColorAt(i,c.setHex(tints[i]))});
      mesh.computeBoundingSphere();
      mesh.name='Campus · trims '+shape;mesh.userData.district=true;mesh.userData.decoration=true;mesh.userData.noTrace=true;mesh.raycast=()=>{};
      mesh.castShadow=shape==='sill'||shape==='cap';mesh.receiveShadow=m!=='runs';mesh.visible=false;
      chosen.push(mesh);meshes.push(mesh);
    }
    return meshes;
  }
  const choose=eye=>{for(const m of chosen){const s=m.boundingSphere;m.visible=at.copy(s.center).distanceTo(eye)-s.radius<(m.castShadow?SEEN:SEEN*.75)}};
  return {build,choose};
}

// Splits the campus data into what the opening view needs and the rest, which
// arrives after the page is ready. Lossless, and does nothing to a split file.
// CORE_MB is the compressed library geometry allowed before ready.
import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
const dir='../outputs/HKU Atlas/scenes/',CORE_MB=+(process.env.CORE_MB||10);
const load=name=>{const s=read(dir+name+'.js','utf8');return JSON.parse(s.slice(s.indexOf(',',s.indexOf('HKUload('))+1,s.lastIndexOf(')')))};
const save=(name,data)=>write(dir+name+'.js','globalThis.HKUload("'+name+'",'+JSON.stringify(data)+');\n');
const unzip=s=>gunzipSync(Buffer.from(s,'base64')),zip=b=>gzipSync(b,{level:9}).toString('base64');
// Parts lie end to end in one buffer.
const cut=(parts,raw)=>parts.map((p,i)=>({p,i,bytes:raw.subarray(p.o,parts[i+1]?.o??raw.length)}));
function pack(list){
  let o=0;const parts=list.map(({p,i,bytes})=>{const q={...p,i,o};o+=bytes.length;return q});
  return {parts,raw:zip(Buffer.concat(list.map(x=>x.bytes)))};
}

// The opening camera (world.js home), with a margin for wide windows.
const centre=[242.13485,140.33682,1.56367],az=-.97738,tilt=1.31423,range=243;
const eye=[centre[0]+range*Math.sin(tilt)*Math.sin(az),centre[1]+range*Math.cos(tilt),centre[2]+range*Math.sin(tilt)*Math.cos(az)];
const unit=v=>v.map(x=>x/Math.hypot(...v)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const forward=unit(centre.map((x,i)=>x-eye[i])),right=unit(cross(forward,[0,1,0])),up=cross(right,forward);
const tall=Math.tan(22*Math.PI/180),wide=tall*1.9;
function measure({p,bytes}){
  const xyz=new Float32Array(Uint8Array.from(bytes.subarray(0,p.n*12)).buffer),n=p.n;
  const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
  for(let a=0;a<3;a++)for(let v=0;v<n;v++){const x=xyz[a*n+v];lo[a]=Math.min(lo[a],x);hi[a]=Math.max(hi[a],x)}
  const corners=bytes.subarray(n*30,n*30+p.faces);let v=0,area=0;
  const at=k=>[xyz[k],xyz[n+k],xyz[2*n+k]];
  for(const k of corners){
    const a=at(v);
    for(let j=1;j<k-1;j++){const b=at(v+j),c=at(v+j+1);area+=Math.hypot(...cross(b.map((x,i)=>x-a[i]),c.map((x,i)=>x-a[i])))/2}
    v+=k;
  }
  const mid=lo.map((x,i)=>(x+hi[i])/2),r=Math.hypot(...hi.map((x,i)=>x-lo[i]))/2,d=mid.map((x,i)=>x-eye[i]),z=dot(d,forward);
  const seen=z>-r&&Math.abs(dot(d,right))<z*wide+r*Math.hypot(1,wide)&&Math.abs(dot(d,up))<z*tall+r*Math.hypot(1,tall);
  return {seen,area,size:gzipSync(bytes,{level:1}).length};
}

function library(){
  const data=load('library');
  if(data.split)return;
  const all=cut(data.parts,unzip(data.raw));
  // Lawns give the walk its daylight; sliding doors are wired up at the start.
  const first=new Set(all.filter(x=>x.p.m==='lawn'||x.p.place.split(':')[1]==='slide'));
  let used=0;for(const x of first)used+=measure(x).size*4/3;
  // Then whatever shows the most surface for its weight.
  for(const x of all.map(x=>({x,...measure(x)})).filter(y=>y.seen&&!first.has(y.x)).sort((a,b)=>b.area/b.size-a.area/a.size)){
    if(used+x.size*4/3>CORE_MB*1e6)continue;
    used+=x.size*4/3;first.add(x.x);
  }
  save('library-more',pack(all.filter(x=>!first.has(x))));
  // The scanned finishes stand in for these, except on small screens.
  const scanned=Object.keys(load('finishes').maps),plain={};
  for(const m of scanned)if(data.maps[m]){plain[m]=data.maps[m];delete data.maps[m]}
  save('library-plain',{maps:plain});
  // Drop trimmed sections of meshes which no longer exist.
  const have=new Set(['land','structures','trees'].flatMap(k=>(load('campus-'+k).items??[]).map(x=>x.id+'_'+x.p)));
  const extra=unzip(data.extra),kept=[],patch={};let o=0;
  for(const [key,p] of Object.entries(data.patch)){
    if(!have.has(key))continue;
    if(!p){patch[key]=p;continue}
    const size=p.n*10+p.faces*3*(p.n>65535?4:2),pad=(4-size%4)%4;
    kept.push(extra.subarray(p.o,p.o+size),Buffer.alloc(pad));patch[key]={...p,o};o+=size+pad;
  }
  const near=pack(all.filter(x=>first.has(x)));
  save('library',{...data,split:true,parts:near.parts,raw:near.raw,patch,extra:zip(Buffer.concat(kept))});
}

// Open with the real Main Campus facades. Only city tiles with a coarse
// substitute can wait. Keep the unsplit source for rebuilds and other tools.
function splitBuildings(){
  const full=load('models'),far=new Set(load('models-far').parts.map(p=>p.place));
  const opening=[],city=[];
  for(const part of cut(full.parts,unzip(full.raw))){
    const {place}=part.p;
    (place.startsWith('city:')&&far.has(place)?city:opening).push(part);
  }
  save('models-gap',{...pack(opening),replaces:[]});
  save('models-city',{...pack(city),replaces:[]});
}
library();splitBuildings();

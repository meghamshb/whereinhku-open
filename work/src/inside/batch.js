import * as T from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {finish} from './finish.js';
import {surfaces,surfaceMap,veneer,wallRepeat} from './surfaces.js';

// Geometry in the drawing's X/Z plane. The outward face of a fixture is +Z.
export const add=(p,n,d=1)=>[p[0]+n[0]*d,p[1]+n[1]*d];
export const diff=(a,b)=>[a[0]-b[0],a[1]-b[1]];
export const unit=v=>{const l=Math.hypot(...v)||1;return [v[0]/l,v[1]/l]};
export const mid=(a,b)=>[(a[0]+b[0])*.5,(a[1]+b[1])*.5];
export const tangent=n=>[n[1],-n[0]];
export const along=(p,n,d)=>add(p,tangent(n),d);
export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function edges(points,fn,closed=true){
  for(let i=0;i<points.length-(closed?0:1);i++){
    const a=points[i],b=points[(i+1)%points.length],len=dist(a,b);
    if(len>.005)fn(a,b,len,unit(diff(b,a)),i);
  }
}
export function inRing(p,ring){
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [xi,zi]=ring[i],[xj,zj]=ring[j];
    if((zi>p[1])!==(zj>p[1])&&p[0]<(xj-xi)*(p[1]-zi)/(zj-zi)+xi)inside=!inside;
  }
  return inside;
}
export function onFloor(p,areas){
  return areas.some(a=>inRing(p,a.outline)&&!a.holes.some(h=>inRing(p,h)));
}
export function bounds(points){
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
  for(const [x,z] of points){x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(z,y0);y1=Math.max(z,y1)}
  return {x0,x1,y0,y1,w:x1-x0,d:y1-y0,c:[(x1+x0)/2,(y1+y0)/2]};
}
export function paint(w,h,fn,repeat=false){
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d',{alpha:true});
  fn(ctx,w,h);
  return canvasTexture(canvas,repeat);
}
function canvasTexture(canvas,repeat){
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  if(repeat)map.wrapS=map.wrapT=T.RepeatWrapping;
  return map;
}
// Only immutable repeating finishes made with a fixed seed belong here.
// Independent texture wrappers keep each room's UV transforms and lifetime.
// Three counts GPU users per Source and sampler. Do not retain a closed room.
const finishes=new Map();
function repeatMap(key,make){
  const source=finishes.get(key)?.deref();
  if(source){
    const map=canvasTexture(source.data,true);
    map.source=source;
    return map;
  }
  const map=make();
  finishes.set(key,new WeakRef(map.source));
  return map;
}
function rng(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
}
function brushed(landing=false){
  const random=rng(8457);
  return paint(512,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,h*.094);
    for(const [t,a] of [[0,'#c9cfcb'],[.15,'#f9fcfd'],[.41,'#b3bfc3'],[.63,'#e8ebe8'],[.7,'#fff9ee'],[.9,'#b6c1c5'],[1,'#c9cfcb']])g.addColorStop(t,a);
    c.fillStyle=g;c.fillRect(0,0,w,h);
    if(landing){
      // Diffuse reflections of the soffit, bright corridor and darker floor.
      // Run them at the same height across the centre seam of both leaves.
      const light=c.createLinearGradient(0,0,0,h);
      for(const [t,col] of [[0,'#211f20b9'],[.09,'#35384059'],[.26,'#e6edff36'],
        [.292,'#fcf9d9a1'],[.317,'#e8eeff4a'],[.5,'#6d767e2c'],[.72,'#433e4145'],
        [.78,'#302c2a70'],[1,'#54423793']])light.addColorStop(t,col);
      c.fillStyle=light;c.fillRect(0,0,w,h);
    }
    for(let i=0;i<4379;i++){
      c.fillStyle=random()>.5?'#dbe2e416':'#36434809';
      c.fillRect(random()*w,random()*h,7+random()*156,random()*1.4);
    }
  },true);
}
function frost(){
  return paint(256,512,(ctx,w,h)=>{
    const grad=ctx.createLinearGradient(0,0,w*.26,h);
    for(const [p,c] of [[0,'#b2c5c9'],[.098,'#f2f8f8'],[.15,'#e1e9ec'],[.66,'#abc1c7'],[.74,'#8a9994'],[1,'#97adad']])grad.addColorStop(p,c);
    ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
    ctx.lineWidth=21;ctx.strokeStyle='#f2f7f73a';
    for(const col of [20,60,207]){ctx.beginPath();ctx.moveTo(col,0);ctx.lineTo(col-107,h);ctx.stroke()}
  },true);
}
function glass(){
  const r=rng(6453);
  return paint(1024,512,(c,w,h)=>{
    const tint=c.createLinearGradient(0,0,0,h);
    for(const [y,a] of [[0,'#475257'],[.14,'#6b7e83'],[.43,'#bdcfcf'],[.49,'#97abab'],[.62,'#768984'],[.79,'#727f75'],[1,'#8b9a97']])tint.addColorStop(y,a);
    c.fillStyle=tint;c.fillRect(0,0,w,h);
    // Through low-contrast glazing, the ceiling grid, linear luminaires and
    // the lower part of the interior are just visible. Rays add reflections.
    c.save();
    c.filter='blur(2.2px)';
    c.fillStyle='#31444a8a';c.fillRect(0,192,w,201);
    for(let i=-3;i<=12;i++){
      const x=i*108;
      c.fillStyle=i%5===0?'#c5cbba8a':'#b7c4bb5e';c.fillRect(x,199,96,164);
      c.fillStyle=i%4===0?'#5b756c88':'#d8d3ca3e';
      for(let k=0;k<7;k++)c.fillRect(x+3+13*k,201,9,156);
      c.fillStyle='#26393a77';c.fillRect(x,362,204,23);
      if(i%4===3)continue;
      const top=312+r()*25;
      c.fillStyle='#334045b3';c.fillRect(x+10,top,42,33);
      c.fillRect(x+29,top+33,5,365-top-33);
    }
    for(let k=0;k<5;k++){
      const depth=1/(1+k*.379);
      for(let i=-6;i<7;i++){
        const x=(i*428-53)*depth+w/2,y=270-240*depth;
        c.fillStyle='#fff5d4aa';c.fillRect(x,y,178*depth,12*depth*depth+1);
      }
    }
    c.restore();
    c.fillStyle='#e2f6f326';c.fillRect(0,0,w,h);
    for(let j=0;j<3;j++){
      const blur=c.createLinearGradient(331*j,0,331*j+245,97);
      blur.addColorStop(0,'#f2fffa00');blur.addColorStop(.72,'#f2fffa21');blur.addColorStop(1,'#f2fffa00');
      c.fillStyle=blur;c.fillRect(0,0,w,h);
    }
    c.fillStyle='#fff5cb27';c.fillRect(0,300,w,3);
  },true);
}
function paving(){
  const r=rng(321);
  return paint(1024,1024,(c,w,h)=>{
    const u=w/32;
    c.fillStyle='#766558';c.fillRect(0,0,w,h);
    c.lineWidth=1.55;
    // Two-by-one clay pavers with staggered right-angle joints.
    for(let y=-2;y<33;y++)for(let x=-2;x<33;x++){
      const side=(x-y+80)%4;
      if(side!==3&&side!==0)continue;
      const a=x*u,b=y*u;
      const width=side?u:2*u,height=side?2*u:u;
      c.fillStyle=['#b6785f','#bd765c','#b97c60','#985e4b','#c98565','#c38c70','#995546','#cc8d6d'][r()*8|0];
      c.fillRect(a+1,b+1,width-2,height-2);
      c.strokeStyle='#ffd1ad50';c.strokeRect(a+2,b+2,width-4,height-4);
    }
    const map=c.getImageData(0,0,w,h);
    for(let j=0;j<map.data.length;j+=4){
      const noise=(r()+r()-1)*17;
      for(let n=0;n<3;n++)map.data[j+n]+=noise;
    }
    c.putImageData(map,0,0);
  },true);
}
function periodTiles(green){
  const rand=rng(792);
  const n=green?18:4;
  return paint(1024,1024,(ctx,w,h)=>{
    const u=w/n;
    ctx.fillStyle=green?'#a4a38a':'#695548';ctx.fillRect(0,0,w,h);
    const poly=(cx,cy,r,s,tint,start=0,edge,line=.01*u)=>{
      ctx.beginPath();
      for(let j=0;j<s;j++){
        const a=(j+start)*Math.PI*2/s;
        const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;
        if(!j)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.closePath();ctx.fillStyle=tint;ctx.fill();
      if(edge){ctx.lineWidth=line;ctx.strokeStyle=edge;ctx.stroke()}
    };
    for(let y=-1;y<n+1;y++)for(let x=-1;x<n+1;x++){
      const a=(x+.5)*u,c=(y+.5)*u;
      if(green){
        const tint=['#767f54','#69794f','#697955','#69764f','#708059'][rand()*5|0];
        poly(a,c,u*.531,8,tint,.5);
        poly(x*u,y*u,u*.204,4,'#46573b',0);
      }else{
        const group=rand()>.5?'#bd6248':'#ba6344';
        ctx.fillStyle=group;ctx.fillRect(x*u+1,y*u+1,u-2,u-2);
        for(let j=0;j<6;j++){
          const r=u*(.5-j*.051);
          ctx.strokeStyle=j%2?'#9b513861':'#d087612e';ctx.lineWidth=.006*u;
          ctx.strokeRect(a-r,c-r,r*2,r*2);
        }
        for(const t of [-1,1])for(const axis of [0,1]){
          ctx.save();ctx.translate(a,c);ctx.rotate(axis*Math.PI/2);
          ctx.fillStyle='#323e39';ctx.fillRect(-.5*u,t*.456*u-.046*u,u,.092*u);
          ctx.fillStyle='#ba835f';ctx.fillRect(-.5*u,t*.456*u-.026*u,u,.052*u);
          ctx.fillStyle='#78533f';ctx.fillRect(-.5*u,t*.456*u-.004*u,u,.008*u);ctx.restore();
        }
      }
    }
    if(!green)for(let y=0;y<=n;y++)for(let x=0;x<=n;x++){
      const a=x*u,c=y*u;
      poly(a,c,u*.201,4,'#dac698',.5,'#374c4c',.021*u);
      poly(a,c,u*.149,8,'#456063',.5);
      for(let j of [-1,1])for(let k of [-1,1])poly(a+j*.142*u,c+k*.142*u,u*.045,4,'#4e7974',.5,'#253935',.011*u);
      for(let j=0;j<4;j++)poly(a+Math.cos(Math.PI*.5*j)*u*.094,c+Math.sin(Math.PI*.5*j)*u*.094,u*.058,4,'#dfd5b4',0);
      poly(a,c,u*.056,8,'#ac4d35',.5,'#f0d8ad');
    }
    const pixels=ctx.getImageData(0,0,w,h);
    for(let j=0;j<pixels.data.length;j+=4){
      const noise=(rand()+rand()-1)*26;
      for(let k=0;k<3;k++)pixels.data[j+k]+=noise;
    }
    ctx.putImageData(pixels,0,0);
  },true);
}
function weave(acoustic=false){
  const rand=rng(6635);
  return paint(512,512,(ctx,w,h)=>{
    const img=ctx.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const index=(x+y*w)*4;
      const dot=acoustic&&((x%8-4)**2+(y%8-4)**2<3.25);
      const v=dot?118:acoustic?246-13*rand():226+18*rand()-8*(y%2)-9*(x%2)-rand()*32;
      img.data.set([v,v,v,255],index);
    }
    ctx.putImageData(img,0,0);
  },true);
}
function tiles(kind){
  const rand=rng(75);
  const brick=kind==='brick',wood=kind==='oak',upper=kind==='ceiling',small=kind==='mosaic';
  const facing=kind==='facing';
  const rows=facing?48:brick?32:wood?16:small?24:8,cols=facing?24:brick?12:wood?1:rows;
  return paint(768,768,(c,w,h)=>{
    c.fillStyle=brick?'#4c403a':wood?'#866440':upper?'#b9b7ac':small?'#b49d83':'#c5c2b9';
    c.fillRect(0,0,w,h);
    for(let j=0;j<rows;j++){
      for(let i=0;i<cols;i++){
        const x=i*w/cols,y=j*h/rows;
        const grout=facing?1.42:brick?1.6:upper?2.5:1.25;
        const bg=facing?'#ddcdc1':brick?'#897363':wood?'#d5ac80':upper?'#fffdf7':small?((i===0||i===1||j===1||j===0)?'#999990':'#e5c6ac'):'#ede8df';
        c.fillStyle=bg;c.fillRect(x+grout,y+grout,w/cols-grout,h/rows-grout);
        c.fillStyle='rgba(37,31,22,'+rand()*(brick||wood?.15:.045)+')';
        c.fillRect(x+grout,y+grout,w/cols-grout,h/rows-grout);
        if(wood)for(let k=0;k<27;k++){
          c.fillStyle='rgba(70,32,7,'+rand()*.08+')';
          c.fillRect(rand()*w*.65,y+rand()*h/rows,rand()*w*.6,rand()*3);
        }
      }
    }
    const pixels=c.getImageData(0,0,w,h);
    for(let i=0;i<pixels.data.length;i+=4){
      const amount=(rand()-.5)*(brick?21:small?15:7);
      for(let k=0;k<3;k++)pixels.data[i+k]+=amount;
    }
    c.putImageData(pixels,0,0);
  },true);
}
const cube=new T.BoxGeometry(1,1,1);
// Weld only identical normals and texture coordinates, once per template.
// The seam and the cylinder caps retain their own vertices.
const cushion=mergeVertices(new RoundedBoxGeometry(1,1,1,1,.107),1e-6);
const cyl=mergeVertices(new T.CylinderGeometry(.5,.5,1,12),1e-6);
const fineTube=mergeVertices(new T.CylinderGeometry(.5,.5,1,8),1e-6);
const smallOval=new T.SphereGeometry(.5,12,8);
const rounded=new T.SphereGeometry(.5,20,14);
const up=new T.Vector3(0,1,0);
const vx=new T.Vector3();
const normal=new T.Vector3();
const spin=new T.Quaternion(),matrix=new T.Matrix4();
const white=new T.Color(0xffffff);
const v3=(x,y,z)=>new T.Vector3(x,y,z);
function compactAttribute(values,signed){
  const scale=signed?32767:65535;
  const data=signed?new Int16Array(values.length):new Uint16Array(values.length);
  for(let i=0;i<values.length;i++){
    const v=values[i];
    if(!Number.isFinite(v))throw new Error('Invalid interior '+(signed?'normal':'colour')+' at component '+i);
    if(v>1||v<(signed?-1:0))return new T.Float32BufferAttribute(values,3);
    data[i]=Math.round(v*scale);
  }
  return new T.BufferAttribute(data,3,true);
}
export class Batch {
  constructor(parent,shared=new Map(),lighting=null){
    this.parent=parent;this.lighting=lighting;
    this.parts=new Map();this.shared=shared;
  }
  material(key){
    if(!this.shared.has(key)){
      const textured=['brick','mosaic','oak','ceiling','facing'].includes(key);
      let opts={vertexColors:true,roughness:.84,metalness:0,side:T.DoubleSide};
      if(textured)opts.map=repeatMap(key,()=>tiles(key));
      if(surfaces[key]){
        opts.map=repeatMap(key,()=>surfaceMap(key,paint,rng(263)));
        opts.roughness=surfaces[key].rough;
        opts.bumpMap=opts.map;
        opts.bumpScale=surfaces[key].bump??(['carpet','stripe','quarters','planks','loopPile'].includes(key)?.00056:.0021);
      }
      if(key==='paving')opts.map=repeatMap(key,paving);
      if(key==='walnut'){opts.map=repeatMap(key,()=>veneer(paint,rng(45)));opts.roughness=.54}
      if(key==='heritage'||key==='olive'){opts.map=repeatMap(key,()=>periodTiles(key==='olive'));opts.roughness=.512}
      if(key==='fabric'||key==='acoustic'){opts.map=repeatMap(key,()=>weave(key==='acoustic'));opts.roughness=.96}
      if(key==='leather'){
        opts.roughness=.394;
        opts.bumpMap=repeatMap('fabric',weave);opts.bumpScale=.00038;
      }
      if(key==='brushed'||key==='liftSteel'){
        opts.map=repeatMap(key,()=>brushed(key==='liftSteel'));opts.roughness=.34;opts.metalness=.16;
      }
      if(key==='foliage'){opts.roughness=.71;opts.metalness=0}
      if(key==='metal'){opts.roughness=.39;opts.metalness=.37}
      if(key==='frost'){opts.map=repeatMap(key,frost);opts.roughness=.41;opts.metalness=.093}
      if(key==='glass'){opts.roughness=.24;opts.metalness=.28}
      if(key==='window'){opts.roughness=.32;opts.metalness=.11;opts.map=repeatMap(key,glass)}
      const mat=key==='lamp'?new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}):new T.MeshStandardMaterial(opts);
      finish(mat,key);
      this.shared.set(key,mat);
    }
    return this.shared.get(key);
  }
  group(key){
    if(!this.parts.has(key))this.parts.set(key,{v:[],c:[],uv:[],n:[],i:[]});
    return this.parts.get(key);
  }
  emit(key,geo,mat,color,sizes){
    const {position:p,normal:n,uv:u}=geo.attributes;
    const data=this.group(key);
    const base=data.v.length/3;
    const tint=color===0xffffff?white:new T.Color(color);
    const texSize=surfaces[key]?.scale??(key==='fabric'?1.3:key==='acoustic'?1.18:key==='window'?2.13:key==='paving'?3.35:key==='brick'?2.72:key==='mosaic'?3.3:key==='oak'?2.1:4.8);
    const axes=new T.Matrix3().getNormalMatrix(mat);
    for(let i=0;i<p.count;i++){
      vx.fromBufferAttribute(p,i).applyMatrix4(mat);
      normal.fromBufferAttribute(n,i).applyMatrix3(axes).normalize();
      data.v.push(vx.x,vx.y,vx.z);
      data.n.push(normal.x,normal.y,normal.z);
      const shade=key==='lamp'?1:.83+.17*Math.min(1,Math.max(0,vx.y)*1.8);
      data.c.push(tint.r*shade,tint.g*shade,tint.b*shade);
      if(geo===cube){
        const side=Math.abs(n.getX(i))>.5,top=Math.abs(n.getY(i))>.5;
        const sx=sizes[side?2:0],sy=sizes[top?2:1];
        if(key==='liftPanel')data.uv.push((vx.x+vx.z)/texSize,vx.y/texSize);
        else if(key==='veneer')data.uv.push(u.getY(i)*sy,u.getX(i)*sx);
        else if(key==='corridorWall'||key==='corridorLining'||key==='glassBlock'){
          const scale=key==='glassBlock'?texSize:wallRepeat;
          data.uv.push(u.getX(i)*sx/scale,vx.y/scale);
        }
        else if(key==='walnut')data.uv.push(u.getY(i)*sy*.501,u.getX(i)*sx*.427);
        else if(key==='frost'||key==='brushed'||key==='liftSteel'||key==='litBoard')data.uv.push(u.getX(i),u.getY(i));
        else if(key==='window')data.uv.push((vx.x+vx.z)*.125,u.getY(i));
        else data.uv.push(u.getX(i)*sx/texSize,u.getY(i)*sy/texSize);
      }else data.uv.push(u.getX(i),u.getY(i));
    }
    if(geo.index){for(const i of geo.index.array)data.i.push(i+base)}
    else for(let i=0;i<p.count;i++)data.i.push(i+base);
  }
  box(p,y,w,h,d,color,key='solid',face=[0,1],roll=0){
    if(Math.min(w,h,d)<.001)return;
    this.lighting?.fixture(p,y,w,h,d,key,face);
    const yaw=Math.atan2(face[0],face[1]);
    if(roll)spin.setFromEuler(new T.Euler(0,yaw,roll,'YXZ'));
    else spin.setFromAxisAngle(up,yaw);
    matrix.compose(v3(p[0],y,p[1]),spin,v3(w,h,d));
    this.emit(key,cube,matrix,color,[w,h,d]);
  }
  relief(p,y,face,shape,w,h,depth,col,key='metal'){
    // Extrude in the local XY plane, then align the outward normal to the wall.
    const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:10});
    spin.setFromAxisAngle(up,Math.atan2(...face));
    matrix.compose(v3(p[0],y,p[1]),spin,v3(w,h,1));
    this.emit(key,geo,matrix,col);
    geo.dispose();
  }
  cushion(p,y,w,h,d,col,key,angle=0,tilt=0){
    spin.setFromEuler(new T.Euler(tilt,angle,0,'YXZ'));
    matrix.compose(v3(p[0],y,p[1]),spin,v3(w,h,d));
    this.emit(key,cushion,matrix,col,[w,h,d]);
  }
  deck(a,b,width,thickness,tint,key='solid',pad=0){
    const forward=v3(...b).sub(v3(...a));
    const distance=forward.length();if(distance<.002)return;
    forward.normalize();
    const center=v3(...a).lerp(v3(...b),.5);
    const right=new T.Vector3().crossVectors(forward,up).normalize();
    const top=new T.Vector3().crossVectors(right,forward);
    const sizes=[distance+pad,thickness,width];
    spin.setFromRotationMatrix(matrix.makeBasis(forward,top,right));
    matrix.compose(center,spin,v3(...sizes));
    this.emit(key,cube,matrix,tint,sizes);
  }
  strip(a,b,y,h,d,color,key='solid'){
    const dir=unit(diff(b,a));
    this.box(mid(a,b),y,dist(a,b),h,d,color,key,[-dir[1],dir[0]]);
  }
  pipe(a,b,diameter,color,key='solid',section=diameter<.035?fineTube:cyl){
    const x=v3(...a),y=v3(...b);
    const direction=y.clone().sub(x);
    const l=direction.length();if(l<.002)return;
    spin.setFromUnitVectors(up,direction.normalize());
    matrix.compose(x.add(y).multiplyScalar(.5),spin,v3(diameter,l,diameter));
    this.emit(key,section,matrix,color);
  }
  post(p,y,h,dia,color,key='solid'){
    this.lighting?.fixture(p,y,dia,h,dia,key);
    this.pipe([p[0],y-h/2,p[1]],[p[0],y+h/2,p[1]],dia,color,key);
  }
  oval(p,y,w,h,d,color,key='solid',tilt=[0,0,0]){
    spin.setFromEuler(new T.Euler(...tilt));
    matrix.compose(v3(p[0],y,p[1]),spin,v3(w,h,d));
    this.emit(key,Math.max(w,h,d)<.125?smallOval:rounded,matrix,color);
  }
  // Folded leaves with raised midribs and drooping tips. Position, colour
  // and orientation are reproducible across route changes and saved renders.
  leaf(p,y,w,h,d,color,count=31){
    const data=this.group('foliage'),tint=new T.Color(color);
    const r=rng((p[0]*91833+p[1]*30591+y*62851)|0);
    const phase=r()*Math.PI*2;
    for(let i=0;i<count;i++){
      const turn=phase+i*2.39996+r()*.433,dx=Math.cos(turn),dz=Math.sin(turn);
      const t=(i+.5)/count,curl=.126+r()*.31;
      const spread=Math.sqrt(1-t*.823)*(.41+r()*.257);
      const reach=h*(.29+t*.753+r()*.21);
      const rootX=p[0]+w*(r()-.5)*.36,rootZ=p[1]+d*(r()-.5)*.36;
      const rootY=y-h*(.47+r()*.092);
      const broad=Math.min(w,d)*(.09+r()*.069);
      const bright=.716+.41*t+r()*.559;
      const base=data.v.length/3;
      const vertex=(m,a,raise,shade)=>{
        const x=rootX+w*spread*m*dx+dz*broad*a,z=rootZ+d*spread*m*dz-dx*broad*a;
        data.v.push(x,rootY+reach*raise,z);
        normal.set(dx*(m-.5)*1.2+a*dz*.473,.49+.472*m,dz*(m-.5)*1.2-a*dx*.473).normalize();
        data.n.push(normal.x,normal.y,normal.z);
        data.uv.push(m,a*.5+.5);
        const v=shade*bright;
        data.c.push(tint.r*v*(1+.183*m),tint.g*v,tint.b*v*(1.18-.235*m));
      };
      vertex(0,0,0,.31);
      vertex(.35,-.851,.679,.813);
      vertex(.41,0,.826,1);
      vertex(.35,.852,.688,.691);
      vertex(.726,-.727,.846,.899);
      vertex(.747,0,.948,1.16);
      vertex(.726,.715,.864,.782);
      vertex(1,0,1-curl,1.071);
      for(const k of [0,1,2,0,2,3,1,4,2,2,4,5,2,6,3,2,5,6,4,7,5,5,7,6])data.i.push(base+k);
    }
  }
  plate(outline,y,color,key='solid',holes=[],ceiling=false){
    const path=outline.map(p=>new T.Vector2(...p));
    const cutouts=holes.map(h=>h.map(p=>new T.Vector2(...p)));
    const faces=T.ShapeUtils.triangulateShape(path,cutouts);
    const data=this.group(key);
    const base=data.v.length/3;
    const tint=new T.Color(color);
    const scale=key==='boards'||key==='veneer'||this.shared.get(key)?.userData.metreUV?1:surfaces[key]?.scale??(key==='heritage'?2.421:key==='olive'?3.107:key==='mosaic'?3.3:key==='oak'?2.1:4.8);
    for(const p of [path,...cutouts].flat()){
      data.v.push(p.x,y,p.y);
      data.n.push(0,ceiling?-1:1,0);data.c.push(tint.r,tint.g,tint.b);data.uv.push(p.x/scale,p.y/scale);
    }
    for(const [a,b,c] of faces)data.i.push(base+a,base+(ceiling?b:c),base+(ceiling?c:b));
  }
  flush(compact=false){
    for(const [key,g] of this.parts){
      if(!g.v.length)continue;
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(g.v,3));
      // Retain full precision for the coordinates and UVs. Normalized
      // attributes also decode on the CPU for the secondary ray atlas.
      const normal=compact?compactAttribute(g.n,true):new T.Float32BufferAttribute(g.n,3);
      const color=compact?compactAttribute(g.c,false):new T.Float32BufferAttribute(g.c,3);
      geometry.setAttribute('normal',normal);
      geometry.setAttribute('color',color);
      geometry.setAttribute('uv',new T.Float32BufferAttribute(g.uv,2));
      geometry.setIndex(g.i);geometry.computeBoundingSphere();
      const m=new T.Mesh(geometry,this.material(key));
      m.name='Interior · '+key;m.castShadow=key!=='lamp';m.receiveShadow=key!=='lamp';
      this.parent.add(m);
    }
    this.parts.clear();
  }
}


// Use the wall direction on angled lobbies such as Cheng Yu Tung Tower.
// A bounding box would put the buttons on the wrong side of the corridor.
export function liftWall(obj){
  const forward=({n:[0,-1],e:[1,0],w:[-1,0],s:[0,1]})[obj.face||'s'];
  const {c}=bounds(obj.outline);
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
  let best,score=0;
  edges(obj.outline,(a,z,len,d,index)=>{
    const m=mid(a,z);
    const n=[-d[1],d[0]];
    if(dot(n,diff(m,c))<0){n[0]*=-1;n[1]*=-1}
    const rank=dot(n,forward);
    if(rank>.5&&rank**4*len>score){
      score=rank**4*len;
      best={edge:add(m,n,.081),wall:m,index,n,wide:len};
    }
  });
  return best;
}

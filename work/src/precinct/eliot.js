import * as T from 'three';
import site from './eliotCourt.json';
import {grid,sin,cos,onPlan} from './grid.js';

// Levels come from the survey, finishes from site photographs. The aerial
// picture that used to cover this ground had whole tree crowns baked into it.
const scene=(e,n,h)=>{const [x,y,z]=grid(e,n,h);return [x,z,-y]};
const heading=(e,n,h=0)=>[cos*e+sin*n,h,-(cos*n-sin*e)];
const finishes={red:['plaza',0xb87560],cream:['podiumTile',0xe9d0a4],band:['podiumTile',0xa87c5a],emblem:['driveTile',0xffffff],
  lawn:['lawn',0xffffff],bed:['soil',0x6f5d47],court:['tile',0xd5d2cb],lane:['plaza',0xc08a6c]};
const skins={stone:['ashlar',0xb4afa3],bronze:['mbRibbed',0x8d7a69],brick:['brick',0x93584a]};
const white=0xece9e1,terracotta=0xd07a4c,granite=0xc7c0b2;

class Pile{
  constructor(){this.sets=new Map();this.tone=new T.Color()}
  // Points and normals in the campus grid. Every polygon is convex.
  face(m,points,normal,uv,tint){
    const key=m;if(!this.sets.has(key))this.sets.set(key,{p:[],n:[],uv:[],c:[],i:[]});
    const s=this.sets.get(key),base=s.p.length/3,each=Array.isArray(normal[0]);
    this.tone.setHex(tint);
    points.forEach((q,i)=>{s.p.push(...scene(...q));s.n.push(...heading(...(each?normal[i]:normal)));s.uv.push(...uv[i]);s.c.push(this.tone.r,this.tone.g,this.tone.b)});
    const [a,b,c]=[0,1,2].map(i=>points[i]),n=each?normal[0]:normal,x=b.map((v,i)=>v-a[i]),y=c.map((v,i)=>v-a[i]);
    const facing=(x[1]*y[2]-x[2]*y[1])*n[0]+(x[2]*y[0]-x[0]*y[2])*n[1]+(x[0]*y[1]-x[1]*y[0])*n[2];
    for(let k=1;k<points.length-1;k++)s.i.push(...(facing<0?[base,base+k+1,base+k]:[base,base+k,base+k+1]));
  }
  // An upright slab between two points, with its own top and end faces.
  slab(m,a,b,width,low,high,tint){
    const d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<.01)return;
    const u=[(b[0]-a[0])/d,(b[1]-a[1])/d],n=[-u[1],u[0]],w=width/2;
    const at=(p,s,h)=>[p[0]+n[0]*w*s,p[1]+n[1]*w*s,h];
    const [la,lb]=[low,low].map((v,i)=>typeof v==='number'?v:v[i]),[ha,hb]=[high,high].map((v,i)=>typeof v==='number'?v:v[i]);
    for(const s of [-1,1])this.face(m,[at(a,s,la),at(b,s,lb),at(b,s,hb),at(a,s,ha)],[n[0]*s,n[1]*s,0],[[0,la],[d,lb],[d,hb],[0,ha]],tint);
    this.face(m,[at(a,-1,ha),at(b,-1,hb),at(b,1,hb),at(a,1,ha)],[0,0,1],[[0,0],[d,0],[d,width],[0,width]],tint);
    this.face(m,[at(a,-1,la),at(b,-1,lb),at(b,1,lb),at(a,1,la)],[0,0,-1],[[0,0],[d,0],[d,width],[0,width]],tint);
    for(const [p,s,l,h] of [[a,-1,la,ha],[b,1,lb,hb]])this.face(m,[at(p,-1,l),at(p,1,l),at(p,1,h),at(p,-1,h)],[u[0]*s,u[1]*s,0],[[0,l],[width,l],[width,h],[0,h]],tint);
  }
  turn(m,[e,n],rings,sides,tint,from=0,to=Math.PI*2){
    for(let j=0;j<rings.length-1;j++){
      const [r0,h0]=rings[j],[r1,h1]=rings[j+1],l=Math.hypot(r1-r0,h1-h0)||1,nr=(h1-h0)/l,nh=(r0-r1)/l;
      for(let k=0;k<sides;k++){
        const [a,b]=[k,k+1].map(i=>from+(to-from)*i/sides),dir=q=>[Math.cos(q),Math.sin(q)];
        const at=(q,r,h)=>[e+dir(q)[0]*r,n+dir(q)[1]*r,h],nm=q=>[dir(q)[0]*nr,dir(q)[1]*nr,nh];
        const w=(r,q)=>(q-from)*Math.max(r0,r1);
        this.face(m,[at(a,r0,h0),at(b,r0,h0),at(b,r1,h1),at(a,r1,h1)],[nm(a),nm(b),nm(b),nm(a)],[[w(r0,a),h0],[w(r0,b),h0],[w(r1,b),h1],[w(r1,a),h1]],tint);
      }
    }
  }
}
// Resample a path to a smooth line of nearly equal steps.
function smooth(points,step){
  const curve=new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(x,y,0)),false,'centripetal');
  const n=Math.max(2,Math.round(curve.getLength()/step));
  return curve.getSpacedPoints(n).map(p=>[p.x,p.y]);
}
const baluster=[[.036,0],[.04,.03],[.03,.055],[.047,.13],[.062,.2],[.05,.29],[.031,.37],[.029,.41],[.043,.44],[.043,.47]];
// White coping and plinth with terracotta vases between them.
function balustrade(pile,line,height,ends=true){
  let along=0,next=.12;
  line.slice(1).forEach((b,i)=>{
    const a=line[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]),[ha,hb]=[height(i),height(i+1)],over=(t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    const p=over(-.02),q=over(1.02);
    pile.slab('stone',p,q,.25,[ha,hb],[ha+.2,hb+.2],white);
    pile.slab('stone',p,q,.17,[ha+.67,hb+.67],[ha+.73,hb+.73],white);
    pile.slab('stone',p,q,.27,[ha+.73,hb+.73],[ha+.86,hb+.86],white);
    for(;next<along+d;next+=.205){
      const t=(next-along)/d,h=ha+(hb-ha)*t+.2;
      pile.turn('stone',over(t),baluster.map(([r,z])=>[r,h+z]),8,terracotta);
    }
    along+=d;
  });
  if(ends)for(const i of [0,line.length-1]){
    const [e,n]=line[i],h=height(i);
    pile.slab('stone',[e-.19,n],[e+.19,n],.38,h-.1,h+.95,white);
    pile.slab('stone',[e-.23,n],[e+.23,n],.46,h+.95,h+1.04,white);
  }
}
function fountain(pile){
  const G=104.09,L=108.5,U=109.84;
  const inner={
    left:[[218.4,-38.7],[218.6,-39.6],[219.1,-40.3],[220,-41],[221,-41.5],[222,-41.65],[223,-41.5],[223.8,-41.15]],
    right:[[232.75,-33.8],[233,-35],[233,-35.9],[232.7,-36.8],[232.1,-37.8],[231.3,-38.5],[230,-39]]};
  const outer={
    left:[[216.15,-39.4],[216.5,-40.5],[217.1,-41.5],[218,-42.5],[219,-43.15],[220.3,-43.7],[222,-44.05],[223.5,-43.9],[225,-43.35]],
    right:[[235,-32.9],[235.4,-34.5],[235.3,-36],[234.9,-37.8],[234.1,-39.2],[233,-40.3],[231.8,-41],[230.45,-41.4]]};
  const N=28;
  for(const side of ['left','right']){
    const at=points=>{const l=smooth(points,.05),k=l.length-1;return Array.from({length:N+1},(_,i)=>l[Math.round(k*i/N)])};
    const a=at(inner[side]),b=at(outer[side]);
    // Two level paces at the top, risers of 157 mm below them.
    const rise=(L-G)/N,h=i=>G+Math.min(N,i)*rise;
    for(let i=0;i<N;i++){
      const z=h(i+1),quad=[a[i],a[i+1],b[i+1],b[i]];
      pile.face('path',quad.map(p=>[...p,z]),[0,0,1],quad.map(p=>[p[0],p[1]]),0xd9b8a4);
      const d=[a[i+1][0]-a[i][0],a[i+1][1]-a[i][1]],l=Math.hypot(...d);
      pile.face('path',[[...a[i],z-rise],[...b[i],z-rise],[...b[i],z],[...a[i],z]],[-d[0]/l,-d[1]/l,0],[[0,0],[2,0],[2,rise],[0,rise]],0xa87f6b);
      // Pale nosing.
      const nose=[a[i],b[i],...[b,a].map(s=>[s[i][0]+(s[i+1][0]-s[i][0])*.17,s[i][1]+(s[i+1][1]-s[i][1])*.17])];
      pile.face('granite',nose.map(p=>[...p,z+.004]),[0,0,1],nose.map(p=>[p[0],p[1]]),0xd5cbbb);
    }
    for(const line of [a,b]){
      line.slice(1).forEach((q,i)=>pile.slab('brick',line[i],q,.2,G-.1,[h(i)+.02,h(i+1)+.02],0xa25c49));
      balustrade(pile,line,h);
    }
  }
  // Landing over the drum and the flight up to the terrace.
  const landing=[[223.8,-41.15],[230,-39],[230.45,-41.4],[225,-43.35]];
  pile.face('path',landing.map(p=>[...p,L]),[0,0,1],landing,0xdcb7a0);
  pile.slab('brick',landing[0],landing[1],.24,G-.1,L,0xa25c49);
  balustrade(pile,smooth([landing[0],landing[1]],.8),()=>L);
  const foot=[[225,-43.35],[230.45,-41.4]],head=[[226.05,-46.3],[231.55,-44.35]],count=8,rise=(U-L)/count;
  const mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],n=[-.337,.942];
  for(let i=0;i<count;i++){
    const run=.8/count,q=[mix(foot[0],head[0],i*run),mix(foot[1],head[1],i*run),mix(foot[1],head[1],i===count-1?1.12:(i+1)*run),mix(foot[0],head[0],i===count-1?1.12:(i+1)*run)],z=L+(i+1)*rise;
    pile.face('path',q.map(p=>[...p,z]),[0,0,1],q,0xd9b8a4);
    pile.face('path',[[...q[0],z-rise],[...q[1],z-rise],[...q[1],z],[...q[0],z]],[...n,0],[[0,0],[5.8,0],[5.8,rise],[0,rise]],0xa87f6b);
    const nose=[q[0],q[1],mix(q[1],q[2],.16),mix(q[0],q[3],.16)];
    pile.face('granite',nose.map(p=>[...p,z+.004]),[0,0,1],nose,0xd5cbbb);
  }
  for(const k of [0,1]){
    const top=mix(foot[k],head[k],1.14);
    const line=smooth([foot[k],top],.42),h=i=>L+(U-L)*Math.min(1,i/(line.length-1)/.72);
    line.slice(1).forEach((q,i)=>pile.slab('brick',line[i],q,.2,G-.1,[h(i)+.03,h(i+1)+.03],0xa25c49));
    balustrade(pile,line,h);
  }
  // Three stepped planters divide the flight.
  const pots=[[227.72,-42.55,109.42],[228.02,-43.45,110.02],[228.36,-44.45,110.6]];
  for(const [e,p,z] of pots){
    pile.turn('hwClinker',[e,p],[[.5,L],[.5,z-.08],[.55,z-.08],[.55,z],[.43,z],[.43,z-.1],[0,z-.1]],20,0xd9b9a4);
  }
  // The drum, its overflowing lip and the pool.
  const c=[226.9,-40.05],from=.337,to=from+Math.PI;
  pile.turn('hwClinker',c,[[2.95,G],[2.95,106.72]],40,0xc9ab98,from,to);
  pile.turn('granite',c,[[2.95,106.72],[3.12,106.78],[3.14,107.02],[3.05,107.1],[2.66,107.1],[2.62,106.9]],40,0xc4b8a4,from,to);
  pile.turn('water',c,[[2.62,106.99],[0,106.99]],40,0x86a19e,from,to);
  for(const [r,a,s] of [[1.35,.95,.42],[1.5,1.75,.55],[1.1,2.5,.48],[.55,1.5,.62]]){
    const at=[c[0]+Math.cos(from+a)*r,c[1]+Math.sin(from+a)*r];
    pile.turn('outcrop',at,[[s*1.15,106.9],[s*1.05,107.12],[s*.72,107.32],[s*.24,107.44],[0,107.45]],9,0xcfc6b6);
  }
  const rim=[...smooth([[218.5,-38.65],[220.2,-37.5],[222.5,-36.15],[225.5,-34.85],[228.5,-34.05],[230.6,-34],[232.7,-34.4]],.55)];
  const pool=[...rim,...inner.right.slice(1),...inner.left.slice().reverse()];
  const flat=pool.map(p=>new T.Vector2(...p));
  for(const t of T.ShapeUtils.triangulateShape(flat,[]))pile.face('water',t.map(i=>[...pool[i],G+.24]),[0,0,1],t.map(i=>pool[i]),0x7f9c9a);
  rim.slice(1).forEach((q,i)=>{pile.slab('hwClinker',rim[i],q,.34,G-.05,G+.34,0xc9ab98);pile.slab('granite',rim[i],q,.46,G+.34,G+.42,0xd3cabb)});
  return pots.map(([e,p,z])=>({kind:'shrubs',at:scene(e,p,z-.05),w:.85,h:.75,d:.85,seed:Math.round(e*31)}));
}
function random(i){return ()=>((i=Math.imul(i,1664525)+1013904223>>>0)/4294967296)}
const inside=(poly,x,y)=>{let k=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[c,d]=poly[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)k=!k}return k};

export function eliotCourt(){
  const pile=new Pile(),plants=fountain(pile);
  const angle=.3387,ca=Math.cos(angle),sa=Math.sin(angle);
  for(const [name,list] of Object.entries(site.surfaces)){
    const [m,tint]=finishes[name],lift=name==='red'?.028:.02;
    for(let i=0;i<list.length;i+=9){
      const t=[0,3,6].map(k=>[list[i+k]/100,list[i+k+1]/100,list[i+k+2]/100+lift]);
      pile.face(m,t,[0,0,1],t.map(([x,y])=>[x*ca+y*sa,-x*sa+y*ca]),tint);
    }
  }
  for(const [name,list] of Object.entries(site.walls)){
    const [m,tint]=skins[name];
    for(let i=0;i<list.length;i+=18){
      const n=[list[i+3]/100,list[i+4]/100,0],l=Math.hypot(n[0],n[1]);n[0]/=l;n[1]/=l;
      for(const s of [1,-1]){
        const t=[0,6,12].map(k=>[list[i+k]/100+n[0]*.03*s,list[i+k+1]/100+n[1]*.03*s,list[i+k+2]/100]);
        pile.face(m,t,[n[0]*s,n[1]*s,0],t.map(p=>[p[0]*-n[1]+p[1]*n[0],p[2]]),tint);
      }
    }
  }
  for(const line of site.kerbs)line.slice(1).forEach((b,i)=>pile.slab('granite',line[i],b,.15,b[2]-.05,b[2]+.13,granite));
  // Planting: tall garden trees over a low mixed understorey.
  const rand=random(61873);
  const level={east:104.1,west:104.1,corner:110.38,garden:109.9,annex:111.2,lane:110.6,mayEast:117.6,mayWest:117.7,bank:118.6,mayDoor:117.3};
  const spacing={east:[5.4,8,10.4],west:[5.2,7.4,9.6],corner:[5.2,7.5,11],garden:[5,6,8.5],annex:[4.4,4.4,6],mayEast:[4.8,7,10],mayWest:[4.6,4.5,7],bank:[6,5,8]};
  const route=[[203.65,-84],[203.2,-74],[202.75,-70.36],[208,-63.5],[216.63,-53.35],[222,-51.2],[228,-49]];
  const clear=(x,y,r)=>route.every((a,i)=>{const b=route[i+1];if(!b)return true;const d=[b[0]-a[0],b[1]-a[1]],t=Math.max(0,Math.min(1,((x-a[0])*d[0]+(y-a[1])*d[1])/(d[0]**2+d[1]**2)));return Math.hypot(x-a[0]-d[0]*t,y-a[1]-d[1]*t)>r});
  for(const [name,poly] of Object.entries(site.beds)){
    const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]),[x0,x1,y0,y1]=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)],z=level[name];
    const fits=(x,y,r)=>[[0,0],[r,0],[-r,0],[0,r],[0,-r]].every(([a,b])=>inside(poly,x+a,y+b))&&clear(x,y,1.35+r);
    for(let y=y0;y<y1;y+=1.5)for(let x=x0;x<x1;x+=1.5){
      const px=x+rand()*.9,py=y+rand()*.9,tall=rand();if(!fits(px,py,.55))continue;
      const kind=tall>.8?'laurel':tall>.62?'shrubs':tall>.56?'flower':'groundcover',h=kind==='groundcover'?.42+.2*rand():.6+.55*rand();
      plants.push({kind,at:scene(px,py,z),w:1.75,d:1.75,h,seed:Math.floor(rand()*9e6)});
    }
    const gap=spacing[name];if(!gap)continue;
    const placed=[];
    for(let k=0;k<260;k++){
      const x=x0+(x1-x0)*rand(),y=y0+(y1-y0)*rand();
      if(!fits(x,y,1.1)||placed.some(p=>Math.hypot(p[0]-x,p[1]-y)<gap[0]))continue;
      placed.push([x,y]);
      // Keep the crowns beside the fountain low enough to see the hall.
      const near=Math.min(1,Math.hypot(x-226,y+41)/19),s=(.82+.34*rand())*(.5+.5*near);plants.push({kind:'tree',at:scene(x,y,z-.1),w:gap[1]*s,h:gap[2]*s});
    }
  }
  function clearOut(groups){
    // Old stair, basin and balustrade sheets inside the rebuilt fountain.
    for(const g of groups)if(g.name==='campus-structures')for(const o of g.children){
      if(o.name!=='B324441596202063A0')continue;
      const p=o.geometry.attributes.position,x=o.geometry.index.array,left=[];
      for(let i=0;i<x.length;i+=3){
        let e=0,n=0,h=0;for(let k=0;k<3;k++){const j=x[i+k],[a,b]=onPlan(p.getX(j),p.getZ(j));e+=a/3;n+=b/3;h+=p.getY(j)/3}
        if(h>103.9&&inside(site.ring,e,n))continue;
        left.push(x[i],x[i+1],x[i+2]);
      }
      o.geometry.setIndex(new T.BufferAttribute(new x.constructor(left),1));
    }
  }
  function build(material,light){
    return [...pile.sets].map(([m,s])=>{
      const g=new T.BufferGeometry(),n=s.p.length/3;
      for(const [name,data,size] of [['position',s.p,3],['normal',s.n,3],['uv',s.uv,2],['color',s.c,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
      const uv=new Float32Array(n*2);for(let i=0;i<n;i++){uv[i*2]=light[0];uv[i*2+1]=light[1]}
      g.setAttribute('uv1',new T.BufferAttribute(uv,2));g.setIndex(s.i);
      const mesh=new T.Mesh(g,material(m));
      mesh.name='Library precinct · Eliot court · '+m;mesh.userData.district=true;
      mesh.castShadow=!mesh.material.transparent;mesh.receiveShadow=true;
      return mesh;
    });
  }
  return {plants,build,clearOut};
}

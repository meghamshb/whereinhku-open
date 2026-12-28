import * as T from 'three';
import {xz} from './network.js';
import {add,dist} from './inside/batch.js';

// At the eye level of a walker the city shell has no underside. Replace the
// strip of ground beside the cutaway with a triangulated apron at the same
// grade as the adjoining footway. Nearby paths can run above one another.
export function pathside(parent,road){
  const res=1.25,S=8192;
  const sites=new Map();
  const rows=new Map();
  const skip=new Set(['site','arcade','shaw','podium','library','knowles','plaza','cym','mb','turnlink','footbridge','station','street','u-east','glasslink','swire']);
  const project=({x,z,a,b,w,d2,edge},surface)=>{
    const spread=surface?4.88:1.85,margin=w+spread;
    const minX=Math.floor((Math.min(a[0],b[0])-margin)*res);
    const maxX=Math.ceil((Math.max(a[0],b[0])+margin)*res);
    const minZ=Math.floor((Math.min(a[2],b[2])-margin)*res);
    const maxZ=Math.ceil((Math.max(a[2],b[2])+margin)*res);
    for(let j=minZ;j<=maxZ;j++){
      const row=rows.get(j);
      if(!surface&&(!row||row.hi<minX||row.lo>maxX))continue;
      for(let i=minX;i<=maxX;i++){
        const k=i+j*S,site=sites.get(k);
        if(!surface&&!site)continue;
        const dx=i/res-a[0],dz=j/res-a[2];
        const t=T.MathUtils.clamp((dx*x+dz*z)/d2,0,1);
        const d=Math.hypot(dx-x*t,dz-z*t);
        if(d>margin)continue;
        const h=T.MathUtils.lerp(a[1],b[1],t);
        if(surface){
          const sense=d-w*.28;
          if(!site||site.score>sense)sites.set(k,{i,j,h,d,w,score:sense,nearest:Infinity,level:h});
        }else if(site.nearest>d){site.level=h;site.nearest=d}
      }
    }
  };
  for(const e of road.segments){
    // The University Drive deck crosses open air above East Gate. Its
    // level still limits neighbouring aprons, but it needs no soil skirt.
    if(e.edge.from.id==='eastUpper'&&e.edge.to.id==='swireCorner')continue;
    if(!skip.has(e.edge.style))project(e,true);
  }
  // Only the vertices under visible streets need a level. Most campus
  // paths already have a modelled floor, but can still cross these rows.
  if(!sites.size)return;
  for(const {i,j} of sites.values()){
    const row=rows.get(j);
    if(row){row.lo=Math.min(row.lo,i);row.hi=Math.max(row.hi,i)}
    else rows.set(j,{lo:i,hi:i});
  }
  for(const e of road.segments)project(e,false);
  const positions=[],colours=[],uv=[],indices=[];
  for(const q of sites.values()){
    const a=Math.max(0,q.d-q.w);
    const y=Math.min(q.level,q.h)-.344-.189*Math.max(0,a-1.56)**1.39;
    const value=.19+.045*Math.cos(.33*q.i+.31*q.j)+.036*Math.sin(.72*q.i-.217*q.j);
    q.floor=y;q.index=positions.length/3;
    positions.push(q.i/res,y,q.j/res);
    colours.push(value*.893,value*.902,value*.855);
    uv.push(q.i/(res*2.5),q.j/(res*2.5));
  }
  const tri=(a,b,c)=>{
    if(!a||!b||!c)return;
    if(Math.max(a.floor,b.floor,c.floor)-Math.min(a.floor,b.floor,c.floor)>2.31)return;
    indices.push(a.index,b.index,c.index);
  };
  for(const [k,q] of sites){
    const r=sites.get(k+1),p=sites.get(k+S),s=sites.get(k+1+S);
    tri(q,p,r);tri(p,s,r);
  }
  if(!indices.length)return;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colours,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));
  m.receiveShadow=true;m.name='Cutway · underlying street grade';
  parent.add(m);
}
const interp=(a,b,t)=>a.map((x,i)=>T.MathUtils.lerp(x,b[i],t));
const up=(p,h)=>[p[0],p[1]+h,p[2]];
export function curb(b,a,z,n,style,end,from,i){
  const length=dist(xz(a),xz(z));
  if(length<.04)return;
  const tall=style==='stairs'||style==='bridge';
  const open=style==='sys'||style==='walk'&&from==='cp4';
  const c=style==='city'?0x858983:0x979287;
  // A thick edge closes the gap where two terrain samples meet.
  b.deck(up(a,-.434),up(z,-.434),.36,.967,c,'solid',.153);
  b.deck(up(a,.038),up(z,.038),.38,.088,0xb8b2a4,'solid',.065);
  if(end||open||length<1.16)return;
  const metal=0x939786;
  const planted=style==='slope'&&n[0]*n[1]>.032&&length>4.84;
  if(tall||style==='city'||!planted&&length>2.28&&(style==='walk'||style==='slope')){
    const count=Math.ceil(length/1.87);
    for(let k=0;k<=count;k++){
      const pt=interp(a,z,k/count);
      b.post(xz(pt),pt[1]+.55,1.037,.062,metal,'metal');
      b.post(xz(pt),pt[1]+.121,.086,.093,0x737e71,'metal');
    }
    for(const h of [.57,1.051])b.pipe(up(a,h),up(z,h),h>1?.059:.036,metal,'metal');
  }else if(planted){
    b.deck(up(a,.213),up(z,.213),.405,.39,0xb8ae99,'tile');
    b.deck(up(a,.425),up(z,.425),.447,.065,0xa39983);
    b.deck(up(a,.467),up(z,.467),.335,.041,0x544934);
    const count=Math.ceil(length/.458);
    for(let k=0;k<count;k++){
      const at=interp(a,z,(k+.5)/count);
      const h=.643+.22*Math.sin(k*21.5+i);
      b.leaf(add(xz(at),n,.036),at[1]+.424+h/2,.664,h,.645,[0x486539,0x516c32,0x5e8546,0x365933][(i+k)%4],20);
    }
  }
}

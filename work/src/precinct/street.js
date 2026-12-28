import * as T from 'three';
import {grid} from './grid.js';
import {Shape,assemble} from './escalator.js';

const scene=p=>{const [e,n,h]=grid(...p);return [e,h,-n]};
const white=0xf3f4f1,steel=0xb4bac0,soffit=0xa9aeb2,trim=0x8d9397,orange=0xb9774f;

// Upper University Street under its roof, from sections of the survey: a deep
// edge beam on either side at the soffit, glass a metre above it, and sun
// blades over the southern half only. `from` and `to` run along the street,
// `sides` are the outer faces of the roof across it. Local plan metres.
const roofs=[
  {axis:0,from:-136.62,to:-63.77,sides:[-6.15,1.9],soffit:94.2,glass:95.03,top:95.72,floor:91.065,shade:-1,
    columns:[...[-134.04,-125.17,-116.16,-107.16,-98.11].flatMap(x=>[[x,.949],[x,-5.327]]),...[-89.138,-80.52,-75.339,-64.31].map(x=>[x,.938]),[-63.725,-5.528]]},
  {axis:1,from:-31.68,to:-6.16,sides:[-64.42,-57.86],soffit:94.3,glass:95.06,top:95.72,floor:91.065,shade:-1,
    columns:[-11.05,-17.313,-23.82,-28.768].flatMap(y=>[[-64.051,y],[-58.344,y]]),also:[[-66.063,-10.815]]},
  {axis:0,from:-69.42,to:5.5,sides:[-41.62,-31.7],soffit:94.8,glass:95.8,top:96.35,floor:91.61,shade:-1,
    columns:[...[-62.31,-52.97,-43.87,-34.48,-25.45,-16.44,-7.37,1.21].map(x=>[x,-40.757]),...[-53.01,-44.04,-35.027,-26.007,-17.178,-7.889,1.275].map(x=>[x,-32.936]),[-64.261,-33.854]]}
];
// The signs keep their cases and hangers.
const signs=[[-71.42,-3.624,0,4.838],[-60.118,-34.082,0,5.045],[-.873,-36.109,1,4.872],[-110.364,-1.989,1,3.321]];
const old={canopy:1,paint:1,metal:1,inox:1,lit:1},upper=[[-137,-5.95,-63.5,2.05,94.2],[-69.6,-31.95,-57.6,-4.7,94.2],[-69.6,-40.85,5.95,-31.7,94.72],[-67.6,-13.2,-58,-2.4,94.2]];
const post={metal:1,paint:1,inox:1};
const posts=roofs.flatMap(r=>[...r.columns,...r.also||[]]);

export function street(){
  const sin=.042,cos=Math.sqrt(1-sin*sin),light=[];
  const local=(X,Z)=>{const e=X-200.2,n=-Z-28.72;return [e*cos-n*sin,e*sin+n*cos]};
  function trim(geometry,{m,place}){
    if(place!=='HW'||!old[m])return;
    const {position:p,uv1,normal}=geometry.attributes,index=geometry.index.array,left=[];
    for(let i=0;i<index.length;i+=3){
      const c=[0,1,2].map(k=>{const j=index[i+k];return [...local(p.getX(j),p.getZ(j)),p.getY(j)]});
      const x=(c[0][0]+c[1][0]+c[2][0])/3,y=(c[0][1]+c[1][1]+c[2][1])/3,z=(c[0][2]+c[1][2]+c[2][2])/3;
      let gone=upper.some(([a,b,d,e,f])=>c.every(q=>q[0]>a&&q[0]<d&&q[1]>b&&q[1]<e&&q[2]>f&&q[2]<95.6));
      if(gone&&signs.some(([a,b,turned,w])=>Math.abs(turned?x-a:y-b)<.13&&Math.abs(turned?y-b:x-a)<w/2+.05))gone=false;
      if(!gone&&post[m])gone=posts.some(([a,b])=>c.every(q=>Math.abs(q[0]-a)<.32&&Math.abs(q[1]-b)<.36&&q[2]>91.0));
      if(!gone){left.push(index[i],index[i+1],index[i+2]);continue}
      if(uv1&&m!=='lit'&&m!=='canopy'){
        const j=index[i];light.push([x,y,z,normal.getY(j),uv1.getX(j),uv1.getY(j)]);
      }
    }
    if(left.length<index.length)geometry.setIndex(new T.BufferAttribute(new index.constructor(left),1));
  }
  function draw(r){
    const s=new Shape(),L=r.to-r.from,mid=(r.sides[0]+r.sides[1])/2,half=(r.sides[1]-r.sides[0])/2;
    // Across the street: v is positive to the south, or to the east.
    const flip=r.axis?1:-1,across=y=>(y-mid)*flip,base=r.soffit;
    const rise=r.top-base,sky=r.glass-base,lip=half>4.4?1.42:1.18,shade=r.shade*flip;
    const box=(m,a,b,tint)=>s.box(m,[a[0],a[1],Math.min(a[2],b[2])],[b[0],b[1],Math.max(a[2],b[2])],tint);
    for(const k of [-1,1]){
      box('metal',[0,.01,k*half],[L,rise,k*(half-.55)],steel);
      box('paint',[-.02,rise,k*(half+.03)],[L+.02,rise+.05,k*(half-.58)],trim);
      // Folded soffit panels, jointed every metre and a half.
      const n=Math.round(L/1.5);
      for(let i=0;i<n;i++)box('metal',[L*i/n+.006,0,k*(half-.02)],[L*(i+1)/n-.006,.13,k*(half-lip)],soffit);
      box('paint',[0,.02,k*(half+.012)],[L,.11,k*(half-.02)],orange);
      box('paint',[0,.13,k*(half-lip)],[L,.42,k*(half-lip+.07)],white);
      for(let t=2.2;t<L;t+=4.5){
        box('metal',[t-.085,-.012,k*(half-lip*.72)-.085],[t+.085,.002,k*(half-lip*.72)+.085],0x50565a);
        box('lit',[t-.062,-.017,k*(half-lip*.72)-.062],[t+.062,-.011,k*(half-lip*.72)+.062],0xfff1d8);
      }
    }
    const open=half-lip;
    // White beams carry the glass on short stainless fittings.
    const bays=Math.round(L/1.62);
    for(let i=0;i<=bays;i++){
      const t=Math.min(L-.06,Math.max(.06,L*i/bays));
      box('paint',[t-.055,sky-.36,-open],[t+.055,sky-.12,open],white);
      box('paint',[t-.11,sky-.135,-open],[t+.11,sky-.115,open],white);
      for(const v of [-open*.62,open*.62])box('inox',[t-.03,sky-.12,v-.03],[t+.03,sky,v+.03],0xc4c8c8);
    }
    for(let i=0;i<bays;i++)for(const [a,b] of [[-half+.5,-.01],[.01,half-.5]])
      s.quad('canopy',[[L*i/bays+.012,sky,a],[L*(i+1)/bays-.012,sky,a],[L*(i+1)/bays-.012,sky,b],[L*i/bays+.012,sky,b]],[0,1,0],[[0,0],[1,0],[1,1],[0,1]],0xcfe3e0);
    // Sun blades over one half, hung from a rail at their tips.
    const tips=shade*.12;
    box('paint',[0,.42,tips-.05],[L,.52,tips+.05],white);
    const blades=Math.round(L/.36);
    for(let i=0;i<blades;i++){
      const t=L*(i+.5)/blades,at=r.from+t;
      if(signs.some(([a,b,turned])=>!r.axis&&turned&&Math.abs(at-a)<.2&&b>r.sides[0]&&b<r.sides[1]))continue;
      box('paint',[t-.032,.16,tips-shade*.16],[t+.032,.42,shade*open],white);
    }
    for(const [x,y] of r.columns){
      const t=(r.axis?y:x)-r.from,v=across(r.axis?x:y),f=r.floor-base-.02;
      column(s,t,v,f,.03,-Math.sign(v));
    }
    for(const [x,y] of r.also||[])column(s,(r.axis?y:x)-r.from,across(r.axis?x:y),r.floor-base-.02,.03,0);
    return s;
  }
  // Two folded steel channels around a recessed core, with a lamp on the
  // street side.
  function column(s,t,v,low,high,inward){
    const a=.23,b=.29;
    s.box('metal',[t-a+.03,low,v-b+.05],[t+a-.03,high,v+b-.05],0x8b9197);
    for(const [d,e] of [[low+.012,low+1.86],[low+1.875,high-.05]]){
      s.box('metal',[t-a,d,v-b],[t+a,e,v-.035],0xc3c8cc);
      s.box('metal',[t-a,d,v+.035],[t+a,e,v+b],0xc3c8cc);
    }
    s.box('inox',[t-a-.006,low,v-b-.006],[t+a+.006,low+.05,v+b+.006],0x8f9494);
    if(!inward)return;
    const w=v+inward*(b+.055);
    s.box('metal',[t-.05,low+1.72,w-.05],[t+.05,low+2.42,w+.05],0xaeb4b8);
    s.box('lit',[t-.034,low+1.712,w-.034],[t+.034,low+1.722,w+.034],0xffefd2);
  }
  function build(material,day=[1,1]){
    const meshes=[];
    for(const r of roofs){
      const mid=(r.sides[0]+r.sides[1])/2,foot=scene(r.axis?[mid,r.from,r.soffit]:[r.from,mid,r.soffit]);
      const axis=r.axis?[sin,-cos]:[cos,sin],right=[-axis[1],axis[0]];
      const near=light.filter(l=>l[r.axis]>r.from-2&&l[r.axis]<r.to+2&&l[1-r.axis]>r.sides[0]-1&&l[1-r.axis]<r.sides[1]+1);
      const shaded=(g,set)=>{
        // The light baked on the roof this one replaces, by place and facing.
        // One patch for each face, or it would smear across the light map.
        const uv=new Float32Array(set.p.length/3*2),seen=new Map();
        for(let i=0;i<uv.length/2;i+=4){
          const at=k=>(set.p[i*3+k]+set.p[i*3+3+k]+set.p[i*3+6+k]+set.p[i*3+9+k])/4;
          const t=at(0)+r.from,h=at(1)+r.soffit,v=at(2)*(r.axis?1:-1)+mid,up=set.n[i*3+1];
          const key=Math.round(t)+','+Math.round(v)+','+Math.round(h*2)+','+Math.round(up);
          if(!seen.has(key)){
            let best=null,limit=Infinity;
            for(const l of near){
              const d=Math.abs(l[r.axis]-t)*.5+Math.abs(l[1-r.axis]-v)+Math.abs(l[2]-h)+Math.abs(l[3]-up)*3;
              if(d<limit){limit=d;best=l}
            }
            // Posts stand in open air beside the planting.
            seen.set(key,h<r.soffit-.3?day:best?[best[4],best[5]]:[.5,.5]);
          }
          for(let j=0;j<4;j++)uv.set(seen.get(key),(i+j)*2);
        }
        g.setAttribute('uv1',new T.BufferAttribute(uv,2));
      };
      for(const [m,g] of assemble(draw(r),foot,axis,right,shaded)){
        const mat=material(m),mesh=new T.Mesh(g,mat);
        mesh.name='Library precinct · HW · street '+m;mesh.userData.place='HW';mesh.userData.district=true;
        mesh.castShadow=!mat.transparent;mesh.receiveShadow=true;meshes.push(mesh);
      }
    }
    return meshes;
  }
  return {trim,build};
}

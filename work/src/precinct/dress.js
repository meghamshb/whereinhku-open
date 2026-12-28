import * as T from 'three';
import {grid} from './grid.js';
import {Shape,assemble} from './escalator.js';
import {mirror} from './models.js';

// What a wall carries besides its tile: copings, sills with a drip, movement
// joints, cover strips on the window bars and rainwater pipes. Levels and
// openings are those of scripts/precinct/hw_upper.py. Local plan metres.
const walls=[
  {from:[-79.40,-12.55],to:[-126.02,-12.47],left:.77,right:46.05,deep:.65,base:88.68,top:112.75,
    rows:[[91.07,92.99],[95.44,97.27],[99.63,101.65],[103.93,105.79]],pipes:[.42]},
  {from:[-126.05,-33.51],to:[-79.43,-33.59],left:.84,right:46.6,deep:.87,base:88.68,top:112.75,
    rows:[[91.08,92.77],[95.37,97.29],[99.57,101.42],[103.94,105.88]],pipes:[.4]},
  {from:[-126.02,-16.53],to:[-130.36,-16.52],base:88.68,top:112.75,rows:[]},
  {from:[-130.36,-16.52],to:[-130.38,-29.46],base:88.68,top:112.75,rows:[],pipes:[1.1,11.9]},
  {from:[-130.38,-29.46],to:[-126.05,-29.47],base:88.68,top:112.75,rows:[]},
  {from:[-79.43,-29.49],to:[-69.59,-29.51],base:94,top:112.75,rows:[]},
  {from:[-69.59,-29.51],to:[-69.57,-16.55],base:94,top:112.75,rows:[]},
  {from:[-69.57,-16.55],to:[-79.40,-16.53],base:94,top:112.75,rows:[]},
  {from:[-126.02,-12.47],to:[-126.02,-16.53],base:88.68,top:112.75,rows:[]},
  {from:[-126.05,-29.47],to:[-126.05,-33.51],base:88.68,top:112.75,rows:[]},
  {from:[-79.43,-33.59],to:[-79.43,-29.49],base:94,top:112.75,rows:[]},
  {from:[-79.40,-16.53],to:[-79.40,-12.55],base:94,top:112.75,rows:[]}
];
const cap=0xb9b7b2,sill=0xb5aca6,joint=0x2c2430,bar=0x5a5350,pipe=0x8f8c8d,strap=0x5f5d5e;

// Rain washes dust off a ledge and leaves it on the wall below, in runs that
// thin out as they fall. It only darkens what is there.
export function runs(instanced=false){
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.MultiplyBlending,premultipliedAlpha:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,side:T.DoubleSide,
    vertexShader:instanced?`varying vec2 at;varying float away;void main(){float wide=length(instanceMatrix[0].xyz);at=vec2(uv.x*wide+fract(dot(instanceMatrix[3].xyz,vec3(1.7,2.3,.9)))*40.,uv.y);vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);away=-p.z;gl_Position=projectionMatrix*p;}`
      :`varying vec2 at;varying float away;void main(){at=uv;vec4 p=modelViewMatrix*vec4(position,1.);away=-p.z;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`varying vec2 at;varying float away;
      float h(float x){return fract(sin(x*127.1+3.7)*43758.55);}
      float n(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
      void main(){
        float x=at.x,y=at.y;
        float body=.55*n(x*.9)+.45*n(x*3.1+7.),fine=.6*n(x*11.+3.)+.4*n(x*27.);
        float reach=.25+.75*n(x*2.3+19.)*(.6+.4*fine);
        float run=smoothstep(.28,.8,body*.6+fine*.5)*(1.-smoothstep(reach*.35,reach,y));
        float edge=exp(-y*14.)*.5*(.6+.4*fine);
        float d=clamp(run*.42+edge*.5,0.,.55)*(1.-smoothstep(${instanced?'50.,120.':'90.,320.'},away));
        gl_FragColor=vec4(mix(vec3(1.),vec3(.50,.47,.45),d),1.);
      }`});
  m.name='runs';return m;
}

export function dress(){
  const sin=.042,cos=Math.sqrt(1-sin*sin);
  const local=(X,Z)=>{const e=X-200.2,n=-Z-28.72;return [e*cos-n*sin,e*sin+n*cos]};
  // The flat sheets of glass over both long walls give way to mirrors.
  function trim(geometry,{m,place}){
    if(m!=='glass'||!place.startsWith('HW'))return;
    const p=geometry.attributes.position,index=geometry.index.array,left=[];
    for(let i=0;i<index.length;i+=3){
      const gone=[0,1,2].every(k=>{
        const j=index[i+k],[x,y]=local(p.getX(j),p.getZ(j)),z=p.getY(j);
        return x<-79&&x>-126.4&&z>91&&z<106&&(Math.abs(y+13.08)<.09||Math.abs(y+32.75)<.09);
      });
      if(!gone)left.push(index[i],index[i+1],index[i+2]);
    }
    if(left.length<index.length)geometry.setIndex(new T.BufferAttribute(new index.constructor(left),1));
  }
  function draw(w){
    const s=new Shape(),L=Math.hypot(w.to[0]-w.from[0],w.to[1]-w.from[1]),top=w.top-w.base;
    const box=(m,t0,t1,u0,u1,v0,v1,tint)=>s.box(m,[t0,u0,v0],[t1,u1,v1],tint);
    // Folded coping in lengths, with a shadow gap and a drip below it.
    const caps=Math.max(1,Math.round(L/2.4));
    for(let i=0;i<caps;i++)box('metal',L*i/caps-(i?0:.06)+.004,L*(i+1)/caps+(i<caps-1?0:.06)-.004,top-.02,top+.055,-.36,.06,cap);
    box('metal',-.03,L+.03,top-.1,top-.02,-.01,.045,0x9a9894);
    box('paint',0,L,top-.135,top-.1,-.01,.006,joint);
    s.quad('runs',[[0,top-.1,.007],[L,top-.1,.007],[L,top-2.6,.007],[0,top-2.6,.007]],[0,0,1],[[31,0],[31+L,0],[31+L,1],[31,1]],0xffffff);
    // Movement joints: one at each floor, and uprights five bays apart.
    const floors=[92.95,97.15,101.45,105.75,109.2].map(z=>w.rows.length?null:z-w.base).filter(z=>z>0);
    for(const [low] of w.rows)floors.push(low-w.base-.62);
    if(w.rows.length)floors.push(top-3.3);
    for(const u of floors)box('paint',0,L,u-.011,u+.011,-.01,.004,joint);
    const bays=w.rows.length?5:Math.max(1,Math.round(L/4.6));
    const open=w.rows.map(r=>[r[0]-w.base-.12,r[1]-w.base+.05]).sort((a,b)=>a[0]-b[0]);
    for(let i=1;i<bays;i++){
      const t=w.rows.length?w.left+(w.right-w.left)*i/bays:L*i/bays;let from=0;
      for(const [a,b] of [...open,[top-.14,top]]){if(a>from+.05)box('paint',t-.012,t+.012,from,a,-.01,.004,joint);from=b}
    }
    for(const [low,high] of w.rows){
      const a=low-w.base,b=high-w.base,n=15,pitch=(w.right-w.left)/n;
      // Precast sill in lengths, throated under its nose, and a head flashing.
      for(let i=0;i<n;i++)box('concrete',w.left+pitch*i+.004-(i?0:.09),w.left+pitch*(i+1)-.004+(i<n-1?0:.09),a-.105,a-.012,-.2,.085,sill);
      box('paint',w.left-.08,w.right+.08,a-.125,a-.105,-.01,.045,joint);
      box('metal',w.left-.04,w.right+.04,b,b+.028,-.02,.05,cap);
      // Cover strips stand proud of the glass; one light in three opens.
      const g=-w.deep+.085,up=a+(b-a)*.3;
      for(let i=0;i<=n;i++){
        const t=w.left+pitch*i;box('metal',Math.max(w.left,t-.034),Math.min(w.right,t+.034),a+.02,b,g-.02,g+.05,bar);
        if(i===n)continue;
        for(const f of [1/3,2/3])box('metal',t+pitch*f-.018,t+pitch*f+.018,a+.02,b,g-.02,g+.032,bar);
        const x0=t+pitch/3+.03,x1=t+pitch*2/3-.03;
        for(const [p,q,r,o] of [[x0,x1,up+.03,up+.075],[x0,x1,b-.09,b-.045],[x0,x0+.04,up+.03,b-.045],[x1-.04,x1,up+.03,b-.045]])box('metal',p,q,r,o,g,g+.045,0x6d6663);
        box('inox',(x0+x1)/2-.05,(x0+x1)/2+.05,up+.08,up+.105,g+.045,g+.075,0xb9b9b6);
      }
      box('metal',w.left,w.right,up-.022,up+.022,g-.02,g+.036,bar);
      box('metal',w.left,w.right,a-.01,a+.05,g-.02,g+.06,bar);
      s.quad('runs',[[w.left-.1,a-.125,.007],[w.right+.1,a-.125,.007],[w.right+.1,a-1.85,.007],[w.left-.1,a-1.85,.007]],[0,0,1],[[0,0],[w.right-w.left,0],[w.right-w.left,1],[0,1]],0xffffff);
      s.quad('mirror',[[w.left,a,g],[w.right,a,g],[w.right,b,g],[w.left,b,g]],[0,0,1],[[0,0],[1,0],[1,1],[0,1]],0x6f8088);
    }
    for(const t of w.pipes||[]){
      box('metal',t-.055,t+.055,0,top-.75,.05,.16,pipe);
      box('metal',t-.15,t+.15,top-.8,top-.45,.012,.23,pipe);
      box('metal',t-.17,t+.17,top-.47,top-.44,.012,.25,cap);
      for(let u=1.4;u<top-1;u+=1.95){box('metal',t-.1,t+.1,u-.03,u+.03,0,.175,strap);box('metal',t-.066,t+.066,u+.5,u+.58,.04,.17,pipe)}
    }
    return s;
  }
  function build(material,day=[1,1]){
    const meshes=[],glass=mirror(),streaks=runs();
    for(const w of walls){
      const [ax,ay]=w.from,[bx,by]=w.to,L=Math.hypot(bx-ax,by-ay),p=grid(ax,ay,w.base),q=grid(bx,by,w.base);
      const axis=[(q[0]-p[0])/L,-(q[1]-p[1])/L],right=[-axis[1],axis[0]];
      for(const [m,g] of assemble(draw(w),[p[0],p[2],-p[1]],axis,right)){
        const uv=new Float32Array(g.attributes.position.count*2);for(let i=0;i<uv.length;i+=2){uv[i]=day[0];uv[i+1]=day[1]}
        g.setAttribute('uv1',new T.BufferAttribute(uv,2));
        const mesh=new T.Mesh(g,m==='mirror'?glass:m==='runs'?streaks:material(m));
        mesh.name='Library precinct · HW · dressing '+m;mesh.userData.place='HW';mesh.userData.district=true;
        const sheet=m==='mirror'||m==='runs';
        mesh.castShadow=!sheet&&m!=='paint';mesh.receiveShadow=true;if(sheet)mesh.userData.noTrace=true;meshes.push(mesh);
      }
    }
    return meshes;
  }
  return {trim,build};
}

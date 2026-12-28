import * as T from 'three';

// One escalator, drawn in its own frame: t runs from the lower newel to the
// upper one, u is up and v is across. Dimensions follow a 1000 mm public
// machine: 400 mm treads with 9 mm cleats, a level run of steps at both combs,
// frameless glass and one continuous rubber belt.
const STEP=.4,HALF=.502,SKIRT=.508,DECK=.232,NEWEL=.418,HUB=.578;
const satin=0xc6c9c9,shade=0x8f9495,black=0x17191a;

// Soft change of slope: a parabola of half-length c around each knee.
export function profile(length,rise,[p,q]){
  const run=length-p-q,s=rise/run;
  const a=Math.min(.95,p*.96,run*.45),b=Math.min(.95,q*.96,run*.45),end=length-q;
  const at=t=>t<=p-a?0:t<p+a?s*(t-p+a)**2/(4*a):t<=end-b?s*(t-p):t<end+b?rise-s*(end+b-t)**2/(4*b):rise;
  const slope=t=>t<=p-a?0:t<p+a?s*(t-p+a)/(2*a):t<=end-b?s:t<end+b?s*(end+b-t)/(2*b):0;
  const stops=new Set([0,length]);
  for(const [k,c] of [[p,a],[end,b]])for(let i=0;i<=8;i++)stops.add(k-c+c*i/4);
  return {at,slope,stops:[...stops].filter(t=>t>=0&&t<=length).sort((x,y)=>x-y)};
}

export class Shape{
  constructor(){this.sets=new Map()}
  set(m){
    if(!this.sets.has(m))this.sets.set(m,{p:[],n:[],uv:[],c:[],i:[]});
    return this.sets.get(m);
  }
  // Corners in order around the face, one normal for all or one for each.
  quad(m,pts,normal,uv,tint){
    const s=this.set(m),base=s.p.length/3,each=Array.isArray(normal[0]);
    const n=each?normal[0]:normal;
    pts.forEach((p,i)=>{s.p.push(...p);s.n.push(...(each?normal[i]:normal));s.uv.push(...uv[i]);s.c.push(tint)});
    const [a,b,c]=pts,x=[0,1,2].map(k=>b[k]-a[k]),y=[0,1,2].map(k=>(pts[3]||c)[k]-a[k]);
    const facing=(x[1]*y[2]-x[2]*y[1])*n[0]+(x[2]*y[0]-x[0]*y[2])*n[1]+(x[0]*y[1]-x[1]*y[0])*n[2];
    for(let k=1;k<pts.length-1;k++)s.i.push(...(facing<0?[base,base+k+1,base+k]:[base,base+k,base+k+1]));
  }
  box(m,[t0,u0,v0],[t1,u1,v1],tint){
    const f=(pts,n,w,h)=>this.quad(m,pts,n,[[0,0],[w,0],[w,h],[0,h]],tint);
    const a=t1-t0,b=u1-u0,c=v1-v0;
    f([[t0,u1,v0],[t1,u1,v0],[t1,u1,v1],[t0,u1,v1]],[0,1,0],a,c);
    f([[t0,u0,v0],[t1,u0,v0],[t1,u1,v0],[t0,u1,v0]],[0,0,-1],a,b);
    f([[t0,u0,v1],[t1,u0,v1],[t1,u1,v1],[t0,u1,v1]],[0,0,1],a,b);
    f([[t0,u0,v0],[t0,u0,v1],[t0,u1,v1],[t0,u1,v0]],[-1,0,0],c,b);
    f([[t1,u0,v0],[t1,u0,v1],[t1,u1,v1],[t1,u1,v0]],[1,0,0],c,b);
  }
}
const unit=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)};

export function escalator({length,rise,width,rail,pad,belt,plate=[.46,.46]}){
  const shape=new Shape(),path=profile(length,rise,pad),{at,slope,stops}=path;
  // A cross-section [v,u] swept along the incline, each strip facing left of
  // its direction of travel. Mirrored for the other balustrade.
  const sweep=(m,section,tint,range=stops)=>{
    let across=0;
    for(let k=0;k<section.length-1;k++){
      const [v0,u0]=section[k],[v1,u1]=section[k+1],w=Math.hypot(v1-v0,u1-u0);
      for(let j=0;j<range.length-1;j++){
        const a=range[j],b=range[j+1],ha=at(a),hb=at(b);
        const normal=t=>unit([slope(t)*(v1-v0),v0-v1,u1-u0]);
        const na=normal(a),nb=normal(b);
        shape.quad(m,[[a,ha+u0,v0],[b,hb+u0,v0],[b,hb+u1,v1],[a,ha+u1,v1]],[na,nb,nb,na],
          [[a,across],[b,across],[b,across+w],[a,across+w]],tint);
      }
      across+=w;
    }
  };
  const both=(m,section,tint,range)=>{
    sweep(m,section,tint,range);
    sweep(m,section.map(([v,u])=>[-v,u]).reverse(),tint,range);
  };
  // Combs leave about two level steps before the slope at a full landing.
  const lower=Math.max(.12,pad[0]-1.25),upper=length-Math.max(.12,pad[1]-1.25);
  const count=Math.round((upper-lower)/STEP),run=(upper-lower)/count;
  let below=.009;
  for(let i=0;i<count;i++){
    const t=lower+i*run,h=at(t+run/2)+.009;
    shape.quad('tread',[[t,h,-HALF],[t+run+.03,h,-HALF],[t+run+.03,h,HALF],[t,h,HALF]],[0,1,0],
      [[0,0],[0,1+.03/run],[1,1+.03/run],[1,0]],0xffffff);
    const drop=h-below;
    if(i&&drop>.004){
      // The riser is a shallow cleated curve, not a flat board.
      const curve=[0,.34,.7,1].map(k=>[t+.027*k*k,h-drop*k]);
      for(let k=0;k<3;k++){
        const [a,b]=[curve[k],curve[k+1]],n=unit([a[1]-b[1],b[0]-a[0],0]).map(x=>-x);
        shape.quad('riser',[[a[0],a[1],-HALF],[a[0],a[1],HALF],[b[0],b[1],HALF],[b[0],b[1],-HALF]],n,
          [[0,a[1]-h],[1,a[1]-h],[1,b[1]-h],[0,b[1]-h]],0xffffff);
      }
    }
    below=h;
  }
  const outer=width/2,inner=rail-.034;
  // Skirt with its safety brush, sloping inner deck, glazing shoe, outer deck
  // and the clad side of the truss. All of it follows the same curve.
  both('inox',[[inner,DECK-.012],[SKIRT+.012,.118],[SKIRT,.104],[SKIRT,-.2]],shade);
  both('metal',[[SKIRT,.082],[SKIRT-.021,.074],[SKIRT-.021,.058],[SKIRT,.052]],black);
  both('inox',[[rail+.034,DECK],[rail+.034,DECK+.016],[rail-.034,DECK+.016],[rail-.034,DECK-.014]],satin);
  both('inox',[[outer,-.12],[outer,DECK-.016],[outer-.014,DECK],[rail+.034,DECK]],satin);
  both('metal',[[outer-.012,-.86],[outer-.012,-.12],[outer,-.12]],0xa9adac);
  sweep('metal',[[-outer+.012,-.86],[outer-.012,-.86]],0x6e7374);
  // Cladding joints and glass joints stand vertical along the slope.
  const bays=Math.max(2,Math.round(length/1.42));
  for(let i=0;i<=bays;i++){
    const t=length*i/bays,h=at(t);
    for(const s of [-1,1]){
      if(i&&i<bays){
        shape.box('metal',[t-.003,h-.84,s*(outer-.0125)],[t+.003,h-.13,s*(outer-.0105)],0x54595a);
        shape.box('metal',[t-.0035,h+DECK+.016,s*rail-.0072],[t+.0035,h+.955,s*rail+.0072],0x7d9a96);
      }
    }
  }
  // Glass from one rounded newel to the other.
  for(const s of [-1,1]){
    const v=s*rail;
    for(let j=0;j<stops.length-1;j++){
      const a=stops[j],b=stops[j+1],ha=at(a),hb=at(b);
      shape.quad('glass',[[a,ha+DECK,v],[b,hb+DECK,v],[b,hb+.962,v],[a,ha+.962,v]],[0,0,s],[[a,0],[b,0],[b,.73],[a,.73]],0xb4d2cb);
    }
    for(const [t,h,d] of [[0,0,-1],[length,rise,1]]){
      const r=NEWEL-.034,low=Math.acos((DECK-HUB)/r),rim=[];
      for(let k=0;k<=14;k++){const a=low*k/14;rim.push([t+d*r*Math.sin(a),h+HUB+r*Math.cos(a),v])}
      for(let k=0;k<14;k++)shape.quad('glass',[[t,h+HUB,v],rim[k],rim[k+1]],[0,0,s],[[0,0],[1,0],[1,1]],0xb4d2cb);
      shape.quad('glass',[[t,h+HUB,v],rim[14],[t,h+DECK,v]],[0,0,s],[[0,0],[1,0],[1,1]],0xb4d2cb);
    }
  }
  // Handrail and its guide: one closed path of points and normals.
  const line=[];
  for(let k=0;k<=18;k++){const a=Math.PI*(1-k/18);line.push([-Math.sin(a),Math.cos(a)].map((x,i)=>x*NEWEL+(i?HUB:0)).concat(-Math.sin(a),Math.cos(a)))}
  for(const t of stops.slice(1,-1)){const s=slope(t),l=Math.hypot(1,s);line.push([t,at(t)+HUB+NEWEL,-s/l,1/l])}
  for(let k=0;k<=18;k++){const a=Math.PI*k/18;line.push([length+Math.sin(a)*NEWEL,rise+HUB+Math.cos(a)*NEWEL,Math.sin(a),Math.cos(a)])}
  const loft=(m,offset,wide,tall,power,sides,tint)=>{
    for(const s of [-1,1]){
      let along=0;
      for(let j=0;j<line.length-1;j++){
        const [a,b]=[line[j],line[j+1]],d=Math.hypot(b[0]-a[0],b[1]-a[1]);
        for(let k=0;k<sides;k++){
          const ring=[k,k+1].map(i=>{
            const q=2*Math.PI*i/sides,c=Math.cos(q),z=Math.sin(q),f=x=>Math.sign(x)*Math.abs(x)**power;
            return {v:f(c)*wide,u:f(z)*tall,nv:Math.sign(c)*Math.abs(c)**(2-power)/wide,nu:Math.sign(z)*Math.abs(z)**(2-power)/tall};
          });
          const pt=(l,r)=>[l[0]+l[2]*(offset+r.u),l[1]+l[3]*(offset+r.u),s*rail+r.v];
          const nr=(l,r)=>unit([l[2]*r.nu,l[3]*r.nu,r.nv]);
          shape.quad(m,[pt(a,ring[0]),pt(b,ring[0]),pt(b,ring[1]),pt(a,ring[1])],
            [nr(a,ring[0]),nr(b,ring[0]),nr(b,ring[1]),nr(a,ring[1])],
            [[along,k*.02],[along+d,k*.02],[along+d,k*.02+.02],[along,k*.02+.02]],tint);
        }
        along+=d;
      }
    }
  };
  loft('belt',.004,.041,.0185,.62,14,belt);
  loft('inox',-.026,.019,.012,.5,8,satin);
  for(const [t,h,d,comb,out] of [[0,0,-1,lower,plate[0]],[length,rise,1,upper,plate[1]]]){
    const q=(x,y)=>[Math.min(x,y),Math.max(x,y)];
    for(const s of [-1,1]){
      // End of the balustrade: dark belt inlet, stop button and signal lamp.
      const [a,b]=q(t,t+d*.075),lo=Math.min(s*SKIRT,s*outer),hi=Math.max(s*SKIRT,s*outer);
      shape.box('inox',[a,h-.02,lo],[b,h+DECK,hi],satin);
      const [c,e]=q(t+d*.075,t+d*.083);
      shape.box('metal',[c,h+.108,s*rail-.06],[e,h+.212,s*rail+.06],black);
      shape.box('lit',[c,h+.05,s*rail-.018],[e,h+.074,s*rail+.018],d<0?0x5fd694:0xd4513c);
    }
    // Floor plate in a plain frame, then the comb over the first cleats.
    const [f0,f1]=q(t+d*out,t+d*.075),[g0,g1]=q(t+d*.075,comb);
    shape.box('inox',[f0,h-.03,-outer],[f1,h+.013,outer],0xb9bdbd);
    const floor=(a,b,v,u)=>{if(b-a>.03)shape.quad('plate',[[a,h+u,-v],[b,h+u,-v],[b,h+u,v],[a,h+u,v]],[0,1,0],[[-v,a],[-v,b],[v,b],[v,a]],0xffffff)};
    floor(f0+.03,f1-.012,outer-.035,.0145);
    floor(g0,g1,SKIRT,.0145);
    const [k0,k1]=q(comb-d*.115,comb+d*.012);
    const edge=-d;
    const y0=h+.0165,y1=h+.0095,front=d<0?k1:k0,back=d<0?k0:k1;
    shape.quad('inox',[[back,y0,-HALF],[front-edge*.034,y0,-HALF],[front-edge*.034,y0,HALF],[back,y0,HALF]],[0,1,0],[[0,0],[.1,0],[.1,1],[0,1]],0xb4b8b8);
    shape.quad('comb',[[front-edge*.034,y0,-HALF],[front+edge*.012,y1,-HALF],[front+edge*.012,y1,HALF],[front-edge*.034,y0,HALF]],[0,1,0],[[0,0],[0,1],[1,1],[1,0]],0xffffff);
  }
  return shape;
}

const linear=new T.Color();
// Place the shape between two world points as one geometry per finish.
export function assemble(shape,foot,axis,right,extend){
  const out=new Map();
  for(const [m,s] of shape.sets){
    const n=s.p.length/3,p=new Float32Array(n*3),nr=new Float32Array(n*3),c=new Float32Array(n*3);
    for(let i=0;i<n;i++){
      const [t,u,v]=[s.p[i*3],s.p[i*3+1],s.p[i*3+2]],[x,y,z]=[s.n[i*3],s.n[i*3+1],s.n[i*3+2]];
      p.set([foot[0]+axis[0]*t+right[0]*v,foot[1]+u,foot[2]+axis[1]*t+right[1]*v],i*3);
      nr.set([axis[0]*x+right[0]*z,y,axis[1]*x+right[1]*z],i*3);
      linear.setHex(s.c[i]).toArray(c,i*3);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(p,3));
    g.setAttribute('normal',new T.BufferAttribute(nr,3));
    g.setAttribute('uv',new T.BufferAttribute(new Float32Array(s.uv),2));
    g.setAttribute('color',new T.BufferAttribute(c,3));
    g.setIndex(s.i);
    extend?.(g,s,m);
    out.set(m,g);
  }
  return out;
}

// Cleats are 9 mm apart and too fine for geometry. The pictures cover one
// whole step, so the yellow border stays on the moving tread.
function canvas(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  draw(c.getContext('2d'));return c;
}
function picture(c,data,repeat){
  const t=new T.CanvasTexture(c);
  t.colorSpace=data?T.NoColorSpace:T.SRGBColorSpace;t.anisotropy=16;t.flipY=false;
  if(repeat){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/repeat,1/repeat)}
  return t;
}
const noise=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
function cleats(g,w,h,n,light,dark){
  const p=w/n;
  for(let i=0;i<n;i++){
    const k=.93+noise(i)*.1;
    g.fillStyle=dark;g.fillRect(i*p,0,p,h);
    g.fillStyle=`rgb(${light.map(x=>Math.round(x*k)).join()})`;g.fillRect(i*p+p*.17,0,p*.66,h);
  }
}
let art;
export function cleatMaps(){
  if(art)return art;
  const W=1024,n=112;
  const tread=canvas(W,512,g=>{
    cleats(g,W,512,n,[176,179,180],'#44484a');
    // Foot traffic polishes the middle of the tread.
    const worn=g.createLinearGradient(0,0,W,0);
    worn.addColorStop(0,'rgba(20,20,20,.22)');worn.addColorStop(.3,'rgba(255,255,255,.07)');worn.addColorStop(.7,'rgba(255,255,255,.07)');worn.addColorStop(1,'rgba(20,20,20,.22)');
    g.fillStyle=worn;g.fillRect(0,0,W,512);
    g.globalAlpha=.86;g.fillStyle='#d9a92b';
    g.fillRect(0,0,W,34);g.fillRect(0,0,27,512);g.fillRect(W-27,0,27,512);
    g.globalAlpha=.5;g.fillStyle='#3a3020';
    for(let i=0;i<n;i++)g.fillRect(i*W/n,0,W/n*.2,34);
    g.globalAlpha=1;g.fillStyle='rgba(12,13,14,.55)';g.fillRect(0,498,W,14);
  });
  const relief=canvas(W,64,g=>cleats(g,W,64,n,[235,235,235],'#101010'));
  const riser=canvas(W,64,g=>{cleats(g,W,64,n,[136,140,142],'#303436')});
  const comb=canvas(W,32,g=>{
    g.fillStyle='#d5a52c';g.fillRect(0,0,W,32);g.fillStyle='#4a4433';
    for(let i=0;i<n;i++)g.fillRect(i*W/n,12,W/n*.42,20);
  });
  const plate=canvas(512,512,g=>{
    g.fillStyle='#a3a7a7';g.fillRect(0,0,512,512);
    for(let i=0;i<32;i++){
      g.fillStyle='#868b8c';g.fillRect(i*16,0,4,512);
      g.fillStyle='#cbcece';g.fillRect(i*16+5,0,2,512);
    }
  });
  art={tread:[picture(tread),picture(relief,true)],riser:[picture(riser),picture(relief,true)],
    comb:[picture(comb),null],plate:[picture(plate,false,.3),picture(plate,true,.3)]};
  return art;
}

// The same machine for a room model, which has no baked light of its own.
export function freestanding(spec,foot,axis,scale=1){
  const group=new T.Group(),maps=cleatMaps(),right=[-axis[1]*scale,axis[0]*scale];
  group.name='Escalator';
  for(const [m,geometry] of assemble(escalator(spec),foot,axis,right)){
    const options={vertexColors:true,side:T.DoubleSide,roughness:.46,metalness:.2};
    if(maps[m])options.map=maps[m][0].clone();
    if(m==='inox')Object.assign(options,{roughness:.33,metalness:.42});
    if(m==='belt')Object.assign(options,{roughness:.5,metalness:0});
    if(m==='glass')Object.assign(options,{transparent:true,opacity:.24,depthWrite:false,roughness:.14});
    const material=m==='lit'?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial(options);
    const mesh=new T.Mesh(geometry,material);
    mesh.castShadow=!material.transparent;mesh.receiveShadow=true;
    group.add(mesh);
  }
  return group;
}

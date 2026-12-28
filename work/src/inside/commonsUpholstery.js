import * as T from 'three';
import {add,along} from './batch.js';
import {place,rounded,panel,metal,ink} from './commonsParts.js';

const pi=Math.PI;
const smooth=x=>x*x*(3-2*x);

// A single swept skin with smooth vertex normals. The same material batch
// serves all the couches. The folds modulate colour as well as depth so
// the button recesses remain legible when direct sun is absent.
function cover(b,key,tint,c,n,width,height,at){
  const surface=b.group(key),start=surface.v.length/3;
  const tone=new T.Color(tint),positions=[],indices=[],stride=width+1;
  for(let j=0;j<=height;j++)for(let i=0;i<=width;i++){
    const [u,v,h,light,s,t]=at(i/width,j/height);
    const [x,z]=place(c,n,u,v);
    positions.push(x,h,z);
    surface.c.push(tone.r*light,tone.g*light,tone.b*light);
    surface.uv.push(s,t);
    if(i&&j){
      const d=j*stride+i;
      indices.push(d-1-stride,d-stride,d,d-1-stride,d,d-1);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  surface.v.push(...positions);
  surface.n.push(...geo.getAttribute('normal').array);
  for(const i of indices)surface.i.push(i+start);
  geo.dispose();
}

export function tub(b,c,n,col){
  // Rolled tub chairs at the window and by the video wall. Join the
  // curved outside to the lower arms and the inside along one profile.
  const angle=Math.atan2(...n);
  const shell=(s,t)=>{
    const a=4.876*(s-.5),end=Math.abs(2*s-1);
    const rise=.846-.243*smooth(Math.min(1,end*1.45)**1.82);
    const edge=1-.731*smooth(Math.max(0,(end-.924)/.076));
    const profile=t*12;
    let r,y,light;
    if(profile<4){
      const k=profile/4;
      y=.142+k*(rise-.178);
      r=.309+.03*edge-.027*(1-k)**2;
      light=.737+.264*k;
    }else if(profile<=8){
      const theta=pi*(profile-4)/4;
      y=rise-.036+.036*Math.sin(theta);
      r=.309+.03*edge*Math.cos(theta);
      light=1+.082*Math.sin(theta);
    }else{
      const k=(profile-8)/4;
      y=rise-.036-(rise-.27)*k;
      r=.309-edge*(.03+.032*Math.sin(k*pi));
      light=1-.362*k;
    }
    return [r*Math.sin(a),-.996*r*Math.cos(a),y,light,s*1.598,t*1.228];
  };
  cover(b,'fabric',col,c,n,26,12,shell);
  panel(b,rounded(c,.611,.612,.234,n,6),.149,.351,col,'fabric');
  const pad=add(c,n,.047);
  b.cushion(pad,.368,.554,.109,.552,col,'fabric',angle);
  b.oval(pad,.408,.547,.078,.541,col,'fabric',[0,angle,0]);
  for(const s of [-1,1]){
    b.cushion(place(c,n,s*.199,.189),.428,.074,.347,.075,col,'fabric',angle);
    for(const v of [-.177,.164]){
      const leg=place(c,n,.194*s,v);
      b.post(leg,.091,.102,.029,metal,'metal');
      b.post(leg,.038,.056,.061,ink);
    }
  }
  b.lighting?.stamp(c,.56,.584,n,0,.333,.851);
}

const elbow=.221,run=.456,flat=1.286;
const quarter=elbow*pi/2,length=run*2+quarter*2+flat;
function horseshoe(s,d){
  const mirror=s>length/2;
  const x=mirror?length-s:s;
  let u,v;
  if(x<run){
    u=-flat/2-elbow+d;v=.342-x;
  }else if(x<run+quarter){
    const a=(x-run)/elbow;
    u=-flat/2-(elbow-d)*Math.cos(a);
    v=.342-run-(elbow-d)*Math.sin(a);
  }else{
    u=x-run-quarter-flat/2;v=.342-run-elbow+d;
  }
  return [mirror?-u:u,v];
}

export function clubSeat(b,c,n){
  const shade=0x55443d,angle=Math.atan2(...n);
  // Two staggered button rows compress the leather along intersecting
  // diagonals. Keep the rolls continuous around both corners.
  const step=length/14;
  cover(b,'leather',shade,c,n,112,26,(u,v)=>{
    const s=u*length;
    let d,h,light;
    if(v<.615){
      const t=v*26/16,x=s/step,y=t*1.75;
      const left=Math.sin((x+y)*pi),right=Math.sin((x-y)*pi);
      const crease=Math.exp(-Math.abs(left*right)*5.7);
      const pinch=Math.exp(-(left*left+right*right)*2.9);
      h=.337+.369*t;d=.123+.019*Math.sin(t*pi)-.049*pinch-.021*crease;
      light=1-.32*crease-.225*pinch-.142*(1-t);
    }else if(v<.905){
      const a=(v*26-16)*pi/8;
      const tuck=.012*(1+Math.cos(28*pi*u))*.5;
      d=(.122-tuck)*Math.cos(a);h=.706+(.128-tuck)*Math.sin(a);
      light=1+.166*Math.sin(a)-tuck*10;
    }else{
      const t=(v*26-24)/2;
      d=-.122+.046*t;h=.706-.553*t;light=.876-.206*t;
    }
    return [...horseshoe(s,d),h,light,s,v];
  });
  for(let i=1;i<28;i++){
    const p=horseshoe(i*.5*step,.084);
    b.post(place(c,n,...p),i%2?.446:.55,.021,.034,0x392c27,'leather');
  }
  b.cushion(c,.217,1.94,.229,.827,0x493833,'leather',angle);
  for(const s of [-1,1]){
    b.cushion(place(c,n,s*.365,.089),.369,.724,.164,.637,0x604e43,'leather',angle);
    b.box(place(c,n,s*.365,.406),.373,.674,.012,.008,0x44332a,'leather',n);
    const arm=place(c,n,s*.865,.342);
    b.oval(arm,.707,.244,.253,.103,0x58453b,'leather',[0,angle,0]);
    b.cushion(place(c,n,s*.863,.109),.392,.201,.423,.526,0x534137,'leather',angle);
    for(const v of [-.282,.27]){
      const p=place(c,n,.806*s,v);
      b.post(p,.071,.122,.085,0x4b3124,'veneer');
      b.post(p,.029,.036,.091,0x8f714d,'metal');
    }
  }
  b.lighting?.stamp(c,1.848,.749,n,0,.429,.924);
}

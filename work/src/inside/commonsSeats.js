// The perforated shell in the ITS study-room photographs. Units are metres.
// One indexed profile is reused for all colours and both floors.
import * as T from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {paint} from './batch.js';
import {place,xyz,rounded,panel,ink,metal} from './commonsParts.js';

function shell(mobile=false){
  // Seat lip to back. Height, reach, half-width, edge rise, forward curl.
  const sections=mobile?[
    [.413,.221,.172,.012,-.021],[.448,.232,.208,.009,-.023],
    [.461,.192,.229,.015,-.016],[.443,.079,.231,.04,0],
    [.432,-.047,.225,.059,.021],[.448,-.134,.211,.065,.047],
    [.499,-.184,.209,.042,.083],[.6,-.211,.215,.013,.088],
    [.72,-.251,.222,-.012,.076],[.796,-.267,.211,-.025,.065],
    [.825,-.267,.186,-.021,.051],[.836,-.259,.14,-.01,.033]
  ]:[
    [.392, .208,.185,.006,-.032],[.415, .215,.202,.007,-.041],
    [.435, .195,.219,.012,-.034],[.441, .144,.225,.017,-.012],
    [.432, .069,.228,.025,0],[.427,-.062,.223,.036,.012],
    [.434,-.134,.211,.041,.019],[.458,-.179,.194,.033,.032],
    [.508,-.194,.184,.014,.048],[.583,-.203,.184,.004,.055],
    [.661,-.224,.201,0,.066],[.731,-.245,.218,-.003,.071],
    [.776,-.254,.216,-.015,.069],[.801,-.256,.202,-.024,.062],
    [.813,-.254,.166,-.016,.041]
  ];
  // Use distance around the shell for the UVs. Equal row spacing would
  // compress the handhold into the short fillets at the top.
  const length=[0];
  for(let i=1;i<sections.length;i++){
    const [y,z]=sections[i],[py,pz]=sections[i-1];
    length.push(length[i-1]+Math.hypot(y-py,z-pz));
  }
  const positions=[],uv=[],faces=[],steps=10;
  sections.forEach(([y,z,w,rise,curl],i)=>{
    for(let j=0;j<=steps;j++){
      const t=j*2/steps-1;
      positions.push(t*w,y+t*t*rise,z+t*t*curl);
      uv.push(j/steps,length[i]/length.at(-1));
      if(i&&j){
        const d=i*(steps+1)+j,a=d-steps-2;
        faces.push(a,a+1,d,a,d,d-1);
      }
    }
  });
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(faces);g.computeVertexNormals();
  return g;
}

export function seatFinish(){
  // The cutouts are masked in the material instead of adding hundreds of
  // triangular holes to every chair in the district.
  const map=paint(512,1024,(c,w,h)=>{
    const edge=c.createLinearGradient(0,0,w,0);
    for(const [x,col] of [[0,'#bbbbbb'],[.016,'#fff'],[.055,'#ededed'],[.33,'#fff'],[.89,'#f5f5f5'],[.985,'#fff'],[1,'#bcbcbc']])edge.addColorStop(x,col);
    c.fillStyle=edge;c.fillRect(0,0,w,h);
    c.lineWidth=3;
    c.beginPath();
    c.moveTo(209,61);
    c.bezierCurveTo(207,45,222,41,256,41);
    c.bezierCurveTo(290,41,305,45,303,61);
    c.bezierCurveTo(295,112,217,112,209,61);
    c.closePath();
    for(let row=0;row<19;row++){
      const y=82+row*15;
      for(let x=45+(row%2)*8;x<w-38;x+=16){
        if(Math.abs(x-256)<61&&y<125||Math.abs(x-256)>170&&row<2)continue;
        c.moveTo(x+3.1,y);
        c.arc(x,y,3.1,0,Math.PI*2);
      }
    }
    c.strokeStyle='#b0b0b0';c.stroke();
    c.globalCompositeOperation='destination-out';
    c.fillStyle='black';c.fill();
  });
  return new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.46,roughness:.47});
}

const body=shell();
const tube=new T.CylinderGeometry(.5,.5,1,7,1,true);
const wheel=mergeVertices(new T.CylinderGeometry(.5,.5,1,8),1e-6);
const upright=new T.Vector3(0,1,0);
const silver=0xaaaead;
export function studyChair(b,p,n,colour,arms){
  const frame=new T.Matrix4().makeRotationY(Math.atan2(n[0],n[1])).setPosition(...xyz(p,0));
  b.emit('seatShell',body,frame,colour);
  const at=(x,z,y)=>new T.Vector3(...xyz(place(p,n,x,z),y));
  const part=(a,z,d=.021,col=silver,geo=tube)=>{
    const axis=z.clone().sub(a),q=new T.Quaternion().setFromUnitVectors(upright,axis.clone().normalize());
    frame.compose(a.clone().lerp(z,.5),q,new T.Vector3(d,axis.length(),d));
    b.emit(geo===wheel?'solid':'metal',geo,frame,col);
  };
  for(const s of [-1,1]){
    const x=s*.184;
    const front=at(x,.141,.401),rear=at(x,-.126,.402);
    part(front,rear,.023);
    for(const j of [-1,1]){
      const hub=at(s*.209,j*.196,.041);
      part(j>0?front:rear,hub);
      part(at(s*.209-.014,j*.196,.041),at(s*.209+.014,j*.196,.041),.053,0x232227,wheel);
      b.lighting?.stamp(place(p,n,s*.209,j*.196),.035,.047,n,0,.091,.938);
    }
    if(arms){
      const end=at(s*.226,.094,.643),bend=at(s*.224,.127,.611);
      part(at(s*.193,.127,.371),bend);
      part(bend,end);
      part(end,at(s*.218,-.123,.643),.025);
      part(at(s*.218,-.123,.643),at(s*.167,-.156,.574));
      part(at(s*.224,.078,.646),at(s*.221,-.105,.646),.037,0xdddcd3);
    }
  }
  for(const z of [-.103,.107])part(at(-.187,z,.406),at(.187,z,.406),.022,0x575859);
  // Meet the lowest point of the curved seat and capture both crossbars.
  b.box(p,.416,.23,.022,.252,0x343737,'solid',n);
  b.lighting?.stamp(p,.321,.389,n,0,.352,.505);
}

const swivel=shell(true);
// The open storage tub, castors and sliding tablet are visible in the
// Zone R photo. In 2.77 the same base rolls under two-person desks.
const tray=new T.LatheGeometry([[.012,.111],[.233,.091],[.276,.104],[.301,.138],
  [.306,.161],[.293,.166],[.284,.149],[.255,.123],[.042,.13]]
  .map(([r,y])=>new T.Vector2(r,y)),18);
export function swivelChair(b,p,n,col,tablet=false){
  const frame=new T.Matrix4().makeRotationY(Math.atan2(...n)).setPosition(...xyz(p,0));
  b.emit('solid',swivel,frame,col);
  b.emit('solid',tray,frame,0xdeddd6);
  const pos=(x,z)=>place(p,n,x,z);
  b.post(p,.245,.309,.056,silver,'metal');
  b.post(p,.406,.062,.234,0x666662);
  for(let i=0;i<5;i++){
    const a=i*2*Math.PI/5+.17;
    const at=(x,y)=>new T.Vector3(x,y,.244).applyAxisAngle(upright,a).add(new T.Vector3(...xyz(p,0)));
    frame.makeRotationY(a+Math.PI/2).multiply(new T.Matrix4().makeRotationZ(Math.PI/2));
    frame.scale(new T.Vector3(.068,.047,.068)).setPosition(at(0,.052));
    b.emit('solid',wheel,frame,ink);
    b.post([p[0]+.244*Math.sin(a),p[1]+.244*Math.cos(a)],.089,.04,.03,silver,'metal');
  }
  for(const s of [-1,1]){
    const foot=xyz(pos(s*.244,.08),.14),arm=xyz(pos(s*.244,.14),.595);
    b.deck(foot,arm,.043,.051,0xe3e2db);
    b.deck(arm,xyz(pos(s*.207,-.089),.594),.044,.038,0xdbd9cf);
    b.deck(xyz(pos(s*.196,-.119),.441),xyz(pos(s*.217,-.08),.595),.032,.038,metal,'metal');
  }
  if(tablet){
    const q=pos(-.244,.144);
    b.post(q,.638,.136,.043,silver,'metal');
    b.deck(xyz(q,.7),xyz(pos(-.117,.386),.706),.047,.027,metal,'metal');
    panel(b,rounded(pos(-.068,.399),.574,.348,.05,n,4),.7,.726,0xc8c0b2);
    panel(b,rounded(pos(-.067,.399),.568,.342,.048,n,4),.726,.73,0xe3dac9);
  }
  b.lighting?.stamp(p,.535,.535,n,0,.334,.827);
}

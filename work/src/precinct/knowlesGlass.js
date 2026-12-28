import {BufferGeometry,DoubleSide,Float32BufferAttribute,Mesh,MeshBasicMaterial,MeshStandardMaterial,PlaneGeometry} from 'three';
import {add,along,paint} from '../inside/batch.js';

// UG01, measured from the glazed corner at the brick landing. Reference
// https://foa-media.arch.hku.hk/media/upload/2026/07/Glass-Room-1536x1152.jpeg
// The exhibition changes. Keep the room name and the types of study models.
const frame=0x202224,steel=0xbec3c2,plaster=0xf2efe6;

function enclosure(b,parent){
  // One surface per pane. Closed boxes would tint the displays twice.
  const positions=[],indices=[];
  function pane(x,z,u,v,sill,head){
    const i=positions.length/3;
    positions.push(x,sill,z, u,sill,v, u,head,v, x,head,z);
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  for(const [y,h] of [[.045,.058],[2.608,.078]]){
    b.box([.025,-2.725],y,.063,h,5.45,frame,'metal');
    b.box([1.866,-.029],y,3.62,h,.067,frame,'metal');
  }
  // The vertical joints on the west face are silicone, not heavy mullions.
  for(let i=0;i<4;i++){
    const z=-5.385+i*1.34;
    pane(.025,z,.025,z+1.34,.071,2.573);
    if(i)b.box([.025,z],1.321,.013,2.5,.005,0x849899);
  }
  b.box([.029,-5.401],1.32,.075,2.56,.073,frame,'metal');
  b.box([.025,-.025],1.32,.009,2.5,.009,0xa2b2af);

  // South return and closed black-framed glazed door, entirely inside the bay.
  for(const [l,r] of [[.025,1.37],[1.37,2.54],[2.54,3.59]])pane(l,-.025,r,-.025,.071,2.573);
  for(const x of [1.37,2.54,3.59])b.box([x,-.03],1.32,.066,2.56,.081,frame,'metal');
  for(const x of [1.439,2.471])b.box([x,-.023],1.32,.052,2.49,.048,frame,'metal');
  for(const y of [.114,2.526])b.box([1.955,-.023],y,.98,.076,.048,frame,'metal');
  for(const y of [.31,1.32,2.31])b.post([2.503,.009],y,.111,.024,steel,'metal');
  for(const z of [.079,-.129]){
    b.post([1.551,z],1.19,.944,.024,frame,'metal');
    for(const y of [.774,1.606])b.pipe([1.551,y,-.025],[1.551,y,z],.023,frame,'metal');
  }

  // Daylight continues through the high windows behind the exhibits.
  b.box([1.88,-5.385],.498,3.6,.98,.13,plaster);
  b.box([1.88,-5.385],2.746,3.6,.528,.13,plaster);
  for(const x of [.121,1.784,3.46])b.box([x,-5.389],1.736,.047,1.5,.063,frame,'metal');
  for(const y of [.991,2.469])b.box([1.79,-5.379],y,3.37,.044,.071,frame,'metal');
  pane(3.46,-5.398,.121,-5.398,.99,2.47);
  b.box([1.799,-5.341],.956,3.438,.042,.208,0xdfdacc);
  b.box([3.48,-5.192],1.515,.4,2.99,.51,plaster);
  b.box([3.60,-1.022],1.515,.16,2.99,2.044,plaster);
  b.box([3.597,-3.5],.493,.157,.95,2.92,plaster);
  b.box([3.597,-3.5],2.737,.157,.54,2.92,plaster);
  pane(3.565,-2.043,3.565,-4.948,.963,2.475);
  for(const z of [-2.067,-3.021,-3.975,-4.922])b.box([3.55,z],1.717,.051,1.51,.049,frame,'metal');
  for(const y of [.976,2.445])b.box([3.55,-3.5],y,.061,.05,2.93,frame,'metal');

  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const glass=new Mesh(geometry,new MeshStandardMaterial({name:'pane',color:0xc6dada,
    transparent:true,depthWrite:false,opacity:.108,roughness:.086,side:DoubleSide,forceSinglePass:true}));
  glass.name='Glass Room · corner and windows';
  parent.add(glass);
}

function finishes(b){
  b.box([1.84,-2.725],-.01,3.68,.04,5.45,0xaca99f);
  const tile=[0xe4e0d4,0xe5e1d6,0xe6e2d7];
  for(let i=0;i<6;i++)for(let j=0;j<9;j++){
    b.box([.352+i*.6,-.353-j*.594],.014,.597,.01,.591,tile[(i+2*j)%3]);
  }
  b.box([1.862,-2.543],.024,2.43,.01,3.019,0x666561);
  b.box([1.84,-2.725],2.965,3.68,.09,5.45,plaster);
  b.box([.137,-2.725],2.776,.263,.288,5.45,plaster);
  b.box([1.97,-.136],2.776,3.4,.288,.262,plaster);
  // Dropped ceiling rafts, a slotted supply grille and recessed downlights.
  b.box([2.824,-2.716],2.733,.245,.39,5,plaster);
  b.box([2.699,-2.55],2.657,.009,.102,4.46,0x494845);
  for(let i=0;i<4;i++)b.box([2.691,-2.55],2.619+i*.024,.009,.01,4.46,steel,'metal');
  for(const z of [-1.505,-3.95]){
    b.box([1.485,z],2.87,2.355,.108,2.404,0xfaf9ee);
    for(const x of [.731,2.142])for(const dz of [-.617,.617]){
      const p=[x,z+dz];
      b.post(p,2.814,.008,.119,0xacaca2,'metal');
      b.post(p,2.807,.008,.081,0xfff6de,'lamp');
    }
  }
}

function directory(b,parent){
  const p=[.414,-.599],n=[-.985,.174];
  for(const u of [-.338,.338])for(const v of [-.164,.164]){
    const [x,z]=add(along(p,n,u),n,v);
    b.pipe([x-.012,.049,z],[x+.012,.049,z],.058,frame,'metal');
    b.post([x,z],.084,.039,.019,steel,'metal');
  }
  b.box(p,.126,.822,.059,.43,0xe5e6e3,'metal',n);
  b.box(p,1.199,.74,2.092,.113,0xe0e1df,'metal',n);
  b.box(add(p,n,.058),1.199,.697,2.049,.008,frame,'metal',n);
  const map=paint(256,768,(c,w,h)=>{
    const blue=c.createLinearGradient(0,0,w,h);
    blue.addColorStop(0,'#31399a');
    blue.addColorStop(.65,'#253eab');
    blue.addColorStop(1,'#292174');
    c.fillStyle=blue;c.fillRect(0,0,w,h);
    c.strokeStyle='#bbbbec';c.lineWidth=5;
    c.beginPath();c.moveTo(19,106);c.lineTo(107,24);c.lineTo(237,24);
    c.lineTo(237,641);c.lineTo(150,741);c.lineTo(19,741);c.lineTo(19,106);
    c.lineTo(150,106);c.lineTo(237,24);c.moveTo(19,226);c.lineTo(150,106);
    c.lineTo(150,226);c.lineTo(19,226);c.stroke();
    c.fillStyle='#f2f4ff';c.font='bold 48px Arial, sans-serif';
    c.fillText('GLASS',35,370,181);c.fillText('ROOM',35,422,181);
  });
  const screen=new Mesh(new PlaneGeometry(.669,2.016),new MeshBasicMaterial({map,toneMapped:false}));
  const [x,z]=add(p,n,.065);
  screen.name='Glass Room · directory';
  screen.position.set(x,1.199,z);
  screen.rotation.y=Math.atan2(...n);
  screen.userData.print=true;
  parent.add(screen);
}

function monitor(b){
  const p=[1.26,-4.782],n=[-.309,.951];
  for(const u of [-.52,.52]){
    const q=along(p,n,u);
    b.box(q,.972,.041,1.123,.037,frame,'metal',n);
    for(const s of [-1,1]){
      const [x,z]=add(q,n,.278*s);
      b.pipe([x-.018,.063,z],[x+.018,.063,z],.088,frame,'metal');
      b.deck([x,.095,z],[q[0],.505,q[1]],.043,.043,frame,'metal');
    }
  }
  b.box(p,.537,1.176,.03,.247,0x393b3a,'metal',n);
  b.box(p,1.301,1.52,.867,.071,frame,'metal',n);
  b.box(add(p,n,.038),1.301,1.461,.814,.011,0x283944,'metal',n);
}

// Thin card arches in the first row, and two taller, interlaced timber
// studies behind. The silhouettes vary as the visitor goes round the glass.
function vault(b,x,z,rise){
  const point=(i,j)=>{
    const u=i/4-1,a=j*Math.PI/10;
    return [x+u*.382,.808+rise*(1+.33*u*u)*Math.sin(a),z+.398*Math.cos(a)];
  };
  for(let i=0;i<=8;i++)for(let j=0;j<=10;j++){
    if(j)b.deck(point(i,j-1),point(i,j),.011,.01,0xfffcf1,'solid',.003);
    if(i&&j%2===0)b.deck(point(i-1,j),point(i,j),.009,.009,0xdcd9cb,'solid',.002);
  }
}

function lattice(b,x,z,rise,twist){
  const ring=(i,top)=>{
    const a=i*Math.PI/8,r=top?.395:.256;
    return [x+r*Math.cos(a),.807+(top?rise+.066*Math.cos(2*a):0),z+r*Math.sin(a)];
  };
  for(let i=0;i<16;i++){
    const foot=ring(i,false),head=ring(i,true);
    b.deck(foot,ring(i+twist,true),.011,.013,0xc58e52);
    b.deck(foot,ring(i-twist,true),.012,.011,0x98613b);
    b.deck(foot,ring(i+1,false),.022,.015,0x784e31,'solid',.005);
    b.deck(head,ring(i+1,true),.017,.018,0xe4b57b,'solid',.005);
  }
}

function tables(b){
  for(const x of [1.303,2.346])for(const z of [-1.865,-3.191]){
    const p=[x,z];
    b.box(p,.772,1.035,.026,1.316,0xf7f3e9);
    b.box(p,.739,1.017,.04,1.291,0x302d29,'metal');
    for(const dx of [-.462,.462])for(const dz of [-.598,.598]){
      b.box([x+dx,z+dz],.375,.036,.693,.036,frame,'metal');
    }
    const near=x<2;
    b.box(p,.796,.904,.022,1.003,near?0xe0d9c6:0x524337);
    if(near)vault(b,x,z,z<-2?.189:.139);
    else lattice(b,x,z,z<-2?.559:.415,z<-2?4:5);
  }
}

export function knowlesGlass(b,parent){
  enclosure(b,parent);
  finishes(b);
  directory(b,parent);
  monitor(b);
  tables(b);
}

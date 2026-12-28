import {sign} from './fixtures.js';

const black=0x272321,iron=0x252523,oak=0xad754b;
const bindings=[0x3a332d,0x9d5443,0xbca88f,0x38403c,0x786052,0xc4ab83,
  0xd6c6a5,0x918f70,0x5c3f2d,0x444a51,0xa19079,0x713629,0x313532];

// Inward-facing glazed cases. Recess the spines between dark mullions.
// Each run has its own deterministic book widths and heights.
function stack(b,side,z,span,seed){
  const part=(x,y,d,w,h,len,color,key)=>b.box([side*x,z+d],y,w,h,len,color,key);
  const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  part(1.937,1.127,0,.129,2.242,span,0x614532,'oak');
  const half=span/2;
  for(const d of [-half+.023,half-.023])part(1.755,1.13,d,.37,2.248,.046,0x87552f,'oak');
  for(let j=0;j<=6;j++){
    const y=.105+.351*j;
    part(1.754,y,0,.351,.026,span,oak,'oak');
    if(j===6)continue;
    for(let d=-half+.059;d<half-.077;){
      const len=Math.min(.025+random()*.043,half-.058-d);
      const h=.19+.127*random();
      const x=1.71+random()*.025;
      part(x,y+.014+h/2,d+len/2,.209,h,len,bindings[Math.floor(bindings.length*random())]);
      if(random()<.32)part(x-.105,y+.064,d+len/2,.004,.019,len*.8,0xd8c5a2);
      d+=len+.003;
    }
  }
  for(const d of [-half+.024,.003,half-.024]){
    part(1.572,1.144,d,.045,2.225,.044,black,'metal');
    part(1.549,1.144,d+.017,.004,2.225,.006,0x9b9b8b,'glass');
  }
  for(const y of [.065,2.234])part(1.571,y,0,.042,.062,span,black,'metal');
  part(1.555,1.186,-.041,.019,.16,.021,iron,'metal');
}

function readingTable(b){
  const x=.124;
  b.box([x,-.774],.731,1.032,.062,3.825,oak,'walnut');
  b.box([x,-.774],.655,1.006,.094,3.773,0x70462b,'oak');
  for(const side of [-1,1]){
    for(const z of [-2.523,.972])b.box([x+side*.414,z],.335,.071,.666,.079,iron,'metal');
    for(let j=0;j<5;j++){
      const cx=x+side*(.756+.023*Math.sin(4*j)),z=.722-j*.68;
      b.box([cx,z],.437,.434,.034,.42,0x362c28,'oak');
      b.box([cx+side*.195,z],.666,.023,.245,.378,0x352d2b);
      for(const dz of [-.19,.19]){
        b.pipe([cx-side*.173,.018,z+dz],[cx-side*.14,.424,z+dz],.023,iron,'metal');
        b.pipe([cx+side*.155,.018,z+dz],[cx+side*.224,.889,z+dz],.024,iron,'metal');
      }
      b.pipe([cx+side*.224,.889,z-.197],[cx+side*.224,.889,z+.197],.026,iron,'metal');
    }
  }
  b.box([x,.67],.767,.699,.008,.407,0x40312a,'fabric');
  for(let j=0;j<4;j++){
    const a=.086*(j-2);
    b.box([x+.099*Math.sin(j),-.45-j*.24],.765+j*.002,.298,.002,.21,0xe1d4bc,'solid',[Math.sin(a),Math.cos(a)]);
  }
  // Large display over the far end of the table.
  b.box([x,-2.28],.787,.51,.042,.28,black,'metal');
  b.box([x,-2.34],.94,.103,.301,.089,black,'metal');
  b.box([x,-2.277],1.363,1.243,.731,.075,black);
  b.box([x,-2.236],1.363,1.205,.688,.009,0x171b1d,'glass');
  b.box([x,-2.269],1.744,.225,.046,.057,iron,'metal');
}

function plaque(b,parent){
  b.box([-1.891,1.128],1.332,.687,2.664,.522,0x7b725f);
  for(let i=0;i<3;i++)for(let j=0;j<12;j++)
    b.box([-2.119+i*.228,1.397],.111+j*.222,.222,.216,.015,
      [0x988c73,0x94886e,0x9d937b,0xa69a81][(j+i*i+Math.floor(j/3))%4]);
  const face=[0,1];
  b.box([-1.89,1.411],1.894,.62,.212,.022,black,'metal');
  sign(parent,[-1.89,1.424],face,1.894,.585,.184,(c,w,h)=>{
    c.fillStyle='#dfd8be';c.textAlign='center';
    c.font='540 '+h*.28+'px Arial';c.fillText('KENNETH FRAMPTON',w*.5,h*.415,w*.943);
    c.fillText('BOOK COLLECTION',w*.5,h*.817,w*.91);
  },3.2,true);
  sign(parent,[-1.89,1.407],face,1.32,.582,.84,(c,w,h)=>{
    c.fillStyle='#282723';c.fillRect(0,0,w,h);
    c.fillStyle='#f0ead5';c.font='bold '+h*.078+'px Arial';c.fillText('READING ROOM',.05*w,.122*h,.9*w);
    c.font='bold '+h*.089+'px Arial';c.fillText('KB 401',w*.05,.237*h,.88*w);
    c.fillRect(.05*w,.279*h,w*.9,.005*h);
    for(let i=0;i<2;i++){
      const x=w*(.057+i*.47);
      c.fillRect(x,h*.335,w*.341,h*.023);
      for(let j=0;j<17;j++)c.fillRect(x,h*(.404+j*.031),w*(j%5===4?.225:.405),h*.007);
    }
  },.693,true);
}

function ceiling(upper){
  // Exposed services and track lighting seen above the reading table.
  for(const [x,y,d] of [[-.749,3.277,.165],[-.448,3.307,.163],[.53,3.315,.271],[1.103,3.195,.098]]){
    upper.pipe([x,y,-4.891],[x,y,1.414],d,0xd9ceb6,'metal');
    for(const z of [-4.26,-2.291,-.155,.983])upper.pipe([x,y,z],[x,y,z+.039],d+.023,0xb6aa95,'metal');
  }
  for(const x of [-1.336,1.36]){
    upper.box([x,-1.74],2.878,.106,.086,6.26,0xaa9d85,'metal');
    for(const z of [-4.063,-2.5,-.946,.611]){
      upper.box([x,z],2.83,.091,.017,1.41,0xffdda8,'lamp');
      upper.post([x,z],3.31,.8,.014,iron,'metal');
    }
  }
  upper.box([.163,-1.725],2.959,.068,.095,6.289,0x69533d,'metal');
  for(let i=0;i<8;i++){
    const z=1.19-i*.798;
    upper.post([.162,z],2.852,.125,.066,0xb19a78,'metal');
    upper.post([.162,z],2.783,.015,.057,0xffdb8d,'lamp');
  }
  // Suspended open weave above the aisle, simplified to two sets of cords.
  const point=(u,v)=>[-1.315+1.487*u,2.946-.176*Math.sin(Math.PI*v)-.231*Math.sin(Math.PI*u),-1.401+1.24*v];
  for(const swap of [false,true])for(let i=0;i<=7;i++){
    const at=j=>swap?point(i/7,j/9):point(j/9,i/7);
    for(let j=0;j<9;j++)upper.deck(at(j),at(j+1),.014,.014,0x845536,'oak');
  }
}

export function readingRoom(b,upper,group){
  b.box([0,-1.716],.009,4.063,.018,6.39,0x544c43,'glass');
  for(const [side,z,s] of [[-1,.195,1.298],[-1,-2.507,1.462],[-1,-4.026,1.462],
                          [1,.635,1.522],[1,-1.743,1.493],[1,-3.247,1.487],[1,-4.384,.744]])
    stack(b,side,z,s,31+Math.round(137*(z+5)));
  b.box([1.797,-.561],1.116,.442,2.217,.841,0x91643c,'oak');
  b.box([-1.776,-1.104],1.337,.358,2.638,1.26,0xe8ddc4);
  // Small framed studies on the left. No source artwork is embedded.
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){
    const z=-.65-i*.293,y=.41+j*.418;
    b.box([-1.58,z],y,.024,.36,.248,(i+j)%2?black:0x976338,'oak');
    b.box([-1.564,z],y,.012,.318,.21,0xdbccb3);
    b.box([-1.556,z],y,.005,.245,.166,[0x857565,0x73564d,0x756c61,0x82919a][(i+j*j)%4]);
  }
  // Frosted panel at the back of the photograph. No onward route.
  b.box([-.702,-4.865],1.082,1.054,2.158,.11,iron,'metal');
  b.box([-.702,-4.799],1.084,.951,2.074,.027,0xd1cab7,'frost');
  plaque(b,group);
  readingTable(b);
  ceiling(upper);
}

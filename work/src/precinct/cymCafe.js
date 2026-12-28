import {sign} from '../inside/fixtures.js';

// HKU Catering, DSC06578 / DSC06602 / DSC06587. The long view back to
// PARKnSHOP establishes the side of the entrance and the order of fittings.
// The return under the upper landing is fitted to the available headroom.
const wood=0xf1c08a,cream=0xffe3b5,charcoal=0x393538,chair=0x985034,brass=0xbc8847;

function lights(b){
  for(const x of [.48,1.84])b.box([x,2.72],2.94,.075,.074,5.32,charcoal,'metal');
  for(const z of [.58,2.34,4.84]){
    b.box([1.093,z],2.98,2.173,.09,.078,charcoal,'metal');
    b.pipe([1.29,2.56,z],[1.29,2.95,z],.014,brass,'metal');
  }
  b.pipe([1.29,2.56,.42],[1.29,2.56,5.04],.029,brass,'metal');
  for(let i=0;i<13;i++){
    const s=i%2?1:-1,z=.54+i*.354;
    const q=[1.29+s*(.23+.084*(i%3)),2.42+(i%4)*.044,z+.09];
    b.pipe([1.29,2.56,z],q,.021,brass,'metal');
    b.oval([q[0],q[2]],q[1],.133,.127,.133,0xffe6ac,'lamp');
    b.oval([1.29-s*.105,z],2.53,.092,.097,.092,0xfff4dc,'lamp');
  }
}

function chairAt(b,x,z,side){
  for(const d of [-1,1])for(const v of [-1,1])
    b.pipe([x+d*.213,.027,z+v*.205],[x+d*.158,.44,z+v*.163],.032,0x5d351e);
  b.cushion([x,z],.451,.414,.057,.42,chair);
  b.cushion([x,z+side*.218],.677,.414,.326,.049,chair,'solid',0,side*.14);
  for(const s of [-1,1])b.box([x+s*.202,z+.025*side],.659,.029,.037,.354,wood,'oak');
}
function stool(b,x,z){
  b.post([x,z],.707,.07,.317,0xb97749,'oak');
  for(const s of [-1,1]){
    for(const t of [-1,1])b.pipe([x+.162*s,0,z+.163*t],[x+.093*s,.68,z+.093*t],.027,charcoal,'metal');
    b.pipe([x-.143,.189,z+s*.143],[x+.143,.189,z+s*.143],.018,charcoal,'metal');
  }
}
function roundTable(b,x,z){
  b.post([x,z],.74,.049,.69,wood,'oak');
  for(let j=0;j<3;j++){
    const a=j*2*Math.PI/3;
    b.pipe([x+.22*Math.sin(a),.016,z+.22*Math.cos(a)],[x+.099*Math.sin(a),.72,z+.099*Math.cos(a)],.044,wood,'oak');
  }
}
function bar(b,parent){
  // Curved corner, fluted oak front, a low footrail and two bean grinders.
  b.box([4.118,2.449],.483,1.12,.956,2.91,wood,'oak');
  b.box([4.118,2.449],.995,1.185,.068,2.98,cream);
  b.post([4.1,3.9],.483,.956,1.086,wood,'oak');
  b.post([4.1,3.9],.995,.068,1.173,cream);
  for(let i=0;i<48;i++)b.post([3.551,1.046+i*.06],.532,.845,.047,wood);
  for(let i=0;i<27;i++){
    const a=i*.118;
    b.post([4.1-.55*Math.cos(a),3.9+.55*Math.sin(a)],.532,.845,.048,wood);
  }
  b.pipe([3.39,.172,1.203],[3.39,.172,3.7],.034,brass,'metal');
  for(const z of [1.224,3.684])b.pipe([3.39,.172,z],[3.64,.172,z],.033,brass,'metal');
  for(const z of [1.47,1.77]){
    b.post([3.96,z],1.22,.39,.198,charcoal,'metal');
    b.post([3.96,z],1.512,.191,.196,0x533627);
    b.post([3.96,z],1.612,.016,.212,0x191717);
    b.box([3.974,z],1.255,.211,.101,.24,0xa9a9a9,'brushed');
  }
  b.box([4.007,2.45],1.245,.562,.41,.815,0xbdc0b9,'brushed');
  b.box([3.717,2.45],1.263,.023,.124,.765,0x46362d);
  for(let i=0;i<6;i++)b.post([3.94+(i%2)*.131,2.247+Math.floor(i/2)*.18],1.498,.098,.086,cream);
  for(let i=0;i<7;i++)b.post([3.843,3.065],1.099+.022*i,.132,.089,0xe3b384);
  // Mount the board on a flush oak panel below the stair soffit.
  b.box([4.351,2.168],1.57,.058,1.128,2.47,wood,'oak');
  b.box([4.28,2.168],1.852,.083,.484,2.126,0x7d3726);
  sign(parent,[4.235,2.168],[-1,0],1.852,2.078,.444,(g,w,h)=>{
    // Only the category headings are legible from the public aisle.
    g.fillStyle='#af5337';g.fillRect(0,0,w,h);
    g.fillStyle='#fff2d6';g.textAlign='center';g.font='bold 23px Arial';
    ['COFFEE','SPECIAL','TEA','HONEY'].forEach((s,i)=>{
      const x=(i+.5)*w/4;
      g.fillText(s,x,35,w*.2);
      for(let j=0;j<6;j++)g.fillRect(x-w*.092,49+11*j,w*(.112+.015*((i+j)%4)),1.65);
    });
  },4.68,true,128);
  for(const z of [1.665,2.168,2.674]){
    b.box([4.22,z],1.856,.009,.425,.008,0xe29e7d);
  }
  for(const z of [2.233,2.466,2.667]){
    b.pipe([3.755,1.297,z],[3.592,1.284,z],.025,charcoal,'metal');
    b.post([3.688,z],1.254,.066,.042,brass,'metal');
  }
  b.box([3.674,2.45],1.074,.19,.037,.777,0x847970,'brushed');
  for(let i=0;i<16;i++)b.box([3.656,2.1+i*.046],1.096,.134,.008,.017,charcoal);
  // Low timber foot rests on the black steel stools.
  for(const z of [1.47,1.77])b.box([3.84,z],1.219,.056,.084,.139,0x302b28);
  for(const x of [3.583,4.303])stool(b,x,4.894);
  b.box([5.136,4.37],.785,.316,.078,1.8,0x996d42,'oak');
  for(const z of [3.89,4.27,4.63,4.992])b.leaf([5.048,z],.939,.326,.252,.337,0x75a850,20);
}

export function cymCafe(b,parent){
  lights(b);bar(b,parent);
  b.box([.11,2.7],1.683,.043,.997,4.877,0xfbc990,'oak');
  for(let i=0;i<5;i++){
    const z=.865+i*.956;
    b.box([.139,z],1.7,.043,.693,.814,[0xcc744e,0xb05035,0xffc894,0xe09472,0x9f5938][i]);
    b.box([.163,z],1.699,.009,.51,.662,0xf1c5a2);
    b.oval([.177,z],1.719,.02,.337,.331,[0xe09b6d,0xcc6733,0x885339,0xb15c46,0xe59249][i]);
  }
  for(const z of [1.08,2.715,4.35]){
    b.box([.73,z],.756,.987,.06,.7,wood,'oak');
    b.box([.73,z],.371,.097,.741,.118,charcoal,'metal');
    b.box([.73,z],.016,.552,.03,.483,charcoal,'metal');
    for(const side of [-1,1])chairAt(b,.897,z+side*.57,side);
  }
  roundTable(b,1.927,4.566);chairAt(b,1.911,5.118,1);
  b.post([.365,4.932],.262,.522,.345,0xb17246);
  b.leaf([.365,4.932],.871,.541,.89,.574,0x6c8749);
  // Fern fronds above the curved end of the bar, beneath the landing.
  for(let i=0;i<7;i++){
    const z=1.001+i*.345;
    b.leaf([3.546,z],2.257-(i%2)*.047,.337,.274,.432,i%2?0x557335:0x6b8b48,15);
  }
  b.box([3.549,2.092],2.424,.196,.045,2.438,0x554136,'oak');
  for(const z of [1.078,2.972])b.post([3.549,z],2.48,.089,.018,charcoal,'metal');
  b.box([2.71,.022],2.627,5.42,.474,.164,0x34292a);
  sign(parent,[2.79,-.068],[0,-1],2.634,1.875,.392,(g,w,h)=>{
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f8dfbb';
    g.font='600 110px Georgia,serif';g.fillText('so330',w/2,h/2,w*.9);
  },4.78);
}

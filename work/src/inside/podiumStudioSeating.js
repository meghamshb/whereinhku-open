// The 2.47 and breakout photographs show a low crossed frame with four
// wheels under the tablet chairs. The coloured seminar seats have lighter
// tubular arms and a pierced shell. Both use the moulding with hand grip.
import {Matrix4} from 'three';
import {add,along} from './batch.js';
import {forms,upholstered} from './leSeating.js';

const rubber=0x24252a,graphite=0x393a3f,alloy=0xbabbbc;
const finishes={
  birch:[0xe1b17d,'walnut'],wheat:[0xfcf7ed,'labPaint'],white:[0xf4f2ec,'labPaint'],
  grey:[0xa6acaf,'labPaint'],silver:[0xd2d5d2,'labPaint'],lime:[0xa0c85c,'labPaint'],
  walnut:[0x905937,'walnut']
};

export function mobileChair(b,seat,mould,pose,tablet=seat.tablet){
  const {x,z,shade,angle,tier}=seat;
  const n=[Math.sin(angle),Math.cos(angle)];
  const at=(u,d)=>add(along([x,z],n,u),n,d);
  const pt=(u,y,d)=>{const [a,c]=at(u,d);return [a,tier+y,c]};
  const frame=seat.frame??(tablet?0x333538:0xb2b4b3);
  pose.makeRotationY(angle).setPosition(x,tier,z);
  upholstered(b,mould,pose,seat,tablet||seat.desk?'labPaint':'acoustic');
  b.box(at(0,.007),tier+.405,.381,.042,.288,graphite,'metal',n);
  for(const s of [-1,1]){
    const u=s*.202;
    for(const t of [-1,1]){
      const d=t*.201;
      b.pipe(pt(u-.014,.028,d),pt(u+.014,.028,d),.056,rubber);
      b.post(at(u,d),tier+.069,.041,.029,graphite,'metal');
      // Two staggered bent tubes fold past one another at the pivot.
      const dx=u-t*s*.012;
      b.pipe(pt(u,.079,d),pt(dx,.145,d*.93),.023,frame,'metal');
      b.pipe(pt(dx,.145,d*.93),pt(dx,.392,d*(tablet?-.621:.65)),.023,frame,'metal');
    }
    b.pipe(pt(u,.406,-.14),pt(u,.406,.131),.026,frame,'metal');
    b.pipe(pt(s*.179,.398,.129),pt(s*.166,.569,.151),.025,frame,'metal');
    if(tablet){
      b.pipe(pt(u-.022,.29,.028),pt(u+.022,.29,.028),.034,0x606166,'metal');
    }else{
      b.pipe(pt(u,.401,-.109),pt(s*.225,.588,-.086),.023,alloy,'metal');
      b.pipe(pt(s*.224,.588,-.086),pt(s*.189,.582,.145),.032,alloy,'metal');
      b.pipe(pt(s*.189,.582,.145),pt(s*.16,.556,.136),.022,alloy,'metal');
    }
  }
  if(tablet){
    b.pipe(pt(.172,.397,-.081),pt(.225,.432,-.113),.026,graphite,'metal');
    b.pipe(pt(.225,.423,-.113),pt(.217,.669,-.147),.029,graphite,'metal');
    b.box(at(.17,-.146),tier+.669,.128,.032,.057,graphite,'metal',n);
    b.emit('labPaint',mould.tablet,pose,shade===0x353939?0x52555b:0x42464a);
  }
  b.lighting.stamp([x,z],.319,.348,n,0,.424,.632);
}

// Sloping metal trestles, castors and a dark perforated modesty panel on
// the timber seminar desks. The 2.19 theatre counters have wheat fronts.
function bench(b,{x,z,w,d,angle,style}){
  const n=[Math.sin(angle),Math.cos(angle)];
  const at=(u,t)=>add(along([x,z],n,u),n,t);
  const pt=(u,y,t)=>{const [a,c]=at(u,t);return [a,y,c]};
  const [colour,finish]=finishes[style];
  const mobile=style==='birch',counter=style==='wheat';
  const legs=mobile?alloy:style==='walnut'?graphite:0x8d9194;
  b.box([x,z],.726,w,.034,d,0x5e5c59,'metal',n);
  b.box([x,z],.749,w-.006,.015,d-.006,colour,finish,n);
  const bays=Math.ceil(w/2.9);
  for(let i=0;i<=bays;i++){
    const u=(i/bays-.5)*(w-.229);
    const end=d/2-.067;
    for(const s of [-1,1]){
      if(mobile){
        b.pipe(pt(u-.017,.031,s*end),pt(u+.017,.031,s*end),.062,graphite);
        b.pipe(pt(u,.053,s*end),pt(u,.193,s*end*.926),.037,legs,'metal');
        b.pipe(pt(u,.193,s*end*.926),pt(u,.68,-s*end*.63),.033,legs,'metal');
      }else b.post(at(u,s*end),.021,.042,.057,rubber);
    }
    if(!mobile){
      b.box(at(u,0),.061,.067,.053,d-.061,legs,'metal',n);
      b.box(at(u,0),.387,.064,.612,.119,legs,'metal',n);
    }
    b.box(at(u,0),.684,.061,.054,d-.098,legs,'metal',n);
  }
  if(mobile||counter){
    const out=-d*.5+.073;
    b.box(at(0,out),.515,w-.246,.319,.023,counter?0xd4aa79:0x4c4b50,counter?'walnut':'acoustic',n);
    b.box(at(0,out),.672,w-.217,.042,.045,alloy,'metal',n);
    if(counter){
      for(let i=0;i<bays;i++){
        const u=((i+.5)/bays-.5)*w;
        b.box(at(u,out-.017),.591,.205,.069,.017,0xf2f1e7,'labPaint',n);
        for(const s of [-1,1])b.box(at(u+s*.047,out-.026),.592,.036,.023,.008,graphite,'metal',n);
      }
    }
  }else{
    b.box([x,z],.655,w-.23,.094,.051,legs,'metal',n);
    if(style==='walnut'){
      b.box([x,z],.76,.417,.011,.121,graphite,'metal',n);
      b.box([x,z],.768,.383,.009,.088,alloy,'brushed',n);
    }
  }
  b.lighting.stamp([x,z],w*.55,d*.603,n,0,.498,.416);
}

export function mobileStand(b,{x,z}){
  for(const s of [-1,1])for(const t of [-1,1]){
    const u=x+s*.204,d=z+t*.196;
    b.pipe([u-.017,.034,d],[u+.017,.034,d],.068,rubber);
    b.post([u,d],.08,.057,.034,alloy,'metal');
  }
  b.box([x,z],.11,.504,.057,.46,graphite,'metal');
  b.box([x,z],.538,.383,.822,.295,0xd9ad77,'walnut');
  for(const s of [-1,1])b.box([x+s*.233,z],.525,.037,.887,.426,alloy,'brushed');
  b.box([x,z],.959,.576,.043,.593,graphite,'metal');
  b.box([x,z],.987,.57,.015,.585,0xe9c792,'walnut');
  b.box([x,z-.265],1.006,.551,.026,.027,alloy,'metal');
  b.pipe([x-.194,.99,z+.111],[x-.195,1.259,z-.114],.016,graphite);
  b.pipe([x-.195,1.259,z-.114],[x-.194,1.286,z-.175],.034,rubber);
  b.lighting.stamp([x,z],.46,.52,[0,1],0,.357,.71);
}

export function podiumStudioSeating(b,{venue:v,seats}){
  const mould=forms({modern:true}),pose=new Matrix4();
  // Wide paddles tuck into the row ahead rather than projecting over
  // the narrow side aisle in the smallest Jockey Club teaching bays.
  mould.tablet.scale(1.176,1,.895).translate(-.061,0,0);
  for(const seat of seats)mobileChair(b,seat,mould,pose);
  for(const part of Object.values(mould))part.dispose();
  for(const box of v.obstacles){
    if(box.desk)bench(b,box);
    if(box.stand)mobileStand(b,box);
  }
}

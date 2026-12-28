import {Group} from 'three';
import {swireRamp} from './swireRamp.js';
import {swireFront} from './swireFront.js';
import {Batch,add,along} from '../inside/batch.js';
import {sign} from '../inside/fixtures.js';

// HKU TELI MC_TTT_01. The four leaves are below a strip of fanlights.
// Use the surveyed jambs and canopy edges, in metres along the facade.
const bronze=0x9e927e,edge=0x51493e,aluminium=0xcac1ad;
function doors(b){
  // Close the 24 cm high masonry sill of the generic window behind the
  // kick plates. The room beyond is opened separately from its 3/F plan.
  b.box([0,-.039],1.552,3.292,3.12,.119,edge);
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.79;
    b.box([x,.027],1.208,.775,2.335,.06,bronze,'metal');
    b.box([x,.06],1.262,.662,2.074,.023,0x606457,'window');
    b.box([x,.059],.12,.769,.172,.041,aluminium,'brushed');
    for(const s of [-1,1]){
      b.box([x+s*.344,.062],1.261,.022,2.086,.027,edge,'metal');
      b.box([x+s*.366,.069],1.226,.035,2.252,.032,aluminium,'brushed');
    }
    const hand=x+(i%2===0?.317:-.317);
    for(const y of [.669,1.429]){
      b.pipe([hand,y,.065],[hand,y,.159],.034,aluminium,'brushed');
      b.box([hand,.083],y,.044,.067,.013,edge,'metal');
    }
    b.post([hand,.157],1.049,.792,.032,aluminium,'brushed');
    b.box([x,.021],2.704,.749,.513,.024,0x5e5a52,'window');
  }
  for(const s of [-1,1])b.box([s*1.598,.045],1.531,.059,3.066,.135,bronze,'metal');
  for(const x of [-.79,0,.79])b.box([x,.046],2.704,.041,.575,.078,bronze,'metal');
  for(const h of [2.403,3.005])b.box([0,.044],h,3.214,.079,.102,aluminium,'metal');
  b.box([0,.061],.024,3.236,.034,.2,0x8b8a80,'brushed');
}
function overhang(b){
  // The tower mesh already owns the concrete cap. Cover only its thin
  // glazed returns. The visible soffit is a metal grid with a centre rib.
  b.box([.069,2.526],3.382,3.279,.367,.049,0x928d80,'metal');
  for(const x of [-1.567,1.699])b.box([x,1.276],3.381,.042,.369,2.548,0x999486,'metal');
  b.box([.068,1.262],3.184,3.247,.069,2.523,0x504d43,'metal');
  for(const x of [-1.507,.068,1.639])b.box([x,1.244],3.068,.108,.203,2.541,edge,'metal');
  for(let i=0;i<7;i++){
    const z=.102+i*.393;
    b.box([.065,z],3.082,3.239,.161,.064,0x887d69,'metal');
    b.box([.065,z],3.015,3.238,.03,.093,0x9b907a,'brushed');
  }
}

// MC_TTT_01 and MC_FSCAC_50 show small square pavers up to a drain.
// Clip to the upper end of the actual city:2:0 podium, above its service
// drive. Keep the south end, the stairs and the delivery bay in concrete.
function paving(b){
  const deck=[
    [405.861,-89.99],[405.912,-90.885],[399.238,-99.255],[399.238,-99.264],
    [405.368,-104.21],[408.695,-105.172],[408.725,-105.176],[417.011,-104.263],
    [416.984,-103.985],[418.907,-103.793],[418.598,-100.695],[417.925,-93.131],
    [417.861,-92.548],[415.369,-93.211]
  ];
  b.plate(deck,69.731,0xffffff,'podiumSquares');
  const drain=(a,c)=>{
    const x=c[0]-a[0],z=c[1]-a[1],len=Math.hypot(x,z);
    const face=[-z/len,x/len],count=Math.ceil(len/.084);
    b.strip(a,c,69.731,.014,.16,0x514944);
    for(const side of [-.08,.08])b.strip(add(a,face,side),add(c,face,side),69.74,.007,.019,0x9c9280,'metal');
    for(let i=0;i<count;i++){
      const t=(i+.5)/count;
      b.box([a[0]+x*t,a[1]+z*t],69.742,.025,.008,.149,0x928877,'metal',face);
    }
  };
  drain(deck[0],deck.at(-1));
  drain(deck.at(-1),deck.at(-2));
}

function frontage(b,group){
  // The signs sit on two differently angled walls, outside the canopy.
  const west=[.6284,.77789],east=[-.10831,.99412];
  const left=[398.813,-98.931],right=[408.697,-105.169];
  // MC_TTT_01 shows brick between the sill and the first bank of high
  // windows. The packed tower repeats its window grid down onto this band.
  for(const [a,face,length] of [[left,west,8.392],[right,east,8.338]]){
    const point=add(along(a,face,length/2),face,.052);
    b.box(point,71.438,length,3.425,.136,0xffdfcc,'brick',face);
    b.box(add(point,face,.021),73.161,length,.034,.133,0x826456,'facing',face);
  }
  const name=(c,w,h)=>{
    c.textBaseline='middle';c.textAlign='center';
    c.shadowColor='rgba(24,15,8,.7)';c.shadowOffsetY=4;c.shadowOffsetX=2;c.shadowBlur=3;
    c.fillStyle='#362821';c.font='700 '+h*.404+'px "Microsoft JhengHei",sans-serif';
    c.fillText('徐　展　堂　樓',w*.5,h*.265,w*.86);
    c.font='700 '+h*.325+'px Georgia,serif';
    c.fillText('T. T. TSUI BUILDING',w*.5,h*.738,w*.96);
  };
  sign(group,add(along(left,west,1.872),west,.153),west,72.12,2.37,.499,name,4.75,true);
  sign(group,add(along(right,east,3.58),east,.153),east,72.12,2.37,.499,name,4.75,true);
  sign(group,add(along(left,west,5.941),west,.153),west,72.133,3.56,.624,(c,w,h)=>{
    c.textAlign='center';c.textBaseline='middle';
    c.shadowColor='rgba(23,18,16,.85)';c.shadowOffsetY=3;c.shadowOffsetX=2;
    c.fillStyle='#b4afa3';c.font='italic 800 '+h*.414+'px Arial,sans-serif';
    c.fillText('HKU SPACE',w*.5,h*.247,w*.96);
    c.font='700 '+h*.215+'px "Microsoft JhengHei",sans-serif';
    c.fillText('香 港 大 學 專 業 進 修 學 院',w*.5,h*.57,w*.96);
    c.font='600 '+h*.17+'px Arial,sans-serif';
    c.fillText('School of Professional and Continuing Education',w*.5,h*.826,w*.96);
  },5.7,true,160);
}

function entrancePad(b){
  // Dark studded apron and ribbed strips leading around the raised court.
  b.box([0,1.413],.014,2.415,.011,.597,0x524b49);
  for(let i=0;i<40;i++)for(let j=0;j<10;j++){
    b.post([(i-19.5)*.06,1.413+(j-4.5)*.06],.022,.006,.025,0x6d6260);
  }
  const strip=(a,c)=>{
    b.strip(a,c,.014,.011,.291,0x57504f);
    const length=Math.hypot(c[0]-a[0],c[1]-a[1]);
    const side=[(c[1]-a[1])/length,(a[0]-c[0])/length];
    for(const offset of [-.101,-.034,.034,.101]){
      b.strip(add(a,side,offset),add(c,side,offset),.022,.006,.022,0x8b807d);
    }
  };
  for(const side of [-1,1]){
    const x=side<0?-4.167:4.318;
    strip([side*1.205,1.414],[side*1.74,1.414]);
    strip([side*1.74,1.414],[x-side*.211,2.363]);
    b.box([x,2.406],.015,.461,.014,.481,0x564f4f);
    strip([x,2.64],[x,side<0?15.3:10.394]);
  }
  // Bend around the raised roof lights, then across the drain to Swire.
  const turn=[3.153,14.304];
  strip([4.318,10.394],turn);
  b.box(turn,.017,.476,.011,.476,0x544e4b);
  strip(turn,[10.326,17.34]);
}

function skylights(b){
  // These are the surveyed ridges on the four low covers, fitted in
  // canopy coordinates. Retain their unequal peak heights and sloping rim.
  const joint=0x584b48;
  const xs=[-1.656,.12,1.905],zs=[4.347,6.23,7.895];
  for(const [i,j,x,z,y] of [[0,0,-.815,5.231,1.778],[1,0,.969,5.231,1.778],
      [0,1,-.877,7.062,1.849],[1,1,.97,7.067,1.805]]){
    for(const u of [xs[i],xs[i+1]])for(const v of [zs[j],zs[j+1]])
      b.pipe([u,1.284,v],[x,y,z],.028,joint);
  }
  const base=[[-2.296,3.473],[2.508,3.479],[2.503,8.617],[-2.296,8.619]];
  const top=[[-1.956,4.037],[2.208,4.041],[2.213,8.215],[-1.968,8.198]];
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    const along=(ring,t)=>ring[i].map((x,k)=>x+(ring[j][k]-x)*t);
    const point=(t,v)=>{
      const a=along(base,t),c=along(top,t);
      return [a[0]+(c[0]-a[0])*v,1.281*v,a[1]+(c[1]-a[1])*v];
    };
    for(let k=1;k<5;k++)b.pipe(point(k/5,0),point(k/5,1),.017,0x71675e);
    b.pipe(point(0,.515),point(1,.515),.019,0x71675e);
    b.strip(top[i],top[j],1.288,.031,.078,0xe0d4c5);
  }
}
export function tsuiEntrance(parent){
  let entrance;
  return eye=>{
    const near=(eye.x-406.968)**2+(eye.z+104.675)**2+(eye.y-69.723)**2<90**2;
    if(near&&!entrance){
      entrance=new Group();
      entrance.name='T.T. Tsui · 3/F entrance';
      const shell=new Group();
      shell.position.set(406.968,69.723,-104.675);
      shell.rotation.y=.27971;
      entrance.add(shell);
      const b=new Batch(shell);
      doors(b);overhang(b);entrancePad(b);skylights(b);b.flush(true);
      const plaza=new Batch(entrance,b.shared);
      paving(plaza);frontage(plaza,entrance);swireRamp(plaza);plaza.flush(true);
      swireFront(entrance,b.shared);
      entrance.traverse(o=>{
        if(!o.isMesh)return;
        const place=o.parent.name.startsWith('Fong Shu Chuen')?'HKU70':'TT';
        Object.assign(o.userData,{district:true,place,decoration:true,noTrace:true});
        o.raycast=()=>{};
        if(o.userData.print||o.name==='Interior · podiumSquares')o.castShadow=false;
      });
      parent.add(entrance);
    }
    if(entrance)entrance.visible=near;
  };
}

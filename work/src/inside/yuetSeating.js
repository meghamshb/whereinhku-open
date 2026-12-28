import {Matrix4} from 'three';
import {add} from './batch.js';
import {shell} from './leSeating.js';

// HKU ITS 20250314_090328739, looking up from the apron. The lower
// rectangle is the underside of the tipped seat, with daylight below.
const cloth=[0xea1c37,0xe51b34,0xef2239,0xe91e36];
const underside=[0xcc172d,0xc8152c,0xd71d32,0xcf172f];
const steel=0x393538;

function cushions(){
  // Tighten the corner radius of the existing shell profile. The cloth
  // has a broad flat crown with a small roll into the rear face.
  const square=t=>2*t/(1+t*t);
  const back=shell([[.178,.216,.044],[.206,.244,.035],[.212,.249,.018],
    [.212,.247,-.022],[.192,.227,-.046]],(u,v,w,h,lip)=>{
    const x=square(u)*w*(1+.021*v),y=.691+square(v)*h-.006*u*u;
    return [x,y,.097+.18*(y-.437)-.013*u*u+lip];
  },false,12);
  const pan=shell([[.179,.193,.043],[.196,.207,.032],[.198,.211,.015],
    [.198,.207,-.031],[.185,.192,-.045]],(u,v,w,h,lip)=>{
    const y=.414+square(v)*h;
    return [square(u)*w,y,-.076+.28*(y-.414)+lip];
  },false,12);
  const arm=shell([[.017,.154,.631],[.022,.176,.621],[.022,.175,.597],
    [.018,.164,.59]],(u,v,w,d,y)=>[u*w,y-.004*u*u,-.023-v*d],false,12);
  return {back,pan,arm};
}

// The six front seats sit below a curved timber board as wide as the
// second centre bank. Keep its base on that tread, behind the riser.
function divider(b,{venue:v,rows}){
  const {z,tier,blocks}=rows[1],{x,w,count}=blocks[1];
  const at=i=>{
    const u=x+w*(i/count-.5);
    return [u,z-v.curve*u*u-.377];
  };
  for(let i=0;i<count;i++){
    const a=at(i),c=at(i+1);
    b.strip(a,c,tier+.429,.858,.035,0x985732,'walnut');
    b.strip(a,c,tier+.87,.024,.044,0xd69458,'walnut');
    b.strip(a,c,tier+.036,.072,.042,0x4e3429,'walnut');
  }
}

export function yuetSeating(b,plan){
  const {venue:v,rows,seats}=plan;
  const {back,pan,arm}=cushions(),m=new Matrix4();
  for(const {x,z,tier,angle,row} of seats){
    const tint=(Math.round(Math.abs(x)*97)+row)%cloth.length;
    m.makeRotationY(angle).setPosition(x,tier,z);
    b.emit('fabric',back,m,cloth[tint]);
    b.emit('fabric',pan,m,underside[tint]);
    b.lighting.stamp([x,z],.321,.254,[Math.sin(angle),Math.cos(angle)],0,.354,.62);
  }

  // Chart points are in scan order with slightly unequal spacing. Share
  // one arm and floor frame at each gap and inset the two aisle ends.
  let first=0;
  for(const {blocks,tier,z} of rows)for(const {count} of blocks){
    const xs=seats.slice(first,first+count).map(s=>s.x).sort((a,b)=>a-b);
    first+=count;
    const end=v.seatWidth/2-.024;
    let previous;
    for(let i=0;i<=count;i++){
      const x=i===0?xs[0]-end:i===count?xs[count-1]+end:(xs[i-1]+xs[i])/2;
      const angle=Math.atan(2*v.curve*x),n=[Math.sin(angle),Math.cos(angle)];
      const p=[x,z-v.curve*x*x];
      b.box(p,tier+.014,.041,.028,.361,steel,'metal',n);
      b.box(p,tier+.208,.032,.37,.064,steel,'metal',n);
      b.box(p,tier+.478,.036,.228,.249,0x282427,'metal',n);
      b.emit('leather',arm,m.makeRotationY(angle).setPosition(x,tier,p[1]),0x40272c);
      b.lighting.stamp(p,.045,.361,n,0,.106,.95);
      if(previous){
        b.strip(previous,p,tier+.079,.029,.029,steel,'metal');
        b.strip(add(previous,n,-.066),add(p,n,-.066),tier+.419,.031,.036,steel,'metal');
        b.strip(add(previous,n,.098),add(p,n,.098),tier+.458,.04,.039,steel,'metal');
      }
      previous=p;
    }
  }
  divider(b,plan);
  for(const geo of [back,pan,arm])geo.dispose();
}

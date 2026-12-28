import {Color,Group} from 'three';
import {Batch} from './batch.js';
import {FloorLighting} from './lighting.js';
import {kebabHouse} from './kebabHouse.js';
import {juYingTai} from './juyingTai.js';

// Standalone room views let visitors recognise each dining area without
// treating an unverified door or a private hall lift as a through-route.
const w=11.6,d=9.55,h=3.412;
function enclosure(b,light,upper){
  const paint=upper?0xf5e7d2:0xe4ded9;
  b.box([0,d/2],-.082,w,.164,d,upper?0xfff4df:0xede4d7,upper?'tile':'terrazzo');
  for(const z of [-.06,d+.06])b.box([0,z],h*.5,w+.24,h,.12,paint,'plaster');
  for(const x of [-5.86,5.86]){
    if(upper&&x<0){
      for(const [a,r] of [[0,.49],[7.42,d]])b.box([x,(a+r)/2],h*.5,.12,h,r-a,paint,'plaster');
      for(const [a,r] of [[0,1.08],[3.02,h]])b.box([x,3.955],(a+r)/2,.12,r-a,6.93,paint,'plaster');
    }else b.box([x,d/2],h*.5,.12,h,d,paint,'plaster');
    b.box([x*.989,d/2],.059,.023,.118,d,0x917965,'oak');
  }
  b.box([0,d/2],h+.052,w,.104,d,paint,'ceiling');
  // Exposed service runs, supply cassettes and dropped track lights.
  for(const z of [1.874,4.658,7.413]){
    b.box([0,z],3.263,w,.278,.26,paint,'plaster');
    b.pipe([-5.8,3.157,z-.237],[5.8,3.157,z-.237],.072,paint,'metal');
    for(const x of [-3.715,-1.245,1.245,3.715]){
      b.post([x,z-.26],3.054,.217,.061,paint,'metal');
      b.post([x,z-.26],2.971,.092,.131,paint);
      b.post([x,z-.26],2.918,.015,.111,upper?0xffe6ae:0xfff6e9,'lamp');
    }
  }
  for(const x of [-3.033,.114,3.123]){
    for(const offset of [0,.147])b.pipe([x+offset,3.075,0],[x+offset,3.075,d],offset?.048:.113,paint,'metal');
    for(const z of [2.498,6.075]){
      b.box([x,z],3.164,.978,.405,.974,0xdad3c2,'metal');
      b.box([x,z],2.961,1.026,.067,1.026,paint);
      b.box([x,z],2.925,.847,.013,.847,0x625849);
      b.box([x,z],2.905,.712,.059,.712,paint);
      for(let i=-8;i<=8;i++)b.box([x+i*.036,z],2.874,.012,.013,.556,0xc4bcb1);
    }
  }
  if(!upper)return;
  // The visible window seats have tall black mullions above the red booths.
  light.opening([-5.8,.49],[-5.8,7.415]);
  b.box([-5.658,3.951],1.064,.39,.053,7.035,0x805239,'oak');
  // Foliage beyond the frames in HKU's October dining-room photograph.
  // Keep it detached from the window so the branches shift as you walk.
  b.box([-13,3.95],1.96,.04,11,26,0xdce9e9,'lamp');
  for(const z of [-8,16])b.box([-9.5,z],1.96,7.08,11,.04,0xcadbd9,'lamp');
  for(const y of [-3.5,7.44])b.box([-9.5,3.95],y,7.08,.04,24,y<0?0x879477:0xe8f2fd,'lamp');
  for(let i=0;i<6;i++){
    const x=-8.04-(i%3)*1.47,z=-2.22+2.676*i;
    const joint=[x,1.32+Math.sin(i)*.72,z];
    b.pipe([x+.491,-3.5,z-.64],joint,.148,0x655440);
    for(let j=0;j<6;j++){
      const a=j*2.39+i,dx=Math.cos(a)*1.11,dz=Math.sin(a)*2.08;
      const head=[x+dx,1.15+.591*j+.541*Math.cos(i+j),z+dz];
      b.pipe(joint,head,.033+j*.006,0x73664c);
      for(let k=0;k<3;k++){
        const leaf=[head[0]+.34*Math.sin(k*2.4),head[2]+(k-1)*.47];
        b.leaf(leaf,head[1]+.278*k,1.435,1.177,1.504,[0x77974d,0x96b363,0x648845,0x9da94e][(k+j+i)%4],19);
      }
    }
  }
  for(const y of [1.079,2.401,3.021])b.box([-5.728,3.951],y,.081,.073,6.971,0x372824,'metal');
  for(let i=0;i<10;i++)b.box([-5.702,.49+i*.77],2.048,.097,1.992,.065,0x392c26,'metal');
}
export function swireDining(item){
  const group=new Group(),upper=item.slug==='FSCACR';
  group.name='Swire · '+item.name;
  const light=new FloorLighting([[-w/2,0],[w/2,d]],true);
  const b=new Batch(group,undefined,light);
  const obstacles=[];
  const block=(x,z,width,depth)=>obstacles.push([x,z,width/2+.192,depth/2+.192]);
  enclosure(b,light,upper);
  (upper?juYingTai:kebabHouse)(b,group,block);
  b.flush(true);
  light.enclosure({c:[0,d*.5],n:[0,1],width:w,depth:d},.822,.79);
  const field=light.bind(b.shared,group,new Color(upper?0xfff1d9:0xddeafa));
  b.shared.get('plaster').addEventListener('dispose',()=>field.dispose());
  const camera=upper?[[2.817,1.625,6.312],[-.791,1.357,2.038]]:
    [[.056,1.625,8.12],[-.203,1.422,1.58]];
  const walk={
    entry:()=>camera,
    clear(x,z){
      return Math.abs(x)<5.47&&z>.706&&z<d-.292&&
        !obstacles.some(([u,v,a,k])=>Math.abs(u-x)<a&&Math.abs(v-z)<k);
    }
  };
  return {group,walk,plan:{camera,w,d,height:h,fov:upper?80:73,dining:true}};
}

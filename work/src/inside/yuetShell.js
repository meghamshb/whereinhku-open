// The ITS classroom photographs show a mobile whiteboard parked on the
// right and a hanging fabric screen. CEDARS shows the empty stage and rig.
import {Group} from 'three';
import {Batch,edges} from './batch.js';
import {joinery,doorway} from './leClassroom.js';
import {projectedSlide} from './teaching.js';
import {elevation} from './venue.js';
import {venueTiers} from './venueTiers.js';

const black=0x19171b,steel=0x383739,trim=0x382020,wood=0xb2673c;

function house(b,plan){
  const {venue:v,height:h,w,d}=plan,r=w/2;
  const mouth=v.platform.opening/2;
  const front=Math.min(...v.outline.filter(([x])=>Math.abs(x)>r-.01).map(p=>p[1]));
  // Side walls are tall vertical leaves of timber. The black reveals
  // continue to the top, even above a pair of exit doors.
  for(const door of v.doors){
    const s=Math.sign(door.at[0]),n=[-s,0],z=door.at[1];
    const base=elevation(plan,...door.at),a=z-door.w/2,c=z+door.w/2;
    function wall(lo,hi,count){
      const span=(hi-lo)/count;
      b.box([s*(r+.06),(lo+hi)/2],h/2,.12,h,hi-lo,trim,'plaster');
      for(let i=0;i<count;i++){
        const at=lo+(i+.5)*span;
        const part=joinery(b,[s*r,at],n);
        part(0,h/2,.03,span-.057,h,.061,i%2?0xb46a40:wood,'walnut');
        part(0,h/2,.063,.012,h,.004,0x713623);
        part(0,.135,.068,span-.057,.27,.043,trim);
        // Small dark surrounds and their grilles above the side seats.
        if(at>3.85){
          const y=3.58+.15*at;
          part(0,y,.156,.247,.241,.203,black);
          part(0,y,.329,.51,.382,.294,0x242124);
          part(0,y,.48,.484,.352,.017,0x292428,'acoustic');
        }
      }
    }
    wall(front,a,3);wall(c,d,4);
    doorway(b.parent,b,plan,door,true,base);
    const part=joinery(b,door.at,n);
    const lintel=base+2.322;
    part(0,(h+lintel)/2,.061,door.w,h-lintel,.026,wood,'walnut');
    part(0,lintel+.032,.082,door.w+.081,.064,.075,trim);
    for(const u of [-1,1])part(u*(door.w/2+.02),h/2,.061,.061,h,.089,trim);
    const wing=joinery(b,[s*(r+mouth)/2,front],[0,1]);
    wing(0,h/2,0,r-mouth+.036,h,.179,wood,'walnut');
    wing(-s*(r-mouth)/2,h/2,.097,.087,h,.09,trim);
    wing(0,h/2,.094,.033,h,.017,trim);
    // The hanging line arrays flank the stage. Each lower cabinet aims
    // a little closer to the front row than the one above.
    for(let i=0;i<6;i++){
      const y=5.984-i*.196,z=.406-.007*i*i;
      wing(-s*.507,y,z,.586,.188,.389,black);
      wing(-s*.507,y,z+.196,.553,.16,.017,steel,'acoustic');
    }
    wing(-s*.507,6.258,.387,.089,.427,.093,steel,'metal');
  }
  b.box([0,d+.055],h/2,w+.2,h,.13,black,'plaster');
  for(const s of [-1,1])for(let i=0;i<3;i++){
    b.box([s*(r-(i+.5)*1.697),d-.042],h/2,1.672,h,.065,wood,'walnut');
  }
  // Dark soffit with a regular grid of flush circular lamps.
  b.box([0,d/2],h+.068,w+.35,.148,d+.1,0x302328,'acoustic');
  for(let row=0;row<8;row++){
    const z=4.06+(d-4.81)*row/7;
    b.box([0,z-.75],h-.035,w,.071,.092,black);
    for(let i=-5;i<=5;i++){
      const p=[i*(w-1.43)/10,z];
      b.post(p,h-.029,.058,.211,steel,'metal');
      b.post(p,h-.063,.014,.127,0xfff4df,'lamp');
    }
  }
}

function lightingBar(b,h,z){
  // Two pipes joined by diagonal braces. No extra real-time lights.
  for(const y of [h,h+.258])b.pipe([-6.37,y,z],[6.37,y,z],.061,steel,'metal');
  for(let i=0;i<30;i++){
    const x=-6.36+i*.424;
    b.pipe([x,h+(i%2)*.258,z],[x+.424,h+((i+1)%2)*.258,z],.028,steel,'metal');
  }
  for(let i=-6;i<=6;i++){
    const x=.957*i;
    b.post([x,z],h-.103,.206,.034,black,'metal');
    const nose=[x*.981,h-.422,z-.211];
    b.pipe([x,h-.183,z+.071],nose,.197,black,'metal');
    b.pipe(nose,[nose[0],nose[1]-.019,nose[2]-.021],.15,i%3?0xc5ba99:0x6f6858,'glass');
  }
}

function platform(b,{deck,steps,depth,opening,height:y},h){
  const r=opening/2,back=deck[4][1]-depth;
  const surface=[[-5.5,back],[5.5,back],...deck.slice(1),deck[0]];
  b.plate(surface,y,0xe3a45d,'oak');
  edges(surface,(a,c)=>{
    b.strip(a,c,y/2,y,.032,0x723921,'walnut');
    b.strip(a,c,y-.026,.048,.054,0xd6914e,'oak');
  });
  for(const {x,z,w,h,d} of steps)b.box([x,z],h/2,w,h,d,0xb97541,'oak');
  // The stage is narrower than the proscenium. Return the floor behind
  // the apron so the wings stay closed from either side entrance.
  b.box([0,(back+.6)/2],-.027,opening,.05,.6-back,black);
  b.box([0,back-.034],h/2,2*r+.15,h,.09,0x141113,'fabric');
  b.box([0,back/2],h,2*r,.09,-back+.43,black);
  b.box([0,.474],y+6+(h-y-6)/2,opening+.03,h-y-6,.212,wood,'walnut');
  // Four staggered pairs of legs, receding upstage behind the traveller.
  for(const s of [-1,1]){
    b.box([s*r,(back+.6)/2],h/2,.115,h,.6-back,black);
    for(let k=0;k<4;k++){
      const z=.687-k*1.34;
      const fold=i=>[s*(r+.039-i*.081),z+(i%2)*.078];
      for(let j=0;j<18;j++)b.strip(fold(j),fold(j+1),y+3,5.997,.018,j%2?0x211e25:0x14131a,'fabric');
    }
  }
  for(let j=0;j<96;j++){
    const fold=i=>[opening*(i/96-.5),.666+(i%2)*.074];
    b.strip(fold(j),fold(j+1),y+5.737,.546,.022,black,'fabric');
  }
  lightingBar(b,h-.439,3.27);
  for(const x of [-5.74,-2.84,2.84,5.74])b.post([x,3.27],h-.095,.19,.036,black);
}

function equipment(b,y){
  const lectern=joinery(b,[-3.794,1.75],[0,1],y);
  lectern(0,.052,0,.889,.104,.671,steel,'metal');
  lectern(0,.545,0,.843,.948,.596,0xe7c197,'oak');
  lectern(0,.988,.015,1.207,.087,.821,0xeeb977,'oak');
  lectern(-.177,1.058,.021,.438,.047,.273,black);
  lectern(-.177,1.211,.042,.097,.279,.078,steel,'metal');
  lectern(-.177,1.396,.036,.518,.329,.051,black);
  lectern(.367,1.071,-.068,.209,.081,.241,0x999386,'brushed');
  // The mobile board stays parked at the wing when the screen is up.
  const board=joinery(b,[4.074,1.421],[-.527,.85],y);
  board(0,1.282,0,1.951,1.155,.056,0xbab7a8,'brushed');
  board(0,1.282,.032,1.899,1.096,.014,0xe9eeea,'labPaint');
  board(0,.709,.077,1.889,.041,.122,steel,'metal');
  for(const s of [-1,1]){
    board(s*.961,.981,0,.037,1.78,.044,steel,'metal');
    board(s*.961,.102,0,.065,.046,.611,steel,'metal');
    for(const k of [-1,1])board(s*.961,.042,k*.262,.067,.084,.078,black);
  }
}

function projection(group,b,plan,item){
  const {screen:[width,height]}=plan.venue;
  const bottom=plan.venue.platform.height+.985,z=1.053;
  const slides=new Group();
  slides.name='Projection · '+item.code;
  group.add(slides);
  const screen=new Batch(slides,b.shared);
  screen.box([0,z-.021],bottom+height/2,width+.038,height+.022,.026,0xe4e1d9,'fabric');
  screen.box([0,z],bottom-.019,width+.106,.038,.043,0xf2f1ec,'brushed');
  screen.box([0,z],bottom+height+.037,width+.095,.088,.091,black);
  for(const s of [-1,1]){
    const x=s*width*.473;
    screen.pipe([x,bottom+height+.065,z],[x,plan.height,z],.015,black,'metal');
  }
  projectedSlide(slides,0,bottom+height/2,z,width,height,item);
  screen.flush();
  return slides;
}

export function yuetShell(group,b,plan,item){
  const {platform:stage}=plan.venue;
  venueTiers(b,plan);
  house(b,plan);
  platform(b,stage,plan.height);
  equipment(b,stage.height);
  return projection(group,b,plan,item);
}

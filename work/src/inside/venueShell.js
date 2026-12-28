import {podiumShell} from './podiumShell.js';
import {scienceShell} from './scienceShell.js';
import {graduateShell} from './graduateShell.js';
import {eliotWall} from './eliotRooms.js';
import {add,along,dist,edges,inRing,mid,unit,diff} from './batch.js';
import {sign} from './fixtures.js';
import {doorway,exitHead,joinery,vent} from './leClassroom.js';
import {elevation,portalSides} from './venue.js';
import {theatreSpan} from './roomSection.js';
import {venueTiers} from './venueTiers.js';

const spruce=0xdbb375,walnut=0xb77f4f,ink=0x242427,iron=0x595453;
const palettes={
  MWT1:[0x923030,0xd08739,0x29395e,0xc06a38],
  MWT2:[0x426331,0x759141,0x273977,0xa74227],
  MWT3:[0x744b31,0xa86632,0x283974,0x913a2d],
  MWT4:[0xad3528,0xe67929,0x3559b1,0xd34626],
  MWT5:[0x70832a,0xa7bc35,0x3559b1,0xd34626],
  MWT6:[0x293e5b,0x4c6685,0x2b4179,0xc89a69],
  MWT7:[0x703050,0x7d4763,0x334372,0x9c3850]
};

// Finish on the room side of the threshold in the ITS classroom galleries.
// The fixed lecture theatres in these buildings have separate linings.
const eliot={base:0x93623a,timber:true,wall:0xf0e6d6,floor:0xdddcd1};
const tsui={base:0x524b40,wall:0xeeeae3,floor:0xaba8a1};
const flatRooms={
  EH101:eliot,EH102:eliot,TT403:tsui,TT404:tsui,
  MW103:{base:0xc98c50,timber:true,wall:0xefefeb,floor:0xc9ab84},
  MW325:{base:0x282629,wall:0xefeeeb,floor:0xe2d3b9,rearCurtain:true}
};

function curtains(b,p,n,w,h,{blinds,curtains,curtainColour},closed){
  const part=joinery(b,p,n);
  const top=h-.421;
  const count=Math.max(1,Math.round(w/1.742));
  const span=w/count,folds=24;
  const fabric=curtainColour??(closed?0xede6d6:0xe3d0ae);
  const hem=curtainColour??(closed?0xcec6b4:0xd2bb97);
  for(let j=0;j<count;j++){
    const c=(j+.5)*span-w*.5;
    if(closed){
      // The rear wall only has a 72 mm allowance. Keep the folds and
      // the head rail flush with it, with no projecting side sill.
      part(c,(top+.873)*.5,.009,span-.027,top-.873,.013,0xcddada,'window');
      part(c,top,.035,span,.079,.065,0xded8cd,'metal');
    }else{
      part(c,(top+.873)*.5,.028,span-.027,top-.873,.06,0xcddada,'window');
      part(c,.87,.088,span,.061,.173,0xe4d5c2,'labPaint');
      part(c,top,.121,span,.079,.151,0xded8cd,'metal');
    }
    if(blinds&&!closed){
      const shade=top-.96-(j%3)*.223;
      part(c,top-shade/2,.089,w/count-.068,shade,.021,0xe6e0d2,'fabric');
      part(c,top-shade,.106,w/count-.05,.026,.034,0x877e72,'metal');
      part(c,1.12,.055,.032,.483,.045,0x625d53,'metal');
      if(!curtains)continue;
    }
    // The rear drapes meet. Those along the sides stack at the edges.
    const depth=closed?.046:.195,cover=closed?.982:.622;
    const edge=i=>add(along(p,n,c+span*(.491-cover*i/folds)),n,depth+.017*Math.cos(i*Math.PI/2));
    for(let i=0;i<folds;i++){
      const a=edge(i),d=edge(i+1);
      b.strip(a,d,(top+.433)/2,top-.433,.009,fabric,'fabric');
      b.strip(a,d,.458,.049,.014,hem,'fabric');
    }
  }
  b.lighting.opening(add(p,[n[1],-n[0]],w*.5),add(p,[n[1],-n[0]],-w*.5));
}

// An original, two-ink drawing of the Main Building arcade. Event
// photographs locate the monochrome prints above the acoustic panels.
function arcade(c,w,h){
  c.scale(w/300,h/210);
  const wash=c.createLinearGradient(0,0,0,210);
  wash.addColorStop(0,'#777b8b');wash.addColorStop(.6,'#d5d1d0');wash.addColorStop(1,'#867e80');
  c.fillStyle=wash;c.fillRect(0,0,300,210);
  c.fillStyle='#c6c4c3';c.strokeStyle='#595869';c.lineWidth=1.3;
  const block=(x,y,w,h)=>{c.fillRect(x,y,w,h);c.strokeRect(x,y,w,h)};
  const arch=(x,y,r)=>{
    c.beginPath();c.moveTo(x-r,y);c.arc(x,y-21,r,Math.PI,0);c.lineTo(x+r,y);
    c.closePath();c.fillStyle='#5c5c68';c.fill();c.stroke();
    c.strokeStyle='#b3b0b1';c.strokeRect(x-r*.72,y-20,r*1.44,19);c.strokeRect(x,y-20,.25,19);
    c.strokeStyle='#595869';c.fillStyle='#c6c4c3';
  };
  block(-2,93,304,114);
  for(const y of [104,148,193]){
    for(let x=0;x<300;x+=33)arch(x,y,11.7);
    block(-2,y+1,304,4);
  }
  block(121,42,58,165);block(118,33,64,11);
  for(const y of [103,148,193]){
    arch(138,y,8);arch(162,y,8);block(117,y+1,66,5);
  }
  c.beginPath();c.arc(150,31,24,Math.PI,0);c.fill();c.stroke();
  c.beginPath();c.arc(150,62,12,0,Math.PI*2);c.moveTo(150,53);c.lineTo(150,62);c.lineTo(157,65);c.stroke();
  for(let i=0;i<4;i++)block(112-i*4,199+i*3,76+i*8,3);
}

// Chow A is lined in narrow honey-coloured panels. In the lower
// theatre the pale timber panels stand proud of dark fabric instead.
function chowWall(part,w,h,base,upper,front){
  const count=Math.max(1,Math.round(w/(upper||front?1.154:2.527)));
  const width=w/count,top=h-.15;
  for(let i=0;i<count;i++){
    const x=(i+.5)*width-w/2;
    if(upper||front){
      part(x,top/2,.018,width-.009,top,.039,i%2?0xe7be7b:0xe1b974,'walnut');
    }else{
      part(x,top/2,.015,width-.009,top,.036,0x675d58,'fibre');
      const lo=base+1.281;
      if(width>.93&&top-lo>.83)
        part(x,(top+lo)/2,.045,width*.731,top-lo,.024,0xeed1a1,'walnut');
    }
  }
  part(0,h-.075,.021,w,.154,.046,0x453f38,'metal');
}

// The closed doors visible inside these classrooms do not establish a
// second entrance on a floor plan. They stay within the wall clearance.
function tsuiDoor(part,x){
  const trim=0xb3a697,steel=0xd2cdc3;
  part(x,1.123,.051,1.843,2.246,.088,0x615d57,'metal');
  part(x,2.232,.107,1.895,.093,.062,trim,'metal');
  for(const side of [-1,1]){
    const leaf=x+side*.432;
    part(x+side*.904,1.096,.1,.075,2.192,.065,trim,'metal');
    part(leaf,1.094,.104,.852,2.168,.039,0xc6b3a1,'labPaint');
    part(leaf,.995,.127,.847,.115,.012,steel,'brushed');
    for(const y of [1.392,1.912]){
      part(leaf,y,.127,.297,.279,.022,0xe0d6c6,'metal');
      part(leaf,y,.14,.253,.234,.008,0x454c50,'glass');
    }
    const grip=x+side*.096;
    part(grip,1.07,.174,.023,.229,.028,steel,'brushed');
    for(const h of [.972,1.168])part(grip,h,.146,.023,.021,.066,steel,'metal');
    part(leaf+side*.239,2.151,.159,.296,.072,.081,steel,'metal');
    part(leaf+side*.125,2.195,.196,.259,.016,.023,0x504b44,'metal');
  }
}

function mengDoor(part,x,teal){
  const frame=teal?0x224c4d:0xe9e3da,leaf=teal?0x346368:0xf1ede7;
  const half=teal?.703:.503;
  part(x,1.115,.018,half*2,2.23,.034,0x423e39,'metal');
  part(x,2.213,.041,half*2+.07,.057,.057,frame,'metal');
  for(const s of [-1,1])part(x+s*half,1.103,.041,.069,2.207,.057,frame,'metal');
  const split=x+(teal?.186:half);
  const centre=(x-half+split)*.5;
  part(centre,1.094,.045,split-x+half-.052,2.166,.026,leaf,'labPaint');
  if(teal){
    part(x+.437,1.094,.045,.471,2.166,.026,leaf,'labPaint');
    for(const y of [.566,1.561]){
      part(x-.105,y,.069,.217,.786,.019,0x614634,'walnut');
      part(x-.105,y,.084,.174,.734,.016,0xd5d9cc,'frost');
    }
    part(centre-.12,2.121,.086,.313,.074,.064,iron,'metal');
    part(x+.594,1.142,.097,.025,.208,.067,0xb5aaa0,'brushed');
    part(x+.064,1.03,.092,.048,.177,.061,0xb9b7a6,'brushed');
  }else{
    part(x-.396,1.02,.078,.053,.098,.046,0xb3ae9f,'metal');
    part(x-.329,1.02,.111,.168,.023,.026,iron,'brushed');
  }
}

function closedLeaf(part,x,paint,panes=false){
  part(x,1.13,.035,1.022,2.26,.059,0x77746d,'brushed');
  part(x,1.107,.072,.921,2.197,.032,paint,'labPaint');
  part(x-.197,2.15,.101,.323,.068,.048,0xb5b2a9,'metal');
  part(x+.347,1.059,.109,.127,.026,.053,0xaaa79a,'brushed');
  if(panes)for(const y of [1.39,1.89]){
    part(x,y,.093,.277,.249,.014,0xdfdad2,'metal');
    part(x,y,.104,.238,.215,.012,0x3a4244,'glass');
  }
}

function digitalClock(b,p,n,h){
  b.box(add(p,n,.061),h,.475,.208,.119,0x24262d,'metal',n);
  sign(b.parent,add(p,n,.123),n,h,.446,.179,(c,w,d)=>{
    c.fillStyle='#131629';c.fillRect(0,0,w,d);
    c.fillStyle='#658fee';c.font='bold '+d*.76+'px monospace';
    c.textAlign='center';c.fillText('12:00',w/2,d*.764);
  },2.49);
}

// In the MWT4 and MWT5 panoramas the print looks along the arches.
// Draw the facade on the canvas, keeping the photo out of the page.
function arcadePrint(c,w,h){
  c.scale(w/300,h/240);
  const wash=c.createLinearGradient(0,0,0,240);
  wash.addColorStop(0,'#ede6e3');wash.addColorStop(1,'#bba9a4');
  c.fillStyle=wash;c.fillRect(0,0,300,240);
  c.transform(1,-.19,0,1,0,71);
  c.fillStyle='#d3c6c4';c.fillRect(0,0,300,250);
  c.strokeStyle='#ac9da0';c.lineWidth=3;
  for(const y of [0,6,12,66,71,126,131])c.strokeRect(-2,y,304,2);
  for(let i=0;i<7;i++){
    const x=i*48;
    for(const y of [60,120,192]){
      c.beginPath();c.moveTo(x-17,y);c.arc(x,y-19,17,Math.PI,0);c.lineTo(x+17,y);
      c.fillStyle='#9f939b';c.fill();
      c.strokeStyle='#f3ece7';c.lineWidth=5;c.stroke();
      c.lineWidth=1.6;
      for(const dx of [-10,0,10])c.strokeRect(x+dx,y-18,.5,19);
      c.strokeRect(x-20,y-18,40,.5);
    }
  }
  c.fillStyle='#f9ece557';c.fillRect(0,-80,300,330);
}

// The side walls have the same sequence of panels from the teaching
// end. Clip at the right bend in T4 and both bends in T5.
function twinSide(b,plan,p,n,w,part,[field,accent,blue,rust],green){
  const run=Math.abs(n[0]),start=p[1]-run*w/2,end=p[1]+run*w/2;
  const local=z=>(p[1]-z)/n[0],top=plan.height-.11;
  const oak=0xe1b577,cream=0xf2d7a5;
  function bay(a,z,...finishes){
    const l=Math.max(a,start),r=Math.min(z,end);
    if(r-l<.015)return;
    const x=local((l+r)/2),width=(r-l)/run-.009;
    let low=0;
    for(let i=0;i<finishes.length;i+=2){
      const colour=finishes[i],high=finishes[i+1]??top;
      const material=colour===oak||colour===cream?'walnut':'acoustic';
      part(x,(low+high)/2,.016,width,high-low-.009,.038,colour,material);
      low=high;
    }
  }
  bay(0,.88,cream,1.98,oak,2.052,cream);
  bay(.88,1.91,cream,1.98,ink,2.052,cream);
  bay(1.91,2.99,cream,1.46,green?field:accent,1.98,ink,2.052,cream);
  bay(2.99,3.18,blue,1.46,rust,1.98,blue,2.052,green?accent:rust);
  bay(3.18,4.14,accent,1.46,oak,1.98,ink,2.052,cream);
  bay(4.14,4.69,field,1.98,blue,2.146,cream);
  bay(4.69,4.99,field,1.98,0xf29638,2.146,cream);
  bay(4.99,6.83,field,1.98,oak,2.146,cream);
  bay(6.83,7.86,oak,1.98,ink,2.45,accent);
  bay(7.86,8.33,cream,2.43,blue,3.011,cream);
  bay(8.33,9.85,cream,2.43,green?field:rust,3.011,cream);
  bay(9.85,11.24,oak,1.98,green?field:accent,3.011,cream);
  bay(11.24,plan.d,cream,2.43,0x333552);
  if(start<5&&end>6.8){
    const width=1.81/run,height=top-2.156;
    sign(b.parent,add(along(p,n,local(5.897)),n,.043),n,top-height/2,
      width,height,arcadePrint,width/height,true);
  }
  if(n[0]>0&&start<2.62&&end>2.62)digitalClock(b,along(p,n,local(2.62)),n,2.884);
  // Recessed downlights pick out the colour changes above the joinery.
  for(const z of [.71,2.22,3.96,5.79,7.88,9.57,11.61]){
    if(z<=start||z>=end)continue;
    const light=add(along(p,n,local(z)),n,.206);
    b.post(light,top-.012,.214,.156,ink);
    b.post(light,top-.124,.012,.118,0xfff7eb,'lamp');
  }
  part(0,top+.055,.018,w,.11,.04,ink);
}

function panel(b,plan,a,end,scheme,item){
  const {venue:v,height:h}=plan;
  const finish=flatRooms[item.code];
  const w=dist(a,end);
  if(w<.003)return;
  const p=mid(a,end),[u,t]=unit(diff(end,a));
  let n=[-t,u];
  if(!inRing(add(p,n,.008),v.outline))n=[t,-u];
  const part=joinery(b,p,n);
  const front=p[1]<.01,rear=n[1]<-.93;
  const varnish=v.fixed||v.swivel;
  part(0,h/2,-.078,w+.012,h+.027,.158,varnish?0x4f422f:finish?.wall??0xebe6da,'plaster');
  if(!varnish){
    const base=finish?.base??iron;
    part(0,.052,.022,w,.104,.043,base,finish?.timber?'walnut':'metal');
    if(finish===eliot)return eliotWall(b,plan,item,{part,p,n,w});
    if(v.windowSide){
      // Looking at the board, the windows are to the right in 403
      // and left in 404. The paired doors face them across the room.
      if(n[0]===v.windowSide){
        tsuiDoor(part,(p[1]-1.46)*n[0]);
        closedLeaf(part,(p[1]-plan.d+1.21)*n[0],0xb8aa9c);
        closedLeaf(part,(p[1]-plan.d+2.615)*n[0],0xb8aa9c,true);
      }
      if(n[0]===-v.windowSide)curtains(b,p,n,w,h,v,false);
      if(rear)for(const side of [-1,1])
        curtains(b,along(p,n,side*w*.244),n,w*.359,h,v,true);
    }else if(v.curtains||v.blinds){
      if(finish?.rearCurtain?rear:n[0]<-.9)curtains(b,p,n,w,h,v,!!finish?.rearCurtain);
    }
    if(item.code==='MW103'){
      if(n[0]>.99&&w>3)mengDoor(part,p[1]-1.096,false);
      if(rear&&w>1.06)closedLeaf(part,0,0x484957);
      if(front)digitalClock(b,along(p,n,-w/2+.45),n,h-.561);
    }
    if(v.windowSide&&front)digitalClock(b,along(p,n,-v.windowSide*3.24),n,h-.525);
    if(item.code==='MW325'&&n[0]<-.99)digitalClock(b,p,n,h-.631);
    if(item.code==='MW325'&&front){
      mengDoor(part,-2.241,true);
      part(.136,.37,.029,3.287,.03,.052,0xe4e3da,'labPaint');
    }
    return;
  }
  if(item.b==='CB'){
    chowWall(part,w,h,elevation(plan,...p),item.code==='CBA',front);
    tierTrim(part,p,n,w,plan);
    return;
  }
  if(v.swivel&&Math.abs(n[0])>.9){
    twinSide(b,plan,p,n,w,part,scheme,item.code==='MWT5');
    tierTrim(part,p,n,w,plan);
    return;
  }
  const [colour,detail,blue,red]=scheme;
  const open=v.sidePassage&&Math.abs(p[0])>v.sidePassage.x;
  const bays=Math.max(1,Math.round(w/(front?.921:rear?1.39:1.867)));
  const width=w/bays;
  const top=h-(v.swivel?.11:.27);
  const dado=front?.78:Math.min(top-.83,elevation(plan,...p)+(v.swivel?.78:1.328));
  const band=front?top-.983:Math.min(top-.602,Math.max(2.439,dado+1.147));
  const split=rear?top-.407:band;
  for(let j=0;j<bays;j++){
    const x=(j+.5)*width-w*.5;
    const pattern=(n[0]>0?j+2:j+5)%6;
    const block=(lo,hi,c,key='walnut')=>
      part(x,(lo+hi)/2,.015,width-.01,hi-lo-.011,.039,c,key);
    if(v.swivel){
      block(0,dado,0xe4b378,'acoustic');
      if(rear){
        block(dado,top,colour,'acoustic');
        if(w>3&&j%2===0)b.lighting.stamp(add(along(p,n,x),n,.167),.4,.17,n,3,1.317,.904);
      }else{
        block(dado,2.885,0xf1ce94,'acoustic');
        block(2.885,top,0xedc285,'acoustic');
      }
    }else if(front||open){
      block(0,dado,walnut);
      block(dado,band,spruce);
      block(band,top,spruce);
    }else if(rear){
      block(0,dado,v.cross?walnut:spruce);
      block(dado,split,v.cross?colour:detail,'acoustic');
      block(split,top,walnut);
    }else{
      const low=pattern===0||pattern===4;
      const strong=pattern===1||pattern===5;
      block(0,dado,low?colour:spruce,low?'acoustic':'walnut');
      block(dado,band,strong?colour:pattern===4?detail:0xe5c589,strong||pattern===4?'acoustic':'walnut');
      const accent=pattern===4?blue:pattern===1?red:strong?colour:detail;
      block(band,band+.211,accent,'acoustic');
      block(band+.211,top,pattern===2?detail:spruce);
      if(v.illustrated&&p[1]<.64*(v.cross||plan.d)&&j===Math.floor(bays/2)&&width>1.22&&top-band>.94){
        const height=Math.min(top-band-.27,width*.886);
        const at=add(add(p,[n[1],-n[0]],x),n,.049);
        part(x,band+.227+height*.5,.039,width-.02,height+.029,.014,ink);
        sign(b.parent,at,n,band+.227+height*.5,width-.048,height,arcade,width/height,true);
      }else if(pattern===0||pattern===4)
        part(x+width*.396,(band+top)/2,.041,width*.144,top-band,.019,pattern===0?blue:red,'acoustic');
    }
    if(v.swivel)part(x,top+.055,.018,width,.11,.04,ink);
    else part(x,top+.128,.008,width-.011,.246,.034,0x96704e,'walnut');
  }
  part(0,dado,.037,w,.012,.018,iron,'metal');
  part(0,top,.021,w,.039,.054,ink);
  tierTrim(part,p,n,w,plan);
}

function tierTrim(part,p,n,w,plan){
  // Follow the stepped skirting. Use the local wall normal and sample at
  // the kick plate, including the slanted flank of each smaller theatre.
  const nSteps=Math.max(1,Math.ceil(w/.095));
  let start=-w/2,base;
  for(let j=0;j<=nSteps;j++){
    const x=j*w/nSteps-w/2;
    const pos=add(add(p,n,.046),[n[1],-n[0]],x+w/(2*nSteps));
    const y=elevation(plan,...pos);
    if((j&&y!==base)||j===nSteps){
      part((start+x)/2,base+.058,.053,x-start,.117,.038,iron,'metal');
      part((start+x)/2,base+.116,.061,x-start,.009,.033,0xbca88c,'brushed');
      start=x;
    }
    base=y;
  }
}

function sideGallery(b,{venue:v,height,d}){
  const {x,y}=v.sidePassage;
  const z0=v.cross+.502;
  for(const s of [-1,1]){
    const at=s*x,c=(d+z0)/2;
    b.box([at,c],height/2,.162,height,d-z0,0x605543);
    for(let k=0;k<7;k++){
      const z=z0+(d-z0)*(k+.5)/7;
      b.box([at,z],height*.5,.178,height-.05,(d-z0)/7-.014,k%4?0xd9b478:0x536c33,k%4?'walnut':'acoustic');
    }
    const w=2.27,mid=x+w/2;
    b.box([s*mid,c],y+2.756,w+.017,.241,d-z0,0xe7ddc8,'ceiling');
    for(let k=0;k<5;k++)b.box([s*mid,z0+1+2*k],y+2.617,.235,.057,.222,0xfff5e3,'lamp');
    const lintel=height-(y+2.54);
    b.box([s*mid,z0+.072],height-lintel/2,w+.04,lintel,.17,0xdfb774,'walnut');
    exitHead(b.parent,b,[s*mid,z0],[0,-1],y+2.762);
    exitHead(b.parent,b,[at,v.cross+.05],[-s,0],y+2.751);
    b.box([at,v.cross+.05],height-(lintel-.008)/2,.186,lintel-.008,1.101,0xe2c082,'walnut');
    b.lighting.stamp([at,c],.183,d-z0,[0,1],0,.369,.837);
  }
}

function vestibules(b,plan,scheme){
  const {venue:v,height:h}=plan;
  for(const {x,z,d,w,jamb,booth} of v.obstacles){
    if(!booth&&!jamb)continue;
    const base=elevation(plan,x,z);
    b.box([x,z],h*.5,w,h,d,jamb?0xddd1b8:0x885236,'walnut');
    if(!booth)continue;
    const count=Math.ceil(w/1.566);
    for(let i=0;i<count;i++){
      const u=(i+.5)*w/count-w*.5+x;
      b.box([u,z-d*.5],(base+h)*.5,w/count-.013,h-base,.037,scheme[0],'acoustic');
      b.box([u,z-d*.5-.027],base+.585,w/count-.014,1.163,.04,0xce955f,'walnut');
    }
    b.box([x,z-d*.5-.031],base+.076,w,.149,.061,iron,'metal');
    b.box([x,z-d*.5-.026],base+1.166,w,.04,.058,iron,'metal');
    b.lighting.stamp([x,z],w,d,[0,1],0,.291,.87);
  }
  for(const {portal} of v.doors){
    if(!portal)continue;
    const {x,z,w}=portal,y=elevation(plan,x,z);
    const top=y+2.304;
    b.box([x,z],(top+h)/2,w,h-top,.146,0xe0bd83,'walnut');
    b.box([x,z],top,w+.061,.071,.174,iron,'metal');
    for(const {side:s,post,leaf} of portalSides(v,portal)){
      const u=post.x;
      b.box([u,post.z],y+1.142,post.w,2.294,post.d,iron,'metal');
      if(!leaf)continue;
      b.box([u,leaf.z],y+1.117,leaf.w,2.213,leaf.d,0x494847,'metal');
      b.box([u-s*.027,z+.569],y+1.381,.023,1.319,.187,0x9b998c,'frost');
      b.box([u-s*.044,z+.786],y+1.033,.049,.318,.037,0xbebebc,'metal');
    }
    b.box([x,z],y+.009,w,.019,.154,0xc5bda7,'brushed');
    exitHead(b.parent,b,[x,z],[0,-1],top+.157);
  }
}

function rails(b,plan){
  const {venue:v}=plan;
  for(const {x,z,w,d,panel} of v.obstacles){
    if(!panel)continue;
    const y=elevation(plan,x,z+.137);
    const height=.793;
    const n=Math.ceil(w/1.131);
    b.box([x,z],y+height*.5-.121,w,height+.219,d,0x855b38);
    for(let k=0;k<n;k++){
      const u=x-w/2+(k+.5)*w/n;
      b.box([u,z],y+height*.5-.086,w/n-.009,height+.16,d+.012,0xe3ab6f,'walnut');
      if(k%2===1){
        b.box([u,z+d/2+.013],y+.361,.129,.082,.017,0xeeede6);
        for(const s of [-1,1])for(const a of [-1,1])
          b.box([u+s*.029+a*.011,z+d/2+.024],y+.359,.005,.014,.004,ink);
      }
    }
    b.box([x,z],y+height-.009,w+.033,.033,d+.033,0xe5c79c,'walnut');
    b.lighting.stamp([x,z],w,d,[0,1],0,.272,.918);
  }
  if(!v.platformRail)return;
  for(const h of [.318,.922]){
    const x=plan.w/2-.144;
    const y=(z)=>h+elevation(plan,x,z,true);
    const a=2.016,c=10.571;
    b.pipe([x,y(a),a],[x,y(c),c],.062,0xc3c1bd,'brushed');
    for(let k=0;k<8;k++){
      const z=a+(c-a)*k/7;
      const level=y(a)+(y(c)-y(a))*k/7;
      b.pipe([x,level,z],[x+.151,level,z],.034,iron,'metal');
    }
  }
}

// Curved acoustic rafts continuous across the auditorium, recessed
// lamps in the dark slots. Sample each edge inside the tapered walls.
function rafts(b,{outline,bow,raftGap=.357},h,d,rows){
  const pitch=d/rows;
  for(let j=0;j<rows;j++){
    const z=(j+.5)*pitch,y=h-.218;
    const [lo,hi]=theatreSpan(outline,Math.max(.02,z-pitch*.85));
    const middle=(lo+hi)/2,span=(hi-lo)-.716;
    const curve=x=>z-(x-middle)**2*bow;
    const edge=s=>Array.from({length:19},(_,i)=>{
      const x=middle+span*(i/18-.5);
      return [x,Math.max(.116,curve(x)+s*(pitch-raftGap)*.5)];
    });
    const panel=[...edge(-1),...edge(1).reverse()];
    b.plate(panel,y,0xf0ebe2,'plaster');
    edges(panel,(a,e)=>b.strip(a,e,y+.044,.092,.023,0xaaa698,'metal'));
    const count=Math.max(3,Math.round(span/1.614));
    for(let i=0;i<count;i++){
      const x=middle+span*((i+.5)/count-.5);
      const pos=[x,Math.max(.311,curve(x))];
      if(i===1&&j%3===2)vent(b,x,y-.017,pos[1]);
      else{
        b.post(pos,y-.006,.027,.191,0x89867f,'metal');
        b.post(pos,y-.024,.016,.161,0xfffbf3,'lamp');
      }
      if(j===0)continue;
      const slot=[x,pos[1]-.5*pitch];
      if((i+j)%2===0){
        b.post(slot,h-.114,.216,.174,0x1d1c1c);
        b.post(slot,h-.226,.017,.134,0xfff6e3,'lamp');
      }else{
        const dir=2*bow*(x-middle);
        for(let k=-1;k<=1;k++)
          b.box([x,slot[1]+k*.051],h-.124,.86,.057,.02,0x414143,'metal',unit([dir,1]));
      }
    }
  }
}

function ceiling(b,{venue:v,height:h,w,d},slatted){
  const flat=!v.fixed&&!v.swivel;
  b.plate(v.outline,h,flat?0xe0ded8:0x171719,flat&&!v.downlights?'ceiling':'solid');
  if(v.downlights)for(const side of [-1,1])for(const z of [d*.262,d*.74])
    b.box([0,z+side*.254],h-.016,w-.214,.024,.036,0x45413e,'metal');
  if(slatted){
    // CBA's rectangular ceiling has continuous fins running past the
    // existing round fittings, without the Meng Wah transverse coffers.
    const count=Math.ceil(w/.174),step=w/count;
    for(let i=0;i<count;i++)
      b.box([(i+.5)*step-w/2,d/2],h-.092,step*.595,.179,d,0xaaa393,'metal');
  }
  const rows=Math.max(3,Math.round(d/(flat?2.05:1.803)));
  if(v.bow)return rafts(b,v,h,d,rows);
  const pitch=d/rows;
  for(let j=0;j<rows;j++){
    const z=(j+.5)*pitch;
    const [lo,hi]=theatreSpan(v.outline,z);
    const half=v.sidePassage&&z>v.cross?v.sidePassage.x:Infinity;
    const left=Math.max(-half,lo),right=Math.min(half,hi);
    const count=Math.max(2,Math.round((right-left)/(flat?2.443:1.754)));
    const span=(right-left)/count;
    const y=h-.167-(j===0?.095:0);
    if(!flat&&!slatted){
      // Recessed black channels with a fine baffle across the rafts.
      b.box([(left+right)/2,z-pitch/2],h-.208,right-left,.063,.391,0x1c1c1d);
      b.box([(left+right)/2,z-pitch/2+.168],h-.245,right-left,.023,.031,0x383737,'metal');
    }
    if(flat){
      for(let k=0;k<count;k++){
        const x=left+(k+.5)*span;
        if(v.downlights){
          b.post([x,z],h-.018,.039,.201,0xb5b3a9,'brushed');
          b.post([x,z],h-.043,.016,.153,0xfff5da,'lamp');
          continue;
        }
        b.box([x,z],h-.042,1.209,.085,.329,0x878882,'metal');
        b.box([x,z],h-.09,1.153,.029,.288,0xfffbef,'lamp');
        for(let i=-5;i<=5;i++)b.box([x+i*.101,z],h-.114,.012,.026,.297,0xe5e4df);
      }
    }else{
      const lightWell=(left+right)*.5;
      for(const side of [-1,1]){
        const w=(right-left)/2-.249;
        const mid=lightWell+side*(.212+w*.5);
        if(!slatted){
          b.box([mid,z],y,w,.079,pitch-.422,0xf1eee7,'plaster');
          b.box([mid,z],y+.063,w-.134,.051,pitch-.519,0x312e2b,'metal');
        }
        const lamps=Math.max(1,Math.round(w/1.561));
        for(let k=0;k<lamps;k++){
          const x=mid-w/2+(k+.5)*w/lamps;
          if(j%3===2&&k===Math.floor(lamps*.5)){
            vent(b,x,y-.068,z);
            continue;
          }
          for(const t of [-1,1]){
            const pos=[x,z+t*pitch*.192];
            b.post(pos,y-.041,.028,.167,0x908c81,'metal');
            b.post(pos,y-.061,.015,.136,0xfff9ed,'lamp');
          }
        }
        if(j%2===1){
          const x=mid+side*w*.368;
          b.box([x,z-pitch*.47],y+.043,.906,.06,.143,iron,'metal');
          for(let i=-2;i<=2;i++)b.box([x,z-pitch*.47+i*.025],y+.005,.889,.036,.011,ink);
        }
      }
      if(j%2===0){
        b.post([lightWell,z],h-.103,.207,.181,ink);
        b.post([lightWell,z],h-.212,.028,.122,0xfffaec,'lamp');
      }
    }
    if(flat&&!v.downlights&&j%2===0)vent(b,(lo+hi)*.5,h-.027,z+.47);
  }
}

export function venueShell(b,plan,item){
  const {venue:v}=plan;
  const finish=flatRooms[item.code];
  if(item.code==='CBA')venueTiers(b,{...plan,venue:{...v,floor:[0x484748,'vinyl']}});
  else if(finish?.floor&&v.levels.length===1)b.plate(v.outline,0,finish.floor,'vinyl');
  else venueTiers(b,plan);
  if(v.cpdTheatre||v.cpdStudio)return podiumShell(b,plan,item);
  if(v.science)return scienceShell(b,plan,item);
  if(v.graduate)return graduateShell(b,plan);
  const scheme=palettes[item.code]||v.colours;
  edges(v.outline,(a,end,length,dir,i)=>{
    const doors=v.doors.filter(d=>d.edge===i).sort((l,r)=>dist(a,l.at)-dist(a,r.at));
    let start=a;
    for(const door of doors){
      const offset=dist(a,door.at);
      panel(b,plan,start,add(a,dir,offset-door.w/2),scheme,item);
      doorway(b.parent,b,plan,door,!!scheme,elevation(plan,...door.at));
      start=add(a,dir,offset+door.w/2);
    }
    panel(b,plan,start,end,scheme,item);
  });
  if(v.sidePassage)sideGallery(b,plan);
  vestibules(b,plan,scheme);
  rails(b,plan);
  ceiling(b,plan,item.code==='CBA');
}

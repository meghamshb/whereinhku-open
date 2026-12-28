// Original, readable decals for the teaching route. No schedules, prices
// or access promises are embedded in the reconstructed signs.
import {towerPrint} from './tower-print.js';
import {crossingArt} from './crossing-art.js';
import {shopArt} from './shop-art.js';
import {historyArt} from './history-art.js';
import {exhibit} from './exhibits.js';
import {hakingArt} from './hakingSigns.js';
import {extensionNotices} from '../inside/print.js';
import {mainArt} from './mainSigns.js';
// A single two-leaf woodland motif continued across the join of LG.54.
// The type is separate from the event poster sometimes taped to the door.
function woodland(g,style,w,h){
  if(style==='blackBoxR')g.translate(-w,0);
  let seed=311;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const base=g.createLinearGradient(0,0,w*2,h);
  base.addColorStop(0,'#352e21');base.addColorStop(.32,'#122a22');
  base.addColorStop(.73,'#161e1c');base.addColorStop(1,'#3c351d');
  g.fillStyle=base;g.fillRect(0,0,2*w,h);
  for(let i=0;i<140;i++){
    const x=random()*2.36*w-.18*w,lean=random()*560-280;
    const width=2+random()*26;
    g.fillStyle=i%3?'#070e0bb0':'#5d57343b';
    g.beginPath();g.moveTo(x,h);g.lineTo(x+lean,0);
    g.lineTo(x+lean+width*.26,0);g.lineTo(x+width,h);g.fill();
  }
  for(let i=0;i<9300;i++){
    const x=random()*2*w,y=random()*h;
    const strength=(1-Math.sin(Math.PI*y/h))*.57+.21;
    g.fillStyle=['#ebbc68','#354234','#ac9d46','#5d773e','#bd7035'][i%5];
    g.globalAlpha=random()*strength;
    g.beginPath();g.ellipse(x,y,1+random()*3,2+random()*13,random()*Math.PI,0,Math.PI*2);g.fill();
  }
  g.globalAlpha=1;g.fillStyle='#f9f2db';g.textAlign='center';
  g.font='500 96px Georgia,serif';g.fillText('HKU BLACK BOX',w,h*.184,w*1.78);
  g.font='500 41px Georgia,serif';g.fillText('S C H O O L   O F   E N G L I S H',w,h*.224,w*1.62);
}
export function graphic(c,style){
  const g=c.getContext('2d');
  const w=600,h=c.height*600/c.width;
  g.save();g.scale(c.width/600,c.width/600);
  const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
  const circle=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()};
  const label=(s,x,y,px,color,weight=600,max=548,align='left')=>{
    g.textBaseline='middle';g.textAlign=align;g.font=weight+' '+px+'px Inter,Arial,sans-serif';
    g.fillStyle=color;g.fillText(s,x,y,max);
  };
  const ink='#21322f',green='#005b4a',red='#9a342e',paper='#fffef8';
  const kit={g,h,rect,circle,label};
  if(mainArt(style,kit)||hakingArt(style,kit)||historyArt(style,kit)||crossingArt(style,kit)||shopArt(style,kit)||exhibit(style,kit)||towerPrint(style,kit)){g.restore();return}
  if(style==='blackBoxL'||style==='blackBoxR')woodland(g,style,w,h);
  else if(style==='le3Board')extensionNotices(g,w,h);
  else if(/^cycBoard[0-2]$/.test(style)){
    const which=+style.at(-1);
    const bg=['#0d3247','#e4f3fb','#f1f0eb'][which];
    rect(0,0,w,h,bg);
    if(which===1){
      label('HKU Horizons',300,59,51,'#184873',520,530,'center');
      rect(0,103,w,h-103,'#59b2cc');
      for(let i=0;i<72;i++){
        let a=(i*1.61)%6.283,r=75+(i*57)%157;
        rect(287+Math.cos(a)*r,h*.535+Math.sin(a)*r*.54,11+(i%5)*5,15+(i%4)*5,'#d5f1fa');
      }
      label('LEARNING BEYOND CAMPUS',300,h-62,22,'#143660',710,538,'center');
    }else{
      const count=which?6:2,cols=which?3:2;
      if(which)label('KNOWLEDGE EXCHANGE',300,50,36,ink,690,516,'center');
      for(let i=0;i<count;i++){
        const x=14+i%cols*(576/cols),y=(which?94:18)+Math.floor(i/cols)*212,b=576/cols-11;
        rect(x,y,b,which?196:346,'#fffdf3');
        const c=[green,'#062e50',red,'#db8032','#44729d','#65babb'][i+which];
        rect(x+8,y+10,b-16,which?83:142,c);
        circle(x+b*.62,y+(which?47:81),which?26:40,'#f6e7d4');
        label(['Exhibitions','Culture','Campus','Talks','Research','Learning'][i],x+12,y+(which?119:181),which?23:35,ink,600,b-25);
        for(let j=0;j<(which?4:9);j++)rect(x+12,y+(which?144:216)+j*11,b-28-((i+7*j)%5)*13,4,'#869095');
      }
    }
    g.restore();return;
  }
  if(/^campus[0-4]$/.test(style)){
    // The display locations are fixed. These original illustrations avoid
    // implying the event notices in a dated photograph are still current.
    const n=+style.at(-1);
    const [title,sub,bg,fg,light]=[
      ['Research','研究  /  DISCOVERY','#152d46','#76c5d9','#f2e9d7'],
      ['The Arts','藝術  /  EXHIBITIONS','#e56e41','#701938','#fff6e2'],
      ['Campus','校園  /  UNIVERSITY STREET','#ece3cf','#04604e','#101f30'],
      ['Music','音樂  /  GRAND HALL','#1b2638','#b89764','#f5f4ea'],
      ['Explore','探索  /  CENTENNIAL','#193e37','#b8c15a','#e0edcf']
    ][n];
    rect(0,0,w,h,bg);
    label('HKU',37,66,49,light,760);
    label('THE UNIVERSITY OF HONG KONG',559,68,17,light,530,379,'right');
    rect(40,121,520,2,light);
    g.save();g.translate(300,h*.462);
    if(n===3||n===1){
      g.rotate(n===3?.218:-.285);
      for(let i=-9;i<=9;i++){
        const high=182+110*Math.cos(i*.364+n);
        rect(i*27,-high/2-55,18,high+111,fg);
        rect(i*27,-high/2-56,18,18+12*Math.sin(i),light);
      }
    }else{
      for(let i=0;i<15;i++){
        g.rotate(Math.PI/19);
        g.strokeStyle=i%3?fg:light;g.lineWidth=5;
        g.beginPath();g.ellipse(0,0,264,83+46*Math.cos(i*.156+n),0,0,Math.PI*2);g.stroke();
      }
      circle(0,0,37,light);circle(0,0,21,bg);
    }
    g.restore();
    label(title,33,h*.819,102,light,650,526);
    label(sub,42,h*.9,25,light,620,515);
    rect(39,h*.946,522,3,fg);
  }else if(style==='kimbap'){
    rect(0,0,w,h,'#f6ebd9');
    label('OORI HANSIK',47,h*.1,55,'#281e17',740);
    for(let j=0;j<3;j++){
      rect(53,h*(.2+.254*j),488,4,'#aa8268');
      circle(159,h*(.318+.253*j),92,'#d6a46c');
      for(let i=0;i<5;i++){
        const a=2*Math.PI*i/5,xx=160+50*Math.cos(a),yy=h*(.318+.253*j)+50*Math.sin(a);
        circle(xx,yy,36,j===0?'#252920':'#f0ddc3');circle(xx,yy,29,j===0?'#ebe6d1':'#b75919');
        circle(xx,yy,12,['#76ad4b','#dfb851','#802a21'][j]);
      }
      label(['KIMBAP','BIBIMBAP','CHICKEN'][j],279,h*(.272+.255*j),37,'#84331f',790,242);
      for(let i=0;i<4;i++)rect(280,h*(.324+.254*j)+14*i,210-i%3*32,5,'#ad997c');
    }
  }else if(style.startsWith('unionKiosk')){
    const tone=['#315655','#a94a31','#434c2e'][Number(style.at(-1))];
    rect(0,0,w,h,'#f3eee4');
    rect(0,0,w,99,tone);
    label('Union Restaurant',36,66,47,paper,670);
    circle(301,h*.446,243,'#cfc2a3');
    circle(301,h*.444,231,paper);
    circle(301,h*.444,198,'#dcc69b');
    for(let i=0;i<76;i++){
      const angle=i*2.4,t=18*Math.sqrt(i),x=300+Math.cos(angle)*t,y=h*.444+Math.sin(angle)*t;
      circle(x,y,15+i%11,['#a9482c','#cf7b39','#77913d','#e3b453','#f6d292'][i%5]);
    }
    rect(53,h*.79,494,115,tone);
    label('Start order',160,h*.79+73,54,paper,620);
  }else if(style.startsWith('beans')||style.startsWith('blend')){
    const i=Number(style.at(-1)),small=style.startsWith('beans');
    const palette=['#b94a22','#297361','#cc882d','#45516a','#692e5c','#537a93'],tone=palette[i];
    rect(0,0,w,h,'#f8f0df');
    label('URBAN   COFFEE   ROASTER',27,h*.095,h*.066,ink,740,541);
    rect(27,h*.162,546,3,tone);
    const align=small?.325:.39;
    circle(303,h*align,h*.123,tone);
    g.save();g.beginPath();g.rect(23,h*(align-.035),552,h*.19);g.clip();
    for(let j=0;j<12;j++){
      g.beginPath();g.strokeStyle=tone;g.lineWidth=5;
      for(let k=0;k<=166;k++){
        const a=21+3.37*k,b=h*(align+.042+.011*j+.054*Math.sin(k*.079+i+.088*j));
        if(k===0)g.moveTo(a,b);else g.lineTo(a,b);
      }
      g.stroke();
    }
    g.restore();
    label(['HOUSE BLEND','COLOMBIA','ETHIOPIA','BRAZIL','GUATEMALA','KENYA'][i],27,h*.739,h*.121,tone,860);
    label('FRESHLY ROASTED    /    HONG KONG',27,h*.882,h*.046,ink);
    rect(0,h*.95,w,h*.055,tone);
  }else if(style==='squareMap'){
    // Local directory at the foot of the steps. The shop is inside the
    // last Old Wing bay. North is up. The stairs and the crossing differ.
    rect(0,0,w,h,'#eee9dc');
    rect(0,0,368,h,'#b2c6ac');
    rect(93,44,198,241,'#dde7d6');
    rect(34,179,203,35,'#ede8d7');
    rect(155,20,80,256,'#fffaf2');
    const key=['Main Library','Library Extension','Knowles Building','Sun Yat-sen Place','Sun Yat-sen Steps','Urban Coffee Roaster','University Street'];
    const areas=[[56,66,105,87],[55,18,108,43],[242,65,68,138],[167,77,68,72],[223,158,55,66],[109,165,52,43],[12,236,199,31]];
    for(const [i,[x,y,a,b]] of areas.entries()){
      rect(x,y,a,b,['#738c9b','#637c93','#927657','#ded7ba','#d2ad88','#987056','#b4a085'][i]);
      const no=String(i+1);
      for(const [u,v] of [[x+a*.5,y+b*.5],[394,67+i*34]]){
        circle(u,v,11,'#315365');label(no,u,v+1,13,'#fff',710,18,'center');
      }
      label(key[i],414,68+i*34,13,ink,600,178);
    }
    label('MAIN CAMPUS',383,28,18,ink,780,196);
    rect(381,44,203,1,ink);
    for(let k=0;k<12;k++)rect(224,160+k*5,52,1,'#ab8866');
    rect(232,70,5,76,'#fdf9f2');
    circle(209,149,8,'#fff');circle(209,149,5,'#b32921');
    label('You are here',384,309,15,'#a9241e',730);
    label('N ↑',327,24,15,ink,730);
  }else if(style==='coffee'){
    // The back counter has a dark display. Approximate its type hierarchy
    // without presenting prices or a current order board.
    rect(0,0,w,h,'#263a45');
    const paper='#fff5df',warm='#efc595';
    label('URBAN COFFEE ROASTER',36,h*.114,h*.067,paper,730);
    rect(36,h*.19,w-72,1.7,warm);
    for(const [col,items] of [
      [0,['COFFEE','Espresso','Long black','Flat white','Latte','Filter coffee']],
      [1,['BAKERY','Scones','Danish','Croissant','Breads']]
    ]){
      const u=36+col*278;
      for(const [i,s] of items.entries()){
        const y=h*(.283+.111*i);
        label(s,u,y,h*(i?.051:.055),i?paper:warm,i?550:750,223);
        if(i)rect(u,y+h*.056,229,1,'#67737b');
      }
    }
  }else if(style==='library'){
    // Frosted medallion, drawn independently of the University crest.
    const tint='#d3e9e8a1';g.strokeStyle=tint;g.lineWidth=5;
    for(const r of [238,250]){g.beginPath();g.arc(300,300,r,0,Math.PI*2);g.stroke()}
    const s='THE UNIVERSITY OF HONG KONG';
    for(const [i,a] of Array.from(s).entries()){
      g.save();g.translate(300,300);g.rotate((i-s.length/2+.5)*.117);
      label(a,0,-204,33,tint,510,39,'center');g.restore();
    }
    label('L I B R A R I E S',300,453,32,tint,540,317,'center');
    label('香 港 大 學',300,200,41,tint,600,293,'center');
    for(const side of [-1,1]){
      g.save();g.translate(300,295);g.scale(side,1);
      for(const k of [0,11,22]){
        g.beginPath();g.moveTo(0,96+k);g.quadraticCurveTo(45,57+k,142,78+k);
        if(k===0){g.lineTo(140,-43);g.quadraticCurveTo(63,-62,0,-32);g.closePath()}
        g.stroke();
      }
      g.restore();
    }
  }else if(style==='return'){
    rect(0,0,w,h,'#213033');rect(32,h*.049,w-64,h*.006,'#b89f5c');
    label('MAIN LIBRARY',32,h*.12,36,'#c7c4a4',580);
    label('Book return',32,h*.415,80,paper,660);
    label('還書處',32,h*.615,57,paper,530);
    label('→',515,h*.619,86,paper,640,77,'center');
  }else if(style==='poster'||style==='map'){
    rect(0,0,w,h,paper);
    rect(0,0,w,h*.064,green);
    label('HKU  LIBRARIES',32,h*.034,22,paper,700,424);
    label(style==='map'?'Floor guide':'Main Library',31,h*.151,66,ink,710);
    label(style==='map'?'樓層指南':'大學圖書館',32,h*.227,34,red);
    if(style==='poster'){
      rect(35,h*.298,530,h*.282,'#e9e0c8');
      for(let i=0;i<17;i++){
        const t=.063+.146*Math.abs(Math.sin(i*3.81));
        rect(44+30*i,h*(.564-t),24,t*h,[red,green,'#c28a63','#3d5a69','#e5b442'][i%5]);
        rect(48+30*i,h*(.58-t),15,6,'#e6d6af');
      }
    }else{
      for(const [i,f,z] of [[0,'2/F','Main entrance  ·  Green Roof'],[1,'G/F','Sun Yat-sen Place'],[2,'LG1','Hui Pun Hing Lecture Hall']]){
        label(f,32,h*(.319+i*.096),36,green,780,118);
        label(z,165,h*(.319+i*.096),31,ink,510,392);
      }
    }
    rect(32,h*.632,536,2,ink);
    label('Library information',32,h*.688,34,ink);
    label('For today’s opening hours and services',32,h*.752,24,ink,420,521);
    label('please see the library website.',32,h*.794,24,ink,420,516);
    label('lib.hku.hk',32,h*.923,31,green,710,338);
  }else if(style==='card'){
    rect(0,0,w,h,'#19343c');
    circle(301,h*.408,124,'#236566');
    label('HKU',300,h*.404,86,paper,760,236,'center');
    label('圖 書 館',300,h*.779,52,paper,630,511,'center');
    rect(0,h*.959,w,h*.046,'#48bb9f');
  }else if(style==='display'){
    rect(0,0,w,h,'#e8dcc1');
    for(let i=0;i<13;i++){
      const t=.08+.735*Math.abs(Math.sin(i*.96));
      rect(343+22*i,h*(1-t),18,t*h,[red,green,'#eb9f65','#387489','#e5b442'][i%5]);
    }
    label('HKU',40,h*.33,h*.253,red,680,277);
    label('LIBRARIES',44,h*.537,h*.14,ink,630,247);
    label('香港大學圖書館',45,h*.688,h*.087,ink,460,231);
  }
  g.restore();
}

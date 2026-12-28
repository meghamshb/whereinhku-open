import {graphic} from './graphics.js';
import {a2Stand} from './hakingSigns.js';
import {science,streetSign,streetHeader} from './street-signs.js';
import plans from '../inside/plans.json';

// Original wayfinding artwork. The bilingual podium sign follows the
// hierarchy and colour of the LG.18–21 lobby. Never print a guessed
// timetable or an access status on a classroom display.
const sheets=new Map(plans.filter(p=>p.b==='CPD'&&p.gridOrigin).map(p=>[p.key,p]));
const font='Inter, "Helvetica Neue", Arial, "PingFang HK", "Microsoft JhengHei", sans-serif';

// Resolve the exported stand before the loader drops positions and shares
// print textures. Other 'map' faces include the Library's real floor guides.
export function campusMark(mark){
  const map=mark.graphic==='map';
  if(!map&&mark.string!=='HKU   •   CAMPUS MAP')return mark;
  const [x,,z]=mark.at;
  if(Math.hypot(x-a2Stand[0],z+a2Stand[1])>.1)return mark;
  return {...mark,graphic:map?'a2Map':'a2Header',bg:map?mark.bg:'#283137'};
}

function print(g,x,y,box,px,value,color,weight=550,align='center'){
  g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';
  g.font=weight+' '+px+'px '+font;
  const scale=Math.min(1,box/Math.max(1,g.measureText(value).width));
  if(scale<1)g.font=weight+' '+px*scale+'px '+font;
  g.fillText(value,x,y);
}

function arrow(g,x,y,r,dir){
  g.save();g.translate(x,y);g.rotate(dir);
  g.fillStyle='#eee7d8';g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.fill();
  g.scale(r,r);g.strokeStyle='#403128';g.lineWidth=.176;
  g.lineCap='square';g.lineJoin='miter';
  g.beginPath();g.moveTo(-.54,0);g.lineTo(.49,0);
  g.moveTo(.097,-.406);g.lineTo(.51,0);g.lineTo(.097,.406);g.stroke();
  g.restore();
}

function notice(g,height,{string:code,anchor}){
  const level=code.split('.')[0],sheet=sheets.get(level);
  g.fillStyle='#f6f4ec';g.fillRect(0,0,1000,height);
  g.fillStyle='#165054';g.fillRect(0,0,1000,135);
  print(g,46,73,605,63,'CENTRAL PODIUM','#ffffff',650,'left');
  print(g,956,73,227,66,level+'/F','#fff',680,'right');
  if(!sheet)return;
  const room=sheet.rooms.find(v=>v.codes.includes('CPD-'+code));
  if(!room)return;
  // Show a legible neighbourhood around the actual doorway.
  g.save();g.beginPath();g.rect(38,165,924,height-299);g.clip();
  const [x,y]=anchor;
  g.translate(500,height*.5+18);g.scale(15,15);g.translate(-x,-y);
  function shape(points,color){
    g.beginPath();
    for(const [u,v] of points)g.lineTo(u,v);
    g.closePath();g.fillStyle=color;g.fill();
    g.strokeStyle='#627275';g.lineWidth=.193;g.stroke();
  }
  shape(sheet.outline,'#e4dfd1');
  for(const area of sheet.blocks)shape(area.outline,'#b1b4aa');
  for(const r of sheet.rooms)if(r.outline)shape(r.outline,r===room?'#ad392e':'#faf8f2');
  g.lineWidth=.356;g.strokeStyle='#fef9ef';g.fillStyle='#153c3a';
  g.beginPath();g.arc(x,y,1.21,0,Math.PI*2);g.fill();g.stroke();
  g.restore();
  print(g,46,height-67,594,46,'FLOOR PLAN   樓層平面圖','#314c50',650,'left');
  print(g,956,height-67,325,65,code,'#752a20',720,'right');
}

function roomScreen(g,h,code){
  g.fillStyle='#162f35';g.fillRect(0,0,1000,h);
  g.fillStyle='#77bcb6';g.fillRect(0,0,1000,12);
  print(g,68,h*.2,338,h*.17,'CPD','#a0cdcc',630,'left');
  print(g,931,h*.2,463,h*.132,'百周年校園平台','#cfe1df',490,'right');
  g.fillStyle='#688489';g.fillRect(68,h*.34,863,3.5);
  print(g,500,h*.671,889,h*.49,code,'#fffdf6',640);
}

function destinations(g,h,reverse,entry){
  const ink='#fffaf1';
  g.fillStyle='#433730';g.fillRect(0,0,1000,h);
  const brown=g.createLinearGradient(0,0,0,h);
  brown.addColorStop(0,'#53453d');brown.addColorStop(1,'#40352e');
  g.fillStyle=brown;g.fillRect(0,0,1000,h);
  const writing=[['Lee Shau Kee Lecture Centre','李兆基會議中心'],['Cheng Yu Tung Tower','鄭裕彤教學樓']];
  if(entry){
    const forward=reverse?
      [['Grand Hall','大會堂'],['Cheng Yu Tung Tower','鄭裕彤教學樓'],['Run Run Shaw Tower','逸夫教學樓'],['The Jockey Club Tower','賽馬會教學樓']]:
      [['Chow Yei Ching Building','周亦卿樓'],['Composite Building','綜合大樓'],['Haking Wong Building','黃克競樓'],['Main Library','大學圖書館']];
    for(const [i,[english,chinese]] of forward.entries()){
      const right=i>=2;
      const y=h*(.136+.496*(i%2));
      const x=right?917:83,align=right?'right':'left';
      if(i%2===0)arrow(g,right?966:34,y+14,19,-Math.PI*.5);
      print(g,x,y,398,24.2,english.toUpperCase(),ink,680,align);
      print(g,x,y+h*.192,393,21.4,chinese,'#eee8e0',510,align);
    }
    return;
  }
  if(reverse)writing.reverse();
  for(const [i,[english,chinese]] of writing.entries()){
    const side=i===0?1:-1, x=500-417*side;
    const align=i===0?'left':'right';
    arrow(g,500-457*side,h*.51,21,i===0?Math.PI:0);
    print(g,x,h*.347,393,29.6,english,ink,620,align);
    print(g,x,h*.725,390,25,chinese,'#ede3d7',500,align);
  }
  g.fillStyle='#9b8271';g.fillRect(499,h*.19,1.7,h*.62);
}

function stationPanel(g,h,variant){
  // MTR exit box stays square. The lift symbol only accompanies the G
  // doorway, while the footbridge sign has room for a wider name.
  g.fillStyle='#0c1014';g.fillRect(0,0,1000,h);
  const s=h*.751,p=(h-s)*.5;
  g.fillStyle='#019344';g.fillRect(p,p,s,s);
  print(g,h*.5,h*.338,s*.94,s*.549,'出','#fff',780);
  print(g,h*.5,h*.694,s*.96,s*.342,'EXIT','#fff',760);
  if(variant==='right'||variant==='straight'){
    g.save();g.translate((1000+h)*.5,h*.5);
    if(variant==='straight')g.rotate(-Math.PI/2);
    g.scale(s,s);g.strokeStyle='white';g.lineWidth=.118;
    g.beginPath();g.moveTo(-.471,0);g.lineTo(.434,0);g.moveTo(.024,-.395);
    g.lineTo(.443,0);g.lineTo(.024,.395);g.stroke();g.restore();
    return;
  }
  let x=h*1.117;
  if(variant==='lift'){
    g.save();g.translate(x,p);g.scale(s,s);
    g.fillStyle='#ffdd24';g.fillRect(0,0,1,1);
    g.strokeStyle='#161c20';g.lineWidth=.049;g.strokeRect(.135,.377,.73,.536);
    g.fillStyle='#101417';
    for(let i=0;i<3;i++){
      const u=.316+.184*i;
      g.beginPath();g.arc(u,.508,.061,0,Math.PI*2);g.fill();
      g.fillRect(u-.059,.582,.118,.238);
    }
    for(const [u,v] of [[.325,1],[.675,-1]]){
      g.save();g.translate(u,.187);g.scale(1,v);
      g.beginPath();g.moveTo(0,.145);g.lineTo(0,-.119);
      g.moveTo(-.122,.006);g.lineTo(0,-.121);g.lineTo(.122,.006);g.stroke();
      g.restore();
    }
    g.restore();x+=s+p*1.52;
  }
  print(g,x,h*.338,941-x,h*.356,'香港大學','#fcfffa',665,'left');
  print(g,x,h*.706,956-x,h*.247,'The University of Hong Kong','#f9faf7',590,'left');
}

function drawSign(canvas,q){
  const g=canvas.getContext('2d'),h=1000*canvas.height/canvas.width;
  g.save();g.scale(canvas.width/1000,canvas.width/1000);
  if(q.sign==='street')streetSign(g,h,q);
  else if(q.sign==='science')science(g,h);
  else if(q.sign==='mtr')stationPanel(g,h,q.variant);
  else if(q.sign==='streetHeader')streetHeader(g,h,q.string,q.variant);
  else if(q.sign==='screen')roomScreen(g,h,q.string);
  else if(q.sign==='plan')notice(g,h,q);
  else if(q.sign==='arrows')destinations(g,h,q.reverse,q.exitPanel);
  else if(q.sign==='header'){
    const silver=g.createLinearGradient(0,0,1000,h);
    silver.addColorStop(0,'#b6ae9d');silver.addColorStop(.5,'#e4ddca');silver.addColorStop(1,'#b6ad9b');
    g.fillStyle=silver;g.fillRect(0,0,1000,h);
    const dark='#231d18';
    print(g,500,h*.297,934,44,'CENTRAL PODIUM (CPD)    平台',dark,720);
    print(g,500,h*.755,944,34,'LOWER UNIVERSITY STREET    大學街（下層）',dark,530);
  }else throw new Error('Unknown campus sign '+q.sign);
  g.restore();
}

function dimensions(q){
  const {w,h}=q;
  // A single-line label only needs a few dozen pixels of letter height.
  // Preserve more for maps, long bilingual directories and menu artwork.
  let density=465, cap=1536, maxH=1024;
  if(q.sign==='street'){cap=q.variant?1792:1344;density=545}
  else if(q.sign==='streetHeader'||q.sign==='header'){cap=1376;density=608}
  else if(q.sign==='screen'||q.sign==='plan'){cap=322;density=933}
  else if(q.sign==='mtr'){cap=1276;density=584}
  else if(q.sign==='science'||q.sign==='arrows'){cap=1432;density=1100}
  else if(q.graphic==='bankHeader'||q.graphic==='riceHeader'){cap=1856;density=466}
  else if(q.graphic==='hwDirectory'){cap=796;maxH=1344;density=779}
  else if(['hwMap','a1Map','a2Map','a2Header','kadoorieGuide'].includes(q.graphic)){cap=1300;maxH=947;density=658}
  else if(q.graphic==='jockeyDirectory'){cap=640;maxH=680;density=1180}
  else if(q.graphic?.startsWith('hku')){cap=q.radius?1304:856;maxH=628;density=360}
  else if(q.graphic){cap=1320;maxH=944;density=396}
  else{
    const lines=q.string.split('\n').length;
    density=Math.max(364,47/h);
    maxH=131*lines;
  }
  const ratio=Math.min(density,cap/w,maxH/h);
  return [Math.max(16,Math.round(w*ratio)),Math.max(16,Math.round(h*ratio))];
}

export function makePrint(q,far=false){
  const c=document.createElement('canvas');
  const [width,height]=dimensions(q);
  const factor=far?Math.min(1,Math.max(.25,48/Math.min(width,height))):1;
  c.width=Math.round(width*factor);c.height=Math.round(height*factor);
  const g=c.getContext('2d'),w=c.width,h=c.height;
  if(q.sign){
    drawSign(c,q);
    return c;
  }
  if(q.bg){g.fillStyle=q.bg;g.fillRect(0,0,w,h)}
  if(q.graphic){
    graphic(c,q.graphic);
    return c;
  }
  // The back of a translucent sign shows the same ink as the front.
  if(q.reverse){g.translate(w,0);g.scale(-1,1)}
  g.fillStyle=q.fg;g.textBaseline='middle';g.textAlign='center';
  if(q.relief){
    g.shadowColor='rgba(0,0,0,.59)';g.shadowBlur=h*.029;
    g.shadowOffsetY=h*.048;g.shadowOffsetX=h*.02;
  }
  const lines=q.string.split('\n');
  g.font=(q.weight||650)+' '+h*(q.bg?.64:.91)/lines.length+'px '+(q.serif?'Georgia,serif':font);
  g.letterSpacing=String((q.spacing||0)*w/q.w*.009)+'px';
  for(const [i,s] of lines.entries())g.fillText(s,w*.5,h*(i+.537)/lines.length,w*(q.bg?.918:.99));
  return c;
}

import {notice} from '../inside/print.js';

// Abbreviated rows from the two halves of the CC_CJT_01 lobby directory.
// Only the published departments and floor numbers are reproduced.
const departments=[
  ['11','Social Sciences Office','社會科學學院'],
  ['10','Geography','地理學系'],
  ['9','Politics and Public Administration','政治與公共行政學系'],
  ['9','Sociology','社會學系'],
  ['8','Research Postgraduate Hub',''],
  ['7','Research Hub',''],
  ['6','Psychology','心理學系'],
  ['5','Social Work and Social Administration','社會工作及社會行政學系'],
  ['4','Central classrooms','CPD 4.16 – 4.17'],
  ['3','Central classrooms','CPD 3.01 – 3.41'],
  ['2','Chi Wah Learning Commons','智華館   ·   CPD 2.37 – 2.58   /   CPD 2.14 – 2.19 via 1/F'],
  ['1','Chi Wah Learning Commons','智華館   ·   CPD 1.19 – 1.45'],
  ['G','Central classrooms','CPD G.01 – G.03'],
  ['LG','Lee Shau Kee Lecture Centre','李兆基會議中心   ·   CPD LG.07 – LG.64'],
  ['LG1','Car park','停車場']
];
function liftDirectory({g,h,rect,label}){
  const step=h/departments.length;
  const wash=g.createLinearGradient(0,0,600,0);
  for(const [t,color] of [[0,'#cdbda4'],[.38,'#e1d1b5'],[1,'#bca98d']])wash.addColorStop(t,color);
  rect(0,0,600,h,wash);
  for(const [i,[level,name,detail]] of departments.entries()){
    const y=i*step;
    rect(0,y,600,1.6,'#5b503e');
    if(level!==departments[i-1]?.[0])label(level+'/F',36,y+.49*step,18.4,'#302a21',720,62,'center');
    label(name.toUpperCase(),82,y+step*(detail?.323:.54),18.6,'#262319',680,503);
    if(detail)label(detail,84,y+step*.762,14.3,'#453c2d',530,491);
  }
}
// Original exhibition art and flyers. They suggest a mix of notices and
// student posters without making up event times or copying personal details.
function flyer(g,w,h,seed){
  const palette=[['#214657','#9accdb','#fff1ba'],['#7a1f38','#ef9b77','#f8d895'],
    ['#214944','#96bf97','#d4efaf'],['#423776','#b2a7df','#e79180']][seed%4];
  const [dark,mid,high]=palette;
  g.save();g.scale(w,h);
  g.fillStyle=mid;g.fillRect(0,0,1,1);
  const base=.34+(seed%3)*.07;
  g.fillStyle=high;g.beginPath();g.ellipse(.58,.51,.295,.217,0,0,Math.PI*2);g.fill();
  g.fillStyle=dark;
  for(let i=0;i<9;i++){
    const dy=.124*Math.sin(i*i+seed);
    g.fillRect(i*.107+.033,base+dy,.084,1-base-dy);
    for(let j=0;j<5;j++){
      g.fillStyle=j===1?high:mid;
      g.fillRect(.049+i*.107,base+dy+.017+.033*j,.041,.013);
    }
    g.fillStyle=dark;
  }
  g.fillRect(0,.75,1,.25);
  g.fillStyle=high;g.fillRect(.059,.808,.68,.022);
  for(let j=0;j<3;j++)g.fillRect(.059,.861+.032*j,[.776,.864,.432][j],.008);
  g.restore();
  g.fillStyle=dark;g.textAlign='left';g.textBaseline='middle';g.font='800 '+h*.08+'px Arial';
  g.fillText(['城市','HKU','CAMPUS','香港'][seed%4],.053*w,.111*h,.88*w);
}
function lawExhibition({g,h,rect,label},tall){
  const paper=tall?'#134a57':'#e7decc',ink=tall?'#fffdea':'#572129';
  rect(0,0,600,h,paper);
  rect(0,0,600,.057*h,tall?'#183440':'#742e34');
  label('HKU',32,.154*h,tall?114:56,ink,800,230);
  label('LAW',tall?288:165,.154*h,tall?114:56,ink,390,240);
  label('香港大學法律學院',tall?36:556,tall?.235*h:.155*h,tall?33:18,ink,570,285,tall?'left':'right');
  const base=tall?.321:.267;
  // Pen-and-ink studies of the arcade against the harbour.
  for(let k=0;k<(tall?1:3);k++){
    const w=tall?528:k===0?234:138,x=tall?36:[24,271,422][k];
    const top=(base+k*.03)*h,bottom=h*(tall?.778:.821)-k*.031*h;
    rect(x-4,top-4,w+8,bottom-top+8,'#f4eada');
    rect(x,top,w,bottom-top,['#92745c','#506569','#614038'][k]);
    for(let i=0;i<16;i++){
      const v=top+(.25+Math.sin(i*9+k)*.154)*(bottom-top);
      rect(x+i*w/16,v,w/16,bottom-v,'#d4bd9b');
    }
    const unit=w/(k?3:5);
    g.fillStyle='#372f2c';
    for(let i=0;i<(k?3:5);i++){
      const u=x+unit*(i+.5),y=top+.661*(bottom-top);
      g.beginPath();g.arc(u,y,unit*.352,Math.PI,Math.PI*2);
      g.lineTo(u+unit*.352,bottom);g.lineTo(u-unit*.352,bottom);g.fill();
    }
    rect(x,top+.432*(bottom-top),w,unit*.081,'#693e2d');
    rect(x,bottom,w,2,'#332c28');
  }
  rect(24,.887*h,535,1.55,ink);
  label('THE UNIVERSITY OF HONG KONG',25,.924*h,tall?22:12,ink,590,545);
}
function bulletin({g,h,rect,circle},version){
  const single=version===2;
  const cols=single?2:version===1?7:5;
  const rows=single?2:3;
  rect(0,0,600,h,single?'#dae1db':'#125049');
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const seed=13*j+i+version*7;
    // Vary paper size and spacing, leaving visible patches of green felt.
    if(!single&&(seed%7===0||seed%13===5))continue;
    const span=576/cols,row=(h-12)/rows;
    const size=Math.min(span*.941,row*.731)*(1-.116*Math.cos(seed*9));
    const x=12+span*(i+.52+.053*Math.sin(seed));
    const y=6+row*(j+.5+.052*Math.cos(seed*2));
    g.save();g.translate(x,y);
    g.rotate(.032*Math.sin(seed));
    g.translate(-size*.5,-size*.71);
    rect(1,2,size,size*1.416,'#05222394');
    if(!single&&(seed%3===2||seed%5===0))flyer(g,size,1.414*size,seed);
    else notice(g,size,1.414*size,seed);
    if(!single)circle(size*.5,1.8,1.1,'#b4b7aa');
    g.restore();
  }
}
// Original monochrome studies for the three framed prints in the 2/F lobby.
function landscape({g,h,rect,circle},view){
  rect(0,0,600,h,'#eeeae0');
  circle([181,387,267][view],h*.26,36,'#605e58');
  g.lineWidth=1.8;
  for(let layer=0;layer<4;layer++){
    const ridge=x=>h*(.35+.154*layer+.067*Math.cos(.016*x+view+layer*4)
      +.042*Math.sin(x*.042+layer)+.009*Math.cos(x*.18));
    g.beginPath();g.moveTo(0,h);
    for(let x=0;x<=600;x+=2)g.lineTo(x,ridge(x));
    g.lineTo(600,h);g.closePath();
    g.fillStyle=['#c5c1b9','#969590','#646965','#383e3b'][layer];g.fill();
    g.strokeStyle='#f5f1e5';
    for(let j=0;j<4;j++){
      g.beginPath();
      for(let x=0;x<=600;x+=2)g.lineTo(x,ridge(x-j*3)+j*5);
      g.stroke();
    }
  }
}
export function towerPrint(style,kit){
  if(style==='lawColumn'){
    const {g,h,rect,label}=kit;
    rect(0,0,600,h,'#155541');
    g.save();g.translate(293,h*.463);g.rotate(-.631);
    label('HKU',-228,-101,194,'#eeeadd',450,459);
    label('LAW',-228,93,194,'#eeeadd',450,459);
    g.restore();
  }
  else if(style==='podiumPins')bulletin(kit,1);
  else if(/^podiumPrint[0-2]$/.test(style))landscape(kit,Number(style.at(-1)));
  else if(style==='jockeyDirectory')liftDirectory(kit);
  else if(style==='lawHistory'||style==='lawDisplay')lawExhibition(kit,style==='lawDisplay');
  else if(/^jockeyBoard[0-2]$/.test(style))bulletin(kit,Number(style.at(-1)));
  else return false;
  return true;
}

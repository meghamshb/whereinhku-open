// Original small graphics on the public side of Upper University Street.
// Keep temporary ticket numbers, prices, adverts and opening hours off the signs.
// Original drawings for the glass sidelights and daylight behind the
// windows. The foliage is reflected light. It adds no walkable exterior.
function emblem(g,x,y,w){
  g.save();g.translate(x,y);g.scale(w/60,w/60);
  g.lineWidth=2.5;g.strokeStyle='#fffbf5';g.lineCap='round';
  g.stroke(new Path2D('M0 -38V37 M-20 -36 Q-5 -26 22 -25 M-22 -25 Q4 -26 20 -36 M-23 34 Q-13 21 17 12 M23 34 Q13 21 -17 12 M-24 -4H24 M-20 -13H20 M-18 6H18 M-12 -17V8 M12 -17V8'));
  g.beginPath();g.ellipse(0,-4,24,21,0,0,Math.PI*2);g.stroke();g.restore();
}

function outlook(g,h,rect,circle){
  const sky=g.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,'#c6d5d8');sky.addColorStop(.57,'#f5f6ef');sky.addColorStop(1,'#b2b8b0');
  rect(0,0,600,h,sky);
  const random=sequence(6457);
  for(let i=0;i<11;i++){
    const x=i*58-22+10*random(),top=h*(.22+.28*random());
    rect(x,top,52,h-top,'#d9ddd7');
    rect(x,top,13,h-top,'#ccd4d2');
    for(let y=top+12;y<h;y+=17)rect(x+18,y,29,6,'#bcc9c924');
  }
  // The canopy breaks up the highlights in the upper third of the glass.
  g.beginPath();g.moveTo(150,h);g.quadraticCurveTo(174,97,295,-31);
  g.moveTo(186,159);g.quadraticCurveTo(146,83,-3,35);
  g.moveTo(467,h);g.quadraticCurveTo(523,189,612,120);
  g.strokeStyle='#95937c9c';g.lineWidth=11;g.stroke();
  const tones=['#64825b76','#e3e493c2','#c1c77c94','#99ae7e94','#e2c39597','#9aac839f'];
  for(let i=0;i<70;i++){
    const x=random()*650-25,y=(.31+Math.cos(.019*x)*.19)*h*random();
    for(let j=0;j<30;j++){
      const r=random()*46,k=random()*6.283;
      circle(x+r*Math.cos(k),y+r*Math.sin(k),1.5+random()*6,tones[j%tones.length]);
    }
  }
  rect(0,.78*h,600,.22*h,'#e0e1da9c');
  rect(0,.78*h,600,4,'#888f90ab');
  const glare=g.createRadialGradient(376,121,8,386,133,260);
  glare.addColorStop(0,'#fff7ded6');glare.addColorStop(1,'#e7ece800');
  rect(0,0,600,h,glare);
}
function sequence(seed){
  return ()=>{seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296};
}

// Build the food print as ink layers at final texture resolution. A fixed
// scatter gives the same artwork in walkthroughs and print exports.
function riceBowl(g,circle,x,y,r,red){
  const rand=sequence(red?47:6482);
  g.save();g.translate(x,y);g.scale(r/220,r/220);
  function glaze(px,py,size,stops){
    const m=g.createRadialGradient(px-size*.32,py-size*.43,0,px,py,size);
    stops.forEach((c,i)=>m.addColorStop(i/(stops.length-1),c));
    return m;
  }
  g.scale(1,.81);
  circle(12,35,222,'#370e0c67');
  circle(0,16,221,glaze(0,12,221,['#927055','#1e1817','#121319']));
  circle(0,0,221,glaze(0,0,221,['#231c19','#252021','#6c554f']));
  circle(0,2,214,'#1e1612');
  circle(0,4,202,glaze(0,4,202,red?['#ffc160','#ce4414','#a8270b','#911f04']:['#fff7b0','#fab43d','#e38410','#a34c11']));
  g.beginPath();g.arc(0,4,201,0,Math.PI*2);g.clip();
  g.lineCap='round';
  for(let i=0;i<110;i++){
    const a=rand()*6.283,d=rand()*162;
    g.save();g.translate(d*Math.cos(a),d*Math.sin(a));g.rotate(1.7*rand()+a);
    g.beginPath();g.moveTo(-87,9);g.bezierCurveTo(-57,-33-34*rand(),-17,46,-3,9);
    g.bezierCurveTo(10,-21,66,16,67,44*rand());
    g.strokeStyle='#7b280a7e';g.lineWidth=6.7;g.stroke();
    g.translate(-.5,-1.6);g.lineWidth=4.4;g.strokeStyle=i%4?'#ffe5a9c7':'#fff4cea6';g.stroke();
    g.restore();
  }
  circle(0,0,201,red?'#a313095e':'#ed91243a');
  for(let i=0;i<421;i++){
    const a=rand()*6.283,d=201*Math.sqrt(rand()),u=d*Math.cos(a),v=4+d*Math.sin(a),k=1.3+rand()**4*7;
    circle(u,v,k,red?'#e5471266':'#fc9b1866');
    circle(u-k*.41,v-k*.57,k*.223,'#fff8bdaf');
  }
  for(let j=0;j<9;j++){
    const a=j*.551+.42,u=143*Math.cos(a),v=134*Math.sin(a),b=28+rand()*20;
    g.save();g.translate(u,v);g.rotate(a);g.scale(.91,1.22);
    const puff=j%3===1;
    circle(3,4,b+3,'#7c280a86');
    circle(0,0,b,glaze(0,0,b,puff?['#ffea95','#e8842b','#894719']:['#fcdeb2','#c48a61','#703b24']));
    for(let k=0;k<64;k++){
      const t=rand()*6.28,r=rand()*b;
      circle(r*Math.cos(t),r*Math.sin(t),1+rand()*3,k%2?'#8b40174e':'#ffe9bf70');
    }
    g.restore();
  }
  for(let i=0;i<208;i++){
    const a=rand()*6.283,d=rand()*108;
    g.save();g.translate(13+d*Math.cos(a),14+d*Math.sin(a));g.rotate(a+i);
    g.fillStyle='#5729138a';g.fillRect(-4,-1,10,15);
    g.fillStyle=['#92a722','#618527','#475e17','#fff7ba','#b0270a','#899729'][i%6];
    g.fillRect(-4,-4,8+rand()*6,7+rand()*7);
    g.fillStyle='#fff7bdac';g.fillRect(-4,-4,8,1.5);g.restore();
  }
  g.restore();
}

function ricePrint(style,{g,h,circle,rect,label}){
  const red=style!=='ricePoster',wide=style==='riceMural';
  const ink=g.createLinearGradient(0,0,510,h);
  ink.addColorStop(0,'#710d0a');ink.addColorStop(.26,'#df3821');ink.addColorStop(.92,'#991218');
  rect(0,0,600,h,ink);
  for(let k=0;k<80;k++){
    g.save();g.translate(300,h*.53);g.rotate(k*.07854);
    g.fillStyle='#ffda8e0d';g.beginPath();g.moveTo(0,0);g.lineTo(668,14);g.lineTo(668,29);g.fill();g.restore();
  }
  const cream='#fff1cb';
  g.strokeStyle='#f9c885';g.lineWidth=3;g.strokeRect(9,9,582,h-18);
  if(wide){
    riceBowl(g,circle,329,h*.532,149,true);
    g.save();g.translate(25,h*.261);g.rotate(-.061);
    label('譚仔',0,0,49,cream,810,148);
    label('三哥',42,51,49,cream,810,146);
    label('TAMJAI',14,101,22,cream,670,162);
    label('SAMGOR',14,125,22,cream,670,162);g.restore();
    label('米',523,h*.368,67,cream,710,65,'center');
    label('線',523,h*.633,67,cream,710,65,'center');
  }else{
    label('譚仔三哥米線',300,h*.109,red?49:67,cream,745,507,'center');
    label('TAMJAI   SAMGOR',300,h*.196,red?22:34,cream,650,391,'center');
    riceBowl(g,circle,299,h*.579,red?205:268,red);
    label('米  線',300,h*.895,red?32:41,cream,632,207,'center');
  }
  g.save();
  const x=wide?471:496,y=wide?h*.257:h*.363;
  g.translate(x,y);g.rotate(-.58);
  for(const i of [-7,7]){
    const stick=g.createLinearGradient(-129,0,175,0);
    stick.addColorStop(0,'#edc58a');stick.addColorStop(.44,'#a75824');stick.addColorStop(1,'#ffda9c');
    g.strokeStyle=stick;g.lineWidth=5;g.beginPath();g.moveTo(-125,i*.45);g.lineTo(177,i);g.stroke();
  }
  g.restore();
}

export function crossingArt(style,{g,h,rect,circle,label}){
  const white='#fff8ee',wine='#a31e1d',paper='#fff2d3',coal='#1c1d1d';
  const mid=(s,x,y,px,ink,w,weight=680)=>label(s,x,y,px,ink,weight,w,'center');
  function line(path,ink,px){
    g.strokeStyle=ink;g.lineWidth=px;g.lineCap='round';g.lineJoin='round';
    g.stroke(new Path2D(path));
  }
  if(style==='bankHeader'){
    rect(0,0,600,h,'#faf9f7');
    const red=g.createLinearGradient(0,0,590,0);
    red.addColorStop(0,'#c11124');red.addColorStop(.54,'#b60b1c');red.addColorStop(1,'#ae0e20');
    g.beginPath();g.roundRect(0,0,601,h,[0,0,0,16]);g.fillStyle=red;g.fill();
    emblem(g,38,h*.51,h*.58);
    mid('BEA',119,h*.526,h*.609,white,121,415);
    mid('東亞銀行',299,h*.521,h*.577,white,211,510);
  }else if(style==='bankLight'){
    rect(0,0,600,h,'#2c1b29');
    g.shadowColor='#d6edff';g.shadowBlur=6;
    emblem(g,300,h*.51,377);
  }else if(style==='canopyLight'){
    outlook(g,h,rect,circle);
  }else if(style==='riceHeader'){
    rect(0,0,600,h,'#161619');
    g.save();
    g.shadowBlur=4;g.shadowColor='#fff0d3';
    // A bowl and two chopsticks mark the noodle shop.
    line('M12 58 Q38 68 68 58 Q64 82 41 83 Q20 83 12 58 Z M25 87 L56 87',white,4);
    line('M25 45 L63 12 M31 48 L71 22','#fdd7ac',3);
    line('M14 55 Q24 34 32 46 T66 55 M12 53 L67 53','#f65334',4);
    g.font='900 75px "PingFang HK","Microsoft JhengHei",sans-serif';
    g.textAlign='center';g.textBaseline='middle';
    g.translate(83,h*.525);g.transform(1,0,-.103,1,0,0);
    g.strokeStyle='#fffbf0';g.lineJoin='round';g.lineWidth=4.7;
    g.strokeText('譚仔三哥',143,0,290);
    g.fillStyle='#ec3925';g.fillText('譚仔三哥',143,0,290);
    g.restore();
    circle(409,h*.506,31,white);circle(409,h*.506,27,coal);
    mid('米',409,h*.393,23,white,22);mid('線',409,h*.619,23,white,22);
    mid('TAMJAI',520,h*.344,37,'#fffefe',139,800);
    mid('SAMGOR',520,h*.704,34,'#fffefe',140,810);
  }else if(style==='wcWest'||style==='wcEast'){
    rect(0,0,600,h,'#b1b2aa');
    for(const [x,ink,dress] of [[184,'#1a537d',false],[398,'#ab373b',true]]){
      circle(x,h*.283,26,ink);
      g.fillStyle=ink;g.beginPath();g.roundRect(x-33,h*.377,66,h*.231,15);g.fill();
      for(const s of [-1,1]){
        rect(x+s*19-10,h*.577,20,h*.221,ink);
        line('M'+(x+s*22)+' '+h*.403+' l'+s*29+' '+h*.155,ink,14);
      }
      if(dress)g.fill(new Path2D('M365 150 L430 150 L454 240 L343 240 Z'));
    }
    g.save();g.translate(style==='wcWest'?61:539,54);
    g.rotate(style==='wcWest'?Math.PI/2:-Math.PI/2);
    circle(0,0,38,coal);line('M-17 9 L0 -10 L17 9',white,8);g.restore();
  }else if(style==='riceQueue'){
    rect(0,0,600,h,'#f8f5ed');rect(0,0,600,h*.18,wine);
    mid('譚仔三哥',300,h*.091,72,white,447);
    mid('取票',300,h*.407,129,coal,410);
    mid('QUEUE',300,h*.575,66,wine,414);
    for(const x of [185,300,415])circle(x,h*.81,13,'#9d5242');
  }else if(['ricePoster','riceMural','riceSquare'].includes(style)){
    ricePrint(style,{g,h,circle,rect,label});
  }else if(style==='riceBoard'||style==='riceCard'){
    rect(0,0,600,h,'#9f151c');
    mid('譚仔三哥米線',300,h*.103,53,paper,504,860);
    mid('TAMJAI   SAMGOR',300,h*.199,26,white,381);
    const cols=style==='riceBoard'?3:4,w=512/cols;
    for(let i=0;i<cols;i++){
      const x=44+w*i;
      rect(x,h*.287,w-8,h*.627,'#ffeccc');
      mid(['米線','小食','湯底','飲品'][i],x+w*.47,h*.384,35,wine,w-13);
      for(let j=0;j<3;j++){
        const y=h*(.532+j*.138);
        circle(x+29,y,18,'#342124');circle(x+29,y,15,['#de9836','#b74418','#afba4c'][j]);
        for(let k=0;k<3;k++)rect(x+57,y-10+k*8,(w-78)*(1-.117*k),3,'#6a3932');
      }
    }
  }else return false;
  return true;
}

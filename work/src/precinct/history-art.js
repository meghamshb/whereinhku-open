// New line drawings for the History Gallery. The panels use the themes
// and chronology of the exhibits, without embedding archival photographs.
const jade='#103d33',paper='#f4f1e9',brass='#ecc985';

function title(g,s,x,y,px,colour,width,align='left'){
  g.font='bold '+px+'px Georgia, "Times New Roman", serif';
  g.textBaseline='middle';g.textAlign=align;g.fillStyle=colour;
  g.fillText(s,x,y,width);
}

function elevation({g,rect,circle},x,y,w,c){
  // Main Building, as a small two-tone architectural plate.
  g.save();g.translate(x,y);g.scale(w/600,w/600);
  g.strokeStyle=c;g.lineWidth=1.55;
  function line(...points){
    g.beginPath();
    for(const [u,v] of points)g.lineTo(u,v);
    g.stroke();
  }
  function row(u,y,count,spacing,height){
    for(let i=0;i<count;i++){
      const x=u+(i+.5)*spacing,r=spacing*.325;
      g.beginPath();g.moveTo(x-r,y);g.arc(x,y-height+r,r,Math.PI,0);
      g.lineTo(x+r,y);g.closePath();g.stroke();
      line([x,y],[x,y-height],[x,y-height+r],[x+r,y-height+r],[x-r,y-height+r]);
      line([x-r,y-.46*height],[x+r,y-.46*height]);
      rect(x-r-1,y+.65,2*r+2,1.4,c);
    }
  }
  for(const a of [6,372]){
    g.strokeRect(a,-111,222,109);
    line([a,-111],[a+23,-133],[a+199,-133],[a+222,-111]);
    for(const z of [-117,-106,-54,-50,-8])rect(a-5,z,232,2,c);
    for(const z of [-60,-14])row(a+6,z,8,26,37);
    for(const u of [a+2,a+208]){
      g.strokeRect(u,-145,12,27);rect(u-1,-147,14,3,c);
    }
  }
  for(const centre of [98,502]){
    g.strokeRect(centre-32,-145,64,142);
    for(const z of [-64,-13])row(centre-28,z,2,28,38);
    circle(centre,-126,6,c);
    line([centre-34,-147],[centre,-167],[centre+34,-147],[centre-34,-147]);
  }
  for(const z of [-8,-5,-2,-120,-124])rect(221,z,158,2,c);
  for(const x of [232,247,272,322,347,362]){
    g.strokeRect(x,-110,6,101);rect(x-3,-116,12,6,c);rect(x-2,-16,10,7,c);
  }
  line([219,-125],[300,-159],[381,-125],[219,-125]);
  line([236,-129],[300,-154],[364,-129],[236,-129]);
  g.strokeRect(261,-201,78,25);row(262,-178,4,19,19);
  g.beginPath();g.ellipse(300,-203,40,34,0,Math.PI,2*Math.PI);g.stroke();
  for(let k=0;k<3;k++)rect(257,-206+k*16,86,2.35,c);
  for(const dx of [-28,-13,13,28])line([300+dx,-204],[300+dx*.82,-224],[300,-237]);
  rect(290,-243,20,6,c);rect(299,-259,2,16,c);circle(300,-261,3.26,c);
  line([261,-175],[253,-146],[300,-163],[347,-146],[339,-175]);
  circle(300,-139,5,c);
  row(281,-14,1,38,63);rect(0,-1,600,1,c);
  g.restore();
}

function circular(style,kit){
  const {g,h,rect,label}=kit;
  if(style==='hkuColumn'){
    const grad=g.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#488dad');grad.addColorStop(.48,'#193654');grad.addColorStop(1,'#0b2133');
    rect(0,0,600,h,grad);
    for(let i=-1;i<=1;i++){
      const x=155+i*278;
      elevation(kit,x,h*.795,292,'#6d9aae');
      label('S A P I E N T I A   E T   V I R T U S',x+144,h*.22,6.2,'#dff4ee',500,177,'center');
      title(g,'明 德 格 物',x+144,h*.62,32,'#f7f5dc',224,'center');
      rect(x+42,h*.72,203,.65,'#e2ebde');
      title(g,'THE UNIVERSITY OF HONG KONG',x+144,h*.865,8.1,'#ecf5fa',151,'center');
    }
    for(let j=0;j<h;j+=1.42)rect(0,j,600,.23,'rgba(10,13,45,.3)');
    return;
  }
  // An open-weave screen lit in a band below the rail. Keep the scrim
  // translucent on both faces, so the column remains visible in motion.
  const cool=style==='hkuVeil0';
  const tint=cool?'#d0e6ee':'#f1e6c9',line=cool?'#45778b':'#9c896e';
  g.globalAlpha=.26;rect(0,0,600,h,'#939088');
  g.globalAlpha=.58;rect(0,h*.195,600,h*.707,tint);
  g.globalAlpha=.42;
  const k=cool?-.105:.075;
  g.save();g.translate(300,h*.871);g.transform(1,k,0,1,0,0);
  elevation(kit,-244,0,482,line);
  g.restore();
  g.globalAlpha=.73;
  title(g,cool?'1912':'1909',cool?34:567,h*.35,36,line,95,cool?'left':'right');
  label(cool?'MAIN BUILDING':'CAMPUS DRAWINGS',cool?34:567,h*.428,9,line,580,104,cool?'left':'right');
  g.globalAlpha=.36;
  for(let i=0;i<600;i+=2.5)rect(i,0,.37,h,'#b7bdba');
}

function tower({g,rect},x,y,w,h,tint){
  rect(x,y,w,h,tint);
  rect(x+w*.09,y,w*.64,h,'#e4e1d6');
  for(let j=0;j<11;j++)rect(x+w*.13,y+h*(.092+.077*j),w*.55,h*.044,tint);
  drawing(g,[[x+w*.73,y],[x+w*.95,y+h*.224],[x+w*.95,y+h],[x+w*.73,y+h]],'#cdc1aa');
  for(let j=0;j<7;j++)rect(x+w*.74,y+h*(.313+j*.088),w*.184,h*.059,tint);
  rect(x,y+h*.9,w,h*.1,'#56614a');
}

function historyPanel(style,kit){
  const {g,h,rect,label,circle}=kit;
  const founding=style==='hkuOrigins';
  rect(0,0,600,h,paper);
  if(founding){
    title(g,'1909 – 1912',33,h*.109,48,jade,452);
    elevation(kit,33,h*.483,531,'#806b4d');
    rect(27,h*.539,548,28,jade);
    label('THE UNIVERSITY OF HONG KONG',46,h*.539+14,15,paper,640,475);
    for(const [i,[year,name]] of [['1909','Architectural drawings'],['1911','The founding of HKU'],['1912','University Anthem']].entries()){
      const y=h*(.666+.113*i);
      title(g,year,42,y,31,jade,116);
      title(g,name,177,y,26,'#473830',387);
      rect(41,y+27,514,1,'#c9ba9c');
    }
    return;
  }
  g.shadowColor='#473b3067';g.shadowBlur=1.7;g.shadowOffsetX=-1.8;g.shadowOffsetY=2.25;
  title(g,'1950 – 1980s',30,h*.123,29,jade,284);
  g.shadowColor='transparent';
  const years=['1984','1983','1982','1981','1980','1970s','1960s','1950s'];
  for(let j=0;j<years.length;j++){
    const x=14+j*72,y=h*(.277+.043*(j%2));
    title(g,years[j],x+3,y,11,jade,57);
    circle(x-1,y,1.72,jade);rect(x-1.4,y,.86,h*.517-y,'#b9b8ab');
    tower(kit,x+7,y+12,43,h*.487-y-12,['#736565','#774d40','#616962','#464e5f'][j%4]);
    if(j%2)elevation(kit,x+4,h*.784,59,'#80664f');
    else tower(kit,x+13,h*.634,41,h*.146,'#826b5f');
  }
  rect(0,h*.515,600,h*.081,jade);
  title(g,'HKU COMES OF AGE',236,h*.555,12,paper,237,'center');
  rect(351,h*.553,177,.8,'#dcc594');
  g.globalAlpha=.57;
  for(let i=0;i<5;i++)elevation(kit,i*118,h*.982,118,'#ac825a');
}

function ofAge(kit){
  const {g,h,rect,label,circle}=kit;
  rect(0,0,600,h,jade);
  g.save();g.translate(45,h*.974);g.rotate(-Math.PI/2);
  title(g,'HKU COMES OF AGE',0,0,52,brass,h*.932);g.restore();
  for(const [i,[year,name]] of [
    ['1989','K. K. Leung Building'],['1985','Stanley Ho Sports Centre'],['1985','Campus development'],
    ['1987','Medicine centenary'],['1986','Kadoorie Agricultural Research Centre'],['1986','University buildings']
  ].entries()){
    const x=119+i%3*155,y=i<3?h*(.135+.043*(i%2)):h*.672;
    title(g,year,x,y,24,brass,117);
    label(name,x,y+27,12,paper,525,137);
    circle(x-12,y,3.5,brass);rect(x-13,y,1.32,h*.264,'#8e9f83');
    if(i===1){
      rect(x,y+51,133,91,'#919f76');
      g.beginPath();g.ellipse(x+66,y+96,56,33,0,0,Math.PI*2);
      g.lineWidth=10;g.strokeStyle='#c27042';g.stroke();
      rect(x+29,y+76,73,39,'#7f9955');
    }else if(i===3||i===4)elevation(kit,x,y+134,135,'#ead8ae');
    else tower(kit,x+3,y+47,115,(i<3?h*.503-y-53:h*.182),['#4f6673','#996858','#766255'][i%3]);
  }
  rect(89,h*.521,511,h*.066,brass);
  title(g,'1989',117,h*.555,18,jade,94);
  rect(216,h*.552,359,1.8,jade);
}

function drawing(g,pts,color){
  g.fillStyle=color;g.beginPath();
  for(const [x,y] of pts)g.lineTo(x,y);
  g.closePath();g.fill();
}
function wallArt(style,kit){
  const {g,h,label,rect,circle}=kit;
  if(style==='hkuLamp'){
    const light=g.createRadialGradient(123,54,16,123,54,308);
    light.addColorStop(0,'#3d494a');light.addColorStop(1,'#122327');
    rect(0,0,600,h,light);
    rect(72,77,5,h-113,brass);rect(66,h-52,16,43,brass);
    const lantern=[[50,42],[97,42],[86,87],[62,87]];
    drawing(g,lantern,'#f8e2b9');drawing(g,[[44,42],[74,22],[106,42]],brass);
    rect(73,43,2,47,jade);circle(74,19,4,brass);
    rect(107,57,196,48,paper);
    label('HONG KONG',205,72,17,jade,640,166,'center');
    label('UNIVERSITY',205,91,17,jade,640,166,'center');
    rect(144,105,122,21,paper);label('香港大學',205,116,15,jade,670,100,'center');
    elevation(kit,208,h-19,363,'#8e825c');
    return;
  }
  // Two close studies of academic robes, in place of the archive portraits.
  const a=style==='hkuRobe0',cloth=a?'#23202b':'#27192f',trim=a?'#d19537':'#eae7d6';
  const greys=g.createLinearGradient(0,0,560,h);
  greys.addColorStop(0,a?'#8e5941':'#9a8270');greys.addColorStop(1,'#2c2017');
  rect(0,0,600,h,greys);
  g.translate(60,-113);g.rotate(.132);
  drawing(g,[[-74,337],[49,207],[320,148],[539,258],[725,833],[14,1020]],cloth);
  drawing(g,[[74,204],[263,151],[355,161],[179,440]],paper);
  drawing(g,[[92,189],[154,108],[229,170],[332,107],[357,160],[226,251]],cloth);
  drawing(g,[[87,157],[221,385],[357,141],[411,206],[207,622],[31,206]],a?'#bf361c':'#684c7e');
  for(let i=0;i<2;i++){
    const t=i*28;
    drawing(g,[[412+t,213],[454+t,229],[224+t*.45,689],[217+t*.34,991],[192+t*.4,991],[203+t*.41,680]],trim);
  }
  for(let j=0;j<5;j++){
    const y=332+j*87;
    drawing(g,[[450,y],[583+14*j,y+21],[587+14*j,y+53],[439,y+44]],trim);
    for(let i=0;i<9;i++)circle(460+14*i,y+17+i*1.2,4.5,cloth);
    circle(136,y+43,9,'#e5d2a1');
  }
  drawing(g,[[161,93],[65,48],[261,1],[396,63],[316,104],[234,127]],cloth);
  rect(108,45,3,86,brass);rect(101,123,18,21,brass);
}
function courtGlass(style,kit){
  const {g,rect,label,h}=kit;
  if(style==='hkuCourt'){
    rect(0,0,600,h,'#113c32');
    drawing(g,[[376,0],[600,0],[600,h*.99],[264,h]],'#15352e');
    drawing(g,[[0,0],[73,0],[369,h],[0,h]],'#1f4137');
    // The line breaks leave room for the silver vertical joint.
    title(g,'Libraries',348,h*.093,28,paper,182,'center');
    label('THE UNIVERSITY OF HONG KONG',350,h*.168,9,paper,550,191,'center');
    for(const [s,y,size] of [['The University of',.446,54],['Hong    Kong',.537,54],
      ['香 港 大 學     校 史 館',.623,26],['History    Gallery',.719,54]]){
      g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fffaee';
      g.font='400 '+size+'px Georgia,"Times New Roman",serif';
      g.fillText(s,222,h*y,389);
    }
    drawing(g,[[548,h],[600,h*.73],[600,h]],'#ac8c60');
  }else{
    const tint=g.createLinearGradient(0,0,0,h);
    tint.addColorStop(0,'#e7ddd0');tint.addColorStop(.55,'#dfc9b4');tint.addColorStop(1,'#8c6a55');
    rect(0,0,600,h,tint);
    g.save();g.translate(71,h*.293);g.rotate(-.035);
    for(let i=0;i<3;i++){
      const x=169*i;
      rect(x,17,115,67,'#c6a48c');
      drawing(g,[[x-6,17],[x+28,-9],[x+102,-9],[x+132,17]],'#ad8e7b');
      for(let j=0;j<8;j++)rect(x+8+13*j,23,8,23,'#92766a');
    }
    g.restore();
    drawing(g,[[0,h*.53],[88,h*.54],[151,h*.39],[396,h*.51],[537,h*.43],[600,h*.49],[600,h],[0,h]],'#b59580');
    elevation(kit,-627,h*.969,1567,'#6b5145');
    elevation(kit,-836,h*1.01,1986,'#efdbc7');
  }
}

export function historyArt(style,kit){
  if(!style.startsWith('hku'))return false;
  const {g,h,rect,label}=kit;
  if(style==='hkuSepia'||style==='hkuCourt')courtGlass(style,kit);
  else if(style==='hkuColumn'||style.startsWith('hkuVeil'))circular(style,kit);
  else if(style==='hkuTimeline'||style==='hkuOrigins')historyPanel(style,kit);
  else if(style==='hkuLamp'||style.startsWith('hkuRobe'))wallArt(style,kit);
  else if(style==='hkuMaquette'){
    rect(0,0,600,h,'#183d33');
    elevation(kit,135,h-18,330,'#ddcda1');
    title(g,'HKU',68,h-72,22,brass,84,'center');
    title(g,'1912',532,h-72,19,brass,84,'center');
  }
  else if(style==='hkuCampus'){
    for(let i=0;i<3;i++){
      elevation(kit,16+i*204,h-26,157,['#97b6ad','#bdcfb8','#c1a466'][i]);
      title(g,['Main Building','East Gate','Centennial Campus'][i],18+i*204,h-14,10,paper,176);
    }
  }
  else if(style==='hkuWar'||style==='hkuFounding'){
    const war=style==='hkuWar';
    rect(0,0,600,h,jade);rect(24,26,546,229,'#29534a');
    elevation(kit,59,236,452,'#cec4a4');
    title(g,war?'1940s':'1911',36,329,48,brass,217);
    label(war?'Re-opening':'The University of Hong Kong',39,381,27,paper,600,516);
    rect(39,424,485,3,brass);
    label(war?'香港大學復課':'香港大學創校',39,465,23,'#cad1be',500,510);
  }
  else if(style==='hkuAge')ofAge(kit);
  else if(style==='hkuFoundingTitle'){
    rect(0,0,600,h,jade);
    g.save();g.translate(304,h*.956);g.rotate(-Math.PI/2);
    title(g,'THE FOUNDING',0,0,366,brass,h*.897);
    g.restore();
  }else return false;
  return true;
}

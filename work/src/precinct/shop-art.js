// Small, original motifs for the illuminated panels and menu screens.
// Current operators, without prices, dated offers or commercial illustration.
export function shopArt(style,{g,h,rect,circle,label}){
  const cream='#fff6e6',gold='#f5bb5e',red='#b03d23',black='#231e1b';
  function path(coords,colour,width){
    g.beginPath();
    for(const [i,[x,y]] of coords.entries())i?g.lineTo(x,y):g.moveTo(x,y);
    if(width){g.lineCap='round';g.strokeStyle=colour;g.lineWidth=width;g.stroke()}
    else{g.fillStyle=colour;g.closePath();g.fill()}
  }
  if(style==='bijasTable'||style==='bijasPost'||style==='bijasWall'){
    // Illustrations for the printed dining cards. Do not infer prices,
    // offers or a service timetable from older photographs.
    const wide=style==='bijasWall',wood='#784225',leaf='#355634';
    rect(0,0,600,h,wide?'#efa932':style==='bijasPost'?'#bfd1b9':'#fff9ea');
    const x=wide?448:300,y=h*(wide?.497:.561),r=wide?111:172;
    circle(x,y,r,wide?'#fff2cd':'#eac778');
    g.save();g.translate(x,y);g.scale(r/104,r/104);
    for(let i=0;i<6;i++){
      g.rotate(1.047);
      g.fillStyle=['#213f27','#a1a641','#739d56'][i%3];
      g.beginPath();g.moveTo(-4,2);g.quadraticCurveTo(-48,-40,3,-84);
      g.quadraticCurveTo(41,-44,-4,2);g.fill();
      path([[0,1],[-3,-50]],'#f3dea3',2);
    }
    circle(0,0,21,'#f6e6ba');circle(-3,-4,14,'#b04a22');
    g.restore();
    const tx=wide?37:300,align=wide?'left':'center';
    label('一 念 素 食',tx,h*(wide?.33:.117),wide?53:61,leaf,600,536,align);
    label('Bijas',tx,h*(wide?.541:.222),wide?46:54,wood,600,536,align);
    label('VEGETARIAN',tx,h*(wide?.758:.906),wide?22:26,wood,540,475,align);
  }else if(style==='aquaTile'){
    let seed=818;
    const shades=['#b5d0c0','#87aea1','#d4e4d3','#9caea0','#87bec0','#bdd7c9','#576669','#87a297','#4e7c74'];
    rect(0,0,600,h,'#e2e6dc');
    for(let y=0;y<h;y+=6)for(let x=0;x<600;x+=6){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      rect(x,y,5.55,5.65,shades[seed%shades.length]);
      rect(x,y+.23,4.12,.51,'rgba(255,255,255,.36)');
    }
  }else if(style==='teaMark'){
    g.shadowColor='#ffd984';g.shadowBlur=9;
    circle(300,h*.285,102,cream);
    path([[231,h*.396],[235,h*.238],[355,h*.188],[348,h*.282],[382,h*.337],[346,h*.389],[316,h*.429]],'#c13d1b');
    path([[248,h*.388],[214,h*.346],[294,h*.221],[341,h*.285],[380,h*.338],[356,h*.336],[343,h*.387],[298,h*.412]],cream);
    label('台 台 • 果 腹',300,h*.584,77,cream,730,536,'center');
    label('TAI TAI FOODTOPIA',300,h*.711,39,cream,750,506,'center');
  }else if(style==='riceMark'){
    rect(0,0,600,h,'#fffdf4');
    path([[52,111],[534,335]],black,12);
    path([[68,101],[529,303]],black,9);
    path([[93,288],[527,113]],black,15);
    rect(80,326,444,201,'#fffdf4');
    label('우리집',99,378,99,black,730,281);
    rect(402,322,105,105,'#bb3024');
    label('我家',455,352,32,cream,600,83,'center');
    label('韓食店',455,393,27,cream,600,84,'center');
    label('OORI HANSIK',300,497,46,black,780,478,'center');
  }else if(style==='teaCard'){
    // Freestanding handwritten drinks card, separate from the G.01 menu.
    rect(0,0,600,h,'#fff6de');
    g.save();g.translate(19,28);g.rotate(-.047);
    label('台 台 • 果 腹',234,35,32,'#ac5128',770,312,'center');
    label('來 一 杯 好 茶',25,123,67,'#3e2f26',580,521);
    path([[19,182],[127,171],[347,198],[521,176]],'#bf7557',6);
    for(const [i,t] of ['烏龍鮮奶茶','茉莉綠茶','台灣紅茶'].entries()){
      const y=258+95*i;
      circle(53,y,14,['#97644b','#758943','#da642b'][i]);
      label(t,96,y,49,'#47362d',520,352);
      path([[94,y+42],[452,y+41]],'#baad9a',2.4);
    }
    g.restore();
    for(let i=0;i<4;i++){
      const x=71+141*i,y=h-67;
      rect(x+21,y-168,8,105,'#6d4e3a');
      path([[x-42,y-126],[x+44,y-126],[x+34,y],[x-32,y]],['#d8ab67','#b86b3d','#b9c183','#e0a246'][i]);
      rect(x-45,y-136,93,11,'#523e2d');circle(x,y-77,15,cream);
      for(let j=0;j<6;j++)circle(x-21+j*8,y-13-10*(j%2),6,'#583722');
    }
  }else if(style==='cafeMap'){
    // Draw the imprint as a continuous branch with veins and berry pairs.
    const paper=g.createLinearGradient(0,0,526,h);
    paper.addColorStop(0,'#a9b89b');paper.addColorStop(.54,'#8eab94');paper.addColorStop(1,'#809e8c');
    rect(0,0,600,h,paper);
    function leaf(x,y,r,a,ink){
      g.save();g.translate(x,y);g.rotate(a);g.scale(r,r);
      g.strokeStyle=ink;g.lineWidth=2;
      g.beginPath();g.moveTo(0,0);
      g.bezierCurveTo(-53,-68,-62,-123,8,-219);
      g.bezierCurveTo(66,-133,61,-47,0,0);g.stroke();
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(13,-62,8,-219);g.stroke();
      for(let i=0;i<10;i++){
        const s=29+16*i,k=Math.sin(Math.PI*s/225);
        for(const sign of [-1,1]){
          g.beginPath();g.moveTo(7,-s+15);
          g.quadraticCurveTo(6+23*sign*k,-s+6,5+42*sign*k,-s-21);g.stroke();
        }
      }
      g.restore();
    }
    for(let j=0;j<3;j++){
      const ink=['#759581','#638b76','#abc1a1'][j];
      g.save();g.translate([86,513,234][j],[157,812,h][j]);g.rotate([1.947,-1.392,.4][j]);
      g.strokeStyle=ink;g.lineWidth=5;
      g.beginPath();g.moveTo(-350,67);g.bezierCurveTo(-125,0,136,-12,351,61);g.stroke();
      for(let i=0;i<7;i++){
        const x=87*(i-3),y=10+x*x*.00054;
        leaf(x,y,.88+.126*(i%4),x*.0011+(i%2?.66:-.54),ink);
        leaf(x,y,.66+.137*(i%3),Math.PI-.54+x*.0014,ink);
        for(let a=0;a<4;a++){
          const u=x+(a%2)*24,v=y+Math.floor(a*.5)*28-7;
          g.lineWidth=2.4;g.beginPath();g.ellipse(u,v,13,16,.35,0,Math.PI*2);g.stroke();
          g.beginPath();g.moveTo(u-4,v+8);g.bezierCurveTo(u-7,v-3,u+10,v,u+2,v-13);g.stroke();
        }
      }
      g.restore();
    }
    // Illuminated roundel with a custom twin-leaf and cup emblem.
    const y=h*.312;
    g.save();g.shadowBlur=25;g.shadowOffsetY=12;g.shadowColor='#254132';
    circle(300,y,130,'#1d3833');g.shadowOffsetY=0;g.shadowBlur=18;g.shadowColor='#afffd0';
    circle(300,y,123,'#00754b');g.restore();
    circle(300,y,113,'#fff9e9');circle(300,y,109,'#006447');
    g.save();g.translate(300,y);g.strokeStyle=cream;g.lineWidth=7;
    g.beginPath();g.arc(39,6,18,-Math.PI*.7,Math.PI*.51);g.stroke();
    g.beginPath();g.moveTo(-43,-6);g.quadraticCurveTo(-39,47,0,47);
    g.quadraticCurveTo(39,47,43,-6);g.closePath();g.fillStyle=cream;g.fill();
    path([[-48,52],[48,52]],cream,6);
    for(const sign of [-1,1]){
      for(let i=0;i<3;i++)leaf(1*sign,-12,.201+i*.025,sign*(.37+i*.442),cream);
      for(let j=0;j<10;j++){
        g.save();g.rotate(sign*(.35+j*.255));g.beginPath();g.ellipse(0,85,4.7,11,sign*.62,0,Math.PI*2);
        g.fill();g.restore();
      }
    }
    circle(0,84,7,cream);circle(0,-84,7,cream);g.restore();
  }else if(style==='nook'){
    // Original travel, coffee and study motifs. Preserve the contrast
    // between the cyan centre, yellow sweep and warm outer panels.
    const blue='#58c2d7',navy='#243347',orange='#ee712e',tomato='#dc3924',yellow='#f7be36';
    g.save();g.scale(1,h/272);
    rect(0,0,600,272,blue);rect(0,0,201,272,orange);
    rect(0,0,86,272,'#187c8a');rect(13,34,162,193,tomato);
    rect(94,111,182,161,yellow);rect(480,0,120,272,tomato);
    circle(81,137,48,navy);circle(81,137,43,'#ffae24');
    for(let i=0;i<22;i++){
      const x=14+23*i%192,y=19+35*i%229;
      path([[x,y],[x+17,y+4],[x+12,y+13],[x+1,y+11],[x,y]],navy,2.1);
    }
    path([[188,0],[260,0],[243,22],[219,23],[242,53],[215,80],[183,66],[158,23]],orange);
    path([[153,220],[203,120],[240,142],[191,238]],tomato);
    path([[239,0],[289,0],[278,36],[241,51],[231,38],[254,21]],navy);
    path([[314,35],[392,22],[351,63],[345,40]],cream);
    path([[314,35],[392,22],[351,63],[345,40],[314,35]],navy,2.4);
    path([[345,40],[392,22]],navy,1.7);
    g.save();g.setLineDash([3,5]);path([[345,44],[322,52],[297,49],[283,31]],navy,1.5);g.restore();
    g.save();g.translate(370,135);
    g.beginPath();g.moveTo(-103,-10);g.quadraticCurveTo(0,-43,104,-10);
    g.lineTo(97,24);g.quadraticCurveTo(-5,-8,-100,24);g.closePath();g.fillStyle=yellow;g.fill();
    g.strokeStyle=navy;g.lineWidth=2;g.stroke();
    for(const [s,y,scale,c] of [['TAKE A BREAK',-52,18,yellow],['TODAY',-7,20,tomato]]){
      [...s].forEach((l,i)=>{
        const x=(i-(s.length-1)/2)*scale*.677;
        g.save();g.translate(x,y+x*x*.0021);g.rotate(x*.0041);label(l,0,0,scale,c,840,scale,'center');g.restore();
      });
    }
    g.restore();
    path([[224,267],[281,196],[394,188],[452,234],[415,272]],'#895331');
    path([[324,183],[367,188],[362,220],[316,214],[324,183]],navy);
    path([[316,214],[362,220],[394,238],[347,237]],'#ebe5d9');
    path([[319,220],[363,225],[379,234],[344,230]],navy);
    circle(299,236,19,navy);circle(299,236,16,cream);circle(299,236,12,'#6a3a25');
    for(let j=0;j<4;j++){
      const x=411+(j*17)%43,y=166+j*13;
      path([[x-12,y-5],[x,y],[x+9,y-6],[x,y+6],[x-12,y-5]],navy);
    }
    path([[488,16],[552,41],[545,76],[581,106],[554,130],[512,91],[486,135],[451,103]],orange);
    rect(477,117,58,101,navy);circle(506,151,22,yellow);
    for(let j=0;j<29;j++)circle(475+j*69%123,224+j*11%43,8,j%2?orange:yellow);
    g.restore();
  }else if(style==='vendMark'){
    rect(0,0,600,h,'#faf7ed');
    const navy='#222e4a';
    for(const side of [0,1]){
      g.save();g.translate(300,side?h:0);g.rotate(side?Math.PI:0);
      circle(85,27,248,'#e8e1d5');
      for(const [x,y,a,c] of [[-222,65,.23,'#248da0'],[81,111,-.17,navy]]){
        g.save();g.translate(x,y);g.rotate(a);
        for(const s of [-1,1]){
          rect(s*62-35,-141,71,226,c);rect(s*62-28,83,57,34,cream);
          circle(s*62,142,32,'#93402d');rect(s*62-32,114,64,32,'#93402d');
        }
        rect(-133,-23,250,82,'#f8bf21');rect(-133,-21,250,12,red);
        g.restore();
      }
      g.restore();
    }
    label('VENDING',300,h*.423,76,black,810,481,'center');
    label('NOOK',300,h*.484,77,black,800,365,'center');
    label('SIP N’ SNACK',300,h*.55,33,black,560,390,'center');
  }else if(style==='cupGlow'){
    rect(0,0,600,h,'#ebdfd6');
    for(let i=0;i<14;i++){rect(i*50,0,2,h,'#b8a899');rect(0,i*50,600,2,'#b8a899')}
    g.shadowColor='#ff9500';g.shadowBlur=13;
    for(const s of [-1,1]){
      g.save();g.translate(300+s*91,137);g.rotate(s*.032);
      const rim=[[-47,-52],[47,-52],[42,55],[-42,55],[-47,-52]];
      for(const [c,w] of [['#f8a62a',14],['#ffffac',6]]){
        path(rim,c,w);path([[-54,-57],[53,-57]],c,w);path([[-35,-62],[-14,-83],[14,-83],[35,-62]],c,w);
        path([[0,-82],[s*11,-103],[s*29,-104]],c,w);
        path([[s*34,-5],[s*61,-4],[s*92,-21],[s*145,11],[s*153,56],[s*104,55],[s*34,23],[s*39,7]],'#ffffd2',w*.75);
      }
      g.restore();
    }
    g.shadowBlur=0;
    label('taitai.teaology',300,h*.816,41,red,735,439,'center');
  }else if(/^taiMenu[01]$/.test(style)){
    // Titles and layout of the fitted displays. Leave out changing offers.
    const second=style.endsWith('1'),navy='#233242';
    rect(0,0,600,h,'#f7f6ef');
    label(second?'TAIWANESE DELICACIES':'BREAKFAST',15,26,28,navy,840,375);
    label(second?'台式美食':'精選早餐',second?388:212,26,22,'#a3392b',760,173);
    rect(16,46,561,2,'#d9cfc2');
    for(let i=0;i<8;i++){
      const x=21+287*(i%2),y=67+46*(i>>1);
      circle(x+9,y,9,'#bd432d');label(String(i+1),x+9,y,12,cream,760,15,'center');
      rect(x+26,y-4,77+37*(i%3),8,navy);
      rect(x+26,y+10,115+19*(i%4),4,'#7b8483');
      rect(x+217,y-2,16,5,'#9f6b53');
    }
    rect(0,h-56,600,56,second?'#e2c09b':'#b84827');
    for(let i=0;i<5;i++){
      const x=97+105*i;
      circle(x,h-36,34,'#f6ecd9');circle(x,h-36,28,'#e1b975');
      for(let k=0;k<27;k++)circle(x+Math.sin(k*13+i)*k*.86,h-36+Math.cos(k*13+i)*k*.86,4,[red,'#718d38',gold,'#945630'][(k+i)%4]);
    }
  }else if(style==='teaDrinks'){
    rect(0,0,600,h,'#fffaf1');
    label('TEA COLLECTION',30,32,27,'#a93714',760);
    rect(30,56,538,3,'#ef8254');
    for(let j=0;j<4;j++){
      const x=j*136+92,y=h*.551;
      path([[x-37,y-54],[x+39,y-54],[x+31,y+58],[x-27,y+58]],['#dba86b','#ecae3c','#90b94a','#d88a64'][j]);
      for(let k=0;k<14;k++)circle(x-22+(k%5)*11,y+22+Math.floor(k/5)*11,4,black);
      rect(x-44,y-62,85,8,'#bda67c');rect(x-11,y-86,8,22,red);
      for(let k=0;k<3;k++)rect(x-43,h*.817+k*12,84-k*9,4,black);
    }
  }else return false;
  return true;
}

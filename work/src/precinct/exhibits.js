// Original drawings for the podium displays. Print a consistent pictogram,
// caption, and key on every board, including those seen in angled reflections.
export function exhibit(style,{g,h,rect,circle,label}){
  const ink='#19363d',paper='#f8f5ed',green='#006c56';
  function line(points,color,width,fill=false){
    g.beginPath();g.moveTo(...points[0]);
    for(const p of points.slice(1))g.lineTo(...p);
    if(fill){g.closePath();g.fillStyle=color;g.fill()}
    else{g.strokeStyle=color;g.lineWidth=width;g.stroke()}
  }
  if(style==='yuet'){
    const grad=g.createLinearGradient(0,0,545,h);
    grad.addColorStop(0,'#081f2c');grad.addColorStop(1,'#1e4148');
    rect(0,0,600,h,grad);
    for(let j=0;j<24;j++)line([[236+j*17,h*1.4],[456+j*14,-h*.25]],'#b8d9ea20',1.7);
    rect(35,30,78,4,'#deb66b');
    label('CHONG YUET MING CULTURAL CENTRE',35,56,16,'#b9d9c6',550);
    label('Yuet Ming Auditorium',35,h*.48,46,'#f3efe9',650);
    label('月  明  劇  院',35,h*.68,32,'#efcc97',530);
    label('5/F     ↑',556,h*.81,32,paper,500,154,'right');
    rect(0,h-17,600,17,'#83b1b6');
  }else if(style==='wingBadge'||style==='wingBadge2'){
    // The two wings have different colours behind the entrance glass.
    const second=style==='wingBadge2',dark='#2b292b';
    rect(0,0,600,h,'#f5f4f1');
    circle(77,h*.155,24,second?'#90569c':'#518e46');
    for(let i=0;i<3;i++){
      const x=23+i*19,y=h*.438;
      line([[x,y],[x+26,y-h*.142],[x+46,y-h*.142],[x+19,y]],
        (second?['#8f629f','#633375','#492959']:['#4d883f','#256834','#18452f'])[i],1,true);
    }
    label('Tam Wing Fan',133,h*.195,h*.189,dark,730,422);
    label(second?'Innovation Wing Two':'Innovation Wing',133,h*.428,h*.195,dark,730,447);
    for(const f of [.594,.953])rect(24,h*f,551,2.6,dark);
    label('FACULTY OF ENGINEERING',300,h*.768,h*.145,dark,440,538,'center');
  }else if(style==='wingHistory'){
    // Varied illustrated plates in the rhythm of the HOC exhibition.
    // The display has its own artwork, not prints from the HKU archive.
    const panels=['#414c52','#607e8e','#48879a','#dae4da','#d4d5cb','#65979e','#737770'];
    const names=['Main Building','University Street','The harbour','Centennial Campus','Structures','Laboratories','Innovation Wing'];
    const gradient=g.createLinearGradient(0,0,0,h);
    gradient.addColorStop(0,'#686762');gradient.addColorStop(.38,'#a5adb0');gradient.addColorStop(1,'#496d7b');
    rect(0,0,600,h,gradient);
    function plate(x,y,w,award){
      g.save();g.translate(x,y);g.scale(w/100,w/100);
      const warm=award===0||award===2;
      const blue=warm?'#444441':'#2e424b',stone=warm?'#bc9676':'#a1a095',ivory=warm?'#dacdb1':'#dce5df';
      const sky=g.createLinearGradient(0,0,97,66);
      sky.addColorStop(0,warm?'#e1d9bf':'#f3eee1');sky.addColorStop(1,warm?'#887e6f':'#7195a4');
      rect(0,0,100,64,sky);
      g.beginPath();g.rect(0,0,100,64);g.clip();
      if(award===0){
        // Arched arcade, clock and finial of the Main Building.
        rect(0,22,100,39,stone);
        for(let i=0;i<13;i++){
          const u=i*8;
          rect(u,29,4.8,9,blue);circle(u+2.4,47,3.2,blue);rect(u-.8,47,6.4,11,blue);
        }
        for(const a of [22,25,40,42,58])rect(0,a,100,1.41,ivory);
        for(let i=0;i<4;i++)rect(35+9*i,25,3.1,34,ivory);
        circle(50,14,9,blue);rect(42,14,16,14,stone);rect(41,14,18,1,ivory);
        rect(49.5,0,1,8,blue);circle(50,19,4,ivory);
        line([[48,17],[50,19],[53,19]],blue,.65);
        line([[30,27],[50,17],[70,27]],ivory,3.4);
      }else if(award===1||award===5){
        const van=award===1?36:68;
        rect(0,0,100,25,blue);rect(0,47,100,17,stone);
        for(let i=0;i<6;i++){
          const t=(i+1)**2/36;
          for(const edge of [0,100]){
            const x=van+(edge-van)*t;
            rect(x-5*t,23-22*t,10*t,24+42*t,ivory);
            line([[x,23-22*t],[van,34]],blue,.72);
          }
          rect(0,23-22*t,100,2.1*t,ivory);
        }
        for(const edge of [12,93])line([[edge,66],[van,37]],blue,.72);
        if(award===5)for(let i=0;i<5;i++){
          rect(19*i,43,18,14,blue);rect(19*i+1,44,16,4,'#59a9bc');
        }
      }else{
        // Different cutouts of the Hong Kong waterfront and campus skyline.
        line([[0,36],[16,25],[29,29],[53,20],[86,32],[100,30],[100,64],[0,64]],'#566761',1,true);
        rect(0,53,100,13,'#779392');
        for(let j=0;j<15;j++){
          const x=j*7,height=8+32*Math.sin(j*7.52+award)**2;
          const c=[stone,ivory,'#7d8889','#89999c'][j%4];
          rect(x,53-height,7,height,c);rect(x+5.5,53-height,1.5,height,blue);
          for(let y=51;y>54-height;y-=3)rect(x+1,y,4,.95,'#35424cb6');
        }
        if(award===4){
          line([[-4,48],[26,21],[52,45],[79,21],[102,48]],ivory,3.2);
          for(const x of [26,79])rect(x-1.5,17,3,45,blue);
          rect(0,47,100,4,blue);
        }
        if(award===6){
          rect(16,14,68,43,'#253941');rect(22,22,54,26,'#a6bec2');
          rect(25,25,36,3,blue);rect(25,31,26,3,blue);rect(25,37,45,3,blue);
          circle(70,33,6,'#438862');
        }
      }
      g.restore();
    }
    panels.forEach((bg,i)=>{
      const x=i*86,top=[139,94,81,85,89,106,166][i];
      const light=i===3||i===4,c=light?'#434843':'#f5ede0';
      rect(x,top,86,h-top,bg);
      rect(x,top,86,4,c);
      label(names[i],x+4,top+14,7.5,c,690,79);
      plate(x+3,top+24,80,i);
      for(let k=0;k<12;k++)rect(x+5,top+83+k*3.7,[67,75,78,64,71,63,75,71,77,69,61,35][k],1.26,c+'bf');
      const v=top+139;
      plate(x+3,v,80,(i+4)%7);
      plate(x+3,v+54,39,(i+3)%7);
      plate(x+44,v+54,39,(i+5)%7);
      for(let j=0;j<13&&v+88+j*3.4<h-12;j++)
        rect(x+4,v+88+j*3.4,58+16*Math.cos(3.91*j),1.14,c+'cd');
    });
    rect(256,7,330,67,'#eee9dd');
    label('Faculty of Engineering',268,29,23,ink,650,302);
    label('THE UNIVERSITY OF HONG KONG',270,55,11.8,ink,550,301);
    rect(0,h-6,600,6,'#304553');
  }else if(style==='wingFilm'){
    // Four translucent printed panels. Keep the sightline into the room
    // through the middle. The opening exhibition title is date-specific.
    for(const [k,color] of ['#ecc932','#2ba2b8','#85b227','#622870'].entries()){
      const grad=g.createLinearGradient(0,0,0,h*.51);
      grad.addColorStop(0,color+'d9');grad.addColorStop(.52,color+'62');grad.addColorStop(1,color+'00');
      rect(150*k,0,150,h*.515,grad);
      g.save();g.beginPath();g.rect(k*150,0,150,h*.37);g.clip();
      g.translate(75+150*k,h*.134);g.rotate(-.48);
      for(let i=0;i<4;i++){
        g.strokeStyle='#ffffff36';g.lineWidth=1.6+i*.23;
        g.beginPath();g.ellipse(0,0,39+11*i,26+5*i,.23*i,-1.83,2.33+i*.49);g.stroke();
      }
      g.restore();
    }
    label('RESEARCH EXHIBITION',25,h*.601,h*.058,'#f4f2e7dc',760,429);
    label('TECHNOLOGIES',22,h*.738,h*.193,'#f7f6ece6',880,498);
    label('AND INNOVATIONS',22,h*.908,h*.191,'#f7f6ece6',880,557);
  }else if(style==='museumBanner'){
    rect(0,0,600,h,'#efebdf');
    for(const [i,word] of ['Stephen Hui','Geological','Museum'].entries())
      label(word,297,h*(.079+i*.123),h*.12,'#423933',770,536,'center');
    for(const [k,color] of ['#485767','#a87841','#728f82'].entries()){
      const y=h*(.403+.154*k);
      rect(13,y,574,h*.141,color);
      for(let i=0;i<11;i++){
        const x=22+51*i;
        line([[x,y+h*.123],[x+19,y+h*(.006+.067*Math.sin(i*4.76+k)**2)],[x+42,y+h*.127]],'#eae6d478',3);
      }
    }
    label('許士芬地質博物館',300,h*.934,h*.061,ink,560,512,'center');
  }else if(style==='atlas'||style==='wingMap'){
    const board=style==='wingMap';
    rect(0,0,600,h,board?'#e1d6cb':'#efe9d8');
    if(board){
      label('MAIN CAMPUS    本部校園',19,h*.095,h*.071,'#564455',650,342);
      rect(17,h*.175,380,1.3,'#947a76');
    }else{
      rect(0,0,600,h*.148,ink);
      label('HKU',19,h*.077,h*.085,paper,760,136);
      label('MAIN CAMPUS    •    本部校園',576,h*.077,h*.054,paper,560,361,'right');
    }
    // The diagram uses the same local survey axes as the pedestrian graph.
    // It covers the east-west strip of teaching buildings and the library.
    const locate=([x,n])=>[(board?21:37)+(x+101)*(board?1.201:1.71),h*(.455-n*.00453)];
    const buildings=[
      [-93,-3,-66,-38,'HW'],[11,-23,56,-48,'HOC'],[-7,-54,25,-79,'JL'],
      [45,-54,90,-79,'RRS'],[90,-54,119,-79,'RHT'],[119,-54,153,-79,'RMS'],
      [158,-57,200,-79,'MW'],[139,-31,208,-47,'CYM'],[86,36,125,-10,'KB'],
      [7,46,70,2,'LIB']
    ];
    const names=['Haking Wong','Hui Oi Chow Science','James Hsioung Lee Science',
      'Run Run Shaw','Rayson Huang Theatre','Runme Shaw','Meng Wah',
      'Chong Yuet Ming','Knowles','Main Library'];
    for(const [i,[west,north,east,south,id]] of buildings.entries()){
      const [x,y]=locate([west,north]),[u,v]=locate([east,south]);
      const color=board?['#daae46','#a04941','#818e78','#405c89'][i%4]:
        id==='RHT'?'#983c30':id==='LIB'?green:'#637c72';
      rect(x+1,y+1,u-x-2,v-y-2,color);
      label(id,(x+u)/2,(v+y)/2,Math.min(17,h*.057),paper,670,u-x-5,'center');
      if(board){
        const t=(.04+.092*i)*h;
        rect(410,t,181,h*.085,'#f5eae3');
        rect(410,t,31,h*.085,color);
        label(id,425,t+h*.043,h*.042,paper,720,25,'center');
        label(names[i],446,t+h*.043,h*.045,ink,540,139);
      }
    }
    const path=[[-71.42,13.7],[-71.45,-2.16],[-59.93,-14.61],[-59.9,-36.49],[8.24,-36.49],[8.05,-50.53],[31.6,-50.91],[115.77,-50.96],[153,-51.18],[153,-41]];
    line(path.map(locate),ink,3.1);
    line([[8.24,-36.49],[6,-17.46],[.1,-9],[.1,24.82],[7,26.47]].map(locate),ink,3.1);
    for(const [x,y] of [path[0],path[4],path[5],path[7],path[9]].map(locate)){
      circle(x,y,4.4,paper);circle(x,y,2.8,ink);
    }
    label('A2',board?56:86,h*.333,17,ink,780,45,'center');
    label('Lily Pond',board?268:393,h*.597,13,ink,680,67,'center');
    if(board){
      const [e,n]=locate([61.589,-48.516]);
      for(const [x,y] of [[e,n],[27,h*.915]]){
        circle(x,y,6.6,'#fff');circle(x,y,4.3,'#bb382c');
      }
      label('You are here    你在此',39,h*.917,h*.052,ink,590,153);
      label('Shaw Podium    邵逸夫平台',395,h*.917,h*.052,ink,640,175,'right');
    }else label('University Street     •     Shaw Podium',23,h*.917,Math.min(29,h*.057),ink,640,552);
  }else if(style.startsWith('research')){
    const i=+style.at(-1);
    const [name,zh,field,bg,fg,accent]=[
      ['Geology','地質學','EARTH SCIENCES','#eee6cc','#26483f','#be6323'],
      ['The Universe','宇宙','PHYSICS','#151e37','#dfedff','#86b6ea'],
      ['Liquid Matter','流體','CHEMISTRY','#105348','#fff1db','#eca553'],
      ['Language','語言','ARTS','#ae3923','#ffeccf','#f5ba53'],
      ['Botany','植物學','BIOLOGICAL SCIENCES','#cbd7a6','#143b34','#658753'],
      ['Making','創造','ENGINEERING','#f7db99','#343633','#cb5839']
    ][i];
    rect(0,0,600,h,bg);
    const em=Math.min(1,h/680);
    label('HKU',29,h*.057,37*em,fg,760,114);
    label(field,568,h*.063,19*em,fg,630,323,'right');
    rect(31,h*.111,538,2,fg);
    label(name,27,h*.209,67*em,fg,720,539);
    label(zh,34,h*.296,29*em,fg,500,512);
    g.save();g.beginPath();g.rect(29,h*.348,542,h*.431);g.clip();
    g.translate(305,h*.553);g.scale(1,h/640);
    if(i===0||i===3){
      for(let k=0;k<30;k++){
        const f=Array.from({length:101},(_,j)=>[-295+j*6.1,k*9.5-143+48*Math.cos(.095*j+k*.011)+26*Math.sin(.211*j+.04*k)]);
        line(f,k%10<5?accent:fg,k%10===0?7:3);
      }
    }else if(i===1||i===5){
      for(let r=0;r<13;r++){
        g.rotate(.141);g.strokeStyle=r%3?fg:accent;g.lineWidth=1.65;
        g.beginPath();g.ellipse(0,0,261-r*3,61,0,0,Math.PI*2);g.stroke();
        circle(219,28+(r%4)*3,4+r%6,accent);
      }
      circle(0,0,46,fg);
    }else{
      for(let k=0;k<17;k++)for(let t=0;t<11;t++){
        const f=Math.sin(t*.838+k*.362);
        circle(-251+32*k,-129+t*27,2+(f+1)*5.5,f<.7?fg:accent);
      }
    }
    g.restore();
    rect(31,h*.822,538,2,fg);
    label('THE UNIVERSITY OF HONG KONG',31,h*.889,21*em,fg,610,464);
    label('香港大學',31,h*.947,18*em,fg,550);
    label(String(i+1).padStart(2,'0'),566,h*.909,53*em,accent,710,94,'right');
  }else if(style==='bank'){
    rect(0,0,600,h,'#fff');
    for(let j=0;j<2;j++){
      const y=j*h*.5;
      rect(0,y,600,h*.32,j?'#ab141a':'#d51b22');
      label(j?'提款':'ATM',35,y+h*.165,h*.205,paper,580,383);
      label(j?'CASH':'自動櫃員機',562,y+h*.155,h*.081,paper,550,203,'right');
      rect(38,y+h*.377,279,4,'#665457');
      for(let k=0;k<3;k++)rect(386+56*k,y+h*.366,41,19,[ink,'#8f2b3b','#cf8835'][k]);
    }
  }else if(style==='sub'){
    rect(0,0,600,h,'#144c30');
    label('SUBWAY',22,h*.137,h*.133,'#ffe658',840,355);
    label('三文治',573,h*.134,h*.096,paper,680,156,'right');
    for(let i=0;i<3;i++){
      const x=19+192*i;rect(x,h*.268,181,h*.65,paper);
      g.save();g.translate(x+89,h*.558);g.rotate(-.32);
      for(const [j,c] of ['#a6622d','#e9ae54','#934830','#81a83e','#f6db7f','#b83216','#4e762f','#df9637','#edac4f'].entries()){
        g.fillStyle=c;g.beginPath();g.ellipse(0,(4-j)*6.4,75-j*1.1,j===8?21:12,0,0,Math.PI*2);g.fill();
      }
      for(let n=0;n<11;n++)circle(-51+n*10,-21+8*Math.cos(n*3.98),2,'#fff1ae');
      g.restore();
      label(['ORIGINAL','TOASTED','VEGGIE'][i],x+89,h*.817,h*.071,ink,710,151,'center');
    }
  }else if(style.startsWith('drink')){
    const [bg,fg,tag]=[
      ['#9d171d','#ffede4','COLA'],['#f39812','#fffedd','Citrus'],['#344932','#ddcd9d','茶'],['#1e688b','#b9f2f9','Water'],['#f8ddc2','#8b3417','Coffee'],['#471a36','#ffd9eb','Berry']
    ][+style.at(-1)];
    rect(0,0,600,h,bg);rect(45,0,19,h,'#ffffff3c');rect(64,0,20,h,'#ffffff17');
    circle(300,h*.404,228,fg);circle(300,h*.404,205,bg);
    label(tag,300,h*.413,tag==='茶'?259:141,fg,770,439,'center');
    label('330 mL',299,h*.869,69,fg,600,410,'center');
  }else if(style==='news'){
    rect(0,0,600,h,paper);
    rect(0,0,600,h*.21,green);label('HKU',35,h*.106,97,paper,760,289);
    label('香港大學',564,h*.107,48,paper,600,246,'right');
    const k=Math.min(1,h/620);
    label('Student services',34,h*.3,54*k,green,720,541);
    label('學生服務',36,h*.42,43*k,ink,610);
    for(let i=0;i<9;i++)rect(36,h*(.511+i*.041),i%3===2?236:497,h*.01,i%3?'#858e83':ink);
  }else return false;
  return true;
}

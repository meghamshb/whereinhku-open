// Artwork fitted to the two photographed faces of the enamel street signs.
// The smaller cabinets use the same typography with local destinations.
const ink='#fffdf6';
const angles={'↑':0,'↗':1,'→':2,'↘':3,'↓':4,'↙':5,'←':6,'↖':7};
function chevron(g,x,y,r,turn){
  if(!(turn in angles))throw new Error('Unknown direction '+turn);
  g.save();
  g.translate(x,y);g.scale(r,r);g.rotate(angles[turn]*Math.PI/4);
  g.fillStyle='#29292d';g.beginPath();g.arc(0,0,1,0,Math.PI*2);g.fill();
  g.fillStyle=ink;g.beginPath();
  g.moveTo(-.63,.47);g.lineTo(-.62,.20);g.lineTo(0,-.63);
  g.lineTo(.62,.20);g.lineTo(.63,.47);g.lineTo(0,-.015);
  g.closePath();g.fill();g.restore();
}

// Use one cap height for adjacent rows. The English line is condensed
// on long destinations. The smaller Chinese line keeps square glyphs.
function label(g,x,y,width,size,s,right=false,weight=660,color=ink){
  g.save();
  g.fillStyle=color;g.textAlign=right?'right':'left';g.textBaseline='middle';
  g.font=weight+' '+size+'px "Helvetica Neue",Arial,"PingFang HK","Microsoft JhengHei",sans-serif';
  g.translate(x,y);
  const stretch=/[\u4e00-\u9fff]/u.test(s)?1:.88;
  g.scale(stretch,1);
  g.fillText(s,0,0,width/stretch);
  g.restore();
}
function linePair(g,x,y,w,size,english,chinese,right=false){
  label(g,x,y,w,size,english,right,710);
  label(g,x,y+size*.997,w,size*.788,chinese,right,520,'#f7f6f2');
}

function symbol(g,x,y,size,kind){
  g.save();g.translate(x,y);g.scale(size/24,size/24);
  g.lineWidth=1.6;g.lineJoin='round';g.lineCap='round';
  g.strokeStyle=g.fillStyle=ink;
  const draw=s=>g.stroke(new Path2D(s));
  if(kind==='station'){
    g.fillStyle='#a11f34';g.beginPath();g.arc(0,0,12,0,Math.PI*2);g.fill();
    draw('M0 -9V9 M-7 -7Q-7 0 0 0Q7 0 7 7 M7 -7Q7 0 0 0Q-7 0 -7 7');
  }else if(kind==='lift'){
    g.strokeRect(-10,-4,20,15);
    draw('M-5 -6V-12 M-8 -9L-5 -12L-2 -9 M5 -12V-6 M2 -9L5 -6L8 -9');
    for(const u of [-6,0,6]){
      g.fillRect(u-1,1,2,7);
      g.beginPath();g.arc(u,-1,1.27,0,Math.PI*2);g.fill();
    }
  }else if(kind==='escalator'){
    draw('M-10 -5H-5L6 6H10Q14 6 10 10H4L-7 -1H-10Q-14 -1 -10 -5Z M2 -1V-7');
    g.beginPath();g.arc(2,-10,1.8,0,Math.PI*2);g.fill();
  }else if(kind==='food'){
    draw('M-4 -10V10 M-7 -10V-4Q-7 -1 -4 -1Q-1 -1 -1 -4V-10 M6 10V-10Q2 -6 3 0H6');
  }
  g.restore();
}
export function streetHeader(g,h,title,variant){
  const surface=g.createLinearGradient(0,0,0,h);
  surface.addColorStop(0,'#d1cec9');surface.addColorStop(.74,'#c3c0bb');surface.addColorStop(1,'#adaea9');
  g.fillStyle=surface;g.fillRect(0,0,1000,h);
  const lines=title.split('\n'),pitch=h/lines.length;
  const podium=variant==='podium';
  if(podium){
    for(const x of [0,898]){
      g.fillStyle='#256447';g.fillRect(x,0,102,h);
      label(g,x+14,h*.5,79,47,'G/F');
    }
  }
  for(let i=0;i<lines.length;i++){
    g.fillStyle='#201f21';g.textAlign='center';g.textBaseline='middle';
    g.font='670 '+Math.min(43,pitch*.74)+'px "Helvetica Neue", Arial, "PingFang HK", "Microsoft JhengHei", sans-serif';
    g.fillText(lines[i],500,pitch*(i+.53),podium?771:923);
  }
}
function westGate(g,h,rows){
  chevron(g,62,h*.169,14,'↖');
  linePair(g,87,h*.121,312,19,...rows[0].slice(1));
  for(let j=1;j<rows.length;j++)linePair(g,87,(.241+j*.19)*h,469,13.77,...rows[j].slice(1));
  linePair(g,784,h*.119,236,18.3,'CENTENNIAL CAMPUS','百周年校園',true);
  linePair(g,905,h*.481,349,13.62,'LEE SHAU KEE LECTURE CENTRE / GRAND HALL & LECTURE HALL Ⅱ','李兆基會議中心 / 大會堂 及 講堂 Ⅱ',true);
  for(const [i,en,zh,turn] of [[0,'Upper','上','→'],[1,'Lower','下','↘']]){
    const y=(.116+i*.191)*h;
    linePair(g,793,y,120,10.61,'(via '+en+' University Street)','(經大學街'+zh+'層)');
    chevron(g,938,y+3.55,14,turn);
  }
  symbol(g,964,h*.126,18.6,'station');
  label(g,978,h*.138,19,13,'C1');
  symbol(g,965,h*.321,18,'escalator');
  symbol(g,986,h*.321,16,'food');
}
function upperStreet(g,h,rows){
  const right=[
    ['MAIN CAMPUS','本部校園'],
    ['CHOW YEI CHING BUILDING / COMPOSITE BUILDING / SIMON K.Y. LEE HALL','周亦卿樓 / 綜合大樓 / 李國賢堂'],
    ['WEST GATE / HAKING WONG BUILDING','西閘 / 黃克競樓'],
    ['MAIN LIBRARY / KADOORIE BIOLOGICAL SCIENCES / KNOWLES / K.K. LEUNG BUILDING','大學圖書館 / 嘉道理生物科學大樓 / 鈕魯詩樓 / 梁銶琚樓']
  ];
  for(const x of [62,938])chevron(g,x,h*.137,12.7,'↑');
  for(let i=0;i<rows.length;i++){
    linePair(g,88,h*(.083+i*.189),300,13.58,...rows[i].slice(1));
  }
  for(let i=0;i<right.length;i++){
    linePair(g,913,h*(.083+i*.189),493,13.58,...right[i],true);
  }
  symbol(g,980,h*.484,17,'station');
  symbol(g,955,h*.484,17,'lift');
}

export function science(g,h){
  g.fillStyle='#eeeae2';g.fillRect(0,0,1000,h);
  for(const [i,[zh,a,b]] of [['厲樹雄科學大樓','James Hsioung Lee','Science Building'],
                               ['許愛周科學樓','HUI OI CHOW','SCIENCE BUILDING']].entries()){
    const y=h*(.084+i*.424);
    g.fillStyle='#121213';g.fillRect(75,y,171,h*.351);
    g.fillStyle='#fafafa';g.beginPath();
    for(const [u,v] of [[86,.172],[123,.067],[123,.129],[246,.129],[246,.213],[123,.213],[123,.276]])g.lineTo(u,y+v*h);
    g.closePath();g.fill();
    g.fillStyle='#205497';g.fillRect(251,y,669,h*.351);
    for(const [j,text] of [zh,a,b].entries()){
      g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';
      g.font='650 '+(j===0?93:74)+'px Arial, "PingFang HK", "Microsoft JhengHei", sans-serif';
      g.fillText(text,585,y+(j*.103+.082)*h,599);
    }
  }
}

export function streetSign(g,h,{rows,variant}){
  const court=variant==='cwMain'||variant==='cwGate';
  const main=variant==='westGate'||variant==='chow',left=court?75:main?62:102;
  const library=variant==='library';
  const backdrop=g.createLinearGradient(0,0,0,h);
  const shades=library?['#aba7a9','#98969b']:variant==='chow'?['#635b59','#524b48']:['#817d7e','#777477'];
  backdrop.addColorStop(0,shades[0]);backdrop.addColorStop(1,shades[1]);
  g.fillStyle=backdrop;g.fillRect(0,0,1000,h);
  g.fillStyle=library?'#527964':'#244d3e';g.fillRect(0,0,left,h);g.fillRect(1000-left,0,left,h);
  g.fillStyle='#173b31';g.fillRect(0,h-2.3,1000,2.3);
  if(court){
    // Reflected pools just below the three recessed downlights.
    for(const u of [92,500,908]){
      const light=g.createRadialGradient(u,-h*.26,0,u,0,222);
      light.addColorStop(0,'#ffeeb74b');light.addColorStop(1,'#ffeeb700');
      g.fillStyle=light;g.fillRect(0,0,1000,h);
    }
    const toGate=variant==='cwGate',x=toGate?963:37,pitch=h*.187;
    symbol(g,x,h*.263,26,'station');
    label(g,x-23,h*.441,51,16,toGate?'C1':'A1 A2');
    symbol(g,x,h*.748,25,'lift');
    for(const [j,[turn,en,zh]] of rows.entries()){
      const right=j>=5,y=(j%5+.51)*pitch+.031*h;
      if(turn)chevron(g,right?924:76,y,12.4,turn);
      linePair(g,right?902:97,y-.251*pitch,389,pitch*.462,en.toUpperCase(),zh,right);
    }
    return;
  }
  if(variant==='law'||variant==='lawEast'){
    for(const x of [24,920])label(g,x,26,63,26,'G/F');
    for(const x of [51,950])symbol(g,x,h*.638,34,'lift');
    const size=Math.min(35,.389*h/rows.length);
    chevron(g,103,.353*h,22,'↑');
    for(const [i,[,en,zh]] of rows.entries()){
      const y=h*(i+.5)/rows.length;
      linePair(g,147,y-.48*size,692,size,en.toUpperCase(),zh);
    }
    return;
  }
  if(variant==='westGate'){westGate(g,h,rows);return}
  if(variant==='chow'){upperStreet(g,h,rows);return}
  const pitch=.89*h/rows.length;
  const size=Math.min(pitch*.464,library?20.3:28.5);
  const radius=Math.min(pitch*.412,22);
  if(library){
    symbol(g,26,.5*h,28,'station');
    symbol(g,62,.5*h,25,'lift');
  }
  rows.forEach(([direction,english,chinese],i)=>{
    const y=.054*h+(i+.5)*pitch;
    const right=direction==='→'||direction==='↘'||direction==='↗';
    if(i===0||direction!==rows[i-1][0])chevron(g,right?1000-left:left,y,radius,direction);
    linePair(g,right?855:145,y-size*.50,710,size,english.toUpperCase(),chinese,right);
  });
}

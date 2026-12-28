import {add,along,paint} from './batch.js';
import {joinery} from './leClassroom.js';
import {curtain} from './graduateShell.js';
import {diffuser} from './kkShell.js';
import {wallPanels} from './wallPanels.js';
import {theatreSpan} from './roomSection.js';
import {looseFurniture} from './looseFurniture.js';
import {musicFurniture} from './musicGear.js';
import {mirrorWall} from './practiceMirror.js';

const both=[-1,1],grey=0x868784,aluminium=0xb5b6b4,iron=0x272828,white=0xffffff;
const ivory=0xeeeadd;
// Group the paper colour and header bands seen in the photos without
// making up instructions or copying obsolete notices.
function sheet(part,x,y,z,w,h,band){
  part(x,y,z,w,h,.004,0xe7e4d9);
  part(x,y+.371*h,z+.004,w*.85,h*.081,.004,band);
  for(let j=0;j<4;j++)part(x,y+h*(.157-j*.14),z+.004,w*.75,.005,.003,0xa09d94);
}

function doorPanel(b,door,code,height){
  const {at,face,w}=door,n=face.map(a=>-a),part=joinery(b,at,n);
  const dark=code==='CY103',solid=code==='CY102'||code==='CY104';
  const paint=dark?0x3d3132:solid?0xccc5b5:code==='CY302'?0xe0d6b8:0x939398;
  const top=2.136;
  part(0,(height+top)/2,-.039,w+.008,height-top,.133,dark?0x812a34:ivory,'plaster');
  part(0,top/2,0,w+.016,top,.048,iron);
  part(0,top,.025,w+.104,.067,.129,grey,'metal');
  for(const side of both)part(w*.498*side,top/2,.025,.055,top,.125,grey,'metal');
  const leaves=w>1.28?both:[0];
  for(const i of leaves){
    const u=i*w*.246,span=w/leaves.length-.046;
    part(u,1.064,.031,span,2.069,.077,paint);
    part(u,2.024,.101,.269,.064,.063,aluminium,'metal');
    if(!solid){
      for(const [z,d,c,k] of [[.08,.317,0x55575d,'metal'],[.091,.28,aluminium,'brushed'],[.097,.252,0x414948,'glass']]){
        b.box(add(along(at,n,u),n,z),1.563,d,d,.012,c,k,n,Math.PI/4);
      }
    }
    if(code==='CY104'){
      part(0,1.406,.078,span-.159,.915,.024,grey,'metal');
      part(0,1.406,.094,span-.212,.858,.013,0x929591,'glass');
    }
    if(code==='CYG04'||dark){
      sheet(part,-.263,1.786,.078,.255,.162,0x527584);
      sheet(part,.259,1.803,.078,.211,.263,0x9e635b);
      sheet(part,.196,1.218,.078,.248,.156,0x55616e);
      sheet(part,-.09,1.158,.078,.244,.154,0x668891);
    }
    const x=i?i*.086:w*.362;
    b.post(add(along(at,n,x),n,.145),1.027,.248,.023,aluminium,'metal');
    for(const y of [.916,1.141])part(x,y,.105,.024,.023,.081,aluminium,'metal');
  }
}

// Flush ceiling cassettes in the small rooms, suspended fluorescent
// housings, conduits and return grilles in the rehearsal hall.
function louvre(b,x,z,y,suspended){
  const pos=[x,z];
  b.box(pos,y,1.206,.079,.593,0xd8d8d3,'metal');
  b.box(pos,y-.044,1.163,.016,.549,white,'lamp');
  b.box(pos,y-.063,1.176,.027,.011,0xe0dfd7,'metal');
  for(let j=-6;j<=6;j++)b.box([x+j*.095,z],y-.064,.009,.026,.562,0xf1efe9,'metal');
  if(!suspended)return;
  for(const s of both){
    b.post([x+s*.423,z],y+.284,.513,.009,iron,'metal');
    b.pipe([x+s*.42,y+.538,z],[x+s*.42,y+.538,z+.255],.021,grey,'metal');
  }
  b.pipe([x+.243,y+.039,z],[x+.336,y+.331,z+.084],.019,iron);
  b.pipe([x+.336,y+.331,z+.084],[x+.249,y+.519,z+.221],.019,iron);
}

function overhead(b,{venue:v,w,d,height:h}){
  const hall=v.amenity==='CY105';
  b.plate(v.outline,h,hall?0xe1ded3:0xfffcf5,hall?'plaster':'ceiling');
  if(hall){
    for(const x of [-4.5,4.5])b.box([x,d*.5],h-.158,.474,.318,d,ivory,'plaster');
    for(const z of [1.203,5.29,9.384,13.478])b.box([0,z],h-.134,w,.268,.363,ivory,'plaster');
    for(const x of [7.858,8.112,8.335]){
      b.pipe([x,h-.401,0],[x,h-.401,d],.088,aluminium,'metal');
      for(let z=1.2;z<d;z+=1.8)b.post([x,z],h-.198,.394,.016,grey,'metal');
    }
  }
  const nx=hall?6:Math.max(2,Math.round(w/2.61)),nz=hall?5:Math.max(2,Math.round(d/2.21));
  for(let i=0;i<nz;i++){
    const ideal=(i+.5)*d/nz;
    const z=hall?ideal:.6*(Math.floor(ideal/.6)+.5);
    const [x0,x1]=theatreSpan(v.outline,z+.292);
    if(hall)b.pipe([x0,h-.05,z+.241],[x1,h-.05,z+.241],.033,grey,'metal');
    for(let j=0;j<nx;j++){
      const centre=(j+.5)*w/nx-w*.5;
      const x=hall?centre:Math.round(centre/.6)*.6;
      if(x<x0+.621||x>x1-.621)continue;
      louvre(b,x,z,h-(hall?.552:.04),hall);
    }
    if(!hall&&i%2===0){
      const x=.6*(Math.floor((nx%2?w/(2*nx):0)/.6)+.5);
      diffuser(b,x,z,h);
    }
    if(!hall&&i%2===1){
      const x=w*.08;
      b.post([x,z-.45],h-.024,.043,.126,aluminium,'metal');
      b.post([x,z-.45],h-.059,.035,.093,ivory);
    }
  }
}

// The CEDARS 102 photograph shows rows of staggered foam peaks, not
// timber battens. A single small tile replaces 16 strips per panel.
function musicLining(b){
  const mat=b.material('musicFoam');
  mat.map=paint(32,32,(c,w,h)=>{
    const tile=c.createImageData(w,h);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const height=Math.sin(2*Math.PI*i/w)*Math.sin(2*Math.PI*j/h);
      const k=4*(j*w+i);
      tile.data.fill(183+71*height,k,k+3);
      tile.data[k+3]=255;
    }
    c.putImageData(tile,0,0);
  },true);
  mat.map.repeat.set(96,96); // 50 mm across per repeat on a 4.8 m UV square.
  mat.bumpMap=mat.map;
  mat.bumpScale=.006;
  mat.roughness=.988;
}

function panels(b,{venue:v,height:h}){
  const code=v.amenity;
  if(code==='CY102')musicLining(b);
  for(const {p,n,w,door,edge} of wallPanels(v)){
    if(door){doorPanel(b,door,code,h);continue}
    const part=joinery(b,p,n);
    const music=code==='CY102',band=code==='CY103';
    const foam=music&&edge!==0&&edge!==2;
    const drape=(code==='CY105'&&(edge===0||edge===3))||(code==='CY101'&&edge===0);
    const cabinet=code==='CY101'&&edge===1;
    const shade=drape?(code==='CY101'?0x49332e:0x153138):band?0x902435:foam?0x443e39:music?0xd9c9b9:cabinet?0xc7c2b9:0xf3eedf;
    part(0,h/2,-.068,w+.073,h,.139,shade,'plaster');
    if(band||music||cabinet){
      const columns=Math.max(1,Math.ceil(w/(cabinet?.85:1.214))),step=w/columns;
      for(let i=0;i<columns;i++){
        const u=(i+.5)*step-w/2;
        part(u,h/2,.017,step-.007,h-.012,.036,shade,foam?'musicFoam':band?'acoustic':'fibre');
        if(cabinet)part(u+(i%2?-.42:.42)*step,1.024,.053,.031,.032,.039,aluminium,'brushed');
        if(!band&&!foam)part(u-step/2,h/2,.032,.009,h,.014,0x837869);
      }
      if(cabinet)part(0,h-.573,.038,w,.014,.008,0x756f66);
    }
    part(0,.053,.037,w,.107,.053,band?0xb07c4d:iron,band?'oak':'metal');
    if(w>1.358){
      part(w*.267,.335,.049,.153,.081,.031,ivory);
      for(const s of both)part(w*.267+s*.036,.334,.067,.022,.021,.011,grey);
    }
  }
}

function projectorRoom(b,{w,d,height:h}){
  // A dark ceiling track crosses the floor band. Long return grilles
  // occupy the ceiling grid beside the screen in the CEDARS 302 view.
  b.box([-1.5,d/2],h-.027,.077,.053,d,0x4e4742,'metal');
  for(const z of [2.4,6]){
    b.box([3.9,z],h-.021,.57,.045,1.177,0x484846,'metal');
    for(let i=-6;i<=6;i++)b.box([3.9+i*.043,z],h-.05,.018,.032,1.173,aluminium,'metal');
  }
  // The cream band runs to the window, perpendicular to the screen.
  b.box([0,d*.5],.001,2.318,.002,d,0xf0dfc3,'vinyl');
  const n=[-1,0],part=joinery(b,[w/2,4.3],n);
  part(0,h-.127,.193,3.998,.148,.193,0xd8d6cc,'metal');
  part(0,1.718,.211,3.553,1.936,.027,iron);
  part(0,1.719,.234,3.474,1.865,.023,0xfafbfb,'labPaint');
  part(0,.746,.224,3.641,.032,.049,iron,'metal');
  const x=1.017;
  b.post([x,4.3],h-.141,.282,.062,0xa39f95,'metal');
  b.cushion([x,4.3],h-.34,.346,.132,.451,0xe5e2d7,'labPaint');
  b.pipe([x+.16,h-.346,4.395],[x+.208,h-.346,4.395],.078,iron,'metal');
  b.pipe([x+.206,h-.346,4.395],[x+.229,h-.346,4.395],.061,0x9ecad9,'glass');
  // Roller blinds and the separate narrow service opening on the left.
  for(const [a,c] of [[-6.34,2.079],[2.825,6.336]]){
    const cnt=Math.ceil((c-a)/1.79),span=(c-a)/cnt;
    for(let j=0;j<cnt;j++){
      const at=[a+(j+.5)*span,.066];
      b.box(at,1.641,span-.014,1.976,.063,0x99b2b8,'window');
      b.box([at[0],.108],1.715,span-.029,1.861,.035,0xbabec2,'fibre');
      b.box([at[0],.114],.76,span-.027,.022,.048,aluminium,'metal');
    }
    b.lighting.opening([a,.13],[c,.13]);
  }
  const service=joinery(b,[-w/2,2.633],[1,0]);
  service(0,1.066,.029,.88,2.132,.063,grey,'metal');
  service(0,1.047,.074,.773,2.051,.041,0x987362,'walnut');
  service(.27,1.084,.123,.146,.027,.061,aluminium,'metal');
  service(0,1.537,.099,.234,.145,.009,ivory);
}

function rehearsal(b,{w,d,height:h,venue:v}){
  const hall=v.amenity==='CY105',side=hall?1:-1;
  curtain(b,[-w/2,.12],[w/2,.12],.044,h-.125,hall?0x354447:0x745548);
  if(hall)curtain(b,[-w/2,d-.112],[-w/2,.13],.044,h-.125,0x334144);
  const width=d-.624,y=1.248;
  const place=[side*(w/2-.078),d/2];
  const part=joinery(b,place,[-side,0]);
  part(0,y,0,width+.078,2.256,.049,0x757578,'metal');
  mirrorWall(b.parent,[place[0]-side*.046,y,d/2],-side*Math.PI/2,[[0,width,2.162]]);
  const panels=Math.ceil(width/1.342);
  for(let i=1;i<panels;i++)part((i/panels-.5)*width,y,.051,.008,2.166,.012,grey,'metal');
  if(!hall)return;
  for(const z of [3.11,7.23,11.45]){
    for(const x of [-6.8,6.81]){
      b.box([x,z],h-.046,1.273,.086,.74,0x737777,'metal');
      for(let i=-6;i<=6;i++)b.box([x,z+i*.052],h-.113,1.245,.052,.017,ivory,'metal');
    }
  }
  const x=w/2-.345;
  for(const y of [.842,1.126])b.pipe([x,y,.48],[x,y,d-.48],.047,0xb98361,'walnut');
  for(let z=.638;z<d-.485;z+=1.573){
    b.post([x,z],.517,1.059,.039,aluminium,'brushed');
    b.post([x,z],.026,.047,.171,aluminium,'metal');
    b.pipe([x,.963,z],[w/2-.103,.963,z],.03,aluminium,'metal');
  }
}

function flex(b,points,colour=iron){
  for(let i=1;i<points.length;i++)b.pipe(points[i-1],points[i],.009,colour);
}

function musicRoom(b){
  const part=joinery(b,[0,0],[0,1]);
  for(const x of [-1.2,-.4,.4,1.2]){
    part(x,1.003,.067,.788,1.993,.052,0xc9bfaf,'fibre');
    part(x+.309,1.009,.116,.029,.184,.056,aluminium,'brushed');
  }
  sheet(part,-1.316,1.571,.101,.309,.193,0xa28256);
  sheet(part,.493,1.207,.101,.208,.297,0x466787);
  sheet(part,.493,1.512,.101,.235,.192,0x828587);
  sheet(part,1.396,1.586,.101,.205,.297,0x466787);
  const power=joinery(b,[2,.393],[-1,0]);
  power(.498,1.483,.054,.489,.619,.033,0x605c54,'fibre');
  sheet(power,.418,1.582,.075,.213,.295,0xa47466);
  for(const u of [-.14,0,.14]){
    power(u,1.424,.081,.022,2.302,.021,ivory);
    power(u,.263,.084,.116,.082,.056,ivory);
  }
  const coil=[[-1.804,.224,3.354],[-1.784,.044,3.482]];
  for(let i=0;i<=57;i++){
    const t=i*.33;
    coil.push([-1.656+Math.cos(t)*.13,.011+i*.0004,3.464+Math.sin(t)*.105]);
  }
  coil.push([-1.641,.139,3.117]);
  flex(b,coil,ivory);
  b.box([-1.876,3.354],.228,.132,.082,.105,ivory);
}

function bandRoom(b){
  // A second dark panel is visible behind the keyboard. Its destination
  // is unknown, so it is part of the interior, never a second route.
  const part=joinery(b,[3,2.523],[-1,0]);
  part(0,1.114,.054,1.142,2.236,.066,iron);
  part(0,1.062,.094,.987,2.116,.035,0x383334,'walnut');
  part(.388,1.07,.133,.106,.021,.044,aluminium,'metal');
  curtain(b,[-1.646,.115],[-1.118,.115],.031,2.565,0x555154);
  b.pipe([-2.303,2.304,5.398],[-2.303,2.304,5.452],.241,grey,'metal');
  b.pipe([-2.303,2.304,5.387],[-2.303,2.304,5.409],.211,ivory);
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    b.box([-2.303+.088*Math.sin(a),5.384],2.304+.088*Math.cos(a),.007,.013,.004,iron);
  }
  b.pipe([-2.303,2.304,5.38],[-2.258,2.326,5.38],.007,iron);
  b.pipe([-2.303,2.304,5.38],[-2.35,2.356,5.38],.005,iron);
  // The shield, floor leads and power strip are visible in the reverse
  // photograph taken from the drummer's seat.
  b.box([1.256,4.537],.021,.362,.041,.077,ivory,'labPaint');
  for(let j=0;j<4;j++)b.box([1.142+j*.08,4.537],.044,.035,.006,.027,grey);
  flex(b,[[1.428,.02,4.538],[1.53,.013,4.471],[1.697,.009,4.449],[1.906,.009,4.536],
    [2.205,.009,4.833],[2.446,.012,5.099],[2.73,.021,5.234],[2.898,.316,5.23]],ivory);
  flex(b,[[.721,.184,4.566],[.791,.013,4.489],[.937,.01,4.437],[1.047,.015,4.452],[1.142,.06,4.537]]);
  b.box([2.922,5.234],.315,.079,.081,.116,ivory);
}

function studyRoom(b,{w,d,height:h}){
  // Three internal panes next to the door, with a narrow sill and the
  // alarm bell just above the notices in the reverse view.
  const rear=joinery(b,[0,d],[0,-1]);
  rear(-.794,1.677,.034,2.642,1.178,.077,grey,'metal');
  rear(-.794,1.087,.065,2.681,.034,.108,aluminium,'metal');
  for(const x of [-1.658,-.794,.07]){
    rear(x,1.677,.072,.813,1.081,.014,0xe1dace,'glass');
    rear(x,2.156,.081,.657,.023,.007,0xecebe2,'labPaint');
  }
  for(const x of [.716,1.009,1.298])sheet(rear,x,1.436,.026,.274,.21,0x404968);
  sheet(rear,1.045,1.687,.026,.208,.209,0x4c5d75);
  b.pipe([-1.451,2.283,d-.02],[-1.451,2.283,d-.093],.177,0x9a2721,'metal');
  b.pipe([-1.451,2.283,d-.093],[-1.451,2.283,d-.105],.031,aluminium,'metal');
  const front=joinery(b,[0,0],[0,1]);
  for(const x of [-.15,.108])sheet(front,x,1.49,.028,.233,.186,0x4c5d75);
  const box=(part,x)=>{
    part(x,1.716,.049,.242,.267,.083,0x744c33,'walnut');
    part(x,1.716,.093,.202,.228,.011,0x564237);
    for(let j=0;j<8;j++){
      const angle=j*2.4;
      part(x+.061*Math.cos(angle),1.717+.078*Math.sin(angle),.105,.047,.058,.029,j%3?0x626f45:0xc0a882);
    }
  };
  box(front,-.389);box(front,-.145);
  for(const side of both){
    const wall=joinery(b,[side*w/2,d/2],[-side,0]);
    box(wall,-2.936);box(wall,3.783);
    wall(0,h/2,.016,.032,h,.036,0xd4d0bf);
    wall(0,.855,.024,.136,.081,.055,ivory);
    for(const u of [-1.723,1.691]){
      const x=side*(w/2-.069),z=d/2+side*u;
      for(let j=-3;j<=3;j++){
        const end=z+.027*j,y=1.879-.039*Math.abs(j);
        b.pipe([x,1.462,z],[x,y,end],.009,0x977048);
        b.oval([x,end],y,.045,.069,.037,j%2?0xa18c72:0x727759);
      }
      wall(u,1.557,.068,.064,.098,.041,0xd6c6ac);
    }
  }
}

function meetingRoom(b){
  const board=joinery(b,[0,0],[0,1]);
  board(0,1.483,.034,2.558,1.321,.063,grey,'metal');
  board(0,1.483,.066,2.499,1.26,.026,white,'labPaint');
  board(0,.846,.079,2.55,.026,.095,aluminium,'metal');
  const y=2.272,z=2.295;
  b.pipe([2.752,y+.209,z],[2.434,y,z],.064,grey,'metal');
  b.pipe([2.593,y,z],[2.395,y,z],.138,0x565f66,'metal');
  const pt=(a,r,x=2.317)=>[x,y+r*Math.cos(a),z+r*Math.sin(a)];
  const steps=32,turn=2*Math.PI/steps;
  for(let i=0;i<steps;i++){
    const a=i*turn;
    for(const r of [.227,.172,.111])b.pipe(pt(a,r),pt(a+turn,r),r===.227?.009:.003,aluminium,'metal');
    b.pipe(pt(a,.036,2.291),pt(a,.227),.003,aluminium,'metal');
  }
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3;
    b.oval([2.361,z+.107*Math.sin(a)],y+.107*Math.cos(a),.03,.215,.094,0x32517a,'metal',[a+.39,0,0]);
  }
  b.pipe([2.283,y,z],[2.362,y,z],.078,ivory);
}

export function amenityShell(b,plan){
  const {venue:v}=plan,code=v.amenity;
  const floors={
    CY302:[0xc3b09e,'vinyl'],CY105:[0xecf0f0,'vinyl'],CYG04:[0xc9ae9a,'vinyl'],
    CY101:[0xaaa9aa,'stripe'],CY102:[0x839cab,'carpet'],CY103:[0xbcbab5,'loopPile'],CY104:[0x91989c,'carpet']
  };
  const [colour,key]=floors[code];
  b.plate(v.outline,0,colour,key);
  if(key==='vinyl'){
    const mat=b.material(key);
    mat.roughness=code==='CY302'?.382:.594;
    mat.bumpScale=.00083;
    mat.userData.floorSheen=code==='CY302'?.28:.116;
  }
  panels(b,plan);
  overhead(b,plan);
  if(code==='CY302')projectorRoom(b,plan);
  if(code==='CY101'||code==='CY105')rehearsal(b,plan);
  if(code==='CY102')musicRoom(b);
  if(code==='CY103')bandRoom(b);
  if(code==='CYG04')meetingRoom(b);
  if(code==='CY104')studyRoom(b,plan);
  for(const item of v.obstacles){
    if(item.kind==='barre')continue;
    if(!looseFurniture(b,code,item))musicFurniture(b,item);
  }
  const mirrors=v.obstacles.filter(o=>o.kind==='mirror');
  if(mirrors.length){
    const {z,angle}=mirrors[0],facing=Math.cos(angle);
    mirrorWall(b.parent,[0,1.0415,z+facing*.058],angle,mirrors.map(o=>[o.x*facing,o.w-.087,1.739]));
  }
}

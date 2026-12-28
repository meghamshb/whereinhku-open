// Fittings share the same rotated room outline, door spans and floor
// heights as the walking model. Finishes follow the ITS inventory and
// teaching photographs. Bay widths and light spacing are estimates.
import {add,along,inRing} from './batch.js';
import {podiumCamera} from './roomSection.js';
import {roomWalls} from './roomWalls.js';
import {vent} from './leClassroom.js';
import {elevation} from './venue.js';
import {clock} from './teaching.js';
import {mobileBoard} from './roomServices.js';

const porcelain=0xf3f1e9,aluminium=0xbfc2bc,shadow=0x64625c;
const maple=0xd4a274,sage=0x91a58a;

// The tall glassboard behind the projection screens is divided by fine
// aluminium channels. Flat tutorial rooms use smaller framed boards.
function fixedBoard(b,l,r,h,boards,glass,tall,returnPanel){
  const x=(l+r)/2,low=glass?.154:.823;
  const top=glass?h-.193:Math.min(h-.694,tall?2.403:2.175);
  const width=glass?r-l-.269:Math.min(r-l-.43,Math.max(3.416,(parseInt(boards)||1)*1.954));
  const count=glass?Math.ceil(width/1.312):returnPanel?1:parseInt(boards)||1;
  const length=width/count;
  const start=x-width/2;
  b.box([x,.033],(top+low)/2,width+.049,top-low+.047,.058,aluminium,'brushed');
  const rows=glass?Math.ceil((top-low)/1.29):1;
  const rise=(top-low)/rows;
  for(let i=0;i<count;i++){
    const u=start+(i+.5)*length;
    for(let j=0;j<rows;j++)
      b.box([u,.069],low+(j+.5)*rise,length-(glass?.007:.029),rise-.006,.022,
        glass?0xc7dfd9:0xf6f7ef,glass?'glass':'labPaint');
  }
  const ledge=glass?.794:low-.018;
  b.box([x,.116],ledge,width+.043,.029,.132,aluminium,'brushed');
  for(const [i,colour] of [0x223949,0xaa3939,0x365583,0x277858].entries()){
    const u=start+.272+i*.158;
    b.pipe([u,ledge+.028,.141],[u+.121,ledge+.028,.141],.023,porcelain);
    b.pipe([u,ledge+.028,.141],[u+.03,ledge+.028,.141],.024,colour);
  }
  b.box([start+width-.248,.136],ledge+.041,.154,.051,.067,0x393b3b);
}

function boards(b,{venue:v,height:h},item,returnPanel){
  const {boards,clock:hasClock}=item.appearance;
  const [l,r]=v.frontSpan,x=(l+r)/2;
  const glass=boards?.includes('glass'),tall=glass||v.cpdTheatre;
  // The four Lecture Hall II partitions each have one movable board.
  // Park it on the other side of the entrance from the two screens.
  if(v.lectureHallII){
    const bay=v.panels.find(p=>p.front&&Math.abs(p.p[0]-x)>p.w/2);
    mobileBoard(b,bay.p[0],Math.min(1.49,bay.w-.286));
  }else fixedBoard(b,l,r,h,boards,glass,tall,returnPanel);
  const [sw,sh]=v.screen;
  const left=v.centres[0]-sw/2-l,right=r-v.centres.at(-1)-sw/2;
  const speakerY=Math.min(h-.568,sh+.716);
  if(hasClock){
    const side=left>right;
    const gap=side?left:right;
    const inset=gap*.557;
    const u=gap>.61?(side?l+inset:r-inset):x;
    // Keep the dial above the loudspeaker when both share a narrow bay.
    // Where neither side fits the clock, centre it above the screen.
    let y=Math.min(2.847,h-.419);
    if(gap<=.61)y=h-.359;
    else if(tall&&gap>=.649&&inset<.531&&Math.abs(y-speakerY)<.39)y=speakerY+.39;
    clock(b.parent,b,u,y);
  }
  if(tall)for(const [u,gap] of [[l+.215,left],[r-.215,right]]){
    if(gap<.649)continue;
    const y=speakerY;
    b.box([u,.162],y,.221,.359,.158,0x343533,'metal');
    b.box([u,.247],y,.204,.341,.019,0x242624,'acoustic');
  }
}

// ITS rear and side views show distinct end walls, door reveals and
// returns. Keep the second board on a clear span of the traced room.
const studios={
  '1.19':{edges:[3],tint:0xe9cf76},
  '1.20':{edges:[3],tint:0xdedfd9,louvres:true},
  '1.22':{window:true,tint:0xe7c861,sidelight:2},
  '1.23':{sidelight:2},
  '2.39':{edges:[2,3],tint:0xabc3b8},
  '2.40':{edges:[3],tint:0xc8352e,jamb:.359},
  '2.41':{edges:[2],tint:0x9bacbe,jamb:1.28,alarm:true}
};

function studioWall(b,part,{p,n,w,edge},h,profile,accent,board,door){
  const wall=accent&&!profile.jamb?profile.tint:0xf7f5ee;
  part(0,h/2,.008,w,h,.019,wall,'plaster');
  part(0,.069,.031,w,.14,.034,profile.louvres?0xc2a486:porcelain,'labPaint');
  if(door){
    const side=Math.sign((door.at[0]-p[0])*n[1]-(door.at[1]-p[1])*n[0]);
    if(edge===profile.sidelight&&w>.95){
      const x=side*(w/2-.392);
      part(x,1.261,.031,.639,2.49,.034,aluminium,'brushed');
      part(x,1.261,.051,.574,2.43,.013,0xc8c4ac,'frost');
      for(let j=0;j<7;j++)part(x,1.12+j*.058,.059,.569,.028,.006,porcelain);
    }else if(accent&&profile.jamb){
      const span=Math.min(w,profile.jamb),x=side*(w-span)/2;
      part(x,h/2,.024,span,h,.018,profile.tint,'plaster');
      if(profile.alarm&&span>.65){
        const [u,z]=along(p,n,x);
        b.pipe([u,h-.72,z],[u+n[0]*.068,h-.72,z+n[1]*.068],.13,0xb8322a,'labPaint');
      }
    }
  }
  if(board){
    const span=Math.min(3.878,w-.328);
    part(0,1.541,.026,span,1.276,.024,aluminium,'metal');
    part(0,1.541,.043,span-.052,1.213,.014,0xf7f8f4,'labPaint');
    part(0,.919,.047,span+.019,.035,.047,aluminium,'brushed');
    if(span>3)for(const s of [-1,1])part(s*span*.265,1.541,.054,.018,1.271,.014,aluminium,'brushed');
  }
  if(!accent||profile.jamb)return;
  if(profile.louvres){
    for(let i=0;i<4;i++){
      const x=(i-1.5)*w/4;
      part(x,h/2,.026,.318,h-.277,.021,aluminium,'brushed');
      b.box(along(add(p,n,.043),n,x),h/2,h-.29,.265,.026,0xc3d1d7,'flutes',n,Math.PI/2);
    }
  }else if(profile.window){
    const span=Math.min(1.051,w*.279),lo=.714,top=h-.189;
    part(0,(top+lo)/2,.04,span,top-lo,.037,0xc5dae2,'window');
    for(const s of [-1,1])part(s*span/2,(top+lo)/2,.089,.057,top-lo,.147,wall,'plaster');
    part(0,lo,.096,span+.068,.061,.17,porcelain,'labPaint');
    const down=top-lo-.543;
    part(0,top-down/2,.082,span-.075,down,.02,0xf6f8f7,'fabric');
    part(0,top-down,.084,span-.075,.028,.031,aluminium,'metal');
    b.lighting.opening(along(p,n,-span/2),along(p,n,span/2));
  }else if(w>1.84){
    part(w*.243,1.12,.026,.156,.111,.022,porcelain,'labPaint');
    for(const s of [-1,1])part(w*.243+s*.039,1.118,.044,.044,.052,.014,aluminium);
  }
}

function windows(b,part,p,n,w,h,sill,blind,green){
  const bays=Math.max(1,Math.round(w/1.629)),bay=w/bays;
  const top=h-.21,drop=top-sill;
  part(0,top+.048,.077,w,.096,.152,porcelain,'plaster');
  part(0,sill-.037,.081,w,.071,.162,0xe5e3d9,'labPaint');
  for(let i=0;i<bays;i++){
    const u=(i+.5)*bay-w/2;
    const pier=i>0&&i%3===0;
    part(u,sill+drop/2,.024,bay-.03,drop,.032,0xd6e5ed,'window');
    part(u-bay/2+.025,sill+drop/2,.067,.047,drop,.093,aluminium,'brushed');
    const down=drop-(i%3===0?.124:.064);
    if(blind){
      part(u,top-down/2,.114,bay-.041,down,.016,0xf0efe8,'fabric');
      part(u,top-down,.122,bay-.038,.03,.033,aluminium,'metal');
    }else{
      // White drapes with rounded pleats along the track. Reserve the
      // entire last fold for the jamb, rather than crossing the door.
      const folds=Math.max(5,Math.round((bay-.11)/.078));
      const pitch=(bay-.105)/folds;
      for(let j=0;j<folds;j++){
        const width=pitch+.004,dx=(j+.5-folds/2)*pitch;
        const depth=.126+.023*Math.cos(j*2.094);
        part(u+dx,top-down/2,depth,width,down,.037,j%3===2?0xe0dfd6:0xf3f1e9,'fabric');
      }
    }
    if(pier)part(u-bay/2,h/2,.167,.289,h,.053,green?sage:porcelain,'plaster');
  }
  if(green)part(w/2-.184,h/2,.17,.36,h,.049,0x648668,'labPaint');
  b.lighting.opening(along(p,n,-w/2),along(p,n,w/2));
}

function bays(part,w,h,wood){
  const count=Math.ceil(w/(wood?1.128:1.463)),pitch=w/count;
  for(let i=0;i<count;i++){
    const x=(i+.5)*pitch-w/2;
    if(wood&&i%4===3){
      part(x,h/2,.073,pitch-.009,h,.142,porcelain,'plaster');
      continue;
    }
    const mid=h*.53;
    for(const [lo,hi] of [[.143,mid],[mid,h-.14]])
      part(x,(hi+lo)/2,.039,pitch-.011,hi-lo-.012,.068,
        wood?(i%2===0?maple:0xd8a978):0xdddcd0,wood?'walnut':'acoustic');
  }
}

// Keep the skirting on the local tread, including curved seating banks.
function skirting(part,p,n,w,plan){
  const samples=Math.ceil(w/.087);
  let start=-w/2,previous;
  for(let i=0;i<=samples;i++){
    const x=i*w/samples-w/2;
    const base=elevation(plan,...add(along(p,n,x+.5*w/samples),n,.102));
    if(i&&(previous!==base||i===samples)){
      part((start+x)/2,previous+.064,.085,x-start,.128,.033,shadow,'metal');
      part((start+x)/2,previous+.131,.09,x-start,.009,.038,aluminium,'brushed');
      start=x;
    }
    previous=base;
  }
}

function lights(b,{venue:v,height:h,w,d},camera){
  const lens=camera?podiumCamera(v.outline):null;
  const crowded=(x,z,a,c)=>lens!=null&&Math.abs(x)<a+.11&&Math.abs(z-lens)<c+.15;
  b.plate(v.outline,h,porcelain,'ceiling');
  const nx=Math.max(2,Math.round(w/2.139)),nz=Math.max(2,Math.round(d/1.854));
  const dx=w/nx,dz=d/nz;
  const fits=(x,z,a,c)=>[-a,a].every(u=>[-c,c].every(t=>inRing([x+u,z+t],v.outline)));
  // Lay out fittings about the centre of each bay. Keep clear of the
  // ceiling-mounted optics even when they fall on a normal grid line.
  const rail=Math.min(d*.434,1.681+v.screen[0]*1.16);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const x=(i+.5)*dx-w/2,z=(j+.5)*dz;
    if(!fits(x,z,.65,.365)||crowded(x,z,.605,.302))continue;
    if(Math.abs(z-rail)<.533&&v.centres.some(u=>Math.abs(x-u)<.777))continue;
    if(Math.abs(z-d*.52-.133)<.378&&v.monitors?.some(u=>Math.abs(x-u)<.676))continue;
    b.box([x,z],h-.011,1.21,.049,.603,aluminium,'brushed');
    b.box([x,z],h-.035,1.16,.014,.55,0x94948e,'metal');
    b.box([x,z],h-.044,1.126,.012,.507,0xfff8ed,'lamp');
    if((i+j)%3===0&&fits(x,z+dz/2,.325,.334)&&Math.abs(z+dz/2-rail)>.49&&!crowded(x,z+dz/2,.28,.28))
      vent(b,x,h-.027,z+dz/2);
  }
  for(let j=1;j<nz;j+=3){
    const z=j*dz;
    if(!fits(0,z,.13,.13)||Math.abs(z-rail)<.39||crowded(0,z,.09,.09))continue;
    b.post([0,z],h-.022,.057,.174,porcelain,'metal');
    b.post([0,z],h-.061,.03,.113,0xdedcd5);
    b.post([.038,z],h-.08,.014,.008,0xb44642,'lamp');
  }
}

export function podiumShell(b,plan,item){
  const {venue:v,height:h}=plan;
  const a=item.appearance,k=item.code.slice(4);
  const tall=v.cpdTheatre;
  const green=['1.21','2.42','2.47','2.48'].includes(k);
  const studio=studios[k];
  const accent=panel=>studio.window?panel.window:studio.edges?.includes(panel.edge);
  const returnPanel=studio&&v.panels.filter(p=>!p.door&&!p.front&&!p.window&&!accent(p)&&
      p.edge!==studio.sidelight&&p.w>2.16)
    .sort((a,b)=>b.w-a.w)[0];
  roomWalls(b,plan,(part,p,n,w,edge,panel)=>{
    const {front,wood,glassboard}=panel;
    const base=elevation(plan,...add(p,n,.121));
    if(studio&&(!panel.window||studio.window)){
      const door=v.doors.find(d=>d.edge===edge);
      studioWall(b,part,panel,h,studio,accent(panel),panel===returnPanel,door);
      return;
    }else if(panel.window){
      windows(b,part,p,n,w,h,Math.min(h-1.1,.792+base),a.blinds||k==='3.04',green);
    }else if(!front&&k==='LG.59'){
      if(n[1]<-.9&&w>4){
        for(const side of [-1,1])part(side*w*.231,base+1.12,.027,.46,2.13,.045,0x45281f,'walnut');
      }else if(Math.abs(n[0])>.9&&w>5){
        for(const side of [-1,1])part(side*w*.204,h*.61,.034,1.61,h*.59,.065,0xe2bc91,'walnut');
      }
    }else if(!front&&!glassboard&&(k==='1.21'||k==='2.16')){
      part(0,h/2,.015,w,h,.035,0xf5f5f0,'plaster');
      if(k==='2.16'&&n[1]<-.9&&w>4.1){
        for(const s of [-1,1]){
          part(s*.732,h-.84,.056,1.205,.703,.058,0x222529,'metal');
          part(s*.732,h-.84,.089,1.153,.648,.014,0x303740,'glass');
        }
      }
    }else if(wood!==undefined){
      bays(part,w,h,wood);
      if(glassboard){
        part(0,h/2,.101,w-.02,h,.041,sage,'labPaint');
        part(0,2.106,.135,Math.min(3.842,w-.112),1.323,.036,0x558473,'glass');
      }
    }
    if(!front&&tall)skirting(part,p,n,w,plan);
    part(0,h-.083,.026,w,.139,.043,porcelain,'plaster');
  });
  boards(b,plan,item,returnPanel);
  lights(b,plan,a.camera);
}

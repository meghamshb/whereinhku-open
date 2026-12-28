import * as T from 'three';
import {Batch,paint} from './batch.js';
import {clock,lectern,projectedSlide} from './teaching.js';
import {projection,podium,monitor} from './leTeaching.js';
import {displayCentres} from './venue.js';
import {theatreSpan,podiumCamera} from './roomSection.js';
import {boardServices} from './roomServices.js';

const dark=0x262522,steel=0xb4b4ac;

// Continuous upper and lower tracks with a short sliding leaf. The ITS
// galleries show the leaf parked at opposite ends of the two Tsui rooms.
function slidingBoard(b,span,x){
  b.box([0,.128],2.144,span+.097,.079,.159,steel,'brushed');
  b.box([0,.211],2.145,span+.046,.023,.011,0x515452,'metal');
  b.box([0,.206],.84,span+.092,.043,.065,steel,'brushed');
  b.box([x,.168],1.468,.842,1.26,.039,0x848680,'metal');
  b.box([x,.194],1.468,.8,1.204,.022,0xf6f7f4,'labPaint');
  b.box([x,.228],.879,.83,.031,.088,steel,'brushed');
  for(const dx of [-.295,.295])b.box([x+dx,.181],2.115,.055,.09,.051,dark,'metal');
}

// A porcelain surface with a duller band of dry-wipe marks at arm height.
// The wide board behind the Meng Wah screens is one continuous field.
function enamel(b,w,h){
  const m=b.material('litBoard');
  m.roughness=.39;
  m.map=paint(1024,Math.round(1024*h/w),(c,W,H)=>{
    const tone=c.createLinearGradient(0,0,0,H);
    tone.addColorStop(0,'#d4d2cc');tone.addColorStop(.08,'#f6f5ef');
    tone.addColorStop(.76,'#deded7');tone.addColorStop(1,'#e5e2da');
    c.fillStyle=tone;c.fillRect(0,0,W,H);
    const lamps=Math.round(w/1.47);
    for(let i=0;i<lamps;i++){
      const x=(i+.5)*W/lamps;
      const wash=c.createRadialGradient(x,0,1,x,0,.69*H);
      wash.addColorStop(0,'rgba(255,255,251,.94)');
      wash.addColorStop(1,'rgba(255,255,251,0)');
      c.fillStyle=wash;c.fillRect(x-H,0,H*2,H);
    }
    for(let i=1;i<=Math.round(w*10);i++){
      const x=W*((i*.618034)%1),y=H*(.58+.19*Math.cos(i*19.27));
      c.beginPath();c.arc(x,y,H*(.09+.004*(i%21)),i,i+1.32);
      c.lineWidth=H*(.014+.008*(i%6));
      c.strokeStyle=i%3?'rgba(61,70,75,.009)':'rgba(255,255,255,.035)';
      c.stroke();
    }
  });
}

function writingWall(b,plan,item,left,right){
  const {venue:v}=plan;
  const large=v.fixed||v.swivel;
  const meng=item.b==='MW'&&large;
  const concurrent=item.appearance?.concurrent;
  const parked=v.boardSides?.[item.code==='TT403'?1:0];
  let boards=[v.boardCentre??(concurrent?-1.55:0)];
  let w=concurrent?2.443:large?Math.min(8.691,(right-left)-.863):4.387;
  if(meng){
    // The twin projector rooms have a short board behind the screens.
    // T1, T2 and T3 instead have a full writing wall across the stage.
    if(v.swivel)w=v.screen[0]*2+.806;
    else if(v.cross||v.rearScreen){
      w=right-left-.512;
      boards=[(left+right)/2];
    }else{
      const end=displayCentres(item,v.screen[0])[0]+v.screen[0]/2+.168;
      w=end-left-.448;
      boards=[end-w/2];
    }
  }
  if(parked!=null){
    const span=2*(Math.abs(parked)+.448);
    boards=[-span/4,span/4];
    w=span/2-.068;
    slidingBoard(b,span,parked);
    boardServices(b,Math.sign(parked)*(span/2+.31),plan.height);
  }else if(item.code==='MW103'){
    boards=[0];
    w=Math.min(right-left-.84,5.27);
  }else if(item.code==='MW325'){
    w=2.647;
    boardServices(b,1.75,plan.height);
  }else if(item.b==='EH'){
    // Both ITS views show the screen covering the board. The switches
    // and exposed vertical conduits run beside it, clear of the casing.
    w=v.screen[0]-.101;
    boardServices(b,item.code==='EH101'?-1.63:1.63,plan.height);
  }
  const h=meng&&!v.cross?1.998:large?1.718:1.207,y=.882+h*.5;
  if(meng)enamel(b,w,h);
  for(const offset of boards){
    b.box([offset,.078],y,w+.061,h+.059,.078,0x8f908b,'brushed');
    if(item.b==='CB'){
      b.box([offset,.124],y,w,h,.03,0xc9dfdb,'glass');
      for(const side of [-1,1])for(const end of [-1,1]){
        const x=offset+side*(w/2-.055);
        b.box([x,.146],y+end*(h/2-.055),.026,.026,.014,steel,'brushed');
      }
    }else b.box([offset,.126],y,w,h,.037,meng?0xffffff:0xedece8,meng?'litBoard':'labPaint');
    b.box([offset,.143],.868,w+(parked!=null?.063:.081),.035,.149,steel,'brushed');
    if(parked!=null&&offset*parked>0)continue;
    for(let i=0;i<5;i++){
      const x=offset-w*.438+i*.153,c=[0x454343,0x41467a,0xc83038,0x286352,dark][i];
      if(meng){
        b.pipe([x-.064,.899,.177],[x+.033,.899,.177],.023,0xedeae0);
        b.pipe([x+.033,.899,.177],[x+.064,.899,.177],.026,c);
      }else b.box([x,.187],.897,.126,.022,.021,c);
    }
    if(meng){
      b.box([offset,.213],.889,w+.081,.016,.011,steel,'brushed');
      b.box([offset+w*.388,.174],.906,.151,.041,.055,0x333538,'fabric');
      b.box([offset+w*.388,.174],.932,.149,.012,.054,0x525969,'labPaint');
    }else b.box([offset+w*.388,.161],.947,.129,.079,.045,dark);
  }
  if(item.code==='MW103')b.box([boards[0],.152],y,.025,h,.02,steel,'brushed');
  if(large){
    const count=v.swivel?4:Math.ceil(w/(meng?1.58:.83));
    for(let j=0;j<count;j++){
      const x=boards[0]+(j+.5)*w/count-w/2;
      b.box([x,.065],.446,w/count-.014,.801,.058,meng?0xe5b483:0xd2995a,v.swivel?'acoustic':'walnut');
      if(!meng)b.box([x,.101],.654,.125,.024,.016,0xb3aea4,'metal');
    }
    if(v.swivel){
      const u=boards[0]+w/2-.238;
      b.box([u,.134],.426,.279,.174,.072,dark,'metal');
      for(let k=0;k<3;k++){
        const a=u+k*.053-.047;
        b.pipe([a,.414,.154],[a+.03,.257,.178],.012,dark);
        b.pipe([a+.03,.257,.178],[a+.22,.284,.142],.012,dark);
      }
    }
  }
  for(const s of [-1,1]){
    const x=(s<0?left:right)-s*.294;
    b.box([x,.114],.314,.141,.081,.023,0xe7dccc);
    for(const dx of [-.04,.04])for(const gap of [-.013,.013])
      b.box([x+dx+gap,.129],.306,.006,.018,.009,dark);
  }
}

// The roller sits about 15 cm proud of the whiteboard. Keep its soft
// shadow with the cloth so the bare writing surface stays clear on lift.
function screenShadow(slides,x,y,w,h){
  const map=paint(256,192,c=>{
    c.shadowColor='rgba(28,20,13,.32)';
    c.shadowBlur=7;c.shadowOffsetX=1;c.shadowOffsetY=5;
    c.fillStyle='black';c.fillRect(16,16,224,160);
    c.clearRect(16,16,224,160);
  });
  const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false});
  const shadow=new T.Mesh(new T.PlaneGeometry(w*256/224,h*192/160),material);
  shadow.name='Shadow on the writing board';shadow.userData.noTrace=true;
  shadow.position.set(x,y,.151);
  slides.add(shadow);
}

function screen(b,screenParts,plan,item,x,width,height){
  const {venue:v,height:h,d}=plan;
  const slides=screenParts.parent;
  const cpd=v.cpdTheatre||v.cpdStudio;
  const low=v.screenLow??(cpd?Math.min(h-height-.314,v.cpdTheatre?1.106:.815):v.kk?Math.min(h-height-.359,v.hall?1.109:.862):v.cross?1.379:v.fixed?1.087:v.swivel?.962:.799);
  const cy=low+height/2;
  const cradle=h-(v.kk?.468:v.fixed?.82:.554);
  const z=Math.min(d*.434,1.681+width*1.16);
  b.post([x,z],(h+cradle)/2,h-cradle,.047,cpd?steel:dark);
  b.box([x,z],h-(cpd?.038:.248),.281,.047,.231,cpd?steel:dark,'metal');
  projection(b,x,cradle,z,false,screenParts);
  if(v.wallProjection){
    const slide=projectedSlide(slides,x,cy,.091,width,height,item);
    return {slide,width,height};
  }
  // The twin screens have a short black strip. T3, T6 and T7 have a longer one.
  // Roll that up with the screen while leaving the casing in place.
  const drop=v.swivel?.112:item.b==='MW'&&v.fixed&&!v.cross?Math.min(.56,h-low-height-.384):0;
  const top=low+height+drop;
  b.box([x,.283],top+.089,width+.192,.148,.149,steel,'brushed');
  b.box([x,.284],top+.026,width+.139,.034,.079,dark);
  if(cpd||v.knowles||v.science||v.graduate||v.shaw||item.b==='MW'){
    // The casing stands clear of the board. Its brackets stay mounted
    // when the projector view is switched off and the screen retracts.
    for(const side of [-1,1]){
      const u=x+side*width*.45,y=top+.089;
      b.box([u,.015],y,.124,.176,.039,steel,'brushed');
      b.box([u,.119],y,.089,.094,.212,steel,'brushed');
    }
  }
  if(drop)screenParts.box([x,.284],top-drop/2,width+.097,drop,.031,0x28292d);
  screenParts.box([x,.284],cy,width+.097,height+.072,.032,0x1d1d1b);
  if(item.b==='MW'&&(v.fixed||v.swivel)){
    screenShadow(slides,x,cy,width+.097,height+.072);
    // End plates on the fixed housing. The weight bar and its plugs
    // retract with the fabric, leaving the case and brackets visible.
    const half=width*.5+.057;
    for(const s of [-1,1]){
      b.box([x+s*(half+.038),.283],top+.089,.014,.153,.155,0x3b3939,'metal');
      screenParts.box([x+s*half,.294],low-.039,.032,.052,.057,dark,'metal');
    }
    screenParts.pipe([x-half,low-.039,.294],[x+half,low-.039,.294],.046,v.swivel?0xe9e6dd:0x373639,'metal');
  }else screenParts.box([x,.287],low-.031,width+.137,.037,.059,dark);
  const slide=projectedSlide(slides,x,cy,.313,width,height,item);
  return {slide,width,height};
}

function visualiser(b,x,z,y){
  b.box([x,z],y+.018,.324,.036,.39,0xe5e6df);
  b.box([x,z+.174],y+.247,.043,.456,.047,steel,'metal');
  b.box([x,z+.028],y+.473,.042,.047,.334,steel,'brushed');
  b.box([x,z-.117],y+.441,.083,.055,.081,dark);
  b.box([x,z-.117],y+.409,.038,.01,.036,0x566d78,'glass');
}

// KB132 has a narrow wheeled stand beside the separate document camera.
// The controls sit low on the worktop, below the image on the left screen.
function classroomStand(b,x,z){
  for(const s of [-1,1]){
    const u=x+s*.326;
    for(const t of [-1,1]){
      const v=z+t*.244;
      b.pipe([u-.022,.047,v],[u+.022,.047,v],.092,dark,'metal');
      b.post([u,v],.506,.868,.034,steel,'brushed');
    }
    b.box([u,z],.107,.049,.041,.552,steel,'brushed');
    b.box([u,z],.918,.049,.036,.552,steel,'brushed');
  }
  b.box([x,z+.242],.614,.615,.568,.029,0xc6b8a8,'metal');
  b.box([x,z],.945,.733,.04,.592,0xe0ae73,'walnut');
  b.box([x,z+.032],.985,.394,.042,.244,dark);
  b.box([x,z+.044],1.081,.359,.181,.031,dark);
  b.box([x,z+.023],1.081,.328,.156,.014,0x415e63,'glass');
  b.box([x,z-.164],.981,.344,.025,.117,dark);
}

function cameraCart(b,x,z,light=false){
  for(const a of [-1,1])for(const c of [-1,1]){
    const p=[x+a*.264,z+c*.227];
    b.oval(p,.056,.057,.111,.105,dark);
    b.post(p,.446,.691,.036,steel,'brushed');
  }
  for(const y of [.135,.479,.815])b.box([x,z],y,.672,.042,.607,light?0xd5cfbd:dark,'metal');
  if(light){
    b.box([x,z],.251,.427,.19,.327,0x343850);
    b.box([x,z],.349,.444,.023,.339,0xe1dfd7);
    b.box([x,z+.168],.307,.117,.029,.021,steel,'brushed');
  }
  b.box([x,z],.529,.422,.06,.351,0x353737,'metal');
  b.box([x-.124,z+.18],.528,.038,.008,.013,0x68ca88,'lamp');
  visualiser(b,x,z,.836);
}

// EH102's monitor is mounted straight to the worktop. The stepped
// consoles lift the mount by 239 mm on the outer side of the desk.
function avConsole(b,x,z,{x:cx,z:cz,w,d},flatTop){
  const side=Math.sign(x);
  const part=(dx,y,dz,w,h,d,c,key='metal')=>b.box([x+side*dx,z+dz],y,w,h,d,c,key);
  const wood=0xfff4df,edge=0xc4aa89;
  // Open knee space below the writing surface and a full-height AV bay.
  part(.514,.065,0,.523,.123,.633,dark);
  part(.514,.449,0,.586,.715,.679,wood,'walnut');
  part(-.245,.595,.325,1.085,.421,.032,wood,'walnut');
  part(-.798,.399,0,.033,.792,.679,wood,'walnut');
  part(0,.815,0,1.684,.035,.754,edge,'walnut');
  part(0,.838,0,1.686,.018,.759,0xfffcf3,'walnut');
  part(-.31,.691,.343,1.034,.006,.007,edge);
  if(!flatTop){
    part(.575,.952,0,.469,.215,.614,wood,'walnut');
    part(.575,1.073,0,.486,.027,.631,0xfffcf3,'walnut');
  }
  for(let i=0;i<6;i++)part(.811,.231+i*.034,.015,.009,.013,.381,dark);
  // Articulated display, low control panel and document camera.
  const top=flatTop?.847:1.086;
  const base=[x+side*.637,top,z+.103],elbow=[x+side*.537,top+.208,z+.182];
  b.pipe(base,elbow,.046,steel,'metal');
  b.pipe(elbow,[x+side*.347,top+.248,z-.021],.042,steel,'metal');
  part(.537,top+.208,.182,.062,.066,.062,dark);
  part(.347,top+.263,-.042,.519,.307,.043,dark);
  part(.347,top+.263,-.066,.493,.28,.009,0x36474f,'glass');
  part(-.065,.923,.023,.257,.148,.045,dark);
  part(-.065,.925,-.003,.232,.128,.01,0x4f646c,'glass');
  visualiser(b,x-side*.516,z,.849);
  // The rack stands on the outer side of the console in all three
  // galleries. Its footprint is shared with the collision model.
  b.box([cx,cz],.607,w,1.194,d,0x272627,'metal');
  const front=cz+d/2;
  b.box([cx,front],.616,w-.064,1.105,.008,0x17181a);
  for(const [i,h] of [.17,.351,.623,.752,.876,1.056].entries()){
    b.box([cx,front+.002],h,w-.087,.102,.006,0x353438,'metal');
    b.box([cx-.189,front+.006],h,.024,.009,.004,i%2?0x81a8cf:0x68a387);
  }
}

function steppedDesk(b,x,z){
  for(const [offset,w,h] of [[-.517,.58,1.035],[.303,.997,.785]]){
    const u=x+offset;
    for(const end of [-1,1])for(const side of [-1,1]){
      const foot=[u+side*(w/2-.035),z+end*.266];
      b.post(foot,h/2,h,.03,steel,'brushed');
      b.post(foot,.023,.046,.044,dark);
    }
    b.box([u,z+.268],h*.62,w-.07,h*.665,.026,0xc6bbb0,'metal');
    b.box([u,z],h,w,.037,.613,0xdba063,'oak');
  }
  b.box([x-.52,z],1.077,.418,.039,.286,0xb7b3ae,'metal');
  b.box([x+.287,z],.846,.404,.082,.269,0xe1dfd7,'labPaint');
}

// Profile of the angular white rolling console seen in MWT4 and MWT5.
// The top and the two outriggers fit the same footprint as the podium.
function mobileConsole(b,x,z){
  const white=0xf4f1e7,black=0x222325;
  for(const s of [-1,1]){
    const u=x+s*.355;
    b.box([u,z],.112,.109,.061,.705,black,'metal');
    for(const side of [-1,1])b.pipe([u-.035,.049,z+side*.278],[u+.035,.049,z+side*.278],.097,black);
  }
  b.box([x,z],.154,.814,.058,.369,black);
  b.box([x,z],.496,.523,.642,.407,white,'labPaint');
  b.box([x,z],.84,1.357,.045,.674,black);
  const shield=new T.Shape();
  shield.moveTo(-.611,.823);
  shield.lineTo(-.612,.624);
  shield.quadraticCurveTo(-.315,.552,-.279,.353);
  shield.lineTo(.279,.353);
  shield.quadraticCurveTo(.315,.552,.612,.624);
  shield.lineTo(.611,.823);
  shield.quadraticCurveTo(0,.922,-.611,.823);
  b.relief([x,z+.292],0,[0,1],shield,1,1,.047,white,'labPaint');
  b.box([x-.324,z],1.006,.044,.32,.047,steel,'brushed');
  b.box([x-.324,z],1.167,.435,.26,.041,0x343535,'metal');
  // The visualiser sits on the separate wheeled stand in T4 and T5.
  b.box([x+.312,z],.913,.414,.101,.287,0x464547,'metal');
  b.box([x+.312,z-.147],.914,.382,.079,.013,0x283338,'glass');
  const base=[x+.547,.967,z-.084],bend=[x+.546,1.283,z-.124];
  b.pipe(base,bend,.014,black);
  b.pipe(bend,[x+.517,1.373,z-.288],.014,black);
  b.oval([x+.517,z-.298],1.38,.038,.04,.067,black);
  b.pipe([x+.518,.915,z+.049],[x+.689,.788,z+.107],.013,black);
  b.pipe([x+.689,.788,z+.107],[x+.524,.312,z+.105],.013,black);
  b.pipe([x+.524,.312,z+.105],[x+.261,.248,z+.046],.013,black);
}

function theatreConsole(b,x,z,kk=false){
  const wood=0xfff2d8;
  for(const s of [-1,1]){
    const w=kk&&s<0?.643:.299,u=x+s*(.832-w/2);
    b.box([u,z],.425,w,.783,.682,wood,'walnut');
    b.box([u,z],.034,w-.04,.068,.623,0x403c35,'metal');
    if(kk&&s<0)b.box([u,z+.342],.431,.008,.718,.006,0x936f56);
  }
  b.box([x,z+.299],kk?.582:.512,1.067,kk?.35:.51,.064,0x36373b,'metal');
  b.box([x,z],.799,1.73,.056,.773,0x393b3d,'metal');
  b.box([x,z],.84,1.729,.036,.773,wood,'walnut');
  for(const u of kk?[x-.591,x+.163]:[x-.041]){
    b.box([u,z],.989,.043,.273,.046,steel,'metal');
    b.box([u,z],1.126,.479,.316,.048,dark);
    b.box([u,z-.028],1.126,.446,.279,.014,0x354451,'glass');
  }
  b.box([x-.04,z-.194],.875,.431,.026,.137,dark);
  visualiser(b,x+.499,z+.005,.859);
  const mic=x-(kk?.203:.604);
  b.pipe([mic,.851,z+.106],[mic,1.184,z-.185],.017,dark);
  b.pipe([mic,1.184,z-.185],[mic,1.193,z-.293],.023,dark);
}

export function venueTeaching(group,b,plan,item){
  const {venue:v,height:h,d}=plan;
  const cpd=v.cpdTheatre||v.cpdStudio;
  const [left,right]=v.frontSpan??theatreSpan(v.outline,.112);
  const slides=new T.Group();
  slides.name='Projection · '+item.code;group.add(slides);
  if(!cpd&&!v.kk&&!v.graduate&&!v.science&&!v.shaw&&item.code!=='KB132')writingWall(b,plan,item,left,right);
  const [w,t]=v.screen;
  const centres=v.centres||displayCentres(item,w);
  const screenParts=new Batch(slides,b.shared);
  const [feed]=centres.map(x=>screen(b,screenParts,plan,item,x,w,t));
  screenParts.flush();
  if(!cpd&&!v.avRack&&(!v.documentCart||v.knowles)&&item.appearance?.clock&&!(v.science&&v.fixed))
    clock(group,b,v.fixed||v.swivel?left+.824:right-.536,Math.min(h-(v.kk?.45:.629),v.fixed?3.076:2.683));
  if(v.lectern){
    if(v.avRack)avConsole(b,...v.lectern,v.avRack,item.code==='EH102');
    else if(item.code==='KB132')classroomStand(b,...v.lectern);
    else if(item.code==='MW103')steppedDesk(b,...v.lectern);
    else if(item.b==='MW'&&v.swivel)mobileConsole(b,...v.lectern);
    else if(v.kk&&v.hall)theatreConsole(b,...v.lectern,true);
    else if(item.b==='MW'&&v.fixed)theatreConsole(b,...v.lectern);
    else if(v.podium){
      podium(b,...v.lectern);
      visualiser(b,v.lectern[0]-.512,v.lectern[1]-.019,.856);
    }
    else if(cpd){
      // Where a separate wheeled stand is listed it is already fitted
      // and included in the room's collision model.
      const appearance={...item.appearance,stand:v.table?'table':'stand'};
      lectern(group,b,{appearance},...v.lectern);
    }else lectern(group,b,item,...v.lectern);
  }
  if(v.documentCart){
    cameraCart(b,...v.documentCart,v.swivel||v.knowles);
  }
  if(v.monitors){
    for(const x of v.monitors)
      monitor(b,[x,d*.52],[0,-1],h-.632,h,.911,feed);
  }
  if(v.pierMonitor){
    const {x,z,d}=v.pierMonitor;
    monitor(b,[x,z-d/2-.174],[0,-1],h-.452,h,.982,feed);
  }
  if(v.audienceMonitor)monitor(b,v.audienceMonitor,[0,1],h-.827,h,1.226,feed);
  if(!cpd&&!v.kk&&!v.graduate&&(v.fixed||v.swivel)){
    for(const s of [-1,1]){
      const x=s<0?left+.31:right-.31;
      if(v.swivel){
        const u=x-s*.208;
        b.box([u,.278],h-.505,.327,.411,.392,0xe3dfd4);
        b.box([u,.481],h-.505,.305,.389,.025,0xf8f6f3,'acoustic');
        b.post([u,.278],h-.184,.368,.039,dark,'metal');
        monitor(b,[u,2.171],[-s*.862,-.507],h-.726,h,.956,feed);
        continue;
      }
      b.box([x,.168],h-.902,.321,.538,.238,dark);
      b.box([x,.296],h-.902,.297,.519,.029,0x373837,'acoustic');
      if(v.cross){
        monitor(b,[s*3.436,v.cross-.73],[-s*.159,.987],h-1.209,h,1.349,feed);
        monitor(b,[s*4.517,v.cross+.236],[-s*.297,-.955],h-1.094,h,1.085,feed);
      }else{
        const z=v.rearScreen?8.017:7.338;
        monitor(b,[s*(v.rearScreen?1.993:2.586),z],[0,-1],h-.827,h,.991,feed);
      }
    }
  }
  if(item.appearance?.camera){
    const booth=v.obstacles.find(box=>box.booth);
    const z=booth?booth.z-booth.d/2-.217:cpd?podiumCamera(v.outline):
      (v.audienceDepth??d)-(item.code==='MW103'?1.467:.387);
    b.post([0,z],h-.138,.289,.061,steel,'brushed');
    b.oval([0,z],h-.292,.193,.154,.204,0x363533);
    b.pipe([0,h-.289,z-.066],[0,h-.289,z-.143],.091,0x182228,'glass');
    b.box([.053,z-.083],h-.241,.019,.009,.013,0xb4bd86,'lamp');
  }
  return slides;
}

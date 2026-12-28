import {Shape} from 'three';
import {landmark,frame} from './commonsLandmarks.js';
import {lounge} from './commonsLounge.js';
import {workstation} from './commonsWorkstations.js';
import {southAisle} from './commonsSouth.js';
import {northAisle} from './commonsNorth.js';
import {waiting,academicWing} from './commonsAcademicWing.js';
import {academic,teachingFront} from './commonsClassrooms.js';
import {add,along,edges,bounds} from './batch.js';
import {place,face,arc,rounded,skin,panel,pane,frontage,print,type,text,jamb,spot,stripLight,
        white,metal,ink,oak,blue} from './commonsParts.js';
import {table,chair,display,studyTable,studyOrientation} from './commonsFurniture.js';

// The maps identify a room frontage. The label describes that area and
// deliberately does not add a door waypoint, handle or direction of swing.
function plaque({b,group,selected},r){
  const {p,n,width}=frontage(r),study=r.layout==='study';
  const code=r.codes[0];
  const w=study?.458:.752,h=study?.261:.278;
  // Align the number with both arrival views while keeping the plate
  // close to the glazing to clear the north aisle past 14.
  const offset=.043;
  const [x,y]=r.route.at(-1),[tx,ty]=r.labelAt;
  const dx=tx-x,dy=ty-y;
  const t=((p[0]-x)*n[0]+(p[1]-y)*n[1]+offset)/(dx*n[0]+dy*n[1]);
  const u=(x+t*dx-p[0])*n[1]-(y+t*dy-p[1])*n[0];
  const limit=(width-w)*.5-.125;
  const c=place(p,n,Math.max(-limit,Math.min(limit,u)),offset-.017);
  const active=selected===r;
  b.box(c,1.581,w+.017,h+.014,.021,active?0xd89038:metal,'metal',n);
  print(group,add(c,n,.017),n,1.581,w,h,(ctx,W,H)=>{
    const base=active?'#743527':'#23414c';
    ctx.fillStyle=base;ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#e3bc78';ctx.fillRect(0,0,W*.018,H);
    if(study){
      type(ctx,String(r.number),W*.072,H*.528,H*.656,W*.355,'#ffffff',550);
      type(ctx,'STUDY ROOM',W*.491,H*.33,H*.137,W*.456,'#f9f8f3',710);
      type(ctx,'研討室',W*.491,H*.533,H*.138,W*.456,'#f9f8f3',480);
      type(ctx,r.seats+' seats',W*.491,H*.764,H*.118,W*.453,'#e3cfaa',550);
    }else{
      type(ctx,code,W*.059,H*.323,H*.365,W*.877,'#ffffff',650);
      type(ctx,({active:'Active Learning Classroom',studio:'Production Studio',blended:'Blended Learning Room'})[r.layout],
        W*.059,H*.745,H*.195,W*.884,'#efd6a6',505);
    }
  });
}
function bridgeReturn({b,above,roof},{c,n,width,depth}){
  // The ceiling blades curl down each end of the glazed island. Keep the
  // bottom inside the plinth and the flare above head height (TELI 57,59).
  const profile=new Shape();
  const high=roof-.468;
  profile.moveTo(-.017,.074);
  profile.lineTo(-.017,high);
  profile.lineTo(.718,high);
  profile.bezierCurveTo(.253,high-.082,.079,high-.481,.074,2.291);
  profile.bezierCurveTo(.06,1.313,.055,.39,.025,.074);
  profile.closePath();
  const wall=along(c,n,width/2);
  const count=Math.round((depth-.238)/.263);
  for(let i=0;i<count;i++){
    const pos=add(wall,n,(i+.5-count/2)*.263-.046);
    above.relief(pos,0,n,profile,1,1,.092,0xe6e4df,'solid');
    b.lighting?.stamp(pos,.232,.045,n,0,.149,.861);
  }
}
// The window-side photographs of Rooms 6 and 16 show clear mullions, a
// recessed sill and an unlabelled dark door at the far end. This is an
// interior landmark only. The route still ends at the mapped room area.
function windowBay({b,above,plan},c,n,width,depth){
  const at=(x,z)=>place(c,n,x,z);
  const p=at(width/2-.116,depth/2-.772),back=[-n[1],n[0]];
  b.box(p,1.128,1.079,2.244,.039,0x545453,'metal',back);
  b.box(add(p,back,.024),1.084,.983,2.139,.018,0x424144,'solid',back);
  for(const y of [.94,1.071])b.box(place(p,back,.401,.052),y,.053,.067,.037,metal,'metal',back);
  b.box(place(p,back,.337,.089),1.071,.184,.024,.025,0xd6d6d6,'metal',back);
  // White return by the end door. Keep the centre of the signed frontage clear.
  const w=width/2-.98;
  const lining=at(width/2-.104-w/2,depth/2-.134);
  b.box(lining,1.367,w,2.709,.118,white,'solid',n);
  b.box(add(lining,n,-.068),.076,w,.123,.025,0xd1cec6,'metal',n);
  // The outer north façade already supplies the glass and vertical bars.
  // Join the sill, reveals and soffit to it instead of glazing this bay twice.
  const reveal=c[1]-depth/2-bounds(plan.outline).y0;
  const z=-depth/2-reveal/2;
  for(const i of [-1,1])b.box(at(i*(width/2-.052),z),1.35,.102,2.7,reveal,white,'solid',n);
  b.box(at(0,z+.168),.154,width-.114,.302,reveal+.337,0xe6e3db,'solid',n);
  b.box(at(0,z+.184),.319,width-.109,.037,reveal+.378,0xfdfaf3,'solid',n);
  above.box(at(0,z),2.658,width,.093,reveal+.027,white,'solid',n);
  for(let i=-1;i<=1;i++)for(const j of [-1,1])spot(above,at(i*width*.294,j*.737),2.821);
}

function roomEnvelope(ctx,r){
  const {b,above}=ctx;
  const {p,n,width,depth,c}=frontage(r);
  const study=r.layout==='study',studio=r.layout==='studio',present=r.layout==='active'&&r.codes[0]==='CPD-2.25';
  const tint={cherry:0xce8d68,maple:0xf7d5a1};
  const key=r.number===12?'loopPile':r.finish==='carpet'?r.number<=11?'quarters':'planks':
    studio||r.layout==='blended'?'stripe':'boards';
  if(r.layout!=='active'){
    const floor=studio?0x77706a:r.layout==='blended'?0xe3dea2:r.number===12?0xc3bdb6:r.finish==='carpet'?0xcdc9c1:tint[r.finish];
    b.plate(r.outline,.014,floor,key);
    if(r.number===13)b.plate(arc(c,1.491,0,Math.PI*2,54).slice(0,-1),.017,0x876c50,'loopPile');
  }
  const at=(x,z)=>place(p,n,x,z);
  const left=at(-width/2+.043,-.049),right=at(width/2-.043,-.049);
  const end=add(c,n,-depth/2+.07);
  const h=study?2.701:3.039;
  if(r.pairedFronts)teachingFront(ctx,r,h);
  else{
    jamb(b,left,right,h,study?1.339:1.812);
    const mask=at(0,.006);
    pane(b,along(mask,n,-width/2+.056),along(mask,n,width/2-.056),study?.175:.373,study?1.674:1.448,'etch');
  }
  b.box(at(0,-.028),h+.074,width,.176,.17,white,'solid',n);
  if(r.number===20||r.number===21){
    // Mirrored white infill with narrow, striped vision panels by the display.
    const {side}=studyOrientation(r);
    for(const [offset,w] of [[.584,.677],[1.597,.771]]){
      const u=side*(width/2-offset);
      b.box(at(u,-.132),h/2,w,h,.109,white,'solid',n);
      b.box(at(u,-.194),.062,w,.103,.018,0xdadad6,'solid',n);
      for(const j of [-1,1])b.box(at(u+j*w/2,-.139),h/2,.019,h,.117,metal,'metal',n);
    }
  }
  if(!study&&!r.pairedFronts){
    const sideWidth=width*.232;
    for(const side of [-1,1]){
      const edge=at(side*(width/2-sideWidth/2),-.053);
      b.box(edge,h/2,sideWidth,h,.149,present?0xbb7444:white,present?'veneer':'solid',n);
    }
  }
  const mobile=r.codes[0]==='CPD-2.77';
  const glassBack=present||mobile||study&&[7,8,9,10,12,13,18,19].includes(r.number);
  if(study&&[6,16].includes(r.number))windowBay(ctx,c,n,width,depth);
  else if(r.number===15){
    // Freestanding monitor against a glazed return beside the board.
    const split=width/2-1.711;
    b.box(along(end,n,-.8555),h/2,width-1.711,h,.118,white,'solid',n);
    const a=along(end,n,split),z=along(end,n,width/2);
    jamb(b,a,z,h,1.47);
    pane(b,a,z,.157,1.866,'etch');
  }else if(glassBack){
    const a=along(end,n,-width/2),z=along(end,n,width/2);
    jamb(b,a,z,h,1.556);
    if(study)pane(b,a,z,.175,1.674,'etch');
  }else b.box(end,h/2,width,h,.118,studio?0x146947:r.number===11?0xbacbb4:white,'solid',n);
  for(const sign of [-1,1]){
    const side=along(c,n,sign*(width/2-.052));
    const material=studio?'acoustic':present?'veneer':'solid';
    if((r.number===14||r.number===17)&&sign===-1){
      // Room 14 has a glazed end wall. In 17 the strip behind the
      // screen is solid, with a narrow light alongside the entry.
      const clear=r.number===14?depth:1.284;
      const a=add(side,n,depth/2-clear),z=add(side,n,depth/2);
      jamb(b,a,z,h,1.307);
      pane(b,a,z,.144,1.894,'etch');
      if(clear<depth)b.box(add(side,n,-clear/2),h/2,.102,h,depth-clear,white,'solid',n);
    }else if(mobile&&sign===1){
      // Southwest return of the window wall, visible below the curtains.
      const glass=depth*.527;
      jamb(b,add(side,n,-depth/2),add(side,n,glass-depth/2),h,1.584);
      b.box(add(side,n,glass/2),h/2,.102,h,depth-glass,white,'solid',n);
    }else b.box(side,h/2,.102,h,depth-.013,studio?0x653633:present?0xc27847:r.number===11?0xbacbb4:white,material,n);
    b.box(along(side,n,-.054*sign),.067,.023,.134,depth-.12,0xaca89f,'metal',n);
  }
  // Hide the ceiling with the rest of the upper fixtures in floor view.
  const ceiling=study?2.893:3.282;
  above.box(c,ceiling,width,.128,depth,studio?0x403b3a:white,'solid',n);
  for(const sign of [-1,1]){
    const side=along(c,n,sign*(width/2-.043));
    above.box(side,(h+ceiling)/2,.152,ceiling-h+.027,depth,white,'solid',n);
    above.box(add(c,n,sign*(depth/2-.047)),(h+ceiling)/2,width,ceiling-h+.017,.136,white,'solid',n);
  }
  if(study){
    // Recessed border, a vent and wall controls visible in the room photos.
    const inset=Math.min(.843,width*.224);
    const control=at(width/2-.115,-.573);
    b.box(control,1.281,.042,.161,.202,0xe8e5df,'solid',n);
    for(const j of [-1,0,1])b.box(place(control,n,-.024,j*.058),1.284,.011,.074,.044,0xb8b6b2,'solid',n);
    const vent=at(0,-.227);
    above.box(vent,2.818,inset*2,.035,.152,0x665f55,'metal',n);
    for(let j=-3;j<=3;j++)above.box(add(vent,n,j*.023),2.798,inset*2,.015,.011,0xd7d7cf,'metal',n);
    for(const sign of [-1,1]){
      const offset=sign*(width/2-.35);
      stripLight(above,at(offset,-.438),at(offset,.438-depth),2.821,.062);
      stripLight(above,at(-width/2+.35,sign===1?-.433:.433-depth),at(width/2-.35,sign===1?-.433:.433-depth),2.82,.053);
    }
    spot(above,c,2.809);
    if(r.number===22)for(let i=-2;i<=2;i++)spot(above,at(i*.738,.428-depth),2.814);
  }
  if(study)studyTrim(ctx,r,{n,c,width,depth});
  if(Array.isArray(r.front))bridgeReturn(ctx,{c,n,width,depth});
  if(!r.pairedFronts)plaque(ctx,r);
}
function studyTrim(ctx,r,{n,c,width:w,depth:d}){
  const {b,above,roof}=ctx;
  const back=n.map(x=>-x),end=add(c,n,-d/2);
  const at=(u,v)=>place(c,n,u,v);
  const light=ctx.plan.key==='1'?roof-.079:roof-.271;
  if(r.number===4){
    // The two frames are on the long wall opposite the glazing (ITS sr04).
    for(const s of [-1,1])frame(ctx,at(s*1.133,-d/2+.173),n,s<0?0:1);
  }
  if(r.number===5){
    // Flush cabinet and push plate on the return of the ten-seat room.
    const side=[n[1],-n[0]],q=at(-w/2+.115,-.598);
    b.box(q,1.184,.776,2.32,.024,0xc2bbb2,'metal',side);
    b.box(add(q,side,.013),1.182,.753,2.302,.011,white,'solid',side);
    b.box(place(q,side,-.289,.025),1.049,.028,.177,.019,metal,'metal',side);
    b.box(place(q,side,.137,.028),1.838,.102,.021,.014,metal,'metal',side);
  }
  if([5,15,17].includes(r.number)){
    // Wall art breaks up the core at the change of direction. These
    // are original landscape studies like those in the TELI 29/39 views.
    const normal=r.number===5?back:face.w;
    const p=r.number===5?end:along(c,n,-w/2);
    const len=r.number===5?w:d;
    const j=add(p,normal,.043);
    frame(ctx,j,normal,r.number%3);
    b.box(p,.087,len-.021,.136,.031,0xb8b8b4,'metal',normal);
    for(const sign of [-1,1]){
      const q=place(p,normal,sign*.853,.511);
      spot(above,q,light);
      b.lighting?.stamp(q,.26,.21,normal,3,1.161,.944);
    }
  }
  if(r.number===9||r.number===21){
    const normal=face.w;
    const p=r.number===9?along(c,n,-w/2):end;
    const len=r.number===9?d:w;
    // Low apron below the picture rail at the west end of the two pairs.
    b.box(add(p,normal,.018),1.368,len-.052,2.674,.042,0xf0e0ce,r.number===9?'facing':'veneer',normal);
    b.box(add(p,normal,.043),.068,len-.044,.117,.027,0x857970,'metal',normal);
    frame(ctx,add(p,normal,.083),normal,1);
    stripLight(above,place(p,normal,.211-len/2,.546),place(p,normal,len/2-.211,.546),light,.047);
    b.lighting?.stamp(add(p,normal,.492),len-.374,.071,normal,3,1.122,.831);
  }
}
function desk({b,group,above,roof},r,upper){
  const {w,d,c}=bounds(r.outline);
  const stone=upper?0x524b47:0x715843;
  const rim=rounded(c,w-.089,d-.085,upper?.819:.678,face.s,10);
  const shelf=rounded(c,w-.193,d-.169,upper?.77:.639,face.s,10);
  const cutout=rounded(add(c,face.s,.102),w-1.029,d-1.034,.434,face.s,8);
  const front=upper?0xb0ca65:0xdfb076;
  panel(b,rounded(c,w-.262,d-.267,.588),.018,.128,0x403b35,'metal');
  skin(b,shelf,.127,1.048,front,upper?'solid':'veneer');
  skin(b,cutout,.759,1.093,stone);
  skin(b,rim,1.044,1.098,stone);
  b.plate(rim,1.098,stone,'solid',[cutout]);
  b.plate(shelf,.77,0xa28166,'veneer');
  b.lighting?.stamp(c,w-.423,d-.457,face.s,0,.684,.873);
  for(let j=-1;j<=1;j++){
    const p=place(c,face.s,j*w*.248,-.269);
    b.box(p,.811,.259,.041,.143,ink,'solid',face.s);
    b.box(p,.96,.055,.286,.046,metal,'metal');
    display(b,p,face.s,1.181,.623);
    b.box(add(p,face.s,.283),.788,.371,.019,.143,ink);
    // Only Counter 1 has the cluster of pendant shades in TELI 05.
    if(upper)continue;
    const q=place(p,face.s,.019,-.36);
    const top=roof-.343;
    above.post(q,(top+2.27)/2,top-2.27,.009,0x575452,'metal');
    above.post(q,2.283,.135,.087,metal,'metal');
    for(let i=0;i<8;i++)above.post(q,2.247-i*.027,.028,.132+i*.021,0xffffff,'lamp');
    above.post(q,2.043,.016,.279,0xdbb78b,'metal');
  }
  const label=add(c,face.n,d/2-.066);
  text(group,label,face.n,.659,2.116,.195,upper?'Zone N':'Service Counter 1','#333832',610);
  // Low upright information stand and an angled fan of leaflets.
  const edge=place(c,face.s,w/2-.291,.081);
  b.box(edge,1.115,.193,.027,.364,0x585554,'metal');
  b.box(edge,1.269,.042,.299,.358,0xd4dbcc,'solid');
  text(group,add(edge,face.e,.025),face.e,1.275,.247,.229,'i','#3f654e',680);
  for(let j=0;j<4;j++){
    const q=place(c,face.s,w*.268+.083*j,d/2-.299);
    b.box(q,1.122,.076,.039,.199,[0x788e77,0xb79057,0xa17e74,0x678798][j]);
  }
  if(upper){
    // Gold slats fall into the wall at the turn. The lines of light
    // continue along the passage towards the Room 12 screening bands.
    const cap=rounded(place(c,face.s,-2.062,-.462),12.946,7.743,1.492);
    panel(above,cap,roof-.524,roof-.163,0xe4b45d,'veneer');
    for(let i=-14;i<=14;i++){
      const q=place(c,face.s,-2.059,i*.227-.448);
      const span=12.635-.018*Math.max(0,Math.abs(i)-6)**2;
      above.box(q,roof-.527,span,.009,.01,0x96672b,'solid',face.s);
    }
    for(let j=-3;j<=3;j++)for(let i=-1;i<=1;i++){
      const q=place(c,face.s,i*3.522-2.025+.239*(j%2),j*.896-.437);
      stripLight(above,add(q,face.w,.684),add(q,face.e,.864),roof-.553,.071);
    }
  }else{
    const cap=rounded(c,w+.873,d+.731,1.087);
    panel(above,cap,roof-.253,roof-.174,0x665442);
    for(let k=-9;k<=9;k++){
      const q=place(c,face.s,k*.263);
      above.box(q,roof-.362,.096,.204,d+.49-.019*k*k,0xe6b885,'veneer');
    }
    const q=place(c,face.s,-w/2+.214,.004);
    b.box(q,1.365,.116,2.706,1.667,0xe8b57d,'veneer');
    text(group,add(q,face.e,.068),face.e,2.121,1.505,.268,'Welcome','#fff4d2',420);
  }
}
function machines({b},r){
  const {w,d,c}=bounds(r.outline),n=w>d?face.s:face.e;
  const len=Math.max(w,d),count=Math.max(1,Math.floor(len/.926));
  for(let i=0;i<count;i++){
    const p=along(c,n,(i+.5-count/2)*len/count);
    b.box(p,.448,.708,.896,.648,white,'solid',n);
    b.box(add(p,n,-.2),.972,.701,.193,.227,0xd8d9d3,'solid',n);
    b.box(p,1.116,.723,.117,.615,0xd8dcd9,'solid',n);
    b.box(add(p,n,-.011),1.222,.472,.107,.451,0x616360,'solid',n);
    for(const y of [.279,.511,.751])b.box(add(p,n,.326),y,.613,.043,.026,0x3d3d40,'solid',n);
    b.box(place(p,n,.142,.311),1.109,.239,.12,.066,ink,'solid',n);
  }
}
function centrepiece({b,above,roof},r){
  const {c}=bounds(r.outline);
  panel(b,rounded(c,1.348,1.356,.115),.021,.768,0x48372f);
  // Irregular bronze forms above the yellow plinth, read as the artwork
  // marker on the bridge, without copying the artist's figure.
  const bronze=0xad8054;
  for(let i=0;i<3;i++){
    b.oval([c[0]+(i-1)*.288,c[1]+.097*Math.sin(i*4)],1.632+i*.203,
      .439,1.732+i*.318,.461,bronze,'metal',[.191*i,.273*i,.227*(i-1)]);
  }
  const circles=arc(c,2.923,0,Math.PI*2,52);
  skin(above,circles,roof-.312,roof,white,'solid',false);
  edges(circles,(a,z)=>stripLight(above,a,z,roof-.317,.076),false);
}
function partitions(ctx,block){
  const {b,above,group,roof}=ctx;
  const {p,n,c,width,depth}=frontage(block),kind=block.kind;
  if(kind==='quiet'){
    // TELI 09–11 show a solid blue wall behind the PCs. The
    // opening is at the east end, beyond the last workstation.
    const bay=width>14?0:2.217;
    b.box(along(p,n,-bay/2),1.364,width-bay,2.735,.088,blue,'solid',n);
    above.box(along(p,n,-bay/2),(roof+2.73)/2,width-bay,roof-2.72,.088,blue,'solid',n);
    if(bay){
      const q=along(p,n,(width-bay)/2);
      b.box(q,1.243,bay,2.491,.089,0x74503a,'veneer',n);
      b.box(q,2.654,bay,.327,.092,blue,'solid',n);
      above.box(q,(roof+2.791)/2,bay,roof-2.784,.094,blue,'solid',n);
      for(const s of [-1,1]){
        b.box(place(q,n,.437*s,.051),1.644,.235,.667,.024,0x748484,'glass',n);
        b.box(place(q,n,.068*s,.085),1.103,.023,.353,.036,metal,'metal',n);
      }
    }
    b.box(add(c,n,.066-depth/2),1.391,width,2.782,.149,blue,'solid',n);
    for(let k of [-1,1]){
      b.box(along(c,n,k*(width/2-.073)),1.323,.142,2.646,depth,white,'solid',n);
    }
    if(width<14)text(group,place(p,n,(width-2.217)/2,.058),n,2.638,1.536,.167,'Quiet Study   靜修區','#fcfbf9');
    const count=Math.max(1,Math.floor(width/1.259));
    for(let i=0;i<count;i++){
      const pos=place(c,n,(i+.5-count*.5)*1.212,-depth/2+.696);
      table(b,pos,1.185,.731,n,oak);
      chair(b,add(pos,n,.638),[-n[0],-n[1]],0x9a5256);
    }
    return;
  }
  if(kind==='slats'){
    for(let i=-9;i<=9;i++){
      const q=place(c,face.e,i*.322,.293*Math.sin(i*.316));
      b.box(q,1.222,.081,2.444,.226,oak,'veneer',face.e);
      above.box(q,(roof+2.416)/2,.081,roof-2.416,.226,oak,'veneer',face.e);
    }
    return;
  }
  // Mask only the opaque service core or neighbouring teaching block.
  if(kind==='neighbours'&&!ctx.labels)return;
  if(kind==='service'||kind==='core'||kind==='neighbours'){
    const finish=0xf6f5ef;
    function solid(at,w,d){
      b.box(at,1.21,w,2.42,d,finish,'solid',n);
      b.box(at,.069,w+.024,.134,d+.024,0x888682,'metal',n);
      above.box(at,(roof+2.415)/2,w,roof-2.414,d,finish,'solid',n);
    }
    if(!ctx.labels&&block.label==='Run Run Shaw'){
      // Keep the continuous transfer shaft clear behind the public fascia.
      const [x,y]=ctx.plan.gridOrigin;
      const piece=(a,b,s,t)=>solid([(a+b)/2-x,y-(s+t)/2],b-a,t-s);
      piece(-317.13,-309.48,40.22,44.48);
      piece(-306.78,-299.56,40.22,44.48);
      piece(-309.48,-306.78,40.22,40.99);
      piece(-309.48,-306.78,43.69,44.48);
    }else if(!ctx.labels&&ctx.plan.key==='2'&&block.label==='Washrooms'&&n[0]===-1&&depth>8){
      // The south service volume stops at the west reveal of 2.37.
      solid(add(c,n,1.059),width,depth-2.118);
    }else solid(c,width,depth);
    if(kind==='service'){
      // The blue grille wraps the Learning Environment Services counter
      // opposite the carrels (TELI 23), a landmark on the west aisle.
      const panels=Math.ceil(width/1.59);
      b.box(add(p,n,.034),.727,width-.117,1.136,.052,0x0974b2,'solid',n);
      b.box(add(p,n,.044),1.591,width-.119,.621,.051,0x778b91,'metal',n);
      for(let j=0;j<=panels;j++)b.box(place(p,n,(j/panels-.5)*(width-.129),.075),1,.042,1.819,.055,white,'metal',n);
      for(let j=0;j<=18;j++){
        const y=.161+j*.092;
        b.box(add(p,n,.092),y,width-.173,.017,.041,j>=13?0xd7d7c6:0x42a2bd,'metal',n);
      }
      b.box(add(p,n,.079),1.949,width-.051,.088,.184,white,'solid',n);
      text(group,add(p,n,.118),n,2.494,7.736,.436,'Learning Environment Services','#353f4b');
      for(let i=-2;i<=2;i++)spot(above,place(p,n,i*2.441,.922),roof-.044);
    }
    if(kind==='core'&&block.label){
      const w=Math.min(2.038,width-.214);
      b.box(add(p,n,.019),1.669,w,.348,.042,0x485655,'metal',n);
      text(group,add(p,n,.046),n,1.669,w-.084,.212,block.label,'#ffffff');
    }
  }
}
function guideSigns({b,group,plan}){
  // One landmark per area at standing eye line. Floor-plan tags do not
  // become floating text in the street view.
  for(const tag of plan.tags){
    if(!/^[A-S]( |$)/.test(tag.text))continue;
    const column=plan.blocks.filter(o=>o.kind==='column'||o.kind==='core').map(o=>bounds(o.outline))
      .sort((a,z)=>Math.hypot(tag.at[0]-a.c[0],tag.at[1]-a.c[1])-Math.hypot(tag.at[0]-z.c[0],tag.at[1]-z.c[1]))[0];
    const [x,y]=tag.at,dx=x-column.c[0],dz=y-column.c[1];
    if(Math.hypot(dx,dz)>11.416||column.w>1)continue;
    const n=Math.abs(dx)>Math.abs(dz)?(dx>0?face.e:face.w):(dz>0?face.s:face.n);
    const p=add(column.c,n,column.w*.5+.016);
    const letter=tag.text[0];
    b.box(p,1.793,.381,.512,.025,0x364341,'metal',n);
    print(group,add(p,n,.017),n,1.793,.365,.494,(ctx,w,h)=>{
      type(ctx,letter,w*.5,h*.404,h*.61,w*.875,'#ffffff',480,'center');
      type(ctx,'ZONE   '+plan.key+'/F',w*.5,h*.839,h*.103,w*.863,'#e9d6ab',630,'center');
    });
  }
}
export function openArea(ctx,obj){
  return southAisle(ctx,obj)||northAisle(ctx,obj)||academicWing(ctx,obj)||
    workstation(ctx,obj)||lounge(ctx,obj)||landmark(ctx,obj);
}
export function fitOut(ctx,furniture){
  for(const r of ctx.plan.rooms){
    if(r.layout==='help'){desk(ctx,r,false);continue}
    if(r.layout==='mural'){waiting(ctx,r);continue}
    roomEnvelope(ctx,r);
    if(r.layout==='study')studyTable(furniture(r),r);
    else academic({...ctx,b:furniture(r)},r);
  }
  for(const obj of ctx.plan.blocks){
    switch(obj.kind){
      case 'stairWell':case 'column':break;
      case 'deskN':desk(ctx,obj,true);break;
      case 'sculpture':centrepiece(ctx,obj);break;
      case 'printers':machines(ctx,obj);break;
      default:if(!openArea({...ctx,b:furniture(obj)},obj))partitions(ctx,obj);
    }
  }
  guideSigns(ctx);
}

import * as T from 'three';
import {add,along} from './batch.js';
import {forms,upholstered,shell} from './leSeating.js';
import {idsSeats} from './idsSeats.js';

const metal=0x454341,rubber=0x242421,cap=0x595752,aluminium=0xb0aea7;

function mouldedRear(){
  return shell([[.098,.067,.052],[.216,.192,.05],[.225,.202,.042],[.225,.202,.017],[.204,.196,.009]],
    (u,v,w,h,lip)=>{
      const x=u*w,y=.698+v*h-.016*u*u;
      return [x,y,.166+(y-.45)*.157-.917*x*x+lip];
    });
}

function theatreBack(){
  // Deep upholstered top roll, tall sides and a shallow lumbar curve.
  return shell([[.049,.053,.067],[.142,.236,.063],[.213,.316,.057],[.239,.344,.038],
      [.239,.344,-.041],[.218,.332,-.058],[.172,.271,-.069],[.129,.193,-.069],
      [.087,.119,-.069],[.043,.058,-.069]],
    (u,v,w,h,lip)=>{
      const x=u*w,y=.797+v*h-.013*u*u;
      return [x,y,.145+(y-.433)*.141-.618*x*x+lip-.023*Math.cos((y-.797)*9.1)];
    });
}

function fixedUnit(b,v,seat,n,code){
  const {x,z,tier:y}=seat;
  const at=(dx,dz)=>add(along([x,z],n,dx),n,dz);
  const part=(dx,h,dz,w,t,d,c,k='metal')=>b.box(at(dx,dz),y+h,w,t,d,c,k,n);
  const half=v.seatWidth/2;
  part(0,.397,-.029,.381,.064,.266,metal);
  if(v.kk&&v.hall){
    // One pedestal per chair. Even in 101, which lists tables, the
    // panorama shows no continuous writing ledge across the aisle view.
    b.post(at(0,.023),y+.021,.041,.237,cap,'metal');
    b.post(at(0,.023),y+.207,.373,.086,metal,'metal');
    for(const s of [-1,1]){
      const u=(half-.047)*s;
      part(u,.443,.021,.041,.297,.274,0x282f37,'labPaint');
      part(u,.595,.004,.068,.047,.351,0x26292c,'leather');
      part(u,.638,.164,.038,.386,.054,metal);
    }
    part(half-.069,.443,-.065,.021,.284,.307,cap,'labPaint');
    return;
  }
  for(const s of [-1,1]){
    const u=(half-.047)*s;
    part(u,.018,.033,.066,.034,.383,cap);
    part(u,.232,.061,.042,.398,.127,metal);
    part(u,.425,.094,.028,.219,.086,cap);
    part(u,.539,.011,.039,.152,.185,metal);
    part(u,.616,-.013,.053,.037,.337,rubber,'leather');
    part(u,.652,.139,.026,.397,.049,cap);
  }
  if(v.folding){
    part(half-.072,.511,-.146,.046,.182,.087,cap);
    part(half-.093,.652,-.141,.094,.029,.067,metal);
    part(half-.123,.686,-.243,.027,.046,.249,cap);
    b.cushion(at(.096,-.299),y+.715,.334,.031,.26,0x313134,'labPaint',seat.angle);
    return;
  }
  // White laminate ledge with a dark pencil rail and a folded steel
  // bracket. Each short piece turns with its seat in the fan.
  const width=v.seatWidth/Math.max(.93,n[1]);
  const ledge=code?.startsWith('MWT');
  part(0,.718,-.393,width-.014,ledge?.024:.044,.27,ledge?0x888887:0x8f7960);
  part(0,.738,-.393,width-.015,.019,.263,ledge?0xf8f7f4:0xeeeae0,'labPaint');
  part(0,.752,-.515,width-.018,.021,.019,ledge?0x656567:0x706054);
  part(-half+.043,.372,-.434,.033,.691,.064,cap);
  part(-half+.043,.666,-.395,.041,.065,.248,metal);
  // The Meng Wah ledges sit on metal brackets with visible space below.
  if(ledge)return;
  const chow=code==='CBA'||code==='CBC';
  const finish=code==='CBA'?0xe2ddcc:code==='CBC'?0x363535:v.cross?0x6c5c4e:0xcd9f72;
  part(0,.514,-.48,width-.013,.265,.02,finish,chow?'labPaint':'walnut');
  if(v.cross)part(0,.653,-.481,width-.008,.028,.027,rubber);
}

// The moulded shell curves into a low arm at each side. The high back
// has a solid rolled lip and the writing paddle wraps around the sitter.
function swivelForms(){
  return {
    back:shell([[.38,.013],[.85,.012],[1,.006],[1,-.006],[.85,-.012],[.38,-.013]],
      (u,v,r,lip)=>{
        const h=v*r,x=u*r*(.213-.021*h);
        return [x,.658+h*.231-.019*u*u,.185+.058*h-x*x*1.32+lip];
      },false,16),
    base:shell([[.47,.445],[.925,.456],[1,.444],[.98,.422],[.72,.417]],
      (u,v,r,y)=>[u*r*.224,y+.031*u*u-.022*v*v*v,-.032-v*r*.211],false,16),
    tablet:shell([[.972,.711],[1,.707],[1,.691],[.978,.687]],
      (u,t,r,y)=>[.026+u*.241*r,y,-.263-t*.141*r+.039*u*u],false,20),
    basket:new T.LatheGeometry([
      [.241,.078],[.273,.092],[.275,.127],[.258,.127],[.248,.113]
    ].map(([r,h])=>new T.Vector2(r,h)),16)
  };
}

// Axles and stems run into the base. Only the castor tyres need end caps.
const stem=new T.CylinderGeometry(.5,.5,1,6,1,true);
const wheel=new T.CylinderGeometry(.5,.5,1,8);
function looseUnit(b,v,seat,n){
  const {x,z,tier:y,shade}=seat;
  const at=(dx,dz)=>add(along([x,z],n,dx),n,dz);
  const pt=(dx,dy,dz)=>{
    const [u,w]=at(dx,dz);
    return [u,y+dy,w];
  };
  const frame=v.tubular?0x2a2827:v.lower?0x433d38:aluminium;
  const pipe=(a,c,d,col=frame)=>b.pipe(pt(...a),pt(...c),d,col,'metal');
  if(v.swivel){
    b.post([x,z],y+.097,.042,.51,0x747477,'acoustic');
    b.post([x,z],y+.39,.036,.313,0x5a5a5a,'metal');
    // Three radial supports leave open space for bags above the tray.
    for(let i=0;i<3;i++){
      const a=2*Math.PI*i/3,u=Math.sin(a),d=Math.cos(a);
      b.deck(pt(.262*u,.107,.262*d),pt(.226*u,.279,.226*d),.059,.024,0xb9bbb9,'labPaint');
      b.deck(pt(.226*u,.279,.226*d),pt(.134*u,.387,.134*d),.059,.026,0xb9bbb9,'labPaint');
    }
    for(let i=0;i<6;i++){
      const a=Math.PI*i/3,u=.231*Math.cos(a),d=.231*Math.sin(a);
      b.pipe(pt(u,.032,d),pt(u,.089,d),.03,metal,'metal',stem);
      b.pipe(pt(u-.018,.032,d),pt(u+.018,.032,d),.064,rubber,'solid',wheel);
    }
    for(const s of [-1,1]){
      b.deck(pt(s*.182,.456,.012),pt(s*.228,.557,.014),.141,.024,shade,'labPaint');
      b.deck(pt(s*.228,.557,.014),pt(s*.181,.583,.131),.056,.024,shade,'labPaint');
    }
  }else{
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        pipe([s*.214,.027,t*.216],[s*.176,.402,t*.143],.024);
        b.post(at(s*.214,t*.216),y+.026,.043,.033,rubber);
      }
      pipe([s*.174,.409,-.169],[s*.174,.409,.158],.023);
    }
  }
  b.box(at(0,.02),y+.404,.374,.026,.289,metal,'metal',n);
  if(!v.swivel)for(const s of [-1,1])
    pipe([s*.173,.385,.132],[s*.171,.569,.165],.027,v.tubular?frame:aluminium);
  pipe([.162,.398,-.035],[.237,.429,-.134],.029);
  pipe([.237,.429,-.134],[.232,.685,-.147],.031);
  b.box(at(.208,-.172),y+(v.swivel?.667:.661),.087,.045,.122,cap,'metal',n);
}

// In HKU ITS's stage photograph (20250314_063118612) the empty seats
// are tipped up. The pale moulded underside shows below the brown back.
function graduateBank(b,{venue:v,rows,seats}){
  const back=shell([[.157,.203,.065],[.212,.28,.053],[.23,.301,.031],
    [.231,.302,-.038],[.209,.285,-.068],[.154,.206,-.075],[.074,.103,-.075]],
    (u,t,w,h,lip)=>{
      const x=u*w*(1-.042*t),y=.719+t*h-.022*u*u;
      return [x,y,.137+.164*(y-.433)-.54*x*x-.017*Math.cos((y-.719)*9)+lip];
    },false,16);
  const lean=.147;
  const pan=shell([[.186,.211,.025],[.211,.239,.037],[.221,.259,.071],
    [.221,.259,.123],[.21,.243,.149],[.194,.228,.149]],
    (u,t,w,h,depth)=>{
      const y=.4+t*h-.008*u*u*(1+t);
      return [u*w*(1-.041*t),y,lean*(y-.4)-depth];
    },false,16);
  // Use the hall's perforated finish on the central field alone. Turn
  // its grid diagonally and let the mip levels filter it up the rake.
  const grille=new T.PlaneGeometry(.324,.256);
  const {position,uv}=grille.attributes;
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i);
    uv.setXY(i,.69*(x+y),.69*(y-x));
  }
  grille.rotateY(Math.PI).rotateX(Math.atan(lean)).translate(0,.436,lean*.036-.151);
  const arm=shell([[.02,.176,.633],[.024,.19,.627],[.024,.189,.604],[.02,.181,.597]],
    (u,t,w,d,y)=>[u*w,y-.008*u*u,-.034-t*d],false,12);
  const transform=new T.Matrix4(),n=[0,1];
  for(const {x,z,tier:y,shade} of seats){
    transform.makeTranslation(x,y,z);
    b.emit('fabric',back,transform,shade);
    b.emit('labPaint',pan,transform,0xd1ccc2);
    b.emit('acoustic',grille,transform,0xcac6be);
    b.box([x,z-.122],y+.593,.047,.021,.008,0x645e55,'metal');
    b.box([x,z+.004],y+.381,.497,.051,.164,0x625953,'metal');
    b.box([x,z+.129],y+.466,.497,.052,.069,0x625953,'metal');
    b.lighting.stamp([x,z],.282,.281,n,0,.389,.622);
  }
  // Each bank shares uprights. Pull in the two end plates so that a
  // person in either aisle can pass within the existing walk envelope.
  for(const {blocks,tier:y,z} of rows)for(const bank of blocks){
    for(let i=0;i<=bank.count;i++){
      const inset=i===0?.024:i===bank.count?-.024:0;
      const x=bank.x-bank.w/2+v.seatWidth*i+inset;
      b.box([x,z+.028],y+.016,.048,.032,.368,0x968976,'metal');
      b.box([x,z+.037],y+.222,.038,.395,.139,0x807668,'metal');
      b.box([x,z+.011],y+.473,.044,.261,.317,0x90877c,'labPaint');
      b.emit('labPaint',arm,transform.makeTranslation(x,y,z),0xb9afa0);
      b.lighting.stamp([x,z+.028],.052,.368,n,0,.123,.956);
    }
  }
  for(const g of [arm,grille,pan,back])g.dispose();
}

export function venueSeating(b,plan,code){
  const {venue:v,seats}=plan;
  if(v.graduate)return graduateBank(b,plan);
  if(code==='MW103')return idsSeats(b,{seats},true);
  const mould=v.swivel?swivelForms():forms({tiered:v.fixed,modern:!v.fixed&&!v.tubular});
  const mengTheatre=code?.startsWith('MWT');
  const tall=v.highBack||code==='CBC';
  if(tall){mould.back.dispose();mould.back=theatreBack()}
  const rear=v.fixed&&!tall?mouldedRear():null;
  const transform=new T.Matrix4();
  for(const [i,seat] of seats.entries()){
    const {x,z,tier:y}=seat;
    const rotation=seat.angle+(v.swivel?.117*Math.sin(i*6.833):0);
    const n=[Math.sin(rotation),Math.cos(rotation)];
    transform.makeRotationY(rotation).setPosition(x,y,z);
    // Grey upholstery with occasional mauve seats in the CBA gallery.
    // Keep the arrangement and row counts from the room study.
    const fabric=code==='CBA'?{...seat,shade:i%11===3?0xa27e94:i%3?0x929198:0x827f88}:seat;
    upholstered(b,mould,transform,fabric,v.fixed?'fabric':'labPaint');
    if(v.fixed){
      if(rear){
        const textile=mengTheatre||code==='CBA';
        b.emit(textile?'fabric':'walnut',rear,transform,textile?fabric.shade:0xe2aa6d);
      }
      fixedUnit(b,v,seat,n,code);
    }else{
      looseUnit(b,v,seat,n);
      if(mould.basket)b.emit('labPaint',mould.basket,transform,0xd3d5d5);
      const finish=seat.tablet??v.tablet??(v.swivel?0xf2f0ec:0x464340);
      b.emit(v.tubular&&seat.tablet==null?'walnut':'labPaint',mould.tablet,transform,finish);
    }
    b.lighting.stamp([x,z],.281,.319,n,0,.468,.641);
    if(v.kk&&v.hall)b.lighting.stamp([x,z],.207,.214,n,0,.184,.958);
    else if(v.fixed){
      for(const s of [-1,1])b.lighting.stamp(along([x,z],n,s*.213),.051,.339,n,0,.122,.971);
      if(!v.folding)b.lighting.stamp(add([x,z],n,-.441),.426,.056,n,0,.267,.404);
    }else if(v.swivel)b.lighting.stamp([x,z],.218,.229,n,0,.259,.889);
    else for(const u of [-.214,.214])for(const d of [-.216,.216])
      b.lighting.stamp(add(along([x,z],n,u),n,d),.033,.033,n,0,.101,.977);
  }
  rear?.dispose();
  for(const geo of Object.values(mould))geo.dispose();
}

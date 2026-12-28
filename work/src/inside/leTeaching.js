import * as T from 'three';
import {add,along,Batch,diff,unit} from './batch.js';
import {sign} from './fixtures.js';
import {projectedSlide,clock,lectern} from './teaching.js';
import {ceilingGrid,theatreSpan} from './leRooms.js';

const shell=0x393836,steel=0xb4b4ad,white=0xf6f2e7;

export function projection(b,x,h,z,dark=false,light=b){
  const body=dark?0x363535:0xe9e8e0;
  b.box([x,z],h,.537,.174,.394,body);
  b.box([x,z+.199],h,.491,.095,.013,0x4a4745);
  for(let i=0;i<11;i++)b.box([x-.219+i*.043,z+.207],h,.012,.079,.006,body);
  b.box([x+.13,z-.21],h,.211,.084,.051,0x3b3937);
  b.pipe([x-.123,h,z-.197],[x-.123,h,z-.242],.138,shell);
  b.pipe([x-.123,h,z-.241],[x-.123,h,z-.254],.105,0x517da1,'glass');
  light?.pipe([x-.123,h,z-.251],[x-.123,h,z-.257],.059,0xe7f3ff,'lamp');
  b.box([x+.16,z],h-.095,.066,.012,.139,steel,'brushed');
  for(const s of [-1,1]){
    b.box([x+s*.266,z+.044],h,.014,.106,.233,0x484744);
    for(let j=0;j<6;j++)b.box([x+s*.274,z+.044],h-.048+j*.019,.008,.009,.241,body);
    b.box([x+s*.163,z],h+.088,.031,.029,.284,shell);
  }
  b.box([x,z],h+.109,.36,.024,.075,shell);
  light?.box([x+.173,z+.21],h+.058,.027,.008,.012,0x72dc96,'lamp');
  const lead=[[x+.12,h+.043,z+.208],[x+.107,h+.078,z+.261],[x+.065,h+.17,z+.263],
    [x+.029,h+.215,z+.189],[x+.023,h+.216,z]];
  for(let i=1;i<lead.length;i++)b.pipe(lead[i-1],lead[i],.015,0x262525);
}

function screen(b,slides,item,plan){
  const {extension:e,height:h}=plan;
  const [width,height]=e.screen;
  const low=e.tiered?1.395:.921,cy=low+height/2;
  const z=e.projector;
  const cradle=h-(e.tiered?.546:.65);
  const fixed=new Batch(slides,b.shared);
  // LE1 has a larger retractable screen above the two lower screens.
  if(e.tiered){
    b.box([0,z],cradle+.235,5.736,.096,.087,0x272727,'metal');
    for(const x of [-2.26,0,2.26]){
      b.post([x,z],cradle+.384,.316,.039,0x292727,'metal');
      b.post([x,z],cradle+.163,.156,.074,shell);
      projection(b,x,cradle,z,x===0,x===0?null:fixed);
    }
    b.box([0,.233],4.032,4.7,.182,.192,steel,'brushed');
    b.box([0,.252],3.934,4.61,.041,.081,shell);
  }else{
    b.post([0,z],(cradle+h)/2,h-cradle,.054,shell,'metal');
    projection(b,0,cradle,z,false,fixed);
  }
  for(const x of e.centres){
    b.box([x,.316],low+height+.071,width+.104,.126,.147,0xcccac0,'brushed');
    fixed.box([x,.314],cy,width+.094,height+.072,.031,0x181a19);
    fixed.box([x,.319],low-.04,width+.104,.053,.071,0x171818);
  }
  fixed.flush();
  const slide=projectedSlide(slides,e.centres[0],cy,.334,width,height,item);
  if(e.tiered){
    const second=slide.clone();
    second.position.x=e.centres[1];
    slides.add(second);
  }
  return {slide,width,height};
}

// In LE6–8 the sliding board sits in a metal surround. A shorter
// writing surface under the clock is clear even with the screen down.
function slidingWall(b,e,clockX){
  const side=Math.sign(clockX),width=e.screen[0]+1.413;
  const upper=e.finish.darkBacking?0x343338:0xd8d8d4;
  b.box([0,.093],1.743,width+.121,1.873,.088,steel,'brushed');
  b.box([0,.155],2.187,width,.909,.042,upper,'labPaint');
  b.box([0,.179],1.298,width,.833,.039,0xf0f0ef,'labPaint');
  b.box([0,.194],1.721,width+.027,.033,.041,steel,'brushed');
  for(const x of [-1,1]){
    b.box([x*(width/2+.026),.173],1.741,.067,1.839,.112,0xcad0d0,'brushed');
    b.box([x*(width/2+.006),.231],1.741,.009,1.811,.006,shell);
  }
  b.box([0,.188],.842,width+.114,.057,.149,steel,'brushed');
  b.box([0,.259],.872,width+.114,.025,.012,0xcdcbc7,'metal');
  b.box([clockX,.068],2.249,.559,1.013,.058,0x28272a);
  const patch=clockX-side*.177;
  b.box([patch,.083],1.293,.858,.891,.061,steel,'brushed');
  b.box([patch,.124],1.302,.827,.838,.024,0xe3e4de,'labPaint');
  b.box([patch,.146],.862,.882,.021,.086,steel,'brushed');
  for(let i=0;i<3;i++){
    const x=side*(1.461+i*.151);
    b.pipe([x-.059,.883,.225],[x+.059,.883,.225],.023,[shell,0x34589b,0xa32421][i]);
  }
  b.box([0,.071],.254,.158,.081,.027,white);
}

function writingSurface(b,e,clockX){
  const w=e.tiered?8.326:Math.min(6.431,Math.abs(clockX)*2-.716);
  const high=e.tiered?2.866:2.112;
  b.box([0,.088],high-.617,w+.08,1.348,.082,steel,'brushed');
  b.box([0,.143],high-.619,w,1.275,.041,e.tiered?0xe1eee8:white,e.tiered?'glass':'solid');
  if(!e.tiered){
    // The extra upper rail and overlapping white surface are visible
    // opposite the clock even while the centre screen is down.
    const side=Math.sign(clockX),span=w*.56;
    b.box([-side*w*.22,.097],2.698,span+.064,1.131,.115,steel,'brushed');
    b.box([-side*w*.22,.167],2.703,span,1.082,.034,0xeaeae0);
    b.box([clockX,.077],2.701,.704,1.357,.056,shell);
    b.box([-side*(w/2+.093),.062],1.613,.163,3.228,.057,shell);
  }
  b.box([0,.169],high-1.29,w+.057,.027,.151,steel,'brushed');
  for(let k=0;k<4;k++)
    b.box([-w*.416+k*.16,.19],high-1.26,.145,.021,.023,[shell,0x43547a,0xa32421,shell][k]);
  for(const x of [-1.013,-.778,.588,.809]){
    b.box([x,.061],.324,.168,.084,.039,white);
    for(const dx of [-.039,.039]){
      for(const s of [-1,1])b.box([x+dx+s*.013,.084],.322,.006,.019,.009,shell);
    }
  }
}

export function podium(b,x,z){
  // Build in room coordinates so floor contacts and spill stay with the cart.
  const part=(dx,y,dz,w,h,d,c,key)=>b.box([x+dx,z+dz],y,w,h,d,c,key);
  const top=0x353433;
  part(0,.467,0,1.389,.704,.55,0xf3f0e6);
  part(0,.188,0,1.368,.111,.552,top,'metal');
  for(const dx of [-.645,.641]){
    part(dx,.131,0,.084,.169,.596,white,'metal');
    for(const dz of [-.231,.231])
      b.pipe([x+dx-.028,.05,z+dz],[x+dx+.028,.05,z+dz],.095,top,'metal');
  }
  part(0,.829,0,1.491,.05,.729,top);
  part(.478,.741,.05,.414,.778,.528,top);
  part(.478,1.147,.054,.477,.049,.561,0x393938,'metal');
  part(-.265,.998,.139,.32,.218,.026,0x2d3031);
  part(-.265,1,.121,.293,.196,.019,0x638488,'glass');
  part(-.265,.915,.132,.043,.124,.042,steel,'brushed');
  part(-.265,.881,-.107,.409,.016,.137,shell);
  const mic=[x+.59,1.426,z+.011];
  b.pipe([x+.59,1.16,z+.088],mic,.014,top,'metal');
  b.pipe(mic,[x+.57,1.493,z-.144],.014,top,'metal');
  b.oval([x+.57,z-.148],1.498,.035,.037,.068,0x272928);
  sign(b.parent,[x+.481,z+.316],[0,1],.97,.246,.125,(c,w,h)=>{
    c.font='700 '+h*.66+'px Georgia, serif';c.fillStyle='#fff3cb';
    c.textAlign='center';c.textBaseline='middle';c.fillText('HKU',w/2,h/2);
  },2);
}

export function monitor(b,p,n,y,top,w,feed){
  const h=w*.563;
  b.box(p,y,w+.043,h+.042,.069,0x202123,'metal',n);
  b.box(add(p,n,.038),y,w,h,.011,0x192525,'glass',n);
  // A reverse-facing monitor hangs between the projector rail and
  // each LE1 aisle. Model the bracket on the audience-facing side.
  const bracket=add(p,n,-.133);
  b.box(add(p,n,-.053),y,w*.854,h*.748,.051,0x343535,'solid',n);
  b.box(add(p,n,-.093),y,.247,.18,.036,0x525153,'metal',n);
  for(const sign of [-1,1]){
    b.box(along(add(p,n,-.097),n,sign*.087),y,.024,h*.616,.035,0x444441,'metal',n);
    for(let k=0;k<8;k++)
      b.box(along(add(p,n,-.08),n,sign*w*(.209+k*.023)),y+h*.257,
        .009,.066,.006,0x161718,'solid',n);
  }
  b.post(bracket,(y+top)/2,top-y,.049,0x393939);
  b.box(bracket,y,.095,.079,.089,0x464543,'metal',n);
  b.box(bracket,top-.032,.131,.048,.142,0x474547,'metal',n);
  const jack=along(add(p,n,-.078),n,-.23),bend=along(bracket,n,-.154);
  b.pipe([jack[0],y-.122,jack[1]],[bend[0],y-.156,bend[1]],.013,0x212121);
  b.pipe([bend[0],y-.156,bend[1]],[bracket[0],y+.078,bracket[1]],.013,0x212121);
  b.box(add(along(p,n,w*.449),n,.043),y-h*.5-.01,.023,.004,.006,0x83d499,'lamp',n);
  const face=feed.slide.clone();
  const [x,z]=add(p,n,.047);
  face.position.set(x,y,z);face.rotation.y=Math.atan2(...n);
  // Fit the source picture inside the confidence monitor. The dark
  // glass behind it supplies the margins for a narrower projection.
  const fit=Math.min(w/feed.width,h/feed.height);
  face.scale.set(fit,fit,1);
  feed.slide.parent.add(face);
}

export function theatreTeaching(group,b,plan,item){
  const {height:h,extension:e}=plan;
  const [lo,hi]=theatreSpan(e.outline,.24);
  const pairedBays=e.finish?.frontBay!=null;
  const clockX=e.tiered?hi-.561:pairedBays?-e.finish.frontBay*2.795:
    e.finish.left?Math.max(lo+.387,-3.781):Math.min(hi-.387,3.781);
  if(pairedBays)slidingWall(b,e,clockX);
  else writingSurface(b,e,clockX);
  const slides=new T.Group();slides.name='Display surfaces';group.add(slides);
  const feed=screen(b,slides,item,plan);
  clock(group,b,clockX,e.tiered?3.236:pairedBays?2.189:2.651);
  if(!e.tiered)podium(b,...e.lectern);
  else lectern(group,b,item,...e.lectern);
  if(e.tiered){
    for(const s of [-1,1]){
      monitor(b,[s*3.091,6.011],[0,-1],h-.919,h,1.154,feed);
      for(const z of [6.642,10.578,14.075]){
        const span=theatreSpan(e.outline,z);
        const x=s<0?span[0]+.916:span[1]-.916;
        monitor(b,[x,z],[-s*.371,.929],h-.841,h,1.126,feed);
      }
    }
  }else if(pairedBays){
    // Aiming the far display squarely at the desk exposes the slide to
    // the last row in LE8. Split its aim between the desk and front wall
    // so the presenter sees the slide and the audience sees the mounting.
    // Suspend the posts in the clear slot between blades 16 and 17,
    // ahead of the third light strip. Each angled bracket projects
    // about 11 cm behind its display along the room's depth.
    const z=ceilingGrid(plan).at(16.5)-.11;
    const [left,right]=theatreSpan(e.outline,z);
    for(const x of [left+.729,right-.729]){
      const p=[x,z],desk=unit(diff(e.lectern,p));
      const n=x*e.lectern[0]<0?unit([desk[0],desk[1]-.4]):desk;
      monitor(b,p,n,h-.863,h,1.023,feed);
    }
  }else{
    // LE9 narrows behind the screens. Set the right monitor parallel
    // to its angled wall, clear of the shallow rear soffit.
    const tapered=!!e.finish.soffit;
    const z=plan.d*(tapered?.454:.625);
    const span=theatreSpan(e.outline,z);
    for(const s of [-1,1]){
      const x=s<0?span[0]+.344:span[1]-(tapered?.414:.344);
      const n=tapered&&s>0?[-.795,-.606]:[-s*.979,-.203];
      monitor(b,[x,z],n,h-.82,h,tapered?.796:.889,feed);
    }
  }
  for(const x of [lo+.243,hi-.239]){
    b.box([x,.138],h-.599,.245,.488,.183,shell);
    b.box([x,.237],h-.599,.232,.469,.028,0x454442,'acoustic');
  }
  // The camera hangs from the underside of the soffit in LE9.
  const [a,u]=theatreSpan(e.outline,plan.d-.25);
  const x=(a+u)/2,z=plan.d-.36,mount=h-(e.finish?.soffit??0);
  b.post([x,z],mount-.134,.271,.067,steel,'brushed');
  b.oval([x,z],mount-.289,.196,.149,.181,0x343336);
  b.pipe([x,mount-.292,z-.053],[x,mount-.292,z-.134],.084,0x232222,'glass');
  return slides;
}

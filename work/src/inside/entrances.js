import {idsLeaves} from './idsDoor.js';
import {graduateEntrance as wang} from './graduateEntrance.js';
// Local coordinates follow the viewer facing the door. These are reconstructed
// visual cues, never inputs to the planner. The measured jamb stays fixed.
import {Shape,Path} from 'three';
import {notice} from './print.js';
import {lectureEntry} from './extension.js';
import {add,along} from './batch.js';
import {byCode} from '../places.js';
const steel=0xa5a19a,ink=0x151c21,paint=0xe7e0cc;
// Silver letters on the brick returns at the Chow Yei Ching theatres.
function theatreLetter(id){
  const s=new Shape();
  if(id==='A'){
    s.moveTo(0,0);s.lineTo(.413,1);s.lineTo(.594,1);s.lineTo(1,0);s.lineTo(.823,0);
    s.lineTo(.716,.277);s.lineTo(.284,.277);s.lineTo(.177,0);
    const hole=new Path();hole.moveTo(.336,.402);hole.lineTo(.667,.402);hole.lineTo(.502,.844);
    hole.closePath();s.holes.push(hole);
  }else if(id==='B'){
    s.moveTo(.105,0);s.lineTo(.105,1);s.lineTo(.52,1);s.bezierCurveTo(.977,1,1.019,.596,.748,.523);
    s.bezierCurveTo(1.116,.439,.943,0,.543,0);
    for(const h of [.118,.556]){
      const loop=new Path();
      loop.moveTo(.282,h);loop.lineTo(.549,h);
      loop.bezierCurveTo(.842,h,.843,h+.322,.53,h+.322);loop.lineTo(.282,h+.322);
      loop.closePath();s.holes.push(loop);
    }
  }else{
    s.moveTo(.958,.289);s.bezierCurveTo(.768,-.2,.037,-.071,.037,.493);
    s.bezierCurveTo(.037,1.06,.795,1.204,.956,.723);s.lineTo(.805,.673);
    s.bezierCurveTo(.695,.993,.231,.929,.231,.493);
    s.bezierCurveTo(.231,.058,.697,.011,.802,.329);
  }
  s.closePath();return s;
}
function theatre(b,n,at,part,sign,w,label,x=0){
  const right=label!=='B',off=right?1:-1;
  const wallX=x+off*(w*.5+(label==='A'?.67:.592));
  if(label==='A'){
    part(x-.437,1.32,.113,3.004,2.64,.059,0xfdf2de,'oak');
    part(wallX,1.32,.143,1.354,2.64,.083,0xf5d0b4,'brick');
    part(wallX,.058,.19,1.374,.116,.048,0xa39179);
  }
  part(x,1.15,.175,w+.10,2.3,.078,0x544536,'metal');
  const seam=x-(label==='A'?0:off*w*.10);
  for(const side of [-1,1]){
    const outer=x+side*w*.5;
    const mid=(outer+seam)/2;
    part(mid,1.137,.218,Math.abs(outer-seam)-.018,2.25,.049,paint);
    const light=seam+side*w*.125;
    part(light,1.125,.25,w*.154,1.474,.017,0xb0a590,'metal');
    part(light,1.125,.262,w*.132,1.458,.02,label==='C'?0x586166:0x3b4237,'frost');
    part(light,1.34,.274,w*.135,.013,.012,0xbdb5a8,'metal');
    if(label==='C'&&side===1)for(let i=0;i<3;i++){
      part(mid+.148,1.674-i*.106,.253,.165,.083,.009,0x36618e);
      part(mid+.148,1.674-i*.106,.259,.117,.009,.004,0xdbe3e2);
    }
  }
  for(const y of [.91,1.04])part(seam-.043,y,.3,.038,.035,.064,0x655647,'metal');
  b.post(at(seam-.043,.327),.984,.187,.029,steel,'metal');
  const width=label==='A'?.645:.563;
  const s=theatreLetter(label),z=label==='A'?.203:.162;
  b.relief(at(wallX-width*.5+.018,z-.041),1.519,n,s,width,.817,.051,0x524839);
  b.relief(at(wallX-width*.5,z),1.537,n,s,width,.817,.057,0xe4e4e6,'brushed');
}
function lab(b,n,at,part,sign,w){
  const dark=0x10151a;
  part(0,1.183,.095,w+.075,2.39,.125,dark);
  for(const s of [-1,1]){
    part(s*w*.247,1.119,.166,w*.484,2.19,.041,0x1c282e,'glass');
    part(s*w*.247,2.204,.205,w*.491,.046,.023,0x44474d,'metal');
    const pipe=(x,y,x2,y2)=>{
      const a=at(s*x,.289),e=at(s*x2,.289);
      b.pipe([a[0],y,a[1]],[e[0],y2,e[1]],.041,0x090c10,'metal');
    };
    pipe(.033,1.61,.04,1.229);pipe(.04,1.229,.214,.958);
    pipe(.214,.958,.214,.496);pipe(.214,.496,.076,.37);
    for(const [x,y] of [[.038,1.51],[.214,.714]])part(s*x,y,.231,.047,.047,.136,dark,'metal');
  }
  // Brushed aluminium wall letters and angular door pulls are visible in
  // HKU Arts Tech Lab's visitor photograph.
  const center=w/2+.736;
  part(center,1.34,.138,1.452,2.68,.056,0xedece6);
  sign(center,1.656,.18,1.39,1,(c,W,H)=>{
    const alum=c.createLinearGradient(.32*W,0,.84*W,.95*H);
    alum.addColorStop(0,'#44443f');alum.addColorStop(.5,'#7d7d79');alum.addColorStop(.71,'#423d36');alum.addColorStop(1,'#aaa9a0');
    c.shadowColor='#37281893';c.shadowOffsetY=5;c.shadowOffsetX=3;c.shadowBlur=5;
    c.fillStyle=c.strokeStyle=alum;c.lineWidth=H*.022;
    c.beginPath();c.moveTo(.357*W,.469*H);c.lineTo(.52*W,.063*H);c.lineTo(.836*W,.819*H);c.lineTo(.951*W,.469*H);c.closePath();c.stroke();
    for(const [x,y] of [[.357,.469],[.52,.063],[.836,.819],[.951,.469]]){
      c.beginPath();c.arc(W*x,H*y,H*.038,0,Math.PI*2);c.fill();
    }
    c.font='900 '+H*.116+'px Arial';c.fillText('ARTS',W*.046,H*.555,W*.29);c.fillText('TECHNOLOGY LAB',W*.046,H*.674,W*.664);
    c.font='700 '+H*.069+'px Georgia';c.fillText('Faculty of Arts',W*.046,H*.77);
    c.fillRect(W*.046,H*.794,W*.741,H*.008);
    c.fillText('THE UNIVERSITY OF HONG KONG',W*.046,H*.866,W*.728);
  });
  part(center+2.27,1.345,.121,3.03,2.69,.077,0x475756,'metal');
  part(center+2.27,1.315,.165,2.962,2.56,.03,0x687c7b,'window');
}
function kwan(b,n,at,part,sign,w){
  const timber=0xfff5dd;
  part(0,1.153,.049,w+.109,2.31,.125,0xc9bb9b,'walnut');
  part(0,1.113,.115,w+.011,2.228,.029,ink);
  for(const s of [-1,1]){
    part(s*w*.25,1.118,.135,w*.489,2.195,.037,timber,'walnut');
    part(s*.038,1.117,.169,.061,2.198,.021,0x1f2123,'metal');
    part(s*.181,1.153,.17,.111,1.827,.023,0x544e41,'metal');
    part(s*.181,1.155,.184,.078,1.767,.014,0x1d262a,'glass');
    for(const y of [.522,1.625])part(s*.081,y,.205,.032,.029,.083,steel,'metal');
    b.post(at(s*.081,.247),1.076,1.182,.032,0xb2b0a5,'brushed');
  }
  sign(-.543,1.389,.182,.229,.323,notice);
  sign(-.543,1.626,.173,.191,.083,(c,W,H)=>{
    c.font='600 '+H*.81+'px Arial';c.fillStyle='#473d2d';
    c.textAlign='center';c.fillText('223',W*.5,H*.77,W);
  });
  if(n[0]>0){
    part(-w*.5-.55,1.163,.123,.998,2.31,.07,0xfff7dd,'walnut');
    sign(-w*.5-.59,1.553,.187,.467,1.25,(c,W,H)=>{
      c.fillStyle=c.strokeStyle='#654933';c.lineWidth=3;
      for(const scale of [1,.925]){
        c.beginPath();c.ellipse(W*.5,H*.263,W*.393*scale,H*.223*scale,0,0,Math.PI*2);c.stroke();
      }
      c.font='650 '+H*.179+'px "Songti TC", serif';c.textAlign='center';
      [...'群芳講堂'].forEach((s,i)=>c.fillText(s,W*.5,H*[.242,.423,.735,.949][i],W*.63));
    });
    // Red upholstery behind the vertical windows.
    for(let i=0;i<3;i++)for(const s of [-1,1])part(s*.181,.889+i*.106,.196,.072,.062,.009,0x963c2d);
  }else{
    const x=w*.5+.201;
    part(x,1.413,.147,.127,.178,.046,0x887d65,'metal');
    part(x,1.427,.172,.098,.113,.021,0xb3dbdb,'lamp');
    part(x,1.365,.171,.058,.012,.018,0x494c43);
    sign(-.318,1.536,.191,.16,.201,(c,W,H)=>{
      c.fillStyle='#dac15a';c.fillRect(0,0,W,H);
      c.fillStyle='#4c4236';
      for(let i=0;i<5;i++)c.fillRect(W*.152,H*(.206+i*.13),W*(i%2?.602:.715),i===0?H*.044:H*.015);
    });
  }
}
function mokSauKing(b,n,at,part,sign,w,main){
  const x=w*.5;
  part(0,1.156,.044,w+.075,2.312,.13,0x4e2827,'metal');
  part(0,.018,.122,w+.165,.034,.383,0xc4b69f,'brushed');
  for(const side of [-1,1]){
    part(side*w*.249,1.163,.113,w*.488,2.274,.075,0x863440,'oak');
    part(side*w*.249,1.161,.155,w*.485,2.267,.024,0x59232a);
    for(let i=0;i<51;i++){
      const dx=(.009+i*.0095)*w;
      part(side*dx,1.158,.169,.0025,2.243,.006,i%3?0x592322:0x6f2e22);
    }
    const anchor=side*.093;
    const base=at(anchor,.171),tip=at(anchor,.238);
    b.pipe([base[0],.981,base[1]],[tip[0],.981,tip[1]],.06,0xbfc2b6,'metal');
    const p=at(anchor,.229),q=at(anchor+.132*side,.229);
    b.pipe([p[0],.981,p[1]],[q[0],.981,q[1]],.024,0xd8d4bf,'metal');
    part(anchor,.916,.172,.044,.048,.016,0xb8b8b8,'metal');
  }
  if(!main){
    sign(-x-.359,1.585,.137,.473,.216,(c,W,H)=>{
      c.fillStyle='#363831';c.fillRect(0,0,W,H);
      c.fillStyle='white';c.font='600 '+H*.552+'px inter';c.textAlign='center';c.fillText('2.58',W*.5,H*.696);
    });
    return;
  }
  part(x+.201,1.252,.141,.399,2.498,.106,0x8a9293,'brushed');
  part(x+.196,1.246,.194,.308,2.429,.054,0xc1dbd8,'frost');
  for(let i=0;i<27;i++)part(x+.197,.234+.05*i,.224,.305,.019,.008,0xc4d5cc);
  part(x+.876,1.307,.157,.964,2.619,.074,0x753328,'oak');
  part(x+1.045,1.473,.211,.38,.369,.037,0xd1b36a,'brushed');
  part(x+1.045,1.524,.235,.215,.162,.021,0xd9eeed,'lamp');
  part(x+1.055,1.381,.235,.058,.082,.018,0x4c4850);
  part(x+2.65,1.31,.123,2.573,2.62,.063,0xeee6d8);
  part(x+3.728,1.531,.169,.205,.478,.046,0x8c7e52,'brushed');
  sign(x+.618,1.523,.211,.361,.521,notice);
  sign(.245,1.356,.178,.35,.136,notice);
  sign(x+2.416,2.191,.166,1.931,.447,(c,W,H)=>{
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#423826';
    c.shadowColor='#4e2e1975';c.shadowBlur=5;c.shadowOffsetY=3;c.shadowOffsetX=2;
    c.font='650 '+H*.343+'px Arial, sans-serif';c.fillText('MOK SAU KING LECTURE HALL',W*.5,H*.315,W*.937);
    c.font='600 '+H*.306+'px sans-serif';c.fillText('莫秀瓊講堂',W*.5,H*.723,W*.552);
  });
}
function podium(b,n,at,part,sign,w,text,{side,space,active,id}){
  const hall=id==='CPD-LG.01',registered=/^CPD-(LG|G)\./.test(id);
  const h=hall?2.804:registered?w>1.54?2.548:2.326:2.336,pair=w>1.286,steel=0xadaaa1;
  part(0,h/2,.042,w+.051,h,.121,0x321b17);
  part(0,.02,.147,w+.161,.039,.336,steel,'brushed');
  const count=pair?2:1,unit=w/count;
  for(let j=0;j<count;j++){
    const x=(j-(count-1)/2)*unit;
    if(registered){
      part(x,h/2,.094,unit-.07,h-.042,.057,hall?0x59746f:id.startsWith('CPD-LG.')?0x814c32:0xa36e47,hall?'window':'walnut');
      if(hall)part(x,1.044,.129,unit-.07,.061,.011,0xdce5e3);
      else{
        part(x,1.33,.13,.194,1.457,.023,0xd2c8ad,'brushed');
        part(x,1.33,.146,.162,1.413,.012,0x343831,'window');
        part(x,.078,.136,unit-.07,.11,.018,0xaaa59c,'brushed');
      }
      const pull=x+(j?-1:1)*(unit*.5-.139);
      for(const y of [.861,1.464])part(pull,y,.19,.038,.038,.113,steel,'brushed');
      part(pull,1.162,.239,.036,.641,.036,steel,'brushed');
      continue;
    }
    part(x,h/2,.094,unit-.018,h-.042,.057,0x852f2a,'walnut');
    part(x,h/2,.126,unit-.029,h-.064,.012,0x4a211f);
    const dx=x+(pair?(j?-.5:.5)*(unit-.147):side*(unit*.5-.093));
    const sign=pair?(j?1:-1):-side;
    const pt=(x,z)=>{const [a,c]=at(x,z);return [a,1.021,c]};
    b.pipe(pt(dx,.129),pt(dx,.196),.07,steel,'metal');
    b.pipe(pt(dx,.196),pt(dx+sign*.157,.196),.027,0xd2d1ce,'brushed');
    part(dx,.94,.15,.047,.056,.021,steel,'metal');
    for(let y of [.274,1.123,2.159])part(x+sign*(unit*.5-.015),y,.128,.019,.101,.021,0x989789,'metal');
  }
  // The old 3/F drawing marks the opening but gives no current number.
  if(byCode.get(id)?.historical)return;
  const canFit=space>1.143;
  if(canFit){
    const x=(w/2+.211)*side;
    part(x,h/2,.071,.407,h,.073,0x9f9992,'brushed');
    part(x,h/2,.114,.352,h-.052,.033,0x4d5f5d,'window');
    for(let j=0;j<7;j++)part(x,.83+j*.074,.144,.351,.013,.014,0x879499,'metal');
    const device=(w/2+.648)*side;
    part(device,1.471,.122,.264,.268,.053,0xab9d82,'brushed');
    part(device,1.529,.156,.196,.103,.019,0xd0e7e4,'lamp');
    part(device,1.419,.156,.096,.051,.029,0x595555);
  }
  const wall=space>.592;
  const plaque=wall?(w*.5+(canFit?.685:.331))*side:pair?.236:0;
  sign(plaque,wall?1.781:1.513,.171,wall?.416:.364,wall?.193:.168,(c,W,H)=>{
    c.fillStyle=active?'#953336':'#27433e';c.fillRect(0,0,W,H);
    c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='650 '+H*.526+'px Inter, sans-serif';
    c.fillText(text,W/2,H*.53,W*.906);
  });
  if(active)part(0,.042,.296,w+.203,.016,.083,0xcd4035,'lamp');
}

function innovation(b,n,at,part,sign,w){
  const frame=0xa6aaa3;
  part(0,1.239,.087,w+.067,2.48,.106,frame,'brushed');
  for(const side of [-1,1]){
    const panel=side*w*.25;
    part(panel,1.203,.162,w*.486,2.39,.081,0xccddd4,'window');
    part(panel,.115,.204,w*.488,.23,.036,frame,'brushed');
    part(panel,.963,.211,w*.488,.059,.022,0xadc5b5,'glass');
    for(const y of [.722,1.658])part(side*.125,y,.249,.036,.044,.103,0xc9c6b9,'metal');
    b.post(at(side*.125,.288),1.19,.971,.039,0xdfdcd3,'metal');
  }
  sign(.459,.737,.227,.517,.428,notice);
}
function ids(b,n,at,part,sign,w,parent,makeSign){
  // HKU IDS entrance photograph. The backlit plate is on the perpendicular wall.
  const toward=[-1,0];
  idsLeaves(b,at(0,0),n,w,true);
  // The photograph shows a small lit reader and a white wall switch
  // around the return, between the sign plate and the timber frame.
  part(-1.036,1.472,.122,.143,.206,.065,0x2a2d2e);
  part(-1.036,1.481,.158,.116,.154,.009,0x39596a,'glass');
  part(-1.036,1.468,.163,.06,.047,.004,0x55959e,'lamp');
  part(-1.102,1.472,.157,.008,.164,.013,0x69d9ad,'lamp');
  part(-.947,1.225,.113,.063,.11,.044,0xf3f1e7);
  part(-.947,1.23,.14,.027,.051,.016,0xd2cbbd);
  part(-.612,2.116,.186,.278,.065,.075,0x959894,'metal');
  part(-.56,2.174,.202,.116,.078,.023,0xc4c1b9,'metal');
  const plate=at(-.977,1.491);
  b.box(plate,1.538,.66,.873,.037,0xefefea,'lamp',toward);
  b.box(add(plate,toward,.02),1.538,.618,.833,.03,0xc8c4bb,'brushed',toward);
  makeSign(parent,add(plate,toward,.043),toward,1.537,.596,.792,(ctx,W,H)=>{
    const grad=ctx.createLinearGradient(0,0,W,H);
    grad.addColorStop(0,'#564e47');grad.addColorStop(.5,'#a7a39c');grad.addColorStop(1,'#65584f');
    ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.fillStyle='white';
    ctx.font='700 '+H*.079+'px Inter';ctx.fillText('P603',W*.57,H*.112);
    ctx.font='700 '+H*.058+'px Inter';ctx.fillText('SEMINAR ROOM',W*.57,H*.201);
    const band=ctx.createLinearGradient(W*.29,H*.8,W,H*.243);
    band.addColorStop(0,'#00295b');band.addColorStop(.58,'#00446d');band.addColorStop(1,'#935214');
    ctx.fillStyle=band;ctx.fillRect(W*.252,H*.24,W*.748,H*.695);
    ctx.lineWidth=H*.033;ctx.strokeStyle='#fff';ctx.beginPath();
    ctx.moveTo(0,H*.427);ctx.lineTo(W*.95,H*.427);ctx.moveTo(.819*W,H*.318);ctx.lineTo(W*.95,H*.427);ctx.lineTo(W*.819,H*.532);ctx.stroke();
    ctx.font='850 '+H*.118+'px Inter';ctx.fillStyle='#fff';
    ctx.fillText('HKU',W*.631,H*.726);ctx.fillText('IDS',W*.629,H*.854);
  },.753);
}

export function pair(b,at,n,w,col){
  const grey=0xa5a399;
  const box=(x,y,z,a,h,d,c,mat)=>b.box(at(x,z),y,a,h,d,c,mat,n);
  box(0,1.162,.074,w+.084,2.341,.134,0x504f4a,'metal');
  for(const m of [-1,1]){
    const x=m*w*.243;
    box(x,1.141,.156,w*.479,2.257,.061,col);
    box(x,.183,.193,.47*w,.31,.016,grey,'brushed');
    box(x,1.028,.195,.464*w,.149,.016,0xaba998,'brushed');
    for(const [d,z,c,mat] of [[.508,.199,0x7d7c71,'metal'],[.458,.223,0xacc6c9,'glass'],[.414,.23,0xa4b3bd,'glass']]){
      const a=at(x,z),e=at(x,z+.025);
      b.pipe([a[0],1.599,a[1]],[e[0],1.599,e[1]],d,c,mat);
    }
    b.post(at(m*.059,.243),1.025,.268,.023,0x4c483d,'metal');
    for(const y of [.903,1.145])box(m*.059,y,.209,.041,.029,.068,0x5b564b,'metal');
  }
}
function surgicalEntrance(b,n,at,part,decal,w){
  pair(b,at,n,w,0x88b9bb);
  part(0,2.469,.122,1.447,.221,.067,0xded8c8);
  decal(0,2.464,.165,1.384,.184,(c,W,H)=>{
    c.fillStyle='#534337';c.textAlign='center';c.font='690 '+H*.55+'px Inter';c.fillText('Surgical Skills Centre',W/2,H*.681,W*.96);
  });
}
// HKU TELI MC_CYMAC_50/51. The blue display is a better landmark at
// the turn than the small slip fixed to the metal leaf.
function amenities(b,n,at,part,sign,w){
  const grey=0x939097;
  part(0,1.174,-.008,w+.055,2.348,.171,0x514e54);
  for(const s of [-1,1]){
    const x=s*w*.235;
    part(s*w*.503,1.167,.059,.064,2.334,.123,0x858289,'metal');
    part(x,1.055,.061,w*.466,2.09,.087,grey);
    // Recessed diamond glazing and both lips of each metal bead.
    for(const [z,d,col,mat] of [[.107,.312,0x686570,'metal'],[.118,.285,0xb3b1b0,'metal'],[.125,.252,0x464552,'glass']]){
      b.box(at(x,z),1.584,d,d,.012,col,mat,n,Math.PI/4);
    }
    const pull=s*.083;
    b.post(at(pull,.169),1.039,.216,.023,0xc5c4bf,'metal');
    for(const y of [.941,1.138])part(pull,y,.136,.021,.023,.077,steel,'metal');
    for(const y of [.224,1.807])part(s*w*.477,y,.114,.019,.124,.014,steel,'metal');
  }
  part(0,2.234,.062,w-.039,.249,.102,grey);
  part(0,2.399,.16,.311,.121,.132,0x7b7976,'metal');
  part(0,2.391,.226,.257,.079,.018,0xfff6df,'lamp');
  part(w*.245,1.895,.113,.272,.076,.007,0xe9e9e3);
  sign(w*.245,1.895,.119,.239,.055,(c,W,H)=>{
    c.fillStyle='#343436';c.font='600 '+H*.63+'px Arial';c.textAlign='center';c.fillText('ROOM 105',W*.5,H*.73);
  });
  const panel=w*.5+.707;
  part(panel,1.777,.127,1.223,.985,.055,0xafabab,'brushed');
  sign(panel,1.777,.157,1.187,.953,(c,W,H)=>{
    c.fillStyle='#23477b';c.fillRect(0,0,W,H);
    c.fillStyle='#f2eee3';c.fillRect(.031*W,.045*H,.43*W,.32*H);
    c.fillRect(.292*W,.493*H,.662*W,.458*H);
    c.textAlign='center';c.fillStyle='#25252b';
    c.font='500 '+H*.04+'px Georgia';
    c.fillText('Chong Yuet Ming',.245*W,.123*H);
    c.fillText('Amenities Centre',.245*W,.178*H);
    c.font='600 '+H*.064+'px Georgia';c.fillText('Room 105',.245*W,.284*H);
    c.font='600 '+H*.083+'px Arial';c.fillText('Room 105',.621*W,.856*H);
    c.strokeStyle=c.fillStyle;c.lineWidth=H*.027;c.lineJoin='miter';
    c.beginPath();c.moveTo(.876*W,.639*H);c.lineTo(.365*W,.639*H);
    c.moveTo(.441*W,.555*H);c.lineTo(.365*W,.639*H);c.lineTo(.441*W,.723*H);c.stroke();
  });
}
function boardroomDoor(b,n,at,part,decal,w){
  part(0,1.167,.05,w+.09,2.347,.123,0x674637,'oak');
  for(const m of [-1,1]){
    const x=m*w*.248;
    part(x,1.139,.129,w*.483,2.239,.056,0xb4805f,'walnut');
    part(.179*m,1.294,.174,.209,1.761,.034,0xbea286,'brushed');
    part(.179*m,1.297,.197,.17,1.705,.023,0x637675,'glass');
    for(const y of [.72,1.509])part(m*.055,y,.202,.028,.042,.073,steel,'metal');
    b.post(at(m*.055,.239),1.115,.819,.028,steel,'metal');
  }
  for(const side of [-1,1]){
    for(let i=0;i<3;i++)part(side*(w*.5+.194+i*.341),1.291,.122,.337,2.512,.019,0xe3dacc,'solid');
  }
}
// HKU TELI MC_KKL_03, 22 and 24. The clear header holds the number.
// Only 102 and 204 have legible subtitles. Outside the photographed rooms
// keep the same proportions with a neutral insert and no inferred title.
export function leungSlip(c,w,h,num){
  c.fillStyle='#f4f3eb';c.fillRect(0,0,w,h);
  c.textBaseline='middle';c.textAlign='left';
  c.fillStyle='#22221d';c.font='500 '+h*.244+'px Arial, sans-serif';
  c.fillText(num,w*.048,h*.157,w*.902);
  c.fillStyle=num==='102'?'#77873d':num==='204'?'#305740':
    num==='101'||num==='201'?'#be8a31':'#60665f';
  c.fillRect(0,h*.338,w,h*.622);
  const lines=num==='102'?['Lecture Room','課室']:num==='204'?['Learning','Environment','Services']:[];
  c.fillStyle='#fffef5';c.font='600 '+h*(lines.length===3?.132:.144)+'px Arial, sans-serif';
  lines.forEach((line,i)=>c.fillText(line,w*.051,h*(.451+i*.158),w*.908));
}
function leungEntry(b,n,at,part,sign,w,num,fraction){
  const lower=num.startsWith('LG'),pair=fraction>0&&fraction<1;
  const left=fraction>=.5,side=left?1:-1;
  const seam=pair?w*(fraction-.5):w/2;
  const colour=lower?0x973b32:/^(301|315|1119|1121)$/.test(num)?0xe4d8be:0xbb865b;
  part(0,1.136,0,w+.092,2.291,.113,lower?0x46292c:0x605854);
  for(const s of [-1,1])part(w*.5*s,1.142,.054,.041,2.28,.135,steel,'brushed');
  part(0,.014,.068,w,.027,.217,steel,'brushed');
  for(const [a,z] of pair?[[-w/2,seam],[seam,w/2]]:[[-w/2,seam]]){
    const u=(a+z)/2;
    part(u,1.131,.039,z-a-.022,2.212,.08,colour,'walnut');
    part(u,.101,.089,z-a-.026,.131,.013,steel,'brushed');
    const x=(pair?a===-w/2:left)?a+.155:z-.155;
    part(x,1.539,.091,.18,.857,.016,steel,'metal');
    part(x,1.539,.102,.14,.827,.008,0x49606a,'glass');
    if(lower)part(u,.998,.113,z-a-.038,.083,.039,0x443635,'metal');
  }
  const handle=pair?seam-side*.137:side*(w*.5-.101);
  part(handle,.977,.132,.083,.293,.03,steel,'brushed');
  part(handle-.053*side,.99,.179,.177,.023,.037,0xd6d6ce,'metal');
  const span=w*Math.max(fraction,1-fraction);
  const u=side*(span*.5-w/2+.116);
  const width=Math.min(.264,span-.316),height=width/1.5;
  part(u,1.68,.086,width+.013,height+.016,.015,steel,'brushed');
  sign(u,1.68,.095,width,height,(c,W,H)=>leungSlip(c,W,H,num));
  sign(u,1.302,.118,.249,.189,notice);
}

export function distinctDoor(b,above,parent,door,code,makeSign,options){
  const {at:p,face:n,w}=door;
  const at=(x,z)=>add(along(p,n,x),n,z);
  const part=(x,y,z,width,height,depth,col,key='solid')=>b.box(at(x,z),y,width,height,depth,col,key,n);
  const sign=(x,y,z,width,height,draw)=>makeSign(parent,at(x,z),n,y,width,height,draw,width/height);
  const args=[b,n,at,part,sign,w];
  if(options.id?.startsWith('KK')&&door.leftLeaf!=null)leungEntry(...args,code,door.leftLeaf);
  else if(options.id==='CPD-2.58')mokSauKing(...args,p[1]>34);
  else if(options.id?.startsWith('CPD-'))podium(...args,code,options);
  else if(/^LE[1-9]$/.test(code))lectureEntry(...args,code.at(-1),options.primary);
  else if(code==='Innovation Wing Two')innovation(...args);
  else if(code==='Arts Technology Lab')lab(...args);
  else if(options.id==='CY105')amenities(...args);
  else if(code==='KB223')kwan(...args);
  else if(code==='Boardroom')boardroomDoor(...args);
  else if(code==='Surgical Skills Centre')surgicalEntrance(...args);
  else if(code==='P603')ids(...args,parent,makeSign);
  else if(code==='WLGH')wang(...args);
  else if(code==='CBA'||code==='CBC'){
    theatre(...args,code.at(-1));
    if(code==='CBC')theatre(...args,'B',-2.056);
  }else return false;
  return true;
}

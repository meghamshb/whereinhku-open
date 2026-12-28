import {readingRoom} from './reading.js';
import {knowlesDirectory,knowlesFaculty} from './department.js';
import {medicalDetails} from './medical.js';
import {extensionLanding} from './extension.js';
import {add,bounds,along} from './batch.js';
import {seat,desk} from './furniture.js';
import {sign,plant,downlight} from './fixtures.js';
const forward=[0,1];
function innovation(b,upper,parent){
  // The visitor photograph places an illuminated feature wall and printed
  // glazing to the left of the angled double doors on the public walkway.
  const left=-2.953,right=2.428,w=right-left,x=(right+left)/2,z=5.176;
  const glass=b.material('wingGlass');
  glass.transparent=true;glass.opacity=.17;glass.depthWrite=false;
  glass.forceSinglePass=true;glass.roughness=.18;
  b.box([x,z+.089],1.299,w,2.598,.039,0xcad5ca,'wingGlass');
  b.box([x,z+.164],.133,w,.266,.023,0x82938d,'brushed');
  // Colour sequence and lettering from the 2021 HKU HINCare photo.
  const colors=['#92a9a1','#e6c343','#419dc1','#a5c741','#8f629e','#793d95'];
  sign(parent,[x,z+.141],forward,1.398,w,2.322,(c,W,H)=>{
    const fill=c.createLinearGradient(0,0,0,H);
    fill.addColorStop(0,'#51696d');fill.addColorStop(.23,'#c7dbc7');fill.addColorStop(1,'#819689');
    c.globalAlpha=.14;c.fillStyle=fill;c.fillRect(0,0,W,H);
    c.globalAlpha=.59;
    for(const [i,col] of colors.entries()){
      const g=c.createLinearGradient(0,0,0,H*.65);g.addColorStop(0,col);g.addColorStop(1,col+'00');
      c.fillStyle=g;c.fillRect(i*W/6,0,W/6,H);
    }
    c.globalAlpha=1;
    c.textBaseline='middle';c.font='760 '+H*.096+'px Inter, sans-serif';c.fillStyle='#3b5b58';
    c.fillText('HKU',W*.37,H*.397);c.font='680 '+H*.071+'px Inter, sans-serif';
    c.fillText('INNOVATION WING',W*.37,H*.509,W*.56);
    c.fillStyle='#f0f5eadb';c.font='800 '+H*.211+'px Inter, sans-serif';
    c.fillText('ENGINEERING',W*.293,H*.803,W*.67);
    c.fillText('FOR BETTER LIVING',W*.293,H*.989,W*.696);
  },w/2.322);
  for(let j=0;j<=6;j++)b.box([left+w*j/6,z+.167],1.332,.018,2.602,.018,0x767d71,'metal');
  b.box([x,z+.31],2.591,w,.118,.584,0xbec6bf,'brushed');
  upper.box([x,z+.086],2.86,w,.438,.142,0xf0ba9e,'brick');
  upper.box([x,z+.736],3.351,w+.175,.552,1.477,0xd7dfd9,'brushed');
}
function podium(b,upper,parent,top,{key,rooms}){
  if(key==='2'){
    b.box([5.421,33.713],.009,3.083,.018,9.803,0xffe1a4,'paving');
    for(const z of [30.83,32.912,35.047,37.228])downlight(top,upper,[4.681,z],3.604,[1,0]);
    return;
  }
  if(key!=='LG')return;
  for(const [x,z,w,d] of [[44.344,-16.214,9.899,5.459],[-42.171,32.412,10.535,8.452]]){
    b.box([x,z],.009,w,.018,d,0xffeed2,'oak');
    for(let j=-3;j<4;j++){
      b.box([x+j*.995,z-.316],.016,.232,.013,d*.692,j%2===0?0xc2997a:0xebeae1,j%2===0?'oak':'tile');
    }
  }
  // The frosted panels in the Estates photo face University Street.
  // Follow the north face of LG.16 and LG.17, clear of the side doors.
  for(const room of rooms){
    if(!['CPD-LG.16','CPD-LG.17'].includes(room.codes[0]))continue;
    const {x0,x1,y0}=bounds(room.outline),count=Math.round((x1-x0)/1.83);
    const width=(x1-x0)/count,z=y0-.136;
    for(let j=0;j<count;j++){
      const x=x0+(j+.5)*width;
      b.box([x,z],1.312,width-.026,2.493,.048,0xc5d7db,'frost');
      b.box([x-width/2,z-.038],1.308,.025,2.5,.039,0xa9a9a5,'metal');
      for(let i=0;i<12;i++)b.box([x,z-.029],.486+.058*i,width-.024,.019,.009,0xc1ced1);
    }
  }
  for(const z of [-16.198,32.668]){
    for(let k=-3;k<4;k++){
      const x=(z<0?44.571:-42.31)+k*1.428;
      downlight(top,upper,[x,z],3.621,z<0?[0,-1]:forward,.442);
    }
  }
}

function huiPunHing(b,upper,group,top,plan){
  const hall=plan.rooms.find(r=>r.codes[0]==='LE1');
  const x=(hall.doors[0].at[0]+hall.doors[1].at[0])*.5;
  const z=Math.max(...hall.outline.map(p=>p[1]));
  b.box([x,z+.118],1.316,8.791,2.615,.071,0xe7dfcf);
  b.box([x,z+.172],1.275,6.981,2.55,.083,0xb0b6ac,'brushed');
  b.box([x,z+.227],1.196,6.416,2.392,.038,0x48947d,'glass');
  for(const side of [-1,1]){
    b.box([x+side*3.413,z+.239],1.183,.371,2.364,.046,0xb0b6ac,'brushed');
    for(let y of [.673,1.486,2.296])b.box([x+side*3.975,z+.166],y,.738,.075,.047,0x33775f);
  }
  for(let k=-2;k<=2;k++)b.box([x+k*1.267,z+.249],1.199,.014,2.386,.014,0x447465);
  sign(group,[x,z+.26],forward,1.81,4.731,.623,(c,W,H)=>{
    c.textAlign='center';c.textBaseline='middle';c.shadowColor='#172d24';c.shadowOffsetY=3;c.shadowBlur=3;
    c.fillStyle='#fff6e8';c.font='540 '+H*.359+'px serif';
    c.fillText('許  磐  卿  講  堂',W*.5,H*.226,W*.785);
    c.font='600 '+H*.462+'px manrope, sans-serif';c.fillText('Hui Pun Hing Lecture Hall',W*.5,H*.728,W*.92);
  },7.588);
  for(let i=0;i<6;i++){
    const p=[x+.863+(i-2.5)*1.022,z+3.391];
    const scale=1.012+Math.sin(i*2.35)*.086;
    plant(b,p,scale);
    b.post(p,.219*scale,.429*scale,.635*scale,0x9f462e);
    b.post(p,.421*scale,.062*scale,.683*scale,0xb05735);
  }
  for(let i=-2;i<=2;i++)downlight(top,upper,[x+i*1.639,z+.864],3.571,forward,.488);
  for(let i=0;i<41;i++)upper.box([x,z+.102+i*.145],3.671,11.9,.031,.016,0xb4aa9b,'metal');
}

// The Law faculty photo identifies the material palette and table style.
// This is an interior recognition study. There is no modelled entrance.
function conference(b,above,parent,plan){
  const a=.374,front=[-Math.sin(a),Math.cos(a)],across=[front[1],-front[0]];
  b.plate(plan.outline,.014,0x726960);
  for(const obj of plan.blocks){
    const {model,outline}=obj;
    const {c}=bounds(outline);
    if(model==='panel'){
      b.box(c,1.353,7.985,2.7,.52,0xb7845f,'oak',front);
      above.box(c,3.161,7.985,.976,.52,0xb7845f,'oak',front);
      b.box(add(c,front,.269),1.292,5.6,2.57,.06,0x855a48,'oak',front);
      sign(parent,add(c,front,.312),front,1.835,4.8,.73,(ctx,w,h)=>{
        ctx.fillStyle='#382720';ctx.textAlign='center';ctx.font='bold '+.347*h+'px Manrope, sans-serif';
        ctx.fillText('香港大學法律學院',w/2,h*.383,w*.91);
        ctx.font='650 '+.254*h+'px Manrope, sans-serif';ctx.fillText('Faculty of Law, The University of Hong Kong',w/2,h*.869,w*.964);
      });
      continue;
    }
    const bench=model==='bench';
    const n=bench?front.map(x=>-x):model==='row'?front:across.map(x=>x*Math.sign(c[0]));
    const w=bench?5.74:5.527,p=add(c,n,-.322);
    desk(b,p,n,w,.568,true,0xd5a479,.811,.016);
    b.box(add(p,n,-.237),.446,w,.877,.095,0xad7456,'oak',n);
    b.box(add(p,n,-.24),.09,w,.116,.119,0x573930,'oak',n);
    for(let i=-2;i<=2;i++){
      const q=along(p,n,i*1.059);
      seat(b,add(q,n,.713),n,.021,0x34343b,true,.558,'fixed');
      b.box(add(q,n,.886),.969,.554,.385,.083,0x303033,'solid',n);
      b.box(add(q,n,-.13),.853,.15,.026,.114,0x333238,'solid',n);
      const [x,z]=add(q,n,-.13),[u,v]=add(q,n,.066);
      b.pipe([x,.85,z],[u,1.082,v],.016,0x5a5653,'metal');
      b.box([u,v],1.086,.038,.039,.092,0x333238,'solid',n);
    }
  }
}

export function focalDetails(b,upper,group,top,plan){
  medicalDetails(b,upper,group,top,plan);
  if(plan.theme==='conference')conference(b,upper,group,plan);
  if(plan.id==='RRS_G')innovation(b,upper,group);
  if(plan.b==='CPD')podium(b,upper,group,top,plan);
  if(plan.id==='KB_2-AAO')knowlesDirectory(b,group);
  if(plan.id==='KB_4')knowlesFaculty(b,upper,group);
  if(plan.id==='KB_4-KF')readingRoom(b,upper,group);
  if(plan.id==='LE_LG1'){
    huiPunHing(b,upper,group,top,plan);
    extensionLanding(b,group,plan,sign);
  }
}

import {add,along,mid,tangent} from './inside/batch.js';
import {sign} from './inside/fixtures.js';
import {xz} from './network.js';

// Small orientation scenes at transitions. These span the photographed
// approaches, while the working lift journeys are omitted by the player.
export const landingDirections={
  C1:[.91,.42],A2:[0,1],c1fb:[-.853,.521],
  c1base:[.07,-.997],c1top:[-.05,1],CPDLOW:[0,1],CPD:[1,.025],
  LE:[1,.035],leLow:[-1,-.06],kkLow:[.15,-.989],KK:[-1,-.055],
  mw1:[1,-.061],mw3:[.942,.334]
};
const steel=0x98a2a2,chrome=0xd1d4d0,bronze=0x948877,dark=0x253437,strip=0xd8c999;
function local(b,p,n,y){
  const at=(dx,dz)=>add(along(p,n,dx),n,dz);
  const piece=(dx,h,dz,w,height,depth,t,k='solid')=>b.box(at(dx,dz),y+h,w,height,depth,t,k,n);
  const xyz=(x,h,z)=>{const q=at(x,z);return [q[0],y+h,q[1]]};
  return {at,piece,xyz};
}
function panel(group,p,n,y,w,title,subtitle,background='#203b3c',colour='#fffdf3'){
  const h=.438;
  sign(group,p,n,y,w,h,(c,W,H)=>{
    c.fillStyle=background;c.fillRect(0,0,W,H);
    c.fillStyle=colour;c.textAlign='center';c.textBaseline='middle';
    c.font='650 '+H*.41+'px Inter, Arial';c.fillText(title,W*.5,H*.322,W*.934);
    c.font='500 '+H*.259+'px Inter, Arial';c.fillText(subtitle,W*.5,H*.77,W*.915);
  },w/h);
}
function lift(group,b,p,n,y,w,level,flat=false){
  const {piece,at}=local(b,p,n,y);
  const scale=Math.min(1,w/2.32);
  const width=1.445*scale;
  piece(0,1.245,.036,width+.18,2.49,.16,0x363a3b);
  for(const k of [-1,1]){
    const x=k*width*.25;
    piece(x,1.13,.124,width*.5-.014,2.26,.075,flat?0x737d85:0xbac0bc,'brushed');
    piece(k*(width*.5+.052),1.203,.148,.111,2.406,.21,chrome,'metal');
    piece(k*(width*.5-.009),1.136,.17,.019,2.269,.024,bronze,'metal');
    piece(x,1.031,.164,width*.5-.026,.018,.014,0x8d9996,'metal');
  }
  piece(0,2.389,.139,width+.24,.225,.213,steel,'brushed');
  piece(0,2.389,.25,.39,.134,.027,dark,'metal');
  sign(group,at(0,.268),n,y+2.389,.361,.117,(c,W,H)=>{
    c.fillStyle='#0a1617';c.fillRect(0,0,W,H);c.fillStyle='#f7d77c';c.textAlign='center';c.textBaseline='middle';
    c.font='650 90px Inter, Arial';c.fillText(level,W/2,H/2,W*.92);
  },3.085);
  const pad=width*.5+.265;
  piece(pad,1.13,.105,.172,.694,.078,chrome,'brushed');
  piece(pad,1.235,.154,.114,.228,.026,dark,'metal');
  for(let i=0;i<2;i++){
    piece(pad,.935+i*.117,.152,.071,.071,.025,steel,'metal');
    piece(pad,.935+i*.117,.17,.04,.04,.012,0xffedb4,i?'lamp':'solid');
  }
  for(let i=0;i<4;i++)piece(0,.013,.19+i*.032,width,.027,.022,steel,'metal');
  for(let i=-3;i<=3;i++)for(let j=0;j<3;j++)b.post(at(pad+.066*i,.379+j*.068),y+.009,.017,.039,strip,'metal');
}
function lobby(group,b,p,n,y,w,level,title,sub,theme='campus'){
  const {piece,at}=local(b,p,n,y);
  const station=theme==='station';
  const color=station?0x889a9e:theme==='wood'?0xc48e75:0xe8d5b4;
  piece(0,1.535,-.123,w+.12,3.73,.32,color,station?'metal':'tile');
  piece(0,.084,.042,w+.12,.164,.065,bronze,'metal');
  piece(0,3.212,1.36,w+.13,.157,3.56,0xf1eee5,'ceiling');
  for(const k of [-1,1]){
    const x=k*(w*.5-.096);
    piece(x,1.569,.026,.161,3.156,.191,station?steel:0xecd9c0,'metal');
    piece(x,1.574,.49,.152,3.141,.721,station?dark:color,station?'metal':'tile');
    piece(x*.61,3.12,1.012,.58,.044,.132,0xfff6da,'lamp');
  }
  lift(group,b,at(-.125,.026),n,y,w,level,station);
  const sw=Math.min(w-.3,2.768);
  piece(0,2.8,.092,sw+.042,.48,.102,dark,'metal');
  panel(group,at(0,.154),n,y+2.8,sw,title,sub,station?'#222b2b':'#294440');
  for(let i=-1;i<=1;i++)piece(i*.082,.008,1.36,.044,.015,1.278,strip);
}
export function endLobby(group,b,style,a,z,n,length){
  const p=mid(xz(a),xz(z)),x=p[0],depth=p[1],y=(a[1]+z[1])/2;
  let key;
  if(style==='station'&&depth<-38)key=['FB','HKU Station   •   A2','香港大學站    •    Footbridge','station'];
  if(style==='mb'&&depth>-88)key=['LG1','Library Extension','圖書館新翼    •    LG1'];
  if(style==='sys'&&x<259&&depth<-57)key=['G','Library Extension','圖書館新翼    •    Library'];
  if(style==='knowles'&&x>348&&x<355)key=['G','K.K. Leung Building','梁銶琚樓    •    Main Campus'];
  if(!key)return false;
  lobby(group,b,p,n,y,length,...key);
  return true;
}

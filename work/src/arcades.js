import arcs from './arcades.json';
import {curb} from './pathside.js';
import {endLobby} from './landings.js';
import {add,along,diff,unit,mid,dist,tangent} from './inside/batch.js';
import {sign} from './inside/fixtures.js';
import {xz,nodes} from './network.js';
import {buildings} from './places.js';

const cap=0xeeeae0,blue=0x193d41,brass=0xa79a82,steel=0xb4b7b2;
const raised=(p,y)=>[p[0],p[1]+y,p[2]];
const interp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const grey=0x77756b;
function poster(group,b,pt,n,y,i,width){
  const h=1.11;
  const w=Math.min(width-.16,2.74);
  b.box(pt,y,w+.09,h+.09,.074,steel,'metal',n);
  sign(group,add(pt,n,.042),n,y,w,h,(ctx,W,H)=>{
    ctx.fillStyle='#c3ba9e';ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#214940';ctx.fillRect(0,0,W,.152*H);
    ctx.fillStyle='#fbf7e9';ctx.font='600 '+H*.084+'px Inter';ctx.textBaseline='middle';
    ctx.fillText('Student notices    學生活動',.025*W,.076*H);
    const colors=['#295840','#c05539','#c9a683','#275f85','#542642','#cb842e','#913636'];
    for(let k=0;k<2;k++)for(let j=0;j<7;j++){
      const x=W*(.014+j*.1395),z=H*(.18+k*.412);
      ctx.save();ctx.translate(x,z);ctx.rotate(Math.cos(i+j*133+41*k)*.047);
      ctx.fillStyle='#f4f1e3';ctx.fillRect(0,0,W*.124,H*.379);
      ctx.fillStyle=colors[(j+i+k*4)%7];ctx.fillRect(.005*W,.012*H,W*.114,H*.166);
      ctx.fillStyle='#e0dfbc';ctx.beginPath();ctx.arc(W*.059,H*.093,H*.063,0,6.28);ctx.fill();
      ctx.fillStyle='#374740';
      for(let l=0;l<5;l++)ctx.fillRect(.012*W,H*(.19+.035*l),W*(l===4?.06:.1),Math.max(1,H*.008));
      ctx.restore();
    }
  },w/h,true);
}
function waySign(group,b,p,n,y,id,w=2.43){
  const a=buildings[id];
  if(!a)return;
  const title=({CPD:'Central Podium',A2:'HKU Station · A2',MW:'Meng Wah Complex',KK:'K.K. Leung Building',CRT:'Run Run Shaw Tower',CJT:'Jockey Club Tower',CYCC:'Yuet Ming Auditorium'})[id]||a.name;
  b.box(p,y,w+.046,.554,.069,0x273636,'metal',n);
  sign(group,add(p,n,.043),n,y,w,.527,(c,W,H)=>{
    c.fillStyle='#f5f0de';c.fillRect(0,0,W,H);
    c.fillStyle='#753336';c.fillRect(0,0,W*.025,H);
    c.fillStyle='#222e2c';c.textBaseline='middle';c.textAlign='center';
    c.font='700 46px Inter, Arial';c.fillText(title,W*.511,H*.313,W*.926);
    c.font='570 32px Arial, sans-serif';c.fillText(a.zh,W*.515,H*.745,W*.903);
  },w/.527);
}
function windowBay(b,p,n,y,w,kind){
  const box=(dx,h,z,l,dh,d,t,k='solid')=>b.box(add(along(p,n,dx),n,z),y+h,l,dh,d,t,k,n);
  const tint=kind==='warm'?0x906a51:kind==='ivory'?0xadbac0:0x476269;
  box(0,1.56,0,w,2.41,.04,tint,'glass');
  for(let k=0;k<3;k++){
    const sz=w/3;
    box((k-1)*sz,1.54,.024,sz-.045,2.13,.01,kind==='warm'?0x917565:kind==='ivory'?0x859d9f:k===1?0x506364:0x456467,'window');
    box((k-1.5)*sz,1.56,.06,.045,2.41,.092,blue,'metal');
    for(let z=0;z<8;z++){
      box((k-1)*sz,2.56-.075*z,.045,sz-.05,.029,.019,kind==='warm'?0xa4816e:0x83938f,'metal');
    }
    for(const y of [1.133,1.191])box((k-1)*sz,y,.044,sz-.05,.014,.028,0xcbcebd,'metal');
  }
  box(w*.5,1.56,.06,.048,2.41,.092,blue,'metal');
  for(const h of [.365,2.74])box(0,h,.06,w+.04,.067,.122,blue,'metal');
  box(0,.28,.12,w+.17,.1,.303,0xb1afa3);
}
function railPanel(b,a,z,n,height,chamfer){
  const pa=xz(a),pz=xz(z),length=dist(pa,pz),count=Math.ceil(length/1.67);
  b.deck(raised(a,height*.5-.135),raised(z,height*.5-.135),.16,height+.21,0xb29f94);
  b.deck(raised(a,height-.013),raised(z,height-.013),.241,.077,0xadaeaa,'metal');
  for(let k=0;k<=count;k++){
    const v=interp(a,z,k/count);
    b.post(xz(v),v[1]+height+.204,.445,.041,steel,'metal');
  }
  for(const y of [.19,.424])b.pipe(raised(a,height+y),raised(z,height+y),.041,steel,'metal');
}
// Clip each landing to the empty wedge between its adjacent decks. Large
// centred square caps used to project over the top treads of downhill flights.
function floorEnd(b,p,w,material){
  const joint=b.ends.get(p);
  if(!joint||joint.drawn)return;
  joint.drawn=true;
  w=Math.max(w,joint.width);
  let corners=[[-w,-w],[w,-w],[w,w],[-w,w]];
  for(const [x,z] of joint.vectors){
    const offset=q=>q[0]*x+q[1]*z-.075;
    const next=[];
    for(let j=0;j<corners.length;j++){
      const a=corners[j],d=corners[(j+1)%corners.length],u=offset(a),v=offset(d);
      if(u<=0)next.push(a);
      if((u<0)!==(v<0))next.push(interp(a,d,u/(u-v)));
    }
    corners=next;
  }
  if(corners.length<3)return;
  const ring=corners.map(([x,z])=>[p[0]+x,p[2]+z]);
  b.plate(ring,p[1]-.018,material==='tile'?0xb8b6ac:0xffffff,material);
  for(const [i,r] of ring.entries())b.strip(r,ring[(i+1)%ring.length],p[1]-.145,.248,.012,0xb2afa5);
}
function partition(b,a,z,n,style,color,texture,angle){
  const l=dist(xz(a),xz(z)),rise=z[1]-a[1];
  const h=3.57;
  // A little extra height closes the triangle at the foot of steep flights.
  const correction=Math.min(.74,.084+Math.abs(rise/Math.max(.1,l))*.5);
  b.deck(raised(a,1.583),raised(z,1.583),.118,h+correction+(style==='cym'?2.95:0),color,texture,style==='cym'?.4:.093);
  b.deck(raised(a,.075),raised(z,.075),.159,.182,style==='arcade'?0x563d34:0x8c887d,'solid',.06);
  b.deck(raised(a,3.074),raised(z,3.074),.218,.195,cap,'solid',.065);
  if(l>1.4&&Math.abs(rise)<.3){
    b.deck(raised(a,2.854),raised(z,2.854),.144,.052,texture==='brick'?0x633f33:steel,'metal');
    if(texture==='brick')for(const y of [1.023,2.362])b.deck(raised(a,y),raised(z,y),.127,.021,0x734431,'solid');
  }
}
function fitout(group,b,a,z,n,style,i,planter){
  const length=dist(xz(a),xz(z));
  if(length<1.54||Math.abs(a[1]-z[1])>1.16)return;
  const count=Math.max(1,Math.round(length/5.25)),bay=length/count;
  for(let j=0;j<count;j++){
    const origin=interp(a,z,(j+.5)/count);
    const y=origin[1],at=add(xz(origin),n,.093);
    const mod=(i+j)%7;
    const width=Math.min(4.35,bay-.42);
    if(style==='cym'||style==='station')continue;
    if(style==='plaza'||style==='podium'||style==='knowles'||style==='library'){
      if(mod===0&&bay>2.4)planter(b,add(at,n,.4),n,y,Math.min(bay-.4,3.53),i);
      else if(mod===4&&bay>2.4)poster(group,b,at,n,y+1.51,i,Math.min(width,2.51));
      else if(mod<5||style==='knowles')windowBay(b,at,n,y,width,'ivory');
      else {
        b.box(at,y+1.532,width-.16,2.705,.016,0xc29d7f,'oak',n);
        const count=Math.floor(width/.086);
        for(let k=0;k<count;k++)b.box(along(at,n,((k+.5)/count-.5)*(width-.16)),y+1.533,.048,2.71,.058,0x976850,'oak',n);
      }
    }else if(['arcade','shaw','street','u-east'].includes(style)){
      if(bay>2.68&&(mod===1||mod===6))poster(group,b,at,n,y+1.57,i,width);
      else if(mod%3!==2||style==='u-east')windowBay(b,at,n,y,width,mod%2===1?'warm':'dark');
      else if(bay>2.5){
        const bench=add(at,n,.36);
        b.box(bench,y+.408,2.23,.102,.484,0xa47851,'oak',n);
        b.box(add(bench,n,-.203),y+.72,2.21,.44,.06,0xb4825c,'oak',n);
        for(const k of [-1,1])b.box(along(bench,n,k*.9),y+.21,.094,.42,.43,grey,'metal',n);
      }
    }
  }
}
function arcPart(group,b,item,i,planter){
  const [key,p,from]=item;
  const style=key.replace('-end',''),end=style!==key;
  const a=p.slice(0,3),z=p.slice(3,6),n=p.slice(6);
  // The historic row numbers keep the planting stable after route edits.
  if(from==='mw3'&&style==='footbridge')i=n[1]<0?2342:2344;
  const length=dist(xz(a),xz(z));
  const x=(a[0]+z[0])/2,depth=(a[2]+z[2])/2;
  const arc=['arcade','knowles','library','station','podium','plaza','shaw','cym'].includes(style);
  if(style==='site')return;
  const active=arc||['mb','visitor','street','u-east','footbridge'].includes(style);
  if(end&&length>2.28&&endLobby(group,b,style,a,z,n,length))return;
  if(!active){curb(b,a,z,n,style,end,from,i);return}
  const open=(!end&&(
    style==='footbridge'||style==='mb'||style==='visitor'||
    style==='shaw'&&n[1]>.5&&x>268&&x<321||
    style==='u-east'&&(depth<1||n[1]>.5)||
    style==='street'&&n[1]<-.5||
    style==='station'&&depth<-29&&Math.abs(n[0])>.36
  ));
  if(open){
    railPanel(b,a,z,n,style==='shaw'?.81:.64);
    if(length>4.2&&Math.abs(a[1]-z[1])<.85){
      const gates=Math.max(1,Math.round(length/6));
      for(let j=0;j<gates;j++){
        if(j%3===1)continue;
        const point=interp(a,z,(j+.5)/gates);
        planter(b,add(xz(point),n,.164),n,point[1]-.047,Math.min(length/gates-.65,3.53),i+j);
      }
    }
    return;
  }
  const brick=['arcade','shaw','station','street','u-east'].includes(style);
  const warm=style==='plaza';
  partition(b,a,z,n,style,brick?0xefc4b4:warm?0xc49f8c:0xe4ddcd,brick?'brick':warm?'oak':'solid');
  let signID;
  if(style==='plaza'&&378.6<x&&x<379.01&&n[1]<-.5)signID='MW';
  if(end&&length>2.65){
    if(style==='knowles'&&x>348)signID='KK';
    if(style==='station'&&depth<-38)signID='A2';
    if(style==='mb')signID=depth<-93?'MB':'LE';
    if(style==='podium'){
      if(x<-161)signID='CCT';
      else if(x<-92&&depth>-53)signID='CJT';
    }
  }
  if(signID)waySign(group,b,add(mid(xz(a),xz(z)),n,.132),n,(a[1]+z[1])/2+1.745,signID,Math.min(3,length-.22));
  else fitout(group,b,a,z,n,style,i,planter);
}
export function arcades(group,b,zone,planter){
  // The registered precinct now owns the podium, both University Street
  // levels, the C1 bridge and the east footway to Yam Pak. The old
  // Swire outline crosses the TT doors and cuts off the entrance court.
  // Its walk-end on University Drive also ran through the KK:drive
  // planter. Both legs from swireCorner now have site geometry.
  for(const [i,item] of arcs[zone].entries()){
    if(zone==='campus'&&(item[2]==='swireCorner'||/^(street|visitor|podium|swire)(-end)?$/.test(item[0])||item[2]==='c1fb'||
        item[2]==='C1'&&Math.min(item[1][0],item[1][3])<-57.5))continue;
    arcPart(group,b,item,i,planter);
  }
}
export {waySign,floorEnd};

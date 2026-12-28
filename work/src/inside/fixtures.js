import * as T from 'three';
import {levelDetail} from './levels.js';
import {liftLanding} from './liftLanding.js';
import {lobbyFurniture} from './furniture.js';
import {mountLabel,notice} from './print.js';
import {oldMain,hallLeaves} from './heritage.js';
import {distinctDoor} from './entrances.js';
import {add,along,unit,diff,edges,paint,dist,bounds,liftWall} from './batch.js';
const steel=0xa1a9ad,black=0x273436,trim=0xeee8db;
const xyz=(p,y)=>[p[0],y,p[1]];
export function sign(parent,at,n,y,w,h,draw,aspect=3,shade=false,height=aspect>2?128:aspect<.82?512:256){
  const tex=paint(Math.round(height*aspect),height,draw);
  const material=shade?new T.MeshLambertMaterial({map:tex,transparent:true}):new T.MeshBasicMaterial({map:tex,transparent:true,toneMapped:false});
  const panel=new T.Mesh(new T.PlaneGeometry(w,h),material);
  panel.position.set(at[0],y,at[1]);panel.rotation.y=Math.atan2(...n);
  panel.renderOrder=2;panel.userData.print=true;
  parent.add(panel);
  return panel;
}
const lettering=(ctx,c,w,h,s,size,bold=650)=>{
  ctx.fillStyle=c;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font=bold+' '+size+'px Inter, Arial, sans-serif';ctx.fillText(s,w/2,h/2,w*.92);
};
function nameplate(b,group,p,face,text,w,y=1.67){
  b.box(add(p,face,-.012),y,w+.014,.272,.021,0x655f54,'metal',face);
  sign(group,p,face,y,w,.26,(c,W,H)=>mountLabel(c,W,H,text),w/.26);
}
export function downlight(group,b,p,y,n,power=.95){
  b.post(p,y,.05,.21,0x686751,'metal');
  b.post(p,y-.025,.03,.164,0xfff2cd,'lamp');
  if(!n)return;
  const from=add(p,n,-.41);
  const g=sign(group,from,n,y-.92,1.9,2.25,(c,w,h)=>{
    const grad=c.createRadialGradient(w*.5,h*.35,0,w*.5,h*.35,w*.47);
    grad.addColorStop(0,'rgba(255,212,135,.49)');grad.addColorStop(.5,'rgba(255,170,68,.20)');
    grad.addColorStop(1,'rgba(255,175,53,0)');
    c.fillStyle=grad;c.fillRect(0,0,w,h);
  },1);
  g.name='Lamp bloom';g.userData.noTrace=true;
  g.material.blending=T.AdditiveBlending;g.material.depthWrite=false;g.material.opacity=power;
}
function grill(b,p,n,y,w,h){
  b.box(add(p,n,.132),y,w,h,.026,0x302e28,'solid',n);
  for(let i=-h*.45;i<h*.5;i+=.034)b.box(add(p,n,.153),y+i,w*.98,.009,.018,0x6c6658,'metal',n);
}
export function door(b,above,group,door,code,active,theme,{side,space,clipped,id,primary,corridor}={}){
  const {at:p,face:n,w}=door;
  const mw=theme==='mwCourt'||theme==='mwPlaza',classic=theme==='colonial';
  const wood=theme==='oak'||classic;
  const h=mw?2.32:2.24;
  const part=(x,y,z,width,height,depth,color,key='solid')=>b.box(add(along(p,n,x),n,z),y,width,height,depth,color,key,n);
  const count=w>1.32?2:1;
  const tint=0x87949a;
  if(id==='LYH'){
    hallLeaves(part,w,primary);
    if(active)part(0,.056,.346,w+.239,.022,.064,0xc43e2e);
    return;
  }
  if(classic&&code&&!clipped){
    const at=(x,z)=>add(along(p,n,x),n,z);
    const decal=(x,y,z,w,h,fn)=>sign(group,at(x,z),n,y,w,h,fn,w/h);
    oldMain(b,n,at,part,decal,w,code,active,side,space);
    return;
  }
  if(!clipped&&distinctDoor(b,above,group,door,code,sign,{side,space,active,id,primary}))return;
  if(corridor&&!corridor.cutaway&&!clipped)return corridor.door(door,code,side,space);
  // Reveal, jambs, frame and threshold.
  if(!clipped)part(0,h*.5,-.06,w,h,.045,black);
  for(const mult of [-1,1])part(mult*(w/2+.01),h/2,0,.075,h,.265,classic?0xe6d2bb:steel,'metal');
  part(0,h+.01,0,w+.095,.09,.26,steel,'metal');
  part(0,.012,.094,w+.082,.024,.186,0xb2aea0,'brushed');
  for(let i=0;!clipped&&i<count;i++){
    const unit=w/count,center=(.5+i-count/2)*unit;
    const side=i?1:-1;
    part(center,h/2,.008,unit-.036,h-.04,.095,mw?tint:wood?0xa86649:0xf3d3b8,mw?'metal':'oak');
    part(center,.122,.065,unit-.064,.184,.015,steel,'metal');
    const glassX=center+(count===1?-unit*.285:-side*unit*.26);
    part(glassX,1.57,.065,.19,1.24,.035,mw?steel:0x6e513c,'metal');
    part(glassX,1.57,.085,.148,1.194,.018,0x385458,'glass');
    part(glassX,1.41,.098,.146,.035,.012,0xb3b3a2);
    const handle=center+(count===1?-unit*.393:-side*(unit*.5-.072));
    for(const off of [.95,1.24])part(handle,off,.119,.04,.042,.107,0xccd1c8,'metal');
    b.post(add(along(p,n,handle),n,.158),1.095,.322,.036,0xd8d9d4,'metal');
    if(classic){
      for(const y of [.44,.84])part(center,y,.065,unit*.72,.28,.012,0x865339,'oak');
    }
  }
  if(!code)return;
  const letterSide=id==='MWT3'?(primary?1:-1):side||-1;
  const mark=add(along(p,n,letterSide*(w*.5+.39)),n,.14);
  if(id==='MWT3'){
    sign(group,mark,n,1.65,.56,.53,(c,W,H)=>{
      c.fillStyle='#138c68';c.fillRect(0,0,W,H*.53);c.fillStyle='#fffdf4';c.fillRect(0,H*.50,W,H*.5);
      lettering(c,'#ffffff',W,H*.5,'MW',H*.4,770);
      c.translate(0,H*.5);lettering(c,'#16241e',W,H*.5,'T3',H*.414,790);
    },1.05);
    const front=add(along(p,n,.176),n,.079);
    sign(group,front,n,1.525,.42,.56,notice,.75,true);
    if(!primary){
      grill(above,p,n,3.22,1.16,.32);
      const safety=add(along(p,n,-1.04),n,.36);
      b.post(safety,.344,.62,.204,0xaf2c1e,'metal');b.post(safety,.69,.095,.068,0x3b3632);
      b.box(safety,.738,.174,.032,.046,0x333131,'metal',n);
    }
  }else if(id==='MWT2'){
    sign(group,mark,n,1.62,.55,.64,(c,w,h)=>lettering(c,'#201e1a',w,h,'2',h*.93),.85);
    grill(above,p,n,2.88,1.41,.2);
  }else if(theme==='mwPlaza'&&/^MWT[4-7]$/.test(id)){
    sign(group,mark,n,1.532,.433,.478,(c,w,h)=>lettering(c,'#211e19',w,h,id.at(-1),h*.917),.9);
  }else{
    const width=Math.max(.52,Math.min(1.67,code.length*.096));
    if(width+.19>space||code.length>10){
      const signW=Math.min(width,w-.105);
      nameplate(b,group,add(p,n,.169),n,code,signW,2.477);
    }else{
      const label=add(along(p,n,letterSide*(w*.5+width/2+.152)),n,.146);
      nameplate(b,group,label,n,code,width);
    }
    if(classic){
      above.box(p,2.57,w,.46,.17,0x454e4b,'glass',n);
      for(let i=0;i<5;i++)above.box(along(p,n,w*(i/4-.5)),2.57,.046,.45,.206,trim,'solid',n);
    }
  }
}
export function rail(b,a,end,theme='handrail'){
  const dir=unit(diff(end,a)),width=dist(a,end),pieces=Math.ceil(width/1.48);
  const mw=theme==='rail',arch=theme==='colonial';
  const fill=mw?0xef4f19:arch?0xfff1d9:0x657572;
  if(mw)b.strip(a,end,.21,.42,.16,0xffffff,'brick');
  if(arch)b.strip(a,end,.17,.34,.176,0xe7d6bb);
  for(let i=0;i<=pieces;i++){
    const at=add(a,dir,i*width/pieces);
    b.post(at,.525,1.05,arch?.108:.055,fill,'metal');
  }
  for(const y of (mw?[.615,.77,.925,1.08]:[.49,.75,1.065])){
    b.pipe(xyz(a,y),xyz(end,y),y>1?.073:.038,fill,'metal');
  }
}
export function plant(b,p,scale=1){
  b.post(p,.21*scale,.42*scale,.61*scale,0xcbbaa0);
  b.post(p,.41*scale,.066*scale,.654*scale,0xaf987d);
  b.post(p,.448*scale,.025*scale,.54*scale,0x504134);
  for(let i=0;i<8;i++){
    const offset=add(p,[Math.cos(2.4*i),Math.sin(2.4*i)],scale*(i%2?.175:.21));
    const height=scale*(.81+.145*(i%3));
    b.pipe(xyz(p,.42*scale),xyz(offset,height),.014*scale,0x416736);
    b.leaf(offset,height,.46*scale,.5*scale,.215*scale,[0x486938,0x638548,0x356741,0x6b9149][i%4],11);
  }
}
export function obstacle(b,above,parent,obj,finish,plan){
  const {outline,kind}=obj;
  const {c,w,d,x0,x1,y0,y1}=bounds(outline);
  if(kind==='waiting'){
    const tone={plum:0xae6b98,navy:0x343555,drum:0x9f8c72}[obj.finish];
    if(obj.finish==='drum')b.post(c,.225,.45,w/2,tone);
    else{
      b.cushion(c,.274,w,.35,d,tone,'fabric');
      if(obj.finish==='plum')b.cushion([c[0],y1-.134],.578,w*.803,.421,.206,tone,'fabric');
    }
    return;
  }
  if(obj.custom||['sculpture','globe','seat','facade','study','sofa','mwt1stairs'].includes(kind))return;
  if(kind==='oval'||kind==='platform'||lobbyFurniture(b,obj))return;
  if(kind==='stairs'){
    if(levelDetail(b,above,parent,obj,sign,finish))return;
    const high=obj.axis==='z'||(obj.axis!=='x'&&d>w);
    const length=obj.fit?.length??(high?d:w),width=obj.fit?.width??(high?w:d);
    const steps=Math.min(18,Math.ceil(length/.28));
    const n=obj.fit?unit(obj.fit.n).map(x=>-x):high?[0,obj.face==='s'?-1:1]:[obj.face==='e'?-1:1,0];
    const start=add(obj.fit?.c||c,n,-length*.5);
    for(let i=0;i<steps;i++){
      const y=.065+i/steps*1.05;
      b.box(add(start,n,(i+.5)*length/steps),y/2,width,y,length/steps+.002,i%2?0xc3beb0:0xc9c6bd,'solid',n);
      b.box(add(start,n,i*length/steps),y+.006,width,.021,.035,0x807b6d,'metal',n);
    }
    for(const k of [-1,1]){
      const a=along(start,n,k*(width*.5-.091)),end=add(a,n,length-.07);
      b.pipe(xyz(a,.96),xyz(end,1.955),.065,finish?.rail??0x746c59,'metal');
      for(let i=0;i<=4;i++)b.post(add(a,n,(length-.065)*i/4),.46+.25*i,.98,.047,0x746c59,'metal');
    }
    return;
  }
  if(kind==='planter'){
    b.plate(outline,.44,0x544434);
    edges(outline,(a,z)=>b.strip(a,z,.23,.46,.084,0xa99a80));
    const count=Math.ceil(Math.max(w,d)/.56);
    for(let i=0;i<count;i++){
      const p=[w>d?x0+(i+.5)*w/count:c[0],w>d?c[1]:y0+(i+.5)*d/count];
      b.leaf(p,.71,.81,.79,.85,i%2?0x548949:0x386132);
    }
    return;
  }
  const h=kind==='locker'?1.81:kind==='lift'?2.78:kind==='brick'?2.8:2.58;
  const clad=kind==='lift'&&finish;
  // The separate street models and cutaways have their own lift skins.
  const landing=clad&&plan&&plan.streetHeight==null?liftWall(obj):null;
  const tint=clad?0xffffff:kind==='locker'?0xf1d581:kind==='brick'?0xffffff:kind==='lift'?0x979e9d:0xd6d4c9;
  const key=clad?finish.liftHall?'liftPanel':finish.panels?'corridorLining':'corridorWall'
    :kind==='brick'?'brick':'solid';
  b.plate(outline,h,tint);
  edges(outline,(a,z,len,d,index)=>{
    if(index!==landing?.index)b.strip(a,z,h/2,h,.086,tint,key);
    if(!clad)b.strip(a,z,.078,.156,.113,0x737268);
    if(kind!=='locker')above.strip(a,z,(h+3.72)/2,3.72-h,.086,tint,key);
  });
  if(landing){
    liftLanding(b,landing,obj.count,plan,finish,key);
    return;
  }
  if(kind==='lift'||kind==='locker'){
    const {edge,n,wide}=liftWall(obj);
    const count=obj.count||(kind==='locker'?Math.max(2,Math.round(wide/.36)):Math.max(1,Math.round(wide/2.25)));
    for(let i=0;i<count;i++){
      const center=along(edge,n,wide*((i+.5)/count-.5));
      const lintel=(x,y,z,width,height,depth,color,mat='metal')=>b.box(add(along(center,n,x),n,z),y,width,height,depth,color,mat,n);
      if(kind==='locker'){
        for(let j=0;j<4;j++){
          lintel(0,.223+j*.447,0,wide/count-.021,.427,.08,0xffe6a2,'solid');
          lintel(-.078,.23+j*.447,.061,.042,.028,.014,0x68583a);
        }
        continue;
      }
      const panel=Math.min(1.57,wide/count*.75);
      lintel(0,1.158,.006,panel+.017,2.316,.121,0x373938);
      lintel(0,2.282,.097,panel+.071,.111,.123,0xd0d1cb,'brushed');
      lintel(0,.027,.108,panel+.031,.052,.218,0x949798,'brushed');
      for(const side of [-1,1]){
        lintel(side*panel*.486,1.125,.096,.099,2.243,.126,0xd7d5cd,'brushed');
        lintel(side*panel*.218,1.123,.073,panel*.431,2.169,.029,0xd6dcdd,'brushed');
        lintel(side*panel*.412,1.121,.093,.035,2.154,.02,0x848a8b,'brushed');
        lintel(side*panel*.219,.129,.093,panel*.428,.164,.012,0xb6b1a6,'brushed');
      }
      const arched=finish?.head==='arch';
      if(arched){
        const arch=new T.Shape();
        arch.absarc(0,0,.5,0,Math.PI,false);arch.closePath();
        b.relief(add(center,n,.044),2.329,n,arch,panel+.083,1.06,.082,0x757575,'brushed');
        b.relief(add(center,n,.126),2.329,n,arch,panel-.066,.934,.007,0xb5b6b3,'brushed');
        const dial=(from,to,w,c)=>b.pipe(xyz(add(center,n,from),2.574),xyz(add(center,n,to),2.574),w,c,'metal');
        dial(.13,.149,.229,0xdadcd9);dial(.149,.164,.183,0x222221);
      }else{
        lintel(0,2.475,.025,.442,.212,.043,0xc4c4bd,'brushed');
        lintel(0,2.475,.067,.398,.168,.053,0x17231e);
      }
      sign(parent,add(center,n,arched?.166:.099),n,arched?2.574:2.475,arched?.162:.362,arched?.08:.131,(c,W,H)=>{
        for(const side of [-1,1]){
          c.fillStyle=side===-1?'#86e5ba':'#708373';c.beginPath();
          for(const [x,y] of [[-.128,.157],[0,-.202],[.128,.157],[.06,.157],[0,.018],[-.06,.157]])
            c.lineTo(W*(.5+side*.212+x),H*(.5-y*side));
          c.fill();
        }
      },arched?2.02:2.7);
      const dx=panel*.581;
      lintel(dx,1.19,.047,.138,.388,.043,0xd3cfc8,'brushed');
      lintel(dx,1.297,.072,.081,.077,.015,0x4d5358);
      for(const y of [1.065,1.163]){
        const p=along(center,n,dx);
        b.pipe(xyz(add(p,n,.069),y),xyz(add(p,n,.083),y),.067,0x4c5150,'metal');
        b.pipe(xyz(add(p,n,.082),y),xyz(add(p,n,.091),y),.052,0xd5dbda,'metal');
      }
    }
  }
}

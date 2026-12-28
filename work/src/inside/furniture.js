import {add,along,bounds,dist,diff,tangent,edges,unit,inRing} from './batch.js';
import {byCode} from '../places.js';
import {chairShade} from './colours.js';
import {blackBoxPlan} from './blackBox.js';
import {grandPlan,hall} from './grandLayout.js';
import {grandCutaway} from './grandCutaway.js';
import {hasKKRoom,kkRoom} from './kkRooms.js';
import {looseFurniture} from './looseFurniture.js';
import {hasTeachingSeats,teachingSeats} from './teachingRooms.js';
import {displayCentres} from './venue.js';
import {terraceBands} from './venueTiers.js';
import {hasMainSeats,mainSeats} from './mainRooms.js';
import {hasExtensionSeats,extensionSeats,theatreTiers} from './leRooms.js';

const charcoal=0x343d3e,aluminium=0x989e9a,white=0xf6f4ea,clay=0xa84931,teal=0x3e6c70;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const flip=n=>[-n[0],-n[1]];
function facing(room){
  if(room.front)return room.front;
  // Use a long wall as the reference axis. This keeps all the desks
  // parallel in wings that are rotated on the architectural drawing.
  let axis=[0,1],longest=0;
  edges(room.outline,(a,z,length,dir)=>{
    if(length>longest){longest=length;axis=[-dir[1],dir[0]]}
  });
  let n=room.doors[0]?.face||[0,1];
  if(Math.abs(dot(axis,n))<.70)axis=tangent(axis);
  return dot(axis,n)>0?axis:flip(axis);
}
// A classroom may be a trapezium. Fit each row to the actual available width.
function frame(room,n=facing(room)){
  const t=tangent(n),ring=room.outline.map(p=>[dot(p,t),dot(p,n)]);
  const {w,d,x0,y0}=bounds(ring);
  const poly=ring.map(([x,z])=>[x-x0,z-y0]);
  function span(z){
    const xs=[];
    edges(poly,([x,a],[u,b])=>{
      if((a>z)!==(b>z))xs.push(x+(u-x)*(z-a)/(b-a));
    });
    xs.sort((a,b)=>a-b);
    let width=-1,out=[0,0];
    for(let i=1;i<xs.length;i+=2){
      if(xs[i]-xs[i-1]>width){width=xs[i]-xs[i-1];out=[xs[i-1],xs[i]]}
    }
    return out;
  }
  function across(z,r){
    const a=span(z-r),b=span(z),c=span(z+r);
    return [Math.max(a[0],b[0],c[0]),Math.min(a[1],b[1],c[1])];
  }
  const at=(x,z)=>add(add([0,0],t,x+x0),n,z+y0);
  const inside=(x,z,rx,rz)=>[[x-rx,z-rz],[x+rx,z-rz],[x+rx,z+rz],[x-rx,z+rz]].every(p=>inRing(p,poly));
  return {n,at,w,d,across,inside};
}
function board(b,p,n,w,h,center,screen=true){
  const panel=(offset,width,height,colour,y=center,material='solid')=>b.box(add(p,n,offset),y,width,height,.043,colour,material,n);
  panel(0,w,h,charcoal);
  panel(.038,w-.075,h-.077,screen?0xeeeae0:0x44605a);
  panel(.048,w+.051,.063,aluminium,center+h*.5,'metal');
  panel(.071,w,.048,aluminium,center-h*.5,'metal');
}
function lectern(b,p,n,raised=0){
  const panel=(x,z,y,w,h,d,col,key)=>b.box(add(along(p,n,x),n,z),y+raised,w,h,d,col,key,n);
  panel(0,0,.487,.656,.974,.524,0xc79974,'oak');
  panel(0,0,.088,.7,.166,.561,charcoal,'metal');
  panel(0,0,1.003,.815,.074,.639,charcoal);
  panel(0,.27,.757,.571,.054,.04,0xe9c8a4);
  panel(-.08,.086,1.115,.059,.199,.06,aluminium,'metal');
  panel(-.08,.098,1.258,.407,.265,.052,charcoal);
  panel(.292,.121,1.192,.021,.293,.02,charcoal);
  panel(.288,.075,1.336,.039,.052,.121,charcoal);
}
function monitor(b,p,n,y=.75){
  b.box(p,y+.035,.259,.036,.172,charcoal,'metal',n);
  b.box(p,y+.19,.053,.345,.04,aluminium,'metal',n);
  b.box(add(p,n,.024),y+.365,.51,.332,.037,charcoal,'solid',n);
  b.box(add(p,n,.051),y+.365,.475,.291,.02,0x4a7272,'glass',n);
  b.box(add(p,n,.29),y+.032,.39,.028,.139,0x686767,'solid',n);
}
export function seat(b,p,n,level,col,selected,w=.47,kind='loose'){
  const padding=kind!=='loose';
  const v=(s,y,width,h,depth,color,material='solid')=>b.box(add(p,n,s),level+y,width,h,depth,color,material,n);
  v(0,.457,w,.096,.417,col);
  v(.184,.691,w,.433,padding?.091:.049,col);
  if(!selected)return;
  if(padding){
    v(0,.229,.146,.456,.235,0x4b4742,'metal');
    v(0,.042,.244,.04,.316,0x686059,'metal');
    v(.123,.762,w*.805,.254,.056,col);
    const arm=along(p,n,w*.518);
    b.box(arm,level+.508,.026,.366,.186,charcoal,'metal',n);
    b.box(arm,level+.696,.057,.036,.359,0xc19976,'oak',n);
  }else{
    for(const dx of [-w*.383,w*.383]){
      const leg=along(p,n,dx);
      for(const dz of [-.174,.166])b.box(add(leg,n,dz),level+.234,.029,.417,.029,aluminium,'metal',n);
      b.box(add(leg,n,.178),level+.548,.028,.197,.028,aluminium,'metal',n);
    }
  }
}
export function desk(b,p,n,w,d,selected,col=0xf3dfce,y=.747,level=0){
  b.box(p,level+y,w,.061,d,col,'oak',n);
  b.box(p,level+y-.05,w-.013,.043,d-.014,0x735e47,'solid',n);
  if(selected){
    for(const side of [-1,1]){
      const foot=along(p,n,(w/2-.101)*side);
      b.box(foot,level+y*.51,.057,y-.089,d*.298,aluminium,'metal',n);
      b.box(foot,level+.048,.08,.043,d*.851,0x555953,'metal',n);
    }
  }else b.box(p,level+y*.51,w*.633,y-.072,.147,0x9e927f,'solid',n);
}
function front(b,f,room,info,selected,fixed){
  const {n,at,d,across}=f;
  const depth=[.248,.416,.701,1.08].find(z=>{const [a,b]=across(z,.088);return b-a>2.7});
  if(!depth||d<3.01)return;
  const [l,r]=across(depth,.071);
  const count=Math.min(3,Math.max(1,Math.min(Math.floor((r-l)/2.3),info?.screens||1)));
  const width=Math.min((r-l-.78)/count,fixed?4.26:3.1);
  if(width<.83)return;
  for(let i=0;i<count;i++){
    const x=(r+l)/2+(i-(count-1)/2)*width;
    const p=at(x,depth);
    if(room.doors.some(door=>dist(door.at,p)<width/2+.5))continue;
    board(b,p,n,width-.13,Math.min(1.87,width*.59),1.538);
  }
  const stand=at(l+(r-l)*.29,depth+.851);
  if(f.inside(l+(r-l)*.29,depth+.851,.52,.4)&&!room.doors.some(door=>dist(door.at,stand)<1.39)){
    if(selected)lectern(b,stand,n);
    else b.box(stand,.525,.665,1.01,.532,0xc19774,'oak',n);
  }
}
function auditorium(b,room,info,selected){
  const f=frame(room),{n,w,d,at,across}=f;
  front(b,f,room,info,selected,true);
  const tier=info?.terraced!==false;
  const color=room.codes[0]==='KB223'?0xb2392c:selected?0x9b3f38:teal;
  const rows=clamp(Math.floor((d-2.25)/.914),1,23);
  const step=(d-2.25)/rows;
  let count=0;
  for(let j=0;j<rows;j++){
    const level=tier?.048+Math.min(1.35,rows*.113)*(j/rows):.04;
    const z=1.95+(j+.5)*step,[a,border]=across(z,step*.49);
    const width=border-a,side=width>9?1.067:.66;
    if(width<2.05||step<.27)continue;
    if(tier){
      b.box(at(a+width/2,z),level*.5,width-.221,level,step+.006,0xd8c0a2,'solid',n);
      b.box(at(a+width/2,z-step*.48),level+.01,width-.244,.025,.027,0xb6a48f,'metal',n);
    }
    const avail=width-2*side,aisles=avail>12?2:avail>6?1:0;
    const maxCols=clamp(Math.floor((avail-.706*aisles)/.537),1,38);
    const remaining=info?.capacity?Math.max(0,Math.ceil((info.capacity-count)/(rows-j))):maxCols;
    const cols=Math.min(maxCols,remaining);
    if(cols<1)continue;
    const pitch=clamp((avail-.697*aisles)/cols,.511,.695);
    const groups=aisles===0?[cols]:aisles===1?[Math.floor(cols/2),Math.ceil(cols/2)]:[Math.round(cols*.257),cols-2*Math.round(cols*.257),Math.round(cols*.257)];
    let x=a+width*.5-(pitch*cols+.704*aisles)/2;
    for(const seats of groups){
      const points=[];
      for(let i=0;i<seats;i++){
        const p=at(x+pitch*(i+.5),z+.071);
        if(room.doors.some(door=>dist(door.at,p)<1.29))continue;
        seat(b,p,n,level,chairShade(info,j,count,color),selected,Math.min(.477,pitch*.87),'fixed');
        points.push(i);count++;
      }
      if(points.length&&info?.appearance?.tables!==false){
        const center=x+(points[0]+points.at(-1)+1)*pitch/2;
        const len=(points.at(-1)-points[0]+1)*pitch;
        b.box(at(center,z-.271),.735+level,len,.037,.213,0xfdebce,'oak',n);
        if(selected)for(const s of [-1,1]){
          b.box(at(center+s*len*.414,z-.307),.402+level,.035,.668,.104,charcoal,'metal',n);
        }
      }
      x+=seats*pitch+.704;
    }
  }
}
function loose(b,room,info,selected){
  const f=frame(room),{n,at,w,d,across}=f;
  const isLab=room.layout==='lab',isStudio=room.layout==='studio';
  const color=selected?(isLab?0x227067:0x9a433b):0x467872;
  if(Math.min(d,w)<2.19)return;
  front(b,f,room,info,selected,false);
  const start=d>5.6?1.78:1.13;
  const rows=clamp(Math.floor((d-start)/(isLab?1.76:isStudio?1.92:1.31)),1,13);
  let count=0;
  for(let j=0;j<rows;j++){
    const z=start+(j+.5)*(d-start)/rows;
    const [a,end]=across(z,.654),width=end-a;
    if(width<2.1)continue;
    const cols=clamp(Math.floor((width-1.13)/(isLab?1.79:isStudio?2.04:1.311)),1,11);
    const span=(width-1.015)/cols;
    for(let i=0;i<cols;i++){
      if(info?.capacity&&count>=info.capacity)return;
      const x=a+.5075+(i+.5)*span;
      const center=at(x,z-.244);
      const dw=Math.min(isLab||isStudio?1.87:1.39,span*.888);
      if(!f.inside(x,z,dw*.5,.658)||room.doors.some(door=>dist(center,door.at)<1.437))continue;
      const tables=isLab||isStudio||info?.appearance?.tables!==false;
      if(tables)desk(b,center,n,dw,isLab?.757:isStudio?.854:.543,selected,isLab?0xb9bab4:0xfff8ef);
      const two=!isLab&&!isStudio&&dw>=1.134&&(!info?.capacity||count+1<info.capacity);
      for(let k=0;k<(two?2:1);k++){
        const chair=at(x+(two?(k-.5)*.633:0),z+(tables?.358:.032));
        seat(b,chair,n,.027,chairShade(info,j,count,color),selected,.431);
        count++;
      }
      if(isLab)monitor(b,add(center,n,-.152),n,.748);
      else if(tables&&selected&&(i+j*3)%4===1){
        b.box(along(center,n,.184),.786,.221,.023,.298,0xeeeae0,'solid',n);
        b.box(along(center,n,.074),.798,.024,.012,.296,clay,'solid',n);
      }
    }
  }
}
function meeting(b,room,info,selected){
  const f=frame(room),{n,at,w,d}=f;
  front(b,f,room,info,selected,false);
  let count=0;
  const chair=(x,z,facing)=>{
    const p=at(x,z);
    if(!f.inside(x,z,.291,.291)||room.doors.some(q=>dist(p,q.at)<1.037))return;
    if(info?.capacity&&count>=info.capacity)return;
    seat(b,p,facing,.027,chairShade(info,0,count,selected?clay:teal),selected,.437);
    count++;
  };
  if(room.layout==='horseshoe'&&Math.min(w,d)>4.3){
    const m=Math.min(1.234,w*.224),back=d-1.453,start=1.69;
    for(const side of [-1,1]){
      const x=side<0?m:w-m;
      if(f.inside(x,(start+back)*.5,.333,(back-start)*.5))desk(b,at(x,(start+back)*.5),tangent(n),back-start,.628,selected);
      for(let z=start+.317;z<back;z+=.708)chair(x+side*.62,z,side<0?flip(tangent(n)):tangent(n));
    }
    if(f.inside(w*.5,back,(w-m*2)*.5,.334))desk(b,at(w*.5,back),n,w-m*2-.66,.628,selected);
    for(let x=m+.676;x<w-m-.6;x+=.708)chair(x,back+.62,n);
    return;
  }
  const nx=clamp(Math.floor((w-.91)/2.819),1,6);
  const nz=clamp(Math.floor((d-1.11)/3.028),1,7);
  const dx=(w-1.02)/nx,dz=(d-1.272)/nz;
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const x=.51+(i+.5)*dx,z=.981+(j+.5)*dz;
    const tw=Math.min(dx*.84,2.362),td=Math.min(1.073,dz*.43);
    const p=at(x,z);
    if(!f.inside(x,z,tw*.5,td*.5)||room.doors.some(q=>dist(q.at,p)<1.569))continue;
    desk(b,p,n,tw,td,selected,0xfcf2e4);
    const cols=Math.max(1,Math.floor(tw/.672));
    for(const side of [-1,1])for(let k=0;k<cols;k++){
      chair(x+(k+.5-cols/2)*tw/cols,z+side*(td*.5+.347),side===1?n:flip(n));
    }
  }
}

function grandFurniture(b,room,info,selected){
  const plan=grandPlan(info);
  const {at,n}=frame(room,plan.n);
  const point=(x,z)=>at(x+plan.w/2,z);
  const {level,platform}=grandCutaway(b,plan,point);
  lectern(b,point(...hall.lectern),n,platform);
  for(const {x,z,tier,angle,shade} of plan.seats){
    const normal=along([n[0]*Math.cos(angle),n[1]*Math.cos(angle)],n,Math.sin(angle));
    seat(b,point(x,z),normal,level(tier),shade,selected,.48,'fixed');
  }
}
function digitalStage(b,room,selected){
  const {at,n,w,d}=frame(room,[0,1]);
  if(room.layout==='event'){
    board(b,at(w*.481,.165),n,w*.843,2.24,1.46);
    for(const side of [0,1])for(let i=0;i<3-side;i++){
      board(b,at(side?.164:w-.394,4.143+i*2.457+side*3.056),[side?1:-1,0],1.687,1.031,1.54);
    }
    for(const offset of [-1,1])for(let i=0;i<(offset===1?7:5);i++){
      for(let j=0;j<4;j++){
        const p=at(w*.49+1.931*offset+(j-1.5)*.512,2.287+i*.991);
        seat(b,p,n,.03,charcoal,selected,.464);
      }
    }
    return;
  }
  b.box(at(.5*w,.5*d),.045,w-.345,.064,d-.346,0x26262b);
  const isLab=room.codes[0]==='CRT-4.35';
  if(!isLab){
    b.box(at(.5*w,.348*d),.16,w*.685,.261,d*.47,0x524a4a);
    for(let i=0;i<4;i++)for(let j=0;j<10;j++){
      const p=at(.5*w+(j-4.5)*.606,d*.618+i*.893);
      if(inRing(p,room.outline))seat(b,p,n,.08,charcoal,selected,.462,'fixed');
    }
    return;
  }
  const back=d*.693;
  board(b,at(.44*w,back),n,w*.753,2.225,1.33,false);
  for(let i=0;i<3;i++){
    const p=at(.20*w,1.212+i*2.033);
    desk(b,p,[1,0],1.804,.701,true,0xe4eff0);
    monitor(b,p,[1,0]);
    seat(b,add(p,[1,0],.667),[1,0],.083,charcoal,true);
  }
  for(const s of [-1,1])for(const v of [-1,1]){
    b.post(at(.59*w+s*.318*w,back*.496+v*.367*back),1.391,2.562,.092,0x323437,'metal');
  }
}
function openSuite(b,room,selected){
  const {x0,y0,x1,y1,w,d}=bounds(room.outline);
  // Counters are part of the collision geometry and are drawn by obstacle().
  const x=room.codes[0]==='HW104'?x0+.33:x1-.33;
  if(w>4&&d>4)board(b,[x,y0+d*.539],[x===x0+.33?1:-1,0],2.05,1.081,1.811,false);
}
// M01, G/F, May Hall. Keep the stagger, columns and wheelchair bay in
// front of the fixed rows. The risers are 150 mm apart on the plan.
function mayHall(b,room,selected){
  const {x0,y0}=bounds(room.outline);
  const p=(u,v)=>[x0+(u-424)/22,y0+(v-480)/22],n=[-1,0];
  const cuts=[462,485,509,534,558,583,607,630];
  for(const [i,count] of [11,10,10,10,10,11,9].entries()){
    const height=[.6,.45,.45,.3,.3,.15,0][i];
    const x=470+i*24.19,from=cuts[i],to=cuts[i+1];
    if(height>0){
      b.box(p((from+to)/2,593),height/2, (to-from)/22,height,9.96,0x88694f,'oak');
      b.box(p(to-.87,593),height+.004,.074,.014,9.946,0xc5ae79,'metal');
    }
    const first=[518,525,530,525,530,525,545][i];
    for(let j=0;j<count;j++)seat(b,p(x,first+13.07*j),n,height+.028,0x2c4365,selected,.5,'fixed');
  }
  for(const u of [493,559,625])for(const v of [487,669]){
    b.box(p(u,v),1.331,.81,2.662,.612,0xf1ece3);
    b.box(p(u,v),2.556,.923,.181,.717,0xe0dacf);
  }
  board(b,p(692,586),n,4.8,1.77,1.51);
  lectern(b,p(671,646),n);
  // Curtains along both long sides, interrupted at the door.
  for(let j=0;j<52;j++)for(const z of [485,703]){
    b.box(p(466+j*3.89,z),1.52,.19,2.155,.13+j%2*.078,j%2?0x313134:0x1d2028);
  }
}
// TechMezz has a curved envelope. Interpolate stations on two parallel
// arcs so the back rows remain inside the outer wall at each bend.
function techMezz(b,room,selected){
  const {x0,y0}=bounds(room.outline);
  const p=(x,y)=>[x0+(x-213)*.091,y0+(y-58)*.091];
  const curve=[[241,312],[269,270],[301,233],[338,196],[377,158],[417,131],[464,106],[495,90]].map(([x,y])=>p(x,y));
  const axis=(u)=>{
    const k=Math.min(curve.length-2,Math.floor(u)),a=curve[k],z=curve[k+1];
    return [add(a,diff(z,a),u-k),unit(diff(z,a))];
  };
  // Number of workstations is from HKU Libraries. Positions are illustrative.
  for(let k=0;k<16;k++){
    const [c,n]=axis(.44+k*.322);
    for(const s of [-1,1]){
      const a=along(c,n,s*2.025),face=tangent(n).map(v=>-s*v);
      desk(b,a,face,1.269,.669,selected,0xffefd6);
      seat(b,add(a,face,.736),face,.028,0x33736d,selected);
      monitor(b,add(a,face,-.081),face,.791);
      const visor=along(add(a,face,.156),face,.372);
      b.oval(visor,.874,.221,.169,.174,0x282b34);
      b.oval(visor,.907,.213,.128,.196,0xd8d7c8);
    }
  }
  const [c,n]=axis(5.927);
  for(const side of [-1,1]){
    const q=along(c,n,side*1.263);
    b.box(q,.478,.664,.906,1.586,0xdde1dc,'brushed',n);
    b.box(q,.972,.96,.125,2.086,0x253032,'metal',n);
    b.box(q,1.041,.845,.028,1.973,0x498486,'glass',n);
  }
  board(b,add(curve.at(-1),n,-.449),flip(n),2.778,1.31,1.609);
}
function extensionFurniture(b,room,info,selected){
  const plan=extensionSeats(info);
  const {extension:e,w,seats,rows}=plan;
  const {n,at}=frame(room,e.n);
  const point=(x,z)=>at(x+w/2,z);
  // The cutaway compresses the rake to keep the rear wall and labels
  // visible. The entered view uses full heights and the same centres.
  const level=h=>.032+h*.394;
  if(e.tiered){
    for(const band of theatreTiers(plan)){
      const q=band.outline.map(p=>point(...p)),h=level(band.tier);
      b.plate(q,h,0x797573);
      if(h>.033)b.strip(q[0],q[1],h-.038,.076,.024,0x534d47);
    }
    for(const {at:[x,z]} of e.doors)
      b.box(point(x-Math.sign(x)*.888,z-e.vestibule/2),1.392,.117,1.981,e.vestibule,0xcdad84,'oak',n);
  }else b.plate(room.outline,level(0),e.finish.floor);
  for(const x of e.centres)board(b,point(x,.257),n,...e.screen,.886+e.screen[1]/2);
  lectern(b,point(...e.lectern),n);
  for(const row of rows)for(const table of row.desks)
    b.box(point(table.x,row.z-e.tableOffset),.71,table.w,.025,e.tableDepth,charcoal,'solid',n);
  for(const {x,z,tier,shade} of seats){
    seat(b,point(x,z),n,level(tier),shade,selected,.426,e.tiered?'fixed':'loose');
    if(selected&&!e.tables&&!e.tiered)
      b.box(point(x+.102,z-.228),.736,.27,.021,.326,charcoal,'solid',n);
  }
}

// Keep the cutaway aligned with the entered room. Only the *height*
// of each terrace is compressed to keep the signs visible from above.
function teachingFurniture(b,room,info,selected,plan){
  const {venue:v,seats,w}=plan;
  const {n,at}=frame(room,v.n);
  const point=(x,z)=>at(x+w/2,z);
  const level=y=>.032+.394*y;
  if(v.ids){
    const {board:screen,desk:unit,cabinet}=v;
    b.plate(room.outline,.025,0xe1cfa7,'stageWood');
    b.box(point(0,v.stripe),.028,w,.005,.031,0xeebd1e);
    b.box(point(cabinet.x,cabinet.z),.534,cabinet.w,1.019,cabinet.d,0xdddcd4);
    board(b,point(screen.x,.079),n,screen.w,screen.h,screen.y);
    desk(b,point(unit.x,unit.z),n,unit.w,unit.d,selected,0xeaeae3,1.003);
    monitor(b,point(unit.x+.534,unit.z),n,1.013);
    for(const {x,z,shade} of seats){
      seat(b,point(x,z),n,.026,shade,selected,.475);
      b.box(point(x+.303,z-.117),.551,.024,.279,.372,0x303132);
    }
    return;
  }
  if(v.amenity==='CY302'){
    b.plate(room.outline,.022,0xd2b7a0,'vinyl');
    b.box(point(0,plan.d/2),.022,2.318,.004,plan.d,0xffeed2,'vinyl',n);
    for(const o of v.obstacles){
      const [x,z]=point(o.x,o.z);
      looseFurniture(b,v.amenity,{...o,x,z},true);
    }
    board(b,point(w/2-.172,4.3),[-1,0],3.55,1.15,1.352);
    return;
  }
  for(const band of terraceBands(plan)){
    const floor=v.studio303?(band.y?0x48414a:0x705045):0xe2d2b9;
    b.plate(band.ring.map(p=>point(...p)),level(band.y),floor);
    for(const [a,c,h] of band.edges)
      b.strip(point(...a),point(...c),level(band.y)-h*.197,h*.394,.021,0xa07c53);
  }
  if(v.studio303)for(const o of v.obstacles){
    if(o.kind){
      const h=o.kind==='rail'||o.kind==='return'?1.187:1.94;
      b.strip(point(...o.a),point(...o.b),h/2,h,o.d,0x3b373e);
    }
  }
  const [width,height]=v.screen||[];
  for(const x of v.screen?v.centres||displayCentres(info,width):[])
    board(b,point(x,.256),n,width,height,.82+height/2);
  if(v.platform){
    const {deck,height,steps}=v.platform;
    const top=level(height);
    const ring=deck.map(p=>point(...p));
    b.plate(ring,top,0xd6a36d,'oak');
    edges(ring,(a,c)=>b.strip(a,c,top/2,top,.017,0xaf7843));
    for(const {x,z,w,d,h} of steps)b.box(point(x,z),level(h)/2,w,level(h),d,0xc39565,'oak',n);
  }
  if(v.lectern)lectern(b,point(...v.lectern),n,v.platform?level(v.platform.height):0);
  if(v.avRack)b.box(point(v.avRack.x,v.avRack.z),.607,v.avRack.w,1.194,v.avRack.d,charcoal,'metal',n);
  if(v.documentCart)b.box(point(...v.documentCart),.426,.678,.836,.619,0x756958,'oak',n);
  for(const {x,z,d,w,booth,panel,jamb,desk:table,display,console:pod,cabinet,stage,tier=0,angle=0,guard,stand,pier} of v.obstacles){
    if(stage)continue;
    if(table){
      const face=angle?along([n[0]*Math.cos(angle),n[1]*Math.cos(angle)],n,Math.sin(angle)):n;
      desk(b,point(x,z),face,w,d,selected,white,.747,tier?level(tier):0);
    }
    else if(guard)b.box(point(x,z),.522,w,1.04,d,aluminium,'metal',n);
    else if(stand)b.box(point(x,z),.473,w,.946,d,0xcc9566,'oak',n);
    else if(display||pod||cabinet)b.box(point(x,z),.527,w,1.051,d,0x5c5752,'metal',n);
    else if(pier&&v.studio303)b.post(point(x,z),.991,1.982,w,0x635959,'plaster');
    else if(pier)b.box(point(x,z),.991,w,1.982,d,0xeeeae2,'plaster',n);
    else if(booth||jamb||panel||d>2){
      const h=panel?.839:1.891;
      b.box(point(x,z),h*.5+.104,w,h,d,panel?0xb68154:0x928071,'oak',n);
    }
  }
  for(const {x,z,tier,shade,angle,loose} of seats){
    const face=along([n[0]*Math.cos(angle),n[1]*Math.cos(angle)],n,Math.sin(angle));
    const p=point(x,z),y=level(tier);
    const fixed=v.cpdTheatre?!loose:v.fixed;
    seat(b,p,face,y,shade,selected,v.faculty?.463:v.seatWidth-.078,fixed?'fixed':'loose');
    if(v.caseRoom){
      const u=add(p,face,-.528);
      b.box(u,y+.724,v.seatWidth,.051,.412,v.green?0x638b75:0xebbc82,'oak',face);
      b.box(add(u,face,-.208),y+.419,v.seatWidth,.81,.041,v.green?0xeae5d0:0xdfaa6b,'oak',face);
    }else if(v.lab)b.box(add(p,face,-.651),1.063,v.bloomberg?.932:.587,.356,.063,charcoal,'metal',face);
    else if(v.faculty||v.cpdStudio||v.cpdTheatre||v.noTablet)continue;
    else if(v.fixed&&!v.folding)b.box(add(p,face,-.396),y+.713,v.seatWidth-.011,.044,.241,0xd8b57e,'oak',face);
    else if(selected)b.box(along(add(p,face,-.246),face,.099),y+.703,.278,.024,.32,0x4a4a45,'solid',face);
  }
}

function mainFurniture(b,room,info,selected){
  const {main,w,seats,rows}=mainSeats(info);
  const {n,at}=frame(room,main.n);
  const point=(x,z)=>at(x+w/2,z);
  const {screen}=info.appearance;
  const count=info.screens||1;
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*(screen[0]+.193);
    board(b,point(x,.257),n,...screen,main.screenBase+screen[1]/2);
  }
  if(main.lectern)lectern(b,point(...main.lectern),n);
  for(const {z,desks} of rows)for(const table of desks)
    desk(b,point(table.x,z-main.tableOffset),n,table.w,main.tableDepth,selected,main.singleDesks?0xe7b777:0xf1e4d2);
  for(const [i,s] of seats.entries()){
    const shade=s.shade??chairShade(info,s.row,i,0x5b6972);
    seat(b,point(s.x,s.z),n,0,shade,selected,.439);
    if(main.tablets){
      b.box(point(s.x+.179,s.z-.17),.702,.292,.023,.364,0xc1905b,'walnut',n);
      if(selected)b.box(point(s.x+.242,s.z-.063),.545,.023,.31,.026,charcoal,'metal',n);
    }else if(selected&&!info.appearance.tables)
      b.box(point(s.x+.181,s.z-.171),.702,.293,.023,.359,0xe4e0d5,'solid',n);
  }
}

function blackBoxFurniture(b,room,info,selected){
  const {venue:v,w}=blackBoxPlan(info);
  const {n,at}=frame(room,v.n);
  for(const {kind,x,z,w:width,d,height} of v.obstacles){
    const p=at(x+w/2,z);
    if(kind==='chair')seat(b,p,n,0,0xa9b1b0,selected,.48);
    else if(kind==='desk')desk(b,p,n,width,d,selected,0x514b49,height);
    else{
      const h=Math.min(height,1.869);
      b.box(p,h*.5+.031,width,h,d,kind==='stage'?0x554f4a:kind==='cushion'?0x6b6166:0x413d3e,'solid',n);
    }
  }
}
export function roomFurniture(b,room,selected){
  if(!room.outline||!room.codes.length)return;
  const info=byCode.get(room.codes[0]);
  if(info?.historical)return;
  if(hasKKRoom(info))return teachingFurniture(b,room,info,selected,kkRoom(info));
  if(room.layout==='none')return;
  if(hasMainSeats(info))return mainFurniture(b,room,info,selected);
  if(hasTeachingSeats(info)&&room.doors.some(d=>d.face))return teachingFurniture(b,room,info,selected,teachingSeats(info));
  if(hasExtensionSeats(info))return extensionFurniture(b,room,info,selected);
  switch(room.layout){
    case 'techmezz':return techMezz(b,room,selected);
    case 'mayhall':return mayHall(b,room,selected);
    case 'suite':return openSuite(b,room,selected);
    case 'hall':return grandFurniture(b,room,info,selected);
    case 'blackbox':case 'event':return info?.code==='CPD-LG.54'?blackBoxFurniture(b,room,info,selected):digitalStage(b,room,selected);
    case 'groups':case 'horseshoe':return meeting(b,room,info,selected);
  }
  const fixed=info?.seating?info.seating!=='loose'||info.terraced:room.layout==='lecture';
  return fixed?auditorium(b,room,info,selected):loose(b,room,info,selected);
}

// Built-in lobby furniture occupies the same polygons as the walking masks.
export function lobbyFurniture(b,obj){
  const {kind,outline,label}=obj;
  if(!['desk','stack','round','bench'].includes(kind))return false;
  const {c,w,d}=bounds(outline);
  let span=0,n=[0,1];
  edges(outline,(a,z,len,dir)=>{if(len>span){span=len;n=[-dir[1],dir[0]]}});
  const depth=Math.min(...[w,d,Math.abs(dot(diff(outline[1],outline[0]),n))+.001,Math.abs(dot(diff(outline[2],outline[1]),n))+.001].filter(v=>v>.02));
  if(kind==='desk'){
    const conference=label==='Reception'||label==='Self-check'||label==='Enquiries';
    if(conference){
      b.box(c,.469,span-.07,.914,depth-.051,0xeee0c6,'oak',n);
      b.box(c,.938,span,.056,depth,0xf7f6e4,'solid',n);
      b.box(c,.144,span-.037,.217,depth-.018,0x5d6263,'metal',n);
      for(let i=-span/2+.58;i<=span*.5-.41;i+=1.392)monitor(b,along(c,n,i),n,.976);
    }else{
      desk(b,c,n,span,Math.min(1.22,depth),true,0xffffe9);
      if(depth>1.78)for(let i=-span/2+.507;i<span*.5-.25;i+=.91)for(const side of [-1,1]){
        seat(b,add(along(c,n,i),n,.831*side),side===1?n:flip(n),0,0x698580,false);
      }
    }
  }else if(kind==='stack'){
    const col=[0xc4a253,0xaf695d,0x36586d,0xe4d0b6,0x637854,0x394045,0x965334];
    for(let i=0;i<=5;i++){
      const y=.139+.355*i;
      b.box(c,y,span,.045,depth,0xe2d6c7,'oak',n);
      if(i===5)continue;
      for(let j=-span/2+.153,k=0;j<span/2-.17;j+=.115,k++){
        const h=.225+Math.sin(k*1.03+i*.41)*.044;
        b.box(along(c,n,j),y+h/2+.023,.105,h,depth-.082,col[(17*i+k*11)%col.length],'solid',n);
      }
    }
    for(const side of [-1,1])b.box(along(c,n,(span/2-.039)*side),.994,.079,1.959,depth,0xe4ded7,'oak',n);
  }else if(kind==='round'){
    const r=Math.min(w,d)/2-.51;
    for(let k=0;k<32;k++){
      if(k%8===0)continue;
      const angle=k*Math.PI/16,n=[Math.cos(angle),Math.sin(angle)];
      const width=r*.197;
      b.box(add(c,n,r),.267,width,.485,.687,0x608581,'solid',n);
      b.box(add(c,n,r+.297),.648,width+.049,.577,.127,0x517673,'solid',n);
      if(k%2)b.box(add(c,n,r-.817),.589,width*1.573,.044,.426,0xfbe8cd,'oak',n);
    }
    b.post(c,.444,.843,r*.89,0x9d6e52,'oak');
    b.post(c,.869,.066,r,0xf0dfc6,'oak');
  }else{
    b.box(c,.386,span-.055,.113,Math.min(depth,.677),0xa57650,'oak',n);
    b.box(add(c,n,.243),.672,span-.062,.613,.109,0xbd8e68,'oak',n);
    for(const s of [-.41,.41])b.box(along(c,n,span*s),.203,.148,.384,.419,charcoal,'metal',n);
  }
  return true;
}

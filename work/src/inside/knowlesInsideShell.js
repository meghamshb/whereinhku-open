import {ExtrudeGeometry,Matrix4,Shape,ShapeGeometry} from 'three';
import {joinery,doorway,exitHead} from './leClassroom.js';
import {add,along,paint} from './batch.js';
import {finish} from './finish.js';
import {caseDesk,elevation} from './venue.js';
import {venueTiers} from './venueTiers.js';
import {casterBase} from './kkSeating.js';

const silver=0xc0bdb5,ink=0x2b292e,oak=0xd7b584;

function downlight(b,p,h,size){
  b.post(p,h,.019,size+.034,silver,'brushed');
  b.post(p,h-.012,.013,size,0xfff9ed,'lamp');
}

// The white suspended rafts follow the same arc as the writing desks.
// Keep the return air grilles up between the rafts.
function ceiling132(b,{w,d,height:h,venue:v}){
  b.plate(v.outline,h,0xb4a287,'plaster');
  for(let i=0;i<6;i++){
    const centre=2.411+i*1.724;
    const at=x=>[x,centre-v.curve*x*x];
    for(let j=-19;j<19;j++)
      b.strip(at(j*.34),at((j+1)*.34),h-.445,.103,.513,0xf8f3e7,'plaster');
    for(let k=-7;k<=7;k++){
      const p=at(k*.853);
      downlight(b,p,h-.5,k%2?.148:.063);
      if(k%3===0)b.post(p,h-.197,.398,.021,0x907e62,'metal');
    }
    if(i===5)break;
    b.box([0,centre+.792],h-.128,w-.36,.218,.426,0xac9878,'metal');
    for(const x of [-4.22,0,4.22]){
      const p=at(x);
      p[1]+=.832;
      b.post(p,h-.202,.419,.398,0xbeac8e,'metal');
      for(let j=0;j<5;j++)
        b.post(p,h-.421-j*.013,.022,.514-j*.092,j%2?0x5d584f:silver,'brushed');
    }
  }
  for(const side of [-1,1]){
    const x=side*(w/2-.256);
    b.box([x,d/2],h-.237,.438,.479,d,0xeae7de,'plaster');
    for(let j=0;j<9;j++)downlight(b,[x,d*(j+.5)/9],h-.48,.139);
  }
}

// KB132 front and return, ITS photos 091217641 and 091339012. The
// glass is a pair of full-height panes, separate from the mobile board.
function glassFront(b,{venue:v,w,height:h}){
  const [left,right]=v.centres;
  const front=joinery(b,[0,0],[0,1]);
  front(0,h/2,-.06,w,h,.135,0xe4ded9,'plaster');
  front(0,.06,.032,w,.12,.052,0xac7346,'walnut');
  front(0,1.154,.044,3.78,2.308,.069,0xb27c41,'walnut');
  const glass=b.material('litBoard');
  finish(glass,'glass');
  glass.roughness=.29;
  glass.map=paint(128,256,(ctx,w,h)=>{
    const wash=ctx.createLinearGradient(0,0,0,h);
    for(const [t,c] of [[0,'#c3d6cd'],[.052,'#eefdf9'],[.29,'#cce3dd'],[1,'#b3c1b1']])
      wash.addColorStop(t,c);
    ctx.fillStyle=wash;ctx.fillRect(0,0,w,h);
  });
  // Warm spill from the five downlights in the projecting timber cap.
  glass.emissiveMap=glass.map;
  glass.emissive.setHex(0xb9dad2);
  glass.emissiveIntensity=.34;
  for(const side of [-1,1]){
    front(side*.481,1.145,.099,.957,2.092,.037,0xffffff,'litBoard');
    // Simplify the two dark architectural display strips flanking the glass.
    const x=side*1.421;
    front(x,1.145,.089,.673,2.092,.02,0x343335,'solid');
    for(const [i,tone] of [0x5a5651,0x23292f,0x858079,0x252629].entries()){
      front(x,.371+.516*i,.102,.649,.509,.01,tone);
      for(let j=-1;j<=1;j++){
        const dx=x+.092*j;
        b.pipe([dx-.19,.131+.516*i,.11],[dx+.19,.607+.516*i,.11],j?.01:.022,0xaaa8a3,'metal');
      }
    }
  }
  front(0,2.311,.164,3.78,.066,.316,0xae7843,'walnut');
  for(let i=-2;i<=2;i++)downlight(b,[i*.367,.225],2.274,.056);
  const [width]=v.screen;
  front(left,1.32,.038,width+.096,1.682,.061,0xa97747,'walnut');
  front(left,1.32,.079,width,1.576,.023,0xadc0c0,'window');
  for(let i=0;i<24;i++)front(left,.545+i*.064,.099,width,.012,.017,0x9cabac,'metal');
  const start=right-width/2-.12,span=(w/2-start)/4;
  // Set back a continuous timber substrate behind the open panel joints.
  front(start+2*span,1.204,.011,4*span,2.332,.006,0x714725,'walnut');
  for(let j=0;j<4;j++)for(let i=0;i<4;i++)
    front(start+(j+.5)*span,.331+i*.582,.042,span-.009,.576,.064,0xc38a4c,'walnut');

  // A visible exit within the room does not establish its corridor location.
  const exit=[left-1.91,0];
  const frame=joinery(b,exit,[0,1]);
  frame(0,1.135,.096,1.018,2.273,.084,silver,'brushed');
  frame(0,1.102,.151,.926,2.188,.034,0x9faead,'frost');
  frame(.378,1.012,.186,.029,.267,.057,silver,'brushed');
  exitHead(b.parent,b,exit,[0,1],2.457);
}

function classroom(b,plan){
  const {w,d,height:h}=plan;
  glassFront(b,plan);
  for(const side of [-1,1]){
    const wall=joinery(b,[side*w/2,d/2],[-side,0]);
    wall(0,h/2,-.059,d,h,.135,0x837e74,'plaster');
    for(let j=0;j<11;j++)for(let k=0;k<4;k++)
      wall((j+.5)*d/11-d*.5,.414+.651*k,.032,d/11-.009,.643,.041,
        k===3?0xce8b49:0xc78043,'acoustic');
    wall(0,.064,.049,d,.128,.037,ink,'metal');
  }
  // The reverse view shows two curtain runs broken by three narrow lights.
  const rear=joinery(b,[0,d],[0,-1]);
  rear(0,h/2,-.059,w,h,.135,0xb68257,'walnut');
  rear(0,1.386,.043,11.94,2.641,.052,0x90a9aa,'frost');
  rear(0,2.738,.087,12.04,.088,.166,silver,'metal');
  for(const sign of [-1,1])for(let i=0;i<54;i++){
    const u=.527+i*.082;
    rear(sign*u,1.38,.114+.029*Math.sin(i*1.88),.093,2.57,.062,i%3?0xb3a394:0x978783,'fibre');
  }
  const side=joinery(b,[w/2,d/2],[-1,0]);
  side(d*.151,1.358,.089,d*.629,2.461,.066,0xa9c6c9,'window');
  side(d*.151,2.637,.123,d*.642,.058,.118,silver,'metal');
  for(let j=0;j<91;j++){
    const u=d*(-.137+j*.00648);
    side(u,1.386,.176+.031*Math.sin(j*1.68),.084,2.438,.054,j%4?0xb2aaa1:0x91877d,'fibre');
  }
  const {x,z,w:width}=plan.venue.obstacles.find(o=>o.mobileBoard);
  b.box([x,z],1.34,width,1.149,.051,silver,'brushed');
  b.box([x,z+.029],1.34,width-.047,1.101,.015,0xf1f3ec,'labPaint');
  b.box([x,z+.054],.789,width,.031,.115,silver,'metal');
  for(const s of [-1,1]){
    const u=x+s*(width/2-.023);
    b.box([u,z],.434,.033,.726,.044,silver,'brushed');
    b.box([u,z],.085,.04,.03,.534,silver,'metal');
    for(const t of [-1,1])b.pipe([u-.017,.036,z+t*.228],[u+.017,.036,z+t*.228],.069,ink);
  }
  ceiling132(b,plan);
}

// KB223, HKU ITS gallery 20250314_090835948 and 20250314_090722887.
// Narrow rebates in the light timber run uninterrupted up each step.
function theatrePanelling(b){
  const wood=b.material('knowlesAsh');
  wood.map??=paint(1024,64,(c,w,h)=>{
    for(let i=0;i<w;i+=8){
      c.fillStyle=['#efce9f','#f3d6ad','#edd0a5','#f0d3a8','#f1d5aa'][i/8%5];
      c.fillRect(i,0,8,h);
      c.fillStyle='#644831';c.fillRect(i,0,1.25,h);
      c.fillStyle='#ffedce';c.fillRect(i+1.25,0,.85,h);
    }
  },true);
  wood.map.repeat.x=2;
}

function theatre(b,plan){
  const {w,d,height:h,venue:v}=plan;
  theatrePanelling(b);
  const felt=0x454955;
  const front=joinery(b,[0,0],[0,1]);
  front(0,h/2,-.071,w,h,.147,0xffffff,'knowlesAsh');
  front(0,.051,.014,w,.102,.027,oak,'walnut');
  const rear=joinery(b,[0,d],[0,-1]);
  rear(0,h/2,-.071,w,h,.147,felt,'acoustic');
  // Three square peaks across the back wall, with lower shoulders.
  const step=w/13;
  for(let j=-6;j<=6;j++){
    const top=plan.maxTier+1.126+.302*(2-Math.abs(j-4*Math.round(j/4)));
    rear(j*step,top/2,.025,step-.002,top,.045,0xffffff,'knowlesAsh');
  }
  for(const side of [-1,1]){
    // The metal tray continues under each lowered projection screen.
    const finish=Math.abs(v.centres[0])+v.screen[0]/2+.07;
    front(side*(finish+1.262)/2,.868,.143,finish-1.262,.035,.149,silver,'brushed');
    const door=v.doors.find(q=>Math.sign(q.at[0])===side);
    const [,at]=door.at;
    const y=elevation(plan,...door.at);
    doorway(b.parent,b,plan,door,true,y);
    const part=joinery(b,door.at,[-side,0],y);
    for(const sign of [-1,1])part(sign*.066,1.128,.068,.129,2.238,.014,ink,'metal');
    const lintel=h-y-2.338;
    part(0,2.338+lintel/2,.058,door.w,lintel,.02,felt,'acoustic');
    for(const [start,stop] of [[0,at-door.w/2],[at+door.w/2,d]]){
      const p=joinery(b,[side*w/2,(start+stop)*.5],[-side,0]);
      p(0,h/2,-.063,stop-start,h,.13,felt,'acoustic');
      const n=Math.ceil((stop-start)/1.063),stride=(stop-start)/n;
      for(let j=0;j<n;j++){
        const u=(j+.5)*stride-(stop-start)*.5;
        const rise=[1,0,2,1,3,1,0,1,0,0][j%10];
        const top=elevation(plan,side*w/2,start+(j+.5)*stride)+1.126+.302*rise;
        p(u*side,top/2,.019,stride-.002,top,.035,0xffffff,'knowlesAsh');
      }
    }
  }
  b.plate(v.outline,h,ink,'acoustic');
  for(let j=0;j<8;j++){
    const z=(j+.5)*d/8;
    b.box([0,z],h-.149,w,.155,d/8-.09,0xeee7db,'plaster');
    for(let k=0;k<6;k++)downlight(b,[w*(k-2.5)/6,z],h-.232,.164);
    for(let k=-2;k<=2;k++)
      b.box([w*k/5,z+.746],h-.231,1.346,.016,.119,0x373437,'metal');
  }
}

export function knowlesShell(b,plan){
  venueTiers(b,plan);
  if(plan.venue.caseRoom)classroom(b,plan);
  else theatre(b,plan);
}

// One continuous top rail and desk per bank, with shared aluminium
// uprights. Both ends stop at the existing aisle boundaries.
function theatreSeats(b,{rows,seats,seatWidth}){
  let index=0;
  for(const {tier:y,z,blocks} of rows)for(const {x,w,count} of blocks){
    b.box([x,z+.254],y+1.121,w,.037,.084,0xd5d5d0,'brushed');
    b.box([x,z+.016],y+.381,w-.056,.064,.138,ink,'metal');
    b.box([x,z-.388],y+.733,w-.016,.036,.268,0xf4dfbb,'labPaint');
    b.box([x,z-.505],y+.764,w-.018,.032,.043,silver,'brushed');
    b.box([x,z-.478],y+.532,w-.03,.362,.033,0xbc8c65,'walnut');
    for(let i=0;i<=count;i++){
      const u=x+(i/count-.5)*(w-.032);
      b.deck([u,y+.394,z+.167],[u,y+1.135,z+.254],.032,.087,0xd5d5d0,'brushed');
      b.box([u,z+.094],y+.208,.032,.416,.203,0x494744,'metal');
      b.box([u,z-.451],y+.357,.029,.714,.059,0x4f4d4b,'metal');
      b.box([u,z-.506],y+.761,.034,.047,.044,0xe2e3dd,'brushed');
      if(i===count)break;
      const seat=seats[index++];
      b.cushion([seat.x,z+.213],y+.768,seatWidth-.035,.682,.104,seat.shade,'fabric',0,.117);
      b.cushion([seat.x,z-.029],y+.459,seatWidth-.061,.092,.402,seat.shade,'fabric');
      if(i%2===0){
        b.box([seat.x,z-.427],y+.755,.121,.008,.067,0xfffdf3,'labPaint');
        for(const s of [-1,1])b.box([seat.x+s*.026,z-.427],y+.76,.013,.003,.019,ink);
      }
    }
  }
}

// The back view of KB132 shows a light writing surface, a suspended
// modesty panel and square steel legs. The gap below reveals the casters.
function curvedDesk(b,curve,row,bank){
  const {x,w,count}=bank,y=row.tier;
  const {n,pos,edge}=caseDesk(curve,row,bank);
  const top=[...edge(.318),...edge(.806).reverse()];
  const laminate=0xf8f7ef;
  b.plate(top,y+.779,laminate,'labPaint');
  b.plate(top,y+.737,laminate,'labPaint');
  for(let j=0;j<n;j++){
    const u=x-w/2+j*w/n,v=u+w/n;
    for(const r of [.318,.806])b.strip(pos(u,r),pos(v,r),y+.758,.042,.013,laminate,'labPaint');
    b.strip(pos(u,.778),pos(v,.778),y+.535,.406,.044,0xb5783a,'walnut');
  }
  const legs=Math.ceil(count/2);
  for(let i=0;i<=legs;i++){
    const u=x+(w-.13)*(i/legs-.5),at=pos(u,.614);
    if(i===0||i===legs){
      const end=x+(i?1:-1)*w/2;
      b.strip(pos(end,.318),pos(end,.806),y+.758,.042,.013,laminate,'labPaint');
    }
    b.box(at,y+.37,.098,.74,.158,silver,'brushed');
    b.box(at,y+.013,.099,.026,.162,ink,'metal');
    b.lighting.stamp(at,.09,.16,[0,1],0,.16,.9);
  }
}

// The black rim and Y brace surround a translucent mesh back.
function studyChairs(b,seats){
  const profile=(w,h)=>new Shape().moveTo(-w+.065,-h).lineTo(w-.065,-h)
    .quadraticCurveTo(w,-h,w,-h+.071).lineTo(w,h-.085)
    .quadraticCurveTo(w,h,w-.081,h).quadraticCurveTo(0,h+.025,-w+.081,h)
    .quadraticCurveTo(-w,h,-w,h-.085).lineTo(-w,-h+.071)
    .quadraticCurveTo(-w,-h,-w+.065,-h);
  const rim=profile(.236,.228),opening=profile(.208,.201);
  rim.holes.push(opening);
  const frame=new ExtrudeGeometry(rim,{depth:.034,bevelEnabled:false,curveSegments:4});
  const cloth=new ShapeGeometry(opening,4),matrix=new Matrix4(),rake=new Matrix4().makeRotationX(.124);
  frame.translate(0,0,-.017);
  const web=b.material('chairMesh');
  web.transparent=true;web.opacity=.68;web.depthWrite=false;
  for(const {x,z,tier:y,angle,shade} of seats){
    const n=[Math.sin(angle),Math.cos(angle)],p=[x,z];
    casterBase(b,x,y,z);
    b.cushion(add(p,n,-.014),y+.463,.469,.083,.45,shade,'fabric',angle);
    const back=add(p,n,.224);
    matrix.makeRotationY(angle).multiply(rake).setPosition(back[0],y+.798,back[1]);
    b.emit('labPaint',frame,matrix,0x1e1d20);
    b.emit('chairMesh',cloth,matrix,0x393538);
    const joint=add(p,n,.221);
    b.box(joint,y+.545,.058,.286,.064,ink,'metal',n);
    for(const s of [-1,1]){
      const corner=add(along(p,n,s*.212),n,.242);
      b.deck([joint[0],y+.676,joint[1]],[corner[0],y+.751,corner[1]],.027,.032,ink,'metal');
    }
    b.lighting.stamp(p,.301,.311,n,0,.482,.61);
  }
  frame.dispose();cloth.dispose();
}

export function knowlesSeating(b,plan){
  if(!plan.venue.caseRoom){
    theatreSeats(b,plan);
    // Slatted oak cheeks visible at the entrance to the transverse aisle.
    for(const {x,z,w,d,cheek,tier} of plan.venue.obstacles)if(cheek){
      b.box([x,z],tier+.52,.047,1.04,.704,0x975b35,'flutes');
      b.box([x,z],tier+1.045,w,.041,d,oak,'walnut');
    }
    return;
  }
  for(const row of plan.rows)for(const bank of row.blocks)curvedDesk(b,plan.venue.curve,row,bank);
  studyChairs(b,plan.seats);
}

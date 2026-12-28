import {FrontSide,PlaneGeometry,CircleGeometry,Matrix4,Vector3} from 'three';
import {add,along,dist,edges,mid,onFloor,bounds,paint} from './batch.js';
import {sign} from './fixtures.js';
import {notice} from './print.js';
import {corridorPaint} from './surfaces.js';
import {buildingFinish,campusCutaway} from './buildingFinishes.js';
import {lobbyPortals,lobbyOpening,landingIndex} from './lobbyOpenings.js';
import {studyAreas} from './studyAreas.js';
import {towerHall} from './towerHall.js';
import {lockerFootprints,podiumLockers} from './podiumLockers.js';

// Keep a two-panel footprint free for each fitting. Start at the arrival,
// work back along the actual walk, then fill the remaining open lobby space.
export function corridorLights(plan){
  const trays=[];
  function place(p,horizontal){
    if(trays.some(t=>dist(t.at,p)<2.32))return;
    for(const xAxis of [horizontal,!horizontal]){
      const n=xAxis?[0,1]:[1,0];
      const at=p.map((v,i)=>(Math.round(v/.6-n[i]*.5)+n[i]*.5)*.6);
      if(trays.some(t=>dist(t.at,at)<2.38))continue;
      if(!onFloor(at,plan.walk))continue;
      const inside=[-1,0,1].every(i=>[-1,0,1].every(j=>
        onFloor(add(along(at,n,i*.59),n,j*.29),plan.walk)));
      if(inside){trays.push({at,n});return}
    }
  }
  const routes=plan.rooms.flatMap(room=>{
    if(room.route?.length)return [room.route];
    const doors=room.doors.flatMap(d=>d.route?.length?[d.route]:[]);
    return doors.length?doors:room.arrival?[[room.arrival]]:[];
  });
  for(const route of routes){
    const p=route.at(-1),q=route.at(-2)||p;
    place(p,Math.abs(p[0]-q[0])>Math.abs(p[1]-q[1]));
  }
  for(const route of routes){
    edges(route.slice().reverse(),(a,z,len,v)=>{
      for(let k=0;k<=Math.ceil(len/.6);k++)place(add(a,v,Math.min(k*.6,len)),Math.abs(v[0])>=Math.abs(v[1]));
    },false);
  }
  for(const {outline} of plan.walk){
    const {x0,x1,y0,y1,w,d}=bounds(outline);
    for(let x=x0+.6;x<x1;x+=1.2)for(let z=y0+.6;z<y1;z+=1.2)place([x,z],w>d);
  }
  return trays;
}

const disc=new CircleGeometry(1,20);
function roundLight(upper,p,pendant){
  const diameter=pendant?.722:.216,y=pendant?2.916:3.039;
  const ring=(size,level,colour,key)=>{
    const m=new Matrix4().makeRotationX(Math.PI/2);
    m.scale(new Vector3(size/2,size/2,1)).setPosition(p[0],level,p[1]);
    upper.emit(key,disc,m,colour);
  };
  if(pendant)upper.post(p,3.017,.185,.023,0x464a4b,'metal');
  ring(diameter+.063,y+.012,0x5f6060,'metal');
  ring(diameter+.034,y+.006,0xe0e1d9,'solid');
  ring(diameter,y,0xfffaeb,'lamp');
  upper.lighting.fixture(p,y,diameter,.01,diameter,'lamp');
}

function ceiling(b,upper,plan,finish){
  const light=finish.light;
  if(light==='open'){
    upper.plate(plan.outline,3.15,0x656762,'solid',plan.voids);
    const {x0,x1,y0,y1}=bounds(plan.outline);
    // Exposed service trays behind the suspended panels in Innovation Wing.
    // Clip runs to the floor so the cable trays never bridge a void.
    for(let x=x0+1.1;x<x1;x+=2.4){
      let start;
      for(let z=y0;z<y1+.4;z+=.35){
        const clear=z<y1&&onFloor([x,z],plan.walk);
        if(clear&&start==null)start=z;
        if(clear||start==null)continue;
        if(z-start>.58){
          upper.strip([x,start],[x,z-.35],3.089,.104,.267,0x959b99,'brushed');
          for(const dx of [.24,.32])upper.strip([x+dx,start],[x+dx,z-.35],3.088,.052,.051,0x484d4e,'metal');
        }
        start=undefined;
      }
    }
  }else if(finish.soffit==='timber'){
    upper.plate(plan.outline,3.07,0x95593e,'walnut',plan.voids);
  }else{
    upper.material('fibre').bumpMap=null;
    upper.plate(plan.outline,3.07,light==='pendant'?0x767875:0xfafafa,'fibre',plan.voids);
  }
  const inHall=finish.liftHall&&towerHall(b,upper,plan,finish.liftHall);
  let index=0;
  for(const {at,n} of corridorLights(plan)){
    if(inHall?.(at))continue;
    if(light==='disc'||light==='pendant')roundLight(upper,at,light==='pendant');
    else if(light==='strip'||light==='slot'){
      const surface=light==='strip';
      upper.box(at,3.042,1.207,.055,surface?.144:.104,surface?0x939592:0x434447,'metal',n);
      upper.box(at,3.004,1.156,.026,surface?.082:.059,0xfffbee,'lamp',n);
      if(surface)for(const side of [-1,1])upper.box(along(at,n,side*.586),3.004,.033,.031,.108,0xe2e3e1,'solid',n);
    }else{
      upper.box(at,3.048,1.196,.042,.596,0x858781,'metal',n);
      upper.box(at,3.024,1.162,.018,.562,0xeeeae0,'solid',n);
      upper.box(at,3.011,1.111,.012,.494,0xfff8e8,'lamp',n);
      upper.box(at,3.001,1.129,.009,.021,0xd3d4cf,'metal',n);
    }
    // Alternating return grilles sit on the acoustic panel next to the tray.
    if(index++%3!==1||light==='pendant'||light==='open')continue;
    const vent=along(at,n,.9);
    if(inHall?.(vent))continue;
    if(![-1,1].every(x=>[-1,1].every(z=>onFloor([vent[0]+x*.3,vent[1]+z*.3],plan.walk))))continue;
    upper.box(vent,3.052,.582,.032,.582,0x656560,'solid',n);
    for(let j=-3;j<=3;j++)upper.box(add(vent,n,j*.077),3.027,.531,.022,.041,0xc7c7c1,'metal',n);
  }
}
function plaque(b,parent,d,roomName,side,space,finish){
  if(!roomName)return;
  const {at,face:n,w}=d;
  if(finish.door==='diamond'){
    // Compact green-headed slip on the metal leaf (TELI MC_CYMAC_50).
    const p=add(along(at,n,w>1.32?w*.25:0),n,.068);
    sign(parent,p,n,1.979,.279,.124,(c,W,H)=>{
      c.fillStyle='#fffef5';c.fillRect(0,0,W,H);
      c.fillStyle='#22644c';c.fillRect(0,0,W,H*.24);
      c.fillStyle='#171b1a';c.font='700 '+H*.57+'px Arial';
      c.textAlign='center';c.fillText(roomName,W*.5,H*.85,.91*W);
    },2.25);
    return;
  }
  const width=Math.min(1.55,Math.max(.48,.16+.101*roomName.length));
  const overhead=space<width+.23||roomName.length>10;
  const y=overhead?2.471:1.66;
  const center=overhead?at:along(at,n,side*(w/2+width/2+.14));
  b.box(add(center,n,.109),y-.009,width+.029,.243,.037,0x45463f,'solid',n);
  b.box(add(center,n,.132),y,width+.023,.233,.021,0xd0cdc4,'brushed',n);
  sign(parent,add(center,n,.145),n,y,width,.216,(c,W,H)=>{
    c.fillStyle=finish.plate;c.fillRect(0,0,W,H);
    c.fillStyle='#d9d6ca';c.fillRect(0,0,W*.024,H);
    c.fillStyle='#fffef8';c.font='600 '+Math.round(H*.78)+'px Arial, sans-serif';
    c.textAlign='center';c.textBaseline='middle';
    c.fillText(roomName,W*.519,H*.536,W*.858);
  },width/.216);
}

const face=new PlaneGeometry(1,1);
function doorway(b,parent,d,roomName,side,space,finish){
  const {at,face:n,w}=d;
  const part=(x,y,z,width,height,depth,color,key='solid')=>{
    const p=add(along(at,n,x),n,z);
    if(depth>=.02)return b.box(p,y,width,height,depth,color,key,n);
    // Flush kick plates, glazing films and handle backplates need just
    // their visible face. Retain the depth of the actual frame and pulls.
    const matrix=new Matrix4().makeRotationY(Math.atan2(...n));
    matrix.scale(new Vector3(width,height,1)).setPosition(p[0]+n[0]*depth/2,y,p[1]+n[1]*depth/2);
    b.emit(key,face,matrix,color);
  };
  // Dark reveal behind the leaf and a folded stop wrapping the wall edge.
  part(0,1.156,-.04,w,2.312,.096,0x292624);
  for(const s of [-1,1]){
    part(s*w/2,1.158,0,.096,2.316,.229,finish.frame);
    part(s*(w/2-.042),1.135,.083,.021,2.27,.053,0x493d32);
  }
  part(0,2.278,0,w+.096,.096,.229,finish.frame);
  part(0,.013,.017,w-.096,.026,.261,0x989691,'brushed');
  const count=w>1.32?2:1,span=(w-.116)/count;
  for(let i=0;i<count;i++){
    const x=span*(i-(count-1)/2),s=count===1?side:i===0?1:-1;
    const handle=x+s*(span/2-.116),pane=x+s*(span*.5-.225);
    const glass=Math.min(.214,span*.29);
    const painted=['enamel','diamond'].includes(finish.door);
    part(x,1.129,.035,span-.009,2.192,.052,finish.leaf,painted?'labPaint':'walnut');
    part(x,.151,.067,span-.055,.191,.012,0xb2b3b1,'brushed');
    if(finish.door==='diamond'){
      const p=along(at,n,x);
      for(const [z,width,tint,key] of [[.068,.283,0xd4d5d5,'brushed'],[.081,.242,0x393b3d,'solid'],[.089,.215,0x839699,'frost']]){
        b.box(add(p,n,z),1.605,width,width,.015,tint,key,n,Math.PI/4);
      }
    }else if(finish.door!=='flush'||count>1){
      const height=finish.door==='enamel'?.464:.868;
      part(pane,1.609,.068,glass+.065,height+.064,.026,finish.frame);
      part(pane,1.609,.082,glass+.024,height+.023,.012,0x363936);
      part(pane,1.609,.09,glass,height,.01,0x9cafb6,'frost');
      if(!painted)for(const y of [1.468,1.501])part(pane,y,.097,glass,.015,.005,0xdde2de);
    }
    part(handle,1.033,.069,.096,.309,.016,0xc8c5be,'brushed');
    for(const y of [.957,1.122])part(handle,y,.11,.029,.026,.074,0x767b79,'metal');
    part(handle,1.039,.148,.031,.199,.032,0xe4e5e1,'metal');
    part(x-s*(span/2-.17),2.156,.095,.237,.065,.071,0x9d9f9b,'brushed');
    part(x-s*(span/2-.252),2.202,.129,.23,.016,.018,0x595954,'metal');
  }
  plaque(b,parent,d,roomName,side,space,finish);
}

function noticeCase(b,parent,center,n,finish,index){
  b.box(add(center,n,.032),1.62,1.47,.859,.071,0x5d5d58,'metal',n);
  b.box(add(center,n,.068),1.62,1.46,.848,.032,0xc4c4bc,'brushed',n);
  sign(parent,add(center,n,.087),n,1.62,1.398,.79,(c,W,H)=>{
    const display=finish.board==='exhibition';
    c.fillStyle=display?'#cad6a3':'#665846';c.fillRect(0,0,W,H);
    if(!display){
      c.fillStyle='#236046';c.fillRect(0,0,W,.095*H);
      c.fillStyle='#f4f0e5';c.textAlign='center';c.font='600 '+H*.062+'px Arial';
      c.fillText('Centre of Development and Resources for Students',W*.5,H*.074,W*.95);
    }
    // Use the existing anonymous paper artwork. No timetable or wayfinding
    // claims belong on a pinboard inferred from an old floor plan.
    const sheets=[[.05,.133,.216],[.298,.087,.184],[.515,.179,.209],[.752,.103,.188],[.276,.582,.14],[.773,.578,.161]];
    sheets.forEach(([x,y,w],i)=>{
      const width=Math.round(W*w),height=Math.round(width*(i<4?1.367:1.219));
      c.save();c.translate(W*x,H*(display?y:Math.max(y,.123)));c.rotate((i%3-1)*.035);
      c.fillStyle='#0005';c.fillRect(2,3,width,height);
      notice(c,width,height,i+index);
      if(i!==2){
        c.fillStyle=['#bf6342','#228289','#d7b647','#476691','#cd887d'][i%5];
        c.fillRect(0,0,width,height*.18);
        c.fillStyle='#ffffff';c.fillRect(width*.08,height*.052,width*.62,height*.027);
        c.fillRect(width*.08,height*.099,width*.42,height*.019);
      }
      c.fillStyle=i%2?'#b94b36':'#d1bb7e';
      c.beginPath();c.arc(width*.5,4,2.3,0,Math.PI*2);c.fill();
      c.restore();
    });
    const g=c.createLinearGradient(0,0,W*.436,H);
    g.addColorStop(0,'#ffffff35');g.addColorStop(.47,'#ffffff05');g.addColorStop(.48,'#ffffff17');g.addColorStop(1,'#ffffff02');
    c.fillStyle=g;c.fillRect(0,0,W,H);
  },1.398/.79,true);
}

// HKU TELI MC_CYMAC_50–51. The projecting sign faces visitors coming
// from 102. Retain its number and direction without the old tenant name.
function studyPassage(b,upper,parent,outline,finish){
  const {c,w}=bounds(outline),n=[1,0];
  b.post(c,.042,.084,w,finish.skirt);
  b.post(c,1.362,2.556,w-.036,finish.wall,'corridorWall');
  upper.post(c,2.839,.398,w-.036,finish.wall,'corridorWall');
  upper.post(c,3.054,.032,w,0xe2dad4);

  const edge=c[1]+(w-.036)/2;
  const panel=[c[0],edge+.35];
  b.box([c[0],edge+.009],2.408,.113,.349,.026,0x67635e,'brushed');
  b.box([c[0],edge+.327],2.545,.615,.067,.037,0xe7bc3c,'solid',n);
  b.box(panel,2.393,.66,.262,.034,0x55494a,'metal',n);
  sign(parent,add(panel,n,.019),n,2.393,.65,.252,(ctx,W,H)=>{
    ctx.fillStyle='#392d31';ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#fff2d8';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='600 '+H*.8+'px Georgia, serif';
    ctx.fillText('104',W*.4,H*.53,W*.58);
    ctx.fillRect(W*.746,H*.278,H*.444,H*.444);
    ctx.fillStyle='#392d31';
    ctx.beginPath();
    for(const [x,y] of [[0,.1],[.16,.1],[.16,0],[.34,.17],[.16,.34],[.16,.24],[0,.24]]){
      ctx.lineTo(W*.746+H*(x+.052),H*(y+.33));
    }
    ctx.fill();
  },.65/.252);
  noticeCase(b,parent,[c[0]+w/2-.049,c[1]-1.59],n,finish,2);
}

export function teachingCorridor(plan,b,upper,parent){
  const cutaway=campusCutaway(plan);
  const finish=cutaway||buildingFinish(plan);
  if(!finish)return null;
  const cases=[],portals=lobbyPortals(plan);
  if(plan.id==='CPD_3'){
    podiumLockers(b);
    (parent.userData.obstacles??=[]).push(...lockerFootprints);
  }
  for(const {n,leaves} of portals)for(const {hinge,tip} of leaves){
    const a=add(hinge,n,-.09),z=add(tip,n,.12);
    (parent.userData.obstacles??=[]).push([along(a,n,-.21),along(a,n,.21),along(z,n,.21),along(z,n,-.21)]);
  }
  landingIndex(b,parent,plan);
  if(plan.id==='CYMAC_1-music'){
    const column=plan.blocks.find(block=>block.kind==='column');
    if(column)studyPassage(b,upper,parent,column.outline,finish);
    const door=plan.spaces.find(s=>s.sign==='102')?.doors[0];
    if(door)for(const [i,offset] of [1.31,2.827].entries()){
      noticeCase(b,parent,add(along(door.at,door.face,-offset),door.face,.1),door.face,finish,i);
    }
  }
  if(b.lighting)b.lighting.corridor=true;
  const surface=(key,design)=>{
    const material=b.material(key);
    material.map=corridorPaint(paint,design);
    material.side=FrontSide;
  };
  surface('corridorWall',finish.linedRooms?finish:{...finish,panels:null});
  if(finish.panels)surface('corridorLining',finish);
  studyAreas(b,upper,parent,plan);
  function wall(a,z,depth=.19,height=2.64,key='corridorWall'){
    b.strip(a,z,height/2,height,depth,0xffffff,key);
    upper.strip(a,z,(height+3.16)/2,3.16-height,depth,0xffffff,key);
  }
  function partition(outline){
    b.plate(outline,2.58,finish.wall);
    edges(outline,(a,z,len,v)=>{
      const p=mid(a,z);
      const n=[v[1],-v[0]];
      const visible=[n,[-n[0],-n[1]]].find(face=>onFloor(add(p,face,.39),plan.walk));
      const key=finish.panels&&!finish.liftOnly?'corridorLining':'corridorWall';
      wall(a,z,.086,2.58,key);
      if(!visible||!finish.board||len<2.78||cases.length>=3||cases.some(q=>dist(q,p)<8.2))return;
      if(![-.83,0,.83].every(x=>[.24,1.05].every(y=>onFloor(add(along(p,visible,x),visible,y),plan.walk))))return;
      noticeCase(b,parent,add(p,visible,.043),visible,finish,cases.length);
      cases.push(p);
    });
  }
  return {
    finish,wall,partition,cutaway:!!cutaway,
    opening:line=>lobbyOpening(b,upper,line,portals),
    // The auditorium name is mounted on the foyer wall. Inside the two
    // passages the walk caption carries the entrance letter.
    door:(d,name,side,space)=>doorway(b,parent,d,plan.id==='CYCC_5'?'':name,side,space,finish),
    ceiling:()=>ceiling(b,upper,plan,finish)
  };
}

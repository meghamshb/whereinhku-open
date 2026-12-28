import * as T from 'three';
import {add,along,mid,unit,diff,dist,edges,inRing,paint,bounds,Batch,onFloor} from './batch.js';
import {mainLanding,raisedGallery,fountainCourt,hallDepth} from './mainFloor.js';
import {enclosedStairEnd,perimeterFinish} from './outlook.js';
import {focalDetails} from './elements.js';
import {lawTrim} from './lounge.js';
import {roomFurniture} from './furniture.js';
import {labDoor,labOpening,gateLeaf,glazedPair,laboratoryCeiling,laboratoryDetails,laboratoryLift,laboratoryPartition} from './haking.js';
import {door,rail,obstacle,downlight,plant,sign} from './fixtures.js';
import {extensionLights,lockerBank} from './extension.js';
import {teachingCorridor} from './teachingCorridor.js';
import {isStudioFront} from './knowlesStudios.js';
import {flooring} from './surfaces.js';
import {commonsFloor} from './commons.js';
import {leeFirst} from './lee.js';
import {FloorLighting} from './lighting.js';
import {curveDoor} from './leung.js';
import {landmarks,floorHeight} from './landmarks.js';
import {landmarkInteriors,iw2Frontage} from './landmarkInteriors.js';
import plans from './plans.json';
import {dispose} from '../assets.js';

export const destinations=new Map();
export const floorLevels=b=>plans.filter(p=>p.b===b);
for(const plan of plans)for(const room of plan.rooms)for(const code of room.codes)destinations.set(code,{plan,room});
// An alternate is the same class approached from another street level.
// Resolve only the bank belonging to that class, including on a shared URL.
export function indoorDestination(code,arrivalNode){
  const primary=destinations.get(code);
  const plan=primary?.plan.alternate;
  if(!plan||plan.arrivalNode!==arrivalNode)return primary;
  const room=plan.rooms.find(r=>r.codes.includes(code));
  return room?{plan,room}:primary;
}
export const accuracy={
  plan:['Door shown on plan','Door placement follows a published plan. Check current signs on site. Scale and furnishings are approximate.'],
  mapped:['Community-mapped door','A community map records a door here. The width and adjacent space are estimates. Confirm the entrance on site.'],
  photo:['Photographed entrance','The entrance is pictured by the source. Its surroundings are reconstructed from the photo.'],
  area:['Room area','The map identifies the area. A specific classroom door is unconfirmed or the space is open.'],
  landmark:['Shared approach','Guidance ends at a documented landmark. Check the room signs for the final door.'],
  entry:['Building frontage','The model shows an outside landmark. Check the building directory for the classroom and its entrance.'],
  floor:['Floor only','The exact room door has not been verified. Follow the room signs at this level.']
};
export function evidence(code){
  const item=destinations.get(code);
  if(item?.room.approachOnly)return 'area';
  return item?(item.room.status||item.plan.status):'floor';
}
export const niceLabel=room=>room.codes.join(' / ').replace(/^(CPD|CJT|CRT|CCT)-/,'');
function drawWall(b,above,start,end,type,active,corridor){
  if(dist(start,end)<.01)return;
  if(corridor)return corridor.wall(start,end);
  const brick=type==='mwt1'||type==='mwCourt'||type==='cbc'||type==='brick',oak=type==='oak'||type==='cba',red=type==='colonial';
  const extension=type==='extension';
  const material=type==='haking'?'plaster':extension?'pearl':brick?'brick':oak?'oak':'solid';
  const col=brick||extension||type==='haking'?0xffffff:oak?0xd6b496:red?0xf5e3ce:0xeeeae1;
  const thick=(red?.245:.19)+(active?.007:0);
  b.strip(start,end,1.32,2.64,thick,col,material);
  if((brick&&type!=='cbc')||red)b.strip(start,end,2.656,.065,thick+.026,brick?0x59463a:0xcf9877);
  b.strip(start,end,.055,.11,thick+.029,type==='haking'?0x814737:brick?0x55473e:red?0xa58b73:type==='knowles'?0x343632:extension?0x555351:0x777672);
  if(brick&&type!=='cbc'){
    for(const h of [.67,1.27,1.93])b.strip(start,end,h,.016,thick+.011,0x514039);
    const dir=unit(diff(end,start));
    for(let i=1.1;i<dist(start,end);i+=3.48)b.strip(add(start,dir,i),add(start,dir,i+.019),1.32,2.64,thick+.01,0x41382f);
  }
  if(red){
    b.strip(start,end,.825,.075,thick+.029,0xcdb398);
    b.strip(start,end,2.46,.076,thick+.042,0xfff0da);
  }
  above.strip(start,end,3.16,1.04,thick,col,material);
}
function roomGeometry(b,above,parent,room,selected,type,corridor){
  const active=room===selected;
  if(!room.outline)return;
  const lab=type==='haking';
  if(type==='iw2')b.plate(room.outline,.022,0xffffff,'terrazzo');
  else b.plate(room.outline,.022,lab?0xb4c2c7:active?0xf4cfb2:0xe0e9df,type==='colonial'?'oak':'solid');
  if(type==='extension'&&/^LE[45]$/.test(room.codes[0]))lockerBank(b,room);
  if(room.layout==='curve'){
    curveDoor(b,above,parent,room,active);
    roomFurniture(b,room,active);
    return;
  }
  edges(room.outline,(a,z,total,dir,i)=>{
    if(room.openEdges?.includes(i))return;
    if(type==='iw2'&&iw2Frontage(a,z))return;
    const studio=isStudioFront(room,i);
    const openings=room.approachOnly?[]:room.doors.filter(v=>v.edge===i).sort((x,y)=>dist(a,x.at)-dist(a,y.at));
    let from=0;
    for(const d of openings){
      const center=dist(a,d.at);
      const start=add(a,dir,center-d.w*.5),end=add(a,dir,center+d.w*.5);
      if(!studio&&center-d.w/2>from)drawWall(b,above,add(a,dir,from),start,type,active,corridor);
      const header=corridor?'corridorWall':type==='extension'?'pearl':type==='cba'?'oak':type==='cbc'||type==='mwCourt'?'brick':'solid';
      const finish=header==='solid'?0xeeeae1:header==='oak'?0xfdf2de:0xffffff;
      b.strip(start,end,2.476,.328,.19,finish,header);
      if(type==='mwCourt')b.strip(start,end,2.666,.065,.213,0x59463a);
      above.strip(start,end,3.16,1.04,.19,finish,header);
      from=center+d.w*.5;
      const clipped=room.threshold;
      const roomName=room.sign||room.codes.join(' / ').replace(/^(CPD|CCT|CJT|CRT)-/,'').replace(/^IW /,'').replace(/ · (by hall|outer corner|inner corner|by stairs)$/,'');
      const preferredSide=dir[0]*d.face[1]-dir[1]*d.face[0]>0?1:-1;
      // Find the wider jamb in the local orientation of the door.
      const margins=[center-d.w*.5,total-center-d.w*.5];
      for(const other of openings){
        if(other===d)continue;
        const diff=dist(other.at,a)-center;
        const i=diff<0?0:1;
        margins[i]=Math.min(margins[i],Math.abs(diff)-(other.w+d.w)*.5);
      }
      if(d.clearance){
        const [a,z]=preferredSide===1?d.clearance:[d.clearance[1],d.clearance[0]];
        margins[0]=Math.min(margins[0],a);
        margins[1]=Math.min(margins[1],z);
      }
      const side=(margins[0]>=margins[1]?-1:1)*preferredSide;
      // An adjoining room or a recess can hide the wall beside both jambs.
      const space=room.overheadSign||studio?0:Math.max(...margins);
      if(lab)labDoor(b,parent,d,room.sign||d.label||roomName,side,space,clipped);
      else door(b,above,parent,d,roomName,active,type,{side,space,clipped,id:room.codes[0],primary:room.doors[0]===d,corridor});
    }
    if(!studio&&total>from)drawWall(b,above,add(a,dir,from),z,type,active,corridor);
    if(type==='law'&&openings.length===0)lawTrim(b,a,z,total,[dir[1],-dir[0]]);
  });
  roomFurniture(b,room,active);
}
function perimeter(b,above,parent,plan,labels,rear,corridor){
  const {outline,voids,theme}=plan;
  const base=theme==='colonial'?0xae8a74:0xb3b9ae;
  const holes=[...voids,...plan.blocks.filter(o=>o.lower||corridor?.finish.down&&o.kind==='stairs'&&o.label==='Main stairs').map(o=>{
    const c=bounds(o.outline).c;
    return o.outline.map(p=>add(p,unit(diff(c,p)),.012));
  })];
  const tint=plan.id==='LE_LG2'?0x8a9396:plan.id==='TT_3'?0xaba4a0:corridor?.finish.tileTint??0xffffff;
  b.plate(outline,0,tint,corridor?.finish.floor||flooring(plan),holes);
  b.plate(outline,-.585,0x9b9a8e,'solid',holes);
  if(plan.b==='MB')mainLanding(b,plan);
  for(const path of [outline,...voids])edges(path,(a,z,len,dir)=>{
    b.strip(a,z,-.286,.573,.064,base);
    b.strip(a,z,-.064,.095,.075,0xf7f2e9);
    if(path===outline&&theme!=='colonial')return;
    if(plan.id==='MB_G'&&path===outline&&Math.min(a[1],z[1])>10.4)return;
    if(plan.id==='MB_G'&&path===outline&&Math.min(a[1],z[1])>8.13&&Math.max(a[0],z[0])< -4){
      b.strip(a,z,1.313,2.624,.149,0xfce6c6);
      above.strip(a,z,3.149,1.057,.149,0xf7e7cb);
      return;
    }
    b.lighting?.opening(a,z);
    rail(b,a,z,theme==='colonial'?'colonial':'handrail');
    if(theme==='colonial'){
      const count=Math.max(1,Math.round(len/3.72));
      for(let i=0;i<count;i++){
        const p=add(a,dir,i*len/count);
        b.box(p,1.345,.331,2.69,.331,0xdabb98);
        b.box(p,.368,.46,.736,.46,0xf5ebd7);
        b.box(p,2.627,.49,.175,.49,0xffefd6);
        above.box(p,3.17,.393,1.04,.393,0xf7dfc5);
        const half=len/count*.5;
        // Shallow masonry arcade above the balustrade.
        for(let k=0;k<14;k++){
          const t=(k+.5)/14,at=add(p,dir,t*half*2);
          const height=.289+.73*(1-Math.sqrt(Math.max(0,1-(2*t-1)**2)));
          above.box(at,3.68-height/2,half/7+.009,height,.343,0xf5e2cc,'solid',[-dir[1],dir[0]]);
        }
      }
    }
  });
  for(const hole of voids){
    const {c,w,d}=bounds(hole);if(Math.min(w,d)<3)continue;
    if(plan.b==='MB'&&fountainCourt(b,plan,hole))continue;
    if(plan.id==='LIB_3'){
      // This is an internal opening over the lower library, not a garden.
      b.plate(hole,-3.14,0xd4d4c5,'stripe');
      edges(hole,(a,z)=>b.strip(a,z,-1.827,2.72,.036,0xc6b9a3,'plaster'));
      continue;
    }
    b.plate(hole,-.502,0x9da881);
    plant(b,c,2.84);
    for(let i=0;i<6;i++)plant(b,add(c,[Math.sin(i*1.05)*w*.29,Math.cos(i*1.05)*d*.29]),1.42);
  }
  for(const line of plan.lines)edges(line.points,(a,z,len,v)=>{
    if(line.kind==='swing')return;
    if(corridor?.opening(line))return;
    if(line.kind==='glazedPair'){
      glazedPair(b,above,a,z,v);
    }else if(line.kind==='leaf'){
      if(plan.id!=='HW_1')gateLeaf(b,a,v,len);
    }else if(plan.b==='HW'&&line.kind==='portal'){
      labOpening(b,above,a,z,v,plan.key==='1');
    }else if(line.kind==='portal'){
      const n=[-v[1],v[0]];
      const steel=corridor?.finish.portal==='steel';
      for(const pt of [a,z]){
        b.box(pt,1.218,.086,2.436,.214,steel?0xc0c0bb:0x845a37,steel?'brushed':'oak',n);
        b.box(pt,.126,.115,.247,.238,0xb89d79,'metal',n);
      }
      b.strip(a,z,2.551,.274,.206,steel?0xc0c0bb:0x755942,steel?'brushed':'oak');
      above.strip(a,z,3.164,1.03,.186,0xf3e6cf);
    }else if(line.kind==='glazing'){
      if(enclosedStairEnd(plan,a,z))return;
      b.lighting?.opening(a,z);
      const frame=0x596260;
      const count=Math.ceil(len/1.53);
      for(const y of [.1,2.5])b.strip(a,z,y,.142,.15,frame,'metal');
      for(let i=0;i<=count;i++)b.box(add(a,v,len*i/count),1.26,.083,2.52,.083,frame,'metal');
      b.strip(a,z,1.37,.084,.164,0x9baca3,'metal');
      above.strip(a,z,3.111,1.17,.22,0xd4c1a4,'oak');
    }else if(['wall','brick','oak'].includes(line.kind)){
      drawWall(b,above,a,z,plan.b==='HW'?'haking':line.kind==='brick'?'mwt':line.kind,false,line.kind==='wall'?corridor:null);
    }else if(plan.theme!=='science'||line.kind!=='rail')rail(b,a,z,line.kind);
  },false);
  for(const block of plan.blocks){
    // The Innovation Wing benches are the fitted tiers in studyAreas.
    if(plan.id==='HOC_LG'&&block.kind==='bench')continue;
    if(rear?.contains(block.outline))obstacle(...rear.batches,block);
    else if(plan.b==='HW'&&block.kind==='lift')laboratoryLift(b,above,parent,block,plan.key);
    else if(plan.b==='HW'&&block.kind==='context')laboratoryPartition(b,above,parent,block,plan.key);
    else if(corridor&&block.kind==='context'&&!block.custom)corridor.partition(block.outline);
    else obstacle(b,above,parent,block,corridor?.finish,plan);
  }
  for(const tag of plan.tags){
    const w=Math.min(6.6,tag.text.length*.36);
    const mesh=sign(labels,tag.at,[0,1],.032+(rear ? floorHeight(plan,tag.at) : 0),w,.64,(c,W,H)=>{
      c.font='650 '+H*.81+'px Inter, Arial';c.fillStyle='#514739';c.textBaseline='middle';c.textAlign='center';
      c.fillText(tag.text,W/2,H*.5,W);
    },corridor||plan.id==='RRS_G'?Math.min(8,w/.64):w/.64);
    mesh.rotation.order='YXZ';mesh.rotation.set(-Math.PI/2,-tag.angle*Math.PI/180,0);
  }
}
function ceiling(above,parent,plan){
  const {outline,voids,walk,theme,id}=plan;
  if(theme==='science')return; // The Physics cutaway has a split-level soffit.
  if(plan.b==='HW')return laboratoryCeiling(above,plan);
  const extension=id==='LE_LG1';
  const plaster=id==='CYMAC_1'||id==='WMW_G';
  const {x0,y0,x1,y1}=bounds(outline);
  if(theme==='colonial'||theme==='brick'){
    for(const section of walk)above.plate(section.outline,3.67,0xece3d7,'ceiling',section.holes);
  }else above.plate(outline,3.67,extension?0xffffff:0xece7dc,extension?'flutes':plaster?'solid':'ceiling',voids);
  // Full runs of fitted lighting already follow the actual ceiling at these landings.
  if(id==='KB_3'||id==='KB_4-KF'||id==='MW_LG1'||id==='TT_3')return;
  function spot(p,h=3.632){
    if(!onFloor(p,walk))return;
    above.post(p,h+.013,.039,.252,extension?0x292823:0xaaaaa3,'metal');
    above.post(p,h,.033,.212,0x504e45,'metal');
    above.post(p,h-.019,.016,.175,plaster?0xfff3cd:0xfffcf0,'lamp');
  }
  if(extension)extensionLights(plan,spot);
  const pitch=extension?2.778:plaster?2.83:3.4;
  for(let x=x0+1.3;x<x1;x+=pitch)for(let z=y0+1.24;z<y1;z+=pitch){
    const p=[x,z];
    if(!onFloor(p,walk))continue;
    if(extension&&plan.rooms.some(r=>r.doors.some(d=>dist(add(d.at,d.face,.96),p)<1.42)))continue;
    if(extension||plaster||id==='KB_2-AAO'||id==='KB_4'){spot(p);continue}
    // Reflector lip, gasket and separate diffusers keep the strip legible
    // at an oblique angle. The glow follows the actual luminous surfaces.
    above.box(p,3.642,1.271,.059,.379,0x94978d,'metal');
    above.box(p,3.606,1.229,.027,.342,0x72746b);
    above.box(p,3.588,1.174,.016,.297,0xfff8e2,'lamp');
    for(let i=-4;i<=4;i++)above.box([x+i*.13,z],3.575,.009,.015,.323,0xcdcabc,'metal');
  }
}
export function buildInterior(plan,room,commonsMaps){
  const group=new T.Group();group.name='Teaching floor · '+plan.id;
  const top=new T.Group();top.name='Ceiling';top.visible=false;group.add(top);
  const lighting=plan.exterior||plan.streetHeight!=null&&!plan.galleryRise?null:new FloorLighting(plan.outline);
  const b=new Batch(group,undefined,lighting),upper=new Batch(top,b.shared,lighting);
  const labels=new T.Group();labels.name='Plan labels';group.add(labels);
  if(plan.theme==='commons')commonsFloor(b,upper,group,plan,labels,room,commonsMaps);
  else if(plan.id==='JL_1'){
    leeFirst(b,upper,group,plan,room,sign);
    b.flush();upper.flush();
  }
  else{
    const rear=raisedGallery(b,upper,plan);
    const corridor=teachingCorridor(plan,b,upper,group);
    perimeter(b,upper,group,plan,labels,rear,corridor);
    landmarks(b,upper,group,top,plan);
    focalDetails(b,upper,group,top,plan);
    perimeterFinish(upper,plan);
    const finish=plan.b==='HW'?'haking':plan.b==='LE'?'extension':plan.theme;
    if(plan.b==='HW')laboratoryDetails(b,group,plan);
    for(const r of [...(plan.spaces||[]),...plan.rooms]){
      if(rear?.contains(r.outline))roomGeometry(...rear.batches,r,room,finish);
      else roomGeometry(b,upper,group,r,room,finish,corridor);
    }
    rear?.finish();
    if(corridor&&!corridor.cutaway)corridor.ceiling();
    else if(!plan.exterior)ceiling(upper,top,plan);
    landmarkInteriors(b,upper,group,plan);
    b.flush();upper.flush();
  }
  const sky=group.userData.daylight=new T.Color(0xd4edff);
  const lightMap=lighting?.bind(b.shared,top,sky);
  const ground=new T.Mesh(new T.PlaneGeometry(1400,1400),new T.MeshStandardMaterial({color:0xdbe0e0,roughness:1}));
  ground.position.y=-.65-(plan.id==='MB_2'?hallDepth:0);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;ground.name='Model table';
  group.add(ground);
  const grid=new T.GridHelper(800,400,0xa7ac9f,0xa7ac9f);
  grid.material.opacity=.24;grid.material.transparent=true;grid.position.y=ground.position.y+.01;group.add(grid);
  return {group,top,ground,grid,labels,remove(){
    lightMap?.dispose();
    dispose(group,commonsMaps&&[...commonsMaps.values()].flat());
  }};
}
export function activeDoor(room,which){
  const ready=room.doors.filter(d=>d.route);
  if(!ready.length)return {route:room.route,at:room.arrival};
  return ready[which%ready.length];
}
export function routePose(plan,room,door,all=false){
  const route=door.route||[];
  const points=[...route,door.at||room.labelAt];
  if(room.labelAt)points.push(room.labelAt);
  const small=innerWidth<=760&&(innerHeight>555||innerWidth<=innerHeight);
  const whole=all||room.landmark||Math.max(...plan.size)<36;
  const {w,d,c}=bounds(whole?plan.outline:points);
  const az=whole?-.17:door.face?Math.atan2(...door.face)-.18:-.17;
  const {w:width,d:depth}=bounds((whole?plan.outline:points).map(([x,z])=>[x*Math.cos(az)-z*Math.sin(az),z*Math.cos(az)+x*Math.sin(az)]));
  const aspect=(small?innerWidth-24:Math.max(innerWidth*.414,innerWidth-529))/innerHeight;
  const range=Math.max(16,Math.max((width+(whole?3:10))/aspect,(depth+(whole?3:10))*(small?1.65:1.05))*1.32);
  return {range:Math.min(575,range),center:[c[0],1,c[1]],tilt:whole?.72:.78,az};
}

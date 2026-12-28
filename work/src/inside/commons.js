// Chi Wah's two occupied floors. One drawing drives the street walk,
// same-floor walks and lift-off floor plans. The steps below each landing
// are part of the district, registered to the same east/north coordinates.
import * as T from 'three';
import {commonsWalk} from './commonsWalk.js';
import {floorView} from './commonsVisibility.js';
import {seatFinish} from './commonsSeats.js';
import {Batch,add,along,edges,mid,inRing,bounds} from './batch.js';
import {FloorLighting} from './lighting.js';
import {white,grey,oak,xyz,column,glassGuard,finishes,boardLighting,pane,skin,stripLight,spot,place,text,frontage} from './commonsParts.js';
import {studyOrientation} from './commonsFurniture.js';
import {fitOut} from './commonsRooms.js';
import {teachingProjection} from './commonsClassrooms.js';
import {grid,gridYaw} from '../precinct/routes.js';
import plans from './plans.json';

const commons=plans.filter(p=>p.b==='CWLC');
const palette={ink:['carpet',0x444347],honey:['boards',0xf9c472],blueCarpet:['carpet',0x3e7395],
               maple:['boards',0xf6d3a0],cherry:['boards',0xca8655],carpet:['carpet',0x818383],
               violet:['stripe',0x605d75],peach:['carpet',0xd9ad98],
               butter:['carpet',0xe7d4a0],graphite:['stripe',0x716e71],sand:['carpet',0xcbba9e],
               stripe:['stripe',0xaeaaa6],yellow:['solid',0xf5bc25]};
const sheet=(p,x,y)=>[x+p.sheetOrigin[0]-p.gridOrigin[0],p.gridOrigin[1]-p.sheetOrigin[1]+y];
const boundsOfCourt=[[2.805,19.55,24.31,41.48],[38.682,19.55,60.505,41.48]];
function courts(p){
  return boundsOfCourt.map(([x,y,u,v])=>[sheet(p,x,y),sheet(p,u,y),sheet(p,u,v),sheet(p,x,v)]);
}
// The Run Run Shaw cabin passes through a sealed service core on 1 and 2.
// The same cut is required in the carpet, underside and both ceiling slabs.
function shaft(plan){
  const [x,y]=plan.gridOrigin;
  return [[-309.451,41.006],[-306.805,41.006],[-306.805,43.674],[-309.451,43.674]].map(([e,n])=>[e-x,y-n]);
}
function envelope(b,above,plan,cut,roof){
  const well=!cut&&shaft(plan);
  const pierce=(openings=[])=>well?[...openings,well]:openings;
  const first=plan.key==='1',rise=first?5.83:4.195;
  for(const r of plan.inlays){
    const [key,tint]=palette[r.kind];
    const over=well&&inRing(well[0],r.outline)&&!r.holes?.some(h=>inRing(well[0],h));
    b.plate(r.outline,.002,tint,key,over?pierce(r.holes):r.holes);
  }
  // The upper slab is visible from the lobby and across both gardens.
  b.plate(plan.outline,-.351,0xe6e4dd,'solid',pierce(plan.voids));
  const deck=plan.outline,lightWells=courts(plan);
  // The stairwell cuts the level *above*. Close it over the second landing.
  const next=commons.find(p=>p.key==='2');
  const holes=first?next.voids.map(r=>r.map(([x,y])=>
    [x+next.gridOrigin[0]-plan.gridOrigin[0],y+plan.gridOrigin[1]-next.gridOrigin[1]])):lightWells;
  above.plate(deck,roof,0xeceae2,'solid',pierce(holes));
  if(!first)above.plate(deck,rise-.024,0xcdcbc4,'solid',pierce(lightWells));
  for(const ring of [deck,...plan.voids])skin(b,ring,-.366,0,0xd4cfc3);
  // Tall sightlines down the west court and the double-height stair glass.
  const eastLine=sheet(plan,60.505,0)[0];
  for(const line of plan.guard)glassGuard(b,line);
  if(first){
    // A short ribbon mask at the upper landing, only against the open drop.
    for(const ring of holes)edges(ring,(a,z)=>{
      if(mid(a,z)[0]>eastLine+.015)above.strip(a,z,(roof+rise-.323)/2,rise-.323-roof,.077,white);
    });
  }
  const [eastIntercept,slope]=plan.eastGlass;
  const edge=sheet(plan,eastIntercept,0);
  const onEast=q=>Math.abs(q[0]-edge[0]+slope*(q[1]-edge[1]))<.014;
  function windowRow(a,z,len,dir,index,inner,eastCourt=false){
    const n=[dir[1],-dir[0]];
    // The southeast classroom passage is outside the study gates.
    // On the continuous model the podium corridor provides the doors
    // and side wall here. Retain the boundary on the Chi Wah inset.
    const south=sheet(plan,47.22,48.2);
    if(!inner&&!cut&&[a,z].some(q=>Math.hypot(q[0]-south[0],q[1]-south[1])<.005))return;
    const outlook=!inner&&onEast(a)&&onEast(z);
    // The east well has a clear stair wall, two silver louvred wings,
    // and one terracotta band. The full-height fins span both floors
    // and are built with the outdoor frame in cw_facade.py.
    const stairGlass=eastCourt&&index===1;
    const count=inner?15:Math.max(1,Math.round(len/(outlook?1.17:1.776)));
    b.lighting?.opening(a,z);
    // At eye level there is a slender mullion and a recessed stone sill.
    const glazing=eastCourt?'atrium':'pane';
    pane(b,a,z,.084,2.511,glazing);
    pane(above,a,z,2.511,roof+.042,glazing);
    b.strip(a,z,.093,.186,.206,0xeae7df);
    b.strip(a,z,.187,.019,.246,0xd6d3ce,'metal');
    if(outlook){
      b.strip(a,z,1.073,.032,.039,grey,'metal');
      above.strip(a,z,2.511,.024,.028,0x787d7d,'metal');
    }else above.strip(a,z,2.535,.054,.085,grey,'metal');
    above.strip(a,z,roof-.081,.188,.123,white);
    // Slim powder-coated fins on the garden side, deeper on the east return.
    if(stairGlass&&first)pane(above,a,z,roof+.041,rise+.105,glazing);
    for(let i=0;i<count;i++){
      if(stairGlass&&i<12)continue;
      const p=add(a,dir,len*i/count),v=.137;
      if(outlook){
        // The clear glass fins project inward behind the screw heads.
        const q=add(p,n,.127);
        pane(b,p,q,.148,2.532);
        pane(above,p,q,2.532,roof-.063);
        b.box(p,1.29,.018,2.418,.027,0x777f7e,'metal',n);
        above.box(p,(roof+2.5)/2,.019,roof-2.49,.026,0x787f7f,'metal',n);
        b.box(q,1.302,.021,2.372,.014,0x94a9aa,'metal',n);
        above.box(q,(roof+2.49)/2,.022,roof-2.486,.014,0x94a9aa,'metal',n);
        for(const j of [-1,1])for(const k of [-1,1]){
          const fix=place(p,n,.118*j,.059),h=2.511+.102*k;
          above.deck(xyz(q,2.511),xyz(fix,h),.019,.017,0x858689,'metal');
          above.deck(xyz(fix,h),xyz(add(fix,n,-.072),h),.036,.036,0x899398,'metal');
        }
        continue;
      }
      b.box(p,1.262,.068,2.524,v,0xe1e3e2,'metal',n);
      b.box(add(p,n,.035),1.271,.027,2.541,v+.013,0x929d9b,'metal',n);
      above.box(p,(roof+2.534)/2,.079,roof-2.494,v,0xe4e3df,'metal',n);
    }
    if(outlook){
      const ledge=add(mid(a,z),n,-.817);
      above.box(ledge,roof+.076,len+.007,.161,1.636,0xd3d2ca,'solid',n);
      above.box(add(ledge,n,-.788),roof+.089,len+.007,.218,.079,0xb4b3ae,'metal',n);
    }
    if(stairGlass)return;
    const height=rise-roof-(first?.31:.012);
    above.strip(a,z,roof+height/2-.061,height,.186,0x989b97,'metal');
    if(first&&(!eastCourt||index===2)){
      const d=inner?-.138:.138;
      // Terracotta spandrels, two thin recessed horizontal joints.
      const from=add(a,n,d),to=add(z,n,d);
      above.strip(from,to,roof+.868,1.478,.145,0xb26952,'brick');
      for(const y of [roof+.141,roof+1.611]){
        above.strip(from,to,y,.047,.158,0x715948);
      }
    }
  }
  edges(deck,(...args)=>windowRow(...args,false));
  lightWells.forEach((ring,i)=>edges(ring,(...args)=>windowRow(...args,true,i===1)));
  for(const {kind,outline} of plan.blocks)if(kind==='column'){
    const {c,w}=bounds(outline);column(b,above,c,w,roof);
  }
  if(cut){
    for(const tag of plan.tags){
      const size=Math.max(1.15,tag.text.length*.393);
      const mark=text(cut,tag.at,[0,1],.045,size,.662,tag.text,'#33291b',715);
      mark.rotation.x=-Math.PI/2;
    }
  }
  return holes;
}
// The white fins turn with the bridge (TELI 56–59). Work in the same
// diagonal frame as the pair of study rooms and trim each run to the
// window lines. Thin, dark gaps show the service void above the blades.
function bridgeCeiling(above,p,h){
  const rooms=p.rooms.filter(r=>Array.isArray(r.front));
  const [{c,n},{c:end}]=rooms.map(frontage);
  const centre=mid(c,end);
  const [west,north]=sheet(p,24.462,18.726);
  const [east,south]=sheet(p,38.537,41.773);
  const point=(u,v)=>place(centre,n,u,v);
  const inside=([x,y])=>x>=west&&x<=east&&y>=north&&y<=south;
  above.box(mid([west,north],[east,south]),h-.044,east-west,.072,south-north,0x474549);
  // In the middle of each row the fins run straight. They flare as they
  // meet the two wider landings. Each profile is clipped as a polyline.
  const bend=[[-14,-1.24],[-7,-1.24],[-6.3,-1.15],[-5.8,-.98],[-5.3,-.69],[-4.8,-.32],
              [-4.3,-.1],[-3.7,0],[3.7,0],[4.3,.1],[4.8,.32],[5.3,.69],[5.8,.98],[6.3,1.15],[7,1.24],[14,1.24]];
  for(let j=-48;j<=48;j++){
    const line=bend.map(([u,v])=>point(u,j*.263+v));
    edges(line,(a,z,len,t)=>{
      // Clip against the east/west glazing and north/south aisle lines.
      let lo=0,hi=len;
      for(const [axis,start,stop] of [[0,west,east],[1,north,south]]){
        const d0=(start-a[axis])/t[axis],d1=(stop-a[axis])/t[axis];
        lo=Math.max(lo,Math.min(d0,d1));hi=Math.min(hi,Math.max(d0,d1));
      }
      if(hi-lo<.012)return;
      above.strip(add(a,t,lo-.007),add(a,t,hi+.007),h-.273,.391,.095,0xe4e5df);
    },false);
    if((j+48)%7===3){
      for(const u of [-2.125,1.747]){
        const a=point(u-.704,j*.263),z=point(u+.704,j*.263);
        if(inside(a)&&inside(z))stripLight(above,a,z,h-.479,.072);
      }
    }
    if(j%7===0)for(const side of [1,-1]){
      const at=point(side*7.892,j*.263+side*1.24);
      if(inside(at))spot(above,at,h-.457);
    }
  }
}
// A slatted perimeter above the windows. The first level follows a
// curved carpet edge, with a chevron fold where it meets the corner.
// The upstairs blades turn at the piers. Keep the skylit stair clear.
function outlookCeiling(above,p,h){
  const [edge,k]=p.eastGlass,first=p.key==='1';
  const norm=Math.hypot(1,k),n=[-1/norm,-k/norm];
  const at=(s,d)=>add(sheet(p,edge-k*s,s),n,d);
  const line=[],back=[];
  const ribs=first?89:84;
  for(let i=0;i<=ribs;i++){
    const s=16.208+22.75*i/ribs,fold=Math.sin((s-16.21)*Math.PI/10);
    const depth=first?3.17+.393*Math.sin(s*.583):2.93+.49*Math.abs(fold);
    const q=at(s,.038),r=along(at(s,depth),n,first?.13:.347*fold);
    line.push(q);back.unshift(r);
    const y=h-(first?.177:.232);
    above.strip(q,r,y,first?.198:.301,first?.113:.086,first?0xbb9168:0xf4f4f1,first?'veneer':'solid');
    if(first&&i%9===3)stripLight(above,add(q,n,.392),add(r,n,-.338),h-.289,.061);
    if(!first&&i%10===6)spot(above,add(q,n,1.44),h-.398);
  }
  above.plate([...line,...back],h-.051,0x48464a);
  edges(back,(a,z)=>above.strip(a,z,h-.168,.292,.054,white),false);
}
// Soft overlapping reveals in the lounge, with the slatted court ceiling
// starting beyond the white booths. TELI 43 looks along this transition.
function westCeiling(above,p,h){
  for(const [x,z,w,d,r] of [[.71,8.33,6.181,4.933,.18],[5.621,6.163,2.036,3.341,0]]){
    const profile=k=>Array.from({length:60},(_,i)=>{
      const a=i*Math.PI/30,s=1+Math.cos(3*a-.73)*r;
      return sheet(p,x+(w-k)*s*Math.cos(a),z+(d-k)*s*Math.sin(a));
    });
    const edge=profile(0),reveal=profile(.33);
    const y=h-.412-(x>3?.077:0);
    skin(above,edge,y,h,white);
    above.plate(edge,y,white,'solid',[reveal]);
    skin(above,reveal,y,y+.176,0xd4cbb9);
    above.plate(reveal,y+.176,0xebe9df);
    skin(above,profile(.35),y+.117,y+.139,0xffffff,'lamp');
    profile(.918).forEach((point,j)=>{
      if(j%5===0)spot(above,point,y+.157);
    });
  }
}

function ceiling(above,p,h,well){
  const first=p.key==='1',courtyard=courts(p);
  // Continuous daylight slot down the two garden walls. The ceiling
  // changes from flat plaster into open battens over the east lounge.
  const open=point=>(!well||!inRing(point,well))&&inRing(point,p.outline)&&!p.voids.some(v=>inRing(point,v))&&
    !p.blocks.some(b=>b.kind==='stairWell'&&inRing(point,b.outline))&&
    !p.rooms.some(r=>!r.openSpace&&inRing(point,r.outline));
  for(let x=-9.15;x<81;x+=2.778)for(let y=1.91;y<64;y+=2.68){
    const point=sheet(p,x,y);
    if(!open(point))continue;
    if(y>9.8&&y<44.7&&(x>66.36||(!first&&y<18.5)))continue;
    if(x>24.3&&x<38.69&&y>18.5&&y<41.8)continue;
    spot(above,point,h-.016);
  }
  function screen(c,n,w,depth,tone,step=.267){
    const panel=add(c,n,-depth/2);
    above.box(c,h-.042,w,.079,depth,0x595551,'solid',n);
    const count=Math.floor(w/step);
    for(let i=0;i<count;i++){
      const pos=along(panel,n,(i-(count-1)/2)*step);
      above.box(add(pos,n,depth/2),h-.154,.124,.184,depth,tone,'veneer',n);
      if((i+4)%9===0)stripLight(above,add(pos,n,.251),add(pos,n,depth-.251),h-.254,.057);
    }
  }
  outlookCeiling(above,p,h);
  if(first){
    screen(sheet(p,31.375,36.622),[0,1],13.599,7.814,0xd6ae75,.281);
    screen(sheet(p,-.404,9.33),[-.26,.966],9.167,6.698,0xe5bf8e,.258);
  }
  if(!first){
    bridgeCeiling(above,p,h);
    // The north aisle has a long pale slatted ceiling including the
    // portion beyond the classroom. Break at the gold counter canopy.
    screen(sheet(p,30.354,14.502),[0,1],41.257,9.983,0xece9dd,.286);
    screen(sheet(p,1.693,16.406),[0,1],16.029,6.116,0xece9dd,.281);
    westCeiling(above,p,h);
    screen(sheet(p,12.079,43.161),[0,1],18.111,3.219,0xe0e4db,.268);
    screen(sheet(p,30.94,43.445),[0,1],16.31,4.032,0xe1e1dc,.263);
    // The advice corridor has white plaster with pools of recessed
    // light. A dropped edge follows the shelves and the cabin fronts.
    above.box(sheet(p,-4.728,27.833),h-.273,6.402,.544,16.391,0xeae9e1);
    for(const x of [-7.184,-4.963,-2.962])for(let i=0;i<7;i++){
      spot(above,sheet(p,x,20.442+2.342*i),h-.559);
    }
  }
  for(const ring of courtyard)edges(ring,(a,z,len,dir)=>{
    if(len<19)return;
    const n=[dir[1],-dir[0]];
    for(let i=0;i<7;i++){
      const q=add(add(a,dir,1.304+i*(len-2.603)/6),n,1.044);
      if(!open(q))continue;
      spot(above,q,h-.024);
    }
  });
}
// Give furniture in different bays separate bounds for the walking camera.
// Less common finishes and all transparent surfaces stay in their floor
// batches to avoid many tiny draws or changes in the order of the glass.
class CommonsBay extends Batch {
  constructor(floor){
    super(floor.parent,floor.shared,floor.lighting);
    this.floor=floor;
  }
  group(key){
    return key==='metal'||key==='solid'||key==='seatShell'?super.group(key):this.floor.group(key);
  }
}
export function commonsFloor(b,above,group,plan,labels,selected,maps){
  const roof=plan.key==='1'?3.861:3.71;
  finishes(b,maps);
  if(plan.key==='2')boardLighting(b);
  b.shared.set('seatShell',seatFinish());
  const openings=envelope(b,above,plan,labels,roof);
  ceiling(above,plan,roof,!labels&&shaft(plan));
  const bays=new Map();
  function furniture(obj){
    if(labels)return b;
    const {c:[x,z]}=bounds(obj.outline);
    const [u,v]=sheet(plan,0,0);
    const a=x-u,row=z-v;
    const key=row<19.55?'north'+Math.floor((a+13)/19):row>41.48?'south'+Math.floor((a+13)/19)
      :a<2.805?'west':a<38.682?'bridge':'east';
    if(!bays.has(key))bays.set(key,new CommonsBay(b));
    return bays.get(key);
  }
  fitOut({b,above,group,plan,labels,selected,roof},furniture);
  const start=group.children.length;
  for(const bay of bays.values())bay.flush(true);
  const furnitureMeshes=group.children.slice(start);
  if(b.lighting)for(const room of plan.rooms){
    if(room.openSpace)continue;
    const rearWindow=room.layout==='active'||[6,16].includes(room.number);
    const sky=rearWindow?.912:room.layout==='study'?.32:.061;
    b.lighting.enclosure(frontage(room),sky,room.layout==='studio'?.72:.921);
  }
  b.flush(true);above.flush(true);
  group.traverse(m=>{if(m.material?.transparent)m.castShadow=false});
  if(!labels)return floorView(group,furnitureMeshes,plan,roof,openings);
}
export function attachCommons(parent,maps,light,defer=false){
  const views=[],floors=new Map(),walks=new Map();
  const shared=parent.userData.commonsMaps=new Map();
  for(const key of ['boards','veneer','pile'])if(maps.has(key))shared.set(key,maps.get(key));
  function build(p){
    if(floors.has(p))return;
    const group=new T.Group(),top=new T.Group();
    group.name='Chi Wah · '+p.key+'/F';
    const [e,n,h]=grid(...p.gridOrigin,p.streetHeight);
    group.rotation.y=gridYaw;group.position.set(e,h,-n);
    group.add(top);parent.add(group);
    const localLight=new FloorLighting(p.outline,true,true);
    const b=new Batch(group,undefined,localLight),above=new Batch(top,b.shared,localLight);
    views.push(commonsFloor(b,above,group,p,null,null,shared));
    // Floor-level batches share the local coordinates of the plan.
    // Leave overhead geometry and printed overlays out of the walk.
    floors.set(p,group.children.filter(m=>m.isMesh&&!m.userData.print&&m.geometry.index).map(m=>m.geometry));
    const ambient=localLight.bind(b.shared,top,new T.Color(0xd4edff));
    b.shared.get('boards').addEventListener('dispose',()=>ambient.dispose());
    for(const [key,m] of b.shared)light.coat(m,m.name||key);
    group.traverse(o=>{
      if(!o.isMesh)return;
      o.userData.district=true;o.userData.place='CWLC';
    });
  }
  // The occupied floors are behind the exterior shell. Build them before
  // a nearby approach or a direct classroom preview needs their geometry.
  const bounds=new T.Box3();
  for(const plan of commons){
    if(!defer)build(plan);
    else for(const [u,v] of plan.outline){
      const [x,n,h]=grid(plan.gridOrigin[0]+u,plan.gridOrigin[1]-v,plan.streetHeight);
      bounds.expandByPoint(new T.Vector3(x,h,-n));
    }
  }
  parent.userData.commonsWalk=(p,r,eye,target)=>{
    build(p);
    if(!walks.has(r))walks.set(r,commonsWalk(p,r,floors.get(p),eye,target));
    return walks.get(r);
  };
  parent.userData.furnitureView=(camera,map)=>{
    if(defer&&floors.size<commons.length&&bounds.distanceToPoint(camera.position)<78)
      for(const p of commons)build(p);
    if(!views.length)return;
    camera.updateMatrixWorld();
    for(const update of views)update(camera,map);
  };
}

/** Look from a corner into the actual room. This is an inspection pose,
 * separate from the walk that ends along the corridor. */
export function commonsPreview(code,district){
  const p=commons.find(p=>p.rooms.some(r=>r.codes.includes(code)));
  const r=p?.rooms.find(r=>r.codes.includes(code));
  if(!r||r.openSpace)return;
  const {c,n,width,depth}=frontage(r);
  let eye,target,height=1.61,focus=1.243;
  if(r.layout==='study'){
    const {side}=studyOrientation(r);
    const compact=r.seats<=7;
    const offset=compact||[4,5,13].includes(r.number)?-1:1;
    eye=place(c,n,side*(-width/2+.243),offset*(depth/2-(compact?.397:.473)));
    target=place(c,n,side*(compact?.42:.194),-.054*offset);
    if(r.number===15){
      eye=place(c,n,2.099,depth/2-.191);
      target=place(c,n,1.089,-.826);
    }
    focus=compact?.795:r.number===22?1.087:.712;
    height=compact?1.581:1.59;
  }else if(r.layout==='blended'){
    eye=place(c,n,width/2-.549,depth/2-.484);
    target=place(c,n,-width*.22,-depth*.179);
    height=1.367;focus=1.329;
  }else if(r.layout==='studio'){
    eye=place(c,n,.141,depth/2-.234);
    target=place(c,n,.149,-depth*.137);
    focus=1.071;
  }else if(code==='CPD-2.25'){
    // Look over the first table display toward both projected images.
    eye=place(c,n,-width/2+.508,-depth/2+.526);
    target=place(c,n,1.437,-.873);
    height=1.625;focus=1.186;
  }else{
    // The west end of the doorway wall frames both the projection and
    // the shaded windows beyond the mobile desks in 2.77.
    eye=place(c,n,r.pairedFronts[1],depth/2-.617);
    target=place(c,n,-width*.153,depth*.057);
    height=1.581;focus=1.115;
  }
  const walk=district?.userData.commonsWalk(p,r,eye,target);
  if(walk){eye=walk.spawn;height=1.64}
  const world=([x,y],rise)=>{
    const [e,n,h]=grid(p.gridOrigin[0]+x,p.gridOrigin[1]-y,p.streetHeight+rise);
    return [e,h,-n];
  };
  const slides=teachingProjection(r);
  if(slides){
    slides.position.set(...world([0,0],0));
    slides.rotation.y=gridYaw;
  }
  return {group:slides,slides,plan:{camera:[world(eye,height),world(target,focus)],commonsWalk:walk,
    reflection:r.layout==='study'?new T.Vector3(...world(c,1.522)):null,
    photo:r.photo,study:r.layout==='study',board:r.board}};
}

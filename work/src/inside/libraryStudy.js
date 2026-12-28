import {add,along,dist,edges,unit} from './batch.js';

function studyTable(b,obstacles,centre,n){
  // Low white rolling table and a single yellow-backed chair. Reserve
  // both footprints for free walking, including the chair's swivel base.
  const chair=add(centre,n,.686);
  for(const [p,r] of [[centre,.548],[chair,.373]]){
    obstacles.push(Array.from({length:12},(_,j)=>{
      const t=j*Math.PI/6;
      return add(p,[Math.sin(t),Math.cos(t)],r);
    }));
  }
  b.post(centre,.747,.044,1.04,0xfffef4);
  b.post(centre,.709,.035,.79,0x93958c,'metal');
  for(let j=0;j<3;j++){
    const t=j*Math.PI*2/3,p=add(centre,[Math.sin(t),Math.cos(t)],.364);
    b.box(p,.38,.039,.646,.039,0xc4c8c7,'metal');
    b.box(p,.042,.079,.07,.054,0x313330);
  }
  b.box(chair,.467,.487,.079,.437,0x323434,'solid',n);
  b.cushion(add(chair,n,.203),.74,.485,.486,.077,0xffc219,'solid',Math.atan2(...n),.095);
  b.post(chair,.245,.401,.068,0x434542,'metal');
  for(const f of [n,[n[1],-n[0]]]){
    b.box(chair,.055,.61,.046,.043,0x333837,'metal',f);
    for(const s of [-1,1])b.box(along(chair,f,s*.285),.033,.054,.052,.062,0x262625);
  }
}

function foyer(b,upper,parent,door){
  // MC_LBNW_50. The carpet follows the black soffit. The tables are
  // illustrative, placed between the two mapped approaches, off the links
  // from the Digital Interactive Lab and Library Innovation Centre.
  const {at,face:n}=door;
  const point=(x,d)=>add(along(at,n,x),n,d);
  const centre=1.98,rx=3.57,rz=4.38,straight=1.19;
  const arc=inset=>Array.from({length:25},(_,j)=>{
    const t=j*Math.PI/24;
    return point(centre+(rx-inset)*Math.cos(t),straight+(rz-inset)*Math.sin(t));
  });
  const edge=[point(centre+rx,.101),...arc(0),point(centre-rx,.101)];
  b.plate(edge,.008,0x65854a,'carpet');
  // Suspend the fitted ceiling below the generic pendant discs (2.916 m).
  // The inlay uses the existing diffuser batch without adding a light.
  upper.plate(edge,2.77,0x27282a,'solid',[],true);
  edges(edge,(a,z)=>upper.strip(a,z,2.83,.134,.035,0x191b1d),false);
  upper.plate([...arc(.282),...arc(.355).reverse()],2.765,0xfffdf4,'lamp',[],true);
  // White blades belong to the grey approach, outside the carpeted bay.
  for(let i=-10;i<=10;i++){
    const x=i*.338;
    const closest=Math.max(0,Math.abs(x)-.084);
    const from=straight+rz*Math.sqrt(1-(closest/rx)**2)+.065;
    upper.box(point(centre+x,(from+7.74)/2),2.818,.165,.147,7.74-from,0xfffdf2,'solid',n);
  }
  const obstacles=parent.userData.obstacles??=[];
  studyTable(b,obstacles,point(1.52,4.03),[-.8,.6]);
  studyTable(b,obstacles,point(3.47,2.59),unit([-.97,.24]));
  studyTable(b,obstacles,point(1.79,2.06),unit([.98,.2]));
}

// The tour's MC_LBNW_101 and 103 show the room interiors. The two
// *approaches* are visible from the Breakout and Technology zones instead.
function breakout(b,upper,p,left,right){
  // MC_LBNW_80 looking towards Room 1. An orange recessed ribbon sweeps
  // past the partition and a dark curved inlay cuts across the yellow floor.
  const near=.122,far=8.4;
  const line=x=>[p(x,near),p(x,far)];
  const arc=offset=>Array.from({length:13},(_,i)=>{
    const t=i/12;
    return p(offset+2.6*t-1.93*t*t,near+(far-near)*t);
  });
  const band=(a,z)=>[...a,...z.slice().reverse()];
  const edge=band(line(left),line(right));
  b.plate(edge,.005,0xdfd5bd,'vinyl');
  b.plate([p(left,2.35),p(right,.45),p(right,5.78),p(left,7.12)],.008,0xf9c532,'vinyl');
  b.plate(band(arc(-.74),arc(-.26)),.011,0x443f39,'vinyl');
  upper.plate(edge,2.963,0xf3812d,'solid',[],true);
  const a=arc(-1.02),z=arc(-.09);
  upper.plate(band(line(left),a),2.798,0xfff6df,'solid',[],true);
  upper.plate(band(z,line(right)),2.798,0xfff6df,'solid',[],true);
  edges(edge,(u,v)=>upper.strip(u,v,2.88,.164,.018,0xfff6df),false);
  for(const side of [a,z]){
    edges(side,(u,v)=>upper.strip(u,v,2.88,.164,.018,0xffb147),false);
  }
  upper.plate(band(arc(-.999),arc(-.938)),2.948,0xffd578,'lamp',[],true);
  for(const x of [-2.13,2.54])for(const d of [1.24,3.48,5.72,7.96]){
    const disc=Array.from({length:12},(_,i)=>add(p(x,d),[Math.cos(i*Math.PI/6),Math.sin(i*Math.PI/6)],.082));
    upper.plate(disc,2.793,0xfff8e5,'lamp',[],true);
  }
}

function technology(b,upper,p,n,left,right){
  // MC_LBNW_86–88. The blades and continuous line lights run along the
  // folding wall, perpendicular to the last turn from the computer desks.
  const span=right-left,mid=(right+left)/2;
  b.plate([p(left,.122),p(right,.122),p(right,6.47),p(left,6.47)],.005,0xe0e0d7,'stripe');
  for(const [start,width,colour] of [[-3.86,1.64,0x777874],[2.48,.44,0x979a97],[7.16,1.01,0x81847f]]){
    b.plate([p(start,.122),p(start+width,.122),p(start+width+6.34,6.47),p(start+6.34,6.47)],.008,colour,'stripe');
  }
  upper.box(p(mid,1.486),2.963,span,.034,2.728,0x383836,'solid',n);
  for(let i=0;i<17;i++){
    const d=.206+i*.16,light=i===4||i===14;
    upper.box(p(mid,d),2.872,span,.148,light?.091:.047,light?0x888785:0xd7bb92,light?'metal':'walnut',n);
    if(light)upper.plate([p(left,d-.042),p(right,d-.042),p(right,d+.042),p(left,d+.042)],2.795,0xfffbee,'lamp',[],true);
  }
}

function zoneThreshold(b,upper,room){
  const {at,face:n,w,edge}=room.doors[0];
  const p=(x,d)=>add(along(at,n,x),n,d);
  // The 3/F plan puts Room 1 across the end of the aisle. Room 2 has a
  // long side frontage. Stop the panels at the returns and the actual jambs.
  const left=.05-dist(at,room.outline[edge+1]),right=dist(at,room.outline[edge])-.05;
  for(const [a,z] of [[left,-w/2-.05],[w/2+.05,right]]){
    const span=z-a,count=Math.round(span/1.23);
    b.box(p((a+z)/2,.102),1.322,span,2.636,.012,0x847d70,'solid',n);
    b.box(p((a+z)/2,.112),.068,span,.124,.008,0xd89843,'walnut',n);
    for(let i=0;i<count;i++){
      b.box(p(a+span*(i+.5)/count,.113),1.39,span/count-.015,2.512,.01,0xe0ddd5,'solid',n);
    }
  }
  if(room.codes[0]==='MPZ Room 1')breakout(b,upper,p,left,right);
  else technology(b,upper,p,n,left,right);
}

export function libraryStudy(b,upper,parent,plan){
  for(const room of plan.rooms){
    if(plan.id==='LIB_2'&&room.codes[0]==='MPA')foyer(b,upper,parent,room.doors[0]);
    if(plan.id==='LIB_3'&&room.codes[0].startsWith('MPZ Room '))zoneThreshold(b,upper,room);
  }
}

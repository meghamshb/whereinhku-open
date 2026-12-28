import plans from '../inside/plans.json' with {type:'json'};
import layout from './podiumLevels.json' with {type:'json'};
import {teachingDoors,teachingStops,directWalks} from './teachingDoors.js';
import {turnCue} from './turn.js';

const {banks,levels}=layout;
const gates=new Map();
export const landing=(key,g)=>{
  if(key==='G'&&(g==='blue'||g==='green'))return g;
  const bank={jc:'CJT',cyt:'CCT',rrs:'CRT'}[g];
  if(bank)return banks[bank].floors[key];
  if(g==='blueReturn')return 'cpdBlueReturn';
  return 'cpd'+g[0].toUpperCase()+g.slice(1)+key;
};
const label=id=>{
  const {code,label}=teachingStops.get(id);
  const short=code.replace('CPD-','').replace('CCT-2/F','Philip K.H. Wong Theatre');
  return short+(label?' ('+label+')':'');
};
function towards(id){
  if(teachingStops.get(id).rise)return 'Go up the seven steps between 3.28 and 3.29 to the rear exit of '+teachingStops.get(id).code+'.';
  return 'Follow the corridor to '+label(id)+'.';
}
export function podiumArrival(id){
  const door=teachingStops.get(id);
  if(!door)return;
  if(door.code==='CPD-LG.54')return door.index?'Exit by LG.59. Use the dark doors on the Run Run Shaw side for entry.':'Look for the black double doors with silver handles on Lower University Street.';
  if(door.exitOnly)return 'Rear exit on the raised landing. Use the lower entrance for class unless a sign directs you here.';
  const {code}=door;
  if(code==='CPD-LG.36')return 'Use the single door marked LG.36 on the LG.35 side of the double stair doors.';
  if(code==='CPD-1.42')return 'Look beside 1.43 for the 1.42 sign. The exact entrance is unconfirmed.';
  if(code==='CPD-2.58')return 'Check the door beside the Mok Sau King Lecture Hall lettering.';
  if(/^CPD-3\.(14|17|18|19)$/.test(code))return 'This opening follows an earlier room plan. Check the current directory on 3/F.';
  if(code==='CCT-2/F')return 'Look for Philip K.H. Wong Theatre at the curved end of the podium.';
  return 'Look for '+label(id)+'. Check the room sign before going in.';
}
// Crossing the roof is useful to reach 3/F or 4/F. For lower rooms a
// slightly shorter line via 3/F can add a lift ride and a reversal.
export function upperPodium(node){
  const stop=teachingStops.get(node.id);
  return (gates.has(node.id)||stop?.b==='CPD')&&node.xyz[1]>=levels['3'];
}
export function podiumLeg(prev,leg){
  const gate=gates.get(leg.from.id);
  if(!gate||leg.transfer)return leg;
  const guide=leg.guide.startsWith('Follow')&&turnCue(prev,leg,.78);
  return {...leg,gate,guide:guide||leg.guide};
}
function approach(level,g,id){
  if(g==='blue'&&level!=='3')return 'Go through both sets of timber fire doors on '+level+'/F. '+towards(id);
  if(g==='blueReturn')return 'Go back along the glass railing towards the timber fire doors. '+towards(id);
  if(g==='green'&&teachingStops.get(id).code==='CPD-2.58')return 'Look across the landing for Mok Sau King Lecture Hall. Go to the '+(teachingStops.get(id).index?'north':'south')+' door.';
  if(g==='cyt')return 'Leave the lifts and follow the curved wall to '+label(id)+'.';
  if(level==='4')return 'Follow the corridor past the semicircular classrooms to '+label(id)+'.';
  return towards(id);
}

// Subdivide precisely at the first and last nosing. The upper doors
// belong to this plan, even though their landings sit above the lobby.
function spurPoints(spur,route){
  const points=[route[0]];
  for(let i=1;i<route.length;i++){
    const [x0,y0]=route[i-1],[x,y]=route[i];
    if(spur){
      const lines=y>y0?[spur.foot,spur.head]:[spur.head,spur.foot];
      for(const v of lines){
        const t=(v-y0)/(y-y0),u=x0+(x-x0)*t;
        if(t>0&&t<1&&u>=spur.left&&u<=spur.right)points.push([u,v]);
      }
    }
    points.push([x,y]);
  }
  return points.map(([x,y])=>{
    const dz=spur&&x>=spur.left&&x<=spur.right?spur.rise*Math.min(1,Math.max(0,(y-spur.foot)/(spur.head-spur.foot))):0;
    return [x,y,dz];
  });
}

function wing({mark,path},plan){
  const level=plan.key,h=levels[level],[e,n]=plan.gridOrigin;
  const project=([x,y,dz=0])=>[e+x,n-y,h+dz];
  function connect(a,b,route,out,back){
    const points=spurPoints(plan.spur,route);
    const stairs=points.some(p=>Math.abs(p[2]-points[0][2])>.01);
    const guide=(start,end,msg)=>{
      if(teachingStops.get(start)?.rise){
        if(teachingStops.get(end)?.rise)return 'Stay on the raised landing for '+label(end)+'.';
        return 'Go down the seven steps. '+msg;
      }
      return msg;
    };
    path(a,b,stairs?'stairs':'walk',.53,guide(a,b,out),guide(b,a,back),...points.slice(1,-1).map(project));
  }
  if(level==='LG'||level==='G')return directWalks(plan,connect,towards);
  for(const room of plan.rooms){
    const code=room.codes[0];
    for(const id of teachingDoors.get(code)){
      mark(id,...teachingStops.get(id).point,label(id)+' · CPD');
    }
  }
  directWalks(plan,connect,towards);
  for(const [g,gate] of Object.entries(plan.gates)){
    const here=landing(level,g);
    gates.set(here,g);
    mark(here,...project(gate.at),level+'/F · '+gate.label);
    for(const [code,entries] of Object.entries(gate.paths)){
      for(const [index,route] of Object.entries(entries)){
        const id=teachingDoors.get(code)[index];
        const back='Follow the '+level+'/F passage to the '+gate.label+'.';
        connect(here,id,route,approach(level,g,id),back);
      }
    }
  }
  for(const [a,b,route] of plan.crossings||[]){
    const toward=(from,to)=>{
      if(level==='1'){
        if(to==='blueReturn'&&from==='blue')return 'Turn back beside the glass railing for the next escalator. Look for the maroon 1/F sign.';
        if(from.startsWith('blue')!==to.startsWith('blue'))return 'Follow the narrow walkway between Chi Wah and the courtyard to the '+plan.gates[to].label+'.';
      }
      if(level==='2'&&to==='blueSteps')return 'Turn back along the glass railing for the next escalator. Look for the blue 2/F sign.';
      if(level==='3'&&['jc','jcSteps','green'].includes(from)!==['jc','jcSteps','green'].includes(to))return 'Go through the glass doors and follow the brick path across the podium to the '+plan.gates[to].label+'.';
      return 'Follow the landing to the '+plan.gates[to].label+'.';
    };
    connect(landing(level,a),landing(level,b),route,toward(a,b),toward(b,a));
  }
}

// Preserve distinct comb positions and landings on both sides. Route
// coordinates are shared with moving_stair in the model compiler.
function belt(f,side){
  const [x,y]=f.start,u=f.end[0]-x,v=f.end[1]-y,L=Math.hypot(u,v);
  const pt=(s,h)=>[x+(u*s-v*side)/L,y+(v*s+u*side)/L,levels[h]];
  // Centre the turn on each comb *before* the projecting handrail.
  return [pt(-.818,f.low),pt(f.pad,f.low),pt(L-f.pad,f.high),pt(L+.818,f.high)];
}
function steps(path,stair,aId,bId,up,down){
  const low=levels[stair.low],high=levels[stair.high];
  const count=stair.flights.reduce((n,[,,k])=>n+k,0);
  const via=[];
  let last,total=0;
  for(const [a,b,k] of stair.flights){
    const h=low+(high-low)*total/count;
    if(last&&last[1]!==a[1]){
      // The intermediate landing turns a quarter circle around the well.
      const [u,v]=[a[0]-last[0],a[1]-last[1]];
      via.push([last[0]+(u-v)/2,last[1]+(v+u)/2,h]);
    }
    total+=k;
    via.push([...a,h],[...b,low+(high-low)*total/count]);
    last=b;
  }
  path(aId,bId,'stairs',.545,up,down,...via);
}
function lifts(link){
  for(const {name,floors} of Object.values(banks)){
    const stops=Object.keys(floors);
    for(const [i,floor] of stops.entries()){
      for(const other of stops.slice(0,i)){
        if(name!=='Run Run Shaw'&&['LG','G'].includes(floor)&&['LG','G'].includes(other))continue;
        const guide=key=>'Take a '+name+' lift to '+key+'/F. Check the stops beside the doors.';
        link(floors[floor],floors[other],'lift',guide(other),guide(floor),['transfer']);
      }
    }
  }
}

export function podium({mark,path,link,rides}){
  const podium=plans.filter(p=>p.b==='CPD');
  for(const plan of podium)wing({mark,path},plan);
  const lg=podium.find(p=>p.key==='LG');
  const [x,y]=lg.gates.rrs.at;
  mark('cpdRRSLG',lg.gridOrigin[0]+x,lg.gridOrigin[1]-y,levels.LG,'Run Run Shaw lifts · LG/F');
  path('insideLG','cpdRRSLG','walk',.764,
    'Go past the glass doors to the Run Run Shaw lifts on your left.',
    'Leave the lift bank by the escalators and turn right for the Grand Hall.',
    [-311.232,37.188,levels.LG]);
  lifts(link);
  for(const f of layout.flights){
    const up=f.low==='G'?'Take the '+f.colour+' escalator up to 1/F.':
       'Take the next '+f.colour+' escalator up to '+f.high+'/F.';
    rides(f.from,f.to,belt(f,f.side),belt(f,-f.side),up,
      'Take the '+f.colour+' escalator down to '+f.low+'/F.');
  }
  steps(path,layout.stair,'cpdBlueSteps2','cpdBlueSteps3',
    'Take the stairs beside the glass doors. Turn right at both landings for 3/F.',
    'Take the stairs down beside the classroom lobby. Turn left at both landings for 2/F.');
  steps(path,layout.jcSteps,'cpdJcSteps3','cpdJcSteps4',
    'Climb the timber stairs beside the glass doors. Turn right towards 4/F.',
    'Follow the timber stairs down. Turn left for the glass doors on 3/F.');
}

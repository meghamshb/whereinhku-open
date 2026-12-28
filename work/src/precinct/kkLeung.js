import layout from './kkLevels.json' with {type:'json'};
import {turnCue} from './turn.js';
import floors from '../inside/plans.json' with {type:'json'};
import {teachingDoors,teachingStops,markDoors,directWalks} from './teachingDoors.js';

const {levels,centre:[e,n]}=layout;
const landing=key=>'kkLift'+key;
const floorName=key=>key.startsWith('LG')?key:key+'/F';
export function kkArrival(id){
  const door=teachingStops.get(id);
  if(!door)return;
  const {code,label}=door;
  const sign=code.slice(2);
  if(['101','102','201','202'].includes(sign)){
    return 'Look for '+sign+' on the dark door beside the curved glass. Check the plate before going in.';
  }
  return 'Check the '+sign+' plate'+(label?' ('+label+')':'')+
    '. The location follows an older HKU plan.';
}

export function kkLeg(prev,leg){
  const id=leg.from.id;
  if(leg.transfer||!(id.startsWith('kkLift')||id==='cyDirectory'||id==='kkAtrium'))return leg;
  const guide=turnCue(prev,leg,.69);
  return guide?{...leg,guide}:leg;
}

// The approach to a doorway and the path to a different room on the
// same floor both come from the registered cutaway, including furniture.
function teachingFloor(plan,path){
  const [x,y]=plan.gridOrigin;
  const height=plan.streetHeight;
  function connect(a,b,route,out,back){
    const via=route.slice(1,-1).map(([u,v])=>[x-u,y+v,height]);
    path(a,b,'walk',.53,out,back,...via);
  }
  const here=landing(plan.key),display=floorName(plan.key);
  const toward=id=>{
    const {code,label}=teachingStops.get(id);
    return 'Follow the '+display+' passage to '+code+(label?' ('+label+')':'')+'.';
  };
  for(const room of plan.rooms){
    const code=room.codes[0],ids=teachingDoors.get(code);
    for(const [index,id] of ids.entries()){
      const route=plan.gates.kk.paths[code][index];
      const back='Return to the lift hall on '+display+'.';
      connect(here,id,route,room.notes,back);
      if(plan.gates.kkSteps){
        connect('kkSteps',id,plan.gates.kkSteps.paths[code][index],toward(id),
          'Go to the foot of the open stair beside LG106.');
      }
    }
  }
  directWalks(plan,connect,toward);
}

export function kkLeung({mark,path,link}){
  markDoors(mark,'KK');
  // This is one representative car in the central bank. Floor coverage
  // of the six individual cars is not established by the plans.
  for(const [i,key] of layout.lobby.entries()){
    mark(landing(key),e,n,levels[key],'K.K. Leung · '+floorName(key)+' lifts');
    for(const from of layout.lobby.slice(0,i)){
      const take=to=>'Take a lift serving '+floorName(to)+'. Check the stops beside the doors.';
      link(landing(from),landing(key),'lift',take(key),take(from),['transfer']);
    }
  }
  gardenSide(mark,path);
  for(const plan of floors)if(plan.b==='KK')teachingFloor(plan,path);

  mark('kkTurn',e,32.19,levels.G,'G/F · K.K. Leung concourse');
  path('KK','kkTurn','walk',.925,
    'Go through the glazed doors. Keep the windows on your left until you reach the lift passage.',
    'Head past the noticeboards to the glazed doors for Knowles and the East Gate lifts.',
    [150.82,32.24,levels.G],[156,32.19,levels.G]);
  path('kkTurn','kkLiftG','walk',1.04,
    'Turn right between the tiled walls to the facing lift banks.',
    'Head to the bright concourse with windows overlooking University Drive.');

  // University Drive. The road crossing is Lands 5739/5738. Use the
  // pedestrian edge of the raised lobby and keep out of the car tunnel.
  mark('kkLow',...layout.dropOff,'K.K. Leung · LG2 drop-off');
  mark('kkApron',170.499,32.665,71.46,'LG2 · planter by the entrance');
  path('kkLow','kkApron','walk',.661,
    'Keep left round the drop-off island. Head for the railing beside the planter.',
    'Pass the end of the island to the marked University Drive crossing.',
    [166.436,39.27,71.46],[171.503,39.27,71.46],[172.068,38.775,71.46],
    [172.068,36.685,71.46],[170.499,34.836,71.46]);
  path('kkApron','kkLiftLG2','walk',.546,
    'Follow the raised entrance beside the planting. Turn right to the glass doors, then head to the lifts.',
    'Leave through the glazed doors. Follow the rail to the drop-off beside University Drive.',
    [170.499,28.537,72],[170.499,28.124,72],[169.77,27.96,72],[167.154,27.96,72],[e,27.31,72]);
}

// HKU Estates route B and FPCYMAnC sheets 1–3. Ramp B is its own
// searchable approach. It ends at the top of the outdoor stair.
function gardenSide(mark,path){
  const {south,ramp,stairs,covered,centreG,toFirst,toSecond,well}=layout;
  mark('kkAtrium',166.56,14.013,81,'Entrance hall · open stair');
  mark('kkSouth',...south,'K.K. Leung · south doors');
  mark('kkRamp',...ramp[0],'Ramp B · K.K. Leung end');
  mark('kkTerrace',...covered[0],'Covered walk · top of the steps');
  mark('cyGround',...covered.at(-1),'Chong Yuet Ming · G/F doors');
  mark('cyWindow',...centreG.at(-1),'G/F · stair by the arched window');
  mark('cyUG',...toFirst[3],'UG/F · busking area by the arched window');
  mark('cyMusic',...toFirst.at(-1),'1/F · opposite Room 102');
  path('kkLiftG','kkAtrium','walk',.996,
    'Leave the lifts towards the open stair and the south doors.',
    'Go between the tiled walls towards the facing lifts.');
  const plan=floors.find(p=>p.b==='KK'&&p.key==='LG1');
  const [u,v]=plan.gates.kkSteps.at;
  mark('kkSteps',plan.gridOrigin[0]-u,plan.gridOrigin[1]+v,levels.LG1,'LG1 · stairs from G/F');
  path('kkAtrium','kkSteps','stairs',.613,
    'Take the open stair down. Turn back at the landing and continue to LG1.',
    'Take the open stair up. Turn back at the landing for the G/F entrance hall.',
    ...well.slice().reverse());
  path('kkAtrium','kkSouth','walk',.778,
    'Walk through the hall to the glazed doors for Chong Yuet Ming.',
    'Enter the glazed doors and head for the lift passage beside the stair.',
    [163.95,9.275,81],[163.95,5.474,81],[163.95,5.31,80.9]);
  path('kkSouth','kkRamp','walk',.662,
    'Follow the edge of the covered terrace to the start of Ramp B.',
    'Walk past the planters to the glass doors on your left.',
    [159.69,3.546,80.9],[158.123,2.113,80.9],[157.45,1.773,80.9],
    [155.878,1.773,80.9],[155.65,1.491,80.9]);
  path('kkRamp','kkTerrace','slope',.382,
    'Follow the red rails. Double back at each end until you reach the high landing.',
    'Follow all three lengths of Ramp B down to the K.K. Leung terrace.',
    ...ramp.slice(1,-1));
  path('kkSouth','kkTerrace','stairs',1.057,
    'Bear left to the broad steps. Go up under the curved glass shelter.',
    'Go down both sets of steps. Turn left at the bottom for the glass doors into K.K. Leung.',
    [164.069,2.142,80.9],[165.152,1.881,80.9],[168.452,1.881,80.9],[168.813,1.511,80.9],...stairs);
  path('kkTerrace','cyGround','walk',1.19,
    'Stay under the canopy. Follow the bend to the glass doors on G/F.',
    'Follow the covered passage beside the planting to the K.K. Leung steps.',
    ...covered.slice(1,-1));
  path('cyGround','cyWindow','walk',.672,
    'Enter through the glass doors and turn right towards the tall arched window.',
    'Turn left and go out through the glass doors towards K.K. Leung.',...centreG.slice(0,-1));
  path('cyWindow','cyUG','stairs',.705,
    'Climb the first flight to UG/F. Stop beside the arched window.',
    'Take the steps down to G/F beside the vending machines.',...toFirst.slice(0,3));
  path('cyUG','cyMusic','stairs',.705,
    'Follow the curved handrail up to 1/F, opposite Room 102.',
    'Go down one flight towards the arched window. Stop on UG/F.',...toFirst.slice(4,-1));
  path('cyMusic','cyDirectory','stairs',.663,
    'At Room 102 take the short steps, turn right up the long flight and right again to the 2/F directory.',
    'Take the steps opposite the directory, turn left and descend beside the planter. Turn left again for 1/F.',
    ...toSecond.slice(0,-1));
}

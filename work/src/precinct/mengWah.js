import layout from './mwPaths.json' with {type:'json'};
import {teachingStops,teachingDoors,markDoors} from './teachingDoors.js';
import {turnCue} from './turn.js';

// The T3 sign is left from the plaza and right from the lifts. At the
// top of the escalator the paths spread at about 55° either side.
const junctions=new Set(['mwFork','mwTop','mw4South','mw1','mwCanopy','mwShawTurn']);
export function mengLeg(prev,leg){
  if(!junctions.has(leg.from.id))return leg;
  const guide=turnCue(prev,leg,.76);
  return guide?{...leg,guide}:leg;
}

export function mengArrival(item,id){
  const code=item.code,second=teachingStops.get(id)?.index===1;
  switch(code){
    case 'MWT1':return 'At the top of the steps check the LG1 signs for T1. The final doorway is unconfirmed.';
    case 'MWT2':return second?'Look for the T2 entrance beside the lift lobby.':'Look for the large 2 beside the recessed grey double doors.';
    case 'MWT3':return second?'Use the grey T3 door beneath the dark grille.':'Look for the green MW T3 sign at the Eliot Hall end.';
    case 'MWT4':return second?'The single door marked 4 is next to T5.':'Look for the 4 at the far end of the planter.';
    case 'MWT5':return second?'Look for 5 opposite the lift bank. MW103 is just beyond.':'Look for the 5 beside T4, before the noticeboard.';
    case 'MW103':return 'Look in the recess opposite the lifts, next to T5.';
    case 'MWT6':return second?'Use the second 6 by T7.':'Look for the first 6 beside the planting at the top of the stairs.';
    case 'MWT7':return second?'Look for the single door at the far end of T7.':'Use the first 7 after T6.';
    case 'MW325':return 'Check the 3/F directory for 325. The turn to May Hall is a separate route.';
    case 'MW401-402':return second?'Check the 402 end of the pair beside 403.':'Check the 401 end of the pair.';
    case 'MW403':return second?'Look for 403 beside the 402 entrance.':'Look for 403 on the side nearest 404.';
    case 'MW405-406':return 'On 4/F, confirm the teaching wing at the yellow directory. Both sides show 405 and 406. Look for the common area outside 405.';
    case 'MW549':return 'On 5/F follow the 531 and 550 passage. Check for 549 opposite 541.';
    case 'MW646':return 'On 6/F take the 641 passage. Look across from 641 and 642 for 646.';
    case 'MW703-704':return 'Take a lift to 7/F. Follow the 733 side of the lobby. Check which entrance to 703–704 is open.';
    case 'MW754':return 'Take a lift to 7/F. Use the passage between 742 and 772. Check for 754 beside 755.';
    case 'MW411-412':return 'Look for 412 at the side passage and 411 farther along. Confirm the doors here.';
    case 'MW408-410':return 'Check the 4/F signs for 410, 409 and 408 along this side of the corridor.';
    default:return code?'Check the '+item.floor+'/F directory for '+code+'. The final corridor is unconfirmed.':
      'On G/F, T2 is by the orange rails. Continue between the flights for T3. Go down for T1 or up to 1/F for T4–T7.';
  }
}

export function mengWah({mark,path,link,grid}){
  markDoors(mark,'MW');
  const {levels:h,up,escalator,down,turn,lift}=layout;
  const G=h.G,one=h[1];
  const other=code=>teachingDoors.get(code)[1];
  const hall=(a,b,out,back,...via)=>path(a,b,'walk',.5,out,back,...via);
  const upper=(a,b,out,back,...via)=>hall(a,b,out,back,...via.map(([x,n])=>[x,n,one]));
  const ground=(a,b,out,back,...via)=>hall(a,b,out,back,...via.map(([x,n])=>[x,n,G]));

  // Older drawings show only the centre line of the lifts. The north
  // bank is the common reference on the public G/F and 1/F plans.
  const {floors}=lift;
  for(const floor of floors){
    const at='mwLift'+floor;
    mark(at,lift.x,lift.landing,h[floor],'Meng Wah · '+floor+'/F lifts');
    for(const start of floors.slice(0,floors.indexOf(floor))){
      link('mwLift'+start,at,'lift','Take the lift up to '+floor+'/F.',
        'Take the lift down to '+start+'/F.',['transfer']);
    }
  }
  mark('mwRail',188.87,-60.65,G,'Orange rails · T3 passage');
  mark('mwFork',189.08,-69.19,G,'G/F · T3 and lift lobby');
  mark('mwLobby',184.66,-74.312,G,'G/F · lift entrance');
  ground('MW','mwT2','Go to the large 2 beside the orange rail.',
    'Come out to the open courtyard.',[184.147,-55.934],[183.182,-56.265]);
  ground('MW','mwRail','Keep between the two flights at ground level. Follow the orange rail.',
    'Continue between the flights to the court.',[188.724,-57.397]);
  ground('mwRail','mwFork','Continue towards the grey T3 doors. Pass the round pillar.',
    'Follow the rail towards the open plaza.',[189.062,-67.83]);
  ground('mwFork',other('MWT3'),'Look for the green T3 sign beneath the grille.',
    'Leave T3 towards the orange rail.');
  ground(other('MWT3'),'mwT3','Pass the first door and follow the wall to the second T3 sign.',
    'Follow the T3 wall to the door under the grille.');
  ground('mwFork','mwLobby','Follow the passage behind the stair opening.',
    'Go round the stair opening towards T3.',[189.011,-71.942],[187.543,-73.936],[186.397,-74.312]);
  ground('mwLobby',other('MWT2'),'Go past the lifts to the second pair of T2 doors.',
    'Turn towards the lift lobby.');
  ground('mwLobby','mwLiftG','Go inside and turn left to the lifts.',
    'Go through the passage to the court.',[184.648,-79.941],[185.5,-81.02]);
  ground('mwT2',other('MWT2'),'Keep the orange rail on your left and the T2 wall on your right.',
    'Follow the passage beside the rail back to the court.',[181.236,-57.933],[181.144,-59.794],[181.111,-72.766]);

  // LG1. Face the black doors from the locker end, then turn left.
  // Do not identify the doors marked for the car park as T1.
  const low=h.LG1;
  mark('mwLower',186.66,-68.68,low,'LG1 · foot of the court stairs');
  mark('mwLockers',183.78,-57.34,low,'LG1 · yellow lockers');
  mark('MWT1',187.824,-57.34,turn.at(-1)[2],'T1 · upper landing');
  path('MW','mwLower','stairs',.681,'Take the stairs down beside the orange rail to LG1.',
    'Climb back up to the open court.',[186.673,-57.529,G],...down);
  hall('mwLower','mwLockers','Turn back along the bench to the yellow lockers.',
    'Follow the bench to the foot of the long stairs.',[185.22,-69.246,low],[184.104,-68.642,low],
    [182.11,-63.654,low],[182.032,-57.64,low],[182.525,-56.481,low],
    [183.765,-56.27,low]);
  path('mwLockers','MWT1','stairs',.565,
    'Facing the black doors, turn left beside the lockers and climb the short steps.',
    'Go down the short flight to the yellow lockers.',...turn);

  // Approach the escalator from the plaza. The downward walk uses the
  // parallel stairs, with two intervening landings.
  mark('mwUp',192.741,-56.126,G,'G/F · escalator to 1/F');
  mark('mwTop',193.494,-74.42,one,'1/F · entrance plaza');
  ground('MW','mwUp','Head to the escalator beside the 1/F steps.',
    'Head across the plaza towards the glass doors.');
  link('mwUp','mwTop','escalator','Ride up to the open plaza on 1/F.',
    'Go down the three flights next to the escalator to G/F.',
    ['site',.451,[[191.63,-72.261,one],...up.toReversed(),[191.63,-56.911,G]].map(p=>grid(...p)),'stairs'],
    ...[[193.92,-56.849,G],...escalator,[194.27,-72.665,one]].map(p=>grid(...p)));
  mark('mw1',198.91,-79.18,one,'1/F · Meng Wah entrance');
  mark('mwCanopy',193.932,-80.99,one,'1/F · glass doors');
  upper('mwTop','mw1','Follow the planter towards the open plaza.',
    'Head for the stairs beside the escalator.',[195.21,-76.63]);
  upper('mwTop','mwCanopy','Walk to the glass entrance below the silver letters.',
    'Head for the escalator landing by the planter.',[193.75,-78.062]);
  upper('mw1','mwCanopy','Head towards the Meng Wah Complex sign.',
    'Head onto the plaza by the raised planter.');
  upper('mwCanopy','mwLift1','Pass through the glass doors to the lifts.',
    'Use the glass doors to the plaza.');
  upper('mw1',other('MWT4'),'Go round the end of the long planter to T4.',
    'Pass the end of the planter onto the plaza.',[198.617,-83.029]);
  upper(other('MWT4'),'MWT4','Pass the noticeboard to the T4 entrance nearest Eliot Hall.',
    'Continue along the wall to the other T4 entrance.',[201.023,-86.623],[205.145,-86.773]);
  upper(other('MWT4'),'MWT5','Look just beyond the T4 door for the 5.',
    'Look for the 4 beside the T5 door.');
  upper('mwCanopy','MWT5','Take the passage to T4 and T5.',
    'Walk out to the tall glass doors.',[195.613,-83.918]);
  upper('MWT5',other('MWT5'),'Follow the T5 wall to the door opposite the lift bank.',
    'Continue along T5 to the entrance beside T4.',[194.236,-86.762],[192.221,-87.021]);
  upper(other('MWT5'),'MW103','Pass T5. Look for 103 in the recess on your left.',
    'Turn towards T5 on the same side.');
  upper('mwLift1','MW103','Go through the side passage towards 103, across from the lifts.',
    'Enter the passage opposite 103. Turn towards the lift bank.',
    [185.76,-81.02],[184.73,-81.723],[184.73,-85.574],[184.083,-86.465]);
  upper('mwTop','MWT6','Follow the covered passage to T6.',
    'Pass the lift passage and keep going to the top of the stairs.',[190.672,-74.966],[184.966,-74.899]);
  upper('mwLift1','MWT6','Take the side passage to the T6 and T7 gallery.',
    'Turn into the passage by the pair of lifts.',
    [185.84,-81.02],[184.727,-80.163],[184.727,-76.026],[183.926,-74.82]);
  // The bridge has its own windowed passage alongside the gallery.
  // Its far end enters Runme Shaw, separate from the podium entrance.
  const runme=layout.runme;
  mark('mwShawTurn',...runme[0],'1/F · footbridge by T6');
  mark('mwShawLink',...runme[1],'1/F · windowed passage');
  mark('mwShawEnd',...runme.at(-1),'Runme Shaw footbridge');
  upper('MWT6','mwShawTurn','Follow the T6 wall to the opening opposite the theatre.',
    'Follow the gallery towards the lifts.');
  upper('mwShawTurn',other('MWT6'),'Follow the T6 wall towards T7.',
    'Head towards the first 6 beside the planting.');
  upper('mwShawTurn','mwShawLink','Enter the passage opposite T6.',
    'Go through the opening opposite T6.');
  hall('mwShawLink','mwShawEnd','Follow the windows to the bend. Check access at the Runme Shaw end.',
    'Follow the bend and walk alongside the windows towards Meng Wah.',...runme.slice(2,-1));
  upper(other('MWT6'),'MWT7','Look for the 7 just after T6.',
    'Look for the 6 next to T7.');
  upper('MWT7',other('MWT7'),'Continue to the single entrance beside the end stair.',
    'Go past the noticeboard to the other T7 entrance.');

  // Keep Eliot Hall and May Hall as separate adjoining destinations.
  mark('EH',...layout.eliot.at(-1),'Eliot Hall approach');
  upper('mw1','EH','Go towards the Eliot Hall steps, then follow the podium.',
    'Follow the podium round to the open entrance plaza.',
    [202.03,-80.835],[203.274,-80.477],[202.58,-70.36],[216.63,-53.35]);
  mark('mw3',188.74,-81.91,h[3],'Meng Wah · 3/F landing');
  hall('mwLift3','mw3','Check the directory by the glass blocks for MW325.',
    'Return to the lifts.');
  mark('mwDental',184.742,-86.768,h[3],'3/F · Dental Unit passage');
  mark('mwBridge',...layout.bridge[0],'3/F · May Hall footbridge');
  mark('MH',...layout.bridge[1],'May Hall approach');
  hall('mwLift3','mwDental','Go through the glass blocks, then turn left at the stair. Look for the green Dental Unit doors.',
    'Turn right at the stair and go through the glass blocks to the lifts.',
    [185.699,-81.036,h[3]],[184.746,-81.59,h[3]]);
  hall('mwDental','mwBridge','Pass the green doors and follow the windowed passage to the bridge.',
    'Follow the passage back to the green Dental Unit doors.',[185.63,-87.216,h[3]],
    [202.153,-87.231,h[3]],[207.441,-87.256,117.56]);
  hall('mwBridge','MH','Cross the footbridge to May Hall.','Cross the footbridge to Meng Wah 3/F.');
  fourthFloor(mark,hall,other,h[4]);
  for(const floor of ['5','6']){
    mark('mwFloor'+floor,188.79,-82.006,h[floor],'Meng Wah · '+floor+'/F directory');
    hall('mwLift'+floor,'mwFloor'+floor,'Check the directory beside the arched lift doors.',
      'Return to the lifts.');
  }
}

function fourthFloor(mark,hall,other,h){
  mark('mw4South',184.566,-95.035,h,'4/F · south wing');
  mark('MW411-412',189.418,-96.608,h,'4/F · side passage by 412');
  mark('MW408-410',182.026,-95.035,h,'4/F · 408–410 area');
  hall('mwLift4','mw4South','Leave the lifts through the glass-block wall. Turn left at the directory.',
    'Follow the passage back to the lift lobby.',[185.803,-80.63,h],[184.566,-81.168,h],
    [184.566,-93.792,h]);
  hall('mw4South','MW408-410','Look across the corridor for 410, 409 and 408.',
    'Head towards the junction by 404.');
  hall('mw4South','MW403','Follow the corridor towards 403.',
    'Pass 404 and head for the junction.');
  hall('MW403','MW411-412','Look opposite 403 for the side passage to 412.',
    'Go back to the long corridor.',[189.423,-95.387,h]);
  hall('MW403',other('MW403'),'Continue to the other end of 403.','Walk back along 403 towards 404.');
  hall(other('MW403'),other('MW401-402'),'Look past 403 for the 402 end of the pair.',
    'Look for the 403 door beside 402.');
  hall(other('MW401-402'),'MW401-402','Continue to 401 at the far end of the pair.',
    'Follow the corridor to the 402 entrance.');
}

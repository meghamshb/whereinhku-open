import {markDoors,teachingDoors} from './teachingDoors.js';

// On the upper passage a door can also be a waypoint for another
// entrance. Give turn cues only when joining or leaving the stairs.
export function theatreTurns(legs){
  for(const [i,leg] of legs.entries()){
    const from=leg.from.id,to=leg.to.id,via=legs[i-1]?.from.id;
    if(legs[i+1]){
      if(to==='CYPP2')leg.guide=from==='CYPP3'
        ?'Pass the first P2 doors on your left.':'Pass the other P2 doors on your right.';
      if(to==='CYPP3')leg.guide=from==='physicsJunction'
        ?'Pass P3 on your left by the blue 3.':'Pass P3 on your right by the blue 3.';
      if(to==='CYPP4')leg.guide=from==='physicsJunction'
        ?'Head towards P4 at the end of the passage.':'Face down the passage with P4 behind you.';
    }
    if(from==='physicsJunction'){
      if(via==='physicsTop')leg.guide=(to==='CYPP4'?'Turn left. ':'Turn right. ')+leg.guide;
      else if(via&&to==='physicsTop')leg.guide=via==='CYPP4'
        ?'Turn right to the red stairs.':'Turn left to the red stairs.';
    }
    if(from==='chemTurn'&&via&&via!=='physicsLift'){
      if(to==='physicsLift'){
        const turn=via==='CYCP1'?'left':'right';
        leg.guide='Turn '+turn+' through the double doors. Follow the passage left to the lifts.';
      }else{
        leg.guide=to==='CYCP1'
          ?'Continue past the double doors. P1 is on your left at the end.'
          :'Continue past the double doors and turn right at the corner. P1 is on your right.';
      }
    }
  }
}

// Both wings are called LG1. Only the Physics theatres are up the red
// flight. The Chemistry approach turns south *between* the two lifts.
export function scienceTheatres({mark,path}){
  markDoors(mark,'CYC');
  markDoors(mark,'CYP');
  const [p1,side]=teachingDoors.get('CYCP1');
  const [p2,far]=teachingDoors.get('CYPP2');
  const [p3,west]=teachingDoors.get('CYPP3');
  mark('chemTurn',258.374,-2.262,99.05,'Chemistry · P1 passage');
  path('physicsLift','chemTurn','walk',.351,
    'Go between the lifts. Turn towards Chemistry and pass through the double doors.',
    'Go through the double doors, then turn left towards the lifts.',
    [257.5,4.48,99.05],[257.5,2.08,99.05],[258.374,1.4,99.05],[258.374,-.674,99.05]);
  path('chemTurn',p1,'walk',.351,
    'Turn right. Look for P1 on your left at the end of the passage.',
    'Turn right out of P1 and follow the passage to the double doors.',
    [255.542,-2.5,99.05]);
  path('chemTurn',side,'walk',.364,
    'Turn left, then right at the corner. The side entrance to P1 is on your right.',
    'Turn left out of P1 and left again at the corner.',
    [263.69,-2.262,99.05],[264.061,-2.677,99.05]);
  mark('physicsJunction',246.16,11.371,100.74,'Physics · P2–P4');
  path('physicsTop','physicsJunction','walk',.484,
    'Continue to the passage at the top.',
    'Head towards the red stairs.');
  path('physicsJunction','CYPP4','walk',.414,
    'Look for P4 at the end of the passage.',
    'Follow the passage to the red stairs.');
  path('CYPP4',west,'walk',.411,
    'Face P4. The P3 doors are on your right.',
    'Face P3. The P4 door is on your left.');
  path('physicsJunction',p3,'walk',.424,
    'Look for P3 on your left by the blue 3.',
    'Continue to the red stairs.');
  path(p3,p2,'walk',.386,
    'The P2 doors are on your left, just past the blue 3.',
    'Look for P3 on your right by the blue 3.');
  path(p2,far,'walk',.441,
    'Look for P2 on your left at the far end of the passage.',
    'The other P2 doors are on your right beside P3.');
}

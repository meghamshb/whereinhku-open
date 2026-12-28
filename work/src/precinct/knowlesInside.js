import grid from './knowlesInside.json' with {type:'json'};
import {ground,upper,entrance,ramp,link as bridgeProfile} from './knowlesGrade.js';
import {markDoors,teachingDoors,teachingStops} from './teachingDoors.js';

// G/F is south up on the HKU plan. The KK bridge meets the east end,
// and the through passage crosses *behind* the two back-to-back banks.
function lobby(mark,path){
  const g=ground;
  mark('kbLobby',93.47,38.23,g,'Knowles · G/F arcade');
  mark('kbCorner',113.68,32.397,upper,'Knowles · UG by the Glass Room');
  path('KB','kbLobby','slope',.839,
    'Go down the short slope under the canopy. The lift lobby is on your right.',
    'Go up the short slope to Sun Yat-sen Place.',[entrance[0][0],38.314,entrance[0][1]],
    ...entrance.slice(1,-1).map(([e,h])=>[e,38.23,h]));
  path('kbLobby','kbCorner','slope',.772,
    'Keep left of the stairs. Follow both ramps up to UG, then turn right at the Glass Room.',
    'With the Glass Room on your right, turn left and take both ramps down. Keep the stairs on your left.',
    [94.47,39.26,g],...ramp.map(([e,h])=>[e,39.37,h]),
    [112.772,39.37,upper],[113.68,38.464,upper]);
  path('kbCorner','kkbridge','slope',1.117,
    'Turn left onto the bridge. Pass the glass frontage on your left.',
    'At the timber Knowles Building sign turn right, beside the Glass Room.',
    ...bridgeProfile.slice(1,-1).map(([e,h])=>[e,32.397,h]));
  mark('kbEnquiries',93.47,grid.KBN.hall,g,'Knowles · lift entrances');
  path('kbLobby','kbEnquiries','walk',.915,
    'Go into the arcade beside the glass lobby.',
    'Pass the sliding entrance and follow the brick floor.');
  path('kbEnquiries','kbNorthG','walk',.721,
    'Use the sliding doors. Take the pair of lifts beside the notices.',
    'Follow the notices to the sliding glass doors.');
  path('kbEnquiries','kbLiftG','walk',.59,
    'Continue past the sliding doors. Turn left through the next pair of glass doors to the three lifts.',
    'Go past the enquiries counter. Turn right outside the glass doors.',
    [93.47,23.83,g],[94.35,grid.KB.hall,g],[100.115,grid.KB.hall,g]);
}

function liftStops(mark,link){
  const {levels,KB,KBN}=grid;
  for(const [id,bank,level] of [['kbNorth',KBN,'1'],['kbLift',KB,'2']]){
    mark(id+'G',bank.x,bank.hall,ground,'Knowles · G/F lifts');
    mark(id+level,bank.x,bank.hall,levels[level],'Knowles · '+level+'/F lift lobby');
    // The pair on 1/F has no onward corridor confirmed. Keep the
    // transfer landing inside the lobby and off the lift doors.
    link(id+'G',id+level,'lift','Take the lift to '+level+'/F.',
      'Take the lift to G/F.',['transfer',.65]);
  }
}

function podium(mark,path){
  const {podium,stairs:{x,low,high,landing}}=grid;
  const two=grid.levels['2'];
  mark('kbStepsDoor',x,-12.28,podium,'Knowles · garden entrance');
  mark('kbSteps',x,landing,two,'Knowles · 2/F stairs');
  path('gardenFork','kbStepsDoor','brick',.754,
    'Cross the landing to the recessed glass doors under the Knowles sign.',
    'Cross the brick landing towards Sun Yat-sen Steps.',
    [85.024,-15.97,podium],[x,-15.62,podium]);
  path('kbStepsDoor','kbSteps','stairs',.491,
    'Go through the glass doors and up the short flight. Turn right at the top.',
    'Take the short flight down to the glass doors onto Sun Yat-sen Steps.',
    [x,low,podium],[x,high,two]);
}

function theatre(mark,path){
  markDoors(mark,'KB');
  const [west,east]=teachingDoors.get('KB223');
  const y=11.23,z=grid.levels['2'];
  const [xw,xe]=[west,east].map(id=>teachingStops.get(id).point[0]);
  mark('kbCastingWest',xw,y,z,'Knowles · advising office');
  mark('kbCastingEast',xe,y,z,'Knowles · studio passage');
  path('kbLift2','kbCastingWest','walk',.533,
    'Go around the washrooms towards the advising office at 212.',
    'Follow the passage beside the washrooms back to the three lifts.',
    [100.72,22.31,z],[100.43,13.12,z],[99.838,y,z]);
  path('kbLift2','kbCastingEast','walk',.435,
    'Follow the corridor towards the studio. Continue past the washrooms.',
    'Go past the washrooms and turn towards the lifts.',
    [111.37,22.16,z],[111.72,12.92,z],[112.217,y,z]);
  path('kbCastingWest','kbCastingEast','walk',.519,
    'Take the short corridor past the casting lab.',
    'Pass the casting lab towards the advising office.');
  path('kbCastingEast',east,'walk',.468,
    'Pass 202. The pale wood doors are on your right.',
    'Continue along the corridor past 202 to the casting lab.');
  path('kbCastingWest',west,'walk',.477,
    'Follow the boards to the corner. Look left for the vertical plaque beside the double doors.',
    'Turn left at the plaque and follow the passage towards the advising office.');
  path('kbSteps',west,'walk',.481,
    'Go through the white double doors. The theatre is straight ahead beside the vertical plaque.',
    'Follow the short passage through the white doors to the stair landing.');
}

export function knowlesInside({mark,path,link}){
  liftStops(mark,link);
  lobby(mark,path);
  podium(mark,path);
  theatre(mark,path);
}

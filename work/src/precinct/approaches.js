import survey from './approaches.json';

// The directory, start picker and route steps use the same three endpoints.
export const roadside={
  a1Street:{name:'Pok Fu Lam Road · across from A1',point:survey.westCrossing.at(-1)},
  a1Overpass:{name:'Pok Fu Lam Road · footbridge stairs',point:survey.lbStairs.at(-1)},
  a1West:{name:'Pok Fu Lam Road · west of the footbridge',point:survey.westPath[0]}
};

// Both the rendered street and the route centreline use the same measured
// stations. The two separate footbridges from HKU Station are 27 m apart.
export function hakingWong({mark,path,link}){
  function leg(from,to,label,points,kind,width,out,back){
    mark(to,...points.at(-1),label);
    path(from,to,kind,width,out,back,...points.slice(1,-1));
  }
  mark('A1',...survey.fromA1[0],'Station A1 · G');
  link('A1','A2','station','Follow the station signs to Exit A2 on FB. The station interchange is skipped.',
    'Follow the station signs to A1 on G. The station interchange is skipped.',['transfer']);
  // Pok Fu Lam Road is a separate street start. Keep the two short
  // crossings distinct from the ramp on the south end of the station.
  leg('A1','a1Paving','Exit A1 · bottom of steps',survey.apron.slice(0,5),'stairs',.72,
    'Go down the four steps outside the lift bank.',
    'Go up the four steps to the lift bank.');
  leg('a1Paving','a1Curb','Exit A1 · pavement',survey.apron.slice(4),'walk',.652,
    'Follow the railing to the right, around the corner to the kerb.',
    'Follow the railing round to the steps outside A1.');
  leg('a1Curb','a1Island','Pedestrian refuge',survey.westCrossing.slice(0,7),'walk',.46,
    'Check for traffic, cross to the island and turn right along it.',
    'Follow the island to its far end. Check for traffic and cross towards A1.');
  leg('a1Island','a1Street',roadside.a1Street.name,survey.westCrossing.slice(6),'walk',.63,
    'Turn left. Check for vehicles before crossing the second driveway.',
    'Check for vehicles before crossing the driveway to the island.');
  leg('A1','a1L09','A1 · Lift L09',survey.fromA1,'walk',.78,
    'Facing the four lifts, turn right. Look for the separate glass lift with red stripes.',
    'Turn right as you leave L09 and walk along the lift bank.');
  mark('a1L2',...survey.hwBridge[0],'L2 · Haking Wong bridge');
  link('a1L09','a1L2','lift','Take L09 to L2. Leave through the doors opposite the ones you entered.',
    'Take L09 to G for Pok Fu Lam Road. Exit through the opposite doors.',['transfer']);
  mark('a1LB',...survey.lbBridge[0],'LB · Pok Fu Lam Road footbridge');
  link('a1L09','a1LB','lift','Take L09 to LB for the footbridge. Leave through the opposite doors.',
    'Take L09 down to G. Leave through the opposite doors for the pavement.',['transfer']);
  link('a1LB','a1L2','lift','Take L09 up one stop to L2. Turn around in the lift and leave through the same doors.',
    'Take L09 down to LB. Turn around in the lift and leave through the same doors.',['transfer']);
  leg('a1LB','lbElbow','Footbridge · west stairs',survey.lbBridge,'bridge',.731,
    'Turn right out of the lift, then right again onto the covered bridge. Continue straight to the stairs.',
    'Cross the covered bridge. Turn left at the end, then left again for the glass lift.');
  leg('lbElbow','a1Overpass',roadside.a1Overpass.name,survey.lbStairs,'stairs',.658,
    'Go down the three flights of stairs beside the road.',
    'Climb the three flights. At the top, continue straight towards HKU Station.');
  // The sidewalk rejoins A1 at the front steps and via the ramp at L09.
  // Route behind the circular seat, leaving its full radius clear.
  leg('a1Overpass','a1Map','Pok Fu Lam Road · map',survey.roadTurn,'walk',.723,
    'Leave the stairs behind you. Pass the campus map on your left.',
    'At the map, head towards the cream-tiled footbridge stairs.');
  leg('a1Map','a1West',roadside.a1West.name,survey.westPath.slice().reverse(),'walk',.631,
    'Keep the rail on your right and walk past the palms.',
    'Follow the pavement past the palms. Keep the road on your left.');
  leg('a1Map','a1Pier','A1 · footbridge columns',survey.westWalk.slice(0,11),'walk',.616,
    'Keep the road on your left. Pass between the two round columns under the footbridge.',
    'Pass between the two footbridge columns. Keep the road on your right towards the map.');
  path('a1Pier','a1Paving','walk',.636,
    'Follow the railing to the four steps outside A1.',
    'Follow the railing towards the footbridge columns.',...survey.westWalk.slice(11,-1));
  path('a1Pier','a1L09','slope',.662,
    'Bear right towards the ramp. Go up, then turn left to the glass doors of L09.',
    'With the glass lift behind you, turn left and take the ramp on the right down to the footbridge columns.',
    ...survey.a1Ramp.slice(1,-1));
  leg('a1L2','hwHall','Haking Wong · G/F hall',survey.hwBridge,'bridge',1.43,
    'Turn right out of the lift. Follow the covered bridge between the pink tiled walls.',
    'Cross the covered bridge to A1. Lift L09 is on your left.');
  leg('hwHall','hwTurnG','Haking Wong · G/F junction',survey.hwLobby,'brick',1.06,
    'Continue across the brick hall to the dark floor stripe.',
    'Cross the open hall towards the covered pedestrian bridge.');
  leg('hwTurnG','hwLabsG','Haking Wong · west corridor',survey.hwG13.slice(0,3),'walk',.71,
    'Follow the corridor towards the double doors for G13.',
    'Head back along the corridor to the open brick hall.');
  leg('hwLabsG','HWG13/G14','G13 · corridor',survey.hwG13.slice(2),'walk',.71,
    'Pass through the double doors. Look on your left for G13.',
    'With G13 behind you, turn right through the double doors.');
  leg('hwLabsG','hwFacultyG','Haking Wong · G/F academic lifts',survey.facultyG,'walk',.883,
    'Before the double doors, turn into the side passage. The pair of academic lifts is on the left.',
    'With the lift doors behind you, turn right towards the G13 corridor.');
  leg('hwTurnG','hwEastG','Haking Wong · Kadoorie link',survey.hwJunction,'brick',.76,
    'Follow the dark floor stripe towards the opening by the lifts.',
    'Follow the stripe into the brick hall. The bridge to A1 is on the right.');
  leg('hwEastG','hwLiftsG','Haking Wong · G/F public lifts',survey.hwLifts,'brick',.743,
    'Enter the public lift lobby beside the four steps.',
    'Leave the lift lobby. Turn right for Kadoorie or left for the A1 bridge.');
  link('hwLiftsG','HW','lift','Take a Haking Wong lift to 5/F for Upper University Street.',
    'Take a Haking Wong lift to G/F. Look for the Kadoorie link.',['transfer']);
  // The open hall on the 4/F restaurant side meets the existing foot
  // of the A2 stair. The public bank and inner pair face the same way.
  mark('hwLifts4',...survey.lowerLanding[0],'Haking Wong · 4/F public lifts');
  link('hwLiftsG','hwLifts4','lift','Take the public lift to 4/F for Lower University Street.',
    'Take the public lift to G/F for Kadoorie and the bridge to A1.',['transfer']);
  link('hwLifts4','HW','lift','Take the public lift to 5/F for Upper University Street.',
    'Take the public lift down one floor to 4/F for Union Restaurant.',['transfer']);
  leg('hwLifts4','hwWest4','4/F · end of the public lifts',survey.lowerLanding,'walk',.73,
    'Leave the lift and turn left. Pass the remaining lifts and follow the handrail around the corner.',
    'Go past the noticeboards. The four public lifts are on the right. Continue to the last one.');
  leg('hwWest4','hwCross4','4/F · Bank of China passage',survey.lowerSteps,'stairs',.698,
    'Go down two steps to the tiled passage near the Bank of China kiosk.',
    'Take the two steps up towards the public lifts.');
  path('hwCross4','hwDrive4','walk',.744,
    'Head outside towards the foot of the stairs to 5/F.',
    'Enter the tiled passage by the bank kiosk.',
    ...survey.driveTurn.slice(1,-1));
  leg('hwCross4','hwFaculty4','Haking Wong · 4/F academic lifts',survey.lowerReturn,'walk',.656,
    'Follow the passage towards daylight. Pass the inner lifts on your right.',
    'Follow the corridor towards the Bank of China kiosk.');
  path('hwFaculty4','hwFoot','walk',.586,
    'Go through the opening beside the stairs to Lower University Street.',
    'Enter the passage beside the stairs. Follow it past the two inner lifts.',
    ...survey.lowerMouth.slice(1,-1));
  leg('hwEastG','hwStepsG','Kadoorie link · steps',survey.kadoorieTurn,'walk',.789,
    'Head for the four steps between the brick pier and the lift lobby.',
    'Enter the brick hall. The lift lobby is on the left.');
  leg('hwStepsG','kadoorieRamp','Kadoorie link · canopy',survey.kadoorieSteps,'stairs',.882,
    'Go up the four steps to the covered walkway.',
    'Go down four steps into Haking Wong.');
  leg('kadoorieRamp','kadoorieDeck','Kadoorie · podium',survey.kadoorieLink,'slope',1.02,
    'Follow the railing uphill under the curved canopy until you reach the wide, open podium.',
    'Follow the curved canopy downhill to the four steps into Haking Wong.');
  leg('kadoorieDeck','KBSB','Kadoorie · podium lift lobby',survey.kadooriePodium,'walk',1.04,
    'Keep straight between the V-shaped columns. Look for two lifts on the left and one on the right.',
    'Head towards the curved bridge under the white ceiling panels. Bear right onto the bridge.');
}

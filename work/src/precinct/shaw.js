// The entrances branch off the through path. The diagram of Shaw Podium
// fixes their order. Door offsets were estimated using the stair and lift cores.
import levels from './levels.json';

export function scienceEntrance(legs){
  // Announce the court turn before reaching the junction. The three
  // lifts are on the right only after turning in from the brick arcade.
  const court=legs.findIndex(l=>l.to.id==='techCourt');
  if(court>=0&&legs[court+1]){
    const incoming=legs[court],next=legs[court+1].to.id;
    if(next==='techLow'){
      const side=incoming.from.id==='shawWest'?'left':'right';
      incoming.guide='At the pale paving, turn '+side+' towards the lifts.';
    }else if(incoming.from.id==='techLow'){
      const side=next==='shawWest'?'right':'left';
      incoming.guide='Turn left out of the lift. At the brick path, turn '+side+'.';
    }
  }
  // Visitors coming up the bridge face south. From the east the
  // museum is the first doorway on the left, before the teaching wing.
  for(const [i,leg] of legs.entries()){
    const from=legs[i-1]?.from.id;
    if(leg.to.id==='JL'){
      if(from==='turn')leg.guide='Bear right under the canopy to the glass doors below the silver letters.';
      if(from==='museumTurn')leg.guide='Keep left under the canopy for the science building doors.';
    }else if(leg.to.id==='SHGM'){
      if(from==='jamesCorner')leg.guide='Turn right at the globe for the museum entrance.';
      if(from==='huiCorner')leg.guide='Turn left at the globe for the museum entrance.';
    }
  }
  // At these two doors the last segment is a pivot of less than a metre.
  // Give the landmark on the approach, leaving through traffic alone.
  const approach=legs.at(-2),last=legs.at(-1);
  if(!approach)return;
  const from=approach.from.id;
  if(last.to.id==='HOC'){
    if(from==='museumTurn')approach.guide='Follow the covered passage to the paired glass doors on your left.';
    if(from==='techCourt')approach.guide='Pass the long windows. The paired glass doors are on your right where the canopy rises.';
  }
  if(last.to.id==='iw'){
    if(from==='libFork')approach.guide='Pass the stairs. Look for the red strip above the doors on your left.';
    if(from==='jamesCorner')approach.guide='Pass the planters. Look for the red strip above the doors on your right.';
    if(from==='bend')approach.guide='Follow the covered walk past the curved planters. Look for the red strip straight ahead.';
  }
}

export function shawPodium({mark,path,link}){
  const h=91.61;
  mark('iw',7.8,-37.2,h,'Innovation Wing One · G/F');
  mark('jamesCorner',8.05,-50.53,h,'Science buildings corner');
  mark('JL',4.49,-53.35,h,'James Hsioung Lee Science Building');
  mark('museumTurn',12.1,-50.57,h,'Museum globe');
  mark('SHGM',12.1,-52.35,h,'Stephen Hui Geological Museum');
  const [lobby,glass]=levels.shaw.huiDoors;
  // Face a clear pane, just off the central post, for a view of the lifts.
  const arrival=lobby+.36;
  mark('huiCorner',arrival,-51.128,h,'Hui Oi Chow arcade');
  mark('HOC',arrival,glass-2.28,h,'Hui Oi Chow · G/F');
  mark('shawWest',54.24,-51.115,h,'Shaw Podium · west');
  const {doors,tactile,stairs}=levels.shaw;
  const approach=doors+2.95;
  mark('shawSquare',65.92,-50.83,h,'Sun Yat-sen Steps · upper court');
  mark('shawArch',64.13,tactile,h,'Shaw Podium · campus map');
  mark('iwCourt',58.95,tactile,h,'Innovation Wing Two · front window');
  mark('iw2',58.95,approach+.36,h,'Innovation Wing Two · G/F');
  mark('rrsCorner',75.074,tactile,h,'Run Run Shaw lobby junction');
  mark('RRS',75.074,approach,h,'Run Run Shaw Building');
  mark('hsbc',100.2,tactile,h,'Shaw Podium · HSBC');
  mark('shawGarden',105.66,tactile,h,'Shaw Podium · garden exit');
  mark('pondStairs',...levels.shore[0],'Shaw Podium · garden steps');
  mark('rhtCorner',115.77,tactile,h,'Rayson Huang junction');
  mark('RHT',115.77,approach,h,'Rayson Huang · glass entrance');
  mark('rmsCorner',123.24,tactile,h,'Runme Shaw junction');
  mark('RMS',123.24,approach,h,'Runme Shaw Building');

  // Follow the changing width of the surveyed stairs. The walking
  // centre moves west well before the last wide landing.
  const base=levels.gardenSteps.at(-1)[2];
  const climb=[76.91,75.05,72.92,69.87,67.58,65.92].map((x,i)=>
    [x,stairs[i*2+1][2]-.86,base+(h-base)*(i+1)/6]);
  path('gardenUpper','shawSquare','stairs',.58,
    'Follow the wide steps up to the brick court in front of the Shaw Buildings.',
    'Go down the widening steps towards Knowles and Sun Yat-sen Place.',
    ...climb,[65.92,-44.18,h]);
  path('turn','iw','brick',.877,
    'Look for the glass entry below the thin red strip. The Innovation Wing sign is inside.',
    'Come out to Upper University Street.');
  path('turn','jamesCorner','brick',1.386,
    'Walk beside the Innovation Wing glass to James Hsioung Lee Science Building.',
    'Pass the planters towards Innovation Wing One.',[8.18,-44.17,h]);
  // The diagonal handrail narrows the last approach. A short
  // straight line into the doorway clears the steel return.
  path('jamesCorner','JL','brick',.382,
    'Take the glass entrance under the silver letters to the right of the museum.',
    'Follow the angled glass rail to the corner.');
  path('jamesCorner','museumTurn','brick',1.082,
    'Pass the globe under the covered walkway.',
    'Pass the museum on your left and follow the canopy to the corner.');
  path('museumTurn','SHGM','brick',.672,
    'Look for the museum doors next to the globe.',
    'Step out to the covered walkway.');
  path('museumTurn','huiCorner','brick',1.194,
    'Continue under cover towards Shaw Podium.',
    'Follow the passage to the museum globe on your left.',[15.37,-50.6,h]);
  path('huiCorner','HOC','brick',.86,
    'Look for two pairs of glass doors under the higher part of the canopy.',
    'Step out into the covered arcade.');
  techLandmark({mark,path,link},h);
  path('huiCorner','techCourt','brick',1.446,
    'Continue under the canopy to the paved court.',
    'Keep straight towards Hui Oi Chow.');
  path('techCourt','shawWest','brick',1.446,
    'Follow the brick arcade to the open court.',
    'Keep straight along the glass-roofed passage towards University Street.');
  path('shawWest','shawSquare','brick',1.063,
    'Cross the court to the opening under the Shaw Buildings sign.',
    'Take the narrow passage beside Hui Oi Chow.');
  path('shawSquare','shawArch','brick',1.048,
    'Walk under the Shaw Buildings sign to the tactile strip.',
    'Walk out through the wide opening into the brick court.');
  path('shawArch','iwCourt','brick',1.12,
    'Follow the glass frontage towards Innovation Wing Two.',
    'Follow the glass frontage towards the patio opening.');
  path('iwCourt','iw2','brick',.883,
    'Look for the angled doors beside the printed glass wall.',
    'Leave the wing onto Shaw Podium.');
  path('shawArch','rrsCorner','brick',1.32,
    'Keep the garden on your left to the Run Run Shaw lobby.',
    'Follow the tactile strip to the campus map.');
  path('rrsCorner','RRS','brick',.983,
    'Turn towards the Run Run Shaw Building sign above the entrance.',
    'Leave the lobby for the covered podium.');
  path('rrsCorner','hsbc','brick',1.75,
    'Walk past the noticeboards to HSBC.',
    'Pass the noticeboards towards Run Run Shaw Building.');
  path('hsbc','shawGarden','brick',1.29,
    'Pass the cash machines to the opening by the garden.',
    'Follow the podium past the HSBC cash machines.');
  path('shawGarden','pondStairs','brick',.774,
    'Head outside past the pillar towards the stone benches.',
    'Walk in past the pillar and rejoin the covered walkway.',
    [105.66,-54.142,h],[108.10,-52.789,h]);
  path('shawGarden','rhtCorner','brick',1.141,
    'Stay on the podium to the Rayson Huang Theatre sign opposite the kiosk.',
    'Stay under cover towards the garden steps and HSBC.');
  path('rhtCorner','RHT','brick',.937,
    'Face the glass doors under the Rayson Huang Theatre sign.',
    'Step out onto Shaw Podium.');
  path('rhtCorner','rmsCorner','brick',1.685,
    'Continue a few metres past the theatre to Runme Shaw Building.',
    'Follow the arcade to the Rayson Huang Theatre sign.');
  path('rmsCorner','RMS','brick',1.035,
    'Turn to the entrance marked Runme Shaw Building.',
    'Step out towards the open side of the podium.');
  const shore=levels.shore;
  mark('bank',...shore[9],'Garden steps · lower landing');
  path('pondStairs','bank','stairs',.538,
    'Go down the steps beside the stone table. Turn right at the landing and continue down.',
    'Climb the stairs. Turn left at the landing for Shaw Podium by the theatre.',
    ...shore.slice(1,9));
  path('bank','pondEast','slope',.595,
    'Continue to the fork in the garden path.',
    'Follow the path to the foot of the garden steps.');
  path('pondEast','LILY','slope',.65,
    'Follow the path around the east end of the larger pool.',
    'Follow the bank round to the garden steps.',
    ...shore.slice(11));
}

// HKU IDS, 00:38–01:00. Stay on the signed arcade on approach. The
// west opening in Shaw is visible, but its current through access beyond
// the glazing is uncertain. One stop serves the three adjacent lifts.
function techLandmark({mark,path,link},ground){
  const upper=114.10;
  mark('techCourt',33.23,-51.124,ground,'Tech Landmark lift court');
  mark('techLow',31.89,-66.04,ground,'Upper University Street · lifts');
  mark('techHigh',31.89,-66.04,upper,'Tech Landmark footbridge · lifts');
  mark('techLanding',37.54,-115.88,upper,'Tech Landmark III · end of footbridge');
  // Stand far enough back to see the full entrance, including both sets
  // of handles. The landing ends at the shared threshold.
  mark('TL3',45.29,-121.362,upper,'Tech Landmark III · G/F');
  path('techCourt','techLow','walk',.986,
    'The lifts are on your right, opposite the planters.',
    'Leave the lifts to the left. Walk past the silver screen to the brick passage.',
    [33.23,-62.76,ground],[33.23,-66.04,ground]);
  link('techLow','techHigh','lift',
    'Take a lift up to the footbridge.',
    'Take a lift down to Upper University Street.',['transfer']);
  path('techHigh','techLanding','walk',.988,
    'Turn right as you leave the lift and cross the covered footbridge.',
    'Cross the footbridge to the lifts on the left.',
    [32.99,-66.04,upper],[32.92,-72.19,upper],[39.11,-109.42,upper]);
  path('techLanding','TL3','walk',.763,
    'Turn left under the canopy. The glass doors are ahead.',
    'Turn right at the edge of the canopy towards the footbridge.',
    [39.73,-119.47,upper]);
}

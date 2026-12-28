// Local offsets from HK1980 grid (832000,816000), in metres east, north, up.
// Anchor placement follows the Lands Department 3D paths and station openings,
// with connections reconstructed from HKU's published maps and photo guides.
// Z is adjusted to the rendered walking deck. This is a preview, not surveyed routing.
import {grid,libraryArea,upperStreet,westCampus} from './precinct/routes.js';
export function mainCampus(n){
  const {at,link}=n;
  upperStreet(n);
  at('B2',-31.5,308,7.62,'Station B2 · Hill Road');
  at('queensRoad',-15,346.9,6.02,'Queen’s Road West');
  at('desVoeux',1.1,427.66,3.94,'Des Voeux Road West');
  at('crossing',15.41,424.21,3.8,'Des Voeux Road crossing');
  at('PP',23.95,421.93,3.83,'Pacific Plaza · street approach');
  at('HKP',48.1,436.84,3.62,'Hong Kong Plaza · street approach');
  link('A2','B2','station','Follow the station signs for Exit B2 on Hill Road. The underground transfer is omitted.','Follow the station signs for A2. The underground transfer is omitted.',['transfer']);
  link('B2','queensRoad','walk','Walk downhill along Hill Road to Queen’s Road West.','Turn onto Hill Road and follow signs to HKU Station B2.',['city'],[-30,311.7,7.51],[-24.5,317.7,7.147],[-27.4,320,6.6],[-26.7,324.6,6.5],[-20.8,348.2,6.04]);
  link('queensRoad','desVoeux','walk','Use the Queen’s Road West crossing, then continue down Hill Road.','Go up Hill Road and cross Queen’s Road West at the crossing.',['city'],[-12.2,358.8,5.77],[-14.6,359.4,5.84],[-10.2,378.6,5.34],[-3.7,407.5,4.24]);
  link('desVoeux','crossing','walk','Turn right along Des Voeux Road West.','Turn left at Hill Road.',['city']);
  link('crossing','PP','walk','Stay on this side of the road. Look for Pacific Plaza at 418.','Walk to the pedestrian crossing towards Hill Road.',['city']);
  link('crossing','HKP','walk','Use the marked crossings and traffic island to reach Hong Kong Plaza on the opposite side.','Use the crossings and traffic island towards Pacific Plaza.',['city'],[16,426.5,3.77],[18.8,434.8,3.72],[30.4,434.6,3.7],[32.4,440.9,3.68]);
  westCampus(n);

  libraryArea(n);

  // The museum asks gallery visitors to use Fung Ping Shan on Bonham Road.
  // For classes the connection from Swire is on 3/F, on the opposite side.
  at('ttGate',...grid(173.24,92.68,50.28),'Bonham Road · gate 94');
  at('ttSteps',...grid(165.34,83.37,56.35),'Fung Ping Shan · stair landing');
  at('TT',...grid(161.56,78.39,56.35),'T.T. Tsui galleries via Fung Ping Shan');
  at('swireCorner',368.29,69.4,71.624,'Swire connection');
  at('swireRamp',374.48,69.132,71.339,'Swire ramp');
  // The Swire podium continues under the entrance canopy without a step.
  const podium=69.723;
  at('swire',407.2,88.76,podium,'Swire Building passage');
  at('swireCourt',414.9,90.1,podium,'Fong Shu Chuen · entrance court');
  at('ttUpper',407.04,104.14,podium,'T.T. Tsui · 3/F entrance');
  link('EAST','ttGate','walk',
    'Facing the white East Gate, go left along Bonham Road to gate 94.',
    'Keep the stone wall on your left as you head for the white East Gate arch.',
    ['site',.521],grid(149.2,82.65,49.71),grid(153.6,82.791,49.71),
    grid(159.29,83.5,50.046),grid(162.6,84.5,50.11),grid(166.8,87.332,50.167),grid(170.06,89.711,50.191),
    grid(171.801,91.594,50.248),grid(172.713,92.473,50.268));
  link('ttGate','ttSteps','stairs',
    'Turn right, then follow the white stone rail up the museum steps.',
    'Descend the museum steps to Bonham Road beside gate 94.',
    ['site',.602],grid(173.85,89.85,51.96),grid(172.28,88.12,52.32),
    grid(169.28,86.068,54.334),grid(168.34,85.423,54.334));
  link('ttSteps','TT','walk',
    'At the top, turn towards the Fung Ping Shan doors. Enter here for T.T. Tsui exhibitions.',
    'From the museum doors turn right to the staircase down to Bonham Road.',
    ['site',.607],grid(163.456,80.34,56.35));
  link('eastUpper','swireCorner','walk','Follow the campus road to the K.K. Leung and Swire junction.','Follow the lower access road towards East Gate.',[]);
  link('swireCorner','kkLow','walk','Use the marked crossing to the K.K. Leung drop-off.','Use the University Drive crossing towards Swire.',['site',.569],grid(166.106,46.433,71.49));
  // The west ramp is the upper concrete skin, not the face below it.
  // Beyond E401.87 the level podium extends all the way to the tower.
  // Only the short neck between the drive and the ramp is this narrow.
  link('swireCorner','swireRamp','walk',
    'Pass the end of the wall to reach the Swire ramp.',
    'Keep by the wall towards the K.K. Leung crossing.',
    ['site',.39],[370.2,68.685,71.614],[370.344,68.648,71.614],
    [371.71,68.42,71.502],[373.06,68.44,71.424]);
  link('swireRamp','swire','bridge',
    'Follow the ramp down and turn left along the podium towards Swire.',
    'Follow the podium around to the ramp up towards K.K. Leung LG2.',
    ['site',.75],[389.82,70.89,70.45],[401.87,74.11,69.743],
    [402.1,74.172,podium],[410.77,76.49,podium]);
  link('swire','swireCourt','walk',
    'Go to the silver Fong Shu Chuen Amenities Centre canopy beside the tall planting.',
    'Cross the forecourt towards the passage by T.T. Tsui.',
    ['site',.84],[411.986,89.045,podium]);
  link('swire','ttUpper','bridge',
    'Continue past Swire and follow the podium to the glass doors of T.T. Tsui on 3/F.',
    'Leave by the 3/F doors and follow the podium towards Swire and K.K. Leung.',
    ['site',.64],[405.16,95.76,podium],[405.12,101.40,podium]);
}

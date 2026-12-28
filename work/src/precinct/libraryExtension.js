import floors from '../inside/plans.json';
import survey from './lePaths.json' with {type:'json'};
export const extensionLift=survey.lift;

const fraction=(v,a,b)=>Math.min(1,Math.max(0,(v-a)/(b-a)));
export function foyerHeight(e,n){
  const {slope,treads,east,rise}=survey.foyer;
  if(e>east||n<35.97)return 0;
  return rise*Math.min(fraction(e,...slope),fraction(n,treads[1],treads[0]));
}

// Walk to the same spot as the cutaway, where both jambs are in view.
// The 2011 plans run west across the sheet and north down the page.
export const extensionStops=new Map();
export const extensionDoor=(code,index)=>index?'leDoor-'+code+'-'+(index+1):code;
for(const plan of floors.filter(p=>p.b==='LE')){
  const [e,n]=plan.gridOrigin;
  for(const room of plan.rooms){
    const [code]=room.codes;
    room.doors.forEach(({stop,at,label},index)=>{
      const x=e-stop[0],y=n+stop[1];
      const point=[x,y,plan.streetHeight+(plan.key==='LG1'?foyerHeight(x,y):0)];
      const face=[at[0]-stop[0],stop[1]-at[1]];
      extensionStops.set(extensionDoor(code,index),{code,index,point,face,label,pitch:room.arrivalPitch});
    });
  }
}

export function extensionArrival(id){
  const stop=extensionStops.get(id);
  if(!stop)return;
  const {code,index}=stop;
  switch(code){
    case 'LE1':return index?'Look for the two doors on the raised landing at the far end of the green glass.':
      'The first pair beside the green Hui Pun Hing sign is LE1.';
    case 'LE2':return index?'Look beside the lime green 2, across from the wooden seats.':
      'Look for the recessed doors at the LE1 end of the bench.';
    case 'LE3':return index?'Use the LE3 doors nearest the New Wing lift.':
      'LE3 is beside the noticeboard, across from the stairs down to LG2.';
    case 'LE4':return 'The LE4 doors are at the '+(index?'LE5':'LE3')+' end of the long locker bank.';
    case 'LE5':return index?'Look for the last pair of doors past the lockers.':'Use the LE5 doors beside LE4.';
    case 'LE9':return index?'Look for the single door set across the corner.':'Look for the double doors around the corner from the single entrance.';
    default:return 'Look in the recess for '+code+'. Check the number on the door.';
  }
}

export function libraryExtension({mark,path}){
  const {eastStairs,westStairs,foyer}=survey;
  const upper=eastStairs[0][2],lower=eastStairs.at(-1)[2];
  for(const [id,{code,point,label}] of extensionStops)mark(id,...point,code+(label?' · '+label:''));
  function passage(a,b,out,back,...via){
    path(a,b,'walk',.453,out,back,...via);
  }
  function stairs(top,bottom,line,down,up,by){
    mark(top,...line[0],by+' stairs · LG1');
    mark(bottom,...line.at(-1),by+' stairs · LG2');
    path(top,bottom,'stairs',.513,down,up,...line.slice(1,-1));
  }
  // The bridge meets the gallery at a T. A through trip passes the
  // junction without turning towards the bridge then doubling back.
  mark('leJunction',38.79,41.604,upper,'Library Extension · bridge junction');
  path('leTurn','leJunction','walk',1.024,
    'Follow the arcade towards the vending machines.',
    'Pass the vending machines and follow the arcade round to the foot of the stairs.',
    [27.24,39.27,upper],[27.92,40.28,upper],[29.18,40.61,upper],
    [35.74,40.59,upper],[37.31,41.04,upper]);
  path('leJunction','leLow','walk',1.044,
    'Head towards the covered bridge.','Continue to the junction by the vending machines.');
  mark('leOak',41.681,41.794,upper,'LE2 · timber seats');
  mark('leBench',51.26,41.794,upper,'LE2 · bench');
  mark('leHall',58.103,41.794,upper,'Hui Pun Hing foyer');
  mark('leLanding',70.138,42.236,upper,'LE1 · three steps');
  passage('leJunction','leOak','Head for the wooden seats by LE2.','Follow the bridge signs past LE2.');
  passage('leOak','leBench','Walk past the wooden seats.','Pass the wooden seats towards the bridge.');
  passage('leOak',extensionDoor('LE2',1),
    'Turn in between the machines and the seats. Look for the lime green 2.',
    'Go past the vending machines towards the bridge.',
    [42.002,40.371,upper],[42.084,38.668,upper],[42.348,38.145,upper],[42.88,37.894,upper]);
  passage(extensionDoor('LE2',1),'LE2','Follow the bench to the other LE2 doors.',
    'Follow the bench to the lime green 2.',[47.097,37.835,upper],[49.984,37.807,upper]);
  passage('leBench','LE2','Go to the doors at the far end of the bench.','Walk out to the open arcade.');
  passage('leBench','leHall','Continue to the green Hui Pun Hing sign.','Walk towards LE2 and the wooden seats.');
  passage('LE2','LE1','Follow the wall to Hui Pun Hing Lecture Hall.','Follow the wall towards the wooden seats.');
  passage('leHall','LE1','Turn towards the first pair of doors by the sign.','Walk out to the open arcade.');
  passage('leHall','leLanding','Pass the pots in front of the green glass.','Pass the green glass towards LE2.');
  const raised=extensionDoor('LE1',1);
  path('leLanding',raised,'stairs',.446,'Climb the three shallow steps to LE1.',
    'Take the three shallow steps down into the foyer.',
    [70.138,foyer.treads[1],upper],[70.138,foyer.treads[0],upper+foyer.rise]);
  path('LE1',raised,'slope',.413,'Follow the sloping floor along the green glass.',
    'Follow the sloping floor down along the green glass.',
    [59.683,39.114,upper],[foyer.slope[0],38.785,upper],[foyer.slope[1],38.785,upper+foyer.rise]);
  stairs('leEast','leEastBelow',eastStairs,
    'Take the stairs beside LE1 down to LG2. Turn around on the middle landing.',
    'Climb both flights to LE1, turning back at the middle landing.','LE1');
  passage('leLanding','leEast','Go past the three steps to the stairs down to LG2.',
    'Go towards the green glass of Hui Pun Hing Lecture Hall.',[70.157,43.065,upper],[70.922,43.612,upper],[71.71,43.811,upper]);

  // The other side of the G/F stair connects the through lift to LE3
  // directly. Its exit is south of the foot of the stairs.
  const nearLift=extensionDoor('LE3',1);
  mark('leBoard',27.09,31.934,upper,'LG1 · LE3 noticeboard');
  path('leLowerLift',nearLift,'walk',.618,
    'Leave the lift and follow the passage beside the stairs to LE3.',
    'Follow the passage beside the stairs to the New Wing lift.',
    [36.61,31.625,upper],[34.28,31.992,upper]);
  passage(nearLift,'leBoard','Walk along LE3 to the opening by the stairs.',
    'Follow the LE3 wall towards the New Wing lift.');
  passage('leTurn','leBoard','Head towards the wall of LE3.','Go to the foot of the G/F stairs.');
  passage('leBoard','LE3','Walk past the noticeboard to the green 3.','Pass the noticeboard towards the G/F stairs.');
  passage('LE3','LE4','Pass the divider to LE4.','Pass the divider to LE3.');
  const far4=extensionDoor('LE4',1),far5=extensionDoor('LE5',1);
  passage('LE4',far4,'Follow the long locker bank towards LE5.','Follow the long locker bank to the green 4.');
  passage(far4,'LE5','Continue past the divider to LE5.','Walk past the divider to LE4.');
  passage('LE5',far5,'Follow the lockers to the last pair of doors.','Follow the lockers to the green 5.');
  stairs('leWest','leWestBelow',westStairs,
    'Take the LE3 stairs down two flights to LG2. Turn left at the LG2 opening.',
    'Take the two straight flights up to LE3 on LG1.','LE3');
  passage('leTurn','leWest','Head across to the stairs opposite LE3.','Cross to the G/F stairs.',
    [25.94,34.716,upper],[23.682,33.636,upper]);
  passage('leWest','LE3','Head across to the doors beside the noticeboard.',
    'Walk towards the stairs opposite the noticeboard.',[22.671,32.681,upper]);
  // Both landings lead into the same open gallery. The crossing at the
  // west stair is between the flight just taken and the next one down.
  mark('leCross',12.088,30.81,lower,'LG2 · crossing by LE9');
  mark('leBend',28.637,43.477,lower,'LG2 · bend by LE8');
  // Stay on the Library side. LG3 has a separate crossing further
  // up University Drive. Neither stair lands on the Main Building path.
  const {eastDrive,westDrive}=survey;
  mark('leEastTurn',...eastDrive[0],'LG2 · stairs to University Drive');
  mark('leDrop',...eastDrive.at(-1),'Library Extension · east stairs on University Drive');
  mark('leWestFoot',...westDrive.at(-1),'Library Extension · west stairs on University Drive');
  // Cue a turn at the actual landing. A single 42 m instruction
  // would describe the first turn long after the walker makes it.
  const {frontage}=survey;
  mark('leRail',...frontage[5],'LG3 · raised footway');
  mark('leEastMid',...eastDrive[5],'East stair · landing');
  mark('leWestMid',...westDrive[10],'West stair · turn');
  mark('leCanopy',...westDrive[17],'West stair · wide steps');
  path('leWestFoot','leRail','stairs',.485,
    'Take the two flights beside the black rail. Stay on the Library side.',
    'Go down both flights to the west stairs.',...frontage.slice(0,5));
  path('leRail','leDrop','slope',.485,
    'Follow the slope down and stay by the Library wall to the east stairs.',
    'Follow the Library wall to the black railing. Go up the slope.',...frontage.slice(6));
  path('leEastTurn','leEastMid','stairs',.475,
    'Go down one flight. Turn left on the landing.',
    'Climb the next flight for LE6–8 on LG2.',...eastDrive.slice(1,5));
  path('leEastMid','leDrop','stairs',.475,
    'Turn left down the wider stairs to University Drive.',
    'Climb the wide flight. Turn right across the landing.',...eastDrive.slice(6,-1));
  path('leWestBelow','leWestMid','stairs',.465,
    'Go down both flights and turn right around the low wall.',
    'Double back around the low wall. Go up both flights to LG2.',...westDrive.slice(1,10));
  path('leWestMid','leCanopy','stairs',.465,
    'Go down the outdoor steps and continue to the canopy.',
    'Turn right along the open landing. Climb the flight by the low wall.',...westDrive.slice(11,17));
  path('leCanopy','leWestFoot','stairs',.465,
    'Turn left down the wide steps to University Drive.',
    'Go up the wide steps under the canopy.',...westDrive.slice(18,-1));
  passage('leEastBelow','leEastTurn','Turn left along the gallery past the stairs to University Drive.',
    'Go to the end of the gallery for the stairs up to LE1.');
  passage('leEastTurn','LE6','Follow the gallery to the recessed doors of LE6.',
    'Go along the gallery to the stairs.');
  passage('LE6','LE7','Pass the grille to the next recess.','Pass the grille to the next recess.');
  passage('LE7','LE8','Continue along the parapet to LE8.','Follow the parapet towards LE7.');
  passage('LE8','leBend','Follow the parapet to the corner.','Follow the gallery. LE8 is the first recess.');
  passage('leBend','leCross','Turn left at the corner. Follow the passage round to the stairs opposite LE9.',
    'Walk away from LE9. Follow the passage around the corner to the open gallery.',
    [27.952,42.98,lower],[27.91,41.84,lower],[27.96,35.538,lower],
    [27.397,34.752,lower],[26.56,34.476,lower],[24.427,34.476,lower],
    [23.343,33.919,lower],[22.801,31.583,lower],[21.726,30.887,lower]);
  passage('leWestBelow','leCross','Leave the stairwell here. Turn towards LE9.',
    'Turn into the stairwell opposite LE9.');
  const corner=extensionDoor('LE9',1);
  passage('leCross',corner,'Follow the wall of LE9 to the door across the corner.',
    'Follow the wall of LE9 towards the stairs.');
  passage(corner,'LE9','Turn the corner and follow the side wall to the double doors.',
    'Follow the wall to the corner door.',[.091,29.36,lower]);
}

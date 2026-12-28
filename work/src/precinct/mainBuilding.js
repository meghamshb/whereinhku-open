import {turnCue} from './turn.js';
import walk from './mbPaths.json';
import rows from './mbRooms.json';

// The primary stop keeps the room code for existing links and lookups.
// An explicitly selected entrance has its own point on the same gallery.
export const mainStops=new Map();
const galleryNodes=new Set();
export function mainDoor(code,index){
  return index?'mbDoor-'+code+'-'+(index+1):code;
}

for(const [row,r] of Object.entries(rows)){
  function stop(code,along,index){
    const [e,n]='NS'.includes(r.face)?[along,r.aisle]:[r.aisle,along];
    mainStops.set(mainDoor(code,index),{code,index,row,along,point:[e,n,r.z],face:r.face});
  }
  for(const [code,doors] of Object.entries(r.rooms))
    doors.forEach(([along],index)=>stop(code,along,index));
  for(const [code,along] of Object.entries(r.corridor||{}))stop(code,along);
}

// Keep the mapped stop opposite the opening. End the guided walk a
// stride or two earlier so the doorway and the adjoining bays are visible.
// The stair landings and rooms with a separate nameplate have their own view.
export function galleryArrival(trip,normal){
  const stop=mainStops.get(trip.end.id);
  if(!stop||!normal||
     ['LYH','MBG07','MB218','MB100'].includes(stop.code))return;
  const leg=trip.legs.at(-1);
  if(leg.kind!=='walk'||leg.transfer)return;
  const stopShort=Math.min(1.854,leg.metres-.58);
  if(stopShort<.48)return;
  const [x,h,z]=trip.position(trip.total-stopShort).xyz;
  const [a,y,b]=trip.end.xyz;
  if(Math.abs(h-y)>.01)return;
  const {wall,aisle}=rows[stop.row],depth=Math.abs(wall-aisle);
  return {stopShort,endFace:[x-a+normal[0]*depth,z-b+normal[1]*depth],
    aimAt:stop.row==='former239'?.102:-.034,turnIn:Math.min(leg.metres-stopShort,2.875)};
}

// All three changes meet the same raised landing. Use the actual
// pitch lines so a route opened from a floor plan also climbs the steps.
const rise=(x,[a],[b])=>Math.min(1,Math.max(0,(x-a)/(b-a)));
export const galleryRise=rows.back1.z-rows.front1.z;
export function rearHeight(e,n){
  if(n>79.273)return 0;
  if(n<68.78&&e>48)return galleryRise*rise(e,walk.rearRamp[5],walk.rearRamp[6]);
  return galleryRise*Math.min(rise(e,walk.westRise[1],walk.westRise[2]),
    rise(e,walk.eastRise[1],walk.eastRise[2]));
}

// Keep every turn and junction. Passing a room between two gallery
// segments should give just the instruction for the next decision.
export function galleryLegs(route){
  const legs=[];
  for(const edge of route){
    const last=legs.at(-1);
    if(last&&mainStops.has(last.to.id)&&last.to.out.length===2&&
        last.kind==='walk'&&edge.kind==='walk'&&!last.transfer&&!edge.transfer){
      legs[legs.length-1]={...last,to:edge.to,guide:edge.guide,
        metres:last.metres+edge.metres,cost:last.cost+edge.cost,
        points:[...last.points,...edge.points.slice(1)]};
    }else legs.push(edge);
  }
  // The upper west corner has doors on both sides of the junction.
  // Derive turns from the approach, leaving shared graph edges untouched.
  for(let i=1;i<legs.length;i++){
    const leg=legs[i],prev=legs[i-1];
    if(leg.kind!=='walk'||!galleryNodes.has(leg.from.id)||!galleryNodes.has(leg.to.id))continue;
    // The balcony link has its own signed instructions at room 109.
    if([prev.from.id,leg.from.id,leg.to.id].includes('mbOuter'))continue;
    const guide=turnCue(prev,leg);
    if(guide)legs[i]={...leg,guide};
  }
  return legs;
}

// East Gate's escalators lead up to Knowles. The footway around the bend
// runs UNDER University Drive and climbs to the building on the other side.
export function mainBuilding({mark,path,link}){
  const section=(a,b,line,kind,width,out,back,label)=>{
    if(label)mark(b,...line.at(-1),label);
    path(a,b,kind,width,out,back,...line.slice(1,-1));
  };
  section('EAST','mbHedge',walk.gate,'walk',.57,
    'With the East Gate stairs behind you, turn left. Check both ways and cross to the hedge.',
    'Check for traffic and cross towards the white arch of East Gate.','University Drive · lower crossing');
  section('mbHedge','mbUnderpass',walk.bend,'slope',.566,
    'Follow the narrow pavement uphill with the hedge on your right. Stop at the crossing under the flyover.',
    'Follow the green posts downhill. Stay on the pavement as it bends left towards East Gate.',
    'University Drive · under the flyover');
  section('mbUnderpass','mbApron',walk.zebra,'slope',.556,
    'Check for traffic, cross the white stripes and turn right. Follow the stone wall up to the steps.',
    'Follow the wall downhill. Check for traffic and cross at the white stripes under the flyover.',
    'Main Building · foot of the steps');
  section('mbApron','mbFork',walk.fan,'stairs',.642,
    'Climb the two short flights beside the handrail. The longer stairs on your left lead to the East Wing.',
    'Descend both short flights beside the rail and follow the pavement round the wall.',
    'Main Building · east steps');
  section('mbFork','mbFront',walk.eastPlaza,'walk',.78,
    'Pass the side door and follow the brick paving around the corner to the clock tower.',
    'Facing the dome, turn right along the brick paving. Follow the building round the corner to the steps.',
    'Main Building · front G/F');

  // A1 is on the low side of campus. Stay outside the parking bays,
  // then join the shared apron above them at the west drop-off.
  section('a1Street','mbKiosk',walk.promenade.slice(0,15),'slope',.651,
    'Follow the brick pavement uphill. Keep the small brick kiosk on your right.',
    'Pass the brick kiosk on your left. Follow the pavement down to the crossing.',
    'University Drive · brick kiosk');
  section('mbKiosk','mbBend',walk.promenade.slice(14,25),'slope',.708,
    'Keep the parked cars on your right. Follow the pavement uphill to the last bay.',
    'Follow the pavement downhill with the parking bays on your left.',
    'University Drive · end of the bays');
  section('mbBend','mbDrive',walk.promenade.slice(24,28),'walk',.608,
    'Bend right along the wall above the last bay. Stop at the driveway.',
    'Follow the wall round to the left above the parking bays.',
    'University Drive · west driveway');
  section('mbDrive','mbWest',walk.promenade.slice(27),'walk',.649,
    'Check for vehicles at the drop-off. Continue round to the left of the circular planter.',
    'Keep the circular planter on your left. Check for vehicles before joining the pavement.',
    'Main Building · west drop-off');
  section('mbWest','mbFront',walk.westPlaza,'walk',.827,
    'Stay on the brick forecourt to the clock tower. The arched entrance is on your right.',
    'Facing the dome, turn left and follow the brick paving to the west drop-off.');

  for(const [id,{code,index,point,row}] of mainStops){
    const name=code==='LYH'?'Loke Yew Hall':code==='MB239A'?'MB239A · west corridor':code;
    const label=index?' · Door '+(index+1):'';
    mark(id,...point,name+label+' · '+rows[row].floor+'/F');
  }
  // Add the door stops along each axis. Junctions lie in the same grid.
  // A stop in the open corridor stays accessible from both directions.
  const aisle=(key,name,stations)=>{
    const row=rows[key],eastWest='NS'.includes(row.face);
    const ends=stations.map(([id,along,cue,label])=>{
      if(label){
        const [x,y]=eastWest?[along,row.aisle]:[row.aisle,along];
        mark(id,x,y,row.z,label);
      }
      return [id,along,cue];
    });
    for(const [id,d] of mainStops)if(d.row===key)ends.push([id,d.along]);
    for(const [id] of ends)galleryNodes.add(id);
    ends.sort((a,b)=>a[1]-b[1]);
    // The plan uses easting and northing. Facing east puts north on
    // the left, while facing north puts west on the left.
    const leftOnIncrease=eastWest?row.wall>row.aisle:row.wall<row.aisle;
    function towards([id,,cue],increasing){
      if(cue)return cue;
      const side=increasing===leftOnIncrease?'left':'right';
      return 'Follow the '+name+' to '+mainStops.get(id).code+' on your '+side+'.';
    }
    for(let i=1;i<ends.length;i++){
      const a=ends[i-1],b=ends[i];
      path(a[0],b[0],'walk',.963,towards(b,true),towards(a,false));
    }
  };
  for(const s of ['east','west']){
    const east=s==='east',side=east?'E':'W',title=east?'East Wing':'West Wing';
    const start=east?'mbFork':'mbWest',entry='mbEntry'+side,cross='mbCross'+side;
    const rear='mbRear'+side;
    const low='mbLow'+side,high='mbHigh'+side,stair='mbStair'+side,top='mbUpper'+side;
    const door=walk[s+'Entrance'],a=walk[s+'Side'];
    section(start,entry,a,'stairs',1.124,
      'Climb the steps beside the '+title+'. Continue up the next two flights to the columns.',
      'Go down all three flights alongside the building to the '+(east?'corner beside the short steps.':'west driveway.'),
      title+' · side entrance');
    section(entry,cross,door,'walk',.705,
      'Go through the tall timber doors and follow the green tiles past the lockers.',
      'Turn into the passage opposite the court. Go past the lockers and out through the timber doors.',
      title+' · 1/F crossing');
    section(entry,rear,walk[s+'Return'],'walk',.783,
      'Follow the outside path round to the back of the building. Stay below the road.',
      'Keep to the lower path. Round the corner and continue to the columns.',title+' · rear path');
    section(rear,low,walk[s+'Rear'],'slope',.584,
      'Enter through the rear doors at the end of the gallery.',
      'Go outside through the rear doors. Keep to the path below the road.',title+' · rear doors');
    const corner=walk[s+'Corner'];
    mark(stair,...corner[0],title+' · 1/F stairs');
    mark(top,...corner.at(-1),title+' · 2/F stairs');
    section(stair,top,corner,'stairs',.516,
      'Climb the '+title+' stairs. Turn back at the landing and continue to 2/F.',
      'Descend the '+title+' stairs. Turn back at the landing and continue to 1/F.');
    section(low,east?'MB124':'MB135',walk[s+'Rise'],'stairs',.901,
      'Go up the eight steps towards the small classrooms and rear lift.',
      'Go down the eight steps to the '+title+'.');
    const wing=title+' gallery';
    const front='Continue along the '+title+' to the front gallery.';
    aisle(s+'1',wing,[
      [low,rows.back1.aisle,'Stay on 1/F. Continue to the rear doors beside the eight steps.'],
      [stair,corner[0][1],'Walk to the foot of the '+title+' stairs to 2/F.'],
      [cross,door.at(-1)[1],'Follow the '+wing+' to the side entrance passage.'],
      ['mbNorth'+side,rows.front1.aisle,front,title+' · front gallery']
    ]);
    aisle(s+'2',wing,[
      [high,rows.back2.aisle,'Follow the '+wing+' to the rear corner.',title+' · rear gallery'],
      [top,corner.at(-1)[1],'Stay on 2/F until you reach the '+title+' stairs.'],
      ...(!east?[['MB239A',mainStops.get('MB239A').along,
        'Follow the west corridor to the former 239 suite. Check the room signs.']]:[]),
      ['mbNorth'+side+'2',rows.front2.aisle,front,title+' · front gallery 2/F']
    ]);
  }
  section('mbRearW','mbRearE',walk.southWalk,'walk',.394,
    'Walk below the road. Pass under the Library bridge to the east rear doors.',
    'Walk below the road. Pass under the Library bridge to the west rear doors.');
  section('mbLowE','mbRampTop',walk.rearRamp.slice(0,7),'slope',.396,
    'Take the rear ramp up beside the gallery.', 'Follow the covered ramp down to the East Wing.',
    'Main Building · rear ramp');
  section('mbRampTop','mbRamp',walk.rearRamp.slice(6),'walk',.396,
    'Turn right into the raised gallery.', 'Enter the covered ramp beside the gallery.',
    'Main Building · raised gallery');
  const toLift='Follow the rear gallery to the lift.';
  aisle('back1','rear gallery',[
    ['mbLift1',45.1,toLift,'Main Building · 1/F lift'],
    ['mbRamp',49.79,'Walk to the ramp entrance between MB126 and MB127.']
  ]);
  aisle('back2','rear gallery',[
    ['mbHighW',rows.west2.aisle,'Follow the rear gallery to the West Wing.'],
    ['mbHighE',rows.east2.aisle,'Follow the rear gallery to the East Wing.'],
    ['mbLift2',45.1,toLift,'Main Building · 2/F lift'],
    ['mbStairs2',42.7,'Walk to the stairs for 3/F beside the lift.','Main Building · stairs to 3/F']
  ]);
  section('mbFront','mbEntrance',walk.portico,'walk',.915,
    'Go under the clock tower arch to the foot of the broad staircase.',
    'Leave through the central arch. The dome of Hung Hing Ying Building is ahead.',
    'Main Building · entrance hall');
  section('mbEntrance','MBG07',walk.entranceHall,'walk',.729,
    'Facing the stairs, turn left. The door is marked MG07.',
    'Walk back to the foot of the main stairs.');
  section('mbEntrance','mbHalf',walk.lowerFlight,'stairs',1.063,
    'Climb the broad steps to the landing with the bronze bust.',
    'Go down the broad steps to the entrance hall on G/F.', 'Main stairs · half landing');
  section('mbHalf','MB100',walk.clockTower,'stairs',.478,
    'Take the side steps opposite the bust under the MB100 arrow. Turn towards the clock tower.',
    'Follow the side staircase back down to the bronze bust.');
  section('mbHalf','mbFront1',walk.upperFlight,'stairs',1.065,
    'Continue up to the gallery facing Loke Yew Hall.',
    'With Loke Yew Hall behind you, go down the broad stairs to the bronze bust.',
    'Main Building · 1/F front gallery');
  section('mbFront1','LYH',walk.hall,'walk',.818,
    'Go through the centre doors to the entrance lobby of Loke Yew Hall.',
    'Go through the centre doors towards the main staircase.');
  for(const [i,[along]] of rows.hall.rooms.LYH.entries()){
    if(!i)continue;
    path('LYH',mainDoor('LYH',i),'walk',.615,
      'Inside the lobby, turn '+(i===1?'left':'right')+' to the side doors of Loke Yew Hall.',
      'Return to the centre doors in the hall lobby.',
      [38.961,117.449,rows.hall.z],[along,117.449,rows.hall.z]);
  }
  section('mbNorthE','mbOuter',walk.outerGallery.slice(0,-1),'walk',.401,
    'Follow the MB113G sign through the wooden doors and turn right. Check the signs by 109 for the outer balcony.',
    'Check the signs at 109 for the way back to the inner gallery.','East Wing · outer balcony');
  aisle('outer','balcony',[
    ['mbOuter',walk.outerGallery.at(-2)[1],'Follow the balcony towards the front of the building.']
  ]);
  const toEast='Follow the front gallery to the East Wing.';
  aisle('front1','front gallery',[
    ['mbNorthW',rows.west1.aisle,'Follow the front gallery to the West Wing.'],
    ['mbNorthE',rows.east1.aisle,toEast],
    ['mbFront1',38.961,'Continue to the main stairs opposite Loke Yew Hall.'],
    ['mbLeft',walk.centralWest[0][0],'Walk to the west staircase beside MB167.','West stair · 1/F'],
    ['mbRight',walk.centralEast[0][0],'Walk to the east staircase beside MB103.','East stair · 1/F']
  ]);
  aisle('front2','front gallery',[
    ['mbNorthW2',rows.west2.aisle,'Walk to the West Wing junction by MB249.'],
    ['mbNorthE2',rows.east2.aisle,toEast],
    ['mbFront2',38.961,'Continue to the passage towards the clock tower.','Main Building · 2/F front gallery']
  ]);
  mark('mbTower',...walk.towerWalk[0],'Main Building · tower landing');
  for(const [id,name,stairs] of [['mbLeft','west',walk.centralWest],['mbRight','east',walk.centralEast]]){
    section(id,'mbTower',stairs,'stairs',.477,
      'Go up the '+name+' flight towards the tower. Turn inwards to the shared top steps.',
      'Descend the '+name+' flight to the 1/F gallery facing Loke Yew Hall.');
  }
  section('mbTower','mbFront2',walk.towerWalk,'walk',.916,
    'Cross above the main stairs to the gallery.', 'Walk over the main stairs towards the clock tower.');
  section('MB','mbBridge',walk.bridgeHead,'walk',.738,
    'Go through the doors. The lift passage is on the right, before the steps.',
    'Go through the doors to the Library Extension bridge.', 'Main Building · bridge lobby');
  section('mbBridge','mbLiftLG',walk.highLift,'walk',.541,
    'Stay on the upper passage to the lift marked LG1.',
    'Stay above the steps and follow the passage to the bridge.', 'Main Building · Library lift landing');
  section('mbBridge','mbThird',walk.bridgeDown,'stairs',.884,
    'Descend the seven steps to the directory on 3/F.', 'Climb the short flight to the Library bridge.',
    'Main Building · 3/F directory');
  section('mbStairs2','mbThird',walk.thirdStair,'stairs',.432,
    'Climb the stairs beside the lift to the directory on 3/F. Check signs at the turns.',
    'Use the stairs on the CEDARS side of the landing for 2/F. Check signs at the turns.');
  const riding=f=>'Take the rear lift to '+f+'.';
  for(const [a,b] of [['1','2'],['2','LG'],['1','LG']]){
    link('mbLift'+a,'mbLift'+b,'lift',riding(b==='LG'?'LG1 for the Library bridge':'2/F'),riding(a+'/F'),['transfer']);
  }
}

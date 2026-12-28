// Public-route centres and room elevations, in the campus drawing frame.
// The position of a bay within an arcade is approximate. The shop code and
// level are those published by HKU Catering, independent of our reconstruction.
import gallery from './composite.json';
import survey from './approaches.json';
// CCSO diagram p. 4. The north pier line is on an exterior terrace.
// Its 3 m paving strip lies beyond the row of folding glass doors.
const N=y=>y+gallery.northOffset;
const X=u=>gallery.origin[0]+gallery.scale*u,Y=v=>N(gallery.origin[1]-gallery.scale*v);
const A=Y(gallery.aisle),eastDoor=[X(gallery.eastDoor[0]),Y(gallery.eastDoor[1])];
const back=key=>Y(key==='COBG05'?471:476);
export const westFronts={
  ...Object.fromEntries(Object.entries(gallery.bays).map(([code,[,,x,title]])=>
    [code,[X(x),back(code),gallery.height,title]])),
  UR:[-93.32,-13.125,85.3,'Union Restaurant · 4/F']
};
export const lowerWalk=[X(gallery.bays.COBG03[2]),A,gallery.height];
export const simonDoor=[X(gallery.hall[2]),Y(476)+.45,gallery.height];
export const westViews={
  CB:[-205.674,-4.89,92.725,.115,5.647],
  cbA:[-204.57,-16.73,92.058,-.073,3.42],
  cbLift:[-199.605,-9.07,92.078,-.087,2.241],
  COB:[-155.19,4.776,92.608,.17,3.847],
  westArcade:[X(294),A,86.852,-.213,5.872],
  skyHall:[X(516),Y(476),86.929,.212,5.6],
  lv5:[gallery.lift[0],N(gallery.lift[1]),86.869,.042,3.305],
  cyLow:[-206.644,-4.995,86.623,-.118,5.279],
  cbC:[-206.392,-11.924,86.56,-.227,4.26],
  hw4:[-95.63,-9.27,86.86,.142,7.33],
};
for(const [slug,[x,y,z]] of Object.entries(westFronts)){
  westViews['food-'+slug]=[x,y-.58,z+1.66,slug==='UR'?.227:-.153,slug==='UR'?7.18:slug==='COBG01'?4.14:5.51];
}

export function university({mark,path,link,grid}){
  const high=91.065,low=85.3;
  mark('COB',-155.19,5.85,high,'Composite Building · 1/F');
  mark('CB',-207.42,-1.213,high,'Chow Yei Ching · G/F');
  mark('hwWest',-136.77,-2.18,high,'Composite Building · east end');
  path('hwSpan','hwWest','brick',1.53,
    'Stay on 5/F. Continue west under the glazed canopy.',
    'Continue past the raised planting towards Haking Wong on 5/F.',[-102.24,-2.17,high]);
  path('hwWest','COB','walk',.848,
    'Bend right around the glass of Foyer D. Keep the sunken seats on your left.',
    'Keep the glass to your right and follow the bend to Haking Wong.',
    [-137.4,-2.15,high],[-145.42,5.85,high]);
  path('COB','CB','walk',.613,
    'Bend left at the end of the glass. Stay on the brick walk to Chow Yei Ching.',
    'Bear left around Foyer D. Stay on the level brick path outside the glass.',
    [-165.05,5.85,high],[-173.3,-2.3,high],[-179.13,-2.3,high],[-183.7,-1.728,high]);
  path('CB','CPD','walk',.546,
    'Stay outside the glass entrance. Follow Upper University Street to Centennial Campus on G/F.',
    'Stay under the canopy on the brick path to Chow Yei Ching.',[-219.77,-1.66,high],[-242.03,-1.73,high]);

  // CC_CYC_01–07. Four risers down to the Theatre A foyer.
  mark('cbLanding',-207.42,-7.776,high,'Chow Yei Ching · entrance landing');
  mark('cbNotice',-207.42,-14.811,90.385,'Theatre A · noticeboard');
  mark('cbA',-204.57,-13.69,90.385,'Lecture Theatre A · G/F');
  mark('cbLift',-197.90,-9.07,90.385,'Chow Yei Ching · G/F lift bank');
  path('CB','cbLanding','walk',.749,'Enter the glass doors beside the silver building name.',
    'Go out through the glass doors to Upper University Street.');
  path('cbLanding','cbNotice','stairs',.728,
    'Go down the short flight of steps and walk up to the noticeboard.',
    'Go up the short flight to the entrance.',[-207.42,-8.609,high],[-207.42,-10.222,90.385]);
  path('cbNotice','cbA','walk',.592,'Turn left at the noticeboard. Look for the cream doors by the silver A.',
    'Return to the noticeboard and the tactile strip.');
  path('cbNotice','cbLift','walk',.828,
    'Turn left at the noticeboard, pass Theatre A and take the left turn before the raised study area.',
    'Leave the lifts via the tactile strip. Turn right and pass Theatre A towards the noticeboard.',
    [-198.006,-14.811,90.385]);
  // Lands 1954. The U-shaped stair opposite the station has two short
  // southbound runs, then a right turn to 4/F on the west side.
  mark('hwFoot',...survey.a2Stair.at(-1),'Haking Wong · foot of stairs');
  mark('hw4',...survey.unionWalk.at(-1),'Lower University Street · Union Restaurant');
  mark('hwTurn',-102.2,-9.25,low,'Haking Wong · planter junction');
  mark('hwNorth',-102.27,3.63,low,'Haking Wong · escalator approach');
  mark('hwNorthWest',-135.39,3.21,low,'Haking Wong · north passage');
  mark('hwShops',-135.39,eastDoor[1],low,'Composite Building · east entrance');
  mark('hwUp',-80.13,3.65,high,'Upper landing · A2 link');
  path('a2bridge','hwFoot','stairs',.97,
    'Take the stairs opposite the station. Descend two flights, turn right and continue down to Haking Wong 4/F.',
    'Climb to the landing, turn left and go up the two flights facing Exit A2.',
    ...survey.a2Stair.slice(1,-1));
  path('hwFoot','hw4','brick',.985,
    'Head towards the pebble bed beside the stairs. Turn left onto Lower University Street. Union Restaurant is on the left.',
    'Walk east past the tables. Turn right at the pebble bed towards the foot of the red stairs.',
    ...survey.unionWalk.slice(1,-1));
  path('hw4','hwTurn','brick',1.49,'Continue west along the restaurant frontage.',
    'Continue beside the restaurant. The glass frontage will be on your right.',[-96.33,-9.25,low]);
  path('hwTurn','hwShops','brick',1.246,
    'Keep the planters on your right. Turn right at their far end for the glass entrance to Composite.',
    'Go south, then turn left past the planters on the lower walkway towards the canteen.',
    [-112.98,-9.18,low],[-135.12,-9.04,low]);
  path('hwTurn','hwNorth','walk',1.019,
    'Turn north through the opening between the planters and the escalator.',
    'Head south towards the restaurant side of the podium.');
  path('hwShops','hwNorthWest','walk',.967,
    'Follow the edge of the Composite Building to the north passage.',
    'Turn towards the glass entrance of the Composite Building.');
  path('hwNorthWest','hwNorth','walk',1.138,
    'Follow the open passage on the north side to the foot of the escalator.',
    'Follow the row of pillars west towards the shop arcade.');
  // The Lands 1951 centreline passes between the actual rails. Keep
  // separate physical paths in each direction, joined beyond the combs.
  const lane=y=>[[-99.28,y,low],[-93.45,y,low],[-83.52,y,high],[-80.534,y,high]].map(p=>grid(...p));
  link('hwNorth','hwUp','escalator',
    'Take the up escalator beside the lawn towards A2. Check its direction before boarding.',
    'Take the down escalator towards the lawn. Check its direction before boarding.',
    ['site',.458,lane(2.55).reverse()],...lane(4.54));
  path('hwUp','a2bridge','walk',.594,
    'Go through the side opening of the station bridge and turn right at the junction.',
    'Turn back towards the station bridge, then left at the opening for the escalator.',
    [-75.1,4.262,high],[-71.42,4.262,high]);

  const {height,bays,westDoor,lift}=gallery;
  mark('westArcade',...lowerWalk,'Composite G/F · Starbucks');
  mark('eastShops',X(bays.COBG05[2]),A,height,'Composite G/F · Vending Nook');
  mark('teaBay',X(bays.COBG02[2]),A,height,'Composite G/F · G.02');
  mark('riceBay',X(bays.COBG01[2]),A,height,'Composite G/F · G.01');
  mark('simonTurn',X(gallery.hall[2]),A,height,'Simon K. Y. Lee Hall turn');
  mark('skyHall',...simonDoor,'Simon K. Y. Lee Hall · G entrance');
  mark('liftTurn',westDoor[0],N(-1.183),height,'Composite Building · Lift 5 lobby');
  mark('lv5',lift[0]+.521,N(lift[1]),height,'Composite Building · Lift 5');
  mark('cobGlass',westDoor[0],-.416,height,'Composite · west approach');
  mark('cyLow',-206.664,-.47,85.04,'Chow Yei Ching · LG1 entrance');
  mark('cbC',-206.393,-8.71,85.04,'Chow Yei Ching · Theatre C');
  path('cyLow','cbC','walk',.734,
    'Use the glass doors to the right of the building name. Cross the two black mats towards the silver C.',
    'Walk out through the glass doors opposite B and C onto Lower University Street.',
    [-206.665,-5.326,85.04]);
  path('hwShops','eastShops','walk',.882,
    'Enter through the glass doors. Look for the vending machines to your left.',
    'Pass the vending area and leave through the glass doors for Haking Wong.',
    [...eastDoor,height]);
  path('eastShops','simonTurn','walk',1.026,
    'Look for Simon K. Y. Lee Hall on your left, just before the coffee shop.',
    'Pass the hall entrance towards the vending area.');
  path('simonTurn','skyHall','walk',.676,
    'Follow the metal guide strip to the glass doors between the timber panels.',
    'Return to the through passage.');
  path('simonTurn','westArcade','walk',1.188,'Pass the hall to the coffee shop.',
    'Continue towards the glass doors of Simon K. Y. Lee Hall.');
  path('westArcade','teaBay','walk',1.21,
    'Continue to the recessed orange counter beside Starbucks.','Look beside the orange counter for the coffee shop.');
  path('teaBay','riceBay','walk',1.203,
    'Continue past the orange counter to the Korean restaurant.',
    'The orange counter is between the Korean restaurant and Starbucks.');
  path('riceBay','liftTurn','walk',.902,
    'Follow the tactile strip through the narrower opening. Turn right just before Lift 5.',
    'With Lift 5 behind you, follow the metal strip into the wider hall. G.01 is on your right.',
    [-170.915,N(-1.184),height],[-173.116,N(-1.184),height]);
  path('liftTurn','lv5','walk',.526,'Continue straight to Lift 5.','Walk out past the glass doors by the lift.');
  path('liftTurn','cobGlass','walk',.714,
    'Go through the glass door beside the lift and turn left onto the brick passage.',
    'Use the side entrance by Lift 5. Bear left for the shops.',[westDoor[0],N(westDoor[1]),height]);
  // Use the centre of the angled glass entrance, filmed at 07:53.
  mark('foyerW',X(134.5),Y(230),height,'Composite · Foyer A doors');
  mark('foyerE',X(719.5),Y(230),height,'Composite · Foyer C doors');
  path('cobGlass','foyerW','brick',.759,
    'Continue under cover to the angled glass doors of Foyer A.',
    'Leave through the angled glass doors. Keep left towards Chow Yei Ching.',
    [-174.494,.396,height],[-172.114,1.723,height],[-168.624,2.859,height]);
  path('foyerW','westArcade','walk',.742,
    'Enter through the angled glass doors. Cross the foyer towards the green café sign beside the orange counter.',
    'Walk towards the diagonal glass doors on the far side of the foyer.',
    [-166.294,N(4.056),height],[-165.96,.184,height],[-165.1,-1.87,height],[-162.813,-2.663,height]);
  path('foyerW','teaBay','walk',.716,
    'Go through the glass doors. The orange counter is across the hall.',
    'Head across to the angled glass doors at the west side of the foyer.',[-166.261,N(3.621),height],[-166.261,N(.863),height]);
  path('foyerE','foyerW','walk',.791,
    'Walk across the open foyer towards the far diagonal doors.',
    'Walk across the open foyer towards the far diagonal doors.',
    [-144.863,N(4.637),height],[-155.224,N(4.633),height],[-165.204,N(4.61),height]);
  path('foyerE','simonTurn','walk',.737,
    'Enter the foyer. Head towards the hall entrance beside Starbucks.',
    'Go across the foyer to the east pair of angled doors.',
    [-144.324,N(2.618),height],[-145.231,N(.96),height]);
  path('hwNorthWest','foyerE','brick',.75,
    'Use the angled glass entrance to Foyer C.',
    'Take the angled glass doors on the east side and follow the brick walk out towards Haking Wong.',
    [-135.492,N(5.301),height],[-137.821,N(5.334),height],[-140.627,N(6.118),height]);
  path('cobGlass','cyLow','walk',.851,
    'Follow the covered brick walk, passing the columns and tables towards Chow Yei Ching.',
    'Keep the benches and then the line of potted palms on your left until you reach Composite Building.',
    [-179.124,-.416,height],[-182.49,-.463,85.04]);
  path('cyLow','CPDLOW','walk',1.138,
    'Continue west under Chow Yei Ching to the LG/F entrance at Centennial Campus.',
    'Go through the glass doors to the brick walk. Pass the tables and benches on your left.',
    [-219.4,-.47,85.04],[-235.46,-.53,85.04],[-241.814,-1.328,85.04],[-243.553,-1.328,85.04],[-244.214,-1.26,85.04]);
  const branches={COBG01:'riceBay',COBG02:'teaBay',COBG03:'westArcade',COBG05:'eastShops',UR:'hw4'};
  for(const [slug,[x,y,z,title]] of Object.entries(westFronts)){
    const key='food-'+slug;
    // Keep the fascia and door in the same 70° view. The shop floor
    // beyond the stop is accessible with manual walking.
    if(slug==='COBG01')mark(key,x+.55,y+3.12,z,title);
    else mark(key,x,y+(slug==='UR'?3.374:2.665),z,title);
    path(branches[slug],key,'walk',.605,'Turn towards the entrance marked '+title+'.',
      'Leave the shopfront for the through passage.');
  }
}

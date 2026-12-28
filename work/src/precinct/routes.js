import {leeBuilding} from './lee.js';
// The Library wings, covered walks and Knowles share an axis about 2.4°
// clockwise from grid east. Use the footbridge at the Green Roof as origin.
// Same transformation as scripts/precinct/grid.py. Units are metres.
import survey from './approaches.json';
import {libraryExtension,extensionStops,extensionLift} from './libraryExtension.js';
import {mainBuilding,mainStops} from './mainBuilding.js';
import {hakingWong} from './approaches.js';
import {podiumRooms} from './doorways.js';
import {university,westViews,westFronts} from './university.js';
import {centennial,centennialViews,podiumFronts,stationYaw} from './centennial.js';
import {graduateHouse} from './graduateHouse.js';
import {knowlesInside} from './knowlesInside.js';
import {raysonRoute} from './rayson.js';
import {shawPodium} from './shaw.js';
import {kkLeung} from './kkLeung.js';
import kk from './kkLevels.json' with {type:'json'};
import {mengWah} from './mengWah.js';
import {teachingStops} from './teachingDoors.js';
import {yuetMing} from './yuet.js';
import levels from './levels.json';
import {grid,cos,sin,gridYaw,onPlan} from './grid.js';
export {grid,gridYaw,onPlan};
// Face back towards the pedestrian. Walker takes the opposite as view bearing.
const west=[-cos,-sin],east=[cos,sin],south=[-sin,cos],north=[sin,-cos];
export const faces={iw2:north,CYMAC:south,cym3:north,CYCC:west,MW:north,iw:west,JL:north,SHGM:north,HOC:south,RRS:north,RHT:north,RMS:north,A2:south,HW:north,LIB:west,LIBG:north,UCR:east,LE:east,leLow:north,MB:south,mbFront:north,HHY:south,kbLobby:south,KB:west,KK:west,eastArch:north,eastBase:north,eastLobby:south,SYS:north,LILY:north,leUpperLift:east,leLowerLift:west};
export const doorViews={iw2:.113,CYMAC:.077,cym3:.063,CYCC:.108,MW:.073,iw:.05,JL:.046,SHGM:.065,HOC:.167,RRS:.163,RHT:.129,RMS:.134,mbFront:.147,MB:.046,HHY:.118,LIB:.118,LIBG:.049,UCR:-.019,KB:.049,kbLobby:.045,KK:.049,EAST:.234,SYS:.187,LILY:-.247};
// Look down the café aisle and across the canteen seating to the pendants.
Object.assign(faces,{PARKnSHOP:north,'food-cymc':south.map((v,i)=>.906*v+.423*east[i]),
  'food-cymr':west.map((v,i)=>.853*v+.522*south[i])});
Object.assign(doorViews,{PARKnSHOP:-.059,'food-cymc':-.074,'food-cymr':-.052});
Object.assign(faces,{kbEnquiries:west,A1:west,a1L09:west,a1L2:east,hwLiftsG:west,hwLifts4:west,hwLifts5:west,hwstairs:south,ghstairs:east,ghTurn:north,ghReturn:north,GH:north,hwFaculty4:west,KBSB:east,'HWG13/G14':north});
for(const [id,{face:[a,b],pitch}] of [...extensionStops,...teachingStops]){
  faces[id]=[cos*a+sin*b,sin*a-cos*b];
  doorViews[id]=pitch;
}
for(const [id,{face,row,code}] of mainStops){
  faces[id]=({S:south,N:north,E:east,W:west})[face];
  doorViews[id]=code==='LYH'?.074:code==='MB218'?.023:row.startsWith('back')?-.047:.071;
}
Object.assign(faces,{kkSouth:south,kkRamp:west,cyGround:north,cyOffice:north,cyUG:north.map((v,i)=>v-.051*east[i])});
Object.assign(doorViews,{kkSouth:.061,kkRamp:-.022,cyGround:.128,cyOffice:.129,cyUG:-.063});
// Look diagonally out at the foot of the steps, past the end of the bench.
faces.LBOW=west.map((v,i)=>v*.819+south[i]*.574);
doorViews.LBOW=.047;
// The west entrance faces the return at the far end of the footbridge.
faces.TL3=west.map((v,i)=>v*.94777+north[i]*.31896);
doorViews.TL3=.061;
Object.assign(faces,{MWT1:west,mwShawEnd:east,mw3:[.959,.368],MH:west,mwFloor5:south,mwFloor6:south,'MW411-412':north,'MW408-410':north});
Object.assign(doorViews,{MWT1:-.164,mwShawEnd:.483,mw3:.04,mwFloor5:.015,mwFloor6:.015,'MW411-412':.081,'MW408-410':.081});
Object.assign(faces,{leDrop:north,leWestFoot:north});
Object.assign(doorViews,{leDrop:.137,leWestFoot:.128});
Object.assign(faces,{mbEntryE:east,mbEntryW:west,mbLift1:north,mbLift2:north,mbLiftLG:west,
  // The long noticeboard sits west of the foot of the bridge steps.
  mbThird:south.map((v,i)=>v*1.87+east[i]*1.23),mbRearE:south,mbRearW:south,mbRampTop:west});
Object.assign(doorViews,{mbThird:.042,mbRearE:.027,mbRearW:.027,mbRampTop:-.112});
// Stop diagonally across from the call panel so the two doors, large
// floor numeral and the final turn remain in the same field of view.
const towardPair=angle=>[-Math.cos(angle+gridYaw),Math.sin(angle+gridYaw)];
// At the Convocation Room, include the bronze tablet just left of the handles.
faces.MB218=towardPair(.354);
faces.MBG07=towardPair(-.326);
faces.hwFacultyG=towardPair(-.33);
faces.hwFaculty5=towardPair(.573);
Object.assign(doorViews,{A1:.103,a1L09:.072,a1L2:.056,hwLiftsG:.014,hwLifts4:.014,hwstairs:.026,ghstairs:.196,GH:-.04,hwFaculty4:-.025,hwFacultyG:-.045,hwFaculty5:-.091,KBSB:.213,'HWG13/G14':.065});
// At the plaza stop, look across to the fountain below Eliot Hall.
Object.assign(faces,{CYC:west,physicsGround:south,physicsLift:south,scienceLink:[.156,-.988],FOUNTAIN:[-.326,-.945]});
// From the foyer see the stair on the left and the lift glass ahead.
// The blue 3 is to the right at the top of the flight.
faces.CYP=west.map((v,i)=>.772*v+.636*south[i]);
faces['food-hkdaily']=west.map((v,i)=>.772*v+.636*north[i]);
doorViews['food-hkdaily']=.104;
Object.assign(doorViews,{CYC:.082,CYP:.077,physicsGround:.061,physicsLift:.061,scienceLink:.13,FOUNTAIN:.11});
// At the gate, look towards the lintel. At the lower landing, face the
// bank of lifts on the east side before the internal transfer.
faces.EAST=north.map((v,i)=>v*.99336+east[i]*.115);
faces.eastLower=west;
// Opposite the museum portal, align with its diagonal facade on Bonham Road.
faces.TT=north.map((v,i)=>v*.792-east[i]*.611);
doorViews.TT=.105;
// From the end of the Swire walk the entrance lies beyond the last bend.
faces.ttUpper=[-.407,.913];
doorViews.ttUpper=.019;
faces.swireCourt=[-.991,.134];
// Leave the bilingual canopy below the desktop arrival card.
doorViews.swireCourt=.156;
Object.assign(faces,{CB:north,COB:north,skyHall:north,lv5:east,cyLow:north,cbC:north,cbA:north,cbLift:east,HW:west,westArcade:west,hw4:east});
Object.assign(doorViews,{skyHall:.049,lv5:.057,cyLow:.045,cbC:.038,cbA:.031,cbLift:.012,CB:.053,COB:.028,HW:.018,westArcade:.038,hw4:.061});
for(const code of Object.keys(westFronts)){
  // Aim at the off-centre lettering without moving people out of the doorway.
  const yaw=({COBG01:13,COBG02:-6}[code]||0)*Math.PI/180;
  faces['food-'+code]=north.map((v,i)=>v*Math.cos(yaw)+east[i]*Math.sin(yaw));
  doorViews['food-'+code]=code==='UR'?.074:.034;
}
const stationAngle=gridYaw+stationYaw;
// Stand alongside the English name and keep the red canopy in view.
// The service bay farther down the road is not a pedestrian destination.
faces.YP=[Math.sin(stationAngle-.1763),Math.cos(stationAngle-.1763)];
// The reverse trip ends facing the L14 doors. The search view below
// deliberately looks the other way, towards the fork.
const stationWest=[-Math.cos(stationAngle),Math.sin(stationAngle)];
// At the stop, face the directory between the first pair of Jockey Club lifts.
const jockeyBank=east.map((x,i)=>.784*x+.621*north[i]);
Object.assign(faces,{C1:stationWest,c1LiftF:stationWest.map(v=>-v),
  c1LiftG:[Math.sin(stationAngle),Math.cos(stationAngle)],c1turn:east,c1fb:north,c1base:north,c1top:south,c1blue:north,visitor:east,HKU184:east,HKU175:south.map((v,i)=>.9293*v-.369329*east[i]),hall:west,CPD:east,CPDLOW:east,CJT:jockeyBank,jcLG:jockeyBank,rrsGlass:south,green:west,blue:east,CCT:south,cytLG:south,CWCourt:west,BEA:north,CWLC:south.map((v,i)=>.977*v+.214*east[i])});
// Both Shaw arrivals are offset from the lift. Face the doors beside the noticeboard.
faces.CRT=west.map((v,i)=>.715*v+.699*north[i]);
faces.cpdRRSLG=west.map((v,i)=>.819*v+.574*north[i]);
for(const [key,[,,,a,b]] of Object.entries(podiumFronts))faces['food-'+key]=[cos*a+sin*b,sin*a-cos*b];
for(const code of Object.keys(centennialViews))doorViews[code]=.046;
doorViews.C1=.123;
doorViews.YP=.037;
// Frame both the fascia and the handles on arrival from the brick path.
doorViews.BEA=.202;
doorViews['food-CCOutletB']=.18;
// The floor number sits above eye level on the narrow end of the Law aisle.
doorViews.CCT=doorViews.cytLG=.193;
for(const [code,{target,normal:[a,b],gap,level,height,arrivalPitch}] of podiumRooms){
  if(!teachingStops.has(code)){
    faces[code]=[cos*a+sin*b,sin*a-cos*b];
    doorViews[code]=arrivalPitch;
  }
  centennialViews[code]=[...target,(height??(level==='LG'?85.04:91.065))+1.754,0,gap];
}
export function westCampus(n){
  const routes=network(n);
  centennial({...routes,link:n.link,grid});
  university({...routes,link:n.link,grid});
  hakingWong({...routes,link:n.link});
}
function network({at,link}){
  function mark(id,x,y,h,label){at(id,...grid(x,y,h),label)}
  function path(a,b,kind,width,out,back,...via){
    return link(a,b,kind,out,back,['site',width],...via.map(q=>grid(...q)));
  }
  return {mark,path};
}
export function upperStreet(n){
  const {mark,path}=network(n);
  // Lands Department 452723, 2482, 471297, 472805 and 2203. Retain the
  // level break on the Haking Wong side and the gap between glass roofs.
  mark('A2',-71.475,33.368,91.065,'Station A2 · FB');
  mark('a2bridge',-71.45,-2.16,91.065,'Haking Wong junction');
  mark('hwSpan',-90.63,-2.17,91.065,'Upper University Street · glass panels');
  mark('hwSteps',-67.234,-14.61,91.227,'Haking Wong · short steps');
  mark('HW',...survey.upperLanding.at(-1),'Haking Wong · 5/F public lifts');
  mark('hwSouth',...survey.upperExit.at(-1),'Haking Wong · south opening');
  mark('bend',...survey.upperBend.at(-1),'University Street bend');
  mark('hwLanding5',...survey.facultySteps.at(-1),'Haking Wong · 5/F glass doors');
  mark('hwFaculty5',...survey.faculty5.at(-1),'Haking Wong · 5/F academic lifts');
  mark('turn',8.24,-36.49,91.61,'Hui Oi Chow corner');
  path('A2','a2bridge','bridge',1.416,
    'Walk between the lifts. Pass through the glass doors and cross the bridge to the Haking Wong sign.',
    'Follow the HKU Station sign across the glass bridge to the lifts.',[-71.475,23.11,91.065],[-71.475,6.595,91.065],[-71.42,3.74,91.065]);
  // Short flight east of the downward stair opposite A2. The lift
  // approach has an estimated rise. The far opening faces the hillside.
  path('a2bridge','hwSteps','walk',.782,
    'Head for the short red steps beside the Haking Wong sign.',
    'Pass the stairs on your left and return to the station junction.',
    [-67.234,-5.931,91.065],[-67.234,-10.10,91.065]);
  path('hwSteps','HW','stairs',.501,
    'Go up five steps to the left of the central rail. The public lifts are on your left.',
    'Leave the lifts and take the short steps down towards the A2 bridge.',
    ...survey.upperLanding.slice(1,-1));
  path('HW','hwSouth','walk',.793,
    'Follow the four lifts to the daylight at the far end of the lobby.',
    'Enter the lift lobby. Continue to the last lift on your right.',
    ...survey.upperExit.slice(1,-1));
  path('hwSouth','bend','brick',.782,
    'Follow Upper University Street past the end of the lift wall.',
    'Turn towards the Haking Wong wall. Pass the four public lifts on the corner.',
    ...survey.upperBend.slice(1,-1));
  path('a2bridge','hwSpan','brick',1.661,
    'Pass the recycling bins and follow Upper University Street towards Centennial Campus.',
    'Follow Upper University Street past Haking Wong towards Exit A2.');
  path('a2bridge','bend','bridge',1.62,
    'Follow the covered walk beside Haking Wong. Keep the red steps on your right.',
    'Follow the bend towards HKU Station.',...survey.a2Walk.slice(1,-1));
  path('bend','turn','brick',1.841,
    'Follow the long covered walk and curved planting beds towards Innovation Wing One.',
    'Stay under the glass roof towards the Haking Wong corner.',[-59.79,-36.84,91.61]);
  // 2132 → 2130 → 2081. This staircase wraps round the *south* side of
  // Haking Wong. The stair opposite A2 (1954) lands on a separate level.
  mark('hwDrive4',...survey.driveTurn.at(-1),'Haking Wong · covered footway');
  mark('hwstairs',...survey.driveFootway.at(-1),'Haking Wong · University Drive');
  path('hwSouth','hwLanding5','stairs',.926,
    'Continue beside the salmon wall. Go down to the landing by the planting bed.',
    'Go up the short flight. The public lifts are in the opening on your left.',
    ...survey.facultySteps.slice(1,-1));
  path('hwLanding5','hwFaculty5','walk',.69,
    'Use the glass doors beside the landing. The two academic lifts are on your right.',
    'With the lifts behind you, turn left. Continue through the glass doors to the landing.',
    ...survey.faculty5.slice(1,-1));
  path('hwLanding5','hwDrive4','stairs',.541,
    'Take the outside stairs down. Turn left at the bottom towards the covered footway.',
    'Go up the two flights of outside stairs towards the 5/F glass doors.',
    ...survey.driveStair.slice(1,-1));
  path('hwDrive4','hwstairs','walk',.524,
    'Step up beside the dining terrace. Turn left down the ramp towards University Drive.',
    'Go up the ramp beside the outdoor tables. Turn right at the glass doors and go down one step.',
    ...survey.driveFootway.slice(1,-1));
  // Path 452724 runs alongside the curved landing. The mapped end
  // height of 2081 is 47 cm below both the road and terrain samples.
  mark('hwDriveEast',...survey.driveFront.at(-1),'University Drive · Haking Wong stairs');
  path('hwstairs','hwDriveEast','walk',.628,
    'Follow the kerb past the rounded end of the stairs.',
    'Follow the footway around the rounded end of the stairs.',
    ...survey.driveFront.slice(1,-1));

  // 2106, 1961, 1986, 453744 and 453745. The pedestrian network has
  // terrain elevations in the hollow instead of the elevated pavement.
  mark('hwBend',...survey.driveCross.at(-1),'University Drive · bend');
  mark('hwFork',...survey.driveBend.at(-1),'University Drive · fork');
  mark('hwIsland',...survey.driveFork.at(-1),'University Drive · island');
  mark('hwCrossing',...survey.driveIsland.at(-1),'University Drive · crossing');
  mark('drive',...survey.driveEast.at(-1),'University Drive');
  path('hwDriveEast','hwBend','slope',.591,
    'Check for vehicles and cross the driveway to the uphill pavement.',
    'Check for vehicles and cross the driveway towards the Haking Wong stairs.',
    ...survey.driveCross.slice(1,-1));
  path('hwBend','hwFork','slope',.382,
    'Stay on the left pavement as it curves uphill to the fork.',
    'Follow the right pavement downhill towards Haking Wong.',
    ...survey.driveBend.slice(1,-1));
  path('hwFork','hwIsland','slope',.481,
    'Check traffic at the fork. Cross to the island opposite.',
    'Check traffic at the fork. Cross to the downhill pavement.',
    ...survey.driveFork.slice(1,-1));
  path('hwIsland','hwCrossing','slope',.384,
    'Follow the pavement uphill and around the island to the left.',
    'Follow the pavement back around the island to the right.',
    ...survey.driveIsland.slice(1,-1));
  path('hwCrossing','drive','slope',.496,
    'Check for traffic. Cross to the opposite pavement and turn left.',
    'Check for traffic. Cross to the island and turn left.',
    ...survey.driveEast.slice(1,-1));
  // 453743 and 2149 cross the stream above the surveyed ground.
  mark('ghstairs',...survey.driveSpan.at(-1),'Graduate House sign');
  path('drive','ghstairs','slope',.493,
    'Follow University Drive past the side bridge. Turn right at the Graduate House stairs.',
    'Follow University Drive past the side bridge to the crossing opposite the island.',
    ...survey.driveSpan.slice(1,-1));
  // First flight and switchback at controls 2149, 2153 and 1994.
  mark('ghTurn',...survey.driveSteps.at(-1),'Graduate House stair landing');
  path('ghstairs','ghTurn','stairs',.829,
    'Climb the first flight beside the Graduate House sign. Turn left on the landing.',
    'Turn right and go down the last flight to University Drive.',
    ...survey.driveSteps.slice(1,-1));
  mark('ghReturn',...survey.driveLanding.at(-1),'Graduate House upper steps');
  path('ghTurn','ghReturn','walk',.59,
    'Turn left behind the low wall, then right to the next flight.',
    'Turn left and follow the wall. Turn right at the end.',
    ...survey.driveLanding.slice(1,-1));
  // 2057, 2190 and 2207 reach the tiled wall below the court. There
  // are two parallel flights (2020 and 2008) with a turn on 2241.
  mark('ghRise',...survey.driveRise.at(-1),'Graduate House · tiled wall');
  path('ghReturn','ghRise','stairs',.717,
    'Climb the short steps. Turn left at the tiled wall.',
    'Turn right at the tiled wall. Go down the short steps.',
    ...survey.driveRise.slice(1,-1));
  mark('ghBend',...survey.driveSwitch.at(-1),'Graduate House · stair turn');
  path('ghRise','ghBend','stairs',.651,
    'Go up the stairs and double back to your right.',
    'Double back to your left and go down to the tiled wall.',
    ...survey.driveSwitch.slice(1,-1));
  // 2221 and 2119 arrive at the lower glass doors. The HKU photo
  // guide continues outside on 1955 to the upper landing on 2011.
  mark('ghCourt',...survey.driveReturn.at(-1),'Graduate House · lower glass doors');
  path('ghBend','ghCourt','stairs',.682,
    'Climb to the glass wall. Turn left past the lower doors.',
    'Pass the lower doors. Turn right and go down the stairs beside the rail.',
    ...survey.driveReturn.slice(1,-1));
  mark('GH',...survey.driveGlass.at(-1),'Graduate House · upper glass entrance');
  path('ghCourt','GH','stairs',.678,
    'Stay outside. Follow the glass wall up the steps. The upper doors are straight ahead.',
    'Go down with the glass on your left and the garden on your right.',
    ...survey.driveGlass.slice(1,-1));
  graduateHouse({mark,path});
}
export function libraryArea({at,link}){
  const {mark,path}=network({at,link});
  // HOC junction → branch (CSDI 2034, 2107, 2138), then turn north
  // (1964, 2524). The roof slope is measured on B322121605602063A0.
  mark('libFork',6.04,-17.46,91.61,'Library junction');
  mark('greenRoof',.14,20.94,89.635,'Green Roof · 2/F');
  mark('LIB',1.94,26.61,89.635,'Main Library · 2/F');
  mark('libraryHigh',11.76,-17.42,91.61,'Upper University Street · Library lift');
  mark('libraryLow',42.87,-17.46,81.15,'Escalators · library café level');
  mark('liftWest',14.85,-14.84,91.61,'Library lift · Upper University Street');
  mark('liftFoot',18.47,-15.15,81.15,'Library lift · G/F');
  mark('coffee',55.56,-14.64,81.15,'University Street · glass canopy');
  mark('coffeeCorner',64.01,-12.21,81.15,'Old Wing passage');
  mark('UCR',64.04,-5.695,81.15,'Urban Coffee Roaster · Old Wing G/F');
  // One sloping floor spans the arcade and the opening opposite the
  // glass doors. The recessed stair entrance is round a different corner.
  const opening=5.25,grade=81.15-.24*(opening-2.96)/6.526;
  mark('oldWingTurn',64.04,opening,grade,'Covered passage');
  mark('LBOW',67.48,opening,grade,'Old Wing · opening by the steps');
  mark('libSquare',65.69,12.67,80.91,'Sun Yat-sen Place · south');
  // The G/F portal lies inside the undercroft. CSDI 5065 and 5185
  // reach the opening from the square, then HKUL's plan locates the glass.
  mark('plazaNorth',65.84,38.27,80.91,'Sun Yat-sen Place · library sign');
  mark('underLibrary',51.08,35.415,80.91,'Main Library · covered walk');
  mark('LIBG',51.08,33.092,80.91,'Main Library · G/F');
  // Leave shoulder room at the granite bases of the two rows of canopy
  // piers. The tactile strip runs slightly south of the covered walk's axis.
  path('libSquare','plazaNorth','brick',1.75,
    'Walk along the library side of the square. Look for the large MAIN LIBRARY sign on the left.',
    'Walk beside the library towards the passage under the glass tower.',
    [65.71,22.26,80.91],[65.75,34.77,80.91]);
  path('plazaNorth','underLibrary','walk',1.74,
    'Under the library sign, turn into the shaded passage. Follow the dark tactile strip.',
    'Follow the dark strip out to Sun Yat-sen Place.',
    [61.14,38.27,80.91],[59.03,37.44,80.91],[56.41,35.54,80.91]);
  path('underLibrary','LIBG','walk',1.17,
    'Go to the sliding doors with a timber wall behind the glass.',
    'Leave the glass entrance and follow the tactile strip.');
  // CSDI 5066 / 5114 / 5091, then 5620 towards Knowles.
  mark('SYS',79.94,11.68,80.91,'Sun Yat-sen Place · steps');
  mark('plazaEast',80.24,38.18,80.91,'Sun Yat-sen Place · north canopy');
  mark('KB',83.41,38.16,80.91,'Knowles · G/F');
  path('libSquare','SYS','brick',1.799,
    'Cross the south side of the square. The red steps are on the right.',
    'Cross along the foot of the steps towards the library.',
    [73.42,12.13,80.91]);
  path('SYS','plazaEast','brick',1.103,
    'Pass to the left of the tree. Continue towards the covered walkway beside Knowles.',
    'Keep the tree on your left as you walk towards the broad steps.',
    [78.75,14.16,80.91],[76.7,18.456,80.91],[76.415,20.27,80.91],
    [76.414,25.97,80.91],[76.816,27.84,80.91],[79.12,32.96,80.91],[80.19,35.144,80.91]);
  path('plazaNorth','plazaEast','bridge',1.024,
    'Follow the covered walk towards Knowles.',
    'Under the flower canopy, head towards the MAIN LIBRARY sign.');
  path('plazaEast','KB','bridge',1.142,
    'Continue under the canopy to the Knowles corner.',
    'Leave Knowles towards the Main Library.');
  // Lands 5107 supplies the plan line. Its z=79.5 is below the adjacent
  // lift landing. Fit the walk between the shaft and FPKKL G/F instead.
  const deck=kk.bridge;
  mark('kkbridge',127.519,32.397,deck,'Knowles · east bridge');
  mark('liftBridge',135.31,32.34,deck,'Bridge · East Gate lifts');
  mark('KK',147.114,32.26,deck+(kk.levels.G-deck)*.64,'K.K. Leung · G/F');
  // Centre the body between both column bases at the canopy threshold.
  // The tactile guide passes closer to the south post than the aisle centre.
  path('kkbridge','liftBridge','bridge',1.776,
    'Stay on the bridge until you reach the East Gate lifts on the left.',
    'Continue across the bridge into Knowles.');
  path('liftBridge','KK','bridge',1.772,
    'Continue across the G/F bridge into K.K. Leung.',
    'Follow the G/F bridge towards Knowles and the East Gate lifts.',[140.6,32.304,deck]);
  // The gate was rebuilt in 2025. The public pavement and the lower
  // lift recess are the controls. The two comb positions are estimated.
  mark('EAST',147.245,81.62,49.71,'East Gate · Bonham Road');
  mark('eastArch',145.68,69.29,53.385,'East Gate · covered escalators');
  mark('eastLanding',135.58,42.812,64.856,'East Gate · lower lobby');
  mark('eastLower',135.58,41.25,64.856,'East Gate · lifts below University Drive');
  mark('eastUpper',135.1,50.4,71.07,'East Gate · University Drive');
  mark('eastBase',135.31,45.09,71.07,'East Gate · University Drive lifts');
  mark('eastLobby',135.31,36.802,deck,'East Gate lifts · G/F');
  path('EAST','eastArch','stairs',.769,
    'Climb the broad steps with red bands. Bear right through the white gate.',
    'Pass under the gate and walk down both flights to Bonham Road.',
    [147.245,78.981,49.71],[147.245,74.616,52.335],
    [147.245,73.921,52.335],[147.245,72.169,53.385],[147.245,71.751,53.385]);
  // The central column separates the two approaches at the lift end.
  const gateLane=(side,landing)=>{
    const run=Math.hypot(10.12,26.24),u=10.12/run,v=26.24/run;
    const point=(distance,height)=>{
      return grid(145.68-u*distance-v*side,69.29-v*distance+u*side,height);
    };
    return [point(1.29,53.385),point(3.32,53.385),
      point(23.19,64.856),point(25.54,64.856),grid(landing,44.096,64.856)];
  };
  link('eastArch','eastLanding','escalator',
    'Take the covered escalator up to the lifts. Check the arrows before boarding. The middle stretch is approximate.',
    'Follow the escalator down towards Bonham Road. Check the arrows before boarding. The middle stretch is approximate.',
    ['site',.451,gateLane(-.911,136.718).reverse()],...gateLane(.911,134.562));
  path('eastLanding','eastLower','walk',.894,
    'Continue into the recessed lift lobby below the road.',
    'Leave the lobby and pass the column towards the escalators.');
  link('eastLower','eastLobby','lift',
    'Take a lift to G/F for the bridge between Knowles and K.K. Leung.',
    'Take a lift down to the East Gate escalator exit.',['transfer']);
  link('eastLower','eastBase','lift',
    'Follow signs to the University Drive level. This short internal connection is skipped.',
    'Follow signs down to the East Gate escalators. This short internal connection is skipped.',['transfer']);
  path('eastUpper','eastBase','walk',.648,
    'Use the signed crossing to reach the lifts between Knowles and K.K. Leung.',
    'Use the signed crossing towards University Drive.');
  link('eastBase','eastLobby','lift',
    'Take a lift to G/F. Leave towards the covered bridge.',
    'Take a lift down to University Drive.',['transfer']);
  path('eastLobby','liftBridge','walk',1.44,
    'At the bridge turn right for Knowles or left for K.K. Leung.',
    'Enter the East Gate lift lobby.');
  // Lands 18187 and 5162 meet on the brick landing. Continuing straight
  // up 5186 is a separate climb with a ramp back to the garden entrance.
  const {podium,pond,gardenSteps,gardenRamp,pondNorth,pondSouth}=levels;
  mark('stepTop',...levels.steps.at(-1),'Sun Yat-sen Steps · 2/F');
  mark('gardenFork',...podium[0],'Knowles · 2/F landing');
  mark('gardenUpper',...gardenSteps.at(-1),'Upper garden steps');
  mark('pondTurn',...pond[0],'Mong Kwok Ping Garden');
  mark('pondWest',...pond[5],'Lily Pond · far end of the bridge');
  mark('pondFork',...pond[9],'Lily Pond · garden fork');
  mark('pondBend',...pondNorth[1],'Garden path by Knowles');
  mark('pondEast',...levels.shore[10],'East garden path');
  mark('LILY',...pond.at(-1),'Lily Pond · east bank');
  knowlesInside({mark,path,link});
  shawPodium({mark,path,link});
  raysonRoute({mark,path});
  leeBuilding({mark,path,link});
  yuetMing({mark,path,link,grid});
  mengWah({mark,path,link,grid});
  kkLeung({mark,path,link});
  path('SYS','stepTop','stairs',1.284,
    'Go up the broad brick steps to the 2/F podium. The high bridge is above you.',
    'Take the brick steps down to Sun Yat-sen Place.',...levels.steps.slice(0,-1));
  path('stepTop','gardenFork','brick',1.206,
    'Cross the brick landing towards the pale paving.',
    'Head across the landing to the broad brick steps.');
  path('gardenFork','pondTurn','walk',.684,
    'Follow the brick path past the Knowles entrance. Turn right into the garden.',
    'Pass the Knowles entrance on your right and cross the brick landing.',...podium.slice(1));
  path('gardenFork','gardenUpper','stairs',.534,
    'Climb the shallow steps beyond the brick landing.',
    'Take the shallow steps down to the brick landing.',...gardenSteps.slice(0,-1));
  path('gardenUpper','pondTurn','slope',.471,
    'Follow the ramp down to the garden entrance.',
    'Follow the ramp up beside the steps.',...gardenRamp);
  // 5052 uses one timber bridge. 17961 then follows the paved strip
  // between the two pools. The two paths east of that strip meet again.
  path('pondTurn','pondWest','bridge',.493,
    'Cross the wooden bridge and follow the path to the bend.',
    'Cross the wooden bridge uphill towards Knowles.',...pond.slice(1,5));
  path('pondWest','pondFork','walk',.614,
    'Follow the stone path between the two pools.',
    'Follow the stone path between the pools to the wooden bridge.',...pond.slice(6,9));
  path('pondFork','LILY','walk',.614,
    'Stay beside the larger pool and follow its edge to the bend.',
    'Follow the water’s edge to the path between the two pools.',...pond.slice(10,-1));
  path('pondFork','pondBend','walk',.704,
    'Take the path beside the smaller pool.',
    'Follow the smaller pool to the path between the two pools.',pondNorth[0]);
  path('pondBend','LILY','walk',.704,
    'Follow the garden path to the larger pool.',
    'Follow the garden path towards Knowles.',pondNorth[2]);
  path('pondWest','pondEast','walk',.604,
    'Walk around the larger pool with the water on your left.',
    'Keep the water on your right and follow the bank towards the wooden bridge.',...pondSouth);
  mark('LE',44.031,34.832,80.91,'Library Extension · G/F stair');
  mark('leLow',38.815,43.884,74.64,'Library Extension · LG1');
  mark('MB',38.724,63.884,74.64,'Main Building · rear bridge');
  // End the walking strip before the projecting handrail return.
  // The fitted floor polygons keep the wider G/F passage open.
  path('underLibrary','LE','walk',.733,
    'Continue past the glass doors. Follow the lecture rooms sign by the lift.',
    'Walk past the lift. The glass entrance will be on your right.',[47.2,35.415,80.91]);
  // HKU Estates route 7, New Wing lift 1. The CSCL plan shows the LG1 lift beside LE2,
  // opening to the passage behind the stair. Join the same upper landing
  // before the entrance to the bridge, keeping both routes outside the gates.
  mark('leTurn',27.09,34.716,74.64,'Library Extension · foot of stairs');
  mark('leUpperLift',...extensionLift.ground,'New Wing lift · G/F');
  mark('leLowerLift',...extensionLift.lg1,'New Wing lift · LG1');
  path('LE','leUpperLift','walk',.876,
    'Use the New Wing lift beside the lecture room stairs.',
    'Leave the lift and follow the G/F passage towards the glass entrance.',
    [44.031,34.068,80.91]);
  link('leUpperLift','leLowerLift','lift',
    'Press LG1 for the lecture rooms and Main Building bridge.',
    'Press G/F for Sun Yat-sen Place and Main Library.',['transfer']);
  // The flights have a central handrail. Keep both directions in the
  // open southern lane, with the landing turn clear of the red returns.
  path('LE','leTurn','stairs',.586,
    'Take both flights down to LG1 and step clear of the handrail at the bottom.',
    'Take both flights up to G/F. The New Wing lift is beside the top landing.',
    [43.116,34.832,80.91],[42.57,34.708,80.91],[36.8,34.708,77.775],
    [34.44,34.708,77.775],[28.67,34.708,74.64],[28.082,34.716,74.64]);
  libraryExtension({mark,path});
  // Stop the strip short of the jambs. Beyond the marker, the specific
  // landing and stair polygons provide the manual walking heights.
  path('leLow','MB','bridge',1.044,
    'Cross to the Main Building rear entrance. The lift is before the steps down to 3/F.',
    'Take the bridge back to Library Extension. Follow the LG1 lecture hall signs.',
    [38.815,45.13,74.64],[38.769,54.77,74.64]);
  // A pair of shallow risers connects the public forecourt to the south
  // portico. The surveyed descending path 5353 goes underneath, past it.
  mainBuilding({mark,path,link});
  mark('HHY',38.901,152.114,57.695,'Hung Hing Ying · portico');
  path('mbFront','HHY','stairs',.751,
    'Cross the forecourt towards the dome. Go up the two shallow steps between the columns.',
    'Take the two steps down. Cross the forecourt towards the arched Main Building entrance.',
    [38.78,142.246,57.419],[38.92,145.17,57.419],[38.92,149.517,57.419],[38.92,150.307,57.695]);
  path('turn','libFork','bridge',1.74,
    'At Innovation Wing One, follow the library sign. Stay on the upper walkway, past the stairs.',
    'Pass the stairs towards Innovation Wing One and Upper University Street.',
    [8.32,-29.5,91.61],[8.32,-23.34,91.61],[8.25,-20.26,91.61]);
  path('libFork','greenRoof','bridge',1.52,
    'Take the glass-roofed link towards the library. Follow the slope to the garden.',
    'Follow the covered ramp to the junction with the escalators.',
    [4.18,-15.42,91.61],[.1,-10.53,91.61],[.1,-8.82,91.61],[.08,0,90.86],[.1,4.16,90.61]);
  path('greenRoof','LIB','brick',1.6,
    'Turn right at the lawn. The glass doors are beside the book return.',
    'With the library behind you, turn left for the covered ramp.',
    [.14,23.17,89.635],[.11,24.82,89.635],[.54,25.98,89.635],[1.23,26.47,89.635]);

  // Lands Department links 2045, 2275, 2438 (down), 2121 (up) and 2439.
  // The transition zones are reconstructed from the step pitch and photos.
  path('libFork','libraryHigh','bridge',1.61,
    'Head towards the two escalators. The lift is to their left.',
    'Keep left for University Street or right for the library’s Green Roof.');
  const run=(y0,y1)=>[[15.22,y0,91.61],[16.89,y0,91.61],[18.74,y0,91.61],[36.88,y1,81.15],[38.73,y1,81.15]];
  const back=[[40.32,-19.49,81.15],...run(-19.47,-19.51).reverse(),[13.63,-19.45,91.61]];
  link('libraryHigh','libraryLow','escalator',
    'Ride down to the library café level under the glass canopy.',
    'Ride up to Upper University Street. Watch for the library sign by the lift.',
    ['site',.557,back.map(q=>grid(...q))],...run(-17.44,-17.4).map(q=>grid(...q)));
  path('libraryHigh','liftWest','walk',.97,
    'Go left of the escalators to the lift.',
    'Head back towards the library junction.',
    [11.78,-14.89,91.61],[13.61,-14.85,91.61]);
  link('liftWest','liftFoot','lift','Press G/F for Sun Yat-sen Place. Leave towards the library café.',
    'Press 2/F for Upper University Street.',['transfer']);
  path('liftFoot','coffee','walk',.74,
    'Stay beside the escalators. Follow the pale strip along the library wall.',
    'Walk beside the escalators to the lift at the far end.',
    [19.34,-14.904,81.15],[36,-14.652,81.15],[51,-14.57,81.15]);
  path('libraryLow','coffee','brick',1.03,
    'Walk under the University Street sign. Bear left past the end of the rail.',
    'Bear right under the University Street sign towards the escalators.',
    [50.97,-17.47,81.15],[52.18,-17.18,81.15],[53.56,-15.42,81.15]);
  // The public footpath line bends inside the Old Wing one bay early.
  // TELI MC_SYSS_17 and VFfmt_U3FmA at 7:35–7:55 show one straight
  // opening in the last bay, with café windows before and after the turn.
  // Change the cue just after the bend, while the sign is still ahead.
  path('coffee','coffeeCorner','brick',1.48,
    'Follow the café windows. Turn left under the glass canopy, just before the white slats.',
    'Turn right under the glass canopy, past the café windows.',
    [60.42,-14.57,81.15],[62.19,-14.29,81.15],[63.48,-13.49,81.15]);
  path('coffeeCorner','UCR','brick',1.48,
    'Look for the lit café sign on your left. The entrance is beside it.',
    'Walk away from the square with the café on your right.',
    [64.04,-10.57,81.15]);
  path('UCR','oldWingTurn','brick',1.84,
    'Follow the café windows to the glass doors. Turn right towards the steps.',
    'Follow the café windows. Look for the lit sign on your right.',
    [64.04,2.96,81.15]);
  path('oldWingTurn','libSquare','brick',1.84,
    'Continue straight through the passage into Sun Yat-sen Place. The steps are on your right.',
    'Enter the covered passage by the steps. Turn left opposite the glass doors.',
    [64.04,9.486,80.91],[64.36,10.982,80.91]);
  path('oldWingTurn','LBOW','brick',1.17,
    'Walk to the opening facing the steps.',
    'Walk towards the glass doors.');
}

// A low oblique look from the public side of the doorway. Offset the aim
// towards the space behind the information panel. The map keeps a wide view.
// These search views look along the public aisle. The walk ends facing
// a particular lift or door, so its final bearing is independent.
const aisleFaces={C1:south,CWLC:south,KBSB:south,CRT:east,cpdRRSLG:east};
const podiumViews={
  ...westViews,...centennialViews,
  A1:[-76.978,31.102,57.072,.178,9.248],
  hwLiftsG:[-66.522,-17.771,65.601,.898,3.22],
  hwLifts4:[-66.522,-17.771,86.904,.898,3.22],
  hwLifts5:[-66.522,-17.771,93.343,.898,3.22],
  hwstairs:[-80.884,-34.665,87.269,-.23,8.34],
  hwFaculty5:[-77.036,-21.137,91.641,.016,2.492],
  hwFacultyG:[-77.036,-20.837,65.501,.034,3.196],
  'HWG13/G14':[-87.364,-16.224,65.538,-.299,4.468],
  KBSB:[-36.147,37.76,69.328,.039,15.541],
  A2:[-71.475,23.11,92.745,0,6.32],
  iw:[10.938,-37.996,93.195,.072],
  iw2:[60.798,levels.shaw.doors+.27,93.189,.409,4.835],
  RHT:[116.806,levels.shaw.doors-.08,93.278,-.146,6.043],
  RMS:[124.566,levels.shaw.doors-.071,93.16,.081],
  RRS:[76.421,levels.shaw.doors-.056,93.231,.062],
  TL3:[47.91,-122.25,115.745,.045,4.81],
  JL:[4.28,-53.9,93.22,-.841,5.057],
  SHGM:[12.2,-53.96,93.25,.025,4.021],
  GH:[21.65,-125.42,109.03,.005,3.31],
  HOC:[...levels.shaw.huiDoors,93.217,.157,4.68]
};
// The wide views reserve the left of the frame for the place sheet. In
// portrait the sheet is below the scene. Align with the bilingual lettering
// in frontage.py, staying west of the Run Run Shaw pier and under its lamps.
const shawDoors=levels.shaw.doors;
const portraitEntries={
  // From the gallery look diagonally at the first east lift. A straight
  // portrait along the aisle only shows the exit between the two banks.
  CRT:[-309.59,42.50,92.075,-312.29,37.22,92.69],
  cpdRRSLG:[-309.85,42.20,86.31,-312.41,39.55,86.665],
  RRS:[75.074,shawDoors,92.36,73.35,shawDoors+11.05,92.55],
  // Look past the stair enclosure at the west end of the theatre doors.
  RHT:[115.41,shawDoors,92.05,117.21,shawDoors+13.32,93.235],
  RMS:[123.05,shawDoors,92.04,123.05,shawDoors+8.70,93.235]
};
export function hasPortraitEntry(id){return Object.hasOwn(portraitEntries,id)}
function lookFrom(x,y,z,a,b,c){
  const [e,n]=grid(x,y,z),[i,j]=grid(a,b,c);
  return {center:[e,z,-n],az:Math.atan2(i-e,n-j),tilt:Math.atan2(Math.hypot(i-e,n-j),c-z),range:Math.hypot(i-e,n-j,c-z)};
}
export function entryView(id,portrait){
  if(portrait&&hasPortraitEntry(id))return lookFrom(...portraitEntries[id]);
  if(id==='CPD-1.42'){
    // Only the area is confirmed. From the east approach aisle, include
    // the neighbouring 1.43 plate without placing a door or moving the stop.
    const {target:[x,y],height:h}=podiumRooms.get(id);
    return lookFrom(x,y,h+.66,x+6.55,y-1.35,h+1.625);
  }
  if(id==='HW'){
    // Frame the descent to Pok Fu Lam Road and A1 in the same view as
    // University Street. Room searches continue to use their own landings.
    const [e,n,h]=grid(-90.27,.969,83.598);
    return {center:[e,h,-n],az:Math.atan2(...north)+.492,tilt:1.248,range:105.4};
  }
  // Stay on the approach side of the road. A high orbit here frames
  // the two overlapping bridges and hides the stairs at street level.
  const pavement={
    a1Overpass:[-108.37,23.657,56.994,-116.649,26.634,56.397],
    a1West:[-137.19,31.28,56.129,-149.96,32.489,56.098],
    a1Street:[-78.419,40.14,56.588,-62.871,55.39,58.193]
  }[id];
  if(pavement)return lookFrom(...pavement);
  if(podiumViews[id]){
    const [x,y,z,delta,range=7.149]=podiumViews[id];
    const [e,n]=grid(x,y,z);
    return {center:[e,z,-n],az:Math.atan2(...(aisleFaces[id]||faces[id]))+delta,tilt:1.564,range};
  }
  if(id==='EAST'){
    // Aim slightly below the lintel so the near-orbit limit keeps the
    // viewpoint on the pavement at the same eye height as the walker.
    const [e,n,h]=grid(145.92,70.18,54.07);
    return {center:[e,h,-n],az:Math.atan2(...faces.EAST),tilt:1.804,range:11.838};
  }
  if(id==='mbFront'){
    const [e,n,h]=grid(40.485,138.924,60.446);
    return {center:[e,h,-n],az:Math.atan2(...north)+.149,tilt:1.706,range:10.391};
  }
  if(id==='HHY'){
    const [e,n,h]=grid(37.308,151.885,59.751);
    return {center:[e,h,-n],az:Math.atan2(...south)+.165,tilt:1.645,range:9.89};
  }
  if(id==='SYS'){
    const [e,n,h]=grid(76.592,5.48,88.919);
    return {center:[e,h,-n],az:Math.atan2(...north)+.122,tilt:1.802,range:25.017};
  }
  if(id==='LILY'){
    const [e,n,h]=grid(106.513,-34.751,85.862);
    return {center:[e,h,-n],az:Math.atan2(...east)-.097,tilt:1.139,range:11.172};
  }
  if(id==='UCR'){
    const [e,n,h]=grid(60.303,-5.887,82.663);
    return {center:[e,h,-n],az:Math.atan2(...east)+.21,tilt:1.55,range:5.571};
  }
  if(id==='LBOW'){
    // From the steps, frame the whole reveal beside the place card.
    const [e,n,h]=grid(67.48,3.331,82.63);
    return {center:[e,h,-n],az:Math.atan2(...east)+.527,tilt:1.55,range:6.57};
  }
  if(id!=='LIB'&&id!=='LIBG')return;
  const upper=id==='LIB';
  const [x,y,h]=upper?[6.854,26.63,89.635]:[51.08,28.84,80.91];
  const shift=portrait?0:1.39;
  const [e,n]=grid(x-(upper?0:shift),y+(upper?shift:0),h);
  const range=portrait?(upper?11.79:10.33):7.52;
  return {center:[e,h+(portrait?.761:1.625),-n],az:Math.atan2(...faces[id])+(upper?-.139:.178),tilt:portrait?1.418:1.457,range};
}

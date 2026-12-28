// Walk the same metric footprint that is shown on the indoor plan.
// gridOrigin is the sheet centre in the east/north campus drawing. Plan Y
// increases southward. Its pixels have already been converted to metres.
import {teachingDoors,teachingStops} from './teachingDoors.js';
import plans from '../inside/plans.json';
export const podiumRooms=new Map();
const commons=plans.filter(p=>p.b==='CWLC');
export const foyer=commons.find(p=>p.key==='1');
for(const p of plans){
  if(!p.gridOrigin||(p.b!=='CPD'&&p.b!=='CWLC'))continue;
  const [e,n]=p.gridOrigin;
  const point=([x,y])=>[e+x,n-y];
  for(const r of p.rooms){
    const code=r.codes[0],door=r.doors[0];
    const stop=point(door?.stop??(p.ascent?r.route.at(-1):r.arrival));
    const target=door?point(door.at):point(r.labelAt);
    const gap=Math.hypot(stop[0]-target[0],stop[1]-target[1]);
    const normal=stop.map((t,i)=>(t-target[i])/gap);
    podiumRooms.set(code,{stop,target,normal,gap,level:p.key,height:p.streetHeight,arrivalPitch:r.arrivalPitch??(p.b==='CWLC'?-.028:.057),area:!door});
  }
}
export function lectureCentre({mark,path,link},LG,G){
  function corner(id,x,n,label){mark(id,x,n,LG,label)}
  function join(a,b,there,back,...middle){
    path(a,b,'walk',.76,there,back,...middle.map(([e,n])=>[e,n,LG]));
  }
  corner('nwLG',-355.769,35.551,'Lecture halls · north-west corner');
  corner('swLG',-355.631,1.217,'LG.35 · west corridor');
  corner('southLG',-330.202,1.332,'LG.16 · south corridor');
  corner('rrsLG',-324.532,36.535,'LG/F · escalator side');
  corner('blackBox',-292.393,37.06,'Black Box junction');
  corner('neLG',-260.174,37.518,'LG.61 · east corridor');
  corner('cytLG',-371.976,-3.488,'Cheng Yu Tung Tower lifts · LG/F');
  corner('archLG',-355.477,-4.598,'LG.34 · arch by the lift lobby');
  link('cytLG','CCT','lift','Take the Cheng Yu Tung lift to G/F.',
    'Take the Cheng Yu Tung lift to LG/F and leave by the east end.',['transfer']);
  join('insideLG','rrsLG','Turn towards the blue escalators.','Follow the tiled passage to the escalator foyer.');
  join('rrsLG','nwLG','Keep the four lecture halls on your left.','Walk towards the blue escalators with the lecture halls on your right.',
       [-331.327,35.689],[-340.239,35.536],[-350.679,35.644]);
  join('nwLG','swLG','Turn down the passage past LG.10 and LG.09.','Follow the west passage with LG.09 on your right.');
  join('swLG','archLG','Continue towards LG.34.','Leave the lift passage towards LG.35.');
  join('archLG','cytLG','Enter the open arch between LG.34 and LG.21. Continue into the wood-panelled lift hall.',
    'Walk out past the timber panels and through the open arch beside LG.34.',
    [-355.702,-7.04],[-357.722,-7.262],[-359.518,-7.262],[-364.568,-5.93],[-368.721,-4.82]);
  join('westLG','southLG','Follow the passage towards LG.16.','Head for the corner of the Grand Hall.');
  join('southLG','swLG','Continue beneath the lecture hall signs towards LG.35.','Keep to the south side of the four lecture halls.',[-350.83,1.4]);
  join('insideLG','blackBox','Keep to the passage towards the Black Box theatre.','Follow signs to the Grand Hall foyer.',[-309.51,37.156]);
  join('blackBox','neLG','Continue past LG.59 and LG.60.','Pass LG.60 and LG.59 towards the Black Box theatre.',[-282.4,37.202],[-276.88,37.254]);
  join('neLG','pickupLG','Follow the east side of the Grand Hall towards the bistro.','Walk past LG.64 to LG.61. Keep the Grand Hall on your left.',[-260.151,17.414],[-259.414,2.4]);
  // Each room branches off the through path. No classroom or shop
  // threshold can become a shortcut between two corridors.
  function room(id,from,...via){
    const [number,other]=id.split('/');
    const code='CPD-'+number,entry=teachingDoors.get(code)[other?1:0];
    const {point,label}=teachingStops.get(entry);
    mark(entry,...point,code+(label?' · '+label:''));
    let guide='Follow the passage to '+number+'. Check the number beside the door.';
    if(number==='LG.20')guide='Face the two doors beside the LG.18 corner. LG.20 is on the right by the narrow glass panel.';
    if(number==='LG.36')guide='Pass LG.37 and the double stair doors. LG.36 is the next single door on the right.';
    if(number==='LG.54')guide=other?'This is the exit by LG.59. For entry, use the dark doors on the Run Run Shaw side.':'Look for the dark Black Box doors at the end of the timber wall.';
    if(number==='LG.01')guide='Look for the glass doors opposite the wooden Lee Shau Kee Lecture Centre wall.';
    path(from,entry,'walk',.5,guide,'Return to the passage outside '+number+'.',...via.map(([x,y])=>[x,y,point[2]]));
  }
  room('LG.01','hall');
  room('LG.07','rrsLG',[-325.333,30.263]);
  room('LG.08','southLG',[-328.424,2.342]);
  room('LG.09','swLG',[-355.727,9.613]);
  room('LG.10','nwLG',[-355.77,30.263]);
  room('LG.16','southLG');
  room('LG.17','swLG',[-351.222,1.29]);
  room('LG.18','southLG',[-330.102,-1.49]);
  room('LG.20','swLG',[-350.248,1.336]);
  room('LG.21','archLG');
  room('LG.34','archLG');
  room('LG.35','swLG',[-355.705,7.281]);
  room('LG.36','nwLG',[-355.781,22.974]);
  room('LG.37','nwLG',[-355.769,27.27]);
  for(const id of [39,40,41,42])room('LG.'+id,id<41?'nwLG':'rrsLG');
  room('LG.46','rrsLG',[-324.532,46.56],[-324.382,56.69]);
  room('LG.54','blackBox');
  room('LG.59','blackBox',[-282.4,37.202],[-277.36,37.244]);
  room('LG.60','neLG',[-262.769,37.5]);
  for(const id of [61,62,63,64])room('LG.'+id,'neLG');
  mark('lawG',-354.299,-2.826,G,'G.02 and G.03 · glazed foyer');
  path('pondG','lawG','walk',.53,'Enter through the glazed doors beside the water feature.',
    'Go out through the glass doors to Upper University Street.',[-353.491,-.616,G]);
  room('G.01','pondG',[-350.108,.397],[-348.871,-1.895],[-348.583,-4.936],[-346.587,-5.038]);
  room('G.02','lawG');
  room('G.02/2','lawG',[-352.865,-2.733],[-350.578,-3.105]);
  room('LG.01/2','hall',[-323.75,16.273]);
  room('LG.17/2','swLG',[-351.222,1.29]);
  room('LG.18/2','swLG',[-351.222,1.29]);
  room('LG.54/2','blackBox',[-282.4,37.202],[-276.142,37.263]);
  room('LG.59/2','blackBox',[-282.4,37.202],[-271.818,37.311]);
  room('LG.62/2','neLG',[-260.106,31.535]);
  room('G.03','lawG',[-355.916,-3.175],[-357.822,-2.593]);
}

/** Both stairs are physical walks. The same plan paths also drive the
 * cutaway view, so a floor change never silently moves a visitor. */
export function learningCommons({mark,path}){
  for(const {key,ascent,rooms,gridOrigin:[e,n],streetHeight:h} of commons){
    const landing='cw'+key,first=key==='1';
    mark(landing,...ascent.at(-1),'Chi Wah · '+key+'/F landing');
    path(first?'CWLC':'cw1',landing,'stairs',.63,
      first?'Check access at the gates, then follow the curved white stairs up to 1/F.':'Turn back at the landing and take the next curved flight up to 2/F.',
      first?'Follow the curved stair down to the ground-floor lobby.':'Take the curved stair down to 1/F.',
      ...ascent.slice(0,-1));
    for(const room of rooms){
      const code=room.codes[0],{stop}=podiumRooms.get(code);
      mark(code,...stop,h,room.openSpace?code:code+' area');
      path(landing,code,'walk',.397,room.notes,'Return to the curved stairs on '+key+'/F.',
        ...room.route.slice(1,-1).map(([x,y])=>[e+x,n-y,h]));
    }
  }
}

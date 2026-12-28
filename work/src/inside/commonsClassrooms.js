// Room details from ITS's two views of 2.25 and the Digital Literacy
// Laboratory photographs. Orient the interiors relative to the corridor.
// Desks and the central column are visual cues, not a surveyed seating plan.
import * as T from 'three';
import {add,along,tangent} from './batch.js';
import {place,frontage,rounded,panel,spot,white,metal,ink,xyz,jamb,pane,print,type} from './commonsParts.js';
import {studyChair,swivelChair} from './commonsSeats.js';
import {table,chair,display,coffeeTable,monitor} from './commonsFurniture.js';
import {projectedSlide} from './teaching.js';

const navy=0x214055,walnut=0xb0653b;

function carpet(b,at,n,w,d,wide){
  // Broad blue carpet squares in 2.25, ashlar planks in 2.77.
  const cols=wide?13:19,rows=wide?10:8;
  const sw=w/cols,sd=d/rows;
  const colours=wide?[0x42728e,0x487e93,0x6496ad,0x92afbb,0x417281,0x5e7c99]:
    [0xaaa7a1,0xb7b6af,0x9c9c96,0xb2b0a9,0x969492];
  for(let i=0;i<cols;i++)for(let j=-1;j<rows;j++){
    const shift=!wide&&i%2?.5:0;
    const a=Math.max(0,j+shift),z=Math.min(rows,j+1+shift);
    if(a>=z)continue;
    const c=at((i+.5)*sw-w/2,(a+z)*sd/2-d/2);
    const tint=colours[Math.floor((Math.sin(i*123+j*23)*.5+.5)*colours.length)%colours.length];
    const tile=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>place(c,n,u*sw*.5,v*(z-a)*sd*.5));
    b.plate(tile,.018,tint,'stripe');
  }
}
function teachingWall(b,p,n,w){
  b.box(p,1.58,w,1.43,.042,0x9e9d96,'metal',n);
  b.box(add(p,n,.026),1.58,w-.037,1.391,.012,0xf7f8f5,'solid',n);
  b.box(add(p,n,.069),.878,w-.058,.017,.084,metal,'metal',n);
  for(let i=0;i<3;i++)b.box(place(p,n,-.612+i*.175,.069),.897,.119,.023,.022,[navy,ink,0xc43d34][i],'solid',n);
}
function panelledPier({b,above},p,n){
  b.box(p,1.313,1.131,2.627,1.126,ink,'solid',n);
  above.box(p,2.925,1.131,.607,1.126,ink,'solid',n);
  for(const face of [n,[-n[1],n[0]],[-n[0],-n[1]],[n[1],-n[0]]]){
    for(const [cy,height] of [[.545,1.047],[1.609,1.06],[2.667,1.042]]){
      const batch=cy>2?above:b;
      for(const [u,w,colour] of [[-.318,.494,navy],[.251,.625,walnut]]){
        batch.box(place(p,face,u,.576),cy,w,height,.024,colour,colour===navy?'solid':'veneer',face);
      }
    }
    b.box(place(p,face,-.349,.594),.21,.398,.292,.024,0xc7c9c8,'brushed',face);
    above.box(place(p,face,-.101,.597),2.686,.056,1.047,.022,0xf0ad2b,'solid',face);
  }
}
// Three inset table sections, colour-coded connection units and a coiled
// lead. Their locations are cues from the two ITS photographs.
function connections(b,c,n,colour){
  for(const u of [-.674,0,.674]){
    const q=along(c,n,u);
    for(const sign of [-1,1]){
      b.box(along(q,n,sign*.332),.771,.003,.002,1.184,0x956743,'solid',n);
      b.box(add(q,n,sign*.59),.771,.662,.002,.003,0x956743,'solid',n);
    }
  }
  for(const u of [-.366,.366]){
    const q=along(c,n,u);
    b.post(q,.777,.012,.119,0x514941,'metal');
    b.post(q,.784,.005,.111,metal,'brushed');
    b.oval(q,.786,.105,.083,.105,colour,'metal');
    for(const s of [-1,1]){
      b.box(add(q,n,s*.048),.797,.043,.021,.008,ink,'solid',n);
      b.box(place(q,n,.012,s*.053),.801,.013,.004,.004,0xc3d2e2,'lamp',n);
    }
  }
  const centre=place(c,n,-.218,.136);
  const remote=place(c,n,-.084,.154);
  panel(b,rounded(remote,.064,.135,.032,n),.774,.798,ink);
  for(let i=0;i<3;i++)b.post(add(remote,n,(i-1)*.033),.799,.005,.019,metal,'solid');
  let previous=xyz(place(c,n,-.358,.044),.799);
  for(let i=0;i<=34;i++){
    const angle=-2.69+i*.367;
    const p=place(centre,n,Math.cos(angle)*.097,i*.00053+.052*Math.sin(angle));
    const next=xyz(p,.775+i*.00021);
    b.deck(previous,next,.006,.006,ink,'solid',.002);
    previous=next;
  }
  b.deck(previous,xyz(add(remote,n,-.056),.782),.006,.006,ink);
}
function tableDisplay(b,p,n){
  // Narrow mount, vents and fasteners on the exposed reverse of each LCD.
  const dark=0x49494b;
  b.box(p,.647,.331,1.218,.091,dark,'metal',n);
  b.box(p,.044,.772,.044,.515,ink,'metal',n);
  display(b,p,n,1.296,1.14);
  b.box(add(p,n,-.044),1.296,1.116,.636,.016,0x656867,'metal',n);
  b.box(add(p,n,-.078),1.293,.722,.464,.065,dark,'solid',n);
  b.box(add(p,n,-.115),1.053,.181,.551,.046,0x67696b,'brushed',n);
  for(let i=-6;i<=6;i++){
    b.box(place(p,n,i*.046,-.114),1.471,.031,.006,.012,ink,'solid',n);
  }
  for(const sign of [-1,1]){
    const end=place(p,n,.111*sign,-.109);
    b.box(end,1.302,.017,.297,.016,metal,'metal',n);
    for(const y of [1.434,1.18])b.box(add(end,n,-.013),y,.011,.011,.012,ink,'metal',n);
    b.pipe(xyz(place(p,n,.217*sign,-.104),1.098),xyz(place(p,n,.073*sign,-.111),.851),.009,ink);
  }
}
// Keep the projector feeds tied to the same surfaces as the furniture.
// ITS shows the same presentation on the table displays and both walls.
const blue=0x2151a4,green=0x76b339,yellow=0xefab21,red=0xbd3839;
const groups=[
  [-4.005,-2.949,blue,6],[-1.222,-2.949,green,6],[1.296,-2.949,yellow,4],[3.941,-2.949,red,6],
  [-3.676,2.238,red,4],[0,2.238,yellow,6],[3.676,2.238,blue,4]
];
function screens(at,n,w,d){
  return [[at(.48,d/2-.263),[-n[0],-n[1]]],[at(w/2-.329,.122),[-n[1],n[0]]]];
}
const tableEnd=(q,n)=>add(q,n,1.254);
const mobileFace=[-1,0];
// The podium return in 2.77 projects up to 39 cm inside the nominal
// room edge. Seat the writing surface and its projection on the lining.
const lining=.442;
const mobileBoard=(c,d)=>place(c,mobileFace,-.73,-d/2+lining+.028);

// Only allocate the projected images while this preview is open. The
// room, screen housings and blank writing surfaces live in the district.
export function teachingProjection(r){
  if(r.layout!=='active')return;
  const {c,n,width:w,depth:d}=frontage(r),code=r.codes[0];
  const slides=new T.Group();
  slides.name='Projection · '+code;
  function image(p,normal,height,width,offset){
    const source=slides.children[0];
    const mesh=source?source.clone():projectedSlide(slides,0,0,0,1,9/16,{code});
    if(source)slides.add(mesh);
    mesh.position.set(...xyz(add(p,normal,offset),height));
    mesh.rotation.set(0,Math.atan2(...normal),0);
    mesh.scale.setScalar(width);
  }
  if(code==='CPD-2.25'){
    const at=(u,v)=>place(c,n,u,v);
    for(const [p,normal] of screens(at,n,w,d))image(p,normal,1.861,3.24,.032);
    for(const [u,v] of groups)image(tableEnd(at(u,v),n),[-n[0],-n[1]],1.296,1.078,.057);
  }else{
    // 2.77 has a ceiling projector. The photo doesn't show the front
    // wall, so use the existing estimated board without adding a screen.
    image(mobileBoard(c,w),mobileFace,1.58,2.28,.038);
  }
  return slides;
}

function activeRoom({b,above},at,n,w,d){
  const reverse=n.map(x=>-x);
  const centre=at(0,0);
  carpet(b,at,n,w,d,true);
  // An outside ribbon of windows admits daylight across the tables.
  const sill=at(0,-d/2+.157);
  b.box(sill,.421,w-.19,.827,.153,white,'solid',n);
  b.box(sill,.835,w-.186,.046,.263,0xefeae1,'solid',n);
  above.box(sill,2.897,w-.147,.594,.174,white,'solid',n);
  for(let i=-3;i<4;i++)b.box(along(sill,n,i*1.594),1.757,.062,1.842,.167,white,'metal',n);
  b.lighting?.opening(along(sill,n,-w*.47),along(sill,n,w*.47));
  panelledPier({b,above},centre,n);
  for(const side of [-1,1]){
    const inward=[-side*n[1],side*n[0]];
    const edge=at(side*(w*.5-.168),0);
    for(let j=-4;j<=4;j++){
      const panel=add(edge,n,j*1.098);
      const dark=(j+side*3)%3===0;
      b.box(panel,1.29,1.089,2.572,.102,dark?navy:walnut,dark?'solid':'veneer',inward);
      above.box(panel,2.869,1.089,.572,.102,dark?walnut:navy,dark?'veneer':'solid',inward);
      if(Math.abs(j)===3||j===0){
        b.box(add(panel,inward,.062),1.197,.159,2.171,.031,0x9fb637,'solid',inward);
        above.box(add(panel,inward,.062),2.704,.159,.853,.031,j===0?0xe53f73:0xf3c329,'solid',inward);
      }
    }
    teachingWall(b,add(edge,inward,.104),inward,4.89);
    const door=add(edge,n,-3.991);
    b.box(add(door,inward,.056),1.133,1.002,2.232,.045,0x583220,'veneer',inward);
    b.box(add(door,inward,.084),1.115,.899,2.137,.03,0xa4623a,'veneer',inward);
    b.box(place(door,inward,.154,.105),1.52,.168,.693,.012,0xb6c7cd,'glass',inward);
    b.box(place(door,inward,.313,.128),1.092,.131,.039,.04,metal,'metal',inward);
  }
  // Both ITS views look along the windows. The displays sit on the
  // short ends, facing the glazing. Four visible groups down the window
  // row. The opposite row is interrupted by the pier and the console.
  const transverse=[-n[1],n[0]];
  for(const [x,z,colour,count] of groups){
    const q=at(x,z);
    table(b,q,2.16,1.298,transverse,0xffdfb9);
    for(const s of [-1,1])for(let i=0;i<count/2;i++){
      const u=(i+.5-count*.25)*.69;
      // Pull the window chairs in under the table edge. Keep a passing
      // gap between blue and green, joining the sill and centre aisles.
      const reach=z<0?.789+.012*Math.cos(u*7+s):.878+.046*Math.cos(u*7+s);
      const pos=place(q,transverse,u,s*reach);
      studyChair(b,pos,transverse.map(x=>-s*x),0x262a30,true);
    }
    connections(b,q,transverse,colour);
    tableDisplay(b,tableEnd(q,n),reverse);
  }
  // Timber instructor console, separate from the collaboration tables.
  const instructor=at(-1.952,-.747);
  b.box(instructor,.494,1.769,.954,.687,0xe4bb86,'veneer',n);
  panel(b,rounded(instructor,1.88,.784,.087,n),.956,1.005,0xefd1a3,'veneer');
  monitor(b,place(instructor,n,.344,-.104),n,1.007);
  b.box(place(instructor,n,-.421,.085),1.035,.215,.051,.16,0x575853,'metal',n);
  for(const s of [-1,1])b.box(place(instructor,n,-.42+s*.047,.081),1.061,.045,.008,.083,0xb4b7bc,'solid',n);
  // The two suspended screens occupy perpendicular walls.
  for(const [p,v] of screens(at,n,w,d)){
    const projector=add(p,v,2.73);
    above.post(projector,2.94,.372,.072,metal,'metal');
    above.box(projector,2.794,.342,.128,.391,ink,'solid',v);
    above.box(add(projector,v,-.201),2.795,.087,.082,.023,0x50606a,'metal',v);
    b.box(p,1.87,3.327,1.933,.033,0x333337,'solid',v);
    b.box(add(p,v,.02),1.861,3.271,1.855,.012,0xf2f0e7,'solid',v);
    above.box(p,2.903,3.609,.123,.174,white,'solid',v);
    b.box(p,.919,3.367,.041,.051,metal,'metal',v);
  }
  const tracking=at(-2.198,1.113);
  above.post(tracking,2.922,.261,.087,metal,'metal');
  above.box(tracking,2.797,.234,.111,.186,ink,'metal',n);
  above.oval(tracking,2.727,.169,.163,.153,0x343435,'solid');
  above.box(add(tracking,n,-.079),2.72,.071,.056,.017,0x1e2832,'glass',n);
  // White perforated rafts above the seats, separated by black channels.
  above.box(centre,3.18,w-.27,.041,d-.23,ink,'solid',n);
  for(let j=-4;j<=4;j++){
    const q=at(0,j*1.137);
    above.box(q,3.099,w-.501,.096,.871,0xfaf8ef,'acoustic',n);
    for(let x=-3;x<=3;x++)spot(above,along(q,n,x*1.54),3.045);
  }
}
function mobileRoom({b,above},c,w,d){
  const n=mobileFace,at=(u,v)=>place(c,n,u,v);
  carpet(b,at,n,w,d,false);
  const reverse=n.map(x=>-x);
  // Slender white mobile tables with folding end panels and twin castors.
  // In the ITS view, three files of paired chairs overlap in perspective.
  // The longer middle file reaches nearer the board. Leave the southeast
  // corner free for the instructor, beside the long run of blinds.
  for(const j of [-1,0,1])for(let i=j?1:0;i<4;i++){
    const q=at(j*2.281,(i-1.56)*1.396+.02);
    b.box(q,.743,1.624,.021,.617,0x666668,'metal',n);
    b.box(q,.765,1.626,.024,.618,0xf0ede6,'solid',n);
    const socket=place(q,n,.57,-.212);
    b.box(socket,.782,.13,.012,.065,0x777b7d,'metal',n);
    b.box(socket,.791,.119,.007,.054,0xd0cfc7,'solid',n);
    for(const sign of [-1,1])b.box(along(socket,n,sign*.034),.797,.019,.009,.018,ink,'metal',n);
    b.box(add(q,n,-.218),.536,1.35,.345,.043,white,'solid',n);
    for(const sign of [-1,1]){
      const p=along(q,n,sign*.692);
      b.box(p,.396,.067,.667,.423,white,'solid',n);
      b.box(p,.079,.074,.065,.577,metal,'metal',n);
      const hinge=place(p,n,sign*.037,-.193);
      b.box(hinge,.679,.043,.058,.17,0x545259,'metal',n);
      b.post(hinge,.708,.023,.059,metal,'brushed');
      for(const z of [-.226,.226]){
        const wheel=add(p,n,z);
        b.pipe(xyz(along(wheel,n,-.022),.05),xyz(along(wheel,n,.022),.05),.065,ink);
      }
      swivelChair(b,place(q,n,sign*.419,.537+.032*Math.sin(i+sign)),reverse,0x666875);
    }
    b.lighting?.stamp(q,1.512,.476,n,0,.622,.361);
  }
  const backing=at(0,-d/2+lining-.036);
  b.box(backing,1.51,w-.182,3.02,.072,white,'solid',n);
  above.box(backing,3.126,w-.182,.216,.072,white,'solid',n);
  b.box(add(backing,n,.046),.067,w-.21,.134,.022,metal,'metal',n);
  teachingWall(b,mobileBoard(c,d),n,5.129);
  const consoleAt=at(2.393,-2.127);
  table(b,consoleAt,1.571,.777,n,white);
  studyChair(b,add(consoleAt,n,-.617),n,0x403d4e,true);
  const laptop=place(consoleAt,n,.169,-.031);
  b.box(laptop,.793,.314,.023,.229,0xbcbcbf,'metal',n);
  b.box(add(laptop,n,.113),.902,.315,.22,.015,0x37383c,'metal',n);
  const microphone=along(consoleAt,n,-.372);
  b.post(microphone,.786,.024,.096,ink);
  b.pipe(xyz(microphone,.787),xyz(add(microphone,n,-.109),.997),.009,ink);
  b.pipe(xyz(add(microphone,n,-.109),.997),xyz(add(microphone,n,-.172),1.008),.021,ink);
  // White acoustic tile grid, small square light wells and ceiling projector.
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const p=at(i*2.519,j*2.308);
    above.box(p,3.197,.653,.044,.614,0x959491,'metal',n);
    above.box(p,3.164,.578,.027,.536,0xffffff,'lamp',n);
  }
  const projector=at(-.553,-1.468);
  above.post(projector,3.019,.338,.047,white);
  above.box(projector,2.851,.489,.132,.333,white,'solid',n);
  above.box(add(projector,n,-.162),2.842,.177,.106,.073,ink,'metal',n);
  // Continuous south glazing, and a shorter run on the west. Separate
  // roller shades meet folded fabric beside the piers.
  function shades(from,to,normal){
    b.lighting?.opening(from,to);
    const length=Math.hypot(from[0]-to[0],from[1]-to[1]);
    const dir=[(to[0]-from[0])/length,(to[1]-from[1])/length];
    const span=length/3;
    for(let i=0;i<3;i++){
      const pos=add(from,dir,(i+.5)*span);
      b.box(pos,1.581,span-.035,2.841,.027,0xf1eee5,'fabric',normal);
      b.box(pos,.153,span-.052,.032,.038,0xd4d3c8,'brushed',normal);
      above.box(pos,3.048,span-.014,.118,.172,0xd6d6cc,'metal',normal);
    }
    for(const s of [-1,1])for(let i=0;i<7;i++){
      const x=.049+.078*i;
      const v=add(normal.map(a=>a*.665),dir,i%2?.74685:-.74685);
      const p=add(add(from,dir,s<0?x:length-x),normal,.087);
      b.box(p,1.529,.118,2.95,.027,i%2?0xcac6bd:0xe7e0d5,'fabric',v);
    }
  }
  shades(at(w/2-.195,lining+.006-d/2),at(w/2-.195,d/2-.231),[0,-1]);
  shades(at(-.116,d/2-.169),at(w/2-.242,d/2-.169),reverse);
  for(let i=-5;i<=5;i++){
    above.box(at(i*.644,0),3.212,.012,.022,d-.304,0x9e9e9c,'metal',n);
    above.box(at(0,i*.712),3.212,w-.305,.022,.011,0x9e9e9c,'metal',n);
  }
}
function stand(b,p,n,h,fixture='panel'){
  for(let j=0;j<3;j++){
    const angle=2*Math.PI*j/3;
    b.deck(xyz(place(p,n,.394*Math.cos(angle),.394*Math.sin(angle)),.026),xyz(p,.474),.026,.03,ink,'metal');
  }
  b.post(p,(h+.26)/2,h-.26,.031,ink,'metal');
  b.post(p,h-.347,.144,.049,metal,'metal');
  if(fixture==='camera'){
    b.box(p,h,.226,.148,.28,ink,'solid',n);
    b.box(add(p,n,.174),h,.104,.098,.129,ink,'metal',n);
    b.box(add(p,n,.24),h,.089,.081,.015,0x24394b,'solid',n);
    b.box(add(p,n,-.142),h,.166,.111,.015,0x338264,'solid',n);
    b.box(add(p,n,-.106),h+.116,.031,.106,.039,ink,'metal',n);
    b.box(add(p,n,-.046),h+.164,.041,.036,.236,ink,'metal',n);
    b.pipe(xyz(place(p,n,-.086,-.101),h-.067),xyz(place(p,n,-.173,-.39),h-.211),.019,ink);
    const screen=place(p,n,.221,-.023);
    b.box(screen,h,.227,.156,.039,ink,'metal',n);
    b.box(add(screen,n,-.02),h,.189,.123,.011,0x22674d,'solid',n);
    for(const v of [.064,.122,.19])b.pipe(xyz(add(p,n,v),h),xyz(add(p,n,v+.024),h),.125,0x22232a,'metal');
  }else if(fixture==='preview')return;
  else if(fixture==='reflector'){
    // Lathed reflector with a rolled rim. The lathe's Y axis faces the
    // green screen, perpendicular to the support under the light.
    const profile=[[.079,-.187],[.086,-.133],[.115,-.098],[.231,-.041],
                   [.295,.03],[.327,.123],[.337,.21],[.33,.222],[.096,.019]];
    const geo=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),24);
    const world=new T.Matrix4().makeRotationFromQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(n[0],0,n[1])));
    world.setPosition(p[0],h,p[1]);
    b.emit('solid',geo,world,0x25262a);geo.dispose();
    for(let i=0;i<12;i++){
      const angle=i*Math.PI/6;
      const vertex=([r,y])=>xyz(place(p,n,r*Math.cos(angle),y),h+r*Math.sin(angle));
      for(let j=2;j<8;j++)b.pipe(vertex(profile[j-1]),vertex(profile[j]),.008,0x878a87,'metal');
    }
    b.pipe(xyz(add(p,n,.218),h),xyz(add(p,n,.223),h),.65,0xffffff,'lamp');
  }else{
    b.box(p,h,.514,.418,.206,ink,'solid',n);
    b.box(add(p,n,.106),h,.486,.388,.015,0xffffff,'lamp',n);
  }
}
function production({b,above},at,n,w,d){
  const reverse=n.map(x=>-x);
  // Green at the rear and along the left return. The opposite wall
  // alternates rows of vertical and horizontal acoustic absorbers.
  const side=tangent(n);
  const timber=at(.253-w/2,-d/2+.944);
  b.box(at(-w*.5+.156,-.322),1.486,.12,2.955,d-.984,0x26875d,'solid',n);
  b.box(timber,1.113,.861,2.208,.049,0xab6644,'veneer',side);
  b.box(add(timber,side,.028),1.132,.772,2.066,.018,0xbc805c,'veneer',side);
  b.box(place(timber,side,.091,.044),1.421,.211,.308,.007,0xd6d3c9,'solid',side);
  b.box(place(timber,side,-.329,.064),1.051,.091,.041,.052,metal,'metal',side);
  for(let i=0;i<3;i++)b.box(place(timber,side,-.554-.137*i,.019),1.297,.071,.074,.037,white,'solid',side);
  // The two chairs and low table are seen both behind the cameras and
  // on the foreground confidence monitor in ITS's recording setup.
  for(const s of [-1,1]){
    const a=-s*.184,v=add(n.map(x=>x*Math.cos(a)),side,Math.sin(a));
    const pos=at(s*.467,-d/2+.632);
    chair(b,pos,v,0xd8d4b6);
    for(const j of [-1,1]){
      b.box(place(pos,v,j*.229,.021),.6,.027,.035,.383,ink,'metal',v);
      b.box(place(pos,v,j*.215,.154),.512,.024,.172,.029,ink,'metal',v);
    }
  }
  coffeeTable(b,at(0,-d/2+.674),.196,.513);
  for(let j=0;j<5;j++)for(let k=0;k<6;k++){
    const q=at(w/2-.146,(k-2.5)*.56);
    for(let i=0;i<9;i++){
      const horizontal=(j+k)%2;
      const p=add(q,n,horizontal?0:.061*(i-4));
      b.box(p,.367+j*.561+(horizontal?.061*(i-4):0),.097,horizontal?.041:.544,horizontal?.543:.041,0x824239,'acoustic',n);
    }
  }
  const desk=d/2-1.178;
  table(b,at(.236,desk),1.883,.631,n,0xd09a5c);
  for(const x of [-.266,.441])chair(b,at(x,desk+.603),reverse,0x373841,true);
  const screen=at(-.321,desk-.155);
  b.box(screen,.785,.257,.025,.207,ink,'solid',n);
  b.box(add(screen,n,-.067),.954,.061,.336,.038,metal,'metal',n);
  b.box(screen,1.119,.618,.374,.038,ink,'solid',n);
  b.box(add(screen,n,.022),1.119,.573,.332,.014,0x359565,'solid',n);
  for(const s of [-1,1]){
    const q=place(screen,n,.11*s,.033);
    b.box(q,1.011,.073,.062,.009,0x21493b,'solid',n);
    for(const j of [-1,1])b.box(along(q,n,j*.03),.975,.006,.044,.006,ink,'metal',n);
  }
  b.box(add(screen,n,.034),1.01,.073,.011,.009,ink,'solid',n);
  b.box(add(screen,n,.034),.987,.006,.052,.008,ink,'solid',n);
  b.box(at(-.298,desk+.154),.785,.504,.026,.172,ink,'solid',n);
  for(const u of [.024,.263]){
    b.box(at(u,desk+.06),.775,.204,.005,.273,0xf1ebdc,'solid',n);
    for(let j=0;j<7;j++)b.box(at(u,desk-.032+j*.014),.779,j===6?.085:.146,.002,.003,0x716e6a,'solid',n);
  }
  b.pipe(xyz(add(screen,n,.017),.91),xyz(at(-.055,desk+.016),.797),.009,ink);
  b.pipe(xyz(at(-.055,desk+.016),.797),xyz(at(.151,desk+.325),.782),.009,ink);
  for(let j=0;j<3;j++){
    const p=at(.941,desk-.024);
    b.box(p,.839+.12*j,.419,.113,.413,0x282c30,'solid',n);
    b.box(add(p,n,.21),.831+.12*j,.373,.067,.023,0x4a4c49,'metal',n);
    for(const sign of [-1,1])b.box(place(p,n,sign*.144,.224),.826+.12*j,.024,.014,.013,sign>0?0xf08333:0x8ed47d,'lamp',n);
  }
  for(const i of [-1,1]){
    const camera=at(i*.576,-.272);
    stand(b,camera,reverse,i<0?1.185:1.33,'camera');
    const preview=at(i*.954,-.564);
    stand(b,preview,n,1.14+i*.044,'preview');
    display(b,preview,n,1.151+i*.044,.406);
    b.pipe(xyz(add(camera,n,.017),1.14),xyz(add(preview,n,-.139),1.05),.012,ink);
    const axis=[-n[1]*i,n[0]*i];
    const light=at(i*(w/2-.586),.145);
    stand(b,light,axis,2.042);
    for(const s of [-1,1]){
      b.deck(xyz(add(light,axis,.093),2.042+s*.207),xyz(add(light,axis,.271),2.042+s*.261),.514,.016,ink,'metal');
      const hinge=place(light,axis,.248*s,.073);
      b.box(hinge,2.043,.033,.501,.137,ink,'metal',axis);
    }
    // Side flags, cross bracing and the lead down the lighting stand.
    for(const j of [-1,1])b.box(place(light,axis,j*.249,.168),2.042,.019,.403,.132,ink,'metal',axis);
    b.pipe(xyz(add(light,axis,-.094),1.868),xyz(add(light,axis,-.123),.114),.016,ink);
    b.pipe(xyz(add(light,axis,-.123),.114),xyz(at(i*1.133,desk-.221),.044),.016,ink);
    for(let j=-1;j<=1;j++)spot(above,at(i*.817,j*1.184),3.191);
  }
  recordingCorner(b,at(1.353,1.017),n);
  const mount=at(1.414,-.573),tip=at(.672,-.607);
  b.pipe(xyz(mount,3.14),xyz(mount,2.493),.035,ink,'metal');
  b.pipe(xyz(mount,2.493),xyz(tip,2.239),.029,ink,'metal');
  b.pipe(xyz(tip,2.239),xyz(at(.487,-.653),2.117),.052,ink,'fabric');
}
function recordingCorner(b,p,n){
  const at=(x,z)=>place(p,n,x,z);
  // Freestanding microphone, three-sided acoustic shield and a hanging
  // pair of headphones. The script shelf faces the desk.
  b.post(p,.062,.031,.369,ink,'metal');
  b.post(p,.786,1.497,.031,ink,'metal');
  b.post(p,1.52,.217,.056,0x27262b,'metal');
  b.oval(p,1.629,.057,.049,.057,metal,'metal');
  for(let i=-7;i<=7;i++){
    const a=i*.181;
    const v=add(n.map(k=>k*Math.cos(a)),tangent(n),Math.sin(a));
    b.box(add(p,v,-.217),1.469,.039,.408,.069,0x3c383b,'acoustic',v);
  }
  const hook=at(.117,.046);
  b.box(hook,1.216,.29,.018,.031,metal,'metal',n);
  for(let j=0;j<12;j++){
    const point=k=>xyz(at(.209+.085*Math.cos(k*Math.PI/12),.064),1.126+.119*Math.sin(k*Math.PI/12));
    b.deck(point(j),point(j+1),.033,.017,ink,'metal');
  }
  for(const i of [-1,1])b.oval(at(.209+.078*i,.064),1.105,.054,.108,.089,ink,'fabric',[0,Math.atan2(...n),0]);
  const sheet=at(-.318,.309);
  b.post(sheet,.536,1.017,.021,ink,'metal');
  b.deck(xyz(add(sheet,n,-.119),1.151),xyz(add(sheet,n,.122),.964),.37,.021,ink);
  b.deck(xyz(add(sheet,n,-.117),1.17),xyz(add(sheet,n,.117),.99),.31,.008,white);
  for(let j=-5;j<=5;j++)b.box(add(sheet,n,.016*j),1.088-.01231*j,.235,.003,.005,0x736d69,'solid',n);
}

function blended({b,above},at,n,w,d){
  const wall=[n[1],-n[0]];
  // In ITS's 2.75 photo the green backdrop wraps onto the short end
  // of the board wall. The lecture stand sits at that transition.
  const wrap=1.06,side=at(-w/2+.156,wrap/2);
  const corner=at(-w/2+.156,(wrap+.233-d)/2);
  b.box(corner,1.591,wrap,3.164,.073,0x228957,'solid',wall);
  b.box(add(corner,wall,.043),.47,.172,.194,.02,0x383b3a,'solid',wall);
  b.box(side,1.591,d-.233-wrap,3.164,.073,0xebc395,'veneer',wall);
  teachingWall(b,add(side,wall,.066),wall,d-.576-wrap);
  b.box(add(side,wall,.051),.409,.204,.127,.024,metal,'metal',wall);
  for(const i of [-1,1])b.box(place(side,wall,.053*i,.068),.413,.04,.067,.025,ink,'solid',wall);
  b.oval(add(side,wall,.072),2.544,.123,.123,.123,0xad3531);
  b.box(at(0,-d/2+.242),.081,w-.29,.121,.044,0xc39964,'veneer',n);
  const lectern=at(-w*.5+1.197,-1.222);
  panel(b,rounded(lectern,.72,.495,.148,n),.042,.138,ink);
  panel(b,rounded(lectern,.554,.397,.093,n),.138,1.125,0xae9a76,'brushed');
  panel(b,rounded(lectern,.769,.592,.146,n),1.121,1.187,0xcfa467,'veneer');
  const lamp=at(.891,-.731);
  const normal=[-n[1],n[0]];
  stand(b,lamp,normal,1.982,'reflector');
  // Wall wash along the chroma backdrop and whiteboard. These are
  // gradients in the floor's existing field, with no extra draw passes.
  for(let i=-2;i<=2;i++){
    for(const [pos,axis] of [[at(i*(w-.286)/5,-d/2+.282),n],[at(-w/2+.24,i*(d-.31)/5),wall]]){
      b.lighting?.stamp(pos,.072,.137,axis,3,1.13,.97);
      b.lighting?.stamp(pos,.191,.195,axis,1,1.831,.767);
    }
  }
  above.box(at(0,0),3.178,w-.172,.054,d-.184,0x201f1d,'solid',n);
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    const p=at(i*(w-.286)/5,j*(d-.31)/5);
    above.box(p,3.12,(w-.286)/5-.19,.081,(d-.31)/5-.188,0xf8edd1,'acoustic',n);
    spot(above,place(p,n,.604,(d-.31)/10),3.095);
  }
}

export function academic(ctx,r){
  const {n,c,width:w,depth:d}=frontage(r);
  const at=(x,z)=>place(c,n,x,z);
  if(r.layout==='active'){
    if(r.codes[0]==='CPD-2.25')activeRoom(ctx,at,n,w,d);
    else mobileRoom(ctx,c,d,w);
  }else{
    // The brick return behind 2.75 reaches 70 cm in from the outline.
    // Bring the green lining, skirting and ceiling bays forward together,
    // keeping the surveyed corridor side fixed.
    const inset=r.layout==='blended'?.635:0;
    const fit=(u,v)=>at(u,v+inset/2);
    ctx.b.box(fit(0,-(d-inset)/2+.158),1.578,w-.174,3.156,.158,0x228957,'solid',n);
    if(r.layout==='studio')production(ctx,at,n,w,d);
    else blended(ctx,fit,n,w,d-inset);
  }
}

// The two end pairs are inferred from the archived SPACE drawing and
// the burgundy leaves in TELI 48–49. Keep the walk in the corridor.
export function teachingFront({b,above,group,selected},r,h){
  const {p,n,width:w}=frontage(r),blended=r.layout==='blended';
  const at=(x,z)=>place(p,n,x,z-.06);
  const [lo,hi]=r.pairedFronts;
  const span=1.41,left=lo+span/2,right=hi-span/2;
  const gap=right-left,mid=(left+right)/2;
  if(blended){
    jamb(b,at(left,-.062),at(right,-.062),h,1.239);
    pane(b,at(left,-.056),at(right,-.056),.244,1.642,'etch');
    // Pleated curtain sits behind the pane and returns into each jamb.
    const folds=Math.round(gap/.096);
    for(let i=0;i<folds;i++){
      const u=left+(i+.5)*gap/folds;
      const normal=add(n.map(x=>x*.834),[n[1],-n[0]],i%2?.552:-.552);
      b.box(at(u,-.168),1.529,.122,2.959,.021,i%2?0xa7a399:0xe1dccf,'fabric',normal);
    }
  }else{
    b.box(at(mid,-.078),h/2,gap,h,.146,white,'solid',n);
    b.box(at(mid,-.006),.079,gap,.131,.018,0xb6b3af,'metal',n);
  }
  for(const [i,x] of r.pairedFronts.entries()){
    const edge=i?x+span/2:x-span/2,limit=i?w/2:-w/2;
    b.box(at((edge+limit)/2,-.078),h/2,Math.abs(limit-edge),h,.152,white,'solid',n);
    // TELI 49 shows 2.77's wider left leaf inside a timber recess.
    // The 2.75 number and lever are on the right, beside the glazing.
    const leaf=blended?-.101:-.239,split=blended?0:.104,handle=blended?1:-1;
    for(const s of [-1,1]){
      const u=x+s*(span/2-.041);
      b.box(at(u,leaf*.5),1.195,.084,2.37,-leaf+.048,0x482128,'veneer',n);
      const pos=at(x+s*.333+split/2,leaf);
      b.box(pos,1.18,.656-s*split,2.333,.065,0x722e32,'veneer',n);
      for(const y of [.278,1.191,2.08])b.box(at(u,leaf+.046),y,.022,.09,.02,metal,'metal',n);
    }
    const latch=at(x+split+handle*.076,leaf+.053);
    for(const y of [.987,1.085])b.pipe(xyz(add(latch,n,-.023),y),xyz(latch,y),.067,metal,'brushed');
    b.box(place(latch,n,handle*.054,.025),1.085,.146,.024,.054,metal,'metal',n);
    b.box(at(x,leaf*.5),2.354,span,.091,-leaf+.068,0x4c242a,'veneer',n);
    b.box(at(x,leaf),(h+2.39)/2,span,h-2.384,.064,0x612832,'veneer',n);
    b.box(at(x,leaf*.5),.034,span,.023,-leaf+.107,metal,'metal',n);
    const plaque=at(x+split+handle*.223,leaf+.047);
    b.box(plaque,1.59,.338,.232,.02,selected===r&&i===0?0xdfab69:metal,'brushed',n);
    print(group,add(plaque,n,.014),n,1.59,.322,.216,(g,W,H)=>{
      g.fillStyle='#46668c';g.fillRect(0,0,W,H);
      g.fillStyle='#e4e6df';g.fillRect(0,0,W,H*.452);
      type(g,r.codes[0].slice(4),.068*W,.23*H,.368*H,W*.833,'#182d47',615);
      const title=blended?'Blended Learning':'Active Learning';
      type(g,title,.071*W,.585*H,.162*H,.88*W,'#ffffff',570);
      type(g,blended?'Room':'Classroom',.071*W,.834*H,.17*H,.873*W,'#ffffff',540);
    });
    // Return the soffit to the recessed transom so the downlight
    // sits above the number, clear of the circulation aisle.
    above.box(at(x,(leaf-.069)/2),h+.041,span,.094,.046-leaf,white,'solid',n);
    const lamp=at(x,blended?.04:leaf*.5);
    spot(above,lamp,h-.018);
    b.lighting?.stamp(lamp,.088,.123,n,3,1.129,.864);
  }
}

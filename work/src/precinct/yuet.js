import {scienceTheatres,theatreTurns} from './science.js';
// CEDARS grid 12 and the CYMCC floor drawings locate the rooms and windows.
// The turns between levels are reconstructed from HKU's photo directions.
// Lands path 5387 is the staircase outside along the south wall.
import kk from './kkLevels.json' with {type:'json'};
import levels from './levels.json';
import {officeStop} from './cymPorchPlan.js';
import {store,cafe,canteen,canteenTurn} from './cymPlan.js';

export function physicsTurns(legs){
  theatreTurns(legs);
  // Same flight approached from opposite ends of the hall. Signal
  // the turn before the visitor reaches the first curved step.
  const i=legs.findIndex(e=>e.to.id==='physicsFoot');
  if(i<0)return;
  const leg=legs[i];
  if(leg.from.id==='CYP'){
    const from=legs[i-1]?.from.id;
    const turn=from==='physicsLift'?'right':from==='physicsTurn'?'left':'';
    if(turn){
      legs[i-1].guide=(turn==='right'?'Leave through the glass doors. ':'Enter the tiled foyer. ')+
        'Turn '+turn+' at the red rail.';
      leg.guide='Turn '+turn+' towards the blue 3.';
    }
  }else if(legs[i+2]){
    leg.guide=legs[i+2].to.id==='physicsLift'
      ?'Go down the red-railed steps and turn left towards the glass doors.'
      :'Go down the red-railed steps and turn right towards the café.';
  }
}

export function yuetMing({mark,path,link,grid}){
  const {porch,lower,middle,upper}=levels.yuetMing;
  const second=lower[0][2],third=middle[0][2],fourth=upper[0][2],top=upper.at(-1)[2];
  mark('cyCourt',153.18,-50.974,porch[0][2],'Shaw Podium · east end');
  mark('CYMAC',153.18,-46.672,second,'Chong Yuet Ming · 2/F entrance');
  mark('cyDirectory',...kk.toSecond.at(-1),'Chong Yuet Ming · 2/F by Lift 5');
  mark('cyInside',164.042,-36.96,second,'Amenities Centre escalators');
  mark('cym3',174.186,-36.96,third,'CYM · 3/F landing');
  mark('cyRooms',168.253,-42.337,third,'3/F · Room 302 and Studio 303');
  mark('cyArrival',184.491,-36.96,fourth,'CYM · 4/F landing');
  mark('cym4',186.584,-37.932,fourth,'4/F · information counter');
  mark('cyArch',172.83,-43.851,fourth,'Stairs by the round window');
  mark('CYCC',183.324,-39.352,top,'Top landing · Yuet Ming Auditorium');
  mark('cyExit',182.447,-51.634,top,'Glass doors towards Meng Wah');
  mark('MW',187.53,-55.932,top,'Meng Wah · G/F court');

  path('rmsCorner','cyCourt','brick',1.672,
    'Continue to the end of Shaw Podium. Look for the palms beside the steps.',
    'Follow the covered brick walkway back to Runme Shaw Building.',
    [148.87,levels.shaw.tactile,porch[0][2]],[149.28,-51.16,porch[0][2]]);
  path('cyCourt','CYMAC','stairs',1.262,
    'Turn left. Go up the short steps by the planters towards the glass entrance.',
    'Descend the three steps by the palm and turn right onto Shaw Podium.',...porch);
  // The north stairwell occupies the centre of the lobby. The through
  // passage is the strip beside Lift 5, south of that void.
  mark('cyOffice',...officeStop,'2/F · General Office window');
  path('CYMAC','cyOffice','walk',.665,
    'Go through the black doors. Turn right for the office window opposite the stair rail.',
    'Turn towards the black-framed doors and leave for Shaw Podium.',
    [153.18,-44.471,second],[153.18,-43.419,second],[153.784,-42.811,second]);
  path('cyOffice','cyDirectory','walk',.665,
    'Follow the tactile strip past the office to Lift 5.',
    'Head towards the black doors. Look for the office window on the left.');
  mark('cyStores',170.7,-42.776,second,'2/F · shop and café');
  mark('PARKnSHOP',...store.stop,'PARKnSHOP · Room 204');
  mark('food-cymc',...cafe.stop,'so330 · 2/F');
  path('cyDirectory','cyStores','walk',.63,
    'Continue straight past the turn to the escalators. Look for the blue PARKnSHOP sign on your right.',
    'Walk back along the hall to Lift 5. Keep the escalators on your right.',[161.818,-42.811,second]);
  path('cyStores','PARKnSHOP','walk',.57,
    'Go through the opening beneath the blue sign into the main aisle.',
    'Leave through the front of the shop, opposite so330.',store.at(store.entry,0));
  path('cyStores','food-cymc','walk',.55,
    'Enter so330 opposite the supermarket. The counter is on your left.',
    'Leave the café towards the blue PARKnSHOP sign.',[172.08,-42.682,second],cafe.at(cafe.entry,0));
  path('cyDirectory','cyInside','walk',.681,
    'Pass the directory and follow the windows to the escalator.',
    'Follow the tactile strip past the windows to the directory by Lift 5.',
    [161.818,-42.811,second],[162.059,-42.376,second],[162.059,-37.733,second],[162.807,-36.96,second]);

  // Return on the stairs beside each up escalator. Keep both physical
  // centre lines so a reverse trip never sends someone down a rising belt.
  function flight(a,b,profile,dy,forward,reverse){
    const via=profile.map(p=>grid(...p));
    const [[x,y,h],[u,v,k]]=profile;
    const descent=[grid(u+.87,v-dy,k),grid(u,v-dy,k),grid(x,y-dy,h),grid(x-.839,y-dy,h)];
    link(a,b,'escalator',forward,reverse,['site',.431,descent,'stairs'],...via);
  }
  flight('cyInside','cym3',lower,2.401,
    'Go up beside the windows to the 3/F landing.',
    'Take the stairs down to the 2/F entrance.');
  path('cym3','cyRooms','walk',.914,
    'Turn towards Room 302. Look for the double doors across the landing.',
    'Head back to the escalators by the windows.',[174.23,-42.731,third],[170.63,-42.731,third]);
  flight('cym3','cyArrival',middle,2.401,
    'Continue on the next escalator to 4/F.',
    'Take the stairs beside the escalator down to 3/F.');
  path('cyArrival','cym4','walk',1.057,
    'Walk towards the timber counter and the dark directory column.',
    'Return past the timber counter to the escalators.');
  path('cym4','cyArch','walk',.96,
    'At the counter turn right. Follow the curve back to the stairs beside the round window.',
    'Follow the lobby round the stairwell towards the timber counter.',
    [186.55,-41.62,fourth],[185.051,-44.784,fourth],[182.186,-45.926,fourth],
    [174.491,-45.926,fourth],[172.83,-44.984,fourth]);
  path('cyArch','CYCC','stairs',.837,
    'Go up the last flight to the timber wall marked Yuet Ming Auditorium.',
    'Take the stairs towards the round window and the 4/F counter.',...upper);
  path('CYCC','cyExit','walk',1.132,
    'Turn right at Yuet Ming Auditorium. Follow the glass rail to the exit.',
    'Go back inside. Keep the glass rail to your right towards the auditorium.',
    [183.176,-42.243,top],[183.534,-47.623,top]);
  path('cyExit','MW','walk',.823,
    'Cross the court. T2 is on your right. Look for the orange rails on your left.',
    'Cross the court to the glazed entrance of the Cultural Centre.',
    [182.837,-52.244,top],[184.13,-55.7,top]);
  mark('cymTurn',192.063,-30.594,fourth,'4/F · glass frontage');
  mark('cymGlass',201.98,-25.512,fourth,'4/F · exit towards Physics');
  path('cym4','cymTurn','walk',1.142,
    'Turn left at the dark column, towards Physics and Chemistry.',
    'Head back towards the dark column at the information counter.',
    [186.689,-34.246,fourth],[188.074,-31.518,fourth]);
  path('cymTurn','cymGlass','walk',.53,
    'Follow the glass frontage. Go through the doors by the red-railed stair.',
    'Pass the glass doors into the 4/F lobby.',[199.58,-30.534,fourth],[201.98,-29.174,fourth]);

  // The Chemistry approach leaves by the north 5/F doors beside Lift 6.
  // The café and the Physics LG1 foyer are on the separate lower route.
  const s=levels.science;
  mark('cyNorth',...s.auditorium[0],'5/F · north exit by Lift 6');
  mark('scienceFork',...s.auditorium.at(-1),'Covered walk · fountain junction');
  mark('FOUNTAIN',...s.court.at(-1),'Yuet Ming Fountain · plaza');
  mark('scienceTop',...s.podium.at(-1),'Science buildings · G/F junction');
  mark('CYC',...s.chemistry.at(-1),'Chemistry · G/F approach');
  mark('physicsGround',...s.physics.at(-1),'Physics · G/F lifts');
  mark('scienceLink',...s.terrace.at(-1),'4/F · steps to Physics');
  mark('cyCanteenTurn',...canteenTurn,'CYM Canteen · terrace entrance');
  mark('food-cymr',...canteen.stop,'CYM Canteen · 4/F');
  mark('food-hkdaily',...s.daily,'Hong Kong Daily');
  mark('physicsTurn',...s.foyer[0],'Physics · lower landing');
  mark('CYP',...s.foyer.at(-1),'Physics · LG1 foyer');
  mark('physicsLift',...s.physicsLift.at(-1),'Physics · LG1 lifts');
  mark('physicsFoot',...s.physicsSteps[0],'Physics · red stairs');
  mark('physicsTop',...s.physicsSteps.at(-1),'Physics · top of the stairs');


  path('CYCC','cyNorth','walk',.55,
    'Keep the auditorium on your right. Use the glass exit beside Lift 6.',
    'Enter the 5/F lobby. Look for the auditorium on the left.',
    [183.183,-35.928,top],[183.117,-33.867,top]);
  path('cyNorth','scienceFork','brick',.52,
    'Turn right under the canopy. Continue to the junction facing the fountain.',
    'Follow the covered path to the glass doors by Lift 6.',...s.auditorium.slice(1,-1));
  path('MW','FOUNTAIN','brick',1.17,
    'Follow the court past the steps outside Meng Wah. Bend left towards the fountain.',
    'Cross the court to Meng Wah. Keep the auditorium building on your right.',...s.court.slice(1,-1));
  path('FOUNTAIN','scienceFork','brick',1.01,
    'Walk away from the fountain to the covered junction.',
    'Follow the branch towards the fountain and Eliot Hall.',...s.fountain.slice(1,-1));
  path('scienceFork','scienceTop','brick',.99,
    'Follow the covered walk round the bend to the Science buildings.',
    'Go back under the canopy towards the fountain junction.',...s.podium.slice(1,-1));
  path('scienceTop','CYC','brick',1.11,
    'Turn right across the plaza towards the red frames of the Chemistry building.',
    'Return across the plaza to the covered path.',...s.chemistry.slice(1,-1));
  path('scienceTop','physicsGround','brick',.54,
    'Follow the canopy and go through the glass doors to the Physics lifts.',
    'Leave through the glass doors. Follow the covered walk towards Chemistry.',...s.physics.slice(1,-1));
  path('cymGlass','cyCanteenTurn','walk',.54,
    'Turn right outside. Pass the red-railed stairs on your left and follow the covered path to the canteen.',
    'Follow the glass frontage back to the 4/F doors by the outdoor stairs.',...s.terrace.slice(1,5));
  path('cyCanteenTurn','food-cymr','walk',.67,
    'Enter the canteen through the glass frontage. Follow the aisle towards the serving counters.',
    'Return to the covered walkway through the glass frontage.',canteen.at(canteen.entry,0));
  path('cyCanteenTurn','food-hkdaily','walk',.54,
    'Continue beside the windows towards the steps to Physics.',
    'Follow the glass frontage towards the canteen entrance.',...s.terrace.slice(5,-1));
  path('food-hkdaily','scienceLink','walk',.587,
    'Keep the restaurant on your right.','Follow the restaurant frontage on your left.');
  path('scienceLink','physicsTurn','stairs',.95,
    'Take the short steps down beside the restaurant.',
    'Go up the short steps beside the restaurant.');
  path('physicsTurn','CYP','walk',1.06,
    'Bear right into the tiled foyer. Look for the red rail on your left.',
    'Leave the Physics foyer and follow the passage to the steps beside the café.',...s.foyer.slice(1,-1));
  path('CYP','physicsLift','walk',.69,
    'Go straight through the black-framed glass doors to the lifts.',
    'Go through the glass doors towards the red stairs.',...s.physicsLift.slice(1,-1));
  link('physicsLift','physicsGround','lift',
    'Take the lift to G/F for the plaza.',
    'Take the lift to LG1 for the lecture theatres.',['transfer']);
  path('CYP','physicsFoot','walk',.484,
    'Face the red stairs below the blue 3.','Step into the tiled foyer.');
  path('physicsFoot','physicsTop','stairs',.484,
    'Go up the red-railed steps towards the blue 3.',
    'Go down the red-railed steps to the foyer.',...s.physicsSteps.slice(1,-1));
  scienceTheatres({mark,path});
}

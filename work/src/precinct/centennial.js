// The station has its own G and footbridge levels. The second bank across
// Pok Fu Lam Road uses the campus datum. Keep the two G levels distinct.
import {podium} from './podium.js';
import {lectureCentre,learningCommons,foyer} from './doorways.js';
import {station,bridge,indoor,west,shops} from './centennial.json';

export const stationYaw=station.degrees*Math.PI/180;
const ax=Math.cos(stationYaw),ay=Math.sin(stationYaw);
const local=(u,v,z=station.ground)=>[station.origin[0]+ax*u-ay*v,station.origin[1]+ay*u+ax*v,z];
const G=91.065,LG=85.04;
// C1 gives access to the G/F bookshop above the plaza and the lower
// Visitor Centre door. The press is separate from Run Run Shaw Tower.
export const pressDoor=[-293.755,58.823,90.697];
// The western pair of handles beside the dry crossing.
export const bankApproach=[-266.61,-1.394,G];
export const courtyard=[-273.417,23.18,G];
export const visitorDoor=[-328.593,72.532,89.576];
export const centennialViews={
  YP:[...local(76.862,-7.929,56.94),-.7801,5.534],
  C1:[...local(-13.496,6.723,60.673),.027,5.664],
  c1turn:[...local(16.81,7.45,60.8),-.262,4.721],
  c1fb:[...local(-9.26,3.86,71.09),-.262,4.134],
  c1base:[-319.28,96.05,72.05,.037,6.45],
  c1top:[-319.31,91.56,91.97,.021,5.8],
  c1blue:[-319.32,52.1,81.47,.029,5.18],
  CPD:[-246.81,-1.6,92.732,.022,6.33],
  CPDLOW:[-245.86,-.38,86.699,.128,6.34],
  CJT:[-284.09,-9.89,92.688,.96,6.51],
  // Look down the lobby from the gallery. The walking arrival turns
  // towards a lift, which would place an orbit camera behind the doors.
  CRT:[-310.987,41.813,92.690,-Math.PI/2,4.413],
  cpdRRSLG:[-311.256,43.586,86.665,-Math.PI/2,5.51],
  rrsGlass:[-293.2,31.733,92.69,.146,3.71],
  // Approach through the open end of the hall. A camera opposite the
  // arrival direction would be inside the south lift shaft.
  CCT:[-371.278,-3.291,92.695,-1.817,6.432],
  cytLG:[-371.976,-3.488,86.695,1.2524,7.801],
  // Leave the left edge of the entrance view clear for the place card.
  CWLC:[foyer.front[0]-1.752,foyer.front[1]+.451,92.886,-.104,9.81],
  BEA:[-266.228,-5.526,92.68,-.247,6.384],
  CWCourt:[-269.31,24.441,92.625,-.19,14.389],
  visitor:[-324.19,72.534,91.774,.145,6.147],
  HKU175:[-294.883,60.198,92.766,-.668,6.343],
  HKU184:[-329.82,71.3,91.267,-.044,5.601],
  hall:[-319.51,22.09,86.689,-.394,6.84],
  green:[-309.3,-11.19,92.81,.13,6.135],
  blue:[-337.02,37.67,92.98,.091,6.19],
  jcLG:[-284.445,-10.59,86.766,.901,5.85]
};
export const podiumFronts=shops;
for(const [key,[x,y,z,n,m]] of Object.entries(shops)){
  centennialViews['food-'+key]=[x-.37*n,y-.37*m,z+1.67,.052,key==='CCOutletD'?3.415:5.13];
}
export function centennial({mark,path,link,grid}){
  // A landing includes the turn and the flat combs, in both directions.
  function rides(a,b,up,down,out,back){
    link(a,b,'escalator',out,back,['site',.474,down.slice().reverse().map(p=>grid(...p))],...up.map(p=>grid(...p)));
  }
  const {pavement,footbridge:fb,foot,head,up,down,pad}=station;
  const street=(x,y)=>local(x,y,pavement);
  mark('C1',...local(-12.894,1.285),'HKU Station · C1 street lifts');
  mark('c1turn',...street(20.79,8.09),'C1 · turn by the bus stop');
  mark('c1fb',...local(-9.14,7.156,fb),'C1 · footbridge level');
  mark('c1base',...bridge.at(-1),'Centennial Campus · lift lobby');
  mark('c1top',-319.32,91.39,90.26,'Centennial Gate · G/F');
  mark('visitor',-319.32,72.53,90.164,'Walkway by the Visitor Centre');
  mark('brickCircle',-319.32,59.073,90.164,'Brick circle · Centennial Campus');
  mark('pressStep',-296.496,59.073,90.164,'Steps beside Heritage House');
  mark('HKU175',...pressDoor,'HKU Press Bookshop · G/F');
  mark('HKU184',...visitorDoor,'HKU Visitor Centre · G/F');
  mark('c1blue',-319.25,56.39,79.68,'LG1 · change escalators');
  mark('blueLG',-319.0,38.7,LG,'LG/F · Grand Hall foyer');
  mark('hall',-323.75,22.07,LG,'Grand Hall · curved timber wall');
  mark('westLG',-323.72,-.38,LG,'Grand Hall · south corner');
  mark('spineLG',-284.43,-.38,LG,'Jockey Club Tower turn · LG/F');
  mark('jcLG',-284.43,-10.59,LG,'Jockey Club lifts · LG/F');
  mark('CPDLOW',-245.6,-.38,LG,'Lower University Street · east entrance');
  // C1 has a pair of lift lobbies joined around the north end of L12.
  // Keep the walk on the public side of the through-lift shafts.
  mark('c1exit',...local(-4.308,5.043),'C1 · ramp to Pok Fu Lam Road');
  mark('c1fork',...local(-12.838,2.6),'C1 · exit signs');
  path('C1','c1fork','walk',.612,
    'On G, turn right out of the station lift.',
    'The station lifts are on your left.');
  path('c1fork','c1exit','walk',.584,
    'Pass the lift on your left. Follow the right arrow around the lift bank, then go left through the wide opening.',
    'Enter the lobby and turn right. Follow the passage around the lifts.',
    local(-12.399,6.524),local(-12.434,10.921),local(-11.994,11.617),
    local(-11.481,11.713),local(-7.212,11.711),local(-6.49,11.29),
    local(-5.956,10.367),local(-5.926,5.951),local(-5.172,5.041));
  mark('c1stop',...street(18.9,5.356),'C1 · bus stop');
  path('c1exit','c1stop','walk',.456,
    'Take the ramp beside the curved steps. Continue under the canopy to the bus stop.',
    'Go up the narrow ramp beside the steps to the station.',
    local(3.496,5.029),street(8.797,5.015),street(10.57,5.284));
  path('c1stop','c1turn','walk',.589,
    'At the end of the canopy turn back towards the escalators.',
    'Walk around the end of the escalators towards the bus stop.',street(20.275,5.385),street(20.86,6.447));
  // Each section gives station u, route v, elevation, kerb v and inner edge v.
  // The pavement, railing and route share this grade all the way to Yam Pak.
  const {shelter,pier,frontage}=station.eastWalk;
  const footway=([u,v,h])=>local(u,v,h);
  mark('c1east',...footway(shelter.at(-1)),'C1 · east footway');
  mark('ypPier',...footway(pier.at(-1)),'Pok Fu Lam Road · bridge pier');
  mark('YP',...footway(frontage.at(-1)),'Yam Pak Building');
  path('c1stop','c1east','slope',.69,'Go past the shelter. Keep the bus stops on your right.',
    'Walk up past the shelter towards the C1 lifts.',street(20.27,4.33),...shelter.slice(0,-1).map(footway));
  path('c1east','ypPier','slope',.72,'Bear left and pass the concrete bridge pier on your right.',
    'Pass the bridge pier on your left. Keep the bus shelter ahead.',...pier.slice(0,-1).map(footway));
  path('ypPier','YP','slope',.64,'Follow the pavement downhill. Look left for the Yam Pak Building sign.',
    'Follow Pok Fu Lam Road uphill towards the bridge pier.',...frontage.slice(0,-1).map(footway));
  const outdoor=([base,top])=>{
    const k=pad/(foot-head);
    return [street(foot,base),street(foot-pad,base+(top-base)*k),
      local(head+pad,top+(base-top)*k,fb),local(head,top,fb)];
  };
  rides('c1turn','c1fb',outdoor(up),outdoor(down),
    'Take the outdoor escalator up to F. Turn left at the top.',
    'Turn towards the silver escalators and descend to the bus stop at street level.');
  mark('c1LiftG',...local(-15.067,6.108),'C1 · lift to footbridge');
  mark('c1LiftF',...local(-11.778,7.117,fb),'C1 · F lift landing');
  path('c1fork','c1LiftG','walk',.548,
    'Turn left under the yellow sign. The lift to F is on your right.',
    'Leave the side lift and turn left into the station. Turn right along the lift bank.',local(-12.399,6.524),local(-14.413,6.534));
  link('c1LiftG','c1LiftF','lift','Select F for the footbridge.',
    'Select G for the station lift lobby.',['transfer']);
  path('c1LiftF','c1fb','walk',.811,
    'Leave the lift on F. Turn right towards the black HKU sign.',
    'Turn left at the end of the bridge. The lift is on the west wall.');
  path('c1fb','c1base','bridge',1.456,
    'Pass under the black HKU sign and cross the covered bridge to the campus lifts.',
    'Cross the covered bridge towards HKU Station.',...bridge.slice(0,-1));
  link('c1base','c1top','lift','Take a campus lift in this lobby and select G. This is the upper walkway.',
    'Use the campus lifts to go down to the C1 footbridge.',['transfer']);
  const flight=(s,x)=>[[x,s.foot,s.z0],[x,s.foot-s.pad,s.z0],[x,s.head+s.pad,s.z1],[x,s.head,s.z1]];
  const first=x=>[[-319.25,93,70.36],[-319.25,87.64,70.36],[x,83.66,70.36],...flight(indoor[0],x)];
  rides('c1base','c1blue',first(indoor[0].up),first(indoor[0].down),
    'For LG, walk between the lifts and through the glass doors. Take the long indoor escalator to LG1.',
    'Take the long escalator down. Go through the glass doors between the lifts towards the footbridge.');
  rides('c1blue','blueLG',flight(indoor[1],indoor[1].up),flight(indoor[1],indoor[1].down),
    'At LG1 continue straight up the shorter blue-lit escalator. Enter the glass foyer on LG/F.',
    'Leave the glass foyer and take the short blue-lit escalator down to LG1.');
  mark('insideLG',-319.107,37.034,LG,'Grand Hall · glass entrance');
  path('blueLG','insideLG','walk',.58,'Enter the glazed foyer.','Leave through the glass doors.',[-319.109,37.676,LG]);
  path('insideLG','hall','walk',.785,
    'Bear right through the foyer. Keep the curved timber wall of the Grand Hall on your left.',
    'With the Grand Hall on your right, continue to the glass doors for the blue escalators.',
    [-320.807,35.42,LG],[-323.71,30.6,LG]);
  path('hall','westLG','walk',1.39,
    'Continue beside the theatre to the end of the curved wall.','Follow the timber wall towards the C1 foyer.');
  path('westLG','spineLG','walk',1.325,
    'Turn left around the Grand Hall. Look for the Jockey Club Tower sign on your right.',
    'Follow the tiled concourse west along the Grand Hall.');
  path('spineLG','jcLG','walk',1.11,
    'Turn towards the Jockey Club Tower sign. Follow the noticeboards into the lift lobby.',
    'Leave the lifts via the noticeboards to the Grand Hall corridor.');
  mark('pickupLG',shops.CCOutletA[0],-.38,LG,'Jockey Club Tower · takeaway turn');
  path('spineLG','pickupLG','walk',1.18,
    'Stay on LG/F past the Jockey Club lifts towards the glass doors.',
    'Walk past the bistro towards the Jockey Club sign.');
  path('pickupLG','CPDLOW','walk',1.18,
    'Stay on LG/F to the glass doors marked Lower University Street.',
    'Continue into the lecture centre. Keep going to the Jockey Club Tower sign on your left.');

  mark('rampTurn',-326.049,59.073,90.164,'Tactile junction beside BIJAS');
  mark('c1west',...west[3],'West crossing · north end');
  mark('westG',...west.at(-1),'G/F · west crossing');
  mark('blue',-334.612,36.59,G,'Blue escalator landing · G/F');
  mark('rrsTurn',-320.11,36.26,G,'Run Run Shaw court · G/F');
  mark('rrsGlass',-293.2,32.302,G,'Run Run Shaw Tower entrance · G/F');
  mark('rrsBust',-310.987,36.256,G,'Run Run Shaw Tower gallery · G/F');
  mark('CRT',-310.987,43.817,G,'Run Run Shaw Tower lifts · G/F');
  mark('cross',-291.98,31.467,G,'Podium bridge · east crossing');
  mark('green',-314.35,-11.78,G,'Green escalators · G/F');
  mark('turnG',-314.36,-.55,G,'Green escalator turn');
  mark('eastG',-291.98,-.55,G,'Jockey Club court');
  mark('jcG',-284.307,-1.028,G,'Jockey Club Tower turn · G/F');
  mark('CJT',-284.09,-10.74,G,'Jockey Club lifts · G/F');
  mark('CCT',-371.278,-3.291,G,'Cheng Yu Tung Tower lifts · G/F');
  mark('CWLC',...foyer.lobby,'Chi Wah Learning Commons · G/F lobby');
  mark('CWCourt',...courtyard,'Chi Wah courtyard');
  mark('BEA',...bankApproach,'Bank of East Asia · G/F');
  mark('poolG',-266.461,.094,G,'Chi Wah reflecting pool');
  mark('chiG',-260.033,-.961,G,'Chi Wah junction');
  mark('CPD',-245.793,-1.73,G,'Upper University Street · G/F');
  path('c1top','visitor','brick',1.365,
    'Leave the lift lobby onto the covered walkway. The Visitor Centre is on your right.',
    'Stay on the covered walkway towards the campus lift tower.',[-319.32,73.739,90.164]);
  path('visitor','HKU184','stairs',.519,
    'Take the side path down three steps under the glass canopy. The Visitor Centre door is beside the crest.',
    'Leave the brick building and go up three steps to the covered walk.',
    [-321.897,72.53,90.164],[-322.571,72.53,89.681]);
  path('visitor','brickCircle','brick',1.394,
    'Follow the covered walk out to the circular stone mosaic.',
    'Go under the canopy towards the C1 lifts. Look for the side steps to the Visitor Centre.');
  path('brickCircle','pressStep','brick',1.161,
    'Follow the cream strip between the stone house and the tower steps. The outside stair and palms are on the house side.',
    'Follow the cream strip past the palms towards the circular mosaic. Keep the tower on your left.',
    [-310.13,59.073,90.164],[-301.92,59.073,90.164]);
  path('pressStep','HKU175','stairs',.596,
    'Go up four steps beside the ramp. The bookshop door is under the low tiled porch on the left.',
    'With the porch behind you, go right and down four steps to the cream strip.',
    [-295.967,59.073,90.164],[-294.791,59.073,90.697]);
  path('brickCircle','rampTurn','brick',.974,
    'At the mosaic go towards the red brick Visitor Centre. Follow the cream strip to the T.',
    'Follow the cream strip east to the circular mosaic.');
  path('rampTurn','c1west','brick',.862,
    'Take the uphill branch between the BIJAS windows and the curved tower steps.',
    'Go down the covered slope with the glazed BIJAS corner on your left.',...west.slice(0,3));
  path('c1west','westG','bridge',.749,
    'Continue straight across the west side of the courtyard to the teaching block.',
    'Cross the covered walk with the open courtyard to your right.',...west.slice(4,-1));
  path('c1west','rrsTurn','brick',.749,
    'Turn left after the stair for Run Run Shaw Tower.',
    'Pass the lift core and turn right towards the Visitor Centre.',[-328.96,36.714,G],[-324.85,36.769,G]);
  path('c1west','blue','brick',.749,
    'Continue to the landing by the blue escalators.',
    'Continue along the landing to the junction for the C1 walkway.',[-329.03,36.36,G]);
  // CC_RRST_02 shows the blue escalators through a continuous raised sill.
  // Go around the outside, keeping clear of the south colonnade.
  path('rrsTurn','rrsGlass','brick',.73,
    'Follow the brick path past the blue escalators. Keep the tower wall on your left until the signed entrance.',
    'Follow the tower wall to the blue escalators. Stay on the covered path.',
    [-317.11,36.26,G],[-317.11,33.174,G],[-315.982,32.881,G],[-297.024,32.881,G],[-296.332,32.057,G]);
  path('rrsGlass','rrsBust','walk',.715,
    'Go through the doors marked Run Run Shaw Tower. Turn left along the gallery to the bronze bust.',
    'Follow the gallery to its far end and turn right through the glass doors.',
    [-293.2,33.206,G],[-293.2,36.256,G]);
  path('rrsBust','CRT','walk',.875,
    'Turn right opposite the bust. The four lifts here skip 1/F and 2/F.',
    'Leave the lifts towards the bust and turn left along the gallery.');
  path('rrsGlass','cross','brick',.564,
    'Continue to the east crossing beside the courtyard.',
    'Pass the corner of the courtyard to the signed Run Run Shaw Tower entrance.');
  path('cross','eastG','bridge',1.034,'Cross to the Jockey Club Tower side.',
    'Cross towards Run Run Shaw Tower. Stay on G/F.');
  path('westG','turnG','brick',1.313,
    'Turn left along the building towards the green escalators.',
    'Follow the edge of the courtyard to the west crossing.');
  path('turnG','green','brick',.886,
    'Turn into the recess by the vending machine. The green escalators are on your left.',
    'Leave the green escalators and head out to the open walkway.');
  path('turnG','eastG','brick',1.233,
    'Pass the escalator bay towards Jockey Club Tower.',
    'Continue to the opening beside the green escalators.');
  path('eastG','jcG','brick',1.51,'Continue to the Jockey Club Tower sign.',
    'Pass the lifts and continue to the bridge turn.');
  path('jcG','CJT','walk',.806,
    'Turn towards the lift lobby under the Jockey Club Tower sign.',
    'Leave the Jockey Club lifts for the brick walk.',[-284.307,-6.84,G]);
  link('jcLG','CJT','lift','Use the Jockey Club lifts for G/F.',
    'Take a Jockey Club lift down one level to LG/F.',['transfer']);
  // A mapped straight link runs through the pond. Use the curved stone
  // seat and the dry bridge between the basins as the two approaches.
  path('cross','CWCourt','walk',.619,
    'Take the pale path into the garden. Keep the long stone seat on your left and the lawn on your right.',
    'Follow the curved stone seat past the lawn to the brick crossing at Run Run Shaw Tower.',
    [-290.54,30.98,G],[-288.62,28.81,G],[-287.46,28.04,G],[-285.68,27.52,G],
    [-283.42,27.16,G],[-280.78,26.41,G],[-278.29,25.56,G],[-277.43,25.14,G],
    [-277.31,24.48,G],[-276.26,23.34,G]);
  path('CWCourt','poolG','walk',.93,
    'Turn right before the white Chi Wah doors. Cross between the two pools towards the bank.',
    'Face away from the bank. Walk between the pools to the white Chi Wah doors, then follow the path left.',
    [-270.04,21.75,G],[-267.84,19.94,G],[-266.46,16.5,G],[-266.46,7.63,G],[-266.46,1.61,G]);
  path('jcG','poolG','brick',1.324,'Continue along the brick passage to the pools opposite the bank.',
    'Follow the brick passage towards the Jockey Club Tower lifts.');
  path('poolG','BEA','walk',.812,
    'Face the red Bank of East Asia sign opposite the pools. Look for the two pairs of glass doors underneath.',
    'Leave the bank and walk towards the pale paving between the pools.');
  path('poolG','chiG','brick',1.27,'Follow the brick path towards TamJai SamGor with the bank on your right.',
    'Follow the brick path past TamJai SamGor to the bank.');
  path('chiG','CWLC','brick',.73,'At the G/F sign opposite TamJai SamGor, take the covered brick path. Keep the pool on your left and enter through the glass doors.',
    'Leave through the glass doors and keep the pool on your right. Turn at the covered walkway.',
    [-259.36,1.096,G],[-258.607,4.007,G],[-257.66,7.664,G],[...foyer.front,G]);
  learningCommons({mark,path});
  path('chiG','CPD','brick',1.32,
    'Follow the open brick walkway to Upper University Street.',
    'Stay on G/F to the junction in front of Chi Wah.');
  for(const [slug,[x,y,z,n,m,title]] of Object.entries(shops)){
    const gap={CCOutletA:3.927,CCOutletB:4.398,CCOutletC:2.65,CCOutletD:1.706}[slug];
    mark('food-'+slug,x+n*gap,y+m*gap,z,title);
  }
  path('pickupLG','food-CCOutletA','walk',.704,
    'Turn to face alfafa on LG/F. This outlet is a pickup point.',
    'Walk out towards the main LG/F passage.');
  path('chiG','food-CCOutletB','walk',.775,
    'Face the black TamJai SamGor sign. The glass doors are between the poster and the ticket display.',
    'Walk past the noodle shop entrance to the brick passage.');
  path('BEA','food-CCOutletB','brick',.768,
    'Follow the brick path with the bank on your right to the black TamJai SamGor sign.',
    'Follow the brick path with TamJai on your left to the red Bank of East Asia sign.');
  path('blue','food-CCOutletC','brick',.653,
    'Go around the escalators on the courtyard side. Face the restaurant across from the planted court.',
    'Follow the brick path towards the lower end of the blue escalators.',
    [-334.029,36.61,G],[-334.179,33.128,G],[-340.335,32.929,G],[-343.247,33.84,G],[-350.032,35.536,G],
    [-354.34,37.973,G],[-355.381,38.493,G],[-357.516,38.773,G]);
  // The near sign on the short façade is a fixed window. The second
  // flight faces the two pairs of doors opposite the Visitor Centre.
  mark('bijasSteps',-342.264,62.188,90.164,'Steps below the BIJAS entrance');
  path('rampTurn','bijasSteps','brick',.936,
    'Pass the Visitor Centre along the low glass railing. Continue past the first flight to the steps opposite the brick building.',
    'Keep the brick building to your left. Follow the glass railing to the cream strip.',
    [-327.53,60.977,90.164],[-335.823,63.061,90.164],[-341.667,64.543,90.164]);
  path('bijasSteps','food-CCOutletD','stairs',.586,
    'Go up six steps between the handrails. The BIJAS doors are just to your right.',
    'Cross the brick landing and go down six steps towards the low tiled roof.',
    [-342.684,60.532,91.124],[-342.891,59.716,91.124]);
  mark('pondG',-352.913,1.478,G,'Law foyer · water feature');
  path('westG','pondG','brick',.912,
    'Keep to the covered walk beside the water feature and the curved steps.',
    'Pass the water feature and continue to the courtyard crossing.',
    [-333.6,1.008,G],[-344.83,1.253,G],[-350.759,1.125,G]);
  path('pondG','CCT','brick',.836,
    'Follow the water on your right. At the far end turn left through the glass doors of Cheng Yu Tung Tower. Turn left again for the lifts.',
    'Leave the lift hall at its west end. Turn right through the glass doors and follow the covered walk with the water on your left.',
    [-358.111,3.688,G],[-363.655,6.131,G],[-368.275,7.992,G],[-372.664,9.155,G],[-376.245,9.387,G],
    [-377.399,5.782,G],[-379.132,-1.314,G],[-377.515,-1.721,G]);
  lectureCentre({mark,path,link},LG,G);
  podium({mark,path,link,rides});
}

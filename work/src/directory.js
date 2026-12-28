import levels from './precinct/levels.json';
import approach from './precinct/approaches.json';
import main from './precinct/mbPaths.json';
import kk from './precinct/kkLevels.json';
import meng from './precinct/mwPaths.json';
import extension from './precinct/lePaths.json';
import {grid} from './precinct/routes.js';
import {officeStop} from './precinct/cymPorchPlan.js';
import {store,cymFronts} from './precinct/cymPlan.js';
import {roadside} from './precinct/approaches.js';
import {foyer} from './precinct/doorways.js';
import {podiumFronts,pressDoor,visitorDoor,courtyard,bankApproach} from './precinct/centennial.js';
import {westFronts,lowerWalk,simonDoor} from './precinct/university.js';
import locations from './hku-locations.json';
import {eateries} from './eateries.js';
import {tangStart} from './precinct/tangCourt.js';
import {diningStart} from './precinct/diningPlan.js';

function position(front){
  const [e,n,h]=grid(...front);
  return [e,h,-n];
}
const village=['Jockey Club Student Village I','Student Village 1','JCSV I','賽馬會第一舍堂村'];
const hints={
  29:{zh:'鄧志昂樓',walkFacing:tangStart,address:'Jao Tsung-I Petite Ecole · 饒宗頤學術館',
    aliases:['TCN','邓志昂楼','Jao Tsung-I Petite Ecole','Jao Tsung-I Petite École','饒宗頤學術館',
      '饶宗颐学术馆','Tang Chi Ngong School of Chinese','鄧志昂中文學院'],
    access:'Exterior only. Check the gallery’s notices before visiting during maintenance.',
    guide:'The entrance faces the red brick court. The ramp runs beside the three steps.',
    source:'https://www.jaotipe.hku.hk',sourceTitle:'Gallery notices'},
  79:{zh:'何添堂',aliases:[...village,'Ho Tim Hall multi-purpose room'],address:'Jockey Club Student Village I · Shared hall'},
  91:{zh:'何東夫人紀念堂',address:'91A Pokfulam Road · Jockey Club Student Village I',
    aliases:[...village,'LHTH','Lady Hotung Hall','91A Pokfulam Road','薄扶林道91A號','何东夫人纪念堂']},
  136:{zh:'施德堂',address:'91B Pokfulam Road · Jockey Club Student Village I',
    aliases:[...village,'AIG Building','友邦樓','91B Pokfulam Road','薄扶林道91B號']},
  201:{aliases:['Centennial Campus Gate'],walk:'c1top',address:'Centennial Campus · G/F'},
  70:{aliases:['FSC','Swire Building','FSCAC','方樹泉文娛中心'],address:'Swire Building',walk:'swireCourt',
    guide:'The walk ends on the forecourt. Look for the silver Fong Shu Chuen Amenities Centre canopy.'},
  194:{host:'HKU70',address:'G/F · Swire Building'},
  178:{host:'CPD',walk:'CPDLOW',aliases:['LSK Lecture Centre','李兆基會議中心'],address:'LG/F · Centennial Campus'},
  181:{host:'CCT',walk:'CCT',aliases:['Law Library','呂志和法律圖書館'],address:'Cheng Yu Tung Tower'},
  193:{host:'SYS',walk:'SYS',aliases:['SYS Steps','Sun Yat Sen Steps','中山階梯'],address:'At the foot of Sun Yat-sen Place'},
  175:{
    walk:'HKU175',xyz:position(pressDoor),zh:'逸夫苑',icon:'landmark',
    aliases:['HKU Press Bookshop','Hong Kong University Press','HKU Press','HKUP','HKUP Bookshop','RRSHH','出版社書店','香港大學出版社書店','逸夫苑'],
    address:'HKU Press Bookshop · G/F',source:'https://hkupress.hku.hk/hkup_bookshop',sourceTitle:'HKU Press Bookshop and hours',
    guide:'From C1, turn left at the circular mosaic. Follow the cream strip to the four steps. The bookshop is under the low tiled porch on your left.',
    scope:'Directions stop outside the porch. Check the bookshop hours before visiting.',
    walkFacing:{xyz:position(pressDoor),bearing:18.9,pitch:3.1}
  },
  184:{
    walk:'HKU184',xyz:position(visitorDoor),zh:'香港大學訪客中心',
    aliases:['Visitor Centre','Visitors Centre','Visitor Center','HKU Visitor Centre','香港大學訪客中心','訪客中心'],
    address:'Centennial Campus · G/F',source:'https://www.visitorcentre.hku.hk/we-are-back-campus-store-visitor-centre/',sourceTitle:'HKU Visitor Centre locations',
    guide:'From C1, take the right turn under the glass canopy. The glass door is beside the crest on the brick wall.',
    scope:'Directions stop outside the door. The Campus Store is in the Composite Building.',
    walkFacing:{xyz:position(visitorDoor),bearing:272.4,pitch:.6}
  },
  11:{walk:'skyHall',xyz:position(simonDoor),host:'COB',address:'G/F · Composite Building',aliases:['Simon KY Lee','SKY Lee Hall','李國賢堂']},
  39:{aliases:['Fung Ping Shan','馮平山樓']},
  92:{aliases:['Lee Hysan','6 Sassoon Road','6SR']},
  23:{aliases:['太古堂']}
};
export const CATERING='https://catering.hku.hk/en/eateries/';
export const HKUMAP='https://www.maps.hku.hk/';
const access='https://www.estates.hku.hk/campus-information/campus-accessibility/wheelchair-friendly-routes-hku-main-estate';
const streets=[
  {id:'UPPER',name:'Upper University Street',aliases:['Upper U Street','Upper Uni Street','UUS','Upper University St','大學街上層'],host:'HW',walk:'hwSpan',address:'Haking Wong 5/F · Exit A2 level',xyz:[109.55,92,-30.36],guide:'From Exit A2 cross the bridge. Turn towards Haking Wong for the west end or continue towards the library at the east end.',source:access},
  {id:'LOWER',name:'Lower University Street',aliases:['Lower U Street','Lower Uni Street','LUS','Lower University St','大學街下層'],host:'COB',walk:'westArcade',address:'Centennial LG/F · Composite G/F · Haking Wong 4/F',xyz:position(lowerWalk),guide:'The indoor shops run along the south side of the Composite Building arcade. Follow the covered passage east to Union Restaurant, or continue west towards Centennial Campus.',source:access}
];

export function buildDirectory(buildings,byCode){
  // Rooms and existing campus labels remain canonical for their map entries.
  const all={...buildings},official=[];
  for(const {map,name,code,room,campus,xyz} of locations){
    const source=HKUMAP+'?id='+map+'&type=Locations';
    if(code||room){
      const item=code?buildings[code]:byCode.get(room);
      item.mapURL=source;
      if(name!==item.name&&!item.aliases?.includes(name))item.aliases=[...item.aliases||[],name];
      official.push(item);
    }else{
      const id='HKU'+map;
      all[id]={id,name,campus,xyz,source,poi:true,icon:'map-pin',address:campus,zone:xyz?'campus':null,aliases:[],rooms:[],...hints[map]};
      official.push(all[id]);
    }
  }
  for(const street of streets){
    all[street.id]={...street,poi:true,icon:'signpost',campus:'Main',zone:'campus',rooms:[]};
  }
  // All three are searchable pavement stops. Only the station gets a map pin.
  for(const [id,aliases,address,bearing,guide] of [
    ['a1Street',['A1 crossing','薄扶林道過路處'],'Pavement opposite the A1 lift bank',201,
      'The crossing is in two parts. Follow the island between the driveways and check traffic on each side.'],
    ['a1Overpass',['A1 footbridge stairs','A1 footbridge','薄扶林道天橋樓梯'],'Foot of the stairs by the campus map',92.4,
      'For Haking Wong, climb the three flights to the covered bridge. At the lift, take L09 from LB to L2.'],
    ['a1West',['A1 west','A1 west pavement','薄扶林道天橋西'],'Pavement west of the footbridge',96.8,
      'Keep the road to your left and pass the campus map. The side ramp leads to L09. The front steps lead to Exit A1.']
  ]){
    const {name,point}=roadside[id];
    all[id]={poi:true,landing:true,id,name,aliases,walk:id,xyz:position(point),rooms:[],host:'A1',
      address,guide,icon:'signpost',campus:'Main',zone:'campus',walkFacing:{bearing,pitch:1},
      source:'https://portal.csdi.gov.hk/csdi-webpage/dataset/landsd_rcd_1637223748322_25497',
      sourceTitle:'Lands Department map',scope:'Directions stop on the pavement. Use the signs and crossings on site.'};
  }
  // Searchable on either end of a journey, with just one roof marker.
  all.mwShawEnd={
    poi:true,landing:true,id:'mwShawEnd',walk:'mwShawEnd',xyz:position(meng.runme.at(-1)),rooms:[],host:'MW',
    name:'Runme Shaw footbridge',aliases:['Meng Wah bridge to Runme Shaw','Runme Shaw 4/F bridge','MW footbridge','RMS bridge'],
    address:'Runme Shaw 4/F approach · Meng Wah 1/F',icon:'signpost',campus:'Main',zone:'campus',
    guide:'The bridge meets Runme Shaw 4/F here. Check access at the entrance. For Meng Wah, follow the windows back to T6.',
    scope:'Directions stop on the bridge. Use the building directory beyond this point.',
    source:'https://extranet.hku.hk/estates/eonotice/30221/8761_1473751181349.pdf#page=2',sourceTitle:'HKU Estates drawing'
  };
  const estate='https://www.estates.hku.hk/campus-information/campus-accessibility/wheelchair-friendly-routes-hku-main-estate';
  for(const [id,point,name,aliases,address,guide] of [
    ['kkLow',kk.dropOff,'K.K. Leung drop-off',['KK LG2','KKL car park','KK University Drive'],
      'LG2 · University Drive','Pass the island and the planter to reach the side ramp into the lift lobby. Watch for vehicles.'],
    ['kkSouth',kk.south,'K.K. Leung south doors',['KK terrace','KK south entrance','KKL podium'],
      'G/F · Chong Yuet Ming side','The glass doors lead into the entrance hall. The broad steps lead up towards Chong Yuet Ming.'],
    ['kkRamp',kk.ramp[0],'Ramp B',['KK ramp','KKL Ramp B','CYM ramp'],
      'G/F · K.K. Leung terrace','Three lengths of ramp lead to the covered walk. This is only the ramp section. There are stairs inside the Amenities Centre.'],
    ['cyGround',kk.covered.at(-1),'Chong Yuet Ming ground entrance',['CYMAC G/F','CYM G/F','Chong Yuet Ming Amenities Centre G/F'],
      'G/F · K.K. Leung side','For 2/F, use the stairs inside the glass doors. For K.K. Leung, follow the covered walk outside.']
  ]){
    all[id]={poi:true,landing:true,id,walk:id,name,aliases,xyz:position(point),rooms:[],host:id==='cyGround'?'CYMAC':'KK',
      address,guide,source:estate,sourceTitle:'HKU Estates routes',icon:'signpost',campus:'Main',zone:'campus',
      scope:'The turns and gradients are reconstructed. Check signs and access on site.'};
  }
  all.cyGround.level='G/F';
  const amenities='https://www.cedars.hku.hk/ssi/student-amenities/CYMAC/facilities';
  const cym={poi:true,landing:true,icon:'signpost',host:'CYMAC',campus:'Main',zone:'campus',
    source:amenities,sourceTitle:'CEDARS · Amenities Centre facilities'};
  all.cyUG={...cym,id:'cyUG',name:'CYM Busking Area',rooms:[],level:'UG/F',
    walk:'cyUG',xyz:position(kk.toFirst[3]),address:'UG/F · Chong Yuet Ming Amenities Centre',
    aliases:['Busking area','CYM busking','CYM UG','CYMAC UG','CYM upper ground floor','ChargeSpot','Power bank rental','CYM power bank','充電寶','流動充電器'],
    guide:'Look left as you face the arched window.',
    access:'Power bank rental is beside the busking area.',
    source:'https://www.cedars.hku.hk/CYMCC/busking',sourceTitle:'CEDARS · Busking Area'};
  all.cyBaby={...cym,id:'cyBaby',name:'Baby Care Room',rooms:[],level:'1/F',
    walk:'cyMusic',xyz:position(kk.toFirst.at(-1)),address:'Room 106 · 1/F · Chong Yuet Ming Amenities Centre',
    aliases:['CY106','CYM 106','CYMAC 106','CYMAC Room 106','CYM baby care','育嬰室','育婴室'],
    guide:'The walk ends opposite Room 102. Follow signs for Room 106.',
    access:'Collect the key at the CYMAC office in Room 201 on 2/F first.'};
  all.cyOffice={...cym,id:'cyOffice',name:'CYMAC Office',rooms:[],level:'2/F',
    walk:'cyOffice',xyz:position(officeStop),address:'Room 201 · 2/F · Chong Yuet Ming Amenities Centre',
    aliases:['CY201','CYM 201','CYMAC 201','CYMAC Room 201','CYM office','Chong Yuet Ming Amenities Centre office'],
    guide:'Look for the service window marked General Office.',
    access:'Between the black entrance doors and Lift 5, opposite the stair rail.'};
  const gpps='https://gpps.global/wp-content/uploads/2023/10/program-05-10-23-V2.pdf#page=7';
  for(const [id,point,label,aliases,address,guide,source=gpps] of [
    ['mbRearE',main.eastRear[0],'East Wing rear path',['MB east rear doors','Main Building rear path east'],
      'Outside the 1/F East Wing doors','The covered ramp starts beside the east doors. The path below the road leads to the West Wing.'],
    ['mbRearW',main.westRear[0],'West Wing rear path',['MB west rear doors','Main Building rear path west'],
      'Outside the 1/F West Wing doors','Go inside for the West Wing gallery or follow the path under the Library bridge towards the East Wing.'],
    ['mbRampTop',main.rearRamp[6],'1/F rear ramp',['MB ramp','MB rear ramp','Main Building ramp'],
      'Top of the covered ramp','The ramp descends towards the East Wing rear doors. The higher end connects to the 1/F lift.'],
    ['mbThird',main.bridgeDown.at(-1),'3/F directory',['MB 3/F','MB third floor','Main Building 3/F landing'],
      'Below the Library bridge','Seven steps lead up to the Library bridge. Check the directory and posted access signs here.',
      'https://vtour.teli.hku.hk/MainBuilding/#MC_MB_136']
  ]){
    all[id]={poi:true,landing:true,id,walk:id,xyz:position(point),rooms:[],host:'MB',name:'Main Building · '+label,
      aliases,address,guide,icon:'signpost',campus:'Main',zone:'campus',source,sourceTitle:source===gpps?'GPPS floor plan':'HKU virtual tour',
      scope:'The route and gradients are approximate. Check current access on site.'};
  }
  for(const [id,path,side,aliases,guide] of [
    ['leDrop',extension.eastDrive,'east',
      ['Library Extension drop-off','LE drop off','LE LG3','LE east stairs','University Drive LE6'],
      'The east stairs are beside the parking bays on the Library side of University Drive. They lead to LE6, LE7 and LE8 on LG2.'],
    ['leWestFoot',extension.westDrive,'west',
      ['LE west stairs','Library Extension west stairs','University Drive LE9'],
      'The west stairs are under the canopy on the Library side of University Drive. The double flight leads to LE9 on LG2.']
  ]){
    all[id]={poi:true,landing:true,id,walk:id,xyz:position(path.at(-1)),rooms:[],host:'LE',
      name:'Library Extension · '+side+' stairs',address:'University Drive · LG3',aliases,guide,
      icon:'signpost',campus:'Main',zone:'campus',
      source:'https://archive.isls.org/conferences/cscl/2011/upload/Conf_program_final.pdf#page=44',
      sourceTitle:'CSCL 2011 floor guide',
      scope:'Start on the Library side of the road. Stair dimensions are approximate. Check current access on site.'};
  }
  // These are precise choices in search. Keep a single map label for
  // Haking Wong, since the three public landings are vertically aligned.
  const landing={poi:true,landing:true,icon:'signpost',host:'HW',campus:'Main',
    zone:'campus',source:access,sourceTitle:'HKU lift connections',
    scope:'The passage and lift positions are approximate. Follow the signs on site.'};
  for(const [level,walk,point,address,guide] of [
    ['G','hwLiftsG',approach.hwLifts.at(-1),'A1 footbridge and Kadoorie link',
      'The public lifts face the brick hall. For classrooms, use the separate pair of lifts on the west side.'],
    ['4','hwLifts4',approach.lowerLanding[0],'Lower University Street · passage beside the bank',
      'Leaving the lift, turn left and follow the passage around the end of the bank. The red steps lead towards Union Restaurant.'],
    ['5','HW',approach.upperLanding.at(-1),'Upper University Street and Exit A2',
      'The steps lead to the A2 bridge. For the teaching floors, follow the signs to the academic lifts.']
  ]){
    const id='hwLifts'+level;
    all[id]={...landing,id,walk,entrance:id,xyz:position(point),name:'Haking Wong · '+level+'/F public lifts',
      aliases:['HW '+level+'/F','Haking Wong '+level+'/F'],address,guide,rooms:[],walkFacing:{bearing:92.41,pitch:1}};
  }
  all.hwstairs={...landing,id:'hwstairs',walk:'hwstairs',xyz:position(approach.driveFootway.at(-1)),
    name:'Haking Wong · University Drive',aliases:['University Drive','Haking Wong stairs','大學道黃克競樓'],
    address:'Roadside steps and dining terrace',rooms:[],walkFacing:{bearing:11.85,pitch:1.6},
    source:'https://vtour.teli.hku.hk/HakingWongBuilding/#MC_HW_02',sourceTitle:'HKU virtual tour',
    guide:'Walk towards the terrace. The passage beside the bank leads to 4/F. The curved staircase leads up to 5/F.',
    scope:'The walk starts on the pavement next to the terrace.'};
  all.MUSLIB={
    id:'MUSLIB',name:'Music Library',zh:'音樂圖書館',aliases:['HKU Music Library','音樂圖書館','Run Run Shaw Tower Music Library'],
    host:'CRT',campus:'Centennial',zone:'campus',poi:true,rooms:[],icon:'book-open',
    address:'11/F · Run Run Shaw Tower',source:'https://lib.hku.hk/muslib/index.html',sourceTitle:'HKU Music Library',
    guide:'Directions end at the tower lifts on G/F. Take the lift to 11/F and follow the library signs.',
    access:'Library access rules apply.',scope:'Walk here starts inside the north reading bay. The furniture is approximate. The route from the lift to the library door is unverified.',
    walk:'CRT',xyz:position([-291.73,52.43,140.38]),walkFacing:{bearing:31.4,pitch:-2.5}
  };
  all.BEA={
    id:'BEA',name:'Bank of East Asia',zh:'東亞銀行',icon:'landmark',
    aliases:['BEA','P0030','Shop P0030','東亞','HKU bank','Bank of East Asia HKU branch'],
    host:'CJT',campus:'Centennial',zone:'campus',rooms:[],poi:true,walk:'BEA',
    xyz:position(bankApproach),address:'G/F · Shop P0030 · Upper University Street',
    source:'https://www.hr.hku.hk/apptunit/hkulife.html',sourceTitle:'HKU campus facilities',
    guide:'The glass doors are opposite the path between the Chi Wah pools, beside TamJai SamGor.',
    scope:'Directions stop outside the bank.',
    modelled:true
  };
  all.CWCourt={
    id:'CWCourt',name:'Chi Wah courtyard',zh:'智華館庭園',icon:'trees',
    aliases:['Chi Wah garden','Chi Wah reflecting pool','Chi Wah pond','CWLC courtyard','智華館花園','智華館水池'],
    host:'CWLC',campus:'Centennial',zone:'campus',rooms:[],poi:true,walk:'CWCourt',
    xyz:position(courtyard),address:'G/F · Upper University Street',
    source:'https://its.hku.hk/services/teaching-learning/learning-space/cwlc/',sourceTitle:'HKU Chi Wah Learning Commons',
    guide:'The long granite seat faces the lawn. For the Chi Wah lobby, cross between the pools and use the entrance opposite TamJai SamGor.',
    scope:'The white-framed side entrance is shown closed. Seating positions are approximate.',
    walkFacing:{bearing:104,pitch:1.8}
  };
  // Maps and directions use the documented lobby. Only free exploration
  // may place the visitor inside the reconstructed bay.
  const ground={
    host:'CWLC',campus:'Centennial',zone:'campus',poi:true,walk:'CWLC',
    xyz:position(foyer.lobby),address:'G/F · Chi Wah Learning Commons'
  };
  all.CWHG={
    ...ground,id:'CWHG',rooms:[],name:'HKU History Gallery',zh:'香港大學校史館',icon:'landmark',
    aliases:['History Gallery','HKU History','University History Gallery','港大校史館','校史館'],
    source:'https://www.ugallery.hku.hk/',sourceTitle:'Gallery visits and booking',
    guide:'Enter Chi Wah across from TamJai SamGor. Directions end in the lobby. Ask reception for the gallery.',
    access:'Check the gallery website for visitor booking and session times.',
    scope:'Walk here opens inside the gallery. The layout is estimated from photos. The inner doorway is unconfirmed.',
    walkFacing:{xyz:position([-281.152,40.291,91.065]),bearing:278.5,pitch:-3.58}
  };
  all.CWG={
    ...ground,id:'CWG',rooms:[],name:'Chi Wah ground-floor study area',zh:'智華館地下自修區',icon:'armchair',
    aliases:['G/F study area','CWLC G/F','Chi Wah open study area','Chi Wah G/F','智華館地下'],
    source:'https://www.keynotes.hku.hk/story/hku-history-gallery/',sourceTitle:'HKU on the gallery and study area',
    guide:'Directions end in the Chi Wah lobby. Ask reception for the ground-floor study area beside the History Gallery.',
    scope:'Walk here opens in the reconstructed study area. The location of the desks, seat count and inner doorway are unconfirmed.',
    walkFacing:{xyz:position([-265.166,40.072,91.065]),bearing:93.4,pitch:-5.1}
  };
  all.SHGM={
    id:'SHGM',host:'JL',name:'Stephen Hui Geological Museum',zh:'許士芬地質博物館',
    aliases:['Geological Museum','Geology Museum','Stephen Hui Museum','地質博物館'],
    campus:buildings.JL.campus,zone:buildings.JL.zone,poi:true,icon:'landmark',rooms:[],
    walk:'SHGM',xyz:position([12.1,-52.35,91.61]),address:'G/F · James Hsioung Lee Science Building',
    guide:'Use the glass doors beside the globe.',source:'https://shmuseum.hku.hk/plan-your-visit/hours-admission-direction'
  };
  all.PARKnSHOP={
    id:'PARKnSHOP',name:'PARKnSHOP',zh:'百佳超級市場',host:'CYMAC',walk:'PARKnSHOP',poi:true,modelled:true,
    icon:'store',rooms:[],campus:all.CYMAC.campus,zone:all.CYMAC.zone,xyz:position(store.stop),
    aliases:['Park and Shop','Park n Shop','supermarket','groceries','百佳','CYM 204','CY204'],
    level:'2/F',address:'Room 204 · 2/F · Chong Yuet Ming Amenities Centre',
    guide:'Opposite so330, past the turn for the escalators.',
    scope:'The entrance faces the café. Aisle lengths and the shelf layout are estimated.',
    source:'https://www.hr.hku.hk/apptunit/hkulife.html',sourceTitle:'HKU on campus shopping'
  };
  const dining=eateries.map(info=>{
    const id=info.id||'food-'+info.slug;
    const existing=buildings[id],b=all[info.host];
    const front=westFronts[info.slug]||podiumFronts[info.slug]||cymFronts[info.slug];
    const start=diningStart(info.slug,front);
    const walk=front?id:info.approach||(b.poi?null:b.id);
    const address=[info.level,info.building||b.name].join(' · ');
    const item=Object.assign(existing||{},{
      ...info,id,walk,address,source:info.source||CATERING+info.slug+'/',poi:true,
      xyz:existing?.xyz||b.xyz,zone:b.zone,campus:b.campus,
      aliases:[...existing?.aliases||[],...info.aliases||[]],
      icon:info.food.startsWith('Coffee')?'coffee':info.food==='Vending'?'store':'utensils',rooms:[]
    });
    if(start)item.diningStart=start;
    if(info.slug==='CYMGF')item.xyz=position(kk.centreG.at(-1));
    if(info.slug==='hkdaily'){
      item.xyz=position(levels.science.daily);
      item.modelled=true;
    }
    if(front){
      item.xyz=position(front);
      item.modelled=true;
    }
    all[id]=item;
    return item;
  });
  const children=new Map();
  function add(parent,item){
    if(!children.has(parent))children.set(parent,[]);
    children.get(parent).push(item);
  }
  for(const item of Object.values(all))if(item.host)add(item.host,item);
  for(const item of dining){
    if(['COB','HW'].includes(item.host)||item.slug==='CCOutletA')add('LOWER',item);
    if(podiumFronts[item.slug]?.[2]>90)add('UPPER',item);
  }
  for(const key of ['HW','COB','CB','CWLC','CWCourt','BEA','CJT','A2','LIB'])add('UPPER',all[key]);
  for(const key of ['HKU178','CPD','CB','COB','HW'])add('LOWER',all[key]);
  return {all,official,dining,children};
}

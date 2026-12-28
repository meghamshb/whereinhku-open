import {buildDirectory} from './directory.js';
import {teachingDoors,courtStops} from './precinct/teachingDoors.js';
import {extensionStops} from './precinct/libraryExtension.js';
import {mainStops} from './precinct/mainBuilding.js';
import {podiumRooms} from './precinct/doorways.js';
import central from './central.json';
import faculty from './faculty.json';
import roomUse from './roomUse.json';
const definitions = [
  // code, campus label, Chinese search name, local HK1980 E/N and rooftop, model IDs
  ['MB','Main Building','本部大樓',243,157,94,'32242161'],
  ['MW','Meng Wah Complex','明華綜合大樓',379,-54,148,'32384159 32374159'],
  ['LE','Library Extension','圖書館新翼',239,60,105,'32234160 32273160'],
  ['KB','Knowles Building','鈕魯詩樓',306,42,128,'32305160'],
  ['KK','K.K. Leung Building','梁銶琚樓',369,45,148,'32367160'],
  ['CPD','Central Podium','百周年校園平台',-103,60,110,'31881160 31947160'],
  ['CB','Chow Yei Ching Building','周亦卿樓',-4,23,133,'31996160 31999160'],
  ['RHT','Rayson Huang Theatre','黃麗松講堂',297,-42,104,'32297159'],
  ['TT','T.T. Tsui Building','徐展堂樓',404,111,108,'32403161'],
  ['JL','James Hsioung Lee Science Building','厲樹雄科學館',206,-39,126,'32204159'],
  ['CYC','Chong Yuet Ming Chemistry Building','莊月明化學樓',471,7,138,'32458160'],
  ['CYP','Chong Yuet Ming Physics Building','莊月明物理樓',449,35,145,'32459160'],
  ['CYCC','Chong Yuet Ming Cultural Centre','莊月明文化中心',385,-20,117,'32366159 32408159'],
  ['EH','Eliot Hall','儀禮堂',436,-38,122,'32442159 32444159'],
  ['GH','Graduate House','研究生堂',211,-100,159,'32207158'],
  ['CCT','Cheng Yu Tung Tower','鄭裕彤教學樓',-181,43,154,'31817160'],
  ['CRT','Run Run Shaw Tower','邵逸夫教學樓',-107,90,151,'31887160'],
  ['CJT','The Jockey Club Tower','賽馬會教學樓',-89,33,157,'31911160'],
  ['HW','Haking Wong Building','黃克競樓',100,21,117,'32093160 32099160'],
  ['KBSB','Kadoorie Biological Sciences Building','嘉道理生物科學大樓',166,67,125,'32167160'],
  ['LIB','Main Library','大學圖書館',208,55,95.3,'32212160'],
  ['LBOW','Library Old Wing','圖書館舊翼',267.841,31.131,83.65,'32228160'],
  ['UCR','Urban Coffee Roaster','圖書館舊翼咖啡店',260.787,20.473,83.915,''],
  ['LIBG','Main Library · G/F','大學圖書館地下入口',252.45,55.39,83.95,''],
  ['RRS','Run Run Shaw Building','邵逸夫樓',265,-41,118,'32259159'],
  ['RMS','Runme Shaw Building','邵仁枚樓',329,-41,122,'32323159'],
  ['iw','Innovation Wing One','譚榮芬創科翼',209.4,-8.75,96,''],
  ['HOC','Hui Oi Chow Science Building','許愛周科學館',231,-8,122,'32231159'],
  ['TL3','Daniel Yu InnoTech Tower','於崇光科創樓',261.277,-111.183,160.4,''],
  ['YP','Yam Pak Building','任白樓',-5,140,77,'31991161'],
  ['COB','Composite Building','綜合樓',50,31,100,'32042160 32043160'],
  ['MH','May Hall','梅堂',448,-67,135,'32450159 32452159'],
  ['mbFront','Main Building · G/F','本部大樓正門',244.8,167.32,63.301,''],
  ['HHY','Hung Hing Ying Building','孔慶熒樓',245.79,191.84,69.43,'32239161 32245161'],
  ['SYS','Sun Yat-sen Place','中山廣場',276,46,87,''],
  ['LILY','Lily Pond','荷花池',309.99,-7.03,86.6,''],
  ['A2','HKU Station · Exit A2','香港大學站 A2',130.189,65.061,92.69,''],
  ['A1','HKU Station · Exit A1','香港大學站 A1',120,59,59,''],
  ['C1','HKU Station · Exit C1','香港大學站 C1',-85,175,64,''],
  ['EAST','East Gate','東閘',350,98,56,''],
  ['CYMAC','Chong Yuet Ming Amenities Centre','莊月明文娛中心',373,-18,114,''],
  ['CWLC','Chi Wah Learning Commons','智華館',-55,52,107,''],
  ['FOUNTAIN','Yuet Ming Fountain','月明泉',425.15,-19.8,110,''],
  ['B2','HKU Station · Exit B2','香港大學站 B2',-31,308,12,''],
  ['HKP','Hong Kong Plaza','香港商業中心',46,466,159,'32042164'],
  ['PP','Pacific Plaza','太平洋廣場',22,413,102,'32021164'],
  ['3SR','Academic Building, 3 Sassoon Road','沙宣道三號教學樓',-551,-1508,179,'31449144 31448144'],
  ['HKJC','Jockey Club Building for Interdisciplinary Research','賽馬會跨學科研究大樓',-580,-1554,180,'31436144'],
  ['WMW','William M.W. Mong Block','蒙民偉樓',-740,-1721,154,'31258142 31266142'],
  ['DMY','Daniel & Mayce Yu Administration Wing','於崇光伉儷行政樓',-692.5,-1794,120.1,'31303142'],
  ['LAB','Laboratory Block, 21 Sassoon Road','沙宣道二十一號實驗室大樓',-684,-1711,173,'31313142 31319142'],
  ['QMK','Block K, Queen Mary Hospital','瑪麗醫院 K座',-470,-1302,264,'31529146'],
  ['QMJ','Block J, Queen Mary Hospital','瑪麗醫院 J座',-428,-1352,208,'31577146'],
  ['QMT','Block T, Queen Mary Hospital','瑪麗醫院 T座',-298,-1669,239,'31702143 31711143 31725142'],
  ['QNC','New Clinical Building, Queen Mary Hospital','瑪麗醫院新臨床大樓',-383,-1540,178,'31617144'],
  ['QPB','Professorial Block, Queen Mary Hospital','瑪麗醫院大學教授樓',-421,-1498,183,'31577145'],
  ['PPDH','Prince Philip Dental Hospital','菲臘牙科醫院',899,389,65,'32872163'],
  ['CP4A','Cyberport 4, Block A','數碼港四座 A',-477,-2571,30,'31523134'],
  ['CP4B','Cyberport 4, Block B','數碼港四座 B',-521,-2576,25,'31479134'],
];
const theatres=['MWT','Meng Wah Theatre','Meng Wah Lecture Theatre'];
const terms={
  PP:['MSc Students Commons','418 Des Voeux Road West','德輔道西418號','PAP'],
  HKP:['Hong Kong Plaza','HK Plaza','MSc Commons','HKP31','HKP12','188 Connaught Road West','干諾道西188號'],
  MW:['Meng Wah','Ming Wah','Mengwah',...theatres,'明華','明华综合大楼'],
  mbFront:['Main Building front G/F','Main Building front entrance','Main Building G/F','Main Building ground floor','本部大樓正門'],
  MB:['Main Building rear bridge','Main Building 3/F','Main Hall','Main Bldg','本部大楼','大樓本部'],CJT:['JCT','Jockey Club Tower','JC Tower'],
  CCT:['CYT','CYTT','Law Tower'],CPD:['Centennial Campus','Centennial Podium','百周年校園'],
  LILY:['Mong Kwok Ping Garden','蒙國平花園'],
  CWLC:['Chi Wah','Learning Commons'],SYS:['University Street','U Street'],
  CRT:['RRST','RRS Tower','Arts Tower','逸夫教學樓'],RRS:['RR','RRSB'],RMS:['RM','RMSB','Run Me Shaw'],
  RHT:['RHT entrance','Rayson Huang Theatre entrance','黃麗松講堂入口'],LE:['Main Library Extension','Library New Wing','LEB','Library Extension G/F'],LIB:['ML','HKUL','University Library','Library','Main Library 2/F','2/F Library','Main Library Green Roof','Library Green Roof','Green Roof','Main Library entrance','Main Library New Wing','Library 2/F','圖書館'],
  LBOW:['Old Wing','Old Library','Main Library Old Wing','Old Wing Library','Old Wing entrance','Old Wing passage',
    'Old Wing G/F','Library Old Wing G/F','Library Building (Old Wing) G/F','Main Library Old Wing G/F','大學圖書館舊翼'],
  UCR:['Urban Cafe','Urban Café','Library cafe','Library Coffee','HKU UCR','Old Wing café','Old Wing Cafe','Old Wing Coffee','咖啡店'],
  LIBG:['Library G/F','HKUL G/F','Main Library Ground Floor','Ground Floor Library','Library Ground','Ground Floor Entrance','Library G','G/F Library','ML G/F','圖書館地下','圖書館G/F'],
  KK:['KKL','KKLG','K K Leung','KK Leung','梁銶琚','梁𨱇琚楼'],HW:['HWB','Hak Wong','Haking','Hacking Wong','黃克競'],
  KB:['Knowles','Knowles G/F'],KBSB:['Kadoorie'],A2:['HKU MTR','MTR A2','Exit A','MTR Exit A2'],A1:['MTR A1','Exit A1','MTR Exit A1'],C1:['HKU Station C1','C1 Exit','MTR C1','MTR Exit C1','Exit C'],
  HOC:['Hui Oi Chow','HC'],iw:['Innovation Wing 1','InnoWing 1','InnoWing One','Tam Wing Fan Innovation Wing One','Innovation Wing One','創新翼'],
  JL:['James Lee','James H Lee','James Lee Building','James Lee Science Building','James Hsioung Lee','JHLSB'],
  TL3:['Tech Landmark III','Tech Landmark 3','TL III','Daniel Yu','InnoTech Tower','于崇光科创楼'],
  CB:['CYC Building','Chow Yei Ching'],CYMAC:['CYM','CYMAC','Amenities Centre'],CYP:['CYPP','CYM Physics'],CYC:['CYCP','CYM Chemistry'],
  CYCC:['CYM Cultural Centre','CYMCC','Yuet Ming Auditorium','月明劇院'],TT:['TTT','TT Tsui'],GH:['GH','Grad House'],HKJC:['JC Building','5 Sassoon Road','JCBIR','5SR'],
  DMY:['Yu Administration Wing','Administration Wing','Faculty of Medicine Administration','21 Sassoon Road','於崇光優儀行政樓','於崇光優儷行政樓'],
  WMW:['FMA','21 Sassoon Road','William Mong','Mong Block'],LAB:['Lab Block','21 Sassoon Road','LG-S'],
  QMK:['QMH K','Block K','QMH Block K'],QMJ:['QMH J','Block J','QMH Block J'],
  QMT:['QMH T','Block T'],QNC:['QMH New Clinical'],QPB:['QMH Professorial'],PPDH:['Dentistry','Dental Hospital'],
  '3SR':['3 Sassoon Road','3SR','Academic Building'],CP4A:['Cyberport Block A','CP4A'],CP4B:['Cyberport Block B','CP4B']
};
export const zones={
  campus:{name:'Main & Centennial',short:'Main Campus',center:[128,89,-29]},
  sassoon:{name:'Sassoon Road & QMH',short:'Sassoon Road',center:[-537,146,1555]},
  dental:{name:'Dental Hospital',short:'Dentistry',center:[899,47,-393]},
  cyberport:{name:'Cyberport',short:'Cyberport',center:[-512,15,2568]}
};
export const buildings=Object.fromEntries(definitions.map(([id,name,zh,e,n,h,ids])=>{
  const campus=['CCT','CRT','CJT','CPD','C1','CWLC'].includes(id)?'Centennial':
    ['B2','PP','HKP'].includes(id)?'Western District':
    ['3SR','HKJC','WMW','LAB','DMY'].includes(id)?'Sassoon Road':
    ['QMT','QNC','QPB','QMK','QMJ'].includes(id)?'Queen Mary Hospital':id==='PPDH'?'Dentistry':id.startsWith('CP4')?'Cyberport':'Main';
  const zone=({'Sassoon Road':'sassoon','Queen Mary Hospital':'sassoon',Dentistry:'dental',Cyberport:'cyberport'})[campus]||'campus';
  return [id,{id,name,zh,aliases:terms[id]||[],xyz:[e,h,-n],models:ids?ids.split(' '):[],campus,zone}];
}));
// Simplified variants of the characters used by the building directory.
const variations={诺:'諾',辅:'輔',旧:'舊',厉:'厲',树:'樹',业:'業',楼:'樓',华:'華',综:'綜',图:'圖',书:'書',馆:'館',钮:'鈕',鲁:'魯',诗:'詩',园:'園',黄:'黃',丽:'麗',讲:'講',学:'學',庄:'莊',仪:'儀',礼:'禮',郑:'鄭',赛:'賽',马:'馬',会:'會',竞:'競',许:'許',爱:'愛',庆:'慶',荧:'熒',广:'廣',场:'場',东:'東',闸:'閘',娱:'娛',号:'號',际:'際',实:'實',验:'驗',医:'醫',临:'臨',玛:'瑪',伟:'偉',数:'數',码:'碼',𨱇:'銶'};
export const normalize=s=>String(s).normalize('NFKC').toUpperCase().replace(/[\u3400-\u9fff\u{28c47}]/gu,c=>variations[c]||c).replace(/[^A-Z0-9\u3400-\u9fff]/g,'');
export const natural=(a,b)=>a.localeCompare(b,'en',{numeric:true});
export const rooms=[...central,...faculty].sort((a,b)=>natural(a.code,b.code));
export const byCode=new Map(rooms.map(r=>[r.code,r]));
export const buildingList=Object.values(buildings);
for(const b of buildingList)b.rooms=rooms.filter(r=>r.b===b.id);
export const {all:places,dining,official,children}=buildDirectory(buildings,byCode);
export const getPlace=id=>Object.hasOwn(places,id)?places[id]:undefined;
export const forModel=id=>buildingList.find(b=>b.models.some(m=>id.startsWith('B'+m)||id.startsWith('I'+m)));
export const placeOf=item=>item.code?buildings[item.b]:item;
// Keep the full directory and graph for future campuses. The current map,
// address bar, saved lists and search share the same release boundary.
export function mainCampus(item){
  if(!item||item.id==='food-hkdaily')return false;
  const b=placeOf(item);
  return b?.campus==='Main'||b?.campus==='Centennial';
}
// The two public names share a vertical route. Preserve host and room IDs
// for links, while showing the whole complex from either entrance.
export function yuetMingDirectory(building){
  const ids=['CYMAC','CYCC'];
  if(!ids.includes(building.id))return;
  const levels=new Map(['G','UG','1','2','3','4','5'].map(level=>[level,[]]));
  for(const id of ids){
    for(const item of children.get(id)||[]){
      if(mainCampus(item))levels.get(item.level.split('/')[0]).push(item);
    }
    for(const room of buildings[id].rooms)levels.get(room.floor).push(room);
  }
  return levels;
}
export const pinList=Object.values(places).filter(b=>mainCampus(b)&&b.xyz&&!b.landing&&(!b.food||b.modelled||b.id==='UCR'));
export const campusRooms=rooms.filter(mainCampus);
export const campusBuildings=buildingList.filter(mainCampus);
const entrances={'HWG13/G14':'HWG13/G14',CBA:'cbA',CBC:'cbC',...courtStops,'Innovation Wing Two':'iw2'};
// Several rooms had a campus waypoint before the directory acquired a
// separate floor view. A trip from those doors already includes the exit.
export function atRoomDoor(item,node){
  if(!item?.code||!node)return false;
  // A building and its auditorium may share a code, but use different stops.
  const registered=teachingDoors.get(item.code);
  if(registered)return registered.includes(node.id);
  return (node.id===item.code||node.id===entrances[item.code]||
    (item.b==='LE'&&extensionStops.get(node.id)?.code===item.code)||
    (item.b==='MB'&&mainStops.get(node.id)?.code===item.code));
}
export function approachOf(item){
  if(item.code==='MBG07')return buildings.mbFront;
  if(item.b==='LIB'&&item.floor==='G')return buildings.LIBG;
  if(item.b==='HOC'&&item.code?.startsWith('IW '))return buildings.iw;
  const b=placeOf(item),entrance=podiumRooms.has(item.code)?item.code:entrances[item.code];
  if(item.b==='HW'&&item.code&&!entrance){
    return {...b,entrance:['LG','G','1','2'].includes(item.floor)?'hwFacultyG':'hwFaculty5'};
  }
  if(item.b==='CB'&&item.code&&!entrance)return {...b,entrance:'cbLift'};
  return entrance?{...b,entrance}:b;
}
export const itemKey=item=>item.code||item.id;
export function capacityLabel(item){
  if(item.code==='CY104')return item.capacity+' people across both rooms';
  return item.capacity+(item.b==='CYMAC'?' people':' seats');
}
export function floorName(key){return key.startsWith('P')?key:key+'/F'}
export function campusName(b){return ['Main','Centennial'].includes(b.campus)?b.campus+' Campus':b.campus}
// Station graph nodes carry survey abbreviations. Use the public exit names.
export const titleFor=item=>item.code||(item.out&&/^(A1|A2|B2|C1)$/.test(item.id)&&getPlace(item.id)?.name)||item.name;

// The guide names LE openings by the nearby landmark. Numbered input
// refers to the order on the floor card, not to a plaque on the wall.
const entrancesByName=new Map();
for(const stop of extensionStops.values()){
  if(!stop.label)continue;
  for(const name of [stop.label,'Door '+(stop.index+1),'Entrance '+(stop.index+1)])
    entrancesByName.set(normalize(stop.code+name),stop);
}
export function extensionEntrance(item,query){
  const match=entrancesByName.get(normalize(query));
  if(match?.code===item.code)return match.index;
}

const index=[];
function fields(item) {
  const b=placeOf(item),pairs=new Map();
  const add=(rank,...a)=>a.forEach(x=>{
    if(!x)return;
    const key=normalize(x);
    if(key&&(!pairs.has(key)||pairs.get(key)>rank))pairs.set(key,rank);
  });
  if(!item.code){
    add(1,b.poi&&b.id.startsWith('HKU')?null:b.id);
    // Search the full theatre name to go upstairs. Keep the lower
    // glass entrance as a result for someone meeting outside.
    add(b.id==='RHT'?7:1,b.name,b.zh);
    add(2,...b.aliases);
    if(b.poi){
      const host=places[b.host];
      add(6,b.food,b.level,b.address,b.slug,b.access,host?.id,host?.name,host?.zh);
      if(b.food){
        add(5,'food','eat','dining','restaurants','places to eat','餐廳','美食');
        if(b.food==='Canteen')add(5,'canteens','飯堂');
        if(b.icon==='coffee')add(5,'café','cafe','cafes','coffee','咖啡');
        if(b.host==='COB')add(6,'Lower University Street','Composite shops');
      }
    }
    add(5,campusName(b));
  }else{
    const id=normalize(item.code);
    const prefix=id.startsWith('CYTT')?'CYTT':b.id==='RRS'&&/^RR\d/.test(id)?'RR':b.id;
    const suffix=id.startsWith(prefix)?id.slice(prefix.length):id;
    add(0,item.code);
    if(item.b==='LE'){
      for(const [key,stop] of entrancesByName)if(stop.code===item.code)add(2,key);
      add(2,'Lecture Room '+item.code,'Room '+item.code,
        'Library Extension Building '+suffix,'Library Extension Lecture Room '+suffix,
        'Lecture Room '+suffix+' Library Extension','Lecture Room '+suffix+' Library Extension Building',
        'Library Extension Room '+suffix,'圖書館新翼'+suffix+'號講室');
      if(item.code==='LE1')add(2,'Hui Pun Hing','Hui Pui Hing','Hui Pun Hing Lecture Theatre',
        'Hui Pun Hing Lecture Hall','Hui Pui Hing Lecture Hall','許磐卿講堂','HPH Lecture Hall');
    }
    if(item.code==='JLG01')add(2,'JLG1','JHLSB G1');
    if(item.code==='RHT')add(2,b.zh,'Rayson Huang','RHT Theatre');
    if(item.code==='WLGH')add(2,'王賡武講堂');
    if(item.code==='KB223')add(2,'群芳講堂','Lecture Theatre 223');
    if(item.b==='CYMAC'&&/^CYG?\d+$/.test(id)){
      const numbers=id==='CY104'?['104','104A']:[id.slice(2)];
      for(const number of numbers)for(const name of [b.name,b.zh,...b.aliases])
        add(2,name+number,name+' Room '+number,'Room '+number+' '+name);
    }
    if(item.code==='CYCP1')add(2,'Chem P1','CYM P1');
    if(/^CYPP[234]$/.test(id))add(2,'CYM '+suffix);
    if(item.code==='Innovation Wing Two')add(2,'創科翼二期','譚榮芬創科翼二期','Innovation Wing 2');
    add(2,...(item.aliases||[]));
    add(3,item.name);
    add(7,b.name,b.zh,b.id,item.wing);
    // The theatre aliases belong in Places. Applying them to every MW
    // classroom would also make MW325 appear under a nonexistent MWT325.
    const aliases=b.id==='MW'?b.aliases.filter(alias=>!theatres.includes(alias)):
      b.id==='PP'&&item.floor==='1'?b.aliases.filter(alias=>alias!=='MSc Students Commons'):b.aliases;
    add(8,campusName(b),...aliases);
    for(const field of [b.name,b.zh,b.id,b.name.replace(/ (Building|Tower|Complex)$/,''),...aliases]){
      if(field==='KKLG'&&!suffix.startsWith('LG'))continue;
      add(4,field+suffix,field+id);
      // The bare prefix MWT identifies theatres, including when a teaching
      // room's name would otherwise complete that prefix.
      if(item.name&&field!=='MW')add(4,field+item.name);
    }
    // Event notices include both a floor and room number. Index only the
    // matching level and the individual members of published joint bookings.
    const numbers=new Set([suffix]);
    for(const alias of item.aliases||[]){
      const number=normalize(alias);
      if(number.startsWith(prefix)&&/^\d{3}[A-Z]?$/.test(number.slice(prefix.length)))
        numbers.add(number.slice(prefix.length));
    }
    for(const field of [b.zh,...aliases].filter(x=>/[\u3400-\u9fff]/.test(x))){
      for(const number of numbers){
        if(!/^\d+[A-Z]?$/.test(number))continue;
        add(4,field+number,field+item.floor+'樓'+number,field+item.floor+'字樓'+number);
      }
    }
    if(id.startsWith('MWT')){
      const number=id.slice(3);
      add(3,'MW'+number,'Meng Wah LT'+number,'明華'+number,...theatres.map(name=>name+number));
    }
    if(/^(CPD|CCT|CJT|CRT)-[^.]+\.0[1-9]$/.test(item.code))add(4,item.code.replace('.0','.'));
    if(suffix!==id)add(6,suffix,'Room'+suffix);
  }
  return [...pairs.entries()];
}
for(const item of [...Object.values(places),...rooms]){
  const room=item.code&&mainCampus(item);
  index.push({item,fields:fields(item),uses:room?roomUse[item.code]??0:0,seats:room?item.capacity??0:0});
}
// Search room aliases from the start when a timetable prefix is complete.
// Otherwise "WMW TR01" contains "MWT" once spaces are removed.
const roomPrefixes=new Set();
for(const room of rooms){
  if(buildings[room.b].zone!=='campus')continue;
  const stem=room.code.match(/^[A-Z]{2,}(?=[\d.-])/);
  if(stem)roomPrefixes.add(stem[0]);
}
const cmp=new Intl.Collator('en',{numeric:true});
// Bare HW keeps the building and its rooms. A stated floor selects
// the corresponding landing in both destination and origin search.
export function hakingApproaches(value){
  const match=/^(?:HW|HWB|HAKINGWONG(?:BUILDING)?|黃克競(?:大?樓)?)(G|GF|GROUND(?:FLOOR)?|地下|[45]F?|[45四五]樓|FOURTHFLOOR|FIFTHFLOOR)?(?:PUBLIC)?(?:LIFTS?|LIFTLOBBY|LIFTAPPROACH|升降機)?$/.exec(normalize(value));
  if(!match)return [];
  const level=match[1];
  if(!level)return [places.hwLiftsG,places.hwLifts4,places.hwLifts5];
  if(/^(G|地下)/.test(level))return [places.hwLiftsG];
  return [/^(4|四|FOURTH)/.test(level)?places.hwLifts4:places.hwLifts5];
}
// Match a fully specified HW plaque consistently, including rooms listed
// under a shared timetable code. Preserve bare prefixes and partial names.
export function hakingCode(query){
  return normalize(query).replace(/^(?:HAKINGWONG(?:BUILDING)?|HAKWONG|HACKINGWONG|HWB|黃克競(?:大?樓)?)(?=(?:LG|G)?\d+[A-Z]?$)/,'HW');
}
export function lookup(value,include=()=>true){
  const q=hakingCode(value).replace(/(\d[A-Z]?)號?室$/,'$1');
  if(!q)return {items:[],choose:false};
  const landings=hakingApproaches(q).filter(include);
  if(landings.length===1||landings.length&&/LIFT|升降機/.test(q)){
    return {items:landings,choose:landings.length>1};
  }
  const prefix=roomPrefixes.has(q),roomNumber=/^(ROOM)?\d+[A-Z]?$/.test(q);
  const matches=[];
  for(const row of index){
    if(!include(row.item))continue;
    let best=Infinity,exact=false,canonical=false;
    for(const [word,rank] of row.fields){
      const pos=word.indexOf(q);
      if(pos<0)continue;
      if(prefix&&row.item.code&&pos>0&&(rank===2||rank===4))continue;
      if(word===q&&rank<=6){exact=true;if(rank<=1)canonical=true}
      const score=rank+(word===q?0:pos===0?12:32+pos);
      if(score<best)best=score;
    }
    if(row.item.id==='RHT'&&q==='RHT')continue;
    if(isFinite(best))matches.push({item:row.item,score:best,exact,canonical,uses:row.uses,seats:row.seats});
  }
  // Scheduled sections estimate demand only within a text-match tier. A bare
  // room number can describe several buildings. Keep full codes and names first.
  matches.sort((a,b)=>a.score-b.score||
    ((!a.exact||roomNumber)&&(b.uses-a.uses||b.seats-a.seats))||
    cmp.compare(itemKey(a.item),itemKey(b.item)));
  const exact=matches.filter(m=>m.exact);
  // Require a deliberate choice for incomplete codes and shared shorthand.
  // A literal code takes priority over a punctuation variant of another alias.
  const typed=matches[0]?.item.code?.toUpperCase()===value.trim().toUpperCase();
  const chain=matches[0]?.item.food&&exact.filter(m=>m.item.food&&m.score<=2).length>1;
  const choose=matches.length>1&&!typed&&(chain||exact.length!==1&&!(exact[0]?.canonical&&exact[0].item.id));
  return {items:matches.map(m=>m.item),choose};
}
export const search=value=>lookup(value).items;

// In the map search, a building name opens its own directory. The route
// planner still needs the full index, including individual entrances.
export function suggest(value){
  const q=normalize(value);
  const {items,choose}=lookup(value,mainCampus),first=items[0];
  if(items.length<2)return {items,choose};
  // Limit broad suggestions. A number like 101 can identify rooms in
  // many buildings, so the numbered list below stays scrollable.
  const shortlist=(rows,ask=choose)=>({
    items:rows.slice(0,7),choose:rows.length>1&&(ask||rows[0]!==first)
  });
  if(q.length===1&&/[A-Z0-9]/.test(q)){
    const starts=items.filter(item=>!item.code&&!item.poi&&
      (normalize(item.id).startsWith(q)||normalize(item.name).startsWith(q)));
    return shortlist(starts.length?starts:items,true);
  }
  // MW is both a building ID and a code prefix. MWT is a theatre
  // prefix here, even though the directory also treats it as an alias.
  if(roomPrefixes.has(q)||/^[A-Z]{2,}\d/.test(q)){
    const codes=items.filter(item=>item.code&&normalize(item.code).startsWith(q));
    if(codes.length){
      // A single matching code mustn't displace a building alias such as JCT.
      if(!choose&&codes[0]!==first&&(first.id===q||first.code||codes.length===1))codes.unshift(first);
      return shortlist(codes);
    }
  }
  if(first.id&&normalize(first.id)===q)return {items:[first],choose:false};
  if(/\d/.test(q))return q.length<3?shortlist(items):{items,choose};
  if(!choose&&(first.code||first.poi))return shortlist(items);
  const buildings=items.filter(item=>!item.code&&!item.poi);
  const named=buildings.find(item=>normalize(item.name)===q||normalize(item.zh)===q);
  if(named)return {items:[named],choose:false};
  const names=buildings.filter(item=>[item.name,item.zh].some(name=>normalize(name).includes(q)));
  if(!choose&&!names.includes(first))return {items:[first],choose:false};
  if(names.length)return shortlist(names);
  // Keep a shared alias (e.g. Yuet Ming Auditorium) disambiguated.
  const places=items.filter(item=>!item.code&&normalize(item.name).startsWith(q));
  return shortlist(places.length?places:items);
}

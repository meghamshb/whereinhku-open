// Interpret only finishes visible in the reference set (see the indoor
// handoff for the floor-by-floor scope). A palette never adds a destination,
// transfers a room number to a wall, or chooses an entrance.
const knowles={
  wall:0xf4f3f0,skirt:0x22252a,frame:0x77756b,leaf:0xe6dcc3,plate:'#30332e',
  floor:'china',light:'disc',board:'exhibition',door:'flush'
};
const runme={
  wall:0xf9f6f0,skirt:0x77766f,frame:0x969995,leaf:0x945844,plate:'#263e57',
  floor:'quarry',tileTint:0xffd8dc,light:'disc',door:'vision',portal:'steel',rail:0x973735
};
const runRun={
  wall:0xf3eee1,skirt:0x473c34,frame:0x554b41,leaf:0xad7951,plate:'#254a70',
  floor:'quarry',light:'disc',door:'vision',portal:'steel',rail:0x89332d
};
const mengWah={
  wall:0xf3ebdc,skirt:0xa59b89,frame:0x503830,leaf:0x925e4a,plate:'#34373b',
  floor:'roseTile',tileTint:0xeee3dc,light:'disc',door:'timber',head:'arch'
};
const amenities={
  wall:0xffefe9,skirt:0xc3b3a8,frame:0x969797,leaf:0xaaaeb0,plate:'#303039',
  floor:'roseTile',light:'disc',door:'diamond',rail:0xa33332
};
const physics={
  wall:0xf4f3e9,skirt:0x9d9588,frame:0x77796e,leaf:0xe2d29b,plate:'#2c3436',
  floor:'gridTile',light:'disc',door:'enamel',head:'arch'
};
const laboratory={
  wall:0xf6f6f3,skirt:0x757c7f,frame:0x777e80,leaf:0xbec8c9,plate:'#374352',
  floor:'terrazzo',light:'tray',door:'enamel'
};
const centennial={
  wall:0xf6f1e8,skirt:0x645b4a,frame:0x4c332b,leaf:0x97523b,plate:'#263c49',
  floor:'terrazzo',light:'disc',door:'timber',panels:'veneer',liftOnly:true
};
const library={
  wall:0xeeeae4,skirt:0x5d5750,frame:0x54493b,leaf:0xe2b474,plate:'#202c34',
  floor:'china',light:'disc',door:'vision'
};

// Existing custom entrances, historic arcades, stepped galleries, the main
// campus street models and the two Chi Wah cutaways keep their own shells.
const buildings={
  KB:knowles,RMS:runme,RRS:runRun,MW:mengWah,CYMAC:amenities,CYP:physics,
  HOC:laboratory,COB:{...laboratory,floor:'tile',leaf:0x756f6c},
  KBSB:{...laboratory,wall:0xd4dde2,panels:'joint',skirt:0xa4acb2},
  LIB:library,CRT:centennial,CCT:centennial,CJT:centennial,
  CYCC:{...centennial,panels:'battens',liftOnly:false,soffit:'timber'}
};

const floors={
  'KB_4-corridor':{...knowles,light:'strip',floor:'terrazzo',tileTint:0xc6c9ce},
  KB_4:{...knowles,light:'strip',floor:'terrazzo',tileTint:0xc6c9ce},
  'KB_2-AAO':{...knowles,board:null},
  'KB_3-corridor':{...knowles,light:'slot',panels:'clerestory'},
  KB_5:{...knowles,light:'strip',floor:'terrazzo',tileTint:0xdcdde0},
  KB_6:{...knowles,light:'disc',floor:'terrazzo',tileTint:0xe3d8c4},
  KB_7:{...knowles,light:'strip',floor:'terrazzo',tileTint:0xdcdde0},
  KB_8:{...knowles,light:'strip',floor:'terrazzo',tileTint:0xdcdde0},
  HOC_G:{...laboratory,panels:'joint',light:'open',floor:'vinyl',tileTint:0xc1c4c3,innovation:true,down:true},
  HOC_LG:{...laboratory,panels:'joint',light:'open',floor:'vinyl',tileTint:0xc1c4c3,innovation:true},
  LIB_G:{...library,panels:'battens'},
  LIB_2:{...library,light:'pendant',floor:'stripe',tileTint:0xe5e7df},
  LIB_3:{...library,light:'slot',floor:'stripe',tileTint:0xf3eddf},
  CRT_4:{...centennial,panels:'etched',liftOnly:false,light:'slot',floor:'china',liftHall:'arts'},
  CRT_6:{...centennial,liftHall:'arts'},
  CJT_11:{...centennial,floor:'stageWood',tileTint:0xe7c2ae,light:'slot',liftHall:'social'},
  CYCC_3:{...centennial,light:'slot',panels:'joint'}
};

export function buildingFinish(plan){
  if(plan.streetHeight!=null||plan.exterior)return null;
  if(['KB_3','KB_4-KF','CCT_11','MW_LG1','RRS_G'].includes(plan.id))return null;
  return floors[plan.id]||buildings[plan.b]||null;
}

// Street-connected floors keep their own 3D walk model and hand-built door
// sets. These finishes carry the same materials into the floor selector,
// where the visitor first sees the route as a roofless model.
const gallery={wall:0xf5f2ec,skirt:0x635854,floor:'terrazzo'};
const campus={
  CPD:gallery,
  KB:{...knowles,board:null},
  KK:{...gallery,wall:0xf3e9dc,skirt:0x5d5350,panels:'dado',linedRooms:true},
  JL:{...gallery,skirt:0x343738,floor:'china'},
  CYC:{...gallery,floor:'gridTile'},
  RHT:{...gallery,panels:'battens',floor:'carpet',tileTint:0x88b3b7},
  CRT:{...gallery,panels:'veneer',floor:'stageWood'},
  CJT:{...gallery,panels:'veneer',floor:'stageWood'},
  CCT:{...gallery,panels:'veneer',liftOnly:true,floor:'stageWood'}
};
const streetFloors={
  CPD_LG:{...gallery,floor:'stageWood'},
  CPD_G:{...gallery,floor:'paving'},
  KB_1:{...gallery,wall:0xf9e5e3,skirt:0xa49e92,panels:'joint',floor:'china'},
  KK_LG1:{...campus.KK,panels:'lowerDado'},
  KK_1:{...gallery,floor:'vinyl',skirt:0x303134},
  KK_2:{...gallery,floor:'vinyl',skirt:0x303134},
  MW_4:mengWah
};
export function campusCutaway(plan){
  if(plan.streetHeight==null||plan.alternateFor)return null;
  return streetFloors[plan.id]||campus[plan.b]||null;
}

import floors from '../inside/plans.json';

// Preserve the original court waypoint IDs for saved Meng Wah journeys.
const registered=new Set(['GH_P4','KB_2','RHT_1','JL_G','JL_1','JL_3','CYC_LG1','CYP_LG1']);
export const courtStops={MWT2:'mwT2',MWT3:'mwT3'};
export const teachingStops=new Map();
export const teachingDoors=new Map();
for(const plan of floors){
  if(!plan.gridOrigin||!registered.has(plan.id)&&!['MW','KK','CPD'].includes(plan.b))continue;
  const sign=plan.streetYaw===180?-1:1;
  const [e,n]=plan.gridOrigin;
  for(const room of plan.rooms){
    const [code]=room.codes;
    const entries=[];
    for(const [index,door] of room.doors.entries()){
      const {at,stop,label}=door;
      if(!door.route||!stop)throw new Error('Missing public approach to '+code);
      const id=plan.id==='RHT_1'?(index?'rhtWest':'rhtEast'):index?plan.b.toLowerCase()+'Door-'+code+'-'+(index+1):courtStops[code]||code;
      const point=[e+sign*stop[0],n-sign*stop[1],plan.streetHeight+(plan.galleryRise||0)+(door.rise||0)];
      const face=[sign*(stop[0]-at[0]),sign*(at[1]-stop[1])];
      teachingStops.set(id,{b:plan.b,level:plan.key,code,index,label,exitOnly:door.exitOnly,rise:door.rise,point,face,pitch:room.arrivalPitch??(plan.b==='CPD'?.057:.04)});
      entries.push(id);
    }
    if(entries.length)teachingDoors.set(code,entries);
  }
}

export function markDoors(mark,building){
  for(const [id,{b,code,label,point}] of teachingStops){
    if(b!==building)continue;
    mark(id,...point,code+(label?' · '+label:''));
  }
}

// Use a specific departure as well as a specific arrival. Missing
// pairs are separate wings, reachable only through the campus graph.
export function directWalks(plan,connect,toward){
  for(const room of plan.rooms){
    const code=room.codes[0],ids=teachingDoors.get(code);
    if(!ids)continue;
    for(const [index,id] of ids.entries()){
      const paths=plan.departures?.[code]?.[index]||plan.links?.[code]||{};
      for(const [target,arrivals] of Object.entries(paths)){
        if(target<=code)continue;
        for(const [other,[,points]] of Object.entries(arrivals)){
          const to=teachingDoors.get(target)[other];
          connect(id,to,points,toward(to),toward(id));
        }
      }
    }
    for(const [key,points] of Object.entries(plan.doorPairs?.[code]||{})){
      const [a,b]=key.split('-').map(i=>ids[i]);
      connect(a,b,points,toward(b),toward(a));
    }
    if(ids.length===2)connect(...ids,plan.doorLinks[code],toward(ids[1]),toward(ids[0]));
  }
}

// Include the nameplate beside the door. Preserve the surveyed normal for
// measurements and route endpoints in both the floor and campus walks.
export function frameEntrance(face,code,index,aspect=Infinity){
  let angle;
  if(code==='WLGH')angle=-.213;
  // The hall name is between the doors, the stair pair beside LG.36.
  else if(code==='CPD-2.58')angle=index===0?-.334:.448;
  else if(code==='CPD-LG.36')angle=-.112;
  // 1.42 is an area. Include the next confirmed sign in both walk views.
  else if(code==='CPD-1.42')angle=-.428;
  // A portrait phone can show both leaves from the foyer, but the
  // plaque on the return wall fits only as the horizontal view widens.
  else if(code==='RHT'&&index===0)angle=-.327*Math.min(1,Math.max(0,(aspect-.71)/.72));
  else if(/^MWT[4-7]$/.test(code)){
    const front=code==='MWT4'||code==='MWT5';
    const right=(index===0)===front;
    const middle=code==='MWT4'?index===1:index===0;
    angle=(front?(middle?.201:code==='MWT4'?.397:.621):.613)*(right?-1:1);
  }else return face;
  const c=Math.cos(angle),s=Math.sin(angle);
  return [face[0]*c+face[1]*s,face[1]*c-face[0]*s];
}

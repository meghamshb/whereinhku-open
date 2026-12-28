import {knowlesBank,knowlesFrame} from './knowlesInsideLift.js';
import podium from './podiumLevels.json' with {type:'json'};
import {grid,sin,cos} from './grid.js';
import kk from './kkLevels.json' with {type:'json'};
import mw from './mwPaths.json' with {type:'json'};
import rooms from './mbRooms.json' with {type:'json'};
import main from './mbPaths.json' with {type:'json'};
import extension from './lePaths.json' with {type:'json'};

// L09 opens on the street side at G and the opposite side at LB and L2.
// The car centre is at -75.425 in the same station grid as approaches.json.
const landing=new Map([['a1L09','bottom'],['a1LB','bridge'],['a1L2','top']]);
const publicFloors=new Map([['hwLiftsG','ground'],['hwLifts4','lower'],['HW','upper']]);
const leeStops=new Map([['jlLiftG','ground'],['jlLift3','upper']]);
const techStops=new Map([['techLow','ground'],['techHigh','upper']]);
const rearStops=new Map([['mbLift1','first'],['mbLift2','second'],['mbLiftLG','library']]);
const newWing=new Map([['leUpperLift','ground'],['leLowerLift','lg1']]);
const mwStops=new Map(mw.lift.floors.map(f=>['mwLift'+f,'F'+f]));
const kkStops=new Map(kk.lobby.map(f=>['kkLift'+f,'F'+f]));
const lifts=new Map();
const podiumBanks=Object.fromEntries(Object.entries(podium.banks).map(([bank,{at,into,floors}])=>{
  const [u,v]=into,len=Math.hypot(u,v);
  const dx=(cos*u+sin*v)/len,dz=(sin*u-cos*v)/len;
  const [x,n]=grid(...at);
  const stops=new Map(Object.entries(floors).map(([key,id])=>[id,'F'+key]));
  const data={bank,stops,x,z:-n,dx,dz};
  for(const id of stops.keys())lifts.set(id,data);
  return [bank,data];
}));
function podiumIndicator(bank,rise){
  const distance=f=>Math.abs(podium.levels[f]-podium.levels.G-rise);
  const nearest=Object.keys(podium.banks[bank].floors).reduce((a,b)=>distance(b)<distance(a)?b:a);
  return nearest==='LG'?-1:nearest==='G'?0:Number(nearest);
}
function kkIndicator(rise){
  const distance=f=>Math.abs(kk.levels[f]-kk.levels.G-rise);
  const floor=Object.keys(kk.levels).reduce((a,b)=>distance(b)<distance(a)?b:a);
  return floor.startsWith('LG')?-Number(floor.slice(2)):floor==='G'?0:Number(floor);
}
function mwIndicator(rise){
  const level=f=>mw.levels[f]-mw.levels.G;
  const nearest=mw.lift.floors.reduce((a,b)=>Math.abs(level(b)-rise)<Math.abs(level(a)-rise)?b:a);
  return nearest==='G'?0:Number(nearest);
}
export function liftBank(e){
  if(!e.transfer)return;
  const kb=knowlesBank(e);
  if(kb)return kb;
  if(leeStops.has(e.from.id)&&leeStops.has(e.to.id))return 'JL';
  if(techStops.has(e.from.id)&&techStops.has(e.to.id))return 'TECH';
  const bank=lifts.get(e.from.id);
  if(bank&&bank===lifts.get(e.to.id))return bank.bank;
  if(kkStops.has(e.from.id)&&kkStops.has(e.to.id))return 'KK';
  if(mwStops.has(e.from.id)&&mwStops.has(e.to.id))return 'MW';
  if(newWing.has(e.from.id)&&newWing.has(e.to.id))return 'LE';
  if(rearStops.has(e.from.id)&&rearStops.has(e.to.id))return 'MB';
  if(landing.has(e.from.id)&&landing.has(e.to.id))return 'A1';
  if(publicFloors.has(e.from.id)&&publicFloors.has(e.to.id))return 'HW';
}
export const hasCabin=e=>!!liftBank(e);
// A long ride gets two extra travel intervals. Keep the dwell and
// animation time consistent when moving just one floor between 4 and 5.
const longRide=e=>liftBank(e)==='MB'||(['MW','HW','KK','TECH','JL',...Object.keys(podiumBanks)].includes(liftBank(e))&&Math.abs(e.from.xyz[1]-e.to.xyz[1])>10);
export const rideLength=e=>longRide(e)?24.2:15.8;
const west=Math.atan2(cos,sin);

function ease(start,end,t){
  const x=Math.max(0,Math.min(1,(t-start)/(end-start)));
  return x*x*(3-2*x);
}
export function liftFrame(edge,t){
  if(knowlesBank(edge))return knowlesFrame(edge,t);
  const {from,to}=edge;
  const campus=publicFloors.has(from.id),rear=rearStops.has(from.id);
  const through=newWing.has(from.id);
  const podiumRide=lifts.get(from.id);
  const tech=techStops.has(from.id),lee=leeStops.has(from.id);
  const stops=podiumRide?podiumRide.stops:kkStops.has(from.id)?kkStops:mwStops.has(from.id)?mwStops:through?newWing:
    rear?rearStops:campus?publicFloors:tech?techStops:lee?leeStops:landing;
  const a=stops.get(from.id),b=stops.get(to.id);
  const lift={};
  for(const floor of stops.values())lift[floor]=0;
  const phase=longRide(edge)?.218:.334;
  const boarding=f=>ease(0,.216,f)-ease(.77,1,f);
  lift[a]=boarding(t/phase);
  lift[b]=boarding((1-t)/phase);
  const move=ease(phase,1-phase,t);
  const y=from.xyz[1]+(to.xyz[1]-from.xyz[1])*move;
  const step=f=>ease(.174,.812,f);
  if(podiumRide){
    // Three differently aligned lift halls. Approach along the centre of
    // the hall, then square up to the same door leaf on every floor.
    const {x,z,dx,dz}=podiumRide;
    const turn=ease(phase*.78,.521,t);
    const inside=Math.min(t,1-t)/phase;
    const align=ease(.012,.332,inside),enter=ease(.276,.843,inside);
    const base=t<.5?from.xyz:to.xyz;
    const d=(podium.car.depth+.846)*enter-.846;
    lift.yaw=Math.atan2(-dx,-dz)+Math.PI*turn;
    lift.rise=y-podium.levels.G;
    return {xyz:[base[0]+(x-base[0]+dx*d)*align,y,base[2]+(z-base[2]+dz*d)*align],lift};
  }
  if(stops===kkStops){
    // Step past the centre, face the right-hand indicator for the ride,
    // then straighten as the landing opens. Keep both thresholds in view.
    const dx=(kk.halfHall+kk.carDepth+.301)*(step(t/phase)+step((1-t)/phase)-1);
    const turn=ease(phase*.79,.502,t),exit=ease(1-phase*.91,1-phase*.43,t);
    lift.yaw=west-Math.PI*(1-turn)-.468*(turn-exit);
    lift.rise=y-kk.levels.G;
    return {xyz:[from.xyz[0]+cos*dx,y,from.xyz[2]+sin*dx],lift};
  }
  if(stops===mwStops){
    const distance=(mw.lift.centre-mw.lift.landing)*(step(t/phase)+step((1-t)/phase)-1);
    lift.yaw=-Math.asin(sin)+Math.PI*ease(.29,.71,t);
    lift.rise=y-mw.levels.G;
    return {xyz:[from.xyz[0]+sin*distance,y,from.xyz[2]-cos*distance],lift};
  }
  if(rear){
    // Library level opens to the west, both teaching galleries to the
    // north. Enter, turn while the car is travelling, then step out.
    const [entry,station]=main.highLift.at(-1);
    const [de,dn]=a==='library'?[45.1-entry,0]:
      [0,station-(a==='first'?rooms.back1:rooms.back2).aisle];
    const x=from.xyz[0]+cos*de+sin*dn,z=from.xyz[2]+sin*de-cos*dn;
    const start=west+(a==='library'?-Math.PI:Math.PI/2);
    const end=west-(b==='library'?0:Math.PI/2);
    lift.yaw=start+(end-start)*ease(.29,.71,t);
    lift.rise=y-rooms.back1.z;
    const board=1-step(t/phase),leave=1-step((1-t)/phase);
    const pos=(p,i)=>p+(from.xyz[i]-p)*board+(to.xyz[i]-p)*leave;
    return {xyz:[pos(x,0),y,pos(z,2)],lift};
  }
  lift.rise=y-(through?extension.lift.lg1[2]:campus?64:tech||lee?91.61:54.95);
  // Step in, turn towards the exit during the ride when both landings are
  // on the same side, then step out. A seek always recreates the full pose.
  const depth=k=>through?extension.lift.centre-extension.lift[k][0]:
    campus?2.747:tech?-3.16:lee?-1.952:k==='bottom'?2.895:-2.225;
  const turn=ease(.29,.71,t);
  lift.yaw=west-Math.PI*((depth(a)>0?1-turn:0)+(depth(b)<0?turn:0));
  const dx=depth(a)*step(t/phase)-depth(b)*(1-step((1-t)/phase));
  return {xyz:[from.xyz[0]+cos*dx,y,from.xyz[2]+sin*dx],lift};
}

// Stationary landing doors and moving doors slide together. The car and
// the labels ride vertically. The fixed shaft stays in the lighting geometry.
export function cabinMotion(){
  const banks={A1:[],HW:[],MB:[],LE:[],MW:[],KK:[],KB:[],KBN:[],JL:[],TECH:[],CJT:[],CRT:[],CCT:[]};
  const last={};
  function mount(object,name){
    const [bank,kind,part,side]=name?.split(':')||[];
    if(kind!=='lift'||!Object.hasOwn(banks,bank))return;
    banks[bank].push({object,part,side:Number(side||0),origin:object.position.clone()});
    if(part==='indicator'||part==='board')object.visible=side==='0';
    object.userData.noTrace=true;
    last[bank]=undefined;
  }
  function set(cars){
    for(const bank of Object.keys(banks)){
      const lift=cars?.[bank];
      if(last[bank]===lift)continue;
      last[bank]=lift;
      const {bottom=0,bridge=0,top=0,ground=0,lower=0,upper=0,rise=0,first=0,second=0,library=0,lg1=0}=lift||{};
      const slide={car:0,bottom:bottom*.638,front:bottom*.638,bridge:bridge*.531,
                   top:top*.531,rear:(bridge+top)*.531,
                   first:first*.571,second:second*.571,library:library*.571,
                   north:(first+second)*.571,west:library*.571,
                   ground:ground*.6,lower:lower*.6,upper:upper*.6,doors:(ground+lower+upper)*.6};
      const car=podiumBanks[bank];
      if(car){
        for(const floor of car.stops.values()){
          slide[floor]=(lift?.[floor]||0)*podium.car.step;
          slide.doors+=slide[floor];
        }
      }
      if(bank==='MW'||bank==='KK'){
        for(const floor of (bank==='KK'?kkStops:mwStops).values()){
          slide[floor]=(lift?.[floor]||0)*.60;
          slide.doors+=slide[floor];
        }
      }
      if(bank==='LE'){
        slide.ground=slide.east=ground*.552;
        slide.lg1=slide.west=lg1*.552;
      }
      if(bank==='TECH'){
        slide.ground=ground*.661;
        slide.upper=upper*.661;
        slide.doors=slide.ground+slide.upper;
      }
      for(const {object,part,side,origin} of banks[bank]){
        if(part==='indicator'||part==='board'){
          const active=car?podiumIndicator(bank,rise):bank==='KK'?kkIndicator(rise):bank==='MW'?mwIndicator(rise):bank==='LE'?Number(rise>(extension.lift.ground[2]-extension.lift.lg1[2])*.5)
            :bank==='MB'?(rise<1.973?0:rise<7.263?2:3):(rise<10.65?0:rise<24.5275?4:5);
          object.visible=side===active;
          object.position.set(0,part==='board'?0:rise,0).add(origin);
          continue;
        }
        const d=slide[part]*side;
        const ride=['car','front','rear','doors','north','west','east'].includes(part);
        if(car){
          object.position.set(car.dz*d,ride?rise:0,-car.dx*d).add(origin);
          continue;
        }
        const across=bank==='MW'||bank==='KB'||bank==='KBN'||bank==='MB'&&['first','second','north'].includes(part);
        object.position.set(across?cos*d:sin*d,ride?rise:0,across?sin*d:-cos*d).add(origin);
      }
    }
  }
  function unmount(removed){
    for(const items of Object.values(banks))
      for(let i=items.length-1;i>=0;i--)if(removed.has(items[i].object))items.splice(i,1);
  }
  return {mount,set,unmount};
}

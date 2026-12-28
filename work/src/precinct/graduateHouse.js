import floors from '../inside/plans.json' with {type:'json'};
import {markDoors} from './teachingDoors.js';

// The glass at the top of the garden is also the existing Graduate
// House stop. Continue from there only for the P4 theatre. Leave the
// lower Conference Centre entrance and residential circulation alone.
export function graduateHouse({mark,path}){
  const plan=floors.find(p=>p.id==='GH_P4');
  const [e,n]=plan.gridOrigin;
  const [door]=plan.rooms[0].doors;
  markDoors(mark,'GH');
  // The penultimate position is the viewing point. The short last
  // segment brings the indoor drawing closer to the threshold.
  const via=door.route.slice(1,-2).map(([u,v])=>[e-u,n+v,plan.streetHeight]);
  path('GH','WLGH','walk',.35,
    'Go through the upper glass doors and turn right. Look for the timber doors beside the silver panel.',
    'Leave the hall, turn left at the glass doors and go out to the garden steps.',
    ...via);
}

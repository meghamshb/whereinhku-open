import {courtFloor} from './cymCourtPlan.js';
import {porchFloor,porchLevel} from './cymPorchPlan.js';

// One entrance frame per tenant. Local x follows the frontage and positive
// z goes into the room. Store and café face one another across the 2/F hall.
// The terrace is skew to the building grid. These are fits to the captured
// approaches and available headroom, not surveyed tenancy boundaries.
function bay(e,n,h,c,s,w,d,entry,half,depth){
  const at=(x,z)=>[e+c*x+s*z,n+s*x-c*z,h];
  const local=(east,north)=>[(east-e)*c+(north-n)*s,(east-e)*s-(north-n)*c];
  return {at,local,h,w,d,entry,half,stop:at(entry,depth),yaw:Math.atan2(s,c)};
}
export const store=bay(166.4,-44.1,92.128,1,0,8.3,8.1,4.3,.91,2.38);
export const cafe=bay(174.79,-41.25,92.128,-1,0,5.42,5.39,2.71,1.265,.89);
const c=.68053116,s=.73271914;
export const canteen=bay(221+.2*c+1.78*s,-19.5+.2*s-1.78*c,100.04,c,s,19,14,3.2,1.25,3.18);
export const cymFronts={cymc:cafe.stop,cymr:canteen.stop};
// Keep the turn on the original centre line, including its slight kink.
const u=3.4/(7*c+7.9*s);
export const canteenTurn=[221+7*u,-19.5+7.9*u,100.04];

function obstruction(room,x,z){
  if(z<.26&&Math.abs(x-room.entry)>room.half-.18)return true;
  if(x<.25||x>room.w-.25||z>room.d-.25)return true;
  if(room===cafe){
    if(x<1.45||x>3.18)return true;
    return z>3.81&&x<2.52;
  }
  if(room===store){
    if(z>7.22||x<.83||x>7.47)return true;
    if(z<1.18&&x>6.25)return true;
    return z>1.02&&z<6.65&&(Math.abs(x-3.08)<.61||Math.abs(x-5.52)<.61);
  }
  if(z>10.42)return true;
  return z<7.78&&[6.2,11.65,17.1].some(centre=>Math.abs(x-centre)<1.68);
}

// Route strips overlap some furniture near the thresholds. Both the free
// floor and the independent strip veto must use the same clearance.
function surface([e,n],height){
  if(e<151.5)return porchFloor(e,n,height);
  // Leave shoulder room in front of the office sill and door handle.
  if(e>=155.32&&e<=159.5&&n< -43.61&&n> -44.4&&Math.abs(height-porchLevel)<.36)return null;
  if(e<164.9||e>245||n< -52.3||n> -1)return;
  const court=courtFloor(e,n,height);
  if(court!==undefined)return court;
  for(const room of [store,cafe,canteen]){
    if(Math.abs(height-room.h)>.49)continue;
    const [x,z]=room.local(e,n);
    // Only extend through the gap in the glazing. The adjacent outdoor
    // strip runs parallel to the window and must remain passable.
    if(room===canteen&&z>=-.61&&z<-.32&&Math.abs(x-room.entry)<room.half-.18)return room.h;
    if(x<0||x>room.w||z<-.32||z>room.d)continue;
    return obstruction(room,x,z)?null:room.h;
  }
  // Connect both doors to the Lift 5 hall, leaving the stair void alone.
  if(Math.abs(height-store.h)<.49&&n>=-44.1&&n<=-41.25&&e>=164.9&&e<=174.58)return store.h;
}
export const cymBlocked=(p,h)=>surface(p,h)===null;
export function cymFloor(p,h){
  return surface(p,h)??undefined;
}

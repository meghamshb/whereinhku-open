import {grid,onPlan} from './grid.js';
import {ground,plaza,upper,bridge,grade,entrance,ramp,steps,link} from './knowlesGrade.js';
import {postLine,terrace} from './cymCourtPlan.js';

// The life pack samples the old passages at one-metre intervals. Keep
// everyone's pace, but leave room for CYM's piers and glazing.
export function fitPath(points){
  for(let i=0;i<points.length;i+=3){
    const h=points[i+1];
    if(Math.abs(h-terrace)>.052)continue;
    const [e,n]=onPlan(points[i],points[i+2]);
    if(e<206||e>216.62||n< -23.15||n> -19.73)continue;
    const lane=Math.max(-22.283,Math.min(n,postLine-.717));
    if(lane===n)continue;
    const [x,y]=grid(e,lane,h);
    points[i]=x;points[i+2]=-y;
  }
}

// Move conversation groups as a unit away from the lift doors and
// the new rail. Retain their size, facing and animation phases.
export function groupCentre(spot){
  const [x,h,z,...rest]=spot;
  if(Math.abs(h-plaza)>.04)return spot;
  const [e,n]=onPlan(x,z);
  function beside(e,n){
    const [x,y]=grid(e,n,ground);
    return [x,ground,-y,...rest];
  }
  if(Math.hypot(e-95.352,n-24.817)<.1)return beside(91.38,26.12);
  if(Math.hypot(e-90.456,n-36.291)<.1)return beside(90.46,34.29);
  return spot;
}

// Fit after interpolation, before composing the person and both shadows.
// One path follows the ramp, the other the treads beside it.
export function placeFeet(spot){
  if(spot.x<287||spot.x>332||spot.y<bridge-.02||spot.y>plaza+.03)return;
  const [e,n]=onPlan(spot.x,spot.z);
  if(e<entrance[0][0]||e>link[2][0]||n<29.2||n>40.18)return;
  if(e>=link[1][0]){
    if(n<=35.04)spot.y=grade(link,e);
    return;
  }
  if(e>=ramp.at(-1)[0]){
    if(e>=111.48||n>=36.36)spot.y=upper;
    return;
  }
  if(n<36.47)return;
  if(e<ramp[0][0])spot.y=grade(entrance,e);
  else if(n>38.24)spot.y=grade(ramp,e);
  else{
    for(let i=1;i<steps.length;i++){
      const [x,h]=steps[i-1],[end,k]=steps[i];
      if(e>=end)continue;
      spot.y=h+(k-h)*(1+Math.floor(6*(e-x)/(end-x)))/6;
      break;
    }
  }
}

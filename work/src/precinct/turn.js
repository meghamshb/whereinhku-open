import {hasCabin,liftFrame} from './stationLift.js';

// An incoming transfer has no horizontal direction. Use the centre of
// the car for a modelled lift, since the rider turns towards its doors.
export function turnCue(prev,leg,threshold=.9){
  if(!prev||prev.transfer&&!hasCabin(prev))return;
  const [a,,b]=prev.transfer?liftFrame(prev,.5).xyz:prev.points.at(-2);
  const [x,,z]=leg.from.xyz,[c,,d]=leg.points[1];
  const cross=(x-a)*(d-z)-(z-b)*(c-x);
  if(Math.abs(cross)>threshold*Math.hypot(x-a,z-b)*Math.hypot(c-x,d-z)){
    const turn=cross<0?'Turn left':'Turn right';
    return turn+(prev.transfer?' out of the lift. ':'. ')+leg.guide;
  }
}

// East/north metres in the registered Main Campus plans.
export const sin=.042,cos=Math.sqrt(1-sin*sin);
export const gridYaw=-Math.asin(sin);
export function grid(e,n,h){
  return [200.2+cos*e+sin*n,28.72-sin*e+cos*n,h];
}
export function onPlan(x,z){
  return [(x-200.2)*cos+(z+28.72)*sin,(x-200.2)*sin-(z+28.72)*cos];
}

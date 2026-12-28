// E, N and H in the local grid. The lower terrace, red stair landing
// and fountain are three distinct walking surfaces. No upper connection
// through the retaining wall has been established.
export const terrace=100.04,landing=102.64,plaza=104.06;
const dx=3.77,dn=.21;
export const run=Math.hypot(dx,dn),east=dx/run,north=dn/run;
export const rise=landing-terrace;
export const foot=[210.84,-18.07];
export const seats=[
  [[234.309,-29.877],[234.820,-32.073]],
  [[235.172,-27.484],[237.170,-26.408]]
];
export const posts=[208.38,213.26];
export const postLine=-20.17;
function along(e,n,[a,b],radius){
  const x=b[0]-a[0],y=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((e-a[0])*x+(n-a[1])*y)/(x*x+y*y)));
  return (e-a[0]-x*t)**2+(n-a[1]-y*t)**2<radius*radius;
}
const walks=[[[224.32,-32.68],[233.68,-30.35]],[[222.71,-27.79],[235.65,-26.27]]];

export function courtFloor(e,n,h){
  if(e>=222&&e<238&&n> -34&&n< -25&&Math.abs(h-plaza)<.49){
    if(seats.some(line=>along(e,n,line,.485)))return null;
    if(walks.some(line=>along(e,n,line,.6)))return plaza;
  }
  if(e<207.85||e>218.3||n< -22.65||n> -16.25||h<terrace-.49||h>landing+.49)return;
  if(Math.abs(h-terrace)<.49){
    if(posts.some(x=>(e-x)**2+(n-postLine)**2<.47**2))return null;
    if(n< -19.73&&n> -22.64+.41*Math.max(0,e-216))return terrace;
    if(e>209.56&&e<210.73&&n< -16.93)return terrace;
  }
  const de=e-foot[0],dn=n-foot[1];
  const u=de*east+dn*north,v=dn*east-de*north;
  if(u<-.18||Math.abs(v)>1.43)return;
  if(u<=run){
    const level=terrace+rise*Math.max(0,u)/run;
    if(Math.abs(h-level)>.49)return;
    return Math.abs(v)<.87?level:null;
  }
  if(Math.abs(h-landing)<.49){
    if(e>217.48||n< -18.76||n> -16.79)return null;
    return landing;
  }
}

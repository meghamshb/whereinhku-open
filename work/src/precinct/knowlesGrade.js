import survey from './knowlesInside.json' with {type:'json'};
import kk from './kkLevels.json' with {type:'json'};

// TELI University Street 63–58 shows a short descent, then two ramps
// alongside stairs and a turn at the UG landing. The order and separate
// levels are documented. Intermediate heights are fitted between the
// surveyed plaza and the existing KK bridge, not accessibility grades.
export const plaza=survey.levels.G,ground=80.13,upper=81.63,bridge=kk.bridge;
const half=(ground+upper)/2;
// LE's edge slab ends at E87.356. Start the descent just beyond the lip.
export const entrance=[[86.4,plaza],[87.40,plaza],[93.22,ground],[95.35,ground]];
export const ramp=[[95.35,ground],[101.68,half],[103.35,half],[109.68,upper]];
export const steps=[[95.35,ground],[103.69,ground],[105.61,half],[107.76,half],[109.68,upper]];
export const link=[[113.68,upper],[115.73,upper],[127.49,bridge],[128.78,bridge]];

export function grade(profile,e){
  for(let i=1;i<profile.length;i++){
    const [a,h]=profile[i-1],[b,k]=profile[i];
    if(e<b)return h+(k-h)*Math.max(0,(e-a)/(b-a));
  }
  return profile.at(-1)[1];
}

// The release floor polygons are flat through the old passage. Authorise
// only its footprint here, including the two lift lobbies south of it.
export function knowlesFloor([e,n],height){
  if(e<86.39||e>128.78||n<20.55||n>40.85||height<79.6||height>82.13)return;
  let h;
  if(e>95.7&&e<111.16&&n<33.55)return; // use the lift lobbies' original door cutouts
  if(e<96.32&&n<36.18){
    if(e<87.18||e>95.82||n<21.23)return null;
    h=ground;
  }else if(e<111.16&&n<36.18){
    return null;
  }else if(e<95.35){
    if(n>40.1||e<87.7&&(n<37.4||n>39.25))return null;
    h=grade(entrance,e);
  }else if(e<109.68){
    if(n>40.12||n<36.5||Math.abs(n-38.24)<.34)return null;
    h=grade(n>38.24?ramp:steps,e);
  }else if(e<115.73){
    if(n<29.31||n>40.12||n<36.5&&e<111.79||e>115.1&&n>34.64)return null;
    h=upper;
  }else{
    if(n<29.31||n>34.46)return null;
    h=grade(link,e);
  }
  return Math.abs(height-h)<.49?h:null;
}

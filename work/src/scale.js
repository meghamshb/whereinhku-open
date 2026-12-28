// The campus grid, floor plans and distances along routes are in metres.
export const PACE=1.4, EYE=1.625, LEVEL=-.04;
// Estimates use a walking pace, independent of the camera's playback speed.
export const walkingMinutes=metres=>metres>0?Math.max(1,Math.round(metres/(60*PACE))):0;
const rad=Math.PI/180;
const angle=ratio=>2*Math.atan(ratio/2)/rad;

// Three takes vertical angles. A calibrated viewport is a window onto the
// virtual world as seen from a point opposite its centre. Keep its physical
// focal length on resize, including browser zoom changes on the same monitor.
export function walkFov(aspect,screen,height=innerHeight,ratio=devicePixelRatio,minSpan=0){
  if(screen)return angle(height*ratio/screen.focus);
  const horizontal=Math.tan(70.44*rad/2)*2;
  // Keep both sides of the path visible on a tall phone. Leave landscape
  // and calibrated screens alone and retain the existing wide-angle limit.
  const normal=Math.min(52,angle(horizontal/Math.min(aspect,16/9)));
  const span=Math.max(36,minSpan);
  return Math.max(normal,Math.min(76,angle(2*Math.tan(span*rad/2)/aspect)));
}
export function walkLens(world){
  const c=world.camera;
  c.fov=walkFov(c.aspect,world.screenMatch);
  if(world.walkSpan&&world.walkApproach){
    const wide=walkFov(c.aspect,world.screenMatch,innerHeight,devicePixelRatio,world.walkSpan);
    c.fov+=(wide-c.fov)*world.walkApproach;
  }
  c.updateProjectionMatrix();
}
export function screenControls(walker,get){
  const world=walker.world,button=get('screenWalk'),dialog=get('screenDialog');
  const width=get('screenWidth'),distance=get('screenDistance'),form=get('screenForm');
  const describe=()=>{
    const valid=width.validity.valid&&distance.validity.valid;
    const fov=angle(width.valueAsNumber/distance.valueAsNumber);
    get('screenReadout').textContent=valid?fov.toFixed(1)+'° horizontal view':'Enter both measurements in cm';
  };
  const apply=screen=>{
    world.screenMatch=screen;
    button.setAttribute('aria-pressed',String(!!screen));
    button.title=screen?'Screen matched · Adjust view':'Match your screen';
    walkLens(world);world.invalidate(true);
    dialog.close();get('world').focus({preventScroll:true});
  };
  button.onclick=()=>{
    walker.keys.clear();walker.setAuto(false);
    if(world.screenMatch){
      const m=world.screenMatch;
      width.value=Number((innerWidth*devicePixelRatio*m.distance/m.focus).toFixed(2));
      distance.value=m.distance;
    }
    describe();dialog.showModal();
  };
  form.oninput=describe;
  form.onsubmit=e=>{
    e.preventDefault();
    const d=distance.valueAsNumber;
    apply({focus:innerWidth*devicePixelRatio*d/width.valueAsNumber,distance:d});
  };
  get('resetScreen').onclick=()=>{form.reset();apply(null)};
  get('closeScreen').onclick=()=>dialog.close();
}

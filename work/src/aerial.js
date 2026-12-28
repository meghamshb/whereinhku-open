import {onPlan} from './precinct/grid.js';
import {inRing} from './inside/batch.js';

// Orthographic capture of the campus meshes. World +X is east and +Z is
// south. Slide one decoded image under the marker instead of drawing a
// second WebGL view every time the walker turns.
const size=1152,west=128-size/2,north=-29-size/2;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function aerialPose(x,z,span){
  const u=x-west,v=z-north;
  if(u<0||v<0||u>size||v>size)return null;
  const left=clamp(u-span/2,0,size-span),top=clamp(v-span/2,0,size-span);
  return {scale:size/span,left:-100*left/size,top:-100*top/size,
    x:100*(u-left)/span,y:100*(v-top)/span};
}

// The aerial is one continuous campus image. Keep its caption tied to
// the surveyed floor underfoot even when the user leaves the route.
function floorAt(walker,insets,levels){
  const [e,n]=onPlan(...walker.pos),point=[e,-n];
  const ground=insets?.find(p=>Math.abs(walker.y-p.height)<.35&&inRing(point,p.outline));
  if(ground)return ground.label;
  for(const level of levels){
    if(Math.abs(walker.y-level.streetHeight)>=.35)continue;
    const local=[e-level.gridOrigin[0],level.gridOrigin[1]-n];
    if(inRing(local,level.outline)&&!level.voids.some(v=>inRing(local,v)))return 'Chi Wah · '+level.key+'/F';
  }
}

export function aerialView(world,walker,levels){
  const inset=document.getElementById('mapThumb'),button=document.getElementById('mini');
  const image=document.getElementById('aerial'),arrow=document.getElementById('bearing'),where=document.getElementById('where');
  const compact=matchMedia('(pointer:coarse), (max-width:760px), (max-height:555px)');
  let previous='',heading='',markerX,markerY,loaded=false;
  image.onload=()=>{loaded=true;update()};
  function update(){
    if(compact.matches||world.stopped||world.zone!=='campus'||world.inside||world.preview){
      inset.hidden=true;return;
    }
    if(!image.hasAttribute('src')){
      image.src='scenes/aerial.webp'+(location.protocol==='file:'?'':'?v=AERIAL_HASH');
    }
    if(!loaded)return;
    const walking=walker.going;
    if(walking&&!document.body.hasAttribute('data-walk-more'))return;
    const ctl=world.controls,{x,z}=ctl.target;
    const area=z<-288?'Western District':x<-35?'Centennial Campus':'Main Campus';
    const name=walking&&floorAt(walker,world.district?.userData.insets,levels)||area;
    if(where.textContent!==name)where.textContent=name;
    const large=button.getAttribute('aria-expanded')==='true';
    const span=walking?(large?260:124):clamp(ctl.getDistance()*(large?2.6:1.6),large?420:212,size);
    const view=aerialPose(x,z,span);
    if(!view){inset.hidden=true;return}
    if(inset.hidden)inset.hidden=false;
    const crop='scale('+view.scale.toFixed(4)+') translate('+view.left.toFixed(3)+'%,'+view.top.toFixed(3)+'%)';
    if(previous!==crop){
      image.style.transform=previous=crop;
    }
    // At the survey edges the crop stops panning but the marker still moves.
    if(markerX!==view.x){markerX=view.x;arrow.style.left=markerX+'%'}
    if(markerY!==view.y){markerY=view.y;arrow.style.top=markerY+'%'}
    // A walk can be in a rotated building frame. Use the final world
    // camera, retaining the previous bearing if it points straight down.
    const m=world.camera.matrixWorld.elements;
    if(m[8]**2+m[10]**2>1e-8){
      const rotation='rotate('+Math.atan2(-m[8],m[10]).toFixed(3)+'rad)';
      if(heading!==rotation)arrow.style.transform=heading=rotation;
    }
  }
  return update;
}

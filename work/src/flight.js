import * as T from 'three';
const ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
export const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
// Keep the last picture on top and let it dissolve. The camera can then change
// place without passing through roofs and walls on the way.
export function dissolve(world,zoom,time=650){
  if(still())return;
  const source=world.canvas,copy=document.createElement('canvas');
  copy.width=source.width;copy.height=source.height;copy.className='dissolve';
  world.camera.updateMatrixWorld();
  world.optics.draw(world.scene,world.camera);
  copy.getContext('2d').drawImage(source,0,0);
  source.after(copy);
  const run=copy.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale('+zoom+')'}],{duration:time,easing:'cubic-bezier(.4,0,.6,1)'});
  run.onfinish=run.oncancel=()=>copy.remove();
}
// The view a navigation app opens with: above and behind, facing the way ahead.
export function behind(at,yaw,range=58){
  const lead=range*.2;
  return {center:[at[0]-Math.sin(yaw)*lead,at[1],at[2]-Math.cos(yaw)*lead],range,az:yaw,tilt:.93};
}
export class Flight {
  constructor(world,from,to,offset,time=2.1,streetReady=null){
    if(streetReady){
      this.waiting=true;
      streetReady.then(()=>{this.waiting=false});
    }
    Object.assign(this,{world,from,to,offset,time,clock:0});
    this.turn=Math.atan2(Math.sin(to.az-from.az),Math.cos(to.az-from.az));
    this.prepareProbe=world.district?.userData.light?.approach(world);
    this.place(0);
  }
  step(dt,now){
    if(this.clock>=this.time)return !this.waiting;
    // Walking caps each stride at 60 ms for collision accuracy. A camera
    // descent has no stride. Count slower phone frames, but bound a tab
    // resuming from the background so the flight is still recognizable.
    if(this.world.phone&&Number.isFinite(now)){
      if(this.last!=null)dt=Math.max(dt,Math.min(.18,(now-this.last)/1000));
      this.last=now;
    }
    this.clock+=dt;
    const t=Math.min(1,this.clock/this.time);
    this.place(ease(t));
    if(t<1)this.prepareProbe?.(t);
    return t===1&&!this.waiting;
  }
  place(f){
    const {from,to,world:{camera}}=this,mix=T.MathUtils.lerp;
    const centre=new T.Vector3(...from.center.map((v,i)=>mix(v,to.center[i],f)));
    const range=from.range*(to.range/from.range)**f;
    camera.fov=44;camera.near=.24;
    camera.position.setFromSphericalCoords(range,Math.max(.001,mix(from.tilt,to.tilt,f)),from.az+this.turn*f).add(centre);
    camera.lookAt(centre);
    // The map sits right of the side panel. Slide back to the middle.
    const w=innerWidth,h=innerHeight,{x,y}=this.offset;
    if(f<1&&(x||y))camera.setViewOffset(w,h,x*(1-f),y*(1-f),w,h);else camera.clearViewOffset();
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    this.world.invalidate();
  }
}

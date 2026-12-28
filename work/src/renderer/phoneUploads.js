// On phones, use the next quiet frame for secondary light rather than
// allocating trace targets while large texture uploads are still in flight.
export class PhoneUploads {
  constructor(world){
    this.world=world;
    this.inFlight=0;
  }
  async upload(load){
    const w=this.world;
    if(!this.inFlight++){
      w.rayPending=true;
      w.rays?.reset();
    }
    try{return await load()}
    finally{
      if(!--this.inFlight){
        w.rayPending=false;
        if(!w.stopped)w.invalidate();
      }
    }
  }
  // Don't unpack several remote blocks for a fleeting view while
  // turning. Existing shells stay visible and local campus tiles continue.
  deferCity(now){
    const {camera,mode,sharp}=this.world;
    if(mode!=='walk'||sharp){
      this.direction=null;
      this.after=0;
      return false;
    }
    if(!this.direction)this.direction=camera.quaternion.clone();
    if(this.direction.angleTo(camera.quaternion)>.035)this.after=now+160;
    this.direction.copy(camera.quaternion);
    return now<(this.after||0);
  }
  cityMounted(now){
    const w=this.world;
    if(w.mode!=='walk'||w.sharp)return;
    // cityStream can start the next request in the same microtask.
    w.camera.userData.pauseCity=true;
    this.after=now+130;
  }
  // A street transition takes priority over off-campus background strips.
  // Resume on the next settled overview, without polling a hidden page.
  canLoad(){
    const w=this.world;
    return !w.inside&&w.mode==='orbit'&&w.sharp&&!w.ease&&!w.queuedWalk&&!w.camera.userData.pauseCity;
  }
  waitForView(signal,needed=()=>true){
    if(signal.aborted||this.canLoad()&&needed())return;
    return new Promise(resolve=>{
      const resume=()=>{
        if(!signal.aborted&&(!this.canLoad()||!needed()))return;
        if(this.resume===resume)this.resume=null;
        signal.removeEventListener('abort',resume);
        resolve();
      };
      this.resume=resume;
      signal.addEventListener('abort',resume,{once:true});
    });
  }
  update(){
    this.resume?.();
  }
}

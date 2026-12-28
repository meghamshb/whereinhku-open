// Opening mips cover the whole map. Close-up data shares those same
// textures and is useful only as the camera approaches the ground.
// Keep one large compressed transfer in flight per campus, reconsidering
// the camera after it settles. Already uploaded textures are reused.
export class RangeDetail{
  constructor(world){
    this.world=world;
    this.pending=[];
    this.surveys=[];
    this.controller=new AbortController();
  }
  add(kind,apply,bounds){
    if(!apply||this.controller.signal.aborted)return;
    this.pending.push({kind,apply,bounds});
    if(bounds)this.surveys.push(bounds);
  }
  update(){
    if(this.busy||!this.pending.length)return;
    const w=this.world,eye=w.camera.position;
    const street=w.mode==='walk'||w.queuedWalk||w.inside;
    const close=street||w.controls.getDistance()<85;
    if(!close)return;
    const rank=p=>{
      if(p.kind==='people')return 0;
      if(p.kind==='surfaces')return 1;
      if(p.kind==='land')return p.bounds.distanceToPoint(eye)<100?2:Infinity;
      // The regional ground is entirely outside the two survey sheets.
      return !street&&this.surveys.every(box=>box.distanceToPoint(eye)>120)?3:Infinity;
    };
    let best=Infinity,next;
    for(const entry of this.pending){
      const score=rank(entry);
      if(score<best){best=score;next=entry}
    }
    if(!next)return;
    this.pending.splice(this.pending.indexOf(next),1);
    this.busy=true;
    const {signal}=this.controller;
    next.apply(signal,map=>w.renderer.initTexture(map)).then(()=>{
      if(!signal.aborted)w.invalidate();
    }).catch(error=>{
      if(!signal.aborted)console.warn('Keeping overview textures',next.kind,error);
    }).finally(()=>{this.busy=false;this.update()});
  }
  release(){
    this.pending.length=0;
    this.controller.abort();
  }
}

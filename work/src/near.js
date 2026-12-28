import * as T from 'three';
import {chunk,makeTexture} from './assets.js';

// A second set of facade photographs at twice the sharpness, for buildings
// close to the camera. The page layout is identical, so only the map changes.
const REACH=300,BUDGET=100e6;
const box=new T.Box3(),frustum=new T.Frustum(),matrix=new T.Matrix4();
export class NearTextures{
  constructor(world){
    this.world=world;this.held=new Map();this.failed=new Set();this.busy=0;this.epoch=0;this.last=0;
    this.enabled=!world.lite&&!(globalThis.navigator?.deviceMemory<8);
  }
  put(mesh,map){
    // A selected landmark can be showing its own larger photograph on top.
    const shown=this.world.detail.current.find(([o,base])=>o===mesh&&base?.isTexture);
    if(shown)shown[1]=map;else mesh.material.map=map;
  }
  drop(mesh){
    const {base,tex}=this.held.get(mesh);
    this.held.delete(mesh);
    if(tex){this.put(mesh,base);tex.image.close();tex.dispose()}
  }
  clear(){
    this.epoch++;clearTimeout(this.timer);this.timer=null;
    for(const mesh of [...this.held.keys()])this.drop(mesh);
    this.failed.clear();
  }
  update(){
    if(!this.enabled||this.timer)return;
    this.timer=setTimeout(()=>{this.timer=null;this.choose()},Math.max(0,260-(performance.now()-this.last)));
  }
  choose(){
    const w=this.world;this.last=performance.now();
    if(!w.ready||w.stopped||w.inside||w.mode==='map')return;
    const eye=w.camera.position;
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(w.camera.projectionMatrix,w.camera.matrixWorldInverse));
    const near=[];
    for(const group of w.layers.children)if(group.name.endsWith('-structures'))for(const o of group.children){
      if(!o.userData.near||!o.visible||this.failed.has(o))continue;
      if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
      box.copy(o.geometry.boundingBox);
      const d=box.distanceToPoint(eye);
      if(d<REACH)near.push([d+(frustum.intersectsBox(box)?0:REACH*.6),o]);
    }
    near.sort((a,b)=>a[0]-b[0]);
    const wanted=new Set();let size=0;
    for(const [,o] of near){
      size+=o.userData.near.pixels;
      if(size>BUDGET)break;
      wanted.add(o);
    }
    let changed=false;
    for(const mesh of [...this.held.keys()])if(!wanted.has(mesh)){this.drop(mesh);changed=true}
    this.queue=[...wanted].filter(o=>!this.held.has(o));
    if(changed)w.invalidate();
    while(this.busy<3&&this.queue.length)this.load();
  }
  async load(){
    const mesh=this.queue.shift(),epoch=this.epoch;
    if(!mesh||this.held.has(mesh))return;
    const slot={base:mesh.material.map,tex:null};
    const shown=this.world.detail.current.find(([o,base])=>o===mesh&&base?.isTexture);
    if(shown)slot.base=shown[1];
    this.held.set(mesh,slot);this.busy++;
    try{
      const {version}=mesh.userData.near;
      const image=await chunk('near-'+mesh.name+'_'+mesh.userData.part,version);
      if(epoch!==this.epoch||this.held.get(mesh)!==slot)return;
      const tex=await makeTexture(image,null,false,true);
      if(epoch!==this.epoch||this.held.get(mesh)!==slot){tex.image.close();tex.dispose();return}
      slot.tex=tex;this.put(mesh,tex);this.world.invalidate();
    }catch(error){
      // The standard photograph stays in place.
      if(this.held.get(mesh)===slot)this.held.delete(mesh);
      this.failed.add(mesh);
    }finally{
      this.busy--;
      if(this.queue?.length)this.load();
    }
  }
}

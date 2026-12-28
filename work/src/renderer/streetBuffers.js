import {BufferAttribute,BufferGeometry,StaticDrawUsage} from 'three';

// r187 WebGLGeometries removes every attribute (including the index) and
// VAO on dispose, without reference counting. The next WebGLObjects.update
// can rebuild them only if all the original CPU data is still available.
function staticBytes(g){
  if(!g.attributes.position||g.isInstancedBufferGeometry||g.userData.gpuOnly||
    g.dispose!==BufferGeometry.prototype.dispose||Object.keys(g.morphAttributes).length)return 0;
  let bytes=0;
  for(const a of g.index?[...Object.values(g.attributes),g.index]:Object.values(g.attributes)){
    if(!a?.isBufferAttribute||a.isInstancedBufferAttribute||a.isGLBufferAttribute||
      a.usage!==StaticDrawUsage||a.onUploadCallback!==BufferAttribute.prototype.onUploadCallback||
      !ArrayBuffer.isView(a.array)||!a.array.byteLength||a.array.length!==a.itemSize*a.count)return 0;
    bytes+=a.array.byteLength;
  }
  return bytes;
}

export class StreetBuffers{
  constructor(renderer){
    this.renderer=renderer;
    this.records=new WeakMap();
    this.owners=new WeakMap();
    this.active=new Set();
    this.scan=this.time=this.streetFrames=this.evictedBytes=0;
    this.forget=({target})=>{
      const record=this.records.get(target);
      this.active.delete(record);
      target.removeEventListener('dispose',this.forget);
    };
    this.inspect=o=>{if(o.geometry?.isBufferGeometry)this.record(o.geometry,o,true)};
    const direct=this.direct=renderer.renderBufferDirect,tracker=this;
    this.draw=renderer.renderBufferDirect=function(camera,scene,g,material,o,group){
      const result=direct.apply(this,arguments);
      if(tracker.renderer&&g?.isBufferGeometry){
        tracker.touch(g,o);
        if(material?.map?.isCanvasTexture)tracker.canvas(material.map);
        if(material?.bumpMap?.isCanvasTexture)tracker.canvas(material.bumpMap);
      }
      return result;
    };
  }
  // Remember aliases even for ineligible or hidden meshes. Records contain
  // no strong reference to their geometry, its arrays, or the scene.
  claim(a,record){
    const key=(a?.data??a)?.array?.buffer;
    if(!key)return;
    const owner=this.owners.get(key);
    if(owner&&owner!==record)owner.blocked=record.blocked=true;
    else if(!owner)this.owners.set(key,record);
  }
  record(g,o,inspect=false){
    let record=this.records.get(g);
    if(!record){
      record={bytes:undefined,last:0,until:0,scan:-1};
      this.records.set(g,record);
      inspect=true;
    }
    // Prop cells share a shadow plane. Check its buffers once per traversal,
    // but still check every owner below, even hidden instances.
    if(inspect&&record.scan!==this.scan){
      record.scan=this.scan;
      for(const key in g.attributes)this.claim(g.attributes[key],record);
      this.claim(g.index,record);
      for(const key in g.morphAttributes)for(const a of g.morphAttributes[key])this.claim(a,record);
    }
    if(!o?.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.isBatchedMesh||o.userData.gpuOnly)record.blocked=true;
    return record;
  }
  touch(g,o){
    const record=this.record(g,o);
    // Hidden owners matter for sharing, but only drawn geometry can be
    // evicted. Leave the attribute eligibility check until its first draw.
    if(record.blocked)return;
    record.bytes??=staticBytes(g);
    if(record.bytes<32768)return;
    record.last=this.time;
    if(this.active.has(record))return;
    record.ref??=new WeakRef(g);
    this.active.add(record);
    g.addEventListener('dispose',this.forget);
  }
  // WebGLTextures re-uploads a disposed CanvasTexture on demand. Keep
  // the original canvas for that upload and for the secondary ray atlas.
  canvas(map){
    let record=this.records.get(map);
    if(!record){
      record={ref:new WeakRef(map),until:0};
      this.records.set(map,record);
    }
    record.last=this.time;
    if(this.active.has(record))return;
    this.active.add(record);
    map.addEventListener('dispose',this.forget);
  }
  frame(street,scene){
    this.time++;
    this.streetFrames=street?this.streetFrames+1:0;
    const descent=this.streetFrames<=32;
    if(!street){
      // A detached scene may be collected without an explicit dispose.
      if(!(this.time%120))for(const record of this.active)if(!record.ref.deref())this.active.delete(record);
      return;
    }
    if(this.streetFrames%(descent?4:12))return;
    this.prune(scene,descent?8:36,false);
  }
  // The settled frame is already drawn. Give its trace targets the space
  // occupied by restorable buffers from earlier views, even on a short walk.
  settle(scene){
    this.prune(scene,1,true);
  }
  prune(scene,grace,still){
    let checked=false;
    for(const record of this.active){
      const g=record.ref.deref();
      if(!g){this.active.delete(record);continue}
      if(this.time-record.last<=grace||!still&&this.time<record.until)continue;
      if(g.isCanvasTexture){
        if(!still&&this.time-record.last<=48)continue;
        const image=g.image;
        if(g._listeners?.dispose?.length===2&&!g.onUpdate&&image?.width&&image.height){
          record.until=this.time+120;
          g.dispose();
        }else this.forget({target:g});
        continue;
      }
      if(!checked){this.scan++;scene?.traverse(this.inspect);checked=true}
      // Only Three and this tracker may own disposal listeners. Ignore
      // late CPU releases and changes since the first upload.
      if(record.blocked||g._listeners?.dispose?.length!==2||staticBytes(g)!==record.bytes){
        this.forget({target:g});
        record.blocked=true;
        continue;
      }
      record.until=this.time+120;
      this.evictedBytes+=record.bytes;
      g.dispose();
    }
  }
  release(){
    if(this.renderer?.renderBufferDirect===this.draw)this.renderer.renderBufferDirect=this.direct;
    this.renderer=this.draw=this.direct=null;
    for(const record of this.active)record.ref.deref()?.removeEventListener('dispose',this.forget);
    this.active.clear();
  }
}

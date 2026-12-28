import * as T from 'three';
import {writingGloss} from './inside/finish.js';
import {Glazing} from './renderer/glazing.js';
import {prepare} from './renderer/prepare.js';
import {trace,combine} from './renderer/trace.js';
import {tracingPrimary} from './precinct/reflections.js';

// Hybrid renderer. Keep the primary texture filters, labels and fine details
// from rasterisation. Trace shadows, indirect light, area highlights and
// reflections in world space, accumulating separate lighting buffers.
const vertex=`
varying vec2 st;
void main(){
  st=uv;
  gl_Position=vec4(position.xy,0.0,1.0);
}`;
const vec=(v=null)=>({value:v});
function rasterTarget(w,h,withDepth=false,samples=0,count=1){
  const target=new T.WebGLRenderTarget(w,h,{
    type:T.HalfFloatType,format:T.RGBAFormat,depthBuffer:withDepth,count,
    minFilter:T.LinearFilter,magFilter:T.LinearFilter,samples
  });
  if(withDepth)target.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
  return target;
}
export class RayLighting {
  constructor(world,status){
    this.world=world;this.renderer=world.renderer;this.status=status;
    this.supported=!!this.renderer.extensions.get('EXT_color_buffer_float');
    this.enabled=false;this.fine=false;this.samples=0;this.strip=0;this.goal=32;this.lastMove=performance.now();
    this.pending=[];
    this.glazing=new Glazing();
    this.ru={maskTex:vec(),originXZ:vec(new T.Vector4()),shellVertices:vec(0),printStart:vec(0),glass:vec(),glassZ:vec(),previousReflection:vec(),sunlight:vec(new T.Color()),cone:vec(.018),
      coords:vec(),baked:vec(),atlas:vec(),model:vec(),tint:vec(),zMap:vec(),previous:vec(),surfaces:vec(),skyLight:vec(),sun:vec(),pixel:vec(new T.Vector2()),
      unproject:vec(new T.Matrix4()),secondBounce:vec(false),sampleIndex:vec(0),metres:vec(12),roof:vec(0),eye:vec()};
    this.cu={reflection:vec(),glassZ:vec(),lighting:vec(),zMap:vec(),indirect:vec(),sunlit:vec(),stepSize:vec(new T.Vector2()),sampleIndex:vec(0),nearPlane:vec(.24),farPlane:vec(3300)};
    this.traceMat=this.shader(this.ru,trace,false);this.mixMat=this.shader(this.cu,combine,true);
    // WebGL2 can blend RGBA16F directly. The same running mean applies to
    // both targets and all four channels, including visibility and strength.
    if(world.phone){
      this.traceMat.defines.PHONE_ACCUMULATION=1;
      this.traceMat.blending=T.CustomBlending;
      this.traceMat.blendSrc=T.ConstantAlphaFactor;
      this.traceMat.blendDst=T.OneMinusConstantAlphaFactor;
    }
    this.flat=new T.Scene();this.quad=new T.Mesh(new T.PlaneGeometry(2,2),this.traceMat);
    this.quad.frustumCulled=false;this.flat.add(this.quad);
    this.camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  }
  shader(uniforms,fragmentShader,toneMapped){
    return new T.ShaderMaterial({vertexShader:vertex,fragmentShader,depthTest:false,depthWrite:false,uniforms,toneMapped});
  }
  startForPage(url){
    // Keep the original Pages links and the new domain equivalent on desktop.
    const hosted=url.origin==='https://whereinhku.com'||url.origin==='https://www.whereinhku.com'||
      url.origin==='https://meghamshb.github.io'&&/^\/(?:whereinhku|hku-atlas(?:-preview)?)\//.test(url.pathname);
    const mode=url.searchParams.get('rt');
    // Explicit opt-in for local files, loopback and the phone's wired
    // IPv6 address. Keep normal offline launches and unrelated sites idle.
    const local=url.protocol==='file:'||url.protocol==='http:'&&
      /^(?:localhost|127\.0\.0\.1|\[::1\]|\[f[cd][0-9a-f]{2}:.*\])$/.test(url.hostname);
    if(!this.supported||mode==='off'||!(hosted||local&&mode==='on'))return;
    if(!/(swiftshader|llvmpipe|software)/i.test(this.world.driver()))this.setFine(true);
  }
  setFine(on){
    this.fine=on;
    this.goal=on?96:32;
    this.set(true);
  }
  set(on){
    this.enabled=!!(on&&this.supported);
    this.reset();
    if(!this.enabled){
      this.release();
      // A later press of the normal switch should never restart a 96-sample job.
      this.fine=false;
      this.goal=32;
    }
    this.world.invalidate();
    this.status(this.enabled,0,this.goal);
  }
  release(){
    this.clearFences();
    this.releaseView();
  }
  releaseView(){
    this.job?.abort();this.job=null;
    const {phone,optics,stage}=this.world;
    if(phone&&this.indirect&&optics?.depth===this.indirect.depthTexture){
      stage?.drop();
      optics.depth=null;
    }
    this.t1?.dispose();this.t2?.dispose();this.indirect?.dispose();this.sunlit?.dispose();
    this.t1=this.t2=this.sunlit=this.indirect=null;
    // Disposing the GPU textures alone leaves the CPU mesh arrays alive.
    for(const ref of [this.ru.model,this.ru.tint,this.ru.coords]){
      ref.value?.dispose();ref.value=null;
    }
    this.source=null;this.uploads=null;this.ru.maskTex.value=null;
    this.glazing.release();this.ru.atlas.value?.dispose();
    this.ru.atlas.value=this.ru.baked.value=this.ru.glass.value=this.ru.glassZ.value=null;
    this.cu.glassZ.value=this.cu.reflection.value=this.ru.previousReflection.value=null;
    this.cu.lighting.value=this.cu.zMap.value=this.cu.indirect.value=this.cu.sunlit.value=null;
    this.ru.zMap.value=this.ru.previous.value=this.ru.surfaces.value=null;
  }
  clearFences(){
    if(!this.pending.length)return;
    const gl=this.renderer.getContext();
    if(!gl.isContextLost())for(const job of this.pending)gl.deleteSync(job.sync);
    this.pending.length=0;
  }
  // Chrome can accept minutes of queued commands on high-resolution
  // displays. Keep at most two strips in flight, poll without blocking,
  // and count a sample only after its last draw has reached the GPU.
  submitted(frame=0){
    const gl=this.renderer.getContext();
    const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    if(!sync)throw new Error('Unable to confirm ray-tracing progress.');
    gl.flush();
    this.pending.push({sync,frame});
  }
  poll(){
    const gl=this.renderer.getContext();
    while(this.pending.length){
      const {sync,frame}=this.pending[0];
      const state=gl.clientWaitSync(sync,0,0);
      if(state===gl.TIMEOUT_EXPIRED)break;
      if(state===gl.WAIT_FAILED)throw new Error('Ray-tracing completion check failed.');
      gl.deleteSync(sync);
      this.pending.shift();
      if(frame)this.status(true,frame,this.goal,this.triangles);
    }
    return this.pending.length<2;
  }
  reset(){
    // A moving camera invalidates the image, without cancelling draws the
    // GPU already accepted. Keep those fences but ignore their frame counts.
    for(const job of this.pending)job.frame=0;
    // A phone builds geometry for a single view. Retire its buffers before
    // the next moving frame but keep the GPU queue bounded across resets.
    if(this.world.phone&&(this.source||this.t1))this.releaseView();
    if(this.samples)this.status(this.enabled,0,this.goal);
    this.samples=0;this.strip=0;this.lastMove=performance.now();
  }
  fail(error){
    this.renderer.setRenderTarget(null);this.set(false);
    console.error(error);
    this.status(false,0,this.goal,0,error);
  }
  preparePrograms(){
    const {optics}=this.world;
    if(this.compiled||!this.renderer.extensions.has('KHR_parallel_shader_compile'))return;
    // Queue the two fullscreen programs while the worker builds its mesh.
    // The trace pass writes linear light. The composite may target the
    // on-screen framebuffer or the viewer's existing linear colour pass.
    const material=this.quad.material;
    const compile=r=>r.compile(this.flat,this.camera);
    try{
      this.quad.material=this.traceMat;
      optics.withOutput(true,compile);
      this.quad.material=this.mixMat;
      optics.withOutput(optics.useLens(),compile);
      this.compiled=true;
    }finally{this.quad.material=material}
  }
  assets(){
    const w=this.world;
    // The detailed library and campus are inserted inside an existing group.
    // Its parent count never changes, so a tree built from the temporary
    // shells would be reused even after all the windows and roofs arrive.
    // Link the shaders now, but collect the main geometry only once.
    if(!w.inside&&w.pending){
      this.preparePrograms();
      return false;
    }
    const root=w.inside?w.interiorRoot:w.layers;
    const view=w.phone?{camera:w.camera,target:w.controls.target,indoor:w.inside}:undefined;
    const signature=[root.uuid,w.zone,w.mode==='walk',root.children.length];
    if(view&&!view.indoor)signature.push(...view.camera.position.toArray(),...view.camera.quaternion.toArray(),...view.target.toArray());
    const key=signature.join(':');
    if(this.source===key){
      if(this.uploads?.length){
        // Upload one large texture per display frame before tracing.
        const texture=this.uploads.pop();
        this.renderer.initTexture(texture);
        // These arrays back a single immutable GPU upload. WebGL recovery
        // rebuilds the scene. Keep the shared baked and canvas maps intact.
        if(texture!==this.ru.atlas.value)texture.image.data=null;
        return false;
      }
      return !!this.ru.model.value;
    }
    if(this.source)this.release();
    w.streetBuffers?.settle(w.scene);
    this.source=key;
    const job=this.job=new AbortController();
    this.status(true,0,this.goal);
    this.preparePrograms();
    if(!w.inside&&w.zone==='campus')performance.mark('atlas-trace-geometry-start');
    prepare(root,job.signal,view).then(({triangles,shellVertices,printStart,...textures})=>{
      if(job.signal.aborted){
        // A queued result can outlive its view. Baked lighting belongs to
        // the original scene and is disposed only when that scene closes.
        for(const key of ['model','tint','coords','atlas'])textures[key].dispose();
        return;
      }
      this.job=null;
      this.shellVertices=shellVertices;
      this.ru.printStart.value=printStart;
      this.triangles=triangles;
      const {model,atlas,tint,coords}=textures;
      this.uploads=[atlas,tint,coords,model.index,model.position,model.bvhBounds,model.bvhContents];
      for(const [key,t] of Object.entries(textures))this.ru[key].value=t;
      this.status(true,0,this.goal,triangles);
    }).catch(error=>{if(!job.signal.aborted)this.fail(error)});
    return false;
  }
  targets(){
    const r=this.renderer;
    const v=r.getDrawingBufferSize(new T.Vector2());
    const scale=this.fine?1:Math.min(1,Math.sqrt(5184000/(v.x*v.y)));
    const x=Math.max(1,Math.floor(v.x*scale)),y=Math.max(1,Math.floor(v.y*scale));
    const low=this.fine?1:Math.min(1,Math.sqrt(921600/(x*y)));
    const u=Math.ceil(x*low),h=Math.ceil(y*low);
    if(!this.t1){
      this.t1=rasterTarget(u,h,false,0,2);
      if(!this.world.phone)this.t2=rasterTarget(u,h,false,0,2);
      const samples=this.world.phone?0:2;
      this.indirect=rasterTarget(x,y,true,samples);
      this.sunlit=rasterTarget(x,y,true,samples);
      // Only the indirect pass feeds depth back into the shader.
      if(this.world.phone)this.sunlit.depthTexture=null;
    }else if(x!==this.indirect.width||y!==this.indirect.height||u!==this.t1.width||h!==this.t1.height){
      this.t1.setSize(u,h);this.t2?.setSize(u,h);
      this.indirect.setSize(x,y);this.sunlit.setSize(x,y);
    }
    // Yield between strips on the desktop. Large 96-sample draws can fill
    // the GPU command queue for several seconds before a drag is displayed.
    // Only present a sample after all its strips have accumulated.
    this.stripCount=Math.max(1,Math.ceil((u*h)/(this.fine?236000:412000)));
    this.ru.pixel.value.set(1/x,1/y);
    this.cu.stepSize.value.set(1/u,1/h);
  }
  capture(){
    const {phone,optics,stage}=this.world;
    // The saved crowd background needs only the depth of this same view.
    // Retire the multisampled lens pass before allocating the trace targets.
    const held=phone&&stage?.held;
    if(phone){
      stage?.drop();
      optics.release();
    }
    if(stage?.ready)stage.without(()=>this.gather());
    else this.gather();
    if(held&&stage.ready){
      stage.paper.uniforms.depth.value=optics.depth=this.indirect.depthTexture;
      stage.held=true;
    }
  }
  gather(){
    const w=this.world,r=this.renderer;
    this.targets();
    const mask=w.street?.mask;
    const cut=mask?.active&&!w.inside;
    this.ru.maskTex.value=cut?mask.texture:null;
    if(cut)this.ru.originXZ.value.copy(mask.origin);
    this.ru.shellVertices.value=cut?this.shellVertices:0;
    const {camera:c,sun}=w;
    const strength=sun.intensity,shadows=sun.shadow.intensity;
    try{
      const root=w.inside?w.interiorRoot:w.layers;
      const filter=this.glazing.capture(root,r,c,this.indirect.width,this.indirect.height);
      this.ru.glass.value=filter.texture;
      this.ru.glassZ.value=this.cu.glassZ.value=filter.depthTexture;
      tracingPrimary.value=true;
      sun.intensity=0;
      writingGloss.value=true;
      r.setRenderTarget(this.indirect);r.render(w.scene,c);
      writingGloss.value=false;
      // Trees, railings and planting are not in the tracing tree. Outdoors
      // their shadows still come from the sun map.
      sun.intensity=strength;if(w.inside)sun.shadow.intensity=0;
      r.setRenderTarget(this.sunlit);r.render(w.scene,c);
    }finally{
      tracingPrimary.value=false;
      writingGloss.value=false;
      sun.intensity=strength;sun.shadow.intensity=shadows;
      r.setRenderTarget(null);
    }
    // Reconstruct in a camera-relative frame. Differencing two world
    // positions hundreds of metres from zero makes polished frames shimmer.
    this.ru.unproject.value.copy(c.matrixWorld).setPosition(0,0,0).multiply(c.projectionMatrixInverse);
    this.ru.secondBounce.value=this.fine;
    this.ru.eye.value=c.position;
    this.ru.sun.value=w.direction;
    this.ru.sunlight.value.copy(sun.color).multiplyScalar(strength/Math.PI);
    this.ru.cone.value=w.inside?.074:w.quality==='warm'?.014:.019;
    this.ru.surfaces.value=this.indirect.texture;this.ru.skyLight.value=w.scene.background;
    this.ru.metres.value=w.inside?2.9:15.;
    this.ru.roof.value=w.inside&&w.mode==='walk'?1:0;
    this.ru.zMap.value=this.cu.zMap.value=this.indirect.depthTexture;
    this.cu.nearPlane.value=c.near;this.cu.farPlane.value=c.far;
    this.cu.indirect.value=this.indirect.texture;this.cu.sunlit.value=this.sunlit.texture;
  }
  composite(){
    this.quad.material=this.mixMat;
    this.renderer.setRenderTarget(null);
    this.world.optics.draw(this.flat,this.camera,this.indirect.depthTexture);
    const {stage}=this.world;
    if(stage?.ready)stage.hold();else stage?.drop();
  }
  tick(now){
    if(!this.enabled||now-this.lastMove<325||!this.world.ready||document.hidden)return;
    try{
      if(this.pending.length&&!this.poll())return;
      if(this.samples>=this.goal)return;
      if(this.world.phone&&(!this.world.sharp||this.world.rayPending))return;
      if(!this.samples&&!this.strip){
        // A deleted target can still be resident until its last draw lands.
        if(this.world.phone&&this.pending.length)return;
        if(!this.assets())return;
        this.capture();
      }
      this.ru.sampleIndex.value=this.cu.sampleIndex.value=this.samples;
      const target=this.t2??this.t1;
      if(this.t2){
        this.ru.previous.value=this.t1.textures[0];
        this.ru.previousReflection.value=this.t1.textures[1];
      }else this.traceMat.blendAlpha=1/(this.samples+1);
      this.quad.material=this.traceMat;
      const start=Math.floor(target.height*this.strip/this.stripCount);
      const end=Math.floor(target.height*(this.strip+1)/this.stripCount);
      target.scissor.set(0,start,target.width,end-start);
      target.scissorTest=this.stripCount>1;
      this.renderer.setRenderTarget(target);
      const clear=this.renderer.autoClear;
      try{
        if(!this.t2)this.renderer.autoClear=false;
        this.renderer.render(this.flat,this.camera);
      }finally{this.renderer.autoClear=clear}
      // Motion can interrupt any sample, even one with no composite pass.
      this.renderer.setRenderTarget(null);
      if(++this.strip<this.stripCount){this.submitted();return}
      this.strip=0;
      this.cu.lighting.value=target.textures[0];
      this.cu.reflection.value=target.textures[1];
      if(!this.fine||this.samples<5||this.samples%3===2||this.samples+1===this.goal)this.composite();
      if(this.t2)[this.t1,this.t2]=[this.t2,this.t1];
      this.submitted(++this.samples);
    }catch(error){
      this.fail(error);
    }
  }
}

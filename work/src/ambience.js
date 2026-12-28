import * as T from 'three';
import {passagePrograms} from './street.js';

// A dome at infinity. The same sky is seen through the campus, in the glass
// probes and in the two primary passes of the progressive renderer.
export function daylight(){
  const values={sunward:{value:new T.Vector3()},haze:{value:new T.Color()},hour:{value:0}};
  const mat=new T.ShaderMaterial({
    uniforms:values,side:T.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 gaze;
      void main(){
        gaze=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=p.xyww;
      }`,
    fragmentShader:`
      varying vec3 gaze;
      uniform vec3 sunward,haze;
      uniform float hour;
      float hash(vec2 v){
        vec3 p=fract(vec3(v.xyx)*vec3(.1031,.103,.0973));
        p+=dot(p,p.yzx+33.33);
        return fract((p.x+p.y)*p.z);
      }
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
          mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
      }
      void main(){
        vec3 d=normalize(gaze);
        float height=max(0.,d.y);
        vec3 blue=hour<.5?vec3(.141,.391,.712):hour<1.5?vec3(.21,.37,.557):vec3(.019,.041,.157);
        vec3 col=mix(haze*1.19,blue,1.-exp(-height*2.6));
        vec3 sun=hour<.5?vec3(1.,.926,.761):vec3(1.,.654,.38);
        vec2 p=(d.xz/max(.054,height+.024))*vec2(2.1,2.72)+vec2(9.79,22.5);
        float cloud=0.,k=.512;
        for(int i=0;i<5;i++){
          cloud+=k*noise(p);
          p=mat2(1.66,1.138,-1.138,1.66)*p+5.8;
          k*=.53;
        }
        float s=clamp(dot(d,sunward),0.,1.);
        col=mix(col,mix(haze,hour>1.5?vec3(.69,.46,.4):sun*1.88,.55+.45*s),
          smoothstep(.47,.77,cloud)*smoothstep(.023,.255,height)*.78);
        col+=sun*(hour>1.5?.28:1.)*(.21*pow(s,6.)+.82*pow(s,146.)+4.8*pow(s,2200.)+7.5*smoothstep(.99990,.99998,s));
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const dome=new T.Mesh(new T.BoxGeometry(2,2,2),mat);
  dome.frustumCulled=false;dome.renderOrder=98;
  dome.name='Hong Kong sky';dome.userData.noTrace=true;
  dome.raycast=()=>{};
  dome.onBeforeRender=(_,scene)=>values.haze.value.copy(scene.background);
  return {
    dome,
    update(w){
      dome.visible=(!w.inside||!!w.exterior);
      values.sunward.value.copy(w.direction);
      values.hour.value={noon:0,warm:1,dusk:2}[w.quality];
    }
  };
}
const fullscreen=`
  varying vec2 at;
  void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const blur=`
  varying vec2 at;
  uniform sampler2D image;
  uniform vec2 stepPx;
  uniform bool filterBright;
  vec3 fetchAt(vec2 p) {
    vec3 rgb=texture2D(image,p).rgb;
    // One invalid HDR sample would spread through both blur passes.
    if(any(isnan(rgb))||any(isinf(rgb)))return vec3(0.);
    float y=max(rgb.r,max(rgb.g,rgb.b));
    return filterBright?min(vec3(6.),rgb*(smoothstep(.675,2.2,y)*.88+.12)):rgb;
  }
  void main(){
    vec3 result=fetchAt(at)*.19648;
    for(int j=1;j<=4;j++){
      float k=float(j);
      vec2 q=k*stepPx;
      result+=(fetchAt(at+q)+fetchAt(at-q))*exp(-k*k*.122)*.2;
    }
    gl_FragColor=vec4(result,1.);
  }`;
const resolve=`
  varying vec2 at;
  uniform sampler2D source,halo,depthTex;
  uniform mat4 inverseProjection;
  uniform vec2 inverseSize;
  uniform float golden,aerial,taps,depthOf;
  vec3 pos(vec2 uv){
    vec4 p=inverseProjection*vec4(uv*2.-1.,texture2D(depthTex,uv).r*2.-1.,1.);
    return p.xyz/p.w;
  }
  // Small-scale contacts while moving. Respect depth discontinuities at
  // shelves, railings and risers. The static ray pass adds longer bounces.
  float contact(vec2 uv){
    vec3 p=pos(uv);
    vec3 a=dFdx(p),b=dFdy(p),normal=cross(a,b);
    if(dot(normal,normal)<1.e-16)return 1.;
    vec3 n=normalize(normal);
    if(p.z< -42.||abs(a.z)+abs(b.z)>-.044*p.z)return 1.;
    vec2 scale=inverseSize*min(60.,.27/(max(.002,length(b))));
    float hit=0.;
    vec2 u=vec2(.682,.731);
    for(int i=0;i<12;i++){
      float radius=.136+.079*float(i);
      vec2 q=clamp(uv+scale*u*radius,vec2(0.),vec2(1.));
      vec3 delta=pos(q)-p;
      float r=length(delta);
      hit+=max(0.,(dot(n,delta)-.0016)/max(.0015,r)-.054)*(1.-smoothstep(.024,.546,r));
      u=mat2(-.73736,.67549,-.67549,-.73736)*u;
    }
    return clamp(1.-hit*.1,.55,1.);
  }
  // Seen from above: recesses, ledges, roof plant and tree crowns shade
  // whatever stands within a few metres of them.
  float relief(vec2 uv){
    if(texture2D(depthTex,uv).r>=.9999999)return 1.;
    vec3 p=pos(uv);
    vec2 e=inverseSize;
    vec3 l=p-pos(uv-vec2(e.x,0.)),r=pos(uv+vec2(e.x,0.))-p,d=p-pos(uv-vec2(0.,e.y)),u=pos(uv+vec2(0.,e.y))-p;
    vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(d.z)<abs(u.z)?d:u));
    float reach=clamp(-p.z*.017,.5,5.5);
    float span=reach/-p.z/abs(inverseProjection[1][1])*.5;
    vec2 aspect=vec2(inverseSize.x/inverseSize.y,1.);
    float turn=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),hit=0.;
    for(int i=0;i<24;i++){
      if(float(i)>=taps)break;
      float k=(float(i)+.5)/taps,a=turn+float(i)*2.39996;
      vec3 v=pos(clamp(uv+vec2(cos(a),sin(a))*sqrt(k)*span*aspect,vec2(0.),vec2(1.)))-p;
      float s=dot(v,v);
      hit+=max(0.,dot(n,v)-.004*-p.z*.12-.02)/(s+.02*reach*reach)*reach*(1.-smoothstep(reach*.6,reach*1.5,sqrt(s)));
    }
    return max(.34,1.-hit*1.64/taps);
  }
  void main(){
    vec3 raw=texture2D(source,at).rgb;
    vec3 above=raw;
    if(aerial>.002){
      // Only the shading is added. Colour and exposure stay as they are.
      above=raw*mix(1.,relief(at),depthOf*(1.-smoothstep(500.,1100.,-pos(at).z)));
      if(aerial>.998){
        gl_FragColor=vec4(above,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        return;
      }
    }
    float ao=contact(at);
    vec3 rgb=raw*ao+texture2D(halo,at).rgb*(.097+.055*golden);
    float luma=dot(rgb,vec3(.2126,.7152,.0722));
    rgb=mix(vec3(luma),rgb,.926);
    rgb*=mix(vec3(.99,1.,1.026),vec3(1.018,.992,.949),smoothstep(.058,1.32,luma));
    vec2 q=at-.5;
    rgb*=1.009-.39*dot(q,q);
    // Coming down to the street, one finish hands over to the other.
    rgb=mix(rgb,above,aerial);
    gl_FragColor=vec4(max(rgb,vec3(.0008)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    gl_FragColor.rgb+=.0035*(grain-.5);
  }`;

// Three checks shader logs and discovers uniforms lazily on the first draw.
// Once KHR confirms linking, do this before submitting the expensive shadow
// and reflection passes. A late query can otherwise wait for the whole GPU.
function primeLinked(renderer){
  if(!renderer.extensions.has('KHR_parallel_shader_compile'))return;
  for(const program of renderer.info.programs)if(program.isReady())program.getUniforms();
}

function collectMaps(maps,m,canvasOnly=false){
  for(const t of [m.map,m.normalMap,m.roughnessMap,m.aoMap,m.bumpMap,m.alphaMap]){
    if(t?.image?.width&&t.version>0&&!t.isRenderTargetTexture&&(!canvasOnly||t.isCanvasTexture))maps.add(t);
  }
}

// Keep devices without float render targets on the
// standard path. No readback. Bloom runs at quarter resolution.
export class Optics{
  constructor(w){
    this.w=w;
    this.screen=new T.Scene();
    this.lens=new T.OrthographicCamera(-1,1,1,-1,0,1);
    const v=value=>({value});
    const shader=(fragmentShader,uniforms)=>new T.ShaderMaterial({vertexShader:fullscreen,fragmentShader,uniforms,depthWrite:false,depthTest:false});
    this.filter=shader(blur,{image:v(null),stepPx:v(new T.Vector2()),filterBright:v(false)});
    this.resolve=shader(resolve,{source:v(null),halo:v(null),depthTex:v(null),inverseProjection:v(new T.Matrix4()),inverseSize:v(new T.Vector2()),golden:v(0),depthOf:v(1),aerial:v(0),taps:v(12)});
    const quad=this.quad=new T.Mesh(new T.PlaneGeometry(2,2),this.resolve);
    quad.frustumCulled=false;this.screen.add(quad);
    this.supported=w.renderer.extensions.has('EXT_color_buffer_float');
    this.size=new T.Vector2();
  }
  release(){
    if(!this.base)return;
    for(const t of [this.base,this.a,this.b])t.dispose();
    this.base=this.a=this.b=this.depth=null;
    this.filter.uniforms.image.value=null;
    const u=this.resolve.uniforms;
    u.source.value=u.halo.value=u.depthTex.value=null;
  }
  useLens(){
    const w=this.w;
    return this.supported&&(w.mode==='walk'||(!w.inside&&w.mode==='orbit'&&(!w.lite||w.controls.getDistance()<52)));
  }
  withOutput(lens,compile){
    const r=this.w.renderer,previous=r.getRenderTarget();
    const face=r.getActiveCubeFace(),mip=r.getActiveMipmapLevel();
    const target=lens?this.base??new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType}):null;
    try{
      r.setRenderTarget(target);
      return compile(r);
    }finally{
      r.setRenderTarget(previous,face,mip);
      if(target&&target!==this.base)target.dispose();
    }
  }
  queueFacades(group){
    const w=this.w;
    if(w.stopped||!w.renderer.extensions.has('KHR_parallel_shader_compile'))return;
    // Walls already have their final shaders. Let the driver link them
    // while JS is still placing signs, plants and indoor lighting.
    const samples=new T.Group(),seen=new Set();
    samples.traverse=visit=>group.traverseVisible(mesh=>{
      if(!mesh.isMesh||!mesh.userData.district||seen.has(mesh.material))return;
      seen.add(mesh.material);
      visit(mesh);
    });
    this.withOutput(this.useLens(),r=>r.compile(samples,w.camera,w.scene));
    performance.mark('atlas-facade-programs-queued');
  }
  async prepare(scene,camera){
    // Three compiles invisible descendants too. Use a view of the opening
    // layers, without reparenting any meshes or doubling the scene lights.
    const view=new T.Group(),maps=new Set(),w=this.w;
    const volume=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    scene.updateMatrixWorld();
    view.traverse=visit=>scene.traverseVisible(o=>{
      if(!o.material||!o.layers.test(camera.layers))return;
      const outside=o.isMesh&&o.frustumCulled&&!volume.intersectsObject(o);
      if(w.phone&&outside)return;
      visit(o);
      if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||!o.material.visible||outside)return;
      collectMaps(maps,o.material);
    });
    if(this.supported&&w.renderer.extensions.has('KHR_parallel_shader_compile')){
      const material=this.quad.material;
      try{
        this.quad.material=this.resolve;
        this.withOutput(false,r=>r.compile(this.screen,this.lens));
        this.quad.material=this.filter;
        this.withOutput(true,r=>r.compile(this.screen,this.lens));
      }finally{this.quad.material=material}
    }
    let waiting=true;
    const linked=this.withOutput(this.useLens(),r=>r.compileAsync(view,camera,scene));
    const complete=()=>{waiting=false};
    linked.then(complete,complete);
    // Upload only first-view materials, using time the graphics driver
    // spends compiling. Any remainder follows Three's normal draw path.
    let start=performance.now();
    for(const t of maps){
      if(!waiting||w.stopped)break;
      w.renderer.initTexture(t);
      if(performance.now()-start>7){
        if(globalThis.scheduler?.yield)await globalThis.scheduler.yield();
        else await new Promise(resolve=>setTimeout(resolve,0));
        start=performance.now();
      }
    }
    await linked;
    if(!w.stopped)primeLinked(w.renderer);
  }
  warmSkyline(){
    const w=this.w,skyline=w.horizon?.getObjectByName('skyline-structures');
    if(!skyline||w.stopped||w.inside||this.warmedSkyline===skyline.id)return;
    this.warmedSkyline=skyline.id;
    // The overview faces only one side of the city. Upload at most one
    // extra nearby atlas before the first street turn. Backdrop bitmaps
    // close on their first upload, leaving the texture resident.
    let next,nearest=Infinity;
    for(const mesh of skyline.children){
      const map=mesh.material?.map,ball=mesh.geometry?.boundingSphere;
      if(!ball||!map?.image?.width)continue;
      const distance=ball.clone().applyMatrix4(mesh.matrixWorld).distanceToPoint(w.camera.position);
      if(distance<nearest){nearest=distance;next=map}
    }
    if(next)w.renderer.initTexture(next);
  }
  releasePassages(){
    this.passages?.release();this.passages=null;
  }
  queuePassages(){
    const w=this.w;
    if(w.zone!=='campus'||w.stopped||w.inside||w.street||this.passages||
       !this.supported||!w.renderer.extensions.has('KHR_parallel_shader_compile'))return;
    try{
      this.passages=passagePrograms(w);
      this.withOutput(true,r=>r.compile(this.passages.group,w.camera,w.scene));
      performance.mark('atlas-passage-programs-queued');
    }catch(error){
      this.releasePassages();
      console.warn('Passage shaders will be prepared on first walk',error);
    }
  }
  async prepareNearby(group){
    const w=this.w,{owner}=w;
    // Use the same lights and linear render target as the street. The
    // new group is still hidden while its material programs link.
    try{
      await this.withOutput(true,r=>r.compileAsync(group,w.camera,w.scene));
      if(owner!==w.owner||w.stopped||!group.parent)return;
      primeLinked(w.renderer);
      if(group.visible)return;
      performance.mark('atlas-prepared-'+group.name);
      // Compiling a material leaves its canvas on the CPU. Use the approach
      // frames to upload those finishes before the first visible draw.
      const maps=new Set();
      group.traverse(o=>{if(o.material)collectMaps(maps,o.material,true)});
      for(const map of maps){
        await new Promise(requestAnimationFrame);
        if(owner!==w.owner||w.stopped||!group.parent||group.visible)return;
        w.renderer.initTexture(map);
      }
    }catch(error){console.warn('Nearby materials will compile on first draw',error)}
  }
  scheduleWalk(current){
    const w=this.w,{owner}=w;
    if(w.zone!=='campus'||w.stopped||w.inside)return;
    w.phone?.prepare();
    if(owner===this.walkOwner)return;
    // Give the route card a paint before interacting with the shader driver.
    // Starting immediately is safe. Walker prepares the same batch once.
    const later=()=>requestAnimationFrame(()=>setTimeout(()=>{
      if(w.owner===owner&&current())this.prepareWalk();
    },0));
    if(w.pending)w.pending.then(later);
    else later();
  }
  prepareWalk(){
    const w=this.w;
    if(w.zone!=='campus'||w.pending||w.inside||w.stopped)return;
    // At Start, let the live street materials acquire the linked programs
    // before releasing the compile-only references.
    if(w.owner===this.walkOwner&&!(w.street&&this.passages))return;
    this.warmSkyline();
    if(!this.supported||!w.renderer.extensions.has('KHR_parallel_shader_compile'))return;
    // Street views and glass probes need linear output on both phone and
    // desktop, including the materials hidden on the opening overview.
    // Queue them together on the first route, before a draw needs uniforms.
    this.walkOwner=w.owner;
    this.queuePassages();
    try{
      // The mobile opening pass already compiled the visible district.
      // Avoid walking every hidden room and facade material at Start.
      if(w.phone){
        const view=new T.Group();
        view.traverse=visit=>w.scene.traverseVisible(mesh=>{
          if(mesh.material&&mesh.layers.test(w.camera.layers))visit(mesh);
        });
        this.withOutput(true,r=>r.compile(view,w.camera,w.scene));
      }else this.withOutput(true,r=>r.compile(w.scene,w.camera));
      primeLinked(w.renderer);
    }
    catch(error){console.warn('Walk shaders will be prepared on first draw',error)}
    finally{if(w.street)this.releasePassages()}
  }
  draw(scene,camera,depth=null){
    const w=this.w,r=w.renderer;
    const above=!w.inside&&!w.lite&&w.mode==='orbit',lifted=above?T.MathUtils.smoothstep(w.controls.getDistance(),30,52):0;
    this.close=1-lifted;
    if(!this.useLens()){
      this.release();r.render(scene,camera);this.depth=depth;return;
    }
    // A traced image is a fullscreen quad with its own depth. Use the
    // capped primary resolution and never multisample the quad.
    const {x:width,y:height}=r.getDrawingBufferSize(this.size);
    const moving=w.phone&&!w.sharp&&!w.lite?w.phone.motionScale:1;
    const ratio=Math.min(moving,Math.sqrt(6400000/(width*height)));
    const x=depth?depth.image.width:Math.max(1,Math.floor(width*ratio));
    const y=depth?depth.image.height:Math.max(1,Math.floor(height*ratio));
    if(!this.base||x!==this.base.width||y!==this.base.height||this.base.depthBuffer===!!depth){
      this.release();
      const type=T.HalfFloatType,small=()=>new T.WebGLRenderTarget(Math.ceil(x/4),Math.ceil(y/4),{type,depthBuffer:false});
      this.a=small();this.b=small();
      const opts=depth?{type,depthBuffer:false}:
        // At handset pixel density the four extra HDR samples and depth
        // cost another 118 MiB per 1206 x 2142 frame on WebKit.
        {type,samples:w.lite||w.phone?0:4,depthTexture:new T.DepthTexture(x,y,T.UnsignedIntType)};
      this.base=new T.WebGLRenderTarget(x,y,opts);
    }
    try{
      r.setRenderTarget(this.base);r.render(scene,camera);
      const uf=this.filter.uniforms,u=this.resolve.uniforms;
      u.aerial.value=lifted;u.depthOf.value=depth?.55:1;u.taps.value=w.sharp?24:7;
      if(lifted<1){
      this.quad.material=this.filter;
      uf.filterBright.value=true;uf.image.value=this.base.texture;uf.stepPx.value.set(4.9/x,0);
      r.setRenderTarget(this.a);r.render(this.screen,this.lens);
      uf.filterBright.value=false;uf.image.value=this.a.texture;uf.stepPx.value.set(0,4.9/y);
      r.setRenderTarget(this.b);r.render(this.screen,this.lens);
      }
      this.quad.material=this.resolve;
      u.source.value=this.base.texture;u.halo.value=this.b.texture;
      u.depthTex.value=depth||this.base.depthTexture;
      u.inverseProjection.value.copy(w.camera.projectionMatrixInverse);u.inverseSize.value.set(1/x,1/y);
      u.golden.value=Number(w.quality==='warm');
      r.setRenderTarget(null);r.render(this.screen,this.lens);
      this.depth=depth||this.base.depthTexture;
    }finally{r.setRenderTarget(null)}
  }
}

import {hills} from './canopy.js';
import {breeze} from './precinct/leaves.js';
import {treeDetail} from './precinct/treeDetail.js';
import {NearTextures} from './near.js';
import {enableBlocks} from './renderer/mobileBlocks.js';
import {StreetBuffers} from './renderer/streetBuffers.js';
import {RangeDetail} from './renderer/rangeDetail.js';
import {PhoneDetail} from './renderer/phoneDetail.js';
import * as T from 'three';
import {gpuGeometry} from './renderer/residency.js';
import {streamSkyline} from './renderer/mobileSkyline.js';
import {uploadSkyline} from './renderer/skylineUpload.js';
import {secondaryLayer} from './inside/commonsVisibility.js';
import {contact,mobileContact} from './precinct/contact.js';
import {treeClearance} from './treeClearance.js';
import {walkLens} from './scale.js';
import {daylight,Optics} from './ambience.js';
import {harbour} from './harbour.js';
import {life} from './life.js';
import {Stage} from './stage.js';
import {details} from './details.js';
import {skylight} from './skylight.js';
import {Sparing} from './sparing.js';
import {district} from './precinct/load.js';
import {models} from './precinct/models.js';
import {entryView,hasPortraitEntry} from './precinct/routes.js';
import {portraitSheet} from './ui.js';
import {mainOverview,hallOverview,villageHalls,tangOverview} from './precinct/mainOverview.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {decodeTrees,showCanopies} from './precinct/trees.js';
import {readScene,dispose,DetailTextures,chunk,inflate} from './assets.js';
import angles from './angles.json';
import { getPlace,zones } from './places.js';
const vec=(...v)=>new T.Vector3(...v);
const mix=T.MathUtils.lerp;
function releaseHorizon(group){
  if(!group)return;
  group.userData.release();dispose(group);
}
// Above the hillside facing through the campus towards Victoria Harbour.
export const home={center:[242.13485,140.33682,1.56367],az:-0.97738,tilt:1.31423,range:243};
const sceneModes={
  noon:{sky:0xcde2ef,sun:0xffedd1, sunPower:3.23,ambient:2.05, direction:[-.72,.88,-.55],fog:0.00195,ground:0xded8d5,hemi:0xf2f8ff},
  warm:{sky:0xfbe6cd,sun:0xffcf95,sunPower:4.57,ambient:1.846,direction:[-.847,.493,.521],fog:0.0018,ground:0xe1b99b,hemi:0xf0f2fa},
  dusk:{sky:0x7786ae,sun:0xffb899,sunPower:1.35,ambient:1.35,direction:[-.78,.23,.18],fog:0.0021,ground:0xa598ae,hemi:0xb7cfff}
};
export class World{
  constructor(canvas){
    this.canvas=canvas;
    // Main Campus always uses the same renderer, regardless of input device.
    this.lite=false;
    const handset=matchMedia('(pointer: coarse)').matches&&Math.min(innerWidth,innerHeight)<=760;
    // Phone optics composite at native resolution. Extra multisampled
    // buffers here only cover the two triangles of the fullscreen pass.
    const context=canvas.getContext('webgl2',{antialias:!handset,alpha:true,powerPreference:'high-performance'});
    this.directoryOnly=!context;
    if(context){
      this.renderer=new T.WebGLRenderer({canvas,context,antialias:!handset,alpha:false});
      this.detail=new DetailTextures(this);
      this.near=new NearTextures(this);
      if(handset){
        this.phone=new PhoneDetail(this);
        this.streetBuffers=new StreetBuffers(this.renderer);
      }
      if(this.phone)enableBlocks(this.renderer);
      this.renderer.shadowMap.enabled=true;
      this.renderer.shadowMap.type=T.PCFShadowMap;
      this.renderer.shadowMap.autoUpdate=false;
      this.renderer.toneMapping=T.NeutralToneMapping;
      this.renderer.toneMappingExposure=1.14;
    }else{
      // Keep the catalogue and written directions useful without inventing
      // another representation of the campus on devices with no WebGL 2.
      document.body.dataset.directory='yes';
      canvas.hidden=true;
    }
    this.scene=new T.Scene();
    this.scene.background=new T.Color();
    this.scene.fog=new T.FogExp2();
    this.ambient=new T.HemisphereLight();
    this.sun=new T.DirectionalLight();
    this.sun.castShadow=true;
    // A cached shadow must survive a turn back toward an off-screen desk.
    this.sun.shadow.camera.layers.enable(secondaryLayer);
    const res=Math.min(4096,this.renderer?.capabilities.maxTextureSize??4096);
    this.sun.shadow.mapSize.set(res,res);
    if(this.phone){
      // PCF samples the full 4096² depth texture. Its companion colour
      // attachment is never sampled, so reserve one byte per pixel.
      // A 16-bit sun depth step across 1460 m is 22 mm, less than
      // the 39 mm PCF receiver bias. This saves 32 MiB at 4096².
      const depth=new T.DepthTexture(res,res,T.UnsignedShortType);
      depth.compareFunction=T.LessEqualCompare;
      depth.minFilter=depth.magFilter=T.LinearFilter;
      this.sun.shadow.map=new T.WebGLRenderTarget(res,res,{format:T.RedFormat,depthTexture:depth});
    }
    this.sun.shadow.radius=2;
    this.sun.shadow.bias=-0.000027;
    this.sun.shadow.normalBias=.092;
    this.scene.add(this.ambient,this.sun,this.sun.target);
    if(context){this.sky=daylight();this.scene.add(this.sky.dome);this.optics=new Optics(this);this.stage=new Stage(this)}
    this.camera=new T.PerspectiveCamera(44,1,.24,3300);
    this.controls=new OrbitControls(this.camera,canvas);
    const ctl=this.controls;
    ctl.maxPolarAngle=1.465;
    ctl.minPolarAngle=.001;
    ctl.enableDamping=true;ctl.dampingFactor=.14;
    ctl.rotateSpeed=.6;
    ctl.zoomSpeed=1.05;ctl.panSpeed=.89;
    // The photographed entrances often face a second wall only 5 m away.
    this.exteriorMin=2.46;
    ctl.minDistance=this.exteriorMin;ctl.maxDistance=995;
    ctl.screenSpacePanning=false;
    ctl.addEventListener('change',()=>{this.dirty=true});
    ctl.addEventListener('start',()=>this.interruptFlight());
    this.layers=new T.Group();this.scene.add(this.layers);
    this.decor=new T.Group();this.scene.add(this.decor);
    this.quality='noon';this.mode='orbit';this.frame=0;
    this.light('noon');
    this.resize();
    this.pose(this.initialPose());
    window.addEventListener('resize',()=>this.resize());
    this.run=this.run.bind(this);
    this.run(performance.now());
  }
  driver(){
    const gl=this.renderer.getContext();
    const debug=gl.getExtension('WEBGL_debug_renderer_info');
    return debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'';
  }
  initialPose(zone=this.zone){
    if(!zone||zone==='campus')return innerWidth/innerHeight<.85?{...home,range:216,tilt:1.045,az:2.68,center:[243,71,-144]}:home;
    return {center:zones[zone].center,range:(zone==='sassoon'?534:zone==='cyberport'?236:162)*(this.lite?1.36:1),az:zone==='sassoon'?-1.29:zone==='cyberport'?-1.98:-.41,tilt:.99}
  }
  get campusOrbit(){
    return !this.lite&&!this.directoryOnly&&this.zone==='campus'&&this.mode==='orbit'&&!this.inside;
  }
  recenter(){
    this.fly(this.initialPose());
    if(this.zone==='campus')this.detail?.show('MB');
  }
  interruptFlight(){
    this.doorFrame=null;
    this.ease=null;
  }
  // A street walk needs the district geometry. An independent floor
  // can take the same camera now and supersede a queued street walk.
  deferWalk(start,needsCampus=true,point){
    if(this.preview||this.stopped)return true;
    if(!needsCampus){this.queuedWalk=null;return false}
    const pending=this.pending||(point&&this.district?.userData.walkDetail?.ready(point));
    if(!pending)return false;
    this.queuedWalk=start;
    pending.then(()=>{
      if(this.queuedWalk!==start)return;
      this.queuedWalk=null;
      if(!this.preview&&!this.stopped)start();
    });
    return true;
  }
  controlsFor(mode){
    this.doorFrame=null;
    this.queuedWalk=null;
    this.mode=mode;
    const c=this.controls;
    c.enableRotate=true;c.enabled=true;
    c.mouseButtons.LEFT=T.MOUSE.ROTATE;
    c.touches.ONE=T.TOUCH.ROTATE;
    this.distanceLimit=null;
    c.maxDistance=995;
    this.invalidate(true);
  }
  resize(){
    this.camera.aspect=innerWidth/innerHeight;
    if(this.mode==='walk')walkLens(this);else this.camera.updateProjectionMatrix();
    if(this.directoryOnly)return;
    this.sharp=false;
    if(this.phone&&!this.lite){
      this.phone.motionScale=1;
      this.renderer.setDrawingBufferSize(innerWidth,innerHeight,this.ratio());
    }else{
      this.renderer.setPixelRatio(this.ratio());
      this.renderer.setSize(innerWidth,innerHeight,false);
    }
    // A turn of the phone moves the sheet from below the entrance to its
    // side. Reframe only an untouched selection, never a pan or guided walk.
    const frame=this.doorFrame;
    if(frame&&this.campusOrbit&&frame.portrait!==portraitSheet()){
      frame.portrait=portraitSheet();
      this.ease=null;
      this.pose(entryView(frame.id,frame.portrait));
    }
    this.dirty=true;
  }
  // Lighter frames while moving, then one at full sharpness once the view
  // settles. Ordinary screens get two samples each way as well.
  ratio(sharp=false){
    if(this.lite)return Math.min(devicePixelRatio,1.45);
    if(this.phone)return this.phone.ratio();
    return sharp?Math.max(1,Math.min(2,Math.sqrt(6.4e6/(innerWidth*innerHeight)))):Math.min(devicePixelRatio,this.pace??1.6);
  }
  focusView(sharp){
    if(this.sharp===sharp||this.lite||this.directoryOnly)return;
    this.sharp=sharp;
    const ratio=this.ratio(sharp);
    if(Math.abs(ratio-this.renderer.getPixelRatio())>.01)this.renderer.setPixelRatio(ratio);
  }
  light(kind){
    this.quality=kind;
    if(this.directoryOnly){this.invalidate();return}
    const style=sceneModes[kind];
    this.ambient.color.setHex(style.hemi);
    this.ambient.groundColor.setHex(style.ground);
    this.ambient.intensity=style.ambient;
    this.sun.color.setHex(style.sun);
    this.sun.intensity=style.sunPower;
    this.direction=vec(...style.direction).normalize();
    this.scene.fog.color.setHex(style.sky);
    this.scene.fog.density=style.fog;
    this.scene.background.setHex(style.sky);
    if(this.exterior){
      this.direction=vec(-.53,.89,.56).normalize();
    }else if(this.inside){
      const eye=this.mode==='walk';
      if(kind==='noon')this.sun.color.setHex(eye?0xfff4e1:0xfffaf0);
      this.scene.fog.density=.00045;
      this.scene.background.setHex(0xe4e6df);
      this.sun.intensity=eye?.42:kind==='noon'?2.27:2.22;
      this.direction=eye?vec(-.43,.96,.26).normalize():vec(-.37,.88,.39).normalize();
      this.ambient.intensity=eye?3.6:2.38;
      this.interiorRoot?.userData.daylight?.setHex(kind==='dusk'?0x6885a1:kind==='warm'?0xffd6ae:0xd4edff);
      this.ambient.color.setHex(eye?0xfffcf6:0xf7fbff);
      this.ambient.groundColor.setHex(eye?0xdddde0:0xe2e6e7);
    }
    if(!this.inside&&this.mode==='walk'){
      this.ambient.intensity*=1.204;
      this.sun.intensity*=1.21;
      this.scene.fog.density*=1.54;
    }
    this.sun.shadow.normalBias=this.inside?.018:this.mode==='walk'?.021:.071;
    this.invalidate(true);
  }
  shadow(){
    const at=this.controls.target;
    const extent=this.inside?Math.max(17,Math.min(175,this.controls.getDistance()*.77)):Math.max(this.mode==='walk'?29:44,Math.min(570,this.controls.getDistance()*.98));
    const cam=this.sun.shadow.camera;
    this.shadowCenter=at.clone();this.shadowRange=extent;
    this.sun.position.copy(this.direction).multiplyScalar(580).add(at);
    this.sun.target.position.copy(at);
    this.sun.target.updateMatrixWorld();
    Object.assign(cam,{left:-extent,right:extent,bottom:-extent,top:extent,near:.5,far:1460});
    cam.updateProjectionMatrix();
    this.renderer.shadowMap.needsUpdate=true;
  }
  invalidate(shadows=false){
    this.dirty=true;
    if(shadows)this.shadowCenter=null;
  }
  showTrees(on){
    this.trees=on;
    showCanopies(this.layers,on);
    this.rays?.release();this.rays?.reset();this.invalidate(true);
  }
  // A lost graphics context must not start another batch of lighting work.
  stop(){
    this.stopped=true;
    this.ready=false;
    this.range?.release();
    this.district?.userData.releaseTiles?.();
    this.skylineRequest?.abort();
    this.shoots?.release();this.shoots=null;
    this.near?.clear();this.detail?.clear();this.phone?.clear();
    releaseHorizon(this.horizon);this.horizon=null;
    this.life?.userData.release();this.life=null;this.furniture?.userData.release();this.furniture=null;
    this.streetBuffers?.release();
    this.stage?.release();
    this.optics?.releasePassages();
    this.rays?.release();
  }
  async start(progress,zone='campus'){
    // Preserve the separate, smaller regional loads for outlying sites.
    this.lite=zone!=='campus'&&(innerWidth<740||matchMedia('(pointer:coarse)').matches);
    if(this.directoryOnly){
      this.zone=zone;this.ease=null;this.controlsFor('orbit');this.pose(this.initialPose());
      this.ready=true;this.invalidate();progress(1);return;
    }
    const groups=['land','structures','trees'].map(k=>zone+'-'+k);
    if(zone==='campus')groups.push('north-land','north-structures','north-trees','library');
    const treeVersion='CROWNS_HASH';
    const specimens=chunk('crowns',treeVersion).then(inflate).then(raw=>decodeTrees(raw,treeVersion));
    const sky=zone==='campus'?skylight().catch(error=>{console.warn('Sky light unavailable',error);return null}):null;
    const opening=zone==='campus'&&!!document.body.dataset.opening;
    const onFacades=opening?group=>{
      this.phone?.attach(group);
      this.optics.queueFacades(group);
    }:null;
    const updateTiles=(added,removed)=>{
      if(!current())return;
      if(removed.length)this.sparing?.remove(removed);
      if(added.some(m=>m.name.startsWith('Model · city:')))this.phone?.uploads.cityMounted(performance.now());
      for(const mesh of added){
        if(!mesh.parent)campus.add(mesh);
        shade(mesh);this.phone?.attach(mesh);
        if(!mesh.name.startsWith('Model · '))this.sparing?.add(mesh);
      }
      campus.userData.revision=(campus.userData.revision||0)+1;
      this.invalidate(true);
    };
    const modelled=zone==='campus'?null:models(['models-'+zone]);modelled?.catch(()=>{});
    const mobileOpening=opening&&!!this.phone;
    const weights=groups.map(part=>mobileOpening&&part==='library'?9:1);
    const weight=weights.reduce((s,w)=>s+w,0),portions=groups.map(()=>0);
    if(mobileOpening)progress(.04);
    let campusLand;
    const layers=groups.map(async(part,i)=>{
      const report=f=>{
        portions[i]=Math.max(portions[i],f*weights[i]);
        // The precinct is the largest download. Count the smaller layers
        // separately so a finished tree or terrain group also advances it.
        const fraction=portions.reduce((s,t)=>s+t,0)/weight;
        progress(mobileOpening?.04+.83*fraction:(opening?.9:1)*fraction);
      };
      const layer=part==='library'
        ?district(this.lite,specimens,onFacades,!!this.phone,updateTiles,this.camera,mobileOpening?report:undefined,campusLand)
        :readScene(part,this.lite||part==='north-trees',report,specimens);
      if(mobileOpening&&part==='campus-land')campusLand=layer;
      const group=await layer;
      if(modelled&&part.endsWith('-structures')){
        const buildings=await modelled;
        buildings.clear([group]);group.add(...buildings.build());group.userData.choose=buildings.choose;
      }
      report(1);
      return group;
    });
    // Draw the island and harbour early. The distant trees use the same
    // worker as campus terrain and gardens, so give the campus first turn.
    const deferHills=mobileOpening&&/^https?:$/.test(location.protocol);
    const coast=opening?harbour([],!deferHills).catch(error=>{
      console.warn('Harbour unavailable',error);return null;
    }):null;
    const loaded=await Promise.allSettled(layers);
    performance.mark('atlas-groups');
    const result=loaded.filter(x=>x.status==='fulfilled').map(x=>x.value);
    if(this.stopped||loaded.length!==result.length){
      coast?.then(releaseHorizon);
      for(const group of result){
        group.userData.light?.release();
        dispose(group);
      }
      if(this.stopped)return;
      throw loaded.find(x=>x.status==='rejected').reason;
    }
    const daylit=await sky;
    this.openSky?.release();this.openSky=daylit;
    const shade=group=>daylit&&group.traverse(o=>{
      if(!o.isMesh||o.userData.district||o.userData.print)return;
      for(const m of [].concat(o.material))daylit.light(m,o.userData.kind==='tree'||group===this.life||group===this.furniture);
    });
    for(const group of result)shade(group);
    this.rays?.release();this.rays?.reset();
    this.near.clear();this.detail.clear();this.phone?.clear();
    this.district?.userData.releaseTiles?.();
    this.skylineRequest?.abort();
    this.district?.userData.light.release();
    releaseHorizon(this.horizon);this.horizon=null;
    this.life?.userData.release();this.life=null;this.furniture?.userData.release();this.furniture=null;
    this.optics?.releasePassages();
    this.street?.remove();this.street=null;
    this.shoots?.release();this.shoots=null;
    for(const old of this.layers.children.slice())dispose(old);
    this.district=result.find(g=>g.userData.fit);
    this.choose=result.find(g=>g.userData.choose)?.userData.choose;
    this.district?.userData.fit(result);
    performance.mark('atlas-ground');
    if(mobileOpening)progress(.90);
    this.layers.add(...result);
    this.sparing=this.district&&!this.lite?new Sparing(this.district):null;
    performance.mark('atlas-culling-ready');
    if(mobileOpening)progress(.92);
    const shadow=zone==='campus'&&this.phone&&!this.lite?await mobileContact(this.layers):contact(this.layers);
    if(this.stopped){if(shadow)dispose(shadow);return}
    if(shadow)(this.layers.children.find(g=>g.name==='Canopies')||this.layers).add(shadow);
    performance.mark('atlas-contact-ready');
    this.clearOfTrees=zone==='campus'?treeClearance(this.layers):undefined;
    performance.mark('atlas-trunks-ready');
    // Keep the first campus frame independent of regional scenery. Reclaim a
    // late arrival if its campus was replaced during image decoding.
    const owner=this.owner={},main=zone==='campus';
    this.range?.release();
    const range=this.range=main&&this.phone?new RangeDetail(this):null;
    if(range){
      for(const group of result){
        if(group.userData.refine){
          range.add('land',group.userData.refine,new T.Box3().setFromObject(group));
          delete group.userData.refine;
        }
      }
      for(const apply of this.district?.userData.refinements??[])range.add('surfaces',apply);
      if(this.district)delete this.district.userData.refinements;
    }
    if(main&&this.district){
      this.phone?.attach(this.district);
      if(this.optics.supported&&this.renderer.extensions.has('KHR_parallel_shader_compile')){
        const hooks=this.district.userData;
        hooks.prepareNearby=group=>this.optics.prepareNearby(group);
        if(!this.phone)hooks.prepareCourt=hooks.prepareNearby;
      }
    }
    // Keep the large building and photo packs behind the first paint.
    const shown=document.body.dataset.ready?Promise.resolve():new Promise(resolve=>this.reveal=resolve);
    // A garden bookmark can open at arm's length. Use the kit the campus
    // already decoded on that first frame. Regional downloads still wait.
    if(main)specimens.then(kit=>{
      if(this.stopped||this.owner!==owner)return;
      this.shoots=treeDetail(this.layers,daylit,kit.forms);
      this.invalidate();
    });
    const campus=this.district,current=()=>!this.stopped&&this.owner===owner;
    // People belong to the campus. Don't queue them behind the city,
    // harbour and hills when the user is already following directions.
    if(main)shown.then(()=>setTimeout(()=>{if(current())this.optics?.queuePassages()},0));
    const people=main&&shown.then(()=>current()?life(!!this.phone):null).then(group=>{
      if(!group)return;
      if(!current()){group.userData.release();return}
      range?.add('people',group.userData.refine);
      delete group.userData.refine;
      this.life=group;shade(group);this.scene.add(group);this.invalidate();
      performance.mark('atlas-people-ready');
      group.userData.prepare(this.renderer,()=>current()&&this.life===group)
        .catch(error=>console.warn('People will upload on first draw',error));
    }).catch(error=>console.warn('Campus life unavailable',error));
    const streaming=main&&this.phone&&/^https?:$/.test(location.protocol);
    // The small walk index can arrive while people are still downloading.
    const arrival=main&&campus&&shown.then(()=>current()?campus.userData.arrive(current):[]);
    const prepare=streaming&&arrival?Promise.all([arrival,people]).then(([added])=>added):arrival;
    this.pending=prepare?prepare.then(added=>{
      if(!current())return;
      for(const mesh of added){shade(mesh);this.phone?.attach(mesh)}
      // A streamed walk manifest has no new meshes yet. Its tile callbacks
      // register detail and invalidate shadows as the tiles actually arrive.
      if(added.length){
        this.sparing?.update(this.camera,false);
        if(!this.lite)this.sparing=new Sparing(campus);
        this.invalidate(true);
      }else this.invalidate();
      performance.mark('atlas-walk-ready');
    }).catch(error=>console.warn('Campus detail unavailable',error)).then(()=>{if(this.owner===owner)this.pending=null}):null;
    const walks=this.pending??shown;
    let after=walks;
    if(main&&campus?.userData.north){
      const addNorth=async()=>{
        if(!current())return;
        const blocks=await campus.userData.north(current,this.camera);
        if(!current())return;
        for(const mesh of blocks){shade(mesh);this.phone?.attach(mesh);campus.add(mesh)}
        this.invalidate(true);
      };
      // The lower-resolution skyline and Main Campus details can download
      // together. Give walking priority over the full-resolution city.
      const city=(streaming?walks:shown).then(addNorth).then(()=>walks).then(addNorth).then(()=>{
        if(current())performance.mark('atlas-north-ready');
      }).catch(error=>console.warn('Northern scenery unavailable',error));
      after=Promise.all([walks,city]);
    }
    if(!this.lite||main){
      // The other campuses lie on the same island. Their own ground replaces
      // the regional terrain inside the survey sheets.
      const own=main?[]:this.layers.children.flatMap(g=>g.name.endsWith('-land')?g.children.filter(o=>o.userData.kind==='ground'):[]);
      const attach=group=>{
        if(!group)return;
        if(!current()){releaseHorizon(group);return}
        if(streaming)group.traverse(o=>{if(o.isMesh)gpuGeometry(o)});
        range?.add('harbour',group.userData.refine);
        delete group.userData.refine;
        this.horizon=group;this.scene.add(group);this.invalidate();
        performance.mark('atlas-harbour-ready');
        if(deferHills)shown.then(async()=>{
          if(!current())return;
          const trees=await hills();
          if(!trees)return;
          if(!current()||this.horizon!==group){dispose(trees);return}
          trees.traverse(o=>{if(o.isMesh)gpuGeometry(o)});
          group.add(trees);
          this.invalidate();
          performance.mark('atlas-hills-ready');
        }).catch(error=>console.warn('Hills unavailable',error));
      };
      if(coast)coast.then(attach);
      after.then(async()=>{
        if(!current())return;
        if(streaming&&coast){
          const horizon=await coast;
          if(!current())return;
          const request=this.skylineRequest=new AbortController();
          if(horizon&&await streamSkyline(this.renderer,horizon,{camera:this.camera,current,uploads:this.phone.uploads,
            invalidate:()=>this.invalidate(),signal:request.signal})){
            if(current())performance.mark('atlas-skyline-ready');
            return;
          }
          // The bitmap skyline is a single large request. It has the
          // same priority as the compressed skyline, behind an active walk.
          await this.phone.uploads.waitForView(request.signal);
          if(!current()||request.signal.aborted)return;
        }
        const [group,skyline]=await Promise.all([coast??harbour(own),readScene('skyline-structures',this.lite)]);
        // Offline phones and devices without ASTC use the same bitmaps
        // as desktop. Stage those too, before a turn can expose an atlas.
        if(main&&group)await uploadSkyline(this.renderer,skyline,current);
        if(!current()||!group){
          if(!coast)releaseHorizon(group);
          dispose(skyline);return;
        }
        // Surveyed buildings beyond the campus model. Scenery only.
        for(const o of skyline.children){o.castShadow=false;o.raycast=()=>{};if(!main)group.userData.clip(o.material)}
        group.add(skyline);
        if(!coast)attach(group);
        this.invalidate();
        performance.mark('atlas-skyline-ready');
        // From the other campuses, Pokfulam is part of the view.
        if(!main)return Promise.all([readScene('campus-land'),readScene('north-land'),models(['models-far','models-north-far'])]).then(([south,north,town])=>{
          const far=new T.Group();far.name='Main campus in the distance';far.add(south,north,...town.build());
          far.traverse(o=>{o.castShadow=false;o.raycast=()=>{};o.userData.noTrace=true;if(o.isMesh)group.userData.clip(o.material)});
          if(this.stopped||this.owner!==owner){dispose(far);return}
          group.add(far);this.invalidate(true);
        });
      }).catch(error=>console.warn('Regional scenery unavailable',error));
      if(main)walks.then(()=>{
        if(current())return streaming?this.phone.uploads.upload(()=>details(specimens,true)):details(specimens);
      }).then(group=>{
        if(!group)return;
        if(!current()){group.userData.release();return}
        this.furniture=group;shade(group);this.scene.add(group);this.invalidate(true);
        performance.mark('atlas-street-detail-ready');
      }).catch(error=>console.warn('Street detail unavailable',error));
    }
    if(this.trees===false)this.showTrees(false);
    this.zone=zone;
    this.ease=null;
    performance.mark('atlas-assembled');
    this.firstView=true;
    this.controlsFor('orbit');
    this.pose(this.initialPose(zone));
    if(opening){
      this.preparing=true;
      try{
        // Include an already decoded coast in the first shader batch.
        // A slow or missing optional download never gates interaction.
        await Promise.resolve();
        if(!current())return;
        this.environment();
        progress(.94,'Preparing the 3D view');
        performance.mark('atlas-programs-start');
        await this.optics.prepare(this.scene,this.camera);
        performance.mark('atlas-programs-ready');
        if(mobileOpening)progress(.98);
      }finally{this.preparing=false}
      if(this.stopped||this.owner!==owner)return;
    }
    this.detail.show(({campus:'MB',sassoon:'WMW',cyberport:'CP4B',dental:'PPDH'})[zone]);
    this.invalidate(true);
    this.ready=true;
    progress(1);
  }
  state(){
    return {center:this.controls.target.toArray(),range:this.controls.getDistance(),az:this.controls.getAzimuthalAngle(),tilt:this.controls.getPolarAngle()};
  }
  limitOrbit(range){
    // Street-level close-ups look up at cornices and entrances. Restore
    // the aerial tilt limit on zoom-out so the orbit stays above campus.
    if(this.directoryOnly)return;
    const limit=this.distanceLimit;
    if(limit&&range<=limit.normal){
      if(this.controls.maxDistance===limit.temporary)this.controls.maxDistance=limit.normal;
      this.distanceLimit=null;
    }
    const near=this.mode==='orbit'&&!this.inside?1-T.MathUtils.smoothstep(range,26,55):0;
    this.controls.maxPolarAngle=1.465+.345*near;
  }
  pose({center,range,az,tilt}){
    const ctl=this.controls;
    this.limitOrbit(range);
    ctl.target.fromArray(center);
    this.camera.position.setFromSphericalCoords(range,tilt,az).add(ctl.target);
    this.camera.lookAt(ctl.target);
    ctl.update();
    this.dirty=true;
  }
  fly(to,time=800){
    this.doorFrame=null;
    const start=this.state();
    // Changing from a district map to orbit lowers the zoom limit. A
    // first damping update would otherwise jump straight to that limit.
    if(this.campusOrbit&&start.range>this.controls.maxDistance){
      this.distanceLimit={normal:this.controls.maxDistance,temporary:start.range};
      this.controls.maxDistance=start.range;
    }
    // Consume any drag momentum before the scripted pose. Otherwise a
    // reduced-motion jump can drift away from Home for several frames.
    if(this.controls.enableDamping){
      this.controls.enableDamping=false;
      this.controls.update();
      this.controls.enableDamping=true;
    }
    const end={...start,...to};
    end.az=start.az+Math.atan2(Math.sin(end.az-start.az),Math.cos(end.az-start.az));
    if(matchMedia('(prefers-reduced-motion:reduce)').matches||!time){this.ease=null;this.pose(end);return}
    this.ease={to:end,from:start,at:performance.now(),duration:time};
    this.invalidate();
  }
  animate(now){
    const {from,to,at,duration}=this.ease;
    const t=T.MathUtils.clamp((now-at)/duration,0,1);
    const f=t*t*(3-2*t);
    const center=from.center.map((v,i)=>mix(v,to.center[i],f));
    this.pose({center,range:mix(from.range,to.range,f),az:mix(from.az,to.az,f),tilt:mix(from.tilt,to.tilt,f)});
    if(t===1)this.ease=null;
  }
  focus(item){
    if(!item.xyz){this.fly(this.initialPose());return}
    const focusId=item.walk||item.id;
    this.detail?.show(focusId);
    const center=item.xyz.slice();
    const portrait=portraitSheet();
    const entry=item.entrance||focusId;
    const hall=villageHalls.has(entry);
    if(hall||entry==='HKU29'||entry==='MB'&&innerWidth>760&&innerHeight>=450){
      const rect=id=>document.getElementById(id).getBoundingClientRect();
      const frame={width:innerWidth,height:innerHeight,
        left:portrait?16:rect('left').right+19,
        right:portrait?innerWidth-57:rect('right').left-15,
        top:rect('view').bottom+15,
        bottom:portrait?(rect('detail').top||innerHeight*.63)-14:innerHeight-40
      };
      if(frame.right>frame.left+90&&frame.bottom>frame.top+90){
        const fov=this.camera.fov;
        this.fly(hall?hallOverview(entry,fov,frame):entry==='HKU29'?tangOverview(fov,frame):mainOverview(angles.MB[0],fov,frame));
        return;
      }
    }
    const target=entryView(entry,portrait)||angles[focusId]?.[portrait?1:0]||
      (item.poi?{center,range:127,az:.22,tilt:.52}:null);
    this.fly(target||this.initialPose(item.zone));
    if(hasPortraitEntry(entry))this.doorFrame={id:entry,portrait};
  }
  project(p){
    const pos=vec(...p);
    pos.project(this.camera);
    return {x:(pos.x+1)*innerWidth/2,y:(1-pos.y)*innerHeight/2,z:pos.z};
  }
  occluded(item){
    if(this.directoryOnly)return false;
    const p=vec(...item.xyz);
    const camera=this.camera.position;
    const dir=p.clone().sub(camera);
    const ray=new T.Raycaster(camera,dir.normalize(),0,p.distanceTo(camera)-5);
    for(const m of this.layers.children){
      if(m!==this.district&&!m.name.endsWith('-structures'))continue;
      for(const o of m.children){
        if(!o.visible||!o.isMesh||o.userData.decoration||o.material.transparent||o.userData.place===item.id)continue;
        const {boundingSphere:bs,boundingBox:box}=o.geometry;
        if(!bs||camera.distanceTo(bs.center)>ray.far+bs.radius||!ray.ray.intersectsSphere(bs))continue;
        if(box&&!ray.ray.intersectsBox(box))continue;
        if(ray.intersectObject(o,false).length)return true;
      }
    }
    return false;
  }
  pick(x,y){
    if(this.directoryOnly)return;
    const ray=new T.Raycaster();
    ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},this.camera);
    const hits=ray.intersectObjects(this.layers.children.filter(o=>o.name!=='Canopies'),true);
    const hit=hits.find(h=>h.object.visible&&!h.object.userData.decoration);
    return hit&&getPlace(hit.object.userData.place);
  }
  environment(){
    this.sky?.update(this);
    if(!this.inside){
      const far=this.horizon?27000:3300;
      // Depth is shared out between near and far. High above the campus
      // nothing stands close to the lens, so the split moves outwards.
      const near=this.mode==='walk'||this.lite?null:T.MathUtils.clamp(this.controls.getDistance()*.012,.24,6);
      if(this.camera.far!==far||near&&Math.abs(this.camera.near/near-1)>.12){this.camera.far=far;if(near)this.camera.near=near;this.camera.updateProjectionMatrix();}
    }
    this.detail?.update();this.near?.update();this.phone?.update();this.range?.update();this.choose?.(this.camera.position);
    this.sparing?.update(this.camera,!this.inside,this.canvas.height);
    if(this.shoots?.update(!this.inside&&this.trees!==false&&this.layers.visible?this.camera.position:null,this.sharp))
      this.renderer.shadowMap.needsUpdate=true;
    this.horizon?.userData.update(this);
    if(!this.inside)this.district?.userData.furnitureView(this.camera,false);
    this.district?.userData.light.update(this);
    if(this.furniture){this.furniture.visible=!this.inside&&this.layers.visible;this.furniture.userData.update(this.camera)}
    if(this.life){
      this.life.visible=!this.inside&&this.layers.visible;
      this.live();
    }
  }
  live(){
    const now=performance.now(),step=Math.min(.1,(now-(this.lived||now))/1000);this.lived=now;
    if(this.mode==='walk')breeze.value+=step;
    if(this.life.visible)this.life.userData.update(this.camera,step,this.direction);
  }
  // Moving frames give up a little sharpness before they give up smoothness.
  measure(ms){
    if(this.sharp||this.lite||ms>250)return;
    // Base a change on a window of motion. A single upload or a return
    // from the background should never resize an otherwise smooth walk.
    this.took+=Math.min(ms,60);
    // Forty-five frames can take several seconds right after Start. Act
    // once after a full second of sustained phone overload, then use the
    // longer window for recovery and for any further changes.
    this.counted++;
    const slowStart=this.phone?.motionScale===1&&this.counted>=20&&this.took>=1000&&this.took>40*this.counted;
    if(this.counted<45&&!slowStart)return;
    const average=this.took/this.counted;
    this.counted=this.took=0;
    if(this.phone){
      // Keep a stable native canvas. Only relax the moving render target
      // below 28 fps, with headroom before stepping back up.
      const scale=this.phone.motionScale,floor=Math.min(1,1/this.renderer.getPixelRatio());
      if(average>36)this.phone.motionScale=Math.max(floor,scale-.125);
      else if(average<23)this.phone.motionScale=Math.min(1,scale+.125);
      return;
    }
    const pace=this.pace??1.6;
    this.pace=average>25?Math.max(1,pace-.2):average<18?Math.min(1.6,pace+.2):pace;
    const ratio=this.ratio();
    if(Math.abs(ratio-this.renderer.getPixelRatio())>.01)this.renderer.setPixelRatio(ratio);
  }
  run(now){
    if(this.stopped)return;
    requestAnimationFrame(this.run);
    const wasMoving=this.movingFrame;
    this.movingFrame=false;
    if(this.preparing||!this.ready||document.hidden)return;
    const elapsed=now-(this.lastTime??now);
    const delta=Math.min(.06,Math.max(0,elapsed/1000));
    this.lastTime=now;
    this.onTick?.(now,delta);
    this.district?.userData.doors(this,delta);
    if(this.ease)this.animate(now);
    else if(this.controls.enabled){
      this.limitOrbit(this.controls.getDistance());
      this.controls.update();
    }
    if(!this.dirty){
      if(this.sharp||this.lite||this.directoryOnly||!this.ready||now-this.drawn<170){this.rays?.tick(now);this.stage?.tick(now);return}
      this.focusView(true);
    }else{
      // A photograph arriving late should not soften a view that is still.
      const c=this.camera,seen=this.seen??={at:new T.Vector3(1e9),turn:new T.Quaternion()};
      if(!seen.at.equals(c.position)||!seen.turn.equals(c.quaternion)){
        // The first stationary camera has no previous pose to compare.
        // Match the opening image immediately, before any input or zoom.
        this.focusView(!!this.firstView&&this.campusOrbit&&!this.ease);
        // Guided movement invalidates the view inside onTick. Sample only
        // consecutive moving frames, after both walker and controls ran.
        this.movingFrame=!this.sharp;
        if(wasMoving&&this.movingFrame)this.measure(elapsed);
        else this.counted=this.took=0;
        this.drawn=now;seen.at.copy(c.position);seen.turn.copy(c.quaternion);
      }
    }
    this.rays?.reset();
    this.dirty=false;
    if(this.directoryOnly)return;
    const first=this.firstView;
    if(first)performance.mark('atlas-first-render-start');
    const ctl=this.controls;
    if(!this.shadowCenter||this.shadowCenter.distanceTo(ctl.target)>this.shadowRange*.38||this.shadowRange>Math.max(150,ctl.getDistance()*1.8)||this.shadowRange<Math.min(415,ctl.getDistance()*.63))this.shadow();
    if(!this.inside){
      const view=this.mode==='walk'?1.54:Math.min(1,179/Math.max(1,ctl.getDistance()));
      this.scene.fog.density=this.horizon?.00044:sceneModes[this.quality].fog*view;
    }
    this.interiorRoot?.userData.updateGates?.(this.camera);
    this.environment();
    if(first)performance.mark('atlas-environment');
    const draw=()=>this.optics.draw(this.scene,this.camera);
    if(this.stage.ready){this.stage.without(draw);this.stage.hold()}
    else{this.stage.drop();draw()}
    this.streetBuffers?.frame(this.mode==='walk'||this.inside,this.scene);
    this.frame++;
    if(first)performance.mark('atlas-first-draw');
    this.onDraw?.(this);
    if(first){performance.mark('atlas-overlay');this.firstView=false}
  }
}

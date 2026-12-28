import * as T from 'three';
import {probeCells,stackedPodium} from './probeCells.js';
import {secondaryLayer} from '../inside/commonsVisibility.js';
import {grid,onPlan} from './grid.js';

// The camera sits just outside the glazing. One local cubemap is shared by
// the steelwork, windows and entrance. Reuse it until we enter another court.
const centres=[
  [-274.165,6.269,91.736],[-265.84,8.80,91.71],[-285.849,23.473,92.69],[-267.925,31.439,92.69],
  [-266.104,-2.835,92.706],[-258.827,-2.332,92.692],[-257.695,-10.575,92.702],
  [-260.018,2.74,92.69],[-256.472,16.167,92.69],[-265.283,19.814,92.69],
  [-255.511,24.248,92.69],[-253.843,39.828,92.69],[-285.587,40.632,92.69],
  [-253.087,29.245,98.63],[-267.417,34.625,98.63],[-292.994,21.942,98.63],[-316.805,34.38,98.63],
  [-260.164,35.496,104.46],[-282.849,36.447,104.46],[-293.235,20.482,104.46],[-323.56,34.147,104.46],
  // Chi Wah's north and south aisles extend beyond the podium cells.
  // Capture at standing height in the open aisle on the same level.
  [-297.6,8.71,98.63],[-286.2,37.25,98.63],[-302.7,39.25,98.63],
  [-298.5,5.3,104.46],[-309.2,4.9,104.46],[-326.2,8,104.46],[-324,-3.55,104.46],
  [-301.5,35.9,104.46],[-299,46.1,104.46],
  // Top of the seven steps, between the raised exits of 3.28 and 3.29.
  [-260.644,-14.68,109.782],
  // Keep the reflected roof and daylight on the same side of the arcade.
  [-324.79,18.45,108.65],[-297.57,18.8,108.65],[-289.33,28.47,108.65],[-271.34,31.88,108.65],
  [-298.45,58.928,91.98],[-311.21,53.596,92.754],[-320.17,61.9,91.788],
  [-327.198,69.277,91.205],[-327.43,52.412,92.074],[-335.62,61.737,91.788],
  [-344.018,59.12,92.749],[-341.24,53.83,92.767],[-350.532,60.173,92.749],
  [-303.78,139.81,60.475],[-297.48,138.19,60.475],[-289.10,136.07,60.475],
  [-272.26,133.89,60.195],[-300.0,141.27,70.814],[-319.28,94.977,71.992],
  [-319.31,95.145,91.895],[-319.24,56.53,81.305],
  [-352.51,-2.95,86.665],[-327.92,.72,86.665],[-325.79,19.52,86.665],
  [-355.7,17.55,86.665],[-274.6,37.18,86.665],[-303.73,36.72,86.665],
  [-351.98,-2.286,92.69],[-335.91,-2.01,92.69],[-302.07,36.168,92.69],
  [-291.72,51.55,141.99],[-319.27,31.68,86.622],[-302.04,1.427,86.692],[-266.938,-.822,86.695],
  [-238.46,-.61,86.653],[-218.166,-.476,86.654],[-201.382,-.573,86.658],[-186.58,.25,86.662],
  [-179.34,.26,86.889],[-170.24,-3.9,86.935],[-159.54,-3.986,86.935],[-143.76,-3.877,86.935],
  [-134.53,-4.09,86.935],[-113.872,-5.559,86.891],[-92.89,-9.278,86.922],
  [-187.03,-.368,92.697],[-143.38,-1.36,92.681],[-103.36,-5.42,92.753],
  [153.18,-47.56,93.632],[154.21,-39.92,93.67],[163.736,-37.263,93.771],[174.24,-37.19,97.691],[168.736,-42.393,97.631],
  [184.46,-37.112,101.655],[186.51,-37.878,101.635],[182.31,-45.993,101.63],[172.89,-43.8,101.624],
  [182.433,-42.112,105.681],[182.673,-49.21,105.681],[185.52,-55.12,105.675],[193.232,-59.676,105.673],
  [8.273,-44.617,93.17],[2.46,-50.221,93.17],[16.061,-50.63,93.17],[27.9,-50.75,93.17],[49.2,-50.98,93.17],
  [74.31,-51.43,93.17],[90,-51.022,93.17],[101,-51.523,93.17],[115.776,-51.516,93.17],[123.24,-51.34,93.17],[146.11,-51.21,93.17],
  [38.816,141.643,59.026],[38.869,65.465,76.293],[16.835,139.102,59.144],[61.941,138.107,59.164],[49.981,147.139,58.731],[53.013,153.517,54.503],
  [-71.42,10.13,92.69],[-71.42,-2.33,92.69],[-60.64,-20.71,92.985],[-49.22,-36.819,93.235],[-20.541,-36.57,93.235],[8.18,-36.57,93.21],[103.3,27.81,82.485],[135.31,32.345,81.126],
  [6.63,26.63,91.26],[-3.06,37.05,90.84],[51.08,29.07,82.54],[.08,-6,92.94],[18,-17.4,92.86],
  [43,-17.4,82.55],[54.674,-14.64,82.775],[63.885,-5.688,82.775],[55.68,-5.692,82.785],[64.04,6.79,82.615],[38.788,48.12,76.28],[39.411,40.113,76.26],[57.856,-11.879,82.793],[62,26.7,82.55],[107.686,-34.284,85.84],[96.293,-26.49,86.842],[77,5,82.55],[85,37.5,82.55],
].map(a=>{
  const [e,n,h]=grid(...a);
  return new T.Vector3(e,h,-n);
});
// The stacked galleries are closer vertically than two neighbouring
// bays along a corridor. Reuse a single cubemap, but never borrow the
// one across the stair wall or the bridge one floor above.
const leProbe=(e,n,h=76.26)=>{
  const [x,y]=grid(e,n,h);
  return new T.Vector3(x,h,-y);
};
const leLower=[leProbe(3.816,30.641,72.36),leProbe(18.998,31.192,72.36),
  leProbe(28.402,41.774,72.36),leProbe(46.98,43.896,72.36),leProbe(65.213,43.781,72.36)];
const leUpper=[leProbe(7.419,31.421),leProbe(22.902,31.753),leProbe(32.329,31.331),
  leProbe(39.411,40.113),leProbe(48.79,41.492),leProbe(63.074,41.917)];
function galleryProbe(p,current){
  if(p.y<72.01||p.y>77.038)return;
  const [x,y]=onPlan(p.x,p.z);
  if(x< -1.5||x>77.22||y<17.54||y>45.32)return;
  const list=p.y<74.407?leLower:leUpper;
  let best=list.includes(current)?current:null;
  let limit=best?best.distanceTo(p)-1.2:Infinity;
  for(const probe of list){
    const d=probe.distanceTo(p);
    if(d<limit){best=probe;limit=d}
  }
  return best;
}
// One position over the lawn keeps all four façades in the same
// reflection while a pedestrian follows the curved seat. The origin
// lies halfway between the surveyed walls of the east light well.
const [ge,gn]=grid(-275.4065,19.485,94.9);
const garden=new T.Vector3(ge,94.9,-gn);
const coefficients={
  boards:[.068,.347],veneer:[.046,.394],enamel:[.029,.265],arcade:[.026,.487],court:[.053,.299],path:[.019,.412],plaza:[.021,.381],terrazzo:[.097,.193],timber:[.063,.294],
  atrium:[.626,.018],still:[.079,.019],flags:[.036,.337],frit:[.067,.124],concrete:[.087,.192],guard:[.034,.042],pane:[.17,.027],glass:[.145,.048],canopy:[.175,.115],frosted:[.22,.42],
  metal:[.16,.32],inox:[.379,.287],brushed:[.192,.479],water:[.46,.055],marble:[.092,.221],parquet:[.071,.326],tile:[.057,.34],granite:[.052,.34],
  ceramic:[.089,.245],earth:[.143,.223],micro:[.047,.41],clad:[.055,.36],mosaic:[.039,.47],paint:[.009,.52],soffit:[.052,.5]
};
export const tracingPrimary={value:false};
export function courtyardLight(lite,boxes=[]){
  const volumes=probeCells(boxes),halfCell={value:new T.Vector4(0,0,0,0)};
  const cubemap={value:null},centre={value:new T.Vector3()},enabled={value:0},inGarden={value:false};
  const windows=[];
  let shot,target,current,stamp,sky;
  function addWindow(material){
    material.name='Window view';
    windows.push({material,base:material.color.clone()});
  }
  // details.py canopy() gives the square shafts a distinct enamel tint.
  // Match it in geometry.js's linear colour space (16-bit rounding), so
  // the joint plates, caps, footings and other steel keep their own gloss.
  const shaft=new T.Color(0xb5b4b0).toArray().map(v=>v.toFixed(6)).join(',');
  function coat(material,name){
    const c=coefficients[name];
    if(!c)return;
    const before=material.onBeforeCompile,key=material.customProgramCacheKey();
    material.customProgramCacheKey=()=>key+'-courtyard-'+name;
    material.onBeforeCompile=(shader,renderer)=>{
      before.call(material,shader,renderer);
      shader.uniforms.tracingPrimary=tracingPrimary;
      shader.uniforms.court=cubemap;
      shader.uniforms.centreOfCourt=centre;
      shader.uniforms.localLight=enabled;
      shader.uniforms.inGarden=inGarden;
      shader.uniforms.halfCell=halfCell;
      shader.vertexShader='varying vec3 siteP;\n'+shader.vertexShader.replace(
        '#include <worldpos_vertex>','#include <worldpos_vertex>\nsiteP=(modelMatrix*vec4(transformed,1.)).xyz;');
      shader.fragmentShader='varying vec3 siteP; uniform bool tracingPrimary; uniform samplerCube court; uniform vec3 centreOfCourt; uniform float localLight; uniform bool inGarden; uniform vec4 halfCell;\n'+shader.fragmentShader.replace(
        '#include <opaque_fragment>',`
        if(localLight>.5){
          vec3 V=normalize(cameraPosition-siteP);
          vec3 N=inverseTransformDirection(normal,viewMatrix);
          vec3 R=reflect(-V,N);
          // Parallax correction against the paving and opposite wall.
          vec3 D=siteP-centreOfCourt;
          float proximity=1.-smoothstep(12.,36.,length(D));
          float travel=clamp(R.y<-.05?(-1.62-D.y)/R.y:12.,.15,13.);
          ${name==='inox'?`
          bool post=false;
          #ifdef USE_COLOR
            post=abs(N.y)<.01&&all(lessThan(abs(vColor.rgb-vec3(${shaft})),vec3(.0001)));
          #endif
          if(post){
            // A grazing ray switches from the paving to the far wall.
            // Blend across the horizon instead of painting a hard band.
            float ground=clamp((-1.62-D.y)/min(R.y,-.001),.15,13.);
            travel=mix(12.,ground,smoothstep(0.,.10,-R.y));
          }`:''}
          vec3 parallax=D*(1.-smoothstep(6.,19.,length(D)));
          if(halfCell.w>0.){
            // Intersect the reflected direction with this corridor's
            // oriented shell. Project the hit back to the cubemap origin.
            mat2 site=mat2(.9991176,.042,.042,-.9991176);
            vec3 rel=vec3(site*D.xz,D.y);
            vec3 dir=vec3(site*R.xz,R.y);
            vec3 span=vec3(halfCell.xy,dir.z>=0.?halfCell.z:halfCell.w);
            vec3 times=max(vec3(.01),span-rel*sign(dir))/max(abs(dir),vec3(.0001));
            travel=min(min(times.x,times.y),times.z);
            parallax=D;
            vec2 overshoot=max(abs(rel.xy)-halfCell.xy,vec2(0.));
            float vertical=max(-halfCell.w-rel.z,rel.z-halfCell.z);
            proximity=(1.-smoothstep(.0,2.3,length(overshoot)))*(1.-smoothstep(.0,.38,vertical));
          }
          ${name==='atrium'?`
          if(!gl_FrontFacing&&inGarden){
            // Project the cube onto the 21.82 x 21.93 m well. The
            // opposite bank of glazing must stay across the lawn as
            // the eye moves. Convert x/z into the rotated campus grid.
            mat2 site=mat2(.9991176,.042,.042,-.9991176);
            vec2 xz=site*D.xz;
            vec2 r=site*R.xz;
            vec2 span=vec2(10.914,10.968)-xz*sign(r);
            vec2 t=max(vec2(.01),span)/max(abs(r),vec2(.0001));
            travel=min(t.x,t.y);
            if(R.y<-.001)travel=min(travel,(-3.835-D.y)/R.y);
            parallax=D;
            proximity=1.;
          }`:''}
          R=normalize(R*travel+parallax);
          float fresnel=pow(clamp(1.-abs(dot(N,V)),0.,1.),4.);
          float blend=mix(${c[0]},${material.transparent?'.92':name==='paint'?'.028':name==='parquet'||name==='boards'?'.44':name==='court'?'.254':name==='arcade'?'.241':name==='path'||name==='plaza'?'.215':'.61'},fresnel)*proximity;
          ${name==='atrium'?`
          // The indoor side of these sheets faces the study areas.
          // Let the court reflect the opposite building in the outer
          // coating, while the view looking out stays clear.
          if(gl_FrontFacing){
            blend*=.28;
          }else{
            diffuseColor.a=.611;
            outgoingLight*=vec3(.058,.121,.152);
          }`:''}
          // Leave the parallax probe active while moving. At rest the
          // desktop renderer traces this reflection from the actual hit.
          if(tracingPrimary)blend*=${material.transparent?'.06':'.24'};
          float lod=${(c[1]*9).toFixed(2)};
          ${name==='inox'?'if(post){lod=5.;blend*=.5;}':''}
          vec3 light=textureLod(court,R,lod).rgb;
          ${name==='atrium'?`if(!gl_FrontFacing)light*=vec3(.371,.429,.48);`:''}
          ${material.transparent?`
          float a=diffuseColor.a;
          diffuseColor.a=a+blend*(1.-a);
          outgoingLight=(outgoingLight*a*(1.-blend)+light*blend)/diffuseColor.a;
          `:`outgoingLight=mix(outgoingLight,light,blend);`}
        }
        #include <opaque_fragment>`);
    };
  }
  function nearest(p,room){
    // A nearby corridor probe can be on the opposite side of a solid wall.
    // Use the room centre until the preview closes, then pick a court afresh.
    let best=room||galleryProbe(p,current)||volumes.pick(p,current);
    if(!best&&p.y>90.7&&p.y<96.1){
      const [x,y]=onPlan(p.x,p.z);
      if(x>=-290.22&&x< -264.5&&y>11.88&&y<30.66)best=garden;
    }
    if(!best){
      const stacked=stackedPodium(p);
      const valid=q=>!stacked||Math.abs(q.y-p.y)<1.95;
      best=centres.includes(current)&&valid(current)?current:null;
      const reach=stacked?12:31;
      let limit=best?Math.min(reach+3,best.distanceTo(p)-2):reach;
      if(best&&best.distanceTo(p)>reach+3)best=null;
      for(const q of centres){
        if(!valid(q))continue;
        const d=q.distanceTo(p);
        if(d<limit){best=q;limit=d}
      }
    }
    return best&&p.distanceToSquared(best)<=34*34?best:null;
  }
  // Flight starts with the camera still at walking eye height. The first
  // probe sees signs on every side, including behind the landing camera.
  // Only upload textures here. Lighting and visibility settle at landing.
  const phoneReach=112;
  let descending=false;
  function approach(w){
    if(target)return;
    descending=true;
    const probe=nearest(w.camera.position,w.roomReflection);
    if(!probe)return;
    const volume=w.phone?new T.Box3().setFromCenterAndSize(probe,new T.Vector3().setScalar(phoneReach*2+2)):null;
    const ball=new T.Sphere();
    const {district}=w,maps=new Set(),queue=[];
    let scanned=false,nearby=false;
    return progress=>{
      if(target||w.stopped||w.inside||district!==w.district)return;
      // Smaller signs are mounted as the camera descends.
      if(!scanned||(!nearby&&progress>=.7)){
        scanned=true;nearby=progress>=.7;
        if(volume)district.updateWorldMatrix(true,true);
        district.traverseVisible(o=>{
          const m=o.material;
          if(!o.isMesh||!m?.visible||m.transparent)return;
          if(volume){
            const source=o.isInstancedMesh?o:o.geometry;
            if(!source.boundingSphere)source.computeBoundingSphere();
            if(!volume.intersectsSphere(ball.copy(source.boundingSphere).applyMatrix4(o.matrixWorld)))return;
          }
          for(const map of [m.map,m.normalMap,m.roughnessMap,m.aoMap,m.bumpMap,m.alphaMap]){
            if(!map?.image?.width||!map.version||map.isRenderTargetTexture||maps.has(map))continue;
            maps.add(map);queue.push(map);
          }
        });
      }
      const start=performance.now();
      for(let i=0;i<10&&queue.length;i++){
        const map=queue.pop();
        if(!map.image?.width)continue;
        w.renderer.initTexture(map);
        if(map.isCanvasTexture)w.streetBuffers?.canvas(map);
        if(performance.now()-start>=3)break;
      }
    };
  }
  // Draw the next court into a separate cube, one face per moving frame.
  // Only a complete, correctly lit capture may replace the current one.
  const last=new T.Vector3(),ahead=new T.Vector3();
  const extent=new T.Vector3();
  const capture=new T.Box3(),bounds=new T.Box3();
  let spare,pending;
  function advance(r,scene,end){
    const previous=r.getRenderTarget(),face=r.getActiveCubeFace(),mip=r.getActiveMipmapLevel();
    const texture=spare.texture,auto=texture.mipmapsAutoUpdate;
    if(shot.coordinateSystem!==r.coordinateSystem){
      shot.coordinateSystem=r.coordinateSystem;
      shot.updateCoordinateSystem();
    }
    shot.updateMatrixWorld();
    try{
      for(;pending.face<end;pending.face++){
        texture.mipmapsAutoUpdate=pending.face===5&&auto;
        r.setRenderTarget(spare,pending.face);
        r.render(scene,shot.children[pending.face]);
      }
      if(end===6)texture.needsPMREMUpdate=true;
    }finally{
      texture.mipmapsAutoUpdate=auto;
      r.setRenderTarget(previous,face,mip);
    }
  }
  function update(w){
    // Tint the outdoor view through the restaurant and bank windows
    // before refreshing the reflection probe. Leave illuminated signs alone.
    if(sky!==w.quality){
      sky=w.quality;
      const tint=sky==='dusk'?0x637c9f:sky==='warm'?0xffd5ac:0xffffff;
      for(const {material,base} of windows)material.color.setHex(tint).multiply(base);
    }
    if(w.mode!=='walk'||w.inside||w.roomReflection)descending=false;
    if(w.inside||!w.layers.visible){pending=null;enabled.value=0;return}
    const p=w.camera.position,best=nearest(p,w.roomReflection);
    ahead.subVectors(p,last);last.copy(p);
    if(!best){pending=null;enabled.value=0;return}
    const light=[w.quality,w.trees,w.mode,w.detail?.loaded,w.horizon?.children.length].join('/');
    const same=best===current&&stamp===light;
    const now=performance.now();
    if(pending&&(pending.light!==light||(!w.phone&&now-pending.at>800)))pending=null;
    const step=ahead.lengthSq();
    const continuous=w.mode==='walk'&&!w.roomReflection&&step<=.36;
    let next;
    if(same){
      enabled.value=1;
      if(!continuous||step<.00001)return;
      next=nearest(ahead.multiplyScalar(10).clampLength(0,3).add(p));
      if(!next||next===current)return;
      if(next!==pending?.point)pending={point:next,light,at:now,face:0};
      if(pending.face===6)return;
    }
    const firstProbe=!target;
    if(firstProbe){
      target=new T.WebGLCubeRenderTarget(lite?192:448,{
        generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,
        colorSpace:T.SRGBColorSpace
      });
      // Keep each mobile probe local to the court. The primary camera
      // still sees the full harbour and skyline.
      const reach=w.phone?phoneReach:680;
      extent.setScalar(2*reach+2);
      shot=new T.CubeCamera(.085,reach,target);
      shot.layers.enable(secondaryLayer);
    }
    const hide=w.decor.visible?[w.decor]:[];
    if(w.life?.visible)hide.push(w.life);
    // Long skyline strips have huge bounding spheres. Reject strips wholly
    // outside all six far planes before Three uploads their 4K atlases.
    const skyline=w.horizon?.getObjectByName('skyline-structures');
    if(skyline?.visible){
      capture.setFromCenterAndSize(next||best,extent);
      skyline.updateWorldMatrix(true,true);
      for(const mesh of skyline.children){
        if(!mesh.visible||!mesh.isMesh)continue;
        const g=mesh.geometry;
        if(!g.boundingBox)g.computeBoundingBox();
        if(!capture.intersectsBox(bounds.copy(g.boundingBox).applyMatrix4(mesh.matrixWorld)))hide.push(mesh);
      }
    }
    // Floor walks move the directions out of decor into the campus frame.
    // A cached reflection must not keep arrows from a previous route.
    for(const o of w.layers.children)if(o.visible&&o.userData.routeOverlay)hide.push(o);
    w.district.traverseVisible(o=>{if(o.material?.transparent)hide.push(o)});
    try{
      // Keep the overlay and the reflective surfaces out of their own probe.
      enabled.value=0;cubemap.value=null;
      for(const o of hide)o.visible=false;
      shot.position.copy(next||best);
      // Queue desktop probe programs together before the first draw
      // requests uniforms. Skip the extra programs on smaller devices.
      const r=w.renderer;
      if(firstProbe&&!lite&&!w.phone&&r.extensions.has('KHR_parallel_shader_compile')){
        const previous=r.getRenderTarget(),face=r.getActiveCubeFace(),mip=r.getActiveMipmapLevel();
        try{
          r.setRenderTarget(target);
          r.compile(w.scene,shot.children[0]);
        }finally{
          r.setRenderTarget(previous,face,mip);
        }
      }
      if(next){
        spare??=target.clone();
        advance(r,w.scene,pending.face+1);
        return;
      }
      // A sharp bend can beat the prediction. Finish one face per frame
      // behind the existing reflection, even if the walker stops mid-turn.
      // Landing after an overview flight is also a continuous transition.
      // Don't make one frame draw all six directions at street detail.
      if(w.phone||descending||(!firstProbe&&continuous&&(step>.00001||pending?.point===best))){
        if(firstProbe)performance.mark('atlas-first-reflection-start');
        if(pending?.point!==best)pending={point:best,light,face:0,at:now};
        spare??=target.clone();
        if(pending.face<6)advance(r,w.scene,pending.face+1);
        if(pending.face<6){w.invalidate();return}
        if(!current)performance.mark('atlas-first-reflection-complete');
      }
      if(pending?.point===best){
        // Teleports and room previews still need the new view immediately.
        if(pending.face<6)advance(r,w.scene,6);
        [target,spare]=[spare,target];shot.renderTarget=target;
      }else{
        if(firstProbe)performance.mark('atlas-first-reflection-start');
        shot.update(r,w.scene);
        if(firstProbe)performance.mark('atlas-first-reflection-complete');
      }
      pending=null;
      descending=false;
      current=best;stamp=light;centre.value.copy(best);inGarden.value=best===garden;
      const cell=volumes.get(best);
      if(cell)halfCell.value.set(cell.hx,cell.hy,cell.height-1.62,1.62);
      else halfCell.value.set(0,0,0,0);
    }finally{
      for(const o of hide)o.visible=true;
      cubemap.value=current?target.texture:null;enabled.value=current?1:0;
    }
  }
  return {coat,addWindow,approach,update,release(){target?.dispose();spare?.dispose()}};
}

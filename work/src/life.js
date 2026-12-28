import * as T from 'three';
import {sceneChunk,inflate,bytes64} from './assets.js';
import {decodeMaterials} from './renderer/decodeMaterials.js';
import {finished} from './stage.js';
import {fitPath,groupCentre,placeFeet} from './precinct/pedestrians.js';

// Students on the footpaths and traffic on the streets around them. The walks
// and lanes were tested against the built scene, so nobody passes a wall.
const SHOW=170,NEAR=34,CAR_NEAR=70,CAR_SHOW=900;
const tones=[0xdfe2e3,0x17191c,0x8d9398,0x2a3f63,0xb9bdc0,0x5a1d20,0xf0f0ec].map(c=>new T.Color(c));
let seed=1;
const random=()=>{seed=seed*16807%2147483647;return seed/2147483647};

// Every pose of a person is a row of a texture; the shader blends two rows.
function posed(shader,poses,rows,scale,columns){
  shader.uniforms.poses={value:poses};
  shader.vertexShader=`
    uniform highp sampler2D poses;attribute float corner;attribute vec4 gait;attribute vec3 dress;varying float shown;varying vec3 vDress;varying float high;
    vec3 fold(float w){vec2 q=vec2(floor(w/256.),mod(w,256.))/127.-1.;vec3 n=vec3(q,1.-abs(q.x)-abs(q.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x<0.?-1.:1.,n.y<0.?-1.:1.);return normalize(n);}
    vec4 pose(float row){return texelFetch(poses,ivec2(int(corner),int(row)),0);}
  `+shader.vertexShader.replace('#include <beginnormal_vertex>',`
    vec4 one=pose(gait.x),two=pose(gait.y);shown=gait.w;vDress=dress;high=mix(one.y,two.y,gait.z);
    vec3 objectNormal=normalize(mix(fold(one.w),fold(two.w),gait.z));
  `).replace('#include <begin_vertex>','vec3 transformed=mix(one.xyz,two.xyz,gait.z);');
  shader.fragmentShader='varying vec3 vDress;varying float high;\n'+fade(shader.fragmentShader).replace('#include <map_fragment>',`#include <map_fragment>
    {
      // Everyone dresses differently. Skin, hair and shoes keep their colour.
      vec3 c=diffuseColor.rgb;float l=dot(c,vec3(.2126,.7152,.0722));
      float skin=smoothstep(1.12,1.3,c.r/max(c.g,.004))*smoothstep(1.02,1.2,c.g/max(c.b,.004))*smoothstep(.05,.1,l);
      float cloth=(1.-skin)*smoothstep(.12,.2,high)*step(vMapUv.x,.5);
      float pick=fract(dot(vDress,vec3(17.3,41.7,29.1)));
      vec3 legs=pick<.4?vec3(.035,.045,.075):pick<.65?vec3(.03):pick<.85?vec3(.2,.165,.115):vec3(.12,.17,.25);
      vec3 dyed=(high>.87?vDress:legs)*(.35+l*1.5);
      // Bags sit in their own corner of the picture and have their own colours.
      bool bag=vMapUv.x>.5&&vMapUv.x<.7435&&vMapUv.y>.9075;
      if(bag){
        float b=fract(dot(vDress,vec3(53.1,11.3,71.9))+.37);
        vec3 fabric=b<.34?vec3(.028,.03,.034):b<.52?vec3(.03,.05,.1):b<.68?vec3(.13,.135,.14):b<.8?vec3(.09,.105,.06):b<.9?vec3(.28,.24,.17):vec3(.22,.03,.035);
        diffuseColor.rgb=fabric*(.25+l*2.6);skin=0.;
      }else diffuseColor.rgb=mix(c,dyed,vMapUv.x>.74&&vMapUv.x<.75?0.:cloth*step(.001,vDress.r)*.86);
      // Faces are lit from the street as well as the sky.
      diffuseColor.rgb*=mix(vec3(1.),vec3(.98,1.04,1.1),skin);
    }`);finished(shader);
}
const fade=s=>'varying float shown;\n'+s.replace('#include <map_fragment>',`
    if(shown<.995&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>=shown)discard;
    #include <map_fragment>`);
function painted(shader){
  shader.vertexShader='attribute vec4 paint;attribute float gloss;attribute vec4 gait;attribute vec3 tone;varying float shown;varying vec4 finish;\n'+
    shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nshown=gait.w;finish=vec4(mix(paint.rgb*paint.rgb,tone,paint.a),gloss);');
  shader.fragmentShader='varying vec4 finish;\n'+fade(shader.fragmentShader).replace('#include <map_fragment>','diffuseColor.rgb=finish.rgb;').replace('#include <opaque_fragment>',`
    {
      vec3 toEye=normalize(vViewPosition),bounce=(vec4(reflect(-toEye,normal),0.)*viewMatrix).xyz;
      float rim=finish.a*(.05+.75*pow(1.-clamp(dot(normal,toEye),0.,1.),4.));
      outgoingLight=mix(outgoingLight,mix(vec3(.14,.15,.15),vec3(.5,.62,.78),smoothstep(-.1,.45,bounce.y)),rim);
      #if NUM_DIR_LIGHTS>0
        outgoingLight+=directionalLights[0].color*finish.a*.3*pow(max(0.,dot(reflect(-toEye,normal),directionalLights[0].direction)),90.);
      #endif
    }
    #include <opaque_fragment>`);
  finished(shader);
}
function crowd(geometry,material,count,group,name){
  const mesh=new T.InstancedMesh(geometry,material,count);
  const gait=new T.InstancedBufferAttribute(new Float32Array(count*4),4);
  gait.setUsage(T.DynamicDrawUsage);mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('gait',gait);
  if(name==='Person'){const d=new T.InstancedBufferAttribute(new Float32Array(count*3),3);d.setUsage(T.DynamicDrawUsage);geometry.setAttribute('dress',d);mesh.dress=d}
  mesh.count=0;mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.raycast=()=>{};mesh.name=name;
  group.add(mesh);
  return {mesh,gait};
}
// A soft contact shadow, since the sun map is only redrawn when the view moves.
function contact(count,group,square){
  const g=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  const m=new T.MeshBasicMaterial({color:0,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6});
  m.onBeforeCompile=s=>{
    s.vertexShader='attribute vec4 gait;varying vec2 spot;varying float shown;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nspot=position.xz*2.;shown=gait.w;');
    s.fragmentShader='varying vec2 spot;varying float shown;\n'+s.fragmentShader.replace('#include <map_fragment>',square?
      'vec2 e=smoothstep(vec2(1.),vec2(.62,.45),abs(spot));diffuseColor.a=.62*e.x*e.y*shown;':
      'diffuseColor.a=.5*pow(1.-min(1.,length(spot)),1.4)*shown;');
    // Over a finished picture the blend happens in display values.
    finished(s);s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','if(stageOver>.5)diffuseColor.a=1.-pow(1.-diffuseColor.a,.4545);\n#include <opaque_fragment>');
  };
  const c=crowd(g,m,count,group,'Contact shadows');c.mesh.receiveShadow=false;c.mesh.renderOrder=1;return c;
}

// The figure laid flat along the sunlight, on the ground it walks on. Where
// the sun map already has shade, nothing is added.
function silhouette(poses,group,shape,count){
  const m=new T.ShadowMaterial({opacity:.52,depthWrite:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-5});
  m.onBeforeCompile=s=>{
    s.uniforms.poses={value:poses};
    s.vertexShader='uniform highp sampler2D poses;attribute float corner;attribute vec4 gait;varying float shown;\nvec4 pose(float row){return texelFetch(poses,ivec2(int(corner),int(row)),0);}\n'+
      s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <begin_vertex>','shown=gait.w;vec3 transformed=mix(pose(gait.x).xyz,pose(gait.y).xyz,gait.z);');
    s.fragmentShader='varying float shown;\n'+s.fragmentShader.replace('opacity * ( 1.0 - getShadowMask() )','opacity * getShadowMask() * shown');
    finished(s);s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>','').replace('#include <tonemapping_fragment>','if(stageOver>.5)gl_FragColor.a=1.-pow(1.-gl_FragColor.a,.4545);\n#include <tonemapping_fragment>');
  };
  m.customProgramCacheKey=()=>'life-shadow';
  const c=crowd(shape,m,count,group,'Person shadows');c.mesh.renderOrder=1;return c;
}
const dyes=[0,0,0xf4f4f1,0x23262b,0x2f4a78,0x8fa9c4,0xb9b4a8,0x7a2f35,0x4b6350,0xd8c9a6,0x5c5f66,0xc98a8a,0x3b3550,0xe9e2d2,0x98a57e].map(c=>new T.Color(c));

export async function life(mobile=false){
  const version=JSON.parse(document.documentElement.dataset.structures||'{}').life;
  const data=await sceneChunk('life',version),raw=await inflate(data.raw);
  const group=new T.Group();group.name='Campus life';group.userData.noTrace=true;
  if(data.refine)group.userData.refine=data.refine;
  const line=l=>{const q=new Int32Array(raw,l.o,l.n*3),p=new Float32Array(l.n*3);for(let i=0;i<p.length;i++)p[i]=q[i]/50;return {p,step:l.step,length:(l.n-1)*l.step}};

  const kinds=await decodeMaterials(data.people,mobile,async k=>{
    const p=new Int16Array(raw,k.p,k.n*k.frames*3),n=new Int8Array(raw,k.q,k.n*k.frames*2),t=new Float32Array(k.n*k.frames*4);
    for(let i=0;i<k.n*k.frames;i++){
      t[i*4]=p[i*3]/32767*k.scale;t[i*4+1]=(p[i*3+1]/32767+.6)*k.scale;t[i*4+2]=p[i*3+2]/32767*k.scale;
      t[i*4+3]=(n[i*2]+127)*256+n[i*2+1]+127;
    }
    const poses=new T.DataTexture(t,k.n,k.frames,T.RGBAFormat,T.FloatType);poses.needsUpdate=true;
    const map=k.map.isCompressedTexture?k.map:new T.Texture(await createImageBitmap(
      new Blob([bytes64(k.map)],{type:'image/webp'}),{colorSpaceConversion:'none',premultiplyAlpha:'none'}));
    map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.needsUpdate=true;
    if(!map.isCompressedTexture)map.onUpdate=()=>{map.image.close();map.onUpdate=null};
    k.map=null;
    const material=new T.MeshLambertMaterial({map,alphaTest:.45,side:T.DoubleSide});
    material.onBeforeCompile=s=>posed(s,poses);material.customProgramCacheKey=()=>'life-person';
    const uv=new T.BufferAttribute(new Uint16Array(raw,k.uv,k.n*2),2,true),corner=new T.BufferAttribute(Float32Array.from({length:k.n},(_,i)=>i),1);
    const shape=(o,faces)=>{
      const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(k.n*3),3));
      g.setAttribute('uv',uv);g.setAttribute('corner',corner);g.setIndex(new T.BufferAttribute(new Uint16Array(raw,o,faces*3),1));return g;
    };
    return {...k,poses,cast:silhouette(poses,group,shape(k.j,k.far),70),near:crowd(shape(k.i,k.faces),material,48,group,'Person'),far:crowd(shape(k.j,k.far),material,70,group,'Person'),speed:k.stride/k.period};
  });
  const makes=Object.fromEntries(Object.entries(data.vehicles).map(([name,v])=>{
    const material=new T.MeshLambertMaterial();material.onBeforeCompile=painted;material.customProgramCacheKey=()=>'life-vehicle';
    const shape=(s,index)=>{
      const g=new T.BufferGeometry(),q=new Int16Array(raw,s.p,s.n*3),p=new Float32Array(s.n*3);for(let i=0;i<p.length;i++)p[i]=q[i]/2000;
      g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(raw,s.q,s.n*3),3,true));
      g.setAttribute('paint',new T.BufferAttribute(new Uint8Array(raw,s.c,s.n*4),4,true));g.setAttribute('gloss',new T.BufferAttribute(new Uint8Array(raw,s.g,s.n),1,true));
      if(index)g.setIndex(new T.BufferAttribute(new Uint16Array(raw,s.i,s.faces*3),1));return g;
    };
    const sets=[crowd(shape(v,true),material,24,group,'Vehicle'),crowd(shape(v.far),material,110,group,'Vehicle')];
    for(const s of sets){s.tone=new T.InstancedBufferAttribute(new Float32Array(s.mesh.instanceMatrix.count*3),3);s.tone.setUsage(T.DynamicDrawUsage);s.mesh.geometry.setAttribute('tone',s.tone)}
    // Both meshes and the contact patch rotate about the road sample.
    let radius=Math.hypot(v.size[0]*.56,v.size[2]*.625);
    for(const {mesh} of sets){
      const g=mesh.geometry;
      g.computeBoundingSphere();
      radius=Math.max(radius,g.boundingSphere.center.length()+g.boundingSphere.radius);
    }
    return [name,{near:sets[0],far:sets[1],size:v.size,radius:radius+.1}];
  }));

  const folk=[],cars=[];
  const pick=()=>kinds[Math.floor(random()*kinds.length)];
  for(const w of data.walks.map(line)){
    fitPath(w.p);
    // One pace per path keeps people from walking through each other.
    let s=random()*20,back=random()<.5;
    const mates=kinds,k=mates[Math.floor(random()*mates.length)];
    for(;s<w.length;s+=10+random()*24){
      const other=mates.filter(m=>Math.abs(m.speed-k.speed)<.1);
      folk.push({kind:other[Math.floor(random()*other.length)],speed:k.speed,path:w,s,back,phase:random(),size:.93+random()*.12,dye:dyes[Math.floor(random()*dyes.length)]});
    }
  }
  for(const centre of data.spots){
    if(random()<.2)continue;
    const [x,y,z,turn,n,face]=groupCentre(centre);
    // Two or three people talking, or one looking at a phone.
    for(let i=0;i<n;i++){
      const a=face+i/n*Math.PI*2,r=n===1?0:.42+.08*n;
      folk.push({kind:pick(),at:[x+Math.cos(a)*r,y,z+Math.sin(a)*r],yaw:n===1?turn:Math.atan2(-Math.cos(a),-Math.sin(a))+(random()-.5)*.4,clip:random()<.5?0:1,phase:random(),size:.93+random()*.12,dye:dyes[Math.floor(random()*dyes.length)]});
    }
  }
  for(const r of data.roads){
    const path=line(r),speed=r.slow?4.6:8.2;
    for(let s=random()*30;s<path.length;){
      const u=random(),make=r.slow?(u<.45?'taxi':u<.85?'car':'van'):r.big?(u<.32?'taxi':u<.64?'car':u<.76?'van':u<.89?'minibus':'bus'):(u<.35?'taxi':u<.8?'car':'van');
      cars.push({make:makes[make],path,s,speed,tone:tones[Math.floor(random()*tones.length)]});
      s+=makes[make].size[0]+(r.slow?45:14)+random()*(r.slow?80:44);
    }
  }
  const ground=contact(420,group,false),under=contact(cars.length,group,true);
  const spot=new T.Vector3(),ahead=new T.Vector3(),m=new T.Matrix4(),x=new T.Vector3(),y=new T.Vector3(0,1,0),z=new T.Vector3();
  function sample({p,step},s,out){
    const u=Math.max(0,Math.min(p.length/3-1.001,s/step)),i=Math.floor(u),f=u-i;
    return out.set(p[i*3]+(p[i*3+3]-p[i*3])*f,p[i*3+1]+(p[i*3+4]-p[i*3+1])*f,p[i*3+2]+(p[i*3+5]-p[i*3+2])*f);
  }
  const view=new T.Frustum(),projection=new T.Matrix4(),bounds=new T.Sphere();
  function visible(radius){
    bounds.center.copy(spot);bounds.radius=radius;
    return view.intersectsSphere(bounds);
  }
  // Reserve the original slot even behind the camera. Otherwise a turn can
  // change somebody else's level of detail or the order of contact shadows.
  function put(set,seen,matrix,a,b,mix,shown,dye){
    if(set.used>=set.mesh.instanceMatrix.count)return false;
    set.used++;
    if(!seen)return true;
    const i=set.mesh.count;
    matrix.toArray(set.mesh.instanceMatrix.array,i*16);set.gait.setXYZW(i,a,b,mix,shown);if(dye)set.mesh.dress.setXYZ(i,dye.r,dye.g,dye.b);set.mesh.count++;return true;
  }
  const sets=[ground,under,...kinds.flatMap(k=>[k.near,k.far,k.cast]),...Object.values(makes).flatMap(k=>[k.near,k.far])];
  let clock=0;const shear=new T.Matrix4();
  // Positions follow the frames already being drawn. A still view costs nothing.
  function update(camera,delta,sun){
    clock+=delta;
    for(const s of sets)s.used=s.mesh.count=0;
    camera.updateMatrixWorld();
    view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const eye=camera.position;
    const slope=sun?.y>.12?Math.hypot(sun.x,sun.z)/sun.y:0;
    for(const f of folk){
      const {kind}=f;let yaw=f.yaw,shown=1;
      if(f.path){
        const L=f.path.length,d=(f.s+clock*f.speed)%L,s=f.back?L-d:d;
        sample(f.path,s,spot);
        if(spot.distanceToSquared(eye)>SHOW*SHOW)continue;
        sample(f.path,s+(f.back?-.6:.6),ahead);
        if(ahead.distanceToSquared(spot)<.01)sample(f.path,s+(f.back?.6:-.6),ahead).sub(spot).negate().add(spot);
        yaw=Math.atan2(ahead.x-spot.x,ahead.z-spot.z);
        shown=Math.min(1,d/1.4,(L-d)/1.4);
      }else{
        spot.fromArray(f.at);
        if(spot.distanceToSquared(eye)>SHOW*SHOW)continue;
      }
      placeFeet(spot);
      const away=Math.hypot(spot.x-eye.x,spot.z-eye.z),level=Math.abs(eye.y-spot.y-1.6)<2;
      const apart=spot.distanceTo(eye);
      // Step aside for the walk itself.
      if(level)shown=Math.min(shown,(away-.55)/.5);
      shown=Math.min(shown,(SHOW-apart)/25);
      if(shown<=0)continue;
      // Every blended pose is inside the signed 16-bit decode box
      // (±1, -0.4…1.6, ±1) scaled by the model and student. A low sun
      // can project a silhouette into view from beyond the left/right edge.
      const size=kind.scale*f.size;
      const seen=visible(Math.max(.7,2.15*size));
      m.makeRotationY(yaw).scale(x.setScalar(f.size)).setPosition(spot);
      let a,b,mix;
      if(f.path){const u=((clock/kind.period*(f.speed/kind.speed||1)+f.phase)%1)*16;a=Math.floor(u);b=(a+1)%16;mix=u-a}
      else{const u=(clock/2.1+f.phase*10)%10,w=u<5?u:10-u;a=Math.min(4,Math.floor(w));mix=w-a;mix=mix*mix*(3-2*mix);a+=16+f.clip*6;b=a+1}
      const close=apart<NEAR&&put(kind.near,seen,m,a,b,mix,shown,f.dye)||put(kind.far,seen,m,a,b,mix,shown,f.dye);
      if(sun?.y>.12&&apart<80){
        const g=spot.y+.018,u=sun.x/sun.y,v=sun.z/sun.y;
        const cast=seen||visible(1.42*size+.02+(1.61*size+.02)*slope);
        shear.set(1,-u,0,u*g, 0,0,0,g, 0,-v,1,v*g, 0,0,0,1);put(kind.cast,cast,shear.multiply(m),a,b,mix,shown);
      }
      if(close&&apart<90){m.makeScale(.95,1,.95).setPosition(spot.x,spot.y+.012,spot.z);put(ground,seen,m,0,0,0,shown)}
    }
    for(const c of cars){
      const L=c.path.length,s=(c.s+clock*c.speed)%L;
      sample(c.path,s,spot);
      const apart=spot.distanceTo(eye);if(apart>CAR_SHOW)continue;
      const half=c.make.size[0]*.32;
      sample(c.path,Math.min(L,s+half),x);sample(c.path,Math.max(0,s-half),ahead);
      x.sub(ahead);if(x.lengthSq()<.01)continue;x.normalize();
      z.crossVectors(x,y.set(0,1,0)).normalize();y.crossVectors(z,x);
      const shown=Math.min(1,s/5,(L-s)/5,(apart-2.5)/1.5);if(shown<=0)continue;
      m.makeBasis(x,y,z).setPosition(spot.x,spot.y+.03,spot.z);
      const seen=visible(c.make.radius);
      let set=c.make.near;
      if(apart>CAR_NEAR||!put(set,seen,m,0,0,0,shown)){set=c.make.far;if(!put(set,seen,m,0,0,0,shown))continue}
      if(seen)set.tone.setXYZ(set.mesh.count-1,c.tone.r,c.tone.g,c.tone.b);
      m.scale(ahead.set(c.make.size[0]*1.12,1,c.make.size[2]*1.25)).setPosition(spot.x+y.x*.02,spot.y+.045,spot.z+y.z*.02);put(under,seen,m,0,0,0,shown);
    }
    for(const s of sets){s.mesh.instanceMatrix.needsUpdate=true;s.gait.needsUpdate=true;if(s.mesh.dress)s.mesh.dress.needsUpdate=true;if(s.tone)s.tone.needsUpdate=true;s.mesh.visible=s.mesh.count>0}
  }
  group.userData.update=update;
  // A descent brings most of the crowd into view at once. Give the
  // renderer one person's shared skin and poses per frame beforehand.
  group.userData.prepare=async(renderer,current)=>{
    for(const {poses,near} of kinds){
      await new Promise(requestAnimationFrame);
      if(!current())return;
      renderer.initTexture(poses);
      renderer.initTexture(near.mesh.material.map);
    }
    performance.mark('atlas-people-uploaded');
  };
  group.userData.release=()=>{
    for(const k of kinds){k.poses.dispose();k.near.mesh.material.map.dispose()}
    group.traverse(o=>{if(o.isInstancedMesh){o.geometry.dispose();o.material.dispose();o.dispose()}});
    group.removeFromParent();
  };
  return group;
}

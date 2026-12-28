import * as T from 'three';
import {sceneChunk,inflate,bytes64,dispose} from './assets.js';
import {leafNoise,hills} from './canopy.js';

// The island and Kowloon stay in the HK1980 coordinate frame of the campus.
// These are separate meshes so that roads, campus picking, shadows and the
// on-device lighting tree never include a 32 km square of terrain.
const vertex=`
  #ifdef BUILDINGS
    attribute vec4 measures;
    varying vec4 building;
  #endif
  varying vec3 point;
  void main(){
    point=position;
    #ifdef BUILDINGS
      building=measures;
    #endif
    #ifdef BEDROCK
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position-vec3(0.,14.,0.),1.);
    #else
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    #endif
  }`;
const fragment=`
  uniform vec3 sun,haze;
  uniform float hour;
  uniform vec4 own;
  uniform sampler2D ownMask;
  varying vec3 point;
  #ifdef BUILDINGS
    varying vec4 building;
  #else
    uniform sampler2D district,region;
  #endif

  float hash(vec2 q){
    vec3 p=fract(vec3(q.xyx)*vec3(.1031,.103,.0973));
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
  }
  ${leafNoise}
  // Blend short-range fog into aerial perspective. Lower contrast and
  // progressively cooler colour leave silhouettes clear across the channel.
  vec3 air(vec3 surface,float distanceM){
    float nearM=min(distanceM,500.);
    float opticalDepth=nearM*nearM*1.94e-7+max(0.,distanceM-500.)*
          (hour<.5?.000118:hour<1.5?.000145:.000205);
    vec3 path=mix(haze,haze*vec3(.843,.953,1.105),smoothstep(500.,5800.,distanceM));
    return mix(path,surface,exp(-opticalDepth));
  }
  vec3 diffuse(vec3 n){
    float light=max(0.,dot(sun,n));
    vec3 top=hour<.5?vec3(.687,.752,.84):hour<1.5?vec3(.68,.681,.77):vec3(.19,.21,.4);
    vec3 key=hour<.5?vec3(1.04,.92,.775):hour<1.5?vec3(1.47,.94,.52):vec3(.71,.351,.23);
    return top*(.851+.147*n.y)+key*light;
  }
  #ifdef BUILDINGS
  // Storey pitch is geometric data where supplied. The curtain wall pattern
  // is a distance-filtered material, not an inventory of individual windows.
  vec3 facade(vec3 n,vec3 look,float d){
    float base=building.x*.1,roof=building.y*.1,pitch=max(.5,building.z*.01);
    float band=floor((building.w+.25)/16000.);
    vec2 id=vec2(building.w,roof);
    float family=hash(id);
    if(band>2.5)return vec3(.44,.463,.475)*diffuse(n);
    vec3 stone=mix(vec3(.341,.314,.28),vec3(.621,.602,.554),hash(id.yx));
    stone*=mix(vec3(.907,.914,.945),vec3(1.144,.86,.777),family);
    bool office=band>.5&&band<1.5;
    vec3 glass=mix(vec3(.061,.12,.151),vec3(.161,.218,.25),family);
    vec3 light=diffuse(n);
    vec2 side=vec2(-n.z,n.x)*inversesqrt(max(.000001,dot(n.xz,n.xz)));
    vec2 uv=vec2(dot(point.xz,side)/(office?1.59:2.43+family*.96),(point.y-base)/pitch);
    vec2 gradient=fwidth(uv);
    vec2 local=abs(fract(uv)-.5);
    float detail=1.-smoothstep(.32,1.28,max(gradient.x,gradient.y));
    vec2 margin=office?vec2(.461,.397):vec2(.346,.276);
    vec2 aa=min(gradient*.42+.004,vec2(.35));
    vec2 clear=1.-smoothstep(margin-aa,margin+aa,local);
    float room=hash(floor(uv)+id);
    float pane=mix(4.*margin.x*margin.y,clear.x*clear.y,detail);
    vec3 reflection=mix(glass,haze,.14*pow(max(0.,1.-abs(dot(n,look))),2.));
    reflection*=mix(1.,.44+room,detail);
    float wall=1.-smoothstep(.57,.86,abs(n.y));
    vec3 face=mix(stone*light,reflection*(.66+.44*light),pane);
    if(hour>1.5)face+=vec3(1.,.62,.263)*pane*detail*step(.793,room);
    vec3 top=vec3(.242,.263,.261)*light;
    float ambient=mix(.58,1.,smoothstep(base,roof,point.y));
    return mix(top,face,wall)*ambient;
  }
  #else
  vec3 coast(vec3 n,vec3 look,float d){
    vec2 p=point.xz;
    vec2 cityUV=(p+vec2(2000.,2000.))/vec2(3750.,3000.);
    float edge=min(min(cityUV.x,cityUV.y),min(1.-cityUV.x,1.-cityUV.y));
    vec3 regional=texture2D(region,p/32000.+.5).rgb;
    vec3 local=texture2D(district,cityUV).rgb;
    vec3 albedo=mix(regional,local,smoothstep(0.,.031,edge));
    // Blurred roofs, courts and boats leave coloured smears on the page. Land
    // without woods is only ever stone, dry earth or grass.
    {
      float l=dot(albedo,vec3(.2126,.7152,.0722)),grass=smoothstep(.96,1.1,albedo.g/max(.004,max(albedo.r,albedo.b)));
      vec3 plain=l*mix(vec3(1.03,.99,.92),vec3(.86,1.09,.52),grass);
      float scrub=smoothstep(7.,22.,point.y)*smoothstep(.995,.93,n.y)*(1.-smoothstep(3500.,7000.,d));
      float tuft=leaves(point/vec3(6.)),patchy=leaves(point/45.);
      vec3 low_=mix(vec3(.05,.078,.024),vec3(.115,.128,.056),clamp(tuft*.7+patchy*.6-.2,0.,1.));
      albedo=mix(albedo,min(plain,vec3(.3)),.82);
      albedo=mix(albedo,low_,scrub*.85);
    }
    // Pale concrete in the aerial photograph is already sunlit.
    float pale=smoothstep(.12,.46,dot(albedo,vec3(.2126,.7152,.0722)));
    // The satellite page is a few metres per pixel. Wooded slopes get their
    // crowns back: relief, shade between them and a mix of species.
    float wooded=(1.-smoothstep(.1,.2,dot(albedo,vec3(.2126,.7152,.0722))))*smoothstep(.98,1.12,albedo.g/max(.004,max(albedo.r,albedo.b*.92)))*smoothstep(4.,14.,point.y);
    // Cloud shadow and deep shade on the page are still hillside.
    wooded=max(wooded,(1.-smoothstep(.012,.035,dot(albedo,vec3(.2126,.7152,.0722))))*smoothstep(14.,40.,point.y));
    if(wooded>.01){
      float w1=1.-smoothstep(2200.,6500.,d),w2=1.-smoothstep(900.,2600.,d);
      vec3 a=point/vec3(9.),b=point/vec3(4.1)+5.;const float e=.3;
      float c1=leaves(a),c2=leaves(b),grove=leaves(point/70.),stand=leaves(point/260.);
      vec3 bump=vec3(leaves(a+vec3(e,0,0))-c1,leaves(a+vec3(0,e,0))-c1,leaves(a+vec3(0,0,e))-c1)*2.5*w1
        +vec3(leaves(b+vec3(e,0,0))-c2,leaves(b+vec3(0,e,0))-c2,leaves(b+vec3(0,0,e))-c2)*1.6*w2;
      n=normalize(n-bump*wooded);
      vec3 forest=mix(vec3(.022,.046,.016),vec3(.058,.084,.026),clamp(grove*.75+stand*.5-.12+(c1-.5)*.5*w1,0.,1.));
      forest*=mix(1.,.45+1.1*c1,w1)*mix(1.,.7+.6*c2,w2);
      forest*=clamp(dot(albedo,vec3(.2126,.7152,.0722))/.052,.8,1.35);
      albedo=mix(albedo,forest,wooded*.88);
    }
    vec3 rock=albedo*diffuse(n)*mix(1.26,.62,pale);
    float low=1.-smoothstep(1.21,2.92,point.y);
    if(low<=0.)return rock;
    // Long chop, short ripples and wind bands. Mip and derivative filtering
    // hold the horizon steady during a walk, even when looking along the sea.
    float ripples=sin(p.y*.56+sin(p.x*.049)*1.41)*.35+sin(dot(p,vec2(.16,.267)))*.28;
    ripples*=1.-smoothstep(1350.,4400.,d);
    float wave=hash(floor(p*vec2(.043,.17)))-.5;
    float fresnel=pow(1.-clamp(look.y,0.,1.),4.);
    vec3 water=mix(vec3(.028,.131,.146),vec3(.116,.231,.257),fresnel);
    water*=.861+1.31*albedo.g+.106*ripples+.123*wave;
    vec3 vn=normalize(vec3(wave*.093,1.,ripples*.145));
    float glint=pow(max(0.,dot(reflect(-look,vn),sun)),150.);
    water+=vec3(1.32,1.21,.84)*glint;
    if(hour>1.5)water*=vec3(.26,.28,.46);
    else if(hour>.5)water=mix(water,vec3(.365,.251,.185),.36);
    return mix(rock,water,low);
  }
  #endif
  void main(){
    // A campus with its own survey ground replaces the regional model there.
    #ifndef BEDROCK
    if(own.z>0.){
      vec2 inside=(point.xz-own.xy)/own.zw;
      if(all(greaterThan(inside,vec2(0.)))&&all(lessThan(inside,vec2(1.)))&&texture2D(ownMask,inside).r>.5&&point.y>1.35)discard;
    }
    #endif
    vec3 delta=cameraPosition-point;
    float d=length(delta);
    vec3 look=delta/d;
    // Subpixel facades can collapse at the far edge of the district.
    vec3 raw=cross(dFdx(point),dFdy(point));
    vec3 n=dot(raw,raw)>1.e-12?normalize(raw):vec3(0.,1.,0.);
    if(dot(n,look)<0.)n=-n;
    #ifdef BUILDINGS
      vec3 c=facade(n,look,d);
    #else
      vec3 c=coast(n,look,d);
    #endif
    if(any(isnan(c))||any(isinf(c)))c=haze;
    gl_FragColor=vec4(air(c,d),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

async function colourMap(text){
  const map=text.isCompressedTexture?text:new T.Texture(await createImageBitmap(
    new Blob([bytes64(text)],{type:'image/webp'}),{colorSpaceConversion:'none'}));
  map.colorSpace=T.SRGBColorSpace;map.flipY=false;map.anisotropy=2;map.needsUpdate=true;
  return map;
}
export function decodeSector(part,raw){
  const {n,count,o,lo,sz,terrain}=part;
  const source=new Uint16Array(raw,o,n*(terrain?3:7));
  const positions=new Float32Array(n*3);
  const measures=terrain?null:new Uint16Array(n*4);
  for(let i=0;i<n;i++){
    positions[3*i]=lo[0]+source[i]*sz[0]/65535;
    positions[3*i+1]=lo[2]+source[i+2*n]*sz[2]/65535;
    positions[3*i+2]=-(lo[1]+source[i+n]*sz[1]/65535);
    if(measures)for(let k=0;k<4;k++)measures[4*i+k]=source[i+n*(k+3)];
  }
  const Uint=n>65535?Uint32Array:Uint16Array;
  const chain=new Uint(raw,part.index,count);
  const index=new Uint(count);
  for(let i=0;i<count;i++){
    index[i]=(i?index[i-1]:0)+chain[i];
    if(index[i]>=n)throw new Error('Invalid harbour triangle');
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(positions,3));
  if(measures)geo.setAttribute('measures',new T.BufferAttribute(measures,4));
  geo.setIndex(new T.BufferAttribute(index,1));geo.computeBoundingSphere();
  return geo;
}
// The campus's own ground seen from above, drawn in slightly so the regional
// slope always passes beneath its edge.
function footprint(own){
  if(!own.length)return{own:{value:new T.Vector4()},ownMask:{value:null}};
  const box=new T.Box3();for(const o of own)box.expandByObject(o);
  box.expandByScalar(16);
  const size=box.getSize(new T.Vector3()),wide=1024,high=1024,sx=wide/size.x,sz=high/size.z;
  const c=new OffscreenCanvas(wide,high).getContext('2d',{willReadFrequently:true}),v=new T.Vector3();
  c.fillStyle='#000';c.fillRect(0,0,wide,high);c.fillStyle='#fff';c.beginPath();
  for(const o of own){
    const at=o.geometry.attributes.position,index=o.geometry.index,n=index?index.count:at.count,q=new Float32Array(at.count*2);
    for(let i=0;i<at.count;i++){v.fromBufferAttribute(at,i).applyMatrix4(o.matrixWorld);q[2*i]=(v.x-box.min.x)*sx;q[2*i+1]=(v.z-box.min.z)*sz}
    for(let i=0;i<n;i+=3){
      const p=[0,1,2].map(k=>2*(index?index.getX(i+k):i+k)),turn=(q[p[1]]-q[p[0]])*(q[p[2]+1]-q[p[0]+1])-(q[p[2]]-q[p[0]])*(q[p[1]+1]-q[p[0]+1])>0;
      if(turn)p.reverse();
      c.moveTo(q[p[0]],q[p[0]+1]);c.lineTo(q[p[1]],q[p[1]+1]);c.lineTo(q[p[2]],q[p[2]+1]);c.closePath();
    }
  }
  c.fill();
  const seen=c.getImageData(0,0,wide,high).data,r=Math.max(1,Math.round(4*sx)),near=new Uint8Array(wide*high),out=new Uint8Array(wide*high);
  // Close hairline seams, then draw the edge in by r cells.
  const pass=(from,to,step,line,lines,cells,want,reach)=>{for(let l=0;l<lines;l++){let run=1e9;const s=l*line;
    for(let i=0;i<cells;i++){run=from[s+i*step]===want?0:run+1;if(run<=reach)to[s+i*step]=want}
    run=1e9;for(let i=cells-1;i>=0;i--){run=from[s+i*step]===want?0:run+1;if(run<=reach)to[s+i*step]=want}}};
  for(let i=0;i<near.length;i++)near[i]=seen[4*i]>90?255:0;
  for(const [want,reach] of [[255,r],[0,2*r]]){out.set(near);pass(near,out,1,wide,high,wide,want,reach);near.set(out);pass(out,near,wide,1,wide,high,want,reach)}
  // Buildings leave holes in the ground. Whatever the outside cannot reach
  // belongs to the campus.
  const open=[0];out.fill(255);out[0]=0;
  while(open.length){
    const i=open.pop(),x=i%wide,y=(i-x)/wide;
    for(const j of [x?i-1:-1,x<wide-1?i+1:-1,y?i-wide:-1,y<high-1?i+wide:-1])if(j>=0&&out[j]&&!near[j]){out[j]=0;open.push(j)}
  }
  near.set(out);
  const mask=new T.DataTexture(near,wide,high,T.RedFormat);mask.magFilter=mask.minFilter=T.LinearFilter;mask.needsUpdate=true;
  return{own:{value:new T.Vector4(box.min.x,box.min.z,size.x,size.z)},ownMask:{value:mask}};
}
// Where the survey sheet ends, its ground continues down into the hillside.
function edging(own){
  const p=[],near=v=>Math.round(v*5);
  const seen=new Map(),v=new T.Vector3();
  for(const o of own){
    const at=o.geometry.attributes.position,index=o.geometry.index,n=index?index.count:at.count,q=[],id=[];
    for(let i=0;i<at.count;i++){v.fromBufferAttribute(at,i).applyMatrix4(o.matrixWorld);q.push([v.x,v.y,v.z]);id.push(near(v.x)+','+near(v.y)+','+near(v.z))}
    for(let i=0;i<n;i+=3)for(let k=0;k<3;k++){
      const a=index?index.getX(i+k):i+k,b=index?index.getX(i+(k+1)%3):i+(k+1)%3;
      if(id[a]===id[b])continue;
      const back=id[b]+'|'+id[a],on=id[a]+'|'+id[b];
      if(seen.has(back))seen.set(back,null);else if(seen.has(on))seen.set(on,null);else seen.set(on,[q[a],q[b]]);
    }
  }
  for(const e of seen.values())if(e){
    const [a,b]=e,da=a[1]-22,db=b[1]-22;
    p.push(...a,a[0],da,a[2],...b,...b,a[0],da,a[2],b[0],db,b[2]);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();
  const o=new T.Mesh(g,new T.MeshLambertMaterial({color:0x6d6c58,side:T.DoubleSide}));
  o.name='Survey edge';o.raycast=()=>{};return o;
}
export async function harbour(own=[],withHills=true){
  const {parts,raw,textures,refine}=await sceneChunk('harbour',JSON.parse(document.documentElement?.dataset?.structures||'{}').harbour);
  const buffer=await inflate(raw);
  const group=new T.Group();
  if(refine)group.userData.refine=refine;
  group.name='Victoria Harbour';group.userData.noTrace=true;
  const u={sun:{value:new T.Vector3()},haze:{value:new T.Color()},hour:{value:0},...footprint(own)};
  const options={vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide};
  const [district,region]=await Promise.all(textures.map(colourMap)),wooded=withHills?await hills():null;
  const town=new T.ShaderMaterial({...options,uniforms:u,defines:{BUILDINGS:1}});
  const ground=new T.ShaderMaterial({...options,uniforms:{...u,district:{value:district},region:{value:region}}});
  try{
    for(const part of parts){
      const surface=new T.Mesh(decodeSector(part,buffer),part.terrain?ground:town);
      surface.name=part.terrain?'Territory':'District';
      surface.renderOrder=part.terrain?88:87;
      surface.raycast=()=>{};
      group.add(surface);
    }
  }catch(err){dispose(group);unload();throw err;}
  function unload(){
    u.ownMask.value?.dispose();
    for(const t of [district,region]){t.image.close?.();t.dispose();}
  }
  if(wooded)group.add(wooded);
  if(own.length){
    // The regional slope carries on beneath the campus, out of sight, so no
    // sky shows where the two surfaces differ in height at the boundary.
    const bed=new T.ShaderMaterial({...options,uniforms:ground.uniforms,defines:{BEDROCK:1}}),around=new T.Box3();
    for(const o of own)around.expandByObject(o);around.expandByScalar(500);
    for(const o of group.children.filter(o=>o.name==='Territory')){
      o.geometry.computeBoundingBox();if(!o.geometry.boundingBox.intersectsBox(around))continue;
      const under=new T.Mesh(o.geometry,bed);under.name='Bedrock';under.renderOrder=89;under.raycast=()=>{};group.add(under);
    }
    group.add(edging(own));
  }
  // Neighbouring scenery stops where the campus's own survey begins.
  const cut=new Set();
  group.userData.clip=m=>{
    if(!own.length||cut.has(m))return;cut.add(m);
    const before=m.onBeforeCompile,key=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>key+'-cut';
    m.onBeforeCompile=(shader,renderer)=>{
      before.call(m,shader,renderer);shader.uniforms.own=u.own;shader.uniforms.ownMask=u.ownMask;
      shader.vertexShader='varying vec3 cutAt;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncutAt=(modelMatrix*vec4(position,1.)).xyz;');
      shader.fragmentShader='varying vec3 cutAt;uniform vec4 own;uniform sampler2D ownMask;\n'+shader.fragmentShader.replace('void main() {',`void main() {
        {vec2 within=(cutAt.xz-own.xy)/own.zw;if(all(greaterThan(within,vec2(0.)))&&all(lessThan(within,vec2(1.)))&&texture2D(ownMask,within).r>.5)discard;}`);
    };
  };
  group.userData.release=unload;
  group.userData.update=world=>{
    group.visible=world.layers.visible&&!world.inside&&world.mode!=='map';
    u.sun.value.copy(world.direction);
    u.haze.value.copy(world.scene.background);
    u.hour.value={noon:0,warm:1,dusk:2}[world.quality];
  };
  return group;
}

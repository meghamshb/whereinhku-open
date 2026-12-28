import * as T from 'three';
import {chunk,inflate} from './assets.js';
import {SPECIES,WOODLAND} from './species.js';
import {sprays as clump} from './precinct/roadside.js';
import {leafPage,detailedTrees} from './precinct/trees.js';
import {prepareScene} from './precinct/prepareBeds.js';
import {canopyGrid} from './renderer/canopyGrid.js';
import {leafCut} from './precinct/leaves.js';

// Closed woodland on the slopes, grown over the survey ground crown by crown.
const ready={};
export const woodland=(name='canopy')=>ready[name]??=chunk(name,JSON.parse(document.documentElement.dataset.structures||'{}')[name]).then(async info=>{
  const [raw,crowns]=await Promise.all([inflate(info.data),inflate(info.crowns)]),plants=new Float32Array(await inflate(info.plants)),{n,size:[W,H],at}=info;
  const mask=new Uint8Array(raw,n*7);
  const inside=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&mask[j*W+i>>3]>>(j*W+i&7)&1;
  return {info,raw,crowns:new Float32Array(crowns),inside,plants,edge:info.edge,
    // True where a lone survey tree would stand inside the closed canopy.
    covers(e,north){
      const i=Math.round(e-at[0]),j=Math.round(north-at[1]);
      return inside(i,j)&&inside(i+3,j)&&inside(i-3,j)&&inside(i,j+3)&&inside(i,j-3);
    }};
}).catch(error=>{delete ready[name];console.warn('Woodland unavailable',error);return null});

export async function prepareCanopy(wood,main=false){
  if(!wood||!/^https?:$/.test(globalThis.location?.protocol)||
      !globalThis.matchMedia?.('(pointer: coarse)').matches||Math.min(innerWidth,innerHeight)>760)return null;
  const {n,size,at,lo,span,step}=wood.info;
  const info={n,size,at,lo,span,step};
  return prepareScene('canopy',{info,raw:wood.raw,main});
}

// The hills around the campus sheets, on a coarser grid.
export async function hills(){
  try{
    const group=new T.Group();group.name='Wooded hills';
    for(const info of await chunk('hills',JSON.parse(document.documentElement.dataset.structures||'{}').hills)){
      const wood={info,raw:await inflate(info.data)};
      const prepared=await prepareCanopy(wood);
      group.add(canopy(wood,null,{prepared}));
    }
    return group;
  }catch(error){console.warn('Hills unavailable',error);return null}
}
export function canopy({info,raw,crowns,plants},models,{main=false,lite=false,prepared}={}){
  const {n,step=1}=info;
  // When models fail to load there are no replacement trees for the openings.
  const cut=Boolean(main&&models);
  const {p,normal,leaf,colour,tiles,sites,removed}=prepared?.main===cut
    ?prepared:canopyGrid({info,raw,main:cut});
  const group=new T.Group();group.name='Woodland';
  if(cut){
    // Use an independent seed so an extra stem here never rotates trees
    // elsewhere. The model pack owns the branch solids and walking leaves.
    let seed=821;
    const turn=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    // Keep these few path-side trunks on touch too. A lower triangle
    // budget should not reinstate the canopy wall across a bench.
    for(const tree of detailedTrees(sites,turn,models,null,!lite))group.add(tree);
  }
  const shared={position:new T.BufferAttribute(p,3),normal:new T.BufferAttribute(normal,3),leaf:new T.BufferAttribute(leaf,4,true),photo:new T.BufferAttribute(colour,4,true)};
  const material=foliage(step>1);
  for(const {index,count,lo,hi} of tiles){
    const g=new T.BufferGeometry();
    for(const name in shared)g.setAttribute(name,shared[name]);
    g.setIndex(new T.BufferAttribute(index,1));
    const box=new T.Box3(new T.Vector3(...lo),new T.Vector3(...hi));
    g.boundingBox=box;g.boundingSphere=box.getBoundingSphere(new T.Sphere());
    const o=new T.Mesh(g,material);
    o.name='Woodland';o.castShadow=o.receiveShadow=step===1;o.raycast=()=>{};
    o.userData={kind:'tree',part:'canopy',noTrace:true};
    if(index.length>count){
      g.setDrawRange(0,count);
      o.onBeforeRender=(r,scene,camera)=>{
        const s=g.boundingSphere,far=Math.hypot(camera.matrixWorld.elements[12]-s.center.x,camera.matrixWorld.elements[13]-s.center.y,camera.matrixWorld.elements[14]-s.center.z)-s.radius>(o.coarse?150:165);
        if(far!==o.coarse){o.coarse=far;far?g.setDrawRange(count,Infinity):g.setDrawRange(0,count)}
      };
    }
    group.add(o);
  }
  if(models&&!lite){sprays(group,crowns,models);undergrowth(group,plants,models);cover(group,{p,normal,leaf,colour,n,removed},models)}
  return group;
}
// Each crown wears the leaves of its own species.
function sprays(group,crowns,{forms,foliage}){
  const cells=new Map(),t=new T.Object3D(),tint=new T.Color();
  for(let i=0;i<crowns.length;i+=6){
    const key=[crowns[i+5]>>5,Math.floor(crowns[i]/160),Math.floor(crowns[i+1]/160)].join();
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push(i);
  }
  for(const [key,list] of cells){
    const name=WOODLAND[+key.split(',')[0]],{tint:c,vary:v}=SPECIES[name],shape=forms.get(name+'_distance');
    const box=shape.leaves.boundingBox,mid=(box.min.y+box.max.y)/2,half=(box.max.y-box.min.y)/2;
    const o=new T.InstancedMesh(shape.leaves,foliage,list.length);
    list.forEach((i,k)=>{
      const [e,n,top,r,rise,tone]=crowns.subarray(i,i+6),s=r*2.85/shape.width,y=Math.max(rise,r*.5)*1.05/half,f=tone%32/31-.5;
      t.position.set(e,top-rise*.5-mid*y,-n);t.rotation.y=i*2.4;t.scale.set(s,y,s);t.updateMatrix();o.setMatrixAt(k,t.matrix);
      tint.setHSL(c[0]+f*v[0],c[1]+.12,c[2]+f*v[2]*1.3,T.SRGBColorSpace);
      o.setColorAt(k,tint.multiplyScalar(1.75));
    });
    o.name='Woodland';o.receiveShadow=true;o.castShadow=false;o.raycast=()=>{};
    o.userData={kind:'tree',part:'leaves',noTrace:true};
    group.add(o);
  }
}
// Azalea, ivy tree saplings and fig scrub on the banks beside the roads.
function undergrowth(group,plants,{foliage}){
  let seed=771;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const shapes=[7,3,6].map(page=>clump(rand,page,10)),cells=new Map(),t=new T.Object3D(),tint=new T.Color();
  const tints=[[.242,.3,.27],[.236,.3,.3],[.258,.26,.262]];
  for(let i=0;i<plants.length;i+=5){
    const key=[plants[i+4],Math.floor(plants[i]/120),Math.floor(plants[i+1]/120)].join();
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push(i);
  }
  for(const [key,list] of cells){
    const kind=+key.split(',')[0],o=new T.InstancedMesh(shapes[kind],foliage,list.length),c=tints[kind];
    list.forEach((i,k)=>{
      const [e,n,z,r]=plants.subarray(i,i+4);
      t.position.set(e,z+r*.42,-n);t.rotation.set((rand()-.5)*.5,rand()*6.283,(rand()-.5)*.5);t.scale.set(r*(.9+.3*rand()),r*(.7+.35*rand()),r);t.updateMatrix();o.setMatrixAt(k,t.matrix);
      tint.setHSL(c[0]+(rand()-.5)*.04,c[1]+(rand()-.5)*.1,c[2]+(rand()-.5)*.1,T.SRGBColorSpace);o.setColorAt(k,tint.multiplyScalar(1.75));
    });
    o.name='Undergrowth';o.receiveShadow=true;o.castShadow=false;o.raycast=()=>{};
    o.userData={kind:'tree',part:'leaves',noTrace:true};
    group.add(o);
  }
}
export const leafNoise=`
  float leafHash(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
  float leaves(vec3 p){
    vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(mix(leafHash(i),leafHash(i+vec3(1,0,0)),f.x),mix(leafHash(i+vec3(0,1,0)),leafHash(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(leafHash(i+vec3(0,0,1)),leafHash(i+vec3(1,0,1)),f.x),mix(leafHash(i+vec3(0,1,1)),leafHash(i+vec3(1,1,1)),f.x),f.y),f.z);
  }
`;
const greens=`
      // Boughs, sprays and leaves. Each fades before it is finer than a pixel.
      float w1=1.-smoothstep(350.,1100.,away),w2=1.-smoothstep(120.,420.,away),w3=1.-smoothstep(30.,130.,away);
      float n1=leaves(vAt*.95),n2=leaves(vAt*2.7+7.),n3=leaves(vAt*8.3+3.);
      float clump=(n1-.5)*w1+(n2-.5)*.9*w2+(n3-.5)*.9*w3;
      #ifdef FAR
        // Groups of crowns stay readable across the valley, single leaves do not.
        float w0=1.-smoothstep(900.,3200.,away),n0=leaves(vAt*.31+11.);
        clump=clump*.7+(n0-.5)*.62*w0+(leaves(vAt*.012)-.5)*.35;
      #endif
      vec3 young=vec3(.098,.15,.036),old=vec3(.03,.066,.022),olive=vec3(.088,.1,.036);
      vec3 green=mix(old,young,smoothstep(.1,1.,vLeaf.r));
      // Yellow-green camphor and bamboo through to blue-green laurels.
      green=mix(green,olive,(1.-smoothstep(.15,.6,vLeaf.b))*.65);
      green*=mix(vec3(1.16,1.05,.8),vec3(.8,.96,1.2),smoothstep(.1,.9,vLeaf.b))*mix(.74,1.3,vLeaf.a);
      vec3 seen=pow(max(vPhoto,vec3(.02)),vec3(2.2));
      green*=mix(1.,clamp(dot(seen,vec3(.2126,.7152,.0722))/.085,.7,1.4),.6);
      green*=1.+clump*1.25;
      green=mix(green,green*vec3(1.22,1.1,.62),clamp(clump*1.1,0.,1.));
      // Light barely reaches the gaps between crowns.
      green*=mix(1.,.24,smoothstep(.12,.95,vLeaf.g+(.5-n1)*.35*w1));
      #ifdef FAR
        green*=vec3(.6,.72,.8);
      #endif
`;
// Leafy branch ends over the whole crown surface, so a crown has a broken,
// leafy outline and real gaps instead of a smooth skin.
function cover(group,{p,normal,leaf,colour,n,removed},{foliage:leaves}){
  let seed=4177;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const shape=()=>{
    const q=[],nn=[],uv=[],ix=[];
    for(let i=0;i<5;i++){
      const a=i*2.513+rand()*.5,lean=i?.75+rand()*.4:.1,out=i?.42:0,w=1.25+rand()*.3,h=1.3+rand()*.3;
      const side=new T.Vector3(-Math.sin(a),0,Math.cos(a)),along=new T.Vector3(Math.cos(a)*Math.sin(lean),Math.cos(lean)*.55,Math.sin(a)*Math.sin(lean)).normalize(),base=new T.Vector3(Math.cos(a)*out*.4,-.12,Math.sin(a)*out*.4);
      if(!i)along.set(.9,.25,.3).normalize();
      for(const [s,t] of [[0,0],[1,0],[1,1],[0,1]]){
        const v=base.clone().addScaledVector(side,(s-.5)*w).addScaledVector(along,(t-(i?.1:.5))*h);
        q.push(...v);uv.push(s,t);const m=v.clone().multiplyScalar(.75);m.y+=.8;m.normalize();nn.push(...m);
      }
      const k=i*4;ix.push(k,k+1,k+2,k,k+2,k+3);
    }
    return {q,nn,uv,ix};
  };
  const make=page=>{const {q,nn,uv,ix}=shape(),g=new T.BufferGeometry();leafPage(uv,page);
    g.setAttribute('position',new T.Float32BufferAttribute(q,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);return g};
  const pages=[7,3,6].map(make),cells=new Map();
  for(let i=0;i<n;i++){
    if(rand()>.4||leaf[i*4+1]>215)continue;
    const key=(leaf[i*4+2]*3>>8)+','+Math.floor(p[i*3]/56)+','+Math.floor(p[i*3+2]/56);
    cells.has(key)||cells.set(key,[]);cells.get(key).push(i);
  }
  const material=new T.MeshLambertMaterial({map:leaves.map,alphaTest:.3,side:T.DoubleSide});
  material.onBeforeCompile=shader=>{
    shader.uniforms.facing={value:leaves.userData.facing};
    shader.vertexShader='attribute vec4 leaf;attribute vec3 photo;varying vec4 vLeaf;varying vec3 vPhoto,vAt;varying float tip;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLeaf=leaf;vPhoto=photo;tip=position.y;vAt=(instanceMatrix*vec4(position,1.)).xyz;');
    shader.fragmentShader='uniform sampler2D facing;varying vec4 vLeaf;varying vec3 vPhoto,vAt;varying float tip;\n'+leafNoise+leafCut+shader.fragmentShader.replace('#include <map_fragment>',`
      float away=length(vViewPosition);
      vec4 sheet=texture2D(map,vMapUv,-.6);
      // Distant leaves average out to a half-empty page; keep them full.
      diffuseColor.a=sheet.a*mix(.3*leafCut(vMapUv,vViewPosition),2.1,smoothstep(60.,220.,away));
      ${greens}
      float vein=dot(sheet.rgb,vec3(.2126,.7152,.0722));
      // Each leaf is turned its own way, and takes the light accordingly.
      float turned=.5+.8*max(0.,dot(texture2D(facing,vMapUv).xyz*2.-1.,vec3(.31,.61,.73)));
      diffuseColor.rgb=green*clamp(.3+vein*2.2,.5,2.1)*turned*(.72+.5*smoothstep(-.2,.75,tip))*1.12;
    `).replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
      normal=normalize(vNormal);`);
  };
  const up=new T.Vector3(0,1,0),t=new T.Object3D(),turn=new T.Quaternion(),face=new T.Vector3(),eye=new T.Vector3();
  for(const [key,list] of cells){
    // Any leading part of the list is an even sample of the whole.
    for(let i=list.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
    const g=pages[+key.split(',')[0]].clone(),a=new Uint8Array(list.length*4),b=new Uint8Array(list.length*4),o=new T.InstancedMesh(g,material,list.length);
    let full=0;
    list.forEach(i=>{
      face.set(normal[i*3],normal[i*3+1]+.35,normal[i*3+2]).normalize();
      t.quaternion.setFromUnitVectors(up,face).multiply(turn.setFromAxisAngle(up,rand()*6.283));
      const s=1.05+rand()*.75;t.position.set(p[i*3]+rand()-.5,p[i*3+1]-.05,p[i*3+2]+rand()-.5);t.scale.set(s,s*(.8+rand()*.5),s);
      // Consume the same draws for a removed canopy cell. Otherwise a
      // local opening reshuffles the leaves on every subsequent hillside.
      if(!normal[i*3+1]&&removed.has(i))return;
      const k=full++;
      t.updateMatrix();o.setMatrixAt(k,t.matrix);
      for(let c=0;c<4;c++)a[k*4+c]=leaf[i*4+c];for(let c=0;c<3;c++)b[k*4+c]=colour[i*4+c];
    });
    if(!full)continue;
    o.count=full;
    g.setAttribute('leaf',new T.InstancedBufferAttribute(a,4,true));g.setAttribute('photo',new T.InstancedBufferAttribute(b,4,true));
    o.computeBoundingSphere();o.name='Canopy leaves';o.receiveShadow=true;o.castShadow=false;o.raycast=()=>{};o.userData={kind:'tree',part:'leaves',noTrace:true};
    o.onBeforeRender=(r,scene,camera)=>{
      const d=eye.setFromMatrixPosition(camera.matrixWorld).distanceTo(o.boundingSphere.center)-o.boundingSphere.radius;
      o.count=Math.max(1,Math.round(full*(d<90?1:T.MathUtils.clamp(1.12-d/880,.0,.98))));
    };
    group.add(o);
  }
}
function foliage(far){
  const m=new T.MeshLambertMaterial({color:0xffffff});
  if(far)m.defines={FAR:1};
  m.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec4 leaf,photo;varying vec4 vLeaf;varying vec3 vPhoto,vAt;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLeaf=leaf;vPhoto=photo.rgb;vAt=position;');
    shader.fragmentShader='varying vec4 vLeaf;varying vec3 vPhoto,vAt;\n'+leafNoise+shader.fragmentShader.replace('#include <map_fragment>',`
      float away=length(vViewPosition);
      ${greens}
      #ifndef FAR
        // Beneath the leaves it is shade.
        green*=mix(1.,.62,1.-smoothstep(260.,620.,away));
      #endif
      diffuseColor.rgb=green;
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      {
        vec3 q=vAt*.95,r=vAt*2.7+7.,s=vAt*8.3+3.;const float e=.22;
        vec3 bump=vec3(leaves(q+vec3(e,0,0))-n1,leaves(q+vec3(0,e,0))-n1,leaves(q+vec3(0,0,e))-n1)*3.1*w1;
        if(w2>0.)bump+=vec3(leaves(r+vec3(e,0,0))-n2,leaves(r+vec3(0,e,0))-n2,leaves(r+vec3(0,0,e))-n2)*2.8*w2;
        if(w3>0.)bump+=vec3(leaves(s+vec3(e,0,0))-n3,leaves(s+vec3(0,e,0))-n3,leaves(s+vec3(0,0,e))-n3)*2.2*w3;
        normal=normalize(normal-(viewMatrix*vec4(bump,0.)).xyz);
      }
    `);
  };
  return m;
}

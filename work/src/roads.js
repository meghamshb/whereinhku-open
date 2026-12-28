import * as T from 'three';
import {deckEndMask} from './precinct/flyover.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {sceneChunk,inflate,bytes64} from './assets.js';

// Surveyed kerbs, drawn as clean asphalt.
const ready={};
export const roadPlan=(name='roads')=>ready[name]??=sceneChunk(name,JSON.parse(document.documentElement.dataset.structures||'{}')[name]).then(async({box,plan,marks,water,graves:stones})=>{
  const map=plan.isCompressedTexture?plan:new T.Texture(await createImageBitmap(
    new Blob([bytes64(plan)],{type:'image/webp'}),{colorSpaceConversion:'none',premultiplyAlpha:'none'}));
  map.flipY=false;map.colorSpace=T.NoColorSpace;map.anisotropy=8;map.generateMipmaps=!map.isCompressedTexture;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true;
  // West, north, and one over each span.
  return {marks,water,stones,plan:{value:map},area:{value:new T.Vector4(box[0],-box[3],1/(box[2]-box[0]),1/(box[3]-box[1]))}};
}).catch(error=>{delete ready[name];console.warn('Road plan unavailable',error);return null});

export async function roadMarks({marks}){
  const q=new Uint16Array(await inflate(marks.data)),n=marks.n,p=new Float32Array(n*3),up=new Float32Array(n*3),index=[];
  for(let i=0;i<n;i++){
    p[i*3]=marks.lo[0]+q[i]*marks.span[0]/65535;
    p[i*3+1]=marks.lo[2]+q[2*n+i]*marks.span[2]/65535+.025;
    p[i*3+2]=-marks.lo[1]-q[n+i]*marks.span[1]/65535;
    up[i*3+1]=1;
  }
  for(let i=0;i<n;i+=4)index.push(i,i+1,i+2,i,i+2,i+3);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(up,3));g.setIndex(index);
  const o=new T.Mesh(g,new T.MeshLambertMaterial({color:0xc9c8c2,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));
  o.name='Road markings';o.receiveShadow=true;o.raycast=()=>{};o.userData.noTrace=true;o.userData.kind='roads';
  return o;
}
// Terraced hillside cemetery: a headstone on its plinth with the kerbed plot
// in front, one for each place along the foot of a terrace.
function headstone(){
  const box=(w,h,d,x,y,z,tone)=>{const g=new T.BoxGeometry(w,h,d).translate(x,y+h/2,z).toNonIndexed();g.deleteAttribute('uv');
    g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(tone),3));return g};
  const cap=new T.CylinderGeometry(.31,.31,.13,10,1,false,0,Math.PI).rotateX(-Math.PI/2).rotateZ(Math.PI/2).rotateY(Math.PI/2).toNonIndexed();
  cap.deleteAttribute('uv');cap.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(cap.attributes.position.count*3).fill(1),3));cap.translate(-.42,.98,0);
  return mergeGeometries([box(1.2,.16,1.1,.12,-.06,0,.8),box(.34,.16,.8,-.4,.1,0,.9),box(.13,.74,.62,-.42,.24,0,1),box(.02,.42,.4,-.35,.42,0,.62),box(.16,.13,.16,.02,.1,0,.72)]);
}
export async function graves({stones}){
  const q=new Float32Array(await inflate(stones)),by=new Map(),group=new T.Group(),shape=headstone();
  group.name='Hillside graves';group.userData.noTrace=true;
  for(let i=0;i<q.length;i+=4){const k=Math.floor(q[i]/70)+':'+Math.floor(q[i+1]/70);by.has(k)||by.set(k,[]);by.get(k).push(i)}
  const m=new T.MeshLambertMaterial({vertexColors:true}),at=new T.Object3D(),tint=new T.Color();
  for(const list of by.values()){
    const o=new T.InstancedMesh(shape,m,list.length);
    list.forEach((i,n)=>{
      const t=Math.abs(Math.sin(q[i]*12.9898+q[i+1]*78.233)*43758.5453)%1,u=t*17%1;
      at.position.set(q[i],q[i+2],-q[i+1]);at.rotation.y=q[i+3]+(t-.5)*.12;at.scale.set(1,.72+.62*u,.86+.4*t);at.updateMatrix();o.setMatrixAt(n,at.matrix);
      // Granite greys and washed white, with an occasional red or black stone.
      o.setColorAt(n,t>.955?tint.set(0x7d4a40):t>.9?tint.set(0x4b4d4f):tint.setHSL(.1,.07*u,.5+.3*(t*5%1),T.SRGBColorSpace));
    });
    o.computeBoundingSphere();o.castShadow=o.receiveShadow=true;o.raycast=()=>{};o.userData={noTrace:true,decoration:true,kind:'graves'};group.add(o);
  }
  return group;
}
// Ponds, reservoirs and swimming pools as level water. Each corner carries a
// kind: 0 for a pond, 1 for a tiled pool.
export async function waters({water}){
  const q=new Float32Array(await inflate(water)),n=q.length/4;
  if(!n)return null;
  const p=new Float32Array(n*3),up=new Float32Array(n*3),kind=new Float32Array(n);
  for(let i=0;i<n;i++){p[i*3]=q[i*4];p[i*3+1]=q[i*4+2];p[i*3+2]=-q[i*4+1];up[i*3+1]=1;kind[i]=q[i*4+3]}
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(up,3));g.setAttribute('kind',new T.BufferAttribute(kind,1));
  const m=new T.MeshLambertMaterial({side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
  m.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float kind;varying float vKind;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvKind=kind;');
    shader.fragmentShader=`varying float vKind;
      float swell(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.55);
        return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      vec3 wetAt=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
      float far_=length(vViewPosition),calm=1.-smoothstep(60.,420.,far_);
      diffuseColor.rgb=mix(vec3(.028,.062,.05)*(.8+.4*swell(wetAt.xz*.06)),vec3(.09,.36,.42),step(.5,vKind));
    `).replace('#include <opaque_fragment>',`{
      vec3 toEye=normalize(cameraPosition-wetAt);
      const float e=.35;vec2 w=wetAt.xz*.9;
      vec2 slope=(vec2(swell(w+vec2(e,0.))-swell(w-vec2(e,0.)),swell(w+vec2(0.,e))-swell(w-vec2(0.,e)))*.05+vec2(swell(w*3.1+vec2(e,0.))-swell(w*3.1-vec2(e,0.)),swell(w*3.1+vec2(0.,e))-swell(w*3.1-vec2(0.,e)))*.03)*calm;
      vec3 n=normalize(vec3(-slope.x,1.,-slope.y)),r=reflect(-toEye,n);
      #ifdef USE_FOG
        vec3 rim=fogColor;
      #else
        vec3 rim=vec3(.6,.7,.8);
      #endif
      vec3 sky=mix(rim,rim*vec3(.34,.53,.86),smoothstep(.02,.7,r.y));
      outgoingLight=mix(outgoingLight,sky,.06+.94*pow(1.-clamp(dot(n,toEye),0.,1.),4.));
      #if NUM_DIR_LIGHTS>0
        outgoingLight+=directionalLights[0].color*.5*pow(max(0.,dot(normalize((viewMatrix*vec4(r,0.)).xyz),directionalLights[0].direction)),220.);
      #endif
    }
    #include <opaque_fragment>`);
  };
  const o=new T.Mesh(g,m);o.name='Water';o.receiveShadow=true;o.raycast=()=>{};o.userData.noTrace=true;o.userData.kind='pools';
  return o;
}
// Ground drawn from the survey: planting, paving, kerbs, walls and roads each
// carry their own surface at true scale. No photograph is involved.
export function cleanGround(shader,plan,detail,kind){
  const road=kind==='roads';
  const cuts=!road&&shader.defines?.HKU_CAMPUS_CUT;
  if(cuts){
    shader.vertexShader='attribute vec2 campusCut; varying vec2 vCampusCut;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vCampusCut=campusCut;');
  }
  Object.assign(shader.uniforms,{roadPlan:plan.plan,roadArea:plan.area});
  if(detail)shader.uniforms.groundDetail=detail;
  shader.fragmentShader=`
    uniform sampler2D roadPlan;uniform vec4 roadArea;
    ${cuts?'varying vec2 vCampusCut;':''}
    ${detail?'uniform sampler2D groundDetail;':''}
    float grit(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.55);
      return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y)-.5;
    }
  `+shader.fragmentShader.replace('#include <color_fragment>',`
    {
      vec3 at=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
      vec3 lie=abs(normalize((vec4(cross(dFdx(vViewPosition),dFdy(vViewPosition)),0.)*viewMatrix).xyz));
      float away=length(vViewPosition),fine=1.-smoothstep(25.,90.,away),tiny=1.-smoothstep(7.,24.,away),seen=1.-smoothstep(120.,340.,away);
      vec2 g=at.xz+at.y*vec2(.31,.17),along=vec2(lie.x>lie.z?at.z:at.x,at.y);
      float level=smoothstep(.62,.8,lie.y);
      vec3 c=diffuseColor.rgb;
      float leafy=smoothstep(.02,.2,(c.g-max(c.r*1.02,c.b))/(c.g+.004));
      // Surveyed banks between the road and the platform. Keep level paths,
      // wall faces and the source vegetation, with no paving grid on the cut.
      float bank=0.;
      ${cuts?`
      bank=smoothstep(.16,.86,vCampusCut.x)*smoothstep(.32,.53,lie.y)*(1.-smoothstep(.89,.97,lie.y));
      if(vCampusCut.y>.10)bank=max(bank,smoothstep(.10,.52,vCampusCut.y)*${deckEndMask});
      level*=1.-bank;
      float grain=grit(g*.68)*.22+grit(g*6.2)*.19*fine;
      c=mix(c,vec3(.185,.167,.136)*(1.+grain),bank*(1.-leafy)*.76);`:''}
      ${road?'':`
      // Steep cuts beside paving and roads are stone retaining walls. Planted
      // ground keeps its cover until it is nearly upright.
      float wall=mix(1.-smoothstep(.5,.66,lie.y),1.-smoothstep(.3,.42,lie.y),leafy);
      wall*=1.-bank;
      vec3 stone=vec3(.235,.226,.205)*(1.+.1*grit(along*.35));
      c=mix(c,stone,wall);leafy*=1.-wall;`}
      float paved=0.;
      vec2 spot=(at.xz-roadArea.xy)*roadArea.zw;
      if(spot.x>0.&&spot.y>0.&&spot.x<1.&&spot.y<1.){
        vec3 r=texture2D(roadPlan,spot).rgb;
        float edge=(r.r*255.-128.)*4./127.,blur=max(.03,fwidth(edge)*.7);
        paved=smoothstep(-blur,blur,edge+.18)*level;
        // Ledges part way up a retaining wall are the wall.
        if(r.b<.5){c=mix(c,vec3(.235,.226,.205),paved);paved=0.;}
        if(paved>0.){
          float wear=grit(at.xz*.21)*.13+grit(at.xz*vec2(.9,.7))*.07;
          vec3 tar=vec3(.112,.113,.118)*(1.+wear+grit(at.xz*31.)*.22*tiny);
          // Brick setts, 200 by 100 mm, fading to their average with distance.
          vec2 b=at.xz/vec2(.22,.11);b.x+=.5*mod(floor(b.y),2.);
          vec2 f=abs(fract(b)-.5);
          float close=1.-smoothstep(14.,45.,away);
          float joint=max(smoothstep(.45,.49,f.x),smoothstep(.40,.47,f.y))*close;
          float tone=fract(sin(dot(floor(b),vec2(12.9898,78.233)))*43758.5)-.5;
          vec3 sett=vec3(.2,.098,.078)*(1.+wear+tone*.35*close)*(1.-.45*joint);
          float brick=step(.5,r.g);
          vec3 top=mix(tar,sett,brick);
          // Double yellow lines, then the granite kerb.
          float line=(1.-smoothstep(.05,.05+blur,abs(edge-.28)))+(1.-smoothstep(.05,.05+blur,abs(edge-.5)));
          top=mix(top,vec3(.56,.37,.045),clamp(line,0.,1.)*(1.-brick)*.85*min(1.,.12/blur));
          top=mix(vec3(.34,.33,.31),top,smoothstep(-blur,blur,edge));
          c=mix(c,top,paved);
        }
      }
      leafy*=1.-paved;
      float flat_=(1.-paved)*(1.-leafy);
      // Paving slabs 600 mm square, wall courses 400 mm high.
      vec2 s=lie.y>.6?at.xz/.6:along/vec2(.9,.4);if(lie.y<=.6)s.x+=.5*mod(floor(s.y),2.);
      vec2 j=.5-abs(fract(s)-.5),w=fwidth(s)*.8+.012;
      float gap=max(1.-smoothstep(w.x*.4,w.x,j.x),1.-smoothstep(w.y*.4,w.y,j.y))*(1.-smoothstep(16.,46.,away));
      float slab=fract(sin(dot(floor(s),vec2(41.3,289.1)))*43758.5)-.5;
      float n=grit(g*1.7)*seen*mix(.06,.3,leafy)+grit(g*vec2(6.3,7.1))*fine*mix(.05,.4,leafy)+grit(g*vec2(24.,27.))*tiny*mix(.08,.45,leafy);
      n+=flat_*(1.-bank)*(slab*.1*fine-gap*.26);
      ${detail?`
        float turf=(texture2D(groundDetail,at.xz/2.7).r-.5)*1.1+(texture2D(groundDetail,at.zx/11.3).r-.5)*.9;
        float rock=(texture2D(groundDetail,along/5.5).g-.5)*.9;
        float dust=(texture2D(groundDetail,at.xz/2.4).b-.5)*.6;
        n+=seen*(leafy*turf+flat_*mix(rock,dust,step(.6,lie.y)*(1.-bank)));
      `:''}
      c*=max(.3,1.+n*(1.-paved));
      c*=mix(vec3(1.),vec3(1.+.25*n,1.,1.-.3*n),leafy);
      diffuseColor.rgb=c;
    }
    #include <color_fragment>
  `);
}

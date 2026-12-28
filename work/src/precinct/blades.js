import {MeshLambertMaterial,MeshDepthMaterial,DoubleSide,Vector3} from 'three';
import {breeze} from './leaves.js';

const sway=.011,flex=.063;

// Centred halfway up the shoot. The joint scales with its branch but the
// blade keeps its physical length. Include maximum wind for both passes.
export function shootBounds(geometry){
  const {position,blade,uv}=geometry.attributes,p=new Vector3(),offset=new Vector3();
  let stem=0,leaf=0;
  for(let i=0;i<position.count;i++){
    offset.fromBufferAttribute(blade,i);
    p.fromBufferAttribute(position,i).sub(offset);
    const drift=Math.SQRT2*sway*p.y*p.y;
    p.y-=.5;
    stem=Math.max(stem,p.length()+drift);
    leaf=Math.max(leaf,offset.length()*(1+flex*Math.max(0,uv.getY(i))));
  }
  return {stem,leaf};
}

// The same object deformation is used by the sun and the eye. The stem is
// rooted on the bark. Its tips bend together, then each blade flexes a little.
function bend(shader){
  shader.uniforms.breeze=breeze;
  shader.vertexShader=`uniform float breeze;
    attribute vec3 blade;
    varying vec2 rib;
  `+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    rib=uv;
    float size=length(instanceMatrix[1].xyz);
    vec3 joint=position-blade;
    transformed=joint+blade/size;
    // The still pose matches the exported object. Wind starts gradually
    // with the walk and never moves the base away from its socket.
    if(breeze>0.){
      float phase=dot(instanceMatrix[3].xyz,vec3(.73,1.16,.67));
      float wind=smoothstep(0.,.48,breeze);
      transformed.y+=wind*max(0.,uv.y)*length(blade)*${flex}*sin(breeze*4.3+phase+uv.y)/size;
      transformed.xz+=wind*${sway}*joint.y*joint.y*vec2(sin(breeze*1.8+phase),cos(breeze*1.37+phase));
    }
  `);
}
export function bladeMaterials(daylit){
  const depth=new MeshDepthMaterial({side:DoubleSide});
  depth.onBeforeCompile=bend;
  const leaf=new MeshLambertMaterial({side:DoubleSide,vertexColors:true});
  leaf.onBeforeCompile=shader=>{
    bend(shader);
    shader.fragmentShader='varying vec2 rib;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        // Antialias the raised midrib down to its last visible pixel.
        float width=fwidth(rib.x);
        float mid=(1.-smoothstep(.012,.044+width,abs(rib.x)))*(1.-smoothstep(.06,.49,width));
        diffuseColor.rgb*=1.+vec3(.30,.23,.12)*mid;
        if(rib.y<0.)diffuseColor.rgb=vec3(.145,.088,.048);
      `)
      .replace('#include <lights_lambert_pars_fragment>',`#include <lights_lambert_pars_fragment>
        void leafDirect(const in IncidentLight beam,const in vec3 p,const in vec3 n,const in vec3 v,const in vec3 coat,const in LambertMaterial m,inout ReflectedLight light){
          RE_Direct_Lambert(beam,p,n,v,coat,m,light);
          if(rib.y<0.)return;
          float back=saturate(-dot(n,beam.direction));
          float against=saturate(-dot(v,beam.direction));
          float through=back*(.37+.57*against*against);
          // Transmission sees the actual shadowed light. A building between
          // the canopy and the sun therefore also blocks this highlight.
          light.directDiffuse+=beam.color*BRDF_Lambert(m.diffuseColor)*vec3(1.08,1.06,.67)*through;
          float gloss=pow(saturate(dot(n,normalize(v+beam.direction))),32.);
          light.directDiffuse+=beam.color*.014*gloss*saturate(dot(n,beam.direction));
        }
        #undef RE_Direct
        #define RE_Direct leafDirect
      `)
      .replace('#include <aomap_fragment>',`#include <aomap_fragment>
        if(rib.y>=0.){
          // In the Unreal shadow controls a shaded close-up kept 28% of its
          // unshadowed light. Keep cool diffuse return even under the canopy.
          float sky=.5+.5*(vec4(normal,0.)*viewMatrix).y;
          reflectedLight.indirectDiffuse*=mix(vec3(.87,.99,1.18),vec3(1.25,1.28,1.13),sky);
        }
      `);
  };
  daylit?.light(leaf,true);
  return {leaf,depth};
}

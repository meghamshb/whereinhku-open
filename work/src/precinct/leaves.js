// How leaves take light: a thin leaf glows when the sun is behind it, a waxy
// one glints, and no two sprays have quite the same green. The average colour
// stays that of the species. The breeze only blows while somebody is walking.
export const breeze={value:0};
export const leafCut=`
  // How far to raise or lower a spray's alpha before the cut. Smaller copies of
  // the sheet blur leaves and gaps into one another, so the cut moves with them
  // and a spray stays leafy instead of filling in. Seen along its edge a spray
  // would draw as a spike, and fades instead.
  float leafCut(vec2 uv,vec3 eye){
    vec2 du=dFdx(uv)*vec2(3072.,1536.),dv=dFdy(uv)*vec2(3072.,1536.);
    float level=.5*log2(max(max(dot(du,du),dot(dv,dv)),1.))-.6;
    float cut=mix(mix(.4,.6,smoothstep(.2,2.2,level)),.2,smoothstep(3.6,6.,level));
    vec3 plane=normalize(cross(dFdx(eye),dFdy(eye)));
    return smoothstep(.05,.26,abs(dot(plane,normalize(eye))))/cut;
  }
`;
// The facing sheet says which way each leaf on a spray is turned. It bends the
// crown's own normal, so leaves catch light one by one on a softly lit whole.
export function leafy(material,sway='crown',facing){
  material.userData.facing=facing;
  const before=material.onBeforeCompile,key=material.customProgramCacheKey?.()||'';
  material.customProgramCacheKey=()=>key+'-leafy-'+sway+!!facing;
  material.onBeforeCompile=(shader,renderer)=>{
    before?.call(material,shader,renderer);
    shader.uniforms.breeze=breeze;
    if(facing)shader.uniforms.facing={value:facing};
    shader.vertexShader='uniform float breeze;varying vec3 leafAt;varying float treeOwn;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      {
        #ifdef USE_INSTANCING
          vec3 root=instanceMatrix[3].xyz;float size=length(instanceMatrix[1].xyz);
        #else
          vec3 root=vec3(0.);float size=1.;
        #endif
        leafAt=position*size+root;
        #ifdef USE_INSTANCING
          leafAt=(instanceMatrix*vec4(position,1.)).xyz;treeOwn=fract(sin(dot(floor(root.xz*2.),vec2(12.99,78.23)))*43758.55);
        #else
          treeOwn=.5;
        #endif
        float phase=root.x*.31+root.z*.23,gust=.6+.4*sin(breeze*.37+phase*.21);
        vec3 flutter=vec3(sin(breeze*3.1+dot(leafAt,vec3(1.9,1.3,2.3))),.6*sin(breeze*4.3+dot(leafAt,vec3(2.7,.9,1.7))),cos(breeze*2.7+dot(leafAt,vec3(1.3,2.1,1.1))));
        transformed+=flutter*.013*gust/size;
        ${sway==='crown'?'transformed.xz+=vec2(sin(breeze*.9+phase),cos(breeze*.71+phase*1.3))*.0042*gust*max(0.,position.y);':''}
      }`);
    shader.fragmentShader=(facing?'#define LEAF_GAIN '+(sway==='crown'?'.75':'.9')+'\nuniform sampler2D facing;'+leafCut:'#define LEAF_GAIN 1.\n')+'varying vec3 leafAt;varying float treeOwn;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
      {
        // Smooth waves of tone. Cells would show as square patches.
        float r=.5*sin(dot(leafAt,vec3(3.7,2.3,-2.9)))*sin(dot(leafAt,vec3(-2.1,3.9,3.1))+1.7),s=.5*sin(dot(leafAt,vec3(1.1,.7,-.8)))*sin(dot(leafAt,vec3(-.6,1.2,.9))+.6);
        diffuseColor.rgb*=LEAF_GAIN*(1.+.2*r+.16*s);
        // Young sprays are yellower, old ones bluer.
        diffuseColor.rgb*=1.+vec3(.16,.02,-.2)*(r*.6+s*.7);
      }`)
      .replace('#include <map_fragment>',`${facing?`{
        vec4 leaf=texture2D(map,vMapUv,-.6);
        diffuseColor.rgb*=leaf.rgb;
        diffuseColor.a*=leaf.a*.246*leafCut(vMapUv,vViewPosition)*mix(.8,1.12,treeOwn);
      }`:'#include <map_fragment>'}`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      vec3 leafUp=vec3(0.,1.,0.);
      ${facing?`{
        vec3 e=-vViewPosition,q0=dFdx(e),q1=dFdy(e),plane=normalize(cross(q0,q1));
        vec2 a=dFdx(vMapUv),b=dFdy(vMapUv);
        vec3 along=cross(q1,plane)*a.x+cross(plane,q0)*b.x,upward=cross(q1,plane)*a.y+cross(plane,q0)*b.y;
        float scale=inversesqrt(max(max(dot(along,along),dot(upward,upward)),1e-20));along*=scale;upward*=scale;
        vec3 turn=texture2D(facing,vMapUv).xyz*2.-1.;
        // The page has a front; use the side that looks out of the crown.
        if(dot(cross(along,upward),plane)<0.)plane=-plane;
        float outward=dot(normal,plane)<0.?-1.:1.;
        vec3 bend=(along*turn.x+upward*turn.y)*outward;
        // Light follows the crown and the leaf, never the flat page, or every
        // spray would show as a plate of its own.
        leafUp=(vec4(normalize(normal+bend*1.7),0.)*viewMatrix).xyz;
        normal=normalize(normal+bend*1.25);
      }`:`leafUp=normalize((vec4(cross(dFdx(vViewPosition),dFdy(vViewPosition)),0.)*viewMatrix).xyz);`}`)
      // In the shade a leaf is lit by the sky it faces, so each one differs.
      .replace('#include <aomap_fragment>',`#include <aomap_fragment>
      {
        // Tops face the sky, undersides face the shade below.
        float open=smoothstep(-.45,1.05,leafUp.y),near=1.-smoothstep(45.,110.,length(vViewPosition));
        reflectedLight.indirectDiffuse*=mix(vec3(.96),mix(vec3(.5,.68,.46),vec3(1.7,1.74,1.5),open*open*(1.6-.6*open)),near);
        #if NUM_DIR_LIGHTS>0
        {
          // A leaf passes a good part of the sun on as yellow-green light, so a
          // crown glows inside and below. Shafts of sun reach in along straight
          // lines and light up some clusters more than others.
          vec3 sun=directionalLights[0].direction,shaft=(vec4(sun,0.)*viewMatrix).xyz,q=leafAt-shaft*dot(leafAt,shaft);
          float a=sin(dot(q,vec3(1.9,.7,-1.3))+1.3*sin(dot(q,vec3(.8,-1.1,.9))))*sin(dot(q,vec3(-1.1,1.7,1.5))+treeOwn*6.);
          float b=sin(dot(q,vec3(4.7,2.9,-3.1)))*sin(dot(q,vec3(-3.3,4.1,3.7)));
          float fleck=smoothstep(.06,.5,a+.5*b),face=smoothstep(-.8,.9,dot(normal,sun));
          float through=pow(saturate(dot(-geometryViewDir,sun)),2.);
          reflectedLight.directDiffuse+=directionalLights[0].color*RECIPROCAL_PI*diffuseColor.rgb*vec3(.98,1.24,.36)*(.035+.07*face+fleck*(.1+.8*face*face)+.22*through)*mix(.3,1.,near);
        }
        #endif
      }`)
      .replace('#include <lights_lambert_pars_fragment>',`#include <lights_lambert_pars_fragment>
      void RE_Direct_Leaf(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in LambertMaterial material,inout ReflectedLight reflectedLight){
        RE_Direct_Lambert(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
        float back=saturate(-dot(geometryNormal,directLight.direction)),toward=pow(saturate(dot(-geometryViewDir,directLight.direction)),3.);
        reflectedLight.directDiffuse+=directLight.color*BRDF_Lambert(material.diffuseColor)*vec3(1.15,1.1,.45)*(.32*back+.85*toward*(.35+.65*back));
        vec3 h=normalize(geometryViewDir+directLight.direction);
        reflectedLight.directDiffuse+=directLight.color*.011*pow(saturate(dot(geometryNormal,h)),26.);
      }
      #undef RE_Direct
      #define RE_Direct RE_Direct_Leaf`);
  };
  return material;
}

// Survey photographs are flat. Each page also marks where the glass is, so
// windows can sit back in the wall, catch a shadow from their own reveal and
// mirror the sky. All distances are in metres, taken from the real surface.
export function facadeDepth(shader){
  // Sharper photographs can replace the map. The marked page stays put.
  shader.uniforms.panes=this.userData.panes;
  shader.fragmentShader='uniform sampler2D panes;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    float glass=0.,reveal=1.;
    vec3 facing=vec3(0.,0.,1.),toEye=normalize(vViewPosition);
    {
      vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);
      vec2 tx=dFdx(vMapUv),ty=dFdy(vMapUv);
      vec3 across=cross(px,py);
      float size=length(across);
      vec2 at=vMapUv;
      if(size>1e-12){
        facing=across/size;
        vec3 a=cross(py,facing),b=cross(facing,px);
        float det=dot(px,a);
        // Page units per metre along the wall.
        vec3 gu=(a*tx.x+b*ty.x)/det,gv=(a*tx.y+b*ty.y)/det;
        float near=1.-smoothstep(170.,480.,length(vViewPosition));
        const float DEPTH=.38;
        if(near>0.){
          float slope=max(.22,dot(toEye,facing));
          vec3 along=(facing*dot(toEye,facing)-toEye)/slope*DEPTH;
          vec2 shift=vec2(dot(along,gu),dot(along,gv))*near;
          for(int i=1;i<=6;i++){
            float d=float(i)/6.;
            vec2 q=vMapUv+shift*d;
            if((1.-textureGrad(panes,q,tx,ty).a)*4.64<d)break;
            at=q;
          }
        }
        vec4 texel=textureGrad(map,at,tx,ty);
        glass=clamp((1.-textureGrad(panes,at,tx,ty).a)*4.64,0.,1.);
        #if NUM_DIR_LIGHTS>0
          vec3 sunward=directionalLights[0].direction;
          float lit=dot(sunward,facing);
          if(near>0.&&lit>.03){
            vec3 s=(sunward-facing*lit)/max(.3,lit)*DEPTH;
            vec2 step_=vec2(dot(s,gu),dot(s,gv));
            float edge=(1.-textureGrad(panes,at+step_*.45,tx,ty).a)*4.64;
            float edge2=(1.-textureGrad(panes,at+step_*.9,tx,ty).a)*4.64;
            reveal=1.-.5*near*clamp(glass-min(edge,edge2),0.,1.);
          }
        #endif
        diffuseColor.rgb*=texel.rgb;
      }else diffuseColor.rgb*=texture2D(map,at).rgb;
    }
    diffuseColor.rgb*=reveal;
  `).replace('#include <opaque_fragment>',`
    if(glass>.02){
      // Panes are never perfectly aligned. Tilt each one slightly.
      vec3 world=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
      vec3 pane=floor(world/vec3(2.6,3.05,2.6));
      vec3 tilt=fract(sin(vec3(dot(pane,vec3(12.9,78.2,37.7)),dot(pane,vec3(39.3,11.1,83.1)),dot(pane,vec3(73.1,52.2,9.7))))*43758.5)-.5;
      vec3 n=normalize(facing+tilt*.09);
      float fresnel=.13+.87*pow(1.-clamp(dot(n,toEye),0.,1.),4.);
      vec3 mirrored=(vec4(reflect(-toEye,n),0.)*viewMatrix).xyz;
      #ifdef USE_FOG
        vec3 horizon=fogColor;
      #else
        vec3 horizon=vec3(.6,.7,.8);
      #endif
      vec3 sky=mix(horizon,horizon*vec3(.36,.55,.86),smoothstep(.02,.65,mirrored.y));
      // Below the skyline a window mirrors the buildings opposite.
      sky=mix(horizon*vec3(.2,.22,.24),sky,smoothstep(-.1,.13,mirrored.y+tilt.x*.12));
      outgoingLight=mix(outgoingLight,sky,glass*fresnel*mix(.75,1.,reveal));
      #if NUM_DIR_LIGHTS>0
        vec3 bounce=reflect(-toEye,n);
        outgoingLight+=glass*reveal*directionalLights[0].color*.35*pow(max(0.,dot(bounce,directionalLights[0].direction)),260.);
      #endif
    }
    #include <opaque_fragment>
  `);
}
// The aerial photograph resolves about a hand's width. Close to the eye, add
// blades and grit at true scale so the ground does not smear.
export function groundGrain(shader,road,detail){
  if(detail){
    shader.uniforms.groundDetail=detail;
    // Close up, keep only the broad colour of the photograph. Its blotches are
    // a hand wide and smear; the detail page supplies grass, rock and paving.
    shader.fragmentShader='uniform sampler2D groundDetail;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      {
        vec2 page=vec2(textureSize(map,0)),px=fwidth(vMapUv)*page;
        float lod=max(0.,log2(max(px.x,px.y))),soft=max(lod,${road?2.6:1.5}*(1.-smoothstep(90.,260.,length(vViewPosition))));
        vec2 o=exp2(soft)*.55/page;
        diffuseColor.rgb*=(textureLod(map,vMapUv+o*vec2(1.,.4),soft).rgb+textureLod(map,vMapUv+o*vec2(-.4,1.),soft).rgb+
          textureLod(map,vMapUv-o*vec2(1.,.4),soft).rgb+textureLod(map,vMapUv-o*vec2(-.4,1.),soft).rgb)*.25;
      }
    `);
  }
  shader.fragmentShader=`
    float grit(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.55);
      return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y)-.5;
    }
  `+shader.fragmentShader.replace('#include <color_fragment>',`
    {
      vec3 at=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
      vec2 g=at.xz+at.y*vec2(.31,.17);
      float away=length(vViewPosition);
      float coarse=1.-smoothstep(110.,320.,away),fine=1.-smoothstep(25.,90.,away),tiny=1.-smoothstep(7.,24.,away);
      float leafy=${road&&!detail?'0.':'smoothstep(-.12,.12,(diffuseColor.g-max(diffuseColor.r*.92,diffuseColor.b))/(diffuseColor.g+.004))'};
      float n=grit(g*1.7)*coarse*(.12+.42*leafy)+grit(g*vec2(6.3,7.1))*fine*(.12+.55*leafy)+grit(g*vec2(24.,27.))*tiny*(.16+.5*leafy);
      ${detail?`
        vec3 lie=abs(normalize((vec4(cross(dFdx(vViewPosition),dFdy(vViewPosition)),0.)*viewMatrix).xyz));
        float bank=1.-smoothstep(.55,.8,lie.y),seen=1.-smoothstep(120.,300.,away);
        float turf=(texture2D(groundDetail,at.xz/2.7).r-.5)*1.1+(texture2D(groundDetail,at.zx/11.3).r-.5)*.9;
        float stone=(texture2D(groundDetail,vec2(lie.x>lie.z?at.z:at.x,at.y)/5.5).g-.5)*1.7;
        float slab=(texture2D(groundDetail,at.xz/2.4).b-.5)*1.1*smoothstep(.93,.98,lie.y)+(texture2D(groundDetail,at.xz/7.).g-.5)*.35;
        n=n*.35+seen*mix(mix(slab,turf,leafy),stone,bank*(1.-leafy*.6));
      `:''}
      diffuseColor.rgb*=max(.3,1.+n);
      diffuseColor.rgb*=mix(vec3(1.),vec3(1.+.25*n,1.,1.-.3*n),leafy);
    }
    #include <color_fragment>
  `);
}

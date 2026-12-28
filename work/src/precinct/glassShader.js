// What a window sees: the sky, and the towers opposite with their floors.
export const skyline=`#ifdef USE_FOG
        vec3 horizon=fogColor;
      #else
        vec3 horizon=vec3(.6,.7,.8);
      #endif
      vec3 sky=mix(horizon,horizon*vec3(.36,.55,.86),smoothstep(.02,.65,mirrored.y));
      // The street opposite stands in the glass: towers of differing height
      // and tone with their floors, broken from pane to pane.
      vec2 toward=mirrored.xz+tilt.xz*.05;float turn=atan(toward.y,toward.x)*7.,up=mirrored.y+tilt.x*.05;
      float lot=floor(turn),t1=fract(sin(lot*91.7)*4375.5),t2=fract(sin(lot*37.3+4.)*9631.1);
      float tower=t1*t1*.34+.03+world.y*-.0011,behind=fract(sin(floor(turn*2.3+.4)*53.1)*7543.3)*.16+.02-world.y*.0011;
      float row=.82+.36*step(.45,fract(up*46.))*step(.18,fract(turn*6.))*close;
      sky=mix(sky,mix(horizon,horizon*vec3(.5,.53,.56),.72),smoothstep(-.006,.006,behind-up));
      sky=mix(sky,horizon*mix(vec3(.3,.31,.32),vec3(.62,.58,.52),t2)*row,smoothstep(-.005,.005,tower-up));
      sky=mix(horizon*vec3(.2,.22,.24),sky,smoothstep(-.22,.02,up));`;
// Panes mirror the sky and the street, each one tilted very slightly so a
// large façade never reads as a single sheet.
export function panes(shader,rooms=true){
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    {
      vec3 toEye=normalize(vViewPosition),world=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
      vec3 pane=floor(world/vec3(1.5,1.9,1.5));
      vec3 tilt=fract(sin(vec3(dot(pane,vec3(12.9,78.2,37.7)),dot(pane,vec3(39.3,11.1,83.1)),dot(pane,vec3(73.1,52.2,9.7))))*43758.5)-.5;
      vec3 n=normalize(normal+tilt*.05);
      // Behind the glass: ceilings catch more light than floors, and some
      // rooms have their blinds part way down.
      vec3 room=floor(world/vec3(2.9,3.15,2.9)+.013),r3=fract(sin(vec3(dot(room,vec3(41.3,17.9,63.1)),dot(room,vec3(11.7,93.4,27.2)),dot(room,vec3(57.9,33.1,71.7))))*24634.63);
      float storey=fract(world.y/3.15+.013),close=1.-smoothstep(260.,620.,length(vViewPosition));
      float lum=dot(outgoingLight,vec3(.2126,.7152,.0722));
      vec3 within=outgoingLight*(.62+.55*r3.y)*(.72+.5*smoothstep(.25,.95,storey));
      float blind=step(.7,r3.x)*smoothstep(-.02,.02,storey-(1.-r3.z*.85));
      float slat=.93+.07*sin(world.y*75.)*(1.-smoothstep(25.,70.,length(vViewPosition)));
      within=mix(within,mix(outgoingLight,vec3(lum),.75)*2.5*slat+vec3(.03),blind*.8);
      outgoingLight=mix(outgoingLight,within,close*${rooms?'1.':'0.'});
      float fresnel=.2+.8*pow(1.-clamp(dot(n,toEye),0.,1.),4.);
      vec3 mirrored=(vec4(reflect(-toEye,n),0.)*viewMatrix).xyz;
      ${skyline}
      outgoingLight=mix(outgoingLight,sky,fresnel);
      #if NUM_DIR_LIGHTS>0
        outgoingLight+=directionalLights[0].color*.35*pow(max(0.,dot(reflect(-toEye,n),directionalLights[0].direction)),260.);
      #endif
    }
    #include <opaque_fragment>`);
}

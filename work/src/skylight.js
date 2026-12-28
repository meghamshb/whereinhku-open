import * as T from 'three';
import {chunk,inflate} from './assets.js';

// Open sky seen from every point of the district, worked out from its own
// buildings and hills. Streets, courts and gaps between towers receive the
// share of daylight that really reaches them; open roofs are unchanged.
export async function skylight(){
  const versions=JSON.parse(document.documentElement?.dataset?.structures||'{}');
  const {size:[w,h,d],box,data}=await chunk('skylight',versions.skylight),cells=new Uint8Array(await inflate(data)),layer=w*h;
  for(let i=layer;i<cells.length;i++)cells[i]+=cells[i-layer];
  const map=new T.Data3DTexture(cells,w,h,d);
  map.format=T.RedFormat;map.minFilter=map.magFilter=T.LinearFilter;map.unpackAlignment=1;map.needsUpdate=true;
  const sky={value:map},from={value:new T.Vector3(...box)},over={value:new T.Vector3(1/box[3],1/box[4],1/box[5])},done=new Set();
  // Leaves scatter light from all sides, so only walls and ground weigh the
  // side they face.
  function light(material,leafy=false){
    if(done.has(material)||!(material.isMeshLambertMaterial||material.isMeshStandardMaterial))return;
    done.add(material);
    const before=material.onBeforeCompile,key=material.customProgramCacheKey();
    material.customProgramCacheKey=()=>key+'-sky'+leafy;
    material.onBeforeCompile=(shader,renderer)=>{
      before.call(material,shader,renderer);
      Object.assign(shader.uniforms,{openSky:sky,skyFrom:from,skyOver:over});
      shader.fragmentShader='precision highp sampler3D;\nuniform sampler3D openSky;uniform vec3 skyFrom,skyOver;\n'+shader.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      {
        vec3 skyAt=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
        vec3 skyN=${leafy?'vec3(0.,1.,0.)':'normalize((vec4(normal,0.)*viewMatrix).xyz)'};
        vec3 cell=(vec3(skyAt.x+skyN.x*2.6,skyAt.z+skyN.z*2.6,skyAt.y+skyN.y*2.2+.6)-skyFrom)*skyOver;
        vec2 rim=min(cell.xy,1.-cell.xy);
        float inside=smoothstep(0.,.06,min(rim.x,rim.y));
        float open=clamp(texture(openSky,cell).r*1.012/${leafy?'.8':'(.52+.48*max(0.,skyN.y))'},0.,1.);
        open=mix(1.,open,inside);
        // What the sky does not give, neighbouring walls partly return.
        reflectedLight.indirectDiffuse*=mix(vec3(.4,.375,.35),vec3(1.),open);
      }`);
    };
    material.needsUpdate=true;
  }
  return {light,release:()=>map.dispose()};
}

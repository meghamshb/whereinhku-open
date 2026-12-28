import {surfaces} from './surfaces.js';
// The offscreen ambient pass carries a scalar gloss signal in the unused
// alpha channel. No alpha override is applied to the visible framebuffer.
export const writingGloss={value:false};
const finishes={
  recessed:.54,ashlar:.039,screenBlade:.13,hwTile:.136,lbTile:.128,podiumTile:.098,hwPaving:.079,hwParapet:.191,
  footbrick:.069,asphalt:.037,cast:.049,outcrop:.034,
  leather:.172,boards:.359,veneer:.225,enamel:.275,window:.96, glass:.83, brushed:.38, liftSteel:.38, metal:.54, frost:.34,
  mosaic:.145,oak:.17,ceramic:.38,heritage:.30,olive:.29,walnut:.22,
  water:.928,paint:.119,rib:.083,clad:.124,granite:.241,marble:.424,micro:.161,parquet:.356,inox:.68
};
export function finish(material,key,irradiance=false){
  const factor=surfaces[key]?.gloss||finishes[key]||0;
  // A transparent material needs the actual alpha on both passes. Its
  // reflection strength and normal are written to the glass buffer.
  if((!factor&&!irradiance)||material.transparent)return;
  const code=(irradiance?3:1)-factor;
  material.customProgramCacheKey=()=>'atlas-gloss-'+code;
  material.onBeforeCompile=shader=>{
    shader.uniforms.writingGloss=writingGloss;
    shader.fragmentShader='uniform bool writingGloss;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      '#include <opaque_fragment>\nif(writingGloss)gl_FragColor.a='+ code.toFixed(3) +';'
    );
  };
}

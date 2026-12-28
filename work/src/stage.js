import * as T from 'three';

// People and traffic keep moving after the view has settled. The finished
// picture and its depth are kept, and only the moving figures are drawn over
// them, so a still view does not redraw the campus.
export const look={over:{value:0},graded:{value:0},view:{value:new T.Vector2(1,1)}};

// Drawn over a finished picture, a figure takes the finishing steps that the
// rest of the picture has already had, in the same order.
export const finished=shader=>{
  Object.assign(shader.uniforms,{stageOver:look.over,stageGraded:look.graded,stageView:look.view});
  shader.fragmentShader='uniform float stageOver,stageGraded;uniform vec2 stageView;\n'+shader.fragmentShader
    .replace('#include <fog_fragment>','')
    .replace('#include <tonemapping_fragment>',`#include <fog_fragment>
    if(stageGraded>.002){
      vec3 plain=gl_FragColor.rgb;float luma=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722));
      gl_FragColor.rgb=mix(vec3(luma),gl_FragColor.rgb,.926)*mix(vec3(.99,1.,1.026),vec3(1.018,.992,.949),smoothstep(.058,1.32,luma));
      vec2 q=gl_FragCoord.xy/stageView-.5;gl_FragColor.rgb*=1.009-.39*dot(q,q);
      gl_FragColor.rgb=mix(plain,gl_FragColor.rgb,stageGraded);
    }
    #include <tonemapping_fragment>`);
};

export class Stage{
  constructor(world){
    this.world=world;this.held=false;this.last=0;
    this.still=matchMedia('(prefers-reduced-motion:reduce)');
    this.size=new T.Vector2();
    this.flat=new T.Scene();this.lens=new T.OrthographicCamera(-1,1,1,-1,0,1);
    this.paper=new T.ShaderMaterial({
      uniforms:{picture:{value:null},depth:{value:null}},toneMapped:false,depthFunc:T.AlwaysDepth,
      vertexShader:'varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:'varying vec2 at;uniform sampler2D picture;uniform highp sampler2D depth;void main(){gl_FragColor=vec4(texture2D(picture,at).rgb,1.);gl_FragDepth=texture2D(depth,at).r;}'
    });
    const quad=new T.Mesh(new T.PlaneGeometry(2,2),this.paper);quad.frustumCulled=false;this.flat.add(quad);
  }
  // Only a settled view whose depth is known can be held.
  get ready(){
    const w=this.world;
    return !!(w.life&&w.life.visible&&w.sharp&&!w.inside&&!w.lite&&w.mode!=='map'&&w.optics.supported&&!this.still.matches);
  }
  // Draw without the figures, keep the result, then add the figures.
  without(draw){
    const {life}=this.world,shown=life?.visible;
    if(life)life.visible=false;
    try{return draw()}finally{if(life)life.visible=shown}
  }
  hold(){
    const w=this.world,r=w.renderer,{x,y}=r.getDrawingBufferSize(this.size);
    if(!w.optics.depth){this.held=false;return}
    if(this.picture?.image.width!==x||this.picture.image.height!==y){
      this.picture?.dispose();this.picture=new T.FramebufferTexture(x,y);this.paper.uniforms.picture.value=this.picture;
    }
    r.setRenderTarget(null);r.copyFramebufferToTexture(this.picture);
    this.paper.uniforms.depth.value=w.optics.depth;
    look.view.value.set(x,y);this.held=true;
    this.draw();
  }
  drop(){this.held=false}
  release(){this.held=false;this.picture?.dispose();this.picture=null;this.paper.uniforms.picture.value=this.paper.uniforms.depth.value=null}
  tick(now){
    if(!this.held||now-this.last<30)return;
    if(!this.ready){this.held=false;return}
    this.last=now;this.world.live();this.draw();
  }
  draw(){
    const w=this.world,r=w.renderer,{scene}=w,{background,matrixWorldAutoUpdate}=scene,clear=r.autoClear,hidden=[];
    for(const o of scene.children)if(o.visible&&!o.isLight&&o!==w.life){hidden.push(o);o.visible=false}
    try{
      r.autoClear=false;scene.background=null;scene.matrixWorldAutoUpdate=false;
      look.over.value=1;look.graded.value=Number(w.optics.close);
      r.setRenderTarget(null);
      r.render(this.flat,this.lens);r.render(scene,w.camera);
    }finally{
      look.over.value=look.graded.value=0;
      r.autoClear=clear;scene.background=background;scene.matrixWorldAutoUpdate=matrixWorldAutoUpdate;
      for(const o of hidden)o.visible=true;
    }
  }
}

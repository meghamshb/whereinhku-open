import * as T from 'three';

// Nearest glass interface for reflection. The opaque depth buffer still sees
// through these panes to the lobby. Opaque frames are in the main BVH.
// Reflectance and angular spread are independent. Store spread in the
// length of the normal in the nearest-filtered half-float buffer.
const optics={
  atrium:[.448,.0037],still:[.041,.0018],guard:[.041,.004],pane:[.364,.0029],glass:[.236,.011],
  canopy:[.154,.011],frosted:[.075,.141]
};
export class Glazing{
  constructor(){
    this.scene=new T.Scene();
    this.materials=new Map();
    this.clear=new T.Color();
  }
  capture(root,r,camera,width,height){
    const scene=this.scene;
    scene.clear();
    root.traverseVisible(o=>{
      if(!o.isMesh||!o.material.transparent||!o.userData.district)return;
      const name=o.material.name;
      if(!optics[name])return;
      if(!this.materials.has(name)){
        const [strength,spread]=optics[name];
        const material=new T.ShaderMaterial({
          uniforms:{strength:{value:strength},spread:{value:spread}},
          side:T.DoubleSide,
          vertexShader:`
            varying vec3 N;
            void main(){
              N=normalize(mat3(modelMatrix)*normal);
              gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
            }`,
          fragmentShader:`
            varying vec3 N;
            uniform float strength,spread;
            void main(){gl_FragColor=vec4(normalize(N)*spread,strength);}`
        });
        this.materials.set(name,material);
      }
      const p=new T.Mesh(o.geometry,this.materials.get(name));
      p.matrixAutoUpdate=false;
      p.matrix.copy(o.matrixWorld);
      scene.add(p);
    });
    const w=scene.children.length?width:1,h=scene.children.length?height:1;
    if(!this.buffer)this.buffer=new T.WebGLRenderTarget(w,h,{
      type:T.HalfFloatType,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),
      minFilter:T.NearestFilter,magFilter:T.NearestFilter
    });
    this.buffer.setSize(w,h);
    const alpha=r.getClearAlpha();
    r.getClearColor(this.clear);
    try{
      r.setClearColor(0,0);
      r.setRenderTarget(this.buffer);
      r.clear();r.render(scene,camera);
      return this.buffer;
    }finally{
      scene.clear();r.setClearColor(this.clear,alpha);r.setRenderTarget(null);
    }
  }
  release(){
    this.buffer?.dispose();this.buffer=null;
    for(const m of this.materials.values())m.dispose();
    this.materials.clear();this.scene.clear();
  }
}

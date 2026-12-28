import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {writingGloss} from './finish.js';

// One planar pass per room, including when several boards share a plane.
// The visitor can see the real opposite wall between the frames. The
// room stays static, so a stationary camera can reuse the last image.
export function mirrorWall(group,position,yaw,panels){
  const pieces=panels.map(([x,width,height])=>new T.PlaneGeometry(width,height).translate(x,0,0));
  const surface=mergeGeometries(pieces);
  for(const piece of pieces)piece.dispose();
  const mirror=new Reflector(surface,{color:0x8a8d8d,textureWidth:768,textureHeight:480,
    multisample:0});
  mirror.name='Practice mirror';
  mirror.position.set(...position);
  mirror.rotation.y=yaw;
  const draw=mirror.onBeforeRender;
  const eye=new T.Matrix4(),lens=new T.Matrix4();
  mirror.onBeforeRender=(renderer,scene,camera)=>{
    if(scene.overrideMaterial||writingGloss.value||!camera.isPerspectiveCamera)return;
    if(eye.equals(camera.matrixWorld)&&lens.equals(camera.projectionMatrix))return;
    draw.call(mirror,renderer,scene,camera);
    eye.copy(camera.matrixWorld);lens.copy(camera.projectionMatrix);
  };
  // The scene disposer already owns the material and geometry.
  mirror.material.addEventListener('dispose',()=>mirror.getRenderTarget().dispose());
  group.add(mirror);
}

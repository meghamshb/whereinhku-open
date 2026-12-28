// Standalone worker. The resulting GPU arrays are transferred back once.
// No material, image or renderer needs to be cloned across the boundary.
import {BufferGeometry,BufferAttribute} from 'three';
import {MeshBVH,MeshBVHUniformStruct,CENTER} from 'three-mesh-bvh';

self.onmessage=event=>{
  const {position,index}=event.data;
  const geom=new BufferGeometry();
  geom.setAttribute('position',new BufferAttribute(position,3));
  geom.setIndex(new BufferAttribute(index,1));
  const tree=new MeshBVH(geom,{maxDepth:38,maxLeafSize:6,strategy:CENTER,verbose:false});
  const data=new MeshBVHUniformStruct();
  data.updateFrom(tree);
  const textures={},buffers=[];
  function write(name,t){
    const {image,format,type,internalFormat}=t;
    textures[name]={image,format,type,internalFormat};
    buffers.push(image.data.buffer);
  }
  for(const name of ['bvhBounds','bvhContents','position','index'])write(name,data[name]);
  self.postMessage(textures,buffers);
};

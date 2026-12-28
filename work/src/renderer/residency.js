// Use only on immutable decoration outside CPU picking and the ray tree.
// Atlas rebuilds the page after context loss. Keep both bounds, element
// counts and the Three objects for frustum checks, rendering and disposal.
export function gpuGeometry(mesh){
  const g=mesh.geometry;
  if(!g.boundingBox)g.computeBoundingBox();
  if(!g.boundingSphere)g.computeBoundingSphere();
  mesh.raycast=()=>{};
  mesh.userData.gpuOnly=true;
  for(const attr of [...Object.values(g.attributes),g.index]){
    if(attr)attr.onUpload(function(){this.array=null});
  }
}

// The compressed mip chain is the upload source. The secondary ray atlas
// samples its own small colour source, independent of the GPU texture.
export function gpuTexture(map){
  map.onUpdate=()=>{
    for(const mip of map.mipmaps)mip.data=null;
    map.onUpdate=null;
  };
}

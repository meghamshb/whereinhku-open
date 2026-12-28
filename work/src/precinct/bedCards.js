import * as T from 'three';
import {leafPage} from './trees.js';

// Use the exact Float32 atlas endpoints, including the inset around each
// page. The visible and sun passes sample the same side of each texel.
const rects=new Float32Array(8*4);
for(let i=0;i<8;i++)rects.set(leafPage([0,0,1,1],i),4*i);

// A regular Mesh with InstancedBufferGeometry keeps the bed shader's
// world-space breeze. InstancedMesh would add a matrix and tree sway.
function cardShader(material,source){
  const key=source.customProgramCacheKey(),before=source.onBeforeCompile;
  material.customProgramCacheKey=()=>key+'-bed-cards';
  material.onBeforeCompile=(shader,renderer)=>{
    before.call(source,shader,renderer);
    shader.uniforms.bedRects={value:rects};
    shader.vertexShader=`
      attribute vec4 bedLower,bedUpper;
      attribute vec2 bedHeights;
      attribute float bedPage;
      uniform vec4 bedRects[8];
      #ifdef USE_COLOR
        attribute vec3 bedTip;
      #endif
    `+shader.vertexShader.replace('#include <uv_vertex>',`
      bool bedTop=position.y>.5,bedRight=position.x>.5;
      vec4 edgeXZ=bedTop?bedUpper:bedLower;
      vec2 xz=bedRight?edgeXZ.zw:edgeXZ.xy;
      vec3 bedCorner=vec3(xz.x,bedTop?bedHeights.y:bedHeights.x,xz.y);
      vec4 rect=bedRects[int(bedPage)];
      vec2 bedAtlas=vec2(bedRight?rect.z:rect.x,bedTop?rect.w:rect.y);
      #define position bedCorner
      #define uv bedAtlas
      #include <uv_vertex>
    `).replace('#include <color_vertex>',`
      #include <color_vertex>
      #ifdef USE_COLOR
        if(bedTop)vColor.rgb=bedTip;
      #endif
    `);
  };
}

// Four corners share two heights, a normal, a page and two colours. Keep
// both XZ endpoints of each edge: storing a rounded centre and adding two
// basis vectors in the shader would change the original Float32 vertices.
export function bedCards(count){
  const lower=new T.Float32BufferAttribute(count*4,4),upper=new T.Float32BufferAttribute(count*4,4);
  const heights=new T.Float32BufferAttribute(count*2,2),page=new T.Uint8BufferAttribute(count,1);
  const normal=new T.Int16BufferAttribute(count*3,3,true);
  const base=new T.Float16BufferAttribute(count*3,3),tip=new T.Float16BufferAttribute(count*3,3);
  const {min,max}=new T.Box3();
  let next=0;
  function write(x,y,z,ax,az,a,b,size,width,c,leaf){
    const i=next++;
    const w=width*.5,h=size*.5;
    const left=x-ax*w,right=x+ax*w,near=z-az*w,far=z+az*w;
    const dx=az*b*h,dz=ax*b*h;
    lower.setXYZW(i,left+dx,near-dz,right+dx,far-dz);
    upper.setXYZW(i,left-dx,near+dz,right-dx,far+dz);
    heights.setXY(i,y-h*a,y+h*a);
    page.setX(i,leaf.page);
    // All components are already in [-1,1]. Write the normalized Int16
    // triple directly instead of dispatching by array type per component.
    normal.array[i*3]=Math.round(-az*a*32767);
    normal.array[i*3+1]=Math.round(.72*32767);
    normal.array[i*3+2]=Math.round(ax*a*32767);
    const gain=leaf.gain;
    base.setXYZ(i,c.r*.56*gain[0],c.g*.56*gain[1],c.b*.56*gain[2]);
    tip.setXYZ(i,c.r*gain[0],c.g*gain[1],c.b*gain[2]);
    // Bound the world-space stream, not the little corner selector quad.
    min.x=Math.min(min.x,left-Math.abs(dx),right-Math.abs(dx));
    max.x=Math.max(max.x,left+Math.abs(dx),right+Math.abs(dx));
    min.z=Math.min(min.z,near-Math.abs(dz),far-Math.abs(dz));
    max.z=Math.max(max.z,near+Math.abs(dz),far+Math.abs(dz));
    min.y=Math.min(min.y,y-Math.abs(h*a));
    max.y=Math.max(max.y,y+Math.abs(h*a));
  }
  // Transfer the final typed arrays directly. Three objects, materials and
  // the leaf atlas stay on the render thread.
  function finish(){
    return {min:min.toArray().map(Math.fround),max:max.toArray().map(Math.fround),
      fields:{bedLower:lower.array,bedUpper:upper.array,bedHeights:heights.array,bedPage:page.array,
        normal:normal.array,color:base.array,bedTip:tip.array}};
  }
  return {write,finish};
}

export function bedMesh({min,max,fields},bedding,shared){
  const g=new T.InstancedBufferGeometry();
  g.instanceCount=fields.bedPage.length;
  g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,1,1,0,0,1,0],3));
  g.setIndex([0,1,2,0,2,3]);
  for(const [name,array] of Object.entries(fields)){
    const size=array.length/g.instanceCount;
    if(name==='color'||name==='bedTip'){
      const attr=new T.Float16BufferAttribute(array.buffer,size);
      attr.isInstancedBufferAttribute=true;attr.meshPerAttribute=1;
      g.setAttribute(name,attr);
    }else g.setAttribute(name,new T.InstancedBufferAttribute(array,size,name==='normal'));
  }
  const bounds=new T.Box3(new T.Vector3(...min),new T.Vector3(...max));
  g.boundingBox=bounds;
  g.boundingSphere=bounds.getBoundingSphere(new T.Sphere());
  // Maximum flutter in leaves.js is .013 * length(vec3(1., .6, 1.)).
  g.boundingSphere.radius+=.021;
  if(shared){
    const leaves=new T.Mesh(g,shared.material);
    leaves.customDepthMaterial=shared.customDepthMaterial;
    return leaves;
  }
  // The shared bedding material is also used for ordinary, non-instanced
  // detail. Leave its hooks and textures intact for those later draws.
  const {map,alphaTest,side}=bedding;
  const material=new T.MeshLambertMaterial({map,alphaTest,side,vertexColors:true});
  cardShader(material,bedding);
  const leaves=new T.Mesh(g,material);
  const depth=new T.MeshDepthMaterial({map,alphaTest,side});
  cardShader(depth,depth);
  leaves.customDepthMaterial=depth;
  material.addEventListener('dispose',()=>depth.dispose());
  return leaves;
}

import {Box2,Texture,Vector2} from 'three';

// A full 4096² city atlas can stall the first turn that brings it into view.
// Keep the group detached until the original bitmaps and mip chains are ready.
export async function uploadSkyline(renderer,group,current){
  const region=new Box2(),offset=new Vector2();
  for(const mesh of group.children){
    const map=mesh.material?.map,image=map?.image;
    if(!current())return;
    if(!image?.width||map.isCompressedTexture||!(image instanceof ImageBitmap))continue;
    const {width,height}=image;
    if(Math.max(width,height)>renderer.capabilities.maxTextureSize)continue;
    // Use a CPU-only source. Sharing the destination's GPU allocation would
    // copy a texture onto itself. The regular upload callback closes the bitmap.
    const source=new Texture(image),done=map.onUpdate,auto=map.mipmapsAutoUpdate;
    try{
      map.onUpdate=null;
      map.source.dataReady=false;
      map.mipmapsAutoUpdate=false;
      renderer.initTexture(map);
      const rows=Math.max(1,Math.floor(1024*1024/width)); // up to 4 MiB per turn
      for(let y=0;y<height;y+=rows){
        // A scheduler yield alone can run several uploads before the next
        // paint. Leave room for input and the walk's own draw commands.
        await new Promise(resolve=>setTimeout(resolve,8));
        if(!current())return;
        const end=Math.min(y+rows,height);
        region.min.set(0,y);region.max.set(width,end);
        map.mipmapsAutoUpdate=auto&&end===height;
        renderer.copyTextureToTexture(source,map,region,offset.set(0,y));
      }
    }catch(error){
      // The normal first draw can still upload the intact source.
      map.needsUpdate=true;
      console.warn('City texture will upload on first use',error);
      continue;
    }finally{
      map.source.dataReady=true;map.mipmapsAutoUpdate=auto;map.onUpdate=done;
      source.dispose();
    }
    done?.(map);
  }
}

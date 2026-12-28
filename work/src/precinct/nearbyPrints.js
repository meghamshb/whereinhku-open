// A small room plaque can cost a full-size texture while covering less
// than a pixel on the opening aerial view. Keep large signs and moving
// leaves registered from the start. Paint the rest once, before an
// approach, and retain the texture for the return journey.
export function nearbyPrints(mount,mobile=false){
  const pending=[],artwork=[];
  let last;
  const reach=design=>Math.max(36,design.w*10,design.h*12);
  function place(design,poses,far){
    const update=mount(design,poses,far);
    if(mobile&&update)artwork.push({poses,update,far,reach:reach(design)});
  }
  function add(design,poses){
    const {w,h,leaf,graphic,radius,lit}=design;
    if(leaf||lit||radius||graphic==='canopyLight'||w>=2.35||h>=.91){
      place(design,poses,mobile);
      return;
    }
    // Allow room to fly in. At the limit a 15 cm plate is about two
    // CSS pixels high on a 900 px display with the default 44° lens.
    last=undefined;
    pending.push({design,poses,limit:Math.max(84,405*h,61*w)**2});
  }
  function choose({x,y,z}){
    if(!pending.length&&!artwork.length||last&&(last.x-x)**2+(last.y-y)**2+(last.z-z)**2<4)return;
    last={x,y,z};
    const nearby=(poses,limit)=>poses.some(({at})=>(at[0]-x)**2+(at[1]-y)**2+(at[2]-z)**2<=limit);
    // Retain the original typography and layout. A distant sign uses a
    // smaller backing canvas until it starts to fill the view.
    for(const art of artwork){
      const limit=(art.reach+(art.far?0:15))**2;
      const far=!nearby(art.poses,limit);
      if(far!==art.far){art.update(far);art.far=far}
    }
    for(let i=pending.length-1;i>=0;i--){
      const {design,poses,limit}=pending[i];
      if(!nearby(poses,limit))continue;
      // During the descent, hundreds of plates cross the visibility limit
      // together. Only make full artwork for those already close to the lens.
      place(design,poses,mobile&&!nearby(poses,reach(design)**2));
      pending[i]=pending.at(-1);pending.pop();
    }
  }
  return {add,choose};
}

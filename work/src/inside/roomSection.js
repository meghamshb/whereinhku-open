// Align the positive z axis toward the rear of the room. Keep door
// order, including two entrances cut into the same wall.
export function roomSection(room,n){
  const rotate=([u,v])=>[u*n[1]-v*n[0],u*n[0]+v*n[1]];
  const rotated=room.outline.map(rotate);
  const xs=rotated.map(p=>p[0]),zs=rotated.map(p=>p[1]);
  const centre=(Math.min(...xs)+Math.max(...xs))*.5,front=Math.min(...zs);
  const shift=([x,z])=>[x-centre,z-front];
  const outline=rotated.map(shift);
  const doors=room.doors.map(({at,face,w,edge,leftLeaf})=>({at:shift(rotate(at)),face:rotate(face),w,edge,leftLeaf}));
  const w=Math.max(...xs)-Math.min(...xs),d=Math.max(...zs)-front;
  return {outline,doors,w,d,n};
}

// Section through a convex span of the room. Both the ceiling and the
// raked tiers stop at the actual side walls instead of a bounding box.
export function theatreSpan(outline,z){
  const xs=[];
  for(let i=0;i<outline.length;i++){
    const [x,a]=outline[i],[u,b]=outline[(i+1)%outline.length];
    if((a>z)!==(b>z))xs.push(x+(u-x)*(z-a)/(b-a));
  }
  return [Math.min(...xs),Math.max(...xs)];
}

// Teaching edge in the original clockwise drawing, before rotating the room.
export function podiumSection(room,edge){
  const a=room.outline[edge],b=room.outline[(edge+1)%room.outline.length];
  const span=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const shape=roomSection(room,[(a[1]-b[1])/span,(b[0]-a[0])/span]);
  for(const [i,door] of room.doors.entries()){
    if(door.exitOnly)Object.assign(shape.doors[i],{exitOnly:true,rise:door.rise});
  }
  // Reserve the openings on the front wall before placing the glassboard,
  // screen cases and loudspeakers. Some have a door at either end.
  let [left,right]=theatreSpan(shape.outline,.002);
  for(const {at:[x],edge:j,w} of shape.doors)if(j===edge){
    if(x<0)left=x+w/2;
    else right=x-w/2;
  }
  shape.frontSpan=[left,right];
  return shape;
}

// On the podium a skewed wall can end well before the deepest corner.
// Fit the recording camera across its whole width, clear of the lining.
export function podiumCamera(outline){
  const section=outline.map(([x,z])=>[z,x]);
  return Math.min(...[-.11,0,.11].map(x=>theatreSpan(section,x)[1]))-.387;
}

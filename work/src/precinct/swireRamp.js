// Join the KK:drive asphalt to the higher of the two city ramp faces.
// Each northing has a different pair of edges. A rectangular slab here
// would overlap the concrete, or leave the old drop under the first step.
// [north, west E, west H, east E, east H] from the two packed skins.
const cuts=[
  [68.21,370.284,71.605,371.349,71.523],
  [68.30,370.296,71.607,371.505,71.514],
  [68.325485,370.300,71.608,371.553619,71.511],
  [68.40,370.310,71.609,371.679,71.503],
  [68.448929,370.316,71.610,371.761230,71.499],
  [68.50,370.323,71.611,371.834,71.494],
  [68.60,370.337,71.613,371.977,71.485],
  [68.70,370.351,71.615,372.120,71.477],
  [68.80,370.365,71.617,371.554,71.522],
  [68.90,370.378,71.619,370.988,71.567],
  [69.00,370.392,71.621,370.422,71.614]
];
export function swireRamp(b){
  const data=b.group('solid');
  const face=(a,c,d,e)=>{
    const axis=(p,q)=>p.map((v,i)=>v-q[i]);
    const [u,v,w]=axis(c,a),[x,y,z]=axis(d,a);
    const normal=[v*z-w*y,w*x-u*z,u*y-v*x];
    const len=Math.hypot(...normal),offset=data.v.length/3;
    if(len<1e-7)return;
    for(const point of [a,c,d,e]){
      data.v.push(...point);data.uv.push(point[0],-point[2]);
      data.n.push(...normal.map(n=>n/len));
      data.c.push(.36,.348,.317);
    }
    data.i.push(offset,offset+1,offset+2,offset+2,offset+3,offset);
  };
  const foot=p=>[p[0],71.024,p[2]];
  let last;
  for(const [n,x,h,e,k] of cuts){
    const west=[x-.004,h+.002,-n],east=[e+.004,k+.002,-n];
    if(last){
      const [a,c]=last;
      face(a,c,east,west);
      face(c,foot(c),foot(east),east);
      face(west,foot(west),foot(a),a);
    }else face(west,foot(west),foot(east),east);
    last=[west,east];
  }
  const [west,east]=last;
  face(east,foot(east),foot(west),west);
}

// HKU MC_FSCAC_50. The red balustrade is already modelled in the city
// tile, including its landings. Keep the roof guard and distant metal as is.
export function fitSwireRails(part,{attributes:{position:p,color},index}){
  if(part.place!=='city:3:0'||part.m!=='metal')return;
  // Each packed polygon has its own vertices. The second triangle of
  // a quad shares its first index. Never tint just one end of a rail.
  const ids=index.array;
  for(let j=0;j<ids.length;){
    const i=ids[j],size=ids[j+3]===i?4:3;
    j+=size===4?6:3;
    const r=color.getX(i),g=color.getY(i),b=color.getZ(i);
    if(r<.12||g<.038||g-b<.043||r-b<.07)continue;
    let v=i;
    for(;v<i+size;v++){
      const x=p.getX(v),n=-p.getZ(v),h=p.getY(v);
      if(x<415||x>421||n<73||n>79.8||h<70.5||h>81.72)break;
    }
    if(v===i+size)for(let k=i;k<v;k++)color.setXYZ(k,.867*r,.133*r,.086*r);
  }
}

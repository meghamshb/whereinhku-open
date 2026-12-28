// 45067, surveyed near and far concrete. Each row gives centre E,N,
// original base, lowest clipped soil height and any open gap at the head.
// See the pier-levels and lower-bases tables. Exclude P60, P67 and P68:
// an intact branch lies under these three. No new footing or pier locations.
const seats=[
  [426.099,66.330,70.860,69.753,0], // P29
  [426.478,71.927,70.860,69.625,0], // P30
  [434.016,64.893,71.912,69.640,0], // P31
  [434.864,70.459,71.912,69.656,0], // P32
  [440.722,62.613,73.017,69.274,0], // P33
  [442.648,67.807,73.017,69.682,0], // P34
  [447.571,59.419,72.869,69.300,0], // P35
  [449.294,64.746,72.869,69.743,0.011], // P36
  [455.353,57.478,73.989,69.429,0.050], // P37
  [456.167,63.151,73.989,69.671,0], // P38
  [462.494,56.556,75.076,69.886,0], // P39
  [463.273,62.122,75.076,69.628,0], // P40
  [470.391,55.382,77.148,72.518,0], // P42
  [471.036,60.809,76.736,70.112,0], // P44
  [478.764,53.937,78.405,76.079,0.349], // P47
  [479.649,59.398,78.405,74.176,0.119], // P48
  [486.791,51.953,79.831,76.495,0.182], // P51
  [488.176,57.385,79.831,73.699,0], // P52
  [492.185,49.148,80.781,76.825,0.101], // P53
  [495.339,53.745,80.781,74.159,0.045], // P56
  [496.863,44.928,81.926,77.705,0], // P57
  [500.651,40.375,82.953,78.884,0], // P58
  [500.940,48.597,81.926,75.365,0], // P59
  [504.276,32.604,83.331,80.556,0], // P61
  [506.109,42.137,82.953,76.957,0.022], // P63
  [509.925,33.577,83.331,77.890,0], // P66
];

// Each packed face owns its vertices. Adjust the vertical hexagonal sides
// together with their seam strips, never a cap, slab or nearby retaining wall.
export function seatFlyover(part,g){
  if(part.place!=='city:2:0'||part.m!=='concrete')return;
  const p=g.attributes.position,ix=g.index.array;
  let fitted=false;
  for(let t=0;t<ix.length;t+=3){
    const a=ix[t],b=ix[t+1],c=ix[t+2];
    if(c!==a+2||b!==a+1)continue;
    const ay=p.getY(a),by=p.getY(b),cy=p.getY(c);
    const lo=Math.min(ay,by,cy),hi=Math.max(ay,by,cy);
    if(lo<70.83||lo>83.34||hi-lo<4||hi-lo>8)continue;
    for(const [x,n,base,soil,gap] of seats){
      if(Math.abs(lo-base)>.018)continue;
      let onShaft=true;
      for(let i=a;i<=c;i++){
        const r2=(p.getX(i)-x)**2+(p.getZ(i)+n)**2;
        if(r2<.34**2||r2>.37**2){onShaft=false;break}
      }
      if(!onShaft)continue;
      for(let i=a;i<=c;i++){
        const h=p.getY(i);
        if(h<base+.02)p.setY(i,h+soil-base-.045);
        else if(gap>0)p.setY(i,h+gap+.023);
      }
      fitted=true;
      break;
    }
  }
  if(fitted){
    p.needsUpdate=true;
    g.computeBoundingBox();
    g.computeBoundingSphere();
  }
}

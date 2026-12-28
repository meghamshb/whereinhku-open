import {BufferAttribute} from 'three';

// Lands Department iB1000 T11-SW-7D, 45067 / SER 1810271044. Both
// sides of this bend are elevated (FY 1103274110, 1103274109). The
// roads sheet repeats the same outline over the soil about 6–13 m below
// the actual deck. Stop before the merge with 45063 under Physics.
// E,N in the campus grid, with rounded top levels from the deck mesh.
const axis=[
  [410,69.404,75.824],[421.105,69.59,77.63],[437.101,67.02,80.19],
  [449.035,61.665,81.65],[482.399,56.095,86.1],[485.47,55.105,86.4],
  [491.615,52.825,87.03],[494.604,50.76,87.31],[498.979,47.045,87.81],
  [502.524,42.78,88.34],[504.685,39,88.72],[507.143,29.649,89.798]
];

function offset(e,n,h){
  // The soil triangles straddle the oblique ends. Include a full radius
  // beyond each axis point here, then clip the interpolated tint per pixel.
  if(e<404||e>514||n<23||n>76||h<65||h>87)return Infinity;
  let best=Infinity,deck;
  for(let i=1;i<axis.length;i++){
    const [x,y,z]=axis[i-1],[a,b,c]=axis[i],u=a-x,v=b-y;
    const t=Math.max(0,Math.min(1,((e-x)*u+(n-y)*v)/(u*u+v*v)));
    const d=(e-x-t*u)**2+(n-y-t*v)**2;
    if(d<best){best=d;deck=z+t*(c-z)}
  }
  return h<deck-2.5?Math.sqrt(best):Infinity;
}

// Prevent the 2D survey texture from repainting the missing asphalt onto
// the uneven soil. Fade across the outside bank without moving the ground.
export function deckCover(e,n,h){
  const d=offset(e,n,h);
  return Math.round(255*Math.max(0,Math.min(1,(6-d)/1.6)));
}

// Inward normals at s0 and s113, from the first and last surveyed cross
// sections with elevated edges on both sides. Split the southern triangle
// between s113 and s114. The other half carries the Physics junction.
const ends=[
  [410,69.404,.9805511,.1962641,75.824,.04],
  [507.1434,29.6487,-.0560966,.9984253,89.798,.35]
];
// Same two section planes as the indexed cut. Interpolation alone would
// carry the mask back into the fork across long ground triangles.
export const deckEndMask=ends.map(([x,y,u,v,,margin])=>
  `smoothstep(-${margin},0.,dot(vec2(${u},${-v}),at.xz-vec2(${x.toFixed(4)},${-y})))`
).join('*');

function cutDistance(e,n,h){
  if(h<65||h>87||n<21||n>76||e<402||e>513)return;
  const end=e<418&&n>63?ends[0]:e>501&&n<37?ends[1]:null;
  if(!end)return;
  const [x,y,u,v,deck,margin]=end;
  if(h>=deck-2.5||Math.abs((e-x)*v-(n-y)*u)>4.85)return;
  const d=(e-x)*u+(n-y)*v+margin;
  return Math.abs(d)<.0001?0:d;
}

// Road vertices contain texture coordinates and normals. Interpolate the
// same attributes at each cut and share the resulting edge across faces.
function appendCuts(g,edges){
  for(const [name,a] of Object.entries(g.attributes)){
    const k=a.itemSize,buffer=new a.array.constructor((a.count+edges.size)*k);
    buffer.set(a.array);
    for(const {i,j,t,index} of edges.values())for(let c=0;c<k;c++)
      buffer[k*index+c]=a.array[k*i+c]*(1-t)+a.array[k*j+c]*t;
    g.setAttribute(name,new BufferAttribute(buffer,k,a.normalized));
  }
}

export function trimFlyover(mesh){
  // assets.js keeps the survey identifier and part index separate.
  const road=mesh.name==='I322501560001062A1'&&mesh.userData.part===1;
  if(!road&&mesh.name!=='Road markings')return;
  const g=mesh.geometry,p=g.attributes.position;
  if(!g.index)return;
  const under=new Uint8Array(p.count),cuts=new Map(),edges=new Map();
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),n=-p.getZ(i),h=p.getY(i);
    const d=cutDistance(x,n,h);
    if(d!==undefined)cuts.set(i,d);
    under[i]=Number(d===undefined
      ? x>=410&&x<=512&&n>=29.43&&n<=75&&offset(x,n,h)<4.85
      : d>0);
  }
  function intersection(i,j){
    const a=cuts.get(i),b=cuts.get(j);
    const key=Math.min(i,j)*p.count+Math.max(i,j);
    if(!edges.has(key))edges.set(key,{i,j,t:a/(a-b),index:p.count+edges.size});
    return edges.get(key).index;
  }
  const keep=[],ix=g.index.array;
  for(let t=0;t<ix.length;t+=3){
    const a=ix[t],b=ix[t+1],c=ix[t+2];
    if(under[a]&&under[b]&&under[c])continue;
    if(!(under[a]||under[b]||under[c])||!cuts.has(a)||!cuts.has(b)||!cuts.has(c)){
      keep.push(a,b,c);continue;
    }
    const polygon=[];
    let i=c;
    for(const j of [a,b,c]){
      if(under[i]!==under[j]&&cuts.get(i)!==0&&cuts.get(j)!==0)polygon.push(intersection(i,j));
      if(!under[j])polygon.push(j);
      i=j;
    }
    for(let k=2;k<polygon.length;k++)keep.push(polygon[0],polygon[k-1],polygon[k]);
  }
  if(edges.size)appendCuts(g,edges);
  if(edges.size||keep.length!==ix.length)g.setIndex(keep);
}

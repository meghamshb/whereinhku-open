// At two walk-height views the interpolated canopy closes the side of
// a grove like a wall. The slope at E428 N-103 alone changes by 4.057 m
// in a single cell. Replace those cells before either index set is made.
// Sampled soil and crown heights from the fitted surface in hku-tang54.
// The stem positions are estimates below local crowns, not tree IDs.
const pockets=[
  {box:[425,-106,432,-102],sites:[
    [424,-102,124.451,4.984,4.43],
    [425,-106,125.843,3.085,2.68],
    [429,-106,127.087,5.062,4.78],
    [431,-102,126.557,3.594,3.22],
    [427,-99,124.525,6.05,4.26]
  ]},
  {box:[457,91,462,93],sites:[
    [456,93,69.522,3.276,3.13],
    [460,93,68.755,4.862,4.29]
  ]}
];
export function openGroves({at:[e,n],step=1,size:[w,h]},index,p,removed){
  if(step!==1)return [];
  const trees=[];
  for(const {box:[west,south,east,north],sites} of pockets){
    // A replacement is safe only when this pack still has the surveyed
    // crowns. Leave other grids and revised inputs unchanged.
    const id=(x,y)=>index[(y-n)*w+x-e];
    if(west<e+2||south<n+2||east>e+w-3||north>n+h-3)continue;
    if(!sites.every(([x,y,base,rise])=>{
      const i=id(x,y);
      return i>=0&&Math.abs(p[3*i+1]-(base+rise))<.035;
    }))continue;
    for(let y=south;y<=north;y++)for(let x=west;x<=east;x++){
      const cell=(y-n)*w+x-e;
      if(index[cell]>=0)removed.add(index[cell]);
      index[cell]=-1;
    }
    trees.push(...sites);
  }
  return trees;
}

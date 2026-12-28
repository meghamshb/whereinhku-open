import {onPlan} from './grid.js';
import {bridge,ground,plaza,upper} from './knowlesGrade.js';

// The two banks share a G/F lobby. Translate their ground equipment and
// movable cars by the same amount. Fixed 1/F and 2/F doors stay put.
const drop=ground-plaza,up=upper-bridge;
const groundParts=/^KBN?:lift:(?:car|doors|ground)(?::|$)|^KB:leaf:enquiries:/;
export function fitKnowles(shape,{place,m}){
  if(place==='KB:base'&&(m==='paint'||m==='stone')){
    // The road elevation generator ran a solid dark infill and eighteen
    // fins through the open upper arcade. Shorten the two solids in
    // place, keeping the caps, both skins and the lower facade intact.
    const p=shape.attributes.position,wall=m==='paint';
    for(let i=0;i<p.count;i++){
      if(Math.abs(p.getY(i)-(wall?83.8:83.656))>.002)continue;
      const [e,n]=onPlan(p.getX(i),p.getZ(i));
      if(wall?e>=99.85&&e<=112.16&&n>=41.64&&n<=42.79:
        e>=100.29&&e<=111.73&&n>=42.75&&n<=43.56)p.setY(i,ground+.473);
    }
    shape.boundingBox=shape.boundingSphere=null;
    return;
  }
  if(place==='KB:hallG'||groundParts.test(place)){
    shape.translate(0,drop,0);
    return;
  }
  if(place!=='KB')return;
  // The original library pack combines the plaza facade, passage, bridge
  // and garden entrance by material. Use triangle centroids in the plan
  // frame to retain the separate plaza and garden work.
  const p=shape.attributes.position,idx=shape.index.array;
  const move=new Int8Array(p.count),keep=[];
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2];
    const y=(p.getY(a)+p.getY(b)+p.getY(c))/3;
    if(y>80.35&&y<84.14){
      const [e,n]=onPlan((p.getX(a)+p.getX(b)+p.getX(c))/3,(p.getZ(a)+p.getZ(b)+p.getZ(c))/3);
      if(e>86.32&&e<129.11&&n>20.35&&n<40.9){
        // Retain the timber landing and its integrated light strips.
        if(e>111.18&&e<111.29&&n>28.99&&n<35.04&&(m==='timber'||m==='lit')){
          move[a]=move[b]=move[c]=1;
        }else if(m==='path'||m==='soffit'||e>110.83||n>35.95&&e>86.59){
          continue;
        }else if(e>86.59&&n<35.95){
          move[a]=move[b]=move[c]=-1;
        }
      }
    }
    keep.push(a,b,c);
  }
  if(keep.length!==idx.length)shape.setIndex(keep);
  for(let i=0;i<p.count;i++)if(move[i])p.setY(i,p.getY(i)+(move[i]===1?up:drop));
  shape.boundingBox=shape.boundingSphere=null;
}

export function knowlesMark(mark){
  const [x,h,z]=mark.at;
  if(h<80||h>84)return mark;
  const [e,n]=onPlan(x,z);
  if(Math.abs(e-119.42)<.018&&Math.abs(n-35.039)<.018&&mark.graphic==='map')return;
  const timber=Math.abs(e-111.299)<.012&&n>32.3&&n<34;
  if(!timber&&!(e>86.7&&e<110.9&&n>20.39&&n<33.986))return mark;
  return {...mark,at:[x,h+(timber?up:drop),z]};
}

export function knowlesThreshold(key,[x,y,z]){
  return key.startsWith('KB:leaf:enquiries:')?[x,y+drop,z]:[x,y,z];
}

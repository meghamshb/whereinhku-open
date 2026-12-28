import {onPlan} from './precinct/grid.js';

// Species recorded on campus and on Lung Fu Shan. The survey gives each crown
// a position, height and spread; habitat and shape choose among them.
// Tint is hue, saturation and lightness, each with its own spread.
export const SPECIES={
  // Bark is a multiplier on the shared bark page.
  banyan:{bark:[.96,1,1.03],tint:[.262,.24,.262],vary:[.022,.09,.06]},
  camphor:{bark:[.84,.79,.72],tint:[.216,.3,.325],vary:[.03,.1,.075]},
  machilus:{bark:[.85,.86,.84],tint:[.25,.25,.28],vary:[.03,.1,.08]},
  ivy:{bark:[1.04,1.05,1.02],tint:[.238,.27,.305],vary:[.022,.1,.07]},
  gordonia:{bark:[.9,.83,.76],tint:[.268,.2,.285],vary:[.02,.07,.05]},
  magnolia:{bark:[.88,.91,.9],tint:[.274,.19,.268],vary:[.016,.06,.045]},
  litsea:{bark:[1,.96,.88],tint:[.229,.21,.305],vary:[.024,.08,.07]},
  bamboo:{bark:[1,1,1],tint:[.198,.33,.33],vary:[.018,.09,.07]},
};
// Order used by the tone byte in scenes/canopy.js, 32 steps each.
export const WOODLAND=['machilus','ivy','gordonia','camphor','litsea','bamboo','banyan'];
const hash=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
// Neighbours are often the same species, so blend between 34 m cells.
function grove(e,n){
  const x=e/34,y=n/34,i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,s=u*u*(3-2*u),t=v*v*(3-2*v);
  return (hash(i,j)*(1-s)+hash(i+1,j)*s)*(1-t)+(hash(i,j+1)*(1-s)+hash(i+1,j+1)*s)*t;
}
function pick(shares,x){for(const [name,s] of shares)if((x-=s)<0)return name;return shares[0][0]}
export function speciesAt([e,n,z,h,w]){
  const ratio=w/h,own=hash(e*.37,n*.41),x=(Math.min(.999,Math.max(0,(grove(e,n)-.5)*1.6+.5))*.55+own*.45);
  const [gx,gy]=onPlan(e,-n);
  // The Lily Pond garden: labelled camphors and a pond spice tree.
  if(gx>76&&gx<130&&gy>-48&&gy<-9)return h>11?'camphor':own<.55?'litsea':own<.8?'camphor':'bamboo';
  if(ratio<.574)return pick([['gordonia',.5],['magnolia',.3],['bamboo',.2]],own);
  if(ratio>.86)return h>9?pick([['banyan',.62],['camphor',.38]],x):pick([['ivy',.4],['litsea',.35],['banyan',.25]],x);
  // Native woodland grows above the campus, street and garden trees below it.
  if(z>108)return pick([['machilus',.38],['ivy',.22],['gordonia',.13],['litsea',.17],['bamboo',.05],['camphor',.05]],x);
  if(h>13)return pick([['camphor',.36],['banyan',.34],['machilus',.3]],x);
  if(h>7)return pick([['camphor',.22],['machilus',.2],['banyan',.2],['ivy',.16],['magnolia',.12],['litsea',.1]],x);
  return pick([['litsea',.3],['magnolia',.24],['ivy',.24],['machilus',.14],['bamboo',.08]],x);
}

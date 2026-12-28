import {grid,gridYaw} from './grid.js';
import {shops} from './centennial.json';

// Door to open aisle in metres, finish height over the arcade, turn from
// the inward normal in degrees. The route and pin stay at the storefront.
const starts={
  COBG01:[.63,0,19,-6],
  COBG02:[.42,0,23,-8],
  COBG03:[.68,0,-9,-6],
  CCOutletB:[1.03,.024,12,-5],
  CCOutletC:[.91,.061,-17,-7],
  CCOutletD:[.83,.018,-32,-5],
  mlc:[1.25,.014,-15,-5]
};
export function diningStart(slug,front){
  const spec=starts[slug];
  if(!spec)return;
  // The Old Wing café has a building pin as well as a recessed doorway.
  const [x,y,h]=slug==='mlc'?[60.883,-5.695,81.15]:front;
  const [n,m]=slug==='mlc'?[1,0]:shops[slug]?.slice(3,5)??[0,1];
  const [depth,rise,turn,pitch]=spec;
  const [e,f,z]=grid(x-n*depth,y-m*depth,h+rise);
  return {xyz:[e,z,-f],bearing:(Math.atan2(-n,-m)-gridYaw)*180/Math.PI+turn,pitch};
}

// Unlike TamJai and BIJAS, the packed Asian Gourmet bay lacks a free
// polygon. Match court_shops.py. Keep the 2.14 m gap and the central
// aisle open up to the first central table. Do not extend behind the seats.
export function asianFloor([e,n],height){
  const [x,y,h,a,b]=shops.CCOutletC;
  if(Math.abs(height-h)>.39||Math.abs(x-e)>7||Math.abs(y-n)>9)return;
  const depth=(x-e)*a+(y-n)*b,side=Math.abs((e-x)*b-(n-y)*a);
  if(depth<-.28||depth>7.65||side>4.1)return;
  if(depth<=3.92&&side<(depth<.58?.793:.865))return h+.061;
  return null;
}

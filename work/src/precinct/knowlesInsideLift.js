import grid from './knowlesInside.json' with {type:'json'};

import {ground} from './knowlesGrade.js';

// TELI 1/F is reached from the pair, 2/F from the three lifts on the
// opposite side of the stair. Avoid assuming either car serves both.
const north=new Set(['kbNorthG','kbNorth1']);
const south=new Set(['kbLiftG','kbLift2']);
export function knowlesBank(edge){
  if(!edge.transfer)return;
  const {from,to}=edge;
  if(south.has(from.id)&&south.has(to.id))return 'KB';
  if(north.has(from.id)&&north.has(to.id))return 'KBN';
}

const sin=.042,cos=Math.sqrt(1-sin*sin);
function ease(start,end,t){
  const x=Math.max(0,Math.min(1,(t-start)/(end-start)));
  return x*x*(3-2*x);
}

export function knowlesFrame(edge,t){
  const bank=knowlesBank(edge),{car,hall}=grid[bank];
  const {from,to}=edge;
  const phase=.334;
  const dwell=part=>ease(0,.216,part)-ease(.77,1,part);
  const step=part=>ease(.174,.812,part);
  const entry=t/phase,exit=(1-t)/phase;
  const distance=(car-hall)*(step(entry)+step(exit)-1);
  const y=from.xyz[1]+(to.xyz[1]-from.xyz[1])*ease(phase,1-phase,t);
  // Face the yellow noticeboard at the 1/F landing after clearing the
  // doors. The landing is the last confirmed point for KB132.
  const notices=to.id==='kbNorth1'?.78*ease(.909,1,t):0;
  const yaw=-Math.asin(sin)+Math.PI*((bank==='KBN'?1:0)+ease(.29,.71,t))+notices;
  const ascending=from.xyz[1]<to.xyz[1];
  const lift={yaw,rise:y-ground,ground:dwell(ascending?entry:exit),upper:dwell(ascending?exit:entry)};
  return {xyz:[from.xyz[0]+sin*distance,y,from.xyz[2]-cos*distance],lift};
}

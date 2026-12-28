import {add,bounds,edges,mid,onFloor} from './batch.js';
import {sign} from './fixtures.js';
import {knowlesStudios} from './knowlesStudios.js';
import {libraryStudy} from './libraryStudy.js';

// Fitted features stay inside the limits of their reference. In particular,
// the green carpet in the library is an inset by the MPA, not a whole floor.
function entrance(b,upper,parent,plan){
  const entry=plan.entries['G/F entrance'];
  const [x]=entry;
  // Select the long return alongside the drawn entrance.
  const bay=plan.blocks.find(o=>o.kind==='context'&&o.outline.some(([u,z])=>u<x&&z<entry[1]));
  if(!bay)return;
  const {y1}=bounds(bay.outline);
  const z=y1+.064;
  (parent.userData.obstacles??=[]).push([[x-2.86,z],[x+2.86,z],[x+2.86,z+1.13],[x-2.86,z+1.13]]);
  b.box([x,z],1.51,6.78,2.228,.038,0xffefd8,'corridorLining');
  sign(parent,[x,z+.026],[0,1],2.16,4.592,.418,(c,w,h)=>{
    c.font='800 '+h*.796+'px Arial';c.textAlign='center';
    c.fillStyle='#15141455';c.fillText('HKU MAIN LIBRARY',w*.5+2,h*.832,w*.992);
    c.fillStyle='#1d2021';c.fillText('HKU MAIN LIBRARY',w*.5,h*.805,w*.992);
  },8,true);
  // The projected width of the sofa never reaches the entrance axis.
  for(const [i,shade] of [0xbdbd4c,0x9b6052,0x60658a].entries()){
    const a=x+(i-1)*1.81;
    b.box([a,z+.502],.145,1.708,.29,.677,0x464540);
    b.box([a,z+.502],.377,1.793,.212,.837,shade,'fabric');
    b.box([a,z+.15],.619,1.793,.533,.173,shade,'fabric');
  }
  for(let i=-4;i<=4;i++)upper.box([x+i*.688,z+1.68],2.99,.084,.149,3.31,0xe7e6de);
}

export function studyAreas(b,upper,parent,plan){
  if(plan.b==='KB')knowlesStudios(b,upper,parent,plan);
  if(plan.id==='LIB_G'){
    entrance(b,upper,parent,plan);
    const tank=plan.blocks.find(o=>o.label==='The Think Tank');
    if(tank)b.plate(tank.outline,.007,0x76a5c6,'carpet');
  }
  if(plan.id==='LIB_2'||plan.id==='LIB_3'){
    libraryStudy(b,upper,parent,plan);
    for(const r of plan.rooms){
      if(r.codes[0]==='LIC Classroom'){
        // MC_LBNW_55 shows a timber return at the centre. The classroom
        // is an area stop, so leave this whole face closed and unmarked.
        const [a,z]=r.outline;
        b.strip([a[0],a[1]-.11],[z[0],z[1]-.11],1.339,2.46,.025,0xeac58d,'oak');
      }
    }
  }
  if(plan.id==='HOC_LG'){
    // The seat blocks sit on the plan's three bench footprints only.
    const benches=plan.blocks.filter(o=>o.kind==='bench');
    for(const [i,obj] of benches.entries()){
      const {c,w,d}=bounds(obj.outline);
      b.box(c,.261,w,.519,d,0xccaa81,'walnut');
      for(let j=0;j<3;j++){
        const x=c[0]+(j-1)*w/3;
        b.box([x,c[1]],.392,w/3-.019,.422,d-.048,[0x136faf,0x486071,0x6a9eb8][(i+j)%3],'fabric');
      }
    }
    const points=benches.flatMap(o=>o.outline);
    if(points.length){
      const {c,w,y0}=bounds(points);
      upper.box([c[0],y0+.066],2.685,w,.578,.178,0x7eaa99,'labPaint');
      upper.box([c[0],y0+.158],2.392,w,.036,.217,0x627978,'metal');
    }
  }
  if(plan.id==='CRT_4'){
    // Dark floor margin at the glass partitions in the Arts passage.
    for(const block of plan.blocks)if(block.kind==='context')edges(block.outline,(a,z,len,v)=>{
      if(len<2||mid(a,z)[0]<17)return;
      const n=[v[1],-v[0]];
      const side=[n,n.map(i=>-i)].find(f=>[.08,.5,.92].every(k=>onFloor(add(add(a,v,len*k),f,.253),plan.walk)));
      if(side)b.strip(add(a,side,.152),add(z,side,.152),.007,.013,.208,0x643e35,'walnut');
    });
  }
}

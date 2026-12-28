import {bounds,add,along} from './batch.js';
import {freestanding} from '../precinct/escalator.js';

const point=(p,y)=>[p[0],y,p[1]];
const steel=0xbcc2c0,black=0x192625,stone=0xaea28d;
const faces={n:[0,-1],e:[1,0],s:[0,1],w:[-1,0]};

// The objects occupy the stair cut-outs only. The visual slope never changes
// the walk mesh. Changing level always requires an explicit floor switch.
function steps(obj){
  const {w,d,c:mid}=bounds(obj.outline);
  const c=obj.fit?.c||mid;
  const high=obj.axis==='z'||(obj.axis!=='x'&&d>w);
  const n=obj.fit?.n||faces[obj.face]||(high?[0,-1]:[-1,0]);
  const length=obj.fit?.length??(n[0]?w:d),width=obj.fit?.width??(n[0]?d:w);
  const at=(x,z)=>along(add(c,n,length/2-z),n,x);
  const xyz=(x,y,z)=>point(at(x,z),y);
  return {n,width,length,at,xyz};
}
function tread(b,n,p,y,width,run,gap,c,mat,accent){
  b.box(p,y-gap*.5,width,gap+.002,run+.002,c,mat,n);
  b.box(add(p,n,run*.5-.03),y+.004,width+.002,.016,.056,accent,mat,n);
}

function escalator(b,upper,parent,obj,sign,finish){
  const {n,width,length,at,xyz}=steps(obj);
  const run=Math.max(1,length-1.86);
  const elevation=Math.min(3.286,run*.558);
  const track=Math.min(1.64,width*.461);
  const color=obj.label?.startsWith('Blue')?0x266695:obj.label?.startsWith('Green')?0x0d7464:0x577b73;
  if(width>track*2+.15){
    for(const s of [-1,1]){
      const w=width/2-track;
      const side=s*(track+w/2);
      b.box(at(side,length*.5),.426,w,.86,length,0xd4d0c9,'solid',n);
      b.box(at(side,length*.5),.876,w,.046,length,0xa4b3b3,'brushed',n);
      if(w>.347)b.box(at(side,length*.5),.755,w,.111,length+.021,color,'solid',n);
      if(w>1.03){
        b.box(at(side,length*.5),1.696,w-.059,1.572,length-.033,0xb2cccd,'frost',n);
        for(let k=0;k<5;k++)b.box(at(side,.1+(length-.2)*k/4),1.696,w,1.623,.055,steel,'metal',n);
      }
    }
  }
  // Lower newel first. The room model stores the plan with z pointing south.
  const p=xyz(0,0,.578),q=xyz(0,0,1.578),axis=[q[0]-p[0],q[2]-p[2]];
  const wide=1.64,scale=track/wide;
  for(const s of [-1,1])parent.add(freestanding({length:length-1.18,rise:elevation,width:wide-.02,rail:wide/2-.13,
    pad:[.62,.6],belt:color},xyz(s*track/2,.012,.578),axis,scale));
  upper.box(at(0,.09),3.061,3.25,.36,.12,0x2c3636,'metal',n);
  sign(upper.parent,at(0,.159),n,3.06,3.192,.31,(ctx,w,h)=>{
    ctx.fillStyle='#'+color.toString(16).padStart(6,'0');ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#fff';ctx.font='550 '+h*.576+'px sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';
    ctx.fillText((obj.label||'Escalators')+'   ·   扶手電梯',w/2,h/2,w*.91);
  },finish?8:9);
}

function descending(b,obj){
  const {n,width,length,at,xyz}=steps(obj);
  const run=Math.min(6.6,length);
  const count=Math.round(run/.307);
  const height=-Math.min(3.1,count*.162);
  const h=z=>height*z/run;
  for(let i=0;i<count;i++){
    const y=(i+.78)*height/count,z=run*(i+.5)/count;
    tread(b,n,at(0,z),y,width,run/count,.193,i%2?0xb6b1ab:0x9b958e,'solid',0x514d47);
  }
  b.box(at(0,length/2),height-.16,width,.2,length,0x8f8b84);
  for(const side of [-1,1]){
    const off=side*(width*.5-.057);
    b.box(at(off,length/2),height/2,.087,-height+.17,length,0xebe8df,'solid',n);
    b.box(at(off,length/2),.461,.079,.869,length,0x91b0ae,'frost',n);
    b.box(at(off,length/2),.925,.095,.079,length,0x536360,'metal',n);
    const stem=off-side*.125;
    for(let i=0;i<=5;i++){
      const t=i*run/5;
      b.post(at(stem,t),h(t)+.379,.979,.056,0xb8b3a9,'metal');
    }
    b.pipe(xyz(stem,.867,0),xyz(stem,.867+height,run),.067,0x5c5245,'metal');
  }
  b.box(at(0,length-.038),height/2+.425,width,-height+.88,.078,0xbab6ac,'solid',n);
  for(let i=0;i<10;i++)b.box(at(0,length-.099),.724-.331*i,width,.011,.055,0x8d8c86,'solid',n);
  b.box(at(0,length-.038),.92,width,.082,.095,0x536360,'metal',n);
}
// Main Building landing. Central flight down, paired return flights up.
// A stone newel, turned balusters and timber rail follow the hall photographs.
function mainStair(b,upper,obj){
  const {n,width,length,at,xyz}=steps(obj);
  const down=obj.lower,central=obj.flight==='centre';
  const run=Math.min(length,4.51);
  const num=Math.round(run/.303),stepH=(down?-1:1)*.153;
  const height=z=>stepH*z/run*num;
  for(let i=0;i<num;i++){
    const y=(i+.72)*stepH,z=run*(i+.5)/num;
    tread(b,n,at(0,z),y,width,run/num,.203,0xbdb39c,'brushed',0x90836e);
    b.box(at(0,z-run/num*.335),y+.002,width,.006,.024,0x766450,'solid',n);
  }
  if(!down){
    b.deck(xyz(0,-.155,0),xyz(0,height(run)-.155,run),width,.204,stone);
    if(length>run)b.box(at(0,(length+run)/2),height(run)-.062,width,.123,length-run,stone,'solid',n);
  }else{
    b.box(at(0,run),-1.41,width,2.96,.129,0x988e79,'solid',n);
    b.box(at(0,run*.5),-2.77,width,.102,run,0x867663,'solid',n);
  }
  const wood=0xae713b;
  for(const side of [-1,1]){
    const off=side*(width*.5-(central?.214:.085));
    if(central){
      b.box(at(side*(width/2-.064),run*.5),-.933,.145,2.915,run,0xbfb296,'solid',n);
      const z=.245;
      b.box(at(off,z),.674,.44,1.348,.452,0xd7c9ac,'solid',n);
      b.box(at(off,z),.713,.47,.938,.471,0xb9a88b,'solid',n);
      b.box(at(off,z-.025),.713,.38,.867,.481,0xecdfc5,'solid',n);
      for(const [y,w,h] of [[.153,.6,.294],[.309,.547,.054],[1.19,.493,.05],[1.251,.539,.067],[1.31,.612,.061]])
        b.box(at(off,z),y,w,h,w,0xd9ceb5,'solid',n);
      b.oval(at(off,z),1.352,.466,.343,.466,0xdbd0b8);
      for(let i=2;i<num;i++){
        const t=i*run/num,y=height(t);
        b.post(at(off,t),y+.535,.864,.143,0xb8a990);
        b.oval(at(off,t),y+.399,.249,.388,.249,0xe4d7bc);
        for(const [f,r] of [[.186,.234],[.596,.193],[.811,.182],[.961,.239]])
          b.post(at(off,t),y+f,.049,r,0xecdec2);
      }
      b.deck(xyz(off,1.012,.24),xyz(off,height(run)+1.081,run),.314,.135,0xd3c4a8);
    }else{
      for(let i=0;i<num;i++){
        const t=(i+.61)*run/num,y=height(t);
        b.post(at(off,t),y+.509,1.014,.032,0xf2ecdc,'metal');
        b.post(at(off,t),y+.053,.044,.112,0xcac2b4,'metal');
      }
    }
    const a=central?.33:.16;
    b.deck(xyz(off,.945+height(a),a),xyz(off,height(run)+.945,run),.075,.035,0xdcd3c0,'metal');
    b.pipe(xyz(off,.999+height(a),a),xyz(off,height(run)+.999,run),.075,wood,'walnut');
  }
  if(central){
    const t=run-.052;
    for(const side of [-1,1]){
      const x=side*(width*.5-.176);
      b.box(at(x,t),1.286,.349,2.82,.472,0xe2d5bc,'solid',n);
      for(const y of [.41,.78,1.15,1.52,1.89,2.26])b.box(at(x,t),y,.363,.025,.489,0xb4a992,'solid',n);
    }
    for(let i=0;i<49;i++){
      const t0=(i+.5)/49,x=width*(t0-.5);
      const ht=.291+1.509*(1-Math.sqrt(1-(t0*2-1)**2));
      upper.box(at(x,t),3.707-ht*.5,width/49+.004,ht,.412,0xf3ead4,'solid',n);
    }
    upper.box(at(0,t),2.967,1.253,.015,.279,0xffe7bb,'lamp',n);
  }
}

// In Innovation Wing One the main stair descends from reception to
// the lower-ground Brainstorming Area. Stay inside its traced footprint.
function innovationStair(b,obj,down){
  const {n,width,length,at,xyz}=steps(obj);
  const flight=Math.min(length-.41,6.12),landing=length-flight;
  const start=down?0:landing;
  const top=down?0:3.09;
  const rise=3.09/19;
  const h=z=>top-Math.max(0,Math.min(1,(z-start)/flight))*3.09;
  const steel=0xa5adad,red=0xb31f28;
  for(let i=0;i<19;i++){
    const z=start+(i+.5)*flight/19;
    tread(b,n,at(0,z),h(z),width-.075,flight/19,rise,0x625d5b,'solid',steel);
  }
  b.box(at(0,down?flight+landing/2:landing/2),h(down?length:0)-.08,width,.164,landing,0x777475,'solid',n);
  // Red cheek panel and clear guard. Reuse one material for all glass.
  const glass=b.material('stairGlass');
  glass.transparent=true;glass.opacity=.26;glass.depthWrite=false;glass.roughness=.18;
  const off=width*.5-.045;
  for(const side of [-1,1]){
    const x=off*side;
    const fixed=side===1;
    if(down){
      b.box(at(x,length/2),-1.556,.056,3.125,length,fixed?red:0xd4d7d3,'solid',n);
      b.box(at(x,length/2),.493,.051,.963,length,fixed?red:0x97b9bf,fixed?'labPaint':'stairGlass',n);
      b.box(at(x,length/2),1.002,.068,.055,length,steel,'metal',n);
    }else{
      // A series of glass panels follows the inclined handrail.
      for(let k=0;k<6;k++){
        const a=start+flight*k/6,z=start+flight*(k+1)/6;
        b.deck(xyz(x,h(a)+.298,a),xyz(x,h(z)+.298,z),.049,1.126,
          fixed?red:0x97b9bf,fixed?'labPaint':'stairGlass');
      }
    }
    const stem=x-side*.104;
    b.pipe(xyz(stem,h(start)+.913,start),xyz(stem,h(start+flight)+.913,start+flight),.052,steel,'metal');
    for(let i=0;i<=5;i++){
      const z=start+i*flight/5;
      b.post(at(stem,z),h(z)+.424,.973,.035,steel,'metal');
    }
  }
}

export function levelDetail(b,above,parent,obj,sign,finish){
  if(finish?.innovation&&obj.label==='Main stairs'){
    innovationStair(b,obj,!!finish.down);
    return true;
  }
  if(obj.fit)b.plate(obj.outline,.018,0x898981,'solid');
  if(obj.flight){mainStair(b,above,obj);return true}
  if(obj.lower){descending(b,obj);return true}
  if(/escalator/i.test(obj.label)){escalator(b,above,parent,obj,sign,finish);return true}
  return false;
}

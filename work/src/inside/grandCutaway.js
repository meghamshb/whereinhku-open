// The public doors, platform, aisles, bowed rows and gallery use the
// walkthrough's x,z coordinates. Only the vertical display is compressed.
import {edges} from './batch.js';
import {bow,hall as h} from './grandLayout.js';
import {theatreSpan} from './roomSection.js';

const floor=.036,platform=.421;
const wood=0xc9804a,trim=0x905635,brass=0xecbb77,rug=0x69493e;
const sides=[-1,1];

// Intersect a bowed riser with the splayed inner wall. Both sides of
// the acoustic lining are symmetrical, unlike the surrounding building.
function limit(side,q){
  let left=side[0],right=side.at(-1);
  for(const p of side){
    if(p[1]+bow(p[0])>=q){right=p;break}
    left=p;
  }
  let a=0,c=1;
  for(let i=0;i<16;i++){
    const t=(a+c)*.5;
    const x=left[0]+t*(right[0]-left[0]);
    if(left[1]+t*(right[1]-left[1])+bow(x)<q)a=t;
    else c=t;
  }
  return left[0]+a*(right[0]-left[0]);
}

function foyer(b,plan,point,lower,upper){
  const r=h.width/2,wall=plan.lining.at(-1)[0];
  // The two outer doors remain at the LG floor. Ease the cutaway's
  // shallow rise to the stalls inside the foyer, leaving the thresholds
  // flush. The separate flights keep the walk's exact tread stations.
  const at=(x,y,z)=>{
    const [u,v]=point(x,z);
    return [u,y,v];
  };
  b.deck(at(0,lower-.01,h.rear),at(0,floor-.01,h.stairEnd),
    2*(h.stair-r),.02,0xffeee4);
  for(const [x,y,top] of [[h.aisle,lower,upper-.07],[h.stair,upper,2.504]]){
    for(const [a,c] of [[-wall,-x-r],[-x+r,x-r],[x+r,wall]]){
      b.strip(point(a,h.rear),point(c,h.rear),(y+top)/2,top-y,.12,wood,'oak');
      b.strip(point(a,h.rear),point(c,h.rear),top,.042,.14,trim);
    }
  }
  b.strip(point(-wall,h.rear),point(wall,h.rear),upper-.035,.07,.12,trim);
  const end=theatreSpan(plan.outline,h.stairEnd);
  for(const sign of sides){
    const x=sign*h.stair,edge=x+sign*r;
    b.strip(point(edge,h.rear),point(edge,h.stairEnd),1.264,2.47,.106,wood,'oak');
    b.strip(point(edge,h.stairEnd),point(end[sign===1?1:0]-.165*sign,h.stairEnd),1.264,2.47,.106,wood,'oak');
    let start=h.rear,y=upper;
    for(const [z,tier] of plan.stairSteps){
      b.box(point(x,(start+z)/2),(y+floor)/2,h.width,y-floor,z-start,0xe7bb83,'oak',plan.n);
      b.box(point(x,z-.018),y,h.width,.012,.035,brass,'metal',plan.n);
      const height=floor+(upper-floor)*(tier-plan.lowerY)/(plan.upperY-plan.lowerY);
      const rail=x-sign*r;
      b.deck(at(rail,y+.26,start),at(rail,height+.26,z),.079,.522,trim,'oak');
      start=z;y=height;
    }
  }
}

export function grandCutaway(b,plan,point){
  // Keep one chair's clear height between the decks and keep the tops
  // of the gallery backs below the 2.64 m cutaway wall.
  const lower=floor+.11*plan.lowerY;
  const level=y=>y>=h.upper?lower+1.076+.11*(y-h.upper):floor+.11*y;
  const side=plan.lining.slice(plan.lining.length/2);
  const pos=(x,q)=>point(x,q-bow(x));
  // Eighteen chords keep even the widest tread within 8 mm of the bow.
  const arc=(q,x=0,r=limit(side,q),count=18)=>Array.from({length:count+1},
    (_,i)=>pos(x+r*(i*2/count-1),q));
  const band=(line,low,high,d,col,key='solid')=>edges(line,
    (a,c)=>b.strip(a,c,(low+high)*.5,high-low,d,col,key),false);
  const plate=(front,back,y,col,key)=>b.plate([...front,...back.slice().reverse()],y,col,key);

  // The apron and the carpeted treads meet on the same curved edge.
  const u=side[0][0],front=arc(h.stage);
  plate([point(-u,h.back),point(u,h.back)],front,platform,0xffd692,'oak');
  band(front,floor,platform,.052,wood,'oak');
  for(let i=0;i<10;i++){
    const x=-u+i*2*u/10;
    const fold=[point(x,h.back),point(x+.072*u,h.back+.207),point(x+.2*u,h.back)];
    band(fold,platform,2.068,.115,i%2?wood:0xe09965,'oak');
  }
  for(const sign of sides){
    const x=sign*h.stageSteps;
    let end=arc(h.stage,x,.73,4);
    for(let i=1;i<plan.platformSteps.length;i++){
      const [q]=plan.platformSteps[i],y=plan.platformSteps[i-1][1];
      const next=arc(q,x,.73,4);
      const top=floor+(platform-floor)*y/h.platform;
      plate(end,next,top,0xf7c785,'oak');
      band(next,floor,top,.021,trim);
      end=next;
    }
    b.box(point(sign*h.monitors[0],h.monitors[1]),platform+.14,.632,.28,.438,0x3e3532,'metal',plan.n);
    const wall=side.map(([x,z])=>point(sign*x,z));
    band(wall,floor,2.048,.115,wood,'oak');
    band(wall,2.048,2.086,.15,trim);
  }

  // Each horizontal plate includes its aisles. Model the front guard
  // only on the upper deck so it clears the stall backs underneath.
  for(const gallery of [false,true]){
    const steps=gallery?plan.upper:plan.lower;
    const rows=plan.rows.filter(row=>row.balcony===gallery);
    let start=gallery?h.balustrade:h.stage;
    let edge=gallery?arc(start):front,y=level(rows[0].tier);
    if(gallery){
      band(edge,y-.087,y+.369,.184,wood,'oak');
      band(edge,y+.369,y+.403,.205,brass,'metal');
    }
    for(const [i,[q,tier]] of steps.entries()){
      const next=arc(q),top=level(tier);
      // The side wall changes direction between the apron and row F.
      // Retain any corners between arcs to prevent bare floor wedges.
      const turns=side.filter(([x,z])=>z+bow(x)>start&&z+bow(x)<q);
      const right=turns.map(([x,z])=>point(x,z));
      const left=turns.map(([x,z])=>point(-x,z)).reverse();
      plate([...left,...edge,...right],next,y,rug);
      band(next,y,top,.013,trim);
      // Centre the step edging in the actual aisle at the next row.
      const {seats}=rows[1+Math.floor(i/2)];
      const a=seats.findLast(s=>s.block==='centre'),c=seats.find(s=>s.block.endsWith('right'));
      const run=a?(a.x+c.x)/2:h.aisle;
      for(const sign of sides){
        const x=sign*run;
        b.strip(pos(x-.46,q),pos(x+.46,q),top,.009,.038,brass,'metal');
      }
      start=q;edge=next;y=top;
    }
    const end=side.at(-1)[0];
    plate(edge,[point(-end,h.rear),point(end,h.rear)],y,rug);
  }
  const split=arc(plan.rows[15].z-.49,0,4.731,12),base=level(plan.rows[14].tier);
  band(split,base,base+.365,.088,wood,'oak');
  for(const sign of sides)for(let i=1;i<plan.wingRail.length;i++){
    const at=([x,y,z])=>{
      const [u,v]=point(x*sign,z);
      return [u,level(y)+.19,v];
    };
    b.deck(at(plan.wingRail[i-1]),at(plan.wingRail[i]),.092,.38,wood,'oak');
  }
  foyer(b,plan,point,lower,level(plan.upperY));
  return {level,platform};
}

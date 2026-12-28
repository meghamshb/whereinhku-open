// The P1–4 galleries at its.hku.hk/teaching-space/{cycp1,cypp2,cypp3,cypp4}
// show the stepped timber panels, downlights and glass behind the screens.
// Dimensions and spacing are fitted to the registered floor outlines.
import {Group} from 'three';
import {Batch,paint} from './batch.js';
import {finish} from './finish.js';
import {downlight} from './fixtures.js';
import {roomWalls as walls} from './roomWalls.js';
import {joinery,vent} from './leClassroom.js';
import {elevation} from './venue.js';
import {pigments} from './colours.js';
import {clock} from './teaching.js';
import {projection} from './leTeaching.js';
import {theatreSpan} from './roomSection.js';
import {boardServices,mobileBoard} from './roomServices.js';

const steel=0xc8c6bc,dark=0x363737,cream=0xece8dc;

function curtains(part,width,top,colour){
  const bottom=.927,height=top-bottom;
  const count=Math.round(width/2.3),span=(width-.816)/count;
  for(let i=0;i<count;i++){
    const x=(i+.5-count/2)*span;
    part(x,bottom+height/2,.018,span-.117,height,.049,0xe3e9e7,'window');
    part(x,bottom,.067,span-.054,.075,.126,steel,'metal');
    part(x,bottom+.67,.055,span-.101,.051,.044,dark,'metal');
    for(let k=-1;k<=1;k++)
      part(x+k*(span-.124)*.5,bottom+height/2,.061,.045,height,.043,dark,'metal');
    part(x,top+.047,.087,span-.013,.092,.156,cream,'labPaint');
    // Pleats hang in pairs on the outer west wall, clear of the doors.
    for(const side of [-1,1])for(let j=0;j<7;j++){
      const u=x+side*(span/2-.051-j*.066);
      part(u,bottom+height/2,.101+(j%2)*.032,.083,height+.044,.061,colour,'fabric');
      part(u,bottom-.004,.132+(j%2)*.032,.081,.022,.009,0x805333,'fabric');
    }
  }
}

function chalkboards(b){
  const part=joinery(b,[0,0],[0,1]);
  part(0,1.57,.042,4.12,1.487,.061,dark,'metal');
  for(const side of [-1,1]){
    const centre=side*1.018;
    part(centre,1.57,.084,2.026,1.424,.044,steel,'brushed');
    part(centre,1.57,.117,1.978,1.368,.023,0x27453b,'labPaint');
    part(centre,.848,.158,2.033,.035,.146,steel,'brushed');
    part(centre,.864,.225,2.031,.027,.016,dark);
    part(centre-.679,.897,.169,.148,.042,.058,0x835634,'oak');
    for(let i=0;i<3;i++)part(centre-.473+i*.074,.873,.165,.054,.013,.012,[cream,0xe9cb7d,0xd5aeae][i]);
  }
}

function classroom(b,plan,item){
  const {w,d,height:h,venue:v}=plan;
  walls(b,plan,(part,p,n,width)=>{
    if(n[0]>.999&&width>3)curtains(part,width,h-.437,pigments[item.appearance.curtain]);
  });
  chalkboards(b);
  // ITS JLG01 shows a portable board at the right end of the chalkboards.
  mobileBoard(b,w/2-.759);
  boardServices(b,-w/2+.292,h);
  b.plate(v.outline,h,cream,'ceiling');
  for(const side of [-1,1]){
    const x=side*w/4;
    for(let row=0;row<4;row++){
      const z=(row+.5)*d/4;
      b.box([x,z],h-.033,1.236,.084,.382,steel,'metal');
      b.box([x,z],h-.085,1.184,.028,.322,0xfffcf4,'lamp');
      for(let i=-5;i<=5;i++)b.box([x+.096*i,z],h-.103,.011,.029,.343,0xebeae2);
    }
    for(const z of [d*.25,d*.75])vent(b,x,h-.031,z);
  }
}

const timber=0xfff7df;
function wallLining(part,p,n,span,plan,bays){
  const h=plan.height;
  // Timber across the teaching and rear walls and the returns. The
  // longitudinal faces have a darker lining extending down to the rake.
  if(Math.abs(n[0])<.99){
    part(0,h/2+.069,.019,span,h-.138,.033,timber,'walnut');
    return;
  }
  part(0,h/2+.069,.016,span,h-.138,.027,0x90846e,'acoustic');
  for(const [i,{start,end}] of bays.entries()){
    // A bay can cross the P2/P3 recess or terminate at a jamb. Clip both
    // sides in room coordinates before switching to the wall's local axis.
    const a=Math.max(p[1]-span/2,i?start+.134:0);
    const c=Math.min(p[1]+span/2,end-.134);
    if(c-a<.15)continue;
    const z=(a+c)/2,x=n[0]*(p[1]-z);
    const base=i?elevation(plan,0,z)+1.53:.138;
    part(x,(base+h)/2,.046,c-a,h-base,.037,timber,'walnut');
    part(x,base-.014,.036,c-a-.014,.027,.018,0x4c4231);
  }
}

function glassboard(b,part,span){
  const glass=b.material('litBoard');
  finish(glass,'glass');
  glass.roughness=.28;
  glass.map=paint(256,64,(ctx,w,h)=>{
    const wash=ctx.createLinearGradient(0,0,0,h);
    for(const [p,c] of [[0,'#c4cfcc'],[.075,'#f5fbf9'],[.43,'#e3eeed'],[1,'#cad6d5']])
      wash.addColorStop(p,c);
    ctx.fillStyle=wash;ctx.fillRect(0,0,w,h);
  });
  glass.emissiveMap=glass.map;
  glass.emissive.setHex(0xddebea);
  glass.emissiveIntensity=.16;
  part(0,1.63,.052,span+.021,1.115,.04,0x9ba8a5,'brushed');
  part(0,1.63,.081,span,1.094,.021,0xffffff,'litBoard');
}

function teachingWall(b,plan,item){
  const {venue:v,height:h}=plan;
  const [a,c]=v.centres,x=(a+c)/2;
  const part=joinery(b,[x,0],[0,1]);
  // In P1 only the centre strip shows. P2 and P3 have a sliver at
  // each end and P4's writing surface extends well past both screens.
  const reveal=item.code==='CYCP1'?-.06:item.code==='CYPP4'?.68:.22;
  glassboard(b,part,c-a+v.screen[0]+2*reveal);
  if(item.appearance.clock){
    // The clock hangs on the side wall nearest the console.
    const left=v.lectern[0]<x,z=1.32;
    const group=new Group(),rim=new Batch(group,b.shared);
    group.position.set(theatreSpan(v.outline,z)[left?0:1],0,z);
    group.rotation.y=left?Math.PI/2:-Math.PI/2;
    clock(group,rim,0,2.507);
    rim.flush();
    b.parent.add(group);
  }
  if(item.code==='CYPP4'){
    // P4 also has a 4.88 m single display. Show it stowed above the
    // working pair so that it never covers either projection.
    part(0,4.346,.191,5.069,.197,.201,steel,'brushed');
    part(0,4.245,.228,4.929,.046,.088,dark,'metal');
    for(const side of [-1,1])part(side*2.384,(h+4.432)/2,.171,.048,h-4.432,.126,steel,'brushed');
    b.post([x,7.621],h-.437,.874,.046,dark,'metal');
    projection(b,x,h-.921,7.621);
  }
}

function auditoriumCeiling(b,plan,bays,tint){
  const {venue:v,height:h}=plan;
  // The deep transverse joints expose the dark ceiling above the rafts.
  b.plate(v.outline,h,0x343238,'solid',[],true);
  const corners=[...new Set(v.outline.map(p=>p[1]))].sort((a,b)=>a-b);
  const [l,r]=theatreSpan(v.outline,.112),centre=(l+r)/2;
  const pitch=(r-l)/(2*Math.round((r-l)/3)+1);
  for(const {start,end} of bays){
    // Partition the slab at every change of width, including P4's
    // projecting vestibule. The light rows continue on the same axes.
    const cuts=[start,...corners.filter(z=>z>start&&z<end),end];
    for(let i=1;i<cuts.length;i++){
      const z=(cuts[i-1]+cuts[i])/2;
      const [a,c]=theatreSpan(v.outline,z);
      b.box([(a+c)/2,z],h-.14,c-a,.16,cuts[i]-cuts[i-1],tint,'labPaint');
    }
    for(const t of [.25,.75]){
      const z=start+(end-start)*t;
      const [a,c]=theatreSpan(v.outline,z-.11),[d,e]=theatreSpan(v.outline,z+.11);
      const first=centre+pitch*Math.ceil((Math.max(a,d)+.25-centre)/pitch);
      for(let x=first;x<Math.min(c,e)-.25;x+=pitch)downlight(b.parent,b,[x,z],h-.211);
    }
  }
}

function auditorium(b,plan,item){
  const count=Math.round(plan.d/2.46),pitch=plan.d/count;
  const bays=Array.from({length:count},(_,i)=>({start:i*pitch+.112,end:(i+1)*pitch-.112}));
  walls(b,plan,(part,p,n,span)=>wallLining(part,p,n,span,plan,bays));
  teachingWall(b,plan,item);
  const warm=item.code==='CYPP2'||item.code==='CYPP3';
  auditoriumCeiling(b,plan,bays,warm?0xe4c9a8:0xefede1);
}

export function scienceShell(b,plan,item){
  if(plan.venue.fixed)auditorium(b,plan,item);
  else classroom(b,plan,item);
}

import * as T from 'three';
import {Batch,add,along,edges,mid} from './batch.js';
import {FloorLighting} from './lighting.js';
import {theatreSpan} from './roomSection.js';
import {shell} from './leSeating.js';
import {hall as h,bow,grandLevel} from './grandLayout.js';
export {grandPlan,grandWalk} from './grandLayout.js';

const metal=0x49413e,wood=0xe49f65,trim=0x945334,brass=0xecbd76,warm=0xffe2a2;
const wings=[-1,1];
function arc(q,x=-h.edge,u=h.edge,count=36){
  return Array.from({length:count+1},(_,i)=>{
    const a=x+(u-x)*i/count;
    return [a,q-bow(a)];
  });
}
function band(b,line,low,high,depth,tint,key='walnut'){
  edges(line,(a,c)=>b.strip(a,c,(low+high)/2,high-low,depth,tint,key),false);
}
function deck(b,plan,balcony){
  let edge=arc(balcony?h.balustrade:h.stage),y=balcony?h.upper:0;
  for(const [q,tier] of balcony?plan.upper:plan.lower){
    const next=arc(q);
    b.plate([...edge,...next.slice().reverse()],y,0x644539,'carpet');
    band(b,next,y-.002,tier,.016,0x7d4a30);
    // Narrow nosings continue through each open stair aisle.
    for(const side of wings){
      const run=balcony?6.66+.29*(q-h.gallery):q<35?5.19:h.aisle;
      const x=side*run;
      band(b,arc(q-.011,x-.494,x+.494,2),tier-.028,tier+.002,.022,0xdca66b,'metal');
    }
    edge=next;y=tier;
  }
  b.plate([...edge,[h.edge,h.rear],[-h.edge,h.rear]],y,0x634437,'carpet');
  if(balcony){
    const line=arc(h.balustrade);
    band(b,line,h.upper-.361,h.upper+.694,.18,0xd58a52);
    band(b,line,h.upper+.694,h.upper+.744,.21,brass);
    band(b,line,h.upper-.36,h.upper-.323,.206,brass,'metal');
    // Solid parapet below the rail, with two dark recessed apertures.
    for(const side of wings){
      const x=side*7.47;
      band(b,arc(h.balustrade-.105,x-.495,x+.495,3),h.upper-.29,h.upper-.087,.034,metal,'metal');
    }
  }else{
    // The low oak front to the rear price section is visible above S.
    const q=plan.rows[15].z-.49,y=plan.rows[14].tier;
    band(b,arc(q,-4.731,4.731,18),y,y+.741,.088,0xc57945);
    band(b,arc(q,-4.731,4.731,18),y+.741,y+.781,.102,brass);
    for(const side of wings)for(let i=1;i<plan.wingRail.length;i++){
      const point=(j,y)=>{
        const [x,tier,z]=plan.wingRail[j];
        return [side*x,tier+y,z];
      };
      b.deck(point(i-1,.337),point(i,.337),.071,.829,0xb66a41,'walnut',.019);
      b.deck(point(i-1,.752),point(i,.752),.102,.041,brass,'walnut',.024);
    }
    b.plate([...arc(h.balustrade),[h.edge,h.rear],[-h.edge,h.rear]],h.upper-.345,0xb87a55,'walnut');
    for(let j=-6;j<=6;j++){
      const x=1.83*j,z=h.balustrade+.906-bow(x);
      b.post([x,z],h.upper-.359,.032,.182,metal,'metal');
      b.post([x,z],h.upper-.378,.013,.112,warm,'lamp');
    }
  }
}

function stage(b,plan){
  const front=arc(h.stage,-h.apron,h.apron);
  const u=plan.lining[plan.lining.length/2][0];
  b.plate([[-u,h.back],[u,h.back],...front.slice().reverse()],h.platform,0xffdf9f,'oak');
  band(b,front,0,h.platform,.059,0xcb8750);
  band(b,front,h.platform-.061,h.platform,.096,brass);
  for(let i=-83;i<=83;i++){
    const x=.102*i;
    if(Math.abs(Math.abs(x)-h.stageSteps)<.755)continue;
    b.box([x,h.stage-bow(x)+.042],.462,.048,.871,.041,0xac603c,'walnut');
  }
  for(const side of wings){
    const a=side*h.stageSteps;
    let edge=arc(h.stage,a-.73,a+.73,4);
    for(const [q,y] of plan.platformSteps.slice(1)){
      const next=arc(q,a-.73,a+.73,4),top=y+h.platform/6;
      b.plate([...edge,...next.slice().reverse()],top,0xf7c785,'oak');
      band(b,next,0,top,.024,0xc37846);
      for(const k of [0,4])b.strip(edge[k],next[k],top/2,top,.028,trim,'walnut');
      edge=next;
    }
  }
  // Angled reflectors behind the orchestra rather than a flat projection wall.
  for(let i=0;i<10;i++){
    const left=-u+2*u*i/10,right=left+2*u/10,dx=(right-left)*.36;
    const folds=[[left,h.back],[left+dx,h.back+.207],[right,h.back]];
    band(b,folds,.91,11.816,.059,i%2?0xc77b47:0xe09965);
    band(b,folds,.969,1.09,.082,trim);
    band(b,folds,11.682,11.725,.077,warm,'lamp');
  }
  b.box([0,h.back-.063],plan.height/2,2*u,plan.height,.105,trim,'walnut');
  for(const sign of wings){
    const a=sign*h.monitors[0],c=h.monitors[1],y=h.platform;
    b.box([a,c],y+.099,.598,.185,.388,0x342e2b,'metal');
    b.deck([a,y+.108,c-.222],[a,y+.302,c+.174],.632,.118,0x46403d,'acoustic');
    b.box([a,c+.162],y+.181,.619,.31,.051,0x403732,'metal');
  }
  const [x,z]=h.lectern,y=h.platform;
  b.box([x,z],y+.046,.74,.092,.527,metal,'metal');
  b.box([x,z],y+.542,.562,1.018,.368,wood,'walnut');
  b.box([x,z+.18],y+.625,.452,.594,.014,trim,'walnut');
  b.box([x,z],y+1.061,.796,.074,.536,0x844827,'walnut');
  b.post([x-.088,z+.054],y+1.225,.274,.044,metal,'metal');
  b.box([x-.088,z+.054],y+1.384,.421,.252,.044,0x272223,'metal');
  b.box([x-.088,z+.081],y+1.384,.393,.227,.007,0x29353b,'glass');
  b.pipe([x+.215,y+1.078,z+.128],[x+.215,y+1.283,z+.015],.017,metal,'metal');
  b.pipe([x+.215,y+1.283,z+.015],[x+.21,y+1.326,z-.143],.021,metal,'metal');
  b.oval([x+.21,z-.15],y+1.328,.04,.039,.094,0x232121);
}

function chairs(b,rows){
  const back=(depths,key)=>shell(depths,(u,v,w,r,lip)=>{
    const x=u*w*(1-.036*v),y=(key==='fabric'?.707:.655)+v*r-.016*u*u;
    return [x,y,.152+(y-.45)*.143-.74*x*x+lip];
  });
  const ply=back([[.193,.28,.027],[.242,.316,.018],[.242,.316,-.014],[.174,.241,-.02]],'walnut');
  const pad=back([[.203,.235,-.016],[.224,.25,-.038],[.218,.244,-.085],[.145,.175,-.11]],'fabric');
  const matrix=new T.Matrix4();
  for(const row of rows)for(const seat of row.seats){
    const {x,z,tier:y,angle,shade}=seat,n=[Math.sin(angle),Math.cos(angle)];
    const at=(dx,dz)=>add(along([x,z],n,dx),n,dz);
    matrix.makeRotationY(angle).setPosition(x,y,z);
    b.emit('walnut',ply,matrix,0xf0ba7b);
    b.emit('fabric',pad,matrix,shade);
    b.cushion(at(0,-.055),y+.422,.459,.106,.392,shade,'fabric',angle,.052);
    b.box(at(0,-.032),y+.359,.408,.046,.337,trim,'walnut',n);
    b.box(at(0,-.156),y+.23,.427,.297,.035,0xe7a369,'walnut',n);
    b.box(at(0,-.178),y+.322,.047,.021,.009,metal,'metal',n);
    // Adjacent chairs share a standard and an arm. Only the last in a
    // bank has a second exposed end, including at each of the open bays.
    for(const sign of seat.end?wings:[-1]){
      const edge=sign*.279/n[1];
      b.box(at(edge,.046),y+.019,.069,.038,.307,metal,'metal',n);
      b.box(at(edge,.057),y+.316,.042,.576,.102,metal,'metal',n);
      b.box(at(edge,.021),y+.49,.036,.238,.251,0xe1a66a,'walnut',n);
      b.box(at(edge,-.042),y+.631,.056,.047,.419,0xffcd8c,'walnut',n);
    }
    b.lighting.stamp([x,z],.447,.371,n,0,.337,.916);
  }
  ply.dispose();pad.dispose();
}

// Each side bay is lined with split timber panels and a canted rib. The
// lower ledge and upper cornice follow the rake of the side walls.
function bays(b,plan){
  const side=plan.lining.slice(plan.lining.length/2);
  for(const sign of wings)edges(side.map(([x,z])=>[x*sign,z]),(a,c,length,tangent,i)=>{
    const n=[-sign*tangent[1],sign*tangent[0]];
    const count=Math.round(length/(i?3.32:2.61)),w=length/Math.max(1,count);
    const part=(p,offset,y,width,height,d,tint,key='walnut')=>b.box(add(p,n,offset),y,width,height,d,tint,key,n);
    part(mid(a,c),-.061,plan.height/2,length+.053,plan.height,.121,0x68391d);
    if(!i){
      const column=add(a,tangent,length*.63);
      part(column,.133,5.226,.281,2.914,.161,0x432f29,'metal');
      part(column,.216,5.226,.235,2.873,.015,0x292529,'acoustic');
      if(sign<0){
        const door=add(a,tangent,1.529);
        part(door,.075,h.platform+1.093,1.131,2.189,.056,trim);
        part(door,.114,h.platform+1.063,1.019,2.091,.031,wood);
      }
    }
    for(let j=0;j<count;j++){
      const p=add(a,tangent,(j+.5)*w);
      const base=i?0:h.platform;
      const seam=i?6.21+(p[1]-20)*.086:6.124;
      for(const [low,high] of [[base,seam],[seam+.099,plan.height]]){
        const panels=Math.ceil((high-low)/.668),rise=(high-low)/panels;
        for(let k=0;k<panels;k++)
          part(p,.023,low+(k+.5)*rise,w-.039,rise-.011,.048,(j+i)%2?0xcf8150:0xd98d59);
      }
      const rib=add(a,tangent,j*w);
      part(rib,.076,(plan.height+base)/2,.138,plan.height-base,.192,0x935332);
      part(rib,.19,(plan.height+base)/2,.049,plan.height-base,.068,wood);
      if(p[1]>h.stage&&p[1]<h.balustrade){
        part(p,.14,seam,w-.048,.116,.393,trim);
        part(p,.239,seam-.069,w-.49,.013,.082,warm,'lamp');
      }
      part(p,.136,12.158,w-.085,.12,.293,wood);
      part(p,.211,12.085,w-.285,.014,.084,warm,'lamp');
    }
  },false);
}

function reflectors(b,plan){
  // A dark rigging void separates the gently cambered transverse clouds.
  b.plate(plan.outline,plan.height,0x251e1a);
  for(let i=0;i<9;i++){
    const z=10.58+4.091*i,half=Math.min(11.53,5.79+i*1.16);
    const y=11.413+Math.min(1.042,i*.184);
    const at=x=>[x,y+.43*(x/half)**2,z];
    const depth=i<3?3.143:3.412;
    for(let j=-4;j<4;j++){
      const x=j*half/4;
      b.deck(at(x),at(x+half/4),depth,.147,0xf1cf9f,'solid',.002);
    }
    for(const sign of wings){
      const x=sign*half*.72;
      for(const r of wings)b.post([x,z+r*1.06],(y+plan.height)/2,plan.height-y,.028,metal,'metal');
    }
    b.box([0,z+1.978],y+.453,half*2,.061,.063,metal,'metal');
    for(let j=-4;j<=4;j++){
      const x=half*j/4.73;
      b.box([x,z+1.978],y+.304,.348,.273,.259,0x282527,'metal');
      b.box([x,z+1.978],y+.158,.295,.019,.165,0xffecd2,'lamp');
    }
  }
}

function portalWall(b,plan,balcony){
  const top=balcony?plan.height:h.upper-.324;
  const floor=balcony?plan.upperY:plan.lowerY;
  const x=balcony?h.stair:h.aisle,z=h.rear,half=h.width/2;
  const panel=(a,c,y,t)=>b.box([(a+c)/2,z],(y+t)/2,c-a,t-y,.166,0xba7145,'walnut');
  const [left,right]=theatreSpan(plan.outline,z);
  const bottom=balcony?h.upper-.324:0;
  panel(left+.12,-x-half,bottom,top);
  panel(-x+half,x-half,bottom,top);
  panel(x+half,right-.12,bottom,top);
  for(const sign of wings){
    const a=x*sign;
    panel(a-half,a+half,bottom,floor);
    panel(a-half,a+half,floor+2.407,top);
    for(const edge of wings)b.box([a+edge*half,z],floor+1.224,.089,2.448,.267,trim,'walnut');
    b.box([a,z],floor+2.422,h.width+.089,.088,.267,trim,'walnut');
    b.box([a,z-.141],floor+2.711,.403,.164,.021,0xc1fff0,'lamp');
  }
  const windows=balcony?[-5.86,-1.44,1.44,5.86]:[-3.7,0,3.7];
  for(const a of windows){
    const w=balcony?1.793:a===0?2.685:.804;
    b.box([a,z-.099],floor+1.78,w+.091,.767,.085,metal,'metal');
    b.box([a,z-.157],floor+1.78,w,.687,.036,0x385053,'glass');
    if(w>1)b.box([a,z-.182],floor+1.78,.048,.724,.032,metal,'metal');
  }
}

function stairs(b,plan){
  for(const sign of wings){
    const x=h.stair*sign;
    const outer=x+sign*h.width/2;
    const r=theatreSpan(plan.outline,h.stairEnd)[sign>0?1:0]-sign*.11;
    b.strip([outer,h.rear],[outer,h.stairEnd],(plan.height+plan.lowerY)/2,plan.height-plan.lowerY,.093,wood,'walnut');
    b.strip([outer,h.stairEnd],[r,h.stairEnd],(plan.height+plan.lowerY)/2,plan.height-plan.lowerY,.093,wood,'walnut');
    let start=h.rear,y=plan.upperY;
    for(const [end,tier] of plan.stairSteps){
      const run=end-start;
      b.box([x,(start+end)/2],(y+plan.lowerY)/2,h.width,y-plan.lowerY,run,0xcba070,'oak');
      b.box([x,end-.012],y-.014,h.width,.028,.034,brass,'metal');
      for(const edge of wings){
        const a=x+edge*h.width/2;
        b.box([a,(start+end)/2],(plan.lowerY+y+.939)/2,.081,y+.939-plan.lowerY,run,trim,'walnut');
        b.deck([a,y+.958,start],[a,tier+.958,end],.094,.052,wood,'walnut',.003);
      }
      y=tier;start=end;
    }
  }
}

function foyer(b,plan){
  const z=h.rear,y=plan.lowerY,[l,r]=theatreSpan(plan.outline,z);
  b.plate([[l,z],[r,z],...plan.outline.filter(p=>p[1]>z).sort((a,b)=>b[0]-a[0])],y,0xfff4eb,'tile');
  edges(plan.outline,(a,c,w,t,i)=>{
    const n=[-t[1],t[0]],p=mid(a,c);
    const span=(x,u,lo,hi,tint,key='plaster')=>
      b.box(add(add(p,t,(x+u)/2),n,.092),(lo+hi)/2,u-x,hi-lo,.155,tint,key,n);
    const doors=plan.doors.filter(d=>d.edge===i).map(d=>({
      ...d,offset:(d.at[0]-p[0])*t[0]+(d.at[1]-p[1])*t[1]
    })).sort((a,b)=>a.offset-b.offset);
    let side=-w/2;
    for(const door of doors){
      const {offset:o,w:width,at}=door;
      span(side,o-width/2,0,plan.height,0xb06043,'walnut');
      span(o-width/2,o+width/2,0,y,trim);
      span(o-width/2,o+width/2,y+3.015,plan.height,0xb06043,'walnut');
      // Glazed double leaves in the registered opening. The viewer starts
      // just inside the building and directions retain the exterior stop.
      span(o-width/2,o+width/2,y,y+3.015,0x4b4642,'glass');
      for(const s of [-1,0,1])b.box(add(add(at,t,s*width/2),n,.183),y+1.506,.061,3.013,.055,0xd6cec2,'brushed',n);
      for(const s of wings)b.box(add(add(at,t,s*.117),n,.224),y+1.047,.031,.468,.063,0xc9bbb2,'metal',n);
      for(const v of [.124,2.517,2.978])b.box(add(at,n,.184),y+v,width,.051,.054,0xb2ada2,'brushed',n);
      side=o+width/2;
    }
    span(side,w/2,0,plan.height,c[1]>h.rear||a[1]>h.rear?0xf2e3d3:0x7d553d);
  });
  b.box([0,52.42],y+3.68,14.815,.125,11.173,0xf5efe3,'plaster');
  for(const a of [-5.95,-2.91,0,2.91,5.95])for(const v of [48.52,51.85,55.98]){
    b.post([a,v],y+3.606,.037,.182,metal,'metal');
    b.post([a,v],y+3.582,.016,.152,0xffefdc,'lamp');
  }
  stairs(b,plan);
}

function lighting(group){
  for(const [x,y,z,power,radius] of [
    [-3.71,9.24,14.71,33,17.65],[3.72,9.47,16.33,29,16.72],
    [-5.88,10.36,25.54,20,15.5],[6.1,10.88,33.91,22,16.79],
    [0,11.86,42.97,11,12.43],[0,7.156,52.703,8.75,12.54]
  ]){
    const lamp=new T.PointLight(0xffd5a0,power,radius,1.67);
    lamp.position.set(x,y,z);group.add(lamp);
  }
}

export function buildGrandHall(plan){
  const group=new T.Group();
  group.name='Room study · CPD-LG.01';
  // Independent fields keep the balcony seats from darkening the stalls.
  for(const gallery of [false,true]){
    const bounds=gallery?[[-h.edge,35],[h.edge,h.rear]]:plan.outline;
    const light=new FloorLighting(bounds);
    const b=new Batch(group,new Map(),light);
    if(!gallery){
      foyer(b,plan);
      stage(b,plan);
      bays(b,plan);
      reflectors(b,plan);
    }else light.stamp([0,41],26,10,[0,1],1,1.9,.709);
    portalWall(b,plan,gallery);
    deck(b,plan,gallery);
    chairs(b,plan.rows.filter(r=>r.balcony===gallery));
    b.flush(true);
    light.levels(plan.maxTier,(x,z)=>grandLevel(plan,x,z,gallery));
    const map=light.bind(b.shared,group,new T.Color(0xfbdcc6));
    b.shared.get('carpet').addEventListener('dispose',()=>map.dispose());
  }
  lighting(group);
  return {group,plan,slides:null};
}

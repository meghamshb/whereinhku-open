import {add,along} from './batch.js';
import {joinery} from './leClassroom.js';

const steel=0xaeb2b0,black=0x292c2c;
const both=[-1,1];
const chairColours={CY102:0xbac59a,CY104:0xc5bdad,CY105:0x315f96};

// Front is +Z. Keep the legs, backrest and handles in the same frame as
// the rotated walk obstacle, including when the table is folded.
export function fitting(b,o){
  const {x,z,angle=0}=o;
  const n=[Math.sin(angle),Math.cos(angle)];
  const at=(u,v)=>along(add([x,z],n,v),n,u);
  const point=([u,h,v])=>{const [a,q]=at(u,v);return [a,h,q]};
  const pipe=(p,q,d,c=steel,m='metal')=>b.pipe(point(p),point(q),d,c,m);
  const pad=(u,h,v,w,t,d,c,m='leather',tilt=0)=>b.cushion(at(u,v),h,w,t,d,c,m,angle,tilt);
  return {at,n,pipe,pad,part:joinery(b,[x,z],n)};
}

function trestle(b,o){
  const {w,d,kind,fixed,wood}=o;
  const {part,pipe}=fitting(b,o);
  const up=kind==='folded';
  const paint=wood?0xce995c:0xe8e8dd;
  const key=wood?'oak':'labPaint';
  if(up){
    part(0,.864,-.078,w,.6096,.032,paint,key);
    part(0,.864,-.078,w+.005,.616,.023,0x797b77);
  }else{
    part(0,.742,0,w,.032,d,paint,key);
    part(0,.735,0,w+.005,.026,d+.005,wood?0xb1845a:0x767976,key);
  }
  const end=w/2-.161;
  part(0,.666,0,w-.221,.081,.055,black,'metal');
  for(const side of both){
    const u=side*end;
    if(o.braced){
      part(u,.416,0,.037,.562,.047,black,'metal');
      for(const sign of both){
        const foot=sign*.238;
        pipe([u,.145,0],[u,.09,foot],.028,black);
        pipe([u,.09,foot],[u,.011,foot],.03,black);
        pipe([u,.148,0],[u,.592,foot],.022,black);
        pipe([u,.592,foot],[u,.722,foot],.022,black);
      }
      pipe([u,.323,0],[u-side*.318,.684,0],.019,black);
      part(u,.704,0,.038,.046,.523,black,'metal');
    }else if(fixed||wood){
      for(const v of both)pipe([u,.034,v*d*.389],[u,.72,v*d*.37],.033,black);
      part(u,.034,0,.034,.04,d*.821,black,'metal');
    }else{
      part(u,.386,0,.055,.579,.071,black,'metal');
      part(u,.103,0,.044,.04,.517,black,'metal');
      part(u,.7,0,.101,.048,up?.103:.471,black,'metal');
      for(const v of [-.218,.218]){
        part(u,.069,v,.039,.043,.041,steel,'metal');
        pipe([u-.016,.035,v],[u+.016,.035,v],.07,black);
        pipe([u-.018,.035,v],[u+.018,.035,v],.028,steel);
      }
    }
  }
}

function seats(b,o,tint,cutaway,moulded){
  const {at,n,pipe,pad,part}=fitting(b,o);
  // The legs of a nested chair slide just outside the seat below.
  // Each successive shell sits a little higher and farther forward.
  const layers=o.count;
  for(let i=0;i<layers;i++){
    const y=i*.071,z=(i-(layers-1)/2)*.013;
    const c=i%3===1?tint+0x050304:tint;
    if(cutaway){
      part(0,.453+y,z,.439,.049,.428,c);
      part(0,.695+y,z-.204,.42,.304,.036,c);
    }else if(moulded){
      pad(0,.439+y,z,.444,.042,.431,c,'labPaint');
      pad(0,.702+y,z-.198,.432,.273,.042,c,'labPaint',-.147);
      for(const s of both)pipe([s*.181,.452+y,z-.17],[s*.166,.634+y,z-.211],.027,c,'labPaint');
    }else{
      pad(0,.446+y,z,.445,.066,.435,c);
      pad(0,.667+y,z-.209,.424,.373,.058,c,'leather',-.137);
    }
    for(const s of both){
      const u=s*(.219+i*.0026);
      if(!cutaway||i===0)for(const t of both){
        const a=u+s*.012,v=z+t*.215;
        pipe([a,.024+y,v],[u,.43+y,z+t*.128],.018,black);
        if(!cutaway)b.post(at(a,v),.016+y,.032,.025,black,'metal');
      }
      if(!cutaway){
        pipe([s*.193,y+.412,z-.157],[s*.192,y+.798,z-.233],.016,black);
        part(s*.205,y+.402,z,.021,.026,.384,black,'metal');
      }
    }
  }
  if(!cutaway)b.lighting.stamp([o.x,o.z],.456,.43,n,0,.257,.794);
}

function mobilePanel(b,o){
  const {w}=o,{part,pipe}=fitting(b,o);
  const board=o.kind==='board';
  const base=board?.716:.131,h=board?1.13:1.821;
  const finish=board?steel:0xbba578;
  part(0,base+h/2,0,w,h,.048,finish,'brushed');
  part(0,base+h/2,.027,w-.066,h-.067,.018,board?0xfafbf6:0x697372,board?'labPaint':'glass');
  if(board){
    part(0,base+.014,.072,w*.684,.024,.124,steel,'metal');
    for(const s of both)pipe([s*.162,base+.044,.073],[s*.162+.107,base+.044,.073],.021,s>0?0x343942:0x395da1);
  }
  for(const side of both){
    const x=side*(w/2-.055);
    part(x,.106,0,.042,.045,.52,black,'metal');
    part(x,(base+.1)/2,0,.036,base-.08,.03,finish,'metal');
    for(const t of both){
      const v=t*.226;
      pipe([x-.02,.044,v],[x+.02,.044,v],.088,black);
    }
  }
}

export function looseFurniture(b,code,item,cutaway=false){
  const {kind,x,z,w}=item;
  if(kind==='table'||kind==='folded')trestle(b,item);
  else if(kind==='chairs')seats(b,item,chairColours[code]??0x568778,cutaway,code==='CY104');
  else if(kind==='board'||kind==='mirror')mobilePanel(b,item);
  else if(kind==='pier'){
    const h=cutaway?1.979:code==='CY105'?3.678:2.832;
    b.post([x,z],h/2,h,w,0xe6e0cb,'plaster');
    b.post([x,z],.059,.118,w+.012,black,'metal');
  }else return false;
  return true;
}

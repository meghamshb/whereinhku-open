import {knowlesShell,knowlesSeating} from './knowlesInsideShell.js';
import {raysonShell} from './raysonShell.js';
import * as T from 'three';
import {Batch,add,along} from './batch.js';
import {pigments} from './colours.js';
import {teaching} from './teaching.js';
import {audience} from './audience.js';
import {wongTheatre} from './wongTheatre.js';
import {buildBlackBox} from './blackBox.js';
import {buildGrandHall} from './grandHall.js';
import {layout} from './layout.js';
import {mainClassroom} from './mainClassroom.js';
import {theatreRoom} from './leClassroom.js';
import {theatreSeating} from './leSeating.js';
import {theatreTeaching} from './leTeaching.js';
import {kkShell} from './kkShell.js';
import {facultySeating} from './kkSeating.js';
import {idsShell} from './idsShell.js';
import {shawShell} from './shawWorkshop.js';
import {shawFurniture} from './shawFurniture.js';
import {yuetShell} from './yuetShell.js';
import {yuetSeating} from './yuetSeating.js';
import {amenityShell} from './amenityShell.js';
import {studioShell,studioSeats} from './studioShell.js';
import {venueShell} from './venueShell.js';
import {podiumTheatreDetails} from './podiumTheatreDetails.js';
import {podiumStudioSeating} from './podiumStudioSeating.js';
import {venueSeating} from './venueSeating.js';
import {venueTeaching} from './venueTeaching.js';
import {elevation} from './venue.js';
import {FloorLighting} from './lighting.js';

const black=0x29292a,trim=0xccc4b4;
function surfaces(b,plan,item){
  const a=item.appearance||{};
  const {w,d,height,maxTier,p4,hall,grand,stage}=plan;
  const cream=grand?0xd49b6a:p4?0xb89161:hall?0xb98563:0xece5da;
  const floor=a.carpet?0x756e65:0xe7e0d1;
  b.box([0,d/2],-.077,w+.09,.154,d+.09,floor,a.carpet?'fabric':'tile');
  for(const side of [-1,1]){
    const rear=side===1;
    const z=rear?d:0,h=height;
    const panelling=hall||p4;
    const width=w/Math.round(w/(grand?1.461:1.294));
    b.box([0,z+.095*side],h/2,w+.34,h,.188,panelling?0x554634:0xd9d5ca);
    for(let i=0;i<Math.round(w/width);i++){
      const x=width*(i+.5)-w/2;
      const piece=height/Math.ceil(height/(grand?3.4:2.037));
      for(let j=0;j<Math.round(height/piece);j++){
        b.box([x,z],(j+.5)*piece,width-.013,piece-.012,.057,cream,grand?'oak':panelling?'acoustic':'solid');
      }
      if(grand&&!rear){
        // Tall folded reflectors, separated by a dark reveal.
        const offset=Math.pow(Math.abs(2*x/w),2);
        b.box([x,.14+offset*1.38],h/2,width+.013,h,.174,0xc68253,'oak',[-x*.022,1]);
      }
    }
    b.box([0,z-side*.045],.112+(rear?maxTier:0),w,.231,.064,grand?0x533117:0x655747);
    const x=side*w*.5,n=[-side,0],treatment=a.blinds||a.curtain;
    b.box([x+.089*side,d/2],height/2,.169,height,d+.076,cream,grand?'oak':'solid');
    const m=Math.round(d/(grand?2.458:1.992)),each=d/m;
    for(let j=0;j<m;j++){
      const z=(j+.5)*each,rise=Math.max(0,maxTier*(z-stage)/(d-stage));
      const middle=[x,z];
      const part=(offset,y,dist,width,h,depth,tint,key)=>b.box(add(along(middle,n,offset),n,dist),y,width,h,depth,tint,key,n);
      part(0,.159+rise*.5,.036,each,.32+rise,.068,0x786c5e);
      if(grand){
        part(0,height/2,.103,each-.013,height,.193,0x99522f,'oak');
        part(-each*.48,height/2,.38,.081,height,.771,0x9b5733,'oak');
        part(0,height*.676,.378,each,.1,.64,0xcb9864,'oak');
        part(0,height*.666,.489,each-.19,.038,.092,0xffd798,'lamp');
        part(0,height*.365,.231,each-.207,height*.559,.087,0xb56d3f,'acoustic');
      }else if(treatment&&side===1&&j>0&&j<m-1){
        const top=height-.411,base=.883+rise,span=top-base;
        part(0,(top+base)/2,.047,each-.022,span,.074,0xe0e8e4,'window');
        part(0,base,.102,each-.006,.063,.218,trim);
        part(0,top,.124,each-.01,.092,.126,0xe2d5c4,'metal');
        part(.12,(top+base)/2,.091,.031,span,.048,0x685f53,'metal');
        if(a.blinds)for(let i=0;i<Math.floor(span/.069)-2;i++){
          part(0,top-.081-i*.069,.138,each-.084,.061,.036,0xedeadc);
        }
        if(a.curtain)for(let i=0;i<24;i++){
          const offset=(i>11?1:-1)*each*(.497-i%12*.026);
          part(offset,(top+base)*.5,.178+Math.cos(i*2.177)*.035,each*.043,span+.215,.08,pigments[a.curtain],'fabric');
        }
      }else{
        const warm=p4||hall;
        const bottom=Math.min(height-1.511,1.051+rise);
        const top=height-.394;
        const key='acoustic';
        const colour=p4?0xe7bc7c:hall?0xae7d5b:j%2===0?0xdacbb3:0xe9dfc9;
        part(0,(bottom+top)*.5,.078,each-(p4?.354:.055),top-bottom,.112,colour,key);
        part(-each*.499,height*.5,.066,.053,height,.118,warm?0x845934:0xc7c4b8,warm?'oak':'solid');
        if(!p4){
          part(0,.736+rise*.5,.037,each-.039,1.436+rise,.051,0xd6b891,'oak');
          part(0,1.466+rise,.079,each-.017,.052,.062,0x856d55,'oak');
        }
      }
    }
  }
}
function ceiling(b,plan){
  const {w,d,height:h,p4,grand}=plan;
  b.box([0,d*.5],h+.084,w+.086,.167,d,grand?0x3a3734:0xf9f5e8,grand?'solid':'ceiling');
  const nx=Math.ceil(w/(p4?1.557:grand?3.81:2.563)),nz=Math.ceil(d/(p4?1.379:grand?3.592:2.28));
  for(let j=0;j<nz;j++){
    const z=d/nz*(j+.5);
    if(grand){
      b.cushion([0,z],h-.298,w-.6,.42,d/nz-.353,0xead1a5,'oak',0,j%2?.122:-.065);
    }
    for(let k=0;k<nx;k++){
      const x=w/nx*(k+.5)-w*.5;
      if(p4||grand){
        const y=grand?h-.644:h-.056;
        b.post([x,z],y,.091,grand?.373:.208,0x736653,'metal');
        b.post([x,z],y-.05,.023,grand?.276:.173,grand?0xffe1ad:0xfff9e3,'lamp');
      }else{
        b.box([x,z],h-.048,1.247,.087,.372,0xb4b3ad,'metal');
        b.box([x,z],h-.092,1.171,.041,.312,0xfffcf0,'lamp');
        for(let i=-5;i<6;i++)b.box([x+i*.093,z],h-.117,.007,.015,.323,0xf3efe3);
      }
    }
    if(grand||p4)continue;
    const shade=j%2?-1:1;
    b.box([shade*w*.242,z+.356],h-.033,.58,.059,.579,0xa7a69d);
    for(let k=0;k<5;k++)b.box([shade*w*.242,z+.356],h-.069-k*.012,.517-.105*k,.016,.521-.105*k,0xdfdcd4);
  }
}
function accentLights(group,plan,item){
  const {w,d,height,stage,hall,p4}=plan;
  if(plan.extension||plan.venue){
    // Approximate the broad groups of luminaires with a few soft
    // sources below the fixtures. Keep them off the ceiling itself.
    const tiered=!!(plan.extension?.tiered||plan.maxTier),rows=tiered?3:2;
    for(let i=0;i<rows;i++)for(const side of [-1,1]){
      const z=plan.venue?.whiteFixtures?d*(i+.5)/rows:1.892+(d-3.829)*i/(rows-1);
      const warm=plan.venue?.wong,stageWash=warm&&i===0;
      const tint=plan.venue?.whiteFixtures?0xffffff:warm?0xffe4c0:plan.extension?.modern||plan.venue?0xfff8ec:0xffeed8;
      const power=stageWash?13.76:warm?8.51:tiered?4.423:1.797;
      const lamp=new T.PointLight(tint,power,tiered?11.721:7.804,1.624);
      lamp.position.set(side*w*(tiered?.204:.219),height-(stageWash?1.831:tiered?1.332:1.037),stageWash?2.963:z);
      group.add(lamp);
    }
    return;
  }
  const count=hall?3:2;
  for(let j=0;j<count;j++){
    const front=j===0;
    const radius=Math.max(4.63,Math.sqrt(w*w*.22+d*d*.083+height*height));
    const light=new T.PointLight(hall||p4?0xffd8a3:front?0xffeed6:item.appearance?.curtain?0xe2efff:0xfff3e2,
      radius**1.77*(hall?.216:.134),radius*1.24,1.74);
    light.position.set(front?-w*.137:!hall&&item.appearance?.curtain?w*.334:w*.188,
      height*(hall?.75:.905),front?stage*.614:d*(.389+j*.224));
    group.add(light);
  }
}
export function classroom(item){
  const plan=layout(item);
  if(plan.grand)return buildGrandHall(plan);
  if(plan.blackBox)return buildBlackBox(plan,item);
  const group=new T.Group();
  group.name='Room study · '+item.code;
  const {w,d}=plan;
  const light=plan.main||plan.extension||plan.venue?new FloorLighting([[-w/2,0],[w/2,d]],true,plan.venue?.whiteFixtures):null;
  const b=new Batch(group,undefined,light);
  let slides;
  if(plan.venue){
    if(plan.venue.amenity)amenityShell(b,plan);
    else if(plan.venue.shaw)shawShell(b,plan,item);
    else if(plan.venue.auditorium)slides=yuetShell(group,b,plan,item);
    else if(plan.venue.ids)idsShell(b,plan);
    else if(plan.venue.studio303)studioShell(b,plan);
    else if(plan.venue.wong)slides=wongTheatre(group,b,plan,item);
    else if(plan.venue.knowles)knowlesShell(b,plan);
    else if(plan.venue.kk)kkShell(b,plan,item);
    else if(plan.venue.rayson)slides=raysonShell(b,plan,item);
    else venueShell(b,plan,item);
    if(plan.venue.studio303)studioSeats(b,plan);
    else if(plan.venue.shaw)shawFurniture(b,plan,item,false);
    else if(plan.venue.auditorium)yuetSeating(b,plan);
    else if(plan.venue.cpdTheatre)podiumTheatreDetails(b,plan);
    else if(plan.venue.cpdStudio)podiumStudioSeating(b,plan);
    else if(plan.venue.knowles)knowlesSeating(b,plan);
    else if(plan.venue.faculty)facultySeating(b,plan);
    else if(!plan.venue.amenity&&!plan.venue.ids)venueSeating(b,plan,item.code);
    if(plan.venue.screen&&!slides)slides=venueTeaching(group,b,plan,item);
  }else if(plan.extension){
    theatreRoom(b,plan,item);
    theatreSeating(b,plan);
    slides=theatreTeaching(group,b,plan,item);
  }else{
    if(plan.main)mainClassroom(b,plan,item);
    else{
      surfaces(b,plan,item);
      ceiling(b,plan);
    }
    audience(b,plan,item);
    slides=teaching(group,b,plan,item);
  }
  b.flush(!!(plan.extension||plan.venue));
  if(light){
    light.enclosure({c:[0,d*.5],n:[0,1],width:w,depth:d},.803,.736);
    const rake=plan.extension?.tiered?plan:plan.venue?.linearRake;
    const tiers=rake?new T.Vector4(rake.stage,rake.pitch,rake.rise,plan.rows.length-1):null;
    if(plan.venue&&plan.maxTier&&!tiers)light.levels(plan.maxTier,(x,z)=>elevation(plan,x,z));
    const field=light.bind(b.shared,group,new T.Color(0xd2e6fc),tiers);
    // Main Building floors include tile, carpet and timber. Every lit
    // shell has plaster walls irrespective of its floor finish.
    b.shared.get('plaster').addEventListener('dispose',()=>field.dispose());
  }
  if(!plan.venue?.studio303)accentLights(group,plan,item);
  return {group,plan,slides};
}

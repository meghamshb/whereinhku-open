// The hall's two public thresholds and the outer shell come from CPD_LG.
// HKU MUSE plots the balcony separately. It overlaps the stalls in section.
// The drawing fixes seat order and relative offsets, not physical elevations.
import floors from './plans.json';
import {roomSection} from './roomSection.js';
import {inRing} from './batch.js';

const room=floors.find(f=>f.id==='CPD_LG').rooms.find(r=>r.codes.includes('CPD-LG.01'));
const pitch=.936,spacing=.558;
// Poster coordinates in points. A common quadratic fits both seat decks.
const bend=.0005333*(pitch/16.5)*(11.85/spacing)**2;
export const bow=x=>bend*x*x;
export const hall={
  back:8.36,stage:20.09,apron:8.61,platform:.96,stageSteps:7.41,
  first:22.96,gallery:39.78,balustrade:38.61,rear:46.85,edge:13.18,
  aisle:6.02,stair:8.72,stairTop:47.67,stairEnd:55.54,
  width:1.85,lowerRise:.208,upperRise:.302,upper:8.273,
  monitors:[5.21,18.67],lectern:[-.94,17.62]
};
const h=hall;
const upperY=h.upper+3*h.upperRise,lowerY=22*h.lowerRise;
const sides=['left','right'];

// Grouped garnet, olive and blue near the stage are a photographic
// approximation. MUSE's own colours distinguish booking sections.
const shades=[0x303d75,0xaf2741,0xb3a545];
const ribbon=['00111110022110000','01102220001111000','00110001122201100',
  '00001112200011000','00022001111220000','01110002220110000','00112201100011100'];

// [row, odd centre seats, even centre seats, inner seats per side,
//  outer seats per side, innermost outer offset measured in seat widths].
// In particular YY has ten odds and eight evens. T and ZZ have no centre.
const chart=[
  ['F',7,8,5],['G',8,8,5],['H',8,9,5,1,17.1],
  ...[...'IJKL'].map(r=>[r,8,9,5,2,17.1]),
  ['M',8,9,5,3,17.1],['N',8,9,4,3,16.6],['O',8,9,4,4,16.1],
  ['P',8,9,3,5,15.6],['Q',8,8,3,5,15.1],['R',8,8,2,6,14.6],
  ['S',8,8,2,6,14.6],['T',0,0,0,7,14.1],['U',9,8,0,9,12.6],
  ['V',9,9,0,9,12.6],['W',10,9,0,9,12.6],['X',9,9,0,9,12.6],
  ['Y',10,9,0,8,13.1],['YY',10,8,0,9,12.6],['Z',10,9,0,9,12.6],
  ['ZZ',0,0,0,2,16.1],['AA',11,11,0,6,13.5],['BB',12,11,0,6,14],
  ['CC',12,12,0,6,14.5],['DD',13,12,0,2,15]
];

function seatRow([name,odd,even,inner,outer=0,start],i){
  const balcony=i>=23;
  const z=balcony?h.gallery+(i-23)*pitch:h.first+i*pitch;
  const tier=balcony?h.upper+(i-23)*h.upperRise:i*h.lowerRise;
  const row={name,z,tier,balcony,seats:[],wheelchair:[]};
  function place(offset,number,block){
    const x=offset*spacing;
    const section=balcony?'balcony':i>=14||block.startsWith('outer')?'rear':'front';
    const item={row:name,number,section,block,x,z:z-bow(x),tier,angle:Math.atan(2*bend*x),balcony};
    (number===null?row.wheelchair:row.seats).push(item);
  }
  for(let k=0;k<odd+even;k++)
    place(k-(odd+even-1)*.5,k<odd?2*(odd-k)-1:2*(k-odd+1),'centre');
  for(const [index,side] of sides.entries()){
    const sign=index?1:-1;
    for(let j=0;j<inner;j++)place(sign*(Math.min(11,10+i*.5)+j),21-index+j*2,'inner-'+side);
    for(let j=0;j<outer;j++)place(sign*(start+j),31-index+j*2,'outer-'+side);
    if(name==='ZZ'||name==='DD')for(let j=2;j<4;j++)place(sign*(start+j),null,'outer-'+side);
  }
  row.seats.sort((a,b)=>a.x-b.x);
  for(let j=0;j<row.seats.length;j++){
    const seat=row.seats[j];
    seat.end=seat.block!==row.seats[j+1]?.block;
    const stripe=ribbon[i%ribbon.length],index=Math.round(seat.x/spacing)+25+i%3;
    seat.shade=seat.section==='front'?shades[+stripe[index%stripe.length]]:shades[0];
  }
  return row;
}

// A step is a riser at a station in the flattened, curved section z+bow(x).
// Use these same stations for the actual treads and the camera's foot level.
function levels(rows){
  const steps=[];
  for(let i=1;i<rows.length;i++){
    const {z,tier}=rows[i];
    steps.push([z-.612,(rows[i-1].tier+tier)/2],[z-.314,tier]);
  }
  return steps;
}
const platformSteps=Array.from({length:6},(_,i)=>[h.stage+i*.298,h.platform*(5-i)/6]);
const stairSteps=Array.from({length:28},(_,i)=>[
  h.stairTop+i*.258+(i>=14?.904:0),upperY-(i+1)*(upperY-lowerY)/28
]);

// The high timber cheek between the blue wing and the centre stalls
// moves inwards as the coloured banks taper. Its ends stop short of T.
function wingRail(rows){
  const line=[];
  for(const row of rows.slice(2,14)){
    const a=row.seats.findLast(s=>s.block==='inner-right');
    const b=row.seats.find(s=>s.block==='outer-right');
    const x=(a.x+b.x)/2;
    for(const offset of [-.293,.293])line.push([x,row.tier+offset*h.lowerRise/pitch,row.z+offset-bow(x)]);
  }
  return line;
}

export function grandPlan(item){
  const shape=roomSection(room,[-1,0]),rows=chart.map(seatRow);
  const seats=rows.flatMap(r=>r.seats);
  if(item?.capacity&&item.capacity!==seats.length)throw new Error('Grand Hall capacity and seating chart differ');
  // A second lining inside the footprint leaves service space behind the
  // stage and the acoustic returns. It opens out into the splayed stalls.
  const side=[[6.926,h.back],[h.apron,h.stage-bow(h.apron)],[10.74,21.13],
    [12.10,25.35],[13.05,31.33],[13.05,h.rear]];
  const lining=[...side.map(([x,z])=>[-x,z]).reverse(),...side];
  const doors=shape.doors.map((door,i)=>({...door,label:room.doors[i].label}));
  const cross=rows[14].z-.106;
  return {...shape,doors,lining,rows,seats,wingRail:wingRail(rows),wheelchair:rows.flatMap(r=>r.wheelchair),
    grand:true,hall:true,chart:true,stage:h.stage,height:13.81,maxTier:upperY,
    pitch,seatWidth:spacing,lowerY,upperY,lower:levels(rows.slice(0,23)),upper:levels(rows.slice(23)),
    platformSteps,stairSteps,camera:[[-1.23,rows[14].tier+1.625,cross-bow(1.23)],[0,2.62,15.56]]};
}

// Ease only within ten centimetres of a riser. The seat platforms stay flat.
function onSteps(steps,q,base,ease){
  let lo=0,hi=steps.length;
  while(lo<hi){
    const i=(lo+hi)>>1;
    if(steps[i][0]<q-ease)lo=i+1;
    else hi=i;
  }
  const y=lo?steps[lo-1][1]:base;
  if(!ease||lo===steps.length||steps[lo][0]>=q+ease)return y;
  return y+(steps[lo][1]-y)*(.5+(q-steps[lo][0])/(2*ease));
}
export function grandLevel(plan,x,z,balcony=false,ease=0){
  const dx=Math.abs(x);
  if(z>=h.rear){
    if(Math.abs(dx-h.stair)<h.width/2)return onSteps(stairSteps,z,upperY,ease);
    return lowerY;
  }
  const q=z+bow(x);
  if(balcony)return onSteps(plan.upper,q,h.upper,ease);
  if(q<h.stage+1.72&&Math.abs(dx-h.stageSteps)<.73)return onSteps(platformSteps,q,h.platform,ease);
  return q<=h.stage?h.platform:onSteps(plan.lower,q,0,ease);
}

function nearWall(x,z,ring){
  for(let i=0;i<ring.length;i++){
    const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length];
    const u=c-a,v=d-b;
    const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));
    if((a+t*u-x)**2+(b+t*v-z)**2<.34**2)return true;
  }
  return false;
}
export function grandWalk(plan){
  // Use the current eye height to separate coincident x,z positions. An
  // omitted eye means stalls, as for callers checking an exterior door.
  const upper=eye=>eye>(h.upper+lowerY)*.5+1.625;
  const height=(x,z,eye)=>grandLevel(plan,x,z,upper(eye),.106);
  function clear(x,z,eye){
    const dx=Math.abs(x),gallery=upper(eye);
    if(!inRing([x,z],plan.outline)||nearWall(x,z,plan.outline))return false;
    if(Math.abs(z-h.rear)<.34){
      if(Math.abs(dx-(gallery?h.stair:h.aisle))>h.width/2-.265)return false;
    }
    if(z>=h.rear){
      const lateral=Math.abs(dx-h.stair);
      if(z<h.stairEnd+.23&&(dx>h.stair+h.width/2-.277||Math.abs(lateral-h.width/2)<.277))return false;
      return true;
    }
    const q=z+bow(x);
    if(z<h.rear-.34&&(!inRing([x,z],plan.lining)||nearWall(x,z,plan.lining)))return false;
    if(gallery){
      if(q<h.balustrade+.32)return false;
    }else{
      const stair=Math.abs(dx-h.stageSteps);
      if(Math.abs(q-h.stage)<.27&&stair>.496)return false;
      if(q>h.stage-.27&&q<h.stage+1.72&&Math.abs(stair-.73)<.23)return false;
      if(Math.abs(x-h.lectern[0])<.626&&Math.abs(z-h.lectern[1])<.539)return false;
      if(Math.abs(dx-h.monitors[0])<.582&&Math.abs(z-h.monitors[1])<.515)return false;
      if(dx<4.99&&Math.abs(q-(plan.rows[15].z-.49))<.25)return false;
      if(dx>6.9&&dx<9.45){
        for(let i=1;i<plan.wingRail.length;i++){
          const [u,,a]=plan.wingRail[i-1],[v,,b]=plan.wingRail[i];
          const t=Math.max(0,Math.min(1,((dx-u)*(v-u)+(z-a)*(b-a))/((v-u)**2+(b-a)**2)));
          if((dx-u-(v-u)*t)**2+(z-a-(b-a)*t)**2<.347**2)return false;
        }
      }
    }
    for(const row of plan.rows){
      if(row.balcony!==gallery||Math.abs(q-row.z)>.612)continue;
      for(const seat of row.seats){
        const u=x-seat.x,v=z-seat.z;
        if(Math.abs(u)>.71)continue;
        const c=Math.cos(seat.angle),s=Math.sin(seat.angle);
        const a=Math.max(0,Math.abs(u*c-v*s)-.287);
        const b=Math.max(0,Math.abs(u*s+v*c)-.266);
        if(a*a+b*b<.226**2)return false;
      }
    }
    return true;
  }
  function entry(index){
    const door=plan.doors[index];
    if(!door)return;
    const {at,face}=door,x=at[0]-.65*face[0],z=at[1]-.65*face[1];
    return [[x,lowerY+1.625,z],[Math.sign(x)*h.aisle,lowerY+1.43,h.rear]];
  }
  return {clear,height,entry};
}

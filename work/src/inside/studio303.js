// CEDARS STU stage and seating plans, Dec 2017. The perspective of the
// numbered sheet is from the stage, the dimensioned sheet from the booth.
// Distances in metres. Align to the foyer on the 3/F plan, retaining both
// original door positions instead of reflecting them with the seat chart.
import floors from './plans.json';
import {makeVenue,finishVenue} from './venue.js';
import {roomSection} from './roomSection.js';
import {clip} from './venueTiers.js';
import {add,edges,mid} from './batch.js';

const wing=75*Math.PI/180,s=Math.sin(wing),c=Math.cos(wing);
const pitch=.85,width=.51,rise=.17;
const frontRow=15.336;
const centre=[8,11,13,16];
const flank=[7,9,12,15,7];
// The end seat nearest the aisle in each angled row. E is a short
// return at the back of each side, with no continuation behind row D.
const ends=[[3.40,14.11],[4.026,15.06],[4.745,15.654],[5.335,16.727],[6.226,16.684]];
const sides=[-1,1];
const railZ=x=>9.64-(Math.abs(x)-4.26)*.436;

// Each nosing wraps from one flank across the aisle to the middle and
// back to the other flank. A single z-dependent rake would leave chairs
// floating over the wings. These same cuts drive feet, light and meshes.
function steppedFloor(v){
  const bands=[{ring:v.outline,y:0,edges:[]}];
  function layer(dist,front,extra=[]){
    const y=v.levels.at(-1).y+rise;
    v.levels.push({y,dist});
    for(const sign of sides){
      let ring=clip(v.outline,x=>sign*x);
      const local=f=>(x,z)=>f(x*sign,z);
      // The main treads are the union of three outer half planes.
      // Follow their inner profile from the centre out to the guard.
      const lines=front.map(local);
      const cuts=extra.map(local);
      for(const cut of cuts)ring=clip(ring,cut);
      for(const line of lines){
        let region=clip(ring,line);
        for(const other of lines)if(line!==other)region=clip(region,(x,z)=>line(x,z)-other(x,z));
        const risers=[];
        if(region.length>=3){
          edges(region,(a,b)=>{
            if(Math.abs(dist(...a))<1e-6&&Math.abs(dist(...b))<1e-6&&
              Math.abs(dist((a[0]+b[0])/2,(a[1]+b[1])/2))<1e-6)
              risers.push([a,b,rise]);
          });
          bands.push({ring:region,y,edges:risers});
        }
      }
    }
  }
  for(let row=0;row<3;row++)for(const half of sides){
    const mid=frontRow+pitch*row+.42,flank=6.938+pitch*row+.42;
    const corner=mid+.75*(centre[row]*width/2+.074);
    const rear=(x,z)=>z-mid-half*.144;
    const side=(x,z)=>x*s+z*c-flank-half*.144;
    const stair=(x,z)=>(z+x*.75-corner)*.8-half*.217;
    const guard=(x,z)=>z-railZ(x);
    layer((x,z)=>Math.min(guard(x,z),Math.max(rear(x,z),side(Math.abs(x),z),stair(Math.abs(x),z))),
      [rear,stair,side],[guard]);
  }
  v.landing=v.levels.at(-1).y;
  for(const half of sides){
    const outer=(x,z)=>x*s+z*c-9.912-half*.144;
    const front=(x,z)=>z-13.23,rear=(x,z)=>17.44-z;
    layer((x,z)=>Math.min(outer(Math.abs(x),z),front(x,z),rear(x,z)),[outer],[front,rear]);
  }
  v.bands=bands;
}

function studioSeats(plan){
  for(const [row,count] of flank.entries()){
    const z=frontRow+row*pitch,tier=row*rise*2;
    const shade=0xe16b46;
    const middle=centre[row]||0;
    for(let i=0;i<middle;i++)
      plan.seats.push({x:(i-(middle-1)/2)*width,z,row,tier,angle:0,shade,bank:0});
    const [u,v]=ends[row];
    for(const bank of sides)for(let i=0;i<count;i++)
      plan.seats.push({x:bank*(u+i*c*width),z:v-i*s*width,row,tier,angle:bank*wing,shade,bank});
    plan.rows.push({z,tier,count:middle+count*2});
  }
}

export function studio303(item){
  const room=floors.find(p=>p.id==='CYCC_3').rooms.find(r=>r.codes.includes(item.code));
  const section=roomSection(room,[Math.SQRT1_2,Math.SQRT1_2]);
  const plan=makeVenue(section,{
    studio303:true,whiteFixtures:true,fixed:true,noTablet:true,seatWidth:width,
    seatBounds:{front:.31,back:.295},height:5.59,hall:true,modern:true,doorPaint:0x36353a,
    wallDepths:{lining:.12,door:.184},floor:[0x343039,'carpet'],
    qualification:'The seating chart shows 148 seats in three banks. The steps, ceiling height and finishes are approximate.'
  });
  const v=plan.venue;
  steppedFloor(v);
  studioSeats(plan);
  // The two short entrance passages are divided by the control room.
  v.obstacles.push({x:0,z:20.391,w:6.64,d:2.18,booth:true});
  v.soundLocks=[];
  function wall(a,b,kind,d=.122){
    const [dx,dz]=[b[0]-a[0],b[1]-a[1]];
    v.obstacles.push({x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,w:Math.hypot(dx,dz),d,
      angle:Math.atan2(-dz,dx),a,b,kind});
  }
  wall([-4.425,1.49],[4.425,1.49],'curtain');
  for(const sign of sides){
    wall([4.425*sign,1.49],[9.76*sign,6.825],'curtain');
    // On the 3/F drawing the inner doors open into the sound locks
    // at 45° to the exterior doors. Keep leaf edges and hinges in plan.
    const hinges=[[4.725*sign,19.395],[5.795*sign,20.465]];
    const inward=[sign*Math.SQRT1_2,-Math.SQRT1_2];
    v.soundLocks.push({at:mid(...hinges),inward,hinges});
    wall([3.247*sign,19.395],hinges[0],'jamb',.15);
    for(const hinge of hinges)wall(hinge,add(hinge,inward,-.744),'leaf',.05);
    wall([4.487*sign,railZ(4.487)],[9.262*sign,railZ(9.262)],'rail');
    wall([6.902*sign,13.23],[8.32*sign,13.23],'return');
    wall([5.596*sign,17.44],[8.32*sign,17.44],'return');
    for(const z of [4.63,17.36])
      v.obstacles.push({x:sign*6.365,z,w:.7,d:.7,pier:true});
  }
  for(const door of v.doors){
    const sign=Math.sign(door.at[0]);
    // Start at the inner threshold, looking down the side aisle.
    door.entryOffset=sign*5.31-door.at[0];
    door.inset=1.527;
    door.look=[sign*2.77,1.856,13.55];
  }
  plan.chart=true;
  plan.fov=82;
  return finishVenue(plan,item,[0,2.168],[0,1.795,17.98]);
}

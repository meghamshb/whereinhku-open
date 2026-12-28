import {roomSection} from './roomSection.js';
import {makeVenue,addRow,venueWalk} from './venue.js';

const slate=0x434649,stone=0x929195;
const cases=new Set(['KK301','KK315','KK1121']);
const labs=new Set(['KK610','KK1009','KK1104']);

// In a case room the student desk is part of the riser. Keep the two
// aisles aligned instead of dividing each row into three equal lengths.
function discussion(item,room){
  const small=item.code==='KK1121',east=item.code==='KK315';
  const plan=makeVenue(roomSection(room,[0,small||east?-1:1]),{
    caseRoom:true,green:small,frontMonitors:east,fixed:true,curve:small?.038:.057,
    height:3.285,seatWidth:small?.84:east?.673:.749,colour:()=>east?stone:slate,
    lectern:[small?-2.116:east?3.628:-3.751,1.082],floor:[0xb1aca0,'stripe'],
    screen:small?[3.681,1.789]:[3.367,1.794],centres:small?[0]:east?[-1.175,2.647]:[-2.344,2.344]
  });
  const fan=small?[[2,4,2],[2,5,2],[2,5,2],[2,5,2],[2,5,2]]:
    [2,2,3,3].map(n=>[n,east?10:8,n]);
  for(const [i,banks] of fan.entries()){
    // Keep space beyond the recessed doorway on the first row.
    const z=small?3.604+1.402*i:4.876+1.487*i;
    addRow(plan,z,i*(small?.165:.228),banks,small?.84:1.06,{start:z-.886});
  }
  // Rear access through the corner cut-out opposite 313.
  if(east)plan.venue.doors[1].look=[.915,1.374,5.951];
  if(small)plan.venue.doors[1].look=[-.306,1.397,2.04];
  return plan;
}

function workspace(item,room){
  const big=item.code==='KK610',seminar=item.code==='KK1119';
  const plan=makeVenue(roomSection(room,big||seminar?[0,-1]:[-1,0]),{
    lab:!seminar,seminar,bloomberg:item.code==='KK1009',height:3.013,seatWidth:seminar?1.04:1.057,
    colour:()=>slate,screen:seminar?[3.29,1.855]:null,lectern:seminar?[2.783,1.089]:null,
    floor:seminar?[0xb5ada2,'stripe']:[0xe1dacf,'vinyl']
  });
  const v=plan.venue;
  const n=big?4:seminar?4:3;
  for(let i=0;i<n;i++){
    const z=(big?3.168:seminar?2.821:2.427)+i*(seminar?1.632:1.812);
    const banks=big?[4,4,4]:seminar?[3,2]:[2,2];
    addRow(plan,z,0,banks,big?1.45:1.087,{centre:big?.212:0});
    for(const {x,w} of plan.rows[i].blocks)v.obstacles.push({x,z:z-.602,w,d:.714,desk:true});
  }
  if(big)for(const door of v.doors)door.look=[-1.127,1.478,1.788];
  return plan;
}

function conference(room){
  const plan=makeVenue(roomSection(room,[-1,0]),{
    conference:true,height:3.017,seatWidth:.698,screen:[2.775,1.646],floor:[0xf7edd3,'vinyl']
  });
  const v=plan.venue;
  v.obstacles.push({x:0,z:4.951,w:1.651,d:5.93,desk:true});
  v.obstacles.push({x:2.247,z:.984,w:1.051,d:.643,console:true});
  v.obstacles.push({x:-2.157,z:1.032,w:1.207,d:.436,display:true});
  for(const side of [-1,1]){
    for(const [bank,count] of [[1.138,8],[2.658,6]]){
      for(let i=0;i<count;i++){
        plan.seats.push({x:side*bank,z:2.553+.713*i,tier:0,angle:side*Math.PI*.5,shade:0x604792});
      }
    }
  }
  v.doors[0].look=[-1.827,1.401,1.824];
  return plan;
}

export function kkFaculty(item,room){
  const code=item.code;
  const plan=cases.has(code)?discussion(item,room):
    labs.has(code)||code==='KK1119'?workspace(item,room):
    code==='KK910'?conference(room):
    makeVenue(roomSection(room,room.doors[0].face),{
      outlineOnly:true,height:3.04,floor:[0xe6dfd1,'vinyl']
    });
  const {venue:v,rows}=plan;
  v.faculty=true;
  if(v.lectern){
    const [x,z]=v.lectern;
    v.obstacles.push({x,z,w:1,d:.862});
  }
  if(v.outlineOnly)for(const door of v.doors)
    door.look=code==='KK1235'?[-.851,1.404,5.025]:[0,1.405,plan.d*.43];
  plan.maxTier=v.levels.at(-1).y;
  plan.stage=rows.length?rows[0].z-.9:0;
  plan.camera=venueWalk(plan).entry(0);
  return plan;
}

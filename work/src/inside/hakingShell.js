// HKU MECH, Floor-plan-HWB-COB-YPB.pdf, pp. 4–8 and 10. Dimensions not
// on a sheet (especially heights) are estimates. The first-floor finishes
// and hardware follow https://cps.hku.hk/contact/ steps 7–11. Nothing here
// adds a route, unlocks a room or changes the plan used by the walker.
import {Group,Vector3,Shape,Path} from 'three';
import {Batch,add,along,bounds,diff,dist,edges,liftWall,mid,paint,unit} from './batch.js';
import {sign} from './fixtures.js';

const steel=0xd1d0c8,shadow=0x403f3c,cream=0xf4eee3;
const down=[0,1],up=[0,-1],east=[1,0],west=[-1,0];
const local=(p,n)=>(u,d=0)=>add(along(p,n,u),n,d);
const xyz=(p,h)=>[p[0],h,p[1]];
const joinery=(b,p,n)=>(x,y,z,w,h,d,c,key='solid')=>b.box(add(along(p,n,x),n,z),y,w,h,d,c,key,n);

function pull(b,p,n,height,length,material='brushed'){
  for(const s of [-1,1])b.box(p,height+s*(length/2-.044),.025,.027,.06,steel,material,n);
  b.post(add(p,n,.032),height,length,.024,steel,material);
}

// Build around the vision slot so a distant lamp or a passing jamb can be
// seen through it. These doors are mirror-symmetric about the meeting stile.
function stainlessLeaf(parts,w,longPane){
  const panel=joinery(parts,[0,0],down);
  const window=w*.217,x=w*.643,bottom=longPane?.394:1.135,top=1.973;
  const left=x-window/2,right=x+window/2;
  const metal=(x,y,w,h,d=.048,c=steel)=>panel(x,y,0,w,h,d,c,'brushed');
  metal(left/2,1.11,left,2.148);
  metal((right+w)/2,1.11,w-right,2.148);
  metal(x,(2.184+top)/2,window,2.184-top);
  metal(x,(.036+bottom)/2,window,bottom-.036);
  for(const u of [left,right])metal(u,(top+bottom)/2,.018,top-bottom,.062,0x9d9e99);
  for(const y of [bottom,top])metal(x,y,window+.018,.022,.063);
  for(const s of [-1,1]){
    const n=[0,s];
    if(longPane)pull(parts,[w-.07,.052*s],n,1.14,.568,'metal');
    else panel(w-.074,1.076,.026*s,.073,.144,.005,0x9b988e,'brushed');
  }
  metal(w*.246,2.127,.25,.062,.113,0xb6b4a9);
}

// One brushed sheet per leaf. The face picks up warm floor light near
// the bottom and a broad cooler reflection from the ceiling at the top.
function gateSteel(){
  return paint(320,768,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    for(const [t,col] of [[0,'#bfb9aa'],[.09,'#f2efe6'],[.15,'#cbc9bf'],[.39,'#e4e1d8'],
      [.57,'#d5d1c9'],[.78,'#b3a399'],[.89,'#a68b7b'],[1,'#967464']])g.addColorStop(t,col);
    c.fillStyle=g;c.fillRect(0,0,w,h);
    const streak=c.createLinearGradient(0,0,w,h*.012);
    for(const [u,col] of [[0,'#1d150e52'],[.12,'#68493910'],[.27,'#fffcf441'],
      [.44,'#fffcf404'],[.81,'#3b2d211a'],[.97,'#fffcec32'],[1,'#281b1041']])streak.addColorStop(u,col);
    c.fillStyle=streak;c.fillRect(0,0,w,h);
    let seed=3061;
    const random=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
    for(let k=0;k<4200;k++){
      c.fillStyle=k%2?'#fffef50c':'#36292308';
      c.fillRect(random()*w-47,random()*h,15+random()*142,.64);
    }
  });
}

// Both hinges are defined by MECH leaf lines. Opening is a pure function
// of distance, including when playback seeks backwards or crosses a portal
// in a single frame. Keep the same open footprint as the walking mask.
function firstFloorGates(b,parent,plan){
  const gates=[],leaves=plan.lines.filter(l=>l.kind==='leaf');
  const ceiling=parent.getObjectByName('Ceiling'),eye=new Vector3();
  // The static floor shader uses plan coordinates, while the rotating
  // leaves have hinge-local vertices. Share one independent finish.
  const brushed=b.material('brushed'),moving=brushed.clone();
  moving.map=gateSteel();
  moving.onBeforeCompile=brushed.onBeforeCompile;
  moving.customProgramCacheKey=brushed.customProgramCacheKey;
  const surfaces=new Map([['brushed',moving]]);
  for(const {points:[a,z]} of plan.lines.filter(l=>l.kind==='portal')){
    const centre=mid(a,z),entry=centre[0]>0,alongHall=a[0]===z[0];
    const w=dist(a,z)*.5-.052;
    const leaf=new Group(),parts=new Batch(leaf,surfaces);
    stainlessLeaf(parts,w,entry);
    parts.flush();
    leaf.traverse(o=>{
      o.userData.noTrace=true;
      if(o.material!==moving)return;
      // The four rails around the window share hinge-space coordinates.
      // Normalizing each narrow rail separately produced repeated stripes.
      const {position:p,uv}=o.geometry.attributes;
      for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w,p.getY(i)/2.2);
    });
    const pair=[];
    for(const hinge of [a,z]){
      const parking=leaves.find(l=>dist(l.points[0],hinge)<.002);
      const open=unit(diff(parking.points[1],hinge)),closed=unit(diff(centre,hinge));
      const [x,y]=add(hinge,closed,.05),object=pair.length?leaf.clone():leaf;
      object.position.set(x,0,y);
      object.name='HW 1/F gate · '+(entry?'lift lobby':alongHall?'west':'return')+(pair.length?' B':' A');
      const zero=Math.atan2(-closed[1],closed[0]);
      const angle=(closed[1]*open[0]-closed[0]*open[1])*Math.PI/2;
      object.rotation.y=zero+angle;
      pair.push({object,zero,angle});
      parent.add(object);
    }
    gates.push({pair,centre,entry});
  }
  parent.userData.updateGates=camera=>{
    parent.worldToLocal(eye.copy(camera.position));
    for(const {pair,centre,entry} of gates){
      const r=Math.hypot(eye.x-centre[0],eye.z-centre[1]);
      // The lift landing is short. Start shut there, then clear the entire
      // swing before the camera can reach the leaf from either direction.
      const t=!ceiling.visible?1:Math.min(1,Math.max(0,entry?(1.56-r)/.55:(2.74-r)/1.39));
      const u=t*t*(3-2*t);
      for(const {object,zero,angle} of pair)object.rotation.y=zero+u*angle;
    }
  };
}

function reader(b,p,n){
  const part=joinery(b,p,n);
  part(0,1.268,.127,.108,.178,.044,0xddd9cf);
  part(0,1.301,.152,.077,.043,.007,0x8dd1e8,'lamp');
  for(const y of [1.227,1.248,1.269])part(0,y,.151,.072,.009,.006,0x898b84);
}

// MECH p.4 locates the mouths. The returns in CPS step 9 suggest about
// 0.4 m. Keep the open leaves clear of the diagonal from 104 to 104B.
const setback=code=>/^(103|104|105|107[AB])$/.test(code)?.43:0;
function labReveal(b,p,n,w,depth){
  const part=joinery(b,p,n);
  const reach=depth+.093;
  for(const s of [-1,1]){
    const x=s*(w/2+.043);
    part(x,1.16,.093-reach/2,.086,2.32,reach,cream,'plaster');
    part(x,.054,.093-reach/2,.107,.108,reach,0x744637);
    part(x,2.28,.093-reach/2,.089,.048,reach,0xddd8c8,'plaster');
  }
  part(0,2.478,-depth/2,w+.17,.333,depth,cream,'plaster');
  part(0,2.301,-depth/2,w,.025,depth,0xe3ddd0,'plaster');
  const at=local(p,n);
  b.plate([at(-w/2,.006),at(w/2,.006),at(w/2,-depth),at(-w/2,-depth)],.024,0xffffff,'hakingHall');
}

// Page 4 shows equal pairs at 101, 103–106 and 115–116. The suite doors
// swing into 104 and 105, and 104A/B use a separate sliding track.
export function firstFloorDoor(b,parent,d,code,side,space,through,plate){
  const {at:p,face:n,w}=d;
  const depth=setback(code);
  if(depth)labReveal(b,p,n,w,depth);
  const door=add(p,n,-depth),at=local(door,n),part=joinery(b,door,n);
  const sliding=code==='104A'||code==='104B',glazed=code==='112';
  const paired=!sliding&&w>1.12;
  const span=w-.094;
  for(const s of [-1,1]){
    part(s*(w/2-.018),1.135,0,.055,2.27,.214,steel,'brushed');
    part(s*(w/2-.045),1.11,.002,.019,2.22,.08,0x807c70,'metal');
  }
  part(0,2.253,.004,w+.032,.126,.218,steel,'brushed');
  part(0,.017,0,w,.022,.205,0xa3a098,'brushed');
  if(code==='105')reader(b,along(add(p,n,-depth*.42),n,-w/2-.096),east);
  else if(space>.31)reader(b,along(p,n,side*(w/2+.176)),n);
  // No projecting yellow CS flags along this run. Keep the number fixed
  // over paired openings where the meeting stile would split the text.
  if(paired||depth)plate(b,parent,add(p,n,.113),n,code,2.441);
  if(through){
    for(const s of [-1,1]){
      const hinge=at(s*(span/2-.008),-.038);
      visionDoor(b,hinge,[-s,0],span/2-.012,s,false,true);
    }
    return;
  }
  if(paired){
    // The dark rebate closes the five-millimetre seam between meeting
    // stiles. Otherwise the view through 105 continues straight past 106.
    part(0,1.111,-.046,.027,2.156,.021,shadow,'metal');
    for(const s of [-1,1]){
      const centre=at(s*span/4);
      visionDoor(b,centre,n,span/2-.005,s,glazed,false);
    }
    return;
  }
  part(0,1.115,-.025,span,2.184,.048,0xc6c7c3,'labPaint');
  part(0,.133,.003,span,.208,.011,steel,'brushed');
  if(sliding)part(0,2.179,.075,w+.101,.061,.075,steel,'brushed');
  pull(b,at(-span*.5+.097,.028),n,1.09,sliding?.413:.292);
  if(!depth)plate(b,parent,at(0,.013),n,code);
}

function visionDoor(b,p,n,w,s,glazed,open){
  // On an open leaf u=0 is at the hinge. Positive u follows the local
  // tangent, so both returns must extend into the laboratory.
  const centre=open?along(p,n,-s*w/2):p;
  const panel=joinery(b,centre,n);
  const colour=glazed?steel:0xd8d9d6,key=glazed?'brushed':'labPaint';
  panel(0,1.111,-.012,w,2.156,.047,colour,key);
  panel(0,.122,.015,w,.173,.015,steel,'brushed');
  const x=glazed?0:-s*w*.18,y=glazed?1.147:1.524;
  const glassW=glazed?w-.121:.128,glassH=glazed?1.852:.863;
  panel(x,y,.015,glassW+.029,glassH+.035,.019,0x7d817e,'metal');
  panel(x,y,.027,glassW,glassH,.009,glazed?0xa1afa9:0xbdc8c5,'frost');
  pull(b,add(along(centre,n,-s*(w/2-.064)),n,.042),n,1.066,glazed?.62:.31);
  if(open)panel(x,y,-.04,glassW,glassH,.01,0xaab3b1,'frost');
}

// Step 7 shows the 5/F centre pier. At 1/F the facing landing in step
// 11 has light plaster and a small call panel next to the lift.
// The door plane is inside the shaft. The sill ends at the wall face.
export function laboratoryLift(b,above,parent,block,key){
  const {edge,n,wide}=liftWall(block),count=block.count;
  const face=add(edge,n,-.081),bay=wide/count;
  const w=Math.min(1.48,bay*.67),gap=bay-w;
  b.plate(block.outline,2.64,cream);
  edges(block.outline,(a,z)=>{
    if(dist(mid(a,z),face)>.01){
      b.strip(a,z,1.32,2.64,.09,cream,'plaster');
      b.strip(a,z,.054,.108,.108,0x814737);
    }
    above.strip(a,z,3.16,1.04,.09,cream,'plaster');
  });
  const fascia=joinery(b,face,n);
  fascia(0,2.501,-.055,wide,.28,.21,cream,'plaster');
  for(let i=0;i<=count;i++){
    const x=bay*(i-count/2),width=i===0||i===count?gap*.5:gap;
    const centre=x+(i===0?1:i===count?-1:0)*width/2;
    const pier=i===count/2;
    const dark=pier&&key!=='1';
    fascia(centre,1.181,-.054,width,2.362,.21,dark?0x343434:cream,dark?'labPaint':'plaster');
    fascia(centre,.062,.059,width,.124,.017,0x4b4a44,'metal');
    if(!pier)continue;
    const num=sign(parent,add(face,n,.059),n,1.895,Math.min(dark?.477:.228,width-.056),dark?.518:.244,(c,W,H)=>{
      c.fillStyle=dark?'#f6f5ed':'#474540';c.font='500 '+H*.936+'px Georgia,serif';
      c.textAlign='center';c.textBaseline='middle';c.fillText(key,W/2,H*.51,W*.88);
    },1);
    num.name='HW lift floor '+key;
    fascia(0,1.16,.066,.177,.503,.029,steel,'brushed');
    for(const y of [1.056,1.177]){
      b.pipe(xyz(add(face,n,.08),y),xyz(add(face,n,.092),y),.067,shadow,'metal');
      fascia(0,y,.096,.045,.045,.008,steel,'brushed');
    }
    for(let k=-2;k<=2;k++)fascia(k*.023,1.322,.082,.009,.054,.007,shadow);
  }
  for(let i=0;i<count;i++){
    const centre=along(face,n,bay*(i+.5-count/2)),part=joinery(b,centre,n);
    part(0,1.175,-.201,w,2.35,.054,0x393a39);
    part(0,2.26,-.046,w+.005,.209,.235,steel,'brushed');
    for(const s of [-1,1]){
      part(s*(w/2-.046),1.089,-.052,.092,2.178,.246,steel,'brushed');
      part(s*(w/2-.09),1.079,-.035,.011,2.133,.192,0x827f78,'metal');
      const leaf=w*.5-.096;
      part(s*(leaf*.5+.004),1.084,-.147,leaf,2.134,.043,steel,'brushed');
      part(s*(leaf*.5+.004),.079,-.122,leaf,.126,.012,0xc5c0b5,'brushed');
      for(let j=0;j<4;j++)part(s*(.181+.017*j),2.282,.075,.006,.052,.007,shadow);
    }
    part(0,.009,-.032,w-.159,.018,.251,0xd1cfc4,'brushed');
    for(const z of [-.102,-.053,-.009])part(0,.019,z,w-.166,.004,.008,0x5a5955);
    part(0,2.277,.076,.275,.109,.012,0x201d1b);
    sign(parent,add(centre,n,.084),n,2.277,.26,.099,(c,W,H)=>{
      c.fillStyle='#ff5750';c.font='bold '+H*.947+'px monospace';
      c.textAlign='center';c.textBaseline='middle';c.fillText(key,W/2,H*.51,W*.61);
    },2.6).name='HW lift indicator';
  }
}

// Centres in the same 144 dpi plan coordinates as scripts/plans/haking.py.
// These entrances are visible on otherwise blank blocks in the walk model.
// They stay closed and cannot become search results or route endpoints.
// Entry = [wall direction, wall ordinate, doorway abscissa, width, label].
const bays={
  // MECH p. 5 – the 2-10 junction, the run facing 218A and 218's return.
  '2':{origin:[838,640],scale:[.067,.062],doors:[
    [up,799,663,.91,'2-15C'],[up,799,818,1.49,'2-15'],[up,799,957,.96,'2-15A'],
    [up,799,995,1.43,'2-16'],[down,758,620,.94,'2-13'],[down,758,820,.95,'2-14'],
    [up,573,811,1.46,'2-19'],[down,532,1066,.98,'2-30']
  ]},
  // MECH p. 7 – opposite the second 735 door, not the 715–730 run.
  '7':{origin:[716.5,508],scale:[.0455,.047],doors:[
    ...[194,261,327,369,432,531,573,634,702,776,873].map((x,i)=>[down,383,x,.947,String(701+i)]),
    [up,427,384,1.02,'738'],[up,427,501,1,'737'],[up,427,570,.977,'736']
  ]},
  // MECH pp. 8 and 10 – G01 and G10, and the pair beyond the LG14 turn.
  G:{origin:[714.5,587],scale:[.0675,.062],doors:[
    [down,583,961,1.76,'G01'],[up,611,465,1.58,'G10']
  ]},
  LG:{origin:[1047,720.5],scale:[.059,.06],doors:[
    [down,639,1092,1.12,'LG15']
  ]},
  // HKU Safety Office FPHW.pdf p. 11 (2015), same registration as
  // scripts/plans/science_upper.py. The leaves at 816 sit in two
  // diagonal returns. The door leading to the west stair is separate.
  '8':{origin:[700,270.5],scale:[.061,.061],doors:[
    [up,174,1000,3.416,'816']
  ]}
};

function fixedDoor(b,parent,p,n,w,label){
  const part=joinery(b,p,n),paired=w>1.12;
  for(const s of [-1,1])part(s*(w/2-.025),1.12,0,.054,2.24,.135,steel,'brushed');
  part(0,2.211,0,w,.062,.136,steel,'brushed');
  part(0,1.105,-.051,w-.091,2.196,.021,0x3d3e3d);
  const leaf=(w-.124)/(paired?2:1);
  for(const s of paired?[-1,1]:[0]){
    part(s*(leaf+.009)/2,1.093,-.009,leaf,2.149,.052,0xb3babc,'labPaint');
    part(s*(leaf+.009)/2,.095,.022,leaf,.147,.013,steel,'brushed');
  }
  const pullX=paired?.083:-leaf/2+.083;
  part(pullX,1.107,.031,.085,.374,.017,steel,'brushed');
  part(pullX+.054,1.061,.062,.149,.022,.051,steel,'metal');
  if(!label)return;
  part(0,1.585,.026,.266,.12,.016,0x343737);
  const plate=sign(parent,add(p,n,.036),n,1.585,.257,.113,(c,W,H)=>{
    c.fillStyle='#f7f6ee';c.textAlign='center';c.textBaseline='middle';
    c.font='bold '+H*.685+'px Arial';c.fillText(label,W/2,H*.53,W*.896);
  },2.26);
  plate.name='HW corridor reference '+label;
}

export function laboratoryPartition(b,above,parent,block,key){
  const {outline}=block,{c}=bounds(outline),sheet=bays[key];
  b.plate(outline,2.64,cream);
  edges(outline,(a,z,length,v)=>{
    const m=mid(a,z),axis=Math.abs(v[0])>.99?0:1;
    const n=axis===0?(m[1]>c[1]?down:up):(m[0]>c[0]?east:west);
    const openings=[];
    if(sheet)for(const [side,line,x,w,label] of sheet.doors){
      if(side!==n||Math.abs((line-sheet.origin[1])*sheet.scale[1]-m[1])>.002)continue;
      const p=[(x-sheet.origin[0])*sheet.scale[0],m[1]];
      const at=(p[0]-a[0])*v[0];
      if(at>w*.5&&at<length-w*.5)openings.push({at,p,w,label});
    }
    const wall=(from,to)=>{
      if(to-from<.003)return;
      const start=add(a,v,from),end=add(a,v,to);
      b.strip(start,end,1.32,2.64,.086,0xffffff,'plaster');
      b.strip(start,end,.055,.11,.112,0x814737);
    };
    let start=0;
    for(const {at,p,w,label} of openings.sort((x,y)=>x.at-y.at)){
      // FPHW: the paired leaves project from y=174 to y=163, with
      // 45-degree flared jambs (983→972, 1017→1028 on the sheet).
      const projection=label==='816'?.671:0,half=w/2-projection;
      wall(start,at-half);
      const centre=add(p,n,projection);
      if(projection){
        for(const s of [-1,1]){
          const a=along(p,n,s*half),z=along(centre,n,s*w/2);
          b.strip(a,z,1.32,2.64,.086,0xffffff,'plaster');
          b.strip(a,z,.055,.11,.112,0x814737);
        }
        b.plate([along(p,n,-half),along(p,n,half),along(centre,n,w/2),along(centre,n,-w/2)],2.64,cream);
        const limit=add(centre,n,.24),edge=w/2+.2;
        (parent.userData.obstacles??=[]).push([
          along(p,n,edge),along(p,n,-edge),along(limit,n,-edge),along(limit,n,edge)
        ]);
      }
      b.box(centre,2.44,w,.4,.086,0xffffff,'plaster',n);
      fixedDoor(b,parent,centre,n,w,label);
      start=at+half;
    }
    wall(start,length);
    above.strip(a,z,3.16,1.04,.086,0xffffff,'plaster');
  });
}

function lettering(parent,p,n,y,width,height,text,ink,weight=650){
  const panel=sign(parent,p,n,y,width,height,(c,W,H)=>{
    c.fillStyle=ink;c.font=weight+' '+H*.77+'px Arial, sans-serif';
    c.textAlign='center';c.textBaseline='middle';
    c.fillText(text,W*.5,H*.53,W*.97);
  },Math.min(7.8,width/height));
  panel.name='HW · '+text;
  return panel;
}

function exitBox(b,parent,p,n){
  b.box(p,2.469,.435,.179,.062,0xdbdfd7,'metal',n);
  b.box(add(p,n,.033),2.469,.397,.143,.008,0xf5ffff,'lamp',n);
  lettering(parent,add(p,n,.04),n,2.469,.386,.14,'EXIT 出口','#05745c',800);
}

// Alarm bell over a recessed hose cabinet. Positions follow MECH, including
// the paired red symbols beside 107A and across the hall at 316.
function hose(b,parent,p,n){
  const part=joinery(b,p,n);
  part(0,1.238,.109,.669,1.178,.023,0xabaaa3);
  part(0,1.238,.123,.64,1.15,.017,0xeeeae1,'labPaint');
  part(.229,1.244,.145,.074,.036,.032,steel,'metal');
  lettering(parent,add(p,n,.136),n,.819,.489,.085,'HOSE REEL','#a53623');
  part(0,2.011,.134,.119,.118,.062,0xbb3926,'labPaint');
  part(0,2.012,.167,.086,.05,.012,0xf1ede3);
  const bell=along(p,n,-.213);
  const tube=(s,t,d,c)=>b.pipe(xyz(add(bell,n,s),2.24),xyz(add(bell,n,t),2.24),d,c,'metal');
  tube(.099,.143,.214,0x736959);tube(.144,.212,.188,0xa63524);tube(.21,.219,.036,0x695447);
  part(-.214,2.494,.127,.02,.384,.019,0x958f81,'metal');
}

function louvres(b,p,n,w){
  const part=joinery(b,p,n);
  part(0,1.311,.044,w,2.622,.097,cream,'labPaint');
  for(const y of [.594,1.843]){
    part(0,y,.095,w-.087,1.057,.015,0x484540);
    for(let i=-12;i<=12;i++)part(0,y+i*.042,.112,w-.078,.024,.023,cream,'labPaint');
  }
}

// In step 9 the cases stand proud of the lab wall. A light backboard,
// deep end plates and a pair of glazed sliders are visible at an angle.
// The contents cannot be read. Keep the reference papers at the jamb.
function labCase(b,parent,x,w){
  const p=[x,5.642],part=joinery(b,p,down);
  part(0,1.554,.115,w-.098,1.139,.043,shadow);
  part(0,1.549,.157,w-.04,1.094,.041,0xc1cbd0,'labPaint');
  part(0,2.084,.217,w,.137,.228,steel,'brushed');
  part(0,2.011,.227,w-.06,.016,.203,0x575755,'metal');
  part(0,1.001,.222,w,.044,.227,steel,'brushed');
  part(0,1.024,.281,w-.04,.009,.088,0x716d66);
  for(const s of [-1,1]){
    part(s*(w/2-.018),1.55,.218,.036,1.128,.226,0xe2dfd5,'metal');
    part(s*w*.321,.938,.189,.037,.087,.176,0x695d51,'metal');
    part(s*w*.321,2.429,.177,.013,.56,.013,steel,'metal');
    part(s*w*.321,2.699,.177,.068,.017,.061,cream,'metal');
    part(s*.012,1.519,.303+s*.009,.014,.99,.021,steel,'brushed');
    part(s*.062,1.397,.327,.013,.071,.024,shadow,'metal');
  }
  const glass=sign(parent,add(p,down,.303),down,1.521,w-.07,.99,(c,W,H)=>{
    const g=c.createLinearGradient(0,0,W*.37,H);
    for(const [t,col] of [[0,'#61738155'],[.26,'#eef9ff42'],[.29,'#eff8ff19'],
      [.69,'#92afbc21'],[.72,'#fffde72c'],[1,'#69797f4c']])g.addColorStop(t,col);
    c.fillStyle=g;c.fillRect(0,0,W,H);
    c.fillStyle='#f1f8ff55';
    for(const x of [.09,.54])c.fillRect(W*x,H*.039,W*.296,H*.018);
  },w/.99,false,128);
  glass.material.depthWrite=false;
  glass.userData.noTrace=true;
  glass.name='HW sliding glass';
}

// Only the paper outlines and coloured headers are discernible on the
// pier beside 105. Do not infer instructions, hours or access from them.
function pierNotices(b,p){
  const part=joinery(b,p,down);
  for(const [x,y,w,h,ink] of [[-.542,1.594,.186,.373,0x49545e],[.001,1.951,.296,.37,0x994433],
    [.56,1.704,.218,.306,0x4d5556],[.56,1.399,.21,.241,0x999891],[-.054,1.565,.225,.327,0x938477]]){
    const z=y<1.8&&Math.abs(x)<.3?.136:.108;
    part(x+.004,y-.005,z,w+.006,h+.007,.004,0x9e9687);
    part(x,y,z+.004,w,h,.004,0xf2f1e8);
    part(x,y+h*.382,z+.007,w*.898,h*.097,.003,ink);
    part(x-w*.17,y+.007,z+.007,w*.473,h*.235,.003,0xc3cbcd);
    for(let i=0;i<3;i++)
      part(x,y-h*(.19+i*.068),z+.007,w*(i===2?.54:.81),.004,.003,0x999994);
  }
}

// Step 9 shows the folded hexagon, open A and three separate bars of
// the E. The raised strokes should remain legible looking down the hall.
function caveMark(shared,parent,p){
  const badge=new Group();
  badge.name='HW · imseCAVE';
  parent.add(badge);
  const b=new Batch(badge,shared);
  const ink=0x333230,y=1.676;
  const stroke=(x,z,u,v,width=.038)=>{
    const centre=along(add(p,down,.137),down,(x+u)/2);
    b.box(centre,y+(z+v)/2,Math.hypot(x-u,z-v)+.009,width,.057,
      ink,'metal',down,Math.atan2(v-z,u-x));
  };
  const line=[[-.937,.146],[-1.084,.239],[-1.256,.132],[-1.256,-.114],[-1.105,-.216],
    [-1.105,.01],[-.935,.125],[-.935,-.118],[-1.066,-.22]];
  for(let i=1;i<line.length;i++)stroke(...line[i-1],...line[i]);
  // Individual raised letters leave the plaster visible and cast their own shadows.
  const glyph=(shape,x,w,base=-.122,h=.19)=>{
    shape.closePath();
    b.relief(add(along(p,down,x),down,.1085),y+base,down,shape,w,h,.057,ink);
  };
  stroke(-.835,-.115,-.835,.014,.063);
  stroke(-.86,.091,-.81,.091,.052);
  const m=new Shape().moveTo(0,0).lineTo(0,.96).lineTo(.2,.96).lineTo(.2,.85)
    .quadraticCurveTo(.36,1.15,.54,.85).bezierCurveTo(.71,1.13,1,1.01,1,.65)
    .lineTo(1,0).lineTo(.79,0).lineTo(.79,.59).bezierCurveTo(.79,.81,.61,.81,.61,.56)
    .lineTo(.61,0).lineTo(.4,0).lineTo(.4,.59).bezierCurveTo(.4,.81,.21,.81,.21,.56).lineTo(.21,0);
  glyph(m,-.775,.261);
  const s=new Shape().moveTo(.96,.7).lineTo(.65,.65)
    .bezierCurveTo(.61,.83,.33,.81,.33,.72).bezierCurveTo(.33,.61,1,.69,1,.31)
    .bezierCurveTo(1,-.1,.1,-.12,0,.27).lineTo(.33,.32)
    .bezierCurveTo(.37,.13,.68,.18,.68,.27).bezierCurveTo(.68,.41,.02,.29,.02,.7)
    .bezierCurveTo(.02,1.08,.87,1.12,.96,.7);
  glyph(s,-.495,.155);
  const e=new Shape().moveTo(1,.4).lineTo(.34,.4).quadraticCurveTo(.42,.1,.71,.33)
    .lineTo(.97,.2).bezierCurveTo(.72,-.15,0,-.07,0,.49)
    .bezierCurveTo(0,1.17,1.04,1.19,1,.4);
  const counter=new Path().moveTo(.34,.59).quadraticCurveTo(.5,.98,.68,.59);
  counter.closePath();
  e.holes.push(counter);
  glyph(e,-.319,.162);
  const c=new Shape().moveTo(1,.76).lineTo(.73,.67)
    .bezierCurveTo(.62,.93,.28,.85,.28,.5).bezierCurveTo(.28,.15,.62,.07,.73,.33)
    .lineTo(1,.24).bezierCurveTo(.81,-.18,0,-.05,0,.5).bezierCurveTo(0,1.05,.81,1.18,1,.76);
  glyph(c,-.133,.221,-.184,.368);
  for(const [x,sign] of [[.263,1],[.624,-1]])for(const s of [-1,1])
    stroke(x+s*.132,-sign*.161,x,sign*.151,.079);
  for(const i of [-1,0,1])stroke(.81,i*.14,i===0?.997:1.054,i*.14,.068);
  b.flush(true);
}

// MECH p.4 shows a glazed pair at the corridor line, then another
// opening at the back of the 112 vestibule. Only the first appears
// in the step 9 photograph. Neither is a destination on the walk.
function vestibule(b,parent,p,w){
  const part=joinery(b,p,up),frame=0x838585;
  part(0,2.468,0,w,.406,.154,cream,'plaster');
  part(0,2.232,.012,w,.089,.128,frame,'brushed');
  part(0,.028,0,w,.022,.171,steel,'brushed');
  for(const s of [-1,1]){
    const x=s*(w/4-.018),width=w/2-.065;
    part(s*(w/2-.02),1.142,0,.048,2.227,.144,frame,'brushed');
    for(const t of [-1,1])part(x+t*(width/2-.026),1.121,0,.052,2.163,.058,frame,'brushed');
    for(const y of [.108,2.12])part(x,y,0,width-.097,.137,.059,frame,'brushed');
    part(x,2.181,.039,.279,.077,.086,steel,'brushed');
    pull(b,along(add(p,up,.049),up,s*.105),up,1.127,.681);
  }
  const pane=sign(parent,p,up,1.111,w-.071,1.894,(c,W,H)=>{
    const g=c.createLinearGradient(0,H*.04,0,H);
    for(const [t,col] of [[0,'#37414970'],[.18,'#dadfd952'],[.33,'#cecfc547'],
      [.67,'#49494c77'],[1,'#623d2c82']])g.addColorStop(t,col);
    c.fillStyle=g;c.fillRect(0,0,W,H);
    c.fillStyle='#f2faff66';
    for(const x of [.09,.58])c.fillRect(W*x,H*.195,W*.21,H*.013);
  },(w-.071)/1.894,false,256);
  pane.material.depthWrite=false;
  pane.userData.noTrace=true;
  pane.name='HW 112 outer glazing';
  reader(b,along(p,up,-w/2-.183),up);
}

function firstFloorDetails(b,parent,plan){
  firstFloorGates(b,parent,plan);
  const obstacles=parent.userData.obstacles=[];
  const block=(x,z,w,d)=>obstacles.push([[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]);
  for(const room of plan.rooms.filter(r=>r.threshold)){
    const {at:[x,z],w}=room.doors[0];
    const reach=w/2+setback(room.codes[0].replace(/^HW/,''));
    for(const s of [-1,1])block(x+s*(w/2-.055),z-reach/2,.526,reach+.35);
  }
  // Opening from (898,664) to (927,664) on the same drawing as 112.
  vestibule(b,parent,[12.803,9.275],1.798);
  block(12.803,9.275,2.166,.65);
  const points=plan.lines.filter(l=>l.kind==='portal').map(l=>mid(...l.points));
  const [lobby,far,side]=points;
  const yellow=0xf3cc31;
  // Yellow is on the landing face only. Continue it round the two
  // jambs, without closing off the opening with a painted rectangle.
  for(const {kind,points:[a,z]} of plan.lines){
    if(kind!=='wall'||a[0]!==lobby[0]||z[0]!==lobby[0])continue;
    b.strip(add(a,east,.102),add(z,east,.102),1.367,2.506,.014,yellow,'plaster');
  }
  b.box(add(lobby,east,.103),2.466,1.435,.314,.015,yellow,'plaster',east);
  const plaque=along(lobby,east,-2.371);
  b.box(add(plaque,east,.144),1.649,1.038,.406,.055,0x59483a,'metal',east);
  b.box(add(plaque,east,.179),1.649,1,.371,.023,0xebe8d8,'labPaint',east);
  lettering(parent,add(along(plaque,east,.329),east,.193),east,1.649,.211,.318,'1','#272723',900);
  // Simple three-dimensional orientation strip with the two signed rooms.
  // Do not reproduce a fire drawing or invent emergency directions.
  const strip=joinery(b,plaque,east);
  strip(-.128,1.652,.196,.577,.022,.009,0x517666);
  for(let i=0;i<5;i++)strip(-.417+i*.144,1.694,.195,.011,.09,.009,0x898877);
  lettering(parent,add(along(plaque,east,-.126),east,.203),east,1.578,.552,.075,'101     105     107','#444541');
  reader(b,along(lobby,east,-.834),east);
  for(const [z,d] of [[4.617,.138],[5.028,.043]]){
    const p=[lobby[0]+.246,z];
    b.post(p,1.304,2.608,d,0xb53d32,'labPaint');
    for(const y of [.082,.992,2.287])b.post(p,y,.046,d+.022,0x973127,'labPaint');
  }
  exitBox(b,parent,add(lobby,west,.142),west);
  exitBox(b,parent,add(far,east,.14),east);
  // The west riser enclosure has two visible louvred faces beside 116.
  louvres(b,[-21.831,5.731],down,.724);
  louvres(b,[-22.207,6.255],east,.877);
  // Room 107 is identified as imseCAVE by HKU Alumni Giving. The logo
  // sits between its two signed doorways in step 9 of the RoboCPS walk.
  const [a,z]=plan.rooms.find(r=>r.codes[0]==='HW107').doors;
  caveMark(b.shared,parent,mid(a.at,z.at));
  hose(b,parent,[11.344,5.642],down);
  pierNotices(b,[11.344,5.642]);
  hose(b,parent,[-17.528,5.673],down);
  labCase(b,parent,6.08,2.353);
  labCase(b,parent,-9.622,1.485);
  // The recess beside the stair is deeper than the lab wall. The stair
  // lift seen in step 11 is a separate visual landmark, not a transfer.
  const q=[-26.064,5.735];
  b.box(add(q,down,.128),1.611,.834,.45,.046,steel,'brushed',down);
  lettering(parent,add(q,down,.155),down,1.611,.737,.13,'THE UNIVERSITY OF HONG KONG','#373430');
  b.box(add(side,down,.018),2.342,1.456,.058,.216,steel,'brushed');
  const landing=[-28.74,6.244];
  block(...landing,2.98,2.98);
  b.box(landing,1.285,2.525,2.57,2.548,cream,'plaster',east);
  const face=[landing[0]+1.277,landing[1]];
  for(const s of [-1,1]){
    b.box(along(face,east,.303*s),1.097,.596,2.15,.037,steel,'brushed',east);
    b.box(along(face,east,.638*s),1.117,.065,2.234,.082,steel,'brushed',east);
  }
  b.box(face,2.227,1.341,.118,.067,steel,'brushed',east);
  b.box(add(face,east,.039),2.226,.171,.079,.011,shadow,'metal',east);
  lettering(parent,add(face,east,.047),east,2.226,.11,.076,'1','#ed4a39');
}

// The archived west line was previously shown as an outdoor view. It is
// the paired stair door opposite the protected stair and lift, not a window.
// Keep it shut, since the mapped walk stops by 828 before this threshold.
function seminarEnd(b,parent,plan){
  const [a,z]=plan.lines.find(l=>l.kind==='glazing').points;
  const p=[a[0],(143-270.5)*.061],width=2.196;
  for(const [start,end] of [[a,along(p,east,width/2)],[along(p,east,-width/2),z]]){
    b.strip(start,end,1.32,2.64,.105,0xffffff,'plaster');
    b.strip(start,end,.055,.11,.129,0x814737);
  }
  b.box(p,2.44,width,.4,.105,0xffffff,'plaster',east);
  fixedDoor(b,parent,p,east,width);
  for(const s of [-1,1]){
    const pane=along(p,east,.292*s);
    b.box(add(pane,east,.028),1.514,.178,.891,.022,steel,'brushed',east);
    b.box(add(pane,east,.043),1.514,.139,.842,.012,0xb9c2c3,'frost',east);
  }
  exitBox(b,parent,add(p,east,.094),east);
  const portal=plan.lines.find(l=>l.kind==='portal');
  exitBox(b,parent,add(mid(...portal.points),west,.14),west);
  hose(b,parent,[-34.877,-9.302],down);
  hose(b,parent,[24.888,-5.886],up);
}

export function laboratoryLandmarks(b,parent,plan){
  // Occupied landing walls, not corridor-side glazing. Each run is read
  // from the corresponding perimeter in MECH. Ground remains open on the
  // Kadoorie side. The 8/F outline follows the 2015 Safety Office plan.
  const {key}=plan;
  if(key==='1')firstFloorDetails(b,parent,plan);
  if(key==='8')seminarEnd(b,parent,plan);
  const walls={
    LG:[[[.413,1.29],[.413,4.11]]],
    '1':[[[20.15,4.309],[26.412,4.309]],[[-31.992,4.929],[-26.908,4.929]]],
    '3':[[[20.212,16.864],[23.684,16.864]]],
    '7':[[[20.407,-6.768],[26.549,-6.768]],[[20.407,6.815],[26.549,6.815]]],
    '8':[[[27.023,-10.705],[35.319,-10.705]]]
  };
  for(const [a,z] of walls[key]||[]){
    b.strip(a,z,1.32,2.64,.142,0xffffff,'plaster');
    b.strip(a,z,.054,.108,.162,0x814737);
  }
  if(key==='1'||key==='8')return;
  // Only documented exit panels. Orientation is into the corridor.
  const portals=plan.lines.filter(line=>line.kind==='portal');
  const signs={LG:[[0,down],[1,down],[2,west]],G:[[0,west]],'2':[[0,west]],
               '3':[[0,west],[1,up],[3,down]],'7':[[0,west]]};
  for(const [i,n] of signs[key]){
    const p=mid(...portals[i].points);
    exitBox(b,parent,add(p,n,.144),n);
  }
  const services={
    LG:[[[.69,-4.11],down]],G:[[[-9.868,-.248],down]],
    '2':[[[-.644,-4.154],up],[[18.224,4.921],west]],
    '3':[[[1.162,-6.324],up],[[1.824,10.602],up],[[20.181,4.163],east]],
    '7':[[[19.252,5.992],up],[[-25.326,-5.875],down]]
  };
  for(const [p,n] of services[key])hose(b,parent,p,n);
}

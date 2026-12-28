import {add,along,diff,dist,mid,unit,paint} from './batch.js';
import {sign} from './fixtures.js';
import {notice} from './print.js';

// The glazed pair at Meng Wah is at the lift, not on a teaching room.
// Select the opening by the two returns in the drawing. An open leaf is
// parked back into the lift lobby, clear of the bend beyond the threshold.
export function lobbyPortals(plan){
  const meng=plan.b==='MW'&&['4','5','6','7'].includes(plan.key.split('-')[0]);
  if(!meng&&plan.b!=='RMS'&&plan.b!=='RRS')return [];
  const origin=plan.rooms.find(r=>r.route?.length)?.route[0]||plan.rooms[0].doors[0]?.route?.[0];
  if(!origin)return [];
  const portals=[];
  const returns=plan.lines.filter(l=>l.kind==='glazing');
  for(const line of plan.lines){
    if(line.kind!=='portal'||line.points.length!==2)continue;
    const [a,z]=line.points,width=dist(a,z);
    if(width<1.84||width>2.84)continue;
    const ends=[a,z].map(p=>returns.find(g=>g.points.some(q=>dist(p,q)<.01)));
    if(meng&&!ends.every(Boolean))continue;
    const tangent=unit(diff(z,a)),at=mid(a,z);
    const normal=[-tangent[1],tangent[0]],from=diff(origin,at);
    const n=from[0]*normal[0]+from[1]*normal[1]<0?normal.map(v=>-v):normal;
    const half=meng?Math.min(1.012,width/2):width/2;
    const run=half-.073;
    const leaves=[-1,1].map(s=>{
      const hinge=along(at,n,s*(half-.074));
      return {hinge,tip:add(hinge,n,run),side:s};
    });
    portals.push({line,at,n,width,half,run,leaves,meng,returns:meng?ends:[]});
  }
  return portals;
}

export function lobbyOpening(b,upper,line,portals){
  const pair=portals.find(p=>p.line===line);
  if(!pair){
    if(!portals.some(p=>p.returns.includes(line)))return false;
    const [a,z]=line.points;
    b.strip(a,z,1.29,2.58,.142,0xfff6e9,'glassBlock');
    upper.strip(a,z,2.85,.54,.142,0xfff6e9,'glassBlock');
    return true;
  }
  const {at,n,width,half,run,leaves,meng}=pair;
  const frame=meng?0x3f2926:0xbbbcb9,key=meng?'walnut':'brushed';
  const panel=(x,y,w,h,d,c,k)=>b.box(along(at,n,x),y,w,h,d,c,k,n);
  const above=meng?'glassBlock':'corridorWall';
  panel(0,2.454,width,.252,.142,0xffffff,above);
  upper.box(at,2.85,width,.54,.142,0xffffff,above,n);
  panel(0,2.275,half*2+.09,.115,.214,frame,key);
  panel(0,.008,half*2,.014,.22,0x96938b,'brushed');
  for(const s of [-1,1]){
    if(meng)panel(s*(half+width/2)/2,1.164,width/2-half,2.328,.142,0xfff6e9,'glassBlock');
    panel(s*half,1.139,.098,2.278,.208,frame,key);
  }
  // Looking down each edge as the visitor crosses the sill. The return
  // and exposed pull matter more here than a front-facing door texture.
  for(const {hinge,tip,side} of leaves){
    const p=mid(hinge,tip);
    for(const q of [hinge,tip])b.box(q,1.121,.067,2.198,.081,frame,key,n);
    for(const y of [.11,2.158])b.box(p,y,.068,.124,run,frame,key,n);
    if(meng){
      for(let i=0;i<4;i++){
        const y=.399+i*.481;
        b.box(p,y,.023,.419,run-.061,0x9dabae,'frost',n);
        if(i<3)b.box(p,y+.24,.066,.062,run-.071,frame,key,n);
      }
    }else{
      const glass=b.material('lobbyGlass');
      glass.transparent=true;glass.opacity=.21;glass.depthWrite=false;glass.roughness=.18;
      b.box(p,1.13,.012,1.965,run-.068,0x8ca7ac,'lobbyGlass',n);
      b.box(p,1.011,.024,.033,run-.062,0xe0d9b2,'solid',n);
    }
    const pull=along(add(tip,n,-.122),n,-side*.094);
    b.box(pull,1.15,.032,.806,.038,0xdad8d1,'brushed',n);
    for(const y of [.81,1.477])b.box(mid(pull,add(tip,n,-.122)),y,.096,.029,.033,0x939596,'metal',n);
    b.box(add(hinge,n,.182),2.177,.119,.066,.29,0xbfbfbb,'metal',n);
  }
  return true;
}

// Blue and orange units seen both at MC_MWC_11 and under the CC_CJT_11
// window. The openings and graphics face into the corresponding aisle.
function recyclingBins(b,parent,x,z,side){
  const n=[0,side];
  for(let i=-1;i<=1;i++){
    const p=[x+side*i*.303,z];
    b.box(p,.05,.278,.085,.367,0x292a2e);
    b.cushion(p,.447,.302,.767,.408,0x145c9c,'solid');
    b.box(p,.839,.295,.026,.398,0x153553);
    b.box(p,.865,.29,.028,.389,0xe27a36);
    if(i===-1)b.post(p,.881,.008,.208,0x121820);
    else b.box(p,.881,.236,.008,i===0?.073:.14,0x121820);
    b.box([p[0],z-side*.17],.89,.211,.022,.034,0x414349,'metal');
  }
  sign(parent,[x,z+side*.206],n,.477,.905,.66,(c,w,h)=>{
    c.scale(w/3,h);
    c.lineWidth=.04;c.strokeStyle='#132135';c.fillStyle='#e37e38';
    for(let i=0;i<3;i++){
      c.save();c.translate(i+.5,0);
      c.beginPath();c.ellipse(0,.423,.409,.387,0,0,2*Math.PI);c.fill();c.stroke();
      if(i===0){
        for(const y of [.127,.26,.44]){
          c.beginPath();c.ellipse(0,y,.31,.078,0,0,2*Math.PI);c.stroke();
        }
      }else{
        c.transform(1,0,-.12,1,0,0);
        for(let j=0;j<7;j++){
          c.beginPath();c.moveTo(-.266,.233+j*.062);c.lineTo(.338,.175+j*.062);c.stroke();
        }
      }
      c.restore();
    }
  },.905/.66,true,192);
}

function recyclingCorner(b,parent){
  const n=[0,1];
  recyclingBins(b,parent,-5.03,6.413,1);
  (parent.userData.obstacles??=[]).push([[-5.56,6.142],[-4.5,6.142],[-4.5,6.81],[-5.56,6.81]]);
  b.box([-4.322,6.224],1.574,1.417,1.048,.078,0x836045,'walnut');
  sign(parent,[-4.322,6.266],n,1.574,1.35,.973,(c,w,h)=>{
    c.fillStyle='#332a28';c.fillRect(0,0,w,h);
    for(const [i,u] of [.069,.232,.402,.582,.79,.066,.478,.65].entries()){
      c.save();c.translate(w*u,h*(i<5?.184:i===5?.48:.673));
      notice(c,w*.147,h*.277,i);
      c.restore();
    }
  },1.35/.973,true);
}

function liftMat(b){
  const mat=b.material('liftMat');
  mat.map=paint(64,64,c=>{
    c.fillStyle='#343330';c.fillRect(0,0,64,64);
    const g=c.createLinearGradient(14,13,46,51);
    g.addColorStop(0,'#777673');g.addColorStop(.28,'#53514e');g.addColorStop(1,'#202022');
    c.fillStyle=g;c.beginPath();c.arc(32,32,22,0,2*Math.PI);c.fill();
  },true);
  mat.map.repeat.setScalar(4.8/.064);
  mat.bumpMap=mat.map;mat.bumpScale=.002;
  b.box([-6.578,9.978],.009,1.28,.014,.512,0xffffff,'liftMat');
}

// The TELI sequence shows a yellow floor index across the threshold and a
// separate signal over each lift. Keep the directory free of guessed doors.
export function landingIndex(b,parent,plan){
  if(plan.id==='CJT_11'){
    recyclingBins(b,parent,4.483,10.244,-1);
    const p=[5.134,10.244];
    b.post(p,.374,.73,.327,0xaeaaa4,'brushed');
    b.post(p,.751,.046,.339,0x393735,'metal');
    b.post(p,.777,.01,.243,0x1a1a19);
    (parent.userData.obstacles??=[]).push([[3.902,9.856],[5.452,9.856],[5.452,10.686],[3.902,10.686]]);
  }
  if(plan.id!=='MW_4-common')return;
  recyclingCorner(b,parent);
  liftMat(b);
  const at=[-.954,4.914],n=[-1,0];
  b.box(add(at,n,.068),1.56,1.26,1.16,.064,0x453a2c,'metal',n);
  sign(parent,add(at,n,.103),n,1.56,1.227,1.126,(c,w,h)=>{
    c.fillStyle='#edc148';c.fillRect(0,0,w,h);
    c.fillStyle='#342f2a';c.font='bold '+h*.62+'px Arial';c.fillText('4',w*.052,h*.557);
    c.font='bold '+h*.073+'px Arial';c.fillText('Meng Wah Complex',w*.075,h*.735,w*.89);
    c.font='600 '+h*.06+'px Arial';c.fillText('明華綜合大樓',w*.075,h*.859,w*.84);
    for(let k=0;k<6;k++)c.fillRect(w*.497,h*(.139+k*.073),w*(k%3===1?.306:.412),.009*h);
  },1.09,true);
}

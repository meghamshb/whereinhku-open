import {add,along,dist,edges,inRing,mid,paint} from './batch.js';
import {finish} from './finish.js';
import {sign} from './fixtures.js';
import {elevation} from './venue.js';
import {theatreSpan} from './roomSection.js';
import {venueTiers} from './venueTiers.js';
import {joinery,doorway,exitHead} from './leClassroom.js';

const silver=0xb7b4af,charcoal=0x393738,ivory=0xf3ead8;
const exitWidth=.993,exitHeight=2.266;

function glassWall(part,width,h,sill,curtains){
  const rise=h-.274-sill;
  const cy=sill+rise*.5;
  part(0,cy,.087,width,rise,.104,0x3e4044,'metal');
  const bays=Math.ceil(width/1.508),pitch=width/bays;
  for(let j=0;j<bays;j++){
    const x=-width/2+pitch*(j+.5);
    part(x,cy,.125,pitch-.048,rise-.101,.041,0x8b9ca9,'window');
    part(x,sill+.417,.148,pitch,.034,.044,charcoal,'metal');
    if(!curtains){
      const extent=rise*(j%3===1?.65:.87);
      part(x,sill+rise-extent/2,.194,pitch-.011,extent,.021,0xc9c7bd,'fibre');
      part(x,sill+rise-extent,.199,pitch-.013,.041,.032,silver,'metal');
    }
  }
  part(0,sill,.124,width,.056,.218,0xe6d9c3,'stone');
  if(curtains){
    // Whites drawn back slightly, leaving a strip of the tinted glass.
    part(0,h-.193,.181,width,.062,.067,silver,'brushed');
    const panels=2*Math.floor(width*.4/.074);
    for(let i=0;i<panels;i++){
      const x=(i%2?-1:1)*(width*.5-.06-Math.floor(i/2)*.074);
      part(x,cy+.071,.196+.021*Math.sin(i*2.3),.081,rise+.211,.068,
        i%3===0?0xd6d3c8:0xfffcf4,'fibre');
    }
  }
}

function finishWall(b,plan,start,end,item){
  const {height:h,venue:v}=plan;
  const width=dist(start,end);
  if(width<.003)return;
  const p=mid(start,end);
  let n=[(start[1]-end[1])/width,(end[0]-start[0])/width];
  if(!inRing(add(p,n,.003),v.outline))n=n.map(u=>-u);
  const part=joinery(b,p,n);
  const front=p[1]<.001,back=p[1]>plan.d-.001;
  const timber=v.lower||v.lowerTheatre||v.green&&!front||v.hall&&front;
  const tinted=v.lowerTheatre||v.caseRoom;
  const wood=v.lower?0xc98755:v.green?0xc7905c:v.hall?0xf1dcae:0xe5c299;
  const hue=v.hall?0xf1dcae:v.outlineOnly?0xf3e9dc:0xf7f0dd;
  part(0,h/2,-.067,width+.002,h,.149,hue,'plaster');
  if(v.outlineOnly){
    // No furniture or window evidence for these interior postgraduate
    // rooms. Carry the KK upper-floor finish through the reveal, matching
    // the rail and kick heights in scripts/precinct/kk_floors.py.
    part(0,.569,.011,width,.888,.012,0xd7c7af,'plaster');
    part(0,.0625,.021,width,.125,.028,0x5d5350,'stone');
    part(0,1.041,.024,width,.048,.034,0x7c5746,'walnut');
    part(0,h-.038,.016,width,.076,.019,0xb9afa3,'plaster');
    return;
  }
  if(timber||tinted||v.hall){
    const count=Math.ceil(width/(tinted?1.078:.84)),dx=width/count;
    part(0,h/2,.011,width,h,.008,timber?0x765132:0x927f65);
    for(let j=0;j<count;j++)
      part(-width/2+(j+.5)*dx,h/2,.029,dx-.007,h,.028,timber||tinted?wood:hue,
        v.lowerTheatre||v.caseRoom&&front?'flutes':timber||tinted?'walnut':'fibre');
    if(v.lower){
      for(const y of [.82,.888,h-.097])part(0,y,.057,width,.038,.049,0xe9b579,'walnut');
      if(!front&&width>2.1){
        const points=Math.ceil(width/3);
        for(let k=0;k<points;k++){
          const x=(k+.5)*width/points-width/2;
          part(x,.839,.086,.143,.071,.022,0xeae1c9);
          for(const s of [-1,1])part(x+.029*s,.84,.101,.017,.026,.009,0x4a4948);
        }
      }
    }
  }
  const panes=v.hall&&(back||p[0]>8.5)||v.caseRoom&&(back||v.frontMonitors&&p[0]<-7.2)||
    item.code==='KK610'&&(back||p[0]>10)||v.seminar&&p[0]>3.9||item.appearance?.blinds&&p[0]>plan.w*.486;
  if(!front&&panes&&width>2)
    glassWall(part,width,h,.948+elevation(plan,...p),v.seminar);
  if(v.conference&&p[0]>2.96){
    sign(b.parent,add(p,n,.06),n,1.956,1.467,.586,(c,w,h)=>{
      c.fillStyle='#173a58';c.font='750 '+h*.44+'px Arial, sans-serif';
      c.fillText('HKU BUSINESS',0,h*.427,w);
      c.fillText('SCHOOL',0,h*.91,w);
    },2.5);
  }
  if(v.bloomberg&&front){
    // The lab photos show a row of colourful wall panels. Use the
    // name of the lab with plain typography and original linework.
    for(let i=0;i<3;i++){
      const u=(i-1)*1.326,angle=i*.97+.216;
      part(u,1.655,.044,.987,1.288,.067,charcoal,'metal');
      sign(b.parent,add(along(p,n,u),n,.087),n,1.655,.943,1.251,(c,w,h)=>{
        const g=c.createLinearGradient(0,0,w,h);
        g.addColorStop(0,['#b78224','#c64525','#3d3332'][i]);g.addColorStop(1,'#250f13');
        c.fillStyle=g;c.fillRect(0,0,w,h);
        c.save();c.translate(w*.26,h*.36);c.rotate(angle);
        c.strokeStyle='#ffdda463';c.lineWidth=2;
        for(let j=0;j<17;j++)c.strokeRect(-j*w*.035,-h*.26,w*(.09+j*.051),h*.55);
        c.restore();c.fillStyle='#fff9ee';c.font='700 '+h*.083+'px Arial, sans-serif';
        c.fillText(['HKU','Bloomberg','Lab'][i],w*.086,h*.91,w*.82);
      },.754);
    }
  }
  if(v.conference&&p[0]<-2.96){
    part(0,1.471,.061,6.047,1.301,.065,0xb9b7b1,'brushed');
    part(0,1.474,.097,5.989,1.255,.023,0xf4f2ec,'labPaint');
    part(0,.824,.129,6.024,.037,.091,silver);
  }
  const base=elevation(plan,...p);
  if(v.hall&&front)return;
  if(!plan.maxTier||front||back){
    part(0,base+.055,.052,width,.113,.043,charcoal,'metal');
    part(0,base+.118,.054,width,.009,.047,silver,'metal');
  }
  part(0,h-.048,.052,width,.094,.05,timber?0xa87650:0xdacebc);
}

// In the ITS front views (KK101/102/201 image 3 and KK202 image 1)
// the glass meets the carpet and ends at the exit jamb. The right
// screen in 102/202 drops over exposed timber beyond that opening.
function theatreFront(b,{venue:v,height:h}){
  const [left,right]=theatreSpan(v.outline,.01);
  const start=left+.044,end=v.sideExit-exitWidth/2;
  const glass=b.material('litBoard');
  finish(glass,'glass');
  glass.roughness=.31;
  // A soft falloff under the strip and a warmer bounce off the carpet.
  glass.map=paint(16,128,(c,w,t)=>{
    const wash=c.createLinearGradient(0,0,0,t);
    for(const [stop,colour] of [[0,'#d0cec7'],[.12,'#fcfdff'],[.67,'#e5e8e9'],[1,'#e3dbd1']])
      wash.addColorStop(stop,colour);
    c.fillStyle=wash;c.fillRect(0,0,w,t);
  });
  b.box([(start+end)/2,.064],exitHeight/2,end-start,exitHeight,.042,0xffffff,'litBoard');
  const wing=v.sideExit+exitWidth/2;
  for(let j=1;j<7;j++)
    b.box([(wing+right)/2,.045],exitHeight*j/7,right-wing,.006,.004,0xb59c7d);

  // The light and the two pairs of casing brackets stay on the wall
  // when venueTeaching rolls up the projection surfaces.
  const centre=(left+right)/2,span=right-left-.108;
  b.box([centre,.333],h-.1,span,.2,.58,0xe3d6bf,'plaster');
  b.box([centre,.476],h-.219,span,.038,.201,silver,'metal');
  b.box([centre,.476],h-.246,span-.05,.016,.157,0xfffaf0,'lamp');
  const [width,rise]=v.screen;
  for(const x of v.centres)for(const side of [-1,1]){
    const u=x+side*width*.43;
    b.box([u,.126],1.109+rise+.089,.127,.114,.166,silver,'metal');
  }
}

function whiteboard(b,plan,item){
  const {venue:v}=plan;
  const front=[];
  edges(v.outline,(a,q,len)=>{
    if(Math.max(a[1],q[1])<.001)front.push([Math.min(a[0],q[0]),Math.max(a[0],q[0]),len]);
  });
  // Fit the board to the longest straight run, excluding the deep
  // entrance bays where the projecting wall returns to the corridor.
  const [left,right]=front.sort((a,b)=>b[2]-a[2])[0];
  let l=left+.327,r=right-.327;
  for(const {at:[u,z],w} of v.doors){
    if(z>.02)continue;
    if(u<0)l=Math.max(l,u+w*.5+.16);
    else r=Math.min(r,u-w*.5-.16);
  }
  // Sliding panels reveal the dark writing surface behind them on LG1.
  const split=item.appearance?.boards?.startsWith('2 ');
  const dark=v.lower&&item.code!=='KKLG111';
  const width=Math.min(r-l,v.lower?5.294:v.conference?4.324:v.seminar?7.148:10.493);
  const x=Math.max(l+width*.5,Math.min(r-width*.5,0));
  const high=v.lower?1.297:v.lowerTheatre?1.804:1.473;
  const y=.859+high/2;
  const part=joinery(b,[x,0],[0,1]);
  part(0,y,.074,width+.079,high+.061,.071,silver,'brushed');
  part(0,y,.111,width,high,.028,dark?0x304437:0xf8f8ef,'labPaint');
  if(dark){
    const leaf=width*(split?.317:.49);
    for(const side of split?[-1,1]:[-1]){
      const u=side*(width*.491-leaf/2);
      part(u,y,.147,leaf,high,.031,0xd1d3ce,'brushed');
      part(u,y,.164,leaf-.045,high-.045,.013,0xf7f4ea,'labPaint');
    }
  }
  for(const dy of [.847,.871+high]){
    part(0,dy,.117,width+.108,.023,.112,silver,'brushed');
    part(0,dy-.008,.175,width+.116,.018,.007,0x555253);
  }
  for(let i=0;i<4;i++){
    const c=[0x424242,0x3b5586,0xb73322,0x34543a][i];
    part(-width*.371+.144*i,.882,.176,.125,.024,.019,c);
    part(-width*.393+.144*i,.882,.178,.021,.025,.026,ivory);
  }
  part(width*.361,.924,.143,.143,.089,.032,charcoal);
}

export function diffuser(b,x,z,y){
  b.box([x,z],y-.032,.616,.042,.619,0x3b3a36,'metal');
  for(let i=0;i<5;i++){
    const w=.57-.109*i;
    b.box([x,z],y-.061-.017*i,w,.013,w,i%2?0x929089:0xd3cec5,'metal');
  }
}

function overhead(b,{venue:v,height:h,d}){
  const dark=v.hall||v.lowerTheatre;
  b.plate(v.outline,h,dark?0x1f1e20:0xfefcf4,dark?'solid':'ceiling');
  const rows=Math.ceil(d/(dark?1.964:2.352));
  for(let j=0;j<rows;j++){
    const z=d*(j+.5)/rows;
    const spans=[-.49,0,.49].map(dz=>theatreSpan(v.outline,z+dz));
    const left=Math.max(...spans.map(s=>s[0])),right=Math.min(...spans.map(s=>s[1]));
    const width=right-left;
    const count=Math.max(2,Math.round(width/(dark?2.221:2.536)));
    const dx=width/count;
    const y=dark?h-.166:h-.013;
    if(dark){
      b.box([(left+right)/2,z],h-.086,width,.114,.068,0x383537,'metal');
      if(v.lowerTheatre)b.box([(left+right)/2,z-.427],y-.017,width,.242,.611,ivory,'plaster');
    }
    for(let k=0;k<count;k++){
      const x=left+(k+.5)*dx;
      const len=Math.min(1.176,dx*.68);
      b.box([x,z],y-.046,len+.062,.09,.336,dark?0x595854:silver,'metal');
      b.box([x,z],y-.097,len,.021,.285,0xfffdf6,'lamp');
      if(!dark)for(let t=-5;t<=5;t++)b.box([x+t*len/11,z],y-.112,.011,.023,.288,0xd8d4c7);
      if(k<count-1){
        const u=x+dx*.5;
        if((k+j)%3===1)diffuser(b,u,z,h);
        else{
          const drop=dark?.226:.024;
          b.post([u,z],h-drop/2,drop,.187,dark?0x373536:silver,'metal');
          b.post([u,z],h-drop,.012,.141,0xfff5da,'lamp');
        }
      }
    }
  }
  if(v.hall){
    // Short separate curved panels, green on 1/F and ochre on 2/F.
    // Leave the central lighting and projector slots open.
    for(const z of [2.737,5.913,9.182]){
      const at=x=>[x,z-.039*x*x];
      for(let j=-18;j<18;j++){
        if(Math.abs(j+.5)<2)continue;
        const a=at(j*.318),q=at((j+1)*.318);
        b.strip(a,q,h-.109,.127,.603,v.canopy,'plaster');
        b.strip([a[0],a[1]+.288],[q[0],q[1]+.288],h-.161,.079,.034,v.canopy);
      }
    }
  }
}

export function kkShell(b,plan,item){
  const {venue:v}=plan;
  venueTiers(b,plan);
  edges(v.outline,(a,end,length,dir,index)=>{
    let start=a;
    const doors=v.doors.filter(d=>d.edge===index).sort((l,r)=>dist(a,l.at)-dist(a,r.at));
    for(const door of doors){
      const offset=dist(a,door.at);
      finishWall(b,plan,start,add(a,dir,offset-door.w/2),item);
      doorway(b.parent,b,plan,door,true,elevation(plan,...door.at));
      start=add(a,dir,offset+door.w/2);
    }
    finishWall(b,plan,start,end,item);
  });
  if(v.screen&&!v.hall)whiteboard(b,plan,item);
  if(v.hall){
    theatreFront(b,plan);
    const x=v.sideExit,n=[0,1],part=joinery(b,[x,0],n);
    part(0,exitHeight/2,.087,exitWidth,exitHeight,.088,charcoal,'metal');
    part(0,1.112,.121,.895,2.223,.042,0x462f29,'walnut');
    part(-.381,1.006,.161,.041,.222,.036,silver,'metal');
    part(-.315,1.011,.197,.152,.031,.039,0xdcdcd5,'brushed');
    exitHead(b.parent,b,[x,0],n,2.424);
    // Clerestory and frosted horizontal bands seen from inside 202.
    const side=joinery(b,[-6.098,2.296],[1,0]);
    const centre=v.doors[0].at[1];
    const at=centre>1.9?centre-.962:centre+.895;
    const trim=2.296-at;
    side(trim,1.144,.066,.571,2.262,.071,0x839494,'frost');
    for(let i=0;i<17;i++)side(trim,.271+i*.097,.111,.571,.054,.011,0xc5d1cd,'glass');
  }
  overhead(b,plan);
  for(const o of v.obstacles)if(o.cabinet){
    b.box([o.x,o.z],.528,o.w,1.056,o.d,0x8e8e85,'metal');
    b.box([o.x-.259,o.z],.583,.029,.742,.632,0xb4b5b0,'metal');
    b.box([o.x-.277,o.z-.243],.608,.024,.151,.024,charcoal,'metal');
    b.box([o.x,o.z],1.076,.514,.041,.742,silver,'brushed');
    b.cushion([o.x,o.z+.158],1.122,.177,.07,.201,ivory,'labPaint');
  }
}

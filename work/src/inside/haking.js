// Haking Wong teaching floors. Draw the architecture and signs in metres.
// 3/F follows the 305 corridor and directory beside 313. HKU RoboCPS's
// first-floor walk shows different hardware and no yellow number flags.
import {add,along,bounds,dist,tangent} from './batch.js';
import {sign} from './fixtures.js';
import {laboratoryLandmarks,firstFloorDoor} from './hakingShell.js';
export {laboratoryLift,laboratoryPartition} from './hakingShell.js';
export {laboratoryCeiling} from './hakingCeiling.js';

const steel=0xd5d4cc,putty=0xddd7cc,mahogany=0x5e2b23;
const xyz=(p,y)=>[p[0],y,p[1]];
const roomNames={
  305:'High-Performance Computing Laboratory',307:'Bioinformatics Algorithms & Core Technology Research Laboratory',
  310:'Computing Laboratory',311:'Instruction Laboratory',312:'Computing Laboratory',
  313:'Maunsell Computer Laboratory',335:'Computing Laboratory', '335A':'Research Laboratory'
};

function legend(c,w,h,s,size,ink,weight=600){
  c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';
  c.font=weight+' '+Math.round(h*size)+'px Arial, sans-serif';
  c.fillText(s,w/2,h*.51,w*.92);
}

// A double-sided number flag can be read before the final turn.
// The wall plate remains visible head-on, when a flag becomes edge-on.
function flag(b,parent,q,n,label){
  const u=tangent(n),width=label.length>3?.364:.303,y=2.334;
  b.box(add(q,n,.117),y,.075,.193,.043,0x232222,'metal',n);
  const p=add(q,n,.14+width/2);
  b.box(p,y,width,.174,.024,0xf6ba36,'labPaint',u);
  for(const s of [-1,1]){
    const panel=sign(parent,add(p,u,.014*s),u.map(v=>v*s),y,width-.004,.17,(c,w,h)=>{
      c.fillStyle='#edae28';c.fillRect(0,0,w,h);
      c.fillStyle='#15130e';c.textAlign='center';c.textBaseline='middle';
      c.font='900 '+Math.round(h*.83)+'px Impact, "Arial Narrow", Arial, sans-serif';
      c.lineWidth=h*.017;c.strokeStyle=c.fillStyle;
      c.strokeText(label,w/2,h*.53,w*.72);c.fillText(label,w/2,h*.53,w*.72);
    },width/.17);
    panel.name='Projecting number '+label;
  }
}

function plate(b,parent,p,n,label,y=1.575){
  const name=roomNames[label],w=name?.397:.22;
  b.box(p,y,w+.012,.114,.017,steel,'brushed',n);
  const panel=sign(parent,add(p,n,.011),n,y,w,.104,(c,W,H)=>{
    c.fillStyle='#302e2d';c.fillRect(0,0,W,H);
    if(name){
      c.font='700 '+H*.41+'px Arial';c.fillStyle='#fffbf0';c.textBaseline='middle';
      c.fillText(label,W*.048,H*.5,W*.26);
      c.font='550 '+H*.212+'px Arial';
      const lines=name.length>30?name.replace(' Computing','|Computing').replace(' & Core','|& Core').split('|'):[name];
      lines.forEach((line,i)=>c.fillText(line,W*.328,H*(lines.length===1?.525:.362+i*.31),W*.645));
    }else legend(c,W,H,label,.65,'#fffdf6',730);
  },w/.104);
  panel.name='Room number '+label;
}

// The blue asymmetrical leaf with stainless push plate is visible beside
// 305. The photographed Civil lab at 313 has its own dark timber finish.
export function labDoor(b,parent,d,label,side,space,through){
  const {at:p,face:n,w}=d;
  const code=label.replace(/^HW/,'');
  if(/^1\d\d/.test(code))return firstFloorDoor(b,parent,d,code,side,space,through,plate);
  const at=(x,z)=>add(along(p,n,x),n,z);
  const part=(x,y,z,W,H,D,color,key='solid')=>b.box(at(x,z),y,W,H,D,color,key,n);
  const timber=code==='313',jamb=timber?0x5a3023:putty;
  const h=2.226;
  for(const s of [-1,1]){
    part(s*(w/2-.017),h/2,-.002,.051,h,.218,jamb,'labPaint');
    part(s*(w/2+.018),h/2,.102,.068,h,.023,jamb);
    part(s*(w/2-.034),h/2,.073,.023,h,.063,timber?0x482b21:0xb2ada3);
  }
  part(0,h-.015,0,w+.112,.087,.228,jamb,'labPaint');
  part(0,h+.039,.105,w+.11,.021,.023,timber?0x533024:0xcac4ba);
  part(0,h+.068,0,w,.062,.195,0xf2eee8,'plaster');
  part(0,.008,.012,w,.016,.193,0xa6a49b,'brushed');
  if(code){
    // At 305 the card reader and number flag sit on opposite jambs.
    const q=at(code==='305'?w/2+.046:side*(w/2+(space>.31?.119:.007)),0);
    flag(b,parent,q,n,code);
    if(space>.32){
      const reader=(code==='305'?-1:side)*(w/2+.183);
      part(reader,1.165,.125,.104,.164,.059,code==='313'?0xddd7cc:0x31312e);
      part(reader,1.187,.157,.084,.086,.008,0x434646);
      part(reader,1.211,.163,.023,.009,.007,0xa1ddbd,'lamp');
    }
  }
  if(through){
    plate(b,parent,at(0,.124),n,code,2.458);
    return;
  }
  part(0,1.103,-.055,w-.061,2.2,.044,0x272620);
  // Page 8 shows two equal swings into the corridor for each lab.
  const paired=code==='G13'||code==='G13A';
  const span=w-.096,half=span/2,short=paired?half:span>1.012?span*.286:0;
  const skin=timber?0x834933:0x276c93,material=timber?'walnut':'labPaint';
  if(short)part(-half+short/2,1.098,.006,short-.008,2.157,.065,skin,material);
  part(short/2,1.098,.006,span-short-.008,2.157,.065,skin,material);
  if(code)plate(b,parent,at(short*.48,.052),n,code);
  const x=-half+short+.078;
  part(x,1.142,.052,.114,.527,.018,steel,'brushed');
  for(const y of [.91,1.372])for(const dx of [-.041,.041])part(x+dx,y,.063,.008,.008,.004,0x706e69);
  part(x,1.237,.065,.021,.035,.009,0x3b3b3b);
  part(x,1.015,.089,.037,.045,.076,steel,'metal');
  b.pipe(xyz(at(x, .125),1.015),xyz(at(x+.136,.125),1.015),.025,steel,'metal');
  for(const y of [.21,1.08,1.938]){
    b.post(at(half+.012,.052),y,.123,.019,0xa39d8a,'metal');
    if(paired)b.post(at(-half-.012,.052),y,.123,.019,0xa39d8a,'metal');
  }
}

export function labOpening(b,above,a,z,v,stainless=false){
  const n=[-v[1],v[0]];
  const colour=stainless?steel:mahogany,finish=stainless?'brushed':'labPaint';
  for(const p of [a,z]){
    b.box(p,1.15,.098,2.3,.218,colour,finish,n);
    b.box(p,.112,.117,.214,.238,0x98958b,'brushed',n);
  }
  b.strip(a,z,2.25,.114,.231,colour,finish);
  b.strip(a,z,2.478,.342,.192,0xfffaf1,'plaster');
  above.strip(a,z,3.16,1.04,.19,0xfffaf1,'plaster');
}

export function gateLeaf(b,a,v,w){
  const n=[-v[1],v[0]];
  const part=(x,y,z,width,height,depth,color,key='labPaint')=>
    b.box(add(add(a,v,x),n,z),y,width,height,depth,color,key,n);
  const c=(w+.043)*.5;
  for(const x of [.094,w-.069])part(x,1.105,0,.119,2.156,.067,mahogany);
  for(const [y,h] of [[.121,.182],[.954,.198],[2.09,.18]])part(c,y,0,w-.066,h,.064,mahogany);
  for(const [y,h] of [[.533,.65],[1.525,.955]]){
    part(c,y,0,w-.284,h,.019,0xc2c6bf,'frost');
    for(const x of [.158,w-.145])part(x,y,0,.021,h,.048,0x783f2b);
    for(const s of [-1,1])part(c,y+h*.49*s,0,w-.276,.021,.049,0x783f2b);
  }
  for(const s of [-1,1]){
    part(c,.111,.034*s,w-.065,.141,.006,0x817668,'brushed');
    const x=w-.081;
    for(const y of [.935,1.376])part(x,y,.053*s,.047,.048,.053,steel,'metal');
    b.post(add(add(a,v,x),n,.078*s),1.154,.481,.028,steel,'brushed');
  }
  part(w*.33,2.105,0,w*.47,.084,.103,0x929284,'brushed');
}


// Two faces of the same directory. Set the corner against the east
// and north faces of 335A, looking into the junction beside 313.
function computingDirectory(b,parent,corner){
  const rows=[
    ['305','High-Performance','Computing Laboratory'],
    ['307','Bioinformatics Algorithms','& Core Technology','Research Laboratory'],
    ['310','Computing Laboratory'],['311','Instruction Laboratory'],
    ['312','Computing Laboratory'],['312A','Technical Staff Office'],
    ['335','Computing Laboratory'],['335A','Research Laboratory']
  ];
  const yellow=0xedb533;
  for(const n of [[1,0],[0,-1]]){
    const step=n[0]?-1:1;
    const q=along(corner,n,.32*step);
    b.box(add(q,n,.117),1.24,.796,2.48,.048,0x242324,'labPaint',n);
    for(const y of [.912,1.153,1.209,1.937])b.box(add(q,n,.146),y,.676,.014,.018,0x949695,'brushed',n);
    b.box(along(add(corner,n,.144),n,-step*.085),1.24,.118,2.48,.025,yellow,'labPaint',n);
    for(const half of [0,1]){
      const list=half?rows.slice(3):rows.slice(0,3);
      const plane=sign(parent,add(q,n,.158),n,1.746-half*.344,.637,.344,(c,w,h)=>{
        c.fillStyle='#201f20';c.fillRect(0,0,w,h);
        c.font='550 '+Math.round(h*.121)+'px Arial';c.textBaseline='middle';
        let y=0;
        for(const [room,...description] of list){
          c.fillStyle='#f8f5ed';c.fillText(room,w*.036,(y+.098)*h,w*.188);
          for(const line of description){
            c.fillText(line,w*.246,(y+.098)*h,w*.715);y+=half?.197:.154;
          }
          c.fillStyle='#bc9a44';c.fillRect(w*.026,y*h,w*.955,h*.006);
        }
      },1.86);
      plane.name='Computer Science directory';
    }
    sign(parent,add(q,n,.156),n,1.035,.64,.173,(c,w,h)=>{
      c.fillStyle='#201f20';c.fillRect(0,0,w,h);legend(c,w,h,'cs.hku.hk',.726,'#efbd33',640);
    },3.7);
  }
}

export function laboratoryDetails(b,parent,plan){
  laboratoryLandmarks(b,parent,plan);
  if(plan.key==='7'){
    // Closed position of the movable wall shared by 734 and 735.
    const {x1,y0,y1,d}=bounds(plan.rooms.find(r=>r.codes[0]==='HW734').outline);
    const n=[1,0],centre=[x1,(y0+y1)/2];
    const count=Math.ceil(d/.81),span=d/count;
    b.box(centre,1.29,d,2.58,.053,0x797361,'metal',n);
    for(const side of [-1,1]){
      for(let i=0;i<count;i++){
        const q=[x1+side*.034,y0+(i+.5)*span];
        b.box(q,1.316,span-.012,2.487,.034,0xd6cabb,'plaster',n);
      }
    }
    for(const y of [.054,2.612])b.box(centre,y,d,.082,.106,0xada89b,'brushed',n);
  }
  if(plan.key!=='3')return;
  const lab=plan.rooms.find(r=>r.sign==='335A');
  const {x1,y0}=bounds(lab.outline);
  computingDirectory(b,parent,[x1,y0]);
  const door=id=>plan.rooms.find(r=>r.codes[0]===id).doors[0];
  maunsell(b,parent,door('HW313'));
  corridorBoard(b,parent,door('HW305'));
}

// End of the 305 corridor. The west pair is shown closed, while the
// lift-lobby doors used by the teaching routes remain open.
export function glazedPair(b,above,a,z,v){
  labOpening(b,above,a,z,v);
  const middle=add(a,v,dist(a,z)*.5),span=dist(a,z)*.5-.041;
  const n=[v[1],-v[0]];
  const part=(x,y,t,w,h,d,c,key='labPaint')=>
    b.box(add(add(middle,v,x),n,t),y,w,h,d,c,key,n);
  for(const s of [-1,1]){
    const x=s*span*.5;
    for(const k of [-1,1])part(x+k*(span*.5-.059),1.104,0,.115,2.156,.071,mahogany);
    for(const [y,h] of [[.104,.164],[1.014,.206],[2.106,.155]])
      part(x,y,0,span-.19,h,.064,mahogany);
    part(x,.549,0,span-.214,.736,.024,0xc4c1b7,'frost');
    part(x,1.574,0,span-.214,.917,.024,0xe2dfd5,'frost');
    part(x+s*.045,1.565-s*.095,.018,.21,.3,.005,0xf1efea,'plaster');
    for(let j=0;j<9;j++)part(x+s*.045,1.644-s*.095-.016*j,.021,.17-(j%3)*.018,.004,.003,0xb7b6af);
    b.post(add(add(middle,v,.097*s),n,.083),1.117,.461,.03,steel,'metal');
    for(const y of [.918,1.319])part(.097*s,y,.055,.031,.028,.073,steel,'metal');
  }
}

function maunsell(b,parent,door){
  const {at:p,face:n}=door;
  const q=along(p,n,1.392);
  b.box(add(q,n,.129),1.585,.766,.541,.046,0x734832,'walnut',n);
  b.box(add(q,n,.159),1.585,.726,.505,.017,0xf2e8d3,'brushed',n);
  sign(parent,add(q,n,.17),n,1.627,.647,.316,(c,w,h)=>{
    c.fillStyle='#332822';c.textAlign='center';c.textBaseline='middle';
    c.font='600 '+h*.184+'px Georgia, serif';
    c.fillText('Maunsell',w*.5,h*.305,w*.82);
    c.fillText('Computer Laboratory',w*.5,h*.675,w*.974);
  },2.05);
}

function corridorBoard(b,parent,door){
  const {at:p,face:n}=door;
  const plaque=along(p,n,door.w/2+.426);
  b.box(add(plaque,n,.125),1.659,.555,.349,.035,0x947542,'brushed',n);
  sign(parent,add(plaque,n,.146),n,1.659,.533,.334,(c,w,h)=>{
    const surface=c.createLinearGradient(0,0,w,h);
    surface.addColorStop(0,'#ad8a53');surface.addColorStop(.456,'#dac08a');surface.addColorStop(1,'#b6925c');
    c.fillStyle=surface;c.fillRect(0,0,w,h);
    c.textAlign='center';c.fillStyle='#342617';
    c.font='600 '+h*.156+'px sans-serif';
    c.fillText('中国国家网格',w*.5,h*.265,w*.87);
    c.font='500 '+h*.107+'px sans-serif';
    c.fillText('香港中心',w*.5,h*.429,w*.81);
    c.font=h*.105+'px Georgia,serif';
    c.fillText('CHINA NATIONAL GRID',w*.5,h*.67,w*.875);
    c.fillText('HONGKONG CENTER',w*.5,h*.845,w*.84);
    for(const x of [.043,.957])for(const y of [.063,.937]){
      c.beginPath();c.arc(x*w,y*h,h*.014,0,Math.PI*2);c.fill();
    }
  },1.6);
  const q=along(p,n,-2.694);
  b.box(add(q,n,.123),1.449,2.529,1.144,.054,0xb7b8af,'brushed',n);
  b.box(add(q,n,.156),1.449,2.48,1.105,.021,0x2b9caa,'labPaint',n);
  sign(parent,add(q,n,.17),n,1.45,2.46,1.086,(c,w,h)=>{
    c.fillStyle='#6c493d';c.fillRect(0,0,w,h*.152);
    c.fillStyle='#fff9ea';c.textBaseline='middle';c.font='600 '+h*.083+'px Arial';
    c.fillText('Computer Science',w*.043,h*.079,w*.9);
    for(let i=0;i<7;i++){
      const x=(.038+i*.137)*w,y=(.253+(i%3)*.036)*h,W=.107*w;
      c.fillStyle='#183f4a88';c.fillRect(x+2,y+4,W,.453*h);
      c.fillStyle=['#f3e8d4','#47738b','#e6d6b4','#eef0e9'][i%4];c.fillRect(x,y,W,.453*h);
      c.fillStyle=['#7b4941','#dad0b4','#34516b'][i%3];c.fillRect(x,y,W,h*.079);
      c.fillStyle='#45444288';
      for(let k=0;k<6;k++)c.fillRect(x+.08*W,y+(.251+.022*k)*h,W*(.817-.13*((i+k)%3)),h*.009);
    }
  },2.26,true);
}

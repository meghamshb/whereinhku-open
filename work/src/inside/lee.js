// James Hsioung Lee 1/F. HKU TELI nodes 47–49, looking back from the
// exhibits, across the diagonal and towards the glass stair doors.
// This is a detached cutaway. Only the corridor faces were photographed.
import * as T from 'three';
import {add,along,mid,dist,unit,diff,edges} from './batch.js';

const steel=0xb8b7b2,ink=0x303239,blue=0x114c98,white=0xf6f6f3,base=0x474753;
const head=2.147,soffit=2.591;
const xyz=([x,z],h)=>[x,h,z];

function wall(b,above,a,c){
  if(dist(a,c)<.005)return;
  b.strip(a,c,1.13,2.26,.158,white,'plaster');
  b.strip(a,c,.055,.11,.199,base);
  above.strip(a,c,(soffit+2.26)/2,soffit-2.26,.158,white,'plaster');
}

// Offset along a wall as a person facing it would see it.
function face(b,p,n){
  return (x,y,z,w,h,d,c,key='solid')=>b.box(add(along(p,n,x),n,z),y,w,h,d,c,key,n);
}

function plaque(group,sign,p,n,number){
  const theatre=number==='104',w=theatre?.391:.331,h=.061;
  const ink=theatre?'#fff9dd':'#241f1d';
  sign(group,p,n,1.724,w,h,(c,W,H)=>{
    c.fillStyle=theatre?'#29242a':'#ede9df';
    c.fillRect(0,0,W,H);
    c.textAlign='left';c.textBaseline='middle';c.fillStyle=ink;
    c.font=(theatre?'600 ':'italic 600 ')+H*.61+'px Georgia, serif';
    c.fillText(number,W*.041,H*.55,W*.218);
    c.font=(theatre?'600 ':'italic 600 ')+H*.54+'px Georgia, serif';
    c.fillText(theatre?'LECTURE THEATRE':'Teaching Lab.',W*.296,H*.55,W*.669);
  },w/h);
}

function entrance(b,above,group,room,active,sign){
  const [door]=room.doors,{at:p,face:n,w}=door;
  const id=room.codes[0].slice(2),pair=id==='106',theatre=id==='104';
  const a=room.outline[door.edge],c=room.outline[(door.edge+1)%room.outline.length];
  const v=unit(diff(c,a)),left=add(p,v,-w/2),right=add(p,v,w/2);
  wall(b,above,a,left);wall(b,above,right,c);
  above.strip(left,right,(head+soffit)/2,soffit-head,.158,white,'plaster');
  const part=face(b,p,n);
  part(0,.011,.018,w+.073,.022,.229,steel,'brushed');
  if(active)part(0,.013,.189,w+.072,.023,.049,0xb94741);
  for(const side of [-1,1]){
    part(side*(w/2+.028),head/2,0,.056,head,.196,steel,'brushed');
    part(side*(w/2-.005),head/2,0,.019,head,.153,0x646065,'metal');
  }
  part(0,head+.022,.006,w+.105,.068,.19,steel,'brushed');
  part(0,head-.014,.01,w,.039,.158,0x5a575e,'metal');
  part(0,1.077,-.058,w,2.132,.019,ink);
  // The narrow wired pane is on the left leaf of 106, on the right of
  // 105, and on the left of the theatre door. Leave an actual opening.
  const vision=pair?-.185:theatre?-.232:.188;
  const timber=(x1,x2,y1,y2)=>part((x1+x2)/2,(y1+y2)/2,-.014,x2-x1,y2-y1,.047,blue,'labPaint');
  const u=vision-.064,vv=vision+.064;
  const end=pair?-.005:w/2;
  timber(-w/2,u,.025,2.114);timber(vv,end,.025,2.114);
  timber(u,vv,.025,1.202);timber(u,vv,1.867,2.114);
  if(pair)timber(.005,w/2,.025,2.114);
  part(vision,1.535,-.012,.132,.666,.018,0xb7bfbc,'frost');
  for(const x of [u,vv])part(x,1.535,.018,.018,.69,.04,0x162948,'metal');
  for(const y of [1.202,1.867])part(vision,y,.017,.146,.019,.035,0x162948,'metal');
  for(let i=1;i<6;i++)part(u+i*.0213,1.535,.003,.0017,.652,.003,0x919695);
  for(let i=1;i<29;i++)part(vision,1.202+i*.023,.003,.123,.0017,.003,0x83888a);

  const label=pair?.319:theatre?.094:-.099;
  part(label,1.724,.018,theatre?.406:.356,.075,.017,ink,'metal');
  plaque(group,sign,add(along(p,n,label),n,.03),n,id);
  // Reproduce the colour and size of removable notices without
  // inventing official instructions, dates or a current access policy.
  if(!theatre){
    part(label,1.909,.013,.094,.144,.006,0x222121);
    part(label,1.909,.017,.085,.135,.004,0xecc64b);
    for(const y of [1.874,1.862])part(label,y,.02,.069,.005,.003,ink);
    part(label,1.926,.02,.057,.023,.003,ink);
  }
  const notice=pair?-.439:label;
  part(notice,1.519,.014,.219,.147,.006,0xe3c5c1);
  for(let j=-2;j<=2;j++)part(notice,1.519+.021*j,.018,.152-.021*Math.abs(j),.004,.002,0x6f5a59);
  for(const x of pair?[-.069,.069]:[(w/2-.071)*(theatre?-1:1)]){
    part(x,1.074,.022,.069,.316,.021,steel,'brushed');
    if(theatre){
      part(x,1.018,.053,.042,.048,.089,steel,'metal');
      part(x+.055,1.018,.097,.139,.029,.032,steel,'metal');
    }
  }
  if(theatre){
    part(.246,2.052,.049,.199,.084,.071,steel,'metal');
    part(.179,2.103,.089,.387,.023,.03,steel,'metal');
  }
  const pad=(theatre?-1:1)*(w/2+.177);
  part(pad,1.306,.106,.122,.19,.055,0xd9d7d2);
  part(pad,1.353,.135,.088,.026,.011,0x586fc6,'lamp');
  for(let j=0;j<4;j++)for(let i=-1;i<=1;i++){
    part(pad+i*.023,1.313-.021*j,.137,.016,.014,.008,0x969696);
  }
}

function stairGlass(b,above,group,p,sign){
  const n=[0,1],at=p(0,0),part=face(b,at,n);
  for(const side of [-1,1]){
    wall(b,above,p(side*.848,0),p(side*1.063,0));
    for(const x of [.03,.814])part(x*side,1.118,0,.063,2.236,.117,steel,'brushed');
    for(const y of [.087,2.167])part(.425*side,y,0,.764,.151,.091,steel,'brushed');
    part(side*.425,1.124,0,.793,2.016,.015,0xddf4f7,'glass');
    for(const y of [.267,1.95])part(.115*side,y,.085,.024,.031,.118,steel,'metal');
    b.pipe(xyz(p(.115*side,.129),.239),xyz(p(.115*side,.129),1.99),.031,0x767475,'metal');
    part(.49*side,2.211,.078,.274,.058,.098,steel,'metal');
  }
  // Light from the adjacent stair landing. It is visible but not walkable.
  b.lighting?.opening(p(-.835,0),p(.835,0));
  above.box(at,2.407,1.798,.369,.148,white,'plaster');
  above.box(p(0,.086),2.369,.458,.176,.089,ink,'metal');
  sign(group,p(0,.134),n,2.369,.431,.155,(c,W,H)=>{
    c.fillStyle='#146456';c.fillRect(0,0,W,H);c.fillStyle='#e8fff7';
    c.textAlign='center';c.textBaseline='middle';c.font='700 '+H*.71+'px Arial';
    c.fillText('EXIT 出口',W*.5,H*.533,W*.97);
  },2.78);
  wall(b,above,p(1.023,0),p(1.023,1.81));
  // The brown side door carries no classroom code.
  const side=face(b,p(1.023,1.096),[-1,0]);
  side(0,1.04,.097,.90,2.08,.038,0x594645);
  side(0,1.036,.121,.828,2.012,.023,0x744637,'labPaint');
  side(0,.121,.14,.825,.184,.016,steel,'brushed');
  side(-.344,1.054,.161,.072,.222,.047,steel,'brushed');
}

// Gallery cases have a glazed front and a recessed, separately lit
// backing. The coloured panels and specimens stand in for changing
// displays. They carry no permanent room labels or travel cues.
function exhibit(b,above,a,c,colour,mode){
  const L=dist(a,c),v=unit(diff(c,a)),n=[-v[1],v[0]],centre=mid(a,c);
  const part=face(b,centre,n);
  const grey=0x636368,frame=0x98978e;
  part(0,.109,-.173,L,.218,.393,grey);
  part(0,1.165,-.371,L,1.942,.056,0xd9d6c9,'plaster');
  part(0,.26,-.194,L,.093,.349,0xeee9db);
  part(0,2.211,-.166,L,.106,.383,grey);
  face(above,centre,n)(0,2.42,-.166,L,.359,.383,grey);
  for(const y of [.228,2.111])part(0,y,.003,L,.031,.043,frame,'metal');
  // Elongated frosted light box over the collection, with a narrow lip.
  part(0,2.134,-.214,L-.085,.034,.224,0xfff8de,'lamp');
  const panes=Math.ceil(L/.972);
  for(let i=0;i<=panes;i++){
    const x=i*L/panes-L/2;
    part(x,1.159,0,.009,1.892,.011,frame,'metal');
    if(i<panes)part(x+L/(2*panes),1.159,0,L/panes-.009,1.892,.012,0xbeced3,'glass');
  }
  for(const edge of [-1,1]){
    part(edge*(L/2-.011),1.168,-.184,.022,1.912,.357,0xb0afa7);
  }
  if(L<.97)return;
  const palette=[0xb9a488,0xbcbebc,0x958779,0x735750,0x716861,0xb1a27d];
  const count=Math.round(L/1.03);
  for(let i=0;i<count;i++){
    const width=L/count,x=(i+.5)*width-L/2;
    if((mode+i)%2===0){
      const size=width*.868;
      part(x,1.292,-.328,size,1.481,.021,0xf4f1e7);
      part(x,1.949,-.314,size,.167,.011,colour);
      part(x,1.94,-.306,size*.72,.022,.009,0xfff9eb);
      for(let row=0;row<3;row++){
        const y=1.607-row*.384;
        part(x-size*.245,y,-.314,size*.402,.264,.017,palette[(i+row+mode)%6]);
        for(let k=0;k<6;k++)part(x+size*.219,y+.083-.033*k,-.314,
          size*(k===5?.196:.368),.009,.007,0x827b72);
      }
    }else{
      for(let level=0;level<3;level++){
        const y=.571+level*.406;
        part(x,y,-.192,width*.821,.031,.293,0xf5f3ea);
        for(const s of [-1,1]){
          const u=x+s*width*.189;
          const stone=add(along(centre,n,u),n,-.199);
          b.oval(stone,y+.079,.226,.147,.158,palette[(mode+level*2+s+1)%6],'solid',[.24,level*.47,.28*s]);
          b.oval(add(stone,v,.049*s),y+.128,.126,.115,.135,palette[(mode+level+2)%6]);
          part(u,y+.032,-.076,.121,.037,.012,0xece6cd);
        }
      }
    }
  }
}

function prints(b,group,sign,p){
  // Shallow brushed steel frames. Abstract coast and mineral bands keep
  // the colour landmarks recognisable without embedding tour photographs.
  function print(at,n,w,seed){
    const part=face(b,at,n);
    part(0,1.46,.125,w,1.049,.096,steel,'brushed');
    part(0,1.46,.177,w-.065,.971,.014,ink);
    sign(group,add(at,n,.187),n,1.46,w-.091,.945,(c,W,H)=>{
      const tones=['#41665c','#598057','#96a456','#b5b481','#9aa28a','#487b78','#2b686b','#589185','#77a68a','#92b197','#b5bca3'];
      c.fillStyle=tones[0];c.fillRect(0,0,W,H);
      let state=seed;
      const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
      for(let i=1;i<tones.length;i++){
        c.fillStyle=tones[i];
        for(let k=0;k<W;k+=2){
          const t=k/W*4.767+seed;
          const y=i*.087+.119*Math.sin(t)+.051*Math.cos(i+t*.875)
            +.029*Math.sin(5.92*t+i*.342)+.023*rand();
          c.fillRect(k,H*y,2,H);
        }
      }
      for(let i=0;i<3400;i++){
        c.fillStyle=rand()<.5?'#21362926':'#faf9d72b';
        c.fillRect(rand()*W,rand()*H,1+rand()*5,1.2);
      }
    },w/.945,true);
  }
  for(const z of [1.013,2.577])print(p(-1.018,z),[1,0],1.392,Math.round(z*7));
  print(p(-.386,6.024),[Math.SQRT1_2,-Math.SQRT1_2],.908,37);
  print(p(2.092,8.171),[0,-1],1.11,8);
}

function gallery(b,above,group,p,sign){
  const points=[[.8,1.797],[.8,3.90],[1.5,4.85],[5.268,4.85]].map(pair=>p(...pair));
  edges(points,(a,c,len,v,i)=>exhibit(b,above,a,c,0x9e685f,i+1),false);
  exhibit(b,above,p(5.268,6.31),p(3.7,6.31),0x597c68,4);
  exhibit(b,above,p(3.7,6.31),p(3.225,6.93),0x597c68,1);
  prints(b,group,sign,p);
  // The small shell chair sits in the return beside the diagonal.
  const ochre=0xb06c22;
  b.cushion(p(1.553,7.921),.434,.397,.043,.378,ochre,'solid');
  b.cushion(p(1.553,8.024),.621,.397,.382,.043,ochre,'solid',0,.149);
  for(const i of [-1,1])for(const j of [-1,1]){
    b.pipe(xyz(p(1.553+i*.171,7.907+j*.17),.022),xyz(p(1.553+i*.135,7.907+j*.139),.426),.019,ink,'metal');
  }
}

function beyond(above,p){
  // Walking-only view boundaries. From 49 the stair landing is visible
  // through the glass. From 47 the exhibition continues out of frame.
  // Neither becomes part of the walkway or the selectable classroom map.
  const floor=(x,z,w,d)=>{
    above.box(p(x,z),-.041,w,.076,d,0xf5fcff,'china');
    above.box(p(x,z),soffit+.032,w,.064,d,white,'ceiling');
  };
  floor(0,-1.106,2.05,1.876);
  above.box(p(0,-2.035),1.295,2.072,2.59,.109,0xa7c6d7,'frost');
  for(const side of [-1,1]){
    above.box(p(1.012*side,-1.021),1.295,.118,2.59,2.067,white,'plaster');
    above.pipe(xyz(p(.932*side,-.954),.929),xyz(p(.932*side,-1.997),.572),.043,steel,'metal');
  }
  above.box(p(0,-1.21),2.566,1.07,.031,.294,0xfafcf8,'lamp');
  floor(7.136,5.58,3.739,1.466);
  exhibit(above,above,p(5.268,4.85),p(9.014,4.85),0xb89761,0);
  exhibit(above,above,p(9.014,6.31),p(5.268,6.31),0x556f83,3);
  above.box(p(9.021,5.58),1.295,.087,2.59,1.476,0x9db2b5,'frost');
  for(const x of [6.54,8.11])above.post(p(x,5.58),2.568,.035,.167,0xfffbec,'lamp');
}

function ceiling(above,plan,p){
  // TELI 48 looks back towards two off-axis spots and the square
  // diffuser. The line of lights continues around the exhibit case.
  above.plate(plan.outline,soffit,0xf7f6f2,'ceiling');
  for(const [x,z] of [[-.37,.99],[-.37,3.07],[-.16,5.51],[1.045,5.12],[1.04,6.31],
                      [2.53,6.99],[2.94,5.62],[4.65,5.62]]){
    above.post(p(x,z),soffit-.017,.034,.211,0x837e7a,'metal');
    above.post(p(x,z),soffit-.036,.013,.178,0xfffbec,'lamp');
  }
  for(const [x,z] of [[.31,1.53],[.34,3.47],[.402,5.71],[2.26,5.48]]){
    const pt=p(x,z);
    above.box(pt,soffit-.009,.481,.018,.481,base);
    for(let i=0;i<5;i++){
      const w=.493-i*.087,h=soffit-.025-.009*i;
      for(const s of [-1,1]){
        above.box(p(x,z+w*s/2),h,w+.052,.023,.057,0xd2d0cc);
        above.box(p(x+w*s/2,z),h,.057,.023,w-.052,0xd2d0cc);
      }
    }
  }
  for(const z of [1.941,3.747]){
    above.box(p(-.859,z),soffit-.014,.128,.025,.821,base);
    for(let j=-10;j<=10;j++)above.box(p(-.859,z+j*.039),soffit-.033,.149,.021,.012,steel);
  }
}

export function leeFirst(b,above,group,plan,room,sign){
  const [x,z]=plan.entries[room.entry];
  const p=(u,v)=>[x+u,z+v-.59];
  b.shared.set('glass',new T.MeshStandardMaterial({vertexColors:true,roughness:.18,metalness:.12,
    transparent:true,opacity:.161,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}));
  b.plate(plan.outline,0,0xf5fcff,'china');
  edges(plan.outline,(a,c)=>b.strip(a,c,-.14,.28,.038,0xb0aca4));
  b.plate(plan.outline,-.28,base);
  stairGlass(b,above,group,p,sign);
  for(const r of plan.rooms)entrance(b,above,group,r,r===room,sign);
  wall(b,above,p(1.235,7.645),p(1.235,8.171));
  wall(b,above,p(1.235,8.171),p(3.225,8.171));
  gallery(b,above,group,p,sign);
  ceiling(above,plan,p);
  beyond(above,p);
}

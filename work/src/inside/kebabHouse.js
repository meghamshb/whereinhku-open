import {sign} from './fixtures.js';

// HKU Catering DSC01932, 01899, 01923. The order of the service bays,
// central column, seats and finishes is visible. The clearances are a fit.
const metal=0x29272b,steel=0xb9b7b2,timber=0xd59a52,teal=0x52b7c8;
function chair(b,x,z,side,c){
  const a=side<0?Math.PI:0;
  b.cushion([x,z],.449,.422,.038,.409,c,'solid');
  for(const s of [-1,1]){
    const u=x+s*.181;
    b.pipe([u+s*.034,.012,z-side*.214],[u,.445,z-side*.138],.035,c);
    b.pipe([u+s*.022,.012,z+side*.208],[u,.446,z+side*.152],.037,c);
    b.pipe([u,.411,z+side*.146],[u,.753,z+side*.226],.038,c);
    b.cushion([x+.156*s,z+side*.218],.734,.146,.181,.034,c,'solid',a+s*.293,-.104);
    for(const h of [.683,.759])b.oval([u,z+side*(.197+(h-.68)*.21)],h,.016,.016,.017,metal);
  }
  b.cushion([x,z+side*.234],.735,.223,.182,.034,c,'solid',a,-.114);
}
function table(b,x,z,colour){
  b.cushion([x,z],.755,1.427,.043,.785,0xf5f3e5,'solid');
  b.box([x,z],.682,1.259,.11,.651,timber,'oak');
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      b.deck([x+s*.68,0,z+t*.361],[x+s*.545,.729,z+t*.226],.072,.076,timber,'oak');
      chair(b,x+s*.342,z+t*.615,t,colour);
    }
  }
}
function tray(b,x,z){
  b.cushion([x,z],.794,.357,.031,.279,0xb89970,'oak');
  for(const s of [-1,1]){
    const q=[x+.054*s,z];
    b.oval(q,.841,.094,.078,.224,0xc6c8c5,'brushed');
    b.oval([q[0],z+.08],.854,.09,.072,.103,0xd89b48);
    for(let i=0;i<5;i++)b.oval([q[0]-.026+.012*i,z+.125],.862+.008*(i%2),.022,.029,.028,
      [0x688c23,0xaf451b,0xe5b23f,0x8d471d,0x63873f][i]);
  }
}
function board(b,parent,x,z,y,w,h,vertical=false,face=[0,1]){
  b.box([x,z],y,w+.068,h+.066,.083,0x1f2229,'metal',face);
  sign(parent,[x+face[0]*.043,z+face[1]*.043],face,y,w,h,(g,W,H)=>{
    // Suggest the rhythm of the menu boards without inventing listed
    // dishes, offer dates or prices. Food is drawn in the panel texture.
    g.fillStyle='#fffef5';g.fillRect(0,0,W,H);
    const variant=Math.round((x+4)*5);
    function dishes(cx,cy,r,seed=0){
      g.save();g.translate(cx,cy);g.rotate(Math.sin(variant+seed)*.28);
      cx=cy=0;
      for(const [d,col] of [[1.08,'#c6975d'],[1,'#fbf7d6'],[.8,'#eead5a']]){
        g.fillStyle=col;g.beginPath();g.ellipse(cx,cy,r*d,r*.78*d,0,0,Math.PI*2);g.fill();
      }
      for(let i=0;i<29;i++){
        const t=i*2.41+seed,u=Math.sqrt(i/30);
        g.fillStyle=['#682d14','#588534','#d5542f','#e5ac53','#efcd84','#a34a1f'][(i+seed+variant)%6];
        g.beginPath();g.ellipse(cx+Math.cos(t)*r*u*.75,cy+Math.sin(t)*r*u*.57,r*.17,r*.109,t,0,Math.PI*2);g.fill();
      }
      g.restore();
    }
    if(vertical){
      g.fillStyle='#88221d';g.font='bold '+W*.119+'px Georgia';g.textAlign='center';
      g.fillText('SPECIALS',W/2,H*.157,W*.91);
      g.fillStyle='#e3b66b';g.fillRect(0,H*.224,W,H*.51);
      // An illustrated wrap. The board in HKU's photo changes by day.
      const wash=g.createLinearGradient(0,H*.22,W,H*.72);
      wash.addColorStop(0,'#6b3018');wash.addColorStop(.53,'#f0c17f');wash.addColorStop(1,'#9e4421');
      g.fillStyle=wash;g.fillRect(0,H*.224,W,H*.51);
      g.save();g.translate(W*.492,H*.471);g.rotate(-.29);
      for(const side of [-1,1]){
        g.save();g.translate(W*.032*side,side*W*.141);
        g.fillStyle='#f6cd84';g.beginPath();g.roundRect(-W*.37,-W*.135,W*.596,W*.27,W*.094);g.fill();
        for(let i=0;i<8;i++){
          g.fillStyle=i%2?'#cc782f':'#de9f55';g.beginPath();
          g.ellipse(W*(i*.058-.31),Math.sin(i*9)*W*.065,W*.027,W*.011,.56,0,Math.PI*2);g.fill();
        }
        dishes(W*.218,0,W*.175,1);g.restore();
      }
      g.restore();
      g.fillStyle='#80221e';g.font='bold '+W*.1+'px Georgia';g.fillText('27 Kebab House',W/2,H*.875,W*.86);
    }else{
      const left=x<0,items=left?2:4;
      for(let i=0;i<items;i++){
        dishes(left?W*.825:W*(i+.5)/4,left?H*(.27+.46*i):H*.163,
          left?W*.126:W*.119,i+1);
      }
      const count=left?3:2;
      for(let i=0;i<count;i++){
        const a=.052+(left?0:i*.472),t=left?.081+i*.302:.346;
        g.fillStyle=['#9f251b','#57947a','#bc662e'][(variant+i)%3];
        g.fillRect(W*a,H*t,W*(left?.344:.288),H*.031);
        for(let j=0;j<(left?4:9);j++){
          const row=H*(t+.066+(left?.051:.063)*j);
          g.fillStyle='#50565c';
          g.fillRect(W*a,row,W*(.205+.033*((i+j+variant)%5)),H*.011);
          g.fillStyle='#9c2b23';g.fillRect(W*(a+(left?.491:.366)),row,W*.042,H*.014);
        }
      }
    }
  },w/h,false,vertical?384:224);
}
function service(b,parent){
  for(const s of [-1,1]){
    const x=s*2.353;
    b.box([x,1.205],.476,3.84,.952,.716,0xa32822);
    b.box([x,1.205],.977,3.921,.064,.811,steel,'brushed');
    b.box([x,.414],.545,3.771,1.07,.631,steel,'brushed');
    b.box([x,.343],2.142,3.742,.413,.562,steel,'brushed');
    for(let j=0;j<4;j++){
      const u=x-1.366+j*.913;
      b.box([u,1.174],1.086,.778,.117,.463,steel,'brushed');
      b.box([u,1.178],1.148,.716,.012,.415,[0xb15f23,0x6c8238,0xc48638,0xe1b465][j]);
      b.post([u-.414,1.512],1.294,.632,.027,steel,'metal');
      b.box([u,.733],1.551,.114,.935,.066,0x6e6a66,'metal');
    }
    b.box([x,1.345],1.62,3.792,.053,.484,steel,'brushed');
    b.box([x,1.579],1.587,3.749,.014,.013,0xfff6d7,'lamp');
    // Two broad landscape menus beside the pillar. The adjacent bay
    // has a run of three taller boards and a separate dark screen.
    if(s<0){
      for(const u of [-2.859,-1.354])board(b,parent,u,.832,2.315,1.435,.927);
    }else{
      for(let i=0;i<3;i++)board(b,parent,1.597+i*.978,.842,2.181,.902,1.017);
      b.box([.892,1.143],2.719,.768,.396,.075,0x181b22,'metal',[.13,.991]);
    }
    const till=x+s*1.29;
    b.post([till,1.512],1.149,.293,.065,metal,'metal');
    b.box([till,1.519],1.338,.391,.291,.046,metal);
    b.box([till,1.548],1.338,.36,.248,.016,0x793349);
  }
  b.box([0,1.103],1.704,.831,3.408,1.173,0xccc2bb,'plaster');
  b.box([0,1.129],1.371,.878,.126,1.193,0xc1b6b3);
  board(b,parent,0,1.735,2.069,.69,1.099,true);
  board(b,parent,.464,1.065,2.069,.693,1.099,true,[1,0]);
  // White strip on a colourful wrap at the kebab counter.
  sign(parent,[-2.342,1.566],[0,1],.477,3.789,.875,(g,w,h)=>{
    g.fillStyle='#9f2c10';g.fillRect(0,0,w,h);
    for(let i=0;i<116;i++){
      g.fillStyle=['#7a3719','#b78c35','#edad4d','#bb2d16','#54672d','#edc181'][i%6];
      g.beginPath();g.ellipse(w*((.4753*i)%1),h*((.753*i)%1),w*.052,h*.129,i*.52,0,Math.PI*2);g.fill();
    }
    g.fillStyle='#fcf7e9';g.fillRect(0,h*.203,w,h*.594);
    g.fillStyle='#191211';g.textAlign='center';g.beginPath();g.arc(w*.5,h*.387,h*.159,0,Math.PI*2);g.fill();
    g.font='bold '+h*.183+'px Georgia';g.fillStyle='white';g.fillText('27',w*.5,h*.443);
    g.fillStyle='#191211';g.font=h*.203+'px Georgia';g.fillText('KEBAB HOUSE',w*.5,h*.743,w*.478);
  },4.33,false,128);
  for(const side of [-1,1]){
    const x=side*4.922;
    b.box([x,.971],1.135,1.014,2.27,.776,0x313238,'metal');
    b.box([x,1.368],1.183,.885,1.975,.031,0x494b45);
    for(let i=0;i<5;i++){
      b.box([x,1.502],.334+i*.355,.951,.027,.317,0xcfcbbf,'metal');
      for(let j=0;j<6;j++)b.post([x-.355+.142*j,1.496],.486+i*.355,.241,.099,[0xe19a22,0xcc2315,0x81b62a,0x7292b6,0xc6c0ac][i]);
    }
    for(const o of [-.433,.433])b.box([x+o,1.592],1.211,.023,1.91,.022,0xfffbdc,'lamp');
  }
}

export function kebabHouse(b,group,block){
  service(b,group);block(0,.914,11.6,1.897);
  for(const x of [-4.071,-1.527,1.527,4.071]){
    for(const z of [4.097,6.698]){
      table(b,x,z,z>6&&Math.abs(x)<2?teal:0xf5efe1);
      block(x,z,1.506,1.769);
    }
  }
  tray(b,-1.194,4.219);tray(b,1.623,6.598);
  for(const x of [-1.623,1.623]){
    for(const s of [-1,1])b.cushion([x+.63*s,8.501],.239,1.247,.475,.636,0x569687,'leather');
    block(x,8.501,2.54,.663);
  }
}

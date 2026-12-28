// Approximate dimensions in metres. The 5-course Physics repeat follows
// HKU Estates' P2 entrance image. CYMAC repeats in the adjoining hall.
export const floors={
  LE_LG1:'stone',CYP_LG1:'gridTile',CYMAC_1:'roseTile',WMW_G:'carpet',
  CB_LG1:'china',KB_2:'china','KB_2-AAO':'china',KB_3:'vinyl',KB_4:'china',TT_3:'tsuiTile',
  MB_G:'heritage',CPD_G:'paving',HW_1:'hakingHall'
};
export function flooring(plan){
  if(floors[plan.id])return floors[plan.id];
  if(plan.b==='HW')return 'hakingTile';
  if(plan.theme==='knowles'&&plan.status==='area')return 'china';
  if(plan.b==='CYMAC'&&plan.status==='area')return 'roseTile';
  if(plan.id==='CYP_5')return 'gridTile';
  if(plan.exterior||plan.theme==='iw2')return 'paving';
  if(plan.b==='MB')return 'olive';
  if(['mwt1','mwCourt','mwPlaza','brick'].includes(plan.theme))return 'mosaic';
  return 'tile';
}

// Scale is the width of one repeating detail image. All courses use absolute
// plan coordinates, so panels on opposite sides of a landing stay aligned.
export const surfaces={
  quarry:  {scale:2.4,rough:.39,gloss:.43,sheen:.134},
  hakingTile:{scale:2.4,rough:.36,gloss:.44,sheen:.105,bump:-.0024},
  hakingHall:{scale:2.4,rough:.414,gloss:.382,sheen:.117,bump:-.0016},
  terrazzo:{scale:3.6,count:6,base:[209,205,195],joint:'#918e86',rough:.39,gloss:.38,sheen:.155},
  plaster: {scale:1.35,rough:.858},
  stageWood: {scale:3.24,rough:.355,gloss:.193,sheen:.027},
  labPaint:  {scale:1.2,rough:.42,gloss:.186},
  fibre:   {scale:2.4,rough:.944},
  glassBlock:{scale:1.6,rough:.19,gloss:.59},
  liftPanel:{scale:2.4,rough:.46,gloss:.19,bump:.00071},
  stone:   {scale:4.8,count:8, base:[76,77,77], joint:'#424343',rough:.34,gloss:.49,sheen:.087},
  china:   {scale:3.6,count:9, base:[222,219,210],joint:'#b7b0a4',rough:.48,gloss:.31,sheen:.052},
  tsuiTile:{scale:2.4,count:8,base:[198,190,187],joint:'#776f69',rough:.5,gloss:.27,sheen:.045},
  tangBrick:{scale:3.84,rough:.786,gloss:.11,bump:.00086},
  tangSeat:{scale:.96,count:32,base:[126,87,68],joint:'#463933',rough:.58,gloss:.31,bump:.00052},
  podiumSquares:{scale:2.4,count:16,base:[209,193,166],joint:'#776c5d',rough:.55,gloss:.24,sheen:.04},
  gourmetTile:{scale:1.6,rough:.42,gloss:.34,sheen:.067,bump:.00047},
  shawSquares:{scale:2.2,count:20,base:[220,194,178],joint:'#827565',rough:.52,gloss:.29,sheen:.054},
  tile:    {scale:4.8,count:8, base:[212,205,192],joint:'#a8a39c',rough:.61,gloss:.24,sheen:.032},
  gridTile:{scale:3.6,count:15,base:[224,203,181],joint:'#635b55',rough:.52,gloss:.28,sheen:.041},
  roseTile:{scale:4.5,count:15,base:[216,194,181],joint:'#796a5f',rough:.53,gloss:.27,sheen:.039},
  quarters:{scale:3,rough:.974,gloss:.031,sheen:0},
  planks:  {scale:3,rough:.962,gloss:.033,sheen:0},
  stripe:  {scale:2.4,rough:.948,gloss:.062,sheen:0},
  loopPile:{scale:.648,rough:.994,gloss:.02,sheen:0},
  carpet:  {scale:4.1,rough:.99,gloss:.035,sheen:0},
  flutes:  {scale:3.0,rough:.78},
  vinyl:   {scale:1.2,rough:.71,gloss:.096,sheen:.025},
  pearl:   {scale:2.4,rough:.52,gloss:.21}
};
function speckle(c,w,h,random,strength){
  const img=c.getImageData(0,0,w,h);
  const values=img.data;
  let seed=(random()*0xffffffff)>>>0;
  for(let i=0;i<values.length;i+=4){
    seed=Math.imul(1664525,seed)+1013904223|0;
    // This loop visits every texel. Reuse the square for the fifth power.
    const v=seed/2147483648,v2=v*v;
    const delta=(v+v2*v2*v)*strength;
    values[i]+=delta;values[i+1]+=delta;values[i+2]+=delta;
  }
  c.putImageData(img,0,0);
}
// A room wall is one batch, with the material staying aligned vertically
// between neighbouring partitions, jambs and the walk-only upper section.
export const wallRepeat=3.84;
export function corridorPaint(paint,{wall,skirt,panels}){
  return paint(768,768,(c,w,h)=>{
    const px=h/wallRepeat;
    const hex=n=>'#'+n.toString(16).padStart(6,'0');
    c.fillStyle=hex(wall);c.fillRect(0,0,w,h);
    const oak=panels==='veneer'||panels==='battens';
    if(oak){
      const slats=panels==='battens';
      const pitch=slats?16:192;
      const top=h-Math.round((slats?2.77:2.44)*px);
      c.fillStyle=slats?'#593925':'#624334';
      c.fillRect(0,top,w,h-top);
      let seed=217;
      const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
      for(let x=0;x<w;x+=pitch){
        const g=c.createLinearGradient(x,0,x+pitch,0);
        g.addColorStop(0,slats?'#825632':'#a86b46');
        g.addColorStop(.19,slats?'#dfaa65':'#a96943');
        g.addColorStop(.96,slats?'#b57b43':'#8d5538');
        c.fillStyle=g;c.fillRect(x+1,top+1,pitch-(slats?4:2),h-top);
        for(let i=0;i<pitch*1.7;i++){
          const u=x+random()*(pitch-3),f=random()*6;
          c.strokeStyle=random()>.55?'#fff4c71b':'#502b1421';
          c.lineWidth=random()*.9+.25;
          c.beginPath();c.moveTo(u,top);
          for(let k=1;k<=16;k++)c.lineTo(u+Math.sin(k*.41+f)*1.85,top+(h-top)*k/16);
          c.stroke();
        }
      }
      c.fillStyle='#4a2a173b';c.fillRect(0,top-2,w,3);
    }
    if(panels==='clerestory'||panels==='etched'){
      const high=panels==='clerestory';
      const top=h-Math.round((high?2.87:2.52)*px),end=h-Math.round((high?2.24:.128)*px);
      const glass=c.createLinearGradient(0,top,0,end);
      glass.addColorStop(0,high?'#687776':'#748f90');
      glass.addColorStop(.57,high?'#c4d4ce':'#aacac4');
      glass.addColorStop(1,high?'#d6e5e1':'#608888');
      c.fillStyle=high?'#444647':'#574236';c.fillRect(0,top-5,w,end-top+10);
      c.fillStyle=glass;c.fillRect(0,top,w,end-top);
      if(!high)for(let y=top+38;y<end-25;y+=10){
        c.fillStyle='#f2f7e756';c.fillRect(0,y,w,Math.min(8,(y-top)/23,(end-y)/19));
      }
      for(let x=0;x<w;x+=w/3){
        c.fillStyle='#484844';c.fillRect(x,top,6,end-top);
        c.fillStyle='#eeeae499';c.fillRect(x+5,top,2,end-top);
      }
    }
    if(panels==='joint'){
      for(let i=0;i<w;i+=w/4){
        c.fillStyle='#45484c52';c.fillRect(i,0,1.6,h);
        c.fillStyle='#fff8';c.fillRect(i+1.7,0,1,h);
      }
      c.fillStyle='#56565265';c.fillRect(0,h-2.31*px,w,1.64);
    }
    const dado=panels==='dado'||panels==='lowerDado';
    if(dado){
      c.fillStyle=panels==='lowerDado'?'#c5a08a':'#d7c7af';
      c.fillRect(0,h-1.013*px,w,1.013*px);
      c.fillStyle='#604232';c.fillRect(0,h-1.065*px,w,.056*px);
      c.fillStyle='#91624a';c.fillRect(0,h-1.058*px,w,.035*px);
    }
    // The small bevel catches light above the kick strip. No generic dado
    // or invented stripe across the whitewashed walls.
    const base=Math.round(px*(dado?.125:.102));
    c.fillStyle='#0003';c.fillRect(0,h-base-2,w,2);
    c.fillStyle=hex(skirt);c.fillRect(0,h-base,w,base);
    c.fillStyle='#fff4';c.fillRect(0,h-base,w,1);
    c.fillStyle='#0005';c.fillRect(0,h-3,w,3);
    const shade=c.createLinearGradient(0,h-px*2.34,0,h);
    shade.addColorStop(0,'#fffcf000');shade.addColorStop(.88,'#67462f09');shade.addColorStop(1,'#3d36302b');
    c.fillStyle=shade;c.fillRect(0,0,w,h-base);
    speckle(c,w,h,()=>.4827,oak?5:7);
  },true);
}
// The CPS guide shows longer clay units with pale, slightly worn joints
// at the Haking Wong gates. Keep the Shaw buildings' shorter dark-joint
// course. Draw the two halves of a wrapping tile with the same clay tone.
function quarry(c,w,h,r,kind){
  const hall=kind==='hakingHall',haking=hall||kind==='hakingTile';
  const cols=haking?12:16,dx=w/cols,dy=h/24;
  const clay=hall?[161,99,78]:haking?[147,78,56]:[164,101,82];
  c.fillStyle=hall?'#b7ac96':haking?'#c3b9a5':'#796357';c.fillRect(0,0,w,h);
  for(let j=0;j<24;j++)for(let i=0;i<cols;i++){
    const v=(r()-.5)*(hall?15:haking?25:16),b=r()*(hall?4:7);
    const x=dx*(i+(j%2)*.5),y=j*dy;
    const joint=hall?.84+r()*.34:haking?1.46+r()*.39:1.05;
    const tint=a=>'rgb('+[clay[0]+v+a,clay[1]+v+b+a,clay[2]+v*.81+b+a].map(Math.round).join(',')+')';
    for(const left of x+dx>w?[x,x-w]:[x]){
      const g=c.createLinearGradient(left,y,left+dx*.65,y+dy);
      g.addColorStop(0,tint(4));g.addColorStop(1,tint(-4));
      c.fillStyle=g;c.fillRect(left+joint,y+joint,dx-joint,dy-joint);
      if(hall){
        // The worn arris catches light in short runs. Carry the same
        // profile across both halves of the staggered wrapping course.
        c.fillStyle='#efdccb5c';
        c.fillRect(left+joint+3+b,y+joint,dx*.42+v,.61);
        c.fillStyle='#4a2f2357';
        c.fillRect(left+dx-.75,y+joint,.75,dy-joint);
        c.fillRect(left+joint,y+dy-.65,dx-joint,.65);
        continue;
      }
      if(haking){
        c.strokeStyle='#46251766';c.lineWidth=.78;
        c.strokeRect(left+joint+.37,y+joint+.37,dx-joint-.74,dy-joint-.74);
      }
      c.fillStyle='#ffdfc949';
      c.fillRect(left+joint,y+joint,dx-joint-.7,.82);c.fillRect(left+joint,y+joint,.59,dy-joint-.5);
      c.fillStyle='#2c1b1538';
      c.fillRect(left+1,y+dy-.75,dx-1,.75);
    }
  }
  speckle(c,w,h,r,haking?7:4.4);
}
function fibre(c,w,h,r){
  c.fillStyle='#a5a499';c.fillRect(0,0,w,h);
  const pitch=w/4;
  for(let y=0;y<h;y+=pitch)for(let x=0;x<w;x+=pitch){
    c.fillStyle='#f4f1ea';c.fillRect(x+1.4,y+1.4,pitch-1.4,pitch-1.4);
    c.fillStyle='#d9d5ca';c.fillRect(x+4.6,y+4.6,pitch-7.8,pitch-7.8);
    const v=Math.floor(237+r()*6);
    c.fillStyle='rgb('+v+','+(v-1)+','+(v-6)+')';
    c.fillRect(x+6,y+6,pitch-10,pitch-10);
  }
  speckle(c,w,h,r,5);
}
function stoneware(c,w,h,kind,r){
  const {base,count,joint}=surfaces[kind];
  const dark=kind==='stone',rose=kind==='roseTile',banded=kind==='gridTile'||rose;
  const pitch=w/count;
  c.fillStyle=joint;c.fillRect(0,0,w,h);
  for(let row=0;row<count;row++)for(let col=0;col<count;col++){
    const x=col*pitch,y=row*pitch;
    const band=banded&&(row%5===1||col%5===2);
    let c0=band?(rose?[156,134,126]:[132,132,123]):base;
    if(kind==='shawSquares'){
      if(row<2||col<2)c0=[171,187,157];
      if(row===10&&col===10)c0=[134,149,127];
    }
    const jointWidth=banded?1.11:dark?.67:.85;
    const variation=(r()-.5)*(dark?6:10);
    const tint=v=>'rgb('+c0.map(ch=>Math.round(ch+v+variation)).join(',')+')';
    const a=c.createLinearGradient(x,y,x+pitch*.44,y+pitch);
    a.addColorStop(0,tint(r()*3));a.addColorStop(1,tint(-r()*4));
    c.fillStyle=a;
    c.fillRect(x+jointWidth,y+jointWidth,pitch-jointWidth,pitch-jointWidth);
    c.fillStyle='rgba(247,239,224,.16)';
    c.fillRect(x+jointWidth,y+jointWidth,pitch-jointWidth,.67);
    c.fillRect(x+jointWidth,y+jointWidth,.57,pitch-jointWidth);
    if(kind==='terrazzo'){
      // A mix of limestone, slate and glass in a warm cement matrix. Keep
      // the aggregate inside the cut tile edge and the grout continuous.
      const aggregate=['#fcf8e7a3','#fffdf698','#928a796b','#604f424e','#8672626c','#48546167'];
      for(let k=0;k<380;k++){
        const u=x+4+r()*(pitch-8),v=y+4+r()*(pitch-8);
        const size=.44+Math.pow(r(),3)*2.46;
        c.fillStyle=aggregate[Math.floor(r()*aggregate.length)];
        if(size<1.08){c.fillRect(u,v,size,size*1.32);continue}
        c.beginPath();c.moveTo(u-size,v+size*.26);
        c.lineTo(u-size*r(),v-size);c.lineTo(u+size,v-size*r());
        c.lineTo(u+size*r(),v+size*.74);c.closePath();c.fill();
      }
      c.fillStyle='#63544228';
      c.fillRect(x+pitch-1,y+1,1,pitch-1);
      c.fillRect(x+1,y+pitch-1,pitch-1,1);
    }
    // Fine mineral chips, with no stamped scratches or repeated stains.
    for(let k=0;k<(dark?95:51);k++){
      c.fillStyle=r()>.57?'rgba(252,243,230,.155)':'rgba(43,38,29,.099)';
      c.fillRect(x+r()*pitch,y+r()*pitch,.55+r()*1.31,.66+r()*1.31);
    }
  }
  speckle(c,w,h,r,kind==='terrazzo'?11:dark?6:4);
}
function carpet(c,w,h,r){
  c.fillStyle='#b8b5ac';c.fillRect(0,0,w,h);
  for(let j=0;j<h*6;j++){
    const x=r()*w,y=r()*h;
    c.fillStyle=['#70675b2e','#76726920','#6875823e','#dcdab92d','#5b6c8537'][j%5];
    const size=6+r()*55;
    c.fillRect(x,y,size,.7+r()*.85);
    if(x+size>w)c.fillRect(x-w,y,size,1.7);
  }
  speckle(c,w,h,r,10);
}
// Rift-cut veneer runs with the long edge of a door. Colour is tinted
// with the joinery, so the same pore pattern works on light oak and teak.
export function veneer(paint,r){
  return paint(768,512,(c,w,h)=>{
    c.fillStyle='#e9d7b9';c.fillRect(0,0,w,h);
    for(let i=0;i<1380;i++){
      const pos=r()*h,amount=1+r()*5;
      c.strokeStyle=r()>.62?'rgba(93,43,12,.061)':'rgba(255,253,221,.095)';
      c.lineWidth=.35+r()*1.1;
      c.beginPath();c.moveTo(0,pos);
      for(let k=1;k<=32;k++){
        const angle=k*Math.PI/16;
        c.lineTo(w*k/32,pos+amount*Math.sin(angle)*Math.cos(angle*2+pos*.05));
      }
      c.stroke();
    }
    for(let i=0;i<7;i++){
      const y=(i+.05)*h/7;
      c.fillStyle='rgba(146,83,38,.107)';c.fillRect(0,y,w,.92);
    }
    speckle(c,w,h,r,3.9);
  },true);
}
// Six half-metre tile courses. In the small rooms on 1/F adjacent
// squares turn through 90°. The narrow blocks upstairs run in one
// direction, with muted changes of dye across the pile.
function studyCarpet(c,w,h,r,turn){
  const pitch=w/6;
  c.fillStyle='#918b84';c.fillRect(0,0,w,h);
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    c.save();c.translate((i+.5)*pitch,(j+.5)*pitch);
    if(turn&&(i+j)%2)c.rotate(Math.PI/2);
    c.translate(-pitch/2,-pitch/2);
    const tone=147+r()*18;
    for(let row=0;row<4;row++){
      const top=row*pitch/4;
      const stripe=tone+(r()-.55)*(turn?18:47);
      for(let y=top;y<top+pitch/4;y++){
        const v=Math.round(stripe+(r()-.5)*(turn?28:16));
        c.fillStyle='rgb('+(v+5)+','+v+','+(v-7)+')';c.fillRect(0,y,pitch,1);
        for(let k=0;k<(turn?3:6);k++){
          const x=r()*pitch;
          c.fillStyle=r()<.35?'#fff8eb39':'#1a171b29';
          c.fillRect(x,y,Math.min(pitch-x,3+r()*pitch*.24),1);
        }
      }
    }
    c.fillStyle='#1918181e';c.fillRect(0,0,pitch,1);
    c.restore();
  }
  speckle(c,w,h,r,11);
}
// Stagger the joints so the moving light breaks up along the boards,
// instead of catching the whole deck at the same incidence angle.
function stageBoards(c,w,h,r){
  const pitch=h/30;
  c.fillStyle='#665852';c.fillRect(0,0,w,h);
  for(let i=0;i<30;i++){
    const start=r()*w*.48,span=w*(.42+r()*.16),top=i*pitch;
    for(const [x,len] of [[start,span],[start+span,w-span]]){
      const tint=192+r()*41;
      for(const offset of [0,-w]){
        c.fillStyle='rgb('+tint+','+(tint-10)+','+(tint-17)+')';
        c.fillRect(x+offset+.63,top+.63,len-.7,pitch-.69);
        c.fillStyle='#fff4de63';c.fillRect(x+offset+.65,top+.65,len-.71,.85);
      }
    }
    for(let k=0;k<79;k++){
      const x=r()*w,y=top+1+r()*(pitch-2),len=13+r()*.21*w;
      c.fillStyle=k%2?'#562b122c':'#ffeacb42';
      c.fillRect(x,y,len,.32+r()*1.18);
      if(x+len>w)c.fillRect(x-w,y,len,.88);
    }
  }
  speckle(c,w,h,r,12);
}

// Pale cement squares with a blue rosette and four shared corner petals.
// Keep the pigment on the face of each tile and the joints free of print.
function gourmetTile(c,w,r){
  const pitch=w/8;
  c.fillStyle='#968f7e';c.fillRect(0,0,w,w);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
    c.save();c.translate((i+.5)*pitch,(j+.5)*pitch);c.scale(pitch/100,pitch/100);
    c.beginPath();c.rect(-49.2,-49.2,98.4,98.4);c.clip();
    const paper='#f2e8d4',ink=r()<.5?'#5d7286':'#536e88';
    c.fillStyle=paper;c.fillRect(-50,-50,100,100);
    c.fillStyle=ink;
    for(let k=0;k<4;k++){
      c.rotate(Math.PI/2);
      c.beginPath();c.moveTo(-50,-50);c.lineTo(-19,-50);
      c.quadraticCurveTo(-42,-37,-50,-19);c.fill();
      c.beginPath();c.moveTo(0,-7);
      c.bezierCurveTo(-44,-12,-20,-37,0,-32);
      c.bezierCurveTo(20,-37,44,-12,0,-7);c.fill();
      c.fillRect(-3.2,-45,6.4,6);
    }
    c.beginPath();c.arc(0,0,16.5,0,2*Math.PI);c.fillStyle=paper;c.fill();
    c.lineWidth=2.7;c.strokeStyle=ink;c.stroke();
    c.fillStyle=ink;c.beginPath();c.arc(0,0,5.2,0,2*Math.PI);c.fill();
    c.globalAlpha=.021+.049*r();c.fillStyle='#453826';c.fillRect(-50,-50,100,100);
    c.restore();
  }
  speckle(c,w,w,r,12);
}

// MC_TCN_01, the red court with a scattering of dark-fired pavers.
// The long axis runs from the stairs towards the planter.
function tangBrick(c,w,r){
  const unit=w/32;
  c.fillStyle='#765042';c.fillRect(0,0,w,w);
  for(let i=0;i<32;i++){
    const off=i%2;
    for(let j=-off;j<32;j+=2){
      const k=r(),rgb=k<.036?[100,78,66]:k<.052?[122,79,62]:k<.12?[182,108,79]:[183,98,72];
      const v=r()*32-16;
      const tint=t=>'rgb('+rgb.map(a=>Math.round(a+v+t)).join(',')+')';
      const x=i*unit+1;
      // Wrap the split pavers identically along the repeat edge.
      for(const row of j===-1?[-1,31]:[j]){
        const y=row*unit+1,width=unit-1.3,height=2*unit-1.3;
        c.fillStyle=tint(-19);c.fillRect(x,y,width,height);
        c.fillStyle=tint(18);c.fillRect(x,y,width-.9,height-1);
        c.fillStyle=tint(0);c.fillRect(x+.85,y+.92,width-1.87,height-1.85);
      }
    }
  }
  speckle(c,w,w,r,18);
}

export function surfaceMap(kind,paint,r){
  const n=kind==='carpet'?512:768;
  return paint(n,n,(c,w,h)=>{
    if(kind==='gourmetTile')return gourmetTile(c,w,r);
    if(kind==='tangBrick')return tangBrick(c,w,r);
    if(kind==='liftPanel'){
      // Broad satin panels on the two photographed tower landings.
      // Stagger-free joints carry across the piers and over each lintel.
      c.fillStyle='#59362c';c.fillRect(0,0,w,h);
      const dx=w/3,dy=h/8;
      for(let y=0;y<h;y+=dy)for(let x=0;x<w;x+=dx){
        const change=Math.floor(8*r());
        c.fillStyle='rgb('+(163+change)+','+(104+change)+','+(84+change)+')';
        c.fillRect(x+1,y+1,dx-1.5,dy-1.5);
        c.fillStyle='#f4d8ae39';c.fillRect(x+1,y+1,dx-2,1);
        for(let i=0;i<128;i++){
          c.fillStyle=i%2?'#44282012':'#fee8ca12';
          c.fillRect(x+1+r()*.61*dx,y+1+r()*(dy-2),r()*.36*dx,.66);
        }
      }
      speckle(c,w,h,r,6);return;
    }
    if(kind==='stageWood')return stageBoards(c,w,h,r);
    if(kind==='quarry'||kind==='hakingTile'||kind==='hakingHall')return quarry(c,w,h,r,kind);
    if(kind==='fibre')return fibre(c,w,h,r);
    if(kind==='glassBlock'){
      c.fillStyle='#dcd9cc';c.fillRect(0,0,w,h);
      const pitch=w/8;
      for(let y=0;y<h;y+=pitch)for(let x=0;x<w;x+=pitch){
        const g=c.createLinearGradient(x,y,x+pitch,y+pitch);
        g.addColorStop(0,'#e5eeee');g.addColorStop(.16,'#84969a');
        g.addColorStop(.47,'#b6c0bb');g.addColorStop(.88,'#778789');g.addColorStop(1,'#ebf1eb');
        c.fillStyle=g;c.fillRect(x+2,y+2,pitch-4,pitch-4);
        c.lineWidth=3;
        for(let j=0;j<9;j++){
          c.strokeStyle=j%2?'#ffffff38':'#3948512a';c.beginPath();
          const u=x+9+9*j;
          c.moveTo(u,y+6);
          c.bezierCurveTo(u+16*r()-8,y+26,u+20*r()-10,y+61,u,y+pitch-6);c.stroke();
        }
        c.strokeStyle='#ecf4f198';c.strokeRect(x+7,y+7,pitch-14,pitch-14);
      }
      speckle(c,w,h,r,7);
      return;
    }
    if(kind==='plaster'||kind==='labPaint'){
      c.fillStyle=kind==='plaster'?'#f6f3ed':'#f9f9f6';c.fillRect(0,0,w,h);
      speckle(c,w,h,r,kind==='plaster'?11:4);
      return;
    }
    if(kind==='carpet')return carpet(c,w,h,r);
    if(kind==='quarters'||kind==='planks')return studyCarpet(c,w,h,r,kind==='quarters');
    if(kind==='loopPile'){
      // The brown carpet in Study Room 12 has rows of alternating loops.
      c.fillStyle='#968f82';c.fillRect(0,0,w,h);
      for(let y=0;y<h;y+=12){
        for(let x=0;x<w;x+=8){
          const n=Math.floor(170+45*r()+21*Math.cos(x*Math.PI/8));
          c.fillStyle='rgb('+n+','+n+','+(n-4)+')';
          c.fillRect(x+1,y,6,10);
          c.fillStyle='#fffaed8c';c.fillRect(x+1,y+2,5,2);
          c.fillStyle='#17130f31';c.fillRect(x+3,y+7,5,4);
        }
      }
      speckle(c,w,h,r,18);
      return;
    }
    if(kind==='stripe'){
      // Low-pile carpet tiles. Offset and vary the fleck in each tile.
      const size=w/5;
      for(let j=0;j<5;j++)for(let i=0;i<5;i++){
        const offset=5*r(),drift=r()*8-4;
        for(let y=0;y<size;y++){
          const base=172+drift+8*Math.sin(y*.064+offset)+r()*19;
          c.fillStyle='rgb('+base+','+(base-1)+','+(base+1)+')';
          c.fillRect(i*size,j*size+y,size+1,1.8);
          for(let k=0;k<4;k++){
            c.fillStyle=r()<.4?'#40383736':'#f4efd739';
            c.fillRect((i+r()*.86)*size,j*size+y,4+r()*size*.13,1);
          }
        }
      }
      speckle(c,w,h,r,13);
      return;
    }
    if(kind==='flutes'){
      const step=w/60;
      c.fillStyle='#373937';c.fillRect(0,0,w,h);
      for(let i=0;i<60;i++){
        const x=i*step;
        c.fillStyle=i%4?'#7f8179':'#7a7c73';c.fillRect(x+step*.21,0,step*.79,h);
        c.fillStyle='#acae9f';c.fillRect(x+step*.23,0,.91,h);
      }
      return;
    }
    if(kind==='vinyl'){
      c.fillStyle='#f3ede1';c.fillRect(0,0,w,h);
      for(let i=0;i<41700;i++){
        c.fillStyle=i%3?'#a1805b34':'#fffafa93';
        c.fillRect(r()*w,r()*h,(.0009+r()*.0026)*w,(.001+r()*.0022)*h);
      }
      speckle(c,w,h,r,14);
      return;
    }
    if(kind==='pearl'){
      c.fillStyle='#a8a596';c.fillRect(0,0,w,h);
      for(let y=0;y<h;y+=48)for(let x=0;x<w;x+=16){
        const v=218+r()*16;
        c.fillStyle='rgb('+v+','+(v-3)+','+(v-13)+')';
        c.fillRect(x+1.13,y+1.14,14.87,46.86);
        c.fillStyle='#ffffff72';c.fillRect(x+1.1,y+1.2,.85,46.5);
      }
      return;
    }
    stoneware(c,w,h,kind,r);
  },true);
}

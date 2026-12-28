// Fixed landmarks used to orient a walker away from the room numbers.
import {add,along} from './batch.js';
import {arc,place,frontage,rounded,panel,pane,print,spot,text,white,ink,metal} from './commonsParts.js';

const steel=0xafb5b8;
export function frame({b,group,above,roof},p,n,index=0){
  b.box(p,1.633,1.052,.731,.069,0x4b3931,'veneer',n);
  b.box(add(p,n,.042),1.635,1.011,.698,.015,white,'solid',n);
  const art=add(p,n,.053);
  // Original small skyline studies stand in for the photographs. Do
  // not reproduce either a photo or the historic display captions.
  print(group,art,n,1.637,.882,.529,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,index===1?'#abadb2':'#9eb1bb');sky.addColorStop(1,'#f4e8ce');
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    for(let j=0;j<3;j++){
      g.fillStyle=['#b5b7ac','#87898a','#425c60'][j];
      g.beginPath();g.moveTo(0,h);
      for(let i=0;i<=20;i++){
        const y=.43+j*.141+Math.cos(i*.349+j+index)*.089+Math.sin(i*2.424+j*23)*.043;
        g.lineTo(i*w/20,y*h);
      }
      g.lineTo(w,h);g.fill();
    }
    g.fillStyle='#a69c8c';
    for(let i=0;i<31;i++){
      const ht=(.113+.23*Math.abs(Math.sin(13*i+index*27)))*h;
      g.fillRect(i*w/31,.82*h-ht,w/37,ht);
    }
    g.fillStyle='#dcceb7';g.fillRect(0,h*.788,w,h*.212);
    g.fillStyle='#708584';
    for(let i=0;i<36;i++)g.fillRect(w*(.5+.44*Math.sin(i*1.327)),h*(.819+i*.004),w*.073,1);
  });
  spot(above,add(p,n,.465),roof-.027);
}

// The documentary views show glazed doors, card readers and indicators.
// The gates have no walk targets. Their current entry rules are unknown.
function portal(ctx,obj){
  const {b,above,group,roof}=ctx;
  const {n,c,width:w,depth:d}=frontage(obj);
  const back=-d/2+.041;
  const zone=obj.zone;
  const crossing=zone==='C'||zone==='L',end=zone==='D'||zone==='M';
  const span=Math.min(2.821,w-.169),side=(w-span)*.5;
  const at=(u,v)=>place(c,n,u,v);
  for(const s of [-1,1]){
    const edge=at(s*(span+side)/2,back+.077);
    const tone=s===-1&&end?(zone==='D'?0x459577:0xb5574e):white;
    b.box(edge,1.283,side,2.571,.153,tone,'solid',n);
    b.box(add(edge,n,.082),.063,side,.121,.029,0x8f908b,'metal',n);
    b.box(at(s*span/2,back+.117),1.177,.077,2.356,.204,metal,'brushed',n);
  }
  above.box(at(0,back+.076),(2.542+roof)/2,w,roof-2.54,.154,white,'solid',n);
  b.box(at(0,back+.087),2.452,span,.322,.174,white,'solid',n);
  const glass=back+.039;
  pane(b,at(-span/2,glass),at(span/2,glass),.051,2.34);
  for(const j of [-.315,0,.315]){
    b.box(at(span*j,glass),1.184,.043,2.29,.065,steel,'metal',n);
    if(!j)for(const s of [-1,1])b.box(at(.096*s,glass+.076),1.124,.026,.663,.025,steel,'metal',n);
  }
  for(const y of [.049,2.29])b.box(at(0,glass),y,span,.056,.107,steel,'metal',n);
  const run=d-.236;
  for(const j of [-1,0,1]){
    const x=j*(span/2-.213)-(!j?.103:0);
    const p=at(x,.066);
    panel(b,rounded(p,.178,run,.086,n,4),.013,.983,steel,'brushed');
    panel(b,rounded(p,.172,run-.003,.085,n,4),.982,1.018,0x404445,'metal');
    b.box(at(x,d/2-.194),1.024,.104,.017,.132,0x25262a,'glass',n);
    b.box(at(x,d/2-.154),1.036,.074,.007,.007,0xe4e8e2,'lamp',n);
    if(j===0)continue;
    const centre=(x-.103)*.5;
    pane(b,at(x,.088),at(-.103,.088),.182,.974,'glass');
    for(const y of [.211,.908])b.box(at(centre,.104),y,Math.abs(x+.103)-.136,.037,.026,steel,'metal',n);
    const q=at(centre,.134);
    b.box(q,.728,.206,.206,.013,0x233b39,'metal',n);
    print(group,add(q,n,.012),n,.73,.195,.195,(g,w,h)=>{
      g.fillStyle=j<0?'#bb3f36':'#357454';
      g.beginPath();g.arc(w/2,h/2,w*.47,0,2*Math.PI);g.fill();
      g.lineWidth=w*.078;g.strokeStyle='#fcfff9';g.lineCap='round';g.beginPath();
      if(j<0){
        g.moveTo(w*.335,h*.335);g.lineTo(w*.665,h*.665);
        g.moveTo(w*.665,h*.335);g.lineTo(w*.335,h*.665);
      }else{
        g.moveTo(w*.5,h*.72);g.lineTo(w*.5,h*.275);
        g.moveTo(w*.29,h*.49);g.lineTo(w*.5,h*.275);g.lineTo(w*.71,h*.49);
      }
      g.stroke();
    });
  }
  if(crossing||end||zone==='A'||zone==='J'){
    b.box(at(0,back+.219),2.535,.544,.553,.057,0x354165,'solid',n);
    text(group,at(0,back+.252),n,2.54,.412,.516,zone,'#f9f9f2');
  }
}

function screenWall({b,above,roof},obj){
  const {n,c,width}=frontage(obj);
  b.box(c,1.374,width,2.732,.327,white,'solid',n);
  above.box(c,(roof+2.71)/2,width,roof-2.71,.331,white,'solid',n);
  const p=add(c,n,.162);
  b.box(p,1.477,4.463,1.936,.078,ink,'solid',n);
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const q=place(p,n,(i-1.5)*1.093,.051);
    b.box(q,1.474+(j-1)*.621,1.082,.611,.013,0x272b34,'enamel',n);
    b.box(along(q,n,.487),1.182+(j-1)*.621,.011,.006,.022,0x99453c,'lamp',n);
  }
}

function pier({b,above,roof},obj){
  const {n,c,width,depth}=frontage(obj);
  b.box(c,1.287,width,2.571,depth,white,'solid',n);
  b.box(c,.069,width+.012,.133,depth+.013,metal,'metal',n);
  above.box(c,(roof+2.568)/2,width,roof-2.568,depth,white,'solid',n);
}

function posters(ctx,obj){
  const {b,above,roof}=ctx,{n,c,width,depth}=frontage(obj);
  const wall=rounded(c,width-.226,depth-.226,Math.min(depth/2-.163,.753),n);
  panel(b,wall,.011,2.609,0xd6a872,'veneer');
  panel(above,wall,2.608,roof,0xd6a872,'veneer');
  for(const y of [.486,.962,1.412,1.855,2.315])b.box(add(c,n,depth/2-.112),y,width-1.72,.008,.005,0x855937,'solid',n);
  for(let j=-1;j<=1;j++)frame(ctx,place(c,n,2.105*j,depth/2-.079),n,j+1);
}

function exhibition(ctx,obj){
  const {b,above,roof}=ctx,{n,c,width,depth}=frontage(obj);
  // Movable gallery boards and a circular ceiling over the west corner.
  const ceiling=arc(c,width*.482,0,Math.PI*2,40).slice(1);
  panel(above,ceiling,roof-.204,roof-.019,0xddd9cb);
  for(const yaw of [0,1.257,2.514,3.771,5.028]){
    const v=[Math.sin(yaw),Math.cos(yaw)],q=add(c,v,1.692);
    for(const s of [-1,1])b.box(along(q,v,s*.576),.048,.049,.053,.558,metal,'metal',v);
    b.box(q,1.142,1.278,2.176,.059,0xf0e2c2,'solid',v);
    frame(ctx,add(q,v,.067),v,Math.round(yaw));
  }
  for(let i=-3;i<=3;i++){
    const p=place(c,n,i*.773,-depth/2+.144);
    b.box(p,.482,.697,.958,.238,[0xc65133,0x558887,0xb19041,0xedc497][(i+3)%4],'solid',n);
  }
}
export function landmark(ctx,obj){
  switch(obj.kind){
    case 'returnWall':{
      const {c,n,width,depth}=frontage(obj);
      ctx.b.box(c,1.263,width,2.519,depth,obj.tone,'solid',n);
      ctx.above.box(c,(ctx.roof+2.521)/2,width,ctx.roof-2.515,depth,obj.tone,'solid',n);
      ctx.b.box(c,.065,width,.119,depth+.02,white,'solid',n);
      break;
    }
    case 'recycling':{
      const {c,n}=frontage(obj);
      for(const [i,col] of [0x34537b,0x2a7760,0x38685b,0xb39248].entries()){
        const p=along(c,n,(i-1.5)*.617);
        panel(ctx.b,rounded(p,.54,.521,.058,n),.078,.788,col);
        panel(ctx.b,rounded(p,.578,.574,.063,n),.781,.836,0x4e8367);
        panel(ctx.b,rounded(p,.272,.247,.113,n),.835,.847,ink);
        for(const u of [-1,1])ctx.b.post(along(p,n,.192*u),.048,.082,.052,ink);
      }
      break;
    }
    case 'portal':portal(ctx,obj);break;
    case 'pier':pier(ctx,obj);break;
    case 'videoWall':screenWall(ctx,obj);break;
    case 'posterWall':posters(ctx,obj);break;
    case 'exhibition':exhibition(ctx,obj);break;
    default:return false;
  }
  return true;
}

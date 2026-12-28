import {rearHeight,galleryRise} from '../precinct/mainBuilding.js';
import {foyerHeight} from '../precinct/libraryExtension.js';
import {chow,chowHeight,lowerChow} from './chow.js';
import {physicsHeight,physicsFoyer} from './physics.js';
import {curveLobby} from './leung.js';
import {learning} from './lounge.js';
import {frontage} from './frontages.js';
import {architecture,biology} from './department.js';
import {add,edges,bounds} from './batch.js';
import {sign,downlight} from './fixtures.js';
const steel=0x9d9f99;
export function floorHeight(plan,[x,z]){
  if(plan.id==='LE_LG1')return foyerHeight(plan.gridOrigin[0]-x,plan.gridOrigin[1]+z);
  if(plan.id==='MB_1')return rearHeight(plan.gridOrigin[0]-x,plan.gridOrigin[1]+z);
  if(plan.theme==='cba')return chowHeight(plan,x,z);
  if(plan.theme==='science')return physicsHeight(plan,x,z);
  return 0;
}
export function pathWithHeight(plan,path){
  const result=[];
  const raised=plan.id==='MB_1'||plan.id==='LE_LG1';
  const append=p=>{
    const y=floorHeight(plan,p);
    const onStairs=plan.id==='MB_1'&&y>0&&y<galleryRise;
    const clearance=onStairs||plan.theme==='science' ? .194 : (plan.theme==='cba'||plan.id==='LE_LG1'&&y>0) ? .12 : .052;
    result.push([p[0],y+clearance,p[1]]);
  };
  append(path[0]);
  edges(path,(a,z,len,dir)=>{
    const n=plan.theme==='cba'||raised?Math.ceil(len/.085):plan.theme==='science'?Math.ceil(len/.141):1;
    for(let j=1;j<=n;j++)append(add(a,dir,len*j/n));
  },false);
  return result;
}
function digit(group,at,n,y,s,txt,c1,c2){
  sign(group,at,n,y,s,s*1.36,(c,W,H)=>{
    const sheen=c.createLinearGradient(W*.5,0,W*.5,H);
    sheen.addColorStop(0,c1);sheen.addColorStop(.49,c2);sheen.addColorStop(.77,c1);sheen.addColorStop(1,c2);
    c.fillStyle=sheen;c.shadowColor='#08050365';c.shadowOffsetY=6;c.shadowOffsetX=5;c.shadowBlur=4;
    c.font='800 '+H*.88+'px Arial';c.textAlign='center';c.textBaseline='middle';
    c.fillText(txt,W*.5,H*.54,W*.891);
  },.755);
}
function mengWah(b,above,group){
  const f=[1,0];
  digit(group,[-2.858,.983],f,1.784,.488,'3','#b6c0c1','#444740');
  b.box([-2.852,1.055],1.11,.252,.49,.103,0x434c50,'metal',f);
  b.box([-2.821,.759],1.083,.274,.123,.11,0x656d6c,'metal',f);
  b.box([-2.881,-1.266],1.467,2.825,1.855,.125,0xcf9c66,'oak',f);
  sign(group,[-2.81,-1.266],f,1.467,2.741,1.772,(c,w,h)=>{
    c.fillStyle='#eff1de';c.fillRect(0,0,w,h);
    c.fillStyle='#3b7859';c.fillRect(0,0,w,h*.083);
    c.font='bold '+h*.042+'px sans-serif';c.fillStyle='white';
    c.fillText('THE UNIVERSITY OF HONG KONG',.033*w,.056*h);
    for(let i=0;i<5;i++)for(let j=0;j<2;j++){
      const x=(.029+.19*i)*w,y=(.112+.443*j)*h;
      c.fillStyle=['#efeccf','#f9fbfb','#d6dab9','#e7eae5','#e7cacb'][i];c.fillRect(x,y,w*.172,h*.425);
      c.fillStyle=['#74888d','#d27152','#236685','#e9b441'][(i+j)%4];c.fillRect(x+w*.009,y+h*.014,w*.152,h*.095);
      c.fillStyle='#65645d';
      for(let k=0;k<9;k++)c.fillRect(x+.017*w,y+(.144+k*.025)*h,w*(k%3?.121:.138),h*.008);
    }
  },1.54);
  for(let i=0;i<10;i++)for(let j=0;j<12;j++){
    const p=[-2.88+i*.214,-2.962];
    b.box(p,.116+j*.221,.208,.213,.1,(i+j)%3?0xb7c6c4:0xe1e5de,'glass');
    b.box([p[0],p[1]+.054],.12+j*.221,.182,.186,.03,(i*j)%3?0xc3d3d4:0x8a9fa3,'glass');
  }
  for(const x of [-.411,1.734]){
    b.box([x,-2.929],1.206,.771,2.417,.079,0xf1f0ec);
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){
      b.box([x+(j-.5)*.319,-2.876],.433+i*.741,.234,.587,.03,0x96a4a6,'glass');
    }
  }
  above.box([.447,-3.15],3.15,6,1.119,.203,0xeeeee5);
}
function study(b,above,group,top,plan){
  b.plate(plan.outline,.01,0x7085a0);
  for(let j=0;j<6;j++)b.box([0,4.68-j*1.779],.013,11.4,.003,.278,j%2?0x59738d:0x6183a4);
  const c=[-1.53,-1.56];
  for(let i=0;i<22;i++){
    const v=(i+.5)*Math.PI/22,face=[Math.sin(v),Math.cos(v)];
    const p=add(c,face,2.543);
    b.box(p,.462,.411,.913,.641,0xf2eadb,'solid',face);
    b.box(p,.945,.458,.096,.917,0xfffef4,'solid',face);
    if(i%2===0){
      const seat=add(p,face,.811);
      b.post(seat,.042,.064,.422,0xc0c1bd,'metal');
      b.post(seat,.349,.645,.077,steel,'metal');
      b.post(seat,.659,.078,.424,0xbd883e,'oak');
      b.box(add(seat,face,.215),.742,.343,.211,.08,0xd79b43,'oak',face);
      downlight(top,above,p,3.31);
    }
    above.box(p,3.49,.516,.337,1.121,0xf8f2e8,'solid',face);
  }
  for(let i=0;i<3;i++){
    const z=-2.17+i*1.29;
    b.box([-3.95,z],.474,3.058,.918,.613,0xe8e0d1);
    b.box([-3.95,z],.957,3.318,.09,.881,0xfffef1);
  }
}
function liftLabels(b,above,group,plan){
  for(const bank of plan.blocks.filter(o=>o.kind==='lift')){
    const {x0,x1,y0,y1}=bounds(bank.outline);
    const x=bank.face==='w'?x0-.181:x1+.181;
    const f=[bank.face==='w'?-1:1,0];
    for(const z of [y0+(y1-y0)/3,y1-(y1-y0)/3]){
      digit(group,[x,z],f,1.823,.523,plan.key,'#fff9ef','#e6e8e3');
      b.box([x-f[0]*.021,z],1.814,.731,.681,.022,0x225449,'metal',f);
    }
  }
}
export function landmarks(b,above,group,top,plan){
  switch(plan.theme){
    case 'cbc':lowerChow(b,above);break;
    case 'cba':chow(b,above,group,plan);break;
    case 'learning':learning(b,above,group,plan);break;
    case 'frontage':frontage(b,above,group,plan);break;
    case 'biology':biology(b,above,group,plan);break;
    case 'crit':architecture(b,above,group);break;
    case 'science':physicsFoyer(b,above,plan);break;
    case 'mwt1':lowerMengWah(b,above,group);break;
    case 'mw3':mengWah(b,above,group);break;
    case 'oval':study(b,above,group,top,plan);break;
    case 'kk':
      if(plan.rooms.some(r=>r.layout==='curve'))curveLobby(b,above,group,plan);
      else liftLabels(b,above,group,plan);
      break;
  }
}

// Meng Wah LG1. Only the doorway seen in the background is represented,
// without a room label. The reference stops in the public lobby.
function lowerMengWah(b,above,group){
  const rail=0xe45223;
  // The source photo faces the far exit. The student-reported turn is
  // beside the camera on the left. Only show the beginning of the flight.
  // The route stops on the flat, before these illustrative steps.
  for(let i=0;i<6;i++){
    const x=-2.09-i*.301,h=(i+1)*.161;
    b.box([x,6.565],h/2,.302,h,1.843,0xbbaea4,'mosaic');
    b.box([x+.122,6.565],h+.004,.038,.01,1.819,0x534c48);
  }
  for(const edge of [5.67,7.448]){
    for(const i of [0,3,5])b.post([-2.09-i*.301,edge],(i+1)*.161+.426,.854,.045,rail,'metal');
    for(const h of [.61,.88])b.pipe([-1.931,h+.076,edge],[-3.776,h+1.064,edge],.062,rail,'metal');
  }
  const z=-3.439;
  b.box([2.395,z],1.3,1.953,2.6,.046,0x433f3d);
  for(const s of [-1,1]){
    b.box([2.395+s*.46,z+.039],1.241,.895,2.48,.068,0x291f21,'metal');
    const cx=2.395+s*.31;
    b.box([cx,z+.085],1.207,.146,1.831,.029,0x4f5756,'glass');
    sign(group,[cx,z+.109],[0,1],1.226,.18,.18,(c,w,h)=>{
      c.fillStyle='#b5b8b5';c.beginPath();c.arc(w/2,h/2,w*.49,0,6.29);c.fill();
      c.fillStyle='#656864';c.fillRect(.056*w,.433*h,.896*w,.136*h);
    },1);
    b.box([2.395+s*.108,z+.101],1.228,.037,.298,.081,0xcfcdc2,'metal');
  }
  b.box([1.138,z+.074],2.016,.458,.458,.024,0x173b7e);
  sign(group,[1.138,z+.097],[0,1],2.016,.45,.45,(c,w,h)=>{
    c.fillStyle='#154183';c.fillRect(0,0,w,h);
    c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';
    c.font='bold 96px Arial';c.fillText('↑',w*.271,h*.198);c.fillText('P',w*.25,h*.751);
    c.font='500 39px Arial';c.fillText('WC',w*.739,h*.761);
    c.fillRect(w*.596,h*.177,w*.287,h*.084);
  },1);
  b.box([2.395,z+.044],2.649,.552,.196,.084,0xb2f7d8,'lamp');
  b.box([4.231,z+.021],1.554,.68,.869,.027,0x925739,'oak');
  b.box([4.231,z+.051],1.554,.533,.681,.028,0xfffee8);
  for(let i=0;i<22;i++){
    const t=i/22,height=.733+t*2.55,at=[-3.191,-2.993+i*.326];
    b.box(at,height/2,4.511,height,.332,0xb0a6a1);
    b.box([-.947,at[1]],height*.5,.241,height,.33,0x8b929d,'brick');
    if(i%3===0)b.post([-.865,at[1]],height+.371,.825,.062,rail,'metal');
  }
  for(let h of [.38,.573,.771])b.pipe([-.843,h+.843,-2.985],[-.843,h+3.252,4.09],.081,rail,'metal');
  b.box([-.727,.941],.511,.476,.092,6.96,0x855438,'oak');
  b.box([-.866,.883],.278,.113,.401,6.955,0x43392f);
  above.box([-2.243,.291],3.242,2.816,.667,7.839,0x78797d);
  for(let i=0;i<4;i++)downlight(group,above,[3.517,-1.701+2.322*i],3.574,null);
}

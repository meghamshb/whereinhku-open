// Visual studies based on public photographs, in plan-local coordinates.
// Masks live in the plan module and remain separate from decorative details.
import {add,edges,along,bounds} from './batch.js';
import {desk,seat} from './furniture.js';
import {sign} from './fixtures.js';

function cushions(b,outline){
  const colors=[0x106073,0x195f82,0x227ea1];
  for(let j=0;j<3;j++){
    const level=.103+j*.161;
    b.plate(outline,level+.082,colors[j]);
    edges(outline,(a,z,len,v)=>{
      const count=Math.ceil(len/.24);
      b.strip(a,z,level,.16,.041,colors[j]);
      for(let i=0;i<count;i++){
        const at=add(a,v,len*i/count);
        b.oval(at,level,.372,.174,.394,colors[j]);
      }
    });
  }
  const {c,w,d}=bounds(outline);
  for(let i=0;i<21;i++){
    const dir=i/20-.5;
    const p=[c[0]+dir*w*.78,c[1]+dir*dir*d*.95-dir*d*.22-d*.063];
    for(let j=0;j<2;j++)b.oval(p,.599+j*.18,.749,.244,.501,j?0x175c77:0x216686);
  }
}
function circle(b,r,p,y,width,height,col,key){
  for(let i=0;i<42;i++){
    const a=i*Math.PI/21,n=[Math.cos(a),Math.sin(a)];
    b.box(add(p,n,r),y,r*.153,height,width,col,key,n);
  }
}
export function learning(b,above,group,plan){
  const peach=0xffc09e;
  for(const block of plan.blocks){
    if(block.kind==='sofa')cushions(b,block.outline);
  }
  for(const pt of [[-5.35,1.99],[8.66,5.46],[-10.174,-5.89]]){
    b.post(pt,1.34,2.68,1.272,0xe3ddd0);
    above.post(pt,3.159,1.018,1.272,0xe3ddd0);
    circle(above,2.139,pt,3.351,.29,.162,0xe0bea3);
    circle(above,2.139,pt,3.258,.195,.052,0xffdfbd,'lamp');
  }
  for(const [p,w] of [[[-3.65,2.791],.69],[[-.374,2.729],1.17],[[2.13,2.873],.718]]){
    b.post(p,.363,.697,.07,0x656360,'metal');
    b.post(p,.754,.059,w,0xf8eee5);
    b.post(p,.035,.06,.491,0xa2a6a5,'metal');
  }
  for(const [x,z] of [[-9.26,3.428],[-8.79,-4.622],[3.116,6.587],[-3.526,6.621]]){
    const n=[0,1];
    desk(b,[x,z],n,1.36,.817,true,0xefede4);
    for(const side of [-1,1])seat(b,[x,z+.78*side],[0,side],0,0xb5b9b9,false);
    above.oval([x,z],2.493,.447,.447,.447,0xfffaed,'lamp');
    above.post([x,z],3.044,1.271,.017,0xc8c4b9,'metal');
  }
  // Two visible meeting bays. The public interior views do not number them.
  b.box([2.84,-7.905],1.367,16.293,2.732,.187,peach);
  b.box([2.84,-5.436],.014,16.259,.028,5.057,0xf5b794);
  for(const x of [-5.178,2.827,10.85]){
    b.box([x,-5.408],1.371,.234,2.742,5.101,peach);
    above.box([x,-5.408],3.157,.242,.844,5.128,peach);
  }
  for(const x of [-1.244,6.887]){
    const p=[x,-5.336];
    desk(b,p,[0,1],4.817,1.506,true,0xf5e7db);
    for(const side of [-1,1])for(let i=-2;i<=2;i++){
      seat(b,[x+i*.84,-5.332+side*1.129],[0,side],0,0xbcb4b0,false);
    }
    b.box([x,-7.811],1.71,2.37,1.352,.125,0x372f2e);
    b.box([x,-7.736],1.71,2.29,1.263,.039,0x273d3e,'glass');
  }
  for(let i=0;i<=12;i++){
    b.box([-5.162+i*1.336,-2.872],1.4,.026,2.8,.031,0xbfb9af,'metal');
    if(i<12)sign(group,[-4.494+i*1.336,-2.871],[0,1],1.405,1.327,2.771,(c,w,h)=>{
      c.fillStyle='rgba(255,205,177,.17)';c.fillRect(0,0,w,h);
      c.fillStyle='rgba(255,247,229,.52)';c.fillRect(0,h*.58,w,h*.022);
      c.beginPath();c.moveTo(.33*w,0);c.lineTo(.58*w,0);c.lineTo(w*.14,h);c.lineTo(0,h);c.closePath();c.fillStyle='rgba(255,255,250,.061)';c.fill();
    },.48).material.depthWrite=false;
  }
  b.box([2.831,-2.872],2.714,16.23,.095,.083,0xf3d6bc,'metal');
  above.box([2.831,-5.418],2.982,16.297,.376,5.186,0xe6c3a6,'metal');
  for(let i=0;i<36;i++)for(let j=0;j<10;j++)above.post([-4.887+i*.441,-7.672+j*.507],2.777,.068,.094,0xfff9da,'lamp');
  // Tall glazing and mullions along two sides of the reading lounge.
  for(const line of plan.lines)if(line.kind==='glazing')edges(line.points,(a,z,len,v)=>{
    b.strip(a,z,1.32,2.564,.051,0xc9dfe1,'window');
    above.strip(a,z,3.076,1.147,.188,0xadc1c1);
  },false);
}
export function lawTrim(b,a,z,len,normal){
  if(len<.5)return;
  const start=add(a,normal,.115),end=add(z,normal,.115);
  // Accent strip under the curved glazing in the faculty corridor photograph.
  b.strip(start,end,.046,.09,.054,0x543724,'oak');
  b.strip(add(start,normal,.227),add(end,normal,.227),.017,.029,.428,0x724b38,'oak');
  b.strip(start,end,2.573,.088,.043,0x643625,'oak');
  const panes=Math.ceil(len/1.255),v=[(end[0]-start[0])/len,(end[1]-start[1])/len];
  for(let j=0;j<panes;j++){
    const p=add(start,v,(j+.5)*len/panes);
    b.box(p,1.42,len/panes-.039,2.11,.047,0x83a6a5,'frost',normal);
    b.box(p,1.37,len/panes-.01,.063,.056,0xd6e4da,'metal',normal);
    b.box(add(p,v,-.5*len/panes),1.337,.053,2.42,.071,0x744336,'oak',normal);
  }
}

// Millwork and glazing shared by the Chi Wah cutaway and the street model.
// Positions are floor-local metres. n points out of a front, +u to its right.
import * as T from 'three';
import {add,along,edges,dist,bounds,unit,diff,paint} from './batch.js';
import {finish} from './finish.js';
import {sign} from './fixtures.js';
export const white=0xf7f4ea,grey=0xc8c7c1,metal=0xb6b8b4,ink=0x2f3031;
export const oak=0xe1ae75,ash=0xefce9b,blue=0x127ea0,ochre=0xdea716;
export const face={n:[0,-1],e:[1,0],s:[0,1],w:[-1,0]};
export const xyz=([x,z],y)=>[x,y,z];
export const place=(c,n,u=0,v=0)=>add(along(c,n,u),n,v);
export const arc=(p,r,a,b,count=16)=>Array.from({length:count+1},(_,i)=>{
  const t=a+(b-a)*i/count;
  return [p[0]+r*Math.cos(t),p[1]+r*Math.sin(t)];
});
export function rounded(c,w,d,r,n=face.s,steps=5){
  const points=[];
  for(let i=0;i<4;i++){
    const corner=[(i===1||i===2?-1:1)*(w/2-r),(i>=2?-1:1)*(d/2-r)];
    for(const [x,z] of arc(corner,r,i*Math.PI/2,(i+1)*Math.PI/2,steps))points.push(place(c,n,x,z));
  }
  return points;
}
// A single-sided sheet prevents the double reflections of a six-sided box.
// X coordinates are continuous along the arc, for timber and etched bands.
export function skin(b,line,base,top,tint,key='solid',closed=true){
  const g=b.group(key),c=new T.Color(tint);
  let u=0;
  edges(line,(a,z,len,[x,y])=>{
    const i=g.v.length/3;
    g.v.push(a[0],base,a[1],z[0],base,z[1],z[0],top,z[1],a[0],top,a[1]);
    for(let j=0;j<4;j++){
      g.n.push(y,0,-x);
      const shade=j<2?.87:1;
      g.c.push(c.r*shade,c.g*shade,c.b*shade);
    }
    g.uv.push(u,base,u+len,base,u+len,top,u,top);
    g.i.push(i,i+3,i+2,i,i+2,i+1);
    u+=len;
  },closed);
}
export function panel(b,line,base,top,tint,key='solid'){
  skin(b,line,base,top,tint,key);
  b.plate(line,top,tint,key);
  b.plate(line,base,tint,key);
}
export function pane(b,a,z,base,top,kind='pane'){
  skin(b,[a,z],base,top,kind==='frosted'?0xdee6e0:0xa6c7c9,kind,false);
}
export function glassGuard(b,line){
  skin(b,line,.124,1.108,0xa2c8c5,'glass',false);
  for(const [base,h] of [[.19,.365],[.591,.061],[.676,.04],[.734,.025]]){
    skin(b,line,base,base+h,0xdbebe6,'frosted',false);
  }
  edges(line,(a,z)=>{
    b.strip(a,z,.104,.208,.156,0xeae7dd);
    b.strip(a,z,1.119,.029,.046,metal,'metal');
  },false);
}
// Fall back to the drawn finish only when the district images are absent.
export function finishes(b,maps){
  for(const [key,fallback] of [['boards','oak'],['veneer','walnut']]){
    const data=maps?.get(key);
    const m=data?new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true}):b.material(fallback).clone();
    if(data){
      [m.map,m.normalMap,m.roughnessMap]=data;
      m.normalScale.set(.242,.242);m.roughness=key==='boards'?.72:.974;
    }
    m.name=key;finish(m,key);
    b.shared.set(key,m);
  }
  // Low-sheen writing surfaces keep the room visible as a soft highlight.
  // Room 22 has a row of spotlights washing the board in the ITS photograph.
  const board=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.31});
  board.name='enamel';finish(board,'enamel');
  b.shared.set('enamel',board);
  const pile=maps?.get('pile');
  if(pile)for(const key of ['carpet','stripe']){
    const m=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,
      map:pile[0],normalMap:pile[1],roughnessMap:pile[2],roughness:1});
    m.normalScale.set(.436,.436);
    m.name=key;
    m.userData.metreUV=true;
    finish(m,key);
    b.shared.set(key,m);
  }
  for(const [name,opacity,roughness] of [['glass',.138,.11],['atrium',.125,.089],['pane',.079,.085],['frosted',.643,.438],['etch',.7,.37]]){
    const m=new T.MeshStandardMaterial({side:T.DoubleSide,transparent:true,opacity,
      forceSinglePass:true,depthWrite:false,roughness,vertexColors:true});
    m.name=name==='etch'?'frosted':name;
    if(name==='etch'){
      m.map=paint(16,512,(ctx,w,h)=>{
        ctx.fillStyle='#e1ebe5';
        for(let y=0;y<h;y+=16)ctx.fillRect(0,y,w,8);
      },true);
      m.map.repeat.set(1,.601);
    }
    b.shared.set(name,m);
  }
}
export function boardLighting(b){
  const board=b.shared.get('enamel').clone();
  board.map=paint(1024,384,(ctx,w,h)=>{
    ctx.fillStyle='#c4bbb6';ctx.fillRect(0,0,w,h);
    for(let j=-2;j<=2;j++){
      const x=w*(.5+j*.212);
      ctx.save();ctx.translate(x,0);ctx.scale(1,2.53);
      const g=ctx.createRadialGradient(0,-23,3,0,15,148);
      g.addColorStop(0,'#fffdf5');g.addColorStop(.46,'#fff8ed99');g.addColorStop(1,'#fff6e700');
      ctx.fillStyle=g;ctx.fillRect(-166,0,332,h);ctx.restore();
    }
  });
  finish(board,'enamel');
  b.shared.set('litBoard',board);
}
export function print(group,p,n,h,w,d,draw){
  const label=sign(group,p,n,h,w,d,draw,w/d,true);
  label.userData.decoration=true;
  return label;
}
export function type(ctx,str,x,y,size,max,colour='#353737',weight=640,align='left'){
  ctx.font=weight+' '+size+'px Inter, "PingFang HK", Arial, sans-serif';
  ctx.fillStyle=colour;ctx.textAlign=align;ctx.textBaseline='middle';
  ctx.fillText(str,x,y,max);
}
export function text(group,p,n,h,w,d,value,colour,weight=550){
  return print(group,p,n,h,w,d,(ctx,W,H)=>type(ctx,value,W/2,H*.51,H*.79,W*.986,colour,weight,'center'));
}
export function frontage(r){
  const {c}=bounds(r.outline),normal=r.front||r.face||'s';
  const n=Array.isArray(normal)?normal:face[normal];
  // Rooms 18 and 19 are paired diagonally. Project the plan polygon on
  // its own axes so the glazing, seats and fascia share the same corners.
  let width=0,depth=0;
  for(const [x,y] of r.outline){
    const u=x-c[0],v=y-c[1];
    width=Math.max(width,2*Math.abs(u*n[1]-v*n[0]));
    depth=Math.max(depth,2*Math.abs(u*n[0]+v*n[1]));
  }
  return {c,n,width,depth,p:add(c,n,depth/2)};
}
export function jamb(b,a,z,h,step,glass=true){
  const dir=unit(diff(z,a)),len=dist(z,a);
  if(glass)pane(b,a,z,.089,h);
  const count=Math.max(1,Math.round(len/step));
  for(let i=0;i<count;i++){
    b.box(add(a,dir,i*len/count),h/2,.054,h,.092,grey,'metal',[-dir[1],dir[0]]);
  }
  b.strip(a,z,.052,.104,.098,metal,'metal');
  b.strip(a,z,h-.045,.09,.113,white);
}
export function stripLight(b,a,z,h,width=.082){
  b.strip(a,z,h+.02,.038,width+.046,0x6a655c,'metal');
  b.strip(a,z,h-.006,.023,width,0xffffff,'lamp');
}
export function spot(b,p,h){
  b.post(p,h,.023,.139,ink,'metal');
  b.post(p,h-.016,.015,.089,0xffffff,'lamp');
}
export function column(b,top,c,d,h){
  b.post(c,1.272,2.544,d,0xd4d4d2,'brushed');
  top.post(c,(h+2.544)/2,h-2.544,d,0xdadad7,'brushed');
  b.post(c,.067,.134,d+.015,metal,'metal');
  b.post(c,2.542,.019,d+.005,0x818481,'metal');
}

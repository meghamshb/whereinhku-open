import {Color,Group,CylinderGeometry,MeshBasicMaterial} from 'three';
import {Batch,add,along} from './batch.js';
import {FloorLighting} from './lighting.js';
import {sign} from './fixtures.js';
import {hubPlan,canVisitHub} from './cymHubPlan.js';

// CEDARS · CYMRoomG02_3 and _4. The plan gives the room and opening.
// The photographs give the two banks outside, high tables and room finishes.
const {w,d,depth,opening,centre}=hubPlan;
const brass=0xb4a99b,steel=0xb0b6b6,wood=0x804627,frame=0x542e21;
const cream=0xfff0dc,soot=0x292931,pink=0xe7b9ac;
function room(b,parent){
  b.box([0,d/2],-.062,w,.124,d,0xefca9d,'vinyl');
  b.box([0,(d+depth)/2],-.062,w,.124,depth-d,0xf1f2ec,'gridTile');
  b.box([0,depth/2],2.895,w,.15,depth,0xf5ece0,'fibre');
  for(const z of [-.058,depth+.058])b.box([0,z],1.41,w,2.82,.116,cream,'plaster');
  for(const x of [-1,1]){
    b.box([x*(w/2+.058),depth/2],1.41,.116,2.82,depth,cream,'plaster');
    b.box([x*(w/2-.015),depth/2],.064,.026,.128,depth,0x988276,'oak');
    const edge=centre+x*(opening/2+.043),span=w/2-x*edge;
    b.box([edge+x*span/2,d],1.41,span,2.82,.116,cream,'plaster');
    b.box([edge,d],1.082,.086,2.164,.175,steel,'brushed');
  }
  b.box([centre,d],2.492,opening+.172,.656,.116,cream,'plaster');
  b.box([centre,d],2.144,opening+.172,.078,.18,steel,'brushed');
  b.post([1.289,d+.259],1.41,2.82,.634,pink,'plaster');
  b.post([1.289,d+.259],.07,.14,.651,brass,'metal');
  b.box([centre,d+.092],2.471,1.62,.518,.057,0xe9e0cc);
  sign(parent,[centre,d+.123],[0,1],2.471,1.612,.502,(c,W,H)=>{
    c.fillStyle='#eee9d7';c.fillRect(0,0,W,H);
    c.fillStyle='#212532';c.textAlign='center';
    c.font='700 35px Arial';c.fillText('V e n d i n g  H u b',W/2,51,W*.91);
    const colours=['#266679','#bb4338','#eba642','#81b9be','#51816e'];
    for(let i=0;i<22;i++){
      const x=10+i*(W-18)/21,h=14+(i*17)%23;
      c.fillStyle=colours[i%5];c.fillRect(x-6,H-h,12,h);
      if(i%3)c.fillRect(x-3,H-h-7,6,9);
      c.fillStyle='#fff8dd';c.fillRect(x-5,H-h*.76,10,6);
    }
  },3.2);
  // The dark tactile strip ends at a square alert panel before the door.
  for(let j=0;d+.962+j*.367+.182<depth;j++){
    const z=d+.962+j*.367;
    b.box([centre,z],.004,.364,.008,.363,0x746967,'metal');
    if(j===0)for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++)
      b.post([centre+.066*u,z+.066*v],.01,.009,.028,0xb7aaa2,'metal');
    else for(let i=-2;i<=2;i++)b.box([centre+i*.065,z],.011,.021,.011,.288,0xb6a99f,'metal');
  }
  for(const x of [-1.524,1.207])for(const z of [1.197,3.586,5.975,7.171]){
    b.box([x,z],2.784,1.211,.071,.597,brass,'metal');
    b.box([x,z],2.742,1.171,.012,.541,0xfff3d5,'lamp');
    for(let i=-5;i<=5;i++)b.box([x+i*.102,z],2.727,.011,.033,.539,steel,'metal');
    b.box([x,z],2.724,1.177,.035,.025,steel,'metal');
  }
  for(const z of [2.402,6.536]){
    b.box([0,z],2.804,.589,.028,.589,0x534e48);
    for(let j=-3;j<=3;j++)b.box([j*.071,z],2.779,.047,.037,.557,0xb1a594,'metal');
  }
  // CYMRoomG02_4 shows one dropped section over the approach. Above
  // the lettering the ceiling returns to full height, with a small grille.
  b.box([.554,d+2.672],2.632,1.334,.376,1.324,cream,'plaster');
  b.box([.513,d+2.92],2.417,.362,.054,.197,steel,'metal');
  b.box([.513,d+2.92],2.387,.33,.008,.171,0xfff5d9,'lamp');
  b.box([.145,d+.688],2.805,.446,.03,.277,0x534e48);
  for(let i=-3;i<=3;i++)b.box([.145,d+.688+i*.036],2.78,.435,.023,.018,steel,'metal');
  for(const z of [d+.736,d+2.947,d+4.482,d+6.595])for(const x of [-1.286,1.412]){
    b.post([x,z],2.8,.04,.232,brass,'metal');
    b.post([x,z],2.777,.009,.19,0xfff4da,'lamp');
  }
}
function chair(b,{x,z,yaw}){
  const f=[Math.sin(yaw),Math.cos(yaw)],p=[x,z];
  const at=(side,t)=>along(add(p,f,t),f,side);
  b.lighting.stamp(p,.37,.39,f,0,.34,.44);
  b.cushion(p,.721,.424,.058,.424,wood,'leather',yaw);
  b.cushion(at(0,-.236),.976,.432,.188,.048,wood,'leather',yaw,.108);
  for(const side of [-1,1]){
    for(const end of [-1,1]){
      const a=at(side*.197,end*.206),v=at(side*.164,end*.163);
      b.deck([a[0],.005,a[1]],[v[0],.711,v[1]],.042,.042,frame,'oak');
      b.lighting.stamp(a,.044,.044,f,0,.13,.94);
      const forward=side>0;
      b.box(forward?at(0,end*.191):at(end*.182,0),forward?.242:.32,
        forward?.378:.027,.036,forward?.032:.395,frame,'oak',f);
    }
    b.box(at(side*.161,-.191),.841,.032,.367,.033,frame,'oak',f);
  }
}
function counters(b){
  const disc=new CylinderGeometry(.5,.5,1,40);
  for(const {x,z} of hubPlan.tables){
    b.lighting.stamp([x,z],.29,.29,[0,1],0,.469,.83);
    b.pipe([x,.004,z],[x,.043,z],.56,soot,'metal',disc);
    b.post([x,z],.517,.968,.106,soot,'metal');
    b.pipe([x,.964,z],[x,1.003,z],.88,frame,'walnut',disc);
    b.pipe([x,1.003,z],[x,1.016,z],.876,0xaf7347,'oak',disc);
  }
  disc.dispose();
  for(const {x,z} of hubPlan.ledges){
    b.box([x,z],.98,.5,.064,2.164,0xd39057,'oak');
    for(const end of [-1,1])b.box([x+.159,z+.989*end],.478,.057,.956,.054,soot,'metal');
    b.box([x-.247,z],1.364,.018,.679,2.109,0xffefdf,'glass');
  }
  hubPlan.chairs.forEach(c=>chair(b,c));
}

// Shelves, recessed stock, lit strips, reader, return flap and a thin
// reflective cover are separate depths. Stock and colours are illustrative.
const stock=[0xd58844,0xf2d779,0xffeed8,0xc95136,0x5bb1c3,0xb4ca62,0x994c4a,0xe6e0e2];
function cabinet(b,{x,z,face,colour,beverages},index){
  const point=(u,v)=>along(add([x,z],face,v),face,u);
  const part=(u,y,v,w,h,d,col,mat='solid')=>b.box(point(u,v),y,w,h,d,col,mat,face);
  part(0,.962,-.112,1.027,1.781,.626,colour);
  // The snack cabinets have raised headers. The drinks machines have
  // lower steel caps, with one shared hood above the white pair.
  if(!beverages){
    part(-.062,1.964,.252,.902,.211,.052,colour);
    part(-.062,1.871,.272,.913,.024,.084,steel,'brushed');
  }else part(0,1.865,0,1.037,.026,.852,steel,'brushed');
  if(index===2)part(.543,1.931,-.011,2.15,.108,.873,brass,'brushed');
  b.lighting.stamp(point(0,.483),.84,.13,face,2,.798,.4);
  part(0,.244,.31,1.026,.358,.248,colour);
  part(.393,1.104,.32,.24,1.431,.236,colour);
  part(-.119,1.106,.211,.757,1.38,.027,beverages?0x7cb2ba:0x383239);
  for(const side of [-1,1]){
    for(const v of [-.342,.34])b.post(point(.402*side,v),.043,.086,.07,steel,'metal');
    part(-.12+side*.369,1.089,.344,.032,1.383,.221,colour);
    part(-.12+side*.341,1.101,.351,.014,1.319,.017,0xb4eaff,'lamp');
  }
  part(0,1.808,.325,1.024,.1,.243,colour);
  part(-.119,.258,.438,.622,.149,.015,soot);
  part(-.119,.286,.448,.574,.091,.016,steel,'brushed');
  part(.389,1.319,.444,.195,.572,.022,soot);
  part(.389,1.386,.459,.17,.383,.011,index%2?0x99d8ee:0xaccbbb,'lamp');
  part(.389,1.024,.459,.127,.038,.018,brass,'metal');
  part(.389,.899,.449,.162,.151,.021,0x20232b);
  part(.389,.936,.464,.091,.012,.012,0x71f498,'lamp');
  part(-.12,1.741,.364,.668,.022,.116,0xd6efff,'lamp');
  part(.389,.56,.439,.184,.228,.01,0xe3dece);
  for(let i=0;i<4;i++)part(.389,.619-i*.036,.445,.144,.01,.004,0x867e69);
  const count=beverages?7:5;
  for(let j=0;j<6;j++){
    const y=.447+j*.217;
    part(-.118,y,.334,.672,.026,.186,steel,'brushed');
    part(-.118,y+.012,.423,.665,.012,.011,0xc4eeff,'lamp');
    for(let i=0;i<count;i++){
      const at=-.118+((i+.5)/count-.5)*.648;
      const c=stock[(i+index*3+j*2)%stock.length];
      const height=beverages?.151:.115+((i+j*7+index)%3)*.021;
      if(beverages){
        b.post(point(at,.346),y+.088,height,.073,c);
        b.post(point(at,.346),y+.176,.027,.044,0xe0f5ef);
        part(at,y+.091,.384,.054,.051,.009,0xd7ebdf);
      }else{
        part(at,y+.014+height/2,.337,.105,height,.135,c);
        part(at,y+.086,.407,.079,.056,.006,0xffeac0);
      }
      part(at,y,.43,.051,.014,.004,0xf8f0d1);
    }
  }
  part(-.113,1.104,.434,.668,1.341,.002,0x81c9e6,'shelfGlass');
}

export function vendingHub(){
  const group=new Group();
  group.name='CYMAC · G02';
  const light=new FloorLighting([[-w/2,0],[w/2,depth]],true);
  const b=new Batch(group,undefined,light);
  b.shared.set('shelfGlass',new MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.13,depthWrite:false}));
  room(b,group);
  hubPlan.machines.forEach((m,i)=>cabinet(b,m,i));
  counters(b);
  b.flush(true);
  light.enclosure({c:[0,d*.5],n:[0,1],width:w,depth:d},.82,1);
  light.enclosure({c:[0,(d+depth)/2],n:[0,1],width:w,depth:depth-d},1,.68);
  // Warm light continues over the metal threshold onto the cooler tiles.
  light.stamp([centre,d-.28],opening,.56,[0,1],1,2.15,.91);
  const field=light.bind(b.shared,group,new Color(0xc2e2ff));
  b.shared.get('plaster').addEventListener('dispose',()=>field.dispose());
  return {group,walk:{entry:()=>hubPlan.camera,clear:canVisitHub},
    plan:{w,d:depth,height:2.82,camera:hubPlan.camera,frontage:hubPlan.frontage,dining:true,fov:76}};
}

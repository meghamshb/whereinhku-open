// The LG1 visitor photographs show the stairs on the left of a person
// walking east to the lifts. Use the same site axes as the Blender scene.
import levels from '../precinct/levels.json';
import * as T from 'three';
import {edges} from './batch.js';

const steel=0xb7b8b6,ink=0x222325,grey=0x6d6555,red=0xa52c29,plaster=0xf3eadc;
const point=([x,z],h)=>[x,h,z];

const [foot,start,top]=levels.science.physicsSteps;
const landing=top[2]-foot[2],rise=landing/11,run=(top[1]-start[1])/9;
const clamp=t=>Math.max(0,Math.min(1,t));
// Two concentric nosings before the nine straight treads.
const arc=(i,x)=>10.52-Math.sqrt((5-i*.35)**2-(x-247)**2);
export function physicsHeight(plan,x,z){
  const e=plan.gridOrigin[0]+x,n=plan.gridOrigin[1]-z;
  if(n>=top[1])return landing;
  if(Math.abs(e-247)>2.26)return 0;
  const a=arc(0,e),b=arc(1,e);
  if(n<b)return rise*clamp((n-a)/(b-a));
  if(Math.abs(e-247)>1.52)return 2*rise;
  if(n<start[1])return rise*(1+clamp((n-b)/(start[1]-b)));
  return 2*rise+9*rise*clamp((n-start[1])/(top[1]-start[1]));
}

// HKF page 5 and the Estates counter photo both show a large, blue,
// raised numeral. An extrusion lets it cast a shadow on the plaster.
function blueThree(b,p){
  const shape=new T.Shape();
  shape.moveTo(-.49,.24);
  shape.bezierCurveTo(-.43,.60,.45,.59,.45,.25);
  shape.bezierCurveTo(.45,.14,.35,.07,.22,.03);
  shape.bezierCurveTo(.43,-.01,.50,-.10,.50,-.23);
  shape.bezierCurveTo(.50,-.57,-.43,-.63,-.50,-.24);
  shape.lineTo(-.22,-.21);
  shape.bezierCurveTo(-.18,-.42,.22,-.39,.22,-.21);
  shape.bezierCurveTo(.22,-.10,.08,-.04,-.12,-.06);
  shape.lineTo(-.09,.09);
  shape.bezierCurveTo(.10,.08,.18,.15,.18,.24);
  shape.bezierCurveTo(.18,.39,-.17,.43,-.21,.21);
  shape.closePath();
  // Let the numeral stand proud of the new theatre wall and its render.
  b.box(p(251.51,12.726),3.476,.742,.949,.014,plaster);
  b.relief(p(251.51,12.717),3.476,[0,1],shape,.47,.734,.055,0x143863,'solid');
}

function stairs(b,above,p){
  for(let i=0;i<2;i++){
    const span=i?2.175:2.246,z=(i+1)*rise;
    const outline=[p(247-span,6.79)];
    for(let j=0;j<=40;j++){
      const x=247+span*(j/20-1);
      outline.push(p(x,arc(i,x)));
    }
    outline.push(p(247+span,6.79));
    b.plate(outline,z,0xffecd8,'tile');
    edges(outline,(a,c)=>{
      b.strip(a,c,z-rise/2,rise,.008,0xb09172,'tile');
      b.strip(a,c,z-.009,.018,.022,0xf4e1cb);
    });
  }
  for(let i=0;i<9;i++){
    const y=start[1]+i*run,z=rise*(3+i);
    b.box(p(247,y+run/2),z-rise/2,3.04,rise,run,0xf1e2d2,'tile');
    b.box(p(247,y),z-rise/2,3.04,rise-.012,.016,0xa88e74);
    b.box(p(247,y-.009),z-.02,3.045,.033,.022,0xdddcd4,'brushed');
    for(const ds of [.016,.031])b.box(p(247,y+ds),z+.002,3.038,.004,.009,0x776655);
  }
  const a=top[1],tile=0xd6c7b7;
  b.box(p(254.4575,11.3535),landing/2,23.545,landing,2.947,tile,'china');
  b.box(p(248.59,20.4935),landing/2,35.28,landing,15.333,tile,'china');
  b.box(p(236.8175,12.43),landing/2,11.735,landing,.794,tile,'china');
  b.box(p(241.5085,11.239),landing/2,2.353,landing,1.588,tile,'china');
  b.box(p(247.485,(a+9.88)/2),landing/2,5.11,landing,9.88-a,tile,'china');
  for(const s of [-1,1]){
    const x=247+1.52*s,end=s<0?244.63:250.402;
    b.box(p((x+end)/2,(a+6.20)/2),landing/2,Math.abs(x-end),landing,a-6.20,grey,'mosaic');
    // Stone cap on the low wall behind each pier.
    b.box(p((x+end)/2,(a+6.20)/2),landing+.057,Math.abs(x-end),.114,a-6.20,0x918575);
    for(const h of [.264,.563,.851,1.023])b.strip(p(x,6.261),p(end,6.261),landing+h,.037,.038,red,'metal');
    for(const col of [x,end-s*.092]){
      b.post(p(col,6.261),landing+.514,1.027,.052,red,'metal');
    }
    const n=6.15,base=2*rise;
    b.post(p(x,n),(2.89+base)/2,2.89-base,.502,grey,'mosaic');
    above.post(p(x,n),(4.45+2.89)/2,4.45-2.89,.502,grey,'mosaic');
    b.post(p(x,n),base+.046,.091,.644,0x817566,'brushed');
  }
  // The divider and side rails intentionally leave two separate lanes.
  for(const s of [-1,0,1]){
    const x=247+s*1.338;
    const height=t=>(s?1.268:1.086)*(1-t)+t*(landing+.92);
    const low=s?6.186:5.914,high=a;
    b.pipe(point(p(x,low),height(0)),point(p(x,high),height(1)),.053,red,'metal');
    b.strip(p(x,high),p(x,8.87),height(1),.053,.053,red,'metal');
    for(const t of [0,1]){
      b.post(p(x,low+(high-low)*t),height(t)-.467,.934,.05,red,'metal');
    }
  }
  blueThree(b,p);
}

function furnishings(b,p){
  // Tile-faced ledge, bench inset and raised bed along the south wall.
  b.box(p(248.182,-.038),.334,7.15,.668,.560,grey,'mosaic');
  for(const [x,w] of [[244.11,1.12],[252.14,.76]]){
    b.box(p(x,.083),.321,w,.642,.815,grey,'mosaic');
    b.box(p(x,.083),.652,w+.034,.092,.853,0xb4a386);
  }
  b.box(p(248.22,.28),.431,7.098,.782,.087,0x75553e,'walnut');
  for(let i=0;i<5;i++)b.box(p(248.22,.361+i*.093),.414,7.084,.061,.087,0x936f53,'walnut');
  for(const x of [244.84,246.95,249.49,251.66])b.box(p(x,.489),.246,.077,.365,.411,ink,'metal');
  for(let i=0;i<31;i++){
    const h=.302+.088*Math.sin(i*3.57);
    b.leaf(p(243.88+i*.276,-.068+.052*Math.sin(i)),.628+h/2,.49,h,.37,i%2?0x357438:0x457b3f,18);
  }
  // The stacks on the upper platform sit behind the red bars.
  for(const [j,x] of [248.981,249.546,250.103].entries()){
    for(let i=0;i<j%3+3;i++){
      const z=landing+.52+i*.113,y=6.62+i*.026;
      const seat=[0x835331,0x97623b,0x934b34,0x3b836c][(i+j)%4];
      b.cushion(p(x,y),z,.467,.061,.432,seat,'solid');
      b.cushion(p(x,y+.212),z+.259,.459,.282,.048,seat,'solid',0,.116);
      for(const s of [-1,1]){
        b.post(p(x+s*.208,y-.16),z-.203,.406,.023,steel,'metal');
        b.post(p(x+s*.208,y+.193),z-.121,.573,.025,steel,'metal');
      }
    }
  }
  for(const [i,c] of [0x486455,0x236397,0xc96021,0x996142].entries()){
    const x=250.477+i*.411;
    b.box(p(x,7.16),.36,.359,.71,.452,c,'metal');
    b.box(p(x,7.16),.707,.365,.037,.47,0x55534b,'metal');
    b.box(p(x,6.927),.569,.258,.097,.021,ink);
    b.box(p(x,6.914),.316,.155,.114,.01,0xe1e1d2);
  }
  const band=4.35,turn=252.206;
  b.box(p(247.90,band),.009,8.299,.018,.297,0x565650);
  b.box(p(turn,band),.009,.317,.018,2.014,0x565650);
  for(let i=-3;i<=3;i++){
    b.box(p(247.90,band+i*.039),.021,8.299,.007,.016,0x71706a);
    b.box(p(turn+i*.039,band),.021,.016,.007,2.014,0x71706a);
  }
}

function glazing(b,p){
  const x=253.67,y=4.48;
  b.shared.set('glass',new T.MeshStandardMaterial({vertexColors:true,roughness:.21,metalness:.11,
    transparent:true,opacity:.165,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}));
  const frame=(u,z,w,h)=>b.box(p(x,y+u),z,.086,h,w,ink,'metal');
  const mat=(u)=>b.box(p(x+u,y),.009,1.006,.018,2.183,0x46453e,'fabric');
  mat(-.587);mat(.585);
  b.box(p(x,y),1.58,.016,3.16,4.10,0xa3b8b4,'glass');
  for(const s of [-1,1]){
    const u=s*1.5375;
    b.box(p(x,y+u),.079,.114,.158,1.025,plaster);
    for(let i=0;i<=4;i++)frame(u,.162+.485*i,1.026,.049);
    for(let i=1;i<=4;i++){
      const low=i===1?2.10:0;
      frame(.5125*i*s,(low+3.16)/2,.052,3.16-low);
    }
    const pull=y+s*.124;
    b.post(p(253.548,pull),1.068,.451,.038,ink,'metal');
    for(const h of [.873,1.257])b.box(p(253.608,pull),h,.124,.034,.034,ink,'metal');
    for(const h of [.182,1.967])b.box(p(253.627,y+s*.991),h,.064,.107,.042,steel,'metal');
  }
  frame(0,.064,2.05,.077);
  frame(0,1.58,.072,3.16);
  for(const h of [2.10,2.615,3.131])frame(0,h,4.107,.057);
  b.box(p(253.56,1.545),1.353,.146,.309,.156,0xe8e6d8);
  b.box(p(253.481,1.545),1.297,.037,.083,.112,0x687273);
}

function liftGallery(b,above,p){
  // The arch profile sits above the brushed pair of leaves on each side.
  // Beyond them only the visible portion of the inner stair is shown.
  const arch=new T.Shape();
  arch.absarc(0,0,.68,0,Math.PI,false);arch.closePath();
  for(const s of [-1,1]){
    const y=4.48-2.01*s;
    const door=(x,z,width,height,offset,colour,key)=>b.box(p(x,y+s*offset),z,width,height,.062,colour,key);
    for(const [x,width] of [[254.077,.89],[257.081,2.393]])door(x,1.61,width,3.22,-.016,plaster);
    door(255.2,2.685,1.36,1.07,-.016,plaster);
    b.relief(p(255.2,y+.023*s),2.159,[0,-s],arch,1,.85,.042,steel,'brushed');
    door(255.2,2.401,.117,.138,.068,ink,'metal');
    door(255.2,2.407,.041,.056,.104,0xf7b34c,'lamp');
    for(const side of [-1,1]){
      door(255.2+side*.334,1.08,.658,2.16,-.107,0xb6b4a9,'brushed');
      b.box(p(255.2+side*.676,y-.057*s),1.09,.092,2.18,.315,steel,'metal');
    }
    door(254.196,1.075,.133,.456,.028,steel,'metal');
    for(const h of [1.004,1.102])door(254.196,h,.049,.049,.071,ink,'metal');
    b.box(p(260.07,y),1.605,3.69,3.21,.141,plaster);
  }
  for(let i=0;i<10;i++){
    const x=258.26+i*.287,z=(i+1)*.164;
    b.box(p(x+.1435,5.518),z/2,.287,z,1.648,0xa38a76);
    b.box(p(x+.012,5.518),z,.024,.01,1.648,ink);
  }
  b.box(p(261.473,5.518),.82,.69,1.64,1.648,0xb8a38e);
  b.box(p(260.04,3.458),.539,3.56,1.078,1.816,plaster);
  for(const y of [4.782,6.227])b.pipe(point(p(258.21,y),.902),point(p(261.125,y),2.549),.062,steel,'metal');
  b.box(p(261.864,4.48),1.59,.117,3.19,3.978,0xdfecdf,'frost');
  for(let i=0;i<15;i++)b.box(p(261.79,4.48),.188+i*.204,.043,.013,3.96,0xb6bdb6);
  b.box(p(260.02,4.54),1.598,3.588,3.196,.304,0xd9e6db,'frost');
  for(let i=0;i<18;i++)b.box(p(258.243+i*.205,4.54),1.598,.012,3.196,.31,0xa7b1aa);
  above.box(p(257.917,4.48),2.917,.64,.60,4.04,plaster);
  above.box(p(257.796,4.48),3.218,8.26,.054,4.08,plaster);
}

function walls(b,above,p){
  const wall=(a,c,base=0,height=4.43,tint=plaster)=>{
    const cut=base+2.43;
    b.strip(a,c,(base+cut)/2,cut-base,.154,tint,'plaster');
    b.strip(a,c,base+.051,.102,.169,0x797465);
    above.strip(a,c,(height+cut)/2,height-cut,.154,tint,'plaster');
  };
  wall(p(242.111,1.419),p(243.466,-.42));
  wall(p(243.466,-.42),p(253.59,-.42));
  wall(p(253.57,-.42),p(253.57,2.43));
  wall(p(253.57,6.53),p(253.57,7.49));
  wall(p(250.4,7.49),p(253.59,7.49));
  above.box(p(253.59,4.48),3.374,.162,.432,4.12,plaster);
  const side=[p(240.071,3.459),p(241.326,4.78),p(241.596,7.48),p(243.9,8.52),p(244.93,8.52)];
  edges(side,(a,c)=>wall(a,c,0,4.43,0xb0967e),false);
  for(const [a,x] of [[242.69,244.93],[266.23,250.04]]){
    if(a>260)wall(p(a,9.88),p(a,12.827),landing);
    else wall(p(a,9.88),p(a,10.445),landing);
    wall(p(a,9.88),p(x,9.88),landing);
    wall(p(x,8.51),p(x,9.88),landing);
  }
}

function canopy(above,p,plan){
  above.plate(plan.outline,4.43,plaster);
  // The splayed plaster soffit follows the upper edge of the tiled piers.
  const edge=r=>Array.from({length:39},(_,i)=>{
    const a=(i/38-.5)*2.69;
    return p(247+r*Math.sin(a),8.19-r*Math.cos(a));
  });
  const well=edge(3.146);
  above.plate([p(240.071,3.459),p(242.111,1.419),p(243.466,-.42),p(253.67,-.42),
    p(253.67,7.49),...well.slice().reverse(),p(241.596,7.48),p(241.326,4.78)],3.546,plaster);
  for(const [r,z] of [[3.16,3.334],[3.416,3.44]]){
    edges(edge(r),(a,c)=>above.strip(a,c,(z+3.58)/2,3.58-z,.23,plaster),false);
  }
  above.box(p(247.82,1.752),3.417,11.68,.292,.528,plaster);
  above.box(p(253.262,4.765),3.40,.817,.352,5.53,plaster);
  for(const x of [245.72,249.58,252.36]){
    above.box(p(x,.665),3.52,1.67,.034,.594,0x766f64,'metal');
    for(let i=0;i<16;i++)above.box(p(x,.38+i*.037),3.497,1.66,.019,.014,plaster,'metal');
  }
  const spot=(x,y,h)=>{
    above.post(p(x,y),h-.016,.046,.185,steel,'metal');
    above.post(p(x,y),h-.043,.016,.146,0xfff1cf,'lamp');
  };
  for(const [x,y] of [[241.89,3.328],[244.384,1.19],[248.107,.717],[251.396,1.108],
    [245.49,3.884],[248.717,3.663],[251.464,3.864],[251.42,6.017]])spot(x,y,3.546);
  for(const [x,y] of [[246.78,7.48],[249.12,7.4],[244.14,11.41],[247.21,11.41],[251.63,11.41],[254.66,11.41],[257.36,11.41],[260.01,11.41],[262.64,11.41],[265.26,11.41]])spot(x,y,4.43);
  for(const [x,y] of [[254.58,3.1],[254.58,5.81],[256.78,4.48]])spot(x,y,3.191);
}

export function physicsFoyer(b,above,plan){
  const [east,north]=plan.gridOrigin,p=(x,y)=>[x-east,north-y];
  walls(b,above,p);
  stairs(b,above,p);
  furnishings(b,p);
  glazing(b,p);
  liftGallery(b,above,p);
  canopy(above,p,plan);
  b.lighting?.levels(landing,(x,z)=>physicsHeight(plan,x,z));
}

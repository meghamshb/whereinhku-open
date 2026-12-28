import {sign,plant} from './fixtures.js';
import {add,bounds,unit} from './batch.js';

const steel=0x9da3a3;
const metal='metal';
function lettering(group,x,y,z,w,h,value,color='#fdfcf5',vertical=false,n=[0,1]){
  const ratio=w/h;
  sign(group,[x,z],n,y,w,h,(ctx,W,H)=>{
    ctx.font='700 '+(vertical?W:H)*.85+'px Helvetica, Arial, sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle=color;ctx.shadowColor='rgba(28,19,14,.8)';
    ctx.shadowOffsetX=W*.004;ctx.shadowOffsetY=H*.031;ctx.shadowBlur=3;
    if(vertical){
      [...value].forEach((c,i)=>ctx.fillText(c,W/2,(i+.5)*H/value.length,W*.92));
    }else ctx.fillText(value,W*.5,H*.51,W*.973);
  },ratio,true);
}
function glazing(b,x,y,z,w,h,cols,tint=0x7b9a97,frame=0x464c52){
  b.box([x,z],y,w,h,.09,tint,'window');
  for(const sign of [-1,1])b.box([x,z+.055],y+h*.5*sign,w+.06,.074,.12,frame,metal);
  for(let i=0;i<=cols;i++)b.box([x-w*.5+i*w/cols,z+.055],y,.067,h,.117,frame,metal);
}
function handles(b,x,y,z){
  for(const n of [x-.097,x+.097]){
    b.post([n,z],y,.58,.026,0xe5dfce,metal);
    for(const k of [-.24,.24])b.box([n,z-.035],y+k,.027,.031,.093,steel,metal);
  }
}
function wall(b,x,z,w,h,c,key){
  b.box([x,z-.71],h*.5,w,h,1.42,c,key);
  b.box([x,z-.64],h,w+.14,.119,1.58,0x9c9d94,metal);
}
function bench(b,obj){
  const {c,w}=bounds(obj.outline);
  b.box(c,.474,w,.12,.45,0xcbbeb6);
  for(const d of [-1,1])b.box([c[0]+d*(w/2-.32),c[1]],.208,.083,.416,.38,0x7c796b,'metal');
}
function chemistry(b,group,plan){
  const z=-4.18;
  wall(b,0,z,22,8.25,0xffffff,'facing');
  for(const [center,width,count] of [[-6.81,8.09,7],[4.092,12.38,10]]){
    for(const y of [1.764,5.539]){
      glazing(b,center,y,z+.08,width,2.24,count,0x714f4c,0x503638);
      b.box([center,z+.235],y+.329,width,.138,.203,0xa32f46,metal);
      b.box([center,z+.386],y+.39,width,.065,.41,0x372e2c);
      for(let i=2;i<count;i+=2){
        b.box([center+width*(i/count-.5),z+.176],y,.156,2.38,.282,0x992c44,metal);
      }
    }
  }
  lettering(group,4.1,7.537,z+.042,10.85,.466,'C H O N G   Y U E T   M I N G   C H E M I S T R Y   B U I L D I N G');
  lettering(group,.238,7.116,z+.04,2.85,.25,'莊 月 明 化 學 樓');
  const x=-2.98;
  for(const k of [-1,1]){
    b.box([x+k*1.793,z+.251],1.92,.412,3.84,.304,0xb74759,metal);
    for(let i=0;i<8;i++){
      const h=.303+i*.459;
      b.box([x+k*1.793,z+.405],h,.277,.277,.033,0x733238);
      b.oval([x+k*1.793,z+.449],h,.225,.225,.093,0xcc6673,metal);
    }
  }
  b.box([x,z+.26],3.46,3.33,.936,.345,0xb23f50,metal);
  for(let i=-6;i<=6;i++){
    b.box([x+.232*i,z+.442],3.46,.152,.735,.043,0x8a3441);
    for(const k of [-1,1])b.box([x+.232*i,z+.468],3.46+.255*k,.132,.132,.043,0xcc5c69);
  }
  b.box([x,z+.456],3.46,2.59,.477,.092,0x963040);
  lettering(group,x,3.463,z+.52,2.41,.34,'莊 月 明 化 學 樓','#f0bfc0');
  b.box([x,z+.17],1.498,3.153,2.996,.187,0x42251c);
  glazing(b,x,2.65,z+.29,3.023,.57,4,0x71544a);
  for(const k of [-1,1]){
    b.box([x+k*.67,z+.327],1.177,1.301,2.323,.137,0x8f5034,'oak');
    b.box([x+k*.67,z+.411],1.535,.89,1.231,.046,0x4a3530,'glass');
    b.box([x+k*.243,z+.447],1.267,.143,.347,.025,steel,metal);
  }
  handles(b,x,1.211,z+.52);
  for(const block of plan.blocks)if(block.kind==='seat')bench(b,block);
  b.box([6.36,z+.162],3.5,.317,.29,.152,0xffe4b0,'lamp');
  for(const x of [-9.8,9.68])plant(b,[x,-3.01],2.97);
}
function tsui(b,upper,group){
  const rose=0xb58a8c,trim=0xb7b1a7,blue=0x226277;
  glazing(b,2.525,1.153,-5.4,3.35,2.31,4,0xb0c6cf,trim);
  glazing(b,2.525,2.657,-5.4,3.35,.69,4,0xb0c6cf,trim);
  handles(b,2.525,1.23,-5.266);
  upper.box([2.525,-5.4],3.324,3.35,.66,.15,0xe0d9cd);
  b.box([2.42,-4.45],.009,2.24,.018,1.08,0x42434a);
  // Only the visible incline and the rail are drawn. There is no
  // connection from this study to a classroom floor.
  for(let i=0;i<16;i++){
    const h=.168*(i+1),z=-2.1+(i+.5)*.33;
    b.box([2.65,z],h*.5,3.1,h,.332,0xd9d3ca);
    if(i%3===0)b.post([1.164,z],h+.47,.97,.063,blue,metal);
  }
  for(let i=0;i<5;i++){
    const y=.33+.19*i;
    b.pipe([1.164,y,-1.95],[1.164,y+2.52,3],i===4?.061:.021,blue,metal);
  }
  b.box([.905,-.765],.51,.348,1.02,.612,0x78564f,metal);
  b.box([1.116,2.49],1.42,.094,.698,1.81,0x8c867e);
  for(let j=0;j<6;j++)b.box([1.064,1.77+.286*j],1.386,.012,.36,.246,0xf4eedf);
  b.box([2.275,4.13],1.329,3.85,2.658,1.3,0xb4aca1);
  upper.box([2.275,4.13],3.164,3.85,1.012,1.3,0xddd6cc);
  const direction=unit([-5.05,9.5]),face=[direction[1],-direction[0]];
  const right=(distance,depth)=>add(add([.85,-5.4],direction,distance),face,depth);
  const panel=(s,y,w,h,d,color,key='solid')=>b.box(right(s,d),y,w,h,.024,color,key,face);
  for(const centre of [2.63,9.48]){
    panel(centre,1.09,1.76,2.18,.111,trim,metal);
    for(const side of [-1,1]){
      panel(centre+side*.431,1.07,.85,2.12,.144,rose);
      for(const y of [1.44,1.864])panel(centre+side*.438,y,.165,.183,.163,0x52585b,'glass');
      b.post(right(centre+side*.071,.221),1.03,.275,.027,steel,metal);
    }
  }
  const [x,z]=right(1.32,.15);
  lettering(group,x,1.603,z,.61,.162,'TT 303','#636165',false,face);
  for(let i=0;i<9;i++)panel(3.831+i*.461,1.442,.46,1.289,.131,[0x84b6c5,0x9ac2cb,0x83acbe][i%3]);
  const [sx,sz]=right(5.915,.156);
  lettering(group,sx,1.425,sz,1.57,.263,'HKU SPACE','#2e5376',false,face);
  // The museum display and water fountain sit on the short angled return.
  const back=unit([1.3,-2.65]);
  lettering(group,-3.813,1.603,4.118,.47,.155,'TT 303','#777470',false,back);
  b.box([-3.021,4.501],1.53,1.24,1.019,.064,0x44678a,metal,back);
  b.box([-2.987,4.453],1.49,1.182,.859,.025,0xb4ccd0,'frost',back);
  b.box([-1.866,4.773],.776,.566,.861,.403,steel,metal,back);
  b.box([-1.866,4.773],1.201,.582,.041,.41,0xc8cacf,metal,back);
  b.box([-.65,5.239],1.074,1.796,2.148,.07,trim,metal);
  for(const side of [-1,1]){
    const x=-.65+side*.442;
    b.box([x,5.188],1.059,.868,2.118,.047,0xb1aaa2,metal);
    b.box([x+side*.063,5.152],1.128,.243,1.601,.037,0x596368,'glass');
    b.post([-.65+side*.061,5.103],1.069,.29,.028,steel,metal);
  }
  b.box([-.65,5.26],2.36,1.807,.332,.074,0xeee9dc);
  lettering(group,-.65,2.36,5.211,1.614,.204,'LIFT LOBBY   電梯大堂','#28292b',false,[0,-1]);
}
export function frontage(b,upper,group,plan){
  if(plan.b==='TT')tsui(b,upper,group);
  if(plan.b==='CYC')chemistry(b,group,plan);
}

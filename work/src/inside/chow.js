// HKU TELI CC_CYC_01–07. Local origin is the centre of the entrance glass.
// Dimensions and finishes are approximations. See chow.py for the walk masks.
import {sign} from './fixtures.js';

const rise=.17,run=.403,foot=5.12;
const base=rise*4,landing=foot-3*run;
const metal=0xb2b4ae,ink=0x252b2a,stone=0xe6dfce,tread=0xcfc7b0;
const east=[1,0],west=[-1,0],north=[0,-1],south=[0,1];
export function chowHeight(plan,x,z){
  const [a,b]=plan.entries['G/F entrance'];
  // The lift hall is flat even where it runs parallel to these steps.
  if(x-a>3.62)return 0;
  return rise*Math.max(0,Math.min(4,(foot-(z-b+.58))/run+.5));
}

export function chow(b,upper,group,plan){
  const [x0,z0]=plan.entries['G/F entrance'];
  const p=(x,z)=>[x0+x,z0+z-.58];
  const v=(x,y,z)=>[x0+x,y,z0+z-.58];
  const block=(x,z,y,w,h,d,color,key)=>b.box(p(x,z),y,w,h,d,color,key);
  const pipe=(a,c,d=.046)=>b.pipe(v(...a),v(...c),d,metal,'metal');
  const print=(x,z,n,y,w,h,lines,bg,fg)=>{
    sign(group,p(x,z),n,y,w,h,(c,W,H)=>{
      if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H)}
      c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';
      const step=H/lines.length;
      c.font='600 '+step*.65+'px Arial, sans-serif';
      lines.forEach((line,i)=>c.fillText(line,W/2,step*(i+.5),W*.94));
    },w/h);
  };

  // Street glass, side lights and four stainless pulls.
  block(0,.023,base+1.268,5.654,2.536,.036,0xbcc9cb,'glass');
  for(const x of [-2.805,-1.13,1.13,2.805])block(x,.046,base+1.27,.065,2.54,.082,metal,'brushed');
  for(const y of [.018,1.303,2.54])block(0,.059,base+y,5.644,.043,.055,metal,'brushed');
  for(const s of [-1,1]){
    print(s*1.402,.092,south,base+1.304,2.688,.104,['CHOW YEI CHING BUILDING  ·  周亦卿樓'],'#d4dad8','#27312e');
    for(const z of [-.044,.134])pipe([s*.097,base+.58,z],[s*.097,base+1.68,z],.032);
    for(const h of [.712,1.532])pipe([s*.097,base+h,-.054],[s*.097,base+h,.136],.03);
  }
  upper.box(p(0,.04),3.448,5.65,.438,.136,0x9c7761,'brick');
  block(0,landing*.5,base/2,5.663,base,landing,stone,'tile');
  for(let i=0;i<3;i++){
    const h=(i+1)*rise,z=foot-i*run;
    block(0,z-run*.5,h*.5,2.69,h,run+.001,tread,'tile');
    block(0,z,h-.011,2.69,.024,.024,0xeeead5);
    block(0,z-.034,h+.003,2.67,.009,.036,0xb3a177,'metal');
  }
  for(const s of [-1,1]){
    // Capped sea-green glass and lower rail parallel to the centre stair.
    const x=s*1.346;
    block(x,landing/2,base+.535,.058,1.07,landing,0x9fc1b8,'frost');
    block(x,landing/2,base+1.07,.09,.048,landing,metal,'brushed');
    b.deck(v(x,.88,foot),v(x,base+.88,landing),.052,.478,0xc1d6cf,'frost');
    b.deck(v(x,.468,foot),v(x,base+.468,landing),.075,.488,stone);
    for(const h of [.824,1.073]){
      pipe([x,h+.038,foot],[x,h+base,landing]);
      if(h<1)pipe([x,base+h,.163],[x,base+h,landing]);
    }
  }
  // Two flanking routes are excluded from the walk mask.
  // Beyond the guard, the direction of the descending ramp is uncertain.
  // Show only its photographed upper landing and return rail.
  block(-2.074,landing+.045,base*.5,1.475,base,.104,stone,'tile');
  block(-2.074,landing+.08,base+.499,1.466,.996,.052,0xc2d2cd,'frost');
  for(const h of [.831,1.017])pipe([-2.73,base+h,landing+.083],[-1.344,base+h,landing+.083]);
  block(2.464,(4.2+landing)/2,base/2,1.736,base,4.2-landing,stone,'tile');
  for(let i=0;i<4;i++){
    const y=-(i+1)*.135;
    block(2.465,7.55-i*.372,y-.042,2.232,.084,.374,tread,'tile');
    block(2.465,7.73-i*.372,y+.062,2.232,.135,.023,stone);
  }
  block(2.465,5.19,-.54,2.232,.084,2.044,tread,'tile');
  block(1.347,6.448,.568,.048,1.14,2.67,0x9ec5c1,'frost');
  for(const h of [.825,1.068])pipe([1.346,h,foot],[1.346,h,7.754]);
  pipe([1.346,.825,7.754],[1.346,.219,6.178]);
  pipe([3.509,.825,7.754],[3.509,.219,6.178]);
  // Dark mats and the branches to Theatre A, the study area and the lifts.
  block(-.019,7.126,.012,2.689,.018,3.136,0x3b3530);
  const band=(x,z,w,d,y=.024)=>{
    block(x,z,y,w,.014,d,0x554f43);
    const along=w<d;
    for(let i=-2;i<=2;i++)block(x+(along?i*.067:0),z+(along?0:i*.067),y+.009,
        along?.025:w-.014,.009,along?d-.014:.025,0x6c685e);
  };
  band(0,3.26,2.56,.348,base+.009);band(0,1.642,.334,3.128,base+.009);
  band(0,5.498,2.536,.349);band(0,7.78,.349,4.552);
  band(4.372,9.957,9.062,.336);band(8.746,7.694,.325,4.821);
  block(8.748,4.473,.023,.782,.013,2.822,0x504e46);
  for(let j=0;j<8;j++)for(let i=0;i<24;i++)b.post(p(8.451+.084*j,3.191+i*.113),.037,.012,.046,0x777772,'metal');

  // Proportion and colour of the stands in CC_CYC_03–04.
  for(const [j,c] of [0x165736,0x007893,0xde8518,0x1388a0].entries()){
    const z=8.61-j*.428;
    block(-2.547,z,.348,.382,.696,.413,c,'metal');
    block(-2.498,z,.702,.241,.018,.298,ink);
    block(-2.341,z,.396,.019,.318,.234,j===0?0x498558:j===2?0x0c8299:0xe88b21);
  }
  b.post(p(-2.567,6.618),.485,.97,.372,0x49473c,'metal');
  const screen=(x,z,n,width)=>{
    const slab=(off,y,d,w,h,color,key)=>b.box(p(x+off*n[1]+d*n[0],z-off*n[0]+d*n[1]),y,w,h,.028,color,key,n);
    slab(0,1.414,0,width,1.774,metal,'brushed');
    slab(0,1.41,.017,width-.092,1.69,0xd4cbbb);
    const count=Math.floor(width/.429);
    for(let i=0;i<count;i++){
      const dx=width*((i+.5)/count-.5),y=1.634+(i%3)*.161;
      slab(dx,y,.041,.373,.53,i%3?0xf5f2dc:0xe3eee5);
      slab(dx,y+.183,.058,.337,.071,[0x3d7183,0xae5c41,0x928336][i%3]);
      slab(dx-.056,y,.058,.214,.151,0x879d9a);
      if(i%2)slab(dx,y-.541,.041,.354,.447,0xede3cf);
    }
    slab(0,2.376,.072,width,.076,0xfff3cc,'lamp');
  };
  screen(-.935,11.69,north,3.212);
  screen(11.098,4.149,west,6.735);
  for(const x of [4.026,4.505]){
    pipe([x,.023,11.109],[x,.765,11.109],.026);
    pipe([x,.765,11.109],[x,1.12,11.679],.026);
    pipe([x,.023,11.672],[x,1.12,11.679],.026);
    pipe([x,.023,11.109],[x,.023,11.672],.031);
  }
  b.deck(v(4.265,.761,11.108),v(4.265,1.12,11.674),.49,.037,0x9b4128);
  block(4.013,11.654,1.443,.403,.274,.098,metal,'brushed');
  block(4.057,11.599,1.448,.234,.144,.022,0x919986,'frost');
  block(2.288,11.572,1.397,.287,.139,.029,0xb6b3a5,'metal');
  print(2.288,11.554,north,1.397,.263,.117,['CBA','LECTURE THEATRE A'],'#edeada','#38372f');

  // Brick lift returns. Elevator leaves and jambs come from the lift block.
  block(5.627,8.405,1.32,4.078,2.65,.084,0xae8167,'brick');
  for(const [i,z] of [0,2.78,5.56,8.34].entries()){
    const w=i===0||i===3?.58:1.16,front=z+(i===0?.29:i===3?-.29:0);
    block(7.738,front,1.334,.067,2.667,w,0xa67760,'brick');
    block(7.776,front,1.022,.016,.157,w,0xeaeae5,'tile');
    if(i!==1&&i!==2)continue;
    block(7.791,z,1.196,.031,2.39,.371,metal,'brushed');
    print(7.811,z,east,1.863,.344,.174,['G/F'],null,'#292d2a');
    print(7.814,z,east,1.446,.344,.536,['8/F','7/F','6/F','5/F','4/F','3/F','2/F','1/F',
      'G/F    LECTURE THEATRE A','LG1/F   LECTURE THEATRE C','LG2/F','LG3/F'],'#cecbbf','#30362f');
  }
  block(7.828,5.56,2.529,.118,.603,1.132,ink,'metal');
  block(7.898,5.56,2.529,.024,.534,1.059,0x232b31,'glass');
  print(7.799,5.188,east,1.841,.323,.198,['THIS LIFT STOPS','AT ALL FLOORS'],'#e4e1cf','#383d3a');
  for(let i=0;i<3;i++){
    const z=8.34-2.78*(i+.5);
    print(7.775,z,east,2.681,.274,.137,[String(3-i)],'#d9d8ca','#44473e');
  }
  block(9.45,.019,.409,3.62,.818,.087,stone);
  block(9.45,.051,2.231,3.62,2.825,.045,0xadc2cd,'window');
  for(const x of [7.694,9.45,11.206])block(x,.083,2.21,.035,2.819,.053,metal,'metal');
  for(const z of [9.055,10.816]){
    block(11.077,z,1.12,.068,2.24,1.01,0x926649,'oak');
    block(11.032,z,1.085,.034,2.17,.936,0xe8d1a1,'oak');
    block(11.011,z,z<10?1.142:1.554,.021,z<10?1.435:.776,z<10?.234:.747,0x384746,'glass');
  }
  // Three yellow-edged risers before the raised study area. The adjacent
  // handrail marks a separate ramp and is not a verified through route.
  for(let i=0;i<3;i++){
    const z=11.83+i*.393,h=(i+1)*.155;
    block(8.767,z+.195,h/2,4.937,h,.397,0x292932);
    block(8.767,z+.026,h+.005,4.937,.012,.05,0xd9bb4f,'metal');
  }
  block(9.946,16.4,.232,7.322,.464,6.8,0x393638);
  block(12.417,12.55,.231,2.367,.462,.898,0x393638);
  b.deck(v(5.55,.021,11.841),v(5.55,.433,17.996),1.519,.054,0x5d564a);
  for(const z of [11.9,13.01,15.18,17.916])b.post(p(6.292,z),z<12?.473:.939,.962,.048,metal,'metal');
  pipe([6.292,.957,11.915],[6.292,1.428,13.01]);
  for(const h of [.83,1.427])pipe([6.292,h,13.01],[6.292,h,17.942]);
  print(4.92,15.28,east,2.008,4.513,.765,['香 港 大 學','THE UNIVERSITY OF HONG KONG'],null,'#685641');
  block(13.544,15.954,1.523,.059,3.046,7.669,0xe3ba8b,'oak');
  block(9.181,19.73,1.727,8.667,3.45,.068,0xb1cbcd,'window');
  for(let i=0;i<3;i++){
    const z=14.218+i*1.8;
    block(12.877,z,.766,1.089,.594,.476,0xeddbc0);
    block(13.44,z,1.104,.137,1.257,.446,0xe9c992);
    block(12.754,z+.824,1.193,1.393,.062,.734,stone);
    b.post(p(12.767,z+.824),.835,.719,.062,metal,'metal');
  }
}

// LG1. Dark runners straddle the narrow tactile route in the Estates
// entrance photograph. The annotation outline is absent from the floor.
export function lowerChow(b,above){
  const mat=0x383838;
  for(const x of [-1.528,.862]){
    b.box([x,7.094],.009,1.901,.018,2.711,mat,'fabric');
  }
  const axis=-.332;
  b.box([axis,5.778],.008,.365,.015,5.358,0x675e50);
  b.box([-2.054,3.016],.008,3.811,.016,.315,0x675e50);
  for(let i=-4;i<=4;i++){
    b.box([axis+.038*i,5.79],.019,.015,.009,5.357,0x998e7c,'metal');
    b.box([-2.056,3.016+i*.033],.019,3.8,.011,.012,0x968c7b,'metal');
  }
  above.box([-1.848,2.991],3.199,8.397,.941,.638,0xe1d8c8);
  above.box([-1.849,2.67],2.727,8.39,.041,.063,0x92897d);
  for(const x of [-3.162,-.738]){
    above.box([x,2.17],2.665,1.279,.044,.546,0x828079,'metal');
    above.box([x,2.17],2.633,1.168,.021,.466,0xfff7df,'lamp');
    for(let k=-6;k<=6;k++)above.box([x+.092*k,2.17],2.618,.011,.013,.458,0xbab8ac,'metal');
  }
}

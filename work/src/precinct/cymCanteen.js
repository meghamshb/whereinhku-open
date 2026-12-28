import {sign} from '../inside/fixtures.js';

// HKU Catering, /en/eateries/cymr/ (DSC02146 and 2858_CYM_Canteen_07).
// Local fit, not a surveyed plan. Glazing on z=0, service towards +z.
// Leave x=2..4.4 and the cross aisle z=7.7..10.4 free at walking height.
const iron=0x363334, steel=0xc2bfba, timber=0xc18d60;
const chairs=[0xd82834,0xf58032,0xece5da,0x84817c,0xea6528,0xb7232e,0xb5afaa];

function chair(b,x,z,side,tint){
  for(const s of [-1,1]){
    const u=x+s*.174;
    for(const t of [-1,1]){
      const v=z+t*.164;
      b.deck([x+s*.201,0,z+t*.207],[u,.432,v],.034,.034,timber);
    }
    b.deck([u,.419,z+side*.164],[u,.777,z+side*.222],.038,.038,tint);
  }
  b.box([x,z],.448,.422,.038,.403,tint);
  b.cushion([x,z+side*.213],.735,.434,.203,.035,tint,'solid',0,side*.15);
}

function table(b,x,z,row){
  b.box([x,z],.725,2.78,.048,.805,iron);
  b.box([x,z],.757,2.774,.016,.8,0xe0c4a5,'oak');
  for(const s of [-1,1]){
    const p=[x+s*.95,z];
    b.box(p,.023,.093,.046,.675,iron,'metal');
    b.post(p,.373,.656,.082,iron,'metal');
    for(let i=0;i<4;i++){
      const k=row*3+i+(s>0?2:0);
      chair(b,x+(i-1.5)*.68,z+s*(.598+.029*(k%3)),s,chairs[k%chairs.length]);
    }
  }
}

// A black tray with the dark sizzling plate, rice, sauce cup and orange drink.
function placeSetting(b,x,z){
  b.box([x,z],.775,.505,.02,.342,0x252124);
  b.post([x-.065,z],.803,.037,.272,0x322626);
  b.post([x-.065,z],.837,.031,.254,iron,'metal');
  b.post([x-.065,z],.854,.009,.221,0xe9ae47);
  b.oval([x-.065,z],.863,.158,.084,.153,0xffefd6);
  for(const [dz,d,h,c] of [[-.084,.079,.149,0xf4a322],[.078,.086,.055,0xfffaf0]]){
    b.post([x+.151,z+dz],.785+h/2,h,d,c);
  }
  b.post([x+.151,z+.078],.841,.003,.066,0x5e3321);
}

function canopy(b,x,slats){
  const p=[x,4.1];
  b.post(p,1.52,3.04,.85,0x996746,'oak');
  if(slats)b.post(p,2.35,1.38,.862,0xe3dfd4);
  b.post(p,3.14,.2,4.96,0x60493c);
  b.post(p,3.014,.052,4.77,timber,'oak');
  b.post(p,2.975,.026,3.72,slats?0x604535:0xefe6d5);
  for(let i=0;i<12;i++){
    const a=(i+.5)*Math.PI/6;
    b.post([x+2.08*Math.cos(a),4.1+2.08*Math.sin(a)],2.984,.009,.084,0xffedd3,'lamp');
  }
  if(!slats)return;
  for(let i=-10;i<=10;i++){
    const dz=i*.17, r=Math.sqrt(1.84**2-dz**2), light=Math.abs(i)===5;
    const gap=Math.sqrt(Math.max(0,.44**2-dz**2));
    for(const s of [-1,1]){
      b.box([x+s*(r+gap)/2,4.1+dz],2.925,r-gap,.074,.081,
        light?0xfff4df:timber,light?'lamp':'oak');
    }
  }
}

function overhead(b){
  for(const z of [1.1,4.1,7.1,9.7]){
    b.box([9.5,z],3.54,18.8,.076,.073,steel,'metal');
    for(const x of [1.5,4.5,7.5,10.5,13.5,16.5]){
      if(z===4.1 && x>6)continue;
      b.post([x,z],3.36,.29,.166,steel,'metal');
      b.post([x,z],3.211,.01,.142,0xfffaf1,'lamp');
    }
  }
  for(const x of [3.2,9,14.4]){
    b.box([x,5.5],3.625,.46,.127,10.8,0x918b84,'metal');
    b.pipe([x+.45,3.638,.1],[x+.45,3.638,10.9],.106,steel,'metal');
    for(const z of [2.4,5.6,8.8]){
      b.box([x,z],3.555,.39,.054,.92,iron);
      for(let i=-3;i<=3;i++)b.box([x+i*.052,z],3.516,.019,.024,.88,steel,'metal');
    }
  }
  canopy(b,8.95,false);
  canopy(b,14.4,true);
}

// The large food panels on the end wall have a warm ivory ground,
// yellow disks and overhead views of serving bowls. No invented offers.
function wallPanels(b,parent){
  const art=(g,w,h)=>{
    g.fillStyle='#eee1cb';g.fillRect(0,0,w,h);
    const disk=(x,y,r,t)=>{
      g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=t;g.fill();
    };
    for(let j=0;j<4;j++){
      const a=w*j/4;
      g.fillStyle=j%2?'#eac57a':'#f9efd7';g.fillRect(a,0,w/4-4,h);
      for(let i=0;i<9;i++)disk(a+((i*83+31)%197)*w/800,h*((.37*i+.09)%1),h*(.1+.046*(i%3)),i%2?'#efbf27':'#f5d970');
      for(let m=0;m<2;m++){
        const x=a+w*(m?.164:.069),y=h*(m?.653:.378),r=h*(m?.24:.335);
        disk(x+3,y+5,r,'#805736');disk(x,y,r,'#f7f4d9');disk(x,y,.84*r,'#c38a45');
        for(let k=0;k<37;k++){
          const t=k*2.4+j+m,p=Math.sqrt(k/38)*.69*r;
          disk(x+p*Math.cos(t),y+p*Math.sin(t),r*(.081+.039*(k%3)),
            ['#875326','#edc35a','#6c852e','#a83b20','#efead6','#99542b'][(k+j*2)%6]);
        }
      }
    }
  };
  for(const [x,n] of [[.106,1],[18.894,-1]]){
    b.box([x,5.371],1.551,.041,1.94,8.593,0x7b502c,'oak');
    sign(parent,[x+n*.026,5.371],[n,0],1.55,8.472,1.821,art,4.65,false,208);
    for(let i=0;i<7;i++){
      b.box([x+n*.272,1.65+i*1.24],2.651,.413,.043,.039,0x393531,'metal');
      b.post([x+n*.471,1.65+i*1.24],2.608,.111,.106,0x625648,'metal');
      b.post([x+n*.471,1.65+i*1.24],2.547,.015,.083,0xffefc4,'lamp');
    }
  }
}
function service(b,parent){
  b.box([9.5,11.32],.44,17.8,.88,1.05,iron);
  b.box([9.5,11.32],.92,18,.08,1.25,0x565053,'metal');
  b.box([9.5,11.26],2.65,18,.61,1.08,0x403636);
  b.box([9.5,11.26],2.325,17.84,.04,.65,steel,'brushed');
  for(let i=0;i<6;i++){
    const x=2+i*3;
    b.box([x,10.77],.382,2.96,.584,.05,0xae7958,'oak');
    b.box([x,11.27],2.297,2.47,.018,.138,0xffefd6,'lamp');
    b.box([x,13.31],.465,2.98,.93,.85,steel,'brushed');
    b.box([x,13.31],2.064,2.98,.46,.98,0xa7a49e,'brushed');
    for(const s of [-1,1]){
      b.box([x+s*.64,11.47],.991,1.15,.062,.57,steel,'brushed');
      b.box([x+s*.64,11.47],1.024,1.085,.009,.505,0x696764,'metal');
    }
  }
  for(let i=0;i<=6;i++)b.box([.5+i*3,11.55],1.635,.08,1.35,.105,steel,'metal');
  // Recessed stainless kitchen, pass shelves, counter lights and plate stacks.
  b.box([9.5,13.62],1.518,18.824,1.335,.036,0xbac4b9,'china');
  for(let i=0;i<6;i++){
    const x=2+i*3;
    b.box([x,12.978],1.596,2.87,.078,.36,0x9c9a8e,'brushed');
    b.box([x,12.958],1.55,2.711,.019,.083,0xffefd8,'lamp');
    b.box([x,13.203],2.243,2.963,.183,1.253,0x878b84,'brushed');
    for(const y of [1.092,1.642])for(let j=0;j<4;j++){
      const u=x+(j-1.5)*.477;
      b.post([u,12.884],y+.093,.166,.23,[0x525c53,0x94856e,0xe4d8ab,0x81796b][(j+i)%4],'metal');
      b.post([u,12.884],y+.184,.024,.245,0xadb0a5,'brushed');
      b.post([u,12.884],y+.213,.048,.04,iron);
    }
    b.box([x,11.103],1.54,2.899,.044,.349,steel,'brushed');
    b.box([x,11.047],1.51,2.664,.014,.151,0xfff2ca,'lamp');
    for(const dx of [-1.238,1.238])b.post([x+dx,11.056],1.234,.564,.032,steel,'metal');
    for(let k=0;k<6;k++)b.post([x+.796,11.014],.975+k*.024,.02,.228,0xf6f1da);
    b.box([x-.724,11.031],1.116,.224,.299,.103,0x48403d,'metal');
    b.box([x-.724,10.974],1.161,.183,.144,.012,0x89aea3);
  }
  sign(parent,[3.2,10.713],[0,-1],2.65,2.65,.39,(ctx,w,h)=>{
    ctx.fillStyle='#fff5e1';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.font='600 76px Arial, sans-serif';
    ctx.fillText('CYM Canteen',w/2,h/2);
  },6.8);
}

export function cymCanteen(b,parent){
  for(const [i,x] of [6.2,11.65,17.1].entries()){
    for(const [j,z] of [1.55,4.1,6.65].entries())table(b,x,z,3*i+j);
  }
  placeSetting(b,5.86,1.73);
  placeSetting(b,6.54,6.47);
  placeSetting(b,10.63,4.28);
  overhead(b);wallPanels(b,parent);
  service(b,parent);
}

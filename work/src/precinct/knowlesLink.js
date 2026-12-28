import {Group} from 'three';
import {Batch} from '../inside/batch.js';
import {sign} from '../inside/fixtures.js';
import {grid,gridYaw} from './grid.js';
import {entrance,ramp,steps,link,grade,ground,upper} from './knowlesGrade.js';
import {knowlesGlass} from './knowlesGlass.js';

// Plan metres, east to the right and north away from the viewer. All
// surfaces, nosings, landings and rails use the same section as the walk.
const plaster=0xf0eee4,steel=0xbbc0bc,graphite=0x424948,rail=0xa63324;
function each(profile,draw){
  for(let i=1;i<profile.length;i++){
    const [a,h]=profile[i-1],[e,k]=profile[i];
    draw(a,h,e,k);
  }
}
function slab(b,profile,south,north,key,tint){
  const z=-(north+south)/2;
  each(profile,(a,h,e,k)=>{
    const t=.18*Math.hypot(1,(k-h)/(e-a));
    b.deck([a,h-t,z],[e,k-t,z],north-south,.36,tint,key,.043);
  });
}
function tactile(b,a,h,e,k,n){
  for(const d of [-.114,-.038,.038,.114]){
    b.deck([a,h+.011,d-n],[e,k+.011,d-n],.026,.013,steel,'brushed');
  }
}
function studs(b,x,n,h,cols=6){
  for(let j=-2;j<=2;j++)for(let i=0;i<cols;i++)
    b.post([x+.067*j,-n+.067*(i-(cols-1)*.5)],h+.013,.014,.033,steel,'metal');
}
function handrail(b,profile,n,free){
  each(profile,(a,h,e,k)=>{
    b.pipe([a,h+.897,-n],[e,k+.897,-n],.048,steel,'brushed');
    const count=Math.ceil((e-a)/1.58);
    for(let i=0;i<count;i++){
      const u=i/count,x=a+u*(e-a),y=h+u*(k-h);
      b.post([x,-n],y+.448,.896,.033,steel,'metal');
      b.post([x,-n],y+.027,.044,.091,0x858b89,'metal');
    }
    if(free)b.pipe([a,h+.574,-n],[e,k+.574,-n],.032,steel,'metal');
  });
  for(const [x,h] of [profile[0],profile.at(-1)]){
    const end=x+(x===profile[0][0]?-.186:.186);
    b.pipe([x,h+.897,-n],[end,h+.897,-n],.049,rail);
    b.pipe([end,h+.897,-n],[end,h+.677,-n],.05,rail);
    b.pipe([end,h+.677,-n],[x,h+.677,-n],.05,rail);
    b.post([x,-n],h+.445,.9,.036,steel,'metal');
  }
}
function approach(b){
  // The ground lobby continues at right angles into both banks.
  b.box([91.488,-28.339],ground-.184,9.957,.368,15.316,0xf3e6d2,'paving');
  b.box([91.488,-28.339],ground+3.07,9.957,.196,15.316,plaster,'ceiling');
  b.box([86.524,-28.34],ground+1.421,.188,3.22,15.34,plaster,'tile');
  b.box([91.497,-20.62],ground+1.452,10.106,3.121,.18,plaster);
  slab(b,entrance,35.98,40.83,'tile',0xd8d4c8);
  handrail(b,entrance.slice(0,-1),40.12,true);
  // End the south return before the crossing to the two lift banks.
  handrail(b,[...entrance.slice(0,2),[92.75,grade(entrance,92.75)]],36.56,true);
  // Close the wedge to the recessed arcade without blocking the side turn.
  b.box([89.557,-36.075],ground+.479,6.35,1.122,.21,plaster,'tile');
  each(entrance,(a,h,e,k)=>tactile(b,a,h,Math.min(93.26,e),k,38.23));
  for(const x of [87.132,92.963,93.47])studs(b,x,38.23,grade(entrance,x));
  for(const x of [93.356,93.432,93.508,93.584])b.box([x,-36.745],ground+.011,.026,.013,2.561,steel,'brushed');
  // TELI 63, curved translucent canopy supported by grey tiled piers.
  for(const x of [86.908,89.528,92.319]){
    for(const n of [36.26,40.544]){
      const y=grade(entrance,x);
      b.box([x,-n],(y+83.632)/2,.296,83.632-y,.319,0xc5c6c2,'mosaic');
    }
    const at=t=>[x,83.583+.713*Math.sin(t),-38.4+2.128*Math.cos(t)];
    for(let j=0;j<12;j++)b.pipe(at(Math.PI*j/12),at(Math.PI*(j+1)/12),.079,graphite,'metal');
  }
  const skin=t=>[89.642,83.64+.721*Math.sin(t),-38.4+2.165*Math.cos(t)];
  for(let j=0;j<12;j++)b.deck(skin(j*Math.PI/12),skin((j+1)*Math.PI/12),6.538,.047,0xe2e5e0,'frost',.012);
}
function rise(b){
  slab(b,ramp,38.24,40.84,'tile',0xe7decd);
  handrail(b,ramp,40.23,false);
  handrail(b,ramp,38.509,false);
  // Solid stepped divider between the parallel stair and ramp.
  each(ramp,(a,h,e,k)=>{
    const mid=(a+e)/2;
    b.deck([a,h+.724,-38.24],[e,k+.724,-38.24],.309,.077,0xd3cfc3,'tile',.02);
    b.deck([a,h-.265,-38.24],[e,k-.265,-38.24],.261,1.968,plaster,'plaster',.047);
    b.box([mid,-38.24],ground-.035,e-a,.54,.245,plaster);
  });
  for(const n of [36.378,37.977])handrail(b,steps.slice(1),n,false);
  each(steps,(a,h,e,k)=>{
    if(k===h){
      slab(b,[[a,h],[e,k]],35.98,38.24,'tile',0xe7ddca);
      return;
    }
    const run=(e-a)/6;
    for(let i=0;i<6;i++){
      const x=a+run*i,y=h+(k-h)*(i+1)/6;
      // Terminate the dark strip at the same riser the foot uses.
      b.box([x+run/2,-37.11],y-.197,run,.394,2.262,0xddd4c4,'tile');
      b.box([x+.039,-37.11],y+.003,.078,.008,2.243,0x504c46);
    }
    for(const [x,y] of [[a-.31,h],[e+.35,k]])studs(b,x,37.126,y,21);
  });
  // Sea-green glazed wall beside the stairs. Leave the ramp side open.
  b.box([103.229,-36.024],82.106,15.743,4.482,.205,plaster);
  for(let i=0;i<8;i++){
    const x=95.49+i*1.934;
    b.box([x+.947,-36.147],81.873,1.888,3.475,.073,0x82a69a,'glass');
    b.box([x-.008,-36.148],81.873,.02,3.475,.074,graphite,'metal');
  }
  b.box([103.217,-36.191],83.581,15.454,.093,.073,steel,'brushed');
}
function landing(b,parent){
  // Through the vertical fins there is a real view of the city, not a
  // printed panorama. The wall below follows the incline of the passage.
  for(const profile of [entrance,ramp,[[109.68,upper],[115.43,upper]]]){
    each(profile,(a,h,e,k)=>{
      b.deck([a,h+.115,-40.635],[e,k+.115,-40.635],.219,1.303,plaster,'plaster',.031);
      b.deck([a,h+.795,-40.635],[e,k+.795,-40.635],.268,.091,steel,'brushed',.014);
    });
  }
  for(let j=0;j<28;j++){
    const x=93.097+j*.822,y=grade(ramp,x);
    // Short blades on the parapet within the opening. Keep the piers
    // at either end continuous from the sill to the soffit.
    const open=x>100.16&&x<111.79,cap=open?y+1.131:84.194;
    b.box([x,-40.672],(cap+y+.49)/2,.15,cap-y-.49,.415,0xf5f4ee,'metal');
    if(open)b.box([x+.411,-40.585],y+.813,.666,.624,.079,0x88a4af,'glass');
  }
  b.box([106.017,-41.546],80.505,12.046,.184,1.93,0x8e918e,'tile');
  for(const n of [36.151,40.656])b.box([101.268,-n],83.989,28.354,.489,.279,plaster,'tile');
  b.box([104.164,-38.417],84.314,23.034,.238,4.866,plaster,'ceiling');
  b.box([113.328,-32.294],84.314,4.917,.238,7.634,plaster,'ceiling');
  // Close-set parallel blades over the two flights, with recessed
  // lighting running between them up to the glazed corner.
  b.box([106.184,-38.417],84.167,18.272,.036,4.478,0x64635e);
  for(let i=0;i<86;i++){
    const x=97.119+i*.213;
    b.box([x,-38.417],84.066,.042,.172,4.503,0xe1e3e2,'metal');
    if(i%6===1)b.box([x+.101,-38.4],84.122,.053,.035,4.29,0xffffef,'lamp');
  }
  // Preserve the separate G/F core below the back of the timber sign.
  b.box([111.016,-32.245],82.027,.319,4.491,7.691,plaster,'plaster');
  b.box([111.013,-32.013],82.946,.356,2.666,6.054,0x61412f);
  slab(b,[[109.68,upper],[115.44,upper]],35.989,40.84,'paving',0xfff6e9);
  slab(b,[[111.047,upper],[115.731,upper]],28.52,35.989,'paving',0xfff6e9);
  b.box([115.581,-35.546],upper-.182,.326,.36,1.068,0xfff6e9,'paving');
  tactile(b,109.816,upper,113.477,upper,39.37);
  studs(b,113.68,39.37,upper);
  for(const d of [-.114,-.038,.038,.114])b.box([113.68+d,-35.883],upper+.011,.026,.013,6.567,steel,'brushed');
  studs(b,113.68,32.397,upper);
  // UG is a level identifier, not the name or number of an exhibition.
  b.box([110.92,-36.168],82.993,.413,2.44,.406,plaster);
  sign(parent,[110.704,-36.169],[-1,0],83.203,.31,.211,(g,w,h)=>{
    g.font='600 '+h*.756+'px Arial';g.fillStyle='#494744';g.textAlign='center';
    g.fillText('UG',w*.5,h*.787,w*.91);
  },1.47,true,132);
  for(const x of [94.169,97.299,100.473,103.903,107.302,110.339,113.405]){
    for(const n of [37.193,39.666]){
      b.post([x,-n],84.067,.233,.133,graphite,'metal');
      b.post([x,-n],83.945,.016,.1,0xfff4d9,'lamp');
    }
  }
  // Black conduit and square spots outside the glass corner.
  for(const x of [114.19,114.873]){
    b.pipe([x,84.079,-35.53],[x,84.079,-40.673],.047,graphite,'metal');
    for(const n of [36.091,37.997,39.961]){
      b.box([x,-n],83.978,.141,.192,.141,graphite,'metal');
      b.box([x,-n],83.879,.11,.012,.11,0xfff0d6,'lamp');
    }
  }
}
function crossing(b){
  const floor=e=>grade(link,e);
  slab(b,link.slice(1),28.52,35.244,'paving',0xfff6e9);
  each(link,(a,h,e,k)=>tactile(b,a,h,e,k,32.397));
  // Graded sills and level window heads. The first bay on the right in
  // the reverse direction is occupied by the Glass Room.
  for(const [a,e,n] of [[111.139,128.813,28.61],[119.025,128.813,35.161]]){
    const count=Math.ceil((e-a)/1.287);
    const width=(e-a)/count;
    for(let i=0;i<count;i++){
      const x=a+i*width,m=x+width/2;
      const y=floor(x),k=floor(x+width),h=(y+k)/2,head=83.384;
      b.deck([x,y+.237,-n],[x+width,k+.237,-n],.209,.928,0xe0dfd2,'tile',.012);
      b.deck([x,y+.713,-n],[x+width,k+.713,-n],.285,.05,steel,'metal',.014);
      b.box([x,-n],(head+y)/2,.061,head-y,.123,graphite,'metal');
      b.box([m,-n],(head+h+.693)/2,width,head-h-.641,.032,0x94aaa9,'window');
      b.box([m,-n],h+1.509,width,.046,.102,graphite,'metal');
      b.box([m,-n],83.881,width+.006,1.04,.207,plaster);
    }
  }
  for(const [a,e,n] of [[120.22,122.55,35.008],[116.44,119.49,28.778],[124.64,126.128,28.778]]){
    const x=(a+e)/2,y=floor(x)+1.348;
    b.box([x,-n],y,e-a+.119,1.389,.069,steel,'brushed');
    b.box([x,-n+(n<32?-.055:.055)],y,e-a,1.278,.049,0x295b50,'solid');
  }
  for(let j=0;j<2;j++){
    const a=115.73+j*6.54;
    b.box([a+3.269,-31.897],84.199-j*.167,6.549,.205,6.713,plaster,'ceiling');
  }
  for(let i=0;i<43;i++){
    const x=115.891+i*.302;
    b.box([x,-31.901],83.996-(i>21?.167:0),.041,.216,6.499,0xf3f1ea,'metal');
    if(i%9===2)for(const n of [30.753,33.49]){
      b.post([x,-n],83.929-(i>21?.167:0),.193,.144,graphite,'metal');
      b.post([x,-n],83.831-(i>21?.167:0),.012,.115,0xfff7df,'lamp');
    }
  }
  // Raised metal map by the tactile junction, facing the timber wall.
  const x=119.437,h=floor(x);
  b.box([x,-35.028],h+1.276,.764,1.148,.111,0x403f3c,'metal');
  b.box([x,-34.962],h+1.276,.704,1.094,.023,0xaaa7a1,'brushed');
  for(const [u,y,w,d] of [[-.208,1.424,.187,.298],[.102,1.397,.286,.184],
      [-.188,1.12,.245,.296],[.16,1.06,.169,.215],[.084,1.619,.397,.145]]){
    b.box([x+u,-34.94],h+y,w,d,.017,graphite,'metal');
  }
  for(const q of [-.044,.022,.088])b.box([x+q,-33.866],h+.011,.029,.013,2.467,steel,'brushed');
  studs(b,x,32.397,h);
}

export function knowlesLink(parent){
  const hall=new Group(),[x,n]=grid(0,0,0);
  hall.name='Knowles · lower arcade to UG and bridge';
  hall.position.set(x,0,-n);hall.rotation.y=gridYaw;
  const b=new Batch(hall);
  approach(b);rise(b);landing(b,hall);crossing(b);
  b.flush(true);
  const gallery=new Group();
  gallery.name='Knowles UG01 · Glass Room';
  gallery.position.set(115.42,upper,-35.1);
  const displays=new Batch(gallery,b.shared);
  knowlesGlass(displays,gallery);displays.flush(true);
  hall.add(gallery);parent.add(hall);
  hall.traverse(o=>{
    if(!o.isMesh)return;
    Object.assign(o.userData,{district:true,place:'KB'});
    if(o.parent===gallery||o.userData.print){
      o.userData.noTrace=true;o.castShadow=false;
      o.raycast=()=>{};
    }
  });
  const [cx,cn]=grid(115.42,35.1,upper);
  return eye=>{
    gallery.visible=Math.abs(eye.y-upper)<10&&(eye.x-cx)**2+(eye.z+cn)**2<61**2;
  };
}

import {idsLeaves} from './idsDoor.js';
import {joinery} from './leClassroom.js';
import {sign} from './fixtures.js';
import {idsSeats} from './idsSeats.js';

const both=[-1,1],front=[0,1],white=0xffffff,ivory=0xf7f5ec,black=0x202123,steel=0xb9bcbf;
const oak=0xd8b474,screen=0x2e3134;
const fascia=2.934;

function exitSign(b,at,n){
  const unit=joinery(b,at,n);
  unit(0,2.561,.086,.512,.223,.098,steel,'metal');
  sign(b.parent,[at[0]+.14*n[0],at[1]+.14*n[1]],n,2.561,.479,.196,(ctx,w,h)=>{
    ctx.fillStyle='white';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#059585';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold '+Math.round(h*.524)+'px Arial, sans-serif';
    ctx.fillText('EXIT 出口',w/2,h*.538,w*.935);
  },2.45);
}

function boardWall(b,{venue:v}){
  const {x,y,w,h}=v.board;
  const part=joinery(b,[0,0],front);
  part(x,y,.049,w+.066,h+.048,.068,steel,'brushed');
  part(x,y,.081,w,h,.022,0xf8fafa,'labPaint');
  part(x,y-h/2,.088,w+.038,.023,.058,steel,'metal');
  for(const side of both)for(const j of both)
    part(x+side*(w/2-.01),y+j*(h/2-.01),.098,.019,.019,.011,0x77787a,'metal');
  part(2.396,1.246,.128,.063,.094,.028,0x97938a);
  const {at,w:span}=v.doors[0],door=joinery(b,at,front);
  idsLeaves(b,at,front,span,false);
  for(const [u,y,c] of [[.946,1.337,0x354c48],[.866,1.213,0xaa2d28]]){
    door(u,y,.056,.1,.116,.055,c);
    door(u,y+.011,.088,.064,.03,.012,white);
  }
  exitSign(b,at,front);
}

// The side door is visible in the room photo. There is no evidence
// tying it to a publicly accessible route, so it stays in the shell.
function sideDoor(b,x){
  const at=[x,2.941],n=[-1,0],part=joinery(b,at,n);
  part(0,1.153,.036,1.313,2.307,.076,0xd1cfc2);
  part(0,1.114,.076,1.195,2.227,.031,0xf5f3ee,'labPaint');
  part(-.318,1.314,.093,.147,1.257,.028,0x53605e,'glass');
  part(-.036,1.048,.13,.929,.091,.082,screen);
  part(-.207,1.058,.177,.356,.076,.019,0xad483f);
  part(.046,1.786,.096,.213,.296,.009,white);
  part(.046,1.844,.102,.197,.042,.004,0x529188);
  exitSign(b,at,n);
}

function wallDetails(b,{venue:v,w,d}){
  for(const s of both){
    const x=s*w/2,n=[-s,0];
    const wall=joinery(b,[x,0],n);
    for(const z of s===1?[1.056,4.437,8.286]:[1.052,2.578,8.316]){
      const u=z*s;
      wall(u,fascia/2,.041,.62,fascia,.077,oak,'veneer');
      for(let j=-8;j<=8;j++)wall(u+.034*j,fascia/2,.08,.006,fascia,.012,0xb99050,'oak');
    }
    wall(1.253*s,2.479,.126,.317,.421,.224,0xe5e3db);
    wall(1.253*s,2.479,.236,.279,.367,.024,0xd2d2ca,'fibre');
    // Narrow expansion joints in the white storage wall.
    if(s===1)for(let z=4.52;z<d;z+=1.116){
      wall(z,1.417,.033,.011,2.834,.012,0xb2aca1);
      wall(z+.031,1.061,.057,.021,.131,.044,steel,'metal');
    }
  }
  const {x,z,w:width,d:depth}=v.cabinet;
  b.box([x,z],.51,width,1.02,depth,0xdddcd4,'labPaint');
  b.box([x,z],1.033,width+.023,.034,depth+.025,ivory);
  b.box([x+width*.5,z+.343],.499,.012,.894,.535,0x2f3132);
  b.post([x+width*.5,z+.34],.36,.582,.176,0xaa2325);
  b.post([x+width*.5,z+.34],.689,.088,.054,black);
  b.post([x+.052,z-.218],1.209,.318,.097,0x72a39f);
  b.post([x+.052,z-.218],1.369,.025,.098,black);
  const side=-w/2;
  b.pipe([side+.05,2.177,2.578],[side+.134,2.177,2.578],.369,steel,'metal');
  sign(b.parent,[side+.138,2.578],[1,0],2.177,.338,.338,(ctx,w,h)=>{
    ctx.translate(w/2,h/2);
    ctx.fillStyle='#f7f6ef';ctx.beginPath();ctx.arc(0,0,w/2,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#393934';
    for(let i=0;i<60;i++){
      ctx.fillRect(-1.6,-w*.475,i%5?2:4,i%5?5:13);
      ctx.rotate(Math.PI/30);
    }
    ctx.rotate(.77);ctx.fillRect(-3,-h*.393,6,h*.434);
    ctx.rotate(-2.285);ctx.fillRect(-4,-h*.238,8,h*.284);
  },1);
}

function consoleUnit(b,{x,z,w,d}){
  const part=joinery(b,[x,z],front);
  part(0,1.003,0,w,.046,d,0xf3f1ed,'labPaint');
  for(const side of both){
    part(side*.948,.501,0,.053,1.003,d-.046,0xe2e2de,'labPaint');
    part(side*.941,.053,0,.082,.104,d-.037,steel,'metal');
  }
  part(-.153,.71,.321,1.516,.524,.077,0xe5e6e4);
  part(.707,.502,.043,.417,.972,.651,0xdddeda,'labPaint');
  part(.707,.488,.374,.404,.91,.031,ivory,'labPaint');
  part(.584,.764,.4,.024,.027,.032,0x544d44,'metal');
  sign(b.parent,[x-.177,z+.363],front,.795,1.068,.157,(ctx,W,H)=>{
    ctx.fillStyle='#292d2f';ctx.textAlign='center';
    ctx.font='600 '+H*.324+'px Arial';ctx.fillText('HKU',W/2,H*.414);
    ctx.font='700 '+H*.397+'px Arial';ctx.fillText('Institute of Data Science',W/2,H*.868,W*.97);
  },6.8,true);
  // Articulated monitor, keyboard, control panel and gooseneck.
  const arm=[[.841,1.021],[.841,1.314],[.667,1.423],[.512,1.348]];
  for(let i=1;i<arm.length;i++){
    const [p,q]=arm[i-1],[u,v]=arm[i];
    b.pipe([x+p,q,z],[x+u,v,z],.058,black);
  }
  b.cushion([x+.551,z-.062],1.38,.462,.279,.056,screen,'solid',-.124,-.182);
  b.cushion([x+.55,z-.025],1.376,.159,.087,.033,black,'solid',-.124,-.182);
  part(.236,1.039,-.249,.433,.026,.174,black);
  part(-.394,1.073,.145,.292,.102,.107,0xdce0df,'labPaint');
  part(-.572,1.041,-.046,.123,.029,.098,black);
  b.pipe([x-.572,1.044,z-.046],[x-.647,1.397,z-.1],.013,screen);
  b.pipe([x-.647,1.397,z-.1],[x-.724,1.501,z-.113],.017,screen);
  b.oval([x-.727,z-.113],1.5,.036,.049,.034,black);
}

function recessed(b,x,z,y){
  b.post([x,z],y,.018,.169,0xbcbab0,'metal');
  b.post([x,z],y-.011,.013,.136,white,'lamp');
}

function ceiling(b,{w,d,height:h}){
  b.box([0,d/2],h,w,.106,d,0x212326,'plaster');
  // The central channel and side service runs have black soffits.
  const mid=.712;
  for(const x of [-2.921,-2.824,.186,1.238,4.263,4.356])
    b.box([x,d/2],3.253,.052,.068,d,black,'metal');
  for(const s of both){
    const edge=mid+s*3.573;
    const width=w/2-s*edge;
    const side=edge+s*width/2;
    b.box([side,d/2],3.153,width,.438,d,ivory,'plaster');
    for(let z=.664;z<d;z+=1.285){
      recessed(b,edge+s*.404,z,fascia);
      if(s<0)recessed(b,side-.472,z,fascia);
    }
  }
  for(let i=0;i<9;i++){
    const z=.745+i*1.306;
    b.box([mid,z],3.302,7.15,.053,.042,0x454748,'metal');
    b.box([mid,z+.642],3.094,7.154,.036,.594,black,'metal');
    for(const side of both){
      const x=mid+side*2.02;
      b.box([x,z],2.986,3.051,.108,.698,0xf4f3e9,'plaster');
      for(const u of [-1.011,0,1.011])recessed(b,x+u,z,fascia);
      if(i%3===1)b.post([x+side*.492,z],fascia,.019,.187,0xc9c8c0,'fibre');
      if(i%3===0){
        b.box([x,z+.549],3.033,2.946,.035,.205,0x55595a,'metal');
        for(let j=-2;j<=2;j++)b.box([x,z+.55+j*.038],3.014,2.87,.01,.013,black);
      }
      for(const u of [-1.229,1.229])b.post([x+u,z],3.158,.323,.014,steel,'metal');
    }
    b.post([mid,z],3.042,.238,.126,0xcdcecb,'metal');
    b.post([mid,z],2.922,.011,.116,white,'lamp');
  }
  for(const x of [-1.151,2.561]){
    const z=5.941;
    b.post([x,z],3,.687,.037,black,'metal');
    b.box([x,z],2.832,.182,.151,.16,black);
    b.box([x,z],2.701,.531,.168,.452,0xd6d9d7,'labPaint');
    b.pipe([x+.114,2.693,z-.25],[x+.114,2.693,z-.215],.128,0x20252a,'glass');
    for(let j=0;j<19;j++)b.box([x-.223+j*.013,z+.228],2.7,.005,.081,.009,0x767a7c);
  }
  for(const [x,z] of [[.489,.724],[1.119,7.541]]){
    b.post([x,z],3.113,.512,.029,screen,'metal');
    b.box([x,z],2.897,.152,.072,.128,black,'metal');
    b.box([x,z],2.824,.158,.076,.167,steel);
    b.oval([x,z],2.765,.134,.143,.151,0x43474a,'glass');
    b.pipe([x,2.757,z+.053],[x,2.757,z+.101],.066,0x17222b,'glass');
  }
}

export function idsShell(b,plan){
  const {venue:v,w,d,height:h}=plan;
  b.plate(v.outline,0,0xe6eacb,'stageWood');
  const floor=b.material('stageWood');
  floor.userData.floorSheen=.06;
  floor.bumpScale=.00039;floor.roughness=.54;
  for(const s of both){
    b.box([s*(w/2+.043),d/2],h/2,.086,h,d,ivory,'plaster');
    b.box([s*(w/2-.022),d/2],.056,.044,.112,d,0x706e64);
  }
  for(const z of [-.041,d+.041])b.box([0,z],h/2,w,h,.082,ivory,'plaster');
  b.box([0,d-.024],.051,w,.106,.052,steel,'metal');
  b.box([0,v.stripe],.002,w,.003,.031,0xeebd1e);
  b.box([0,v.stripe+.037],.002,w,.003,.036,steel,'brushed');
  ceiling(b,plan);
  wallDetails(b,plan);
  boardWall(b,plan);
  sideDoor(b,w/2);
  consoleUnit(b,v.desk);
  idsSeats(b,plan);
}

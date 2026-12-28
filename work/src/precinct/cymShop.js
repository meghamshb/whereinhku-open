import {DoubleSide} from "three";
import {sign} from '../inside/fixtures.js';

// HKU TELI ChongYuetMingAmenitiesCentre node 4, faces 0 and 3.
// The deeper aisles and the depth of the trolley recess are approximate.
const steel=0xb9b7af, trim=0x756f65, blue=0x123ba7;
const stock=[0xb23e28,0xffc445,0xece0bd,0x548564,0xe68036,0x47699c,0xecd896,0x9d543d];

function frontage(b,parent){
  b.box([4.15,.135],2.785,8.3,.594,.27,0x383c49,'metal');
  b.box([4.15,-.024],2.783,8.28,.568,.069,blue,'lamp');
  sign(parent,[4.15,-.062],[0,-1],2.783,8.26,.561,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#082483');g.addColorStop(.54,'#154eff');g.addColorStop(1,'#082499');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='white';c.textBaseline='middle';c.textAlign='center';
    c.shadowColor='#adcfff';c.shadowBlur=6;
    c.font='bold 49px sans-serif';c.fillText('百 佳 超 級 市 場',w*.28,h*.54,w*.42);
    c.font='bold 63px Arial, sans-serif';c.fillText('PARKnSHOP',w*.75,h*.55,w*.45);
  },14.72,false,84);

  // The kit's glass material is opaque. Print the translucent film directly
  // on a clear pane so stock stays visible through the shopfront.
  for(const [lo,hi,z] of [[0,3.39,.09],[5.21,6.48,.09],[6.48,8.3,.87]]){
    const x=(lo+hi)/2,w=hi-lo;
    sign(parent,[x,z],[0,-1],1.25,w,2.5,(c,W,H)=>{
      c.fillStyle='rgba(162,201,222,.17)';c.fillRect(0,0,W,H);
      c.fillStyle='rgba(237,152,24,.83)';c.fillRect(0,H*.54,W,H*.46);
      c.strokeStyle='rgba(255,246,188,.48)';c.lineWidth=2;
      for(let i=0;i<W+35;i+=35)for(let j=H*.61;j<H;j+=35){
        c.beginPath();c.arc(i,j,14,0,Math.PI*2);c.stroke();
      }
      c.fillStyle='#ffdb68';c.fillRect(0,H*.56,W,4);
    },w/2.5,false,256).material.side=DoubleSide;
    for(const y of [.065,.63,1.16,2.45])
      b.box([x,z],y,w,y<.1 ? .13 : .068,.105,trim,'brushed');
    const bays=Math.ceil(w/1.25);
    for(let i=0;i<=bays;i++){
      const u=lo+.03+(w-.06)*i/bays;
      b.box([u,z],1.25,.06,2.5,.13,steel,'brushed');
      b.box([u,z-.067],1.25,.036,2.5,.004,trim,'metal');
    }
  }
  b.box([6.45,.51],1.25,.06,2.5,.72,trim,'brushed');
  b.box([7.39,.57],2.788,1.82,.6,.6,0xe6e0d7);
  for(const x of [3.38,5.22]){
    b.box([x,.19],1.23,.11,2.46,.19,steel,'brushed');
    b.box([x,.088],1.23,.034,2.46,.016,0x494844,'metal');
  }
  // Hanging yellow placards seen below the light box, without guessed copy.
  for(const x of [2.87,3.61,4.35,5.09]){
    b.box([x,-.044],2.39,.55,.241,.009,0xf2dc54);
    for(let j=0;j<3;j++)b.box([x-.172+j*.169,-.051],2.406,.124,.133,.004,[0xeec139,0xcb8231,0xa0b839][j]);
    b.box([x,-.051],2.319,.439,.012,.004,0x946434);
  }
}

function trolley(b,x){
  const z=.435;
  b.box([x,z],.15,.71,.06,.65,trim,'metal');
  for(const s of [-1,1]){
    const u=x+s*.34;
    for(const v of [z-.31,z+.31]){
      b.pipe([u,.15,v],[u,1.74,v],.024,steel,'metal');
      b.pipe([u-.031,.062,v],[u+.031,.062,v],.124,0x343339);
      b.box([u,v],.112,.028,.068,.04,steel,'metal');
    }
    for(const y of [.53,1.16,1.74])
      b.box([u,z],y,.021,.021,.63,steel,'metal');
    for(let i=-2;i<=2;i++)
      b.box([u,z+i*.105],.95,.009,1.56,.009,steel,'metal');
  }
  for(const y of [.52,1.12,1.74])
    b.box([x,z+.31],y,.68,.022,.022,steel,'metal');
  for(let i=-3;i<=3;i++)
    b.box([x+i*.087,z+.31],.95,.009,1.56,.009,steel,'metal');
  for(let i=0;i<2;i++){
    b.box([x,z],.33+i*.32,.58,.30,.51,0x6c7782);
    b.box([x,z],.46+i*.32,.61,.044,.54,0x929da4);
  }
}

// Each shelf faces the main aisle or the entrance. Group adjacent packs
// into runs and vary their height and setback to break up the skyline.
function rack(b,x,z,n,width,seed){
  const box=(u,y,v,w,h,d,color,key)=>b.box([x+u*n[1]+v*n[0],z-u*n[0]+v*n[1]],y,w,h,d,color,key,n);
  box(0,.09,0,width,.18,.48,0x514e49,'metal');
  box(0,1,-.215,width,1.72,.05,0x88796a);
  for(const s of [-1,1])box(s*(width/2-.019),1,0,.038,1.78,.46,steel,'metal');
  const count=Math.round(width/.205),step=(width-.09)/count;
  for(let row=0;row<5;row++){
    const y=.19+row*.34;
    box(0,y,.01,width,.033,.51,0xe6ded0,'metal');
    box(0,y,.27,width,.041,.013,row%2?0xdf932a:0xf4e8be);
    for(let i=0;i<count;i++){
      const k=seed+row*7+i,h=.19+((k*13)%6)*.018;
      const u=(i-(count-1)/2)*step,v=.043-(k%3)*.013;
      const tint=stock[(seed+row*3+Math.floor(i/2))%stock.length];
      if((seed+row)%4===0){
        const p=[x+u*n[1]+(v+.097)*n[0],z-u*n[0]+(v+.097)*n[1]];
        b.post(p,y+.017+h*.414,h*.828,step*.693,tint);
        b.post(p,y+.017+h*.928,h*.172,step*.41,0xeee8df);
        b.post(p,y+.017+h*.488,h*.218,step*.71,0xdde6d2);
      }else{
        box(u,y+.017+h/2,v,step-.012,h,.33,tint);
        if(k%3!==0)box(u,y+h*.64,v+.168,step-.032,.056,.007,0xffedcc);
        else box(u,y+h*.51,v+.168,step*.611,.089,.007,stock[(k+4)%stock.length]);
      }
      if(i%2===0)box(u,y,.279,.092,.03,.004,0xfffced);
    }
  }
}

export function cymShop(b,parent){
  frontage(b,parent);
  trolley(b,6.95);trolley(b,7.82);
  for(const [x,dir] of [[.32,1],[3.08,1],[5.52,-1],[7.98,-1]]){
    for(let i=0;i<2;i++)rack(b,x,2.86+i*2.4,[dir,0],2.38,Math.round(x*8)+i);
  }
  for(const x of [2.89,5.71])rack(b,x,1.39,[0,-1],.92,Math.round(x*3));
  for(let i=0;i<4;i++)rack(b,1.09+i*2.04,7.79,[0,-1],2.02,i*3);
  for(const z of [1.24,3.99,6.74]){
    for(const x of [1.56,4.3,6.94]){
      b.box([x,z],3.284,.48,.069,1.89,0x847c70,'metal');
      for(const dx of [-.105,.105])
        b.box([x+dx,z],3.246,.146,.01,1.8,0xfff9e9,'lamp');
    }
    for(const x of [2.89,5.71]){
      b.post([x,z],3.295,.05,.216,trim,'metal');
      b.post([x,z],3.264,.012,.165,0xffe1ae,'lamp');
    }
  }
}

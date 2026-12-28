import {FrontSide,Shape} from 'three';
import {onPlan} from './grid.js';
import {sign} from '../inside/fixtures.js';

// The packed 1/F model has a solid plate and a complete painted wall
// directly behind each glass pair. Match just the two end boxes in the
// original survey coordinates, preserving the return walls and lift trim.
export function trimKnowlesLobby(shape,{place,m}){
  if(place!=='KB:hall1'||!['metal','paint','frosted'].includes(m))return;
  const p=shape.attributes.position;
  const cut=new Uint8Array(p.count);
  for(let i=0;i<p.count;i++){
    const [e,n]=onPlan(p.getX(i),p.getZ(i));
    const edge=Math.abs(e-106.02);
    if(m==='paint'){
      if(edge>4.60&&edge<4.71&&(Math.abs(n-30.505)<.002||Math.abs(n-33.575)<.002))cut[i]=1;
    }else if(edge>4.55&&edge<4.64&&n>31.07&&n<33.01&&p.getY(i)<86.85)cut[i]=1;
  }
  const ids=shape.index.array,keep=[],cover=[];
  for(let i=0;i<ids.length;i+=3){
    const selection=cut[ids[i]]&&cut[ids[i+1]]&&cut[ids[i+2]]?cover:keep;
    selection.push(ids[i],ids[i+1],ids[i+2]);
  }
  if(cover.length){
    // A draw range alone still feeds the secondary ray atlas the original
    // opaque plates. Separate the distant closure from the retained wall.
    const far=shape.clone();
    far.setIndex(cover);shape.setIndex(keep);
    return far;
  }
}

function exhibit(ctx,w,h){
  // Keep the display structure from TELI MC_KB_07 without reproducing
  // old tenant logos or implying that the hub is still based here.
  ctx.fillStyle='#e7bd17';ctx.fillRect(0,0,w,h);
  const colours=['#167d7e','#334464','#986147','#732f39','#8a9f67'];
  for(let row=0;row<4;row++)for(let col=0;col<7;col++){
    const i=row*7+col,x=w*(.025+col*.137),y=h*(.071+row*.222);
    const a=w*.12,d=h*.204;
    ctx.fillStyle='#34332a';ctx.fillRect(x,y,a,d);
    ctx.fillStyle='#faf8f1';ctx.fillRect(x+1,y+1,a-2,d-2);
    ctx.fillStyle=colours[(i*3+row)%5];
    if(i%2)ctx.fillRect(x+a*.17,y+d*.25,a*.66,d*.18);
    else{ctx.beginPath();ctx.arc(x+a*.5,y+d*.34,d*.192,0,Math.PI*2);ctx.fill()}
    ctx.fillStyle='#ffd230';ctx.fillRect(x+1,y+d*.65,a-2,d*.32);
    ctx.fillStyle='#504b3c';ctx.fillRect(x+a*.07,y+d*.72,a*.46,1.5);
    ctx.fillRect(x+a*.07,y+d*.8,a*.69,1.5);
  }
}

function portal(b,west){
  const x=west?4.55:-4.59,side=west?1:-1;
  const n=[-side,0],tone=west?0xf1c914:0xe8b3b0,steel=0xbbc0c0;
  const panel=(u,y,t,w,h,d,col,key='solid')=>b.box([x+side*t,1.05+u],y,w,h,d,col,key,n);
  // Back the closed glazing with a shallow enclosed reveal. No public
  // entry to KB132 is known here. Nothing changes the walking surface.
  for(const s of [-1,1]){
    panel(s*1.247,1.358,.084,.582,2.716,.096,tone);
    panel(s*.945,1.096,.428,.074,2.192,.84,0xb9b6ae);
    panel(s*.935,1.096,-.014,.053,2.192,.068,steel,'metal');
    panel(s*.022,1.096,-.015,.037,2.192,.038,steel,'metal');
    panel(s*.472,.046,-.006,.893,.063,.043,0x838481,'metal');
  }
  panel(0,2.454,.084,1.936,.526,.096,tone);
  panel(0,2.168,-.014,1.92,.054,.068,steel,'metal');
  panel(0,1.091,.851,1.902,2.182,.046,west?0x656661:0xa9a9a4);
  panel(0,.003,.433,1.878,.018,.835,0xa4a59a);
  panel(0,2.181,.433,1.888,.036,.841,0xecebe7);
  panel(0,2.148,.554,1.202,.024,.201,0xfffcf0,'lamp');
  for(const s of [-1,1]){
    panel(s*.657,1.099,.809,.054,2.167,.037,0x777d7d,'metal');
    // Rounded pull and return brackets on the meeting stile.
    const u=s*.102;
    const point=(h,t)=>[x+side*t,h,1.05+u];
    b.pipe(point(.943,-.109),point(1.362,-.109),.028,steel,'metal');
    for(const h of [.943,1.362])b.pipe(point(h,-.109),point(h,-.023),.027,steel,'metal');
    if(!west)panel(s*.472,1.04,-.018,.872,.232,.016,0x797d7d,'metal');
  }
  if(west){
    // Frosted sweep on the yellow side only. The original glass and
    // bottom kick rails are retained in the shared campus geometry.
    const film=b.material('lobbyFilm');
    film.transparent=true;film.opacity=.58;film.depthWrite=false;film.side=FrontSide;
    // A continuous film on each leaf avoids stacking transparent end
    // faces, which made the frosting appear vertically striped.
    for(const start of [-.919,.044]){
      const path=new Shape();
      for(const side of [-1,1])for(let i=0;i<=24;i++){
        const u=start+(side<0?i:24-i)*.875/24;
        const h=.937+.218*Math.sin((u+.34)*2.93)+side*.071;
        if(side<0&&!i)path.moveTo(u,h);
        else path.lineTo(u,h);
      }
      path.closePath();
      b.relief([x-.009,1.05],0,n,path,1,1,.001,0xf5f7f3,'lobbyFilm');
    }
  }
}

export function knowlesLobby(b,parent){
  portal(b,true);portal(b,false);
  // A light cove runs from the yellow display to the pink return.
  b.box([-.02,1.05],2.657,9.19,.042,3.016,0xe8e5df);
  const edge=s=>Array.from({length:25},(_,i)=>{
    const x=-4.592+i*.381;
    return [x,1.052+.137*Math.cos(x*.62)+s*(.25+.074*Math.cos(x*.916))];
  });
  b.plate([...edge(-1),...edge(1).reverse()],2.626,0xfffdf8,'lamp',[],true);
  for(const x of [-3.592,-1.592,1.52,3.49])for(const z of [.155,2.056]){
    b.post([x,z],2.626,.015,.183,0xaaa8a4,'metal');
    b.post([x,z],2.612,.014,.141,0xfffdef,'lamp');
  }
  // Individual cards and a raised header replace the two broad posters.
  sign(parent,[3.421,2.415],[0,-1],1.483,1.41,1.039,exhibit,1.36,true);
  b.box([3.421,2.456],2.141,1.432,.153,.067,0x353331);
  for(let i=0;i<8;i++)b.box([2.879+i*.153,2.418],2.141,.118,.014,.012,0xeec95c);
}

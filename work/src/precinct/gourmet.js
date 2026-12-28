import {Color,CylinderGeometry,Group} from 'three';
import {Batch} from '../inside/batch.js';
import {FloorLighting} from '../inside/lighting.js';
import {dispose} from '../assets.js';
import {grid,gridYaw,onPlan} from './grid.js';
import {shops} from './centennial.json';

const [e,n,h,a,c]=shops.CCOutletC;
const [originX,originN]=grid(e,n,h);

// Keep the CC_CPD_041 entrance, both window walls, the return, lettering
// and the solid floor. Only remove the superseded court_shops.py kit.
export function trimGourmet(shape,part){
  if(part.place!=='food-CCOutletC')return;
  const m=part.m;
  if(!['timber','lit','metal','paint','ceramic','tile','inox'].includes(m))return;
  const p=shape.attributes.position,mask=new Uint8Array(p.count);
  for(let i=0;i<p.count;i++){
    const [x,y]=onPlan(p.getX(i),p.getZ(i)),height=p.getY(i)-h;
    const u=(e-x)*c-(n-y)*a,d=(e-x)*a+(n-y)*c;
    if(Math.abs(u)>3.85||d>7.62)continue;
    // The long ceiling battens start closer to the door than the tables.
    if(m==='timber'&&height>3.04&&d>.28)mask[i]=1;
    if(d>1.49&&height<3.29)mask[i]=1;
    // court_shops.py places the 4×4 recessed lamps at 3.311 m and
    // terminates its pendants inside the old soffit at 3.338 m.
    if((m==='metal'||m==='lit')&&d>.95&&d<6.48&&Math.abs(u)<3.41&&height>=3.29&&height<3.34)mask[i]=1;
  }
  const ids=shape.index.array,keep=[];
  for(let i=0;i<ids.length;i+=3){
    const x=ids[i],y=ids[i+1],z=ids[i+2];
    if(!(mask[x]&&mask[y]&&mask[z]))keep.push(x,y,z);
  }
  if(keep.length!==ids.length)shape.setIndex(keep);
}

const wire=new CylinderGeometry(.5,.5,1,5,1,true);
const amber=0xb1723e,navy=0x21486c,honey=0xd19c61,ash=0x252427;

// Continuous bent backs have open centres. At the window they are stained
// brown, while the chairs around the round tables are painted blue.
function chair(b,x,z,yaw,wood=false){
  const col=wood?0x8c4827:navy,cs=Math.cos(yaw),sn=Math.sin(yaw);
  const pt=(u,y,v)=>[x+cs*u+sn*v,y,z+cs*v-sn*u];
  const curve=(from,to,r)=>b.pipe(from,to,r,col,'solid',wire);
  b.post([x,z],.498,.054,.416,col);
  b.post([x,z],.526,.022,.377,wood?0xbe9062:0x4a7391);
  for(const s of [-1,1])for(const v of [-1,1])
    b.pipe(pt(s*.176,.067,v*.165),pt(s*.137,.482,v*.125),.027,col);
  for(const [w,tall,depth] of [[.227,.972,.184],[.104,.926,.191]]){
    let last;
    for(let k=0;k<=14;k++){
      const t=Math.PI*k/14,u=-w*Math.cos(t),f=Math.sin(t);
      const p=pt(u,.746+(tall-.746)*f,-depth-.084*f);
      if(!last)curve(pt(-w*.64,.49,-.122),p,.026);
      else curve(last,p,.026);
      last=p;
    }
    curve(last,pt(w*.64,.49,-.122),.026);
  }
}

function table(b,x,z,turn){
  const p=[x,z];
  for(const [y,d,w] of [[.107,.081,.213],[.188,.085,.16],[.418,.412,.102],
    [.654,.078,.163],[.719,.082,.275],[.79,.063,1.087]]){
    b.post(p,y,d,w,y>.77?0xefd1a0:0xa66a43);
  }
  for(let i=0;i<4;i++){
    const a=i*Math.PI*.5+turn,s=Math.sin(a),c=Math.cos(a);
    b.pipe([x,.196,z],[x+s*.302,.085,z+c*.302],.046,amber);
    chair(b,x+s*.702,z+c*.702,a+Math.PI);
  }
  b.box([x+.043,z-.131],.842,.228,.042,.131,amber,'oak');
  b.box([x+.041,z-.127],.866,.191,.017,.088,0xf4ede1);
}

function seats(b){
  for(const [x,z,turn] of [[-2.062,-2.23,.81],[-2.018,-4.773,.71],[.013,-5.535,.2]])
    table(b,x,z,turn);
  // Continuous writing ledge along the glazed elevation.
  b.box([-3.795,-3.916],.805,.481,.069,6.927,0xe2b079,'oak');
  b.box([-4.001,-3.918],.478,.066,.849,6.934,0xeee5d8);
  for(let i=0;i<6;i++){
    const z=-.989-i*1.137;
    b.box([-3.804,z],.443,.418,.721,.044,0x6d5143);
    chair(b,-3.345,z,-Math.PI/2,true);
  }
  for(let i=0;i<7;i++){
    const z=-.098-i*1.258;
    b.box([-4.013,z],1.893,.108,2.816,.087,0x26507b,'metal');
  }
  b.box([-3.985,-3.881],2.769,.171,.156,7.522,0xf1ede8);
  for(const z of [-2.143,-4.348,-6.553]){
    // The woven screen and seat cushions share a frame, including both
    // faces of the double booth. Keep the approach side free of legs.
    b.box([2.503,z],.918,2.331,.702,.091,amber,'oak');
    b.box([2.503,z],1.285,2.388,.053,.116,0x99502c);
    for(const s of [-1,1]){
      b.box([2.503,z+s*.049],1.145,2.253,.193,.009,0xcb9565,'fabric');
      if(z===-2.143&&s===1||z===-6.553&&s===-1)continue;
      b.cushion([2.503,z+s*.143],.822,2.273,.546,.181,0xf8ae5d,'fabric',0,s*.091);
      b.cushion([2.503,z+s*.342],.522,2.311,.111,.58,0xe46428,'leather');
      b.box([2.503,z+s*.329],.439,2.324,.081,.58,amber,'oak');
      for(const x of [1.427,3.579])for(const d of [.098,.55])
        b.box([x,z+s*d],.237,.066,.339,.066,amber,'oak');
    }
    for(const x of [1.344,3.662])b.box([x,z],.842,.069,.878,.088,amber,'oak');
  }
  for(const z of [-3.246,-5.451])for(const x of [1.942,3.069]){
    b.box([x,z],.795,1.101,.063,.788,0xe9b57d,'oak');
    b.post([x,z],.411,.718,.103,ash,'metal');
    b.box([x,z],.085,.478,.038,.414,ash,'metal');
    b.box([x,z-.149],.852,.245,.047,.122,0x965c31,'oak');
    b.box([x,z-.147],.878,.199,.016,.085,0xfff3e5);
  }
}

// A shade is made from a family of open cane ribs and transverse hoops.
// The three outlines in HKU Catering's dining photo are different.
function pendant(b,x,z,base,profile,banded=false){
  const top=base+profile.at(-1)[0],count=32;
  const ring=(j,k)=>{
    const [y,r]=profile[j],t=2*Math.PI*(k+(j%2)*.15)/count;
    return [x+r*Math.cos(t),y+base,z+r*Math.sin(t)];
  };
  b.post([x,z],(top+3.32)/2,3.32-top,.013,ash,'metal');
  b.post([x,z],top-.093,.203,.071,0x836141,'metal');
  b.oval([x,z],top-.242,.129,.168,.129,0xffe4a6,'lamp');
  b.lighting?.fixture([x,z],top-.19,.43,.184,.43,'lamp');
  for(let j=0;j<profile.length;j++){
    const tint=banded&&(j===1||j===3)?navy:honey;
    for(let i=0;i<count;i++){
      const pt=ring(j,i);
      if(j)b.pipe(ring(j-1,i),pt,.008,tint,'solid',wire);
      b.pipe(pt,ring(j,i+1),banded?.027:.012,tint,'solid',wire);
    }
  }
}

function ceiling(b){
  // The open half is charcoal. Separate the ribs, service runs and
  // hanging rods with reflected grey values in the shadow of the slab.
  b.box([0,-3.884],3.302,8.103,.027,7.483,0x474749);
  for(const z of [-.76,-2.33,-4.16,-5.81,-7.318]){
    b.box([-2.086,z],3.151,3.94,.086,.058,0x6a6662,'metal');
    b.box([-2.086,z],3.105,3.94,.016,.104,0x858179,'metal');
  }
  for(const x of [-3.461,-3.198,-1.265,-.134]){
    b.pipe([x,3.24,-.195],[x,3.24,-7.395],.078,0x706c66,'metal');
    for(const z of [-1.557,-4.935,-6.532])
      b.pipe([x,3.24,z],[x,3.24,z-.062],.097,0x8d8981,'metal');
  }
  // A suspended panel of mitred battens over the booths. Each quadrant
  // turns at the centre joint, with open shadow lines between the battens.
  const cx=1.952;
  for(const cz of [-2.129,-5.749]){
    for(let i=0;i<13;i++){
      const d=1.728-i*.132;
      const shade=i===3||i===4||i===10?navy:i===8?0xa04733:i%3?0xbf824c:0xe2a367;
      for(const s of [-1,1]){
        b.strip([cx-d,cz+s*d],[cx+d,cz+s*d],3.014,.151,.094,shade,'oak');
        b.strip([cx+s*d,cz-d-.048],[cx+s*d,cz+d+.048],3.014,.151,.094,shade,'oak');
      }
    }
    for(const x of [.623,3.111]){
      b.post([x,cz],2.935,.044,.111,ash,'metal');
      b.post([x,cz],2.909,.012,.079,0xffe9c4,'lamp');
    }
  }
  pendant(b,-2.692,-2.589,2.294,[[0,.318],[.067,.347],[.204,.338],[.343,.239],[.422,.067]]);
  pendant(b,-1.975,-2.75,2.315,[[0,.203],[.108,.292],[.224,.315],[.336,.272],[.452,.073]],true);
  pendant(b,-1.356,-2.509,2.01,[[0,.112],[.197,.211],[.378,.268],[.527,.241],[.772,.094]]);
}

export function gourmetFittings(b){
  const rect=(x,z,w,d)=>[[x,z],[x+w,z],[x+w,z-d],[x,z-d]];
  // Keep the surrounding wood and the street threshold at their old levels.
  b.plate(rect(-3.158,-.922,6.309,5.964),.065,0x435e78);
  b.plate(rect(-3,-1,6,5.8),.069,0xffffff,'gourmetTile');
  seats(b);ceiling(b);
}

function fitRoom(){
  const room=new Group();
  room.name='Asian Gourmet · G/F';
  room.position.set(originX,h,-originN);
  room.rotation.y=gridYaw+Math.atan2(a,-c);
  const light=new FloorLighting([[-4.102,-7.646],[4.102,0]],true);
  const b=new Batch(room,undefined,light);
  gourmetFittings(b);b.flush(true);
  light.opening([-4.073,-7.52],[-4.073,-.32]);
  light.opening([-3.94,0],[3.94,0]);
  light.opening([4.073,-7.52],[4.073,-.32]);
  light.enclosure({c:[0,-3.823],n:[0,1],width:8.204,depth:7.646},.859,.736);
  const field=light.bind(b.shared,room,new Color(0xf8f7f0));
  b.shared.get('metal').addEventListener('dispose',()=>field.dispose());
  for(const mesh of room.children){
    Object.assign(mesh.userData,{district:true,decoration:true,place:'food-CCOutletC',noTrace:true});
    mesh.castShadow=false;mesh.raycast=()=>{};
  }
  return room;
}

export function gourmet(parent){
  let room;
  return eye=>{
    const d=(eye.x-originX)**2+(eye.z+originN)**2,dy=Math.abs(eye.y-h-1.65);
    const near=d<45**2&&dy<7;
    if(near&&!room){room=fitRoom();parent.add(room)}
    if(!room)return;
    room.visible=near;
    if(d>75**2||dy>18){dispose(room);room=null}
  };
}

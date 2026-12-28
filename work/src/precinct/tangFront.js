import {Group} from 'three';
import {Batch} from '../inside/batch.js';
import {tangOrigin,tangYaw,landing} from './tangCourt.js';
import {tangPaving} from './tangPaving.js';
import {tangDoor,balcony,inscriptions} from './tangDoor.js';

// AMO DM058_1..4. The lines in the Shanghai plaster are recessed joints.
// Keep the block courses aligned across the three differently set back bays.
const render=0xe3dccf,iron=0xede6d9,edge=0xbeb3a2;
const cream=[0xe3dbcd,0xddd6c9,0xe1d9cc,0xe6ded1,0xdfd9d1,0xe0d8cb];
function courses(b,x,z,w,top){
  b.box([x,z-.057],top/2-.021,w,top+.066,.092,0x867c72);
  const count=22,h=top/count;
  for(let row=0;row<count;row++){
    const left=x-w/2,right=x+w/2;
    let a=left;
    for(let i=0;a<right-.001;i++){
      const c=Math.min(right,a+(row%2&&i===0?.5:1)*1.026);
      b.box([(a+c)*.5,z-.009],h*(row+.5),c-a-.007,h-.007,.026,cream[(row*7+i*5+Math.floor(i*row/7))%cream.length],'plaster');
      a=c;
    }
  }
  for(const [y,height,depth,tint] of [[.182,.4,.092,0xbeb5a6],[.393,.054,.143,edge],[.478,.123,.111,render],
    [.571,.062,.137,iron],[top-.02,.082,.142,edge],[top+.075,.129,.229,render],[top+.179,.105,.371,iron]])
    b.box([x,z+depth*.5-.02],y,w+.02,height,depth,tint);
}

// The meander is an open relief under the five first-floor balconies.
function fret(b,x,z,w){
  const count=Math.round(w/.253),size=w/count,h=3.933;
  b.box([x,z+.023],h,w,.246,.055,0x998a7a);
  for(const dy of [-.114,.114])b.box([x,z+.076],h+dy,w,.029,.101,render);
  for(let i=0;i<count;i++){
    const left=x-w/2+i*size;
    for(const [a,v,u,d] of [[.066,.064,.129,.71],[.394,.377,.77,.135],[.715,.114,.126,.587],
         [.539,-.122,.466,.139],[.368,.001,.123,.353],[.721,-.367,.688,.139]]){
      b.box([left+size*a,z+.065],h+v*.21,u*size,d*.21,.053,iron);
    }
  }
}

function sash(b,x,z,y,h,cols=4,w=1.08){
  // Recess behind a deep stone surround, a separate fanlight and painted
  // metal casements. The tiny central bars line up across floors.
  b.box([x,z+.016],y,w+.138,h+.137,.021,0x756d61);
  b.box([x,z+.034],y,w+.05,h+.07,.023,0x8b9795,'window');
  b.box([x,z+.072],y-h*.5-.046,w+.195,.076,.19,0xd3c9b8);
  for(const s of [-1,1]){
    b.box([x+s*(w/2+.041),z+.045],y,.068,h+.084,.092,render);
    b.box([x,z+.045],y+s*(h/2+.032),w+.148,.062,.085,edge);
  }
  const rows=Math.max(6,Math.round(h/.281));
  for(let i=0;i<=cols;i++){
    const dim=i===0||i===cols||i===cols/2?.038:.018;
    b.box([x+w*(i/cols-.5),z+.077],y,dim,h,.041,iron,'metal');
  }
  for(let j=0;j<=rows;j++){
    const fan=j===rows-2;
    b.box([x,z+.082],y+h*(j/rows-.5),w,fan?.067:!j||j===rows?.036:.018,fan?.082:.039,iron,'metal');
  }
}

function facade(b,g){
  // The entry is centred on the two measured slabs. The projection is
  // about 16 cm off the centre of the masonry behind them.
  const top=12.338,width=9.415,shift=.156,setback=1.632;
  courses(b,shift,0,width,top);
  fret(b,shift,0,width);
  const lights=(x,z,lobby=false)=>{
    if(!lobby)sash(b,x,z,2.357,1.989);
    sash(b,x,z,lobby?6.015:6.187,lobby?2.613:2.26);
    sash(b,x,z,10.353,2.067);
  };
  for(const s of [-1,1]){
    const start=shift+s*width*.5,wing=5.38;
    const back=-setback;
    // The central projection has short stone returns ahead of the wings.
    b.box([start-s*.057,back*.5],top*.5,.122,top,setback,render,'plaster');
    for(let i=1;i<22;i++)b.box([start,back*.5],top*i/22,.017,.008,setback,0xafa393);
    for(const v of [.478,3.933,top+.108])
      b.box([start,back*.5],v,.182,v===3.933?.241:.145,setback+.065,iron);
    courses(b,start+s*wing*.5,back,wing,top);
    fret(b,start+s*wing*.5,back,wing);
    for(const fraction of [.248,.691]){
      const x=start+s*wing*fraction;
      lights(x,back);balcony(b,x,back,4.821,1.721);
    }
    lights(shift+s*width*.343,0);
    const side=new Group();
    side.position.set(start+s*.011,0,back*.501);side.rotation.y=s*Math.PI/2;
    const casements=new Batch(side,b.shared);
    for(const [y,h] of [[2.357,1.989],[6.187,2.26],[10.353,2.067]])sash(casements,0,0,y,h,3,.812);
    casements.flush(true);g.add(side);
  }
  lights(0,0,true);
  balcony(b,0,0,4.991,3.704,true);
  inscriptions(g,.041,top);
  tangDoor(b,g,landing);
}

export function tangFront(parent){
  let court;
  return eye=>{
    const near=(eye.x-tangOrigin[0])**2+(eye.y-75)**2+(eye.z-tangOrigin[2])**2<112**2;
    if(near&&!court){
      court=new Group();court.name='Tang Chi Ngong · north court';
      court.position.set(...tangOrigin);court.rotation.y=tangYaw;
      const front=new Group();
      front.position.z=.073;court.add(front);
      const b=new Batch(front);
      facade(b,front);b.flush(true);
      const path=new Batch(court,b.shared);
      tangPaving(path);path.flush(true);
      court.traverse(o=>{
        if(!o.isMesh)return;
        Object.assign(o.userData,{district:true,place:'HKU29',decoration:true,noTrace:true});
        o.raycast=()=>{};
        if(o.userData.print)o.castShadow=false;
      });
      parent.add(court);
    }
    if(court)court.visible=near;
  };
}

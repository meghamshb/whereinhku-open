import {Color,Group,Mesh,DoubleSide,BufferGeometry,MeshStandardMaterial,PlaneGeometry} from 'three';
import {FloorLighting} from '../inside/lighting.js';
import {Batch} from '../inside/batch.js';
import {dispose} from '../assets.js';
import {grid,gridYaw,onPlan} from './grid.js';
import {store,cafe,canteen} from './cymPlan.js';
import {cymShop} from './cymShop.js';
import {cymCafe} from './cymCafe.js';
import {cymCanteen} from './cymCanteen.js';
import {cymCourt} from './cymCourt.js';
import {advanceCym,cymPorch,flushCym} from './cymPorch.js';
import {oldOfficeMark,trimOffice} from './cymOffice.js';
import {fitPorchBed} from './cymPorchPlan.js';

// R7 yuet.py placed a counter across the shared 2/F approach and baked
// an opaque backing behind the terrace panes. Keep the two wall runs for
// the distant view. Never show the redundant counter or its four prints.
export function keepCymMark(mark){
  const {at:[x,h,z],string,graphic}=mark;
  if(h<93||h>94.6)return true;
  if(oldOfficeMark(mark))return false;
  const [e,n]=onPlan(x,z);
  return !(e>167.6&&e<174&&n> -43.45&&n< -42.4&&
    (string==='CHONG YUET MING AMENITIES CENTRE'||/^research[012]$/.test(graphic)));
}
export function trimCym(shape,{place,m}){
  if(place==='KK:connection')return trimOffice(shape,{place,m});
  if(place==='CYMAC')fitPorchBed(shape,{place,m});
  const second=place==='CYMAC'&&['timber','granite','inox','paint'].includes(m);
  const fourth=place==='CYCC'&&['metal','inox','stone','glass'].includes(m);
  if(!second&&!fourth)return;
  const p=shape.attributes.position,mask=new Uint8Array(p.count);
  for(let i=0;i<p.count;i++){
    const h=p.getY(i);
    if(second?h<92.10||h>96.05:h<99.88||h>102.62)continue;
    const [e,n]=onPlan(p.getX(i),p.getZ(i));
    if(second){
      if(e>167.36&&e<174.31&&n> -43.63&&n< -42.25&&h<95.03)mask[i]=2;
      if(m==='paint'&&e>157.08&&e<176.2&&n> -44.55&&n< -43.965)mask[i]=1;
    }else{
      const [x,z]=canteen.local(e,n);
      if(x>-.72&&x<24.2&&z>-.86&&z<.54)mask[i]=1;
    }
  }
  if(!mask.some(Boolean))return;
  const ids=shape.index.array,keep=[],distant=[];
  for(let i=0;i<ids.length;i+=3){
    const a=ids[i],b=ids[i+1],c=ids[i+2],kind=mask[a]&mask[b]&mask[c];
    if(kind===0)keep.push(a,b,c);
    if(kind===1)distant.push(a,b,c);
  }
  if(keep.length!==ids.length)shape.setIndex(keep);
  if(!distant.length)return;
  const cover=new BufferGeometry();
  for(const [key,attribute] of Object.entries(shape.attributes))cover.setAttribute(key,attribute);
  cover.setIndex(distant);
  return cover;
}

const cream=0xf1e3ca,steel=0x3a4140,timber=0xbc9167;
function floor(b,room,finish,tint){
  const {w,d}=room;
  // The threshold overlaps the original terrace slab. Offset the finished
  // tile just above its 13 mm finish, including the slightly skewed joint.
  const hall=room===canteen;
  const overlap=hall?.82:.12,mid=[w/2,(d-overlap)/2];
  const top=hall?.016:.009;
  b.box(mid,top-(hall?.16:.012),w,hall?.32:.024,d+overlap,tint,finish);
}
function shell(b,room,h,tint){
  const {w,d}=room;
  for(const x of [.038,w-.038]){
    b.box([x,d/2],h/2,.076,h,d,tint);
    b.box([x===.038?.081:w-.081,d/2],.077,.022,.146,d,0x706056);
  }
  b.box([w/2,d-.04],h/2,w,.08+h,.08,tint);
  b.box([w/2,d/2],h,w,.058,d,room===canteen?0x685850:0xf4ede1,'ceiling');
}
function glazing(b,parent,from,to,y,h,z){
  const length=to-from,x=(from+to)/2;
  const pane=new Mesh(new PlaneGeometry(length,h),new MeshStandardMaterial({
    color:0xc0e5dd,roughness:.2,metalness:.16,transparent:true,opacity:.135,side:DoubleSide,depthWrite:false
  }));
  pane.position.set(x,y,z);
  parent.add(pane);
  const count=Math.ceil(length/1.312);
  for(let i=0;i<=count;i++){
    const u=from+(length-.052)*i/count+.026;
    b.box([u,z],y,.052,h,.093,steel,'metal');
    b.box([u,z-.048],y,.019,h,.007,0xa69f94,'brushed');
  }
  for(const v of [y-h/2+.064,y+h/2-.04])b.box([x,z],v,length,.071,.092,steel,'metal');
  b.box([x,z],.062,length,.121,.149,0xb4aba0);
}
function market(b,parent){
  floor(b,store,'china',0xfffdf5);shell(b,store,3.343,cream);
  // Continue the wall behind the Lift 5 recess up to the shop jamb.
  b.box([-4.654,.395],1.956,9.308,3.912,.064,0xf3e9df);
  b.box([9.046,.13],1.956,1.492,3.912,.524,cream);
  b.box([4.15,.238],3.327,8.3,.472,.435,cream);
  // Black-framed end panels across the return, clear of the café.
  b.box([8.406,-1.421],1.562,.065,3.124,2.841,0x302f2b,'metal');
  for(const z of [-.75,-2.08]){
    b.box([8.36,z],1.261,.03,2.401,1.242,0x62615c,'glass');
    b.box([8.34,z],.621,.024,.058,1.242,steel,'metal');
  }
  cymShop(b,parent);
}
function coffee(b,parent){
  floor(b,cafe,'terrazzo',0xb0b8be);
  const {w,d}=cafe;
  b.box([.038,d/2],1.561,.076,3.122,d,cream);
  // The lower return runs under the escalator. Fold the ceiling with
  // its soffit, keeping the lowered strip behind the service counter.
  for(const [start,end,intercept] of [[0,3.44,4.574],[3.44,d,3.969]]){
    const change=(intercept-3.12)/.572,span=w-change,mid=(end+start)/2;
    const low=intercept-w*.572;
    b.box([change/2,mid],3.12,change,.06,end-start,0x3b3636,'metal');
    b.box([(w+change)/2,mid],(3.12+low)*.5,Math.hypot(span,3.12-low),.055,end-start,0x51443c,'solid',[0,1],-Math.atan(.572));
    b.box([w-.034,mid],low/2,.068,low,end-start,cream);
  }
  for(let i=0;i<32;i++){
    const step=w/32,x=(i+.5)*step;
    const h=Math.min(3.12,3.969-.572*x);
    b.box([x,d-.042],h/2,step+.001,h,.084,0xd8aa7d,'oak');
    const upper=Math.min(3.12,4.574-.572*x);
    if(upper>h)b.box([x,3.44],(h+upper)/2,step+.001,upper-h,.058,cream);
  }
  for(const [a,k] of [[0,cafe.entry-cafe.half],[cafe.entry+cafe.half,w]])glazing(b,parent,a,k,1.2,2.4,.046);
  b.box([w/2,.129],2.984,w,.298,.21,cream);
  cymCafe(b,parent);
}
function dining(b,parent){
  floor(b,canteen,'tile',0xfffefa);shell(b,canteen,3.675,0xd3b18c);
  const {w,entry,half}=canteen;
  for(const [a,k] of [[0,entry-half],[entry+half,w]]){
    glazing(b,parent,a,k,1.237,2.474,-.019);
    b.box([(a+k)/2,-.019],1.311,k-a,.048,.084,steel,'metal');
    b.box([(a+k)/2,-.075],1.04,k-a,.066,.005,0xb5c6be);
  }
  b.box([w/2,0],3.082,w,1.241,.127,timber,'oak');
  b.box([w/2,-.164],2.511,w,.126,.465,steel,'metal');
  b.box([entry,-.143],.019,2*half,.016,.563,0x877964,'brushed');
  // Join both ends to the adjoining frontage. The table-service section
  // keeps its own dark façade and historic bookmark on the Physics side.
  b.box([-.143,-.098],1.289,.286,2.578,.224,steel,'metal');
  // The previous angled bay ends 565 mm before the first jamb.
  b.strip([-.896,-.391],[-.213,-.11],1.286,2.584,.164,steel,'metal');
  b.box([21.433,-.115],1.285,4.87,2.57,.184,0x374b49,'metal');
  for(let i=0;i<4;i++)b.box([19.608+i*1.2,-.224],1.268,1.154,2.434,.038,0x779890,'glass');
  cymCanteen(b,parent);
}

function* buildZone({room,draw,name,x,n,h,place}){
  const group=new Group();
  group.name='CYM · '+name;
  group.position.set(x,h,-n);
  group.rotation.y=gridYaw+room.yaw;
  const {w,d}=room;
  const light=new FloorLighting([[0,0],[w,d]],true);
  const b=new Batch(group,undefined,light);
  draw(b,group);
  yield* flushCym(b);
  yield;
  light.opening([0,0],[w,0]);
  light.enclosure({c:[w/2,d/2],n:[0,1],width:w,depth:d},.824,.742);
  const field=light.bind(b.shared,group,new Color(0xe9f2fb));
  b.shared.get('metal').addEventListener('dispose',()=>field.dispose());
  group.traverse(o=>{
    if(!o.isMesh)return;
    Object.assign(o.userData,{district:true,place,noTrace:true,decoration:true});
    o.castShadow=false;o.raycast=()=>{};
  });
  return group;
}

export function cymSpaces(parent,covers){
  const showCourt=cymCourt(parent),showPorch=cymPorch(parent);
  const zones=[[store,market,'PARKnSHOP'],[cafe,coffee,'so330'],[canteen,dining,'CYM Canteen']].map(([room,draw,name])=>{
    const [x,n,h]=grid(...room.at(0,0));
    return {room,draw,name,x,n,h,place:room===canteen?'CYCC':'CYMAC',group:null,build:null};
  });
  return eye=>{
    showCourt(eye);showPorch(eye);
    for(const area of zones){
      const {room,x,n,h,place}=area;
      const dist=(eye.x-x)**2+(eye.z+n)**2;
      const high=Math.abs(eye.y-h-1.6);
      const near=dist<42**2&&high<4.4;
      if(room!==cafe)for(const panel of covers[place])panel.visible=!near;
      // Start construction twelve metres before the existing reveal.
      // Keep the distant wall covers in place until the original boundary.
      const prepare=parent.userData.prepareNearby;
      const warming=prepare&&!area.group&&dist<54**2&&high<5.6;
      if(!near&&!warming){
        area.build=null;
        if(area.group){
          area.group.visible=false;
          if(dist>64**2||high>10){dispose(area.group);area.group=null}
        }
        continue;
      }
      if(!area.group){
        area.build??=buildZone(area);
        const group=area.group=advanceCym(area.build,near);
        if(!group)continue;
        area.build=null;
        parent.add(group);
        if(!near){group.visible=false;prepare(group)}
      }
      area.group.visible=near;
    }
  };
}

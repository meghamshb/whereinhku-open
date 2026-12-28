import {Path,Shape} from 'three';
import {add,along} from './batch.js';

function floorFour(){
  const four=new Shape();
  four.moveTo(.024,.122);
  for(const [x,y] of [[.063,.122],[.063,-.027],[.094,-.027],[.094,-.061],
    [.063,-.061],[.063,-.122],[.026,-.122],[.026,-.061],[-.092,-.061],[-.092,-.029]])
    four.lineTo(x,y);
  four.closePath();
  const hole=new Path();
  hole.moveTo(.026,.061);hole.lineTo(-.043,-.027);hole.lineTo(.026,-.027);hole.closePath();
  four.holes.push(hole);
  return four;
}

function floorSix(){
  const six=new Shape();
  six.moveTo(.04,.119);
  six.bezierCurveTo(-.045,.114,-.085,.031,-.085,-.041);
  six.absarc(-.004,-.041,.081,Math.PI,Math.PI*.706,false);
  six.quadraticCurveTo(-.031,.069,.042,.084);
  six.closePath();
  const hole=new Path();
  hole.absarc(-.004,-.041,.044,0,Math.PI*2,true);
  six.holes.push(hole);
  return six;
}

// A single stainless directory between adjacent doors. The lines suggest
// etched listings without assigning unverified departments to this floor.
function directory(b,at,n,x,floor){
  const metal=0x68655e;
  const bar=(u,y,w,h,d=.012,tint=metal,angle=0)=>
    b.box(at(x+u,.087),y,w,h,d,tint,'metal',n,angle);
  b.box(at(x,.057),1.085,.421,2.008,.033,0xb8b4aa,'brushed',n);
  b.box(at(x,.078),1.951,.419,.277,.011,0xf0ebd9,'brushed',n);
  if(floor==='4'||floor==='6'){
    b.relief(at(x-.048,.084),1.953,n,floor==='4'?floorFour():floorSix(),.764,.766,.018,metal,'metal');
  }else{
    for(const u of [-.104,-.011]){
      bar(u,1.95,.028,.177,.027);
      bar(u-.019,2.02,.057,.023,.027,metal,.453);
    }
  }
  bar(.062,1.912,.009,.105,.019,metal,-.27);
  bar(.106,1.912,.012,.089,.019);
  for(const y of [1.953,1.916])bar(.124,y,.044,.012,.019);
  for(let i=0;i<23;i++){
    const w=i%5===0?.24:i%3===1?.316:.364;
    bar((w-.364)/2,1.77-i*.018,w,.006,.011,0x686863);
  }
  b.box(at(x,.083),1.14,.179,.289,.029,0x575953,'metal',n);
  b.box(at(x,.101),1.14,.147,.254,.013,0x8a8881,'brushed',n);
  for(let i=0;i<3;i++)for(const side of [-1,1]){
    b.box(at(x+side*.041,.089),.942-.046*i,.072,.037,.018,0x45423f,'metal',n);
    b.box(at(x+side*.041,.102),.942-.046*i,.058,.028,.014,0xd6d0c5,'brushed',n);
  }
}

// Coordinates run along the surveyed front wall. Positive depth is towards
// the corridor. Keep the reveals, tracks and leaves inside the existing shaft.
export function liftLanding(b,{wall,n,wide},count,plan,finish,lining){
  count??=Math.max(1,Math.round(wide/2.25));
  const pitch=wide/count,half=Math.min(.674,(pitch-.604)/2);
  const arch=finish.head==='arch',knowles=plan.b==='KB';
  const shaw=plan.b==='RRS'||plan.b==='RMS';
  const steel=0xd9d9d4,dark=0x26282a;
  const common=plan.id==='MW_4-common';
  const leaf=common&&count===1?0xfff9eb:arch?0xa59e98:knowles?0xbfc4c1:shaw?0xb7bcc1:0xcdd0ce;
  const at=(x,z)=>add(along(wall,n,x),n,z);
  const box=(x,y,z,w,h,d,col,key='brushed')=>b.box(at(x,z),y,w,h,d,col,key,n);
  const disc=(x,y,z,d,col)=>{
    const [u,v]=at(x,z),[s,t]=at(x,z+.009);
    b.pipe([u,y,v],[s,y,t],d,col,'metal');
  };
  const opening=2.184;
  // One continuous lintel and one pier between neighbouring openings.
  box(0,(2.78+opening)/2,0,wide,2.78-opening,.086,0xffffff,lining);
  const gap=pitch-2*half;
  for(let j=0;j<=count;j++){
    const width=j===0||j===count?gap/2:gap;
    const x=j*pitch-wide/2+(j===0?width/2:j===count?-width/2:0);
    box(x,opening/2,0,width,opening,.086,0xffffff,lining);
  }
  // Small mechanical call buttons in a single plate. The lens is unlit.
  function control(x){
    box(x,1.153,.052,.143,.41,.025,steel);
    box(x,1.256,.067,.089,.078,.008,dark,'metal');
    for(const y of [1.033,1.134]){
      disc(x,y,.064,.067,dark);
      disc(x,y,.073,.051,steel);
    }
  }
  if(knowles){
    // MC_KB_11 shows a continuous white beam and vertical indicators
    // on the piers, separate from the slim, flush metal surrounds.
    box(0,2.513,.081,wide,.498,.15,0xfafaf7,'solid');
  }
  if(finish.liftHall){
    box(0,opening+.016,.049,wide,.015,.018,0xd7c8aa);
    directory(b,at,n,0,plan.key);
  }
  for(let i=0;i<count;i++){
    const x=pitch*(i+.5)-wide/2;
    const pier=x+half+gap/4;
    // The back plate closes the central gap. A narrow return below the
    // head also closes the top of the reveal when viewed from the sill.
    box(x,1.089,-.209,half*2+.02,2.178,.032,dark,'metal');
    box(x,opening-.026,-.074,half*2,.052,.238,0x73726f);
    box(x,.015,-.071,half*2,.03,.278,steel);
    for(const z of [-.129,-.065])box(x,.031,z,2*half,.004,.012,0x494a4b,'metal');
    for(const side of [-1,1]){
      box(x+side*(half-.02),1.092,-.072,.041,opening,.236,0x969897);
      box(x+side*(half/2-.018),1.078,-.169,half-.045,2.115,.043,leaf,'liftSteel');
      if(arch)b.post(at(x+side*half,.034),1.094,2.188,.096,steel,'brushed');
      else box(x+side*half,1.092,.05,knowles?.039:.072,opening,.039,steel);
    }
    if(finish.liftHall)continue;
    if(arch){
      // Rounded metal hood and the coaxial indicator seen at Meng Wah
      // and CYM Physics. The arch stays below the 2.78 m cutaway.
      const dome=new Shape();
      dome.absarc(0,0,.5,0,Math.PI,false);dome.closePath();
      b.relief(at(x,.042),opening,n,dome,2*half+.095,1.066,.044,steel,'brushed');
      b.relief(at(x,.086),opening,n,dome,2*half-.056,.927,.009,0x989a99,'brushed');
      disc(x,2.412,.095,.197,steel);
      disc(x,2.412,.104,.143,0x282828);
      if(i%2===0){
        const call=i+1<count?x+pitch/2:pier;
        control(call);
        if(common){
          b.relief(at(call,.044),1.76,n,floorFour(),1,1,.036,0x8a8075,'metal');
          box(call,2.198,.081,.211,.198,.086,0x8a847a);
          box(call,2.26,.128,.158,.007,.012,0xffedc8,'lamp');
          box(call,1.486,.055,.159,.079,.013,0x827565);
        }
      }
      continue;
    }
    box(x,opening+.013,.048,half*2+.071,.06,.049,steel);
    if(knowles){
      box(pier,1.865,.053,.18,.54,.025,steel);
      box(pier,1.866,.067,.104,.109,.012,0x232221,'metal');
      for(const s of [-1,1]){
        const arrow=new Shape();
        arrow.moveTo(-.048,0);arrow.lineTo(0,s*.059);arrow.lineTo(.048,0);arrow.closePath();
        b.relief(at(pier,.066),1.866+s*.094,n,arrow,1,1,.008,0x85857f);
      }
      if(i+1<count)control(x+pitch/2);
    }else if(shaw){
      // A shared vertical strip between the two cars. Keep the car
      // indicators dark instead of displaying a made-up service position.
      if(i%2===0){
        const u=i+1<count?x+pitch/2:pier;
        box(u,1.709,.052,.21,.71,.024,steel);
        for(const side of [-1,1])box(u+side*.046,1.622,.067,.078,.1,.01,dark,'metal');
        control(u);
      }
    }else{
      box(x,2.306,.055,.362,.136,.03,steel);
      box(x,2.306,.072,.309,.089,.012,dark,'metal');
      control(pier);
    }
  }
}

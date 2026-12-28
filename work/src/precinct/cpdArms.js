import {Shape,InstancedMesh,Matrix4,Color} from 'three';
import {sign} from '../inside/fixtures.js';

// TELI CC_CPD_023 & 024. The book sits proud of the enamel, with the
// gilded lion above it and the curved motto below. Sized to this wall.
const out=[0,1],gold=0xe6b568;
function field(){
  const s=new Shape();
  s.moveTo(-.5,.56);s.lineTo(.5,.56);s.lineTo(.5,-.02);
  s.bezierCurveTo(.5,-.315,.282,-.525,0,-.56);
  s.bezierCurveTo(-.282,-.525,-.5,-.315,-.5,-.02);
  s.closePath();return s;
}
function leaf(side){
  const s=new Shape();
  s.moveTo(0,.182);s.quadraticCurveTo(.102*side,.205,.298*side,.189);
  s.lineTo(.298*side,-.181);s.quadraticCurveTo(.099*side,-.169,0,-.196);
  s.closePath();return s;
}
function scroll(){
  const s=new Shape();
  s.moveTo(-.59,.103);s.quadraticCurveTo(0,-.248,.59,.103);
  s.lineTo(.534,.238);s.quadraticCurveTo(0,-.075,-.534,.238);
  s.closePath();return s;
}

// An abbreviated passant lion. Keep the paws, mane and the turned-back
// tail as a solid casting so their shadows follow the courtyard sun.
function lion(){
  const s=new Shape();
  s.moveTo(-.43,.011);s.lineTo(-.33,.011);s.lineTo(-.39,.058);
  s.lineTo(-.437,.141);s.lineTo(-.456,.228);s.lineTo(-.412,.218);
  s.lineTo(-.39,.155);s.lineTo(-.324,.129);
  for(let i=0;i<=16;i++){
    const a=3.1-i*.26,r=i%2?.063:.082;
    s.lineTo(-.271+Math.cos(a)*r,.184+Math.sin(a)*r);
  }
  s.bezierCurveTo(-.15,.105,-.018,.126,.106,.111);
  s.bezierCurveTo(.224,.107,.288,.076,.337,.13);
  s.bezierCurveTo(.362,.188,.194,.171,.087,.165);
  s.bezierCurveTo(-.129,.138,-.209,.247,-.047,.264);
  s.bezierCurveTo(.093,.267,.195,.201,.308,.238);
  s.lineTo(.403,.236);s.lineTo(.365,.201);
  s.bezierCurveTo(.245,.163,.026,.264,-.063,.23);
  s.bezierCurveTo(-.133,.191,.024,.18,.123,.192);
  s.bezierCurveTo(.347,.221,.452,.159,.337,.091);
  s.lineTo(.421,.041);s.lineTo(.439,-.035);s.lineTo(.351,-.035);
  s.lineTo(.374,.007);s.lineTo(.233,.041);s.lineTo(.196,.002);
  s.lineTo(.103,-.033);s.lineTo(.079,-.018);s.lineTo(.152,.052);
  s.quadraticCurveTo(.001,.033,-.09,.058);s.lineTo(-.05,.007);
  s.lineTo(-.188,-.035);s.lineTo(-.223,-.023);s.lineTo(-.152,.019);
  s.lineTo(-.236,.048);s.lineTo(-.363,-.027);s.lineTo(-.459,-.037);
  s.closePath();return s;
}

export function courtArms(b,g,h,z){
  const relief=(shape,y,d,w,k,t,c)=>b.relief([0,z+d],h+y,out,shape,w,k,t,c,'metal');
  const shield=field();
  relief(shield,0,0,.935,.935,.072,gold);
  relief(shield,0,.069,.906,.906,.018,0x087eb7);
  const half=new Shape();
  half.moveTo(-.5,.56);half.lineTo(0,.56);half.lineTo(0,-.56);
  half.bezierCurveTo(-.282,-.525,-.5,-.315,-.5,-.02);half.closePath();
  relief(half,0,.086,.904,.904,.005,0x219baf);
  b.box([0,z+.094],h+.353,.905,.306,.015,0x922a29);
  b.box([0,z+.104],h+.197,.917,.016,.014,gold,'metal');
  relief(lion(),.254,.1,.963,.887,.029,gold);
  for(const s of [-1,1]){
    const a=leaf(s);
    relief(a,-.076,.086,1.103,1.119,.041,0x805130);
    relief(a,-.068,.126,1.065,1.059,.008,0xeabc6d);
    relief(a,-.062,.132,1,1,.009,0xf2f0db);
  }
  const text=sign(g,[0,z+.146],out,h-.062,.535,.334,(c,w,H)=>{
    c.textAlign='center';c.textBaseline='middle';
    c.fillStyle='#242b27';c.font='600 '+H*.38+'px "KaiTi","Songti TC",serif';
    for(const [x,a,d] of [[.276,'格','物'],[.724,'明','德']]){
      c.fillText(a,w*x,H*.296,w*.386);c.fillText(d,w*x,H*.72,w*.386);
    }
  },.535/.334,true,120);
  text.name='CPD · Book';
  const ribbon=scroll();
  relief(ribbon,-.574,.055,.924,.964,.055,0xcba363);
  relief(ribbon,-.57,.108,.912,.896,.017,0xf3eddb);
  const band=sign(g,[0,z+.13],out,h-.48,1.09,.342,(c,w,H)=>{
    const motto='SAPIENTIA·ET·VIRTUS';
    c.fillStyle='#25271d';c.font='600 '+H*.22+'px Georgia,serif';
    c.textAlign='center';c.textBaseline='middle';
    for(let i=0;i<motto.length;i++){
      const u=(i/(motto.length-1)-.5)*.832;
      c.save();c.translate((.5+u)*w,(.75-2.36*u*u)*H);
      c.rotate(-Math.atan(1.48*u));c.fillText(motto[i],0,0,w*.049);c.restore();
    }
  },1.09/.342,true,128);
  band.name='CPD · Scroll';
}

// A cut-out at the face and close-set returns behind it share one font
// atlas and one draw. Strokes still read from the oblique stone path.
export function universityName(g,y,z){
  const w=7.886,h=1.116;
  const panel=sign(g,[0,z],out,y,w,h,(c,W,H)=>{
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';
    c.font='600 '+H*.417+'px "Songti TC","PMingLiU",serif';
    for(const [i,letter] of Array.from('香港大學').entries())
      c.fillText(letter,W*(.5+(i-1.5)*.111),H*.254,W*.059);
    c.font='bold '+H*.373+'px "Times New Roman",serif';
    const name='THE UNIVERSITY OF HONG KONG';
    const widths=Array.from(name,a=>c.measureText(a).width);
    const space=(W*.973-widths.reduce((a,b)=>a+b,0))/(name.length-1);
    let x=W*.0135;
    for(let i=0;i<name.length;i++){
      c.fillText(name[i],x+widths[i]/2,H*.747);
      x+=widths[i]+space;
    }
  },w/h,true,264);
  const m=panel.material;
  m.transparent=false;m.alphaTest=.48;m.depthWrite=true;
  const letters=new InstancedMesh(panel.geometry,m,5);
  letters.name='CPD · University name';letters.userData.print=true;
  for(let i=0;i<letters.count;i++){
    letters.setMatrixAt(i,new Matrix4().makeTranslation(0,y,z+.009*i));
    letters.setColorAt(i,new Color(i===4?0x352f30:0x1d1919));
  }
  letters.castShadow=true;letters.receiveShadow=true;
  g.remove(panel);g.add(letters);
}

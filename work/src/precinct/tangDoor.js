import {Shape} from 'three';
import {sign} from '../inside/fixtures.js';

// Tang Chi Ngong, AMO DM058 and the north doorway in TELI MC_TCN_01.
// Work on the front plane of the central bay, relative to the landing.
// Local +X is to the right when approaching the building from the court.
const cream=0xdfd4c3,stone=0xc9bbaa,shadow=0x807367,front=[0,1];
const bronze=0x4b3327,gilt=0xd5a154;
const roman='Georgia,"Times New Roman",serif';
const han='"Songti TC","PMingLiU","Noto Serif CJK TC",serif';

// Fit full diagonal battens inside each individual panel, including
// the triangular ends. The same geometry makes the open balcony grilles.
function diamonds(b,x,y,z,w,h,step,t,c){
  for(const side of [-1,1]){
    for(let i=-Math.floor((w+h)*.5/step);i<=(w+h)*.5/step;i++){
      const a=Math.max(-w/2,i*step-h/2),d=Math.min(w/2,i*step+h/2);
      if(d-a<.02)continue;
      const mid=(a+d)/2;
      b.box([x+mid,z],y+side*(mid-i*step),(d-a)*Math.SQRT2,t,t,c,'metal',front,side*Math.PI/4);
    }
  }
}

function leaves(b,f){
  // The heavy rails and stiles stand off the six walnut infill panels.
  b.box([0,.036],f+1.393,1.917,2.802,.06,0x392518);
  // The meeting stile covers the light stone course behind the leaves.
  b.box([0,.139],f+1.329,.026,2.663,.057,0x381f11,'walnut');
  for(const s of [-1,1]){
    const x=s*.434;
    b.box([x,.104],f+1.33,.855,2.653,.062,0x8d4c26,'walnut');
    for(const d of [-.375,.375])b.box([x+d,.157],f+1.33,.109,2.66,.071,0x62361f,'walnut');
    for(const v of [.075,.727,1.997,2.601])
      b.box([x,.156],f+v,.665,.121,.069,0x6d391e,'walnut');
    for(const [v,h] of [[.402,.522],[1.362,1.133],[2.299,.472]]){
      b.box([x,.139],f+v,.633,h,.023,0x95552f,'walnut');
      diamonds(b,x,f+v,.162,.64,h,.292,.023,0x4b2818);
    }
    const knob=s*.104;
    b.box([knob,.207],f+1.133,.061,.179,.035,bronze,'metal');
    b.pipe([knob,f+1.135,.218],[knob,f+1.135,.272],.055,0xaa834b,'metal');
  }
  // Physical letter slot and the small framed brass plate. The temporary
  // paper notices in the tour are deliberately left off the door.
  b.box([.548,.199],f+1.491,.345,.104,.038,gilt,'metal');
  b.box([.548,.221],f+1.49,.299,.043,.01,0x704519);
  b.box([.206,.213],f+1.47,.299,.165,.026,0xd7ccae,'brushed');
  b.box([.206,.232],f+1.47,.26,.114,.015,0xc0873e,'metal');
}

function openingStones(b,g,f){
  for(const s of [-1,1]){
    const x=s*1.903,w=s<0?.584:.776,y=f+1.506;
    b.box([x,.047],y,w,.435,.058,stone);
    b.box([x,.078],y,w-.057,.378,.008,0x95887b);
    b.box([x,.084],y,w-.073,.363,.007,0xe1d8c6);
    sign(g,[x,.09],front,y,w-.101,.311,(c,W,H)=>{
      c.fillStyle='#453e39';c.textAlign='center';c.textBaseline='middle';
      if(s<0){
        const lines=['THIS BVILDING','WAS OPENED BY','H E SIR WILLIAM PEEL','K C M G   K B E','28ᵀᴴ SEPTEMBER 1931'];
        for(const [i,line] of lines.entries()){
          c.font=(i===1||i===4?.115:.148)*H+'px '+roman;
          c.fillText(line,W/2,(.135+i*.184)*H,W*.956);
        }
      }else{
        const columns=['此院於一九','三十一年九','月二十八日','蒙','港督貝璐主','禮開幕特立','此石以紀其','盛'];
        c.font=H*.157+'px '+han;
        for(const [i,col] of columns.entries())for(const [k,ch] of [...col].entries())
          c.fillText(ch,(.92-.12*i)*W,(.137+.18*k)*H);
      }
    },(w-.101)/.311,true,164);
  }
}

function heading(g,x,z,y,width,height,text,style,size=.8){
  sign(g,[x,z],front,y,width,height,(c,w,h)=>{
    c.font=style.replace('@',String(size*h));c.textAlign='center';c.textBaseline='middle';
    c.shadowColor='rgba(39,20,10,.65)';c.shadowOffsetY=h*.058;c.shadowOffsetX=h*.028;c.shadowBlur=h*.029;
    c.fillStyle=y<4.65?'#d8ae63':'#52372a';
    const advance=w/(text.length+.26);
    for(let i=0;i<text.length;i++)c.fillText(text[i],w*.5+(i-(text.length-1)*.5)*advance,h*.51,advance*1.21);
  },width/height,true,90);
}

export function tangDoor(b,g,f){
  leaves(b,f);
  for(const s of [-1,1]){
    const x=1.147*s;
    b.box([x,.149],f+1.554,.497,3.136,.277,stone);
    b.box([.936*s,.26],f+1.366,.077,2.737,.149,0xb1a08e);
    for(const [dx,z,w] of [[-.132,.307,.071],[-.077,.309,.023],[.144,.316,.037],[.21,.342,.088]])
      b.box([x+dx*s,z],f+1.389,w,2.786,.098,cream);
    b.box([x,.237],f+.136,.549,.265,.287,0xb0a190);
    // Fluted corbels under the dentilled cap.
    const a=s*1.313;
    b.box([a,.312],f+2.92,.19,.617,.187,0xb8a993);
    for(let k=-2;k<=2;k++){
      const t=a+k*.035;
      b.pipe([t,f+2.703,.421],[t,f+3.127,.516],.033,cream);
    }
    b.box([a,.367],f+3.197,.286,.144,.469,cream);
    b.box([a,.325],f+2.655,.207,.069,.227,stone);
  }
  b.box([0,.144],f+2.976,2.571,.565,.322,stone);
  b.box([0,.28],f+2.713,1.919,.072,.118,0xb19f88);
  for(const [v,w,h,d,tint] of [[2.799,2.16,.073,.381,cream],[2.876,2.45,.035,.343,cream],
      [3.157,2.508,.04,.346,cream],[3.311,2.922,.088,.493,stone],
      [3.396,3.083,.097,.577,cream],[3.48,3.245,.077,.662,stone]]){
    b.box([0,d*.5],f+v,w,h,d,tint);
  }
  for(let i=-11;i<=11;i++)b.box([i*.102,.388],f+3.223,.059,.098,.152,cream);
  heading(g,0,.329,f+3.012,1.351,.237,'MDCCCCXXX','600 @px '+roman);
  openingStones(b,g,f);
}

function badge(b,y,z){
  // Small shield on the balcony. Use relief for the frame and book.
  // No imitation motto or unreadable miniature writing.
  const shield=new Shape();
  shield.moveTo(-.5,.5);shield.lineTo(.5,.5);shield.lineTo(.5,-.129);
  shield.quadraticCurveTo(.486,-.372,0,-.524);
  shield.quadraticCurveTo(-.486,-.372,-.5,-.129);shield.closePath();
  b.relief([0,z],y,front,shield,.739,.874,.068,0xbcb8a6);
  b.relief([0,z+.061],y,front,shield,.674,.807,.033,0x173e4e);
  b.box([0,z+.1],y+.282,.634,.207,.038,0x70311e);
  b.box([0,z+.118],y+.253,.511,.081,.02,0xbd8b43,'metal');
  for(const s of [-1,1]){
    b.box([s*.122,z+.138],y-.089,.232,.298,.06,0xe2bf81,'metal',front,.065*s);
    b.box([s*.113,z+.176],y-.074,.213,.281,.036,0xfff7e4,'solid',front,.089*s);
  }
  b.box([0,z+.196],y-.088,.016,.288,.013,bronze);
}

export function balcony(b,x,z,y,width,center=false){
  const depth=center?1.371:.644;
  const railing=z+depth-.126,pale=0xded8c9;
  const slab=center?.367:.251;
  b.box([x,z+depth/2],y-slab/2,width,slab,depth,0xd2c5b4);
  b.box([x,z+depth/2],y-.015,width+.023,.053,depth+.023,cream);
  for(const side of [-1,1]){
    const end=x+side*(width*.5-.177);
    b.box([end,railing],y+.377,.28,.749,.231,stone);
    b.box([end,railing],y+.744,.332,.088,.337,cream);
    b.box([end,z+depth*.5],y+.688,.154,.092,depth,cream);
    for(let k=1;k<(center?6:3);k++)b.post([end,z+k*.18],y+.32,.649,.032,pale,'metal');
  }
  b.box([x,railing],y+.69,width-.14,.116,.168,stone);
  diamonds(b,x,y+.335,railing,width-.607,.634,.309,.018,pale);
  if(center){
    badge(b,y+.462,railing+.075);
    b.post([0,z+.79],y-.411,.091,.349,0x352c24,'metal');
    b.cushion([0,z+.79],y-.536,.268,.198,.268,0xf6efe0,'lamp');
  }
}

export function inscriptions(g,z,eaves){
  // Physical plaques use the old school name, with Chinese read from
  // right to left. VNIVERSITY is the spelling incised in the stone.
  heading(g,0,z,eaves-.247,8.546,.405,'TANG CHI NGONG SCHOOL OF CHINESE','600 @px '+roman);
  // Keep the two halves between the raised window surrounds. The side
  // bays are offset east and west of the axis by different distances.
  heading(g,-1.536,z,eaves-1.502,1.618,.286,'VNIVERSITY','600 @px '+roman);
  heading(g,1.686,z,eaves-1.502,1.898,.286,'OF HONGKONG','600 @px '+roman);
  heading(g,0,z,eaves-4.03,7.276,.561,'院學文中昂志鄧學大港香','700 @px '+han,.933);
}

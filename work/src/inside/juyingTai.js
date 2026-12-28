import {sign} from './fixtures.js';

// HKU Catering, 6 Oct 2026 photographs. The seating corner and the red
// lantern stall are visible separately. Their relative offset is estimated.
const walnut=0x703a24,leather=0x723522,cream=0xf2debe,dark=0x39231c;
function lantern(b,x,z,y,slender=false){
  const w=slender?.348:.512,h=slender?.705:.538;
  b.post([x,z],(3.413+y)*.5,3.413-y,.013,dark,'metal');
  b.post([x,z],y+h*.497,.066,w*.212,dark,'metal');
  b.oval([x,z],y,w,h,w,0xffdf9a,'lamp');
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    const ring=j=>{
      const v=j*Math.PI/8;
      const r=w*.505*Math.sin(v);
      return [x+r*Math.cos(a),y+h*.5*Math.cos(v),z+r*Math.sin(a)];
    };
    for(let j=0;j<8;j++)b.pipe(ring(j),ring(j+1),.006,0xc4823b);
  }
}
function round(b,x,z){
  const p=[x,z];
  b.post(p,.05,.089,.885,walnut,'oak');
  b.post(p,.394,.665,.524,walnut,'oak');
  b.post(p,.753,.068,2.054,0x67331e,'oak');
  b.post(p,.795,.024,.947,0x241910,'metal');
  b.post(p,.826,.041,1.188,0xdbba96,'pearl');
  for(let k=0;k<9;k++){
    const angle=k*2*Math.PI/9,s=Math.sin(angle),c=Math.cos(angle);
    const to=(t,r)=>[x+r*s+t*c,z+r*c-t*s];
    b.post(to(0,1.207),.445,.102,.449,leather,'leather');
    for(const t of [-.149,.149]){
      b.post(to(t,1.075),.211,.419,.025,dark,'metal');
      b.post(to(t,1.348),.216,.432,.024,dark,'metal');
      b.box(to(t*.55,1.419),.59,.131,.288,.04,walnut,'oak',[s,c]);
    }
    b.cushion(to(0,1.406),.759,.427,.211,.07,leather,'leather',angle);
    for(const t of [-1,1])b.cushion(to(t*.219,1.369),.753,.125,.197,.067,leather,'leather',angle+t*.48);
  }
}
// The catering photographs show blue ceramic dishes around a shared pot.
function hotPot(b,x,z){
  const rim=0x8a8881;
  b.post([x,z],.873,.05,.36,0x332a22,'metal');
  b.post([x,z],.968,.156,.418,rim,'brushed');
  b.post([x,z],1.048,.012,.448,0xaaa496,'metal');
  b.post([x,z],1.056,.009,.407,0xe09b38);
  for(const s of [-1,1])b.box([x+.237*s,z],1.002,.085,.035,.101,dark);
  for(let j=0;j<8;j++){
    const a=j*Math.PI*.25,p=[x+Math.sin(a)*.421,z+Math.cos(a)*.421];
    b.post(p,.869,.045,.149,0x82bcbb,'pearl');
    b.post(p,.902,.037,.209,0xb2d7d1,'pearl');
    b.post(p,.921,.005,.191,cream);
    for(let i=0;i<6;i++){
      const t=2.4*i+j;
      b.oval([p[0]+.057*Math.sin(t),p[1]+.052*Math.cos(t)],.938+.014*(i%2),.058,.033,.066,
        [0x8bab36,0xca633a,0xe3be87,0xd48b76][j%4],'solid',[t,t*.51,0]);
    }
  }
  b.pipe([x-.104,1.063,z],[x-.301,1.143,z+.242],.014,0xbdb7ad,'brushed');
}
function booth(b,z){
  b.box([-4.357,z],.756,1.711,.073,.771,cream,'pearl');
  b.box([-4.357,z],.366,.554,.714,.403,walnut,'oak');
  b.box([-5.282,z],.587,.354,1.134,2.27,walnut,'oak');
  for(const s of [-1,1]){
    b.box([-4.217,z+s*.931],.523,1.842,1.043,.148,walnut,'oak');
    b.box([-4.217,z+s*.935],1.067,1.864,.037,.166,0xc39452,'brushed');
    b.cushion([-4.217,z+s*.803],.73,1.798,.535,.126,0x9b2823,'leather');
    b.cushion([-4.217,z+s*.646],.422,1.8,.128,.449,0xb73121,'leather');
  }
  lantern(b,-4.178,z,2.354,true);
}
function stall(b,group){
  // Illuminated timber surround, dark fretwork and a pair of red cylinders.
  b.box([5.194,5.255],1.726,1.144,3.452,4.855,walnut,'oak');
  b.box([4.609,5.255],1.663,.035,1.396,4.253,0x23252a,'metal');
  b.box([4.569,5.255],.966,.367,.065,4.262,0xd5ba94,'pearl');
  b.box([4.589,5.255],2.413,.082,.514,4.711,0x412118,'oak');
  b.box([4.575,5.255],2.927,.115,.495,4.067,0xffdfad,'lamp');
  for(let i=0;i<15;i++){
    const z=3.355+i*.271;
    b.box([4.511,z],2.927,.043,.515,.023,walnut,'oak');
  }
  for(const z of [3.379,7.131]){
    b.post([4.296,z],2.583,.977,.027,dark,'metal');
    for(const y of [2.335,2.784]){
      b.post([4.296,z],y,.392,.221,0xdd3029,'lamp');
      for(const s of [-1,1])b.post([4.296,z],y+s*.192,.029,.201,0x381b15,'metal');
      for(let i=0;i<9;i++){
        const a=i*Math.PI/4.5;
        b.post([4.296+Math.cos(a)*.112,z+Math.sin(a)*.112],y,.377,.008,0x902015);
      }
    }
  }
  sign(group,[4.54,5.255],[-1,0],2.419,2.023,.386,(g,w,h)=>{
    g.textAlign='center';g.fillStyle='#fff1c4';
    g.font='bold 68px sans-serif';g.fillText('水煮天下',w/2,h*.584);
    g.font='35px Georgia';g.fillText('Hot Pot & Malatang',w/2,h*.911);
  },5.24);
}
export function juYingTai(b,group,block){
  for(const z of [1.492,3.792,6.092]){
    booth(b,z);block(-4.385,z,2.244,2.205);
  }
  for(const [x,z] of [[1.32,2.18],[-1.048,6.773]]){
    round(b,x,z);block(x,z,3.05,3.05);
    lantern(b,x-.31,z-.11,2.596);lantern(b,x+.32,z+.021,2.654);lantern(b,x+.114,z+.386,2.242);
  }
  hotPot(b,-1.048,6.773);
  b.box([1.236,.109],1.704,7.966,3.409,.192,0x98502a,'oak');
  b.box([1.315,.224],1.733,3.588,1.998,.094,dark,'metal');
  sign(group,[1.315,.275],[0,1],1.733,3.502,1.913,(g,w,h)=>{
    const wash=g.createLinearGradient(0,h,w,0);
    wash.addColorStop(0,'#1b8d95');wash.addColorStop(.46,'#80b7c4');wash.addColorStop(1,'#dcc7db');
    g.fillStyle=wash;g.fillRect(0,0,w,h);
    for(let i=0;i<25;i++){
      g.beginPath();g.moveTo(0,h*(.58+i*.004));
      g.bezierCurveTo(w*.55,h*.844,w*.52,h*.17,w*.77+i*1.54,0);
      g.strokeStyle='rgba(252,251,242,.06)';g.stroke();
    }
  },1.84);
  b.box([1.32,.25],.578,3.827,.066,.413,walnut,'oak');
  stall(b,group);block(5.102,5.243,1.61,4.87);
}

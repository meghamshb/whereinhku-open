import {Color,Group,PlaneGeometry,Shape,Vector3} from 'three';
import {Batch} from '../inside/batch.js';
import {sign} from '../inside/fixtures.js';

// MC_FSCAC_50 faces the gap between the long planter and external stair.
// Local +X points south along Swire, +Z projects toward the open court.
// The survey closes the recess at -1.52. No route goes through that wall.
// The single small tree against the wall is just beyond the right jamb.
// See MC_FSCAC_50. Use a model from the same library as the other courts.
const yaw=-1.65893,origin=[420.75,69.723,-90.284];
const root=[3.814,1.368];
const swireAt=[origin[0]+Math.cos(yaw)*root[0]+Math.sin(yaw)*root[1],origin[1],
  origin[2]-Math.sin(yaw)*root[0]+Math.cos(yaw)*root[1]];
export const swireTree={kind:'tree',form:'court',at:swireAt,h:7.67,w:2.69};

const steel=0xb5b8af,ivory=0xe9e6d9,frame=0x3b3d3b;
function entrance(b){
  // Dark glazed doors, red reveals, and the long strip of transoms.
  b.box([-.15,-1.36],1.49,4.66,3,.14,0x252120);
  for(const x of [-2.01,1.803]){
    b.box([x,-.572],1.46,.403,2.91,1.348,0xa7361e,'plaster');
    b.box([x,-.976],1.34,.47,.093,.812,0xb7816a);
  }
  for(let j=0;j<4;j++){
    const x=(j-1.5)*.842-.10;
    b.box([x,-1.181],1.188,.825,2.36,.039,0x938f87,'window');
    b.box([x,-1.153],2.57,.821,.354,.045,0xa59f91,'window');
    b.box([x,-1.135],.102,.825,.132,.043,frame,'metal');
    // MC_FSCAC_51 looks back through the dark square-section frames.
    // The red visibility dots cross all four leaves at the same height.
    for(let k=-1;k<=1;k++){
      const u=x+k*.254;
      b.pipe([u,1.443,-1.162],[u,1.443,-1.149],.067,0xc03828);
    }
    if(j===1||j===2){
      const u=x+(j===1?.327:-.327);
      for(const y of [.648,1.255])b.pipe([u,y,-1.164],[u,y,-1.018],.032,steel,'metal');
      b.post([u,-1.016],.955,.946,.037,steel,'brushed');
    }
  }
  for(let i=-2;i<=2;i++)b.box([i*.842-.1,-1.144],1.38,.057,2.77,.108,frame,'metal');
  for(const h of [2.355,2.776])b.box([-.1,-1.139],h,3.422,.069,.139,frame,'metal');
  b.box([-.214,-.67],2.807,4.584,.245,1.647,0xa5a191);
  b.box([-.21,.022],3.09,4.628,.674,.292,ivory,'plaster');
  for(let i=0;i<5;i++){
    const at=[-1.737+i*.816,-.437];
    b.post(at,2.607,.171,.165,0xe5ded0);
    b.post(at,2.52,.018,.114,0x706b5e,'metal');
    b.post(at,2.508,.013,.086,0xfaf1d7,'lamp');
  }
  // Fluted cladding over the doors and the joint at the column return.
  for(let k=0;k<52;k++)b.box([-2.131+k*.0797,.168],3.078,.007,.626,.011,0xb1a99d);
  b.box([-2.346,.883],3.384,.524,6.773,4.498,ivory,'plaster');
  b.box([-.045,-.151],5.46,4.091,4.192,.124,0x586267,'window');
  for(let i=0;i<=4;i++)b.box([-2.071+i*1.012,-.072],5.46,.067,4.181,.121,frame,'metal');
  for(const h of [3.484,5.394,7.47])b.box([-.041,-.063],h,4.118,.081,.137,frame,'metal');
  b.box([.002,.593],.012,4.129,.017,3.637,0x999693,'tile');
  b.box([-.1,-.977],.024,3.264,.021,.253,0x77726a,'brushed');
  b.box([-.1,-.433],.026,1.721,.012,.47,0xe5d6a1);
  for(let i=0;i<23;i++)for(let j=0;j<6;j++)
    b.post([-.903+i*.073,-.618+j*.073],.035,.009,.037,0xd1bc86);
  for(const z of [.133,1.337,2.48])b.post([-1.796,z],.449,.884,.043,steel,'metal');
  for(const y of [.449,.881])b.pipe([-1.796,y,.123],[-1.796,y,2.49],.049,steel,'metal');
  for(const z of [.133,1.337,2.48])b.post([-1.796,z],.046,.05,.115,frame,'metal');
}

// One bent strip for the lettering. The metal fascia, returns and soffit
// share the curve so the words stay registered when seen from either end.
function canopy(b,g){
  function arc(t){
    const s=1-t;
    // Fit the shared edge of the two 90° views, not just the ends.
    return [-2.438*s**3+1.236*t*s*s+7.038*t*t*s+3.181*t**3,
      3.103*s**3+7.56*t*s*s+1.764*t*t*s+.024*t**3];
  }
  const rim=Array.from({length:29},(_,i)=>arc(i/28));
  for(let i=1;i<rim.length;i++){
    const a=rim[i-1],d=rim[i];
    b.strip(a,d,3.705,.573,.112,0xcccac0,'metal');
    for(const y of [3.426,3.984])b.strip(a,d,y,.032,.127,0x858885,'metal');
  }
  const outline=[[-2.438,-.038],...rim,[3.181,-.038]];
  b.plate(outline,3.465,0x838784,'metal',[],true);
  b.plate(outline,3.971,steel,'metal');
  for(const x of [-1.97,-.665,.64,1.945]){
    const stop=rim.find(p=>p[0]>=x);
    b.box([x,stop[1]/2],3.417,.046,.08,stop[1],0x626762,'metal');
  }
  const label=sign(g,[0,0],[0,1],3.707,1,.499,(c,w,h)=>{
    c.fillStyle='#1d201e';c.textBaseline='middle';c.textAlign='center';
    c.shadowColor='rgba(48,50,46,.51)';c.shadowOffsetY=3;c.shadowOffsetX=2;c.shadowBlur=2;
    // Place the words by the panorama sightlines on the curve. Canvas
    // maxWidth shrinks long runs but never spreads short ones to fit.
    const u=t=>(t-.04)/.743*w;
    c.font='700 '+h*.472+'px "Microsoft JhengHei",sans-serif';
    for(const [i,ch] of [...'方樹泉文娛中心'].entries())
      c.fillText(ch,u(.173+i*.062),h*.235,w*.053);
    c.font='700 '+h*.402+'px Arial,sans-serif';
    for(const [word,a,d] of [['FONG',.055,.147],['SHU',.16,.223],['CHUEN',.234,.343],
      ['AMENITIES',.357,.552],['CENTRE',.569,.755]]){
      c.save();c.translate(u((a+d)*.5),h*.736);
      c.scale((u(d)-u(a))/c.measureText(word).width,1);c.fillText(word,0,0);c.restore();
    }
  },12.8,true,144);
  const geo=new PlaneGeometry(1,.499,28,1),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
    const t=.04+.743*(p.getX(i)+.5),[x,z]=arc(t),[e,d]=arc(t+.001);
    const r=.081/Math.hypot(e-x,d-z);
    p.setXYZ(i,x+(z-d)*r,p.getY(i),z+(e-x)*r);
  }
  geo.computeVertexNormals();
  label.geometry.dispose();label.geometry=geo;
}

// MC_FSCAC_50 shows a clump of long, broad, arching leaves. Each
// petiole continues into a lighter midrib with drooping edges. A few
// outer cells are split crosswise, as on the older leaves in the photo.
function fans(b,x,z,h){
  const data=b.group('foliage'),normal=new Vector3();
  for(let i=0;i<24;i++){
    const turn=i*2.39996+x,dx=Math.cos(turn),dz=Math.sin(turn);
    const age=(i+.5)/24,spread=.366+.84*age,arch=.083+.77*age;
    const length=h*(1.035-.669*age+.092*Math.sin(i*6.93+x));
    const half=.159+.091*Math.sin(age*Math.PI);
    const base=[x+.24*dx,.401,z+.211*dz];
    const root=[x+dx*spread*.47,.43+length*.444,z+dz*spread*.397];
    b.pipe(base,root,.048+(i%4)*.008,i%3?0x67723c:0x797941,'foliage');
    const tint=new Color([0x4b6127,0x485723,0x46572d,0x6b762f,0x314b24][i%5]);
    const k=data.v.length/3;
    for(let j=0;j<=10;j++){
      const t=j/10,bend=spread*t*(.408+.506*t),rise=length*.619*t-arch*t**4;
      const w=half*Math.pow(Math.sin(Math.PI*(.012+t*.982)),.481);
      const twist=.478*Math.sin(turn+2.76*t),a=turn+twist;
      const ax=Math.sin(a),az=-Math.cos(a);
      for(const s of [-1,-.044,.044,1]){
        const edge=Math.abs(s)===1;
        const split=edge&&age>.34&&(j+3*i+s)%8===0;
        const u=s*w*(split?.236:1),fold=edge?w*(.44+.11*Math.sin(j*4+turn)):0;
        data.v.push(root[0]+dx*(bend+fold)+ax*u,root[1]+rise+u*twist-fold*.35,root[2]+dz*(bend+fold)+az*u);
        const slope=(spread*(.408+1.012*t))/(length*.619);
        const lift=1-4*arch*t**3/(length*.619),curl=s*.44*lift-twist*slope;
        normal.set(-dx*lift+ax*curl,slope,-dz*lift+az*curl).normalize();
        data.n.push(normal.x,normal.y,normal.z);data.uv.push(s*.5+.5,t);
        const light=(.58+.49*t+.19*Math.cos(turn))*(edge?.841:1.242);
        data.c.push(tint.r*light,tint.g*light,tint.b*light);
      }
      if(j)for(let side=0;side<3;side++){
        const a=k+4*(j-1)+side;
        data.i.push(a,a+4,a+1,a+1,a+4,a+5);
      }
    }
  }
}

function bed(b){
  // The box ends flush with the projecting wall. Large upright, folded
  // blades grow from groups of stalks behind a square tubular rail.
  b.box([-6.363,4.282],.213,7.491,.426,2.262,0xa7a293);
  b.box([-6.369,4.28],.432,7.193,.033,2.002,0x423124);
  const ends=[-10.022,-2.712];
  for(let j=0;j<=5;j++){
    const x=ends[0]+j*1.462;
    b.box([x,5.39],.582,.098,.776,.101,0x858581,'brushed');
    if(j===0||j===5)b.box([x,4.281],.949,.112,.089,2.342,steel,'brushed');
    if(j<5){
      b.box([x+.739,5.413],.276,.347,.148,.055,0x53534a,'metal');
      b.box([x+.739,5.449],.279,.304,.102,.025,0xd7c781);
    }
  }
  b.box([-6.362,5.39],.956,7.467,.1,.114,steel,'brushed');
  for(const [x,z,h] of [[-3.272,4.13,6.11],[-4.508,4.49,6.64],[-6.152,4.14,5.22],
    [-7.433,4.51,6.012],[-8.851,4.129,5.184],[-9.45,4.72,4.06]]){
    fans(b,x,z,h);
    b.leaf([x,z],.881,1.622,.923,1.27,0x374d16,19);
  }
}

function swireWall(g){
  sign(g,[7.758,.044],[0,1],7.06,3.274,1.096,(c,w,h)=>{
    c.fillStyle='#262227';c.textBaseline='middle';c.textAlign='center';
    c.shadowColor='rgba(32,24,22,.6)';c.shadowBlur=3;c.shadowOffsetX=3;c.shadowOffsetY=6;
    c.font='700 '+h*.417+'px "Microsoft JhengHei",sans-serif';
    c.fillText('太　古　樓',w*.5,h*.282,w*.791);
    c.font='700 '+h*.277+'px Georgia,serif';c.fillText('SWIRE BUILDING',w*.5,h*.749,w*.977);
  },2.891,true,240);
}

function drive(b){
  b.post(root,.024,.056,1.03,0x524338);
  const yellow=0xe2b533,ink=0x262620;
  for(const [x,z] of [[2.389,5.862],[4.198,8.273]]){
    // Wrap the diagonal bands around solid square posts in the loading area.
    const s=.203;
    b.box([x,z],.474,s,.945,s,ink);
    for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){
      const band=new Shape(),t=dx===0?.043:-.043;
      band.moveTo(-s/2,-t-.041);band.lineTo(s/2,t-.041);
      band.lineTo(s/2,t+.041);band.lineTo(-s/2,-t+.041);band.closePath();
      for(let j=0;j<5;j++)b.relief([x+dx*.102,z+dz*.102],.109+j*.183,[dx,dz],band,1,1,.003,yellow,'solid');
    }
    b.box([x,z],.947,s,.02,s,yellow);
  }
  b.strip([2.68,5.9],[12.626,5.9],.006,.008,.144,yellow);
  b.strip([3.57,1.046],[10.706,1.046],.006,.008,.132,yellow);
  for(let i=0;i<4;i++){
    const x=3.65+i*2.286;
    b.strip([x,1.046],[x+1.916,5.9],.005,.008,.121,yellow);
  }
}
export function swireFront(parent,shared){
  const g=new Group();g.name='Fong Shu Chuen · Swire forecourt';
  g.position.set(...origin);g.rotation.y=yaw;
  const b=new Batch(g,shared);
  entrance(b);canopy(b,g);bed(b);swireWall(g);drive(b);b.flush(true);
  parent.add(g);
}

import {BoxGeometry,CircleGeometry,CylinderGeometry,ExtrudeGeometry,Matrix4,PlaneGeometry,RingGeometry,Shape} from 'three';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {add,along} from './batch.js';
import {pigments} from './colours.js';

const ivory=0xf4f0e6,cedar=0x794831,bronze=0xa38750,shadow=0x483930;
const white=0xf8f7f1,steel=0x949390;
const eastPair=code=>code==='MB121'||code==='MB122';
const tallRooms=code=>code==='MB103'||eastPair(code);

// The east-wing chairs have a broad writing surface in front of the
// sitter and a narrow tail over the right-hand side of the frame.
function writingArm(){
  const top=new Shape();
  top.moveTo(.061,.346);
  top.lineTo(.292,.346);top.quadraticCurveTo(.319,.346,.319,.319);
  top.lineTo(.319,.013);top.quadraticCurveTo(.319,-.012,.294,-.012);
  top.lineTo(.223,-.012);top.quadraticCurveTo(.201,-.012,.201,.012);
  top.lineTo(.201,.084);top.quadraticCurveTo(.201,.141,.143,.141);
  top.lineTo(.056,.141);top.quadraticCurveTo(.035,.141,.035,.164);
  top.lineTo(.035,.32);top.quadraticCurveTo(.035,.346,.061,.346);
  const g=new ExtrudeGeometry(top,{depth:.025,curveSegments:2,bevelEnabled:false});
  return mergeVertices(g.rotateX(-Math.PI/2).translate(0,.687,0));
}

// The plastic shell is thin and the room material shades both sides.
// Sweep its profile once, folding the outer edges back into a lip.
function studyChair(){
  const sections=[
    [.399,-.193,.171,.009,0,.012,0],[.428,-.211,.198,.01,0,.009,0],
    [.449,-.161,.216,.011,0,.012,0],[.432,-.036,.219,.012,0,.023,0],
    [.423,.098,.192,.012,0,.036,-.012],[.451,.157,.17,.009,.006,.042,-.022],
    [.52,.173,.166,0,.011,.018,-.034],[.711,.197,.201,0,.012,.003,-.036],
    [.798,.225,.201,0,.013,-.009,-.029],[.833,.231,.172,0,.011,-.014,-.02],
    [.828,.242,.17,0,0,-.014,-.02]
  ];
  const across=[-.98,-1,-.565,0,.565,1,.98];
  const g=new PlaneGeometry(1,1,across.length-1,sections.length-1);
  let i=0;
  for(const [y,z,w,dy,dz,rise,curl] of sections)for(const u of across){
    const rim=Math.abs(u)===.98?-1:Math.abs(u)===1?0:1;
    g.attributes.position.setXYZ(i++,w*u,y+dy*rim+rise*u*u,z-dz*rim+curl*u*u);
  }
  g.computeVertexNormals();
  return g;
}

export function mainStudySeats(b,{main,seats,rows}){
  const chair=studyChair();
  const arm=main.tablets?writingArm():null,pose=new Matrix4();
  const tube=new CylinderGeometry(.5,.5,1,5,1,true),ink=0x292727;
  // Draw the near rows first from the usual rear doorway. The same
  // opaque meshes still work from either direction in a free walk.
  for(let i=seats.length-1;i>=0;i--){
    const {x,z,shade}=seats[i];
    pose.makeTranslation(x,0,z);
    b.emit('labPaint',chair,pose,shade);
    for(const s of [-1,1]){
      const leg=x+s*.174;
      for(const t of [-1,1]){
        b.pipe([x+s*.207,-.003,z+t*.215],[leg,.423,z+t*.133],.023,ink,'metal',tube);
      }
      b.pipe([leg,.417,z-.148],[leg,.417,z+.144],.023,ink,'metal',tube);
    }
    // Tie both rails to the low point of the cupped seat.
    b.pipe([x-.174,.424,z+.098],[x+.174,.424,z+.098],.023,ink,'metal',tube);
    if(arm){
      b.pipe([x+.173,.41,z-.087],[x+.244,.414,z-.062],.024,ink,'metal',tube);
      b.pipe([x+.244,.41,z-.062],[x+.248,.679,z-.062],.025,ink,'metal',tube);
      b.box([x+.249,z-.152],.675,.047,.027,.271,ink,'metal');
      b.emit('walnut',arm,pose,0xc89056);
    }
  }
  if(main.singleDesks){
    // Neither end of a desk leg is exposed. Leave the square steel
    // section open where it meets the floor and the underside.
    const leg=new BoxGeometry(.022,.7,.025);
    const sides=leg.groups.filter(g=>g.materialIndex!==2&&g.materialIndex!==3);
    leg.setIndex(sides.flatMap(({start,count})=>Array.from(leg.index.array.slice(start,start+count))));
    for(let i=rows.length-1;i>=0;i--)for(const {x,w} of rows[i].desks){
      const z=rows[i].z-main.tableOffset,d=main.tableDepth;
      b.box([x,z],.745,w,.029,d,0xefbd79,'oak');
      b.box([x,z],.71,w-.022,.043,d-.038,ink,'metal');
      for(const s of [-1,1])for(const t of [-1,1]){
        const px=x+s*(w/2-.038),pz=z+t*(d/2-.041);
        b.emit('metal',leg,pose.makeTranslation(px,.35,pz),ink);
        b.lighting?.fixture([px,pz],.35,.022,.7,.025,'metal');
      }
    }
    leg.dispose();
  }
  chair.dispose();arm?.dispose();tube.dispose();
}

// Local X along the wall, positive Z into the room.
function joinery(b,p,n){
  return (x,y,z,w,h,d,tint,key='solid')=>
    b.box(add(along(p,n,x),n,z),y,w,h,d,tint,key,n);
}

function casement(part,x,w,lo,hi,nx,ny,trim,key,z=.036){
  const h=hi-lo;
  part(x,lo+h/2,z-.014,w,h,.024,key==='window'?0xf5f9fa:0xb0c9cb,key);
  for(let j=0;j<=nx;j++)
    part(x+(j/nx-.5)*w,lo+h/2,z,w>.98?.044:.03,h+.046,.047,trim);
  for(let j=0;j<=ny;j++)part(x,lo+j*h/ny,z+.001,w,j&&j<ny?.033:.053,.048,trim);
}

function archedOpening(b,p,n,w,spring,rise){
  return (r,base,z,colour,key)=>{
    const edge=spring+r-w*.5;
    const section=new Shape();
    section.moveTo(-r,base);
    section.lineTo(-r,edge);
    section.quadraticCurveTo(0,edge+2*rise,r,edge);
    section.lineTo(r,base);
    section.closePath();
    b.relief(add(p,n,z),0,n,section,1,1,.012,colour,key);
  };
}

// Estates' G07 counter-area photo faces this opening from the lobby.
// Only the timber doors and curved fanlight carry through to the inside.
function groundDoor(b,p,n,w){
  const part=joinery(b,p,n);
  const spring=2.964,rise=.337,leaf=2.413;
  const arch=archedOpening(b,p,n,w,spring,rise);
  arch(w/2+.114,.008,.053,0x432b21,'walnut');
  arch(w/2+.066,.008,.066,0x734331,'walnut');
  arch(w/2,.008,.079,shadow,'solid');
  const r=w/2-.036;
  arch(r,leaf+.079,.092,0x485154,'glass');
  part(0,leaf+.033,.112,w+.031,.103,.032,cedar,'walnut');
  part(0,spring-.184,.112,2*r,.035,.018,cedar);
  for(const i of [-1,0,1]){
    const top=spring+rise*(1-i*i*.25);
    part(r*i/2,(top+leaf+.074)/2,.114,i?.036:.087,top-leaf-.074,.022,cedar);
  }
  for(const s of [-1,1]){
    const x=s*w/4,width=w/2-.174;
    part(x,leaf/2,.098,w/2-.013,leaf-.024,.017,0x714332,'walnut');
    casement(part,x,width,1.627,2.247,2,2,shadow,'frost',.134);
    for(const [y,h] of [[.307,.332],[1.047,.936]]){
      part(x,y,.11,width+.059,h+.063,.014,shadow);
      part(x,y,.119,width+.036,h+.037,.013,0x85533a,'walnut');
      part(x,y,.13,width,h,.014,0x613725,'walnut');
    }
    part(s*.082,.992,.115,.057,.17,.026,bronze,'brushed');
    b.oval(add(along(p,n,s*.082),n,.142),.992,.056,.056,.053,bronze,'metal');
  }
}

// The ITS reverse view shows three arched sashes across G07's timber
// end wall. Keep the clock, projectors and door at their plan positions.
function groundLining(b,part,p,n,width,h){
  const count=Math.ceil(width/1.86),pitch=width/count;
  for(let i=0;i<count;i++){
    const x=(i+.5)*pitch-width/2;
    part(x,h/2,.006,pitch,h,.022,i%2?0xd69e56:0xd19a54,'walnut');
    if(i)part(x-pitch/2,h/2,.021,.014,h,.011,0x654731);
  }
  for(const y of [1.067,2.14,3.213])part(0,y,.021,width,.009,.012,0x956831);
  if(n[1]!==-1)return;
  for(const i of [-1,0,1]){
    const u=along(p,n,i*width*.29);
    const w=i?1.04:1.636,lo=.968,spring=h-.913,rise=.311;
    const arch=archedOpening(b,u,n,w,spring,rise);
    arch(w/2+.091,lo-.072,.036,0x573322,'walnut');
    arch(w/2+.043,lo-.017,.049,0x824d2c,'walnut');
    arch(w/2,lo,.062,0xdde9ed,'window');
    const sash=joinery(b,u,n);
    sash(0,spring-.437,.087,w,.074,.041,shadow);
    for(const y of [lo+.856,spring-.211])sash(0,y,.086,w,.04,.037,cedar);
    sash(0,(lo+spring+rise)/2,.091,.062,spring+rise-lo,.048,shadow);
    sash(0,lo-.034,.092,w+.212,.081,.149,0x734731,'walnut');
    b.lighting.opening(along(u,n,-w/2),along(u,n,w/2));
  }
}

// ITS MB103 image 2, MB121/122 image 3. Both leaves continue through
// a framed transom almost to the tiles. Keep the surveyed jamb centres.
function tallDoor(part,w,ceiling,central){
  const head=ceiling-.056,leaf=head-.767;
  const dark=0x482619,field=central?0xb47a3d:0x7b4328,trim=central?0x774026:0x562c1c;
  const wood=(x,y,z,width,h,d,c)=>part(x,y,z,width,h,d,c,'walnut');
  wood(0,head/2,.012,w+.104,head,.035,dark);
  for(const sign of [-1,1]){
    const x=sign*w/4;
    wood(sign*(w/2+.032),head/2,.064,.079,head,.134,trim);
    wood(sign*(w/2+.085),head/2,.054,.027,head,.095,dark);
    wood(x,leaf/2,.048,w/2-.012,leaf-.03,.046,field);
    for(const edge of [-1,1])wood(x+edge*(w/4-.041),leaf/2,.079,.063,leaf-.028,.027,trim);
    for(const y of [leaf-.067,leaf-.641,.109])
      wood(x,y,.079,w/2-.073,.099,.029,trim);
    // Two recessed timber fields above the doors, separated by a proud stile.
    wood(x,(leaf+head)/2,.054,w/2-.068,head-leaf-.093,.063,field);
    wood(x,(leaf+head)/2,.085,w/2-.151,head-leaf-.159,.025,trim);
    wood(x,(leaf+head)/2,.098,w/2-.178,head-leaf-.189,.012,field);
    part(sign*.065,1.133,.101,.043,.234,.046,steel,'brushed');
    for(const y of [1.036,1.223])part(sign*.065,y,.134,.022,.027,.065,steel,'brushed');
    part(sign*.065,1.131,.166,.023,.216,.026,steel,'brushed');
  }
  wood(0,leaf,.09,w+.057,.116,.106,trim);
  wood(0,head-.028,.087,w+.174,.088,.118,dark);
  wood(0,(leaf+head)/2,.103,.078,head-leaf-.078,.063,trim);
  part(-w*.324,leaf-.111,.14,.246,.056,.09,steel,'brushed');
  part(-w*.248,leaf-.06,.178,.214,.018,.023,shadow,'metal');
}

function doorway(b,door,plan,item){
  const {side,x,z,w}=door;
  const n=side?[-side,0]:[0,-1];
  if(item.code==='MBG07')return groundDoor(b,[x,z],n,w);
  const part=joinery(b,[x,z],n);
  if(tallRooms(item.code))
    return tallDoor(part,w,plan.height,item.code==='MB103'&&door===plan.main.doors[0]);
  const tutorial=plan.main.tutorial;
  const solid=clothRooms.has(item.code)||item.code==='MB256';
  const upper=item.floor==='2',pale=upper&&!tutorial&&(!solid||item.code==='MB201'||item.code==='MB217');
  const edge=pale?ivory:cedar,face=pale?'labPaint':'walnut';
  const head=tutorial?(upper?2.641:2.883):3.637;
  const r=w/2;
  part(0,head/2,.011,w+.103,head,.035,shadow);
  part(0,head,.068,w+.226,.146,.129,edge,face);
  part(0,head+.078,.093,w+.279,.038,.163,edge,face);
  for(const s of [-1,1]){
    part(s*(r+.035),head/2,.069,.076,head,.123,edge,face);
    part(s*(r+.082),head/2,.077,.026,head,.148,edge,face);
  }
  const leaf=tutorial?(upper?2.592:2.308):2.72;
  const count=w<1.01?1:2;
  for(let i=0;i<count;i++){
    const span=w/count,mid=(i-(count-1)/2)*span;
    part(mid,leaf/2,.036,span-.012,leaf-.018,.046,edge,face);
    const lo=tutorial?.165:.483;
    if(solid){
      for(const [y,h] of [[.863,.668],[1.931,1.302]]){
        part(mid,y,.068,span-.139,h,.032,pale?0xb8b1a4:shadow);
        part(mid,y,.085,span-.19,h-.061,.018,pale?0xe8e4d9:0x72402b,face);
      }
    }else casement(part,mid,span-.149,lo,leaf-.098,tutorial?2:1,tutorial?(upper?5:3):1,edge,'frost',.081);
    if(!tutorial){
      part(mid,.288,.071,span-.158,.273,.041,pale?0xe1dccc:0x633923,face);
      part(mid,.083,.074,span-.084,.087,.043,0x887057,'metal');
    }
    const handle=mid+(span/2-.102)*(i?-1:1);
    part(handle,1.06,.11,.052,.294,.061,shadow,'metal');
    for(const y of [.929,1.194])part(handle,y,.144,.039,.031,.118,bronze,'brushed');
    part(handle,1.061,.2,.026,.306,.031,bronze,'brushed');
    for(const y of [.308,leaf-.301])part(mid+(span/2-.024)*(i?1:-1),y,.087,.03,.127,.038,steel,'metal');
  }
  if(head-leaf>.354){
    part(0,leaf+.016,.07,w,.118,.102,edge,face);
    if(solid&&item.code!=='MB256'){
      part(0,(leaf+head)/2,.033,w-.024,head-leaf-.069,.041,pale?ivory:0x613a28,face);
    }else casement(part,0,w-.076,leaf+.11,head-.093,solid?5:3,solid?2:1,edge,'frost',.064);
  }
  if(item.code==='MB236'){
    // TELI 73.1 has the number on an adjacent fixed light.
    part(1.317,1.716,.02,1.116,1.821,.068,cedar,'walnut');
    casement(part,1.317,1,.862,2.588,2,3,cedar,'frost',.079);
  }
  if(tutorial&&!upper){
    // First-floor doors share their frame with two fixed lights. The
    // fixed part runs towards the centre of the bay, away from the jamb.
    const dir=Math.sign((plan.d/2-z)*side);
    for(const step of [1,2]){
      const dx=dir*step*(w+.064);
      part(dx,head/2,.033,w+.024,head,.059,edge,face);
      casement(part,dx,w-.062,.159,leaf,2,3,edge,'frost',.082);
      casement(part,dx,w-.062,leaf+.079,head-.07,2,1,edge,'frost',.082);
      for(let j=0;j<6;j++)part(dx,head-.114-j*.061,.127,w-.142,.035,.037,shadow);
    }
  }
}

function windowBay(b,p,n,w,plan,item){
  const {appearance:a,code}=item;
  const part=joinery(b,p,n),top=Math.min(3.432,plan.height-.259);
  const lo=plan.main.tutorial?.721:.911;
  const trim=plan.main.tutorial?0x6f4332:0x594739;
  part(0,(top+lo)/2,.013,w+.112,top-lo+.137,.065,0x5f5952);
  casement(part,0,w,lo,top,3,4,trim,'window',.066);
  for(const s of [-1,1]){
    part(s*(w/2+.034),(top+lo)/2,.093,.069,top-lo+.192,.144,ivory,'plaster');
    part(s*w/6,(top+lo)/2,.103,.057,top-lo+.039,.063,trim);
  }
  part(0,lo-.048,.101,w+.225,.079,.256,ivory);
  part(0,lo-.107,.063,w+.161,.065,.127,0xd3c8b3);
  part(0,top+.086,.086,w+.183,.128,.19,ivory);
  const curtain=a.curtain||code==='MB256';
  if(a.blinds||curtain)part(0,top+.045,.189,w+.221,.058,.115,0xc5c3b7,'metal');
  if(a.blinds){
    const stop=lo+.422;
    for(let y=top;y>stop;y-=.069)part(0,y,.171,w+.022,.056,.031,0xf7f4df);
    for(const s of [-1,1])part(s*w*.393,(stop+top)/2,.187,.011,top-stop,.009,0xd6d3c9);
    part(w/2+.024,lo+1.16,.209,.01,1.475,.012,white);
    part(w/2+.024,lo+.446,.209,.025,.075,.025,0xc8bda9);
  }else if(curtain){
    for(let k=0;k<2;k++)for(let j=0;j<13;j++){
      const x=(k?1:-1)*w*(.54-j*.022);
      const colour=code==='MB237'?0x8c543c:pigments[a.curtain]||0xc7b189;
      part(x,(top+lo)/2-.063,.23+.047*Math.sin(j*2.117),w*.031,top-lo+.291,.096,colour,'fabric');
    }
  }
  b.lighting.opening(along(p,n,-w/2),along(p,n,w/2));
}

function writingPanel(b,p,n,w){
  const part=joinery(b,p,n);
  part(0,1.546,.064,w+.072,1.244,.061,steel,'brushed');
  part(0,1.546,.099,w,1.168,.017,0xf9fbf9,'labPaint');
  part(0,.936,.109,w+.049,.034,.136,steel,'brushed');
  for(const [k,c] of [0x263237,0xc23832,0x335274].entries())
    part((k-1)*.137,.961,.141,.125,.019,.021,c);
}

// Seen facing the teaching wall in MB103_3 and the first two ITS views
// of each east room. The screen rolls down in front of the moving board.
export function mainBoards(b,{w,height,main}){
  if(!main?.tablets&&!main?.singleDesks)return false;
  const part=joinery(b,[0,0],[0,1]);
  const wide=main.singleDesks,side=-Math.sign(main.lectern[0]);
  const span=w*(wide?.496:.535),x=side*w*(wide?.122:.174);
  const low=wide?.888:1.281,high=wide?2.353:2.539,top=height-.538;
  for(const edge of [-1,1]){
    const u=x+edge*(span/2+.073);
    part(u,top/2,.073,.164,top,.153,0xc6c6be,'brushed');
    part(u+edge*.023,top/2,.159,.094,top,.03,0xe7e6de,'brushed');
    part(u-edge*.048,top/2,.153,.013,top-.017,.028,0x505555,'metal');
  }
  if(wide){
    const size=Math.min(2.192,w*.2);
    part(w*.263,2.134,.071,size,size,.066,0xb2afaa,'brushed');
    part(w*.263,2.134,.113,size-.049,size-.049,.031,white,'labPaint');
  }else{
    part(x,1.394,.064,span-.025,1.173,.066,white,'labPaint');
    part(-side*w*.285,top-.147,.082,w*.393,.092,.153,0xe8e4de,'brushed');
  }
  part(x,(low+high)/2,.121,span+.023,high-low+.055,.068,steel,'brushed');
  part(x,(low+high)/2,.162,span-.019,high-low,.023,0x224f41,'solid');
  part(x,low-.028,.156,span,.032,.128,0xe1e1de,'brushed');
  part(x,.803,.113,span+.03,.039,.206,0xcececa,'brushed');
  return true;
}

// The ITS views show grey panels edged in timber, with blue-grey in
// MB142 and a bright blue surface in MB167. Split at the plan openings.
function clothPanels(part,width,doors,code){
  const colours=code==='MB167'?[0x118ec0,0x158abe]:
    code==='MB142'?[0x8092ab,0xb8b8bf]:[0xb5b0ab,0xc9c4bc];
  function run(from,to){
    const w=to-from,x=(to+from)/2;
    if(w<.64)return;
    const count=Math.ceil(w/2.09),step=w/count;
    part(x,1.737,.016,w,1.801,.039,0x795038,'walnut');
    for(let i=0;i<count;i++){
      const u=from+(i+.5)*step;
      part(u,1.737,.044,step-.008,1.704,.035,colours[i%2],'fibre');
    }
    for(const y of [.856,2.618])part(x,y,.052,w,.048,.057,cedar,'walnut');
    for(const sign of [-1,1])part(x+sign*(w/2-.017),1.737,.057,.034,1.719,.036,cedar,'walnut');
  }
  let start=-width/2+.126;
  for(const {x,w} of doors.sort((a,b)=>a.x-b.x)){
    run(start,x-w/2-.247);
    start=x+w/2+.247;
  }
  run(start,width/2-.126);
}

function bookcases(part,width){
  for(const side of [-1,1]){
    const x=side*(width/2-.717);
    part(x,1.411,.018,1.061,2.82,.051,0x47291f,'walnut');
    for(const s of [-1,1]){
      part(x+s*.512,1.411,.144,.043,2.839,.247,cedar,'walnut');
      part(x+s*.244,.332,.169,.477,.573,.167,0x673a26,'walnut');
      part(x+s*.083,.517,.264,.056,.024,.029,bronze,'brushed');
    }
    for(let i=0;i<=5;i++)part(x,.643+i*.432,.14,1.037,.04,.251,0x835133,'walnut');
  }
}

const clothRooms=new Set(['MB103','MB121','MB122','MB141','MB142','MB151','MB167','MB201','MB217','MB237']);
const timberFloors=new Set(['MB103','MB235','MB239A','MB256']);

// On the rear wall in 121 and 122 the fabric stops at the broad side
// of the door. The narrow return carries the electrical fittings.
function tallPanels(part,face,width,n,doors,east){
  const rear=n[1]===-1;
  if(n[1]===1||doors.length===3)return;
  let left=-width/2+.082,right=width/2-.082;
  if(east&&rear){
    const {x,w}=doors[0],side=Math.sign(-x);
    if(side>0)right=-x-w/2-.189;
    else left=-x+w/2+.189;
    const u=-x+side*(w/2+.376);
    part(u,2.831,.018,.027,2.829,.031,0xccc5b6);
    part(u,1.473,.043,.447,.074,.074,ivory);
    for(let j=-2;j<=2;j++)part(u+j*.082,1.39,.054,.071,.074,.052,white);
    if(side<0){
      part(u,1.893,.064,.342,.618,.112,0x838688,'metal');
      part(u,1.89,.122,.32,.571,.016,0xb8babb,'brushed');
      part(u-.121,1.886,.141,.019,.073,.026,shadow);
    }
  }else if(!rear){
    if(n[0]>0)right-=1.047;
    else left+=1.047;
  }
  const w=right-left,x=(left+right)/2,low=east?1.139:1.041,high=east?3.017:2.884;
  const panels=east&&rear?2:Math.round(w/1.647),step=w/panels;
  const y=(high+low)/2,h=high-low;
  for(let j=0;j<panels;j++){
    const tint=east?(j%2?0xe2d0b7:0xb9b3b2):0xeee4df;
    face(left+(j+.5)*step,y,.0735,step-.006,h-.037,tint,'fabric');
    if(j)face(left+j*step,y,.0735,.006,h,0x685342,'solid');
  }
  for(const edge of [left,right])part(edge,y,.05,.042,h+.041,.09,cedar,'walnut');
  for(const edge of [low,high])part(x,edge,.057,w+.055,.042,.109,cedar,'walnut');
  part(x,low+.016,.103,w+.021,.018,.063,0xb3804d,'walnut');
  return {left,right,low,high};
}

// Draw just the room-facing plaster. The thick timber perimeter covers
// the joints, so no second wall or full backboard hides behind the cloth.
function studyWall(b,p,n,width,h,doors,east){
  const part=joinery(b,p,n),top=n[0]?2.947:h;
  const frame=new Matrix4().makeRotationY(Math.atan2(...n));
  function face(x,y,z,w,height,tint=0xf4efe7,key='plaster'){
    if(w<=0||height<=0)return;
    const plane=new PlaneGeometry(w,height),uv=plane.attributes.uv;
    const scale=key==='fabric'?1.3:1.35;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/scale,uv.getY(i)*height/scale);
    const at=add(along(p,n,x),n,z);
    b.emit(key,plane,frame.setPosition(at[0],y,at[1]),tint);
    plane.dispose();
  }
  const panel=tallPanels(part,face,width,n,doors,east);
  const lo=-width/2-.003,hi=width/2+.003;
  function plaster(a,c,y0,y1){
    face((a+c)/2,(y0+y1)/2,-.0015,c-a,y1-y0);
  }
  if(panel){
    const {left,right,low,high}=panel;
    plaster(lo,hi,0,low);
    plaster(lo,hi,high,top);
    plaster(lo,left,low,Math.min(high,top));
    plaster(right,hi,low,Math.min(high,top));
  }else plaster(lo,hi,0,top);
  b.lighting?.fixture(add(p,n,-.113),top/2,width+.214,top,.223,'plaster',n);
  if(n[0])upperWall(b,p,n,width,top,h);
  part(0,.069,.024,width,.138,.051,east?0xe8e0d5:0x664737);
  part(0,h-.013,.018,width,.026,.037,0x897967);
}

// The downlights wash the plaster above the fabric. Shade the wall's
// vertices in the existing material, avoiding extra lamps or overlays.
function upperWall(b,p,n,width,top,h){
  const count=Math.round(width/1.91),pitch=width/count;
  const wall=new PlaneGeometry(width+.005,h-top,count*10,6);
  const frame=new Matrix4().makeRotationY(Math.atan2(...n));
  frame.setPosition(p[0]-.0015*n[0],(h+top)/2,p[1]-.0015*n[1]);
  const g=b.group('plaster'),base=g.v.length;
  b.emit('plaster',wall,frame,0xf4efe7);
  for(let i=base;i<g.v.length;i+=3){
    const u=(g.v[i]-p[0])*n[1]-(g.v[i+2]-p[1])*n[0]+width/2;
    const dx=u-pitch*(Math.floor(u/pitch)+.5),drop=h-g.v[i+1];
    const spread=.085+.47*drop,fade=Math.sin(Math.PI*drop/(h-top));
    const wash=fade*Math.exp(-dx*dx/(spread*spread))*.415;
    g.c[i]*=1+wash;g.c[i+1]*=1+wash*.76;g.c[i+2]*=1+wash*.41;
  }
  wall.dispose();
  const rim=new RingGeometry(.064,.093,12).rotateX(Math.PI/2);
  const lens=new CircleGeometry(.064,12).rotateX(Math.PI/2);
  const cup=new CylinderGeometry(.09,.093,.031,12,1,true);
  for(let i=0;i<count;i++){
    const at=add(along(p,n,(i+.5)*pitch-width/2),n,.4);
    b.emit('metal',cup,frame.makeTranslation(at[0],h-.015,at[1]),0x5e5a51);
    b.emit('lamp',lens,frame.makeTranslation(at[0],h-.024,at[1]),0xfff2cf);
    b.lighting?.fixture(at,h-.017,.128,.013,.128,'lamp');
    b.emit('brushed',rim,frame.makeTranslation(at[0],h-.031,at[1]),0xd6cebd);
  }
  rim.dispose();lens.dispose();cup.dispose();
}

function walls(b,plan,item){
  const {w,d,height:h,main}=plan;
  const {tutorial,side,doors}=main;
  const {code,appearance:a}=item;
  const floor=a.carpet?[0xcbb896,'carpet']:timberFloors.has(code)?[0xc68e5a,'stageWood']:
    clothRooms.has(code)?[0xd5cebe,'vinyl']:[0xfdfbf6,'tile'];
  b.box([0,d/2],-.081,w+.178,.162,d+.178,...floor);
  for(const s of [-1,1]){
    for(const end of [true,false]){
      const p=end?[0,s===1?0:d]:[-s*w/2,d/2],n=end?[0,s]:[s,0];
      const width=end?w:d;
      if(tallRooms(code)){
        studyWall(b,p,n,width,h,doors.filter(door=>door.side===(end?0:-s)),eastPair(code));
        continue;
      }
      const part=joinery(b,p,n);
      part(0,h/2,-.113,width+.214,h,.223,0xf4efe7,'plaster');
      part(0,.091,.024,width,.182,.051,0x755e4d,'walnut');
      part(0,.188,.019,width,.016,.049,0xa08265);
      part(0,h-.131,.081,width,.235,.181,0xd3c8b9,'plaster');
      part(0,h-.256,.062,width,.034,.138,ivory);
      part(0,h-.105,.109,width,.171,.239,ivory);
      if(code==='MBG07'){
        groundLining(b,part,p,n,width,h);
        continue;
      }
      if(clothRooms.has(code)&&(end?s===-1:!a.curtain||s!==side)){
        const openings=doors.filter(door=>door.side===(end?0:-s))
          .map(door=>({x:end?-door.x:-s*(door.z-d/2),w:door.w}));
        if(openings.length<3)clothPanels(part,width,openings,code);
        continue;
      }
      if(code==='MB256'&&end&&s===1)bookcases(part,width);
      if(end){
        if(s===-1&&side&&w>5){
          // Pair of high returns above the back row, clear of the door.
          for(const k of [-1,1]){
            const x=k*w*.298,span=Math.min(1.967,w*.205);
            part(x,h-.471,.078,span+.104,.296,.164,ivory);
            part(x,h-.474,.161,span,.206,.018,0x756f61);
            for(let j=0;j<7;j++)part(x,h-.381-j*.031,.181,span,.018,.041,ivory);
          }
          part(0,.359,.029,w,.112,.058,ivory);
          part(0,.335,.073,.287,.113,.039,white);
          for(let j=-1;j<=1;j++)part(j*.079,.334,.096,.039,.036,.013,0x60615f);
        }
        continue;
      }
      const outside=s===side&&code!=='MB113C'&&code!=='MB154';
      if(outside||(!side&&(a.curtain||a.blinds)&&s===-1)){
        const bays=tutorial?1:Math.max(1,Math.round(d/3.19));
        for(let i=0;i<bays;i++){
          const z=d*(i+.5)/bays;
          windowBay(b,[p[0],z],n,Math.min(2.308,d/bays*.701),plan,item);
        }
      }else if(!side||s===side){
        // Ventilation grille and a slim picture rail along the return.
        part(0,h-.619,.014,width-.015,.044,.041,0xd1c6b7);
        const span=Math.min(1.528,width*.369);
        for(const j of [-1,1]){
          const x=j*width*.256;
          part(x,h-.855,.034,span,.277,.051,0x666055);
          for(let k=0;k<9;k++)part(x,h-.736-.029*k,.069,span,.017,.027,ivory);
        }
      }
      if(!side||s===side){
        part(0,.341,.023,width,.107,.051,0xe6e4da);
        for(const j of [-1,1]){
          part(j*width*.229,.342,.06,.218,.093,.027,white);
          for(const t of [-1,1]){
            const dx=j*width*.229+t*.048;
            part(dx,.359,.077,.009,.019,.008,shadow);
            for(const m of [-1,1])part(dx+m*.016,.328,.077,.013,.008,.008,shadow);
          }
        }
      }
    }
  }
  for(const door of doors)doorway(b,door,plan,item);
  if(a.display75){
    if(w>5.6)writingPanel(b,[side===1?-1.931:1.931,0],[0,1],1.702);
    else{
      // MB239A has no located entrance. Its right-hand blind occupies
      // the old board position, so use the clear return opposite it.
      const inward=side||1;
      writingPanel(b,[-inward*w/2,d*.48],[inward,0],2.46);
    }
    if(code==='MB113C')writingPanel(b,[0,d],[0,-1],2.34);
  }
  if(a.camera){
    const z=d-.785;
    b.post([.063,z],h-.175,.34,.056,steel,'metal');
    b.post([.063,z],h-.332,.07,.186,white);
    b.oval([.063,z],h-.382,.177,.148,.136,0x303132,'glass');
  }
  if(!side&&code!=='MB100'&&code!=='MB239A'&&!tallRooms(code)){
    // High glazing above the projection wall of the side-wing classrooms.
    for(const s of [-1,1]){
      const p=[s*w*.236,0];
      casement(joinery(b,p,[0,1]),0,w*.334,h-.717,h-.299,3,1,cedar,'window',.036);
      b.lighting.opening([p[0]-w*.167,0],[p[0]+w*.167,0]);
    }
  }
}

// Each louvre has a vertical web and a small return, both visible on
// the walk. A solid block would bury four more faces per blade.
function blade(length,depth,width){
  const web=new PlaneGeometry(length,depth).translate(0,-depth/2,0);
  const lip=new PlaneGeometry(length,width).rotateX(Math.PI/2).translate(0,-depth,0);
  const g=mergeGeometries([web,lip]);
  web.dispose();lip.dispose();
  return g;
}

function studyCeiling(b,{d,height:h,main}){
  const nx=main.singleDesks?5:3,nz=Math.round(d/1.93);
  const frame=new Matrix4(),across=blade(1.186,.037,.016);
  const cross=blade(.564,.036,.012).rotateY(Math.PI/2);
  const lamp=new PlaneGeometry(1.156,.555).rotateX(Math.PI/2);
  for(let i=0;i<nx;i++){
    const x=(i-(nx-1)/2)*1.8;
    for(let j=0;j<nz;j++){
      const z=(j+.5)*d/nz;
      b.box([x,z],h-.012,1.204,.024,.602,0x85847e,'metal');
      b.emit('lamp',lamp,frame.makeTranslation(x,h-.03,z),0xfcfcf6);
      b.lighting?.fixture([x,z],h-.024,1.156,.012,.555,'lamp');
      for(let v=-2;v<=2;v++)
        b.emit('brushed',across,frame.makeTranslation(x,h-.0245,z+v*.142),0xd1d2ce);
      for(let u=-6;u<=6;u++)
        b.emit('brushed',cross,frame.makeTranslation(x+u*.097,h-.023,z),0xc9ccc9);
    }
  }
  lamp.dispose();across.dispose();cross.dispose();
  for(const s of [-1,1]){
    const x=s*1.8;
    for(const k of [1,nz-1]){
      const z=k*d/nz;
      b.box([x,z],h-.012,.586,.024,.585,0x655f57);
      for(let i=0;i<8;i++)b.box([x,z+(i-3.5)*.069],h-.036,.549,.036,.045,0xd2d1ca,'metal');
    }
  }
}

export function mainClassroom(b,plan,item){
  if(tallRooms(item.code)){
    // Batch allocates materials in first-use order. Let the opaque chairs,
    // desks and fittings write depth before the broad room surfaces.
    for(const key of ['labPaint',plan.main.tablets?'walnut':'oak','fabric','brushed','lamp','metal','solid'])
      b.group(key);
  }
  walls(b,plan,item);
  const {w,d,height:h}=plan;
  b.box([0,d/2],h+.056,w,.111,d,0xf5f4ec,'ceiling');
  if(tallRooms(item.code))return studyCeiling(b,plan);
  const nx=Math.max(2,Math.round(w/2.448)),nz=Math.max(2,Math.round(d/2.083));
  for(let k=0;k<nx;k++)for(let j=0;j<nz;j++){
    const x=w*((k+.5)/nx-.5),z=d*(j+.5)/nz;
    b.box([x,z],h-.058,1.255,.116,.333,0xb1b4ae,'brushed');
    b.box([x,z],h-.116,1.231,.022,.301,0x827f77,'brushed');
    for(const s of [-1,1])b.box([x,z+s*.069],h-.133,1.171,.047,.119,0xfffdf4,'lamp');
    for(let i=-5;i<6;i++)b.box([x+i*.108,z],h-.146,.009,.028,.299,0xd4d4cd,'brushed');
  }
  const vents=Math.ceil(w/4.645);
  for(let k=0;k<vents;k++){
    const x=w*((k+.5)/vents-.5);
    for(let j=1;j<nz;j+=2){
      const z=d*j/nz;
      b.box([x,z],h-.023,.6,.044,.599,0x85837d);
      for(let i=0;i<5;i++)b.box([x,z],h-.048-i*.013,.55-i*.098,.012,.55-i*.098,ivory);
    }
  }
}

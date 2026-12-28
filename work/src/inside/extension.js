import {extensionNotices} from './print.js';
import survey from '../precinct/lePaths.json' with {type:'json'};
import {Shape,Path} from 'three';
import {add,along,dist} from './batch.js';

// Condensed green numerals on the LG1 tiled wall. Draw the silhouette and
// return as one casting, so it remains legible obliquely from the bridge.
function digit(id){
  const a=new Shape();
  switch(id){
    case '2':
      a.moveTo(.01,.688);a.lineTo(.01,.866);
      a.bezierCurveTo(.01,1.056,.99,1.056,.99,.866);
      a.lineTo(.99,.735);a.bezierCurveTo(.99,.58,.556,.359,.36,.136);
      a.lineTo(1,.136);a.lineTo(1,0);a.lineTo(0,0);a.lineTo(0,.117);
      a.bezierCurveTo(.175,.377,.656,.626,.656,.75);a.lineTo(.656,.823);
      a.bezierCurveTo(.656,.903,.354,.903,.354,.823);a.lineTo(.354,.688);
      break;
    case '3':
      a.moveTo(.018,.704);a.lineTo(.018,.853);a.bezierCurveTo(.018,1.05,.98,1.05,.98,.853);
      a.lineTo(.98,.642);a.quadraticCurveTo(.98,.551,.799,.511);
      a.quadraticCurveTo(.992,.478,.992,.395);a.lineTo(.992,.149);
      a.bezierCurveTo(.992,-.05,.008,-.05,.008,.149);a.lineTo(.008,.302);
      a.lineTo(.343,.302);a.lineTo(.343,.18);a.bezierCurveTo(.343,.106,.646,.106,.646,.18);
      a.lineTo(.646,.394);a.quadraticCurveTo(.646,.451,.512,.451);a.lineTo(.32,.451);
      a.lineTo(.32,.568);a.lineTo(.498,.568);a.quadraticCurveTo(.646,.568,.646,.633);
      a.lineTo(.646,.816);a.bezierCurveTo(.646,.896,.349,.896,.349,.816);a.lineTo(.349,.704);
      break;
    case '4':{
      a.moveTo(0,.366);a.lineTo(.483,1);a.lineTo(.879,1);a.lineTo(.879,.345);
      a.lineTo(1,.345);a.lineTo(1,.21);a.lineTo(.879,.21);a.lineTo(.879,0);
      a.lineTo(.554,0);a.lineTo(.554,.21);a.lineTo(0,.21);
      const hole=new Path();hole.moveTo(.556,.345);hole.lineTo(.556,.748);hole.lineTo(.261,.345);
      hole.closePath();a.holes.push(hole);break;
    }
    case '5':
      a.moveTo(.024,1);a.lineTo(.974,1);a.lineTo(.974,.865);a.lineTo(.354,.865);a.lineTo(.354,.626);
      a.bezierCurveTo(.522,.691,.979,.667,.979,.53);a.lineTo(.979,.154);
      a.bezierCurveTo(.979,-.05,.009,-.05,.009,.154);a.lineTo(.009,.294);a.lineTo(.351,.294);
      a.lineTo(.351,.18);a.bezierCurveTo(.351,.106,.647,.106,.647,.18);a.lineTo(.647,.48);
      a.bezierCurveTo(.647,.561,.369,.558,.346,.462);a.lineTo(.024,.462);
  }
  a.closePath();return a;
}

export function lectureEntry(b,n,at,part,sign,w,label,primary){
  const edge=0x6e6454,aluminium=0x999593;
  const dark=label==='2'&&!primary;
  part(0,1.16,.013,w+.081,2.32,.152,edge);
  for(const s of [-1,1])part(s*(w*.5+.011),1.154,.085,.051,2.309,.128,0x9f9484,'brushed');
  part(0,2.29,.09,w+.092,.067,.11,aluminium,'brushed');
  // LG2 shows single leaves at LE6–8 and one single and a pair at LE9.
  if(w<1.3){
    part(0,1.14,.081,w-.052,2.223,.047,0xe6decf);
    part(-.12,1.425,.115,.214,1.167,.033,edge);
    part(-.12,1.425,.133,.169,1.121,.009,0x615c54,'glass');
    part(0,.113,.131,w-.052,.179,.034,aluminium,'brushed');
    part(w*.32,1.05,.155,.055,.268,.052,aluminium,'brushed');
    part(w*.32-.049,1.076,.203,.141,.028,.044,edge,'metal');
  }else for(const s of [-1,1]){
    const leaf=s*w*.249,slot=s*.217;
    part(leaf,1.14,.084,w*.487,2.234,.046,dark?0x444943:0xeee5d4);
    part(slot,1.155,.116,.169,1.623,.019,0x736650,'metal');
    part(slot,1.154,.129,.138,1.584,.013,0x875734,'glass');
    part(slot,1.223,.142,.132,.012,.007,0xc9af87);
    part(leaf,.09,.118,w*.485,.139,.025,aluminium,'brushed');
    if(label==='1'||dark){
      part(s*.054,1.131,.162,.04,.277,.092,aluminium,'brushed');
      continue;
    }
    part(leaf,1.063,.146,w*.486,.234,.047,aluminium,'brushed');
    part(leaf,1.049,.175,w*.484,.049,.019,0xbbb9af,'metal');
    for(const away of [-1,1]){
      part(leaf+away*w*.219,1.155,.172,.011,.011,.006,edge);
      part(leaf+away*w*.219,.971,.172,.011,.011,.006,edge);
    }
  }
  if(label==='1'||Number(label)>5||label==='2'||!primary){
    // Reading aid at the lintel. LG2 finishes are a continuation of LG1.
    part(0,2.494,.132,.614,.203,.046,0x174737);
    sign(0,2.494,.158,.594,.191,(ctx,width,height)=>{
      ctx.fillStyle='#fffef6';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='650 '+height*.687+'px Manrope, sans-serif';
      ctx.fillText('LE'+label,width*.5,height*.545);
    });
    return;
  }
  // The theatre number sits on the return next to the opening, not on a leaf.
  const side=label==='3'?-1:1;
  const x=side*(w*.5+.317);
  b.relief(at(x-.17,1.019),2.417,n,digit(label),.346,1.092,.067,0x104239);
  part(x,1.731,1.032,.164,.191,.044,0xf6f2ec);
  part(x,1.754,1.062,.084,.072,.016,0x827966,'brushed');
  part(x,1.512,1.032,.116,.124,.051,0xa6a49d,'metal');
  part(x,1.512,1.064,.088,.079,.013,0x454447);
}

// Keep the doorway spot close to the numeral along the slatted return.
export function extensionLights(plan,spot){
  for(const room of plan.rooms){
    if(!/^LE[2-5]$/.test(room.codes[0]))continue;
    for(const door of room.doors){
      const q=add(door.at,door.face,.96);
      spot(q,3.636);
    }
  }
}

// The recess is in the room polygon. Place the fixtures just
// beyond its tiled face and leave both doors clear.
export function lockerBank(b,room){
  const [left,right]=[...room.doors].sort((a,z)=>a.at[0]-z.at[0]);
  const n=left.face;
  const length=dist(left.at,right.at)-(left.w+right.w)*.5-.09;
  const start=along(left.at,n,left.w*.5+.045);
  const depth=Math.max(...room.outline.map(q=>q[1]))-left.at[1]+.099;
  const at=(x,d)=>add(along(start,n,x),n,depth+d);
  const bankLength=length-1.22;
  const count=Math.floor(bankLength/.373);
  for(let i=0;i<count;i++){
    const x=.813+i*.373;
    b.box(at(x,.212),.759,.368,1.462,.403,0x958e7c,'metal',n);
    for(let row=0;row<3;row++){
      const h=.28+row*.481;
      b.box(at(x,.422),h,.362,.473,.024,0xd6ceb9,'solid',n);
      b.box(at(x-.116,.444),h+.069,.027,.053,.018,0x665e4f,'metal',n);
      for(let k=0;k<3;k++)b.box(at(x,.441),h+.108+k*.021,.109,.007,.009,0x696451,'solid',n);
    }
  }
}

// Keep the simplified cutaway in register with the Blender gallery.
// Local p is positive west and north. Centres below are true grid E/N.
export function extensionLanding(b,parent,plan,makeSign){
  const {posts,machines,panel,bench,noticeboard}=survey.landing;
  const [e,n]=plan.gridOrigin,north=[0,1];
  const local=([x,y])=>[e-x,y-n];
  function slats(p,width,normal=north){
    for(let k=0;k<4;k++)
      b.box(add(p,normal,(k-1.5)*.108),.418,width,.064,.102,0xd9a167,'oak',normal);
    for(const s of [-1,1])
      b.box(along(p,normal,s*width*.334),.211,.094,.381,.359,0xe6e3db,'metal',normal);
  }
  for(const [i,point] of posts.entries()){
    const p=local(point);
    b.box(p,1.295,.851,2.59,.851,0xe7ad76,'walnut');
    for(const s of [-1,1])for(let j=-4;j<=4;j++){
      b.box([p[0]+s*.426,p[1]+j*.087],1.296,.009,2.592,.012,0x624434);
      b.box([p[0]+j*.087,p[1]+s*.426],1.296,.012,2.592,.009,0x624434);
    }
    if(i)slats(add(p,north,-.716),1.914);
    else for(const offset of [.698,1.671])slats(along(p,north,offset),1.957,[1,0]);
  }
  slats(local(bench),2.328);
  const green=local(panel);
  b.box(add(green,north,.131),1.33,1.165,2.66,.27,0xacca51,'glass');
  b.relief(add(along(green,north,-.213),north,.273),1.441,north,digit('2'),.426,1.115,.046,0xfffcde,'solid');
  const bank=local(machines);
  for(let j=-1;j<=1;j++){
    const p=along(bank,north,j*1.116);
    b.box(add(p,north,-.379),.963,1.071,1.925,.791,j===1?0x3e5457:0x5dacae);
    b.box(add(p,north,.021),1.276,.946,1.022,.041,0x344643,'glass');
    b.box(add(p,north,.044),.416,.744,.202,.057,0x393a3a);
    for(let k=0;k<4;k++)b.box(add(p,north,.046),.874+k*.234,.9,.042,.056,0xd8e8e6);
  }
  const q=local(noticeboard);
  b.box(add(q,north,.128),1.607,2.36,1.253,.069,0x624431,'walnut');
  makeSign(parent,add(q,north,.165),north,1.607,2.317,1.209,extensionNotices,1.917,true);
  const table=along(q,north,-.65);
  b.box(add(table,north,.437),.721,.86,.04,.476,0xb99469,'oak');
  for(const s of [-1,1])for(const dz of [.225,.642])
    b.post(add(along(table,north,s*.385),north,dz),.36,.71,.025,0x3c3733,'metal');
  b.box(add(table,north,.322),.432,.397,.033,.421,0x315a46);
  b.box(add(table,north,.144),.652,.392,.291,.043,0x315a46);
}

import {tub as booth} from './commonsUpholstery.js';
import {studyChair} from './commonsSeats.js';
import {add,along,edges,unit} from './batch.js';
import {place,frontage,face,skin,panel,rounded,white,ash,metal,ink,xyz} from './commonsParts.js';

// Chair shades, boards and capacities follow the individual ITS photographs.
const shades={red:0xb74951,green:0x92b782,yellow:0xf5cf5f,blue:0x7484b3,lime:0xd7dc98,charcoal:0x37383e};
const steel=0x8e9293;
function leg(b,p,x,z,h,n){
  const foot=place(p,n,x*1.13,z*1.149),upper=place(p,n,x,z);
  b.deck(xyz(foot,.029),xyz(upper,h),.021,.022,steel,'metal');
  b.box(foot,.028,.033,.048,.036,ink,'solid',n);
  b.lighting?.stamp(foot,.044,.044,n,0,.146,.918);
}
export function chair(b,p,n,col,mesh=false){
  // n points toward the table. Four splayed legs, moulded shell, narrow
  // hand slot and a curved back with visible edge thickness.
  for(const u of [-.173,.173])for(const v of [-.164,.164])leg(b,p,u,v,.427,n);
  b.box(p,.397,.369,.025,.353,0x474845,'metal',n);
  const pad=rounded(p,.443,.429,.063,n,3);
  panel(b,pad,.416,.454,col);
  const curve=[-.222,-.192,-.119,-.063,.063,.119,.192,.222].map(x=>place(p,n,x,-.229+x*x*1.37));
  for(const x of [-.188,.188]){
    b.deck(xyz(place(p,n,x,-.17),.39),xyz(place(p,n,x,-.188),.595),.021,.02,steel,'metal');
  }
  const key=mesh?'acoustic':'solid';
  skin(b,curve,.517,.736,col,key,false);
  skin(b,curve.slice(0,4),.736,.779,col,key,false);
  skin(b,curve.slice(4),.736,.779,col,key,false);
  skin(b,curve,.779,.815,col,key,false);
  for(const x of [-.222,.222]){
    b.box(place(p,n,x,-.162),.661,.012,.305,.017,col,'solid',n);
    if(mesh)b.box(place(p,n,x*.87,-.184),.024,.036,.046,.056,ink,'solid',n);
  }
  edges(curve,(a,z)=>b.strip(a,z,.812,.012,.016,col),false);
  b.lighting?.stamp(p,.384,.432,n,0,.403,.431);
}
export function table(b,c,w,d,n,col=ash,room){
  const frame=room?0x292928:metal;
  const coat=room?'solid':'metal';
  b.box(c,.74,w-.014,.014,d-.014,0x92643e,'solid',n);
  b.box(c,.758,w,.024,d,col,col===white?'solid':'veneer',n);
  for(const x of [-1,1]){
    const u=x*(w/2-(room ? .071 : .139));
    b.box(along(c,n,u),.691,.054,.066,d-.148,frame,coat,n);
    for(const v of [-1,1]){
      const pos=place(c,n,u,v*(d/2-(room ? .064 : .123)));
      b.box(pos,.381,.053,.696,.053,frame,coat,n);
      b.box(pos,.027,.049,.027,.049,ink,'solid',n);
      b.lighting?.stamp(pos,.061,.061,n,0,.142,.954);
    }
  }
  b.box(c,.678,w-.106,.078,.072,frame,coat,n);
  if(room){
    for(const sign of [-1,1])b.box(add(c,n,sign*(d/2-.067)),.7,w-.115,.055,.042,frame,coat,n);
    // Long study tables join shorter leaves with separate cable wells.
    const leaves=Math.max(1,Math.round(w/2.19));
    const span=w/leaves;
    for(let i=0;i<leaves;i++){
      const q=along(c,n,(i+.5-leaves/2)*span);
      if(i)b.box(along(q,n,-span/2),.771,.003,.003,d-.004,0x97633c,'solid',n);
      if(room.number===13)continue;
      b.box(q,.771,span*.547,.004,.025,0x453731,'metal',n);
      b.box(add(q,n,-.018),.774,span*.552,.003,.009,0xccaf8a,'metal',n);
      for(const u of [-1,1])b.box(along(q,n,u*span*.271),.774,.009,.003,.042,0x887e72,'metal',n);
    }
  }
  b.lighting?.stamp(c,w-.063,d-.064,n,0,.611,.506);
}
export function display(b,c,n,h=1.591,w=1.29,thick=w*.587){
  b.box(c,h,w,thick,.081,ink,'solid',n);
  b.box(add(c,n,.044),h,w-.043,thick-.044,.013,0x142126,'glass',n);
  b.box(place(c,n,w*.34,.054),h-thick*.5+.012,.021,.006,.004,0xff785e,'lamp',n);
  b.box(add(c,n,.057),h-thick*.5+.012,.06,.008,.005,metal,'metal',n);
}
// The two solid end walls are perpendicular to the room frontage, even
// where the floor is deeper than it is wide. The photos locate the glazing
// relative to the viewer. The exact table offsets are estimates.
export function studyOrientation(r){
  const {c,n,width,depth}=frontage(r);
  const side=[2,4,5,7,10,11,13,14,17,18,20].includes(r.number)?-1:1;
  return {c,n,width,depth,side};
}
export function studyTable(b,r){
  const {width,depth,c,n,side}=studyOrientation(r);
  const windowRoom=r.number===6||r.number===16;
  // Rooms 4, 5 and 13 are photographed looking away from their screens.
  const screen=windowRoom||[4,5,13].includes(r.number)?-side:side;
  const normal=[-screen*n[1],screen*n[0]];
  // Toe in the free-standing monitor to face the middle of the table.
  const dir=r.number===15?unit(add(normal,n,.511)):normal;
  const col=r.number===13?0x676ba1:shades[r.chair];
  const arms=[1,5,7,8,11,13,14,17].includes(r.number);
  const compact=r.seats<=7;
  function lengthFor(longest){
    return Math.min(width-1.206,Math.max(1.56,longest*(compact?.62:.729)));
  }
  // ITS's photographs distinguish the single head chair, paired
  // ends, two five-seat tables in 4, and the unequal rows in 12.
  function cluster(mid,seats,ends){
    const sides=seats-ends.length;
    const longest=Math.ceil(sides/2);
    const tablet=lengthFor(longest);
    const deep=Math.min(depth-1.415,windowRoom?1.146:longest>2?1.316:1.127);
    table(b,mid,tablet,deep,n,r.number===13?0xf7a85d:0xf4c688,r);
    for(const j of [-1,1]){
      const row=j===1?Math.floor(sides/2):longest;
      for(let i=0;i<row;i++){
        const u=tablet*((i+.5)/row-.5);
        // Tuck the chairs under the tables along the window bays and
        // the paired tables in Room 4. Keep the perimeter aisle clear.
        const out=(windowRoom||r.number===4)?.122+.01*Math.sin(i*23+j):.174+.047*Math.sin(i*23+j*7+r.number);
        const turn=.073*Math.sin(i*3.64+j*1.5+r.number);
        const v=add(n.map(x=>-j*x*Math.cos(turn)),[n[1],-n[0]],Math.sin(turn));
        studyChair(b,place(mid,n,u,j*(deep/2+out)),v,col,arms);
      }
    }
    for(const end of ends){
      const face=[-end*n[1],end*n[0]];
      studyChair(b,along(mid,n,end*(tablet/2+.143)),face,col,arms);
    }
  }
  if(r.number===4){
    // Two separate five-seat groups face the intervening gap.
    for(const j of [-1,1])cluster(along(c,n,j*1.163),5,[j]);
  }else{
    const both=[5,6,15].includes(r.number);
    const ends=both?[-1,1]:r.seats%2||r.number===12?[-screen]:[];
    // Allow for the end display in compact rooms and the floor stand
    // in 15. Bias the long tables toward one wall as in the ITS views,
    // leaving one continuous aisle rather than two half-width gaps.
    let centre=c;
    if(compact)centre=along(c,n,screen*((width-lengthFor(Math.floor(r.seats/2)))/2-.257));
    else if(r.number===15)centre=along(c,n,-screen*.298);
    else if(windowRoom)centre=add(c,n,-.205);
    else if(r.number===13)centre=add(c,n,.113);
    else if([11,14,22].includes(r.number))centre=add(c,n,-.125);
    cluster(centre,r.seats,ends);
  }
  const onStand=r.number===15;
  const offset=[1,11,14,17].includes(r.number)?-.219*depth:onStand?-.317*depth:0;
  const edge=place(c,n,screen*(width/2-(onStand?.616:.157)),offset);
  const level=compact?1.343:1.579;
  display(b,edge,dir,level,compact?.976:1.184);
  // The photograph of Room 15 has a separate floor stand. In the other
  // rooms the mounting block and outlet attach to the end wall.
  if(onStand){
    const foot=add(edge,dir,-.081);
    b.post(foot,.793,1.532,.079,steel,'metal');
    b.box(foot,.079,.806,.068,.124,steel,'metal',dir);
    for(const j of [-1,1]){
      const bar=along(foot,dir,j*.377);
      b.box(bar,.044,.055,.046,.519,steel,'metal',dir);
      for(const k of [-1,1])b.post(add(bar,dir,k*.221),.025,.038,.054,ink);
    }
    b.box(add(foot,dir,.076),1.008,.439,.028,.27,ink,'metal',dir);
  }
  if([1,11,12,14,17].includes(r.number)){
    // Suspended panels leave a narrow cable drop at the ceiling.
    const rod=add(edge,dir,-.061);
    b.post(rod,1.791,2.071,.046,steel,'metal');
    b.post(rod,2.801,.043,.116,0xafafaa,'metal');
    b.box(add(rod,dir,.039),.977,.361,.024,.217,0x464644,'metal',dir);
  }
  b.box(add(edge,dir,-.058),level,.428,.342,.072,0x4a4b49,'metal',dir);
  const plate=add(edge,dir,onStand?-.054:-.036);
  b.box(plate,.824,.331,.101,.052,0xcacac3,'metal',dir);
  for(let j=-1;j<=1;j++){
    const end=along(plate,dir,j*.098);
    b.box(add(end,dir,.026),.824,.063,.053,.014,0x4b4946,'solid',dir);
    if(j===1)continue;
    b.box(add(end,dir,.049),.824,.033,.037,.041,ink,'solid',dir);
    let last=xyz(add(end,dir,.064),.824);
    for(let i=1;i<=6;i++){
      const t=i/6;
      const p=place(end,dir,(j?.122:-.092)*t+.031*Math.sin(t*3.14),.064-.069*t+.055*Math.sin(t*Math.PI));
      const q=xyz(p,.824+(level-.824-.219)*t*t-(j?.126:.246)*Math.sin(t*Math.PI));
      b.pipe(last,q,.008,0x292729);
      last=q;
    }
  }
  if(r.board){
    const p=place(c,n,r.number===15?-.74:r.number===17?-.156:0,-depth/2+.106);
    const size=r.number===15?1.941:r.number===5?2.17:r.number===1?3.041:Math.min(width-.66,3.473);
    b.box(p,1.525,size,1.257,.029,metal,'metal',n);
    b.box(add(p,n,.024),1.525,size-.039,1.217,.021,0xf7f8f3,r.number===22?'litBoard':'enamel',n);
    b.box(add(p,n,.069),.916,size,.024,.075,metal,'metal',n);
    for(let j=0;j<2;j++)b.box(place(p,n,-.3+j*.147,.079),.937,.122,.019,.018,j?0xab3035:0x363f66,'solid',n);
  }
}
export function monitor(b,p,n,h=.77,wide=false){
  const w=wide?.807:.555;
  const col=wide?0x3a3940:greyMetal;
  b.box(p,h+.018,.266,.019,.193,metal,'metal',n);
  b.box(p,h+.126,.068,.209,.036,metal,'metal',n);
  display(b,add(p,n,.019),n,h+.336,w,wide?.355:.326);
  b.box(add(p,n,.048),h+.178,w-.012,wide?.021:.05,.029,col,'metal',n);
  // Recessed keyboard bed, staggered key rows and a braided display lead.
  const keys=add(p,n,.263);
  b.box(keys,h+.008,.367,.014,.137,col,'metal',n);
  for(let i=0;i<5;i++){
    const r=place(keys,n,(i%2-.5)*.008,(i-2)*.025);
    b.box(r,h+.019,.345,.008,.021,wide?ink:white,'solid',n);
  }
  b.oval(place(p,n,.273,.254),h+.012,.054,.034,.091,wide?col:white,'solid',[0,Math.atan2(...n),0]);
  const elbow=place(p,n,.116,-.076);
  b.pipe(xyz(place(p,n,.114,-.028),h+.203),xyz(elbow,h+.014),.008,ink);
  b.pipe(xyz(elbow,h+.014),xyz(place(p,n,.174,-.147),h+.004),.008,ink);
}
const greyMetal=0xc1c2be;
export {booth};
export function coffeeTable(b,c,r=.277,h=.574){
  b.post(c,.032,.042,r*1.261,metal,'metal');
  b.post(c,h*.49,h-.06,.046,metal,'metal');
  b.post(c,h-.024,.031,r*2,white,'solid');
}

// One set of coordinates for the furniture in both the floor and the
// room study. Maths here is in metres, facing from the board to the class.
// These are plausible arrangements of movable furniture, not seating charts.
import floors from './plans.json';

const rooms=new Map(floors.filter(p=>p.b==='MB').flatMap(p=>p.rooms.map(r=>[r.codes[0],r])));

// Number across, in blocks separated by a central aisle. The teaching
// wall is estimated. Keep the side-door rooms clear along that wall.
const across={
  MBG07:11,MB100:10,MB103:12,MB113G:6,MB113C:4,
  MB121:8,MB122:8,MB141:8,MB142:8,MB151:8,MB154:4,
  MB167:15,MB201:16,MB217:16,MB237:14,MB249:8,MB256:16
};
function direction(code,room){
  // ITS mb103_2 looks down the centre aisle from the board to the three
  // entrances. Use their measured wall normal, never the first jamb's X.
  if(['MB100','MB103','MB121','MB122','MB141','MB142','MB151'].includes(code))return room.doors[0].face;
  if(['MBG07','MB113C','MB113G','MB154','MB217','MB237'].includes(code))return [0,1];
  // Keep the long walls free of the doors on one side and the
  // classroom's outward-facing sashes on the other.
  const x=room.doors[0].at[0];
  const mid=room.outline.reduce((a,p)=>a+p[0],0)/room.outline.length;
  return [x<mid?-1:1,0];
}

export function hasMainSeats(item){
  return item?.b==='MB'&&!!item.appearance&&item.capacity>0&&rooms.has(item.code);
}

// A listed seat count can support an example view even when the plan
// only establishes a corridor. Walking here needs an oriented section.
export function hasMainWalk(item){
  return hasMainSeats(item)&&rooms.get(item.code).doors.length>0;
}

function section(code){
  // The previous departmental layout doesn't resolve the partition
  // of MB239A. Show only an example tutorial room, without an entrance.
  if(code==='MB239A')return {w:4.02,d:6.96,doors:[]};
  const room=rooms.get(code),n=direction(code,room);
  const horizontal=([x,z])=>x*n[1]-z*n[0],depth=([x,z])=>x*n[0]+z*n[1];
  const xs=room.outline.map(horizontal),zs=room.outline.map(depth);
  const mid=(Math.max(...xs)+Math.min(...xs))/2,front=Math.min(...zs);
  const doors=room.doors.map(({at,w,face})=>({
    x:horizontal(at)-mid,z:depth(at)-front,w,side:horizontal(face)
  }));
  return {w:Math.max(...xs)-Math.min(...xs),d:Math.max(...zs)-front,doors,n};
}

export function mainSeats(item){
  const {code,capacity,appearance:a}=item;
  const {w,d,doors,n}=section(code);
  // ITS lists tables in each room, but its rear views distinguish the
  // individual desks in 103 from the writing arms in the two east rooms.
  const tablets=code==='MB121'||code==='MB122',singleDesks=code==='MB103';
  const tutorial=!across[code]&&n;
  const columns=across[code]||(tutorial?8:4),count=Math.ceil(capacity/columns);
  const side=doors[0]?.side||0;
  const height=tutorial&&item.floor==='1'?3.535:item.floor==='2'?3.897:4.261;
  const aisle=columns<=6&&side ? 0 : tutorial||columns===4 ? .677 : w<7 ? .773 : .997;
  const margin=side ? 1.538 : columns===4 ? .568 : w<7 ? .701 : 1.081;
  const seatWidth=Math.min(.71,Math.max(a.tables ? .56 : .582,(w-aisle-margin)/columns));
  const back=tutorial ? .661 : side ? .798 : .995;
  const front=tutorial ? 1.417 : a.tables ? 1.731 : 1.62;
  const pitch=Math.min(a.tables?1.04:.973,(d-back-front)/count);
  const stage=Math.min(2.994,d-count*pitch-back);
  const sideRoom=(w-seatWidth*columns-aisle)/2;
  // Give a larger block the extra half-seat on the inside. This leaves
  // the same setback at the jamb whether the room has 10 or 11 across.
  const offset=side*Math.min(0,sideRoom-1.127)-(aisle&&columns%2 ? seatWidth/2 : 0);
  const tableDepth=a.tables&&!tablets?Math.min(.515,pitch-.447):0;
  const seats=[],rows=[];
  for(let row=0;row<count;row++){
    const size=Math.floor(capacity/count)+(row<capacity%count?1:0);
    const z=stage+pitch*(row+.5);
    const desks=[],blocks=aisle?[Math.floor(size/2),Math.ceil(size/2)]:[size];
    for(const [j,number] of blocks.entries()){
      const length=seatWidth*number;
      const left=offset+(aisle?(j?aisle/2:-aisle/2-length):-length/2);
      if(tableDepth&&!singleDesks)desks.push({x:left+length/2,w:length-.028});
      for(let k=0;k<number;k++){
        const x=left+seatWidth*(k+.5);
        if(singleDesks)desks.push({x,w:seatWidth-.074});
        const seat={x,z:z+(a.tables?.115:0),tier:0,row,angle:0,loose:true};
        if(tablets)seat.shade=0x078ba5;
        if(singleDesks)seat.shade=row===count-1?0x35734c:0x922e35;
        seats.push(seat);
      }
    }
    rows.push({z,tier:0,desks,steps:[]});
  }
  const cameraX=side?side*(w/2-.618):w*.188;
  const camera=[[cameraX,1.628,d-.416],[0,1.263,stage*.834]];
  const lecternRight=code==='MB122'||singleDesks;
  const lectern=a.stand==='none'?null:[(lecternRight?1:-1)*w*.243,Math.min(1.284,stage-.749)];
  // The two east-wing screens have a similar head height. The shorter
  // cloth in 121 stops partway up the board, as in ITS photo 2.
  const screenBase=tablets?3.386-a.screen[1]:.886;
  return {w,d,height,seats,rows,stage,pitch,seatWidth,maxTier:0,rise:0,camera,
    main:{doors,n,side,tutorial:!!tutorial,lectern,tablets,singleDesks,screenBase,tableDepth,tableOffset:.013+tableDepth*.5}};
}

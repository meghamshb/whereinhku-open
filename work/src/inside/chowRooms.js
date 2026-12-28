import floors from './plans.json';
import {roomSection} from './roomSection.js';
import {addRow,makeVenue,finishVenue} from './venue.js';

export const hasChowSeats=item=>item?.b==='CB'&&['CBA','CBC'].includes(item.code);

// The two foyers face opposite ways in their local drawings. Preserve
// each photographed threshold and let the floor plan rotate the furniture.
// ITS confirms capacity, raking and equipment, not the row-by-row split.
export function chowSeats(item){
  const a=item.code==='CBA';
  const floor=floors.find(p=>p.id===(a?'CB_G':'CB_LG1'));
  const room=floor.rooms.find(r=>r.codes.includes(item.code));
  const shape=roomSection(room,a?[0,-1]:[0,1]);
  const fabric=a?[0x694436,0x744b38]:[0x265282,0x548eb3,0x232f3d];
  const plan=makeVenue(shape,{
    fixed:true,table:true,seatWidth:a?.545:.5,height:a?4.97:4.58,
    seatBounds:{front:.528,back:.286},wallDepths:{front:.294,door:.146},
    colour:(row,j)=>fabric[(row+2*j)%fabric.length],
    colours:a?[0xbba383,0x816e57,0x655a50,0x79493e]:[0x72808b,0x9dabb2,0x334e69,0x8dadaf],
    floor:a?[0xc5b9a9,'vinyl']:[0x505c6b,'carpet'],doorPaint:0xe4d9be,
    screen:a?[3.22,2.01]:[3.63,2.27],centres:a?[-3.03,3.03]:[1.46],
    boardCentre:a?0:-1.74,lectern:[a?-3.38:-2.19,a?1.01:.88],
    qualification:'The foyer photographs locate the entrance. Seating, room dimensions and finishes are estimates.'
  });
  for(let i=0;i<(a?8:9);i++){
    const z=a?3.015+.943*i:2.05+.84*i;
    const banks=a?[i<2?3:4,8,i<2?3:4]:[i===8?3:6,6];
    addRow(plan,z,i*(a?.185:.158),banks,a?1.064:.96,
      {start:z-.554,centre:!a&&i===8?.75:0});
  }
  // Keep the C entrance clear of the last desk, looking right into
  // the room rather than into the ends of the rows.
  if(!a)shape.doors[0].inset=.489;
  shape.doors[0].look=a?[0,1.91,.62]:[.47,2.18,5.873];
  return finishVenue(plan,item,a?[plan.rows.at(-1).steps[0],11.15]:[0,9.36],[a?-1.73:0,1.804,.41]);
}

import {makeVenue,rectangular,addRow,finishVenue} from './venue.js';

export const hasTsuiSeats=item=>item?.b==='TT'&&['TT403','TT404'].includes(item.code);

// The Swire link reaches 3/F. Both classroom studies are for 4/F and
// must stay separate from the footprint of the lift lobby below.
export function tsuiSeats(item){
  const {appearance}=item;
  const shape=rectangular(11.68,12.86);
  const right=item.code==='TT403';
  const plan=makeVenue(shape,{
    estimated:true,height:3.69,seatWidth:.63,downlights:true,
    colour:()=>0xb32930,tablet:0xffebd0,tubular:true,
    floor:[0xc5c6c4,'vinyl'],wallDepths:{side:.224,front:.32},
    // Both galleries show a teaching console even though the equipment
    // directory leaves lectern type blank. Reserve its full width.
    lectern:[right?2.9:-2.9,.93],table:true,
    avRack:{x:right?4.143:-4.143,z:.842,w:.618,d:.723},
    screen:appearance.screen,centres:[0],boardSides:[-2.668,2.668],
    curtains:true,curtainColour:0x15453e,blinds:appearance.blinds,
    windowSide:right?1:-1,
    qualification:'The Swire link reaches the 3/F lift lobby. Class is on 4/F. The teaching wall follows HKU photos. Room dimensions, chair positions and the approach to the door are unconfirmed.'
  });
  // Align the single aisle in both galleries with the centre of the board.
  for(let i=0;i<10;i++)addRow(plan,2.374+i*1.022,0,[6,5],1.135,{centre:-.315});
  // G3 shows dark tablets on a few blue-green chairs near the front.
  // These loose chairs move, so retain the catalogue capacity.
  for(const seat of plan.seats.slice(2,5)){
    seat.shade=0x21535f;
    seat.tablet=0x3b3a39;
  }
  return finishVenue(plan,item,[0,shape.d-.618],[0,1.41,.48]);
}

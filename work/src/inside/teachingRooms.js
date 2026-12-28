import {hasChowSeats,chowSeats} from './chowRooms.js';
import {amenityRoom,hasAmenities} from './amenityRooms.js';
import {studio303} from './studio303.js';
import {yuetMing} from './yuetMing.js';
import {hasEliotSeats,eliotSeats} from './eliotRooms.js';
import {hasTsuiSeats,tsuiSeats} from './tsuiRooms.js';
import {wongPlan} from './wongPlan.js';
import {hasPodiumStudio,podiumStudio} from './podiumStudios.js';
import {hasPodiumTheatre,podiumTheatre} from './podiumTheatres.js';
import {hasScienceSeats,scienceSeats} from './scienceRooms.js';
import {hasKnowlesSeats,knowlesSeats} from './knowlesInsideRooms.js';
import {hasMengSeats,mengSeats} from './mwRooms.js';
import {idsRoom} from './idsRoom.js';
import {hasGraduateSeats,graduateSeats} from './graduateHall.js';
import {hasRaysonSeats,raysonSeats} from './rayson.js';
import {shawWorkshop} from './shawWorkshop.js';

// The floor cutaway and first-person room must use the same layout.
const layouts=[
  [hasTsuiSeats,tsuiSeats],
  [hasEliotSeats,eliotSeats],
  [item=>item?.b==='RMS'&&['RMS101','RMS104'].includes(item.code),shawWorkshop],
  [hasAmenities,amenityRoom],
  [item=>item?.code==='CYCC501',yuetMing],
  [item=>item?.code==='Studio 303',studio303],
  [hasChowSeats,chowSeats],
  [item=>item?.code==='CCT-2/F',wongPlan],
  [hasPodiumStudio,podiumStudio],
  [hasPodiumTheatre,podiumTheatre],
  [hasMengSeats,mengSeats],
  [hasGraduateSeats,graduateSeats],
  [item=>item?.b==='GH'&&item.code==='P603',idsRoom],
  [hasKnowlesSeats,knowlesSeats],
  [hasScienceSeats,scienceSeats],
  [hasRaysonSeats,raysonSeats]
];
const factory=item=>layouts.find(([has])=>has(item))?.[1];
export const hasTeachingSeats=item=>!!factory(item);
export const teachingSeats=item=>factory(item)(item);

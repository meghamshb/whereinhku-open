import {doorway,joinery} from './leClassroom.js';
import {elevation} from './venue.js';
import {wallPanels} from './wallPanels.js';

const cream=0xece8dc,dark=0x363737;

export function roomWalls(b,plan,draw){
  const {venue:v,height:h}=plan;
  for(const panel of v.panels||wallPanels(v)){
    const {door,p,n,w,edge}=panel;
    if(door){
      const base=elevation(plan,...door.at);
      if(base>0){
        const inward=door.face.map(x=>-x);
        joinery(b,door.at,inward)(0,base/2,-.076,door.w,base,.156,cream,'plaster');
      }
      doorway(b.parent,b,plan,door,false,base);
      continue;
    }
    const part=joinery(b,p,n);
    part(0,h/2,-.076,w+.005,h,.156,cream,'plaster');
    part(0,.069,.021,w,.138,.043,dark,'metal');
    draw(part,p,n,w,edge,panel);
  }
}

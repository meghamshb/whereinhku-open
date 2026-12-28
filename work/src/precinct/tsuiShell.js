import {Color} from 'three';

// The survey assigns light and dark concrete to adjacent polygons at the
// same height. Keep the well, parapet, raised details and cap falls intact.
const concrete=new Color(0xb5b5b6);
const decks=[107.7742,107.7386,107.5792];
const cover=new Color(0x90999d),plinth=new Color(0xd3cbbd);
function coverSkylights({attributes:{position:p,color},index}){
  // Sixteen triangular faces rise from the four-sided opening at 71 m.
  // The plinth falls from the rim to the podium. The ground and facade
  // behind it belong to this same tile and have different finishes.
  const ids=index.array;
  for(let j=0;j<ids.length;j+=3){
    let rim=0,tip=0,edge=0,foot=0;
    for(let k=j;k<j+3;k++){
      const v=ids[k],x=p.getX(v),n=-p.getZ(v),h=p.getY(v);
      if(x<405.71||x>411.76||n<95.75||n>102.04)break;
      if(Math.abs(h-71.002)<.011)edge++;
      if(Math.abs(h-69.723)<.011)foot++;
      if(x<406.55||x>411||n<96.6||n>101.05)continue;
      if(Math.abs(h-71.001)<.002)rim++;
      if(h>71.49&&h<71.58)tip++;
    }
    const tint=rim===2&&tip===1?cover:edge>0&&edge+foot===3?plinth:null;
    if(tint)for(let k=j;k<j+3;k++)color.setXYZ(ids[k],tint.r,tint.g,tint.b);
  }
}
export function fitTsuiRoof(part,mesh){
  if(part.place==='city:2:0'&&part.m==='concrete')return coverSkylights(mesh);
  if(part.place!=='TT'||part.m!=='concrete')return;
  const {position,normal,color}=mesh.attributes;
  for(let i=0;i<position.count;i++){
    if(Math.abs(normal.getY(i))<.999)continue;
    const h=position.getY(i);
    if(decks.some(y=>Math.abs(h-y)<.008))color.setXYZ(i,concrete.r,concrete.g,concrete.b);
  }
}

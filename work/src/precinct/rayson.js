// Same plan control points as the model, including both square quarter
// turns. Stop before the timber leaves and keep both aisles reachable.
import survey from './rayson.json' with {type:'json'};

export function raysonRoute({mark,path}){
  const {glass,stair,landing,steps,gallery,doors}=survey;
  const [x,y,h]=gallery;
  const [first]=stair[0];
  const [a,b]=steps;
  mark('rhtFoot',...first,'Rayson Huang · main stair');
  mark('rhtLanding',...landing,'Rayson Huang · 1/F lobby');
  mark('rhtSteps',...a,'Foyer steps');
  mark('rhtGallery',x,y,h,'Curved glass foyer');
  path('RHT','rhtFoot','walk',.48,
    'Go through the sliding doors. Turn right at the red mat.',
    'Turn left through the sliding doors onto Shaw Podium.',
    glass,[glass[0],first[1],first[2]]);
  const bends=stair.flatMap(([a,b],i)=>{
    const next=stair[i+1]?.[0];
    if(!next)return [a,b];
    const corner=a[0]===b[0]?[a[0],next[1],b[2]]:[next[0],a[1],b[2]];
    return [a,b,corner];
  });
  path('rhtFoot','rhtLanding','stairs',.47,
    'Climb the stairs, following the handrail around to the 1/F lobby.',
    'Take the stairs down to the red mat.',...bends.slice(1));
  path('rhtLanding','rhtSteps','walk',.48,
    'Cross the lobby towards the short flight beside the windows.',
    'Cross the tiled lobby to the main staircase.',
    [x,-62.389,a[2]]);
  path('rhtSteps','rhtGallery','stairs',.48,
    'Go up the short flight and turn left by the windows.',
    'Take the short flight down to the tiled lobby.',b);
  for(const [i,[u]] of doors.entries()){
    const id=i?'rhtWest':'rhtEast';
    mark(id,u,y,h,'Rayson Huang · '+(i?'far doors':'doors by the steps'));
    path(i?'rhtEast':'rhtGallery',id,'walk',.46,
      i?'Pass the bronze bust. The far pair is on your left.':
        'Follow the windows to the first wooden double doors on your left.',
      i?'Turn right past the bronze bust towards the other double doors.':
        'Turn right along the windows towards the steps.');
  }
}

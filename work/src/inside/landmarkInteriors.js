// Final architectural details on the short photo studies. Keep the openings,
// names, landings and walks in scripts/plans. Dimensions here are estimates.
import {Shape} from 'three';
import {add,along,bounds,diff,edges,mid,unit} from './batch.js';

// Local x runs across a wall as seen from its public side. The offset is
// measured from the centre of the mapped wall, including its half thickness.
function face(batch,point,n){
  return (x,y,offset,w,h,d,color,key)=>
    batch.box(add(along(point,n,x),n,offset),y,w,h,d,color,key,n);
}

// HKU Estates, CBA foyer. The three gold nosings lead to the raised study
// area. Nothing here changes the street entrance at the other end of G/F.
function study(b,upper,plan){
  const [x0,z0]=plan.entries['G/F entrance'];
  const p=(x,z)=>[x+x0,z+z0-.58];
  const white=0xf5f0e5;
  const metal=0xa8aaa3;
  // Existing glass is behind a white frame, a solid transom and a deep
  // counter. The framed bays are outside the walking mask.
  for(const x of [4.88,5.63,6.38,7.13,7.88,8.075,8.66,12.42,13.01,13.47]){
    b.box(p(x,19.643),1.55,.077,2.17,.101,white);
    upper.box(p(x,19.643),3.043,.077,.816,.101,white);
  }
  b.box(p(6.38,19.653),2.516,3.04,.128,.077,white);
  b.box(p(10.765,19.654),2.276,5.36,.071,.073,white);
  upper.box(p(6.38,19.65),3.024,3.01,.832,.08,white);
  upper.box(p(10.543,19.654),2.87,3.76,.56,.068,white);
  for(const y of [2.561,3.187])upper.box(p(10.752,19.63),y,5.394,.062,.09,white);
  b.box(p(10.593,19.327),1.413,4.781,.067,.563,0xc4ae8b,'oak');
  for(const x of [8.24,9.791,11.35,12.948])b.box(p(x,19.191),.926,.053,.922,.059,metal,'metal');

  // The ramp guard is clear glass on a timber curb. Leave the handrails
  // and the bypass on the other side of the curb unobstructed.
  const pane=b.material('studyGuard');
  pane.transparent=true;pane.opacity=.21;pane.depthWrite=false;
  pane.forceSinglePass=true;pane.roughness=.18;
  b.box(p(6.29,15.473),.373,.071,.744,4.923,0xf0bf83,'oak');
  for(const [z,span] of [[14.083,2.108],[16.557,2.714]]){
    b.box(p(6.29,z),1.176,.017,.927,span,0xa3d2cd,'studyGuard');
    for(const y of [.884,1.158])for(const side of [-1,1])
      b.box(p(6.29,z+side*(span/2-.115)),y,.072,.041,.041,metal,'metal');
  }
  // Timber around the full height of the wall and a recessed ceiling
  // with five wells. All opaque overhead pieces hide in the plan view.
  upper.box(p(13.544,15.954),3.35,.059,.608,7.669,0xe3ba8b,'oak');
  for(const z of [13.584,15.842,18.1])b.box(p(13.509,z),1.545,.016,2.154,.012,0x946233);
  upper.box(p(9.16,11.97),3.519,8.616,.224,.23,0xdbac77,'oak');
  upper.box(p(6.598,15.856),3.495,3.419,.116,7.489,0xece3d3);
  upper.box(p(8.481,15.856),3.49,.338,.12,7.489,0x796555);
  upper.box(p(11.061,15.856),3.495,4.801,.116,7.489,0xf4ebdf);
  for(let i=0;i<5;i++){
    const z=13.116+i*1.328;
    upper.box(p(11.131,z),3.432,3.172,.036,.271,0x918574);
    upper.box(p(11.131,z-.04),3.411,3.056,.014,.144,0xffebc6,'lamp');
  }
}

// Estates, CBC. The brick pier beside B returns towards the stair. The
// break between it and the next pier is metal in the picture, unlabelled.
function lowerChow(b,upper,plan){
  const {at,face:n}=plan.rooms[0].doors[0];
  const wall=face(b,at,n);
  wall(-4.613,1.32,.077,.722,2.635,.052,0xb9b7ae,'brushed');
  wall(-4.074,1.32,.358,.356,2.64,.668,0xffdcce,'brick');
  wall(-4.272,1.275,.135,.036,2.55,.156,0x716a5c,'metal');
  // Panel joints on the stepped bulkhead facing the two runners.
  for(let i=0;i<=10;i++)upper.box([-5.948+i*.804,3.312],3.19,.011,.911,.012,0xb7b0a7);
  upper.box([-1.849,2.108],2.722,7.882,.082,1.131,0xf2ebdb,'ceiling');
  upper.box([-5.79,5.401],2.529,.13,.335,4.452,0xf4eee0);
  upper.box([-5.792,5.401],2.987,.019,.579,4.36,0x94bdb2,'glass');
  for(const z of [3.24,4.672,6.105,7.537])upper.box([-5.785,z],2.984,.029,.574,.029,0x818c86,'metal');
}

// Area outside T1, HKU Estates. The dark stair cheek, black tactile strip
// and blue-grey floor inlay are permanent. The green outline on the image
// marks the bookable area and is deliberately absent.
function mengWah(b,upper){
  // Extruded faces take unit UVs. Match the 2.72 m masonry repeat in Batch.
  const cheek=new Shape();
  cheek.moveTo(0,0);cheek.lineTo(7.17/2.72,0);cheek.lineTo(7.17/2.72,.84/2.72);
  cheek.lineTo(0,3.376/2.72);cheek.closePath();
  b.relief([-.837,4.013],0,[1,0],cheek,2.72,2.72,.039,0x94b2d0,'brick');
  b.deck([-.84,.844,-3.157],[-.84,3.38,4.013],.152,.054,0x484b51);
  b.box([-.791,1.15],1.127,.015,2.251,.028,0x25292e);
  for(const x of [1.387,3.402])b.box([x,-3.355],1.257,.07,2.515,.063,0x201d1f,'metal');
  b.box([2.395,-3.355],2.516,2.081,.072,.069,0x201d1f,'metal');
  for(const x of [3.917,4.553])b.box([x,-3.38],.569,.032,1.137,.047,0x958d7f,'metal');
  b.box([2.395,2.087],.005,.195,.009,10.729,0x414142);
  b.box([2.395,-3.136],.012,.772,.006,.287,0x3e4040);
  b.box([4.215,1.972],.005,.207,.009,10.886,0x91a5aa);
  for(const z of [-2.51,.633,3.776,6.919]){
    b.box([2.419,z],.012,6.038,.005,.127,0x99a9ac);
    for(const x of [1.026,2.395,4.215,5.221])b.box([x,z],.016,.182,.004,.182,0x535960);
  }
  for(let i=0;i<5;i++){
    const p=[1.202,-2.581+2.249*i];
    upper.post(p,3.628,.05,.243,0x777872,'metal');
    upper.post(p,3.602,.03,.189,0xfff7e5,'lamp');
  }
}

// The 2019 exhibition view shows a black base, a high row of awning windows,
// a linear light above the artwork and a dark, divided screen at the far end.
function architecture(b,upper,plan){
  const black=0x232329;
  edges(plan.lines[0].points,(a,z)=>{
    b.strip(a,z,.057,.114,.231,black);
    upper.strip(a,z,2.655,.033,.228,0x474644);
  },false);
  for(let i=0;i<13;i++){
    const z=6.84-1.091*i;
    b.box([-2.695,z],2.521,.074,.036,1.091,0xefefeb);
    b.box([-2.691,z+.508],2.293,.065,.453,.036,0xf6f4ef);
    b.box([-2.637,z],1.964,.04,.036,.039,0x444442,'metal');
  }
  for(const x of [-2.42,-1.408,-.398])b.box([x,-7.152],1.22,.043,2.383,.051,black,'metal');
  for(let i=1;i<6;i++)b.box([-1.919,-7.129],.395*i,1.011,.038,.037,black,'metal');
  // Carry the existing left strip down to the entrance to the study.
  upper.box([-2.25,4.389],3.601,.14,.063,5.967,0xfff9e5,'lamp');
  for(const z of [-4.44,.694,5.713]){
    upper.box([-.588,z],3.644,.723,.035,.307,0x4c5155);
    for(let j=0;j<8;j++)upper.box([-.588,z-.137+.039*j],3.617,.71,.027,.013,0x999d99,'metal');
  }
}

// HKU Architecture's Frampton photograph. Translucent panes and a projecting
// sill sit above the right-hand cases, behind the exposed service rail.
function frampton(b,upper){
  const frame=0xe0d7bf;
  b.box([1.97,-1.746],2.276,.11,.063,6.286,frame);
  for(let i=0;i<4;i++){
    const z=-4.1+i*1.565;
    b.box([1.993,z],2.474,.028,.327,1.469,0xb5b8ab,'frost');
    upper.box([1.993,z],3.026,.028,.777,1.469,0xb5b8ab,'frost');
    b.box([1.972,z-.776],2.474,.087,.327,.081,frame);
    upper.box([1.972,z-.776],3.026,.087,.777,.081,frame);
    upper.box([1.649,z],2.942,.697,.063,.05,frame,'metal');
  }
  upper.box([1.965,-1.746],3.433,.101,.048,6.293,frame);
  upper.box([1.969,1.388],2.857,.083,1.189,.079,frame);
  // The open approach before the bookcases is lit by the same two
  // suspended linear fixtures. Nothing extends the route to the lifts.
  for(const x of [-1.336,1.36]){
    upper.box([x,3.106],2.878,.106,.086,3.42,0xaa9d85,'metal');
    upper.box([x,3.105],2.83,.091,.017,3.266,0xffdda8,'lamp');
    upper.post([x,4.48],3.298,.751,.018,0x707068,'metal');
  }
}

// T.T. Tsui 3/F, Swire link. Keep the oblique classroom wall aligned
// with the two existing TT303 leaves. No new door on the target floor.
function tsui(b,upper,plan){
  const [start,end]=plan.lines[0].points,v=unit(diff(end,start));
  const n=[v[1],-v[0]];
  const wall=face(b,start,n);
  // Positive plan distance runs opposite the face's local x.
  for(const [a,z] of [[.079,1.708],[3.55,8.56],[10.402,10.738]]){
    wall(-(a+z)/2,1.368,.104,z-a,2.513,.022,0xffffff,'tsuiTile');
    wall(-(a+z)/2,.079,.116,z-a,.147,.022,0x5e5858);
  }
  for(const x of [-2.63,-9.48]){
    wall(x,2.206,.138,1.85,.071,.064,0xa99e95,'metal');
    for(const side of [-1,1]){
      wall(x+side*.89,1.089,.137,.055,2.178,.069,0xaca29b,'metal');
      wall(x+side*.429,.144,.16,.822,.218,.016,0xa79e98,'metal');
      for(const y of [1.44,1.864]){
        for(const dx of [-.093,.093])wall(x+side*.438+dx,y,.173,.021,.218,.029,0x80766f,'metal');
        for(const dy of [-.101,.101])wall(x+side*.438,y+dy,.173,.175,.02,.029,0x80766f,'metal');
      }
    }
  }
  // Grey tiled stair enclosure with a metal rail on stand-offs. Keep
  // the lift sign, glazed leaves and notice case clear of the cladding.
  const edge=face(b,[.35,4.131],[-1,0]);
  edge(0,1.321,.013,1.283,2.642,.039,0xf4f3f0,'tsuiTile');
  edge(0,.064,.041,1.287,.128,.033,0x514b4a);
  const stair=face(b,[1.1,2.562],[-1,0]);
  stair(0,.497,.019,1.819,.991,.042,0xf4f3f0,'tsuiTile');
  for(const z of [1.843,3.267])b.pipe([1.076,.93,z],[.966,.93,z],.039,0xbfbdb5,'metal');
  b.pipe([.966,.93,1.843],[.966,.93,3.267],.048,0xd0cec6,'metal');
  for(const x of [-1.577,.277])b.box([x,5.187],1.093,.064,2.186,.099,0xb8b2aa,'metal');
  b.box([-.65,5.188],2.161,1.919,.069,.093,0xb8b2aa,'metal');
  upper.box([-.649,4.969],2.717,1.934,.184,.852,0xe1d8cd);
  // TELI node4. The notice case and fountain sit against a short tiled
  // return. The low soffit wraps the TT303 wall and leaves the stair void
  // and central clerestory above the lift approach open.
  const corner=face(b,[-2.875,4.75],unit([1.3,-2.65]));
  corner(0,1.356,.104,2.933,2.556,.022,0xfffcfc,'tsuiTile');
  const inner=add(start,n,1.33);
  const rim=[add(inner,v,.45),add(inner,v,9.48),[-1.382,4.159],[.342,4.159]];
  const soffit=[start,end,[-1.55,5.4],[.35,5.4],...rim.slice().reverse()];
  upper.plate(soffit,2.836,0xe9dfd8,'solid',[],true);
  // Box the reveal, including the seam where it meets the high ceiling.
  edges(rim,(p,q)=>upper.strip(p,q,3.255,.84,.038,0xe4e3dc),false);
  function spot(p){
    upper.post(p,2.831,.022,.174,0x716762,'metal');
    upper.post(p,2.814,.015,.137,0xfff6e4,'lamp');
  }
  for(let i=0;i<6;i++)spot(add(add(start,v,1.19+i*1.63),n,.74));
  for(const x of [-2.329,-1.119,-.034])spot([x,4.43]);
  // Slender stainless frames around the two tall lobby vision panels.
  for(const s of [-1,1]){
    const x=-.65+s*.505;
    for(const j of [-1,1]){
      b.box([x+j*.135,5.126],1.128,.026,1.666,.018,0xbcbdbb,'brushed');
      b.box([x,5.126],1.128+j*.819,.251,.028,.018,0xbcbdbb,'brushed');
    }
    b.box([x,5.13],1.128,.223,1.599,.008,0x82999a,'frost');
    b.box([x,5.121],1.254,.222,.034,.005,0xe4e8e5);
  }
}

// The 2018 E01, E02, M01 and M03 drawings locate the openings but omit
// room numbers. Casing depth and paint are estimates. Keep the red brick
// facing on the ground-floor verandahs, away from the plastered passage.
function halls(b,upper,plan){
  for(const room of plan.spaces)for(const {at,face:n,w} of room.doors){
    const trim=face(b,at,n);
    for(const side of [-1,1]){
      trim(side*(w/2+.062),1.138,.144,.071,2.276,.049,0x996443,'walnut');
      trim(side*(w/2+.108),1.151,.139,.026,2.302,.037,0xffefd1);
    }
    trim(0,2.277,.152,w+.198,.059,.052,0x805436,'walnut');
    trim(0,2.347,.145,w+.273,.083,.078,0xfff0d7);
    trim(0,2.396,.143,w+.32,.027,.093,0xe7ceb1);
  }
  if(plan.key!=='G')return;
  const wall=(a,z)=>{
    const forward=[0,1],off=plan.b==='EH'?.149:.122;
    const run=(batch,y,h,d,tint,key)=>batch.strip(add(a,forward,off),add(z,forward,off),y,h,d,tint,key);
    run(b,1.318,2.636,.042,0xffc0a0,'brick');
    run(b,.158,.316,.097,0xbba588);
    run(b,.336,.042,.12,0xf1dec6);
    run(b,2.563,.141,.147,0xfff0d8);
    run(upper,3.154,1.034,.042,0xffc0a0,'brick');
    run(upper,3.497,.166,.184,0xeed8bb);
  };
  if(plan.b==='EH'){
    for(const room of plan.spaces){
      const {x0,x1,y1}=bounds(room.outline);
      if(y1>5)wall([x0,y1],[x1,y1]);
    }
  }else{
    for(const line of plan.lines)if(line.kind==='wall')edges(line.points,(a,z,len,v)=>{
      if(a[1]>5&&Math.abs(v[1])<.001&&len>2)wall(a,z);
    },false);
  }
}

// HKU IDS P603. The illuminated plate faces across the approach. A shallow
// dark reveal separates it from the return that carries the access reader.
function seminar(b,upper,plan){
  const {at,face:n,w}=plan.rooms[0].doors[0];
  const trim=face(b,at,n);
  trim(0,2.344,.121,w+.239,.066,.087,0xa27151,'walnut');
  for(const side of [-1,1]){
    trim(side*(w/2+.07),1.155,.117,.063,2.31,.073,0x8c654b,'walnut');
    trim(side*(w/2+.105),1.155,.117,.013,2.31,.045,0x624535);
  }
  const plate=add(along(at,n,-.977),n,1.491);
  b.box(add(plate,[1,0],.038),1.538,.728,.936,.047,0x514c48,'metal',[-1,0]);
  for(const line of plan.lines){
    const [a,z]=line.points;
    b.strip(a,z,.072,.144,.232,0x57504b);
    upper.strip(a,z,3.286,.113,.307,0xe0dbd0);
    upper.strip(a,z,3.219,.022,.269,0x847e74);
  }
}

// The CCT plan gives only the conference outline. Follow its two curved
// ends with a deep sill and a recessed head over the existing glazed bays.
function conference(b,upper,plan){
  const {c}=bounds(plan.blocks.find(o=>o.model==='panel').outline);
  const n=unit(diff(plan.rooms[0].arrival,c)),across=[n[1],-n[0]];
  const panel=face(b,c,n);
  panel(0,.119,.308,7.961,.146,.049,0x6a4939,'walnut');
  for(const side of [-1,1]){
    panel(side*2.827,1.291,.308,.038,2.569,.055,0x573a2b);
    panel(side*3.389,1.291,.266,.016,2.569,.028,0x82593c);
  }
  panel(0,2.598,.31,5.697,.033,.051,0x6f4b36);
  edges(plan.outline,(a,z,len,dir)=>{
    const p=mid(a,z);
    if(Math.abs(p[0]*across[0]+p[1]*across[1])<8)return;
    const sign=dir[1]*p[0]>dir[0]*p[1]?1:-1,inward=[-sign*dir[1],sign*dir[0]];
    const u=add(a,inward,.052),v=add(z,inward,.052);
    b.strip(u,v,.212,.385,.126,0xb68763,'oak');
    b.strip(u,v,.435,.061,.237,0xb3a18f);
    upper.strip(u,v,2.606,.104,.371,0x584b44);
    upper.strip(u,v,2.903,.501,.278,0xe4dac9);
  });
}

// The existing Wing Two print in elements.js replaces just this edge of
// the room polygon. Retain the collision mask, adjacent returns and doors.
export function iw2Frontage(a,z){
  return Math.abs(a[1]-5.176)<.001&&Math.abs(z[1]-5.176)<.001&&
    Math.abs(Math.min(a[0],z[0])+2.953)<.001&&Math.abs(Math.max(a[0],z[0])-2.428)<.001;
}

function wing(b,upper,plan){
  const room=plan.rooms[0],{at,face:n,w}=room.doors[0];
  const door=face(b,at,n);
  for(const side of [-1,1])door(side*(w/2+.055),1.237,.131,.066,2.474,.138,0x989d98,'brushed');
  door(0,2.495,.164,w+.182,.063,.136,0xaeb8b1,'brushed');
  // The opening photos show a white ribbed return beside the printed
  // glass. Stop short of the first side screen on the exhibition wall.
  const x0=bounds(room.outline).x0;
  b.box([x0+.105,3.026],1.37,.017,2.516,3.068,0x737270);
  for(let i=0;i<36;i++)b.box([x0+.123,1.535+i*.0852],1.37,.024,2.516,.078,0xf3f1ea);
  upper.box([x0+.575,3.026],2.676,.974,.101,3.071,0xf2f0eb);
  // Long exhibition fittings are visible through the printed frontage.
  upper.box([.341,-.268],3.557,6.067,.074,9.248,0x373839);
  for(const x of [-1.704,.342,2.391]){
    upper.box([x,-.268],3.302,.08,.099,9.212,0x37373c,'metal');
    for(const z of [-3.909,-1.635,.639,2.913]){
      upper.box([x,z],3.232,.093,.051,1.633,0xfff2d3,'lamp');
      upper.post([x,z],3.515,.334,.021,0x393638,'metal');
    }
  }
  for(const x of [-.683,1.366])for(const z of [-3.909,-1.635,.639,2.913])
    upper.box([x,z],3.388,1.319,.086,1.96,0xe3e0da);
}

export function landmarkInteriors(b,upper,group,plan){
  switch(plan.id){
    case 'CB_G':return study(b,upper,plan);
    case 'CB_LG1':return lowerChow(b,upper,plan);
    case 'EH_1':case 'EH_G':case 'MH_2':case 'MH_G':return halls(b,upper,plan);
    case 'TT_3':return tsui(b,upper,plan);
    case 'GH_P6':return seminar(b,upper,plan);
    case 'KB_3':return architecture(b,upper,plan);
    case 'KB_4-KF':return frampton(b,upper);
    case 'CCT_11':return conference(b,upper,plan);
    case 'MW_LG1':return mengWah(b,upper);
    case 'RRS_G':return wing(b,upper,plan);
  }
}

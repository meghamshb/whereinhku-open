import {fitting} from './looseFurniture.js';

const iron=0x242525,black=0x1a1b1d,steel=0xbabdbd,brass=0xc9a057,ivory=0xf2eee3;
const both=[-1,1];

// Begin on A. There is no accidental after B or E.
function keyboard(part,span,whites,y,v){
  const w=span/whites;
  for(let i=0;i<whites;i++){
    const x=(i+.5)*w-span/2;
    part(x,y,v,w-.0013,.025,.154,ivory);
    if(i+1<whites&&i%7!==1&&i%7!==4)
      part(x+w/2,y+.024,v-.033,w*.57,.025,.09,black);
  }
}

function upright({part,pad,pipe}){
  part(0,.614,-.132,1.489,1.149,.334,0x292726,'glass');
  part(0,.751,.154,1.473,.107,.31,iron,'glass');
  part(0,1.207,-.115,1.504,.039,.357,black,'glass');
  part(0,1.184,.064,1.469,.009,.021,brass,'metal');
  part(0,.94,.052,1.397,.217,.043,0x332f30,'glass');
  part(0,.995,.077,.153,.014,.009,brass,'metal');
  part(0,1.064,.048,.392,.214,.029,iron,'glass');
  part(0,.862,.079,.592,.029,.082,iron);
  part(0,.816,.109,1.312,.018,.014,0xa74c45,'fabric');
  keyboard(part,1.226,52,.817,.198);
  for(const side of both){
    const x=side*.679;
    pad(x,.794,.19,.122,.152,.23,black,'glass');
    part(x,.386,.231,.068,.634,.08,black,'glass');
    part(x,.086,.074,.092,.077,.452,black);
    pipe([x-.026,.031,.243],[x+.026,.031,.243],.059,brass);
  }
  for(let i=-1;i<=1;i++){
    pipe([i*.062,.086,.022],[i*.062,.074,.173],.019,brass);
    pad(i*.062,.076,.18,.035,.017,.076,brass,'metal');
  }
}

function tripod(pipe,x,z,h,col=iron){
  pipe([x,.092,z],[x,h,z],.021,col);
  pipe([x,.775*h,z],[x,.775*h+.064,z],.037,iron);
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3;
    pipe([x,.182,z],[x+.237*Math.cos(a),.014,z+.237*Math.sin(a)],.017,col);
  }
}

function kit(b,o,frame){
  const {at,part,pipe,pad}=frame;
  const shell=0x9c5834;
  part(0,.006,0,2.12,.012,1.885,0x5b5651,'carpet');
  // The bass drum lies on its side. The skins and tension rods of the
  // smaller drums face the player, behind the clear acoustic shield.
  pipe([0,.307,.044],[0,.307,.556],.548,shell,'walnut');
  for(const z of [.046,.555]){
    pipe([0,.307,z-.014],[0,.307,z+.014],.563,steel);
    pipe([0,.307,z-.017],[0,.307,z+.017],.528,iron,'acoustic');
  }
  for(const s of both){
    pipe([s*.227,.296,.425],[s*.337,.019,.621],.019);
    pipe([s*.127,.512,.224],[s*.208,.767,.215],.021);
  }
  function drum(x,z,y,r,h,wood){
    const p=at(x,z);
    b.post(p,y,h,r,wood?shell:steel,wood?'walnut':'metal');
    for(const sign of both)b.post(p,y+sign*h/2,.022,r+.024,steel,'metal');
    b.post(p,y+h/2+.013,.01,r-.01,ivory,'fabric');
    for(let j=0;j<8;j++){
      const a=Math.PI*j/4,dx=(r+.009)/2*Math.cos(a),dz=(r+.009)/2*Math.sin(a);
      pipe([x+dx,y-h*.42,z+dz],[x+dx,y+h*.42,z+dz],.012);
    }
  }
  drum(-.178,.197,.79,.298,.254,true);
  drum(.187,.217,.779,.355,.241,true);
  drum(-.536,-.174,.497,.424,.389,true);
  drum(.291,-.235,.586,.356,.139,false);
  for(const [x,z] of [[-.536,-.174],[.291,-.235]])tripod(pipe,x,z,.549,steel);
  for(let i=0;i<2;i++)pipe([.236+.065*i,.676,-.385],[.346+.026*i,.683,-.036],.011,0xe6bd78);
  for(const [x,z,y,r] of [[-.696,.336,1.211,.471],[-.234,.56,1.304,.388],[.595,.399,1.272,.45],[.731,-.17,.974,.36]]){
    tripod(pipe,x,z,y+.049,steel);
    for(let i=0;i<(y<1?2:1);i++){
      b.oval(at(x,z),y-.026*i,r,.022,r,brass,'metal');
      b.oval(at(x,z),y+.014-.026*i,.094,.034,.094,0xd8ad57,'metal');
    }
    b.post(at(x,z),y+.043,.021,.033,iron,'metal');
  }
  tripod(pipe,0,-.666,.465,steel);
  b.post(at(0,-.666),.469,.104,.365,black,'leather');
  const panel=b.material('drumShield');
  panel.transparent=true;panel.opacity=.055;panel.depthWrite=false;
  panel.roughness=.119;
  const pts=[[-1.077,-.097],[-1.077,.474],[-.658,.902],[0,.902],[.658,.902],[1.077,.474],[1.077,-.097]];
  for(const [i,[x,z]] of pts.entries()){
    if(i)b.strip(at(...pts[i-1]),at(x,z),.864,1.693,.009,0xd9eeed,'drumShield');
    pipe([x,.014,z],[x,1.707,z],.009,0xb7b7ac);
    for(const y of [.117,1.482])part(x,y,z,.031,.096,.031,steel,'metal');
  }
}

function keyboardStand({part,pipe}){
  part(0,.799,0,1.319,.126,.392,iron,'glass');
  keyboard(part,1.163,52,.862,.097);
  for(let i=-4;i<=4;i++)part(i*.027,.873,-.052,.016,.01,.011,i===-1?0xc64738:steel);
  for(const s of both){
    pipe([s*.395,.035,s*.022],[-s*.379,.753,s*.022],.038,iron);
    for(const h of [.029,.737])pipe([s*.395,h,-.209],[s*.395,h,.209],.042,iron);
  }
}

function amplifier({part,pipe},w){
  const h=w*.847;
  part(0,h/2+.021,0,w,h,.27,black);
  part(0,h/2-.004,.134,w-.055,h-.108,.017,0x343133,'acoustic');
  part(0,h-.051,.137,w-.055,.058,.018,brass,'metal');
  for(let i=1;i<=7;i++)part((i-4)*w/11,h-.047,.152,.017,.023,.022,iron);
  pipe([-.079,h+.057,0],[.079,h+.057,0],.027,iron);
  for(const sign of both){
    part(sign*.077,h+.037,0,.046,.036,.033,steel,'metal');
    for(const v of [-.1,.1])part(sign*(w/2-.039),.012,v,.038,.024,.036,iron);
  }
}

export function musicFurniture(b,o){
  const frame=fitting(b,o),{part,pad,pipe}=frame;
  switch(o.kind){
    case 'piano':return upright(frame);
    case 'keys':return keyboardStand(frame);
    case 'drums':return kit(b,o,frame);
    case 'amp':return amplifier(frame,o.w);
    case 'stand':
      tripod(pipe,0,0,1.116);
      pad(0,1.215,0,.488,.305,.017,black,'metal',-.345);
      part(0,1.074,.066,.486,.016,.061,iron,'metal');
      break;
    case 'mic':
      tripod(pipe,0,0,1.39);
      pipe([0,1.36,-.219],[0,1.533,.2],.017,iron);
      pipe([0,1.505,.154],[0,1.55,.243],.044,black);
      pad(0,1.55,.243,.061,.066,.066,steel,'metal');
      break;
    case 'cajon':
      part(0,.242,0,.312,.466,.341,0xc8955f,'oak');
      part(0,.477,0,.311,.015,.338,black);
      pipe([0,.282,.169],[0,.282,.173],.12,iron);
      break;
    case 'bench':
      pad(0,.489,0,.619,.059,.328,0x412b22);
      for(const s of both)for(const t of both)part(s*.265,.232,t*.123,.042,.463,.042,black);
      break;
    case 'armchair':
      pad(0,.447,0,.462,.072,.435,0xa86f7d);
      pad(0,.659,-.204,.507,.471,.085,0x956371,'leather',-.13);
      for(const s of both){
        pad(s*.226,.529,-.037,.057,.181,.344,0x9f6878);
        pipe([s*.209,.418,-.127],[s*.212,.026,.189],.021);
        pipe([s*.212,.026,.189],[s*.212,.026,-.195],.021);
        pipe([s*.212,.026,-.195],[s*.21,.411,.165],.021);
      }
      break;
    case 'sofa':
      pad(0,.192,0,1.483,.331,.688,0x57453b);
      pad(0,.562,-.241,1.487,.616,.244,0x56443a);
      for(const s of both){
        pad(s*.309,.404,.041,.601,.13,.571,0x705743);
        pad(s*.679,.344,.031,.128,.404,.621,0x614838);
      }
      break;
    case 'dryer':
      pad(0,.319,0,.358,.629,.34,0xeeeae1,'labPaint');
      pad(0,.635,0,.295,.021,.214,iron,'glass');
      for(let i=-4;i<=4;i++)part(0,.459+i*.024,.171,.283,.008,.006,0x757776);
      break;
    default:throw new Error('Unrecognised instrument or fitting '+o.kind);
  }
}

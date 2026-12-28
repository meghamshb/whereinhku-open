// HKU School of English, Black Box Theatre. A loose arrangement based on
// the standard seating and reverse stage views, not a numbered seat plan.
// The two thresholds follow the registered LG drawing. Only the Shaw door
// is an established public approach.
import * as T from 'three';
import floors from './plans.json';
import {makeVenue} from './venue.js';
import {roomSection} from './roomSection.js';
import {Batch,add,along} from './batch.js';
import {FloorLighting} from './lighting.js';
import {projection} from './leTeaching.js';
import {blackBoxFurniture} from './blackBoxDetails.js';

const source=floors.find(f=>f.id==='CPD_LG').rooms.find(r=>r.codes.includes('CPD-LG.54'));

export function blackBoxPlan(item){
  if(item?.code!=='CPD-LG.54')throw Error('Expected the HKU Black Box Theatre');
  const shape=roomSection(source,[0,1]);
  const plan=makeVenue(shape,{height:5.52,seatWidth:.51,wallDepths:{front:.345,side:.154,door:.185}});
  const {venue:v,w,d,height}=plan;
  for(const [i,door] of v.doors.entries()){
    const {label,exitOnly}=source.doors[i];
    Object.assign(door,{label,exitOnly,look:[exitOnly?-1.15:1.15,1.282,7.492]});
  }
  // The same rectangles drive collision, the floor cutaway and the close
  // view. In particular the recessed bay and scissor lifts are off the walk.
  const place=(kind,x,z,w,d,height)=>v.obstacles.push({kind,x,z,w,d,height});
  place('stage',0,4.06,7.2,7.2,.236);
  for(const side of [-1,1]){
    for(let i=0;i<6;i++)place('cushion',side*4.305,1.045+i*1.181,.952,1.102,.458);
    for(let row=0;row<3;row++)for(let j=0;j<5;j++)
      place('chair',side*(.879+.541*j),10.013+.856*row,.51,.55,.946);
  }
  place('booth',-w/2+.507,10.23,.846,3.52,height);
  place('pier',w/2-.514,10.23,.894,3.52,height);
  place('sofa',-2.012,8.984,2.689,.842,.781);
  for(let i=0;i<3;i++)place('armchair',1.134+i*.914,8.984,.861,.842,.781);
  place('desk',0,13.028,4.324,.476,1.061);
  for(let i=0;i<8;i++)place('stool',(i-3.5)*.522,13.571,.45,.445,.948);
  place('curtain',0,d-.102,7.697,.184,3.41);
  // The camera in the standard seating photograph looks down the centre
  // aisle. Avoid assigning an event attendance limit to this collection.
  plan.camera=[[0,1.625,12.446],[0,1.295,4.148]];
  plan.blackBox=true;
  plan.stage=7.66;
  plan.maxTier=0;
  return plan;
}

const velvet=0x262428,steel=0x39393f,black=0x1c1b20,silver=0xb6b9b9;
const sides=[-1,1];

function doorway(b,{at,face,w,exitOnly},height){
  const n=face.map(u=>-u);
  const p=(x,z)=>add(along(at,n,x),n,z);
  const box=(x,y,z,w,h,d,tint,key='metal')=>b.box(p(x,z),y,w,h,d,tint,key,n);
  const top=2.61;
  box(0,(height+top)/2,.027,w,height-top,.053,steel,'acoustic');
  box(0,top,.051,w,.066,.093,steel);
  box(0,.007,.07,w,.014,.135,silver,'brushed');
  for(const s of sides){
    box(s*(w/2-.019),top/2,.049,.041,top,.088,steel);
    // The doorway photograph is taken from outside. Keep the interior
    // leaves dark and the metal levers visible without mirroring the sign.
    box(s*(w/4-.016),top/2,.033,w/2-.045,top-.052,.058,
        exitOnly?0x292931:0x2d3831,'labPaint');
    for(const y of [.32,1.33,2.25])box(s*(w/2-.043),y,.078,.024,.113,.022,0x8a8988);
    box(s*.08,1.046,.099,.037,.049,.079,silver,'brushed');
    box(s*.134,1.046,.138,.146,.022,.024,silver,'brushed');
  }
  if(!exitOnly){
    box(-w/2-.079,top/2,.061,.119,top,.052,silver);
    box(-w/2-.079,top/2,.091,.092,top-.066,.019,0x6b868a,'glass');
  }
}

function drape(b,w,h,z,dir){
  const cloth=new T.PlaneGeometry(w,h,272,18),attr=cloth.attributes.position;
  for(let i=0;i<attr.count;i++){
    const x=attr.getX(i),y=attr.getY(i)+h/2;
    const t=x+.016*Math.sin(y*1.345+x*2)+.008*Math.sin(x*3.5);
    const depth=.063+.033*Math.cos(22.14*t)+.011*Math.sin(47.2*t)+.012*Math.sin(t*3.34);
    attr.setXYZ(i,x,y+.024+.012*Math.cos(x*9.2),z+dir*depth);
  }
  cloth.computeVertexNormals();
  b.emit('fabric',cloth,new T.Matrix4(),velvet);
  cloth.dispose();
  b.box([0,z+dir*.09],h+.046,w,.085,.09,black,'metal');
}

function room(b,{venue:v,height:h,w,d}){
  b.plate(v.outline,0,0x585659,'vinyl');
  b.plate(v.outline,h,black);
  for(const side of sides){
    const z=side<0?.022:d-.022;
    b.box([0,z],h/2,w,h,.041,black,'acoustic');
    // The rear curtain leaves room for the two opposing jambs.
    drape(b,side<0?8.793:7.691,side<0?4.118:3.297,side<0?.055:d-.05,-side);
  }
  for(const door of v.doors){
    const s=Math.sign(door.at[0]),a=door.at[1]-door.w/2,c=door.at[1]+door.w/2;
    for(const [from,to] of [[0,a],[c,d]]){
      const span=to-from,count=Math.ceil(span/1.42),pitch=span/count;
      for(let j=0;j<count;j++){
        const z=from+pitch*(j+.5);
        b.box([s*(w/2-.02),z],h/2,.037,h,pitch,black);
        b.box([s*(w/2-.048),z],h/2,.022,h,pitch-.006,0x343338,'acoustic');
      }
      b.box([s*(w/2-.064),(from+to)/2],.286,.017,.57,span,0x25252c,'labPaint');
      b.box([s*(w/2-.069),(from+to)/2],.586,.029,.031,span,steel,'metal');
    }
    doorway(b,door,h);
  }
  // Fine joints in the occupied floor echo the much larger deck modules.
  for(let i=-3;i<=3;i++)b.box([i*1.202,(d+7.66)/2],.0005,.005,.001,d-7.66,steel);
  for(let i=1;i<=6;i++)b.box([0,7.66+1.202*i],.0005,w-.155,.001,.004,steel);
}

// Keep the tilted barrel, lens and light on the same axis. Only the
// four lamps on the cross beams are on during a room visit.
function head(b,x,z,tx,tz,stage,on){
  const face=new T.Vector2(tx-x,tz-z).normalize().toArray();
  const dir=new T.Vector3(tx-x,stage.height-3.719,tz-z).normalize();
  const at=t=>[x+t*dir.x,3.719+t*dir.y,z+t*dir.z];
  b.box([x,z],3.896,.304,.132,.226,black,'metal',face);
  for(const side of sides){
    const [u,v]=along([x,z],face,side*.124);
    b.box([u,v],3.741,.032,.233,.134,steel,'metal',face);
    b.pipe([u,3.719,v],[x,3.719,z],.044,steel,'metal');
  }
  b.pipe(at(-.079),at(.218),.219,black,'metal');
  b.pipe(at(.218),at(.289),.177,steel,'metal');
  b.pipe(at(.289),at(.305),.153,black,'metal');
  b.pipe(at(.305),at(.311),.117,on?0xffffff:0x68717b,on?'lamp':'glass');
  if(!on)return;
  const spot=new T.SpotLight(0xffffff,36,9,.82,.79,1.67);
  spot.position.set(...at(.329));
  spot.target.position.set(tx,stage.height,tz);
  b.parent.add(spot,spot.target);
}

function rig(b,{w,d,height:h,venue:v}){
  // Exposed duct grilles above the lighting grid. The deep cross beams
  // split the audience area from the independent stage lighting bars.
  for(let i=-1;i<=1;i++){
    const x=i*2.61;
    b.box([x,d/2],h-.208,1.142,.387,d-.384,steel,'metal');
    for(const z of [2.813,5.998,9.715,12.67]){
      b.box([x,z],h-.464,.805,.122,.805,black,'metal');
      for(let j=0;j<5;j++){
        const r=.345-.062*j;
        for(const s of sides){
          b.box([x+r*s,z],h-.528,.018,.067,r*2+.016,steel,'metal');
          b.box([x,z+r*s],h-.528,r*2-.021,.067,.018,steel,'metal');
        }
      }
    }
  }
  const stage=v.obstacles.find(o=>o.kind==='stage');
  for(const z of [1.439,8.107]){
    b.box([0,z],4.254,w-.231,.361,.677,steel,'metal');
    for(let i=-10;i<=10;i++){
      const x=.444*i;
      b.box([x,z],4.048,.052,.063,.703,0x48484f,'metal');
      if(i%3===0){
        b.box([x,z],(h+4.252)/2,.122,h-4.252,.713,steel,'metal');
        for(const side of sides)b.pipe([x,4.154,z+.352*side],[x,4.154,z+.37*side],.038,silver,'metal');
      }
    }
    for(const s of sides)head(b,s*2.954,z,s*1.09,z<stage.z?2.82:5.67,stage,true);
  }
  for(const s of sides){
    b.box([s*4.315,4.774],4.231,.608,.308,5.993,steel,'metal');
    head(b,s*4.315,4.774,0,stage.z,stage,false);
  }
  const towers=v.obstacles.filter(o=>o.kind==='pier'||o.kind==='booth');
  for(let i=-2;i<=2;i++){
    const x=i*1.766;
    b.box([x,d/2],4.694,.059,.059,d-.34,steel,'metal');
    for(const z of [2.398,5.272,9.391,11.359,13.961]){
      if(!i){
        let half=w/2-.156;
        for(const o of towers)if(Math.abs(z-o.z)<o.d/2)half=Math.min(half,Math.abs(o.x)-o.w/2);
        b.box([0,z],4.656,2*half,.054,.046,steel,'metal');
      }
      b.post([x,z],4.51,.267,.044,steel,'metal');
      b.post([x,z],4.315,.168,.165,black,'metal');
      b.post([x,z],4.229,.021,.139,0xffffff,'lamp');
      // The front pair picks out the curtain when the screen rolls up.
      // The rear pair lights the seats without flooding the stage.
      if(Math.abs(i)===1&&(z===2.398||z===11.359)){
        const fill=new T.PointLight(0xffffff,z<stage.z?38:9.8,8,1.67);
        fill.position.set(x,4.19,z);
        b.parent.add(fill);
      }
    }
  }
  b.post([.123,12.336],4.158,1.092,.049,steel,'metal');
  projection(b,.123,3.526,12.336,true);
}

function projectionWall(group,b){
  const slides=new T.Group();
  slides.name='Black Box · Projection';
  group.add(slides);
  b.box([0,.28],4.011,7.912,.166,.145,black,'metal');
  const screen=new Batch(slides,b.shared);
  screen.box([0,.275],2.128,7.76,3.656,.026,0xd2cabb,'labPaint');
  screen.box([0,.276],.293,7.782,.033,.057,steel,'metal');
  screen.flush(true);
  // A blank white field with gentle falloff towards the screen corners.
  const surface=new T.PlaneGeometry(6.823,3.339,40,21);
  const {uv}=surface.attributes,colours=[];
  for(let i=0;i<uv.count;i++){
    const u=uv.getX(i),v=uv.getY(i);
    const level=.45+.29*Math.exp(-3.42*((u-.5)**2+(v-.5)**2));
    colours.push(level,level,level);
  }
  surface.setAttribute('color',new T.Float32BufferAttribute(colours,3));
  const image=new T.Mesh(surface,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}));
  image.name='Stage projection';
  image.position.set(0,2.058,.292);
  slides.add(image);
  return slides;
}

export function buildBlackBox(plan,item){
  const group=new T.Group();
  group.name='Room study · '+item.code;
  const light=new FloorLighting(plan.venue.outline,true,true);
  const b=new Batch(group,new Map(),light);
  b.shared.set('acrylic',new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,
    transparent:true,forceSinglePass:true,opacity:.188,depthWrite:false,roughness:.106}));
  room(b,plan);
  rig(b,plan);
  blackBoxFurniture(b,plan);
  const slides=projectionWall(group,b);
  b.flush(true);
  group.traverse(o=>{if(o.material?.transparent)o.castShadow=false});
  light.enclosure({c:[0,plan.d/2],n:[0,1],width:plan.w,depth:plan.d},0,.92);
  const map=light.bind(b.shared,group,new T.Color(0xffffff));
  b.shared.get('vinyl').addEventListener('dispose',()=>map.dispose());
  return {group,plan,slides};
}

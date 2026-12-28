import * as T from 'three';
import {detailedTrees,leafPage} from './trees.js';
import {bedCards,bedMesh} from './bedCards.js';
import {borders} from './borders.js';
import {palms} from './palms.js';

// Earlier planter meshes share the museum globe's material key. Use the
// packed soil maps and leave the original Union terrace untouched.
export function plantingFinish({place,m}){
  return m==='earth'&&place!=='JL:globe'&&place!=='food-UR:terrace'?'soil':m;
}

function seedRandom(i){
  return ()=>((i=Math.imul(i,1664525)+1013904223>>>0)/4294967296);
}
// Garden planting takes its leaves from the shared sheet. The gains keep the
// colours the beds were mixed for, whichever page they wear.
export const bedLeaf={
  azalea:{page:7,gain:[1.186,1.022,1.379]},fig:{page:6,gain:[1.244,1.06,1.28]},laurel:{page:4,gain:[1.201,1.058,1.247]},
  bamboo:{page:5,gain:[.91,.859,1.111]},shoot:{page:0,gain:[1.077,.997,1.281]},ivy:{page:3,gain:[1.137,.988,1.2]},
};
// The atlas corners are identical across every card of a species.
const leafQuads=new Map(Object.values(bedLeaf).map(leaf=>
  [leaf,leafPage([0,0,1,0,1,1,0,1],leaf.page)]));
const wears={ivy:'fig',laurel:'laurel',bamboo:'bamboo',groundcover:'shoot',burgundy:'shoot',flower:'azalea'};
function cardCount({kind,w,d,h},lite){
  if(kind==='ivy')return Math.ceil(h*(lite?17:29));
  if(kind==='tree'||kind==='palm'||kind==='sedge'||kind==='lance'||kind==='copper')return 0;
  return 32+Math.round((w*d+(w+d)*h)*(lite?12:19));
}
// Bin by site center, then write in the original survey order. The random
// streams cross cell boundaries, so generating one cell at a time changes beds.
function bedCells(sites,lite){
  const cells=new Map(),size=100;
  const key=({at:[x,,z]})=>Math.floor(x/size)+':'+Math.floor(z/size);
  for(const site of sites){
    const count=cardCount(site,lite);
    if(!count)continue;
    const id=key(site);
    cells.set(id,(cells.get(id)||0)+count);
  }
  for(const [id,count] of cells)cells.set(id,bedCards(count));
  return {cells,at:site=>cells.get(key(site))};
}
const border=({kind})=>kind==='lance'||kind==='sedge'||kind==='copper';

export function bedGeometry(sites,lite,compact){
  // Allocate the final buffers directly. Expanded JS lists used to coexist
  // with the full geometry for half a million cards at launch.
  const instances=compact==='instances'?bedCells(sites,lite):null;
  const count=instances?0:sites.reduce((total,site)=>total+cardCount(site,lite),0);
  const p=new T.Float32BufferAttribute(count*12,3),uv=new T.Float32BufferAttribute(count*8,2);
  const norm=compact?new T.Int16BufferAttribute(count*12,3,true):new T.Float32BufferAttribute(count*12,3);
  // Some sunlit tips exceed 1.0, so a normalized colour would clip them.
  const colour=compact?new T.Float16BufferAttribute(count*12,3):new T.Float32BufferAttribute(count*12,3);
  const Index=count*4>=65536?T.Uint32BufferAttribute:T.Uint16BufferAttribute;
  const ix=new Index(count*6,1);
  let cards=0;
  const defaults=seedRandom(1923);
  const tint=compact?new T.Color():null;
  let leaf,corners,cell;
  const card=(x,y,z,yaw,tilt,size,width,c)=>{
    // A spray on the sheet is airier than a solid tuft, so it reaches farther.
    size*=1.22;width*=1.22;
    const ax=Math.cos(yaw),az=-Math.sin(yaw),k=cards*4;
    const a=Math.cos(tilt),b=Math.sin(tilt);
    if(instances)return cell.write(x,y,z,ax,az,a,b,size,width,c,leaf);
    if(!compact)uv.array.set(corners,k*2);
    for(let vertex=0;vertex<4;vertex++){
      const X=(vertex===1||vertex===2 ? .5 : -.5)*width,Y=(vertex>=2 ? .5 : -.5)*size;
      p.setXYZ(k+vertex,x+ax*X-az*b*Y,y+Y*a,z+az*X+ax*b*Y);
      if(!compact){
        norm.setXYZ(k+vertex,-az*a,.72,ax*a);
        const light=vertex<2?.56:1;
        colour.setXYZ(k+vertex,c.r*light*leaf.gain[0],c.g*light*leaf.gain[1],c.b*light*leaf.gain[2]);
      }
    }
    if(compact){
      // One normal and two light levels per leaf. Convert each distinct
      // value once before filling the other vertices with its packed bits.
      norm.setXYZ(k,-az*a,.72,ax*a);
      colour.setXYZ(k,c.r*.56*leaf.gain[0],c.g*.56*leaf.gain[1],c.b*.56*leaf.gain[2]);
      colour.setXYZ(k+2,c.r*leaf.gain[0],c.g*leaf.gain[1],c.b*leaf.gain[2]);
      const n=norm.array,rgb=colour.array;
      for(let i=k*3;i<k*3+3;i++){
        n[i+3]=n[i+6]=n[i+9]=n[i];
        rgb[i+3]=rgb[i];rgb[i+9]=rgb[i+6];
      }
    }
    const offset=cards++*6;
    ix.array[offset]=k;ix.array[offset+1]=k+1;ix.array[offset+2]=k+2;
    ix.array[offset+3]=k;ix.array[offset+4]=k+2;ix.array[offset+5]=k+3;
  };
  const trail=seedRandom(31972);
  for(const site of sites){
    // New beds can keep a separate seed, preserving established planting.
    const rand=site.seed===undefined?defaults:seedRandom(site.seed);
    const {kind,at:[x,y,z],w,d,h}=site;
    if(kind==='palm'||kind==='tree'||border(site))continue;
    const count=cardCount(site,lite);
    if(instances)cell=instances.at(site);
    leaf=bedLeaf[wears[kind]||'azalea'];
    corners=leafQuads.get(leaf);
    const customTint=compact&&(kind==='bamboo'||kind==='groundcover'||kind==='laurel'||kind==='burgundy');
    if(compact&&!instances&&count){
      // Every leaf on this site shares the same eight atlas coordinates.
      const start=cards*8;
      uv.array.set(corners,start);
      for(let n=1;n<count;n*=2)uv.array.copyWithin(start+n*8,start,start+Math.min(n,count-n)*8);
    }
    if(kind==='ivy'){
      // Hang the twigs from the wall. The narrow tips fall below the
      // foliage, while the lighter, broader shoulders catch the sky.
      const phase=trail()*2*Math.PI;
      for(let j=0;j<count;j++){
        const t=Math.sqrt(trail()),spread=.13+.87*Math.min(1,t*1.36);
        const size=(.247+.322*trail())*(.57+.43*spread);
        const lum=(.069+.217*t+.078*trail())*(.71+.511*trail());
        const c=(tint||new T.Color()).setHSL(.174+.091*trail(),.43+.176*trail(),lum);
        card(x+.086*Math.sin(t*h*2.39+phase)+(trail()-.5)*w*spread,y+h*t,
          z+.063*Math.sin(phase+1.42*t*h)+(trail()-.5)*d*spread,
          trail()*Math.PI*2,Math.PI+.87-trail()*1.74,size,size*.93,c);
      }
      continue;
    }
    for(let j=0;j<count;j++){
      const u=(rand()-.5)*2,v=(rand()-.5)*2;
      const t=Math.min(1,Math.max(Math.abs(u),Math.abs(v)));
      const ht=h*(.094+.92*Math.pow(rand(),.47))*(1-.19*t*t);
      const size=Math.min(.83,h*.88)*(.54+rand()*.45);
      const flower=kind==='flower'&&ht>h*.54&&rand()>.48;
      const col=tint||new T.Color();
      if(customTint){
        // These beds override the default colour. Advance the same seed.
        rand();rand();rand();
      }else col.setHSL(flower?.907+rand()*.072:.181+rand()*.113,flower?.75:.405+rand()*.32,(flower?.47:.048+.091*ht/h)*(.62+rand()*.64));
      if(kind==='bamboo'||kind==='groundcover'){
        // Sunlit crowns along the open edge of the upper arcade.
        const sky=Math.max(0,ht/h+v*.19-.14);
        col.setHSL(.194+.043*rand(),.446+.209*rand(),(.094+sky*(kind==='bamboo'?.88:.361))*(.77+rand()*.53));
      }
      if(kind==='laurel'){
        const luma=.06+.379*(ht/h)**2;
        col.setHSL(.268+.148*rand(),.253+.19*rand(),luma*(.617+.795*rand()));
      }
      if(kind==='burgundy')col.setHSL(.955+.048*rand(),.433+.196*rand(),.056+.186*ht/h*rand());
      // Keep the same sample count and random sequence when fitting the
      // foliage to a round bed. Later gardens share the original seed.
      const dx=site.spread?u*Math.sqrt(1-v*v*.5)*site.spread:u*w*.5+v*d*.021;
      const dz=site.spread?v*Math.sqrt(1-u*u*.5)*site.spread:v*d*.5+u*w*.021;
      card(x+dx,y+ht,z+dz,rand()*Math.PI*2,rand()*1.81-.32,size,size*(.73+rand()*.49),col);
    }
  }
  if(instances)return Array.from(instances.cells.values(),cell=>cell.finish());
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',p);geo.setAttribute('normal',norm);
  geo.setAttribute('color',colour);geo.setAttribute('uv',uv);
  geo.setIndex(ix);
  return geo;
}

export function planting(sites,lite,models,compact=false,prepared=null){
  const group=new T.Group();group.name='Roof and podium gardens';
  const geometry=prepared??bedGeometry(sites,lite,compact);
  function add(mesh){
    mesh.castShadow=true;mesh.receiveShadow=true;
    mesh.userData.noTrace=true;mesh.userData.decoration=true;
    group.add(mesh);
  }
  if(compact==='instances'){
    let shared;
    for(const batch of geometry){
      const mesh=bedMesh(batch,models.bedding,shared);
      shared??=mesh;
      add(mesh);
    }
  }else add(new T.Mesh(geometry,models.bedding));
  // The Trees switch should hide the whole plant, including the branches
  // on the gallery and pond paths, while leaving the beds in place.
  const canopy=new T.Group();canopy.name='Canopies';group.add(canopy);
  palms(canopy,sites.filter(s=>s.kind==='palm'),seedRandom(678),models.bark.map);
  borders(group,sites.filter(border),seedRandom(2107),lite,compact);
  const trees=sites.filter(s=>s.kind==='tree'&&(lite||s.form!=='westDrive')).map(({at:[x,y,z],h,w,form})=>[x,-z,y,h,w,form]);
  for(const tree of detailedTrees(trees,seedRandom(18236),models,null,!lite)){
    if(tree.userData.part==='leaves')tree.userData.decoration=true;
    canopy.add(tree);
  }
  return group;
}

import * as T from 'three';
import {detailedTrees} from './precinct/trees.js';
import {underCrown,underDriveCanopy,roadside} from './precinct/roadside.js';
import {grid,onPlan} from './precinct/routes.js';
import {pavement} from './network.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

function randomSource(seed) {
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
}
// Branchlets grow out in opposite pairs. A single small cutout is reused with
// many different orientations inside every crown, never facing the camera.
function branchlet(){
  const r=randomSource(6411);
  const c=document.createElement('canvas');c.width=256;c.height=256;
  const g=c.getContext('2d');
  function twig(x,y,angle,len,order){
    const dx=len*Math.sin(angle), dy=-len*Math.cos(angle);
    g.beginPath();g.moveTo(x,y);g.lineTo(x+dx,y+dy);
    g.lineWidth=.9+order;g.strokeStyle='#6f7540';g.stroke();
    for(let j=0;j<5;j++){
      const t=.18+.17*j;
      for(const s of [-1,1]){
        const ax=x+dx*t,ay=y+dy*t,a=angle+s*(.32+r()*.68);
        if(order)twig(ax,ay,a,len*(.29+.18*r())*(1.14-.37*t),order-1);
        else {
          const l=7+r()*8;
          g.fillStyle='hsl('+(68+35*r())+' 27% '+(44+45*r())+'%)';
          g.beginPath();g.ellipse(ax+Math.sin(a)*l*.8,ay-Math.cos(a)*l*.8,l*.4,l,a,0,Math.PI*2);g.fill();
        }
      }
    }
  }
  for(let j=-1;j<=1;j++)twig(128,245,j*.43,141+r()*35,2);
  const tex=new T.CanvasTexture(c);
  tex.colorSpace=T.SRGBColorSpace;
  return tex;
}
function baseTree(lite,seed){
  const r=randomSource(seed),wood=[],green=[],sprigs=[];
  const up=new T.Vector3(0,1,0);
  const addBranch=(a,b,r1,r2)=>{
    const v=b.clone().sub(a),mid=a.clone().add(b).multiplyScalar(.5);
    const g=new T.CylinderGeometry(r2,r1,v.length(),8,1,true);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,v.normalize()));
    wood.push(g.translate(...mid.toArray()).toNonIndexed());
  };
  const trunk=new T.Vector3(r()*.042-.021,.334,r()*.042-.021);
  addBranch(new T.Vector3(0,-.18,0),trunk,.019,.013);
  const limbs=lite?6:9;
  for(let j=0;j<limbs;j++){
    const phi=j*2.39+r()*.37, radius=j===0?0:.17+r()*.22;
    const y=j===0?.87:.81-radius*.57+r()*.12;
    const p=new T.Vector3(radius*Math.cos(phi),y,radius*Math.sin(phi));
    const joint=p.clone().lerp(trunk,.4);
    joint.y-=.05;
    addBranch(trunk,joint,.014,.008);
    addBranch(joint,p,.008,.005);
    const rad=.143+r()*.092;
    const crown=new T.IcosahedronGeometry(1,0);
    const attr=crown.getAttribute('position');
    for(let k=0;k<attr.count;k++){
      const w=new T.Vector3().fromBufferAttribute(attr,k);
      w.multiplyScalar(.78+.23*Math.sin(w.x*11+w.y*8+w.z*7+j));
      attr.setXYZ(k,w.x,w.y,w.z);
    }
    crown.scale(rad,rad*.91,rad).translate(...p.toArray());
    green.push(crown);
    for(let i=0;i<(lite?7:31);i++){
      const a=i*2.4+r()*.25;
      const y=2*r()-1,flat=Math.sqrt(1-y*y);
      const normal=new T.Vector3(flat*Math.cos(a),y,flat*Math.sin(a));
      const pt=p.clone().addScaledVector(normal,rad*.84);
      const leaf=new T.PlaneGeometry(rad*(1.02+r()*.5),rad*1.46);
      leaf.rotateZ(r()*4);
      leaf.rotateX(-.85+r()*1.7);leaf.rotateY(a);
      leaf.translate(...pt.toArray());
      sprigs.push(leaf.toNonIndexed());
    }
  }
  const result=[wood,green,sprigs].map(arr=>{
    const merged=mergeGeometries(arr);
    for(const g of arr)g.dispose();
    return merged;
  });
  result[0].userData.stems=[[0,-.18,0,...trunk.toArray(),.019]];
  return result;
}

// Canopy samples give a crown footprint, not a precise layer of branches.
// Retain the trunk when we can and trim crowns back from the walking surface.
// A path on a different floor below the canopy doesn't change the tree.
function besideWalk(trees,zone){
  if(zone==='north')return trees;
  const {segments}=pavement(zone);
  // Only a strip within one crown's reach can trim a tree. Expand each
  // segment by the largest tested radius and retain its survey order.
  const reach=trees.reduce((r,t)=>Math.max(r,t[4]*1.27),0);
  const strips=new Map(),cell=x=>Math.floor(x/32);
  for(const s of segments){
    const {a,b,w}=s,pad=w+reach;
    for(let i=cell(Math.min(a[0],b[0])-pad);i<=cell(Math.max(a[0],b[0])+pad);i++){
      if(!strips.has(i))strips.set(i,new Map());
      const row=strips.get(i);
      for(let j=cell(Math.min(a[2],b[2])-pad);j<=cell(Math.max(a[2],b[2])+pad);j++){
        if(!row.has(j))row.set(j,[]);
        row.get(j).push(s);
      }
    }
  }
  const out=[];
  for(let [x,y,h,tall,d] of trees){
    let width=d;
    if(zone==='campus'){
      // One low-resolution crown in the HW pavement covers the two
      // individual palms and would put its trunk between their wells.
      if(x===85.5&&y===58.5&&h===54.8)continue;
      // The surveyed crown centre overhangs the narrow footway at the
      // Meng Wah bend. Seat its trunk in the bank, behind PA 1103309412.
      if(x===350.5&&y===-66&&h===98)[x,y]=grid(154.15,-89.64,h);
      // The overhanging crown was centred on the upper car park.
      // Its trunk is rooted behind the retaining wall in mw_yard.
      if(x===396&&y===-96&&h===105.9)[x,y,h]=grid(204.08,-118.8,110.82);
      // The Physics bend carries this canopy on the planted roof.
      // The old terrain placed its trunk six metres below the soil.
      if(x===426&&y===27&&h===86.5)[x,y,h]=grid(224.23,7.74,92.6);
      // Aerial crowns overhang the rail. Their apparent centres can fall
      // under the roof, where they would put a trunk through the upper deck.
      const [e,n]=onPlan(x,-y);
      // The crown over the sheltered Old Wing lane grows above the
      // retaining wall. A trunk at the aerial centre blocks the turn.
      if(e>71&&e<75.14&&n>-11.65&&n<-3.55&&h<84.1)continue;
      // This tree is rooted on the regraded garden bank in pond.py.
      if(x===285&&y===4.5&&h===87.1)continue;
      if(e>56&&e<151.5&&n>-65.5&&n<-53.6&&h<95.6&&h+tall>91)continue;
      if(e>57.4&&e<75.21&&n>=-53.6&&n<-40.86&&h<95.6&&h+tall>91)continue;
    }
    for(const s of strips.get(cell(x))?.get(cell(-y))||[]){
      const dx=x-s.a[0],dz=-y-s.a[2];
      if(Math.abs(dx)>Math.abs(s.x)+d*1.27+s.w||Math.abs(dz)>Math.abs(s.z)+d*1.27+s.w)continue;
      const k=T.MathUtils.clamp((s.x*dx+s.z*dz)/s.d2,0,1);
      const relative=s.a[1]+(s.b[1]-s.a[1])*k-h;
      if(relative+2.25<0||relative>tall*1.16)continue;
      const space=Math.hypot(dx-s.x*k,dz-s.z*k)-s.w;
      if(space<.23+d*.079){width=0;break}
      if(relative+2.25>tall*.32)width=Math.min(width,space/1.12);
    }
    if(width>=d*.26)out.push([x,y,h,tall,width]);
  }
  return out;
}
export function forest(trees,lite,zone,models){
  if(zone==='campus')trees=trees.filter(t=>!underCrown(t));
  trees=besideWalk(trees,zone);
  const group=new T.Group();
  group.name='Canopies';
  const r=randomSource(49182);
  if(models){
    const drive=zone==='campus'&&!lite;
    // Keep the coarse objects on the distant hillside. A camera move
    // never substitutes a different crown over a building or street.
    const sites=trees.map(t=>zone==='north'||zone==='campus'&&t[2]>129||lite?[...t,'distance']:t);
    for(const mesh of detailedTrees(sites,r,models,drive?underDriveCanopy:null,drive))group.add(mesh);
    if(zone==='campus')roadside(group,randomSource(3397),drive,models);
    return group;
  }
  const texture=branchlet();
  const mats=[
    new T.MeshLambertMaterial({color:0x645440}),
    new T.MeshLambertMaterial({color:0xffffff}),
    new T.MeshLambertMaterial({color:0xffffff,map:texture,alphaTest:.24,side:T.DoubleSide}),
  ];
  const shapes=[baseTree(lite,211),baseTree(lite,431)];
  const cells=new Map();
  for(const tree of trees){
    const key=[Math.floor(tree[0]/118),Math.floor(tree[1]/118)].join(',');
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push(tree);
  }
  const dummy=new T.Object3D();
  for(const list of cells.values()){
    const meshes=shapes[r()<.5?0:1].map((geo,i)=>{
      const instances=new T.InstancedMesh(geo,mats[i],list.length);
      instances.castShadow=i<2;instances.receiveShadow=true;
      instances.userData.kind='tree';instances.userData.part=i;
      group.add(instances);return instances;
    });
    list.forEach(([x,y,z,h,d],idx)=>{
      const scale=.93+r()*.19;
      dummy.rotation.y=r()*Math.PI*2;
      dummy.position.set(x,z,-y);
      dummy.scale.set(d*1.33,h*scale,d*1.21);
      dummy.updateMatrix();
      const shade=.204+r()*.098;
      const color=new T.Color().setHSL(.191+r()*.086,.203+r()*.168,shade,T.SRGBColorSpace);
      for(let i=0;i<3;i++){
        meshes[i].setMatrixAt(idx,dummy.matrix);
        if(i)meshes[i].setColorAt(idx,color.clone().multiplyScalar(i===1?.80:1.86));
      }
    });
  }
  return group;
}

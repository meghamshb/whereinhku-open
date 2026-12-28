import * as T from 'three';
import plans from '../inside/plans.json';
import {grid,gridYaw,onPlan} from './grid.js';
import {planting} from './planting.js';

// CPD drawings 2 and 5 give the limits of the beds. TELI CC_CPD_014,
// _017 and _019–027 show the two lawns, the flagstones and pool margins.
// Only the planting inside those limits changes. Walk masks stay as drawn.
const sheets=plans.filter(p=>p.b==='CPD');
const ground=sheets.find(p=>p.key==='G'),roof=sheets.find(p=>p.key==='3');
const registered=(p,line)=>line.map(([x,y])=>[p.gridOrigin[0]+x,p.gridOrigin[1]-y]);
const gardens=ground.voids.slice(0,2).map(r=>registered(ground,r));
const terraces=roof.blocks.filter(b=>b.kind==='planter').map(b=>registered(roof,b.outline));
const soil=ground.streetHeight+.243;

function inside(ring,x,y){
  let result=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[u,v]=ring[j];
    if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)result=!result;
  }
  return result;
}

// Match the dimensions, level and footprint exported by courts.plant and
// podium_floors.roof_walk. Keep the Chi Wah pool beds separate.
function bed(site){
  if(site.kind!=='shrubs')return -1;
  const [x,h,z]=site.at;
  if(site.w===2.071&&site.h===2.081&&Math.abs(h-soil-.004)<.002){
    const [e,n]=onPlan(x,z);
    if(n>13.058&&inside(gardens[0],e,n))return 0;
    if(inside(gardens[1],e,n))return 1;
  }
  if(site.w===1.799&&site.h===1.988&&Math.abs(h-roof.streetHeight-.347)<.002){
    const [e,n]=onPlan(x,z);
    if(terraces.some(r=>inside(r,e,n)))return 2;
  }
  return -1;
}

// TELI CC_CPD_014, 017 and 021–024. The taller crown is at the far end
// of the west court. The others are small standards in the planted margins.
// The old placeholder centres identify the four records in courts.plant.
const standards=[
  [-340.62,25.185,-351.16,29.63,5.13,6.18],
  [-345.66,18.89,-355.26,24.09,1.12,1.31],
  [-302.59,15.262,-297.31,23.31,1.36,1.78],
  [-311.178,21.148,-314.61,28.59,1.39,1.62]
];
export function courtTree(site){
  if(site.kind!=='tree'||site.w!==5.661||Math.abs(site.at[1]-91.285)>.002)return site;
  const [u,v]=onPlan(site.at[0],site.at[2]);
  for(const [a,b,e,n,w,h] of standards){
    if(Math.hypot(u-a,v-b)>.003)continue;
    const [x,y]=grid(e,n,0);
    return {...site,at:[x,soil+.019,-y],w,h,d:w,form:'court'};
  }
  return site;
}

// Small indexed batches in local plan coordinates. Up is +Y in Three.
function batch(){
  const xyz=[],rgb=[],indices=[],colour=new T.Color();
  function point(x,y,z,hex,shade=1){
    xyz.push(x,z,-y);
    colour.setHex(hex);
    rgb.push(colour.r*shade,colour.g*shade,colour.b*shade);
    return xyz.length/3-1;
  }
  function face(a,b,c,d){
    indices.push(a,b,c);
    if(d!==undefined)indices.push(a,c,d);
  }
  function geometry(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.setIndex(indices);g.computeVertexNormals();
    return g;
  }
  return {point,face,geometry};
}

// The centre rib and the outer margins differ in height. The leaves are
// opaque folded surfaces, with separate tips and shaded undersides.
function specimen(broad,lite){
  const {point,face,geometry}=batch();
  const count=broad?(lite?7:12):(lite?5:8);
  for(let i=0;i<count;i++){
    const t=i/count,angle=i*2.4,dx=Math.cos(angle),dy=Math.sin(angle);
    const at=(r,s,h,tint,k)=>point(dx*r-dy*s,dy*r+dx*s,h,tint,k);
    if(broad){
      const tip=.47+.53*t,reach=.48-.32*t;
      const steps=lite?3:5;
      let prev;
      for(let j=0;j<=steps;j++){
        const v=j/steps,r=reach*v*(.49+.51*v);
        const w=.002+.091*Math.sin(Math.PI*v)**.72;
        const h=tip*v+.23*Math.sin(Math.PI*v);
        const light=.38+.62*v;
        const row=[at(r,-w,h,0x658444,light),at(r,0,h+.37*w,0xabc16e,light),
                   at(r,w,h-.16*w,0x456538,light)];
        if(prev)for(let k=0;k<2;k++)face(prev[k],row[k],row[k+1],prev[k+1]);
        prev=row;
      }
    }else{
      const r=.32-.26*t,h=.62+.35*t;
      const a=at(.03,-.015,0,0x57432f,.72),b=at(.03,.015,0,0x57432f,.72);
      const c=at(r,0,h,0x89724a,.86);
      face(a,b,c);face(a,c,at(.055,0,.014,0x73563a,.65));
      for(let j=0;j<(lite?3:5);j++){
        const u=.36+j*(lite?.26:.148),s=j%2?-1:1;
        const x=r*u+.03*(1-u),z=h*u,k=.47+.52*u;
        const start=at(x,0,z,0x32471b,k);
        const left=at(x+.024,s*.139,z+.063,0x547326,k);
        const fold=at(x+.106,s*.093,z+.122,0x94b64b,k);
        const right=at(x+.136,s*.027,z+.051,0x688939,k);
        const end=at(x+.179,s*.165,z+.114,0x849b3a,k);
        face(start,right,fold,left);face(left,fold,right,end);
      }
    }
  }
  return geometry();
}

function landscape(group,active,upper,lite,lawnMap){
  let seed=3017;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const base=batch(),water=batch(),grass=batch(),tufts=[[],[]];
  const {point,face}=base;
  const deck=new T.Group();
  deck.name='CPD · courts and planted roof walks';
  const [east,north]=grid(0,0,0);
  deck.position.set(east,0,-north);deck.rotation.y=gridYaw;
  group.add(deck);
  function mount(mesh,name,shadow){
    mesh.name='CPD · '+name;
    mesh.receiveShadow=true;mesh.castShadow=shadow;
    mesh.userData.noTrace=true;mesh.userData.decoration=true;
    mesh.raycast=()=>{};
    deck.add(mesh);
  }
  function tuft(x,y,z,w,h,broad=false){
    const v=.76+.32*random();
    const tint=new T.Color(broad?0xc6dbaf:0xbddea0).multiplyScalar(v);
    tufts[+broad].push({x,y,z,w,h:h*(.86+.23*random()),yaw:random()*6.283,tint});
  }
  function line(points,spacing,place){
    const path=new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(x,y,0)));
    const count=Math.ceil(path.getLength()/spacing);
    for(let i=0;i<=count;i++){
      const t=i/count,{x,y}=path.getPointAt(t),dir=path.getTangentAt(t);
      place(x,y,-dir.y,dir.x,i);
    }
  }
  function border(points,w,h,broad=false){
    line(points,w*(lite?.52:.407),(x,y,dx,dy)=>{
      const s=w*.23*(random()-.5);
      tuft(x+dx*s,y+dy*s,soil,w,h,broad);
    });
  }
  // Vary the grass at blade and patch scales. Maintain a narrow exposed
  // soil margin inside the original raised coping.
  function lawn(edges){
    const cols=lite?16:32;
    let prev;
    for(let j=1;j<edges.length;j++){
      const a=edges[j-1],b=edges[j],rows=Math.ceil((b[2]-a[2])/(lite?1.1:.62));
      for(let i=j===1?0:1;i<=rows;i++){
        const [left,right,y]=a.map((n,k)=>n+(b[k]-n)*i/rows);
        const row=[];
        for(let k=0;k<=cols;k++){
          const x=left+(right-left)*k/cols;
          const shade=.86+.084*Math.sin(x*1.3+y*.74)+.114*random();
          const dry=Math.sin(.53*x+.63*y)+Math.cos(.91*x-.65*y)>1.35;
          row.push(grass.point(x,y,soil+.024,dry?0xffdfce:0xf9facd,shade*(k&&k<cols?1:.65)));
          if(prev&&k)grass.face(prev[k-1],prev[k],row[k],row[k-1]);
          if(k&&k<cols&&i&&i<rows){
            const u=x+random()*.19;
            const v=y+(random()-.5)*.21;
            face(point(u-.008,v,soil+.023,0x556f2f),point(u+.008,v,soil+.023,0x738d3b),
              point(u+.015,v+.009,soil+.043+random()*.016,0xbacd75));
          }
        }
        prev=row;
      }
    }
  }
  // A clipped low hedge follows each side of the west fork. The eastern
  // loop meets grass directly. Keep the join open as in CC_CPD_021.
  function hedge(points,side){
    let previous;
    line(points,lite?.209:.127,(x,y,dx,dy)=>{
      if(side<0&&Math.hypot(x+350.65,y-15.44)<1.09){previous=null;return}
      const off=side*(.855+random()*.019),height=.143+.036*random();
      const tip=(d,h,c,k)=>point(x+dx*(off+d),y+dy*(off+d),soil+h,c,k);
      const row=[tip(-.08,.018,0x465025,.7),tip(-.11,height*.82,0x849434,.78+random()*.25),
        tip(-.03,height,0xb1bf49,.73+random()*.33),tip(.092,height*.93,0xa8b640,.73+random()*.32),
        tip(.087,.015,0x4d5824,.65)];
      if(previous)for(let i=1;i<row.length;i++)face(previous[i-1],previous[i],row[i],row[i-1]);
      for(let i=0;i<(lite?2:5);i++){
        const d=(random()-.5)*.18,a=x+dx*(off+d),b=y+dy*(off+d);
        const h=soil+height+random()*.03;
        face(point(a,b,h-.068,0x596b2b),point(a+dy*.038,b-dx*.038,h-.017,0xd1d04d),
          point(a+dx*.041,b+dy*.041,h+.006,0x9db942));
      }
      previous=row;
    });
  }
  function flagstones(points,clipped){
    const width=1.42,cols=3;
    let prev;
    line(points,.471,(x,y,dx,dy)=>{
      const row=[];
      for(let j=0;j<=cols;j++){
        const d=width*(j/cols-.5)+(random()-.5)*(j===0||j===cols?.041:.246);
        const offset=(random()-.5)*.168;
        row.push([x+dx*d-dy*offset,y+dy*d+dx*offset]);
      }
      if(prev){
        const rim=[prev[0],row[0],row[cols],prev[cols]];
        face(...rim.map(p=>point(...p,soil+.038,0x68614e)));
        for(let j=0;j<cols;j++){
          const corners=[prev[j],row[j],row[j+1],prev[j+1]];
          const value=.71+random()*.29,top=soil+.053+.005*random();
          const cx=corners.reduce((a,p)=>a+p[0],0)/4,cy=corners.reduce((a,p)=>a+p[1],0)/4;
          const ring=[],foot=[];
          for(let k=0;k<4;k++){
            const [a,b]=corners[k],r=.045+random()*.31;
            for(const n of [(k+3)%4,(k+1)%4]){
              const [u,v]=corners[n];
              const e=a+(u-a)*r,f=b+(v-b)*r;
              foot.push(point(e,f,soil+.037,0x90856b,value));
              ring.push(point(e+(cx-e)*.047,f+(cy-f)*.047,top,0xd8d0bd,value));
            }
          }
          for(let k=2;k<ring.length;k++)face(ring[0],ring[k-1],ring[k]);
          for(let k=0;k<ring.length;k++){
            const j=(k+1)%ring.length;
            face(foot[k],foot[j],ring[j],ring[k]);
          }
        }
      }
      prev=row;
    });
    if(clipped){hedge(points,-1);hedge(points,1)}
  }
  function rock(x,y,r){
    const top=point(x+.04,y,soil+.09+r*.7,0xbb9867),foot=[],rim=[];
    const sides=7;
    for(let i=0;i<sides;i++){
      const angle=i*2*Math.PI/sides,dx=r*Math.cos(angle),dy=r*Math.sin(angle);
      foot.push(point(x+dx,y+dy,soil+.014,0x746043));
      const u=.48+random()*.46;
      rim.push(point(x+dx*u,y+dy*u,soil+.087+r*(.28+random()*.27),0xb6986a,.72+random()*.3));
    }
    for(let i=0;i<sides;i++){
      const j=(i+1)%sides;
      face(foot[i],foot[j],rim[j],rim[i]);face(rim[i],rim[j],top);
    }
  }
  function pool(){
    let prev;
    for(let i=0;i<=53;i++){
      const x=-321.21+i*.473,y=10.97+.402*Math.sin(.523*x);
      const row=[water.point(x,9.527,soil+.069,0x233538),water.point(x,y,soil+.069,0x45574c)];
      if(prev)water.face(prev[0],row[0],row[1],prev[1]);
      rock(x,y,.26+random()*.159);
      if(i%2)rock(x,y-.407,.145+.094*random());
      tuft(x,y+.463,soil+.032,.871,.687,true);
      prev=row;
    }
  }
  if(active[0]){
    lawn([[-358.15,-336.10,13.46],[-357.38,-336.10,18],[-355.67,-336.10,25],
          [-354.28,-336.10,30.42],[-353.6,-346.8,32.7]]);
    flagstones([[-336.35,15.51],[-343.43,16.57],[-350.65,15.44],
                [-354.15,17.69],[-356.21,18.21]],true);
    flagstones([[-336.36,28.76],[-342.94,27.17],[-348.14,24.18],[-350.43,16.31]],true);
    border([[-356.42,20.3],[-355.19,25.05],[-353.55,30.48]],1.09,.79);
    border([[-353.52,32.71],[-347.16,31.88],[-338.64,30.13]],1.13,.68,true);
    border([[-336.79,16.77],[-336.79,21.87],[-336.79,27.32]],.77,.288);
  }
  if(active[1]){
    lawn([[-321.34,-295.58,10.07],[-321.34,-296.93,17.81],
          [-321.34,-295.06,27.68],[-321.34,-297.13,29.65]]);
    pool();
    flagstones([[-321.25,13.19],[-317.25,13.86],[-310.21,12.94],[-302.67,13.28],
                [-299.48,15.80],[-298.79,21.19],[-301.15,25.95],
                [-308.87,27.12],[-317.24,26.82],[-321.21,27.61]],false);
    border([[-320.05,14.95],[-320.14,20.72],[-320.04,26.15]],.779,.48);
    border([[-320.43,29.06],[-312.86,28.75],[-298.26,28.93]],1.16,.717,true);
    border([[-320.26,28.24],[-311.74,28.28],[-303.95,28.21]],.692,.421);
    border([[-318.67,12.23],[-311.21,11.91],[-305.79,12.09],[-300.17,12.39]],.52,.367);
    border([[-297.69,12.96],[-297.61,18.09],[-296.13,26.69]],1.07,.697,true);
    border([[-296.39,11.12],[-297.12,14.45],[-297.2,21.71],[-296.06,27.64]],.87,.483);
    border([[-300.04,26.78],[-297.57,24.59],[-297.42,21.66]],.711,.512);
  }
  // The two 3/F islands retain their original raised brick and granite
  // surrounds. Break up the uniform high rows inside each planter only.
  for(const {at:[x,h,z]} of upper){
    const [a,b]=onPlan(x,z);
    for(const dx of [-.389,.389])for(const dy of [-.407,.407]){
      const u=a+dx,v=b+dy;
      const height=.62+.17*Math.sin(u*1.44+v*.71)+.125*random();
      tuft(u,v,h+.021,.93,height,random()>.57);
    }
  }
  const matte=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  if(active[0]||active[1]){
    mount(new T.Mesh(base.geometry(),matte),'flagstones and pool margins',false);
    const turf=grass.geometry(),p=turf.attributes.position,uv=[];
    // Match the existing lawn map in metres. Rotate the weave away from
    // the rectangular edges without stretching it along either axis.
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)+328,z=p.getZ(i)+21;
      uv.push(.8*x+.6*z,.8*z-.6*x);
    }
    turf.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    const finish=new T.MeshLambertMaterial({vertexColors:true,map:lawnMap,side:T.DoubleSide});
    mount(new T.Mesh(turf,finish),'turf',false);
  }
  if(active[1]){
    const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.17,metalness:.08,side:T.DoubleSide});
    mount(new T.Mesh(water.geometry(),finish),'rock pool',false);
  }
  const matrix=new T.Matrix4(),scale=new T.Vector3();
  for(const [broad,list] of tufts.entries()){
    if(!list.length)continue;
    const mesh=new T.InstancedMesh(specimen(broad,lite),matte,list.length);
    list.forEach(({x,y,z,w,h,yaw,tint},i)=>{
      matrix.makeRotationY(yaw).scale(scale.set(w,h,w)).setPosition(x,z,-y);
      mesh.setMatrixAt(i,matrix);
      mesh.setColorAt(i,tint);
    });
    mount(mesh,broad?'pool and terrace leaves':'clipped borders',true);
  }
}

export function podiumPlan(sites){
  const active=[false,false],upper=[];
  const rest=sites.filter(site=>{
    const i=bed(site);
    if(i<0)return true;
    if(i===2)upper.push(site);
    else active[i]=true;
    return false;
  });
  return {plants:rest.map(courtTree),active,upper};
}

export function podiumGardens(sites,lite,models,lawnMap=null,compact=false){
  return buildGardens(podiumPlan(sites),lite,models,lawnMap,compact);
}

export function buildGardens({plants,active,upper},lite,models,lawnMap,compact,prepared){
  const group=planting(plants,lite,models,compact,prepared);
  if(active[0]||active[1]||upper.length)landscape(group,active,upper,lite,lawnMap);
  return group;
}

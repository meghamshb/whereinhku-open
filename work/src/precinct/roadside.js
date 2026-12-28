import * as T from 'three';
import {branches,twigLinks} from './branches.js';
import {leafPage,walkingCrown} from './trees.js';
import bank from './embankment.json';
import drive from './drive.json';
import west from './westDrive.json';
// Replace the point samples only where the separate canopy survey has data.
export function underCrown([x,y]){
  const street=x>=-5&&x<=80&&y>=50&&y<=88;
  const station=x>=-132&&x<=-41&&y>=121&&y<=193;
  const eastBend=x>=-29&&x<=13&&y>=75&&y<=165;
  if(!street&&!station&&!eastBend)return false;
  return bank.leaf.some(([u,v])=>(u-x)**2+(v-y)**2<11.56);
}

export function underDriveCanopy(x,y){
  if(x>=118&&x<=211&&y>=84&&y<=187)
    return west.leaf.some(([u,v])=>(u-x)**2+(v-y)**2<17.64);
  if(x<275||x>350||y<69||y>180)return false;
  return drive.leaf.some(([u,v])=>(u-x)**2+(v-y)**2<11.56);
}
const up=new T.Vector3(0,1,0);
const xyz=([e,n,h])=>new T.Vector3(e,h,-n);

export function sprays(rand,page=0,cards=18){
  // One clump of small leaf-bearing branches, turned differently in every
  // occupied cell. Their normals point out from the body of the canopy.
  const g=new T.BufferGeometry();
  const p=[],n=[],uv=[],shade=[],ix=[];
  for(let i=0;i<cards;i++){
    // Shoots leave the end of a twig in every direction, fewest downward.
    const a=i*2.39996+rand()*.6,v=1.12-1.62*(i+.5)/cards,flat=Math.sqrt(Math.max(.06,1-Math.min(1,v*v)));
    const along=new T.Vector3(Math.cos(a)*flat,v*.62+.1,Math.sin(a)*flat).normalize();
    const foot=along.clone().multiplyScalar(.05+.42*rand()),size=.7+rand()*.42;
    const face=new T.Vector3(rand()-.5,.5+rand()*.6,rand()-.5).addScaledVector(along,.3);
    const side=along.clone().cross(face).normalize(),droop=.1+.16*rand();
    for(const [s,t] of [[0,0],[1,0],[1,1],[0,1]]){
      const pt=foot.clone().addScaledVector(side,(s-.5)*size*1.08).addScaledVector(along,(t-.04)*size);
      pt.y-=droop*t*t;
      p.push(...pt.toArray());uv.push(s,t);
      const normal=pt.clone().addScaledVector(up,.46).normalize();
      n.push(...normal.toArray());
      const light=.86*(.74+.34*Math.min(1,pt.length()))*(.84+.42*Math.max(-.6,Math.min(1,pt.y*1.6)))*(.96+rand()*.12);
      shade.push(light,light,light);
    }
    const j=i*4;
    ix.push(j,j+1,j+2,j,j+2,j+3);
  }
  leafPage(uv,page);
  for(const [key,data,dim] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',shade,3]])
    g.setAttribute(key,new T.Float32BufferAttribute(data,dim));
  g.setIndex(ix);
  // The published ray pass can use the existing lobe sampler.
  g.userData.volumes=[[0,0,0,.593]];
  return g;
}
function canopy(rand,leaf,material){
  const mesh=new T.InstancedMesh(sprays(rand,2,16),material,leaf.length);
  const temp=new T.Object3D(),color=new T.Color();
  leaf.forEach(([e,n,h,r,ny,tone],i)=>{
    temp.position.set(e,h,-n);
    temp.rotation.set(rand()-.5,rand()*6.283,rand()-.5);
    // No two tufts alike: long, flat or small, and wide enough to run together.
    // Whole boughs are full or thin, which leaves gaps of sky between clusters.
    const bough=.5+.5*Math.sin(e*1.23+1.9*Math.sin(n*.71+h*.4))*Math.sin(n*1.07-h*1.31+1.4*Math.sin(e*.57));
    const big=(.5+.72*Math.min(1,bough*1.5))*(.86+.3*rand()),long=.84+.46*rand();
    temp.scale.set(1.24*r*big*long,(.52+.3*rand())*r*big,1.16*r*big/long);
    temp.updateMatrix();
    mesh.setMatrixAt(i,temp.matrix);
    // Small hue variation within larger groups of plants. Keep the
    // underside cool while the outer leaves catch the sun.
    const light=.242+.027*Math.sin(.615*e)+.059*rand()+ny*.051;
    if(tone===undefined){
      color.setHSL(.227+.033*Math.cos(n*.851)+.027*rand(),.215+.16*rand(),light,T.SRGBColorSpace);
    }else{
      // Keep the measured differences in value across the larger crowns.
      const group=Math.sin(e*.46+n*.24)*Math.cos(n*.58-.18*h);
      const hue=.253+.056*group-.03*tone+.022*rand();
      const value=light+.068*tone+.043*group+.018;
      color.setHSL(hue,.135+.106*rand(),value,T.SRGBColorSpace);
    }
    mesh.setColorAt(i,color.multiplyScalar(1.91));
  });
  mesh.userData.part='leaves';
  return mesh;
}
function boughs(stems,tex,leaf,baked){
  const {sections,grown,trees,rand}=branches(stems);
  // One skin runs from the ground to the last branchlet of each limb, so no joint
  // shows and the bark carries on. Side limbs start inside the wood they leave.
  const skin={p:[],n:[],uv:[],rgb:[],ix:[]};
  function sweep(run,sides,foot,stem){
    const first=skin.p.length/3,x=new T.Vector3(1,0,0),z=new T.Vector3(),n=new T.Vector3(),turn=rand()*6.283;let along=rand()*9;
    run.forEach(({p,r},j)=>{
      const d=run[Math.min(run.length-1,j+1)].p.clone().sub(run[Math.max(0,j-1)].p).normalize();
      if(!j&&Math.abs(d.x)>.8)x.set(0,0,1);
      x.addScaledVector(d,-x.dot(d)).normalize();z.crossVectors(d,x);
      if(j)along+=p.distanceTo(run[j-1].p);
      for(let i=0;i<=sides;i++){
        const a=i/sides*Math.PI*2,rise=p.y-foot;
        // Roots flare unevenly at the foot, and no trunk is quite round.
        const R=r*(1+(stem?.03*Math.sin(3*a+turn+rise*.7)+.42*Math.exp(-Math.max(0,rise)/.28)*(.55+.45*Math.cos(5*a+turn)):0));
        n.copy(x).multiplyScalar(Math.cos(a)).addScaledVector(z,Math.sin(a));
        skin.p.push(p.x+n.x*R,p.y+n.y*R,p.z+n.z*R);skin.n.push(n.x,n.y,n.z);
        skin.uv.push(i/sides*(stem?1:Math.min(1,r*3.6+.12)),along*.27);
        const tone=.94+.07*Math.sin(rise*2.1+a+turn)+.05*Math.sin(rise*5.3-2*a);skin.rgb.push(tone,tone,tone*.99);
        if(j&&i<sides){const k=first+j*(sides+1)+i,q=k-sides-1;skin.ix.push(q,q+1,k,q+1,k+1,k)}
      }
    });
  }
  for(const {wood,load,r,tips} of trees){
    const thick=i=>r*Math.max(.15,Math.sqrt(load[i]/tips)*.98),kids=wood.map(()=>[]);
    for(let i=1;i<wood.length;i++)if(load[i])kids[wood[i].from].push(i);
    const foot=wood[0].p.y-1.21,open=[[0,-1]];
    while(open.length){
      const [start,from]=open.pop(),line=from<0?[-.75,0,.25,.6].map(y=>({p:new T.Vector3(wood[0].p.x,foot+y,wood[0].p.z),r:r*(1.16-.12*Math.max(0,y))})):[{p:wood[from].p,r:Math.min(thick(from)*.8,thick(start)*1.25)}];
      for(let i=start;;){
        line.push({p:wood[i].p,r:i?thick(i):r*1.06});
        const next=kids[i].sort((a,b)=>load[b]-load[a]);
        for(const k of next.slice(1))open.push([k,i]);
        if(!next.length)break;i=next[0];
      }
      line.at(-1).r*=.6;
      // Round off the bends of the heavier limbs.
      let run=line;const heavy=line[Math.min(1,line.length-1)].r;
      if(heavy>.022&&line.length>2){
        const curve=new T.CatmullRomCurve3(line.map(q=>q.p),false,'centripetal'),m=(line.length-1)*2;
        run=Array.from({length:m+1},(_,k)=>{const f=k/2,i=Math.min(line.length-2,Math.floor(f));return {p:curve.getPoint(k/m),r:line[i].r+(line[i+1].r-line[i].r)*(f-i)}});
      }
      sweep(run,from<0?12:heavy>.13?8:heavy>.06?6:4,foot,from<0);
    }
  }
  const shape=new T.BufferGeometry();
  for(const [key,data,dim] of [['position',skin.p,3],['normal',skin.n,3],['uv',skin.uv,2],['color',skin.rgb,3]])shape.setAttribute(key,new T.Float32BufferAttribute(data,dim));
  shape.setIndex(skin.ix);
  // Walkers and the ray pass read the wood as lengths with a radius.
  shape.userData.stems=sections.map(([a,b,r])=>[a.x,a.y,a.z,b.x,b.y,b.z,r]);
  const mat=new T.MeshLambertMaterial({map:tex,color:0x787572,vertexColors:true});
  const mesh=new T.InstancedMesh(shape,mat,1);mesh.setMatrixAt(0,new T.Matrix4());
  const t=new T.Object3D();
  const cylinders=(shape,list,overlap)=>{
    shape.setAttribute('color',new T.Float32BufferAttribute(new Array(shape.attributes.position.count*3).fill(.86),3));
    const mesh=new T.InstancedMesh(shape,mat,list.length);
    list.forEach(([a,b,r],i)=>{
      t.position.lerpVectors(a,b,.5);
      t.scale.set(r,a.distanceTo(b)+overlap,r);
      t.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize());
      t.updateMatrix();
      mesh.setMatrixAt(i,t.matrix);
    });
    return mesh;
  };
  const first=grown.length,links=baked??twigLinks(grown.slice(),leaf);
  for(let i=0;i<links.length;i+=2){
    grown.push({p:xyz(leaf[links[i]]),from:links[i+1],load:0});
  }
  const twigs=[];
  for(let i=grown.length-1;i>=first;i--){const g=grown[i];g.load++;if(g.from>=first)grown[g.from].load+=g.load}
  for(let i=first;i<grown.length;i++){
    const g=grown[i],a=grown[g.from].p,r=Math.min(.1,.024*Math.sqrt(g.load+1)),mid=a.clone().lerp(g.p,.5);
    const d=a.distanceTo(g.p);if(d<.05)continue;
    mid.x+=(rand()-.5)*d*.12;mid.y-=d*.04;mid.z+=(rand()-.5)*d*.12;
    twigs.push([a,mid,r*1.15],[mid,g.p,r*.85]);
  }
  const fine=cylinders(new T.CylinderGeometry(.75,1,1,3,1,true),twigs,.02);
  fine.name='Street tree twigs';fine.userData.part='twigs';
  mesh.userData.part='trunk';mesh.userData.feet=stems.map(([o])=>{const p=xyz(o);return [p.x,p.y,p.z,4.2]});
  return [mesh,fine];
}
export function roadside(group,rand,includeDrive,models){
  const areas=includeDrive?[bank,drive,west]:[bank];
  const data=globalThis.document?.getElementById?.('roadsideLinks');
  const links=data&&JSON.parse(data.textContent);
  for(const [i,{leaf,stems}] of areas.entries())for(const m of [canopy(rand,leaf,models.foliage),...boughs(stems,models.bark.map,leaf,links?.[i])]){
    if(stems!==bank.stems&&m.userData.part==='trunk')m.name='Main Building drive branches';
    m.castShadow=m.userData.part!=='twigs';m.receiveShadow=true;m.userData.kind='tree';
    if(m.userData.part==='leaves'){
      if(includeDrive)walkingCrown(m,'road',models.walkDepth);
      else m.customDepthMaterial=models.dapple;
    }
    group.add(m);
  }
}

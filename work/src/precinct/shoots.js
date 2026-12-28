import {BufferGeometry,Float32BufferAttribute,Matrix4,Triangle,Vector3} from 'three';

// Blade length and maximum width in metres. Bounds for the three common
// trees follow the CUHK herbarium, see checks/campus-tree-references.md.
// The names describe the form used by the map, not a botanical survey.
const habit={
  camphor:[.066,.116,.027,.05],banyan:[.052,.079,.03,.039],
  machilus:[.07,.126,.021,.035],litsea:[.075,.148,.035,.064],
  ivy:[.081,.135,.036,.06],bamboo:[.095,.17,.012,.022],
  gordonia:[.071,.12,.027,.043],magnolia:[.107,.182,.043,.068],
  court:[.061,.105,.026,.044]
};
const up=new Vector3(0,1,0),right=new Vector3(1,0,0);
function across(dir){
  return new Vector3().crossVectors(dir,Math.abs(dir.y)<.95?up:new Vector3(0,0,1)).normalize();
}

// The original twigs are simplified to long segments when the GLB is
// exported. The foot of a leaf spray can therefore miss the rendered bark.
// Project to the final triangles once per form. Spatial bins keep the search
// local even on the taller crowns. Never reorder or modify the shared mesh.
function sockets(wood){
  const p=wood.getAttribute('position'),ix=wood.index.array;
  const cells=new Map(),bin=x=>Math.floor(x*16);
  const key=(x,y,z)=>x+256*(y+256*z);
  const tri=new Triangle(),q=new Vector3(),centre=new Vector3();
  const read=i=>tri.setFromAttributeAndIndices(p,ix[i],ix[i+1],ix[i+2]);
  for(let i=0;i<ix.length;i+=3){
    const {a,b,c}=read(i),d=.009;
    for(let x=bin(Math.min(a.x,b.x,c.x)-d);x<=bin(Math.max(a.x,b.x,c.x)+d);x++)
      for(let y=bin(Math.min(a.y,b.y,c.y)-d);y<=bin(Math.max(a.y,b.y,c.y)+d);y++)
        for(let z=bin(Math.min(a.z,b.z,c.z)-d);z<=bin(Math.max(a.z,b.z,c.z)+d);z++){
          const k=key(x,y,z);
          if(!cells.has(k))cells.set(k,[]);
          cells.get(k).push(i);
        }
  }
  return foot=>{
    let best=Infinity;
    const joint=foot.clone();
    function test(i){
      read(i).closestPointToPoint(foot,q);
      const d=q.distanceToSquared(foot);
      if(d<best){
        // The centre of the closed base sits inside the face, away from
        // the open end of the tube and the seam between two faces.
        best=d;joint.copy(q).lerp(tri.getMidpoint(centre),.035);
      }
    }
    for(const i of cells.get(key(bin(foot.x),bin(foot.y),bin(foot.z)))||[])test(i);
    if(best>.009**2)for(let i=0;i<ix.length;i+=3)test(i);
    return joint;
  };
}

const kindOf=form=>form==='road'?'machilus':form.replace(/2?_walk$/,'');
const sequence=seed=>()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;

// The original local spray corners are only growth directions. Each
// endpoint gets a tree of woody shoots and leaves, with no textured face.
export function branchSites(form,{leaves,trunk}){
  const road=form==='road',source=leaves.getAttribute('position');
  const attach=road?()=>new Vector3():sockets(trunk);
  const point=i=>new Vector3().fromBufferAttribute(source,i);
  const rand=sequence(source.count+41),places=[];
  const box=leaves.boundingBox;
  if(!box)leaves.computeBoundingBox();
  const {min,max}=leaves.boundingBox;
  for(let i=0;i<source.count;i+=4){
    const start=point(i).lerp(point(i+1),.5);
    const head=point(i+2).lerp(point(i+3),.5);
    const foot=attach(start.clone().lerp(head,road?.04:form==='bamboo_walk'?0:.03));
    // Shorter lateral shoots create light wells between the longer leaders.
    const width=point(i+1).sub(point(i)),t=rand();
    head.addScaledVector(width,(rand()-.5)*.31).lerp(foot,.27*t*t-.02);
    const h=(head.y-min.y)/(max.y-min.y),twist=rand()*Math.PI*2;
    const age=rand(),light=(.71+.46*h)*(.84+.32*rand());
    places.push({foot,head,twist,tint:[light*(age<.14?1.29:.95),light,light*(age<.14?.58:1)]});
  }
  return places;
}

// Build the shoot frame in real metres *after* shaping the trunk to the
// surveyed height and spread. A non-uniform crown never flattens a blade.
export function placeBranches(places,m,tint){
  const matrices=new Float32Array(places.length*16),colors=new Float32Array(places.length*3);
  const a=new Vector3(),d=new Vector3(),x=new Vector3(),z=new Vector3(),frame=new Matrix4();
  for(let i=0;i<places.length;i++){
    const s=places[i];
    a.copy(s.foot).applyMatrix4(m);
    d.copy(s.head).applyMatrix4(m).sub(a);
    const span=Math.max(.001,d.length());
    d.normalize();
    x.crossVectors(d,Math.abs(d.y)<.95?up:right).normalize().applyAxisAngle(d,s.twist);
    z.crossVectors(x,d);
    frame.makeBasis(x.multiplyScalar(span),d.multiplyScalar(span),z.multiplyScalar(span)).setPosition(a).toArray(matrices,16*i);
    colors[3*i]=tint.r*s.tint[0];colors[3*i+1]=tint.g*s.tint[1];colors[3*i+2]=tint.b*s.tint[2];
  }
  return {matrices,colors};
}

// Match foliage coverage across distances. The outer shapes combine small
// groups of leaves into folded pairs. Measure the original one-sided blade
// surface once per kind so a change of mesh cannot strip the crown bare.
const fullArea=new Map();
function matchArea(kind,lod,position,blade,uv,ix){
  let area=0;
  const tri=new Triangle();
  for(let i=0;i<ix.length;i+=3){
    if(uv[ix[i]*2+1]<0)continue;
    tri.a.fromArray(blade,ix[i]*3);
    tri.b.fromArray(blade,ix[i+1]*3);
    tri.c.fromArray(blade,ix[i+2]*3);
    area+=tri.getArea();
  }
  if(!lod){fullArea.set(kind,area);return}
  if(!fullArea.has(kind))branchGeometry(kind,0).dispose();
  const factor=Math.sqrt(fullArea.get(kind)/area);
  for(let i=0;i<blade.length;i++){
    if(uv[Math.floor(i/3)*2+1]<0)continue;
    position[i]+=blade[i]*(factor-1);
    blade[i]*=factor;
  }
}

// A small reusable branch object. The position includes a blade or bark
// offset at unit scale, so the plain mesh is already three-dimensional.
// Match its physical size at other scales in both the shader and GLB export.
export function branchGeometry(form,lod=0){
  const kind=kindOf(form),[short,long,slim,wide]=habit[kind];
  const rand=sequence(9371+Math.round(wide*1e4));
  const position=[],blade=[],normal=[],color=[],uv=[],ix=[];
  function vertex(p,delta,n,u,v,r,g,b){
    position.push(p.x+delta.x,p.y+delta.y,p.z+delta.z);
    blade.push(delta.x,delta.y,delta.z);
    normal.push(n.x,n.y,n.z);uv.push(u,v);color.push(r,g,b);
  }
  function twig(points,radius){
    const axis=points.at(-1).clone().sub(points[0]).normalize();
    const side=across(axis),back=new Vector3().crossVectors(axis,side);
    const first=position.length/3;
    ix.push(first,first+2,first+1);
    for(const [ring,at] of points.entries()){
      if(lod===2&&ring){
        // A tapered, closed tetrahedron retains each supporting branch.
        vertex(at,new Vector3(),axis,0,-1,.145,.088,.048);
        for(let i=0;i<3;i++)ix.push(first+i,first+(i+1)%3,first+3);
        break;
      }
      const r=radius*(1-.73*ring/(points.length-1));
      for(let i=0;i<3;i++){
        const a=i*2*Math.PI/3,n=side.clone().multiplyScalar(Math.cos(a)).addScaledVector(back,Math.sin(a));
        vertex(at,n.clone().multiplyScalar(r),n,0,-1,.145,.088,.048);
        const j=first+ring*3+i,k=first+ring*3+(i+1)%3;
        if(ring)ix.push(j-3,k-3,j,k-3,k,j);
      }
    }
  }
  function leaf(at,dir,light){
    // Mature foliage outnumbers the smaller new flush. Distant leaf
    // groups widen as well as lengthen, keeping their silhouette compact.
    const t=Math.sqrt(rand());
    const len=short+(long-short)*t,w=(slim+(wide-slim)*(.72*t+.28*rand()))*[.5,.55,.66][lod];
    const side=across(dir).applyAxisAngle(dir,(rand()-.5)*1.2);
    const face=new Vector3().crossVectors(side,dir);
    const curl=(.1+.24*rand())*(kind==='bamboo'?1.35:1),fold=.22+.27*rand(),twist=(rand()-.5)*.46;
    const spring=rand()<.16,start=position.length/3;
    const profile=lod===2?[[0,0],[.45,1],[1,0]]:[
      [0,0],[.31,kind==='banyan'?.9:.76],[.67,kind==='camphor'?.76:.94],[1,0]];
    for(const [v,span] of profile){
      const centre=dir.clone().multiplyScalar(len*v).addScaledVector(face,len*curl*v*(1-v));
      const edge=side.clone().applyAxisAngle(dir,twist*v);
      const n=new Vector3().crossVectors(edge,dir).addScaledVector(dir,curl*(2*v-1)).normalize();
      for(let u=span?-1:0;u<=(span?1:0);u++){
        // Keep both shoulders of the blade on the middle mesh. Its two
        // internal ribs use interpolated normals across the twisted strip.
        if(lod&&span&&u===0)continue;
        const d=centre.clone().addScaledVector(edge,w*u*span).addScaledVector(n,w*fold*Math.abs(u)*span);
        if(lod)d.addScaledVector(dir,u*len*(lod===2?.26:.09)*twist);
        const tilt=n.clone().addScaledVector(edge,-u*fold).normalize();
        const l=light*(.78+.35*v)*(u?.96:1);
        vertex(at,d,tilt,u,v,l*(spring?1.22:.89),l*(spring?1.14:1),l*(spring?.49:.83));
      }
    }
    const triangles=lod===2?[0,3,1,0,2,3]:lod===1?[0,2,1,1,2,3,3,2,4,3,4,5]:
      [0,2,1,0,3,2,1,2,4,2,5,4,2,3,5,3,6,5,4,5,7,5,6,7];
    for(const k of triangles)ix.push(start+k);
  }
  // The stem bends out of its local plane. Alternate side branches spiral
  // around it. Each leaf base is exactly on its own woody segment.
  const root=new Vector3(),knee=new Vector3(.048,.48,-.044),tip=new Vector3(0,1,0);
  twig(lod===2?[root,tip]:[root,knee,tip],.0061);
  const arms=[[lod===2?root:knee,tip]];
  for(let i=0;i<5;i++){
    const t=.11+.148*i,theta=i*2.39996+.15*rand();
    const a=lod===2?root.clone().lerp(tip,t):t<.48?root.clone().lerp(knee,t/.48):knee.clone().lerp(tip,(t-.48)/.52);
    const span=(.29+.14*rand())*(1-.41*t);
    const b=new Vector3(span*Math.cos(theta),.16+.14*rand(),span*Math.sin(theta)).add(a);
    if(lod===2&&i!==1&&i!==3)continue;
    twig([a,b],.00285);
    arms.push([a,b]);
  }
  if(!lod){
    // On broad crowns the long lateral forks carry a second rank of
    // small offshoots. Keep channels of sky between neighbouring limbs.
    // The street survey records broad clumps with just sixteen leaders
    // each. Branch those leaders twice, keeping the blade lengths fixed.
    const ranks=form==='road'?2:({banyan:2,camphor:2,bamboo:2,magnolia:0,court:0}[kind]??1);
    for(const [a,b] of arms.slice()){
      const axis=b.clone().sub(a).normalize(),side=across(axis),angle=rand()*Math.PI*2;
      for(let j=0;j<ranks;j++){
        const start=a.clone().lerp(b,.2+.36*j+.15*rand());
        const end=side.clone().applyAxisAngle(axis,angle+2.62*j+.37*rand())
          .multiplyScalar(.11+.107*rand()).addScaledVector(axis,.054+.1*rand()).add(start);
        twig([start,end],.0019);
        arms.push([start,end]);
      }
    }
  }
  const whorl=kind==='machilus'||kind==='ivy';
  for(const [k,[a,b]] of arms.entries()){
    const count=lod===0?10:lod===1?5:k===0?6:4;
    const axis=b.clone().sub(a).normalize(),radial=across(axis),turn=rand()*Math.PI*2;
    const light=(.49+.255*rand())*(k===0&&lod!==2?1.12:1);
    for(let i=0;i<count;i++){
      const whorled=whorl&&lod!==2;
      const f=1-(whorled?.62:.94)*i/(count-1);
      const at=a.clone().lerp(b,f);
      const phi=turn+i*(whorled?2*Math.PI/count:2.54)+(rand()-.5)*.42;
      const dir=radial.clone().applyAxisAngle(axis,phi).addScaledVector(axis,i===0?2.4:.12+.97*rand());
      dir.y+=.10-.63*rand();
      leaf(at,dir.normalize(),light*(.89+.23*rand()));
    }
  }
  matchArea(form==='road'?'road':kind,lod,position,blade,uv,ix);
  const g=new BufferGeometry();
  for(const [name,arr] of Object.entries({position,blade,normal,color,uv}))
    g.setAttribute(name,new Float32BufferAttribute(arr,name==='uv'?2:3));
  g.setIndex(ix);
  return g;
}

// Flatten the exact GPU instances for inspection in Unreal and portable
// object files. No texture or billboard quads survive this conversion.
export function treeObject(name,base,matrix,tint,lod=0){
  const g=branchGeometry(name,lod),sites=branchSites(name,base);
  const {matrices,colors}=placeBranches(sites,matrix,tint);
  const a=g.attributes,n=a.position.count,total=sites.length*n;
  const position=new Float32Array(total*3),normal=new Float32Array(total*3),color=new Float32Array(total*3);
  const index=new Uint32Array(sites.length*g.index.count),uv=new Float32Array(total*2);
  const p=new Vector3(),offset=new Vector3(),m=new Matrix4();
  for(let i=0;i<sites.length;i++){
    m.fromArray(matrices,i*16);
    const inverse=1/new Vector3().setFromMatrixColumn(m,1).length();
    uv.set(a.uv.array,i*n*2);
    for(let j=0;j<n;j++){
      const k=(i*n+j)*3;
      offset.fromBufferAttribute(a.blade,j);
      p.fromBufferAttribute(a.position,j).addScaledVector(offset,inverse-1).applyMatrix4(m).toArray(position,k);
      p.fromBufferAttribute(a.normal,j).transformDirection(m).toArray(normal,k);
      const leaf=a.uv.getY(j)>=0;
      for(let c=0;c<3;c++)color[k+c]=a.color.array[j*3+c]*(leaf?colors[3*i+c]:1);
    }
    for(let j=0;j<g.index.count;j++)index[i*g.index.count+j]=i*n+g.index.array[j];
  }
  return {position,normal,color,index,uv};
}

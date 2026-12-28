import * as T from 'three';
import {inflate} from '../assets.js';
import {makePrint} from './signage.js';
import {memos} from './noticeboards.js';
import {gridYaw} from './grid.js';

// Door sets, wall panels, skirting, floor borders, ceiling grids, slim lamps,
// noticeboards and fire points measured by scripts/precinct/indoors.mjs. They
// use the same finishes as the walls, gathered into one mesh per finish and
// patch of floor.
const SIZE=24,SEEN=48,STRIDE=12;
// Unit solids: a box, an upright drum, a flat sheet and a thin disc.
const solid=[new T.BoxGeometry(1,1,1),new T.CylinderGeometry(.5,.5,1,16),new T.PlaneGeometry(1,1),new T.CylinderGeometry(.5,.5,1,20)].map(g=>{
  const n=g.toNonIndexed();return {p:n.attributes.position.array,n:n.attributes.normal.array,uv:n.attributes.uv.array};
});

export async function indoors(data){
  const [bytes,packed]=await Promise.all([inflate(data.items),inflate(data.runs)]);
  const list=new Float32Array(bytes),runs=JSON.parse(new TextDecoder().decode(packed));
  // Take the old round lamps out of their parts.
  function mark(shape,index){
    const run=runs[index],n=shape.attributes.position.count;if(!run||run[0]!==n)return;
    const gone=new Uint8Array(n),o=run[1];for(let i=0,v=0;i<o.length;v+=o[i],i+=2)if(o[i+1])gone.fill(1,v,v+o[i]);
    const from=shape.index.array,left=[];for(let i=0;i<from.length;i+=3)if(!gone[from[i]])left.push(from[i],from[i+1],from[i+2]);
    shape.setIndex(new T.BufferAttribute(new from.constructor(left),1));
  }
  const chosen=[],at=new T.Vector3();
  let approach;
  function build(materialFor,marks,group){
    // The packed wall/grid passes in scripts/precinct/indoors.mjs add the
    // grid angle to a plan heading. Site east rotates towards +Z, so the
    // renderer needs the opposite sign. The last six pieces per vending
    // machine already use world-space normals and must stay as authored.
    const alignedEnd=list.length-6*STRIDE*marks.filter(m=>m.string==='DRINKS').length;
    const own={lit:new T.MeshBasicMaterial({vertexColors:true,color:new T.Color().setScalar(2.4)}),
      paper:new T.MeshLambertMaterial({map:memos(),vertexColors:true}),
      glaze:new T.MeshStandardMaterial({vertexColors:true,roughness:.08,metalness:.55})};
    own.lit.name='lit';
    const tiles=new Map();
    for(let i=0;i<list.length;i+=STRIDE){
      const [shape,m,,x,y,z,,w,h,d]=list.subarray(i,i+10),name=data.mats[m];
      const key=name+','+Math.floor(x/SIZE)+','+Math.floor(y/3.4)+','+Math.floor(z/SIZE);
      if(!tiles.has(key))tiles.set(key,{name,items:[],count:0,bounds:new T.Box3()});
      const t=tiles.get(key),r=Math.hypot(w,d)/2;
      t.items.push(i);t.count+=solid[shape].p.length/3;
      // Enclose every rotation of the solid. This estimate is for early
      // construction only. Visibility still uses the exact sphere below.
      t.bounds.expandByPoint(at.set(x-r,y-h/2,z-r));
      t.bounds.expandByPoint(at.set(x+r,y+h/2,z+r));
    }
    const tint=new T.Color();
    function mount(mesh){
      mesh.visible=false;mesh.raycast=()=>{};
      Object.assign(mesh.userData,{district:true,decoration:true,noTrace:true});
      group.add(mesh);chosen.push(mesh);
    }
    function bake({name,items,count}){
      const P=new Float32Array(count*3),N=new Float32Array(count*3),C=new Float32Array(count*3),U=new Float32Array(count*2),V=new Float32Array(count*2);
      let v=0;
      for(const i of items){
        const [shape,,colour,x,y,z,heading,w,h,d,du,dv]=list.subarray(i,i+STRIDE),s=solid[shape];
        const yaw=i<alignedEnd?heading+2*gridYaw:heading,c=Math.cos(yaw),q=Math.sin(yaw);
        const paper=name==='paper';
        tint.setHex(paper?0xffffff:colour);
        for(let k=0;k<s.p.length/3;k++,v++){
          const a=s.p[k*3]*w,b=s.p[k*3+1]*h,e=s.p[k*3+2]*d,nx=s.n[k*3],ny=s.n[k*3+1],nz=s.n[k*3+2];
          P.set([x+c*a+q*e,y+b,z-q*a+c*e],v*3);N.set([c*nx+q*nz,ny,-q*nx+c*nz],v*3);tint.toArray(C,v*3);V.set([du,dv],v*2);
          if(paper)U.set([(colour%4+s.uv[k*2])/4,(1-Math.floor(colour/4)+s.uv[k*2+1])/2],v*2);
          else U.set(Math.abs(ny)>.7?[x+a,z+e]:Math.abs(nx)>.7?[e,y+b]:[x+a,y+b],v*2);
        }
      }
      const g=new T.BufferGeometry();
      for(const [key,a,k] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2],['uv1',V,2]])g.setAttribute(key,new T.BufferAttribute(a,k));
      g.computeBoundingSphere();g.computeBoundingBox();
      const mesh=new T.Mesh(g,own[name]||materialFor(name));
      mesh.name='Campus · indoors '+name;mesh.receiveShadow=name!=='lit';mount(mesh);
    }
    // Keep the packed records until a viewer approaches the floor. The
    // eventual sphere centre lies in the box and its radius cannot exceed
    // half the diagonal. Four metres of lead cover the two-metre recheck.
    for(const tile of tiles.values())tile.range=SEEN+4+tile.bounds.getSize(at).length()/2;
    const last=new T.Vector3(Infinity,Infinity,Infinity);
    approach=eye=>{
      if(last.distanceToSquared(eye)<4)return;
      last.copy(eye);
      for(const [key,tile] of tiles){
        const {bounds,range}=tile;
        if(eye.y<bounds.min.y-13||eye.y>bounds.max.y+13||bounds.distanceToPoint(eye)>range)continue;
        bake(tile);
        tiles.delete(key);
      }
      if(!tiles.size)approach=null;
    };
    const art=new Map();
    for(const [x,z,y,yaw,string,w,h] of data.prints){
      if(!art.has(string)){const t=new T.CanvasTexture(makePrint({w,h,string,fg:'#ffffff',bg:'#b3201c'}));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;art.set(string,[new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:t})])}
      const mesh=new T.Mesh(...art.get(string));mesh.position.set(x,y,z);mesh.rotation.y=yaw+2*gridYaw;mesh.name='Campus · indoors sign';
      mesh.userData.print=true;mesh.updateMatrixWorld();
      mesh.geometry.computeBoundingSphere();mount(mesh);
    }
  }
  // Only what is near, and on this storey or the next.
  const choose=eye=>{
    approach?.(eye);
    for(const m of chosen){
      const s=m.geometry.boundingSphere;at.copy(s.center);
      if(m.userData.print)at.add(m.position);
      m.visible=Math.abs(eye.y-at.y)<9&&at.distanceTo(eye)-s.radius<SEEN;
    }
  };
  return {mark,build,choose};
}

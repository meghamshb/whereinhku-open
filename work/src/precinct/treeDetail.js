import * as T from 'three';
import {branchGeometry,branchSites,placeBranches} from './shoots.js';
import {bladeMaterials,shootBounds} from './blades.js';

// A batch of nearby trees replaces the distant crowns, it never draws over
// them. Only the foliage is partitioned. Trunks, collision and canopy volumes
// retain their survey transforms at every detail level.
const reach=form=>form==='road'?21:24;
function batch(source,kit,materials,geometry,sitesFor){
  const form=source.userData.shootForm,road=form==='road';
  const base=road?{leaves:source.geometry}:kit.get(form);
  const g=base.leaves;
  if(!g.boundingBox)g.computeBoundingBox();
  const count=source.count,matrices=source.instanceMatrix.array.slice(),colors=source.instanceColor.array.slice();
  // One stable bound covers all subsets, even after a camera cut.
  if(!source.boundingSphere)source.computeBoundingSphere();
  const objects=new Map(),bins=[new Map(),new Map(),new Map()];
  const offsets=new Uint32Array(32);
  const matrix=new T.Matrix4(),tint=new T.Color(),eye=new T.Vector3();
  const boxes=Array.from({length:count},(_,i)=>g.boundingBox.clone().applyMatrix4(matrix.fromArray(matrices,i*16)));
  const range=reach(form);
  function partition(){
    let n=0;
    for(let i=0;i<count;i++)if(!objects.has(i)){
      for(let k=0;k<16;k++)source.instanceMatrix.array[n*16+k]=matrices[i*16+k];
      for(let k=0;k<3;k++)source.instanceColor.array[n*3+k]=colors[i*3+k];
      n++;
    }
    source.count=n;
    source.instanceMatrix.needsUpdate=source.instanceColor.needsUpdate=true;
    if(g.userData.volumes){
      if(n<count)source.userData.volumeMatrices=matrices;
      else delete source.userData.volumeMatrices;
    }
  }
  function rebuild(lod,bin){
    const {list}=bin,n=list.length/2;
    let mesh=bin.mesh;
    if(mesh&&(!n||n>mesh.instanceMatrix.count)){
      mesh.removeFromParent();mesh.dispose();mesh=bin.mesh=null;
    }
    if(!n)return;
    if(!mesh){
      mesh=bin.mesh=new T.InstancedMesh(geometry(form,lod),materials.leaf,Math.ceil(n*1.3));
      mesh.userData={kind:'tree',part:'shoots',decoration:true,noTrace:true,lod};
      mesh.name=form+' · branches '+lod;
      mesh.renderOrder=1+lod;
      mesh.raycast=()=>{};mesh.receiveShadow=mesh.castShadow=true;
      mesh.customDepthMaterial=materials.depth;
      source.add(mesh);
      mesh.setColorAt(0,tint);
    }
    mesh.count=n;
    // Avoid allocating two typed-array views for every visible shoot on
    // every step.
    const transforms=mesh.instanceMatrix.array,tints=mesh.instanceColor.array;
    // Several layers of the crown can cover the same pixel. Draw nearby
    // solid leaves first so depth can reject the layers behind them. Only
    // reorder when rebuilding a batch, never for a head turn or a breeze.
    offsets.fill(0);
    for(let k=0;k<list.length;k+=2)offsets[list[k].band[list[k+1]]]++;
    let total=0;
    for(let b=0;b<offsets.length;b++){
      const count=offsets[b];
      offsets[b]=total;total+=count;
    }
    const centres=new T.Box3(),mid=new T.Vector3();
    let maxLengthSq=0;
    for(let k=0;k<n;k++){
      const o=list[2*k],i=list[2*k+1],a=o.matrices,j=i*16;
      const dest=offsets[o.band[i]]++;
      for(let c=0;c<16;c++)transforms[dest*16+c]=a[j+c];
      for(let c=0;c<3;c++)tints[dest*3+c]=o.colors[3*i+c];
      centres.expandByPoint(mid.set(a[j+12]+.5*a[j+4],a[j+13]+.5*a[j+5],a[j+14]+.5*a[j+6]));
      maxLengthSq=Math.max(maxLengthSq,a[j+4]**2+a[j+5]**2+a[j+6]**2);
    }
    for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
      attr.clearUpdateRanges();
      attr.addUpdateRange(0,attr.itemSize*n);
      attr.needsUpdate=true;
    }
    const sphere=mesh.boundingSphere??=new T.Sphere();
    centres.getBoundingSphere(sphere);
    const {stem,leaf}=mesh.geometry.userData.reach;
    sphere.radius+=stem*Math.sqrt(maxLengthSq)+leaf;
  }
  function update(camera,settled){
    let changed=false,swapped=false;
    if(camera)eye.copy(camera).applyMatrix4(matrix.copy(source.matrixWorld).invert());
    for(let i=0;i<count;i++){
      const d=camera?boxes[i].distanceToPoint(eye):Infinity;
      if(objects.has(i)){
        if(d>range+2){objects.delete(i);swapped=true}
      }else if(d<=range){
        const sites=sitesFor(form,base);
        const o=placeBranches(sites,matrix.fromArray(matrices,i*16),tint.fromArray(colors,i*3));
        o.lod=new Int8Array(sites.length).fill(-1);
        o.band=new Uint8Array(sites.length);
        // Six-metre cells allow the eye and sun to cull independently.
        // Coordinates are in the local precinct, at most 1024 cells per axis.
        o.cell=new Int32Array(sites.length);
        const a=o.matrices;
        for(let k=0;k<sites.length;k++){
          const j=k*16;
          const x=Math.floor((a[j+12]+.5*a[j+4])/6);
          const y=Math.floor((a[j+13]+.5*a[j+5])/6);
          const z=Math.floor((a[j+14]+.5*a[j+6])/6);
          o.cell[k]=x+1024*(y+1024*z);
        }
        objects.set(i,o);swapped=true;
      }
    }
    if(swapped)partition();
    // Change individual branchlets at different distances, rather than
    // flipping the entire silhouette as a person crosses a threshold.
    for(const o of objects.values()){
      const m=o.matrices;
      for(let i=0;i<o.lod.length;i++){
        const j=i*16,x=m[j+12]+.7*m[j+4]-eye.x,y=m[j+13]+.7*m[j+5]-eye.y,z=m[j+14]+.7*m[j+6]-eye.z;
        const d=Math.sqrt(x*x+y*y+z*z),old=o.lod[i];
        o.band[i]=Math.min(offsets.length-1,Math.floor(2*d));
        // A moving eye can bob across an edge. At rest the same view must
        // select the same shoots regardless of the direction of approach.
        const slack=settled||old<0?0:.075;
        const fine=4.1+(old===0?slack:-slack);
        const middle=8+(old<2?slack:-slack);
        const l=d<fine?0:d<middle?1:2;
        if(l!==o.lod[i]){o.lod[i]=l;changed=true}
      }
    }
    if(swapped||changed){
      for(const o of objects.values())for(let i=0;i<o.lod.length;i++){
        const lod=o.lod[i],cells=bins[lod];
        // The fine pass already occupies a four-metre radius around the eye.
        const key=lod===0?0:o.cell[i];
        let bin=cells.get(key);
        if(!bin)cells.set(key,bin={mesh:null,list:[]});
        bin.list.push(o,i);
      }
      bins.forEach((cells,lod)=>{
        for(const [key,bin] of cells){
          rebuild(lod,bin);
          if(!bin.mesh)cells.delete(key);
          bin.list.length=0;
        }
      });
    }
    return {active:objects.size>0,changed:swapped||changed};
  }
  return {update};
}

export function treeDetail(root,daylit,catalogue){
  const materials=bladeMaterials(daylit),batches=new Map(),shapes=new Map(),trees=[];
  // A form can occur in many survey cells. Its nearest bark points depend
  // on the two shared geometries alone, not on the individual tree pose.
  const anchors=new WeakMap(),last=new T.Vector3();
  function sitesFor(form,base){
    const key=base.leaves;
    if(!anchors.has(key))anchors.set(key,branchSites(form,base));
    return anchors.get(key);
  }
  let looking=false,pendingShadow=false,parked=false;
  const shadowEye=new T.Vector3();
  function geometry(form,lod){
    const key=form+lod;
    if(!shapes.has(key)){
      const g=branchGeometry(form,lod);
      g.userData.reach=shootBounds(g);
      shapes.set(key,g);
    }
    return shapes.get(key);
  }
  root.traverse(o=>{
    if(!o.userData.shootForm)return;
    if(!o.boundingBox)o.computeBoundingBox();
    trees.push({tree:o,bounds:o.boundingBox.clone().applyMatrix4(o.matrixWorld)});
  });
  // The sun pass covers the whole campus. Coalesce small shape changes on
  // the move, then flush the very last one for the settled high-res frame.
  function shadow(eye,flush){
    if(!pendingShadow||(!flush&&eye&&shadowEye.distanceToSquared(eye)<9))return false;
    pendingShadow=false;
    if(eye)shadowEye.copy(eye);
    return true;
  }
  function update(eye,settled=false){
    if(!eye&&!looking)return false;
    if(eye&&looking){
      const step=last.distanceToSquared(eye);
      // Spread changes across a stride. Always reconcile the first sharp
      // frame, even when the final step fell short of the motion threshold.
      if(settled?parked&&step<1e-10:step<.16**2)return shadow(eye,settled);
    }
    parked=settled;
    const entering=eye&&!looking;
    looking=!!eye;
    if(eye)last.copy(eye);
    let visible=false;
    for(const {tree,bounds} of trees){
      let state=batches.get(tree);
      const distance=eye?bounds.distanceToPoint(eye):Infinity;
      const range=reach(tree.userData.shootForm);
      if(!state){
        if(distance>range)continue;
        state=batch(tree,catalogue,materials,geometry,sitesFor);
        batches.set(tree,state);
      }
      const {active,changed}=state.update(eye,settled);
      // A long road can have thousands of tufts in a single batch with
      // gaps between trees. Reuse its spatial index while still on the road.
      if(!active&&distance>range+2)batches.delete(tree);
      if(active)visible=true;
      if(changed)pendingShadow=true;
    }
    if(!visible){for(const g of shapes.values())g.dispose();shapes.clear()}
    return shadow(eye,entering||settled||!visible);
  }
  return {update,release(){update(null);materials.leaf.dispose();materials.depth.dispose()}};
}

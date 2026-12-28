import {Matrix4,Vector3} from 'three';
import {EYE} from './scale.js';

// Trunks carry centreline segments and radii in the same local units as
// their mesh. Use the placed instance transform, including lean and scale.
// Leaves and the air above low plantings must remain passable.
const stride=6,shoulder=.227;
const band=x=>Math.floor(x/stride);
const clamp=t=>Math.max(0,Math.min(1,t));
function separation(x,y,a,b,c,d){
  const u=c-a,v=d-b;
  const t=clamp(((x-a)*u+(y-b)*v)/(u*u+v*v||1));
  return (x-a-u*t)**2+(y-b-v*t)**2;
}
function visible(m){
  for(let p=m;p;p=p.parent)if(!p.visible)return false;
  return true;
}

function intersects({a,b,r},[x,y],[s,t],ground){
  if(a.y>ground+EYE+.18||b.y<ground+.08)return false;
  // Work only with the part of a branch crossing the pedestrian's body.
  const h=b.y-a.y;
  const v=h?clamp((ground+.08-a.y)/h):0;
  const w=h?clamp((ground+EYE+.18-a.y)/h):1;
  const p=a.x+(b.x-a.x)*v,q=a.z+(b.z-a.z)*v;
  const u=a.x+(b.x-a.x)*w,z=a.z+(b.z-a.z)*w;
  const limit=r*r;
  const from=separation(x,y,p,q,u,z),to=separation(s,t,p,q,u,z);
  if(from<limit&&to>from&&(s-x)*(x-p)+(t-y)*(y-q)>=0&&
     (s-x)*(x-u)+(t-y)*(y-z)>=0)return false;
  if(from<limit||to<limit||separation(p,q,x,y,s,t)<limit||separation(u,z,x,y,s,t)<limit)return true;
  // A fast move can cross a leaning limb between the four endpoints.
  const dx=s-x,dy=t-y;
  return (dx*(q-y)-dy*(p-x))*(dx*(z-y)-dy*(u-x))<0&&
    ((u-p)*(y-q)-(z-q)*(x-p))*((u-p)*(t-q)-(z-q)*(s-p))<0;
}

export function treeClearance(root){
  const bins=new Map();
  const matrix=new Matrix4();
  root.updateWorldMatrix(true,true);
  root.traverse(mesh=>{
    const stems=mesh.geometry?.userData.stems;
    if(!stems?.length)return;
    for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
      if(mesh.isInstancedMesh){mesh.getMatrixAt(i,matrix);matrix.premultiply(mesh.matrixWorld)}
      else matrix.copy(mesh.matrixWorld);
      const m=matrix.elements;
      const radial=Math.max(Math.hypot(m[0],m[1],m[2]),Math.hypot(m[8],m[9],m[10]));
      for(const axis of stems){
        let a=new Vector3().fromArray(axis).applyMatrix4(matrix);
        let b=new Vector3().fromArray(axis,3).applyMatrix4(matrix);
        if(a.y>b.y)[a,b]=[b,a];
        const r=shoulder+axis[6]*radial;
        const body={mesh,a,b,r};
        for(let x=band(Math.min(a.x,b.x)-r);x<=band(Math.max(a.x,b.x)+r);x++)
          for(let z=band(Math.min(a.z,b.z)-r);z<=band(Math.max(a.z,b.z)+r);z++){
            const key=x+','+z;
            if(!bins.has(key))bins.set(key,[]);
            bins.get(key).push(body);
          }
      }
    }
  });
  return (from,to,h)=>{
    for(let x=band(Math.min(from[0],to[0]));x<=band(Math.max(from[0],to[0]));x++)
      for(let z=band(Math.min(from[1],to[1]));z<=band(Math.max(from[1],to[1]));z++){
        const nearby=bins.get(x+','+z);
        if(nearby?.some(body=>visible(body.mesh)&&intersects(body,from,to,h)))return false;
      }
    return true;
  };
}

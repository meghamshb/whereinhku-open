import * as T from 'three';

// For indexed triangles with contiguous, unscaled Float32 positions.
// Match Three's (C-B) × (A-B) and round each accumulation to Float32 in
// triangle order, including at shared edges and on opposing faces.
export function surveyNormals(p,index){
  const normals=new Float32Array(p.length);
  for(let i=0;i<index.length;i+=3){
    const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3;
    const ax=p[a]-p[b],ay=p[a+1]-p[b+1],az=p[a+2]-p[b+2];
    const cx=p[c]-p[b],cy=p[c+1]-p[b+1],cz=p[c+2]-p[b+2];
    const x=cy*az-cz*ay,y=cz*ax-cx*az,z=cx*ay-cy*ax;
    normals[a]+=x;normals[a+1]+=y;normals[a+2]+=z;
    normals[b]+=x;normals[b+1]+=y;normals[b+2]+=z;
    normals[c]+=x;normals[c+1]+=y;normals[c+2]+=z;
  }
  for(let i=0;i<normals.length;i+=3){
    const x=normals[i],y=normals[i+1],z=normals[i+2];
    const scale=1/(Math.sqrt(x*x+y*y+z*z)||1);
    normals[i]=x*scale;normals[i+1]=y*scale;normals[i+2]=z*scale;
  }
  const normal=new T.BufferAttribute(normals,3);
  normal.needsUpdate=true;
  return normal;
}

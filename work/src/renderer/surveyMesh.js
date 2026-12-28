import * as T from 'three';
import {surveyNormals} from './surveyNormals.js';
import {computeSphere} from '../sparing.js';

export function unpack(info,raw){
  const {n,faces,bounds:b,o}=info;
  const buffer=new Uint16Array(raw,o,n*5);
  const p=new Float32Array(3*n), uv=new Float32Array(2*n);
  for(let i=0;i<n;i++){
    p[i*3]=b[0]+buffer[i]*b[5]/65535;
    p[i*3+1]=b[2]+buffer[2*n+i]*b[7]/65535;
    p[i*3+2]=-b[1]-buffer[n+i]*b[6]/65535;
    uv[i*2]=b[3]+buffer[3*n+i]*b[8]/65535;
    uv[i*2+1]=b[4]+buffer[4*n+i]*b[9]/65535;
  }
  const indexBytes=new Uint8Array(raw,o+n*10,faces*3*(n>65535?4:2));
  const indices=new (n>65535?Uint32Array:Uint16Array)(indexBytes.slice().buffer);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(p,3));
  g.setAttribute('uv',new T.BufferAttribute(uv,2));
  g.setIndex(new T.BufferAttribute(indices,1));
  g.setAttribute('normal',surveyNormals(p,indices));
  computeSphere(g);
  return g;
}

// Places where the surveyed ground runs up a wall and stands in the way:
// [x0,z0,x1,z1, from height, down to]. The library trims this ground first.
const humps=[[59.5,-8,71,3,85.25,85.2],[262.4,-179.2,266,-176.2,52.4,52.2],[-111,-27.4,-88,-24.4,90.95,90.9]];
export function level(g){
  const p=g.attributes.position;
  // Scan each non-overlapping repair rectangle once. Most vertices miss
  // its first coordinate, so read height only inside the footprint.
  for(const [x0,z0,x1,z1,from,to] of humps){
    for(let i=0;i<p.count;i++){
      const x=p.getX(i);
      if(x<=x0||x>=x1)continue;
      const z=p.getZ(i);
      if(z<=z0||z>=z1)continue;
      const y=p.getY(i);
      if(y>from&&y<from+6)p.setY(i,to);
    }
  }
}

import * as T from 'three';
import {surveyNormals} from '../renderer/surveyNormals.js';

// Individual arching blades beside the pale paving and upright, folded
// leaves at the water's edge. One indexed mesh for the whole garden.
const colours={
  sedge:[0x456234,0x97a764,0xc3c990,0xd3d8a4,0x677f4d],
  lance:[0x437234,0x8b9c46,0xbbca65,0xb06b41,0xa71b2a],
  copper:[0x71393e,0x9f3a43,0x47222e,0xa2535b,0x56553f]
};

export function borders(group,beds,random,lite,compact=false){
  if(!beds.length)return;
  const blades=fine=>fine?(lite?14:28):(lite?12:21);
  const segments=fine=>fine?(lite?3:5):(lite?4:6);
  let vertices=0,indices=0;
  for(const {kind} of beds){
    const fine=kind==='sedge';
    vertices+=blades(fine)*(segments(fine)+1)*3;
    indices+=blades(fine)*segments(fine)*12;
  }
  const xyz=new T.Float32BufferAttribute(vertices*3,3);
  const rgb=compact?new T.Float16BufferAttribute(vertices*3,3):new T.Float32BufferAttribute(vertices*3,3);
  const Index=vertices>=65536?T.Uint32BufferAttribute:T.Uint16BufferAttribute;
  const ix=new Index(indices,1);
  let vertex=0,index=0;
  const base=new T.Color(),tip=new T.Color(),shade=new T.Color();
  for(const {kind,at:[x,y,z],w,h} of beds){
    const fine=kind==='sedge',palette=colours[kind],count=blades(fine);
    for(let i=0;i<count;i++){
      const roll=i*2.4+random()*.29,dx=Math.cos(roll),dz=Math.sin(roll);
      const r=w*(random()*.134+.053),x0=x+dx*r,z0=z+dz*r;
      const width=fine?.009+.005*random():.041+.027*random();
      const length=h*(.522+.589*random());
      const droop=fine?.73+random()*.609:.019+random()*.496;
      const reach=w*(fine?.26+.293*random():.17+random()*.396);
      const steps=segments(fine);
      base.set(palette[Math.floor(random()*palette.length)]);
      tip.copy(base).lerp(shade.set(fine?0xfffee1:0xffefbe),random()*(fine?.451:.287));
      const turn=random()-.5;
      for(let j=0;j<=steps;j++){
        const t=j/steps;
        const u=reach*t*(.421+.579*t);
        const height=length*t*(1+droop*(.748-1.21*t));
        const half=width*(fine?.91:.19+Math.sin(t*Math.PI)*.862)*(1-.847*t**4);
        const k=vertex,light=.155+.936*t**.74;
        shade.copy(base).lerp(tip,t);
        for(let side=-1;side<=1;side++){
          const spread=side*half;
          const fold=(side?.02:.287)*half;
          xyz.setXYZ(vertex,x0+u*dx-dz*spread,y+height+turn*spread+fold,z0+u*dz+dx*spread);
          const strength=light*(side<0?.696:side>0?1.081:1.582);
          rgb.setXYZ(vertex++,shade.r*strength,shade.g*strength,shade.b*strength);
        }
        if(j)for(let a=k;a<k+2;a++){
          ix.array[index++]=a-3;ix.array[index++]=a;ix.array[index++]=a+1;
          ix.array[index++]=a-3;ix.array[index++]=a+1;ix.array[index++]=a-2;
        }
      }
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',xyz);
  geometry.setAttribute('color',rgb);
  geometry.setIndex(ix);
  geometry.setAttribute('normal',surveyNormals(xyz.array,ix.array));
  if(compact){
    // Accumulate face contributions at full precision before quantizing.
    const normal=geometry.attributes.normal,packed=new T.Int16BufferAttribute(vertices*3,3,true);
    for(let i=0;i<vertices;i++)packed.setXYZ(i,normal.getX(i),normal.getY(i),normal.getZ(i));
    geometry.setAttribute('normal',packed);
  }
  const leaf=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const mesh=new T.Mesh(geometry,leaf);
  mesh.name='Chi Wah · pool planting and lawn border';
  mesh.receiveShadow=mesh.castShadow=true;
  mesh.userData.noTrace=true;mesh.userData.decoration=true;
  group.add(mesh);
}

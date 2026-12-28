import {BufferAttribute} from 'three';
import {surveyNormals} from '../renderer/surveyNormals.js';
import {deckCover,trimFlyover} from './flyover.js';

// CEDD Registered Man-made Slopes, CSDI cedd_rcd_1636517655915_91216.
// HK1980 metres relative to E832000 N816000, NOT the rotated library grid.
// Interior outlines of the banks only. Exclude the East Gate excavation,
// the retained toe of FR289, and the separate narrow FR96 / R710 walls.
const banks=[
  // 11SW-A/C199 • Fung Ping Shan to the east of the escalators, 50°.
  [[356,79],[365,73],[370,76],[373,80],[378,82],[384,89],[392,92],
   [390,100],[386,109],[397,97],[407,86],[394,77],[375,62],[356,63]],
  // 11SW-A/F217 • below T.T. Tsui, 35°.
  [[405,131],[407,125.5],[410,126],[411.5,120],[418,119],
   [419.5,120],[422,135],[416,136],[411,134]],
  // 11SW-A/C389 • north of Tang Chi Ngong, 40°.
  [[448.5,107],[454.5,105],[455,102.5],[460,100],[460.5,94],[462,93],
   [464,93],[467,94.2],[475,93.6],[478,94.6],[477,98],[475,99.5],
   [468,102],[465,103.5],[454,113.5],[452,114.4],[449,113.5]],
  // 11SW-A/FR289 • the 35° fill fronting Bonham Road.
  [[423,120.5],[449,118],[449,116.7],[454.5,114.5],[466,105],[476,101.5],
   [479,116],[479,125],[478,128],[451,139],[437,143],[427,144]]
];

function bank(x,n){
  for(const ring of banks){
    let inside=false;
    for(let a=ring.at(-1),j=0;j<ring.length;a=ring[j++]){
      const b=ring[j];
      if((a[1]>n)!==(b[1]>n)&&x<a[0]+(n-a[1])*(b[0]-a[0])/(b[1]-a[1]))inside=!inside;
    }
    if(inside)return ring;
  }
}

export function fitBank(g){
  if(!g.index||g.hasAttribute('campusCut'))return;
  const p=g.attributes.position,ix=g.index.array,points=new Map();
  // Byte 0 is the registered bank, byte 1 the shadow of the flyover
  // footprint on the ground plan. Only the first can affect geometry.
  const cut=new Uint8Array(2*p.count);
  let covered=false;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),n=-p.getZ(i);
    cut[2*i+1]=deckCover(x,n,p.getY(i));
    if(cut[2*i+1])covered=true;
    if(x<356||x>479||n<62||n>144)continue;
    const ring=bank(x,n);
    if(ring){
      cut[2*i]=255;
      points.set(i,{ring,angle:0,weight:0,sum:0,keep:false});
    }
  }
  if(!points.size&&!covered)return;

  // The decimated surface has irregular triangles. Mean-value weights on
  // the horizontal projection reproduce any planar grade, unlike a plain
  // average. Only fair closed fans wholly inside the same sloping bank.
  function corner(i,j,k){
    const q=points.get(i);
    if(!q||q.keep)return;
    if(points.get(j)?.ring!==q.ring||points.get(k)?.ring!==q.ring){q.keep=true;return}
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const ax=p.getX(j)-x,ay=p.getY(j)-y,az=p.getZ(j)-z;
    const bx=p.getX(k)-x,by=p.getY(k)-y,bz=p.getZ(k)-z;
    const cross=ax*bz-az*bx,run=Math.abs(cross);
    const rise=Math.hypot(ay*bz-az*by,ax*by-ay*bx);
    // Keep road shoulders, caps, vertical faces and sliver triangles fixed.
    if(run<.01||rise<.32*run||rise>2.2*run){q.keep=true;return}
    const theta=Math.atan2(run,ax*bx+az*bz),w=Math.tan(theta*.5);
    const a=w/Math.hypot(ax,az),b=w/Math.hypot(bx,bz);
    q.angle+=theta;q.weight+=a+b;q.sum+=a*ay+b*by;
  }
  for(let t=0;t<ix.length;t+=3){
    const a=ix[t],b=ix[t+1],c=ix[t+2];
    // Test each corner separately so boundary triangles still pin the bank.
    if(cut[2*a])corner(a,b,c);
    if(cut[2*b])corner(b,c,a);
    if(cut[2*c])corner(c,a,b);
  }
  let moved=false;
  for(const [i,q] of points){
    if(q.keep||Math.abs(q.angle-Math.PI*2)>.001)continue;
    const delta=Math.max(-.12,Math.min(.12,.45*q.sum/q.weight));
    if(Math.abs(delta)<.002)continue;
    p.setY(i,p.getY(i)+delta);
    moved=true;
  }
  if(moved){
    p.needsUpdate=true;
    if(!p.isInterleavedBufferAttribute&&!p.normalized&&p.itemSize===3&&p.array instanceof Float32Array)
      g.setAttribute('normal',surveyNormals(p.array,ix));
    else g.computeVertexNormals();
    g.computeBoundingSphere();
    if(g.boundingBox)g.computeBoundingBox();
  }
  g.setAttribute('campusCut',new BufferAttribute(cut,2,true));
}

// Called after the library patches replace the stock land and before the
// ground is used for shadows or ray queries. Leave district and harbour alone.
export function fitCampusTerrain(groups){
  for(const group of groups)if(group.name==='campus-land'){
    for(const mesh of group.children){
      if(!mesh.visible)continue;
      if(mesh.userData.kind==='ground'){
        fitBank(mesh.geometry);
        if(mesh.geometry.hasAttribute('campusCut')&&!mesh.material.defines?.HKU_CAMPUS_CUT){
          mesh.material.defines={...mesh.material.defines,HKU_CAMPUS_CUT:1};
          mesh.material.needsUpdate=true;
        }
      }
      if(mesh.userData.kind==='roads')trimFlyover(mesh);
    }
  }
}

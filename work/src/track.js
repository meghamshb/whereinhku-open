import * as T from 'three';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { dispose } from './assets.js';

// Separate ground arrows avoid painting over tactile paving or implying a
// physical red rail. Break at transfers so a lift never gets a floating arrow.
function footprints(pts,skip,indoor){
  const positions=[],colors=[];
  const red=new T.Color(0xd3272c),white=new T.Color(0xfff8eb);
  const spacing=indoor?1.3:1.85,offset=indoor?.613:.92,plain=indoor?.95:1.15;
  let next=offset,heading=null,scale=plain;
  for(let i=1;i<pts.length;i++){
    if(skip.has(i)){next=offset;continue}
    const a=new T.Vector3(...pts[i-1]);
    const dir=new T.Vector3(...pts[i]).sub(a);
    const d=dir.length();if(d<.001)continue;
    dir.normalize();
    const side=new T.Vector3(-dir.z,0,dir.x).normalize();
    if(side.lengthSq()<.5)continue;
    const point=(u,v,h,color)=>{
      const p=a.clone().addScaledVector(dir,next+u*scale).addScaledVector(side,v*scale);
      positions.push(p.x,p.y+h,p.z);
      colors.push(color.r,color.g,color.b);
    };
    // The first arrow after a corner is the one people look for.
    const turned=heading&&heading.dot(dir)<.8&&d>1.2;heading=dir.clone();let first=turned;
    if(turned)next=Math.max(next,indoor?.55:.8);
    for(;next<=d;next+=spacing){
      scale=first?plain*1.55:plain;first=false;
      for(const s of [1,-1]){
        for(const [r,top,back,h,color] of [[.262,.2,-.075,.007,white],[.222,.158,-.028,.013,red]]){
          const stripe=[[top,0],[top-r*.83,s*r],[back-r*.83,s*r],[back,0]];
          for(const k of [0,1,2,2,3,0])point(...stripe[k],h,color);
        }
      }
    }
    next-=d;
  }
  // A short landing (KB132 is 0.728 m) can end before the first
  // chevron. The two endpoint rings still identify the whole walk.
  if(!positions.length)return null;
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  return new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false,transparent:true,opacity:.91,depthWrite:true}));
}

// The preview stays visible across occluding roofs. At eye level the floor owns
// the depth, so the path can no longer appear through a solid wall.
export class Track {
  constructor(parent,pts,indoor=false,skip=new Set(),overview=pts){
    this.group=new T.Group();this.group.name='Wayfinding line';
    Object.assign(this.group.userData,{noTrace:true,routeOverlay:true});
    this.indoor=indoor;
    const top=this.top=new T.Group();
    const base=this.base=new T.Group();base.visible=false;
    const colors=[0xfffdf7,0xd3272c];
    const segments=[];
    for(let i=1;i<overview.length;i++)if(!skip.has(i))segments.push(...overview[i-1],...overview[i]);
    for(let i=0;i<2&&segments.length;i++){
      const geo=new LineSegmentsGeometry();
      geo.setPositions(segments);
      const mat=new LineMaterial({color:colors[i],linewidth:i?(indoor?4.8:5.4):9.5,depthTest:false,depthWrite:false,toneMapped:false,transparent:true});
      const line=new LineSegments2(geo,mat);line.computeLineDistances();line.renderOrder=31+i;
      top.add(line);
    }
    const arrows=segments.length&&footprints(pts,skip,indoor);
    if(arrows)base.add(arrows);
    for(let i=0;i<2;i++){
      const p=pts[i?pts.length-1:0];
      const ring=new T.Mesh(new T.RingGeometry(indoor?.173:.258,indoor?.221:.322,36),new T.MeshBasicMaterial({color:i?0xd3272c:0x1c1c1e,side:T.DoubleSide,toneMapped:false}));
      ring.rotation.x=-Math.PI/2;ring.position.set(...p);ring.position.y+=.037;base.add(ring);
    }
    if(!indoor&&pts.length>1){
      // The traveller, as a map app draws one, for the flight into a walk.
      const puck=this.puck=new T.Group();puck.visible=false;
      const arrow=new T.Shape([[0,1.5],[1.15,-1.2],[0,-.62],[-1.15,-1.2]].map(p=>new T.Vector2(...p)));
      for(const [i,[shape,color,opacity]] of [[new T.CircleGeometry(3.6,48),0xd3272c,.22],[new T.CircleGeometry(2.35,48),0xffffff,1],[new T.ShapeGeometry(arrow),0xd3272c,1]].entries()){
        const part=new T.Mesh(shape,new T.MeshBasicMaterial({color,opacity,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));
        part.rotation.x=-Math.PI/2;part.renderOrder=40+i;puck.add(part);
      }
      this.group.add(puck);
    }
    this.group.add(top,base);parent.add(this.group);
  }
  walking(on){this.top.visible=!on;this.base.visible=on;if(this.puck)this.puck.visible=false}
  // Both the whole line and the traveller, seen from above.
  departing(at,yaw){
    this.walking(false);
    if(!this.puck)return;
    this.puck.position.set(...at);this.puck.rotation.y=yaw;this.puck.visible=true;
  }
  remove(){dispose(this.group)}
}

import * as T from 'three';
import {paint} from './batch.js';
import {shell} from './leSeating.js';

const black=0x343637,steel=0xabb0af;
const both=[-1,1];

// The back bows towards the two uprights. A rounded rim surrounds a
// permeable textile. A mipmapped weave avoids moiré across distant rows.
function chairForms(folding){
  const back=(u,v,w,h,r)=>{
    const x=u*w*(1+.045*v);
    const y=.783+v*h+.023*u*u*(.5-.5*v);
    return [x,y,.22+(y-.64)*.166-.753*x*x+r];
  };
  // Use a single curved surface here. Capping the weave like the
  // solid seat would double its opacity and obscure the next row.
  const mesh=folding?new T.PlaneGeometry(1,1,8,4):new T.PlaneGeometry(1,1,12,8);
  const inset=folding?.009:0;
  const {position,uv}=mesh.attributes;
  for(let i=0;i<position.count;i++){
    const u=uv.getX(i)*2-1,v=uv.getY(i)*2-1;
    const p=back(u*(1-.137*v**8),v*(1-.137*u**8),.215+inset,.143+inset,0);
    position.setXYZ(i,...p);
  }
  mesh.computeVertexNormals();
  return {
    frame:shell([[.205+inset,.131+inset,.008],[.208+inset,.135+inset,.021],[.234,.162,.02],[.239,.165,.009],
      [.239,.163,-.012],[.231,.151,-.024],[.209+inset,.133+inset,-.017]],back,true),
    mesh,
    seat:shell([[.33,.466],[.818,.466],[.965,.459],[1,.435],[.97,.39],[.886,.381]],
      (u,v,r,y)=>[u*r*.232,y+u*u*.022-Math.max(0,v)**3*.016,-.05-v*.218*r])
  };
}

export function idsSeats(b,{seats},folding=false){
  const {frame,mesh,seat}=chairForms(folding);
  const textile=b.material('idsMesh');
  textile.transparent=true;
  textile.forceSinglePass=true;
  textile.depthWrite=false;
  textile.alphaMap=paint(64,64,ctx=>{
    // The coloured folding backs need a finer, lower-contrast weave.
    // Hard opaque stripes beat against one another across several rows.
    ctx.fillStyle=folding?'#888':'#3c3c3c';ctx.fillRect(0,0,64,64);
    ctx.fillStyle=folding?'#ddd':'#fff';
    for(let i=0;i<64;i+=4)ctx.fillRect(0,i,64,2);
    for(let i=0;i<64;i+=8)ctx.fillRect(i,0,1,64);
  },true);
  textile.alphaMap.colorSpace=T.NoColorSpace;
  textile.alphaMap.repeat.set(folding?9:6,folding?6:4);
  const pose=new T.Matrix4();
  for(const {x,z,shade} of seats){
    pose.makeTranslation(x,0,z);
    b.emit('solid',frame,pose,black);
    b.emit('idsMesh',mesh,pose,folding?shade:0x292c2d);
    b.emit('fabric',seat,pose,folding?0x232427:shade);
    b.lighting.stamp([x,z],.473,.537,[0,1],0,.442,.674);
    for(const side of both){
      const u=x+side*.261;
      if(folding)b.box([u,z-.019],.657,.066,.029,.282,black);
      else b.cushion([u,z-.019],.657,.068,.029,.282,black,'solid');
      b.pipe([u,.639,z+.093],[x+side*.223,.389,z+.134],.026,steel,'metal');
      b.pipe([u-side*.012,.556,z+.109],[x+side*.221,.726,z+.161],.029,black);
      b.pipe([x+side*.211,.392,z-.177],[x+side*.211,.392,z+.163],.034,black);
      for(const dir of both){
        const q=z+dir*.265;
        // Folding X frames land on the paired casters, inside the seat footprint.
        b.pipe([u,.072,q],[x+side*.214,.413,z-dir*.163],.029,steel,'metal');
        b.pipe([u,.037,q],[u,.092,q],.016,black);
        b.pipe([u-.019,.038,q],[u+.019,.038,q],.076,black);
        if(!folding)b.pipe([u-.02,.038,q],[u+.02,.038,q],.048,0x8e918e,'metal');
      }
    }
    for(const offset of [-.157,.112])
      b.pipe([x-.221,.392,z+offset],[x+.221,.392,z+offset],.03,black);
    // The folded writing arms in MW103 must fit inside a .614 m bay.
    const a=x+(folding?.289:.305);
    if(folding)b.box([a,z-.128],.524,.025,.273,.368,0x303233);
    else b.cushion([a,z-.128],.524,.025,.273,.368,0x303233,'solid');
    b.pipe([x+.274,.65,z-.155],[a,.65,z-.155],.037,steel,'metal');
  }
  frame.dispose();mesh.dispose();seat.dispose();
}

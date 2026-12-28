// The School of English photographs show clear, oval-backed chairs,
// chrome-framed leather furniture and low scissor lifts under the deck.
import * as T from 'three';

const frame=0x36363c,iron=0x232327,chrome=0xbcc1c1,leather=0x37343a;
const sides=[-1,1];

function chairMould(){
  // Both the transparent shell and the fine specular edge follow the
  // bow in the moulding, including its slight recline above the seat.
  const point=(u,v,t=0)=>{
    const x=u*.209,y=.689+v*.252;
    return new T.Vector3(x,y,.165+.166*(y-.452)-.83*x*x+t*.007);
  };
  const back=new T.SphereGeometry(1,24,14);
  const p=back.attributes.position;
  for(let i=0;i<p.count;i++){
    const {x,y,z}=point(p.getX(i),p.getY(i),p.getZ(i));
    p.setXYZ(i,x,y,z);
  }
  back.computeVertexNormals();
  const rim=Array.from({length:30},(_,i)=>{
    const a=2*Math.PI*i/30;
    return point(Math.sin(a),Math.cos(a));
  });
  const edge=new T.TubeGeometry(new T.CatmullRomCurve3(rim,true),48,.004,5,true);
  return {back,edge};
}

function clearChair(b,{x,z},mould,pose){
  const clear=x>0&&(x<1.18||x>2.78);
  const tint=clear?0xd6e0ed:0x536d68,edge=clear?0xaabcc6:0x74877f;
  pose.makeTranslation(x,0,z);
  b.emit('acrylic',mould.back,pose,tint);
  b.emit('glass',mould.edge,pose,edge);
  b.cushion([x,z-.011],.451,.461,.026,.435,tint,'acrylic');
  for(const side of sides){
    const u=x+side*.21;
    b.box([u,z-.01],.426,.025,.042,.422,tint,'acrylic');
    b.box([u,z-.01],.45,.008,.008,.416,edge,'glass');
    b.box([x,z-.011+side*.206],.425,.427,.041,.022,tint,'acrylic');
    b.box([x,z-.011+side*.209],.451,.434,.007,.007,edge,'glass');
    for(const end of sides){
      const p=[x+side*.223,z+end*.224];
      const a=[p[0],.014,p[1]],q=[u,.443,z+end*.177];
      b.pipe(a,q,.036,tint,'acrylic');
      b.pipe([a[0]+side*.014,a[1],a[2]],[u+side*.014,q[1],q[2]],.006,edge,'glass');
      b.post(p,.009,.018,.038,0x626566,'metal');
    }
    b.pipe([x+side*.105,.459,z+.161],[x+side*.12,.562,z+.173],.029,tint,'acrylic');
  }
}

// Stainless cradle wrapping the outside of the sofa and club chairs.
function lounge(b,{x,z,w,kind}){
  const seats=kind==='sofa'?3:1,span=(w-.244)/seats;
  b.cushion([x,z],.231,w-.064,.203,.745,0x25262b,'leather');
  for(let i=0;i<seats;i++){
    const u=x+(i-(seats-1)/2)*span;
    b.cushion([u,z-.065],.399,span-.012,.148,.683,leather,'leather',0,-.025);
    b.cushion([u,z+.311],.563,span-.009,.414,.169,0x353338,'leather',0,.08);
    b.pipe([u-span*.46,.424,z-.406],[u+span*.46,.424,z-.406],.006,0x656064,'leather');
  }
  for(const side of sides){
    const t=x+side*(w/2-.018);
    b.cushion([t-side*.057,z],.478,.109,.589,.8,leather,'leather');
    for(const q of [-.361,.403]){
      b.post([t,z+q],.33,.649,.023,chrome,'brushed');
      b.post([t,z+q],.009,.017,.031,iron);
    }
    for(const y of [.145,.378,.657])b.pipe([t,y,z-.368],[t,y,z+.405],.022,chrome,'brushed');
  }
  const end=w/2-.018;
  for(const y of [.145,.378,.657])b.pipe([x-end,y,z+.405],[x+end,y,z+.405],.022,chrome,'brushed');
}

function booth(b,{x,z,w,d,height}){
  const left=x-w/2,right=x+w/2,front=z-d/2,back=z+d/2;
  const low=.963,high=2.372,cy=(low+high)/2;
  for(const [a,c] of [[0,low],[high,height]])
    b.box([x,z],(a+c)/2,w,c-a,d,0x39383c,'acoustic');
  b.box([left+.035,z],cy,.066,high-low,d,iron);
  b.box([x,back-.48],cy,w,high-low,.96,frame,'acoustic');
  b.box([right-.017,z-.48],cy,.027,high-low,d-.96,0x47797b,'acrylic');
  b.box([x,front+.016],cy,w,high-low,.027,0x427e80,'acrylic');
  for(const y of [low+.011,high-.011]){
    b.box([right-.039,z-.48],y,.074,.035,d-.96,chrome,'metal');
    b.box([x,front+.039],y,w,.035,.074,chrome,'metal');
  }
  for(const t of [front+.022,z-.243,back-.972])
    b.box([right-.021,t],cy,.04,high-low,.04,frame,'metal');
  // Small console behind the corner glass. Leave a real view through
  // the window to the desk and the equipment facing the stage.
  b.box([x,front+.48],low+.064,w-.168,.123,.677,0x656f70,'metal');
  for(let i=-5;i<=5;i++){
    const u=x+i*.061;
    b.box([u,front+.535],low+.13,.009,.009,.193,iron);
    b.box([u,front+.53+.048*Math.sin(i*14)],low+.142,.034,.019,.036,chrome);
    b.post([u,front+.301],low+.133,.015,.014,i%3?0x46cacf:0x75bd70,'lamp');
  }
  b.post([x,front+1.961],high-.028,.049,.15,0xcafff9,'lamp');
}

function rearFurniture(b,{kind,x,z,w,d,height}){
  if(kind==='desk'){
    b.box([x,z],height-.02,w,.04,d,0x494347,'labPaint');
    for(let i=-2;i<=2;i++){
      const u=x+i*.989;
      b.post([u,z],height/2,height-.04,.041,chrome,'metal');
      b.box([u,z],.025,.047,.044,d-.063,chrome,'metal');
    }
    b.box([x,z],.24,w-.334,.024,.025,chrome,'metal');
  }else{
    b.post([x,z],.019,.038,.386,frame,'metal');
    b.post([x,z],.365,.66,.059,chrome,'brushed');
    b.oval([x,z],.719,.435,.115,.395,0xb1afaa,'labPaint');
    b.oval([x,z+.145],.817,.407,.257,.114,0x928e8b,'labPaint',[-.215,0,0]);
  }
}

function stagePanels(b,{x,z,w,height}){
  const unit=w/6;
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    const u=x+(i-2.5)*unit,t=z+(j-2.5)*unit;
    // A pair of lowered panels reveals cross braces underneath the
    // surrounding deck. The stepped end modules match the side view.
    const lowered=(i===1||i===2)&&j===3;
    const lift=i<2&&j===5?.174:i>=4&&j<2?.174*(2-j):0;
    const y=lowered?.048:height+lift;
    b.box([u,t],y-.026,unit-.006,.032,unit-.006,iron,'metal');
    b.box([u,t],y-.005,unit-.013,.01,unit-.013,(i+j)%2?0x46454b:0x434347,'labPaint');
    for(const side of sides){
      const q=u+side*(unit/2-.119);
      b.post([q,t-.203],y+.001,.003,.037,0x998566,'metal');
      b.post([q,t-.203],y+.003,.002,.029,iron);
      if(lowered){
        const lip=t+side*(unit/2-.008);
        b.box([u,lip],.169,unit-.024,.029,.015,frame,'metal');
        b.box([u,lip-side*.01],.155,unit-.072,.009,.009,0xf03156,'lamp');
        continue;
      }
      const face=t+side*(unit/2-.036);
      b.box([u,face],.019,unit-.093,.037,.042,frame,'metal');
      for(const end of sides){
        const a=unit/2-.071;
        b.deck([u+end*a,.032,face+end*.014],[u-end*a,y-.049,face+end*.014],
          .027,.035,chrome,'brushed');
      }
      b.box([u+side*(unit/2-.071),t],y-.052,.029,.029,unit-.057,chrome,'metal');
      b.pipe([u,y*.5-.009,face-.033],[u,y*.5-.009,face+.033],.033,frame,'metal');
    }
  }
}

export function blackBoxFurniture(b,plan){
  const mould=chairMould(),pose=new T.Matrix4();
  for(const o of plan.venue.obstacles){
    const {kind,x,z,w,d,height}=o;
    b.lighting.stamp([x,z],w*.86,d*.87,[0,1],0,.41,kind==='chair'?.52:.824);
    if(kind==='chair')clearChair(b,o,mould,pose);
    if(kind==='sofa'||kind==='armchair')lounge(b,o);
    if(kind==='stage')stagePanels(b,o);
    if(kind==='booth')booth(b,o);
    if(kind==='pier')b.box([x,z],height/2,w,height,d,0x3c393c,'acoustic');
    if(kind==='desk'||kind==='stool')rearFurniture(b,o);
    if(kind==='cushion'){
      b.oval([x,z],height/2,w,height,d,0x89857f,'fabric');
      if(z>1.6&&z<5.4)b.oval([x,z],height+.075,.386,.161,.474,0xb6a990,'fabric',[.081,z,.096]);
    }
  }
  mould.back.dispose();mould.edge.dispose();
}

// https://its.hku.hk/teaching-space/wlgh/ (14 March 2025 photos).
// GHELC symposium photos supply the older side views. Fitted lengths
// follow the estimated room and the existing electric screen.
import {add,diff,edges,mid,unit} from './batch.js';
import {theatreSpan} from './roomSection.js';
import {joinery} from './leClassroom.js';

const charcoal=0x28282a,black=0x161619,steel=0xbab7ae,oak=0xbd7a39;
const forest=0x1c4338,claret=0x922e37,stone=0xd4ccb9;

export function curtain(b,a,c,base,top,colour){
  // Alternating slopes turn the fabric towards and away from the
  // ceiling light. The folds stay parallel at corners and the hem.
  const span=diff(c,a),normal=unit([-span[1],span[0]]);
  const count=Math.ceil(Math.hypot(...span)/.177)*2;
  let p=a;
  for(let i=1;i<=count;i++){
    const depth=i%2?.067+.013*Math.sin(i*.803):0;
    const q=add(add(a,span,i/count),normal,depth);
    b.strip(p,q,(top+base)/2,top-base,.016,colour,'fabric');
    p=q;
  }
  b.strip(a,c,top+.036,.077,.112,charcoal,'metal');
}

function platform(b,v){
  const {x,r,height:h,deck,steps,stand:podium}=v.platform;
  b.plate(deck,h,0xe5ac62,'walnut');
  // The two end blocks run to the floor. Between them a curved timber
  // nosing overhangs a dark recessed skirt (ITS 063011987, 062944466).
  const lip=deck.filter(([u,z])=>z>3&&Math.abs(u-x)<.74*r);
  const inset=([u,z])=>[u,z-.157];
  const base=h-.143;
  edges(deck,(a,c)=>{
    b.strip(a,c,h-.03,.052,.056,0xde9854,'walnut');
    if(lip.includes(a)&&lip.includes(c)){
      b.strip(a,c,h-.0715,.143,.034,oak,'walnut');
      b.strip(mid(a,inset(a)),mid(c,inset(c)),base,.018,.172,oak,'walnut');
      b.strip(inset(a),inset(c),base/2,base,.022,charcoal,'acoustic');
    }else b.strip(a,c,h/2,h,.034,oak,'walnut');
  });
  for(const p of [lip[0],lip.at(-1)])b.strip(p,inset(p),base/2,base,.034,oak,'walnut');
  for(const {x,z,w,d,h:top} of steps){
    b.box([x,z],top/2,w,top,d,0xce8943,'walnut');
    b.box([x,z+.121],top-.014,w+.011,.028,.072,0xedd091,'oak');
  }
  b.lighting.stamp([x,1.879],2*r,3.532,[0,1],0,.469,.856);
  const left=x-r-.04,right=x+r+.04;
  // The green return reaches the back wall. The shorter red curtain
  // leaves the pale stage return and its rail exposed behind the desk.
  const header=4.298;
  curtain(b,[left,3.381],[left,.059],.033,header-.085,forest);
  curtain(b,[x-r,.029],[x+r,.029],h,header-.085,forest);
  curtain(b,[right,3.381],[right,1.397],.033,header-.617,claret);
  b.box([right+.076,.836],(h+header)/2,.139,header-h,1.672,stone,'plaster');
  b.pipe([right-.632,2.139,.081],[right+.038,2.139,2.29],.033,steel,'brushed');
  b.box([x,.104],header,2*r+.196,.194,.148,0xede3d2,'plaster');
  for(const [u,y] of [[left,header],[right,header-.532]]){
    b.box([u,1.734],(v.height+y)/2,.18,v.height-y,3.411,charcoal,'acoustic');
    b.box([u,1.734],y,.282,.192,3.444,0xede3d2,'plaster');
  }
  for(const dx of [-2.06,-.819,.819,2.06]){
    const top=header+.074;
    b.post([x+dx,.283],(v.height+top)/2,v.height-top,.015,steel,'metal');
  }
  // A single electric screen retracts to reveal the two writing surfaces.
  for(const side of [-1,1]){
    const u=x+side*1.202,z=.156;
    b.box([u,z],2.266,2.401,1.827,.061,steel,'brushed');
    b.box([u,z+.033],2.266,2.336,1.762,.024,0xe9e8dd,'labPaint');
    b.box([u,z+.054],1.336,2.402,.039,.083,steel,'brushed');
  }
  stand(b,podium.x,h,podium.z);
}

function stand(b,x,h,z){
  const p=[x,z];
  b.box(p,h+.557,1.166,1.066,.607,0xbb773c,'walnut');
  b.box(p,h+1.102,1.334,.071,.725,charcoal,'labPaint');
  let previous;
  for(let i=0;i<=16;i++){
    const t=i/8-1;
    const now=[x+.632*t,z+.431-.148*t*t];
    if(previous){
      b.strip(previous,now,h+.512,1.028,.038,0xe7af5e,'walnut');
      b.strip(previous,now,h+.038,.067,.042,0x88522f,'walnut');
    }
    previous=now;
  }
  // A short gooseneck, document camera and lectern computer. Keep the
  // lectern in the wing so it does not cover the lower-right image.
  b.box([x+.157,z],h+1.158,.398,.032,.282,black);
  b.cushion([x+.157,z+.136],h+1.292,.404,.267,.022,0x323234,'metal',0,.14);
  b.pipe([x+.487,h+1.108,z],[x+.483,h+1.407,z+.105],.016,black);
  b.pipe([x+.483,h+1.407,z+.105],[x+.357,h+1.45,z-.108],.013,black);
  b.oval([x+.357,z-.108],h+1.45,.024,.028,.063,black);
  b.box([x-.341,z],h+1.155,.29,.025,.339,0xd8d7cd,'labPaint');
  b.post([x-.347,z+.129],h+1.297,.292,.026,steel,'brushed');
  b.box([x-.347,z],h+1.449,.062,.037,.289,steel,'brushed');
  b.post([x-.347,z-.102],h+1.417,.046,.049,black,'metal');
}

function walls(b,{venue:v,height:h,w,d,maxTier}){
  // Preserve the sloping eastern survey edge. Segment the acoustic
  // lining along that edge without extending it through the opening.
  edges(v.outline,(a,c,len,dir,i)=>{
    const n=[-dir[1],dir[0]],front=i===0;
    const part=joinery(b,mid(a,c),n);
    part(0,h/2,-.086,len+.012,h+.04,.168,front?black:charcoal,'plaster');
    if(front||n[0]>.99)return;
    const count=Math.ceil(len/.454);
    for(let j=0;j<count;j++){
      const u=(j+.5)*len/count-len*.5;
      part(u,h/2,.009,len/count-.008,h,.034,0x363331,'acoustic');
    }
  });
  const left=-w/2+.039;
  curtain(b,[left,d-.074],[left,.126],.014,h-.373,0xe7e2d9);
  // Looking back from the stage, daylight filters through the pale
  // blinds between the piers on the audience's left (ITS 063118612).
  for(let i=1;i<v.pillars.length;i++){
    const a=v.pillars[i-1],c=v.pillars[i];
    b.lighting.opening([left,a.z+a.w/2],[left,c.z-c.w/2]);
  }
  for(const pillar of v.pillars){
    const p=[pillar.x,pillar.z];
    b.post(p,h/2,h,pillar.w,stone,'plaster');
    b.post(p,h-.434,.063,pillar.w+.037,0xb7afa1,'metal');
  }
  const {at,face,w:width}=v.doors[0];
  const open=joinery(b,at,face.map(x=>-x),maxTier);
  open(0,1.201,.045,width+.187,2.41,.094,black);
  for(const s of [-1,1]){
    open(s*width*.249,1.163,.094,width*.488,2.301,.041,0xa36848,'walnut');
    open(s*width*.511,1.181,.107,.054,2.346,.124,steel,'brushed');
    open(s*.094,1.037,.132,.104,.392,.027,steel,'brushed');
    open(s*.094,1.039,.182,.026,.276,.038,steel,'brushed');
    for(const h of [.921,1.149])open(s*.094,h,.153,.023,.024,.067,steel,'metal');
  }
  open(0,2.348,.117,width+.068,.076,.136,steel,'brushed');
}

// ITS 063118612 shows three glazed bays over the rear landing. Keep
// their reveals within the existing 72 mm lining and the doorway clear.
function booth(b,{height:h,d,w,maxTier}){
  const top=h-.34,sill=maxTier+2.106,midY=(top+sill)/2;
  const width=2.56;
  for(const x of [-4.35,-.29,3.72]){
    b.box([x,d-.041],midY,width,top-sill,.021,0x34383a,'glass');
    for(const side of [-1,1]){
      b.box([x+side*width/2,d-.048],midY,.04,top-sill,.041,black,'metal');
      b.box([x,d-.048],side<0?sill:top-.018,width,.036,.041,charcoal,'metal');
    }
  }
  const a=-w/2+2.05,c=w/2-1.34;
  b.box([(a+c)/2,d-.821],h-.17,c-a,.34,1.642,0xf0e3d1,'plaster');
  const camera=[-.29,d-.557];
  b.post(camera,top-.037,.077,.185,stone,'labPaint');
  b.oval(camera,top-.122,.153,.164,.148,stone,'labPaint');
  b.pipe([camera[0],top-.133,camera[1]],[camera[0],top-.144,camera[1]-.086],.067,black,'metal');
}

function ceiling(b,plan){
  const {venue:v,height:h,d,w}=plan;
  b.plate(v.outline,h,0x242124,'acoustic');
  booth(b,plan);
  // Black ceiling with rows of round downlights and a pale bulkhead
  // above the long curtain. Both rows taper before the exposed duct.
  b.box([-w/2+1.025,d/2],h-.17,2.05,.34,d,0xf0e3d1,'plaster');
  for(let i=0;i<10;i++){
    const z=1.084+i*(d-2.166)/9;
    const [a,c]=theatreSpan(v.outline,z);
    const count=Math.max(4,Math.round((c-a-4.1)/1.181));
    for(let j=0;j<=count;j++){
      const x=j===0?a+.968:a+2.691+(j-1)*(c-a-4.624)/(count-1);
      const low=j===0||i===9;
      const y=h-(low?.371:.043);
      b.post([x,z],y,.068,.198,low?steel:black,'metal');
      b.post([x,z],y-.036,.012,.148,0xffedcd,'lamp');
    }
  }
  // Fabric-wrapped steel duct with coupling bands and circular outlets.
  const at=(z)=>[theatreSpan(v.outline,z)[1]-.851,h-.531,z];
  for(const [a,c] of [[.236,15.85],[15.85,d-.012]]){
    b.pipe(at(a),at(c),.739,0xd0c6b3,'metal');
    const count=Math.ceil((c-a)/1.638);
    for(let i=0;i<count;i++){
      const z=a+(c-a)*(i+.5)/count,[x,y]=at(z);
      b.pipe(at(z-.377),at(z-.351),.758,0x8b8478,'metal');
      b.post([x,z],y-.413,.176,.355,0x837e72,'metal');
      b.post([x,z],y-.526,.067,.605,0xb9b1a6,'metal');
      b.post([x,z],y-.559,.042,.521,0x413d37,'metal');
      b.post([x,z],y-.586,.031,.37,0xc7bfb0,'metal');
    }
  }
  for(const s of [-1,1]){
    const x=s<0?-w/2+.39:theatreSpan(v.outline,5.334)[1]-.383;
    b.box([x,5.334],h-1.39,.399,.706,.399,black,'metal');
    b.box([x,5.541],h-1.39,.372,.683,.045,0x343437,'acoustic');
  }
}

export function graduateShell(b,plan){
  walls(b,plan);
  platform(b,plan.venue);
  ceiling(b,plan);
}

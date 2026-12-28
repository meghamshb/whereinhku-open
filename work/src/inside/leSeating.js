import * as T from 'three';

// The seat and back are sweeps through rounded rectangular sections.
// Shared vertices keep the highlight continuous round the folded edge.
// An annular back has a real opening through the grip, visible from either side.
export function shell(sections,point,grip=false,count=20){
  const geo=new T.BufferGeometry();
  const positions=[],uv=[],indices=[];
  for(let j=0;j<sections.length;j++){
    for(let i=0;i<count;i++){
      const t=i/count*Math.PI*2;
      const rounded=x=>Math.sign(x)*Math.pow(Math.abs(x),.503);
      const [x,y,z]=point(rounded(Math.sin(t)),rounded(Math.cos(t)),...sections[j]);
      positions.push(x,y,z);uv.push(x*1.72,(y+z)*1.72);
      const a=i+j*count,b=(i+1)%count+j*count;
      if(j){
        indices.push(a-count,b-count,a,b-count,b,a);
      }else if(grip){
        const offset=count*(sections.length-1);
        indices.push(a+offset,b+offset,a,b+offset,b,a);
      }
    }
  }
  if(!grip){
    const end=(sections.length-1)*count;
    // Wind each cap against its adjoining rim. The reverse leaves
    // a dark fan of inward normals across the middle of the cushion.
    for(let i=1;i<count-1;i++)indices.push(0,i+1,i,end,end+i,end+i+1);
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  return geo;
}

export function forms({tiered,modern},count=20){
  const width=tiered?.221:modern?.219:.212;
  const rim=tiered?.046:.012;
  const back=modern?[
    [.071,.017,.808,.003],[.085,.022,.807,.009],[.199,.16,.66,.011],
    [.221,.187,.648,.007],[.223,.188,.648,-.002],[.208,.18,.648,-.01],
    [.085,.022,.807,-.009],[.071,.017,.808,-.003]
  ]:[
    [width*.414,.083,.699,rim*1.105],[width*.904,.176,.699,rim],
    [width,.203,.699,rim*.58],[width,.207,.699,-rim*.64],
    [width*.896,.177,.699,-rim],[width*.466,.082,.699,-rim*1.17]
  ];
  return {
    back:shell(back,(u,v,w,h,cy,lip)=>{
      const x=u*w*(1-.044*v),y=cy+h*v-.016*u*u;
      return [x,y,.161+(y-.45)*.157-.917*x*x+lip];
    },modern,count),
    base:shell([[.472,.436+rim],[.907,.448+rim],[1,.432+rim*.46],[.991,.427-rim*.741],[.849,.424-rim]],
      (u,v,r,h)=>[u*width*r,h+u*u*.014-v*v*v*.019,-.032-v*.209*r],false,count),
    tablet:shell([[.944,.708],[1,.705],[1,.687],[.941,.683]],
      (u,v,r,h)=>[.102+u*.132*r+.015*v,h,-.228-v*.169*r],false,count)
  };
}

const ink=0x303030;
// Both ends sit inside the rubber ferrules and the seat frame. Keep
// the curved highlights, omitting the hidden caps on every chair leg.
const legTube=new T.CylinderGeometry(.5,.5,1,6,1,true);
function loose(b,{x,z},e){
  const frame=e.modern?0xbfbfb8:0x3b3935;
  for(const s of [-1,1]){
    const leg=x+s*.213;
    for(const k of [-1,1]){
      const end=[leg,.027,z-.02+k*.218];
      b.pipe(end,[x+s*.178,.421,z-.014+k*.155],.022,frame,'metal',legTube);
      b.post([leg,end[2]],.02,.039,.03,ink);
    }
    b.pipe([x+s*.182,.407,z-.19],[x+s*.182,.409,z+.143],.023,frame,'metal',legTube);
    b.pipe([x+s*.18,.41,z+.141],[x+s*.154,.581,z+.166],.019,frame,'metal',legTube);
  }
  b.box([x,z-.018],.411,.375,.038,.144,ink);
  b.pipe([x+.194,.4,z-.057],[x+.226,.416,z-.141],.022,frame,'metal');
  b.pipe([x+.226,.415,z-.14],[x+.226,.683,z-.157],.024,frame,'metal');
  b.box([x+.212,z-.162],.674,.063,.033,.159,0x303130,'metal');
}

function fixed(b,{x,z,tier:y},shade){
  b.box([x,z],y+.034,.287,.042,.301,0x3c3534,'metal');
  b.box([x,z+.034],y+.232,.146,.392,.177,0x49403d,'metal');
  b.box([x,z-.004],y+.396,.414,.058,.355,0x3f3938);
  b.box([x,z+.151],y+.444,.411,.093,.064,shade,'fabric');
  for(const s of [-1,1]){
    const u=x+s*.243;
    b.box([u,z],y+.433,.039,.365,.248,0x3b3332,'metal');
    b.cushion([u,z-.018],y+.624,.053,.057,.393,0x312f30,'leather');
  }
  // Hinged writing table stowed vertically, leaving the view of the
  // red and grey upholstery open, as in the ceremony photographs.
  b.box([x+.228,z-.043],y+.436,.018,.298,.347,0x585353);
  b.pipe([x+.214,y+.551,z-.152],[x+.262,y+.551,z-.152],.037,0x766f6a,'metal');
}

export function upholstered(b,mould,transform,seat,upholstery){
  const {tier,shade,z}=seat;
  for(const geo of [mould.base,mould.back]){
    const part=b.group(upholstery),from=part.c.length;
    b.emit(upholstery,geo,transform,shade);
    // Low seats receive less indirect light between two packed rows.
    // The tint at the rim comes from the open ceiling above.
    for(let i=from;i<part.c.length;i+=3){
      const height=part.v[i+1]-tier;
      const back=geo===mould.back;
      const bounce=back?.43+.694*T.MathUtils.smoothstep(height,.463,.91):
        .676+.149*part.n[i+1]-.116*(part.v[i+2]-z);
      for(let c=0;c<3;c++)part.c[i+c]*=bounce;
    }
  }
}

export function theatreSeating(b,{extension:e,seats,rows}){
  const mould=forms(e,e.tiered?20:16);
  const transform=new T.Matrix4();
  const upholstery=e.tiered?'fabric':'labPaint';
  for(const seat of seats){
    const {x,z,tier,shade}=seat;
    transform.makeTranslation(x,tier,z);
    upholstered(b,mould,transform,seat,upholstery);
    if(e.tiered)fixed(b,seat,shade);
    else{
      loose(b,seat,e);
      if(!e.tables)b.emit('solid',mould.tablet,transform,0x3a3835);
    }
    b.lighting.stamp([x,z],.235,.239,[0,1],0,.459,.542);
    if(e.tiered)b.lighting.stamp([x,z],.227,.265,[0,1],0,.209,.938);
    else for(const s of [-1,1])for(const k of [-1,1])
      b.lighting.stamp([x+s*.213,z-.02+k*.218],.033,.043,[0,1],0,.139,.908);
  }
  for(const row of rows)for(const desk of row.desks){
    const p=[desk.x,row.z-e.tableOffset];
    b.box(p,.694,desk.w,.027,e.tableDepth,0x282c30);
    b.box(p,.709,desk.w-.012,.009,e.tableDepth-.012,0x42464a,'labPaint');
  }
  for(const geo of Object.values(mould))geo.dispose();
}

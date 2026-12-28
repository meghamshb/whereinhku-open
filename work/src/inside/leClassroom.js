import {add,along,dist,edges,inRing,mid} from './batch.js';
import {sign} from './fixtures.js';
import {ceilingGrid,theatreSpan,theatreTiers} from './leRooms.js';

const aluminium=0xb8b8b0,graphite=0x3b3937,silver=0xd6d4ca;

// Every distinct edge stays in plan coordinates. Joinery depth is
// positive towards the inside of the room, including the LE9 chamfer.
export function joinery(b,p,n,y=0){
  return (x,h,z,w,t,d,c,key='solid')=>
    b.box(add(along(p,n,x),n,z),y+h,w,t,d,c,key,n);
}

function panel(b,a,end,plan){
  const w=dist(a,end);
  if(w<.005)return;
  const {extension:e,height}=plan;
  const p=mid(a,end);
  let n=[(a[1]-end[1])/w,(end[0]-a[0])/w];
  if(!inRing(add(p,n,.012),e.outline))n=n.map(x=>-x);
  const part=joinery(b,p,n);
  const front=p[1]<.01;
  const rear=n[1]<-.97;
  // Short returns beside the doors are charcoal throughout the refit.
  if(!e.tiered&&!front&&(w<1.13||e.finish.frontBay&&rear&&w<1.3)){
    part(0,height/2,-.031,w+.002,height,.15,0x49443c);
    part(0,.064,.048,w,.128,.021,graphite);
    return;
  }
  const top=e.tiered?height-.168:front?3.372:1.854;
  const colour=e.tiered?0xf2daab:0xfff3df;
  part(0,height/2,-.078,w+.006,height,.158,0xcbc1af,'plaster');
  if(rear&&!e.tiered&&!e.finish.soffit&&w>2.05){
    // A warm cove and staggered timber fins sit between the dark bays.
    // LE6–8 have a recess at one end only. Centre the inset on the
    // room axis, leaving a dark return opposite that mapped entrance.
    const inset=e.finish.frontBay?p[0]:0;
    const span=Math.min(w-2*Math.abs(inset)-.093,6.973),h=height-.344;
    part(0,height/2,.019,w,height,.045,0x423b36);
    part(inset,h/2,.044,span,h,.029,0xdad3c6,'fibre');
    part(0,h-.025,.1,e.finish.frontBay?w-.06:span,.047,.112,0xffdfac,'lamp');
    if(e.finish.frontBay){
      part(inset,.511,.068,span,1.022,.024,0xe7c593,'walnut');
      part(inset,1.021,.085,span,.017,.026,0xebd7b7);
    }
    const count=Math.floor(span/.319);
    for(let i=0;i<count;i++){
      const x=inset+span*((i+.5)/count-.5);
      const length=[.779,1.182,.967,1.286,.831][i%5];
      const y=h-.124-(i%3)*.244-length/2;
      part(x+.018,y-.031,.068,.064,length,.014,0xa39482,'fibre');
      part(x,y,.094,.057,length,.073,0xe5bd88,'walnut');
    }
    part(0,.072,.057,w,.144,.062,graphite,'metal');
    return;
  }
  // Rebated shadow lines in the wall panelling, and a continuous
  // acoustic band above the pale oak in the renovated classroom.
  part(0,top/2,.016,w,top,.042,0x72523b);
  const modules=Math.ceil(w/(e.tiered?1.085:.876));
  const width=w/modules;
  for(let j=0;j<modules;j++){
    const x=width*(j+.5)-w/2;
    part(x,top/2,.038,width-.005,top-.006,.021,colour,'walnut');
    if(height-top>.24){
      part(x,(height+top)/2,.018,width-.005,height-top-.004,.031,0xd1bfa6,'fibre');
    }
  }
  if(e.tiered){
    for(let i=0;i<4;i++)part(0,.912+i*1.369,.05,w,.013,.013,0x906c48);
    if(!front&&w>4)part(0,height-.337,.065,w,.221,.051,0x7b6955,'acoustic');
  }else{
    part(0,top-.026,.053,w,.048,.023,colour,'walnut');
    if(!front)part(0,top-.919,.051,w,.006,.012,0x9a7955);
    part(0,height-.123,.063,w,.164,.046,0x837b6c);
  }
  part(0,.067,.064,w,.134,.049,graphite,'metal');
  part(0,.132,.068,w,.009,.051,aluminium,'brushed');
}

export function exitHead(parent,b,p,n,h){
  const part=joinery(b,p,n,h);
  part(0,0,.103,.45,.185,.094,0x343b37);
  part(0,.001,.153,.418,.154,.012,0x0a493a);
  sign(parent,add(p,n,.163),n,h,.389,.128,(c,w,t)=>{
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#b2f9ce';
    c.font='700 '+t*.71+'px Arial, sans-serif';c.fillText('EXIT 出口',w/2,t*.53,w*.98);
  },3.05);
}

export function doorway(parent,b,plan,door,dark,h=plan.maxTier){
  const {height}=plan,e=plan.extension||plan.venue;
  const {w,at,face}=door,n=face.map(x=>-x);
  const part=joinery(b,at,n,h);
  const lintel=height-h;
  part(0,(lintel+2.26)*.5,-.039,w,lintel-2.26,.174,e.modern?graphite:0xf4e6cf,'plaster');
  part(0,1.144,-.025,w,2.29,.092,0x413b34);
  part(0,2.292,.016,w+.07,.077,.151,aluminium,'brushed');
  for(const side of [-1,1])part(side*w/2,1.138,.028,.041,2.283,.135,aluminium,'brushed');
  // The plan records left and right from the corridor. Seen inside the
  // room the left-hand leaf is the other one.
  const split=door.leftLeaf===undefined?(w>1.31?w*.5:w):w*(1-door.leftLeaf);
  const paired=split>.01&&split<w-.01;
  for(const s of paired?[-1,1]:[0]){
    const leaf=s<0?split:s>0?w-split:w;
    const c=s*(w-leaf)*.5,r=s||(door.leftLeaf===1?1:-1);
    part(c,1.131,.033,leaf-.025,2.248,.052,e.doorPaint??(dark?0x444843:e.modern?0xb8b8b4:0xf3ede0));
    part(c,.089,.061,leaf-.051,.139,.012,aluminium,'brushed');
    part(c,2.189,.114,.323,.071,.107,aluminium,'metal');
    const slot=c-r*(paired?Math.min(.141,leaf*.144):.14);
    if(!e.hall&&leaf>.439){
      part(slot,1.182,.068,.194,1.521,.021,0x776249,'metal');
      part(slot,1.182,.082,.163,1.47,.011,0xbda98d,'frost');
    }
    if(e.lower)part(c,.998,.074,leaf-.037,.087,.029,0x3e302b,'metal');
    for(let i=0;i<3;i++)part(c+r*(leaf*.5-.03),.231+i*.881,.083,.024,.111,.042,silver,'metal');
    if(e.tiered||dark||e.lower||!paired){
      const u=c-r*(leaf*.5-.094);
      part(u,1.076,.083,.059,.346,.028,aluminium,'brushed');
      part(u,1.076,.13,.021,.262,.034,0xcac6bd,'metal');
      for(const dy of [-.117,.117])part(u,1.076+dy,.108,.022,.028,.086,aluminium,'metal');
    }else{
      part(c,1.031,.072,leaf-.052,.225,.023,0xb0b1ab,'brushed');
      part(c,1.021,.091,leaf-.061,.051,.032,silver,'metal');
    }
  }
  if(!e.tiered){
    if(!e.estimated&&!e.approachOnly)exitHead(parent,b,at,n,h+2.514);
    return;
  }
  // The 2011 plan shows two pairs on each side of the hall. The
  // first pair stays behind you and the inner pair is standing open.
  const depth=e.vestibule,side=Math.sign(at[0]);
  part(side*.888,1.284,depth/2,.126,2.568,depth,0xf5d4a4,'walnut');
  part(0,2.348,depth,w+.247,.154,.117,graphite);
  part(0,2.534,depth/2,1.774,.094,depth,0xf5ebda);
  part(0,2.479,depth/2,.311,.023,.429,0xffebc7,'lamp');
  for(const s of [-1,1]){
    part(s*w/2,1.136,depth,.066,2.272,.153,aluminium,'brushed');
    part(s*.723,1.129,depth-.367,.056,2.244,.721,0xe5cbab,'walnut');
    part(s*.687,1.16,depth-.519,.026,1.449,.18,0x7d6955,'frost');
    part(s*.68,1.039,depth-.421,.049,.158,.559,aluminium,'brushed');
  }
  exitHead(parent,b,add(at,n,depth),n,h+2.471);
}

function floor(b,plan){
  const {extension:e,rows,pitch}=plan;
  if(!e.tiered){
    b.plate(e.outline,0,e.finish.floor,'vinyl');
    return;
  }
  for(const band of theatreTiers(plan)){
    const {outline:q,tier:y}=band;
    b.plate(q,y,0x797675,'plaster');
    for(const [i,j] of [[0,3],[1,2]])b.strip(q[i],q[j],y+.075,.144,.158,0x554941,'metal');
  }
  for(const row of rows.slice(1)){
    const z=row.z-pitch/2,y=row.tier;
    const [lo,hi]=theatreSpan(e.outline,z);
    b.box([(lo+hi)/2,z+.018],y-plan.rise/2,hi-lo,plan.rise,.044,0x46423d,'fabric');
    b.box([(lo+hi)/2,z+.019],y-.002,hi-lo,.016,.057,0x42403f,'metal');
    for(const x of row.steps){
      b.box([x,z+.012],y-.009,.934,.031,.048,0xc2b9a7,'metal');
      for(const s of [-1,1]){
        b.box([x+s*.391,z-.008],y-.09,.083,.046,.017,0x3a3029);
        b.box([x+s*.391,z-.018],y-.089,.06,.019,.007,0xffd79a,'lamp');
      }
    }
  }
}

export function vent(b,x,y,z){
  b.box([x,z],y,.547,.062,.557,0x777570,'metal');
  for(let k=0;k<4;k++){
    const span=.495-.106*k;
    b.box([x,z],y-.033-.011*k,span,.013,span,0xe2e1da);
    b.box([x,z],y-.041-.011*k,span-.079,.01,span-.079,0x7c7b72);
  }
}

function ceiling(b,plan){
  const {extension:e,height:h,d}=plan;
  b.plate(e.outline,h,0x29292a);
  const band=(z,margin)=>{
    const a=theatreSpan(e.outline,z-margin);
    const b=theatreSpan(e.outline,z+margin);
    return [Math.max(a[0],b[0]),Math.min(a[1],b[1])];
  };
  if(e.tiered){
    // Each bay has two rows of downlights. The deep black cross reveals
    // and the two breaks over the aisles read from the stage in LE1.
    const pitch=d/9;
    for(let i=0;i<9;i++){
      const z=(i+.5)*pitch;
      const [lo,hi]=band(z,pitch/2-.013);
      const left=Math.max(lo,-3.375),right=Math.min(3.375,hi);
      b.box([(lo+hi)/2,z],h-.124,hi-lo,.088,pitch-.002,0x201f20);
      for(const [a,u,centre] of [[lo,left-.085,false],[left+.085,right-.085,true],[right+.085,hi,false]]){
        const width=u-a;
        if(width<.5)continue;
        b.box([(a+u)/2,z],h-.149,width,.136,pitch-.192,0xf2eddf);
        const lamps=centre?5:Math.max(1,Math.round(width/1.243));
        for(let j=0;j<lamps;j++){
          const x=a+width*(j+.5)/lamps;
          for(const side of [-1,1]){
            const p=[x,z+side*pitch*.224];
            if(Math.abs(p[1]-e.projector)<.26&&Math.abs(x)<2.97)continue;
            b.post(p,h-.219,.021,.214,0xd2cab7);
            b.post(p,h-.231,.009,.181,0x928e84);
            b.post(p,h-.237,.009,.164,0xfffaea,'lamp');
          }
        }
        if(!centre&&width>1.48&&i%2===1)vent(b,(a+u)/2,h-.231,z);
      }
    }
    return;
  }
  // Clip each baffle and fitting to the actual room span. LE9 narrows
  // towards the rear and finishes in a lowered, light-coloured soffit.
  const {end,rows,at}=ceilingGrid(plan);
  // The blades hang inside a black border. The light strips continue
  // past the blade ends into the gaps on each side.
  for(let i=0;i<rows;i++){
    const z=at(i);
    const [lo,hi]=band(z,.094),centre=(lo+hi)/2;
    if(hi-lo<1.4)continue;
    if(i%7===4){
      b.box([centre,z],h-.279,hi-lo-.717,.105,.161,0x464749);
      b.box([centre,z],h-.341,hi-lo-.767,.038,.117,0xfffcf0,'lamp');
      for(const x of [lo+.208,hi-.208]){
        b.post([x,z],h-.165,.194,.122,graphite);
        b.post([x,z],h-.264,.017,.092,0xffefc9,'lamp');
      }
    }else{
      b.box([centre,z],h-.263,hi-lo-1.317,.182,.03,0x858787);
      b.box([centre,z],h-.348,hi-lo-1.311,.017,.037,0xb8b9b6);
    }
  }
  for(const z of [d*.27,d*.7]){
    const [lo,hi]=band(z,.315);
    if(hi-lo>3.54)for(const x of [lo+1.34,hi-1.34])vent(b,x,h-.391,z);
  }
  if(e.finish.soffit){
    const rearDrop=e.finish.soffit;
    const z=(d+end)/2,[lo,hi]=band(z,(d-end)/2-.011);
    b.box([(lo+hi)/2,z],h-rearDrop/2,hi-lo,rearDrop,d-end,0xe2dfd5,'plaster');
  }
}

// The photos show a second dark bay near the front of LE6–8. Only
// the rear opening is mapped. Keep this leaf closed within the lining.
function frontBay(b,{extension:e,height},side){
  const z=1.147;
  const x=theatreSpan(e.outline,z)[side<0?0:1];
  const part=joinery(b,[x,z],[-side,0]);
  part(0,height/2,.077,2.116,height,.046,0x322f2c);
  part(side*1.036,height/2,.143,.075,height,.152,0x3f3c37);
  part(0,1.151,.111,1.233,2.302,.023,0x191a19,'metal');
  part(0,1.132,.134,1.129,2.264,.036,0x393b37);
  part(-side*.268,1.286,.155,.172,1.316,.013,0x6c7373,'frost');
  part(side*.459,1.062,.18,.024,.286,.076,aluminium,'brushed');
  part(-side*.291,2.21,.17,.342,.072,.077,graphite,'metal');
  part(0,.062,.155,1.123,.124,.012,0x797973,'metal');
  // The photos show a lit panel here. No surveyed exit or route.
  part(0,2.537,.129,.453,.185,.08,graphite,'metal');
  part(0,2.537,.172,.402,.139,.009,0xffffff,'lamp');
}

export function theatreRoom(b,plan,item){
  const {extension:e}=plan;
  floor(b,plan);
  edges(e.outline,(a,end,length,dir,i)=>{
    const door=e.doors.find(d=>d.edge===i);
    if(!door)return panel(b,a,end,plan);
    panel(b,a,add(a,dir,dist(a,door.at)-door.w*.5),plan);
    panel(b,add(a,dir,dist(a,door.at)+door.w*.5),end,plan);
    doorway(b.parent,b,plan,door,!e.tiered);
  });
  if(e.finish?.frontBay)frontBay(b,plan,e.finish.frontBay);
  ceiling(b,plan);
}

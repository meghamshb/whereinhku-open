import {landing,firstEdge,padEnd,riserRun,rampEnd,rampHeight,stairHalf,tangSeatLine} from './tangCourt.js';

// TELI MC_TCN_01 shows three exposed risers. The right-hand end of the
// landing runs directly into the ramp, inside a white return rail.
function steps(b){
  const stone=0xc6b8a5;
  for(let i=0;i<3;i++){
    const z=firstEdge-i*riserRun,y=landing*(i+1)/3;
    const depth=i===2?padEnd:riserRun;
    b.box([0,z-depth/2],(y-.055)/2,2*stairHalf,y+.055,depth,stone,'plaster');
    b.box([0,z-.029],y-.021,2*stairHalf+.016,.043,.079,0xd3c7b3);
    b.box([0,z+.001],y-.049,2*stairHalf,.011,.005,0x807366);
    for(const x of [-1.195,-.403,.406,1.202])
      b.box([x,z-depth/2],y+.001,.004,.002,depth,0x958977);
  }
  const span=rampEnd-stairHalf,yaw=-Math.atan(landing/span),len=Math.hypot(span,landing);
  const center=[(stairHalf+rampEnd)/2,padEnd/2+.114];
  b.box(center,landing/2-.122,len,.244,padEnd-.222,0x756e63,'plaster',[0,1],yaw);
  // Narrow transverse ribs stop short of the two smooth edge bands.
  for(let i=0;i<87;i++){
    const x=stairHalf+span*(i+.5)/87;
    b.box([x,center[1]],rampHeight(x)+.002,.011,.005,1.204,0x514e45,'solid',[0,1],yaw);
  }
  const rail=0xe6e2d7,z=padEnd+.01;
  const end=rampEnd-.142,start=stairHalf+.015;
  for(const [x,height] of [[start,.782],[(start+end)/2,.913],[end,.782]]){
    const y=rampHeight(x);
    b.post([x,z],y+.012,.04,.099,0x8f8876,'metal');
    b.post([x,z],y+height/2,.041+height,.045,rail,'metal');
  }
  for(const [sg,x] of [[1,start],[-1,end]]){
    let prev=[x,rampHeight(x)+.782,z];
    for(let k=1;k<=8;k++){
      const angle=Math.PI*k/16,u=x+sg*.133*(1-Math.cos(angle));
      const pt=[u,rampHeight(u)+.782+.133*Math.sin(angle),z];
      b.pipe(prev,pt,.048,rail,'metal');prev=pt;
    }
  }
  for(const [y,offset] of [[.915,.133],[.382,0]]){
    const a=start+offset,c=end-offset;
    b.pipe([a,rampHeight(a)+y,z],[c,rampHeight(c)+y,z],.046,rail,'metal');
  }
}

// Continuous brown mosaic seat on a curved planter. Carry the tile grid
// along the edge, through the bulge at the tree, without stretched wedges.
function bench(b){
  const cross=[[.535,-.069],[.535,.892],[.385,.892],[.385,.439],
    [0,.439],[0,.291],[.385,.291],[.385,-.069]];
  const data=b.group('tangSeat');
  const xs=[-8.27,-5.64,-3.81,-2.16,...Array.from({length:31},(_,i)=>(i/15-1)*1.51),2.12,3.39,4.52];
  let run=0;
  for(let k=1;k<xs.length;k++){
    const a=xs[k-1],c=xs[k],z=tangSeatLine(a),v=tangSeatLine(c);
    const span=Math.hypot(c-a,v-z);
    let across=0;
    for(let j=0;j+1<cross.length;j++){
      const [s,y]=cross[j],[t,h]=cross[j+1],base=data.v.length/3;
      const side=Math.hypot(t-s,h-y),tone=j===5?.36:j===6?.56:j===2?.79:1;
      const normal=[-(v-z)*(h-y),(c-a)*(s-t),(c-a)*(h-y)];
      const length=Math.hypot(...normal);
      for(const p of [[a,y,z+s,run,across],[c,y,v+s,run+span,across],
                       [c,h,v+t,run+span,across+side],[a,h,z+t,run,across+side]]){
        data.v.push(...p.slice(0,3));data.n.push(...normal.map(m=>m/length));
        data.uv.push(p[3]/.96,p[4]/.96);data.c.push(tone,tone,tone);
      }
      data.i.push(base,base+1,base+2,base,base+2,base+3);
      across+=side;
    }
    run+=span;
  }
  for(const x of [-8.22,-6.51,-4.77,-3.06,-1.353,0,1.353,2.96,4.466]){
    b.box([x,tangSeatLine(x)+.244],.14,.102,.315,.344,0xb8a89b,'tangSeat');
  }
  for(const s of [-8.27,4.52]){
    b.box([s,6.224],.365,.016,.148,.389,0xffffff,'tangSeat');
    b.box([s,6.492],.415,.015,.95,.15,0xffffff,'tangSeat');
  }
}

export function tangPaving(b){
  // End the court at the measured break in grade. Do not bridge the
  // gap to Swire, or extend the pad out across the service drive below.
  const court=[[-9.84,-2.006],[9.62,-2.006],[9.62,5.892],[4.52,6.31],[4.52,6.51],
    [-8.27,6.51],[-8.27,5.93],[-9.84,5.68]];
  b.plate(court,0,0xffffff,'tangBrick');
  // The slab has visible edges at the ends where paving meets the lane.
  for(let j=0;j<court.length;j++)
    b.strip(court[j],court[(j+1)%court.length],-.138,.274,.021,0x9e6753);
  steps(b);
  bench(b);
  // Drain across the court beyond the foot of the rail.
  b.box([6.448,2.369],.005,.141,.012,6.936,0x4d463b);
  for(let i=0;i<126;i++)b.box([6.448,-1.053+i*.055],.012,.13,.009,.019,0x84796d,'metal');
}

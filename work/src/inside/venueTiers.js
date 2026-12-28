import {edges} from './batch.js';

// Intersect each bay with a half-plane. Breaks at the actual jambs,
// corners and side corridor keep the stair edge continuous at the wall.
export function clip(ring,side){
  const out=[];
  let a=ring.at(-1);
  if(!a)return out;
  let left=side(...a);
  for(const p of ring){
    const right=side(...p);
    if(left*right<0){
      const t=left/(left-right);
      out.push([a[0]+t*(p[0]-a[0]),a[1]+t*(p[1]-a[1])]);
    }
    if(right>=0)out.push(p);
    left=right;a=p;
  }
  return out;
}

export function terraceBands({venue:v,w}){
  if(v.bands)return v.bands;
  const {outline,levels,sidePassage,curve}=v;
  if(levels.length===1)return [{ring:outline,y:0,edges:[]}];
  const xs=new Set(outline.map(p=>p[0]));
  if(sidePassage)for(const s of [-1,1])xs.add(sidePassage.x*s);
  // A chord of this length deviates from the fitted fan by < 1.6 mm.
  if(curve)for(let i=1;i<w/.56;i++)xs.add(i*.56-w/2);
  const cuts=[...xs].sort((a,b)=>a-b),bands=[];
  for(let j=1;j<cuts.length;j++){
    const a=cuts[j-1],b=cuts[j];
    if(b-a<.00001)continue;
    const bay=clip(clip(outline,x=>x-a),x=>b-x);
    if(sidePassage&&Math.abs((a+b)/2)>sidePassage.x){
      bands.push({ring:bay,y:sidePassage.y,edges:[]});
      continue;
    }
    const depth=(x,z)=>z+curve*((a+b)*x-a*b);
    for(const [i,{y,start}] of levels.entries()){
      let ring=i?clip(bay,(x,z)=>depth(x,z)-start):bay;
      if(i+1<levels.length)ring=clip(ring,(x,z)=>levels[i+1].start-depth(x,z));
      if(ring.length<3)continue;
      const risers=[];
      if(i)edges(ring,(p,q)=>{
        if(Math.abs(depth(...p)-start)<1e-6&&Math.abs(depth(...q)-start)<1e-6)
          risers.push([p,q,y-levels[i-1].y]);
      });
      bands.push({ring,y,edges:risers});
    }
  }
  return bands;
}

export function venueTiers(b,plan){
  const {venue:v}=plan;
  for(const {ring,y,edges} of terraceBands(plan)){
    const finish=v.floor||(v.fixed||v.swivel?[0xc9b797,'vinyl']:[0xffffff,'tile']);
    b.plate(ring,y,...finish);
    for(const [a,c,h] of edges){
      if(v.auditorium){
        b.strip(a,c,y-h/2,h,.022,0x434143);
        // The luminous noses cross the aisles only. Clip them to the
        // actual curved tread, including the gaps at both side entrances.
        for(const x of plan.rows[0].steps){
          const lo=Math.max(Math.min(a[0],c[0]),x-.414),hi=Math.min(Math.max(a[0],c[0]),x+.414);
          if(hi-lo<.001)continue;
          const at=u=>[u,a[1]+(c[1]-a[1])*(u-a[0])/(c[0]-a[0])];
          b.strip(at(lo),at(hi),y-.013,.029,.041,0xfff2d3,'lamp');
        }
        continue;
      }
      b.strip(a,c,y-h*.5,h,.022,0x856b50,'walnut');
      b.strip(a,c,y-.013,.025,.036,0xbab3a5,'metal');
      b.strip(a,c,y+.002,.006,.039,v.hall||v.green?0xffd02e:0xffecab);
    }
  }
}

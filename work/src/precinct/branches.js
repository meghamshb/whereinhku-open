import * as T from 'three';

const up=new T.Vector3(0,1,0);
// Limbs keep a series of their own, so other planting stays where it was.
const series=i=>()=>((i=Math.imul(i,1664525)+1013904223>>>0)/4294967296);
const xyz=([e,n,h])=>new T.Vector3(e,h,-n);

export function branches(stems){
  const rand=series(4021+stems.length);
  const sections=[],grown=[],trees=[];
  function reach(start,end,width){
    sections.push([start,end,width]);
  }
  for(const [o,ends] of stems){
    const base=xyz(o),points=ends.map(xyz);
    const height=Math.max(...points.map(p=>p.y))-base.y;
    const middle=points.reduce((a,p)=>a.add(p),new T.Vector3()).divideScalar(points.length);
    const fork=base.clone().lerp(middle,.18);
    fork.y=base.y+Math.min(6,height*.284);
    const ground=base.clone().addScaledVector(up,-.75);
    const root=base.clone().addScaledVector(up,1.21);
    const r=.074+.0082*height;
    // The trunk runs on through the crown and gives off one limb after another.
    // A limb joins the nearest wood that already heads its way, so few of them
    // share a point, and each stretch is as thick as all it carries.
    const wood=[{p:root,from:-1},{p:fork,from:0}],lead=fork.clone().lerp(middle,.62);
    lead.x+=(rand()-.5)*.9;lead.z+=(rand()-.5)*.9;
    for(let i=1;i<=3;i++){const p=fork.clone().lerp(lead,i/3);p.x+=(rand()-.5)*.35;p.z+=(rand()-.5)*.35;wood.push({p,from:wood.length-1})}
    const tips=[];
    for(const end of [...points].sort((a,b)=>a.distanceTo(fork)-b.distanceTo(fork))){
      let at=1,cost=1e9;
      wood.forEach((w,i)=>{
        if(!i)return;
        const to=end.clone().sub(w.p),d=to.length(),along=w.p.clone().sub(wood[w.from].p).normalize();
        const c=d*(1+.7*(1-along.dot(to)/(d||1)))+.3*w.p.distanceTo(fork)+Math.max(0,w.p.y-end.y)*2;
        if(c<cost){cost=c;at=i}
      });
      // Three stretches that leave with the parent and turn to the light.
      const start=wood[at].p,span=start.distanceTo(end),along=start.clone().sub(wood[wood[at].from].p).normalize();
      const turn=start.clone().addScaledVector(along,span*.34),rise=end.clone().lerp(start,.3);rise.y-=span*.05;
      let last=at;
      for(const t of [.33,.67,1]){
        const u=1-t,p=start.clone().multiplyScalar(u*u*u).addScaledVector(turn,3*u*u*t).addScaledVector(rise,3*u*t*t).addScaledVector(end,t*t*t);
        if(t<1){p.x+=(rand()-.5)*span*.09;p.y+=(rand()-.5)*span*.05;p.z+=(rand()-.5)*span*.09}
        wood.push({p,from:last});last=wood.length-1;
      }
      tips.push(last);
    }
    const load=wood.map(()=>0);
    for(const tip of tips)for(let i=tip;i>=0;i=wood[i].from)load[i]++;
    reach(ground,root,r*1.23);trees.push({wood,load,r,tips:tips.length});
    for(let i=1;i<wood.length;i++)if(load[i])grown.push({p:wood[i].p,from:-1,path:0});
    for(let i=1;i<wood.length;i++)if(load[i])reach(wood[wood[i].from].p,wood[i].p,r*Math.max(.17,Math.sqrt(load[i]/tips.length)*.98));
  }
  return {sections,grown,trees,rand};
}

// Store only the original leaf and parent indices. The live scene still
// constructs each branch with the same bark, taper and lighting.
export function twigLinks(grown,leaf){
  // Every tuft of leaves hangs on a twig that runs back to a limb, or to the
  // next tuft on the way there.
  const near=p=>{let d=1e9;for(const g of grown)d=Math.min(d,g.p.distanceToSquared(p));return d};
  const tufts=leaf.map(xyz).map((p,i)=>({p,i,d:near(p)})).filter(x=>x.d<196).sort((a,b)=>a.d-b.d);
  const links=[];
  for(const {p,i:tip} of tufts){
    let at=-1,cost=11;
    for(let i=0;i<grown.length;i++){
      const g=grown[i],dy=g.p.y-p.y;if(Math.abs(dy)>5)continue;
      const c=g.p.distanceTo(p)+.22*g.path+Math.max(0,dy)*.7;
      if(c<cost){cost=c;at=i}
    }
    if(at<0)continue;
    links.push(tip,at);
    grown.push({p,path:grown[at].path+grown[at].p.distanceTo(p)});
  }
  return links;
}

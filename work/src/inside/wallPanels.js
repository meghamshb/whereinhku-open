import {add,dist,edges,inRing} from './batch.js';

// Split at each jamb so a lining never extends across an opening.
// Return the same inward normals and spans to the renderer and the walk.
export function wallPanels(v){
  const panels=[];
  edges(v.outline,(a,end,length,dir,edge)=>{
    const openings=v.approachOnly?[]:v.doors.filter(d=>d.edge===edge).sort((s,t)=>dist(a,s.at)-dist(a,t.at));
    let start=0;
    function fill(stop){
      const w=stop-start;
      if(w<.01)return;
      const p=add(a,dir,start+.5*w);
      let n=[-dir[1],dir[0]];
      if(!inRing(add(p,n,.005),v.outline))n=[dir[1],-dir[0]];
      panels.push({p,n,w,edge});
    }
    for(const door of openings){
      const centre=dist(a,door.at);
      fill(centre-door.w/2);
      panels.push({door});
      start=centre+door.w/2;
    }
    fill(length);
  });
  return panels;
}

export function podiumPanels(v,item){
  const k=item.code.slice(4),a=item.appearance;
  // Window sides identified in event photographs. With only an inventory,
  // prefer the longer side uninterrupted by doors.
  let windowSide={'1.21':1,'2.37':-1,'2.42':1,'2.47':-1,'2.48':-1,'3.04':1}[k];
  if(!windowSide){
    let balance=0;
    edges(v.outline,(p,q,length,dir,j)=>{
      if(Math.abs(dir[1])>.8&&!v.doors.some(d=>d.edge===j))balance+=dir[1]*length;
    });
    windowSide=balance>0?-1:1;
  }
  const panels=wallPanels(v);
  for(const panel of panels){
    if(panel.door)continue;
    const {p,n,w}=panel;
    if(n[1]>.985&&p[1]<.01){panel.front=true;continue}
    if(n[0]*windowSide>.78&&w>1.3&&(a.curtain||a.blinds)){
      panel.window=true;
      panel.depth=.196; // Outer edge of the curtain piers.
    }else if(v.cpdTheatre&&w>.52){
      panel.wood=k==='3.04'||k==='3.28'||k==='3.29'||n[1]<-.9;
      panel.glassboard=k==='1.21'&&n[0]<-.9&&w>4;
      panel.depth=panel.glassboard?.154:panel.wood&&w>3*1.128?.145:.11;
    }else if(v.cpdTheatre)panel.depth=.11;
  }
  return panels;
}

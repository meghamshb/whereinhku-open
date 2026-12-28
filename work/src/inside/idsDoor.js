import {add,along} from './batch.js';

// Keep both faces of the entrance on the same centreline. The cutaway
// has a furnished space beyond the glass. The isolated room has no
// corridor behind it, so the inside panes have a darker finish.
export function idsLeaves(b,at,n,w,cutaway){
  const part=(x,y,z,width,h,d,col,key)=>
    b.box(add(along(at,n,x),n,z),y,width,h,d,col,key,n);
  const edge=w*.5-.041;
  const glass=cutaway?'idsPane':'glass';
  if(cutaway){
    const mat=b.material(glass);
    mat.transparent=true;mat.opacity=.136;mat.roughness=.178;
    mat.depthWrite=false;mat.forceSinglePass=true;
  }
  const frame=0x946543,timber=0xc88760;
  part(0,2.274,.049,w+.077,.088,.192,frame,'walnut');
  part(0,1.113,.058,.011,2.227,.068,0x554439);
  for(const s of [-1,1]){
    const centre=s*w*.153;
    part(s*(w*.5-.002),1.12,.049,.083,2.24,.192,frame,'walnut');
    // Full-height stiles flank the unusually narrow vision panels.
    const lo=.153*w-.078,hi=.153*w+.078;
    part(s*(lo+.005)/2,1.119,.084,lo-.005,2.212,.063,timber,'walnut');
    part(s*(edge+hi)/2,1.119,.084,edge-hi,2.212,.063,timber,'walnut');
    part(centre,.279,.084,.157,.532,.063,timber,'walnut');
    part(centre,2.076,.084,.157,.298,.063,timber,'walnut');
    for(const dx of [-.075,.075])part(centre+dx,1.236,.088,.009,1.406,.067,0x60473b);
    for(const y of [.549,1.923])part(centre,y,.088,.146,.009,.067,0x60473b);
    part(centre,1.236,.084,.144,1.371,.007,cutaway?0xb9cac2:0x7a867f,glass);
    for(const y of [.09,.67,1.49,2.063])part(.485*w*s,y,.15,.033,.11,.031,0x948979,'metal');
    if(cutaway){
      for(const y of [.96,1.278])part(.059*s,y,.155,.027,.035,.069,0x53534b,'metal');
      b.post(add(along(at,n,.059*s),n,.188),1.119,.351,.026,0x43453e,'metal');
    }else part(s*.063,1.056,.133,.045,.046,.041,0x837872,'metal');
  }
}

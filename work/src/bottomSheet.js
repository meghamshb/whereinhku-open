import {icon} from './ui.js';

// On a phone the place card rests on the bottom edge. Its handle drags, or
// steps between the resting and full heights from a tap or the keyboard.
export function bottomSheet(panel,changed){
  const grip=document.createElement('button');
  grip.className='grip';grip.innerHTML=icon('chevron-up');
  let from=null,moved=false;
  function size(px){
    if(px==null)panel.style.removeProperty('--sheet');
    else panel.style.setProperty('--sheet',Math.round(px)+'px');
    const full=px!=null&&px>innerHeight*.55;
    grip.setAttribute('aria-expanded',String(full));
    grip.setAttribute('aria-label',full?'Show less':'Show more');
    changed();
  }
  const most=()=>innerHeight-180;
  grip.onpointerdown=e=>{
    from={y:e.clientY,height:panel.offsetHeight};moved=false;
    grip.setPointerCapture(e.pointerId);
  };
  grip.onpointermove=e=>{
    if(!from)return;
    const dy=from.y-e.clientY;
    if(!moved&&Math.abs(dy)<5)return;
    moved=true;
    size(Math.max(118,Math.min(most(),from.height+dy)));
  };
  grip.onpointerup=grip.onpointercancel=()=>{from=null};
  grip.onclick=()=>{
    if(moved){moved=false;return}
    size(grip.getAttribute('aria-expanded')==='true'?null:most());
  };
  // Every card rebuilds the panel, so put the handle back each time.
  const place=()=>{if(panel.firstChild!==grip&&panel.childElementCount)panel.prepend(grip)};
  new MutationObserver(place).observe(panel,{childList:true});
  size(null);
  return {place,reset:()=>size(null)};
}

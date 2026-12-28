import symbols from './symbols.js';
import {pinList,places,approachOf} from './places.js';
import {aerialView} from './aerial.js';
import {glyph,tile} from './glyphs.js';
export const $=id=>document.getElementById(id);
// Match the bottom sheet breakpoint even on a short landscape phone.
export const portraitSheet=()=>innerWidth<=760&&(innerHeight>555||innerWidth<=innerHeight);
export const icon=name=>'<svg class="ico" aria-hidden="true" focusable="false"><use href="#i-'+name+'"/></svg>';
export const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
export function setupIcons(){
  document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+symbols+'</defs></svg>');
  for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon);
}
export function action(parent,title,fn,props={}){
  const button=document.createElement('button');
  button.innerHTML=title;
  Object.assign(button,props);button.onclick=fn;
  parent.append(button);return button;
}
let timer;
export function toast(message){
  clearTimeout(timer);
  $('notice').textContent=message;
  timer=setTimeout(()=>{$('notice').textContent=''},3300);
}
// Compact panels swap sides on rotation. Fit the name in the free span
// at its own height, keeping the stem fixed on the projected building.
function pinCenter({x,y},width,panels){
  let l=8,r=innerWidth-8;
  if(y<65||y>innerHeight-10)return NaN;
  for(const box of panels){
    if(y+10<=box.top||y-65>=box.bottom)continue;
    if(x<box.left)r=Math.min(r,box.left-8);
    else if(x>box.right)l=Math.max(l,box.right+8);
    else return NaN;
  }
  if(r-l<width||x<l+12||x>r-12)return NaN;
  return Math.min(r-width/2,Math.max(l+width/2,x));
}
export function overlays(world,select,walker,levels,focusDetails){
  const pins=new Map();
  // Named on the map before anything else. Smaller buildings fill in closer.
  const major=new Set(['MB','LIB','CWLC','MW','KK','KB','LE','CPD','CCT','CRT','CJT']);
  const pinById=new Map(pinList.map(b=>[b.id,b]));
  for(const b of pinList){
    const button=action($('labels'),'<span class="tag">'+tile(glyph(b))+esc(b.name)+'<b hidden></b></span>',async event=>{
      await select(b);
      if(event.detail===0)focusDetails();
    },{className:'marker',hidden:true});
    button.setAttribute('aria-label',b.id+' · '+b.name);
    pins.set(b.id,button);
  }
  // Measure once with the same type as the map, never in the camera loop.
  // A character count can clip long names behind the search panel.
  const widths=new Map();
  const measure=document.createElement('canvas').getContext('2d');
  function sizeLabels(){
    measure.font='640 13px -apple-system, inter, Helvetica, Arial, sans-serif';
    for(const b of pinList)widths.set(b.id,Math.ceil(measure.measureText(b.name).width)+50);
    world.invalidate();
  }
  document.fonts.load('640 13px -apple-system, inter').then(sizeLabels,sizeLabels);
  const aerial=matchMedia('(pointer:coarse)').matches?null:aerialView(world,walker,levels);
  return (selected)=>{
    aerial?.();
    // Building pins and orbit controls are hidden for the entire walk.
    // Avoid projecting, sorting and measuring them on every moving frame.
    if(walker.going)return;
    const selectedPin=selected&&approachOf(selected),ctl=world.controls;
    const place=selectedPin?.food&&!selectedPin.modelled&&selectedPin.id!=='UCR'?places[selectedPin.host]:selectedPin;
    // A room's approach is a copy of its building. Match the pin by its id.
    const b=place&&pinById.get(place.id);
    $('compass').firstChild.style.transform='rotate('+ctl.getAzimuthalAngle()+'rad)';
    const compact=innerWidth<=760||innerHeight<=555;
    const atDoor=world.mode==='orbit'&&ctl.getDistance()<16;
    // An open Food or Places list decides which pins the map shows.
    const found=world.found;
    const labels=(found?pinList.filter(item=>item===b||found.has(item.id)):[...pinList])
      .sort((a,c)=>(c===b)-(a===b)||major.has(c.id)-major.has(a.id));
    if(found)for(const [id,button] of pins)if(!found.has(id)&&id!==b?.id)button.hidden=true;
    const limit=compact?4:found?14:ctl.getDistance()>230?7:9;
    // The desktop sidebar runs the full height of the window.
    const column=compact?null:$('left').getBoundingClientRect(),sidebar=column?.right||0;
    const taken=[];
    const covered=!$('detail').hidden||!$('finder').hidden||!!found;
    const panels=compact?['view','right','detail','finder','sheet',...(covered?[]:['left'])]
      .map(id=>$(id).getBoundingClientRect()).filter(box=>box.width&&box.height):null;
    for(const item of labels){
      const btn=pins.get(item.id);
      btn.classList.toggle('current',item===b);
      const count=found?.get(item.id)||0,badge=btn.querySelector('b');
      if(badge.textContent!==String(count||'')){badge.textContent=count||'';badge.hidden=!count}
      const p=world.project(item.xyz);
      const width=(widths.get(item.id)??Math.ceil(item.name.length*7.3+50))+(count?26:0);
      const x=compact?pinCenter(p,width,panels):p.x;
      const left=x-width/2,right=x+width/2,top=p.y-57;
      const clear=compact?Number.isFinite(x):
        left>8&&right<innerWidth-8&&top>87&&p.y<innerHeight-75&&
        !(p.y>innerHeight-330&&right>innerWidth-82)&&
        !(p.y>innerHeight-195&&left<sidebar+172)&&
        !(left<sidebar+8&&p.y<column.bottom+44)&&!(covered&&left<sidebar+8);
      const ok=clear&&(item.id!=='mbFront'||item===b)&&!atDoor&&world.ready&&item.zone===world.zone&&p.z>-1&&p.z<1&&
        !taken.some(k=>top<k.y+18&&p.y+18>k.top&&left<k.right+16&&right+16>k.left)&&
        taken.length<limit&&(item===b||!!found||!world.occluded(item));
      btn.hidden=!ok;
      if(!ok)continue;
      btn.style.left=Math.round(x)+'px';btn.style.top=Math.round(p.y)+'px';
      btn.style.setProperty('--tip',(Math.round(p.x)-Math.round(x))+'px');
      taken.push({left,right,top,y:p.y});
    }
  };
}

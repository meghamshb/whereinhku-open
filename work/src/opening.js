import {placeOf,titleFor,floorName} from './places.js';
import {$} from './ui.js';

// The directory and the inline first frame work without a media decoder.
// Start only one orientation once the directory is ready. Playback never gates the map.
let stopBackground;
async function startBackground(){
  const frame=$('openingFrame'),film=frame.querySelector('video');
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  if(still.matches||document.hidden||navigator.connection?.saveData||!film.canPlayType('video/mp4'))return;
  const portrait=matchMedia(frame.querySelector('source').media);
  const events=new AbortController(),options={signal:events.signal};
  function release(){
    if(events.signal.aborted)return;
    events.abort();
    film.pause();
    film.removeAttribute('src');
    film.load();
    film.remove();
    stopBackground=null;
  }
  stopBackground=release;
  // Never start a second download on rotation or resume decoding offscreen.
  still.addEventListener('change',release,options);
  portrait.addEventListener('change',release,options);
  document.addEventListener('visibilitychange',release,options);
  film.addEventListener('error',release,options);
  film.addEventListener('playing',()=>film.classList.add('playing'),options);
  film.addEventListener('ended',()=>{
    film.classList.remove('playing');
    setTimeout(release,250);
  },options);
  film.muted=true;
  film.src=portrait.matches?film.dataset.portrait:film.dataset.wide;
  await film.play();
}

export function releaseOpening(){
  stopBackground?.();
  $('openingFrame')?.remove();
}

// One source of truth for the visible percentage, wayfinding dot and accessible meter.
// This is the viewer's preparation progress, independent of download speed or playback.
export function openingProgress(){
  const status=$('openingStatus'),meter=status.querySelector('progress');
  const percent=status.querySelector('.loadPercent');
  let last=-1;
  return value=>{
    const next=Math.min(value<1?99:100,Math.round(value*100));
    if(next<=last)return;
    last=next;
    meter.value=value;
    percent.textContent=next+'%';
    meter.parentElement.style.setProperty('--loaded',next+'%');
  };
}

export function openingView(initial){
  const status=$('openingStatus'),title=status.querySelector('strong'),note=status.querySelector('small');
  const hud=$('hud');
  let item,loading='';
  function choose(next){
    item=next;
    title.textContent=item?titleFor(item):loading||'Opening Main Campus';
    note.textContent=item?.code?placeOf(item).name+' · '+floorName(item.floor):item?.address||'';
  }
  document.body.dataset.opening='yes';
  hud.inert=false;
  choose(initial??null);
  performance.mark('atlas-directory-ready');
  startBackground().catch(()=>stopBackground?.());
  return {choose,phase(label){
    loading=label;
    if(!item)title.textContent=label;
  },get item(){return item}};
}

export function finishOpening(){
  const splash=$('splash');
  delete document.body.dataset.opening;
  splash.classList.add('done');
  splash.setAttribute('aria-hidden','true');
  // Freeze the current image during the short crossfade, then free both buffers.
  $('openingFrame')?.querySelector('video')?.pause();
  setTimeout(releaseOpening,300);
}

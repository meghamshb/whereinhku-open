import {$,esc,action,icon} from './ui.js';
import {glyph,tile} from './glyphs.js';
import {mainCampus,campusRooms,byCode,campusBuildings,places,dining,official,getPlace,normalize,pinList,placeOf,titleFor,floorName,natural,campusName} from './places.js';
import {destinations,evidence,accuracy} from './inside/interior.js';

const pinIds=new Set(pinList.map(b=>b.id));
const categories={
  plan:['Door on floor plan','door-open'],
  mapped:['Community-mapped door','map-pin'],
  photo:['Entrance from photos','eye'],
  area:['Room area','map'],
  landmark:['Shared approach','signpost'],
  entry:['Building frontage','building-2'],
  floor:['Building and floor','layers-2']
};
const heading=(el,s)=>el.insertAdjacentHTML('beforeend','<h3>'+esc(s)+'</h3>');
const note=(el,s)=>el.insertAdjacentHTML('beforeend','<p>'+esc(s)+'</p>');
const row=(parent,name,sub,mark,fn,tail=icon('chevron-right'))=>action(parent,
  (Array.isArray(mark)?tile(mark[0]):'<i>'+icon(mark)+'</i>')+'<span>'+esc(name)+(sub?'<small>'+esc(sub)+'</small>':'')+'</span>'+tail,fn,{className:'row'});

export const fromKey=key=>typeof key!=='string'?undefined:
  key.startsWith('room/')?byCode.get(key.slice(5)):getPlace(key.slice(6));

export function undock(world){
  if(!document.body.dataset.explore)return;
  const sheet=$('sheet');
  delete document.body.dataset.explore;
  if(sheet.open)sheet.close();
  sheet.classList.remove('docked');world.found=null;world.invalidate();
}
export function panels({world,walker,api,bookmarks,hideFinder,closeLighting}){
  const sheet=$('sheet'),content=$('sheetContent');
  // Reveal the search shortcut before the dialog restores keyboard focus.
  const close=()=>document.body.dataset.explore?undock(world):sheet.close();
  $('dismiss').onclick=close;
  content.addEventListener('keydown',e=>{
    if(e.isComposing||!['ArrowUp','ArrowDown'].includes(e.key))return;
    const row=e.target.closest('button.row');
    if(!row)return;
    const rows=[...content.querySelectorAll('button.row:enabled')];
    const next=rows.indexOf(row)+(e.key==='ArrowDown'?1:-1);
    e.preventDefault();
    if(next<0)content.querySelector('.filters input,.filters select:last-child')?.focus();
    else rows[next]?.focus();
  });
  sheet.addEventListener('pointerdown',e=>{
    if(e.target!==sheet)return;
    const r=sheet.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
  });
  // Food and Places share the search column, so the map stays in view.
  // During a walk that column holds the route and they open as a dialog.
  // The close event arrives a task later, when another list may be open.
  sheet.addEventListener('close',()=>{if(!sheet.open)undock(world)});
  sheet.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||e.isComposing||!sheet.classList.contains('docked'))return;
    e.preventDefault();e.stopPropagation();close();
  });
  function open(name,dock){
    dock=!walker.going&&dock;
    if(sheet.open&&(dock||sheet.classList.contains('docked')))close();
    undock(world);
    hideFinder();closeLighting();
    if(walker.going){walker.setAuto(false);walker.keys.clear()}
    $('sheetTitle').textContent=name;
    content.replaceChildren();content.scrollTop=0;
    if(dock){
      document.body.dataset.explore=dock;
      sheet.classList.add('docked');sheet.show();
    }else if(!sheet.open)sheet.showModal();else $('dismiss').focus({preventScroll:true});
  }
  const go=item=>{
    const keyboard=document.activeElement.matches(':focus-visible');
    close();
    api.select(item).then(()=>{if(keyboard)api.focusDetails()});
  };
  function placeRow(parent,item){
    const b=placeOf(item),type=evidence(item.code);
    const title=item.poi?[item.address,item.access].filter(Boolean).join(' · '):item.code?b.name+' · '+floorName(item.floor)+(item.inferredFloor?' (inferred)':'')+' · '+categories[type][0]:campusName(b);
    return row(parent,titleFor(item),title,[glyph(item)],()=>go(item));
  }
  function saved(){
    open('Saved places','saved');
    let count=0;
    for(const key of Array.from(bookmarks).reverse()){
      const item=fromKey(key);
      if(!mainCampus(item))continue;
      const el=document.createElement('div');el.className='fav';content.append(el);
      placeRow(el,item);
      action(el,icon('bookmark-check'),()=>{
        const next=el.nextElementSibling?.querySelector('.row')||el.previousElementSibling?.querySelector('.row');
        api.save(item);el.remove();
        if(next)next.focus();else saved();
      },{ariaLabel:'Remove '+titleFor(item),title:'Remove from saved places'});
      count++;
    }
    if(!count){
      note(content,'Open a room’s More menu to save it, or tap the bookmark beside a place. Saved places stay in this browser.');
      row(content,'Find a room',null,'search',()=>{close();$('query').focus()});
    }
    row(content,'Browse all rooms',null,'list-filter',()=>directory());
  }
  function directory(category=''){
    open('Room directory','rooms');
    const filters=document.createElement('div');filters.className='filters';content.append(filters);
    function choose(label,choices,value=''){
      const s=document.createElement('select');s.setAttribute('aria-label',label);
      for(const [key,name] of choices)s.add(new Option(name,key));
      s.value=value;s.onchange=refresh;filters.append(s);return s;
    }
    const list=campusBuildings.filter(b=>b.rooms.length).sort((a,b)=>natural(a.name,b.name));
    const building=choose('Building',[['','All buildings'],...list.map(b=>[b.id,b.name+' ('+b.rooms.length+')'])]);
    const roomType=choose('Room list',[['','All venues'],['central','Central classrooms'],['other','Other venues']]);
    const status=choose('Location detail',[['','Any level of detail'],['doors','Door or entrance'],...Object.entries(categories).map(([k,[label]])=>[k,label])],category);
    const count=document.createElement('strong');count.className='count';count.setAttribute('aria-live','polite');
    const found=document.createElement('div');content.append(count,found);
    function refresh(){
      const matches=campusRooms.filter(item=>{
        const type=evidence(item.code);
        return (!building.value||item.b===building.value)&&
          (!roomType.value||!!item.central===(roomType.value==='central'))&&
          (!status.value||type===status.value||(status.value==='doors'&&(type==='plan'||type==='photo'||type==='mapped')));
      });
      count.textContent=matches.length===0?'No matches. Widen your filters.':matches.length+' '+(matches.length===1?'match':'matches');
      const fragment=document.createDocumentFragment();
      for(const r of matches)placeRow(fragment,r);
      found.replaceChildren(fragment);content.scrollTop=0;
    }
    refresh();
  }
  function explore(food){
    open(food?'Food & drink':'Campus places',food?'food':'places');
    const ui=document.createElement('div');ui.className='filters exploreFilters';content.append(ui);
    const search=document.createElement('input');search.type='search';
    search.placeholder=food?'Name or cuisine':'Name or code';
    search.setAttribute('aria-label',search.placeholder);
    const region=document.createElement('select');region.setAttribute('aria-label','Area');
    const items=food?[...dining.filter(mainCampus),places.PARKnSHOP]:[...new Set([places.PARKnSHOP,places.UPPER,places.LOWER,places.MUSLIB,places.CWHG,places.CWG,
      ...official.filter(mainCampus),...campusBuildings.filter(b=>!b.food)])];
    const areas=[...new Set(items.map(item=>placeOf(item).campus))];
    region.add(new Option('All areas',''));
    for(const campus of areas)region.add(new Option(campus,campus));
    ui.append(search,region);
    const result=document.createElement('div');content.append(result);
    const count=document.createElement('span');count.className='sr-only';count.setAttribute('role','status');content.append(count);
    function refresh(){
      const q=normalize(search.value),list=document.createElement('div');
      let total=0;
      // A shop without its own pin counts towards the building it is in.
      const found=new Map();
      for(const campus of areas){
        if(region.value&&region.value!==campus)continue;
        const rows=items.filter(item=>{
          const b=placeOf(item),host=places[b.host];
          return b.campus===campus&&(!q||[item.code,item.name,b.id,b.name,b.zh,b.address,b.food,b.access,
            ...b.aliases,host?.id,host?.name,host?.zh].some(s=>s&&normalize(s).includes(q)));
        });
        if(!rows.length)continue;
        total+=rows.length;
        heading(list,campus+' · '+rows.length);
        if(!food)rows.sort((a,b)=>natural(a.name,b.name));
        for(const item of rows){
          placeRow(list,item);
          const b=placeOf(item),own=pinIds.has(b.id),id=own?b.id:b.host;
          if(pinIds.has(id))found.set(id,(found.get(id)||0)+(own?0:1));
        }
      }
      if(document.body.dataset.explore){world.found=found;world.invalidate()}
      count.textContent=total+(total===1?' match':' matches');
      if(!total)note(list,'No matches. Try another area or a shorter name.');
      result.replaceChildren(list);content.scrollTop=0;
    }
    search.oninput=region.onchange=refresh;
    search.onkeydown=e=>{
      if(!e.isComposing&&(e.key==='ArrowDown'||e.key==='Enter')){
        e.preventDefault();
        const r=result.querySelector('button');
        if(e.key==='Enter'&&result.querySelectorAll('button').length===1)r.click();
        else r?.focus();
      }
    };
    refresh();
    // A phone keyboard would cover the list it is meant to filter.
    const touch=matchMedia('(pointer:coarse)').matches;
    (touch?$('dismiss'):search).focus({preventScroll:true});
  }
  const toggle=(kind,food)=>()=>document.body.dataset.explore===kind?close():explore(food);
  $('rooms').onclick=()=>document.body.dataset.explore==='rooms'?close():directory();
  $('places').onclick=toggle('places',false);
  $('food').onclick=toggle('food',true);
  function help(){
    open('Using WhereInHKU');
    note(content,'Type a room code or a building name in English or Chinese. Choose a building to see its rooms by floor. Open Directions, choose your starting point and select Start walk. Indoor views start at a named landmark. A frontage view stops outside the building.');
    row(content,'Browse all rooms',campusRooms.length+' searchable labels','list-filter',()=>directory());
    note(content,'Terrain sources include the Civil Engineering and Development Department’s Register of Man-made Slopes.');
    heading(content,'Getting around');
    note(content,'In Directions, type a room, building or entrance in From and To. You can also tap My location and confirm a nearby start. If the two rooms share a mapped staircase or lift bank, open First leg and switch to the next floor when you reach the landing. The path is a preview. There is no live positioning.');
    if(!world.directoryOnly){
      note(content,'Drag to orbit, right-drag or use two fingers to pan. Scroll or pinch to zoom.'+($('mapThumb').hidden?'':' Select the aerial view to enlarge it.'));
      note(content,'A guided walk starts automatically. Tap the map to pause or resume, or press Space. Drag to look around. End the walk from the paused view.');
      note(content,'Drag or use the arrow keys to look around the room. Press Home to face the front again. A seat chart or HKU furniture details inform the model where available.');
      if(world.rays)note(content,'On supported devices, ray tracing refines shadows and reflections when the view settles. Open Lighting to check the current setting or change it.');
    }
    const keys=document.createElement('div');keys.className='keys';content.append(keys);
    for(const [k,v] of [['/','Search'],['Esc','Go back'],...($('mapThumb').hidden?[]:[['M','Aerial view']])])keys.insertAdjacentHTML('beforeend','<span><kbd>'+k+'</kbd>'+v+'</span>');
  }
  function settings(){
    open('Map settings');
    heading(content,'Display');
    function option(name,hint,sym,value,fn,disabled=false){
      const button=row(content,name,hint,sym,()=>{value=!value;fn(value);button.setAttribute('aria-checked',String(value))},'<b class="switch"></b>');
      button.setAttribute('aria-checked',String(value));button.setAttribute('role','switch');button.disabled=disabled;
    }
    option('Map labels','Keep the selected destination visible','map-pin',!document.body.hasAttribute('data-no-labels'),on=>{
      document.body.toggleAttribute('data-no-labels',!on);world.invalidate();
    });
    if(!world.directoryOnly){
      option('Trees','Show the campus canopy','trees',world.trees!==false,on=>world.showTrees(on));
      option('Walking motion','Gentle movement with footsteps','footprints',walker.bob,on=>walker.bob=on);
      if(world.rays)option('Ray tracing',world.rays.supported?'Refine the light when still':'Unavailable on this device','sparkles',world.rays.enabled,on=>world.rays.set(on),!world.rays.supported);
    }
    heading(content,'Directory and help');
    row(content,'Saved places',null,'bookmark',saved);
    row(content,'Browse all rooms',null,'list-filter',()=>directory());
    row(content,'Help',null,'circle-help',help);
  }
  $('help').onclick=help;$('options').onclick=settings;
  $('saved').onclick=()=>document.body.dataset.explore==='saved'?close():saved();$('browse').onclick=()=>directory();
}

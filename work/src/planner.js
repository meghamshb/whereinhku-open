import {offerLocation} from './currentStart.js';
import {buildings,mainCampus,getPlace,lookup,titleFor,placeOf,normalize,floorName} from './places.js';
import {asDestination,routeApproaches,starts,nodes,stop,hakingLandings} from './network.js';
import {doorPair,signedDoor} from './inside/connections.js';
import {floorRoute} from './navigate.js';
import {$,action,esc,icon} from './ui.js';

const startPlace=item=>item?.landing?stop(item):item;
const approaches=starts.campus.filter(id=>mainCampus(getPlace(id))&&!buildings[id]).map(id=>nodes.get(id));
const otherEnd=end=>end==='from'?'to':'from';

// Only a selected place counts. Keep unfinished text separate from the
// route (and its share link) until both ends have been confirmed.
export class Planner{
  constructor(api){Object.assign(this,api)}
  open(from,to,focus,preferences={}){
    const panel=$('detail');
    this.ends={from,to};
    this.preferences={...preferences};
    panel.replaceChildren();panel.hidden=false;panel.scrollTop=0;
    const head=document.createElement('header');head.className='routeHead chooseHead';head.id='planner';panel.append(head);
    if(to)action(head,icon('arrow-left'),()=>this.close(),{className:'back',ariaLabel:from?'Back to directions':'Back to place details'});
    head.insertAdjacentHTML('beforeend','<div class="heading"><h1>Directions</h1></div>');
    action(head,icon('x'),this.dismiss,{className:'closer',ariaLabel:'Close directions',title:'Close directions'});
    const card=document.createElement('div');card.className='trip';panel.append(card);
    this.inputs={};
    for(const [end,style,id,label,hint] of [
      ['from','origin','startQuery','From','Choose a start'],
      ['to','tofield','destinationQuery','To','Choose a destination']]){
      const field=document.createElement('div');field.className=style;
      if(end==='from')field.id='origin';
      field.innerHTML='<i>'+(end==='to'?icon('map-pin'):'')+'</i><span><label for="'+id+'">'+label+'</label>'+
        '<input id="'+id+'" type="search" autocomplete="off" spellcheck="false" placeholder="'+hint+'" enterkeyhint="search"></span>';
      card.append(field);
      const input=this.inputs[end]=field.querySelector('input');
      input.value=this.ends[end]?titleFor(this.ends[end]):'';
      const clear=action(field,icon('x'),()=>{
        input.value='';input.oninput();input.focus({preventScroll:true});
      },{className:'clearStart',ariaLabel:end==='from'?'Clear starting point':'Clear destination'});
      field.onclick=e=>{if(!clear.contains(e.target)&&e.target!==input)input.focus({preventScroll:true})};
      input.onfocus=()=>{input.select();this.list(end)};
      input.oninput=()=>{
        this.ends[end]=null;
        this.preferences[end+'Door']=undefined;
        this.list(end);
      };
      input.onkeydown=e=>{
        const first=this.options.querySelector('button.row');
        if(e.key==='ArrowDown'){e.preventDefault();first?.focus()}
        if(e.key==='Enter'&&!e.isComposing&&input.value.trim()&&!this.ends[end]){
          e.preventDefault();
          if(this.choose)first?.focus();else first?.click();
        }
      };
    }
    this.swap=action(card,icon('arrow-up-down'),()=>this.reverse(),{
      id:'reverseTrip',title:'Swap start and destination',ariaLabel:'Swap start and destination'
    });
    this.options=document.createElement('div');this.options.className='startList';panel.append(this.options);
    this.options.onkeydown=e=>{
      if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
      e.preventDefault();
      const next=e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling;
      (next?.matches('button')?next:e.key==='ArrowUp'?this.inputs[this.end]:null)?.focus();
    };
    // Avoid covering the map with the keyboard until the user taps a field.
    if(!from&&matchMedia('(pointer:coarse)').matches)this.list(focus);
    else this.inputs[focus].focus({preventScroll:true});
  }
  reverse(){
    const {from,to}=this.ends,{fromDoor,toDoor}=this.preferences;
    this.ends={from:startPlace(to),to:asDestination(from)};
    Object.assign(this.preferences,{fromDoor:toDoor,toDoor:fromDoor});
    const a=this.inputs.from,b=this.inputs.to;
    [a.value,b.value]=[b.value,a.value];
    this.next(otherEnd(this.end));
  }
  list(end){
    this.end=end;
    const other=this.ends[otherEnd(end)];
    const q=this.ends[end]?'':this.inputs[end].value.trim();
    this.swap.disabled=!this.ends.from&&!this.ends.to||!!this.ends.from&&!asDestination(this.ends.from);
    for(const [key,input] of Object.entries(this.inputs)){
      const field=input.closest('.origin,.tofield');
      field.classList.toggle('active',key===end);
      field.querySelector('button').hidden=key!==end||!input.value;
    }
    this.options.replaceChildren();this.options.scrollTop=0;
    if(!q){
      if(end==='from'){
        offerLocation(this.options,other,item=>this.pick('from',item),this.preferences.toDoor);
        if(this.ends.from)this.settings(this.options,other);
      }
      return;
    }
    const found=lookup(q,mainCampus);
    this.choose=found.choose;
    if(end==='from')this.starts(other,q,found);
    else this.destinations(other,q,found);
    if(!this.options.querySelector('button.row')){
      const empty=document.createElement('div');empty.className='empty';empty.role='status';
      empty.textContent=!found.items.length?'No matches. Try a room code or building name.':
        found.items.some(i=>this.samePlace(i,other))?'Choose a different start and destination.':'No mapped walking route to that place.';
      this.options.append(empty);
    }
  }
  samePlace(a,b){
    if(!b)return false;
    if(a===b)return true;
    if(a.code||b.code)return false;
    return a.out?routeApproaches(b,a).includes(a):b.out?routeApproaches(a,b).includes(b):a.id===b.id;
  }
  destinations(other,q,found){
    const items=found.items.filter(i=>stop(i)&&!this.samePlace(i,other));
    if(items[0]!==found.items[0])this.choose=true;
    for(const item of items.slice(0,40)){
      action(this.options,this.row(item),()=>this.pick('to',item,signedDoor(item,q)),{className:'row'});
    }
  }
  starts(current,q,found){
    const {toDoor}=this.preferences;
    const query=normalize(q);
    const all=[...found.items.map(startPlace),...approaches.filter(n=>query&&normalize(n.name).includes(query))];
    const landings=hakingLandings(q);
    const matches=landings.length===1?landings:[...new Set([...landings,...all])];
    // Two signed doors of the same theatre can be distinct endpoints.
    const preferred=startPlace(found.items[0]);
    const doors=doorPair(current);
    const signed=signedDoor(current,q);
    const otherDoors=doors&&toDoor!=null&&(signed!=null||preferred===current&&!found.choose)?
      doors.map((_,i)=>i).filter(i=>i!==toDoor&&(signed==null||signed===i)):[];
    const entries=matches.filter(x=>stop(x)&&(!this.samePlace(x,current)||x===current&&otherDoors.length));
    if(otherDoors.length>1||landings.length>1||preferred&&entries[0]!==preferred&&landings.length!==1)this.choose=true;
    const origins=entries.slice(0,40).flatMap(entry=>entry===current?
      otherDoors.map(index=>[entry,index]):[[entry,signedDoor(entry,q)]]);
    for(const [entry,fromDoor] of origins){
      const b=entry.code?placeOf(entry):entry;
      const {direct,transfer}=current&&entry.code?floorRoute(entry,current,{toDoor,fromDoor},this.directoryOnly()):{};
      const description=entry===current?'From '+doors[fromDoor].label+' to '+doors[toDoor].label:
        entry.poi?entry.address+' · Start at '+stop(entry).name:direct?'Direct floor route · '+b.name:
        transfer?transfer.fromFloor+' → '+transfer.toFloor+' · '+transfer.label:
        entry.code?b.name+' · '+floorName(entry.floor):b.zh;
      const glyph=entry.code?'door-open':/^(A2|A1|B2|C1)$/.test(b.id)?'train-front':'map-pin';
      const row=action(this.options,'<i>'+icon(glyph)+'</i><span>'+esc(titleFor(entry))+
        (description?'<small>'+esc(description)+'</small>':'')+'</span>'+icon('chevron-right'),()=>this.pick('from',entry,fromDoor),{className:'row'});
      if(entry===preferred&&!this.choose&&normalize(titleFor(entry))===query)row.classList.add('exact');
    }
  }
  pick(end,item,door){
    this.ends[end]=item;this.inputs[end].value=titleFor(item);
    this.preferences[end+'Door']=door;
    this.next(otherEnd(end));
  }
  next(focus){
    const {from,to}=this.ends;
    if(from&&to)return this.go(to,from,this.preferences);
    if(this.ends[focus])focus=otherEnd(focus);
    if(document.activeElement===this.inputs[focus])this.list(focus);
    else this.inputs[focus].focus({preventScroll:true});
  }
}

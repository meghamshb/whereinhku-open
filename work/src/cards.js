import {destinationNote} from './network.js';
import {roomDoors} from './inside/connections.js';
import {destinations,evidence,accuracy} from './inside/interior.js';
import {buildings,places,children,mainCampus,yuetMingDirectory,placeOf,byCode,floorName,capacityLabel,titleFor,campusName} from './places.js';
import {action,$,icon,esc} from './ui.js';
import {glyph,tile} from './glyphs.js';
export const EXAMS='https://exam.hku.hk/c_rooms.php';
export const DIRECTORY='https://exam.hku.hk/pdf/List_Central%20Classrooms_2026-2027%20(website).pdf';
export const external=(url,title)=>'<a href="'+esc(url)+'" rel="noopener noreferrer" target="_blank">'+esc(title)+icon('external-link')+'</a>';
const stat=(symbol,label)=>'<span>'+icon(symbol)+esc(label)+'</span>';
const rank=s=>s.startsWith('LG')? -Number(s.slice(2)||1):s==='G'?0:parseInt(s)||0;
const codes=item=>item.aliases?.filter(s=>s!==item.code&&s.replace(/\s+/g,'')!==item.code).slice(0,2);
function el(parent,name,markup=''){
  const div=document.createElement('div');div.className=name;div.innerHTML=markup;
  parent.append(div);return div;
}
function addAct(block,symbol,label,fn,kind='secondary'){
  return action(block,icon(symbol)+esc(label),fn,{className:kind});
}
export function setSaved(button,saved){
  const label=saved?'Remove saved place':'Save place';
  button.title=label;
  button.setAttribute('aria-label',label);
  button.setAttribute('aria-pressed',saved);
  const text=button.querySelector('span');
  if(text)text.textContent=saved?'Saved':'Save';
}
function placeTools(panel,header,item,api,overview){
  let tools=header,extras;
  if(overview){
    header.className='roomHead';
    extras=el(panel,'roomInfo');
    extras.id='roomInfo';extras.hidden=true;
    const more=action(header,icon('ellipsis'),()=>{
      extras.hidden=!extras.hidden;
      more.setAttribute('aria-expanded',!extras.hidden);
    },{id:'roomMore',title:'More room options',ariaLabel:'More room options'});
    more.setAttribute('aria-controls',extras.id);
    more.setAttribute('aria-expanded','false');
    tools=el(extras,'roomTools');
  }
  if(item.code){
    // Keep feedback in this sheet so it can't follow the user into directions.
    const text=extras&&location.protocol==='file:'?'Copy location':'Copy link';
    let timer;
    const confirmCopy=()=>{
      if(!copy.isConnected||extras.hidden)return;
      const label=copy.querySelector('span');
      label.textContent='Copied';
      clearTimeout(timer);
      timer=setTimeout(()=>{label.textContent=text},1800);
    };
    const copy=action(tools,icon('copy')+(extras?'<span aria-live="polite">'+text+'</span>':''),
      ()=>api.copy(item,extras?confirmCopy:undefined),{className:'closer',title:text,ariaLabel:text});
  }
  const save=action(tools,icon('bookmark')+(extras?'<span></span>':''),()=>api.save(item),{className:'pin-action closer'});
  setSaved(save,api.saved(item));
  action(header,icon('x'),api.close,{className:'closer',title:'Close details',ariaLabel:'Close details'});
  return extras;
}
function roomButton(group,room,api,label=room.code,indoors=false){
  const mapped=destinations.has(room.code);
  action(group,esc(label),()=>indoors&&mapped?api.inside(room):api.select(room),{className:mapped?'with-map':'',
    title:(room.name||room.code)+' · '+accuracy[evidence(room.code)][0]});
}
function floorGroup(parent,key){
  const line=el(parent,'floorline','<h3>'+esc(floorName(key))+'</h3>');
  return el(line,'roomlist');
}
export function roomButtons(parent,building,api,indoors=false){
  const floors=Object.groupBy?Object.groupBy(building.rooms,x=>x.floor):building.rooms.reduce((m,r)=>{(m[r.floor]??=[]).push(r);return m},{});
  const ordered=Object.keys(floors).sort((a,b)=>rank(a)-rank(b));
  for(const key of ordered){
    const group=floorGroup(parent,key);
    for(const room of floors[key])roomButton(group,room,api,room.code,indoors);
  }
}
function cymButtons(panel,levels,api){
  const labels={cyGround:'K.K. Leung entrance','food-CYMGF':'G02 · Vending Hub',cyUG:'Busking & power banks',
    cyBaby:'106 · Baby care',cyOffice:'201 · Office',PARKnSHOP:'204 · PARKnSHOP',
    CYG04:'CYG04 · Meeting',CY102:'CY102 · Music',CY103:'CY103 · Band',CY104:'CY104 & 104(A) · Study',
    CYCC501:'CYCC501 · Yuet Ming Auditorium'};
  el(panel,'minihead','Amenities & Cultural Centres');
  for(const [floor,items] of levels){
    const group=floorGroup(panel,floor);
    for(const item of items){
      if(item.code)roomButton(group,item,api,labels[item.code]);
      else action(group,esc(labels[item.id]||item.name),()=>api.select(item),{title:item.address});
    }
  }
}
function nearby(panel,b,api){
  const childrenHere=children.get(b.id);
  const items=mainCampus(b)?childrenHere?.filter(mainCampus):childrenHere;
  if(!items?.length)return;
  const dining=items.filter(item=>item.food);
  const others=items.filter(item=>!item.food);
  for(const [title,group] of [['Food & drink',dining],['Places',others]]){
    if(!group.length)continue;
    el(panel,'minihead',title);
    const list=el(panel,'nearby');
    for(const item of group){
      const sub=(b.id==='LOWER'||b.id==='UPPER'?item.address:item.level)||item.address||item.zh;
      action(list,tile(glyph(item))+'<span>'+esc(item.name)+'<small>'+
        esc([sub,item.access].filter(Boolean).join(' · '))+'</small></span>'+icon('chevron-right'),
        ()=>api.select(item),{className:'row'});
    }
  }
}
function placeCard(panel,item,api){
  const host=places[item.host];
  const sub=el(panel,'subhead');
  if(host)action(sub,esc(host.name)+icon('chevron-right'),()=>api.select(host),{className:'building-link'});
  else sub.textContent=campusName(item);
  const facts=[item.zh,item.food].filter(Boolean).join(' · ');
  if(facts||item.address!==item.campus)el(panel,'meta',(facts?stat(item.icon,facts):'')+
    (item.address!==item.campus?stat('map-pin',item.address):''));
  if(item.access)el(panel,'planWarning',icon('info')+esc(item.access));
  if(item.diningStart&&!api.directoryOnly())el(panel,'meta',esc(item.scope||'Interior layout estimated from HKU photos.'));
  if(item.diningRoom)el(panel,'planWarning',icon('info')+esc(item.diningRoom.note));
  const buttons=el(panel,'actions');
  if(item.diningRoom&&!api.directoryOnly())addAct(buttons,'armchair','See inside',()=>api.preview(item),'primary');
  if(item.walk)addAct(buttons,'route','Directions',()=>api.directions(item),item.diningRoom&&!api.directoryOnly()?'secondary':'primary');
  if(!api.directoryOnly()&&item.diningStart)addAct(buttons,'footprints','Walk inside',()=>api.enterDining(item));
  else if(!api.directoryOnly()&&(item.walkFacing||item.modelled||item.id==='LOWER'||item.id==='UPPER'))addAct(buttons,'footprints','Walk here',()=>api.visit(item));
  addAct(buttons,'share-2','Share',()=>api.copy(item));
  if(item.id==='cyBaby')addAct(el(panel,'actions'),'arrow-right','Find the office on 2/F',()=>api.select(places.cyOffice));
  nearby(panel,item,api);
  if(item.food)addAct(el(panel,'actions'),'utensils','All food & drink',()=>$('food').click());
}
export function card(item,api){
  const panel=$('detail');panel.replaceChildren();panel.scrollTop=0;
  if(!item){panel.hidden=true;return}
  const b=placeOf(item),inside=api.current();
  if(inside?.outgoing){departure(panel,inside,api);return}
  if(inside?.passage)action(panel,icon('arrow-left')+'Route overview',()=>api.directions(item,inside.passage.origin,inside.passage.preferences),{className:'back'});
  else if(inside)action(panel,icon('arrow-left')+'Back to campus',api.leave,{className:'back'});
  const header=document.createElement('header');panel.append(header);
  header.insertAdjacentHTML('beforeend',tile(glyph(item)));
  const head=el(header,'heading','<h1>'+esc(titleFor(item))+'</h1>');
  if(item.code){
    const sub=el(head,'subhead');
    action(sub,'<span>'+esc(b.name)+'</span>'+icon('chevron-right'),()=>api.select(b),{className:'building-link'});
  }
  const podium=podiumRoom(item);
  const extras=placeTools(panel,header,item,api,item.code&&!inside&&!api.directoryOnly());
  if(item.poi){placeCard(panel,item,api);return}
  if(!item.code){
    el(panel,'subhead',esc(b.zh+' · '+campusName(b)));
    const library=b.id==='LIB'||b.id==='LIBG';
    const ground=b.id==='LIBG';
    const main=b.id==='MB'||b.id==='mbFront';
    if(library||main){
      const levels=el(panel,'libraryChoices');
      levels.setAttribute('role','group');
      levels.setAttribute('aria-label',main?'Main Building entrances':'Main Library entrances');
      const entries=main?[['MB','3/F','Library bridge'],['mbFront','G/F','Front entrance']]:
        [['LIB','2/F','Green Roof'],['LIBG','G/F','Sun Yat-sen Place']];
      for(const [id,floor,side] of entries){
        const btn=action(levels,'<b>'+floor+'</b><small>'+side+'</small>',()=>api.select(buildings[id]),{id:'gate'+id});
        btn.setAttribute('aria-pressed',String(id===b.id));
      }
    }
    const theatre=b.id==='RHT'&&byCode.get('RHT');
    if(theatre&&!api.directoryOnly()){
      const entry=el(panel,'actions');
      addAct(entry,'armchair','Enter theatre',async()=>{
        // Select the room first so the preview URL and return card agree.
        if(await api.select(theatre))api.preview(theatre);
      },'primary');
      addAct(entry,'footprints','Walk to theatre',()=>api.walkTo(theatre,b));
    }
    let list=ground?buildings.LIB:b.id==='mbFront'?{...buildings.MB,rooms:buildings.MB.rooms.filter(r=>r.floor==='G')}:b;
    if(b.id==='iw')list={...b,rooms:buildings.HOC.rooms.filter(r=>r.code.startsWith('IW '))};
    const combined=yuetMingDirectory(list);
    const buttons=el(panel,'actions');
    addAct(buttons,'route',theatre?'Directions to entrance':'Directions',()=>api.directions(b),theatre?'secondary':'primary');
    if(!api.directoryOnly())addAct(buttons,'footprints',theatre?'Visit entrance':'Walk here',()=>api.visit(b));
    // One useful way on, where a building has one.
    if(b.id==='CWLC')action(panel,icon('arrow-right')+'Lobby to Service Counter 1',()=>api.directions(byCode.get('Service Counter 1'),b),{className:'building-link'});
    if(b.id==='iw')action(panel,icon('arrow-right')+'Looking for Wing Two?',()=>api.select(byCode.get('Innovation Wing Two')),{className:'building-link'});
    if(combined)cymButtons(panel,combined,api);
    else{
      if(list.rooms.length){
        el(panel,'minihead',b.id==='CWLC'?'Study rooms and services':list.rooms.length===1?'Room':'Rooms by floor');
        roomButtons(panel,list,api);
      }
      nearby(panel,list,api);
    }
    return;
  }
  const data=inside||destinations.get(item.code),status=evidence(item.code);
  const {plan,room}=data||{};
  if(item.historical)el(panel,'planWarning',icon('info')+'Earlier floor label. Verify the room number and use on site.');
  if(podium&&status==='area'){
    const caution=room?.approachOnly?'Entrance unconfirmed. Look beside 1.43.':'Entrance unconfirmed. Check signs in this area.';
    el(panel,'planWarning',icon('info')+caution);
  }
  if(podium&&inside?.active?.exitOnly){
    const caution=item.code==='CPD-LG.54'?'Exit only. Enter from the Shaw side.':'Rear exit only. Enter on the lower landing.';
    el(panel,'planWarning',icon('info')+caution);
  }
  if(room?.targetFloor)el(panel,'planWarning',icon('info')+esc('This walk ends at the '+room.landmark+'. Check the signs for '+item.code+' on '+floorName(item.floor)+'.'));
  else if(item.code==='CY104')el(panel,'planWarning',icon('info')+'The walk ends at the passage before the lift. The doors for 104 and 104(A) are unconfirmed.');
  else if(plan?.warning)el(panel,'planWarning',icon('info')+esc(plan.warning));
  if(item.code==='CY104')el(panel,'planWarning',icon('info')+'Tap your HKU student or staff card to enter.');
  if(item.wing)el(panel,'subhead',esc(item.wing+' side'));
  const level=(plan?.exterior||room?.targetFloor?'Class on ':'')+(room?.targetFloor?floorName(item.floor):plan?.levelLabel||floorName(item.floor))+(item.inferredFloor?' (inferred)':'');
  const facts=(item.capacity?stat('users',capacityLabel(item)):'')+
    (item.name&&item.name!==item.code?stat('graduation-cap',item.name):'');
  if(extras){
    const title=el(head,'roomTitle');
    head.prepend(title);
    title.append(head.querySelector('h1'));
    const address=head.querySelector('.building-link span');
    address.insertAdjacentHTML('afterbegin','<span class="roomLevel">'+esc(level)+'</span> · ');
    if(facts)el(extras,'meta',facts);
  }else el(panel,'meta',stat('layers-2',level)+facts);
  if(inside){
    const from=inside.active.entry||room.entry,link=inside.link;
    const suffix=inside.passage?' · via '+from:link?(' · '+(link.sourceLabel?link.sourceLabel+' · ':'')+'Same floor'):'';
    const route=link||inside.passage,back=route&&roomDoors(route,true);
    startRow(panel,(inside.passage?inside.passage.origin.code:from)+suffix,()=>api.startFrom(item),
      route&&(()=>inside.passage?api.directions(route.origin,item,back):api.inside(route.origin,back?.toDoor,item,undefined,back)));
  }
  const acts=el(panel,'actions');
  if(inside){
    const atDoor=inside.active.face&&!room.approachOnly&&!item.historical;
    if(api.directoryOnly()){
      addAct(acts,'locate-fixed',atDoor?'Find door':plan.exterior?'Find sign':plan.arrivalNode?'Find lifts':'Find area',api.zoom,'primary');
    }else if(inside.active.route)addAct(acts,'footprints','Walk to '+(atDoor?'door':plan.arrivalNode?'lifts':item.historical||status==='area'?'area':status==='entry'?'sign':'landmark'),()=>api.walk(true),'primary');
  }else{
    // Pick an origin on the route itself. The classroom opens at its door.
    addAct(acts,'navigation','Directions',()=>api.directions(item),'primary').id='roomDirections';
  }
  // The way between floors is an instruction, so it stays. So does a door we
  // cannot vouch for, in one line.
  if(inside?.passage)el(panel,'evidence','<p>'+esc(inside.passage.instruction)+'</p>');
  else if(status==='floor'&&placeOf(item).zone==='campus')
    el(panel,'planWarning',icon('info')+esc('Floor only · '+destinationNote(item)));
  else if(!podium&&!panel.querySelector('.planWarning')&&['area','landmark','entry','floor'].includes(status))
    el(panel,'planWarning',icon('info')+esc(room?.openLabel||(room?.openSpace?'Open work area':accuracy[status][0])));
}

// Where the walk starts, and a button to turn it round.
function startRow(panel,from,change,swap){
  const row=el(panel,'startRow');
  action(row,icon('navigation-2')+'<span>From '+esc(from)+'</span>'+icon('chevron-down'),change,{className:'insideOrigin',title:'Change starting point'});
  if(swap)action(row,icon('arrow-up-down')+'<span class="sr-only">Reverse</span>',swap,{id:'swapRooms',title:'Swap start and destination'});
}
export function podiumRoom(item){
  return item?.code?.startsWith('CPD-')||item?.code==='CCT-2/F';
}

function departure(panel,inside,api){
  const {passage:p,plan,room}=inside;
  const back=()=>api.directions(p.item,p.origin,p.preferences);
  action(panel,icon('arrow-left')+'Route overview',back,{className:'back'});
  const header=document.createElement('header');panel.append(header);
  const head=el(header,'heading','<h1>'+esc(p.label)+'</h1>');
  el(head,'subhead',esc(placeOf(p.origin).name+' · '+p.fromFloor));
  action(header,icon('x'),api.close,{className:'closer',title:'Close route',ariaLabel:'Close route'});
  const from=p.origin.code+(p.sourceLabel?' · '+p.sourceLabel:'');
  startRow(panel,from,()=>api.startFrom(p.item),!p.campus&&(()=>api.directions(p.origin,p.item,roomDoors(p,true))));
  const acts=el(panel,'actions');
  if(!api.directoryOnly())addAct(acts,'footprints','Start walk',()=>api.walk(true),'primary').id='departWalk';
  else addAct(acts,'locate-fixed','Show path',api.zoom,'primary');
  const next=action(panel,'<span>'+esc(p.campus?'Campus route':'Continue on '+p.toFloor)+'<small>'+esc('To '+titleFor(p.item))+'</small></span>'+icon('arrow-right'),()=>api.next(p),{id:'nextLeg'});
  next.title=p.instruction;
  const note=el(panel,'evidence');
  el(note,'level',icon(p.stairs?'layers-2':'route')+esc('From '+p.fromFloor+' · ~'+Math.round(p.outMetres)+' m'));
  note.insertAdjacentHTML('beforeend','<p>'+esc(p.instruction)+'</p>');
  if(p.origin.historical)el(note,'planWarning',icon('info')+'Earlier floor label. Check current signs.');
  if(plan.warning)el(note,'planWarning',icon('info')+esc(plan.warning));
}

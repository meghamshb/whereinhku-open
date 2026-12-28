import {nodes,starts,routeApproaches} from './network.js';
import {getPlace,mainCampus,titleFor} from './places.js';
import {nearbyStarts} from './nearbyStarts.js';
import {action,esc,icon} from './ui.js';

// Only public approaches, never a classroom, service door or graph junction.
// Keep separate entrances at the same coordinates for the visitor to choose.
const approaches=[...starts.campus,'LE','KB','kkSouth','kkLow','CB','MW','FOUNTAIN',
  'EH','GH','COB','HHY','cyGround','CYC'].filter(id=>mainCampus(getPlace(id)))
  .map(id=>nodes.get(id)).filter(node=>node?.zone==='campus'&&node.out.length);

export function offerLocation(list,destination,pick,toDoor){
  const button=action(list,'<i>'+icon('locate-fixed')+'</i><span>My location<small role="status"></small></span>'+icon('chevron-right'),locate,
    {className:'row exact',id:'myLocation'});
  const status=button.querySelector('small');
  function locate(){
    if(button.getAttribute('aria-disabled')==='true')return;
    if(!window.isSecureContext||!navigator.geolocation){
      status.textContent='Location is unavailable here. Type a starting point above.';
      return;
    }
    button.setAttribute('aria-disabled','true');
    status.textContent='Finding nearby starts…';
    function finish(message){
      // A keystroke or change of route replaces the list while permission is pending.
      if(!button.isConnected)return false;
      button.removeAttribute('aria-disabled');
      const hidden=button.closest('[hidden]');
      status.textContent=hidden?'':message;
      if(hidden)return false;
      return true;
    }
    function failed(error){
      finish(error?.code===1?'Location access is off. Type a starting point above.':
        error?.code===3?'Location timed out. Tap to retry or choose a start.':
        'Can’t get your location. Tap to retry or choose a start.');
    }
    function found({coords}){
      if(!finish(''))return;
      const candidates=destination?approaches.filter(node=>!routeApproaches(destination,node,toDoor).includes(node)):approaches;
      const {status:result,suggestions}=nearbyStarts(coords,candidates);
      if(result!=='ok'){
        status.textContent=result==='inaccurate'?'Location too imprecise. Tap to retry or choose a start.':
          'No nearby campus entrance found. Choose a start below.';
        return;
      }
      // Pass only the confirmed graph node to the planner, never a GPS fix.
      confirmStart(list,suggestions.map(s=>s.item),pick,button);
    }
    try{
      navigator.geolocation.getCurrentPosition(found,failed,{enableHighAccuracy:true,maximumAge:0,timeout:8000});
    }catch{failed()}
  }
}

function confirmStart(list,nearby,pick,button){
  const all=[...list.children];
  const prompt=document.createElement('div');
  prompt.className='nearbyPrompt';
  prompt.textContent='Choose your entrance or level';
  prompt.id='nearbyPrompt';
  list.replaceChildren(prompt);
  list.scrollTop=0;
  for(const node of nearby){
    const row=action(list,'<i>'+icon('map-pin')+'</i><span>'+esc(titleFor(node))+'</span>'+icon('chevron-right'),
      ()=>pick(node),{className:'row nearbyStart'});
    row.setAttribute('aria-describedby',prompt.id);
  }
  action(list,'<i>'+icon('arrow-left')+'</i><span>Back to search</span>',()=>{
    list.replaceChildren(...all);
    list.scrollTop=0;
    button.focus({preventScroll:true});
  },{className:'row allStarts'});
  list.querySelector('button').focus({preventScroll:true});
}

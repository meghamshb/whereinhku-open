import {byCode,getPlace,mainCampus} from './places.js';
import {nodes} from './network.js';

// A retired campus link opens the Main Campus overview. Keep a valid
// destination when only the departure is outside the release area.
export function campusAddress(url){
  if(url.searchParams.has('flat'))url.searchParams.delete('flat');
  const hash=new URLSearchParams(url.hash.slice(1));
  const away=item=>item&&!mainCampus(item);
  const offMap=key=>{
    const place=getPlace(key);
    const node=nodes.get(key);
    return place?away(place):node&&node.zone!=='campus';
  };
  let changed=false;
  for(const params of [url.searchParams,hash]){
    for(const key of ['zone','region','campus']){
      if(!params.has(key)||/^(campus|main|centennial)$/i.test(params.get(key)))continue;
      params.delete(key);
      if(params===hash)changed=true;
    }
  }
  if(away(byCode.get(hash.get('room')))||away(getPlace(hash.get('place')))){
    url.hash='';
    return url;
  }
  if(away(byCode.get(hash.get('from')))||away(byCode.get(hash.get('fromRoom')))||offMap(hash.get('fromNode'))){
    for(const key of ['from','fromRoom','fromNode','fromDoor','part'])hash.delete(key);
    changed=true;
  }
  if(offMap(hash.get('via'))){hash.delete('via');changed=true}
  if(changed)url.hash=hash.toString();
  return url;
}

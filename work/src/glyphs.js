// One symbol per kind of place, the same in lists, cards and map labels.
// The artwork is added to the stylesheet by build.mjs.
const known={
  LE:'library',LIB:'library',LIBG:'library',LBOW:'library',CWLC:'people-community',
  MB:'building-government',mbFront:'building-government',GH:'home',EH:'home',MH:'home',
  A1:'train',A2:'train',B2:'train',C1:'train',SYS:'tree',LILY:'tree',FOUNTAIN:'tree',
  RHT:'mic',CYCC:'mic',PPDH:'heart'
};
const byIcon={utensils:'food',coffee:'food',store:'building-store',landmark:'building-government',
  trees:'tree','book-open':'library',armchair:'people-community'};
export function glyph(item,host){
  if(item.code)return 'board';
  if(known[item.id])return known[item.id];
  if(item.id?.startsWith('QM')||!item.poi&&!item.food&&item.zone==='sassoon')return 'heart';
  if(item.food)return 'food';
  if(item.poi)return byIcon[item.icon]||'location-ripple';
  return 'building';
}
export const tile=name=>'<i class="tile g-'+name+'"></i>';

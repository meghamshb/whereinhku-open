// ITS supplies colour names. These sRGB swatches and their distribution are
// approximations for recognition, never evidence of a location or entrance.
export const pigments={
  black:0x353939,grey:0x797d7e,red:0xb52330,blue:0x326e9f,green:0x4b9661,
  'dark red':0x81212c,brown:0x714835,mustard:0xd59d30,yellow:0xf5bd2c,orange:0xe87227,
  'sky blue':0x65b1da,'light green':0xafca56,'dark blue':0x163e6d,'dark brown':0x503329,
  'dark cyan':0x197077,'royal blue':0x2555a1,'dark grey':0x4b4f57,beige:0xdcc3a0,
  purple:0x88469b,'light red':0xef615a,'dark green':0x1b5f3c,crimson:0x991733,
  'orange red':0xe84826,white:0xf1efeb,'emerald green':0x167153,peru:0xb57946,
  maroon:0x721937,burlywood:0xd4af80
};
export const swatch=name=>'#'+(pigments[name]??0x969e98).toString(16).padStart(6,'0');
export function chairShade(item,row,column,fallback){
  const shades=item?.appearance?.seats;
  if(!shades?.length)return fallback;
  const index=shades.length===1?0:item.seating==='loose'||shades.length>2?
    Math.floor(Math.abs(Math.sin(402.15*row+19.58*column)*136.65))%shades.length:
    Math.floor(row/2)%shades.length;
  return pigments[shades[index]]??fallback;
}
export function colourList(colours){
  return colours.length<2?colours[0]:colours.slice(0,-1).join(', ')+' and '+colours.at(-1);
}
export function roomDetails(item){
  const a=item.appearance||{},seats=a.seats?.length?colourList(a.seats)+' seats':'';
  const facts=[seats,a.curtain?a.curtain+' curtains':a.blinds?'blinds':'',a.carpet?'carpet':'',a.tables?'tables':'',
    a.boards?.replace(/^[2-9] .*board$/g,v=>v+'s')].filter(Boolean).join(' · ');
  return facts?facts[0].toUpperCase()+facts.slice(1):'';
}

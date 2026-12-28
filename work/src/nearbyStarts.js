// Only rank approaches already cleared for public routing. Horizontal distance
// cannot distinguish stacked decks, so the visitor chooses the actual start.
export function nearbyStarts(coords,candidates){
  const {latitude,longitude,accuracy}=coords??{};
  if(![latitude,longitude,accuracy].every(Number.isFinite)||accuracy<=0||accuracy>100||
     Math.abs(latitude)>90||Math.abs(longitude)>180){
    return {status:'inaccurate',suggestions:[]};
  }
  const lon=longitude-114.137,lat=latitude-22.283;
  if(longitude<114.130||longitude>114.144||latitude<22.278||latitude>22.288)return {status:'outside',suggestions:[]};

  // Linearize scripts/places.py's EPSG:4326 -> 2326 projection around campus.
  // Derivatives in metres/degree from central differences at +/- 0.00001°.
  const east=158.706003+103056.10123*lon+29.18866*lat;
  const north=13.796587-27.16476*lon+110734.20740*lat;
  const suggestions=[];
  for(const item of candidates){
    const xyz=item?.xyz;
    if(!Number.isFinite(xyz?.[0])||!Number.isFinite(xyz[2]))continue;
    const metres=Math.hypot(east-xyz[0],north+xyz[2]);
    if(metres<=150)suggestions.push({item,metres});
  }
  suggestions.sort((a,b)=>a.metres-b.metres);
  return {status:suggestions.length?'ok':'outside',suggestions:suggestions.slice(0,3)};
}

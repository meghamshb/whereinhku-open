import assert from 'node:assert/strict';
import {nearbyStarts} from '../src/nearbyStarts.js';

// Independent pyproj 3.8 controls across and beyond Main Campus.
// Transformer.from_crs(4326,2326,always_xy=True).transform(lon,lat)
// minus (832000,816000), as in scripts/places.py. These bound numerical
// discrepancies at the samples only, not GPS or mapped entrance accuracy.
const controls=[
  [22.278,114.130,-562.858304,-539.667456],
  [22.283,114.130,-562.686729,14.003450],
  [22.288,114.130,-562.515116,567.674696],
  [22.278,114.137,158.560076,-539.874281],
  [22.288,114.137,158.851963,567.467794],
  [22.278,114.144,879.978410,-540.047691],
  [22.283,114.144,880.098690,13.623144],
  [22.288,114.144,880.218996,567.294319],
];
const errors=controls.map(([latitude,longitude,e,n])=>{
  const result=nearbyStarts({latitude,longitude,accuracy:10},[{xyz:[e,0,-n]}]);
  assert.equal(result.status,'ok');
  return result.suggestions[0].metres;
});
assert(Math.max(...errors)<.04);

const fix={latitude:22.28346287598,longitude:114.13672316374,accuracy:100};
const a2=Object.freeze({xyz:[130.1895,91.065,-65.0605]});
const anotherLevel={xyz:[130.1895,55,-65.0605]};
const near={xyz:[136,91,-65]},far={xyz:[150,91,-65]};
const candidates=Object.freeze([far,near,a2,anotherLevel,null,{xyz:[NaN,0,0]}]);
const {status,suggestions}=nearbyStarts(fix,candidates);
assert.equal(status,'ok');
assert.equal(suggestions.length,3);
assert.equal(suggestions[0].item,a2);
assert.equal(suggestions[1].item,anotherLevel);
assert.equal(suggestions[2].item,near);
assert(suggestions[0].metres<.01);
assert.equal(nearbyStarts(fix,[{xyz:[280,0,-65]}]).status,'ok');
assert.equal(nearbyStarts(fix,[{xyz:[281,0,-65]}]).status,'outside');
assert.deepEqual(nearbyStarts(fix,[]),{status:'outside',suggestions:[]});
assert.equal(nearbyStarts({...fix,latitude:23},candidates).status,'outside');
for(const invalid of [null,{},...[0,-1,100.1,NaN,Infinity,'10'].map(accuracy=>({...fix,accuracy})),
  {...fix,latitude:NaN},{...fix,longitude:Infinity},{...fix,latitude:91},{...fix,longitude:181}]){
  assert.deepEqual(nearbyStarts(invalid,candidates),{status:'inaccurate',suggestions:[]});
}
console.log('Nearby starts passed. Maximum control error (m)',Math.max(...errors));

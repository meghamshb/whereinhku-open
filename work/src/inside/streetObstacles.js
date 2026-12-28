import {lockerFootprints} from './podiumLockers.js';

// Plan-local metres at the actual district geometry. Meng Wah's 4/F
// south-wing drawing puts the opening 57 cm south of MW:bank. The
// separate common-area model has its own doors and stays in local space.
function padded(x0,x1,z0,z1){
  const r=.218;
  return [[x0-r,z0-r],[x1+r,z0-r],[x1+r,z1+r],[x0-r,z1+r]];
}
export const streetObstacles={
  CPD_3:lockerFootprints,
  // scripts/precinct/mw_core.py opened(...,1.103,True), measured after
  // the MW_4 transform. The short pulls point away from the passage.
  MW_4:[
    padded(1.038,2.150,7.948,8.002),padded(1.144,1.188,7.868,7.912),
    padded(1.038,2.150,10.018,10.072),padded(1.144,1.188,10.108,10.152)
  ]
};

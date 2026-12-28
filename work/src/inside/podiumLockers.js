// The walls beside 3.15 and 3.16 belong to 3.14 and 3.17 on the
// Exam Office drawing. TALIC shows a run of silver lockers on each face.
// The exact count and dimensions are estimated. All coordinates here use
// the CPD_3 drawing so the cutaway and the live campus use the same fit.
const rows=[
  {wall:10.015,side:1},
  {wall:15.066,side:-1}
];
// The diagonal link from 3.04 cuts the west corner on the way to 3.15.
// End the banks before that turn, even though the wall continues.
const start=-18.7,end=-16.18,span=end-start,centre=(start+end)/2;
const margin=.22;
export const lockerFootprints=rows.map(({wall,side})=>{
  const x=wall+side*(.457+margin);
  return [[wall,start-margin],[x,start-margin],[x,end+margin],[wall,end+margin]];
});

export function podiumLockers(b){
  for(const {wall,side} of rows){
    const face=[side,0];
    function fit(z,h,front,w,height,d,colour,key='metal'){
      b.box([wall+side*(front-d/2),z],h,w,height,d,colour,key,face);
    }
    fit(centre,.094,.409,span-.063,.026,.262,0x302f30);
    for(const z of [start+.14,end-.14])fit(z,.042,.342,.066,.084,.068,0x292b2d);
    fit(centre,.928,.422,span,1.662,.312,0x565858);
    fit(centre,1.764,.447,span+.014,.029,.341,0xcacbc3);
    const step=span/6;
    for(let i=0;i<6;i++)for(let j=0;j<3;j++){
      const z=start+(i+.5)*step,y=.375+j*.548;
      // A control panel occupies the two lower compartments.
      if(side>0&&i===4&&j<2)continue;
      fit(z,y,.444,step-.009,.538,.025,0xd6d6ce);
      fit(z+side*.145,y+.205,.451,.061,.022,.008,0x494f51);
    }
    if(side===1){
      const z=start+step*4.5;
      fit(z,.65,.445,step-.009,1.087,.024,0xa6a9a7);
      fit(z,.843,.449,.33,.319,.016,0x23292b);
      fit(z,.85,.452,.284,.241,.005,0xbcd1da,'solid');
      fit(z,.492,.454,.113,.119,.02,0xe6b03d,'solid');
      fit(z,1.134,.449,.19,.053,.008,0x8c302c,'solid');
    }
  }
}

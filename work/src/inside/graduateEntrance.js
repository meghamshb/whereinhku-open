// Graduate House, HKU Social Sciences step 10. The name is on the
// projecting silver panel to the right of the oak opening.
export function graduateEntrance(b,n,at,part,sign,w){
  const oak=0xb5713d,steel=0xc8c8be,dark=0x2b2929;
  const half=w/2,plate=half+.651;
  part(0,1.191,-.077,w+.102,2.382,.087,0x363635);
  part(0,.081,.066,w,.162,.253,0x555757);
  for(const s of [-1,1])part(s*(half+.047),1.197,.359,.105,2.394,.748,oak,'walnut');
  part(.021,2.502,.307,w+.404,.241,.913,0x553623,'walnut');
  part(.021,2.471,.769,w+.42,.217,.017,dark,'metal');
  for(const x of [-half+.072,0,half-.072]){
    b.post(at(x,.703),2.335,.098,.049,steel,'brushed');
    b.post(at(x,.703),2.283,.017,.052,0xffecbe,'lamp');
  }
  // One door folded back, the other carries the notices and long pull.
  part(-half+.034,1.187,half*.498,.078,2.324,half,oak,'walnut');
  part(-half+.082,.623,half-.086,.017,1.201,.128,steel,'brushed');
  b.post(at(-half+.172,half-.086),.653,1.079,.029,steel,'brushed');
  part(half/2,1.187,.062,half-.028,2.324,.051,oak,'walnut');
  part(.095,.623,.096,.15,1.201,.019,steel,'brushed');
  b.post(at(.095,.172),.653,1.079,.029,steel,'brushed');
  for(const h of [.135,1.146]){
    part(-half+.119,h,half-.086,.096,.026,.026,steel,'brushed');
    part(.095,h,.137,.026,.026,.094,steel,'brushed');
  }
  for(const x of [.304,.569]){
    part(x,1.479,.094,.249,.169,.009,0xf9f9ed);
    for(let i=0;i<4;i++)part(x,1.531-.029*i,.101,.178-.049*(i%2),.008,.006,0x9d9b9b);
  }
  part(plate,1.278,.385,1.128,2.556,.77,0x777f7e,'metal');
  for(let i=0;i<43;i++)part(plate+(i-21)*.025,1.278,.774,.013,2.497,.027,0xbac0be,'brushed');
  part(plate,1.334,.811,1.078,.311,.028,dark);
  sign(plate,1.344,.831,1.04,.211,(c,W,H)=>{
    c.fillStyle='#f7f1df';
    c.textAlign='left';
    c.font='600 '+H*.39+'px sans-serif';
    c.fillText('王賡武講堂',W*.023,H*.367,W*.6);
    c.font='600 '+H*.291+'px Georgia, serif';
    c.fillText('WANG GUNGWU LECTURE HALL',W*.023,H*.818,W*.954);
  });
}

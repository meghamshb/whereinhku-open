// Shallow painted conduits and switch boxes beside the teaching boards
// in the ITS views of EH101, JLG01 and TT403/404.
export function boardServices(b,x,h){
  const cream=0xe8e2d3;
  for(const dx of [-.042,.042]){
    b.box([x+dx,.019],h/2,.026,h,.034,cream,'labPaint');
    for(const y of [.46,1.79,h-.45])b.box([x+dx,.024],y,.048,.023,.045,0xafada3,'metal');
  }
  b.box([x,.054],1.36,.213,.267,.064,0xb5b1a7,'metal');
  b.box([x,.09],1.36,.196,.249,.029,cream,'labPaint');
  for(const dx of [-.047,.047]){
    b.box([x+dx,.11],1.408,.061,.076,.016,0x898880);
    b.box([x+dx,.122],1.408,.046,.057,.016,0xf6f5f1);
    b.box([x+dx,.112],1.292,.054,.039,.018,0x494844);
  }
}

// Keep the feet inside the existing front setback, including when
// the movable board is parked on the short return beside the door.
export function mobileBoard(b,x,width=1.138){
  const paint=0xedece6,steel=0xc8c6bc;
  b.box([x,.208],1.36,width,.866,.047,0x999b93,'metal');
  b.box([x,.237],1.36,width-.038,.828,.017,0xf6f8f4,'labPaint');
  b.box([x,.255],.93,width-.008,.03,.111,steel,'brushed');
  b.box([x,.21],.602,width-.033,.035,.031,paint,'labPaint');
  for(const side of [-1,1]){
    const u=x+side*(width/2-.019);
    b.box([u,.211],.498,.036,.871,.036,paint,'labPaint');
    b.box([u,.175],.075,.044,.035,.273,steel,'metal');
    for(const z of [.08,.274])b.box([u,z],.032,.043,.064,.059,0x363737,'metal');
    b.box([x+side*.128,.282],.956,.133,.021,.021,side<0?0x344772:0xb73639);
  }
}

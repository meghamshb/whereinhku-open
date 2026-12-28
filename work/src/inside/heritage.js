// Finishes based on Estates Office accessibility photos of the Main Building.
// Door centres and widths still come from the traced conference/teaching plans.
import {Shape} from 'three';
const dark=0x493120,walnut=0x794533,ivory=0xfff7e7,brass=0xbc9156;
function arc(b,at,x,y,z,r,thickness,col){
  let last;
  for(let i=0;i<=28;i++){
    const angle=Math.PI*i/28;
    const p=at(x+r*Math.cos(angle),z);
    const end=[p[0],y+r*Math.sin(angle),p[1]];
    if(last)b.pipe(last,end,thickness,col);
    last=end;
  }
}
function fanlight(b,at,part,x,w,h,z){
  // Small-pane arched transom.
  for(let j=0;j<22;j++){
    const offset=(j-10.5)*w/22;
    const rise=Math.sqrt(w*w*.25-offset*offset);
    part(x+offset,h+rise*.5,z,w/22+.002,rise,.022,0x476265,'glass');
  }
  for(let i=-2;i<=2;i++){
    const rise=Math.sqrt(w*w*.25-(i*w*.173)**2);
    part(x+i*w*.173,h+rise*.5,z+.014,.031,rise,.041,dark);
  }
  for(const [pad,thickness,col] of [[-.012,.079,dark],[.051,.044,walnut],[.122,.088,ivory]]){
    arc(b,at,x,h,z+.015,w/2+pad,thickness,col);
  }
  part(x,h+w*.5+.09,z+.091,.138,.219,.062,0xf0dfc9);
}
// The outer and inner pairs in Loke Yew Hall are separate. Only the
// central pair on the auditorium side has a grille over glazed panels.
export function hallLeaves(part,w,glazed){
  const leaf=w/2;
  part(0,2.365,.119,w+.319,.207,.209,dark,'walnut');
  for(const s of [-1,1]){
    const x=s*leaf/2;
    part(s*(leaf+.047),1.144,.097,.122,2.29,.271,walnut,'walnut');
    part(x,1.136,.011,leaf-.017,2.245,.152,dark,'walnut');
    if(glazed){
      part(x,1.283,.093,leaf-.21,1.682,.028,0x98816b,'glass');
      for(let i=-1;i<=1;i++)part(x+i*(leaf-.21)/3,1.281,.121,.028,1.686,.045,walnut);
      for(let i=0;i<6;i++)part(x,.614+i*.274,.121,leaf-.21,.027,.042,walnut);
    }else{
      for(const y of [.53,1.185,1.857]){
        part(x,y,.097,leaf-.198,.508,.05,0x9e663c,'walnut');
        part(x,y,.132,leaf-.269,.424,.031,0x693923,'walnut');
      }
    }
    part(s*.099,1.113,.223,.036,.522,.047,brass,'metal');
    for(const h of [.857,1.369])part(s*.099,h,.178,.062,.048,.118,brass,'metal');
  }
}

export function oldMain(b,n,at,part,sign,w,code,active,side,space){
  const ground=code==='MBG07',white=code==='MB217',plain=code==='MB218';
  const h=ground?2.413:2.315;
  const count=w>1.23?2:1;
  const frame=ground?0x553326:0xf4efdc;
  const mat=white?ivory:ground?0x67382a:0xb77955;
  part(0,h*.5,ground?-.135:.023,w+.076,h,.151,dark);
  part(0,h+.036,.104,w+.216,.153,.164,frame);
  for(let k of [-1,1]){
    part(k*(w*.5+.043),h*.5,.114,.117,h,.132,frame);
    part(k*(w*.5+.097),h*.5,.183,.029,h,.041,ground?walnut:0xe5d8c6);
    part(k*(w*.5+.039),.156,.133,.137,.312,.164,frame);
    for(let y of [.345,1.193,2.12])part(k*(w*.5-.011),y,.171,.021,.146,.027,brass,'metal');
  }
  part(0,.024,.133,w+.217,.048,.36,0xbbab94);
  for(let i=0;i<count;i++){
    const unit=w/count,x=unit*(i-(count-1)/2),sg=i?1:-1;
    part(x,h/2+.006,ground?-.012:.121,unit-.023,h-.048,.067,mat,white?'solid':'walnut');
    const style=white?0xc7bea7:0x6b4630;
    if(ground){
      panelLeaf(part,x,unit);
    }else if(!plain){
      const inner=unit-.161;
      for(const [y,t] of [[.31,.323],[.888,.711]]){
        part(x,y,.161,inner+.057,t+.067,.024,style);
        part(x,y,.181,inner,t,.036,mat,white?'solid':'walnut');
      }
      part(x,1.792,.17,inner+.058,.793,.024,style);
      part(x,1.794,.19,inner,.744,.027,0x475e57,'glass');
      part(x,1.796,.205,.029,.75,.031,white?ivory:walnut);
      for(const y of [1.689,1.926])part(x,y,.205,inner,.028,.029,white?ivory:walnut);
    }
    const grip=x+sg*(count===2?.089-unit*.5:unit*.5-.102);
    if(ground){
      part(grip,.973,.046,.064,.117,.025,brass,'metal');
      part(grip,.973,.066,.045,.084,.033,0x654c35,'metal');
      continue;
    }
    part(grip,1.094,.196,.057,.405,.038,dark,'metal');
    for(const y of [.973,1.216])part(grip,y,.239,.034,.03,.097,brass,'metal');
    b.post(at(grip,.279),1.095,.276,.028,plain?dark:brass,'metal');
  }
  const label=(dx,y,z,wide)=>{
    sign(dx,y,z,wide,.237,(c,W,H)=>{
      c.fillStyle='#49352c';c.fillRect(0,0,W,H);c.strokeStyle='#d4b679';c.lineWidth=3;
      c.strokeRect(6,6,W-12,H-12);c.textAlign='center';c.textBaseline='middle';
      c.font='600 '+H*.465+'px Georgia, serif';c.fillStyle='#f7e6c1';
      c.fillText(code.replace(/^MB/,''),W*.5,H*.538,W*.85);
    });
  };
  if(ground){
    part(0,2.349,.104,w-.009,.17,.042,0x54311d,'walnut');
    part(.311,1.152,.089,.191,.156,.012,0xe7d7bd);
    part(.311,1.201,.097,.178,.035,.009,0x354960);
    part(.311,1.027,.089,.094,.067,.012,0xe7d7bd);
    for(let i=0;i<4;i++)part(.311,1.16-i*.017,.098,.147,.005,.007,0x5e5141);
    fanlight(b,at,part,0,w,h+.097,.176);
    // Arched side window, fixed plaque and round window by the stair.
    const x=-2.421;
    part(x,1.787,.15,2.629,3.572,.23,0xf2debf);
    part(x,1.63,.29,1.272,1.674,.098,dark);
    part(x,1.63,.348,1.11,1.559,.062,0xb7cbcd,'frost');
    part(x,.791,.366,1.413,.145,.213,walnut);
    for(const s of [-1,1])part(x+s*.572,1.625,.385,.052,1.63,.041,walnut);
    fanlight(b,at,part,x,1.194,2.448,.349);
    plaqueAndBoard(b,at,n,part,sign);
  }else{
    if(!plain){
      part(0,2.589,.128,w+.14,.393,.087,frame);
      for(let i=0;i<4;i++)part(w*(i-1.5)*.249,2.59,.176,w*.219,.328,.048,0x454b48,'glass');
      part(0,2.838,.144,w+.293,.134,.125,frame);
    }
    if(space>.716)label((plain?-1:side)*(w/2+.427),1.64,.164,.432);
    else label(0,2.366,.215,.449);
  }
  if(active)part(0,.056,.346,w+.239,.022,.064,0xc43e2e);
}


function panelLeaf(part,x,unit){
  for(const s of [-1,1]){
    const edge=x+s*(unit*.5-.049);
    part(edge,1.19,.039,.074,2.338,.047,0x512d20,'walnut');
  }
  for(const [y,h] of [[.302,.345],[1.072,1.002]]){
    const w=unit-.184;
    part(x,y,.041,w+.059,h+.061,.035,0x4e271b);
    part(x,y,.059,w+.034,h+.035,.021,0x814e2e,'walnut');
    part(x,y,.066,w,h,.015,0x653521,'walnut');
  }
  part(x,1.943,.027,unit-.127,.586,.033,0x402218);
  for(const s of [-1,1])for(const t of [-1,1]){
    part(x+s*(unit-.142)*.244,1.943+t*.137,.052,(unit-.221)*.5,.241,.014,0x525449,'glass');
  }
}

function plaqueAndBoard(b,at,n,part,sign){
  // The left fixture commemorates the laying of the foundation stone.
  // The display uses an abbreviated inscription, not a transcript.
  const x=-1.302;
  part(x,1.674,.41,.852,.662,.051,dark);
  part(x,1.67,.444,.765,.541,.029,0x826447,'brushed');
  for(let i=0;i<=24;i++){
    const u=i/24;
    part(x+.803*(u-.5),2.003+Math.sin(Math.PI*u)**2*.07,.423,.037,.052,.059,0x543324,'walnut');
  }
  sign(x,1.671,.461,.683,.484,(c,W,H)=>{
    c.textAlign='center';c.shadowColor='#34291d';c.shadowOffsetY=1;c.fillStyle='#d7be89';
    for(const [row,size,text] of [[.163,.091,'THIS FOUNDATION STONE'],[.312,.068,'WAS LAID BY'],
        [.486,.111,'SIR FREDERICK LUGARD'],[.654,.075,'HONG KONG'],[.846,.091,'16 MARCH 1910']]){
      c.font='500 '+H*size+'px Georgia,serif';c.fillText(text,W*.5,H*row,W*.948);
    }
  });

  // Main Building counter image. The small printed room slip reads MG07.
  const u=1.256;
  part(u,1.483,.136,.547,.661,.055,0x382514,'walnut');
  part(u,1.483,.168,.49,.609,.018,0x142e25);
  for(const [dx,y,k] of [[-.124,1.619,0],[.128,1.292,1]]){
    part(u+dx,y,.185,.176,.159,.013,k?0xb2b991:0x57796a);
    part(u+dx,y-.033,.195,.176,.061,.012,k?0x6a8872:0xd6c188);
  }
  part(u+.084,1.561,.188,.125,.236,.014,0xe5dbc7);
  part(.917,1.334,.17,.083,.218,.09,0xd8d1bb);
  part(.917,1.353,.221,.061,.074,.018,0x81b3b6,'lamp');
  part(u-.119,1.282,.193,.219,.134,.011,0xe8dfd1);
  sign(u-.119,1.282,.202,.211,.126,(c,W,H)=>{
    c.textAlign='center';c.fillStyle='#402d24';c.font='600 '+H*.619+'px Georgia,serif';c.fillText('MG07',W*.5,H*.744,W*.93);
  });
  for(const [radius,z,col] of [[.459,.145,0xe9d1a7],[.416,.167,0xffedca],[.389,.185,0x382c24],[.34,.19,0x454e46]]){
    const ring=new Shape();ring.absarc(0,0,radius,0,2*Math.PI,false);
    b.relief(at(1.798,z),2.41,n,ring,1,1,.028,col,'solid');
  }
  for(let i=-2;i<=2;i++){
    const size=Math.sqrt(.668**2-(i*.233)**2);
    part(1.798+i*.1165,2.41,.221,.012,size,.013,dark,'metal');
    part(1.798,2.41+i*.1165,.224,size,.012,.013,dark,'metal');
  }
  for(let i=0;i<4;i++){
    const angle=i*Math.PI/2;
    b.box(at(1.798+.416*Math.cos(angle),.223),2.41+.416*Math.sin(angle),.187,.124,.098,ivory,'solid',n,angle);
  }
  // The green felt panel sits beside the round light, below its lower key.
  part(2.461,1.027,.131,1.798,1.519,.086,0x184238);
  part(2.461,1.786,.153,1.821,.045,.091,0x453325,'walnut');
  // Steel counter stand and the low red reading board beside it. Their
  // notices vary by event, so only the room slip above is transcribed.
  b.post(at(1.284,.53),.027,.049,.327,0x89877b,'brushed');
  b.post(at(1.284,.53),.524,1.012,.023,0xaba796,'brushed');
  part(1.284,1.061,.532,.372,.274,.021,0x615e55,'metal');
  part(1.284,1.061,.551,.347,.249,.019,0xe4dcc9);
  part(1.17,1.107,.568,.052,.081,.013,0x8e4731);
  for(let j=0;j<4;j++)part(1.32,1.128-j*.038,.567,.198,.012,.013,0x675249);
  for(const offset of [-.241,.241]){
    b.post(at(1.977+offset,.421),.638,1.276,.024,0x594c41,'metal');
    b.post(at(1.977+offset,.758),.367,.734,.027,0x594c41,'metal');
  }
  const yaw=Math.atan2(...n);
  for(const [z,y,w,h,d,col,key] of [[.59,.997,.52,.682,.053,0x5b483a,'metal'],
      [.621,1.015,.457,.618,.018,0x962c1d,'solid'],[.655,1.008,.315,.209,.015,0xe8ddc9,'solid']]){
    b.cushion(at(1.977,z),y,w,h,d,col,key,yaw,-.54);
  }
  part(1.823,1.527,.184,.348,.422,.019,0xe3dacd);
  part(1.727,1.671,.198,.119,.099,.013,0x514c4a);
  part(1.887,1.689,.198,.162,.042,.013,0x393636);
  for(let j=0;j<7;j++)part(1.819,1.587-j*.027,.2,j%3?.296:.247,.009,.012,0x6e625b);
  for(let i=0;i<18;i++){
    const t=i*.817;
    const point=at(2.844+Math.sin(t)*.122,.675+Math.cos(t)*.13);
    b.leaf(point,1.071+(i%5)*.138,.48,.256,.265,i%2?0x395a24:0x526930);
  }
  b.post(at(2.844,.657),.201,.399,.343,0x752e24);
  b.post(at(2.844,.657),.61,.649,.046,0x634525);
}

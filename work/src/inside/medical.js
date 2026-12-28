// Architectural details visible in HKUMed visitor guides and the Medical
// Library's public floor diagram. Routes and door anchors come from the plan.
import {add,bounds,edges,dist,unit,diff} from './batch.js';
import {pair} from './entrances.js';
import {seat} from './furniture.js';
import {sign,downlight} from './fixtures.js';

const brown=0x956044,forward=[0,1];
const text=(ctx,w,h,y,msg,scale,colour,weight=660)=>{
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=weight+' '+scale*h+'px Inter, Helvetica, sans-serif';
  ctx.fillStyle=colour;ctx.fillText(msg,w/2,y*h,w*.976);
};

function seminar(b,above,group,plan){
  const {c}=bounds(plan.blocks[0].outline);
  // The two department leaves are wayfinding context, not a clickable door.
  const at=(x,z)=>[-.815+x,-4.075+z];
  pair(b,at,forward,2.093,0xbabfbe);
  const wallX=bounds(plan.blocks[2].outline).x0;
  sign(group,[wallX-.066,-.874],[-1,0],1.552,2.214,.647,(g,w,h)=>{
    g.shadowColor='#201c179b';g.shadowOffsetY=3.5;g.shadowOffsetX=1;
    text(g,w,h,.201,'Department of Surgery',.236,'#122f2b');
    text(g,w,h,.472,'The University of Hong Kong',.208,'#122f2b');
    text(g,w,h,.797,'香 港 大 學 外 科 學 系',.264,'#172927',740);
  },3.42);
  b.box([wallX-.056,-3.227],1.113,.076,2.211,1.065,0xe8e6da);
  b.box([wallX-.096,-3.042],1.486,.037,.553,.154,0x788989,'glass');
  const panel=bounds(plan.blocks[2].outline);
  b.box([panel.c[0],1.3,panel.y1+.031],1.304,2.6,.072,0xeeb73a);
  sign(group,[panel.c[0],panel.y1+.075],forward,1.293,2.566,2.563,(g,w,h)=>{
    g.fillStyle='#e6a32c';g.fillRect(0,0,w,h);
    text(g,w,h,.138,'←',.217,'#fffaef',820);
    g.fillStyle='#172d3c';g.fillRect(0,h*.276,w,h*.501);
    text(g,w,h,.353,'9/F',.098,'white');
    g.fillStyle='#ede3ce';g.fillRect(.021*w,.44*h,w*.96,h*.302);
    text(g,w,h,.534,'Department of Surgery',.063,'#263330');
    text(g,w,h,.646,'L9-53    Seminar Room',.054,'#263330',510);
  },1);
  for(const z of [-2.774,-.105,2.514])above.box([-.814,z],2.861,1.344,.085,.507,0xfffadf,'lamp');
  above.box([-.816,c[1]+3.137],2.93,2.737,.089,7.4,0xebeae3,'ceiling');
}
function administration(b,above,group,top,plan){
  // Timber battens wrap the landing. Keep the rail open to the stairwell.
  for(const [index,obj] of plan.blocks.entries()){
    const rail=index===2;
    const height=rail?1.036:2.672;
    if(!rail)b.plate(obj.outline,height,brown);
    edges(obj.outline,(a,z,len,dir)=>{
      b.strip(a,z,height*.5,height,.051,rail?0x8b918c:0x663f2c,rail?'brushed':'oak');
      if(!rail)above.strip(a,z,3.167,1.015,.058,0x88583b,'oak');
      else b.strip(a,z,height+.012,.064,.123,0xa77659,'oak');
      const count=Math.ceil(len/(rail?.146:.113));
      for(let i=0;i<count;i++){
        const p=add(a,dir,len*(i+.5)/count),normal=[-dir[1],dir[0]];
        b.box(p,height/2,.043,height,.17,rail?0xd0d1d0:brown,rail?'brushed':'walnut',normal);
        if(!rail)above.box(p,3.167,.043,1.015,.17,brown,'walnut',normal);
      }
    });
  }
  // Abstract framed silhouettes preserve the portrait gallery as a visual cue.
  const edge=plan.blocks[0].outline.slice(4,9);
  edges(edge,(a,z,len,dir)=>{
    const n=[dir[1],-dir[0]],count=Math.max(1,Math.round(len/.493));
    for(let i=0;i<count;i++)for(const y of [1.015,1.732]){
      const p=add(add(a,dir,len*(i+.5)/count),n,.109);
      b.box(p,y,.421,.566,.054,0x352b28,'walnut',n);
      b.box(add(p,n,.033),y,.426-.072,.493,.024,0x546066,'solid',n);
      const face=add(p,n,.067);
      b.oval(face,y+.073,.145,.186,.081,0xb49777);
      b.oval(face,y-.118,.268,.175,.099,0x232d32);
      b.box(face,y-.226,.296,.028,.009,0xb5a277,'metal',n);
    }
  },false);
  for(const x of [1.3,2.47,3.71])downlight(top,above,[x,1.457],3.456,forward,.285);
}
function theatre(b,above,group){
  // Glass, green carpet and distinct islands on the stepped floor.
  for(let i=0;i<8;i++){
    const z=-.337-i*1.227,h=.052+i*.136;
    b.box([0,z],h/2,12.59,h,1.234,i%2?0xa7bf8e:0xacc596,'fabric');
    for(const side of [-1,1])for(let j=0;j<4;j++){
      const x=side*(.99+j*.767);
      seat(b,[x,z],[0,-1],h,0x747773,true,.543,'fixed');
      b.box([x,z-.179],h+.911,.542,.264,.079,0x686d6b,'fabric');
    }
  }
  for(let j=0;j<=8;j++){
    const x=(j-4)*1.566;
    b.box([x,1.403,.712],1.349,.027,2.704,.056,0x727872,'metal');
    if(j===8)continue;
    sign(group,[x+.78,.733],forward,1.39,1.554,2.73,(g,w,h)=>{
      g.fillStyle='#b0d9d632';g.fillRect(0,0,w,h);
      g.fillStyle='#ffffff50';g.fillRect(0,.485*h,w,.023*h);
    },.57).material.depthWrite=false;
  }
  for(let j=0;j<3;j++){
    const r=2.035-j*.38,height=.321+j*.336;
    b.post([-4.14,3.731],height/2,height,2*r,0xd29c76,'oak');
  }
  for(const x of [-4.659,4.659]){
    b.post([x,-5.862],1.336,2.668,.571,0xeae8dd);
    above.post([x,-5.862],3.155,1.063,.571,0xeae8dd);
  }
  for(let j=0;j<4;j++)above.box([0,-.466-2.644*j],3.483,12.593,.211,.451,0xefe9db,'lamp');
  above.box([0,.684],3.093,12.472,.899,.204,0xd1d2c7,'brushed');
}
export function medicalDetails(b,above,group,top,plan){
  if(plan.id==='WMW_G')return concourse(b,above,group,plan);
  switch(plan.theme){
    case 'surgery':return seminar(b,above,group,plan);
    case 'admin':return administration(b,above,group,top,plan);
    case 'telemedicine':return theatre(b,above,group);
    case 'skills':{
      const p=plan.rooms[0].doors[0].at;
      sign(group,[p[0]-2.085,p[1]+1.817],forward,1.517,1.438,.695,(g,w,h)=>{
        text(g,w,h,.33,'Department of Surgery',.154,'#38564f');
        text(g,w,h,.54,'Surgical Skills Centre',.151,'#38564f');
        text(g,w,h,.771,'外 科 技 術 培 訓 中 心',.143,'#38564f');
      },2.07);
      return;
    }
  }
}


// HKUMed visitor photographs show four changing portrait displays along
// the arc. Keep the screens within the wall, clear of the vestibule doors.
// Use original abstract artwork rather than publishing time-sensitive notices.
function display(c,w,h,index){
  const tint=['#297886','#646896','#35608c','#745c80'][index];
  const bg=c.createLinearGradient(0,h*.3,w*.9,h);
  bg.addColorStop(0,'#f1f1ea');bg.addColorStop(.62,'#c3e3e5');bg.addColorStop(1,tint);
  c.fillStyle=bg;c.fillRect(0,0,w,h);
  c.fillStyle=tint;c.fillRect(0,0,w,h*.119);
  c.fillStyle='#f5f9f6';c.font='700 '+h*.052+'px Helvetica';c.fillText('HKUMed',w*.072,h*.081);
  c.fillStyle='#263447';c.font='600 '+h*.043+'px Georgia';
  c.fillText('Cheung Kung-Hai',w*.069,h*.228,w*.88);c.fillText('Lecture Centre',w*.069,h*.282,w*.86);
  c.strokeStyle=tint;c.lineWidth=h*.0032;
  for(let j=0;j<23;j++){
    c.beginPath();
    c.ellipse(w*.507,h*.611,j*h*.0068+.11*h,h*.154,
      .15*index+.147*j,0,Math.PI*2);
    c.stroke();
  }
  c.fillStyle='#133949';c.fillRect(0,h*.917,w,h*.083);
  c.fillStyle='#f6f6f2';c.font='500 '+h*.028+'px Helvetica';
  c.fillText('William M.W. Mong Block',w*.07,h*.972,w*.852);
}
function concourse(b,above,group,plan){
  // Follow the four exterior lobby walls, in order from LT1 to LT4.
  const spans=plan.blocks.slice(-4);
  for(const [i,block] of spans.entries()){
    const [a,end]=block.outline,t=unit(diff(end,a)),n=[t[1],-t[0]];
    const width=dist(a,end);
    const at=(x,d)=>add(add(a,t,x),n,d);
    const segment=(y,d,h,g,col)=>b.box(at(width*.5,d),y,width,h,g,col,'solid',n);
    segment(1.32,.052,2.64,.031,0xe2daca);
    segment(.063,.074,.126,.018,0xf3efdc);
    segment(.139,.072,.016,.016,0x9a9184);
    above.box(at(width*.5,.052),3.158,width,1.036,.031,0xe2daca,'solid',n);
    above.box(at(width*.5,.618),3.542,width,.254,1.12,0xede4d6,'solid',n);
    above.box(at(width*.5,1.194),3.479,width,.137,.041,0xb6aa97,'metal',n);
    const count=i===3?4:Math.ceil(width/2.5);
    for(let k=0;k<count;k++){
      const x=width*(k+.5)/count;
      const q=at(x,.553);
      downlight(null,above,q,3.386);
      if(k%2===0){
        const grille=at(x,1.923);
        above.post(grille,3.649,.032,.43,0xc1bcb2);
        for(let j=0;j<4;j++)above.post(grille,3.625-.008*j,.014,.377-j*.061,j%2?0xe5e1d6:0x69665f,'metal');
      }
      if(i!==3)continue;
      b.box(at(x,.113),1.571,.814,1.425,.08,0x151515,'metal',n);
      b.box(at(x,.152),1.571,.792,1.402,.015,0x222423,'metal',n);
      sign(group,at(x,.164),n,1.571,.763,1.366,(c,w,h)=>display(c,w,h,k),.559);
    }
  }
}

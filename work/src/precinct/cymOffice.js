import {sign} from '../inside/fixtures.js';
import {onPlan} from './grid.js';
import {officeWindow,porchLevel} from './cymPorchPlan.js';

// kk_yuet.upper predates the office. Its temporary noticeboard, cabinet
// and second wall cross the glazing. Keep the stair and rails in that part.
export function trimOffice(g,{place,m}){
  if(place!=='KK:connection'||m!=='paint'&&m!=='metal')return;
  const p=g.attributes.position,old=new Uint8Array(p.count);
  for(let i=0;i<p.count;i++){
    if(p.getY(i)<92.133||p.getY(i)>95.568)continue;
    const [e,n]=onPlan(p.getX(i),p.getZ(i));
    if(e>156.213&&e<159.161&&n> -44.215&&n< -43.904)old[i]=1;
  }
  const ix=g.index.array,keep=[];
  for(let i=0;i<ix.length;i+=3){
    const a=ix[i],b=ix[i+1],c=ix[i+2];
    if(!old[a]||!old[b]||!old[c])keep.push(a,b,c);
  }
  if(keep.length!==ix.length)g.setIndex(keep);
}

export function oldOfficeMark({at:[x,h,z],string}){
  if(h<93.3||h>94.46)return false;
  const [e,n]=onPlan(x,z);
  if(n< -44.05||n> -43.9)return false;
  return string==='AED'&&Math.abs(e-156.87)<.003||
    string==='2'&&Math.abs(e-158.283)<.003||
    Math.abs(e-158.056)<.003&&/^[↑←↘]/.test(string);
}

// MC_CYMAC_03 face 0. The yellow and red arrow blocks are the useful
// distinction at walking distance. Omit the old contact information.
function liftGuide(c,w,h){
  const rows=[
    ['↖','莊月明文化中心（3–5 樓）','CHONG YUET MING CULTURAL CENTRE'],
    ['↖','月明劇院','YUET MING AUDITORIUM'],
    ['↖','莊月明化學樓','CHONG YUET MING CHEMISTRY BUILDING'],
    ['↖','莊月明物理樓','CHONG YUET MING PHYSICS BUILDING'],
    ['↖','明華綜合大樓','MENG WAH COMPLEX'],
    ['↖','儀禮堂　梅堂','ELIOT HALL     MAY HALL'],
    ['→','黃麗松講堂','RAYSON HUANG THEATRE'],
    ['→','邵逸夫樓','RUN RUN SHAW BUILDING'],
    ['↘','梁銶琚樓','K. K. LEUNG BUILDING'],
    ['↘','鈕魯詩樓','KNOWLES BUILDING']
  ];
  const d=h/rows.length;
  c.textAlign='center';c.textBaseline='middle';
  for(let i=0;i<rows.length;i++){
    const [arrow,zh,en]=rows[i];
    c.fillStyle=i<5?'#e5e3d9':'#cad4dc';c.fillRect(0,i*d,w,d-2);
    c.fillStyle=i<8?'#d5b80a':'#9a3026';c.fillRect(0,i*d,.137*w,d-2);
    c.fillStyle='#fafafa';c.font='bold 54px sans-serif';c.fillText(arrow,w*.068,(i+.5)*d);
    c.fillStyle='#292929';c.font='600 29px sans-serif';c.fillText(zh,w*.57,(i+.3)*d,w*.82);
    c.font='600 22px sans-serif';c.fillText(en,w*.57,(i+.711)*d,w*.815);
  }
}

function liftReturn(b,group,box,h){
  const white=0xf2efe6,metal=0xb6b4b1,charcoal=0x323637;
  // The return separates the office door from the cabinet. The original
  // lift controls begin at 159.506 m. Leave that section uncovered.
  b.post([158.332,44.359],h+1.69,3.38,.463,0xf5e5df,'plaster');
  b.post([158.332,44.359],h+.069,.135,.479,metal,'metal');
  box(158.918,44.268,1.692,1.121,3.384,.261,0xf5e5df,'plaster');
  box(158.918,44.119,.061,1.121,.122,.039,metal,'metal');
  box(159.146,44.095,1.395,.638,1.247,.092,0x626764,'metal');
  sign(group,[159.146,44.044],[0,-1],h+1.395,.622,1.228,liftGuide,.622/1.228,true,907);
  sign(group,[158.954,44.121],[0,-1],h+2.263,.283,.315,(c,w,t)=>{
    c.fillStyle='#45433c';c.textAlign='center';c.textBaseline='middle';
    c.font='bold 218px sans-serif';c.fillText('2',w/2,t*.53);
  },.9,true);

  const x=158.587;
  box(x,44.009,1.451,.401,.511,.256,white);
  box(x,43.873,1.458,.271,.353,.029,0x23363d,'metal');
  box(x+.164,43.855,1.466,.031,.156,.02,charcoal,'metal');
  sign(group,[x,43.853],[0,-1],h+1.461,.246,.195,(c,w,t)=>{
    c.fillStyle='#f5f2e8';c.fillRect(0,0,w,t);
    c.textAlign='center';c.textBaseline='middle';
    c.fillStyle='#1a2221';c.font='bold 92px sans-serif';c.fillText('AED',w/2,t*.24);
    c.fillStyle='#bb2329';c.font='bold 145px sans-serif';c.fillText('♥',w/2,t*.73);
  },.246/.195,true);
  for(const side of [-1,1]){
    const e=x+side*.107;
    b.post([e,43.987],h+.362,.723,.176,side<0?0xbe3222:0x263638,'metal');
    b.post([e,43.987],h+.746,.068,.072,metal,'metal');
    box(e,43.987,.79,.123,.04,.051,charcoal,'metal');
    b.pipe([e,h+.756,43.945],[e+.065*side,h+.64,43.851],.019,charcoal);
    b.pipe([e+.065*side,h+.64,43.851],[e+.045*side,h+.311,43.857],.019,charcoal);
  }
}

// MC_CYMAC_02 and _03 show the blinds between the black entrance and
// the office door. The room number sits on the door, not over the blinds.
export function cymOffice(b,group){
  const h=porchLevel,{x,width,depth,door}=officeWindow;
  const pale=0xf8f6ef,metal=0xbdbcb6,shadow=0x504f4c,pink=0xf5e5df;
  const box=(e,z,y,w,t,d,col,key)=>b.box([e,z],h+y,w,t,d,col,key);
  box(157.296,44.218,1.759,3.845,3.504,.071,pink,'plaster');
  box(157.297,44.164,.069,3.842,.135,.042,metal,'metal');
  box(x,44.137,1.459,width+.074,1.141,.103,pale);
  box(x,44.074,1.458,width,.991,.038,shadow);
  for(const side of [-1,1]){
    const wing=x+side*width*.25;
    for(let j=0;j<28;j++){
      const y=.963+j*.037;
      box(wing,44.05,y,width*.5-.019,.024,.019,0x96948e,'metal');
    }
    for(const end of [-1,1])
      box(wing+.34*end,44.036,1.465,.009,1.035,.006,0x575952);
  }
  for(const e of [x-width/2,x,x+width/2])
    box(e,44.044,1.462,.034,1.083,.079,metal,'metal');
  box(x,44.051,.892,width+.099,.054,.154,pale);
  box(x,44.036,2.012,width+.07,.043,.064,pale);
  sign(group,[x,depth],[0,-1],h+2.25,width,.354,(c,w,t)=>{
    c.fillStyle='#26272a';c.textAlign='center';c.textBaseline='middle';
    c.font='600 49px sans-serif';c.fillText('莊 月 明 文 娛 中 心',w/2,t*.196,w*.876);
    c.font='600 37px sans-serif';c.fillText('CHONG YUET MING AMENITIES CENTRE',w/2,t*.56,w*.98);
    c.fillText('GENERAL OFFICE',w/2,t*.845,w*.84);
  },width/.354,true,148).name='CYMAC · General Office';
  box(door,44.119,1.086,.94,2.172,.139,pale);
  box(door,44.043,1.046,.846,2.092,.024,shadow);
  box(door,44.023,1.048,.823,2.055,.032,0xf4e6de);
  box(door+.308,43.992,1.072,.098,.287,.037,0x877f74,'metal');
  box(door+.26,43.952,1.057,.142,.027,.071,metal,'metal');
  sign(group,[door,43.998],[0,-1],h+1.846,.277,.105,(c,w,t)=>{
    c.fillStyle='#336052';c.fillRect(0,0,w,t);
    c.fillStyle='#f7f7ef';c.textBaseline='middle';c.textAlign='center';
    c.font='600 87px sans-serif';c.fillText('201',w/2,t*.526);
  },.277/.105,true).name='CYMAC · Room 201';
  liftReturn(b,group,box,h);
  box(157.3,43.58,3.095,3.865,.702,1.31,pink,'plaster');
  for(const e of [155.889,157.265,158.642]){
    b.post([e,43.388],h+2.738,.031,.168,metal,'metal');
    b.post([e,43.388],h+2.719,.01,.127,0xfff7df,'lamp');
  }
}

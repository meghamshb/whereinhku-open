import campus from '../campusThumb.json';
import {places} from '../places.js';
import {grid} from './grid.js';

// The directory beside Estates' Braille Map B on Upper University Street.
// Keep its registration and locator tied to the same point in a2_court.py.
export const a2Stand=grid(-90.233,-4.686,91.065);
const names=['CPD','CWLC','CB','HW','KBSB','LIB','LE','MB','KB','KK','MW','JL'];
const ink='#2c3837',paper='#fffdf0',wine='#92292a';

// Use the same HK1980 footprints, paths and building pins as the Atlas.
function sitePlan({g,rect},left,top,width,height,cx,cy,scale){
  rect(left,top,width,height,'#d4dda0');
  g.save();g.beginPath();g.rect(left,top,width,height);g.clip();
  g.translate(cx,cy);g.scale(scale,-scale);
  g.lineCap='round';g.lineJoin='round';
  for(const [index,paths] of campus.entries()){
    g.beginPath();
    for(const path of paths){
      g.moveTo(...path[0]);
      for(let j=1;j<path.length;j++)g.lineTo(...path[j]);
      if(!index)g.closePath();
    }
    if(index){
      g.lineWidth=8;g.strokeStyle='#fff9dc';g.stroke();
      g.lineWidth=2;g.strokeStyle='#d9bd86';g.stroke();
    }else{
      g.lineWidth=6;g.strokeStyle='#f9edd0';g.stroke();
      g.fillStyle='#cda982';g.fill();g.lineWidth=1;g.strokeStyle='#9d8867';g.stroke();
    }
  }
  g.restore();
}

function campusMap(kit,road){
  const {h,rect,label,circle}=kit;
  const [e,n]=road?grid(-112.872,22.298,54.85):grid(-78.944,-.452,64);
  const scale=.64,cx=122,cy=(h-54)*.55+39;
  rect(0,0,600,h,paper);
  sitePlan(kit,8,48,397,h-110,cx,cy,scale);
  label('香港大學',12,24,22,ink,790,91);
  label('THE UNIVERSITY OF HONG KONG',111,25,16,ink,720,281);
  label('N ↑',368,65,16,ink,760,35);
  label('Campus guide',420,23,19,ink,720,159);
  const gap=(h-111)/names.length;
  for(const [j,key] of names.entries()){
    const {name,xyz:[x,,z]}=places[key],y=48+gap*(j+.5);
    for(const [a,b] of [[cx+x*scale,cy+z*scale],[428,y]]){
      circle(a,b,8.8,paper);
      circle(a,b,7.6,'#465b59');
      label(String(j+1),a,b+.5,10,paper,740,12,'center');
    }
    label(key==='KBSB'?'Kadoorie Biological Sciences':name,442,y,12,ink,600,152);
    rect(418,y+gap*.49,172,.7,'#d5d0be');
  }
  const x=cx+e*scale,y=cy-n*scale;
  circle(x,y,6,paper);circle(x,y,4.3,wine);
  rect(9,h-49,582,1.3,'#bdb69c');
  circle(21,h-26,6,wine);
  label('You are here   你在這裏',37,h-25,14,wine,700,160);
  label(road?'Pok Fu Lam Road   ·   HKU Station A1':'Haking Wong  G/F    ·    Union Restaurant  4/F    ·    Upper University Street  5/F',
        589,h-25,13,ink,600,378,'right');
}

// The photographed stand has a two-column index above the campus plan.
// Use an original bilingual key with matching pins, not the library floors.
function a2Map(kit){
  const {h,rect,label,circle}=kit;
  const top=h*.47,step=(top-12)/(names.length/2);
  const scale=.91,cx=194,cy=top+(h-top-40)*.65;
  rect(0,0,600,h,'#e3e3df');
  sitePlan(kit,6,top,588,h-top-40,cx,cy,scale);
  const colours=['#217071','#91495b','#41648e','#85621d','#69537a','#365d47'];
  for(const [j,key] of names.entries()){
    const {name,zh,xyz:[x,,z]}=places[key];
    const col=j<names.length/2?7:304,row=j%(names.length/2);
    const y=6+step*row,colour=colours[row],number=String(j+1);
    rect(col,y,289,step-1.5,'#f5f4ef');
    rect(col,y,25,step-1.5,colour);
    label(number,col+12.5,y+step*.49,15,paper,710,23,'center');
    label(name,col+32,y+step*.27,14.4,ink,670,251);
    label(zh,col+32,y+step*.73,14,ink,530,251);
    const px=cx+x*scale,py=cy+z*scale;
    circle(px,py,10,paper);circle(px,py,8.7,colour);
    label(number,px,py+.4,11,paper,710,15,'center');
  }
  const x=cx+a2Stand[0]*scale,y=cy-a2Stand[1]*scale;
  circle(x,y,6.5,paper);circle(x,y,4.9,wine);
  label('N ↑',584,top+17,17,ink,750,37,'right');
  circle(17,h-20,5,wine);
  label('You are here   你在這裏',28,h-19,15,wine,700,176);
  label('Upper University Street   ·   Haking Wong Building 5/F',589,h-19,14,ink,630,365,'right');
}

function a2Header({h,rect,circle,label}){
  rect(0,0,600,h,'#283137');
  label('香港大學',15,h*.29,22,paper,680,120);
  label('The University of Hong Kong',15,h*.73,19,paper,560,445);
  circle(568,h*.5,19,paper);circle(568,h*.5,17,'#283137');
  label('i',568,h*.5,26,paper,750,20,'center');
}

function directory({h,rect,label}){
  // Order and gaps on the January 2026 plate. The public transfer on 4/F
  // does not appear among the departmental entries.
  const lines=[
    ['8/F','Data and Systems Engineering','General Office, Staff Offices and Laboratories'],
    ['7/F','Mechanical Engineering','General Office and Staff Offices'],
    ['6/F','Civil Engineering','General Office and Staff Offices'],
    ['5/F','Faculty of Engineering','General Office','Dean’s Office','Civil Engineering Staff Offices'],
    ['3/F','Civil Engineering Laboratories','Computer Science Laboratories',
           'Electrical and Electronic Engineering Laboratories','Mechanical Engineering Laboratories'],
    ['2/F','Civil Engineering Laboratories','Mechanical Engineering Laboratories'],
    ['1/F','Data and Systems Engineering Laboratories','Mechanical Engineering Laboratories'],
    ['G/F','Faculty of Engineering','Research Student Centre','Student Support Centres','Mechanical Engineering'],
    ['LG/F','Civil Engineering Laboratories','Mechanical Engineering Laboratories']
  ];
  const ink='#231e1a',row=h/(1+lines.reduce((sum,a)=>sum+a.length,0));
  let top=0;
  function strip(text,number,center=false){
    rect(0,top,600,row,top===0?'#ebe8de':'#dfddd3');
    rect(0,top,600,1.97,'#483f39');
    if(number)label(number,15,top+row*.51,16.5,ink,720,54);
    if(text)label(text,center?300:number?77:97,top+row*.52,center?19:16.6,ink,670,491,center?'center':'left');
    top+=row;
  }
  strip('Haking Wong Building','',true);
  strip('Faculty of Engineering','',true);
  for(const [n,primary,...rest] of lines){
    strip(primary,n);
    for(const text of rest)strip(text);
    if(n!=='LG/F')strip();
  }
}

// The turn board in HKU's directions is oblique and partly obscured.
// Use short destination names for the two branches, with no traffic advice.
function driveFork({g,h,rect,label}){
  const blue='#193c78',white='#f6f9f8';
  rect(0,0,600,h,white);
  rect(5,5,590,h-10,blue);
  label('University Drive',300,56,38,white,620,534,'center');
  label('大學道',300,100,30,white,530,470,'center');
  for(const [s,y] of [['Graduate House',221],['研究生堂',258],['James Hsioung Lee',329],
      ['Science Building',365],['厲樹雄科學館',404]]){
    label(s,33,y,29,white,550,286);
  }
  g.strokeStyle=white;g.fillStyle=white;g.lineWidth=23;
  g.beginPath();g.moveTo(460,415);g.lineTo(460,184);
  g.moveTo(460,287);g.lineTo(376,287);g.stroke();
  g.beginPath();g.moveTo(460,148);g.lineTo(428,206);g.lineTo(492,206);
  g.moveTo(338,287);g.lineTo(397,254);g.lineTo(397,320);g.fill();
}

export function hakingArt(style,kit){
  if(style==='hwMap'||style==='a1Map')campusMap(kit,style==='a1Map');
  else if(style==='a2Map')a2Map(kit);
  else if(style==='a2Header')a2Header(kit);
  else if(style==='hwDirectory')directory(kit);
  else if(style==='driveFork')driveFork(kit);
  else if(style==='kadoorieGuide'){
    const {h,rect,label}=kit;
    // Lettering and column order from the G/F directory. Use the room
    // register for the destinations, since lab allocations can change.
    const dark='#23333b',light='#eeeeeb';
    rect(0,0,600,h,'#64686d');
    label('嘉  道  理  生  物  科  學  大  樓',300,23,24,light,600,557,'center');
    label('KADOORIE BIOLOGICAL SCIENCES BUILDING',300,48,20,'#111f29',740,556,'center');
    const dy=(h-118)/12;
    for(const [x,title,codes] of [[5,'NORTH  北',{3:'3N-01   Seminar room',6:'6N-11   Seminar room'}],
                                 [302,'SOUTH  南',{2:'2S-18   Museum    ·    2S-19 / 20   Labs G / H'}]]){
      rect(x+34,69,258,43,'#098893');
      label(title,x+163,92,29,dark,800,245,'center');
      for(let i=1;i<=12;i++){
        const y=114+(i-1)*dy;
        rect(x,y,32,dy-1.5,light);
        rect(x+34,y,258,dy-1.5,light);
        label(String(i),x+16,y+dy*.5,17,dark,680,31,'center');
        if(i<=7||i===9){
          label('School of Biological Sciences',x+40,y+dy*.33,10,dark,670,163);
          label('生物科學學院',x+285,y+dy*.33,9,dark,500,70,'right');
        }
        if(codes[i])label(codes[i],x+40,y+dy*.73,11,dark,610,247);
      }
    }
  }else return false;
  return true;
}

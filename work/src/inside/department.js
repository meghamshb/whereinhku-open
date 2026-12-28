import {add,along} from './batch.js';
import {notice} from './print.js';
import {sign} from './fixtures.js';

function write(c,text,x,y,px,max,color='#222c32',weight=550,align='left'){
  c.fillStyle=color;c.font=weight+' '+px+'px Inter, Helvetica, sans-serif';
  c.textAlign=align;c.textBaseline='middle';c.fillText(text,x,y,max);
}

// Side doors and directory in the museum's visitor photographs. The wing,
// room number and floor come from the directory. No labs are assigned doors.
export function biology(b,above,group,plan){
  const s=plan.key==='2';
  for(const t of [1,-1]){
    const n=[t,0],origin=[-t*3.015,0];
    const at=(x,d)=>add(along(origin,n,x),n,d);
    const block=(x,y,z,w,h,d,color,key)=>b.box(at(x,z),y,w,h,d,color,key,n);
    const label=(x,y,z,w,h,cb)=>sign(group,at(x,z),n,y,w,h,cb,w/h);
    const south=t===1;
    block(0,1.3,.015,2.38,2.6,.051,0xd1cbb9);
    for(const x of [-1.145,0,1.145])block(x,1.226,.041,.09,2.452,.069,0xdbd7c5,'metal');
    block(0,2.46,.056,2.35,.083,.062,0xe8dfc3,'metal');
    for(const side of [1,-1]){
      const x=side*.578;
      block(x,1.214,.057,1.053,2.38,.039,0xece9df);
      block(x,1.307,.078,1.051,.01,.007,0xa2a399);
      block(x,.172,.081,1.046,.293,.012,0xc7c4b5,'metal');
      const mark=x+side*.037;
      for(const [z,dia,c,key] of [[.084,.453,0xf3f3ec,'metal'],[.092,.411,0x939382,'metal'],[.102,.393,0x64736d,'glass']]){
        const a=at(mark,z-.011),e=at(mark,z+.01);
        b.pipe([a[0],1.317,a[1]],[e[0],1.317,e[1]],dia,c,key);
      }
      const grip=side===1?.178:-.982;
      for(const y of [1.071,1.39])block(grip,y,.124,.032,.044,.096,0xd8dcdb,'metal');
      b.post(at(grip,.164),1.23,.321,.026,0xe8ebe6,'metal');
      if(s&&south)label(x,1.831,.085,.392,.29,(c,W,H)=>{
        c.fillStyle='#faf9f2';c.fillRect(0,0,W,H);
        if(side===-1){
          write(c,'2S-18   生物多樣性博物館',W*.07,H*.32,H*.127,W*.86);
          write(c,'→',W*.5,H*.661,H*.72,W*.81,'#2a8868',670,'center');
        }else{
          write(c,'2  SOUTH',W*.12,H*.21,H*.164,W*.782,'#386876');
          for(let i=0;i<5;i++){c.fillStyle='#9ca299';c.fillRect(W*.12,H*(.4+i*.11),W*(i===4?.51:.77),2.1)}
        }
      });
    }
    if((s!==south))continue;
    const x=s?-1.494:-1.626;
    const plaque=s?.541:.791;
    block(x,1.506,.042,plaque+.023,plaque*1.495,.056,0x93998d,'metal');
    label(x,1.506,.075,plaque,plaque*1.451,(c,W,H)=>{
      c.fillStyle='#fcfaf4';c.fillRect(0,0,W,H);
      c.fillStyle='#1784aa';c.fillRect(0,0,W*.224,H);
      write(c,plan.key,W*.114,H*.116,H*.123,W*.191,'white',720,'center');
      write(c,(s?'SOUTH   南座':'NORTH   北座'),W*.26,H*.116,H*.096,W*.702);
      const entries=s?[['2S-18','Biodiversity Museum'],['2S-19','Teaching Laboratory G'],['2S-20','Teaching Laboratory H']]:[];
      if(s)write(c,'Teaching facilities',W*.26,H*.33,H*.061,W*.693);
      for(let i=0;i<entries.length;i++){
        const y=H*(.47+i*.192);
        c.fillStyle='#8d9598';c.fillRect(0,y-H*.092,W,H*.006);
        write(c,entries[i][0],W*.017,y,H*.057,W*.19,'white');
        write(c,entries[i][1],W*.258,y,H*.058,W*.715);
      }
    });
  }
}

export function architecture(b,above,group){
  const n=[0,1];
  sign(group,[1.36,1.683],n,1.687,2.56,1.49,(c,W,H)=>{
    write(c,'↑  318 Crit Room',W*.052,H*.099,H*.080,W*.89);
    write(c,'THE UNIVERSITY OF HONG KONG     香港大學',W*.047,H*.594,H*.052,W*.92);
    write(c,'faculty of architecture   建築學院',W*.047,H*.689,H*.084,W*.91,'#273a3a',730);
    write(c,'Department of Architecture     建築系',W*.047,H*.763,H*.046,W*.91);
  },1.73,true);
  b.box([-1.41,-7.271],1.208,2.17,2.416,.087,0x1e2629);
  for(const off of [-.506,.506]){
    b.box([-1.41+off,-7.206],1.213,.915,2.252,.049,0x789191,'glass');
    b.box([-1.41+off,-7.169],1.1,1.042,.058,.029,0x354948);
  }
  for(let i=0;i<13;i++){
    const z=6.84-1.091*i;
    b.box([-2.773,z],2.29,1.058,.527,.084,0xd5d8d0,'metal',[1,0]);
    b.box([-2.721,z],2.297,1.01,.454,.026,0x74817c,'glass',[1,0]);
    b.box([-2.69,z],2.018,1.1,.077,.131,0xe7ebe5,'solid',[1,0]);
    if(i<2||i>10)continue;
    // The temporary exhibition artwork is represented by original abstract prints.
    const column=i;
    sign(group,[-2.792,z],[1,0],1.255,.931,1.19,(c,W,H)=>{
      c.fillStyle='#f9f9f9';c.fillRect(0,0,W,H);
      c.fillStyle='#393f42';
      for(let j=0;j<18;j++)c.fillRect(j*W/17,H*(.4+Math.sin(j*column)*.23),W*.042,H*.721);
      c.fillStyle='#415da8';c.beginPath();c.arc(W*.5,H*.411,W*.423,0,Math.PI*2);c.fill();
      c.fillStyle='#b9c8f0';c.fillRect(W*.5,H*.13,2,H*.561);c.fillRect(W*.17,H*.41,W*.67,1.62);
    },.79,true);
  }
  for(const x of [-2.25,-.65])above.box([x,-2.805],3.601,.14,.063,8.41,0xfff9e5,'lamp');
}


// Shared square direction marks on the 2/F and 4/F directory walls.
function directionMark(c,x,y,size,ink,side,bend=0){
  c.save();c.translate(x,y);c.scale(size*side,size*(bend||1));
  c.fillStyle=ink;c.fillRect(-.5,-.5,1,1);
  c.strokeStyle='#fff';c.lineWidth=.086;c.lineJoin='round';c.beginPath();
  if(bend){
    c.moveTo(-.5,.236);c.lineTo(.037,.236);c.lineTo(.037,-.46);c.lineTo(.257,-.21);
  }else{
    c.moveTo(-.5,0);c.lineTo(.464,0);c.lineTo(.216,-side*.22);
  }
  c.stroke();c.restore();
}

// The signs at these two independent TELI viewpoints name destinations.
// They are corridor directories. No classroom entrance is implied.
export function knowlesDirectory(b,group){
  const face=[-1,0],wall=[-.97,1.29],panel=add(wall,face,.114);
  b.box(panel,1.55,1.15,.93,.03,0xe5e6e1,'solid',face);
  sign(group,add(panel,face,.017),face,1.55,1.12,.9,(c,W,H)=>{
    c.fillStyle='#f8f8f3';c.fillRect(0,0,W,H);
    const rows=[
      ['201  Architecture Studio',-1],['202  Three-Dimensional Printing Lab',-1,1],
      ['216  Casting Lab',-1],['223  Kwan Fong Lecture Theatre',1,1],
      ['REGISTRY'],['210 & 211  Meeting Rooms',1,-1],['212  Academic Advising Office',1],['213  Meeting Room',1,1]
    ];
    rows.forEach(([text,side,bend],i)=>{
      const y=H*(.093+i*.116),col=i<4?'#34383e':'#26804e';
      write(c,text,W*.859,y,H*.063,W*.822,col,i===3?720:500,'right');
      if(side)directionMark(c,W*.922,y,H*.077,col,side,bend);
    });
  },1.25,true);
  const bell=along(panel,face,.42);
  b.pipe([bell[0],2.255,bell[1]],[bell[0]-.075,2.255,bell[1]],.177,0x972328,'brushed');
  b.pipe([bell[0]-.074,2.255,bell[1]],[bell[0]-.083,2.255,bell[1]],.027,0x9f998d,'metal');

  // MC_KB_08. The AAO mark is left of the pulls. The small number is at
  // the top of the right leaf and repeated above the keypad on the return.
  b.box([-.705,4.214],1.272,4.83,2.41,.027,0xb6c5c0,'frost');
  for(const x of [-2.17,-2.0])b.post([x,4.108],1.16,.56,.028,0xa1aaa8,'metal');
  const front=[0,-1];
  sign(group,[.245,4.151],front,1.674,1.09,.422,(c,W,H)=>{
    c.save();c.scale(W,H);c.lineWidth=.029;
    for(const [x,color] of [[.162,'#126340'],[.415,'#7ca447']]){
      c.strokeStyle=color;c.beginPath();
      c.moveTo(x-.103,.668);c.lineTo(x,.093);c.lineTo(x+.103,.668);c.stroke();
    }
    c.strokeStyle='#193126';c.beginPath();c.ellipse(.71,.38,.14,.284,0,0,Math.PI*2);c.stroke();
    c.fillStyle='#247654';c.beginPath();c.moveTo(.016,.441);
    c.quadraticCurveTo(.53,.528,.959,.064);c.lineTo(.844,.402);c.lineTo(.872,.226);
    c.quadraticCurveTo(.447,.604,.016,.441);c.fill();
    c.restore();
    write(c,'Academic Advising Office',W*.5,H*.841,H*.191,W*.94,'#202620',500,'center');
  },1.09/.422,true);
  sign(group,[-2.578,4.151],front,2.208,.164,.067,(c,W,H)=>{
    write(c,'212',W*.5,H*.5,H*.85,W*.94,'#191d20',500,'center');
  },2.45,true);
  b.box([-2.878,4.134],1.272,.361,2.41,.076,0xe8e8e5,'plaster',front);
  b.box([-2.878,4.088],1.624,.185,.269,.014,0xd6d6d2,'brushed',front);
  sign(group,[-2.878,4.078],front,1.624,.178,.262,(c,W,H)=>{
    c.fillStyle='#515553';c.fillRect(0,H*.046,W,H*.026);c.fillRect(0,H*.917,W,H*.026);
    write(c,'212',W*.5,H*.192,H*.196,W*.87,'#292c2d',500,'center');
  },.68,true);
  b.box([-2.878,4.072],1.33,.094,.145,.047,0xe2e3e1,'solid',front);
  b.box([-2.878,4.045],1.376,.075,.017,.009,0x91d0c1,'lamp',front);
  sign(group,[1.715,2.154],[0,1],1.409,4.35,1.29,(c,W,H)=>{
    c.fillStyle='#dcd8a8';c.fillRect(0,0,W,H);
    for(const [i,word] of ['EXPLORE','ENGAGE','EXPERIENCE'].entries()){
      const x=W*(.046+i*.316);
      write(c,word,x,H*.196,H*.104,W*.27,'#294a40',700);
      for(let row=0;row<3;row++){
        c.fillStyle=['#508a86','#bc626e','#567e9a'][(row+i)%3];
        c.fillRect(x,H*(.365+row*.16),W*(.197+.041*Math.cos(i+row)),H*.058);
      }
    }
  },3.37,true);
}

export function knowlesFaculty(b,upper,group){
  const n=[0,1];
  // MC_KB_11 shows a bent mark for 419 and a straight one for the office.
  // The faded third line does not establish a destination or an entrance.
  sign(group,[-3.64,-.895],n,1.766,2.25,1.272,(c,W,H)=>{
    directionMark(c,W*.071,H*.117,H*.066,'#393c3e',-1,1);
    directionMark(c,W*.071,H*.215,H*.066,'#393c3e',-1);
    write(c,'419  Lecture Hall',W*.107,H*.117,H*.08,W*.823,'#373b3c',500);
    write(c,'Faculty Office',W*.107,H*.215,H*.08,W*.823,'#373b3c',500);
    write(c,'THE UNIVERSITY OF HONG KONG    香港大學',W*.052,H*.666,H*.053,W*.926);
    write(c,'faculty of architecture   建築學院',W*.052,H*.771,H*.083,W*.926,'#252b2d',720);
  },1.77,true);
  b.box([.34,-.853],1.275,1.964,2.55,.089,0x212124,'metal');
  b.box([.34,-.793],1.675,1.715,1.028,.035,0x465570,'glass');
  sign(group,[.34,-.771],n,1.675,1.68,.986,(c,W,H)=>{
    c.fillStyle='#35415c';c.fillRect(0,0,W,H);
    write(c,'Architecture',W*.068,H*.179,H*.115,W*.827,'#e4e8ec',640);
    for(let j=0;j<5;j++){
      c.fillStyle=j%2?'#8994ac':'#6c748d';
      c.fillRect(W*.069,H*(.315+.114*j),W*(j%2?.622:.862),H*.062);
    }
  },1.71,true);
  // The posters carry no room directions.
  for(const [i,col] of [0x3084a8,0xb06285].entries())b.box([6.924,-.511+i*.634],1.645,.611,.736,.026,col,'solid',[-1,0]);
  for(const z of [-.827,1.94])upper.box([.607,z],3.58,11.172,.061,.121,0xfff9e7,'lamp');
}

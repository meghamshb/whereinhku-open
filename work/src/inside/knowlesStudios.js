import {CylinderGeometry,Matrix4,PlaneGeometry,Vector3} from 'three';
import {add,along,bounds,diff,dist,mid,paint,unit} from './batch.js';

const panel=new PlaneGeometry(1,1);
function sheet(b,p,n,y,w,h,key,tint){
  const matrix=new Matrix4().makeRotationY(Math.atan2(...n));
  matrix.scale(new Vector3(w,h,1)).setPosition(p[0],y,p[1]);
  b.emit(key,panel,matrix,tint);
}

// Original landscape studies. The 2014 HKILA photo gives the format of the
// exhibition, but neither the printed projects nor a specific gallery door.
function landscapePrint(c){
  c.fillStyle='#faf8ef';c.fillRect(0,0,1024,384);
  for(let i=0;i<4;i++){
    c.save();c.translate(i*256,0);
    c.fillStyle='#3b5147';c.fillRect(14,14,69+i*13,5);
    c.fillStyle='#96a28b';c.fillRect(14,24,104-i*7,2);
    c.save();c.beginPath();c.rect(14,36,228,217);c.clip();
    c.fillStyle='#dedacc';c.fillRect(14,36,228,217);
    for(let j=0;j<2;j++){
      const x=j?212:47,z=145+(j?1:-1)*Math.cos(i*2)*66;
      for(let k=0;k<13;k++){
        c.beginPath();
        c.ellipse(x+k*1.2,z-k,111-k*7,76-k*5,i*.67+j,0,2*Math.PI);
        c.fillStyle=['#b9c49f','#93ac7d','#698f73','#41664e'][Math.floor(k/4)];
        c.fill();c.strokeStyle='#f4edd694';c.lineWidth=1;c.stroke();
      }
    }
    c.beginPath();c.moveTo(112+i*12,30);
    c.bezierCurveTo(225-i*36,113,25+i*28,143,114,260);
    for(const [width,ink] of [[23,'#eee6cf'],[13,'#74a4ad']]){
      c.lineWidth=width;c.strokeStyle=ink;c.stroke();
    }
    c.strokeStyle='#fef9e7';c.lineWidth=3;c.beginPath();
    c.moveTo(0,192-i*21);c.lineTo(130,94+i*27);c.lineTo(260,75+i*36);c.stroke();
    c.restore();
    // Section below the plan, with a cut through the river and tree canopy.
    for(let x=14;x<242;x++){
      const y=315-21*Math.sin(x*.031+i)+19*Math.exp(-((x-114)**2)/269);
      c.fillStyle='#927b5d';c.fillRect(x,y,1,358-y);
      if(x%13===0&&Math.abs(x-114)>20){
        c.fillStyle='#4b5645';c.fillRect(x,y-17,1,18);
        c.beginPath();c.arc(x,y-17,6+3*Math.sin(i+x),0,2*Math.PI);
        c.fillStyle=x%2?'#92aa6d':'#678462';c.fill();
      }
    }
    c.restore();
  }
}

function landscapeWall(b,plan){
  // The wall on the studio side of the passage ends at the 622 return.
  // Keep the mounted work short of the existing case nearer the lifts.
  const room=plan.spaces.find(r=>r.sign==='622');
  const {x0,y1}=bounds(room.outline);
  const n=[1,0],p=[x0,y1+2.32];
  b.box(add(p,n,.052),1.45,4.04,1.54,.025,0x494943,'metal',n);
  b.box(add(p,n,.07),1.45,4.016,1.516,.014,0xf4f1e8,'solid',n);
  b.material('landscapePrint').map??=paint(1024,384,landscapePrint);
  sheet(b,add(p,n,.079),n,1.45,4,1.5,'landscapePrint',0xffffff);
  for(const dx of [-1,0,1])b.box(along(add(p,n,.08),n,dx),1.45,.012,1.5,.008,0x8e9087,'metal',n);
}

// Estates 73/05/15, p. 2 marks the glazing by 804. Keep the return by 803
// solid. The 5/F Safety Office sheet puts the surveying studio opening on
// edge 3 of the stepped outline. Other buildings also have a space marked 528.
export function isStudioFront(room,i){
  const surveying=room.sign==='528'&&room.outline.length===8&&i===3;
  return (surveying||room.codes[0]==='KB804'&&i===6)&&room.doors.some(d=>d.edge===i);
}

// HKU Surveying Studio, 22 Nov 2023, IMG_6502 and 20231122_095607.
// The photographs look towards the lobby from inside. Fit the dark
// panelled partition and first work table to the span beside the opening.
function surveyingFront(b,upper,start,end,n){
  const length=dist(start,end),centre=mid(start,end);
  const frame=0x48342b,timber=0x976243;
  if(length<.12){
    b.strip(start,end,1.32,2.64,.146,frame);
    upper.strip(start,end,2.9,.52,.146,frame);
    return;
  }
  b.strip(start,end,.23,.46,.067,timber,'walnut');
  b.strip(start,end,2.46,.36,.067,timber,'walnut');
  upper.strip(start,end,2.9,.52,.067,timber,'walnut');
  sheet(b,centre,n,1.37,length,1.82,'studioGlass',0xb3c4c4);
  for(const y of [.052,.46,2.28])b.strip(start,end,y,.064,.098,frame);
  const bays=Math.round(length/.9);
  for(let j=1;j<=bays;j++){
    const p=along(centre,n,(j/bays-.5)*(length-.044));
    b.box(p,1.32,.044,2.64,.116,frame,'solid',n);
    upper.box(p,2.9,.044,.52,.116,frame,'solid',n);
  }

  const table=add(centre,n,-2.24),width=length-.95;
  b.box(table,.747,width,.042,1.1,0xf5f2ed,'solid',n);
  for(const side of [-1,1]){
    const leg=along(table,n,side*(width/2-.11));
    for(const z of [-.442,.442])b.box(add(leg,n,z),.374,.055,.705,.055,0xb6b3ab,'metal',n);
    upper.post(leg,2.725,.69,.015,frame,'metal');
  }
  upper.box(table,2.298,width,.16,.253,0x312e2c,'metal',n);
  upper.box(table,2.21,width-.05,.018,.222,0xfff8eb,'lamp',n);
  const shade=new CylinderGeometry(.074,.168,.218,14,1,true);
  for(const x of [-1.33,0,1.33]){
    const p=along(add(centre,n,-1),n,x);
    upper.post(p,2.81,.52,.014,frame,'metal');
    upper.emit('metal',shade,new Matrix4().makeTranslation(p[0],2.441,p[1]),0xd5cfc1);
    upper.post(p,2.344,.012,.32,0xfff7e1,'lamp');
  }
  shade.dispose();
}

function studioFront(b,upper,room,door){
  const {at,face:n,w,edge}=door;
  const glass=b.material('studioGlass');
  glass.transparent=true;glass.opacity=.23;glass.depthWrite=false;
  glass.roughness=.18;glass.forceSinglePass=true;
  for(const end of room.outline.slice(edge,edge+2)){
    const dir=unit(diff(end,at));
    const start=add(at,dir,w/2),len=dist(start,end);
    // The standard doorway retains the lintel, plaque and both leaves.
    if(room.sign==='528'){
      surveyingFront(b,upper,start,end,n);
      continue;
    }
    b.strip(start,end,2.476,.328,.19,0xffffff,'corridorWall');
    upper.strip(start,end,2.9,.52,.19,0xffffff,'corridorWall');
    b.strip(start,end,.054,.108,.128,0x404447,'metal');
    b.strip(start,end,2.276,.072,.128,0x404447,'metal');
    sheet(b,mid(start,end),n,1.174,len,2.132,'studioGlass',0x91b0b6);
    const bays=Math.ceil(len/1.42);
    for(let j=1;j<=bays;j++){
      const p=add(start,dir,len*j/bays);
      b.box(p,1.174,j===bays?.056:.022,2.132,.049,0x586064,'metal',n);
      b.box(add(p,n,.027),1.174,.009,2.132,.006,0xc9ceca,'metal',n);
    }
  }
}

export function knowlesStudios(b,upper,parent,plan){
  if(plan.id==='KB_6')landscapeWall(b,plan);
  if(plan.id!=='KB_8'&&plan.id!=='KB_5')return;
  const room=plan.id==='KB_5'?plan.spaces.find(r=>r.sign==='528'):
    plan.rooms.find(r=>r.codes.includes('KB804'));
  const front=room?.doors.find(d=>isStudioFront(room,d.edge));
  if(front)studioFront(b,upper,room,front);
}

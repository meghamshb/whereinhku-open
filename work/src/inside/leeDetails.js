// The street model uses the positive depths in scripts/precinct/jl_corridor.py.
// TELI James Hsioung Lee Science Building, nodes 49 (Museum 1/F) and
// 50 (Museum G/F). Heights match that model, not the detached cutaway.
import {BufferGeometry,CircleGeometry,Float32BufferAttribute,IcosahedronGeometry,Matrix4,Mesh,MeshBasicMaterial,PlaneGeometry} from 'three';
import {add,along,dist,mid,paint,unit,diff} from './batch.js';

const steel=0xb0b0ac,trim=0x47474b;
const rectangle=(p,x,z,u,v)=>[p(x,z),p(x,v),p(u,v),p(u,z)];

// Original coastal strata illustration. The model already has the print
// surround and ochre seat. Do not embed the tour tiles or a document.
function galleryArt(c){
  let seed=499;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const line=(x,y,u,v,colour,width)=>{
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);
    c.strokeStyle=colour;c.lineWidth=width;c.stroke();
  };
  c.fillStyle='#e8e5d4';c.fillRect(0,0,512,512);
  c.save();c.beginPath();c.rect(0,0,337,278);c.clip();
  c.fillStyle='#a7bcbc';c.fillRect(0,0,337,278);
  // A headland across a shallow bay and an exposed, folded rock face.
  for(let x=0;x<337;x++){
    const distant=45+9*Math.sin(x*.042)+3*Math.cos(x*.11)+rand()*4;
    c.fillStyle='#708b80';c.fillRect(x,distant,1,92-distant);
    c.fillStyle='#608986';c.fillRect(x,92,1,186);
    const cape=41+.46*x+9*Math.sin(x*.04)+rand()*9;
    const shore=130+.22*x+17*Math.sin(x*.039);
    if(shore>cape){
      c.fillStyle='#4c6652';c.fillRect(x,cape,1,shore-cape);
      c.fillStyle='#8b995c';c.fillRect(x,cape,1,(shore-cape)*.36);
    }
    c.fillStyle='#467675';c.fillRect(x,shore,1,240);
    const y=204-.29*x+17*Math.cos(.035*x)+3*Math.sin(.148*x)+5*rand();
    for(const [i,col] of ['#eae5d2','#9aa789','#b7b098','#838b79','#d2cbb4','#7a7267','#bab69f','#938572','#635f59','#b7a991','#53645f'].entries()){
      c.fillStyle=col;
      c.fillRect(x,y+i*11+4*Math.sin(i+x*.055)+i*.016*x,1,220);
    }
  }
  for(let i=0;i<2500;i++){
    const x=rand()*337,y=rand()*278;
    line(x,y,x+2+rand()*6,y-rand()*3,rand()<.52?'#f8f5d036':'#18363430',1.4);
  }
  c.restore();
  // Museum backings. Leave the actual specimens, shelf lips, glazing
  // and small caption cards as physical objects in front of this layer.
  for(let j=0;j<3;j++){
    const x=8+j*167,y=287;
    c.fillStyle=['#e6e3d5','#efeadd','#dce5dd'][j];c.fillRect(x,y,160,220);
    for(let k=0;k<3;k++){
      const z=y+11+k*68;
      c.fillStyle=['#8a5250','#55766c','#936854'][j];c.fillRect(x+10,z,73+19*((k+j)%3),3);
      for(let i=0;i<8;i++)line(x+10,z+8+i*3,x+60+rand()*18,z+8+i*3,'#57514c',.74);
      c.save();c.beginPath();c.rect(x+89,z,60,34);c.clip();
      for(let i=0;i<9;i++){
        const a=z-11+i*6;
        c.beginPath();c.moveTo(x+87,a);
        c.bezierCurveTo(x+105,a+19,x+118,a-17,x+151,a+7-j*6);
        c.strokeStyle=['#a78b70','#d6bf85','#7b9081','#a9827d'][(i+k+j)%4];c.lineWidth=6;c.stroke();
      }
      c.restore();
    }
  }
  // Fossil study at the return, a small ammonoid shell in section.
  c.fillStyle='#d8ceb8';c.fillRect(344,6,162,262);
  for(let i=0;i<126;i++){
    const a=i*.151,r=4*Math.exp(a*.153),u=424+Math.cos(a)*r,v=130+Math.sin(a)*r;
    line(u,v,424+Math.cos(a-.17)*r*.41,130+Math.sin(a-.17)*r*.41,'#735f4e',r*.18);
    line(u,v,424+Math.cos(a-.17)*r*.41,130+Math.sin(a-.17)*r*.41,'#dbac76',r*.021);
  }
}

// One atlas and draw for all printed surfaces. Insert the new paper
// between the old coloured model stand-ins and the existing glass.
function gallery(b,parent,p){
  const xyz=[],uv=[],indices=[];
  const sheet=(point,n,w,h,y,x,z,u,v)=>{
    const offset=xyz.length/3;
    for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const [a,c]=along(point,n,w*s/2);
      xyz.push(a,y+t*h/2,c);uv.push((s<0?x:u)/512,1-(t<0?v:z)/512);
    }
    indices.push(offset,offset+1,offset+2,offset,offset+2,offset+3);
  };
  const art=p(2.221,70.654);
  sheet(art,[0,-1],1.421,1.178,1.562,3,3,334,275);
  for(const s of [-1,1]){
    b.box(along(art,[0,-1],s*.737),1.562,.053,1.269,.023,steel,'metal');
    b.box(art,1.562+s*.61,1.422,.046,.023,steel,'metal');
  }
  const rock=new IcosahedronGeometry(1,0),matrix=new Matrix4();
  let row=0;
  function run(a,z,count){
    const v=unit(diff(z,a)),n=[-v[1],v[0]],w=dist(a,z)/count;
    const centre=mid(a,z);
    for(const y of [.941,2.204]){
      b.box(add(centre,n,.028),y,w*count,.046,.046,trim,'metal',n);
    }
    b.box(add(centre,n,-.011),2.148,w*count-.044,.03,.045,0xfff8df,'lamp',n);
    for(let k=0;k<count;k++){
      const q=add(a,v,(k+.5)*w),x=12+(row%3)*167;
      const backing=add(q,n,-.056);
      if(row===2)sheet(backing,n,w-.017,1.267,1.564,348,10,502,264);
      else sheet(backing,n,w-.017,1.267,1.564,x,290,x+152,504);
      for(let tier=0;tier<3;tier++){
        const y=.985+tier*.41;
        const [u,t]=along(add(q,n,-.024),n,.048*((row+tier)%3-1));
        matrix.makeRotationY(Math.atan2(...n)).scale({x:.122-tier*.013,y:.066,z:.026}).setPosition(u,y+.058,t);
        b.emit('solid',rock,matrix,[0x816452,0xa89c87,0x66635a,0xcdab79][(row+tier)%4]);
        sheet(along(add(q,n,-.014),n,.215),n,.104,.047,y+.021,x+5,294,x+80,330);
      }
      row++;
    }
  }
  run(p(.8,64.347),p(.8,66.45),2);
  run(p(.8,66.45),p(1.5,67.4),1);
  run(p(1.5,67.4),p(5.268,67.4),3);
  run(p(5.268,68.86),p(3.7,68.86),1);
  run(p(3.7,68.86),p(3.225,69.48),1);
  rock.dispose();
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(xyz,3));
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2));geo.setIndex(indices);
  geo.computeVertexNormals();
  const map=paint(512,512,galleryArt);
  const prints=new Mesh(geo,new MeshBasicMaterial({map,color:0xe7e4de,toneMapped:false}));
  prints.name='JL · geological illustrations';
  parent.add(prints);
}

// The existing wired glass and title strips stay clear. The keypad is
// beside the right-hand jamb of the double door in node 49, cube face 3.
function doors(b,plan){
  const door=id=>plan.rooms.find(r=>r.codes[0]===id).doors[0];
  const lab=door('JL106'),theatre=door('JL104');
  const hardware=({at,face})=>(x,y,z,w,h,d,tint,key='metal')=>{
    b.box(add(along(at,face,x),face,z),y,w,h,d,tint,key,face);
  };
  const panel=hardware(lab),offset=lab.w/2+.202;
  panel(offset,1.292,.024,.129,.185,.051,0xe6e4de,'solid');
  panel(offset,1.341,.051,.096,.029,.005,0x6596e8,'lamp');
  for(let j=0;j<4;j++)for(let i=-1;i<=1;i++){
    panel(offset+i*.029,1.306-j*.024,.053,.022,.016,.007,0x888b91);
  }
  // The original leaf already has a brushed backplate under each hub.
  const leaf=hardware(theatre);
  // The street scene already has the closer body. Complete its arm, a
  // warning patch and a removable sheet. No invented access instructions.
  leaf(-.076,2.083,.054,.311,.018,.026,steel);
  leaf(.079,2.11,.05,.024,.068,.029,trim);
  leaf(-.297,1.968,.003,.097,.145,.007,0xe4c145,'solid');
  leaf(-.297,1.934,.008,.067,.009,.005,trim);
  leaf(.094,1.49,.004,.194,.207,.008,0xe6cecc,'solid');
  for(let j=0;j<4;j++)leaf(.094,1.534-j*.023,.01,.102+.012*(j%3),.007,.004,0x796c70,'solid');
}

// Work around the already modelled long luminaires. Thin, downward-facing
// surfaces keep the grid and the nested diffuser blades in the same batch.
function ceiling(b,p,first){
  const plane=new PlaneGeometry(1,1),disc=new CircleGeometry(.5,16),matrix=new Matrix4();
  const underside=(x,z,y,w,d,color,key='solid',geo=plane)=>{
    const [a,c]=p(x,z);
    matrix.makeRotationX(Math.PI/2).scale({x:w,y:d,z:1}).setPosition(a,y,c);
    b.emit(key,geo,matrix,color);
  };
  const grid=(left,near,right,far,x,z)=>{
    for(;x<right;x+=.6)underside(x,(near+far)/2,3.105,.015,far-near,0x999895);
    for(;z<far;z+=.6)underside((left+right)/2,z,3.104,right-left,.014,0x999895);
  };
  const vent=(x,z)=>{
    underside(x,z,3.098,.555,.555,0x414246);
    for(let k=0;k<5;k++){
      const span=.534-k*.104,y=3.093-.009*k;
      for(const s of [-1,1]){
        const arm=s*(span-.034)/2;
        underside(x+arm,z,y,.034,span,0xc4c1b9);
        underside(x,z+arm,y,span-.068,.034,0xdad7d1);
      }
    }
  };
  if(first){
    grid(-1.017,62.56,.799,67.4,-.9,62.9);
    grid(-1.017,67.4,5.267,67.94,-.9,67.7);
    grid(.006,67.94,5.267,68.859,.3,68.3);
    grid(1.236,68.859,3.224,70.719,1.5,68.9);
    for(const [x,z] of [[-.6,63.8],[.48,65.6],[1.8,68],[4.2,68]])vent(x,z);
    for(const [x,z] of [[-.6,65],[.6,66.8],[1.8,69.2],[1.8,70.4],[4.2,68.6]]){
      underside(x,z,3.098,.217,.217,trim,'metal',disc);
      underside(x,z,3.094,.188,.188,0xfff9e9,'lamp',disc);
    }
  }else{
    grid(-1.017,60.3,.676,65.462,-.858,60.59);
    grid(-1.017,65.462,1.9,69.591,-.858,65.99);
    grid(-.997,69.591,10.516,72.382,-.858,70.19);
    for(const [x,z] of [[-.558,62.69],[1.242,68.09],[-.558,70.49],[2.442,71.69],[7.842,70.49]])vent(x,z);
  }
  plane.dispose();disc.dispose();
}

function floorBorder(b,p){
  // Node 50 shows a narrow dark inset band inside the light tile and
  // charcoal base. Continue around the G01 return without spanning a door.
  const band=(x,z,u,v)=>b.plate(rectangle(p,x,z,u,v),.006,0x333536);
  band(-.796,60.31,-.679,68.435);
  band(-.796,69.457,-.679,72.045);
  band(-.796,72.045,8.24,72.162);
  band(9.28,72.045,10.295,72.162);
  band(10.178,69.813,10.295,72.045);
  band(1.563,69.813,10.178,69.93);
  band(1.563,65.684,1.68,69.813);
  band(.339,65.684,1.563,65.801);
  band(.339,60.31,.456,65.684);
}

export function leeDetails(b,parent,plan){
  if(plan.id!=='JL_1'&&plan.id!=='JL_G')return;
  const [e,n]=plan.gridOrigin;
  const p=(x,z)=>[x-e,z+n];
  const first=plan.id==='JL_1';
  if(first){
    gallery(b,parent,p);
    doors(b,plan);
  }else floorBorder(b,p);
  ceiling(b,p,first);
}

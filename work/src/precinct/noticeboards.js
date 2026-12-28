import * as T from 'three';
import {makePrint} from './signage.js';
import {onPlan} from './grid.js';

// Framed boards along the long bare corridors. Each one hangs on a stretch of
// wall measured to be blank from knee to head height, clear of doors and signs
// (studio/facades/boards.py): [x, floor, z, along x, along z, width].
const SIZE=40,SEEN=46;
export function memos(){
  const c=document.createElement('canvas');c.width=1024;c.height=768;const g=c.getContext('2d');
  const heads=[['Seminar','研討會','#26483f'],['Workshop','工作坊','#a43132'],['Notice','通告','#2d3a55'],['Study group','學習小組','#7a5a22'],['Exhibition','展覽','#4b3a66'],['Scholarships','獎學金','#1f5a72'],['Call for papers','徵文','#a43132'],['Timetable','時間表','#26483f']];
  heads.forEach(([en,zh,ink],i)=>{
    const x=i%4*256,y=Math.floor(i/4)*384;g.save();g.translate(x,y);g.beginPath();g.rect(0,0,256,384);g.clip();
    g.fillStyle=['#fbfaf5','#f6efe0','#fdfdfb','#eef2ee'][i%4];g.fillRect(0,0,256,384);
    g.fillStyle=ink;g.fillRect(0,0,256,i%3?14:62);
    g.fillStyle=i%3?ink:'#fff';g.font='700 27px system-ui,sans-serif';g.fillText(en,18,i%3?56:42,222);
    g.fillStyle='#45484a';g.font='500 19px system-ui,sans-serif';g.fillText(zh,18,94);
    g.fillStyle='#8c8f90';
    if(i===7){for(let r=0;r<9;r++)for(let k=0;k<5;k++){g.fillStyle=(r*3+k*5)%4?'#dfe4e2':['#9cb8ac','#d9b38f','#a9b7cf'][(r+k)%3];g.fillRect(18+k*45,112+r*26,41,22)}}
    else for(let r=0;r<13;r++)if(r%5!==4)g.fillRect(18,116+r*17,(r%5===3?120:218)-((r*37+i*13)%24),5);
    if(i%2){g.fillStyle=ink;g.globalAlpha=.85;g.fillRect(18,338,96,24)}
    g.restore();
  });
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;
}
export function noticeboards(list,props){
  const chosen=[],at=new T.Vector3();
  function build(){
    if(!list?.length)return [];
    const box=new T.BoxGeometry(1,1,1),frame=new T.MeshLambertMaterial({color:0xb4b7b8}),felt=new T.MeshLambertMaterial({color:0xffffff});
    const posters=[0,1,2,3,4,5].map(i=>{const t=new T.CanvasTexture(makePrint({w:.594,h:.841,string:'',fg:'#242729',bg:'#fff',graphic:'research'+i}));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.MeshLambertMaterial({map:t})});
    const paper=new T.MeshLambertMaterial({map:memos()}),leaf=new T.PlaneGeometry(1,1);
    const sheets=Array.from({length:8},(_,i)=>{const g=new T.PlaneGeometry(1,1),uv=g.attributes.uv;for(let k=0;k<4;k++)uv.setXY(k,(i%4+uv.getX(k))/4,(1-Math.floor(i/4)+uv.getY(k))/2);return g});
    const tiles=new Map(),m4=new T.Matrix4();
    const put=(tile,key,geometry,material,b,u,y,out,w,h,d,tint)=>{
      const [x,floor,z,ax,az]=b,nx=-az,nz=ax,k=tile+key;
      if(!tiles.has(k))tiles.set(k,{geometry,material,list:[]});
      m4.set(ax*w,0,nx*d,x+ax*u+nx*out, 0,h,0,floor+y, az*w,0,nz*d,z+az*u+nz*out, 0,0,0,1);
      tiles.get(k).list.push([m4.clone(),tint]);
    };
    list.forEach((b,i)=>{
      // The automatic blank-wall survey predates the locker bank on
      // the return beside CPD 3.16. Preserve all other board seeds.
      if(Math.abs(b[1]-107.03)<.05){
        const [e,n]=onPlan(b[0],b[2]);
        if(Math.abs(e+286.75)<.06&&Math.abs(n-41.07)<.06)return;
      }
      // The Old Wing café sign is raised lettering, invisible to the
      // blank-wall survey. The entrance photo shows a bare plaster reveal.
      if(b[6]===undefined&&Math.abs(b[1]-81.15)<.04){
        const [e,n]=onPlan(b[0],b[2]);
        if(Math.abs(e-60.883)<.05&&n+b[5]/2> -7.75&&n-b[5]/2< -7.206)return;
      }
      const w=b[5],h=b[6]??1.2,y=b[7]??1.5,outer=b[6]===undefined,tile=Math.floor(b[0]/SIZE)+','+Math.floor(b[1]/4)+','+Math.floor(b[2]/SIZE)+',';
      let seed=Math.imul(i+1,0x9e3779b1);const rand=()=>{seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
      const prints=[0,1,2,3,4,5].sort(()=>rand()-.5),slips=[0,1,2,3,4,5,6,7].sort(()=>rand()-.5);
      if(outer){
        put(tile,'felt',box,felt,b,0,y,.012,w,h,.022,[0x2c5147,0x5d6468,0x33425c][i%3]);
        for(const s of [-1,1]){put(tile,'frame',box,frame,b,s*w/2,y,.018,.034,h+.034,.036,0xffffff);put(tile,'frame',box,frame,b,0,y+s*h/2,.018,w,.034,.036,0xffffff)}
      }
      // Two or three prints, then loose sheets in what is left.
      let u=-w/2+.09,n=0;
      while(u<w/2-.3){
        const left=w/2-.07-u;
        if(left>.66&&rand()>.42){const k=prints.pop()??0;put(tile,'print'+k,leaf,posters[k],b,u+.297,y+(rand()-.5)*Math.max(.08,h-1.04),.026,.594,.841,1);u+=.67}
        else{for(const s of [1,-1]){const k=slips.pop();if(k===undefined||rand()<.14)continue;put(tile,'memo'+k,sheets[k],paper,b,u+.115+(rand()-.5)*.02,y+s*(h*.18)+(rand()-.5)*.05,.026,.21,.315,1)}u+=.27}
        n++;
      }
    });
    const meshes=[],c=new T.Color();
    for(const {geometry,material,list:items} of tiles.values()){
      const mesh=new T.InstancedMesh(geometry,material,items.length);
      items.forEach(([m,tint],i)=>{mesh.setMatrixAt(i,m);if(tint!==undefined&&material===felt)mesh.setColorAt(i,c.setHex(tint))});
      mesh.computeBoundingSphere();mesh.name='Campus · noticeboards';mesh.visible=false;mesh.receiveShadow=true;mesh.raycast=()=>{};
      Object.assign(mesh.userData,{district:true,decoration:true,noTrace:true});chosen.push(mesh);meshes.push(mesh);
    }
    return meshes;
  }
  const choose=eye=>{for(const m of chosen){const s=m.boundingSphere;m.visible=Math.abs(eye.y-s.center.y)<9&&at.copy(s.center).distanceTo(eye)-s.radius<SEEN}};
  return {build,choose};
}

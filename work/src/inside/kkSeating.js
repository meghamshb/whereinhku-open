// Movable furniture and laboratory terminals. The room lists establish
// use, while the seminar photos establish the families of furniture.
import {along,add} from './batch.js';
import {caseDesk} from './venue.js';

const graphite=0x353535,shoe=0x26262a,aluminium=0xb9baba,cream=0xf7ecd1;

export function casterBase(b,x,y,z){
  b.post([x,z],y+.249,.37,.091,graphite,'metal');
  b.post([x,z],y+.358,.136,.069,aluminium,'brushed');
  b.post([x,z],y+.109,.054,.181,graphite);
  for(let j=0;j<5;j++){
    const t=Math.PI*.4*j+.37;
    const u=x+.247*Math.cos(t),w=z+.247*Math.sin(t);
    b.pipe([x,y+.128,z],[u,y+.073,w],.04,graphite,'metal');
    b.post([u,w],y+.068,.052,.037,shoe);
    b.pipe([u-.022,y+.036,w],[u+.022,y+.036,w],.062,shoe);
  }
}

function chair(b,{x,z,tier:y,angle,shade},v){
  const n=[Math.sin(angle),Math.cos(angle)];
  const at=(u,t)=>add(along([x,z],n,u),n,t);
  const task=v.seminar||v.lab;
  const turn=v.conference||task||v.green;
  if(turn){
    casterBase(b,x,y,z);
  }else{
    for(const s of [-1,1])for(const t of [-1,1]){
      const a=at(.165*s,.127*t),c=at(.217*s,.196*t);
      b.pipe([a[0],y+.427,a[1]],[c[0],y+.026,c[1]],.028,graphite,'metal');
      b.post(c,y+.022,.044,.032,shoe);
    }
  }
  b.box(at(0,0),y+.417,.398,.061,.364,graphite,'metal',n);
  b.cushion(at(0,-.012),y+.463,.471,.079,.453,shade,'fabric',angle);
  b.box(at(0,.203),y+.512,.136,.212,.038,graphite,'metal',n);
  const back=task?.554:.478;
  b.cushion(at(0,.228),y+.471+back/2,.466,.48,.078,shade,task?'acoustic':'fabric',angle,.12);
  if(task){
    for(let j=0;j<6;j++)
      b.box(at(0,.256+.004*j),y+.691+.041*j,.373,.009,.028,graphite,'metal',n);
  }
  if(turn){
    for(const s of [-1,1]){
      b.box(at(s*.224,.041),y+.552,.024,.222,.075,graphite,'metal',n);
      b.cushion(at(s*.236,-.038),y+.675,.052,.041,.267,shoe,'leather',angle);
    }
  }
  b.lighting.stamp([x,z],.301,.311,n,0,.482,.61);
}

function deskArc(b,plan,row,bank){
  const {venue:v}=plan,{x,w}=bank,y=row.tier;
  const {n,pos,edge}=caseDesk(v.curve,row,bank);
  const tint=v.green?0xece8d6:0xe0a462;
  const surface=v.green?0x638b75:0xffc589;
  // A continuous writing surface keeps the ends flush with the cheeks.
  // Rotated rectangular slats project past them on the curved rows.
  const top=[...edge(.33),...edge(.768).reverse()];
  const finish=v.green?'labPaint':'walnut';
  b.plate(top,y+.773,surface,finish);
  b.plate(top,y+.714,tint,finish);
  for(let j=0;j<n;j++){
    const a=x-w*.5+j*w/n,e=a+w/n;
    const slat=(r,h,t,d,c,key='solid')=>b.strip(pos(a,r),pos(e,r),y+h,t,d,c,key);
    slat(.779,.42,.819,.077,tint,finish);
    slat(.774,.817,.043,.087,tint,finish);
    slat(.335,.7435,.059,.015,v.green?cream:0xb07946);
    slat(.781,.052,.083,.079,graphite,'metal');
    if(!j||j===n-1){
      const u=j?e:a;
      b.strip(pos(u,.337),pos(u,.799),y+.632,.402,.055,tint,finish);
      b.strip(pos(u,.419),pos(u,.774),y+.231,.46,.049,tint,finish);
    }
  }
}

function table(b,v,o){
  const {x,z,w,d}=o;
  const count=Math.max(1,Math.round(w/(v.conference?2:1.813)));
  for(let i=0;i<count;i++){
    const u=x-w/2+w/count*(i+.5),span=w/count;
    b.box([u,z],.739,span-.013,.051,d,0xc1bfb7,'metal');
    b.box([u,z],.763,span-.013,.017,d-.007,0xf3f1e5,'labPaint');
    for(const s of [-1,1]){
      const p=u+s*(span/2-.106);
      const m=v.conference?2:1;
      for(let j=0;j<m;j++)b.box([p,m===2?z+(j-.5)*(d-.668):z],.402,.047,.656,.089,graphite,'metal');
      b.box([p,z],.076,.055,.043,d-.079,graphite,'metal');
      for(const t of [-1,1]){
        const end=z+t*(d*.5-.064);
        b.pipe([p-.017,.036,end],[p+.017,.036,end],.071,shoe);
      }
    }
    if(!v.conference)b.box([u,z-d*.5+.082],.538,span-.231,.359,.031,0xd2d2ce,'metal');
    b.lighting.stamp([u,z],span*.54,d*.491,[0,1],0,.631,.326);
  }
  if(v.conference){
    for(let i=0;i<4;i++){
      const p=[x,z-2.123+1.438*i];
      b.box(p,.777,.084,.013,.464,0x6d6b69,'metal');
      b.box(p,.785,.062,.009,.421,aluminium,'brushed');
    }
  }
}

function terminal(b,{x,z},bloomberg){
  const monitors=bloomberg?[-.249,.249]:[0];
  const back=z-.696;
  b.box([x,back],.786,.393,.023,.211,graphite);
  for(const side of monitors){
    const u=x+side;
    const width=side?.487:.598;
    b.box([u,back],.943,.065,.309,.046,aluminium,'brushed');
    b.box([u,back],1.106,width,.316,.05,graphite,'metal');
    b.box([u,back+.027],1.108,width-.026,.279,.01,0x222d38,'glass');
    // Dark resting screens. No live financial information.
    b.box([u+.138,back+.025],.961,.009,.006,.007,0xafcb9e,'lamp');
  }
  b.box([x,z-.401],.789,.422,.034,.159,bloomberg?aluminium:graphite,'metal');
  for(let j=0;j<5;j++){
    b.box([x,z-.455+j*.027],.807,.396,.01,.021,
      bloomberg&&j===0?0xd18c35:0x3b3834,'labPaint');
    if(bloomberg&&j>0)b.box([x-.152,z-.455+j*.027],.816,.092,.009,.021,j<3?0x548f5d:0xdac04b);
  }
  b.cushion([x+.304,z-.398],.791,.053,.043,.108,0x423e3a,'labPaint');
}

function lecternDisplay(b,o){
  const {x,z,w,d}=o;
  if(o.console){
    b.box([x,z],.51,w,.976,d,0x574538,'walnut');
    b.box([x,z],1.015,w+.031,.047,d+.011,graphite);
  }else{
    b.box([x,z],.064,w*.68,.081,d,graphite,'metal');
    b.box([x,z],.702,.148,1.276,.144,graphite,'metal');
    b.box([x,z],1.389,w,.671,.079,shoe);
    b.box([x,z+.042],1.386,w-.048,.617,.014,0x253040,'glass');
  }
}

export function facultySeating(b,plan){
  const {venue:v,rows,seats}=plan;
  for(const o of v.obstacles){
    if(o.desk)table(b,v,o);
    if(o.console||o.display)lecternDisplay(b,o);
  }
  if(v.caseRoom){
    for(const row of rows)for(const bank of row.blocks)deskArc(b,plan,row,bank);
    if(v.frontMonitors)for(const s of [-1,1]){
      const x=s*.641,z=rows[0].z-.907;
      b.box([x,z],.448,1.268,.743,.102,shoe,'metal');
      b.box([x,z-.049],.451,1.197,.675,.013,0x35434d,'glass');
    }
  }
  for(const seat of seats){
    chair(b,seat,v);
    if(v.lab)terminal(b,seat,v.bloomberg);
  }
}

import {SPECIES,WOODLAND} from '../species.js';
import {openGroves} from '../precinct/woodlandEdge.js';

// Keep the survey buffer intact for woodland.covers and foreground retries.
export function canopyGrid({info,raw,main=false}){
  const {n,size:[W,H],at,lo,span,step=1}=info;
  const mask=new Uint8Array(raw,n*7);
  const steps=new Uint16Array(raw,0,n),tone=new Uint8Array(raw,n*2,n),deep=new Uint8Array(raw,n*3,n),photo=new Uint8Array(raw,n*4,n*3);
  const p=new Float32Array(n*3),leaf=new Uint8Array(n*4),colour=new Uint8Array(n*4),id=new Int32Array(W*H).fill(-1);
  const tints=WOODLAND.map(s=>SPECIES[s].tint),hue=tints.map(t=>(t[0]-.19)/.1*255),light=tints.map(t=>(t[2]-.22)/.14*255);
  let k=0,h=0;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const cellIndex=j*W+i;
    if(!(mask[cellIndex>>3]>>(cellIndex&7)&1))continue;
    h=h+steps[k]&65535;
    p[k*3]=at[0]+i*step;p[k*3+1]=lo+h*span/65535;p[k*3+2]=-(at[1]+j*step);
    leaf[k*4]=tone[k]%32*8;leaf[k*4+1]=deep[k];leaf[k*4+2]=hue[tone[k]>>5];leaf[k*4+3]=light[tone[k]>>5];
    for(let c=0;c<3;c++)colour[k*4+c]=photo[c*n+k];
    id[cellIndex]=k++;
  }
  const removed=new Set(),sites=main?openGroves(info,id,p,removed):[];
  // Square tiles, so that hills out of view cost nothing. They share one set
  // of vertices and differ only in their triangles.
  const TILE=120,across=Math.ceil(W/TILE),counts=new Uint32Array(across*Math.ceil(H/TILE));
  const cell=(i,j)=>Math.floor(j/TILE)*across+Math.floor(i/TILE);
  const full=(i,j)=>id[j*W+i]>=0&&id[j*W+i+1]>=0&&id[j*W+W+i]>=0&&id[j*W+W+i+1]>=0;
  for(let j=0;j<H-1;j++)for(let i=0;i<W-1;i++)if(full(i,j))counts[cell(i,j)]+=6;
  const coarse=[...counts].map(()=>[]);
  const tiles=[...counts].map(c=>new Uint32Array(c)),normal=new Float32Array(n*3);counts.fill(0);
  const face=(a,b,c)=>{
    a*=3;b*=3;c*=3;
    const x=p[c]-p[b],y=p[c+1]-p[b+1],z=p[c+2]-p[b+2],u=p[a]-p[b],v=p[a+1]-p[b+1],w=p[a+2]-p[b+2];
    const l=y*w-z*v,m=z*u-x*w,k=x*v-y*u;
    normal[a]+=l;normal[a+1]+=m;normal[a+2]+=k;normal[b]+=l;normal[b+1]+=m;normal[b+2]+=k;normal[c]+=l;normal[c+1]+=m;normal[c+2]+=k;
  };
  for(let j=0;j<H-1;j++)for(let i=0;i<W-1;i++){
    if(!full(i,j))continue;
    const a=id[j*W+i],b=id[j*W+i+1],c=id[j*W+W+i],d=id[j*W+W+i+1],q=cell(i,j),out=tiles[q],o=counts[q];counts[q]+=6;
    // Split each cell along its flatter diagonal.
    if(Math.abs(p[a*3+1]-p[d*3+1])<Math.abs(p[b*3+1]-p[c*3+1])){
      out[o]=a;out[o+1]=b;out[o+2]=d;out[o+3]=a;out[o+4]=d;out[o+5]=c;face(a,b,d);face(a,d,c);
    }else{out[o]=a;out[o+1]=b;out[o+2]=c;out[o+3]=b;out[o+4]=d;out[o+5]=c;face(a,b,c);face(b,d,c)}
  }
  // Every other row and column, for tiles far from the camera.
  if(step===1)for(let j=0;j<H-2;j+=2)for(let i=0;i<W-2;i+=2){
    const a=id[j*W+i],b=id[j*W+i+2],c=id[(j+2)*W+i],d=id[(j+2)*W+i+2],out=coarse[cell(i,j)];
    if(a>=0&&b>=0&&c>=0&&d>=0&&full(i,j)&&full(i+1,j)&&full(i,j+1)&&full(i+1,j+1))out.push(a,b,d,a,d,c);
    else for(const [x,y] of [[i,j],[i+1,j],[i,j+1],[i+1,j+1]])if(full(x,y)){const p=id[y*W+x],q=id[y*W+x+1],r=id[(y+1)*W+x],t=id[(y+1)*W+x+1];out.push(p,q,t,p,t,r)}
  }
  for(let i=0;i<normal.length;i+=3){const l=1/(Math.hypot(normal[i],normal[i+1],normal[i+2])||1);normal[i]*=l;normal[i+1]*=l;normal[i+2]*=l}
  const batches=[];
  for(const [k,fine] of tiles.entries()){
    if(!fine.length)continue;
    const index=new Uint32Array(fine.length+coarse[k].length);index.set(fine);index.set(coarse[k],fine.length);
    const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
    // Every coarse corner already belongs to a complete fine cell.
    for(let i=0;i<fine.length;i++)for(let axis=0;axis<3;axis++){
      const x=p[fine[i]*3+axis];
      if(x<lo[axis])lo[axis]=x;
      if(x>hi[axis])hi[axis]=x;
    }
    batches.push({index,count:fine.length,lo,hi});
  }
  return {main,p,normal,leaf,colour,tiles:batches,sites,removed};
}

export function canopyBuffers({p,normal,leaf,colour,tiles}){
  return [...new Set([p.buffer,normal.buffer,leaf.buffer,colour.buffer,...tiles.map(t=>t.index.buffer)])];
}

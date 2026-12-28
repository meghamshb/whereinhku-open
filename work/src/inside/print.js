// Small posted papers are visual context only. Ink marks give the weight
// and spacing of paragraphs without inventing schedules, dates or directions.
export function notice(c,w,h,style=0){
  c.save();
  c.scale(w,h);
  c.fillStyle=['#f4f2eb','#d9dedd','#fcf6e0','#e8eee7','#e7e4d5'][style%5];
  c.fillRect(0,0,1,1);
  const ink=['#233a51','#762e22','#524735','#245044'][style%4];
  const banner=style%3===1;
  if(banner){c.fillStyle=ink;c.fillRect(0,0,1,.187)}
  c.fillStyle=banner?'#fffbee':ink;
  c.font='600 '+(h*.039)+'px Arial, sans-serif';c.textAlign='center';
  c.scale(1/w,1/h);
  c.fillText('通告   NOTICE',.5*w,.121*h,.8*w);
  c.scale(w,h);
  c.fillStyle=ink;
  c.fillRect(.084,.172,.832,.004);
  const columns=style%3===2?2:1;
  let seed=style+51;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<columns;i++){
    const start=.096+.445*i,span=columns===1?.806:.368;
    for(let section=0;section<3;section++){
      const y=.225+section*.215;
      c.fillStyle=ink;c.fillRect(start,y,span*(.24+.41*rand()),.011);
      c.fillStyle='#232e2cb4';
      for(let row=0;row<5;row++){
        const end=start+span*(row===4?.38+.44*rand():1);
        for(let x=start;x<end-.01;){
          const len=Math.min(.022+.073*rand(),end-x);
          c.fillRect(x,y+.039+row*.025,len,.005+.003*rand());
          x+=len+.006+.012*rand();
        }
      }
    }
  }
  c.fillStyle='#57534f';c.fillRect(.118,.909,.764,.003);
  c.fillRect(.607,.931,.275,.007);
  c.restore();
}

// Long departmental names occupy two balanced lines above narrow doors.
// Keep a compact code together, including the room suffix and punctuation.
export function mountLabel(c,w,h,text){
  c.fillStyle='#24403c';c.fillRect(0,0,w,h);
  const label=s=>c.measureText(s).width;
  c.font='600 100px Inter,Arial,sans-serif';
  const lines=[text];
  if(label(text)*h*.0047>w*.935&&text.includes(' ')){
    const words=text.split(' ');
    let span=Infinity;
    for(let i=1;i<words.length;i++){
      const a=words.slice(0,i).join(' '),b=words.slice(i).join(' ');
      const current=Math.max(label(a),label(b));
      if(current<span){span=current;lines[0]=a;lines[1]=b}
    }
  }
  const size=Math.min(h*(lines.length===1?.51:.363),w*93/Math.max(...lines.map(label)));
  c.font='600 '+size+'px Inter,Arial,sans-serif';
  c.fillStyle='#fffef2';c.textAlign='center';c.textBaseline='middle';
  lines.forEach((s,i)=>c.fillText(s,w*.5,h*.523+(i-(lines.length-1)*.5)*size*1.25));
}

export function extensionNotices(c,w,h){
  c.fillStyle='#5e3d2a';c.fillRect(0,0,w,h);
  c.fillStyle='#274138';c.fillRect(w*.009,h*.018,w*.982,h*.964);
  // Papers turn over. Keep the larger green and yellow artwork behind
  // the two smaller white sheets seen nearest the door in IMG_9569.
  for(let col=0;col<6;col++)for(let row=0;row<2;row++){
    c.save();c.translate(w*(.096+.162*col),h*(.257+.476*row));c.rotate(Math.sin(col*17+row)*.041);
    const pw=w*.155,ph=h*(.449+.021*Math.cos(3*col));
    c.translate(-pw*.5,-ph*.5);
    c.fillStyle='#09171286';c.fillRect(1,2,pw,ph);
    notice(c,pw,ph,col+row*6);
    if(col>1){
      const gold=col===5||col===2;
      c.fillStyle=gold?'#efbd37':'#174336';c.fillRect(0,0,pw,ph*.56);
      c.fillStyle=gold?'#602d26':'#f7efde';
      for(let i=0;i<4;i++)c.fillRect(.075*pw,ph*(.067+i*.056),pw*(i===2?.362:.691),.031*ph);
      c.fillStyle=gold?'#953c31':'#7d9c76';
      c.beginPath();c.arc(.741*pw,.46*ph,.195*pw,0,Math.PI*2);c.fill();
      if(row&&col!==5){
        c.translate(.061*pw,-.06*ph);notice(c,pw*.762,ph*.835,col);
      }
    }
    c.fillStyle='#8c4132';c.beginPath();c.arc(pw*.5,ph*.026,ph*.014,0,Math.PI*2);c.fill();
    c.restore();
  }
}

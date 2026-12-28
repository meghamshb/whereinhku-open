// Reconstructed from the East Gate approach, looking downhill.
export function mainArt(style,{g,h,rect,label}){
  if(style!=='mbLanes')return false;
  const blue='#193963',white='#f6f9f6';
  rect(0,0,600,h,white);
  rect(5,5,590,h-10,blue);
  label('GET IN LANE',300,37,36,white,710,506,'center');
  label('選定行車綫',300,81,34,white,590,516,'center');
  rect(6,109,588,4,white);
  rect(298,109,4,h-115,white);
  for(const [s,en,zh] of [[-1,'Pok Fu Lam Rd','薄扶林道'],[1,'Bonham Rd','般咸道']]){
    const x=300+148*s;
    label(en,x,144,32,white,570,263,'center');
    label(zh,x,185,32,white,570,259,'center');
    g.strokeStyle=g.fillStyle=white;g.lineWidth=14;
    g.beginPath();
    g.moveTo(x-25*s,h-22);g.lineTo(x-25*s,267);
    g.quadraticCurveTo(x-25*s,246,x-3*s,246);g.lineTo(x+23*s,246);g.stroke();
    g.beginPath();
    g.moveTo(x+56*s,246);g.lineTo(x+19*s,221);g.lineTo(x+19*s,271);g.fill();
  }
  return true;
}

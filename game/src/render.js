// Original cave basin: scalloped stone, fungal groves and hand-built workshops.
import { TILE, DAY_TICKS, SEASON_DAYS, SEASONS } from './config.js';
import { BUILDINGS } from './buildings.js';
const ink='#102127';
function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
function poly(c,points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
function glow(c,x,y,r,color){const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
function building(c,k,x,y){
 c.save();c.translate(x,y);ellipse(c,17,28,25,10,'#07131788');
 if(k==='mossfarm'){
  for(let i=0;i<3;i++){poly(c,[[-5,6+i*9],[29,2+i*9],[36,10+i*9],[1,15+i*9]],'#526151');poly(c,[[-2,5+i*9],[27,2+i*9],[31,7+i*9],[2,11+i*9]],'#2b6e59');for(let j=0;j<4;j++){c.fillStyle='#a1c982';c.fillRect(j*7,5+i*9,4,3);}}
 }else if(k==='well'){
  ellipse(c,16,19,23,16,'#567f80');c.fillStyle='#4b686c';c.fillRect(-7,18,46,14);ellipse(c,16,18,20,12,'#122d3c');ellipse(c,16,17,15,8,'#5ec4c5');c.strokeStyle='#b8d4b5';c.lineWidth=3;c.beginPath();c.moveTo(-2,14);c.lineTo(-2,-7);c.lineTo(32,-7);c.lineTo(32,14);c.stroke();c.strokeStyle='#c8ac74';c.beginPath();c.moveTo(16,-7);c.lineTo(16,13);c.stroke();
 }else if(k==='lantern'){
  glow(c,16,5,80,'#f3bc5145');c.strokeStyle='#768076';c.lineWidth=5;c.beginPath();c.moveTo(0,30);c.lineTo(0,0);c.quadraticCurveTo(16,-27,32,0);c.lineTo(32,30);c.stroke();c.fillStyle='#e9bb5c';c.fillRect(11,-5,10,16);c.fillStyle='#fff0a3';c.fillRect(14,-2,4,10);
 }else if(k==='wall'){
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){c.fillStyle=(i+j)%2?'#718078':'#596c65';c.fillRect(i*11,j*10,9,8);}
 }else{
  c.fillStyle=k==='kiln'?'#795342':'#62736b';c.fillRect(-3,8,40,26);poly(c,[[-8,9],[15,-11],[43,9]],k==='hall'?'#4b6e72':k==='grainvat'?'#9f8253':'#91533c');poly(c,[[-8,9],[15,-11],[15,-5],[-2,12]],'#abc0a033');c.fillStyle=ink;c.fillRect(10,18,11,16);c.fillStyle='#e6c27b';c.fillRect(0,16,6,7);c.fillRect(27,16,6,7);
  if(k==='kiln'){c.fillStyle='#8c6c59';c.fillRect(26,-13,9,21);glow(c,16,24,42,'#ff994534');c.fillStyle='#ffba65';c.fillRect(13,21,5,10);for(let i=0;i<3;i++)ellipse(c,31+i*3,-20-i*7,5+i,3,'#acc4b51a');}
  if(k==='hall'){c.strokeStyle='#c1c4ab';c.lineWidth=3;c.beginPath();c.moveTo(5,8);c.lineTo(26,8);c.stroke();c.fillStyle='#778882';c.fillRect(34,29,10,6);}
  if(k==='grainvat'){ellipse(c,-6,28,8,6,'#b99a62');c.fillStyle='#e7d194';c.fillRect(-10,24,8,3);}
 }
 c.restore();
}
export function drawMap(c,world,colonists,state={}){
 const w=world.w*TILE,h=world.h*TILE;c.fillStyle='#0b1920';c.fillRect(0,0,w,h);
 for(let y=0;y<world.h;y++)for(let x=0;x<world.w;x++){
  const t=world.tiles[y][x],px=x*TILE,py=y*TILE,n=((x*37+y*71)%19)/19;
  if(t.kind==='rock'){
   poly(c,[[px-5,py+10],[px+8,py-4],[px+28,py+2],[px+37,py+22],[px+24,py+34],[px,py+30]],n>.5?'#22343a':'#1c2d34');
   c.strokeStyle='#40525755';c.beginPath();c.moveTo(px+5,py+10);c.lineTo(px+14,py+3);c.lineTo(px+27,py+7);c.stroke();
  }else{
   c.fillStyle=n>.5?'#344441':'#32423f';c.fillRect(px,py,32,32);
   c.fillStyle='#afae7830';c.fillRect(px+4+n*17,py+8,2,1);c.fillRect(px+20,py+22,3,1);
   if(t.kind==='water'){ellipse(c,px+16,py+18,24,18,'#2c6d78');ellipse(c,px+15,py+14,14,8,'#438b91');c.strokeStyle='#92c3ad66';c.beginPath();c.moveTo(px+4,py+15);c.lineTo(px+23,py+15);c.stroke();}
   if(t.kind==='moss'&&t.yield>0){ellipse(c,px+16,py+22,21,12,'#355c49');for(let i=0;i<5;i++){const mx=px+3+i*6,my=py+10+(i%2)*10;c.fillStyle='#9caa7c';c.fillRect(mx,my,2,12);ellipse(c,mx+1,my,5,3,i%2?'#a6c386':'#6d9f78');}}
   if(t.kind==='lumen'&&t.yield>0){glow(c,px+16,py+15,45,'#8cacf528');for(let i=0;i<3;i++)poly(c,[[px+4+i*10,py+24],[px+8+i*10,py+2+i*5],[px+13+i*10,py+24]],i%2?'#a4c9dc':'#6e9fba');}
  }
 }
 // Ancient footways mark the basin's habitable core; paving can extend them.
 c.strokeStyle='#b9a77a24';c.lineWidth=21;c.lineCap='round';c.beginPath();c.moveTo(300,300);c.bezierCurveTo(440,265,540,370,750,320);c.stroke();
 c.strokeStyle='#c4b88c22';c.setLineDash([4,15]);c.lineWidth=2;c.stroke();c.setLineDash([]);
 for(let y=0;y<world.h;y++)for(let x=0;x<world.w;x++){const t=world.tiles[y][x];if(t.building)building(c,t.building,x*TILE,y*TILE);}
 // Lighting follows actual lanterns and luminous deposits, rather than a flat tile tint.
 const shade=c.createRadialGradient(520,315,80,520,315,570);shade.addColorStop(0,'transparent');shade.addColorStop(1,state?.dim?'#020d20bb':'#05121c88');c.fillStyle=shade;c.fillRect(0,0,w,h);
 const labels=[];
 colonists.forEach((p,i)=>{
  const x=p.x*TILE+16,y=p.y*TILE+16;ellipse(c,x,y+9,9,4,'#071b20aa');c.fillStyle=['#e7bd76','#92c5b0','#c99a84','#aab4d9','#d4b7cf'][i];c.fillRect(x-5,y-1,10,12);ellipse(c,x,y-6,5,5,'#e6d5ac');c.fillStyle='#ecce7f';c.fillRect(x-7,y-8,14,3);glow(c,x+7,y,20,'#e7c56e20');
  const b=p.target&&world.tiles[p.target.y]?.[p.target.x]?.building;const text=`${p.name} · ${p.task==='work'?(BUILDINGS[b]?.job||'FORAGING'):p.task==='walk'?'WALKING':'IDLE'}`;
  c.font='bold 10px Arial';const tw=c.measureText(text).width+12;let lx=Math.max(4,Math.min(w-tw-4,x-tw/2)),ly=y-33;
  while(labels.some(r=>Math.abs(r.y-ly)<17&&lx<r.x+r.w&&lx+tw>r.x))ly-=19;
  labels.push({x:lx,y:ly,w:tw});c.fillStyle='#0b1c22e8';c.fillRect(lx,ly,tw,17);c.fillStyle='#e2ddbc';c.fillText(text,lx+6,ly+12);
 });
 c.font='italic 16px Georgia';c.fillStyle='#9cb4ab88';c.fillText('Whispering beds',110,470);c.fillText('The blue seam',770,150);
}
export function drawHighlight(c,t){if(!t)return;c.strokeStyle='#efce8c';c.lineWidth=2;c.strokeRect(t.x*TILE+1,t.y*TILE+1,30,30);}
export function clockText(tick){const d=Math.floor(tick/DAY_TICKS);return `Day ${d+1} · ${SEASONS[Math.floor(d/SEASON_DAYS)%4]} · ${String(Math.floor(tick%DAY_TICKS/DAY_TICKS*24)).padStart(2,'0')}:00`;}

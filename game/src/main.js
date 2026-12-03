// One simulation path drives both live play and deterministic verification.
import { START_COLONISTS, DAY_TICKS, WORK_TICKS } from './config.js';
import { makeWorld, tileAt, T } from './world.js';
import { makeColonists, stepColonist, assignWalk } from './colonists.js';
import { makeStock, canAfford, pay, yieldFor, addStock, dailyUpkeep, workBuilding } from './economy.js';
import { BUILDINGS, buildCost } from './buildings.js';
import { drawMap, clockText, drawHighlight } from './render.js';
import { bindInput } from './input.js';
import { makeRng } from './random.js';
const seed = Number(new URLSearchParams(location.search).get('seed') || 7);
const canvas = document.getElementById('map'), ctx = canvas.getContext('2d');
const world = makeWorld(seed), colonists = makeColonists(world, makeRng(seed+1), START_COLONISTS), stock = makeStock();
const keys = Object.keys(BUILDINGS);
let picked = 5, hover = null, tick = 0, paused = false, speed = 1, placed = 0;
let status = 'playing', health = 3, cycles = 0, lastFrame = 0;
let msg = 'Begin with a Stonecutters Lodge [6], then cistern, garden, kitchen and retort.';
const day = () => Math.floor(tick / DAY_TICKS) + 1;
const dim = () => day() >= 17 && day() <= 24;
function refresh() {
 document.getElementById('res').innerHTML = Object.entries(stock).map(([k,v]) => `<span><b>${v}</b> ${k === 'grain' ? 'meals' : k}</span>`).join('');
 document.getElementById('clock').textContent = clockText(tick) + (paused ? ' · PAUSED' : ` · ${speed}×`);
 document.getElementById('msg').textContent = msg;
 document.getElementById('goal').innerHTML = `<strong>${status === 'won' ? 'CHARTER SEALED — YOU SURVIVED' : status === 'lost' ? 'THE HOLLOW HAS GONE DARK' : dim() ? 'DIM SEASON · keep the hearth alive' : 'THE FIRST HOLLOW CHARTER'}</strong><span>Survive to day 25 · 5 workshops · 20 meals · 12 water · 12 lumen</span><span>${dim() ? 'Light demand is now 5/day.' : `Dim arrives day 17 · ${Math.max(0,17-day())} days to prepare.`} Daily: 5 food + 3 water + ${dim()?5:2} lumen · Resolve ${health}/3 · Built ${placed}</span>`;
 const menu = document.getElementById('menu'); menu.innerHTML = '';
 keys.forEach((k,i) => {
  const b=BUILDINGS[k], d=document.createElement('button');
  d.className='item'+(picked===i?' sel':'')+(canAfford(stock,b.cost)?'':' locked');
  d.innerHTML=`<b><em>${i+1}</em> ${b.name}</b><small>${Object.entries(b.cost).map(([r,v])=>`${v} ${r}`).join(' · ')}</small><small>${b.desc}</small>`;
  d.onclick=()=>{picked=i; refresh();}; menu.appendChild(d);
 });
 document.getElementById('crew').innerHTML=colonists.map(c=>`<div class="colonist"><b>${c.name}</b><span>${taskLabel(c)}</span><i style="width:${Math.min(100,c.progress/WORK_TICKS*100)}%"></i></div>`).join('');
 document.getElementById('outcome').hidden=status==='playing';
 document.getElementById('outcome-title').textContent=status==='won'?'A home beneath the mountain.':'The last lantern went out.';
 document.getElementById('outcome-copy').textContent=status==='won'?'Five hands, a living supply chain, and a charter earned through the Dim. Your settlement is safe.': 'Three days without enough food, water or light broke the colony. Start with stonecutting, then close the supply chain.';
}
function taskLabel(c) {
 const b=c.target && tileAt(world,c.target.x,c.target.y)?.building;
 return c.task==='walk' ? `TO ${b ? BUILDINGS[b].name.toUpperCase() : 'FORAGE'}` : c.task==='work' ? (b ? BUILDINGS[b].job : 'FORAGING') : 'SEEKING WORK';
}
function tileClick(x,y) {
 if(status!=='playing') return;
 const t=tileAt(world,x,y), k=keys[picked];
 if(!t || t.kind===T.ROCK || t.kind===T.WATER || t.building) {msg='Invalid site — choose open cave floor.';refresh();return;}
 if(!canAfford(stock,buildCost(k))) {msg=`Need more resources for ${BUILDINGS[k].name}.`;refresh();return;}
 pay(stock,buildCost(k)); t.building=k; t.cycles=0; placed++;
 msg=`Built ${BUILDINGS[k].name}. ${BUILDINGS[k].desc}`;
 assignIdle(); refresh();
}
function assignIdle() {
 const claimed=new Set(colonists.filter(c=>c.task!=='idle'&&c.target).map(c=>`${c.target.x},${c.target.y}`));
 for(const c of colonists) {
  if(c.task!=='idle') continue;
  const jobs=[];
  for(let y=1;y<world.h-1;y++) for(let x=1;x<world.w-1;x++) {
   const t=tileAt(world,x,y), b=BUILDINGS[t.building];
   if(claimed.has(`${x},${y}`)) continue;
   if(b?.output && canAfford(stock,b.input||{})) jobs.push({x,y,kind:t.kind,score:1000-(t.cycles||0)*2});
   else if(!t.building&&t.yield>0) jobs.push({x,y,kind:t.kind,score:0});
  }
  jobs.sort((a,b)=>b.score-a.score || (Math.abs(a.x-c.x)+Math.abs(a.y-c.y))-(Math.abs(b.x-c.x)+Math.abs(b.y-c.y)));
  for(const j of jobs) if(assignWalk(world,c,j,'work')) {claimed.add(`${j.x},${j.y}`); break;}
 }
}
function simulateTick() {
 if(status!=='playing') return;
 tick++;
 for(const c of colonists) {
  const ev=stepColonist(world,c,tick);
  if(ev?.type!=='done') continue;
  const t=tileAt(world,ev.x,ev.y);
  if(t.building) {
   if(workBuilding(stock,t.building)) {t.cycles=(t.cycles||0)+1; cycles++; msg=`${c.name}: ${BUILDINGS[t.building].job.toLowerCase()} complete.`;}
  } else if(t.yield>0) {t.yield--;addStock(stock,yieldFor(t.kind));}
 }
 if(tick%30===0) assignIdle();
 if(tick%DAY_TICKS===0) {
  const up=dailyUpkeep(stock,colonists.length,dim());
  if(!up.ok) {health--;msg=`SHORTAGE: ${up.missing.join(', ')}. Resolve ${health}/3 — restore supplies.`;}
  if(health<=0) status='lost';
  const workshops=new Set(world.tiles.flat().filter(t=>BUILDINGS[t.building]?.output).map(t=>t.building));
  if(status==='playing'&&day()>=25&&workshops.size===5&&stock.grain>=20&&stock.water>=12&&stock.lumen>=12) status='won';
 }
}
bindInput(canvas,{onTile:tileClick,onHover:(x,y)=>{hover={x,y};},onCancel:()=>{hover=null;msg='Select a workshop [1–7] then choose open floor.';refresh();},onKey:(k,arg)=>{
 if(k==='pick'&&arg>=0&&arg<keys.length) picked=arg;
 if(k==='pause') paused=!paused;
 if(k==='faster') speed=Math.min(4,speed+1);
 if(k==='slower') speed=Math.max(1,speed-1);
 if(k==='restart') location.reload();
 refresh();
}});
document.getElementById('restart').onclick=()=>location.reload();
document.getElementById('pause').onclick=()=>{paused=!paused;refresh();};
function frame(now) {
 if(now-lastFrame>=1000/60) {
  if(!paused) for(let s=0;s<speed;s++) simulateTick();
  ctx.clearRect(0,0,canvas.width,canvas.height); drawMap(ctx,world,colonists,{tick,dim:dim()});drawHighlight(ctx,hover);
  if(tick%10===0||status!=='playing')refresh(); lastFrame=now;
 }
 requestAnimationFrame(frame);
}
assignIdle();refresh();requestAnimationFrame(frame);
window.GLOWHOLLOW_DEBUG={world,colonists,stock,
 get placed(){return placed;}, get tick(){return tick;},get status(){return status;},get health(){return health;},get cycles(){return cycles;},get paused(){return paused;},
 advance(n){for(let i=0;i<n;i++)simulateTick();refresh();drawMap(ctx,world,colonists,{tick,dim:dim()});}
};

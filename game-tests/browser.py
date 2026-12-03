"""Real UI actions + the exact live tick path; never inject settlement state."""
import json, pathlib, subprocess, time
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT.parent; SHOTS=OUT/'shots-v6'; SHOTS.mkdir(exist_ok=True)
server=subprocess.Popen(['/usr/bin/python3','-m','http.server','8769','--bind','127.0.0.1','--directory',str(ROOT/'game')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
report={'checks':[], 'stages':[], 'page_errors':[], 'external_requests':[]}
try:
 time.sleep(.5)
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':1280,'height':720},device_scale_factor=1)
  page.on('pageerror',lambda e:report['page_errors'].append(str(e)))
  page.on('request',lambda r:report['external_requests'].append(r.url) if not r.url.startswith(('http://127.0.0.1:8769/','data:')) else None)
  def check(name,condition):
   assert condition,name
   report['checks'].append(name)
  def state():return page.evaluate('({status:GLOWHOLLOW_DEBUG.status,tick:GLOWHOLLOW_DEBUG.tick,stock:{...GLOWHOLLOW_DEBUG.stock},placed:GLOWHOLLOW_DEBUG.placed,cycles:GLOWHOLLOW_DEBUG.cycles,health:GLOWHOLLOW_DEBUG.health})')
  def load():
   page.goto('http://127.0.0.1:8769');page.wait_for_function('window.GLOWHOLLOW_DEBUG');page.keyboard.press('Space')
  def advance(n):page.evaluate('(n)=>GLOWHOLLOW_DEBUG.advance(n)',n)
  def clicktile(x,y):
   b=page.locator('#map').bounding_box();page.mouse.click(b['x']+(x+.5)*b['width']/32,b['y']+(y+.5)*b['height']/18)
  def build(key,x,y):
   page.keyboard.press(str(key));before=state();clicktile(x,y);after=state();check('build '+str(key)+' @ '+str((x,y)),after['placed']==before['placed']+1)
  def shot(name):
   page.mouse.move(20,20);page.wait_for_timeout(80)
   path=SHOTS/name;page.screenshot(path=str(path),type='jpeg',quality=88)
   check('screenshot byte cap '+name,path.stat().st_size<=262144)
   report['stages'].append({'path':str(path),'bytes':path.stat().st_size,**state()})
  load();before=state();page.wait_for_timeout(150);check('pause freezes live clock',state()['tick']==before['tick'])
  layout=page.evaluate('({crew:document.querySelector("#crew").getBoundingClientRect().bottom,panel:document.querySelector("#panel").getBoundingClientRect().bottom})')
  print('LAYOUT',layout)
  check('all five worker rows visible without scrolling',layout['crew']<=layout['panel'])
  page.keyboard.press('8');page.keyboard.press('9');clicktile(0,0);check('invalid rock placement has no cost',state()['stock']==before['stock'] and state()['placed']==0)
  build(6,13,7);check('exact lodge build costs',state()['stock']['stone']==22 and state()['stock']['grain']==21)
  old=state();clicktile(13,7);check('occupied placement rejected',state()['stock']==old['stock'] and state()['placed']==old['placed'])
  build(3,17,7);build(2,13,10);advance(1800)
  check('worker production really completes',state()['cycles']>0 and state()['stock']['stone']>12)
  shot('1-founding.jpg')
  build(4,17,10);build(5,21,10);build(1,16,8);advance(900);build(7,14,8)
  advance(5400)
  shot('2-working-hollow.jpg')
  jobs=page.evaluate('GLOWHOLLOW_DEBUG.world.tiles.flat().filter(t=>t.building).map(t=>({building:t.building,cycles:t.cycles}))')
  check('all five workshops produce',all(any(t['building']==k and t['cycles']>0 for t in jobs) for k in ['hall','well','mossfarm','grainvat','kiln']))
  claims=page.evaluate('GLOWHOLLOW_DEBUG.colonists.filter(c=>c.task!=="idle"&&c.target).map(c=>c.target.x+","+c.target.y)')
  check('workers claim unique jobs',len(claims)==len(set(claims)))
  # Observe completed live jobs one tick at a time, without assigning or mutating workers.
  recipes={'hall':({}, {'stone':5}), 'well':({}, {'water':9}), 'mossfarm':({'water':2},{'moss':8}), 'grainvat':({'moss':3,'water':2},{'grain':8}), 'kiln':({'moss':4},{'lumen':6})}
  observed=False
  for _ in range(200):
   before=state(); old=page.evaluate('GLOWHOLLOW_DEBUG.world.tiles.flat().filter(t=>t.building).map(t=>({building:t.building,cycles:t.cycles}))')
   advance(1); after=state(); new=page.evaluate('GLOWHOLLOW_DEBUG.world.tiles.flat().filter(t=>t.building).map(t=>({building:t.building,cycles:t.cycles}))')
   if after['cycles']==before['cycles']:continue
   expected=before['stock'].copy()
   for a,b in zip(old,new):
    n=b['cycles']-a['cycles']
    if not n:continue
    inputs,outputs=recipes[b['building']]
    for k,v in inputs.items():expected[k]-=v*n
    for k,v in outputs.items():expected[k]+=v*n
   check('browser job completion consumes exact inputs and gains exact outputs',after['stock']==expected)
   observed=True;break
  check('production delta observed without state injection',observed)
  advance(9000);shot('3-dim-season.jpg');check('visible Dim warning','DIM SEASON' in page.locator('#goal').inner_text())
  advance(9000);check('survival charter is achievable',state()['status']=='won');report['victory']=state();report['workshops']=jobs
  page.keyboard.press('r');page.wait_for_function('window.GLOWHOLLOW_DEBUG && GLOWHOLLOW_DEBUG.placed===0');page.keyboard.press('Space');check('keyboard restart clears buildings',state()['placed']==0)
  advance(30000);check('unmanaged colony fails with daily upkeep',state()['status']=='lost');report['failure']=state()
  page.locator('#restart').click();page.wait_for_function('window.GLOWHOLLOW_DEBUG && GLOWHOLLOW_DEBUG.status==="playing"');check('failure restart button works',state()['placed']==0 and state()['health']==3)
  check('zero page errors',not report['page_errors']);check('local resources only',not report['external_requests'])
  browser.close()
 report['passed']=True
finally:
 server.terminate();server.wait();(OUT/'game-tests-v6.json').write_text(json.dumps(report,indent=2))
print(json.dumps(report,indent=2))

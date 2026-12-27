// Logic-only interface tests. linkedom does not load the page scripts.
// The drawing context is a numeric argument validator which stores no pixels.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {parseHTML} from 'linkedom'
import {lineup,colours} from '../src/motor.js'
import {Drive} from '../src/drive.js'
import {sections,LENGTH,STAGE} from '../src/route.js'
import {dial} from '../src/hud.js'
import {LightRig} from '../src/light.js'
import {Glance} from '../src/glance.js'
import {Renderer} from '../src/renderer.js'
import {profiles} from '../src/fidelity.js'
import {garage} from '../src/stable.js'
import {WorkTimer} from '../src/driving-resolution.js'
import {cartography} from '../src/chart.js'
import {Trial} from '../src/trial.js'
import {loadFunivia} from '../src/funivia.js'
import {loadVillages} from '../src/villages.js'
import {TextureLoader,Texture} from 'three'

const by=id=>document.getElementById(id)
const {window,document}=parseHTML(await readFile(new URL('../index.html',import.meta.url),'utf8'))
const saved=new Map(), listeners=new Map()
const ops={lines:0,text:[],draw:0}
function finite(...args){
  for(const a of args)if(typeof a==='number'&&!Number.isFinite(a))assert.fail('nonfinite map position')
}
class Pen{
  setTransform=finite;save=finite;restore=finite;clip=finite
  beginPath=finite;closePath=finite;arc=finite;moveTo=finite
  lineTo(...args){finite(...args);ops.lines++}
  clearRect=finite;fillRect=finite
  rotate=finite;translate=finite;scale=finite
  fill=finite;stroke=finite;setLineDash=finite
  fillText(str,...args){ops.text.push(str);finite(...args)}
  createLinearGradient(...args){finite(...args);return {addColorStop:finite}}
}
Object.assign(globalThis,{
  window,document,devicePixelRatio:1,location:{search:''},Path2D:Pen,matchMedia:()=>({matches:false}),
  localStorage:{setItem:(k,v)=>saved.set(k,v),getItem:k=>saved.get(k),removeItem:k=>saved.delete(k)},
  addEventListener:(type,fn)=>listeners.set(type,fn),requestAnimationFrame:()=>{}
})
window.HTMLElement.prototype.scrollIntoView=()=>{}
window.HTMLCanvasElement.prototype.getContext=function(kind){
  assert.equal(kind,'2d');assert.notEqual(this.id,'world')
  return new Pen()
}
TextureLoader.prototype.loadAsync=async()=>new Texture()
globalThis.fetch=async p=>new Response(await readFile(new URL('../public/'+p,import.meta.url)))
const {RunoDrive}=await import('../src/main.js')
const u=new LightRig({}).u
const villages=await loadVillages(u)
const funivia=await loadFunivia(u)
const empty=()=>{}
function fakeGame(){
  return {
    canvas:{clientWidth:1920,clientHeight:1200},rig:new LightRig({}),look:new Glance(),data:{},cockpit:{repair:empty},villages,funivia,
    resize:empty,crashes:{reset:empty,impact:empty},trails:{reset:empty},leaves:{reset:empty},
    nature:{density:1},draw:()=>{ops.draw++},refine:empty,
    setFidelity:Renderer.prototype.setFidelity,u,sunCache:{},
    landscape:{configure(view){this.ahead=view.ahead;this.back=view.back}},
    cubeTarget:{setSize(width,height){this.width=width;this.height=height}},
    async changeCar(id,tint){this.id=id;this.color=tint},
    car:{setPaint(tint){this.tint=tint},setDesign(order){this.order=[...order]}}
  }
}
function app(){
  saved.clear()
  const a=new RunoDrive()
  a.ready=true
  a.game=fakeGame()
  a.workTimer=new WorkTimer({getExtension:()=>null})
  a.hud.chart.attach(a.game)
  a.prefs.imperial=true
  a.applyPrefs()
  a.hud.root.hidden=false
  a.menu.close()
  return a
}
function uniqueIds(){
  const nodes=[...document.querySelectorAll('[id]')],ids=nodes.map(el=>el.id)
  assert.equal(ids.length,new Set(ids).size)
}
// A second page load, which leaves the keyboard with the first one.
function reload(){
  const kept=new Map(listeners),b=new RunoDrive()
  for(const [type,fn] of kept)listeners.set(type,fn)
  return b
}
const chosen=m=>m.items[m.index].dataset.action
const key=(code,kind='keydown',repeat=false)=>listeners.get(kind)({code,repeat,preventDefault:empty})

test('The shoreline and every contour are finite, connected and continuous at all 300 survey boundaries',()=>{
  let end
  for(let i=-8;i<313;i++){
    const {shore,relief,creek}=cartography(i)
    assert.equal(shore.length,22)
    if(end)assert.deepEqual(end,shore.slice(0,2))
    assert.equal(relief.length%4,0)
    for(const n of [...shore,...relief,...creek])assert(Number.isFinite(n))
    end=shore.slice(-2)
  }
  assert(villages.plots.length>200)
  for(const p of villages.plots)assert(p.width>0&&p.depth>0)
})
test('Each model has the correct scale, needle and red zone in both units',async()=>{
  const a=app(),s=a.state,h=a.hud
  assert(s instanceof Drive)
  for(const id of [1,2,0]){
    await a.select(id)
    assert.equal(a.game.id,id)
    assert.equal(a.game.color,lineup[id].tint)
    for(const imperial of [true,false]){
      a.prefs.imperial=imperial
      a.applyPrefs()
      s.rpm=5000;s.vel=160/3.6
      h.update(s,10001+id,60)
      const ticks=document.querySelectorAll('.rpm text')
      assert.equal(ticks.length,Math.ceil(s.maxRPM/1000)+1)
      assert.equal(by('units').textContent,imperial?'mph':'km/h')
      assert.equal(by('speed').textContent,imperial?'99':'160')
      assert(dial(s.maxRPM).includes('id="needle"'))
      assert(Math.abs(parseFloat(by('rpmPath').getAttribute('stroke-dasharray'))-500/(ticks.length-1))<.001)
      uniqueIds()
    }
  }
  s.ride.frontFade=.14;h.update(s,10500,58)
  assert.match(by('signal').textContent,/temperature/)
  s.ride.frontFade=.064;h.update(s,10610,59)
  assert.match(by('signal').textContent,/temperature/)
  s.ride.frontFade=0;h.update(s,10690,60)
  assert.equal(by('signal').textContent,'')
})
test('HUD follows all villages, viaducts, lift, trial opponent and route jumps with a bounded chart cache',async()=>{
  const a=app(),s=a.state,h=a.hud
  const trials=new Trial()
  await trials.prepare(0,true)
  const d=[0,370,732,2290,3712,4844,8627,9143,12000,14130,16912,17102,19102,20430,23321,LENGTH,4920]
  for(const [i,t] of d.entries()){
    s.reset(t,'trial');trials.show(s,1)
    h.update(s,2000+i*333,59.9)
    assert.equal(by('place').textContent,sections[Math.min(5,Math.floor(t/STAGE))].name)
    assert(!by('timer').hidden)
    assert(by('rival').textContent.startsWith('Pace'))
    assert(h.chart.tiles.size<=18)
  }
  assert(ops.lines>40000)
})
test('Menus restore selection and keep controller settings, paint, units and view across reopening',async()=>{
  const a=app(),m=a.menu,s=a.state
  key('Escape')
  assert.equal(m.page,'pause')
  assert.equal(chosen(m),'resume')
  key('ArrowRight');key('Enter')
  assert.equal(m.page,'garage')
  await m.act('car-1')
  assert.equal(s.carId,1)
  await m.act('paint-6')
  assert.equal(a.prefs.paints[1],6)
  assert.equal(document.querySelectorAll('button.swatch').length,colours.length)
  assert.equal(document.querySelectorAll('.swatch input[type=color]').length,1)
  const side=Math.cos(m.orbit.azimuth)
  key('KeyC')
  assert(side*Math.cos(m.orbit.azimuth)<0)
  key('Escape')
  assert.equal(m.page,'pause')
  assert.equal(chosen(m),'garage')
  await m.act('settings')
  assert.equal(a.prefs.imperial,true)
  assert.equal(a.game.cockpit.imperial,true)
  for(const k of ['imperial','vibration','hands','motion','traffic','fps'])await m.act('set-'+k)
  await m.act('set-camera',-1)
  assert(!a.game.cockpit.imperial&&a.game.camIndex===4)
  assert(!a.game.cockpit.hands)
  assert(!s.trafficEnabled)
  await m.act('back')
  await m.act('route')
  assert(by('routeMap'))
  assert(ops.text.includes('24.0')||ops.text.includes('24'))
  await m.act('sector-2')
  await m.act('travelNow')
  assert.equal(s.d,8000)
  assert(!m.page&&a.prefs.vibration)
  assert.equal(a.game.camIndex,4)
  const restored=new RunoDrive()
  assert.deepEqual(restored.prefs,a.prefs)
  uniqueIds()
})
test('Settings apply and persist every draw distance and return to automatic resolution',async()=>{
  const a=app(),m=a.menu,g=a.game
  key('Escape')
  await m.act('settings')
  for(const view of [...profiles.slice(1),profiles[0]]){
    await m.act('set-quality')
    assert.equal(g.view,view)
    assert.equal(g.nature.view,view)
    assert.equal(g.landscape.ahead,view.ahead)
    assert.equal(g.sunCache.resolution,view.shadow)
    assert.equal(g.cubeTarget.width,view.probe)
    assert.equal(g.u.sight.value,view.sight)
    assert.equal(new RunoDrive().prefs.quality,profiles.indexOf(view))
  }
})
test('Adaptive Ultra keeps the long view in motion and returns to a full sample for photos',async()=>{
  const a=app(),m=a.menu,g=a.game
  assert.equal(a.prefs.dynamic,true)
  key('Escape')
  await m.act('settings')
  await m.act('set-quality',-1)
  const ultra=profiles.at(-1)
  assert.equal(g.view,ultra)
  assert.equal(g.scale,ultra.scale)
  assert.equal(g.adaptive,false)
  m.close()
  key('KeyW')
  a.frame(900);a.frame(929)
  assert.equal(g.adaptive,true)
  assert(g.scale<1&&g.scale>=a.plan.floor)
  assert.equal(g.landscape.ahead,ultra.ahead)
  assert.equal(g.nature.view.crown,ultra.crown)
  key('KeyP')
  a.frame(953)
  assert.equal(g.adaptive,false)
  assert.equal(g.scale,ultra.scale)
  key('Escape')
  a.action('pause')
  await m.act('settings')
  await m.act('set-dynamic')
  assert.equal(new RunoDrive().prefs.dynamic,false)
  assert.equal(g.scale,ultra.scale)
})
test('Throttle, side looks and paused state never leak across a menu change',()=>{
  const a=app()
  key('KeyW');key('KeyQ')
  a.frame(900);a.frame(929)
  assert(a.state.started&&a.game.look.angle<0)
  key('Escape');a.frame(970)
  assert.equal(a.menu.page,'pause')
  assert(!a.game.look.enabled&&!a.input.keys.size)
  const before=a.state.time
  a.frame(1100);a.frame(1150)
  assert.equal(a.state.time,before)
  key('Escape');a.frame(1180)
  assert(!a.input.read().throttle)
  assert(!a.game.look.enabled)
  key('KeyP')
  assert.equal(a.menu.page,'photo')
  key('ArrowRight');key('Equal')
  assert(a.menu.orbit.azimuth>.01&&a.menu.orbit.fov<38)
  key('KeyP')
  assert(!a.menu.page)
})
test('Time trial rules, leaving the trial and the finish menu remain functional',async()=>{
  const a=app(),s=a.state,m=a.menu
  await a.trial.prepare(0,true)
  a.action('pause')
  await m.act('trial');await m.act('trialNow')
  assert(s.racing&&!m.page&&!s.trafficEnabled)
  a.action('pilot')
  assert(!s.autopilot)
  s.tick({throttle:1})
  a.action('pause')
  assert(!document.querySelector('[data-action=garage]'))
  await m.act('trial');assert.equal(m.page,'endTrial')
  await m.act('endTrialNow')
  assert(!s.racing&&s.trafficEnabled&&!m.page)
  a.restart(LENGTH-.016,'drive')
  s.vel=18;s.tick({throttle:1})
  assert.equal(m.page,'finish')
  await m.act('restartNow')
  assert(!s.finished&&s.d===0&&!m.page)
})

test('The timing board shows the correct sectors, keeps the old rival and restores best sectors',async()=>{
  const a=app(),m=a.menu,s=a.state
  await a.trial.prepare(0,true)
  a.restart(0,'trial')
  const target=a.trial.target(0)
  function cross(i,time){
    s.d=(i+1)*STAGE-.012
    s.vel=31
    s.runTime=time
    s.tick({throttle:1})
    a.trial.tick(s)
  }
  for(let i=0;i<6;i++)cross(i,108*(i+1))
  assert.equal(m.page,'finish')
  assert(a.record)
  assert.equal(s.sectorPeaks.length,6)
  assert(a.sectors.ideal>648&&a.sectors.ideal<649)
  assert.equal(a.sectors.result.name,'Pace')
  assert(Math.abs(a.sectors.result.rows[1].delta-(108-target.split(8000)+target.split(4000)))<.01)
  await m.act('splits')
  assert.equal(m.page,'splits')
  assert.equal(document.querySelectorAll('tbody tr').length,6)
  assert(document.querySelector('thead').textContent.includes('vs Pace'))
  assert(document.querySelector('tfoot').textContent.includes('10:48.'))
  assert(document.querySelector('.ideal'))
  assert(!document.querySelector('.recordNote'))
  const reopened=new RunoDrive()
  assert.deepEqual(reopened.sectors.best,a.sectors.best)
  await m.act('back')
  assert.equal(m.page,'finish')
  await m.act('restartNow')
  assert(s.racing&&!m.page)
  for(let i=0;i<6;i++)cross(i,109*(i+1)-(i===1?4:0))
  await m.act('splits')
  assert(document.querySelector('thead').textContent.includes('vs Best run'))
  assert.equal(document.querySelectorAll('td.record').length,1)
  assert(document.querySelector('.recordNote'))
  assert(Math.abs(a.sectors.best[1]-105)<1e-9)
  await m.act('back')
  await m.act('freeNow')
  assert(!s.racing&&!m.page)
  a.restart(16000,'drive')
  cross(4,193)
  a.action('pause')
  await m.act('splits')
  const row=document.querySelector('tbody tr').textContent
  assert(row.includes('Meghchura')&&row.includes('mph'))
  assert.equal(document.querySelectorAll('tbody tr').length,1)
  assert.deepEqual(a.sectors.best,reopened.sectors.best.map((b,i)=>i===1?a.sectors.best[1]:b))
  uniqueIds()
})

test('Saved drives resume at rest without overriding the car, time trials or a newer preference',async()=>{
  const a=app(),s=a.state
  a.restart(4000,'drive')
  s.started=true;s.d=4512.791;s.vel=25
  a.journey.checkpoint(s)
  assert.equal(a.journey.saved,4512)
  assert(!a.journey.option(s))
  s.d=5099;s.hitTimer=.3;a.journey.checkpoint(s,true)
  assert.equal(a.journey.saved,4512)
  s.hitTimer=0;s.wrecked=true;a.journey.checkpoint(s,true)
  assert.equal(a.journey.saved,4512)
  const b=new RunoDrive()
  b.ready=true;b.game=fakeGame();b.applyPrefs();b.menu.close()
  assert.equal(b.journey.option(b.state),4512)
  await b.select(1)
  b.action('pause')
  assert(document.querySelector('[data-action=bookmark]').textContent.includes('2.8 mi'))
  await b.menu.act('route')
  await b.menu.act('bookmark')
  assert(b.menu.root.textContent.includes('Shalban'))
  await b.menu.act('bookmarkNow')
  assert(!b.menu.page)
  assert.equal(b.state.d,4512)
  assert.equal(b.state.vel,0)
  assert(!b.state.valid&&!b.state.started&&!b.state.racing)
  assert.equal(b.state.carId,1)
  assert(!b.journey.option(b.state))
  b.restart(0,'trial')
  b.state.started=true;b.state.d=7300;b.journey.checkpoint(b.state)
  assert(!b.journey.option(b.state))
  assert.equal(b.journey.saved,4512)
  b.restart(LENGTH-.016,'drive')
  b.state.vel=9;b.state.tick({throttle:1})
  assert.equal(b.journey.saved,4512)
  b.restart()
  b.state.started=true;b.state.d=19004;b.journey.checkpoint(b.state)
  b.state.finished=true;b.journey.finish(b.state)
  assert.equal(new RunoDrive().journey.saved,0)
})

test('The paddle setting handles both keyboard and controller and keeps rear view available',async()=>{
  const a=app(),m=a.menu,s=a.state
  a.action('pause')
  await m.act('settings');await m.act('set-gearbox')
  assert.equal(a.prefs.gearbox,1)
  assert(s.manual&&!by('paddles').hidden)
  m.close()
  s.started=true;s.vel=17
  key('KeyX')
  s.tick({throttle:.29},.337)
  a.hud.update(s,1727,60)
  assert.equal(by('gear').textContent,'M2')
  const old=Object.getOwnPropertyDescriptor(navigator,'getGamepads')
  const pad={connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:16},()=>({value:0}))}
  try{
    navigator.getGamepads=()=>[pad]
    pad.buttons[5].value=1
    assert(!a.input.read().back)
    s.tick({throttle:.23},.246)
    assert.equal(s.gear,3)
    a.input.read();s.tick()
    assert.equal(s.gear,3)
    pad.buttons[5].value=0;pad.buttons[4].value=1
    a.input.read();s.tick()
    assert.equal(s.gear,2)
    pad.axes[3]=.94
    assert(a.input.read().back)
    a.action('pause')
    await m.act('settings');await m.act('set-gearbox')
    assert(!s.manual&&by('paddles').hidden)
  }finally{
    if(old)Object.defineProperty(navigator,'getGamepads',old)
    else delete navigator.getGamepads
  }
})

test('Every garage order persists independently: paint, trim, wheels and parts, with a way back to the factory car',async()=>{
  const a=app(),m=a.menu
  m.show('pause')
  await m.act('garage')
  for(const [n,id] of [1,6,10].entries()){
    await m.act('car-'+id)
    assert.equal(a.game.car.tint,lineup[id].tint)
    await m.act('workshop')
    assert(m.orbit.garage)
    const previousAzimuth=m.orbit.azimuth
    key('KeyC')
    assert(Math.cos(previousAzimuth)*Math.cos(m.orbit.azimuth)<0)
    await m.act('paint-'+(lineup[id].tint+1)%colours.length)
    assert.equal(a.game.car.tint,(lineup[id].tint+1)%colours.length)
    await m.act('trim-0-'+(n+1));await m.act('trim-1-2');await m.act('trim-2-1')
    assert.deepEqual(a.game.car.order,[n+1,2,1])
    key('Escape')
    assert.equal(m.page,'garage')
    assert.equal(chosen(m),'car-'+id)
    uniqueIds()
  }
  const b=reload()
  assert.deepEqual([1,6,10].map(id=>b.prefs.designs[id]),[[1,2,1],[2,2,1],[3,2,1]])
  await m.act('car-6')
  await m.act('workshop')
  const stock=a.state.car.power,stop=a.state.cfg.stop
  await m.act('slot-engine')
  assert.equal(chosen(m).slice(0,4),'slot')
  key('ArrowUp')
  assert.match(chosen(m),/^fit-engine-/)
  await m.act('fit-engine-1')
  assert.equal(a.prefs.mods[6].engine,1)
  assert(a.state.car.power>stock)
  await m.act('fit-brakes-2');await m.act('fit-aero-1')
  assert(a.state.cfg.stop>stop)
  assert.deepEqual(reload().prefs.mods[6],a.prefs.mods[6])
  // Upgraded brakes on the road
  a.restart(0,'drive')
  a.state.vel=30;a.state.tick({brake:1});a.state.tick({brake:1})
  assert(a.state.vel<30&&Number.isFinite(a.state.vel))
  m.show('pause');await m.act('workshop');await m.act('factory')
  assert.deepEqual(a.game.car.order,[0,0,0])
  assert.equal(a.game.car.tint,lineup[6].tint)
  assert.equal(a.state.car.power,stock)
  assert.deepEqual([1,6,10].map(id=>reload().prefs.designs[id]),[[1,2,1],[0,0,0],[3,2,1]])
})
test('Paint, trim and wheel preferences reject malformed storage fields',()=>{
  saved.set('rafsan-rider-1',JSON.stringify({car:2,paints:['map',null,7,0,0,0,'#12ab9F','#12'],designs:[[2,1,-1],{},['2',100,2]],mods:[0,0,0,0,0,0,{engine:3,tyres:9,aero:'1'}],keys:{pause:'KeyL',nothing:'KeyT',gas:7},medals:[1,9,'2']}))
  const p=new RunoDrive().prefs
  assert.deepEqual(p.paints.slice(0,3),[lineup[0].tint,lineup[1].tint,7])
  assert.equal(p.paints[6],'#12ab9F')
  assert.equal(p.paints[7],lineup[7].tint)
  assert.deepEqual(p.designs.slice(0,3),[[2,1,0],[0,0,0],[0,0,2]])
  assert.equal(p.mods[6].engine,3)
  assert.equal(p.mods[6].tyres+p.mods[6].aero,0)
  assert.deepEqual(p.medals,[1,0,0,0])
  assert(!('nothing' in p.keys)&&!('gas' in p.keys))
  assert(garage.includes(p.car))
})
test('The colour picker, key binding, Q and E and the back key work from the menu',async()=>{
  const a=app(),m=a.menu
  await a.select(6)
  key('Escape')
  const first=a.state.carId
  key('KeyE');await new Promise(resolve=>setTimeout(resolve))
  assert.equal(a.state.carId,garage[(garage.indexOf(first)+1)%garage.length])
  key('KeyQ');await new Promise(resolve=>setTimeout(resolve))
  assert.equal(a.state.carId,first)
  await m.act('hex-3366cc')
  assert.equal(a.prefs.paints[first],'#3366cc')
  assert.equal(reload().prefs.paints[first],'#3366cc')
  await m.act('controls')
  await m.act('bind-camera')
  key('KeyL')
  assert.equal(a.prefs.keys.camera,'KeyL')
  m.close()
  const view=a.prefs.camera
  key('KeyL')
  assert.equal(a.prefs.camera,(view+1)%5)
  key('KeyC')
  assert.equal(a.prefs.camera,(view+1)%5)
  assert(a.goBack());assert.equal(m.page,'pause')
  await m.act('settings')
  key('Backspace');assert.equal(m.page,'pause')
  assert(a.goBack());assert(!a.goBack())
  await m.act('controls');await m.act('keysReset')
  assert.deepEqual(a.prefs.keys,{})
})

test('The photo camera keeps its aperture and subject while cycling views',()=>{
  const a=app()
  key('KeyP')
  assert.equal(a.menu.orbit.aperture,0)
  assert.equal(document.querySelector('[data-action=focus]'),null)
  key('KeyF');key('KeyG')
  assert.equal(a.menu.orbit.aperture,1)
  assert.equal(a.menu.orbit.focus,1)
  assert(document.querySelector('[data-action=focus]'))
  key('KeyC')
  assert.equal(a.menu.orbit.focus,1)
  assert.equal(a.menu.orbit.aperture,1)
  assert(a.menu.orbit.azimuth<-.1)
  key('KeyF');key('KeyF')
  assert.equal(a.menu.orbit.aperture,0)
  key('KeyP')
  assert.equal(a.menu.page,'')
})

test('A critical hit uses the free-drive camera, can be skipped, and respects reduced motion',async()=>{
  const a=app(),s=a.state
  s.reset(3837);s.started=true;s.vel=23
  s.impact(22,1)
  assert(s.wrecked&&s.incident)
  const v=a.prefs.camera
  key('KeyC')
  assert(!s.incident&&s.wrecked)
  assert.equal(a.prefs.camera,v)
  key('KeyR')
  assert(!s.wrecked)
  a.reducedMotion={matches:true}
  s.impact(22,-1);assert(!s.incident)
  a.action('recover')
  a.reducedMotion={matches:false}
  a.menu.show('pause')
  await a.menu.act('settings');await a.menu.act('set-cinematic');a.menu.close()
  assert(!a.prefs.cinematic)
  s.impact(22,-1);assert(!s.incident)
})

test('Every scenic start opens a real point on the uninterrupted road and preserves the current car',async()=>{
  const {lookouts}=await import('../src/lookouts.js')
  const a=app(),m=a.menu,s=a.state
  await a.select(2)
  a.prefs.imperial=true
  a.prefs.paints[2]=6
  a.setPaint()
  let prev=0
  for(const [i,site] of lookouts.entries()){
    assert(site.d>prev&&site.d<LENGTH)
    prev=site.d
    m.show('pause')
    await m.act('route')
    assert(m.root.querySelector('[data-action=lookouts]'))
    await m.act('lookouts')
    m.highlight(m.items.findIndex(b=>b.dataset.action==='site-'+i));m.key('Enter')
    assert.equal(m.page,'viewpoint')
    assert(m.root.textContent.includes(site.description))
    assert(m.root.textContent.includes(' mi'))
    m.key('Escape')
    assert.equal(chosen(m),'site-'+i)
    m.key('Enter');m.key('Enter')
    assert(!m.page)
    assert.equal(s.entry,site.d)
    assert.equal(s.d,site.d)
    assert.equal(s.carId,2)
    assert.equal(a.game.car.tint,6)
    assert.equal(sections[s.sector].name,site.section)
    assert.equal(s.vel,0)
    assert(!s.racing&&!s.started)
  }
  a.restart(0,'trial')
  m.show('route')
  assert(!m.root.querySelector('[data-action=lookouts]'))
  await m.act('lookouts');await m.act('site-5');await m.act('siteNow')
  assert.equal(s.d,0);assert(s.racing);assert.equal(m.page,'route')
})

test('The race grid, event locks, standings and transition to free drive work with the real physics state',async()=>{
  const a=app(),s=a.state,m=a.menu,h=a.hud
  key('Escape')
  const rows=()=>[...document.querySelectorAll('.places tbody tr')]
  assert(m.root.querySelector('[data-action="race"]'))
  await m.act('race')
  assert.equal(rows().length,6)
  assert.match(rows()[5].textContent,/You/)
  assert.equal(chosen(m),'level-0')
  key('ArrowRight');key('Enter')
  assert.equal(a.prefs.difficulty,1)
  await m.act('raceNow')
  assert(s.competing&&!s.racing&&!m.page&&!s.trafficEnabled)
  assert.equal(s.race.difficulty,1)
  assert.equal(s.traffic.length,5)
  h.update(s,70,60)
  assert(!by('standing').hidden&&!by('timer').hidden)
  assert.equal(by('rank').textContent,'6')
  assert.equal(by('discipline').textContent,'Road race')
  key('Escape')
  await m.act('garage')
  await m.act('car-9')
  assert.equal(s.race.player.carId,9)
  key('Escape');key('Escape')
  a.action('pilot')
  assert(!s.autopilot)
  for(let i=0;i<60;i++)s.tick({throttle:1,brake:0,turn:0,hand:false})
  h.update(s,520,58)
  assert(s.started&&s.runTime>0)
  assert.match(by('rival').textContent,/Lead|Next/)
  a.action('pause')
  assert(!m.root.querySelector('[data-action="garage"]'))
  assert(!m.root.querySelector('[data-action="trial"]'))
  const traffic=a.prefs.traffic
  for(const name of ['lookouts','garage','car-0','set-traffic','level-2','workshop','carNext','map-meghpahar','sector-1','trialNow','bookmarkNow','endTrialNow'])await m.act(name)
  assert.equal(s.carId,9)
  assert.equal(m.page,'pause')
  assert.equal(a.prefs.traffic,traffic)
  assert.equal(a.prefs.difficulty,1)
  assert(s.competing)
  await m.act('standings')
  assert.equal(rows().length,6)
  assert.equal(rows()[s.race.place-1].className,'playerRow')
  key('Escape')
  await m.act('endRace')
  const where=s.d
  await m.act('endRaceNow')
  assert.equal(s.mode,'drive')
  assert.equal(s.d,where)
  assert(!s.race&&s.trafficEnabled&&!s.started)
  h.update(s,2000,60)
  assert(by('standing').hidden&&by('timer').hidden)
  uniqueIds()
})
test('Finishing a race distinguishes times from distance left and cannot overwrite a trial result',async()=>{
  const a=app(),s=a.state,m=a.menu
  a.prefs.best=719.83
  a.restart(0,'race')
  s.d=LENGTH-.03;s.vel=32;s.started=true;s.sector=5;s.runTime=s.race.elapsed=711
  s.race.order[0].finishTime=701
  s.race.order[0].car.finished=true
  s.tick({throttle:1,turn:0,hand:false,brake:0})
  assert.equal(m.page,'finish')
  assert.equal(s.race.place,2)
  const rows=m.root.querySelectorAll('.places tbody tr')
  assert.equal(rows.length,6)
  assert.match(rows[1].textContent,/You.*\+10\./)
  assert.match(rows[2].textContent,/left/)
  assert.equal(a.prefs.best,719.83)
  assert(!a.record)
  await m.act('restartNow')
  assert.equal(s.mode,'race')
  assert(!s.started&&!s.finished&&s.d===0&&s.race.place===6)
})
test('Minimal instruments and the accessible speed text survive camera changes and reloads',async()=>{
  const a=app(),s=a.state,m=a.menu,h=a.hud
  a.action('pause');await m.act('settings');await m.act('set-layout')
  assert.equal(a.prefs.layout,1)
  assert(h.root.classList.contains('compact'))
  m.close()
  s.vel=64;h.update(s,100,60)
  assert.equal(by('speed').textContent,'143')
  assert.equal(by('units').textContent,'mph')
  assert(by('speedFace').innerHTML.includes('<path'))
  for(let i=0;i<4;i++)a.action('camera')
  assert(h.root.querySelector('.instruments').hidden)
  a.action('camera')
  assert(!h.root.querySelector('.instruments').hidden)
  const next=new RunoDrive()
  assert.equal(next.prefs.layout,1)
  uniqueIds()
})

test('Photo starts inside the selected car, protects an exposure and restores the live view',()=>{
  const a=app(),m=a.menu
  a.prefs.camera=4
  a.applyPrefs()
  key('KeyP')
  assert.equal(m.orbit.seat,1)
  key('KeyF');key('KeyG');key('KeyG')
  assert.equal(m.orbit.focus,2)
  assert.equal(document.querySelector('[data-action=focus]').textContent.trim(),'Dials')
  key('KeyC')
  assert.equal(m.orbit.seat,2)
  assert(m.orbit.x>0)
  const copy={...m.orbit}
  a.saving=true
  for(const name of ['KeyF','KeyG','KeyC','Equal','KeyS','KeyD'])key(name)
  assert.deepEqual(m.orbit,copy)
  a.saving=false
  key('KeyC')
  assert.equal(m.orbit.seat,3)
  assert.equal(m.orbit.focus,2)
  assert(m.orbit.fov<40)
  key('KeyC')
  assert.equal(m.orbit.seat,4)
  key('KeyG')
  assert.equal(document.querySelector('[data-action=focus]').textContent.trim(),'Selector')
  key('KeyC')
  assert(!m.orbit.seat)
  assert.equal(m.orbit.focus,0)
  assert.equal(m.orbit.aperture,1)
  assert.equal(document.querySelector('[data-action=focus]').textContent.trim(),'Car')
  key('KeyP')
  assert.equal(m.page,'')
  assert.equal(a.prefs.camera,4)
  assert.equal(a.game.camIndex,4)
})

test('The puncture indicator locates all four corners, separates the warning from the action and clears after repair',()=>{
  const a=app(),h=a.hud,s=a.state
  s.tyreDamage[0]=1;s.tyreDamage[2]=.58;s.ride.burstMask=1
  s.ride.wheels[0].burst=true;s.ride.wheels[0].pressure=0
  h.update(s,330,60)
  const button=by('signal')
  assert.equal(button.hidden,false)
  assert.equal(button.querySelectorAll('svg.axle rect').length,4)
  assert.equal(button.querySelector('b').textContent,'Front left tyre burst')
  assert.match(button.getAttribute('aria-label'),/to repair/)
  s.ride.wheels[3].burst=true;s.ride.burstMask=9
  h.update(s,355,60)
  assert.equal(button.querySelector('b').textContent,'2 tyres burst')
  assert.equal(button.querySelectorAll('rect[fill="#ff6246"]').length,2)
  s.recover()
  h.update(s,426,60)
  assert.equal(button.hidden,true)
  assert.equal(button.hasAttribute('aria-label'),false)
})

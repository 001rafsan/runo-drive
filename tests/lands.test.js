import test from 'node:test'
import assert from 'node:assert/strict'

// The road is chosen before the world is built, so this file is a world of
// its own: everything below drives on the Mawa Expressway.
globalThis.riderMap='mawa'
const {land,WIDE,LENGTH,RAIL,sections,bridges,ranges,roadPoint,curve,grade,terrainHeight}=await import('../src/route.js')
const {Drive,TICK}=await import('../src/drive.js')
const {island,joined,landGround,natural,riverBank,riverOutline,twinAt,leftEdge,rightEdge}=await import('../src/lands/course.js')
const {railKind}=await import('../src/rails.js')
const {roadData}=await import('../src/road.js')
const {Toll,ARM,laneOf,fare}=await import('../src/lands/toll.js')
const {maps,currentMap}=await import('../src/maps.js')
const {lookouts}=await import('../src/lookouts.js')
const {lanes}=await import('../src/lands/flow.js')
const {abs,hypot,max,min}=Math

test('the expressway is a full road with five lanes, six stages and its own list of places',()=>{
  assert.equal(land.id,'mawa')
  assert.equal(currentMap.id,'mawa')
  assert.equal(maps[0].id,'meghpahar')
  assert.ok(2*(RAIL-WIDE)+2*WIDE>5*3.2)
  assert.deepEqual(sections.map(s=>s.start),[0,4000,8000,12000,16000,20000])
  let bend=0,steep=0
  for(let d=0;d<=LENGTH;d+=5){bend=max(bend,abs(curve(d)));steep=max(steep,abs(grade(d)))}
  assert.ok(bend<.02,'bend '+bend)
  assert.ok(steep<.045,'grade '+steep)
  assert.ok(lookouts.every(v=>v.d>0&&v.d<LENGTH&&v.section))
})

test('bridges stand over their rivers and dry road never does',()=>{
  for(const r of land.rivers){
    const p=roadPoint(r.d)
    assert.ok(natural(p.x,p.z)<0||r.chars,'river at '+r.d)
    assert.ok(ranges(r.d,bridges))
  }
  for(let d=0;d<=LENGTH;d+=20){
    if(ranges(d,bridges))continue
    for(const l of [-leftEdge,0,rightEdge(d)]){
      const p=roadPoint(d,l)
      assert.ok(riverBank(p.x,p.z).edge>0,'water under '+d)
      const under=p.y-landGround(d,l)
      assert.ok(under>.02&&under<.6,'ground '+under+' at '+d+', '+l)
    }
  }
  assert.ok(riverOutline().every(o=>o.length===152&&o.flat().every(Number.isFinite)))
})

test('no stretch of ground or road blocks another at the interchange',()=>{
  const own=[]
  for(let d=20000;d<=24600;d+=4){const p=roadPoint(d);own.push([d,p.x,p.y,p.z])}
  for(let d=21600;d<24300;d+=12)for(let l=-240;l<=240;l+=8){
    const p=roadPoint(d,l),y=landGround(d,l)
    for(const [at,X,Y,Z] of own){
      if(abs(at-d)<60||hypot(p.x-X,p.z-Z)>7)continue
      assert.ok(y<Y+.02,'ground of '+d+' over '+at)
    }
  }
  // The loop passes below its own viaduct with room for a coach.
  let clearance=1e6
  for(const [a,x,y,z] of own)for(const [b,X,Y,Z] of own)if(b-a>300&&hypot(x-X,z-Z)<5&&abs(y-Y)>1.5)clearance=min(clearance,abs(y-Y))
  assert.ok(clearance>6,'clearance '+clearance)
  const middle=roadPoint(land.chattar.d,land.chattar.l)
  assert.equal(island(middle.x,middle.z),1)
  assert.equal(joined(1000,1),false)
  assert.ok([...Array(60).keys()].some(i=>joined(23440+i*2,1)||joined(24040+i*2,-1)))
})

test('every section builds, with guard rails only where the ground carries them',()=>{
  for(const start of [0,1200,3040,10320,11760,16640,22640,23360,23760,24000]){
    for(const {name,packet} of roadData(start)){
      const values=packet.position??packet
      assert.ok(values.length&&values.every(Number.isFinite),name+' at '+start)
    }
  }
  assert.equal(railKind(500,-1),1)
  assert.equal(railKind(1200,-1),0)
  assert.equal(twinAt(23000),null)
  assert.ok(Number.isFinite(terrainHeight(12000,-300)))
})

function drive(mode='drive',at=0){
  const events=[]
  const s=new Drive((kind,data)=>events.push({kind,data,d:s?.d}))
  s.weather=3
  s.reset(at,mode)
  events.length=0
  return {s,events}
}
test('toll: a stop pays, the tag lane only slows you, and running it costs double',()=>{
  const gate=land.toll+ARM
  for(const [l,speed,kind,times] of [[-6.4,2.4,'cash',1],[0,14,'tag',1],[3.2,30,'fine',2]]){
    const {s,events}=drive('drive',gate-60)
    s.traffic.length=0
    const toll=new Toll()
    s.l=l;s.vel=speed
    for(let d=gate-60;d<gate+12;d+=speed*TICK){
      s.d=d;s.time+=TICK
      toll.step(s,(k,data)=>events.push({kind:k,data,d}))
      if(d>gate-1&&d<gate+4)assert.equal(toll.open[laneOf(l)],1,kind+' arm at '+(d-gate))
    }
    const paid=events.filter(e=>e.kind==='toll'&&e.data.kind!=='ahead')
    assert.equal(paid.length,1)
    assert.equal(paid[0].data.kind,kind)
    assert.equal(paid[0].data.amount,fare(s.carId)*times)
  }
})

test('cruise control keeps to its lane, passes slower cars and rolls through the plaza',()=>{
  const {s,events}=drive('drive',9300)
  assert.equal(s.toggleCruise(),true)
  let slowest=99
  for(let i=0;i<95/TICK;i++){
    s.tick()
    if(abs(s.d-land.toll)<8)slowest=min(slowest,s.vel)
    assert.ok(abs(s.l)<RAIL-.9)
  }
  assert.ok(s.d>10900,'only '+s.d)
  assert.ok(slowest<10,'plaza at '+slowest)
  assert.equal(events.filter(e=>e.kind==='impact').length,0)
  assert.equal(events.filter(e=>e.kind==='toll'&&e.data.kind==='tag').length,1)
  for(const t of s.traffic)if(t.active&&!t.away)assert.ok(lanes.some(l=>abs(l-t.l)<2.4))
})

test('a six car race runs the whole expressway cleanly while the player waits',()=>{
  const {s}=drive('race')
  s.trafficEnabled=false
  s.difficulty=2
  s.reset(0,'race')
  assert.equal(s.traffic.length,5)
  assert.ok(s.traffic.every(t=>abs(t.l)<RAIL-1&&t.d<20))
  s.tick({throttle:.4})
  let closest=9
  for(let i=0;i<520/TICK&&s.traffic.some(t=>!t.finished);i++){
    s.tick()
    if(i%12)continue
    for(const a of s.traffic){
      assert.ok(abs(a.l)<RAIL-.7,'off the road at '+a.d)
      for(const b of s.traffic)if(a!==b&&!a.finished&&!b.finished&&abs(a.d-b.d)<4)closest=min(closest,abs(a.l-b.l))
    }
  }
  assert.ok(s.traffic.every(t=>t.finished),'at '+s.traffic.map(t=>Math.round(t.d)))
  assert.ok(s.traffic.every(t=>!t.repairs))
  assert.ok(closest>1.7,'side gap '+closest)
})

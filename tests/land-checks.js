import test from 'node:test'
import assert from 'node:assert/strict'

const {abs,hypot,max,min}=Math
// What must hold on every map apart from the first two. The road is fixed
// when route.js loads, so each map has a test file, and a process, of its own.
export async function checkLand(id){
  globalThis.riderMap=id
  const {land,LENGTH,RAIL,CHUNK,sections,bridges,tunnels,ranges,roadPoint,curve,grade}=await import('../src/route.js')
  const {Drive,TICK}=await import('../src/drive.js')
  const {landGround,natural,riverBank,riverOutline,leftEdge,rightEdge}=await import('../src/lands/course.js')
  const {placements,landScatter,locate}=await import('../src/lands/plant.js')
  const {kinds,kindOf,catalogue}=await import('../src/lands/stock.js')
  const {roadData}=await import('../src/road.js')
  const {currentMap}=await import('../src/maps.js')
  const {lookouts}=await import('../src/lookouts.js')

  test(id+': six stages on a road any car can follow',()=>{
    assert.equal(currentMap.id,id)
    assert.deepEqual(sections.map(s=>s.start),[0,4000,8000,12000,16000,20000])
    let bend=0,steep=0,jolt=0
    for(let d=0;d<=LENGTH;d+=5){bend=max(bend,abs(curve(d)));steep=max(steep,abs(grade(d)));jolt=max(jolt,abs(grade(d+5)-grade(d)))}
    assert.ok(bend<.02,'bend '+bend)
    assert.ok(steep<.065,'grade '+steep)
    assert.ok(jolt<.006,'crest '+jolt)
    assert.ok(lookouts.every(v=>v.d>0&&v.d<LENGTH&&v.section))
  })

  test(id+': the road is dry and lies on its ground, except on decks and in bores',()=>{
    for(let d=0;d<=LENGTH;d+=20){
      if(ranges(d,bridges,2)||ranges(d,tunnels,4))continue
      for(const l of [-leftEdge,0,rightEdge(d)]){
        const p=roadPoint(d,l),under=p.y-landGround(d,l)
        assert.ok(riverBank(p.x,p.z).edge>0,'water under '+d+', '+l)
        assert.ok(under>.02&&under<.6,'ground '+under+' at '+d+', '+l)
      }
    }
    for(const r of land.rivers??[])if(!r.along){
      assert.ok(ranges(r.d,bridges)||ranges(r.d,tunnels),'no crossing at '+r.d)
      const p=roadPoint(r.d);assert.ok(natural(p.x,p.z)<0)
    }
    assert.ok(riverOutline().every(o=>o.length>8&&o.flat().every(Number.isFinite)))
  })

  test(id+': every section builds, and nothing stands on the carriageway',()=>{
    for(const [name] of land.things??[])assert.ok(name in kindOf,'no model '+name)
    for(const [,,name] of land.boards??[])assert.ok(name in kindOf)
    const over=/^(gantry|arch|torii|footbridge|banners)/
    let trees=0,rows=0
    for(let k=0;k*CHUNK<=LENGTH;k++){
      const list=placements(k)
      assert.ok(list.every(Number.isFinite))
      rows+=list.length/12
      for(let i=0;i<list.length;i+=12){
        const name=kinds[list[i]]
        if(over.test(name)||/^lamp/.test(name))continue
        const [d,l]=locate(list[i+1],list[i+3],k*CHUNK+40)
        const deck=ranges(d,bridges,2)||ranges(d,tunnels,2)
        assert.ok(deck||abs(l)>RAIL,name+' at '+d.toFixed()+', '+l.toFixed(1))
      }
      if(k%6)continue
      const plants=landScatter(k)
      trees+=plants.length/20
      for(let i=0;i<plants.length;i+=20){
        const [d,l]=locate(plants[i+12],plants[i+14],k*CHUNK+40)
        assert.ok(abs(l)>RAIL-.1||ranges(d,tunnels,2)||ranges(d,bridges,2),'plant '+plants[i+19]+' at '+d+', '+l)
      }
    }
    assert.ok(trees>8000&&rows>1500,trees+' plants, '+rows+' things')
    for(let start=0;start<=LENGTH;start+=1120)for(const {name,packet} of roadData(start)){
      const values=packet.position??packet
      assert.ok((values.length||name==='props')&&values.every(Number.isFinite),name+' at '+start)
    }
    // The heavy models have to stay within what a phone can carry.
    for(const [name,[make,range,lite]] of Object.entries(catalogue)){
      const f=make()
      assert.ok(f.pos.every(Number.isFinite),name)
      assert.ok(f.idx.length/3<14000,name)
      if(lite)assert.ok(lite().idx.length<f.idx.length,name)
      assert.ok(range>90)
    }
  })

  const drive=(mode='drive',at=0)=>{
    const events=[],s=new Drive((kind,data)=>events.push({kind,data,d:s?.d}))
    s.weather=3;s.reset(at,mode);events.length=0
    return {s,events}
  }
  test(id+': cruise control keeps to its lane through the busiest stretch',()=>{
    const {s,events}=drive('drive',(tunnels[0]??bridges[0])[0]-500)
    assert.equal(s.toggleCruise(),true)
    const from=s.d
    for(let i=0;i<60/TICK;i++){s.tick();assert.ok(abs(s.l)<RAIL-.9)}
    assert.ok(s.d>from+900,'only '+(s.d-from))
    assert.equal(events.filter(e=>e.kind==='impact').length,0)
  })
  test(id+': a six car race reaches the finish cleanly while the player waits',()=>{
    const {s}=drive('race')
    s.trafficEnabled=false;s.difficulty=2;s.reset(0,'race')
    assert.equal(s.traffic.length,5)
    s.tick({throttle:.4})
    let closest=9
    for(let i=0;i<560/TICK&&s.traffic.some(t=>!t.finished);i++){
      s.tick()
      if(i%12)continue
      for(const a of s.traffic){
        assert.ok(abs(a.l)<RAIL-.7,'off the road at '+a.d)
        for(const b of s.traffic)if(a!==b&&!a.finished&&!b.finished&&abs(a.d-b.d)<4)closest=min(closest,abs(a.l-b.l))
      }
    }
    assert.ok(s.traffic.every(t=>t.finished),'at '+s.traffic.map(t=>Math.round(t.d)))
    assert.ok(closest>1.7,'side gap '+closest)
  })
}

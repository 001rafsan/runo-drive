import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {vehicleData,lineup,factoryLook,hexOf,colours} from '../src/motor.js'
import {vehicles,garage,cars,isBike,kitOf,nextVehicle,shelf,defaultVehicle} from '../src/stable.js'
import {setup} from '../src/chassis.js'
import {Drive} from '../src/drive.js'
import {modsFor,modSlots,slotsFor,lookOf,tune,ratings} from '../src/workshop.js'
import {measureParts} from '../src/damage-components.js'
import {prepareGlass} from '../src/damage-glass.js'
import {powerBank} from '../src/sonic-power.js'

const original=globalThis.fetch
globalThis.fetch=async path=>new Response(await readFile(new URL('../public/'+path,import.meta.url)))
const shells=[]
for(const v of vehicles.values())shells.push([v,await vehicleData(v.id),await vehicleData(v.id,true)])
test.after(()=>{globalThis.fetch=original})
const near=(a,b,tol)=>assert.ok(Math.abs(a-b)<tol,a+' differs from '+b)
function bounds({body}){
  const p=body.attributes.position.array
  let nose=Infinity,tail=-Infinity,half=0,roof=0
  for(let i=0;i<p.length;i+=3){
    half=Math.max(half,Math.abs(p[i]));roof=Math.max(roof,p[i+1])
    nose=Math.min(nose,p[i+2]);tail=Math.max(tail,p[i+2])
  }
  return {nose:-nose,tail,half,roof}
}

test('The garage offers the new vehicles and leaves the two retired cars out',()=>{
  assert.ok(!garage.includes(0)&&!garage.includes(2))
  assert.ok(garage.includes(1))
  for(const id of vehicles.keys())assert.ok(garage.includes(id))
  assert.equal(new Set(garage.map(id=>lineup[id].name)).size,garage.length)
  assert.equal(shelf(0),defaultVehicle)
  assert.equal(shelf(11),11)
  let id=garage[0]
  for(let i=0;i<garage.length;i++)id=nextVehicle(id,1)
  assert.equal(id,garage[0])
  assert.equal(nextVehicle(garage[0],-1),garage.at(-1))
})
test('Every new shell matches the wheelbase, hub, tyre and envelope used by the physics',()=>{
  for(const [v,full,light] of shells){
    for(const m of [full,light]){
      const [hub,front,rear]=v.hub
      near(m.offset,v.bike?0:hub,.002);near(m.front,front,.002);near(m.rear,rear,.002)
      near(m.radius,v.setup.radius,.002)
      near(v.setup.wb,rear-front,.002)
      assert.equal(m.id,kitOf(v.id));assert.equal(m.variant,v.id)
      assert.ok(m.body.index.array.every(i=>i<m.body.attributes.position.count))
    }
    const b=bounds(light)
    if(!v.bike){
      assert.ok(b.nose-v.setup.nose>-.08&&b.nose-v.setup.nose<.10,v.car.name+' nose '+b.nose)
      assert.ok(b.tail-v.setup.tail>-.08&&b.tail-v.setup.tail<.20,v.car.name+' tail '+b.tail)
      near(b.roof,v.cap[0],.14)
    }
  }
})
test('Wings and tuning parts swap without leaving stray vertices behind',async()=>{
  for(const [v,full] of shells){
    if(v.bike)continue
    const plain=await vehicleData(v.id,false,0),race=await vehicleData(v.id,false,4|16|32)
    const n=m=>m.body.index.count
    assert.ok(n(plain)<n(full)&&n(race)>n(plain))
    for(const m of [plain,race,full]){
      assert.equal(new Set(m.body.index.array).size,m.body.attributes.position.count)
      assert.ok(m.calipers,v.car.name+' keeps its four separate calipers')
    }
  }
})
test('Mirrors, number plates and all four panes are found on every new car',()=>{
  for(const [v,data] of shells){
    if(v.bike)continue
    const {position,normal,finish}=data.body.attributes
    const source={rest:position.array,normal:normal.array,ids:finish.array,idx:data.body.index.array,scale:32767,
      variant:v.id,pieces:data.pieces}
    const parts=measureParts(source)
    assert.deepEqual(parts.map(p=>p?.side),[-1,1,0],v.car.name)
    const panes=prepareGlass(source).vertices.map(list=>list.length)
    assert.ok(panes[0]>20&&panes[2]>20&&panes[3]>20,v.car.name+' '+panes)
  }
})
test('Each vehicle launches, shifts and reaches a speed that fits its engine',()=>{
  for(const id of garage){
    const s=new Drive(()=>{})
    s.trafficEnabled=false
    s.select(id);s.reset(0)
    s.updateTraffic(0)
    let hundred=0
    while(s.time<11&&s.kmh<lineup[id].speed*.6){
      // A steering hand that simply follows the lane.
      s.tick({throttle:1,brake:0,hand:0,turn:Math.max(-1,Math.min(1,(1.7-s.l)*.45-s.lat*.11))})
      if(!hundred&&s.kmh>=100)hundred=s.time
      assert.ok(!s.wrecked&&s.rpm<=s.maxRPM)
    }
    assert.ok(hundred>1.9&&hundred<6.2,lineup[id].name+' 0-100 in '+hundred)
    assert.ok(s.gear>1)
  }
})
test('Every stage of tuning helps the figure it is meant for, and nothing else is stored',()=>{
  assert.deepEqual(modsFor({engine:9,tyres:'2',aero:-1}),modsFor())
  for(const id of garage){
    const stock=tune(id,modsFor())
    assert.equal(stock.car.power,lineup[id].power);assert.equal(stock.car.weight,lineup[id].weight)
    let last=stock
    for(let i=1;i<4;i++){
      const next=tune(id,modsFor({engine:i,tyres:i}))
      assert.ok(next.car.power>last.car.power&&next.car.grip>last.car.grip&&next.car.speed>=last.car.speed)
      last=next
    }
    assert.ok(tune(id,modsFor({diet:2})).car.weight<stock.car.weight)
    assert.ok(tune(id,modsFor({brakes:2})).cfg.stop>1)
    assert.ok(ratings(id,modsFor()).every(([,v])=>v>0&&v<=1))
    // The shared tables never change when one car is tuned.
    assert.equal(setup[id].stop,undefined)
  }
  assert.equal(lookOf(6,modsFor()),factoryLook)
  assert.equal(lookOf(6,modsFor({aero:2,kit:1})),20)
  assert.ok(slotsFor(6).length===modSlots.length&&slotsFor(1).length<modSlots.length)
})
test('Custom colours and every engine voice are valid',()=>{
  assert.equal(hexOf('#12ab34'),'#12ab34')
  assert.equal(hexOf('url(x)'),colours[0][1])
  const bank=powerBank(24000)
  for(const id of garage){
    const v=vehicles.get(id)
    const m=bank[v?.voice??id]
    assert.ok(m&&m.port.every(p=>p.pipe.every(Number.isFinite)&&p.edge.every(Number.isFinite)))
    assert.equal(m.spacing.reduce((a,b)=>a+b),m.spacing.length)
    assert.ok(m.gain.length===m.spacing.length&&m.runner.length===m.spacing.length&&m.mountArm.length===m.spacing.length)
    if(v)assert.ok(m.rpm===v.setup.redline||m.rpm>=v.setup.redline*.9)
  }
})

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import * as T from 'three'
import {vehicleData,lineup} from '../src/motor.js'
import {Moto} from '../src/moto.js'
import {bikes,cars,isBike,vehicles} from '../src/stable.js'
import {Drive} from '../src/drive.js'
import {raceField,raceLevels} from '../src/race.js'
import {tyreMessage,newCasing} from '../src/casing.js'
import {slotsFor,modsFor,lookOf} from '../src/workshop.js'

const original=globalThis.fetch
globalThis.fetch=async path=>new Response(await readFile(new URL('../public/'+path,import.meta.url)))
test.after(()=>{globalThis.fetch=original})

// The smallest stand-in for a vehicle: its data, a shell and a material.
async function machine(id,lite=false){
  const car=new T.Group()
  car.data=await vehicleData(id,lite)
  car.shell=new T.Group()
  car.shell.add(new T.Mesh(car.data.body))
  car.material=new T.MeshBasicMaterial();car.params={probe:{value:null}}
  car.moto=new Moto(car)
  const {moto}=car
  car.at=(s,steer=0,pitch=0)=>{
    moto.ride(s);moto.pose(0,steer,pitch,0,0,null)
    car.updateMatrixWorld(true)
  }
  return car
}
const world=o=>o.getWorldPosition(new T.Vector3())

test('Four motorcycles stand in the garage beside the cars, each with a rider and a full set of parts',async()=>{
  assert.deepEqual(bikes,[12,13,14,15])
  assert.ok(cars.every(id=>!isBike(id)))
  for(const id of bikes){
    const data=await vehicleData(id)
    for(const name of ['stee','fron'])assert.ok(data.parts[name],lineup[id].name+' '+name)
    for(const name of ['pelv','tors','helm','uarm','farm','hand','thig','shin','boot'])assert.ok(data.rider[name].geometry.index.count>0)
    const light=await vehicleData(id,true),{solid}=light.body.userData
    assert.ok(solid>0&&solid<light.body.index.count,'the light model carries its rider at the end')
    assert.ok(light.body.attributes.position.array.every(Number.isFinite))
    assert.ok(slotsFor(id).every(s=>s.group==='drive')&&slotsFor(id).length===5)
    assert.equal(lookOf(id,modsFor({aero:2,kit:1})),2)
  }
})
test('The rider keeps both hands on the bar and both feet on the pegs through every pose',async()=>{
  for(const id of bikes){
    const car=await machine(id),{rider}=car.moto,{seat}=vehicles.get(id)
    for(const [vel,rot,steer,pitch] of [[0,0,.4,0],[14,.5,.2,.01],[30,.28,.05,-.02],[30,-.28,-.05,.02],[70,0,0,0]]){
      const s={vel,rot,time:0,d:2000,brakeLight:0}
      for(let i=0;i<240;i++){s.time+=1/60;car.moto.ride(s)}
      car.at(s,steer,pitch)
      for(const v of rider.sides){
        // The wrist end of the forearm against the wrist of the glove.
        const wrist=v.fore.localToWorld(new T.Vector3(0,-.25,0))
        const glove=car.moto.steer.localToWorld(new T.Vector3(v.s*v.reach.x,v.reach.y,v.reach.z))
        assert.ok(wrist.distanceTo(glove)<.03,lineup[id].name+' hand off by '+wrist.distanceTo(glove).toFixed(3))
        if(vel>10||v.s>0){
          const foot=car.shell.worldToLocal(world(v.boot))
          assert.ok(Math.abs(Math.abs(foot.x)-seat.peg[0])<.02&&Math.abs(foot.y-seat.peg[1]-.092)<.03,lineup[id].name+' foot')
        }
      }
      const e=car.moto.eye(new T.Vector3())
      assert.ok(e.toArray().every(Number.isFinite)&&e.y>1&&e.y<1.9)
    }
  }
})
test('Lean balances the turn, a foot goes down at rest and both tyres stay on the road',async()=>{
  for(const id of bikes){
    const car=await machine(id),{moto,data}=car
    const settle=(vel,rot)=>{
      const s={vel,rot,time:0,d:4,brakeLight:0}
      moto.time=undefined
      for(let i=0;i<400;i++){s.time+=1/60;moto.ride(s)}
      car.at(s)
      return moto.angle
    }
    const right=settle(25,.3),left=settle(25,-.3)
    assert.ok(right>.45&&right<.95&&left<-.45&&left>-.95,lineup[id].name+' '+right+' '+left)
    assert.ok(Math.abs(settle(60,3))<=.94)
    settle(25,.25)
    for(const [hub,r] of [[moto.rear,data.radius],[moto.front,data.frontRadius]]){
      // A tyre of round section rolls onto its shoulder without lifting.
      const y=world(hub).y
      assert.ok(y>r*.5&&y<=r+.02,lineup[id].name+' axle at '+y)
    }
    settle(0,0)
    assert.ok(moto.stand>.98)
    const down=world(moto.rider.sides[1].boot)
    assert.ok(down.y<.13&&Math.abs(down.x)>.28,lineup[id].name+' foot at '+down.toArray())
  }
})
test('A wrecked motorcycle lies on its side and stands up again when recovered',async()=>{
  const car=await machine(13),{moto}=car
  const s={vel:20,rot:0,time:0,d:4,wrecked:false}
  for(let i=0;i<30;i++){s.time+=1/60;moto.ride(s)}
  s.wrecked=true;s.vel=4
  for(let i=0;i<120;i++){s.time+=1/60;moto.ride(s)}
  car.at(s)
  const up=new T.Vector3(0,1,0).transformDirection(car.shell.matrixWorld)
  assert.ok(Math.abs(up.x)>.95)
  s.wrecked=false;s.vel=0
  for(let i=0;i<120;i++){s.time+=1/60;moto.ride(s)}
  car.at(s)
  assert.ok(up.set(0,1,0).transformDirection(car.shell.matrixWorld).y>.98)
})
test('Bikes race bikes and cars race cars, and a bike has two tyres to lose',()=>{
  for(let i=0;i<raceLevels.length;i++){
    assert.ok(raceField(i,true).every(r=>isBike(r.carId)))
    assert.ok(raceField(i,false).every(r=>!isBike(r.carId)))
  }
  const s=new Drive(()=>{})
  s.select(14);s.reset(0)
  s.ride.wheels.forEach(w=>Object.assign(w,newCasing()))
  assert.equal(tyreMessage(s),'')
  s.ride.wheels[1].pressure=.5
  assert.equal(tyreMessage(s),'Front losing pressure')
  s.ride.wheels[1].burst=true
  assert.equal(tyreMessage(s),'Front tyre burst')
  s.ride.wheels[0].burst=true
  assert.equal(tyreMessage(s),'Front tyre burst')
  s.ride.wheels[2].burst=true
  assert.equal(tyreMessage(s),'Both tyres burst')
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {Drive,TICK} from '../src/drive.js'
import {Crew,seatColours,startSlot} from '../src/crew.js'
import {lineup} from '../src/motor.js'
import {LENGTH} from '../src/route.js'
import {newCode,readCode,showCode} from '../src/crew-link.js'

const settings={paints:lineup.map((_,i)=>i%7),designs:lineup.map(()=>[1,2,0])}
const roster=(ids,change={})=>ids.map((id,seat)=>({seat,uid:seat+1,name:'P'+seat,on:true,in:true,time:null,car:{id,tint:seat,look:18,wheels:seat%3},...change[seat]}))
function party(ids,{race=true,d=9000}={}){
  const seats=roster(ids)
  return ids.map((id,seat)=>{
    const events=[],s=new Drive((type,data)=>events.push({type,data}))
    s.select(id)
    s.pair=new Crew(seat,{race})
    s.pair.sync(seats)
    s.reset(d,'pair')
    s.l=(seat-(ids.length-1)/2)*1.6
    return Object.assign(s,{events})
  })
}
// Every car tells every other one, as the network does.
function exchange(list,now,drop=()=>false){
  const sent=list.map(s=>s.pair.frame(s,settings,now,false))
  list.forEach((s,i)=>sent.forEach((text,j)=>{if(i!==j&&!drop(j,i))s.pair.receive(text,now)}))
  return sent
}
test('Five cars see the four others with their names, colours, paint and parts, nearest first',()=>{
  const list=party([6,9,12,7,10])
  list.forEach((s,i)=>{s.d+=i*20;s.vel=20})
  const sent=exchange(list,5000)
  assert.ok(sent.every(t=>t.length<4400))
  const s=list[1]
  s.tick({})
  assert.equal(s.traffic.length,4)
  assert.deepEqual(s.nearby.map(t=>t.seat).sort(),[0,2,3,4])
  const gaps=s.nearby.map(t=>Math.abs(t.d-s.d))
  assert.deepEqual(gaps,[...gaps].sort((a,b)=>a-b))
  const bike=s.nearby.find(t=>t.seat===2)
  assert.deepEqual([bike.id,bike.name,bike.colour,bike.look,bike.wheels,bike.tint],[12,'P2',seatColours[2],18,2,settings.paints[12]])
  assert.ok(s.nearby.every(t=>t.remote&&t.light))
  // With one friend only, that car gets its full bodywork.
  const two=party([6,9]);exchange(two,5000);two[0].tick({})
  assert.equal(two[0].nearby[0].light,false)
})
test('Each blow between three cars is solved once, by the lower seat, and momentum is kept',()=>{
  const list=party([6,9,7])
  const mass=list.map(s=>lineup[s.carId].weight)
  // Seat 1 drives into seat 2. Seat 0 is far away and must not feel it.
  Object.assign(list[0],{d:9400,l:0,vel:0});Object.assign(list[1],{d:9000,l:0,vel:33});Object.assign(list[2],{d:9004.62,l:.1,vel:12})
  let now=50000
  const before=list[1].vel*mass[1]+list[2].vel*mass[2]
  exchange(list,now)
  for(let i=0;i<10&&!list[1].pair.members.get(2).road.pending.length;i++)for(const s of list)s.tick({})
  assert.equal(list[1].pair.members.get(2).road.pending.length,1)
  assert.equal(list[1].pair.members.get(0).road.pending.length,0)
  assert.equal(list[2].events.filter(e=>e.type==='impact').length,0)
  // The packet that carries it is lost once; the next one brings it.
  exchange(list,now+=45,(from,to)=>from===1&&to===2)
  list[2].tick({})
  assert.equal(list[2].events.filter(e=>e.type==='impact').length,0)
  for(let i=0;i<3;i++){exchange(list,now+=45);for(const s of list)s.tick({})}
  assert.equal(list[2].events.filter(e=>e.type==='impact').length,1)
  assert.equal(list[0].events.filter(e=>e.type==='impact').length,0)
  assert.equal(list[1].pair.members.get(2).road.pending.length,0)
  const after=list[1].vel*mass[1]+list[2].vel*mass[2]
  assert.ok(Math.abs(after-before)/before<.02,before+' '+after)
  assert.ok(list[2].vel>14)
})
test('A rail scrape is shown to everybody and moves nobody',()=>{
  const list=party([6,9,7])
  list.forEach((s,i)=>{s.d+=i*30})
  exchange(list,7000)
  list[0].pair.rail({traffic:false,scrape:false,deltaV:4,speed:30,point:[1,.5,0],normal:[1,0,0],side:1,critical:false,
    normalImpulse:6000,tangentImpulse:0,slipSpeed:20,closing:4,energyJ:9000},list[0].time)
  exchange(list,7060)
  for(const s of list.slice(1)){
    s.tick({})
    assert.ok(s.nearby.find(t=>t.seat===0).lastImpact.deltaV>3.9)
    assert.equal(s.events.filter(e=>e.type==='impact').length,0)
  }
})
test('Forged, foreign and broken packets change nothing',()=>{
  const list=party([6,9,7]),s=list[0]
  const good=JSON.parse(list[1].pair.frame(list[1],settings,9000,false))
  const wrong=[null,'x','[]','[1,2]','[1,[],[]]',JSON.stringify([0,good[1],good[2]]),JSON.stringify([4,good[1],good[2]]),
    JSON.stringify([1,good[1].slice(0,26),good[2]]),JSON.stringify([1,Object.assign([...good[1]],{8:40}),good[2]]),
    JSON.stringify([1,Object.assign([...good[1]],{25:null}),good[2]]),JSON.stringify([1,good[1],[[0,-1,[]]]]),
    JSON.stringify([1,good[1],[[0,0,[[1,2,3]]]]]),'['+'1,'.repeat(3000)+'1]']
  for(const text of wrong)assert.equal(s.pair.receive(text,9000),false,String(text).slice(0,60))
  s.tick({});assert.equal(s.nearby.length,0)
  assert.equal(s.pair.receive(JSON.stringify(good),9000),true)
  // The same packet arrives twice when it takes both ways.
  assert.equal(s.pair.receive(JSON.stringify(good),9000),false)
})
test('Places follow the finish times first and the distance after that',()=>{
  const list=party([6,9,7,10])
  list.forEach((s,i)=>{s.d=12000+i*100})
  exchange(list,3000)
  const s=list[1],seats=roster([6,9,7,10])
  s.tick({})
  assert.deepEqual(s.pair.table(s).map(r=>r.seat),[3,2,1,0])
  assert.deepEqual([s.pair.race.place,s.pair.race.total,Math.round(s.pair.race.ahead),Math.round(s.pair.race.behind)],[3,4,100,100])
  seats[0].time=301000;seats[2].time=300500
  s.pair.sync(seats)
  assert.deepEqual(s.pair.table(s).map(r=>r.seat),[2,0,3,1])
  s.pair.finishTime=300700
  assert.deepEqual(s.pair.table(s).map(r=>[r.seat,r.place]),[[2,1],[1,2],[0,3],[3,4]])
  assert.equal(s.pair.table(s)[0].d,LENGTH)
  // Somebody leaves; a stranger in that seat starts from nothing.
  seats[2].uid=9;seats[3]=null
  s.pair.sync(seats)
  assert.equal(s.pair.table(s).length,3)
  assert.equal(s.pair.members.get(2).road.target,undefined)
})
test('Paused, repaired and finished cars can be driven through; a repair is told to everybody',()=>{
  const list=party([6,9,7])
  list.forEach(s=>{s.l=0;s.d=9000})
  list[1].pair.frame(list[1],settings,100,true)
  const paused=list[1].pair.frame(list[1],settings,200,true)
  list[0].pair.receive(paused,200)
  list[0].tick({})
  assert.equal(list[0].events.filter(e=>e.type==='impact').length,0)
  const life=list[2].pair.life
  list[2].recover()
  assert.equal(list[2].pair.life,life+1)
  for(const m of list[2].pair.members.values())assert.equal(m.road.life,life+1)
  exchange(list,400)
  assert.equal(list[0].pair.members.get(2).road.solid,false)
})
test('The starting grid: five abreast on five lanes, rows of two on the mountain road, nobody inside another car',()=>{
  for(const wide of [0,4.25])for(let n=1;n<=5;n++){
    const slots=Array.from({length:n},(_,i)=>startSlot(i,n,wide))
    for(const a of slots){
      assert.ok(a.d>=0&&Math.abs(a.l)<=(wide?6.4:1.68))
      for(const b of slots)if(a!==b)assert.ok(Math.abs(a.l-b.l)>=3.1||Math.abs(a.d-b.d)>=8)
    }
    if(wide)assert.ok(slots.every(v=>v.d===0))
  }
})
test('Friends type the code as they like: spaces, dashes, Bengali digits or the whole link',()=>{
  for(let i=0;i<200;i++){const c=newCode();assert.match(c,/^\d{6}$/);assert.equal(readCode(showCode(c)),c)}
  assert.equal(readCode('৪৮২ ৯১৩'),'482913')
  assert.equal(readCode(' 482-913 '),'482913')
  assert.equal(readCode('https://runo.example/#join=482913&map=dhaka'),'482913')
  assert.equal(readCode('?room=004120'),'004120')
  for(const bad of ['',null,'48291','4829133','abcdef','#map=dhaka'])assert.equal(readCode(bad),'')
})

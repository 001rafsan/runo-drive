import test from 'node:test'
import assert from 'node:assert/strict'
import {CrewLink,newTicket} from '../src/crew-link.js'
import {previewCrew} from '../tools/crew-preview.mjs'

const setup={map:'dhaka',sector:0,sky:0,weather:0,race:1}
const car={id:6,tint:1,look:2,wheels:0}
const until=async(check,ms=3000)=>{
  const end=performance.now()+ms
  while(!check()){
    assert.ok(performance.now()<end,'Timed out: '+check)
    await new Promise(r=>setTimeout(r,8))
  }
}
async function scene(t){
  const {origin,close,room}=await previewCrew({root:'public'}),links=[]
  t.after(()=>{for(const l of links)l.stop();close()})
  const driver=(code,options={})=>{
    const got=[],hello={name:'A',car,map:'dhaka'}
    const l=new CrewLink({code,url:origin.replace('http','ws')+'/api/crew',direct:false,...options},{
      hello:()=>hello,frame:()=>l.sends?'['+l.seat+','+(l.count=(l.count??0)+1)+']':null,
      position:text=>got.push(JSON.parse(text)),end:why=>{l.ended=why}
    })
    links.push(l)
    return Object.assign(l,{got,hello})
  }
  return {driver,room}
}
test('Two phones meet in a room, agree on the time and exchange positions through it',async t=>{
  const {driver}=await scene(t),a=driver('700001'),b=driver('700001')
  await a.open('create',{...a.hello,setup})
  await b.open('join',b.hello)
  await until(()=>a.room.seats[1]&&a.samples.length>4&&b.samples.length>4)
  assert.deepEqual([a.seat,b.seat],[0,1])
  // Both run on this computer, so both must find this computer's time.
  assert.ok(Math.abs(a.clock-Date.now())<40);assert.ok(Math.abs(a.clock-b.clock)<40)
  a.say({t:'go'})
  await until(()=>b.room.phase==='live')
  a.sends=b.sends=true
  await until(()=>a.got.length>8&&b.got.length>8)
  assert.ok(a.got.every(([seat])=>seat===1)&&b.got.every(([seat])=>seat===0))
  b.leave()
  await until(()=>!a.room.seats[1])
  assert.equal(a.ended,undefined)
})
test('A lost line comes back by itself to the same seat with the drive still running',async t=>{
  const {driver,room}=await scene(t),a=driver('700002'),b=driver('700002')
  await a.open('create',{...a.hello,setup});await b.open('join',b.hello)
  a.say({t:'go'})
  await until(()=>b.room.phase==='live')
  a.sends=b.sends=true
  for(const ws of room('700002').sockets)ws.terminate()
  await until(()=>!a.ws&&!b.ws)
  await until(()=>a.ws&&b.ws&&a.room.seats.filter(s=>s?.on).length===2,6000)
  assert.deepEqual([a.seat,b.seat,a.room.phase,a.room.seats[1].in],[0,1,'live',true])
  const n=b.got.length
  await until(()=>b.got.length>n+4)
})
test('The reason is told when a room is taken, unknown or no longer ours',async t=>{
  const {driver}=await scene(t),a=driver('700003')
  await a.open('create',{...a.hello,setup})
  await assert.rejects(driver('700003').open('create',{...a.hello,setup}),/busy/)
  await assert.rejects(driver('700004').open('join',a.hello),/closed/)
  await assert.rejects(driver('700003',{key:newTicket()}).open('resume',a.hello),/closed/)
  const b=driver('700003')
  await b.open('join',b.hello)
  a.say({t:'kick',seat:1})
  await until(()=>b.ended)
  assert.equal(b.ended,'removed')
  await assert.rejects(new CrewLink({code:'700005',url:'ws://127.0.0.1:9/api/crew',direct:false}).open('join',a.hello),/network/)
})

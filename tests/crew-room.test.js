import test from 'node:test'
import assert from 'node:assert/strict'
import {cleanName,countdown,lifetime,orphan,patience,validCode} from '../server/crew-room.js'
import {hall} from '../tools/crew-preview.mjs'
import {randomKey} from '../tools/drive-preview.mjs'

const code='482913'
const setup={map:'dhaka',sector:2,sky:1,weather:0,race:1}
const car=(id=6)=>({id,tint:3,look:2,wheels:0})
function scene(){
  let clock=1800000000000
  const at=hall({now:()=>clock,timers:false}),box=at(code)
  const join=async(op,options={})=>{
    const ws={inbox:[],closed:null,
      send(text){if(this.closed==null)this.inbox.push(text[0]==='['?text:JSON.parse(text))},
      close(n,why){if(this.closed!=null)return;this.closed=why;box.sockets.delete(ws)}}
    box.sockets.add(ws)
    const key=options.key??randomKey()
    const say=m=>box.room.message(ws,typeof m==='string'?m:JSON.stringify(m))
    const last=t=>ws.inbox.findLast(m=>m.t===t)
    await say({t:'hi',op,code,key,name:'Rider',car:car(),map:'dhaka',setup:op==='create'?setup:undefined,...options})
    return {ws,key,say,last,get room(){return last('room')?.room},get why(){return last('no')?.why},hello:last('hello'),
      async drop(){box.sockets.delete(ws);await box.room.gone(ws)}}
  }
  return {box,join,now:()=>clock,advance:ms=>clock+=ms}
}
test('Five friends fit in a room with a six digit code; the sixth is told that it is full',async()=>{
  const {join,box}=scene()
  const a=await join('create',{name:'  <b>Ra\u0000fsan</b> '})
  assert.equal(a.hello.seat,0)
  assert.equal(a.room.seats[0].name,'b Ra fsan /b')
  assert.equal((await join('create')).why,'busy')
  const others=[]
  for(let i=1;i<5;i++)others.push(await join('join',{name:'বন্ধু '+i}))
  assert.deepEqual(others.map(p=>p.hello.seat),[1,2,3,4])
  assert.equal((await join('join')).why,'full')
  assert.equal(a.room.seats.filter(Boolean).length,5)
  assert.equal(a.room.seats[4].name,'বন্ধু 4')
  // Keys are neither passed on nor stored in the clear.
  const seen=JSON.stringify(a.ws.inbox)+box.saved
  for(const p of [a,...others])assert.ok(!seen.includes(p.key))
  assert.ok(!JSON.stringify(a.ws.inbox).includes('"key"'))
})
test('A room is only opened by its code, and malformed greetings are turned away',async()=>{
  const {join}=scene()
  assert.equal((await join('join')).why,'closed')
  assert.equal((await join('resume')).why,'closed')
  for(const wrong of [{key:'short'},{code:'12345'},{op:'admin'},{setup:{...setup,sector:6}},{setup:{...setup,map:'../x'}},{car:{id:6}},{car:{...car(),tint:'#fff'}}]){
    assert.equal((await join('create',wrong)).why,'request',JSON.stringify(wrong))
  }
  assert.ok(validCode('004120'));assert.ok(!validCode('00412'));assert.ok(!validCode(482913))
  assert.equal(cleanName(7),'');assert.equal(Array.from(cleanName('x'.repeat(40))).length,16)
})
test('Only the leader sets the road and starts; everybody with the road loaded starts at the same moment',async()=>{
  const {join,now,advance}=scene()
  const a=await join('create'),b=await join('join'),c=await join('join',{map:''})
  await b.say({t:'set',setup:{sector:5}})
  await b.say({t:'go'})
  assert.equal(a.room.phase,'lobby');assert.equal(a.room.setup.sector,2)
  await a.say({t:'set',setup:{sector:4,race:0}})
  assert.deepEqual(b.room.setup,{...setup,sector:4,race:0})
  await a.say({t:'set',setup:{weather:9}})
  assert.equal(b.room.setup.weather,0)
  await a.say({t:'go'})
  for(const p of [a,b,c]){
    assert.equal(p.room.phase,'live');assert.equal(p.room.start,now()+countdown)
    assert.deepEqual(p.room.seats.map(s=>s?.in),[true,true,false,undefined,undefined])
  }
  // Still loading: joins the free drive when the road is there.
  await c.say({t:'enter'})
  assert.equal(a.room.seats[2].in,false)
  await c.say({t:'at',map:'dhaka'});await c.say({t:'enter'})
  assert.equal(a.room.seats[2].in,true)
  // No restart in the middle of a countdown.
  await a.say({t:'go'})
  assert.equal(b.room.round,1)
  advance(countdown+4000)
  await a.say({t:'go'})
  assert.equal(b.room.round,2)
  await b.say({t:'end'});assert.equal(a.room.phase,'live')
  await a.say({t:'end'});assert.equal(b.room.phase,'lobby')
})
test('Positions reach the others unchanged, only from a seat on the road and only under its own number',async()=>{
  const {join}=scene()
  const a=await join('create'),b=await join('join'),c=await join('join')
  const frames=p=>p.ws.inbox.filter(m=>typeof m==='string')
  await a.say('[0,1]')
  assert.equal(frames(b).length,0)
  await a.say({t:'go'})
  await a.say('[0,[2,5],[]]');await a.say('[1,"not me"]');await a.say('['+'0,'.repeat(3000)+'0]')
  assert.deepEqual(frames(b),['[0,[2,5],[]]']);assert.deepEqual(frames(c),frames(b));assert.deepEqual(frames(a),[])
  await b.say({t:'sig',to:2,data:{sdp:'offer'}})
  assert.deepEqual(c.last('sig'),{t:'sig',from:1,data:{sdp:'offer'}})
  assert.equal(a.last('sig'),undefined)
})
test('A flood is thinned out and finally cut off without hurting the others',async()=>{
  const {join}=scene()
  const a=await join('create'),b=await join('join')
  await a.say({t:'go'})
  for(let i=0;i<300;i++)await b.say('[1,'+i+']')
  assert.equal(a.ws.inbox.filter(m=>typeof m==='string').length,60)
  for(let i=0;i<300;i++)await b.say('[1,'+i+']')
  assert.equal(b.ws.closed,'request')
  assert.equal(a.ws.closed,null)
})
test('Results are taken once, in this round, and only when they are possible',async()=>{
  const {join,advance}=scene()
  const a=await join('create'),b=await join('join')
  await a.say({t:'go'})
  await b.say({t:'done',round:1,time:200000})
  assert.equal(a.room.seats[1].time,null)
  advance(countdown+310000)
  await b.say({t:'done',round:1,time:60000})        // 16 km in a minute
  await b.say({t:'done',round:2,time:310000})
  assert.equal(a.room.seats[1].time,null)
  await b.say({t:'done',round:1,time:309950})
  await b.say({t:'done',round:1,time:250000})
  assert.equal(a.room.seats[1].time,309950)
  await a.say({t:'go'})
  assert.equal(a.room.seats[1].time,null)
})
test('A lost signal keeps the seat, the car and the lead for a while; then the lead and the seat move on',async()=>{
  const {join,box,advance}=scene()
  const a=await join('create'),b=await join('join')
  await a.say({t:'go'})
  await a.drop()
  assert.equal(b.room.seats[0].on,false);assert.equal(b.room.host,0)
  const again=await join('resume',{key:a.key,car:undefined,name:undefined})
  assert.equal(again.hello.seat,0);assert.equal(b.room.seats[0].on,true);assert.equal(b.room.seats[0].in,true)
  await again.drop()
  await b.say({t:'lead'});assert.equal(b.room.host,0)
  advance(orphan)
  await b.say({t:'lead'});assert.equal(b.room.host,1)
  advance(patience-orphan)
  assert.ok(box.alarm<=1800000000000+patience+100)
  await box.room.tick()
  assert.equal(b.room.seats[0],null)
  assert.equal((await join('resume',{key:a.key})).why,'closed')
  assert.equal((await join('join')).hello.seat,0)
})
test('Leaving hands over the lead, the last one closes the room, and the leader can remove a stranger',async()=>{
  const {join,box}=scene()
  const a=await join('create'),b=await join('join'),c=await join('join')
  await b.say({t:'kick',seat:2});assert.equal(c.ws.closed,null)
  await a.say({t:'kick',seat:0});assert.equal(a.ws.closed,null)
  await a.say({t:'kick',seat:2})
  assert.equal(c.why,'removed');assert.equal(c.ws.closed,'removed');assert.equal(b.room.seats[2],null)
  await a.say({t:'bye'})
  assert.equal(b.room.host,1)
  await b.say({t:'bye'})
  assert.equal(box.saved,null);assert.equal(box.alarm,0)
  assert.equal((await join('join')).why,'closed')
})
test('The room is one seat to one screen and forgets itself after three hours',async()=>{
  const {join,box,advance}=scene()
  const a=await join('create')
  const twin=await join('join',{key:a.key})
  assert.equal(a.why,'moved');assert.equal(twin.hello.seat,0);assert.equal(twin.room.seats.filter(Boolean).length,1)
  advance(lifetime)
  await box.room.tick()
  assert.equal(twin.why,'closed');assert.equal(box.saved,null)
})

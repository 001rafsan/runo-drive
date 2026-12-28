// A road for up to five friends. The room has a six digit number, and lives
// in one Durable Object that every phone holds a WebSocket to. The server
// keeps the seats, the start signal and the results; the cars themselves are
// simulated on the phones. It passes on the latest position of each car, and
// introduces the phones to each other so that friends on one Wi-Fi or
// hotspot can talk directly.
//
// Nothing here knows about Cloudflare: `io` supplies the sockets, the clock
// and the storage, so the same room runs in the tests and in the preview.
export const SEATS=5
const HOUR=3600e3
export const lifetime=3*HOUR   // a room is forgotten after this
export const patience=240e3    // an empty seat is kept while a map is loading
export const orphan=30e3       // then somebody else may lead
export const countdown=5200
const LENGTH=24000,STAGE=4000

const tokenPattern=/^[A-Za-z0-9_-]{43}$/
const whole=(n,below)=>Number.isInteger(n)&&n>=0&&n<below
export const validCode=s=>typeof s==='string'&&/^\d{6}$/.test(s)
const utf=new TextEncoder()
async function digest(key){
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',utf.encode('crew/'+key)))
  return Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('')
}
export const friendly=(origin,url)=>origin===new URL(url).origin||origin==='https://001rafsan.github.io'||
  /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin)

// A name is shown to the others as text. Keep it short and on one line.
export function cleanName(s){
  if(typeof s!=='string')return ''
  return Array.from(s.replace(/[\p{Cc}\p{Cs}\u200e\u200f\u202a-\u202e\u2066-\u2069<>&"'`]/gu,' ').replace(/\s+/g,' ').trim()).slice(0,16).join('').trim()
}
function cleanCar(c){
  if(!c||!whole(c.id,64)||!whole(c.tint,1001+0xffffff)||!whole(c.look,256)||!whole(c.wheels,16))return null
  return {id:c.id,tint:c.tint,look:c.look,wheels:c.wheels}
}
export function cleanSetup(s){
  if(!s||typeof s.map!=='string'||!/^[a-z]{3,16}$/.test(s.map)||!whole(s.sector,LENGTH/STAGE)||!whole(s.sky,3)||!whole(s.weather,4)||!whole(s.race,2))return null
  return {map:s.map,sector:s.sector,sky:s.sky,weather:s.weather,race:s.race}
}
const cleanMap=m=>typeof m==='string'&&/^[a-z]{3,16}$/.test(m)?m:''

export class CrewRoom{
  constructor(io){
    this.io=io
    this.state=undefined
    this.pace=new WeakMap()
  }
  async load(){
    if(this.state!==undefined)return
    this.loading??=Promise.resolve(this.io.load()).then(r=>{this.state=r??null})
    await this.loading
  }
  get now(){return this.io.now()}
  // Everything the drivers may know. Keys stay behind.
  view(){
    const r=this.state
    return {code:r.code,phase:r.phase,round:r.round,start:r.start,host:r.host,setup:r.setup,until:r.opened+lifetime,
      seats:r.seats.map((s,i)=>s&&{seat:i,uid:s.uid,name:s.name,car:s.car,map:s.map,on:!s.gone,gone:s.gone||0,in:s.in,time:s.time})}
  }
  say(ws,msg){try{ws.send(typeof msg==='string'?msg:JSON.stringify(msg))}catch{}}
  refuse(ws,why){this.say(ws,{t:'no',why});this.io.tag(ws,{at:this.now,out:true});try{ws.close(4000,why)}catch{}}
  // Store, plan the next clean-up, tell everybody.
  async commit(){
    const r=this.state
    if(r&&!r.seats.some(Boolean))this.state=null
    await this.io.save(this.state)
    if(!this.state){this.io.alarm(0);return}
    let next=r.opened+lifetime
    for(const s of r.seats)if(s?.gone)next=Math.min(next,s.gone+patience)
    this.io.alarm(next+50)
    this.tell()
  }
  tell(){
    const text=JSON.stringify({t:'room',now:this.now,room:this.view()})
    for(const ws of this.io.sockets())if(this.io.tag(ws)?.uid)this.say(ws,text)
  }
  // Drop the seats that nobody came back for.
  prune(){
    const r=this.state,now=this.now
    if(!r)return false
    if(now>=r.opened+lifetime){
      for(const ws of this.io.sockets())if(this.io.tag(ws)?.uid)this.refuse(ws,'closed')
      this.state=null
      return true
    }
    let changed=false
    r.seats.forEach((s,i)=>{if(s?.gone&&now>=s.gone+patience){this.free(i);changed=true}})
    if(!r.seats.some(Boolean)){this.state=null;changed=true}
    return changed
  }
  free(i){
    const r=this.state
    r.seats[i]=null
    if(r.host!==i)return
    // The first friend who is here leads from now on.
    const next=r.seats.findIndex(s=>s&&!s.gone)
    r.host=next>=0?next:Math.max(0,r.seats.findIndex(Boolean))
  }
  async tick(){
    await this.load()
    if(!this.state)return
    this.prune()
    await this.commit()
  }
  // Two buckets a socket: many small positions, few of everything else.
  allow(ws,kind){
    let p=this.pace.get(ws)
    const now=this.now
    if(!p)this.pace.set(ws,p={at:now,frame:60,word:60,bad:0})
    const dt=Math.max(0,now-p.at)/1000
    p.at=now
    p.frame=Math.min(60,p.frame+dt*32);p.word=Math.min(60,p.word+dt*14)
    if(p[kind]<1){
      if(++p.bad>400)this.refuse(ws,'request')
      return false
    }
    p[kind]--
    return true
  }
  async message(ws,text){
    if(typeof text!=='string'||text.length>16000)return this.refuse(ws,'request')
    const tag=this.io.tag(ws)
    if(tag?.out)return
    if(text[0]==='['){
      // The hot path. The packet names its own seat; anything else is dropped.
      if(!tag?.uid||text.length>4400||!this.allow(ws,'frame')||!text.startsWith('['+tag.seat+','))return
      if(this.state===undefined)await this.load()
      const r=this.state
      if(r?.phase!=='live'||r.seats[tag.seat]?.uid!==tag.uid||!r.seats[tag.seat].in)return
      for(const other of this.io.sockets())if(other!==ws&&this.io.tag(other)?.uid)this.say(other,text)
      return
    }
    if(!this.allow(ws,'word'))return
    let m
    try{m=JSON.parse(text)}catch{return this.refuse(ws,'request')}
    if(!m||typeof m!=='object')return this.refuse(ws,'request')
    if(m.t==='ping'){this.say(ws,{t:'pong',at:Number(m.at)||0,now:this.now});return}
    await this.load()
    if(m.t==='hi')return this.enter(ws,m)
    const r=this.state,seat=r?.seats[tag?.seat]
    if(!tag?.uid||!seat||seat.uid!==tag.uid)return this.refuse(ws,'closed')
    const lead=r.host===tag.seat
    if(m.t==='sig'){
      if(!whole(m.to,SEATS)||m.to===tag.seat||JSON.stringify(m.data??null).length>9000)return
      for(const other of this.io.sockets()){
        const o=this.io.tag(other)
        if(o?.uid&&o.seat===m.to)this.say(other,{t:'sig',from:tag.seat,data:m.data})
      }
      return
    }
    if(m.t==='bye'){
      this.free(tag.seat)
      this.io.tag(ws,{at:this.now,out:true})
      try{ws.close(1000,'bye')}catch{}
      return this.commit()
    }
    if(m.t==='car'){
      const car=cleanCar(m.car)
      if(!car||r.phase==='live'&&seat.in)return
      seat.car=car
    }else if(m.t==='name'){
      seat.name=cleanName(m.name)||seat.name
    }else if(m.t==='at')seat.map=cleanMap(m.map)
    else if(m.t==='set'){
      const setup=cleanSetup({...r.setup,...m.setup})
      if(!lead||r.phase!=='lobby'||!setup)return
      r.setup=setup
    }else if(m.t==='go'){
      // Those whose phone has the road ready are in. It works from the
      // lobby, and from the results for one more race.
      if(!lead||r.phase==='live'&&this.now<r.start)return
      const ready=r.seats.filter(s=>s&&!s.gone&&s.map===r.setup.map)
      if(!ready.includes(seat))return
      for(const s of r.seats)if(s){s.in=ready.includes(s);s.time=null}
      r.phase='live'
      r.round++
      r.start=this.now+countdown
    }else if(m.t==='enter'){
      // Late for a free drive: just join the others on the road.
      if(r.phase!=='live'||r.setup.race||seat.in||seat.map!==r.setup.map)return
      seat.in=true
    }else if(m.t==='out'){
      if(!seat.in)return
      seat.in=false
    }else if(m.t==='end'){
      if(!lead||r.phase!=='live')return
      r.phase='lobby'
      for(const s of r.seats)if(s){s.in=false;s.time=null}
    }else if(m.t==='done'){
      // A finish time can neither lie in the future nor beat 150 m/s.
      const most=this.now-r.start+1500,least=(LENGTH-r.setup.sector*STAGE)/150*1000
      if(r.phase!=='live'||!seat.in||seat.time!=null||m.round!==r.round||!Number.isInteger(m.time)||m.time<least||m.time>most)return
      seat.time=m.time
    }else if(m.t==='lead'){
      const h=r.seats[r.host]
      if(lead||h&&!(h.gone&&this.now-h.gone>=orphan))return
      r.host=tag.seat
    }else if(m.t==='kick'){
      if(!lead||!whole(m.seat,SEATS)||m.seat===tag.seat||!r.seats[m.seat])return
      for(const other of this.io.sockets())if(this.io.tag(other)?.seat===m.seat&&this.io.tag(other).uid)this.refuse(other,'removed')
      this.free(m.seat)
    }else return
    await this.commit()
  }
  async enter(ws,m){
    if(this.io.tag(ws)?.uid)return
    if(!validCode(m.code)||typeof m.key!=='string'||!tokenPattern.test(m.key)||!['create','join','resume'].includes(m.op))return this.refuse(ws,'request')
    const key=await digest(m.key),car=cleanCar(m.car),name=cleanName(m.name)
    this.prune()
    let r=this.state,seat=r?r.seats.findIndex(s=>s?.key===key):-1
    if(seat<0){
      if(m.op==='resume')return this.refuse(ws,'closed')
      if(!car)return this.refuse(ws,'request')
      if(m.op==='create'){
        if(r)return this.refuse(ws,'busy')
        const setup=cleanSetup(m.setup)
        if(!setup)return this.refuse(ws,'request')
        r=this.state={code:m.code,opened:this.now,phase:'lobby',round:0,start:0,host:0,uid:0,setup,seats:Array(SEATS).fill(null)}
      }
      if(!r)return this.refuse(ws,'closed')
      seat=r.seats.findIndex(s=>!s)
      if(seat<0)return this.refuse(ws,'full')
      r.seats[seat]={key,uid:++r.uid,name:name||'Rider '+(seat+1),car,map:'',gone:0,in:false,time:null}
    }
    const mine=r.seats[seat]
    // One seat, one screen: a newer connection replaces the older one.
    for(const other of this.io.sockets())if(other!==ws&&this.io.tag(other)?.uid===mine.uid)this.refuse(other,'moved')
    mine.gone=0
    if(car&&!(r.phase==='live'&&mine.in))mine.car=car
    if(name)mine.name=name
    if('map' in m)mine.map=cleanMap(m.map)
    this.io.tag(ws,{seat,uid:mine.uid,at:this.now})
    this.say(ws,{t:'hello',seat,uid:mine.uid,now:this.now,room:this.view()})
    await this.commit()
  }
  // A socket went away. The seat stays for a while, so a lost signal or a
  // reload with another map returns to the same place.
  async gone(ws){
    const tag=this.io.tag(ws)
    if(!tag?.uid)return
    await this.load()
    const s=this.state?.seats[tag.seat]
    if(!s||s.uid!==tag.uid)return
    for(const other of this.io.sockets())if(other!==ws&&this.io.tag(other)?.uid===tag.uid)return
    s.gone=this.now
    await this.commit()
  }
}

// The page may live on another address (GitHub Pages) than the server.
export function crews(req,rooms){
  const url=new URL(req.url),code=url.searchParams.get('code'),origin=req.headers.get('Origin')
  if(origin&&!friendly(origin,req.url))return new Response('closed',{status:403})
  if(req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('A road for five friends',{status:426})
  if(!validCode(code))return new Response('request',{status:400})
  return rooms.get(rooms.idFromName('crew/'+code)).fetch(req)
}

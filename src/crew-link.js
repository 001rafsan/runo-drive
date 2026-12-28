// The line between friends. A WebSocket to the room carries the seats, the
// start signal and, when needed, the cars' positions. Phones on the same
// Wi-Fi or hotspot, and most others, also find each other directly (WebRTC);
// the positions then take the short way and the room only keeps watch.
// No microphone, camera, contacts or account.
import {newTicket,validTicket} from './private-link.js'

const server=import.meta.env?.VITE_SERVER||''
const bengali='০১২৩৪৫৬৭৮৯'
export const newCode=()=>String(crypto.getRandomValues(new Uint32Array(1))[0]%1e6).padStart(6,'0')
// Accept what people really type or paste: spaces, Bengali digits, the link.
export function readCode(text){
  let s=String(text??'').trim()
  const link=s.match(/[#&?](?:join|room)=([^&#\s]+)/i)
  if(link)s=link[1]
  s=s.replace(/[০-৯]/g,c=>bengali.indexOf(c)).replace(/[\s-]/g,'')
  return /^\d{6}$/.test(s)?s:''
}
export const showCode=code=>code.slice(0,3)+' '+code.slice(3)
export {newTicket,validTicket}

const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))

// One unreliable, unordered channel to each friend. The lower seat calls.
class Peer{
  constructor(mesh,seat,caller){
    Object.assign(this,{mesh,seat,caller,ready:false,last:0,tries:0,early:[]})
    if(caller)this.call()
  }
  open(id){
    this.drop()
    const pc=this.pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.cloudflare.com:3478'}]})
    this.id=id
    this.early=[]
    pc.onicecandidate=({candidate})=>{if(candidate&&pc===this.pc)this.tell({ice:candidate.toJSON()})}
    pc.onconnectionstatechange=()=>{if(pc===this.pc&&['failed','closed'].includes(pc.connectionState))this.drop()}
    return pc
  }
  tell(data){this.mesh.link.say({t:'sig',to:this.seat,data:{id:this.id,...data}})}
  attach(channel){
    this.channel=channel
    channel.onopen=()=>{if(channel===this.channel){this.ready=true;this.last=performance.now()}}
    channel.onclose=channel.onerror=()=>{if(channel===this.channel)this.drop()}
    channel.onmessage=({data})=>{
      if(channel!==this.channel||typeof data!=='string')return
      this.last=performance.now()
      if(data!=='.')this.mesh.link.position(data,this.seat)
    }
  }
  async call(){
    this.tries++
    this.called=performance.now()
    const pc=this.open(newTicket().slice(0,12))
    this.attach(pc.createDataChannel('ride',{ordered:false,maxRetransmits:0}))
    try{
      await pc.setLocalDescription(await pc.createOffer())
      if(pc===this.pc)this.tell({offer:pc.localDescription.sdp})
    }catch{this.drop()}
  }
  async hear(m){
    if(!m||typeof m.id!=='string')return
    try{
      if(typeof m.offer==='string'&&!this.caller){
        const pc=this.open(m.id)
        pc.ondatachannel=e=>{if(pc===this.pc&&e.channel.label==='ride')this.attach(e.channel)}
        await pc.setRemoteDescription({type:'offer',sdp:m.offer})
        await pc.setLocalDescription(await pc.createAnswer())
        if(pc!==this.pc)return
        this.tell({answer:pc.localDescription.sdp})
        await this.settle(pc)
      }else if(m.id!==this.id||!this.pc)return
      else if(typeof m.answer==='string'&&this.caller&&this.pc.signalingState==='have-local-offer'){
        const pc=this.pc
        await pc.setRemoteDescription({type:'answer',sdp:m.answer})
        await this.settle(pc)
      }else if(m.ice){
        if(this.settled)await this.pc.addIceCandidate(m.ice)
        else if(this.early.length<40)this.early.push(m.ice)
      }
    }catch{}
  }
  async settle(pc){
    if(pc!==this.pc)return
    this.settled=true
    for(const ice of this.early.splice(0))await pc.addIceCandidate(ice).catch(()=>{})
  }
  get fast(){return this.ready&&performance.now()-this.last<1300}
  send(text){
    if(!this.ready||this.channel?.readyState!=='open'||this.channel.bufferedAmount>9000)return
    try{this.channel.send(text)}catch{this.drop()}
  }
  drop(){
    const {pc}=this
    this.pc=this.channel=null
    this.ready=this.settled=false
    pc?.close()
  }
}
class Mesh{
  constructor(link){this.link=link;this.peers=new Map()}
  sync(seats){
    for(const [seat,p] of this.peers){
      const s=seats.find(v=>v?.seat===seat)
      if(!s?.in||!s.on||s.uid!==p.uid){p.drop();this.peers.delete(seat)}
    }
    if(typeof RTCPeerConnection!=='function')return
    for(const s of seats)if(s?.in&&s.on&&s.seat!==this.link.seat&&!this.peers.has(s.seat)){
      const p=new Peer(this,s.seat,this.link.seat<s.seat)
      p.uid=s.uid
      this.peers.set(s.seat,p)
    }
  }
  get complete(){
    for(const p of this.peers.values())if(!p.fast)return false
    return true
  }
  send(text){
    const now=performance.now()
    for(const p of this.peers.values()){
      p.send(text)
      if(p.caller&&!p.fast&&p.tries<4&&now-p.called>9000*p.tries)p.call()
    }
  }
  close(){for(const p of this.peers.values())p.drop();this.peers.clear()}
}

export class CrewLink{
  constructor({code,key=newTicket(),url,Socket=globalThis.WebSocket,direct=true},hooks={}){
    Object.assign(this,{code,key,hooks,Socket,direct})
    this.url=url??(server||globalThis.location?.origin||'').replace(/^http/,'ws')+'/api/crew'
    this.running=true
    this.offset=0
    this.samples=[]
    this.failures=0
    this.linked=false
    this.beat=0
    this.mesh=direct?new Mesh(this):null
    this.nudge=()=>{if(this.running&&!globalThis.document?.hidden){if(!this.ws)this.again(0);else this.ping()}}
  }
  get clock(){return performance.now()+this.offset}
  get start(){return this.room?.start??0}
  // Open the socket and introduce ourselves. Settles when the room answers.
  greet(op,hello){
    return new Promise((ok,fail)=>{
      const ws=this.ws=new this.Socket(this.url+'?code='+this.code)
      let done=false
      const end=why=>{
        if(done)return
        done=true
        clearTimeout(timer)
        if(this.ws===ws)this.ws=null
        try{ws.close()}catch{}
        fail(Error(why))
      }
      const timer=setTimeout(()=>end('network'),9000)
      ws.onopen=()=>ws.send(JSON.stringify({t:'hi',op,code:this.code,key:this.key,...hello}))
      ws.onerror=()=>end('network')
      ws.onclose=()=>{
        if(!done)return end('network')
        if(this.ws===ws){this.ws=null;this.lost()}
      }
      ws.onmessage=({data})=>{
        if(this.ws!==ws||typeof data!=='string')return
        this.heard=performance.now()
        if(data[0]==='['){this.position(data);return}
        let m
        try{m=JSON.parse(data)}catch{return}
        if(m.t==='hello'&&!done){
          done=true
          clearTimeout(timer)
          this.seat=m.seat;this.uid=m.uid
          this.tune(m.now,performance.now())
          this.linked=true
          this.failures=0
          this.room=m.room
          ok(m)
          return
        }
        if(m.t==='no'){
          if(!done)return end(m.why)
          this.ws=null
          this.stop(m.why)
          return
        }
        if(done)this.process(m)
      }
    })
  }
  async open(op,hello){
    this.hello=hello
    const answer=await this.greet(op,hello)
    if(!this.running){this.ws?.close();return}
    globalThis.addEventListener?.('online',this.nudge)
    globalThis.document?.addEventListener('visibilitychange',this.nudge)
    this.timer=setInterval(()=>this.pulse(),45)
    this.measure()
    this.update(answer.room)
    return answer
  }
  async measure(){for(let i=0;i<6&&this.running;i++){this.ping();await wait(130)}}
  ping(){this.say({t:'ping',at:performance.now()});this.pinged=performance.now()}
  tune(now,at,rtt=600){
    this.samples.push([rtt,now-(at-rtt*.5)])
    if(this.samples.length>14)this.samples.shift()
    const best=this.samples.reduce((a,b)=>a[0]<=b[0]?a:b)
    this.offset=best[1];this.rtt=best[0]
  }
  process(m){
    if(m.t==='pong'){const now=performance.now();if(m.at<=now)this.tune(m.now,now,now-m.at)}
    if(m.t==='room')this.update(m.room)
    if(m.t==='sig'&&this.room?.phase==='live'&&this.mesh){
      // The call can overtake the list of seats by a moment.
      const p=this.mesh.peers.get(m.from)
      if(p)p.hear(m.data)
    }
  }
  update(room){
    this.room=room
    this.mesh?.sync(room.phase==='live'&&room.seats[this.seat]?.in?room.seats:[])
    this.hooks.room?.(room)
  }
  position(text,seat){
    if(!this.running||seat!=null&&!text.startsWith('['+seat+','))return
    this.hooks.position?.(text,this.clock)
  }
  say(m){
    if(this.ws?.readyState!==1)return false
    this.ws.send(JSON.stringify(m))
    return true
  }
  // Positions leave 22 times a second on the direct way. Through the room
  // 11 a second are enough, and one now and then once everybody is direct.
  pulse(){
    const now=performance.now()
    this.beat++
    if(this.ws&&now-(this.pinged??0)>9000)this.ping()
    if(this.ws&&now-this.heard>22000){const {ws}=this;this.ws=null;ws.close();this.lost()}
    const text=this.hooks.frame?.(this.clock)
    if(!text)return
    this.mesh?.send(text)
    const every=this.mesh?.peers.size&&this.mesh.complete?33:2
    if(this.beat%every===0&&this.ws?.readyState===1&&this.ws.bufferedAmount<12000)this.ws.send(text)
  }
  lost(){
    if(!this.running||!this.linked)return
    this.since??=performance.now()
    this.failures++
    this.hooks.changed?.()
    this.again(Math.min(5000,250*2**Math.min(5,this.failures)))
  }
  again(ms){
    clearTimeout(this.retry)
    this.retry=setTimeout(async()=>{
      if(!this.running||this.ws)return
      try{
        const answer=await this.greet('resume',this.hooks.hello?.()??{})
        if(!this.running)return
        this.since=null
        this.measure()
        this.update(answer.room)
      }catch(e){
        if(!this.running)return
        if(e.message!=='network')this.stop(e.message)
        else if(performance.now()-this.since>200000)this.stop('network')
        else this.lost()
      }
    },ms)
  }
  leave(){
    this.say({t:'bye'})
    this.stop()
  }
  stop(reason){
    if(!this.running)return
    this.running=false
    globalThis.removeEventListener?.('online',this.nudge)
    globalThis.document?.removeEventListener('visibilitychange',this.nudge)
    clearInterval(this.timer);clearTimeout(this.retry)
    this.mesh?.close()
    const {ws}=this
    this.ws=null
    try{ws?.close()}catch{}
    if(reason)this.hooks.end?.(reason)
  }
}

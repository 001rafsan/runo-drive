// Friends: open a room, see who is here, set the road, start together, look
// at the results. The menu shows the pages; Crew drives the cars.
import {CrewLink,newCode,newTicket,readCode,showCode,validTicket} from './crew-link.js'
import {Crew,seatColours,startSlot} from './crew.js'
import {readRow} from './road-pair.js'
import {scanCode} from './invite-qr.js'
import {sections,STAGE,LENGTH,WIDE,clamp,timeStr} from './route.js'
import {lineup,hexOf} from './motor.js'
import {packPaint,readPaint} from './livery.js'
import {lookOf} from './workshop.js'
import {icon} from './icons.js'
import {asset} from './asset.js'
import {chooseMap,currentMap,maps,openMap} from './maps.js'

const store='rafsan-rider-crew',nameStore='rafsan-rider-name'
const $=id=>document.getElementById(id)
const reasons={
  request:'কিছু একটা মিলছে না। পেজটা রিফ্রেশ করে আবার চেষ্টা করো।',
  network:'সার্ভারে পৌঁছানো গেল না। ইন্টারনেট দেখে আবার চেষ্টা করো।',
  closed:'এই কোডে কোনো রুম খোলা নেই। কোডটা আরেকবার দেখো।',
  full:'এই রুমে ৫ জন হয়ে গেছে।',
  removed:'হোস্ট তোমাকে রুম থেকে সরিয়ে দিয়েছে।',
  moved:'এই রুম এখন আরেকটা ট্যাবে খোলা।'
}
export const skies=['পথের সাথে বদলায়','বিকেল','সূর্যাস্ত'],weathers=['বদলাতে থাকে','বৃষ্টির পরে','বৃষ্টি','শুকনো']
const digits='০১২৩৪৫৬৭৮৯'
const bn=n=>String(n).replace(/\d/g,c=>digits[c])
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
function remember(area,name,value){
  try{
    if(value===undefined)return globalThis[area].getItem(name)
    if(value==null)globalThis[area].removeItem(name)
    else globalThis[area].setItem(name,value)
  }catch{}
  return null
}
const button=(action,label,art,extra='')=>'<button class="item row '+extra+'" data-action="crew-'+action+'">'+icon(art)+'<span>'+label+'</span></button>'

export class Party{
  constructor(app,staging=false,{Link=CrewLink}={}){
    this.app=app
    this.Link=Link
    this.online=!staging&&/^https?:$/.test(globalThis.location?.protocol??'')
    this.link=null
    this.notice=''
    this.busy=false
    this.locked=false
    this.name=remember('localStorage',nameStore)||''
    this.code=''
    if(!this.online)return
    let saved
    try{saved=JSON.parse(remember('sessionStorage',store))}catch{}
    if(!saved||!validTicket(saved.key)||!readCode(saved.code))saved=null
    const invited=readCode(location.hash)||readCode(location.search)
    if(invited){
      // The invitation chose the map before anything was built. Keep it.
      chooseMap(currentMap.id)
      const clean=new URL(location.href)
      clean.hash='';clean.searchParams.delete('room');clean.searchParams.delete('join')
      try{history.replaceState(null,'',clean)}catch{}
    }
    globalThis.addEventListener?.('hashchange',()=>{if(readCode(location.hash))location.reload()})
    if(saved&&(!invited||invited===saved.code)){this.saved=saved;this.connect('resume',saved.code,saved.key)}
    else if(invited){
      this.code=invited;this.wanted=true
      if(this.name)this.connect('join',invited)
    }
  }
  get room(){return this.link?.room??null}
  get me(){return this.room?.seats[this.link.seat]??null}
  get lead(){return !!this.room&&this.room.host===this.link.seat}
  get setup(){return this.room?.setup}
  get crew(){const {pair}=this.app.state;return pair instanceof Crew?pair:null}
  get count(){return this.room?.seats.filter(Boolean).length??0}
  get invitation(){return location.origin+location.pathname+'#join='+this.room.code+'&map='+this.setup.map}
  get startDelay(){return this.crew?this.room.start-this.link.clock:0}
  // What the others see of our car.
  outfit(){
    const {prefs:p,state:s,ready}=this.app,id=ready?s.carId:p.car,mods=p.mods[id]
    return {id,tint:packPaint(p.paints[id]),look:lookOf(id,mods),wheels:mods.wheels}
  }
  // The world is built: say so, and open the page that fits.
  ready(){
    if(!this.online)return
    this.app.menu.show('pause')
    if(this.link?.linked){
      this.link.say({t:'at',map:currentMap.id})
      this.dress()
      this.follow(this.room)
      if(!this.crew)this.app.menu.go('lobby')
    }else if(this.wanted||this.busy)this.app.menu.go('lobby')
  }
  dress(){
    if(!this.link?.linked||this.me?.in&&this.room.phase==='live')return
    const car=JSON.stringify(this.outfit())
    if(car===this.worn)return
    this.worn=car
    this.link.say({t:'car',car:this.outfit()})
  }
  async connect(op,code,key=newTicket()){
    if(this.busy||this.link)return
    this.busy=true
    this.notice=''
    const app=this.app
    const hello=()=>({name:this.name,car:this.outfit(),map:app.ready?currentMap.id:''})
    let error=''
    for(let i=0;i<5;i++){
      const link=this.link=new this.Link({code,key},{
        frame:clock=>this.crew&&app.ready?this.crew.frame(app.state,app.prefs,clock,!!app.menu.page||document.hidden):null,
        position:(text,clock)=>this.hear(text,clock),
        room:room=>this.follow(room),
        changed:()=>this.refresh(),
        hello,end:reason=>this.ended(reason)
      })
      this.refresh()
      try{
        await link.open(op,{...hello(),setup:op==='create'?this.plan():undefined})
        error=''
        break
      }catch(e){
        error=e.message
        link.stop()
        this.link=null
        if(op==='create'&&error==='busy'){code=newCode();continue}
        if(op==='resume'&&error==='network'&&i<4){await new Promise(r=>setTimeout(r,900*(i+1)));continue}
        break
      }
    }
    this.busy=false
    if(error){
      this.forget()
      this.notice=op==='resume'&&error==='closed'?'':reasons[error]||reasons.network
      if(error==='closed'||error==='full')this.wanted=false
    }else{
      this.worn=''
      this.wanted=false
      this.keep()
    }
    this.refresh(true)
  }
  plan(){
    const {prefs:p}=this.app
    return {map:currentMap.id,sector:0,sky:p.sky,weather:p.weather,race:1}
  }
  keep(parked){
    if(!this.link?.linked)return
    const old=this.crew?{}:this.saved??{}
    remember('sessionStorage',store,JSON.stringify({code:this.link.code,key:this.link.key,hop:this.hop??old.hop,
      round:this.crew?.round??old.round,parked:parked??old.parked}))
  }
  hear(text,clock){
    if(this.crew)return this.crew.receive(text,clock)
    // Not on the road yet: remember how far the others are.
    try{const [seat,row]=JSON.parse(text);if(Number.isFinite(row?.[7]))(this.seen??={})[seat]=row[7]}catch{}
  }
  forget(){this.saved=null;remember('sessionStorage',store,null)}
  checkpoint(){
    const {app,crew}=this
    if(crew)this.keep(JSON.parse(crew.frame(app.state,app.prefs,this.link.clock,true))[1])
  }
  // Everything that changes in the room arrives here.
  follow(room){
    if(!room||this.leaving)return
    const {app}=this,me=room.seats[this.link.seat]
    if(room.setup.map!==currentMap.id&&maps.some(m=>m.id===room.setup.map)){
      // Another road is another world: load it and come back to the seat.
      const last=this.hop??this.saved?.hop
      if(last!==room.setup.map){
        this.hop=room.setup.map
        this.travel(room.setup.map)
        return
      }
    }
    if(!app.ready){this.refresh();return}
    app.game?.fleet?.([...new Set(room.seats.filter(Boolean).map(s=>s.car.id))].filter(id=>lineup[id]&&!lineup[id].traffic)).catch(()=>{})
    if(room.phase==='live'&&me?.in){
      if(this.crew?.round!==room.round)this.enter(room,me)
      else this.crew.sync(room.seats)
      if(this.crew.finishTime!=null&&me.time==null&&performance.now()-(this.told??0)>1500)this.report()
    }else if(this.crew)this.outside(room)
    this.refresh(true)
  }
  travel(id){
    this.leaving=true
    this.keep()
    openMap(id)
  }
  // Take our place on the starting line.
  enter(room,me){
    const {app}=this,s=app.state,seats=room.seats.filter(v=>v?.in)
    const line=clamp(room.setup.sector*STAGE,0,LENGTH-10)
    const crew=new Crew(this.link.seat,{race:!!room.setup.race,round:room.round})
    let parked=null
    if(this.saved?.round===room.round&&this.saved.parked)try{parked=readRow(this.saved.parked)}catch{}
    this.saved=null
    this.hop=undefined
    let {d,l}=startSlot((seats.indexOf(me)+room.round-1)%seats.length,seats.length)
    d+=line
    if(parked){d=parked.d;l=clamp(parked.l,-2.85-WIDE,2.85+WIDE)}
    else if(this.link.clock>room.start+9000&&!room.setup.race){
      // Late: beside the one who is furthest along.
      const far=Math.max(line,...Object.values(this.seen??{}))
      d=clamp(far-14,line,LENGTH-60)
    }
    if(!app.menu.page)app.clearInput()
    app.menu.history=[]
    s.pair=crew
    crew.sync(room.seats)
    if(parked)crew.resume(parked)
    app.restart(clamp(d,0,LENGTH-8),'pair')
    s.l=l
    this.grid={d:s.d,l}
    app.hud.current=null
    this.locked=true
    this.seen=null
    this.worn=''
    app.audio.cue('confirm')
    if(me.time!=null){crew.finishTime=me.time;app.menu.show('crewFinish')}
    this.tickGate()
    this.keep()
  }
  outside(room){
    const {app}=this,at=app.state.d
    this.locked=false
    this.flag('')
    app.menu.history=[]
    app.restart(Math.min(at,LENGTH-300),'drive')
    app.menu.show('pause')
    app.menu.go('lobby')
    this.keep()
    this.dress()
    if(room?.phase==='lobby')app.menu.note('সবাই আবার রুমে')
  }
  flag(value){
    const el=$('duoCount')
    if(!el)return
    if(el.textContent!==value){
      el.textContent=value
      if(value)this.app.audio.cue(value==='চলো!'?'confirm':'tap')
    }
    el.hidden=!value
  }
  // On the grid with the handbrake on. The world and the others are alive,
  // but our car stays exactly on its place.
  hold(s){
    const {d,l}=this.grid
    s.tick({throttle:0,brake:0,hand:1,turn:0})
    s.d=d;s.l=l
    s.vel=s.sideVel=s.rot=s.yaw=0
    s.started=false
  }
  // Nobody moves before the start; the clock is the server's for all.
  tickGate(){
    const {app,crew}=this
    if(!crew)return
    crew.suspended=!!app.menu.page||document.hidden
    const delay=this.startDelay
    this.flag(delay>0?delay>3030?'তৈরি হও':bn(Math.ceil(delay/1000)):delay>-850?'চলো!':'')
    if(this.locked&&delay<=0){
      this.locked=false
      app.step=0
      app.last=0
      app.invalidate()
    }
    if(!app.menu.page&&this.wasPaused)crew.safe=Math.max(crew.safe,.68)
    this.wasPaused=!!app.menu.page
  }
  get elapsed(){
    const {crew}=this
    return crew?Math.max(0,crew.finishTime??this.link.clock-this.room.start)/1000:0
  }
  // The small list under the route, nearest place first.
  rows(){
    const {crew,app}=this
    if(!crew)return []
    const s=app.state
    return crew.table(s).filter(r=>!r.player).map(r=>{
      const gap=r.d-s.d,far=Math.abs(gap),imperial=app.prefs.imperial
      const length=far>(imperial?1609:900)?(far/(imperial?1609.34:1000)).toFixed(1)+(imperial?' mi':' km'):Math.round(far*(imperial?3.28084:1))+(imperial?' ft':' m')
      const text=!r.on||r.silent&&r.time==null?'নেট নেই':r.time!=null?timeStr(r.time/1000):!r.known?'…':r.finished?'পৌঁছে গেছে':r.paused?'থেমে আছে':
        far<3?'পাশে':(gap>0?'▲ ':'▼ ')+length
      return {seat:r.seat,place:crew.race?r.place:0,name:r.name,colour:seatColours[r.seat],text}
    })
  }
  finish(){
    const {crew}=this
    if(!crew)return
    crew.finishTime??=Math.max(1,Math.round(this.link.clock-this.room.start))
    this.report()
    this.app.menu.show('crewFinish')
  }
  report(){
    this.told=performance.now()
    this.link.say({t:'done',round:this.room.round,time:this.crew.finishTime})
  }
  ended(reason){
    const {app}=this,on=!!this.crew,at=app.state?.d??0
    this.link=null
    this.locked=false
    this.forget()
    this.notice=reasons[reason]||''
    if(!app.ready)return
    this.flag('')
    if(on){
      app.menu.history=[]
      app.restart(Math.min(at,LENGTH-300),'drive')
      app.menu.show('pause')
    }
    if(this.notice)app.menu.note(this.notice,4200)
    this.refresh(true)
  }
  leave(){
    this.link?.leave()
    this.ended()
    this.notice=''
    this.refresh(true)
  }
  refresh(force=false){
    const {menu}=this.app
    if(!menu)return
    if(menu.page==='lobby'){
      // From the door into the room: start again at its main button.
      if(this.shown!==!!this.room){this.shown=!!this.room;menu.index=-1}
      // Do not pull the page away from somebody who is typing.
      if(!force&&/^input$/i.test(document.activeElement?.tagName||''))return
      menu.build()
    }else if(menu.page==='crewFinish'&&force)menu.build()
    else if(menu.page==='pause'&&force)menu.build()
  }
  get canRegroup(){
    const {crew,app}=this
    return !!crew&&!crew.race&&!app.state.finished&&crew.peers.some(t=>t.active&&!t.wrecked&&!t.finished&&Math.abs(t.d-app.state.d)>40)
  }
  regroup(){
    const {crew,app}=this,s=app.state
    if(!this.canRegroup)return
    const near=crew.peers.filter(t=>t.active&&!t.wrecked&&!t.finished).sort((a,b)=>b.d-a.d)[0]
    const d=clamp(near.d-13,0,LENGTH-60)
    const lanes=WIDE?[0,-3.2,3.2,-6.4,6.4]:[-1.73,1.73]
    const l=lanes.find(v=>crew.peers.every(t=>!t.active||Math.abs(t.d-d)>9||Math.abs(t.l-v)>2.6)&&Math.abs(near.l-v)>1)??lanes[0]
    app.restart(d,'pair')
    s.l=l
    crew.resetCar()
    this.locked=false
    app.hud.current=null
    app.hud.toast('আবার একসাথে',1.8)
  }
  set(change){
    if(!this.lead||this.room.phase!=='lobby')return
    this.link.say({t:'set',setup:change})
  }
  async act(name,step=1){
    const {app,link,room}=this
    if(name==='create'||name==='join'){
      this.name=($('crewName')?.value??this.name).trim()
      remember('localStorage',nameStore,this.name||null)
      if(name==='create')return this.connect('create',newCode())
      const code=readCode($('crewCode')?.value??this.code)
      if(!code){this.notice='হোস্টের কাছ থেকে ৬ সংখ্যার কোডটা নিয়ে লেখো।';this.refresh(true);$('crewCode')?.focus();return}
      this.code=code
      return this.connect('join',code)
    }
    if(!link||!room)return
    if(name==='leave'){this.leave();return}
    if(name==='regroup'){this.regroup();return}
    if(name==='copy'){
      try{await navigator.clipboard.writeText(this.invitation);app.menu.note('লিংক কপি হয়েছে')}
      catch{this.showUrl=true;this.refresh(true);$('inviteUrl')?.select()}
      return
    }
    if(name==='share'){
      try{await navigator.share({title:'Rafsan Rider',text:'আমার সাথে চালাও। রুমের কোড '+room.code,url:this.invitation})}
      catch(e){if(e.name!=='AbortError')return this.act('copy')}
      return
    }
    if(name==='go'){link.say({t:'go'});return}
    if(name==='end'){link.say({t:'end'});return}
    if(name==='enter'){link.say({t:'enter'});return}
    if(name==='out'){link.say({t:'out'});return}
    if(name==='lead'){link.say({t:'lead'});return}
    if(name.startsWith('kick'))return void link.say({t:'kick',seat:Number(name.slice(4))})
    const {setup}=room,turn=(v,n)=>(v+step+n)%n
    if(name==='race')this.set({race:setup.race?0:1})
    if(name==='sector')this.set({sector:turn(setup.sector,sections.length)})
    if(name==='sky')this.set({sky:turn(setup.sky,3)})
    if(name==='weather')this.set({weather:turn(setup.weather,4)})
  }
  chooseMap(id){
    if(!this.lead){this.app.menu.note('ম্যাপ হোস্ট ঠিক করবে');return}
    if(this.room.phase!=='lobby')return
    this.set({map:id,sector:0})
  }
  // Can everybody start?
  get waitingFor(){return this.room.seats.filter(s=>s&&(!s.on||s.map!==this.setup.map))}
  riders(){
    const {room}=this
    return '<ol class="riders">'+room.seats.map((s,i)=>{
      if(!s)return '<li class="empty"><i style="--c:'+seatColours[i]+'">'+bn(i+1)+'</i><span>খালি</span></li>'
      const own=i===this.link.seat,car=lineup[s.car.id]
      const state=!s.on?'নেট নেই':s.map!==room.setup.map?'ম্যাপ লোড হচ্ছে…':room.phase==='live'?s.in?'রাস্তায়':'রুমে':'তৈরি'
      return '<li'+(own?' class="own"':'')+'><i style="--c:'+seatColours[i]+'">'+bn(i+1)+'</i>'+(car?'<img alt="" src="'+asset('./cards/'+s.car.id+'.webp')+'">':'')+
        '<span><b>'+esc(s.name)+(own?' <em>তুমি</em>':'')+(i===room.host?' <em class="host">হোস্ট</em>':'')+'</b><small>'+(car?.name??'')+' · '+state+'</small></span>'+
        (this.lead&&!own?'<button class="item kick" data-action="crew-kick'+i+'" aria-label="Remove '+esc(s.name)+'" title="সরিয়ে দাও">'+icon('close',15)+'</button>':'')+'</li>'
    }).join('')+'</ol>'
  }
  road(adjust){
    const {setup}=this.room,map=maps.find(m=>m.id===setup.map)??currentMap
    const place=map===currentMap?sections[setup.sector]?.name:'ধাপ '+bn(setup.sector+1)
    const rows=[['race','ধরন',setup.race?'রেস':'একসাথে ঘোরা','chequers'],['sector','শুরু',place,'pin'],['sky','আকাশ',skies[setup.sky],'sun'],['weather','আবহাওয়া',weathers[setup.weather],'road']]
    const picture='<img class="roadPic" alt="" src="'+asset('./cards/map-'+map.id+'.webp')+'">'
    if(!this.lead||this.room.phase!=='lobby')
      return '<div class="roadSet">'+picture+[[,'ম্যাপ',map.bn,'pin'],...rows].map(([,a,b,art])=>'<div class="row">'+icon(art)+'<span>'+a+'</span><span class="end">'+b+'</span></div>').join('')+'</div>'
    return '<div class="roadSet">'+picture+'<button class="item row" data-action="maps">'+icon('pin')+'<span>ম্যাপ</span><span class="end">'+map.bn+icon('arrow',14)+'</span></button>'+
      rows.map(([key,a,b,art])=>adjust('crew-'+key,a,b,art)).join('')+'</div>'
  }
  markup(adjust){
    const {link,room}=this
    const said=this.notice?'<p class="driveMessage" role="status">'+this.notice+'</p>':''
    if(!this.online)return '<p class="detail">বন্ধুদের সাথে চালাতে গেমের অনলাইন ঠিকানা খোলো।</p>'
    if(this.busy||link&&!room)return said+'<p class="detail" role="status">রুমে যাচ্ছি…</p>'
    if(!room)return said+'<div class="lobbyDoor"><section><h2>রুম বানাও</h2>'+
      '<label class="field"><span>তোমার নাম</span><input id="crewName" maxlength="16" autocomplete="nickname" spellcheck="false" placeholder="যেমন: Rafsan" value="'+esc(this.name)+'"></label>'+
      button('create','রুম খোলো · Create room','duo','go')+
      '<p class="detail">তুমি হোস্ট। কোড বা QR দেখে সর্বোচ্চ ৪ জন বন্ধু ঢুকবে, মোট ৫ জন।</p></section>'+
      '<section><h2>বন্ধুর রুমে ঢোকো</h2><label class="field"><span>৬ সংখ্যার কোড</span><input id="crewCode" inputmode="numeric" autocomplete="off" maxlength="120" enterkeyhint="go" placeholder="000 000" value="'+(this.code?showCode(this.code):'')+'"></label>'+
      button('join','ঢোকো · Join','duoKey','go')+
      '<p class="detail">একই Wi-Fi, একজনের হটস্পট বা যার যার মোবাইল ডেটা, সবভাবেই চলে। সবার ফোনে ইন্টারনেট চালু থাকতে হবে।</p></section></div>'
    const live=room.phase==='live',me=this.me,wait=this.waitingFor
    const host=room.seats[room.host],hostless=!this.lead&&host&&!host.on
    const start=live?me?.in?'':room.setup.race?'<p class="detail">একটা রেস চলছে। শেষ হলে পরেরটায় তুমিও থাকবে।</p>':button('enter','রাস্তায় নামো · Join the drive','resume','go')
      :this.lead?button('go',(room.setup.race?'রেস শুরু':'চলা শুরু')+(wait.length?' · '+bn(wait.length)+' জন এখনো আসছে':' · '+bn(this.count)+' জন'),'chequers','go')
      :'<p class="detail" role="status">'+esc(host?.name??'হোস্ট')+' শুরু করলেই সবার রাস্তা একসাথে খুলবে।</p>'
    return said+'<div class="lobbyRoom"><section class="invite"><div class="scanBox">'+scanCode(this.invitation)+'</div><div><span class="fieldName">রুমের কোড</span><strong class="roomCode">'+showCode(room.code)+'</strong>'+
      '<div class="line pairs" data-line><button class="item chip" data-action="crew-copy">'+icon('duoCopy',16)+'<span>লিংক কপি</span></button>'+
      (navigator.share?'<button class="item chip" data-action="crew-share">'+icon('duoShare',16)+'<span>পাঠাও</span></button>':'')+'</div>'+
      (this.showUrl?'<input id="inviteUrl" readonly aria-label="Invitation link" value="'+esc(this.invitation)+'">':'')+'</div></section>'+
      this.riders()+this.road(adjust)+
      '<footer>'+(link.ws?'':'<p class="driveMessage" role="status">সংযোগ ফিরিয়ে আনছি…</p>')+start+(hostless?button('lead','হোস্ট নেই · আমি হোস্ট হই','flag'):'')+
      '<div class="line" data-line>'+(live&&me?.in?'':'<button class="item chip" data-action="garage">'+icon('car',17)+'<span>গাড়ি বদলাও</span></button>')+
      (live&&this.lead?'<button class="item chip" data-action="crew-end">'+icon('duo',17)+'<span>সবাইকে রুমে ডাকো</span></button>':'')+
      '<button class="item chip" data-action="crew-leave">'+icon('close',17)+'<span>রুম ছাড়ো</span></button></div></footer></div>'
  }
  // The result page keeps filling while the others are still on the road.
  results(){
    const {crew,app,room}=this,s=app.state
    if(!crew)return ''
    const rows=crew.table(s),first=rows[0]
    const table='<table class="lapChart places"><tbody>'+rows.map(r=>{
      const seat=room.seats[r.seat],id=r.carId??seat?.car.id,tint=r.player?app.prefs.paints[s.carId]:r.tint??readPaint(seat?.car.tint??0)
      const gap=r.time==null?!r.on?'নেট নেই':((LENGTH-r.d)/1000).toFixed(1)+' km বাকি':r===first||first.time==null?timeStr(r.time/1000):'+'+((r.time-first.time)/1000).toFixed(2)+' s'
      return '<tr'+(r.player?' class="playerRow"':'')+'><td>'+(crew.race||r.time!=null?r.place:'')+'</td><th scope="row"><i class="dot" style="--c:'+seatColours[r.seat]+'"></i>'+esc(r.player?this.me?.name??'':r.name)+'</th><td><i style="--paint:'+hexOf(tint)+'"></i>'+(lineup[id]?.name??'')+'</td><td>'+gap+'</td></tr>'
    }).join('')+'</tbody></table>'
    const mine=rows.find(r=>r.player),places=['১ম','২য়','৩য়','৪র্থ','৫ম']
    const head=crew.finishTime==null?bn(rows.length)+' জন রাস্তায়':crew.race?places[mine.place-1]+(mine.place===1?' · জিতে গেছ!':' হয়েছ'):'পৌঁছে গেছ'
    return '<h2>'+head+(crew.finishTime==null?'':' <small>'+timeStr(crew.finishTime/1000)+'</small>')+'</h2><div id="crewTable">'+table+'</div>'+
      (this.lead?button('go',crew.race?'আবার রেস · Race again':'আবার শুরু · Start again','restart','go')+button('end','রুমে ফেরো · Back to the room','duo'):
        '<p class="detail">হোস্ট আবার শুরু করলে তোমারটাও নিজে থেকে শুরু হবে।</p>')+
      button('leave','রুম ছাড়ো · Leave','close')
  }
  // Once a second the open result page is brought up to date.
  tick(now){
    if(this.app.menu.page!=='crewFinish'||now<(this.nextTable??0))return
    this.nextTable=now+1000
    const box=$('crewTable')
    if(!box)return
    const t=document.createElement('template')
    t.innerHTML=this.results()
    const next=t.content.querySelector('#crewTable')
    if(next&&next.innerHTML!==box.innerHTML)box.innerHTML=next.innerHTML
  }
  bind(){
    const name=$('crewName'),code=$('crewCode')
    name?.addEventListener('input',()=>{this.name=name.value})
    code?.addEventListener('input',()=>{
      this.code=readCode(code.value)
      if(this.code)code.value=showCode(this.code)
    })
    for(const [el,action] of [[name,'create'],[code,'join']])el?.addEventListener('keydown',e=>{
      if(e.key==='Escape'){e.preventDefault();el.blur()}
      if(e.key==='Enter'){e.preventDefault();if(action==='create'&&readCode(code?.value))return this.act('join');this.act(action)}
    })
  }
}

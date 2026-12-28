import {groups,preferenceRows,touchLabels,adjustVolume,lockReason,visibleGroups} from './settings.js'
import {qualityNames,ULTRA} from './fidelity.js'
import {shotSizes} from './shot.js'
import {difficultyNames,raceLevels} from './race.js'
import {raceTable,raceResult} from './classification.js'
import {icon,brand} from './icons.js'
import {asset} from './asset.js'
import {apertures,focusLabels,cabinFocus} from './lens.js'
import {interiorFirst,limitView,photoCount,photoLabels,photoView} from './photo-views.js'
import {OrbitGesture} from './orbit.js'
import {lookouts} from './lookouts.js'
import {sections,LENGTH,STAGE,bridges,tunnels,altitude,clamp,timeStr,finishName} from './route.js'
import {lineup,colours,hexOf,isHex} from './motor.js'
import {designOptions,designFor,raceNumbers} from './livery.js'
import {weatherNames} from './climate.js'
import {tracks} from './audio.js'
import {cars,bikes,garage,isBike,kitOf,nextVehicle} from './stable.js'
import {slotsFor,modsFor,ratings} from './workshop.js'
import {at,boxOf,coarse,goWide} from './turn.js'
import {bindKey,keyActions,keyLabel,keyOf} from './keys.js'
import {currentMap,maps} from './maps.js'

const $=id=>document.getElementById(id)
const two=(a,b)=>'<b>'+a+'</b><small>'+b+'</small>'
const tile=(id,pic,a,b,extra='')=>'<button class="item tile '+extra+'" data-action="'+id+'">'+icon(pic,30)+'<span>'+two(a,b)+'</span></button>'
const chip=(id,pic,label,value='')=>'<button class="item chip" data-action="'+id+'">'+icon(pic,17)+'<span>'+label+'</span>'+(value?'<em>'+value+'</em>':'')+'</button>'
const line=(html,extra='',tag='div')=>'<'+tag+' class="line '+extra+'" data-line>'+html+'</'+tag+'>'
const row=(id,label,pic,right='',extra='')=>'<button class="item row '+extra+'" data-action="'+id+'">'+(pic?.startsWith('#')?'<span class="ordinal">'+pic.slice(1)+'</span>':pic?icon(pic):'')+'<span>'+label+'</span>'+(right?'<span class="end">'+right+'</span>':'')+'</button>'
const go=(id,label,pic)=>row(id,label,pic,'','go')
const adjust=(id,label,right,pic)=>row(id,label,pic,icon('left',14)+'<b>'+right+'</b>'+icon('arrow',14)).replace('<button ','<button data-adjust ')
const stats=list=>'<div class="dataRows">'+list.map(([label,val])=>'<div><span>'+label+'</span><b>'+val+'</b></div>').join('')+'</div>'
const bars=(now,stock)=>'<div class="bars">'+now.map(([label,v],i)=>'<div><span>'+label+'</span><i style="--v:'+v.toFixed(3)+';--s:'+(stock?stock[i][1]:v).toFixed(3)+'"></i></div>').join('')+'</div>'
const picture=id=>'<img alt="" loading="lazy" decoding="async" src="'+asset('./cards/'+id+'.webp')+'">'
const labels={
  ...touchLabels,
  layout:['Full','Minimal'],difficulty:difficultyNames,
  quality:qualityNames,lite:['নিজে থেকে','চালু','বন্ধ'],frameLimit:['60 FPS','30 FPS','Display'],
  sky:['Journey','Afternoon','Sunset'],weather:weatherNames,
  camera:['Chase','Wide','Hood','Bumper','Cockpit'],
  track:tracks,assist:['Tour','Sport'],gearbox:['Automatic','Paddles'],rival:['Auto','Pace car','Off']
}
const levelNames=['সহজ','মাঝারি','কঠিন','প্রো']
const levelNotes=[['সেডান গাড়ি, ধীরে চলে','স্পোর্টস কার, মাপা ব্রেক','সুপারকার, জোরে চলে','হাইপারকার, শেষ মুহূর্তে ব্রেক'],['ধীরেসুস্থে চলে','মাঝারি গতি','জোরে চলে, দেরিতে ব্রেক','সবচেয়ে দ্রুত চালকেরা']]
const medalNames=['','১ম','২য়','৩য়']
const trims=[['livery','রঙের ধরন','Livery'],['finish','ফিনিশ','Finish'],['rims','রিমের রং','Rim colour']]
const titles={
  garage:['গ্যারেজ','Garage'],workshop:['মডিফাই','Modify'],race:['রেস','Road race'],maps:['ম্যাপ','Choose a map'],
  lobby:['বন্ধুদের সাথে','Drive together'],settings:['সেটিংস','Settings'],controls:['কন্ট্রোল','Controls'],
  route:['কোথা থেকে শুরু','Where to start'],lookouts:['দেখার জায়গা','Scenic starts'],viewpoint:['দেখার জায়গা','Scenic start'],travel:['এখান থেকে শুরু','Start here'],
  bookmark:['আগের জায়গা থেকে','Continue saved drive'],standings:['কে কোথায়','Standings'],splits:['ধাপে ধাপে সময়','Sector times'],
  trial:['টাইম ট্রায়াল','Time trial'],endTrial:['ট্রায়াল ছাড়বে?','Leave trial'],endRace:['রেস ছাড়বে?','Leave race'],restart:['আবার শুরু?','Restart'],
  finish:['পৌঁছে গেছ','Finish'],crewFinish:['ফলাফল','Results'],exitPair:['রুম ছাড়বে?','Leave the room']
}
// Where the live camera stands for each kind of page.
const views={
  pause:{azimuth:.66,pitch:.115,radius:6.35,height:.7,fov:39,shift:0,raise:.055,garage:true},
  shelf:{azimuth:2.42,pitch:.15,radius:6.9,height:.66,fov:37.5,shift:-.15,raise:.085,garage:true},
  board:{azimuth:.137,pitch:.246,radius:5.89,height:.966,fov:43,shift:-.19},
  finish:{azimuth:-.412,pitch:.176,radius:5.72,height:1.04,fov:46,shift:-.186,finish:true}
}
const shelves=new Set(['garage','workshop','race','maps'])
const showroom=page=>page==='pause'||shelves.has(page)

function drawRoute(s,imperial,bookmark){
  const c=$('routeMap').getContext('2d')
  const W=932,H=224
  c.clearRect(0,0,W,H)
  const points=[],step=LENGTH/480
  let low=Infinity,high=-Infinity
  for(let i=0;i<=480;i++){const y=altitude(i*step);low=Math.min(low,y);high=Math.max(high,y)}
  const tall=Math.min(.343,118/Math.max(1,high-low))
  for(let i=0;i<=480;i++)points.push([23+i/480*(W-46),158-tall*(altitude(i*step)-Math.max(0,low))])
  c.save()
  c.lineWidth=1.5
  c.strokeStyle='#ffffff30'
  for(let i=0;i<5;i++){
    c.beginPath();c.moveTo(0,40*i+26);c.lineTo(W,40*i+26);c.stroke()
  }
  c.beginPath()
  c.moveTo(23,182)
  points.forEach(([x,y])=>c.lineTo(x,y))
  c.lineTo(W-23,182);c.closePath()
  const g=c.createLinearGradient(0,31,0,H)
  g.addColorStop(0,'#ffd21f5c');g.addColorStop(1,'#ffd21f05');c.fillStyle=g;c.fill()
  // Bars beneath the longitudinal elevation profile share the portal
  // and abutment stations of the actual road meshes.
  for(const [list,tint] of [[bridges,'#9fdcf0'],[tunnels,'#dadfdaa0']]){
    c.fillStyle=tint
    for(const [a,b] of list)c.fillRect(23+a*(W-46)/LENGTH,171,(b-a)*(W-46)/LENGTH,6)
  }
  c.lineJoin='round'
  c.lineWidth=5.1
  const p=Math.round(480*s.d/LENGTH)
  for(const [color,arr] of [['#fff',points],['#ffd21f',points.slice(0,p+1)]]){
    c.strokeStyle=color;c.beginPath();arr.forEach(([x,y])=>c.lineTo(x,y));c.stroke()
  }
  const legs=Math.round(LENGTH/STAGE)
  for(let j=0;j<=legs;j++){
    const [x,y]=points[Math.round(j*480/legs)]
    c.fillStyle=j*STAGE<=s.d?'#ffd21f':'#fff';c.beginPath();c.arc(x,y,7,0,Math.PI*2);c.fill()
    const km=j*STAGE/1000*(imperial?.621371:1)
    c.font='21px Bahnschrift,Arial';c.textAlign='center';c.fillText(j===0||Number.isInteger(km)?String(km):km.toFixed(1),x,214)
  }
  if(bookmark){
    const [x,y]=points[Math.round(480*bookmark/LENGTH)]
    c.strokeStyle='#81f3e7';c.lineWidth=4
    c.beginPath();c.moveTo(x,y-12);c.lineTo(x+12,y);c.lineTo(x,y+12);c.lineTo(x-12,y);c.closePath();c.stroke()
  }
  const [x,y]=points[p]
  c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.arc(x,y,12,0,Math.PI*2);c.stroke()
  c.fillStyle='#ffd21f';c.beginPath();c.arc(x,y,5,0,Math.PI*2);c.fill()
  c.restore()
}
export class Menu {
  constructor(app){
    this.app=app
    this.root=$('overlay')
    this.index=0;this.page='';this.history=[];this.group=0;this.slot='paint';this.capture=null
    // Photos: 8K on a computer, 4K to begin with on a phone.
    this.shot=coarse()?1:0
    this.root.addEventListener('input',e=>{
      if(e.target.type==='color')this.act('hex-'+e.target.value.slice(1))
      else adjustVolume(this,e.target,false)
    })
    this.root.addEventListener('change',e=>adjustVolume(this,e.target,true))
    this.root.addEventListener('focusin',e=>{
      const item=e.target.closest('.item')
      if(item&&this.items?.includes(item))this.highlight(this.items.indexOf(item),false,false)
    })
    this.root.addEventListener('pointerover',e=>{
      const b=e.target.closest('.item')
      if(b&&e.pointerType!=='touch'&&this.items?.includes(b))this.highlight(this.items.indexOf(b),false,false)
    })
    this.root.addEventListener('click',e=>{
      const button=e.target.closest('button[data-action]')
      if(this.moved){this.moved=false;return}
      if(button&&!button.disabled&&button.getAttribute('aria-disabled')!=='true'){
        const {action}=button.dataset
        const end=button.querySelector('.end')
        const less=end?.firstElementChild?.contains(e.target)
        if(this.items?.includes(button))this.index=this.items.indexOf(button)
        this.act(action,less?-1:1)
        button.blur()
      }
    })
    this.gesture=new OrbitGesture()
    const canDrag=()=>(this.page==='photo'||showroom(this.page))&&!this.app.saving
    this.root.addEventListener('pointerdown',e=>{
      this.moved=false
      if(!canDrag()||e.target.closest('button,label,input,.sheet,.dock,.hints'))return
      const {x,y}=at(e)
      if(!this.gesture.start(e.pointerId,x,y))return
      this.root.setPointerCapture(e.pointerId)
      this.root.classList.add('dragging')
    })
    this.root.addEventListener('pointermove',e=>{
      const {x,y}=at(e)
      if(canDrag()&&this.gesture.move(this.orbit,e.pointerId,x,y))this.app.invalidate()
    })
    const release=e=>{
      if(this.gesture.end(e.pointerId))this.root.classList.remove('dragging')
    }
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])this.root.addEventListener(ev,release)
    this.root.addEventListener('wheel',e=>{
      const strip=e.target.closest('.line')
      if(strip&&strip.scrollWidth>strip.clientWidth+4&&!e.deltaX){strip.scrollLeft+=e.deltaY;e.preventDefault();return}
      if(!canDrag()||e.target.closest('.sheet,.dock,.hints'))return
      e.preventDefault()
      this.zoom(e.deltaY*.034)
    },{passive:false})
  }
  zoom(step){
    if(this.app.saving)return
    this.orbit.fov=clamp(this.orbit.fov+step,18,72)
    this.app.invalidate()
  }
  // A line at the foot of the menu for a second or two.
  note(text,ms=2300){
    this.noted=text
    const el=this.root.querySelector('.menuNote')
    if(el){el.textContent=text;el.classList.add('in')}
    clearTimeout(this.noteTimer)
    this.noteTimer=setTimeout(()=>{this.noted='';this.root.querySelector('.menuNote')?.classList.remove('in')},ms)
  }
  show(page,select){
    this.app.clearInput()
    this.app.audio.paused(true)
    this.gesture.clear()
    this.capture=null
    const from=this.page
    this.page=page
    this.root.hidden=false
    $('hud').hidden=true
    this.root.className=page+(showroom(page)?' showroom':page==='photo'?'':' reading')
    if(page==='photo'){
      const riding=isBike(this.app.state.carId)
      if(!riding)this.app.cabin?.()
      this.photoIndex=this.app.prefs.camera===4&&!riding&&this.app.game?.cockpit?.ready!==false?interiorFirst:0
      this.orbit=photoView(this.photoIndex,kitOf(this.app.state.carId))
    }else if(showroom(page)){
      // Keep the driver's own angle while moving between the car pages.
      const next=views[page==='pause'?'pause':'shelf']
      this.orbit=this.orbit?.garage&&shelves.has(from)&&shelves.has(page)?{...next,azimuth:this.orbit.azimuth,pitch:this.orbit.pitch}:{...next}
    }else this.orbit={...views[page==='finish'?'finish':'board']}
    this.index=select??-1
    this.build()
    this.app.invalidate()
  }
  go(page,select){
    this.history.push([this.page,this.index])
    this.show(page,select)
  }
  back(){
    if(!this.page)return
    if(this.capture){this.capture=null;this.build();return}
    if(this.history.length){
      const [p,i]=this.history.pop()
      this.show(p,i)
    }else if(this.page==='finish')this.app.restart()
    else if(this.page==='pause'||this.page==='photo')this.close()
    else this.show('pause')
  }
  close(){
    this.page=''
    this.history=[]
    this.capture=null
    this.root.hidden=true
    this.root.replaceChildren()
    this.app.clearInput()
    this.app.audio.paused(false)
    $('hud').hidden=this.app.hideHud
    this.app.invalidate()
  }
  km(metres){
    const {imperial}=this.app.prefs
    return (metres/1000*(imperial?.621371:1)).toFixed(1)+(imperial?' mi':' km')
  }
  top(){
    const {prefs:p}=this.app,hub=this.page==='pause'
    const title=titles[this.page]||['','']
    const keys=[
      hub&&!this.app.state.pair?'<button class="item key mapKey" data-action="maps">'+icon('pin',17)+'<span>'+currentMap.name+'</span></button>':'',
      '<button class="item key" data-action="set-muted" aria-label="Sound" title="Sound">'+icon(p.muted?'muted':'volume',19)+'</button>',
      '<button class="item key" data-action="set-fullscreen" aria-label="Fullscreen" title="Fullscreen">'+icon('view',19)+'</button>'
    ]
    return '<header class="topBar"><button class="backKey" data-action="back" aria-label="Back" title="Back · Esc / Alt+←">'+icon('left',26)+'</button>'+
      (hub?brand:'<h1>'+title[0]+'<small>'+title[1]+'</small></h1>')+line(keys.join(''),'topKeys')+'</header>'
  }
  specs(){
    const {state:s,prefs:p}=this.app,id=s.carId,car=s.car
    const speed=Math.round(car.speed*(p.imperial?.621371:1))+(p.imperial?' mph':' km/h')
    return '<h2>'+lineup[id].name+'</h2><p class="detail">'+car.type+' · '+car.year+'</p>'+
      stats([['Power',car.power+' hp'],['Weight',car.weight.toLocaleString('en-US')+' kg'],['Top speed',speed]])
  }
  swatches(){
    const {state:s,prefs:p}=this.app,paint=p.paints[s.carId],own=isHex(paint)
    return line(colours.map(([label,hex],i)=>'<button data-action="paint-'+i+'" aria-label="'+label+'" title="'+label+'" class="item swatch '+(i===paint?'on':'')+'" style="--color:'+hex+'"></button>').join('')+
      '<label class="swatch own '+(own?'on':'')+'" title="নিজের রং"'+(own?' style="--color:'+paint+'"':'')+'><input type="color" aria-label="Own colour" value="'+hexOf(paint)+'"></label>','swatches')
  }
  build(){
    const {state:s,prefs:p}=this.app
    const event=s.racing||s.competing
    const car=lineup[s.carId]
    const mark=this.app.journey.option(s)
    const km=m=>this.km(m)
    const locked=event&&s.started||!!s.pair
    const place=currentMap.name
    let body='',sheet=''
    if(this.page==='pause')body=this.hub(event,locked,mark)
    if(this.page==='garage'){
      const riding=isBike(s.carId)
      const shelf=riding?bikes:cars
      const tabs=bikes.length?line('<button class="item tab" data-action="shelfCars" aria-pressed="'+!riding+'">'+icon('car',20)+two('গাড়ি','Cars')+'</button><button class="item tab" data-action="shelfBikes" aria-pressed="'+riding+'">'+icon('bike',20)+two('বাইক','Bikes')+'</button>','tabs'):''
      body='<div class="dock">'+tabs+line(shelf.map(id=>'<button class="item card '+(id===s.carId?'on':'')+'" data-action="car-'+id+'">'+picture(id)+'<span>'+lineup[id].name+'<small>'+lineup[id].power+' hp</small></span></button>').join(''),'cards')+'</div>'
      sheet=this.specs()+bars(ratings(s.carId,p.mods[s.carId]))+this.swatches()+
        go('workshop','মডিফাই করো · Modify','tune')+row('resume','চালাও · Drive','resume')
    }
    if(this.page==='workshop')[body,sheet]=this.modify()
    if(this.page==='race'){
      body='<div class="dock">'+line(raceLevels.map((v,i)=>{
        const medal=p.medals[i]
        return '<button class="item card level '+(i===p.difficulty?'on':'')+'" data-action="level-'+i+'">'+(medal?'<i class="medal m'+medal+'">'+medalNames[medal]+'</i>':'')+'<b>'+levelNames[i]+'</b><small>'+v.name+'</small><p>'+levelNotes[isBike(s.carId)?1:0][i]+'</p></button>'
      }).join(''),'cards levels')+'</div>'
      sheet='<h2>'+place+' <small>'+km(LENGTH)+'</small></h2>'+raceTable(s,p)+go('raceNow',this.busy?'গাড়ি আসছে…':'রেস শুরু · Start race','chequers')+
        row('garage','গাড়ি বদলাও · Change ride','car')+row('trial','টাইম ট্রায়াল · Time trial','timer')
    }
    if(this.page==='maps'){
      body='<div class="dock">'+line(maps.map(m=>'<button class="item card map '+(m===currentMap?'on':'')+'" data-action="map-'+m.id+'"><img alt="" src="'+asset('./cards/map-'+m.id+'.webp')+'"><span>'+m.bn+'<small>'+m.name+' · '+(m.length/1000).toFixed(0)+' km</small></span></button>').join(''),'cards maps')+'</div>'
      sheet='<h2>'+currentMap.bn+' <small>'+place+'</small></h2><p class="detail">'+currentMap.note+'</p>'+
        (event||s.pair?'':go('freeNow','এখান থেকে চালাও · Drive here','resume')+row('route','কোথা থেকে শুরু · Pick a start','pin')+(lookouts.length?row('lookouts','দেখার জায়গা · Scenic starts','view'):''))+
        row('race','রেস · Road race','chequers')
    }
    if(this.page==='lobby')sheet=this.app.party.markup(adjust)
    if(this.page==='crewFinish')sheet=this.app.party.results()
    if(this.page==='exitPair')sheet='<p class="detail">তুমি বের হলে বাকিরা চালাতে থাকবে। একই কোড দিয়ে আবার ঢোকা যাবে।</p>'+go('resume','চালিয়ে যাও · Keep driving','resume')+row('crew-leave','রুম ছাড়ো · Leave the room','close')
    if(this.page==='controls')sheet=this.keyPage()
    if(this.page==='settings')sheet=preferenceRows(this.app,labels,this.group)
    if(this.page==='route'){
      sheet='<h2>'+place+' <small>'+km(LENGTH)+'</small></h2><canvas id="routeMap" width="932" height="224"></canvas>'+
       (mark?row('bookmark','আগের জায়গা · Saved drive','pin',km(mark)):'')+
       (event||!lookouts.length?'':row('lookouts','দেখার জায়গা · Scenic starts','view',icon('arrow',15)))+
       sections.map((v,i)=>row('sector-'+i,v.name,'#0'+(i+1),km(i*STAGE))).join('')+
       '<p class="detail">'+(event?'Finish or leave the event to start from a different section.':'যে জায়গা বাছবে সেখান থেকে নতুন করে চালানো শুরু হবে।')+'</p>'
    }
    if(this.page==='lookouts')sheet=lookouts.map(({d,name},i)=>row('site-'+i,name,'#'+String(i+1).padStart(2,'0'),km(d))).join('')
    if(this.page==='viewpoint'){
      const site=lookouts[this.site]
      sheet='<h2>'+site.name+' <small>'+site.section+' · '+km(site.d)+'</small></h2><p class="detail">'+site.description+'</p>'+go('siteNow','এখান থেকে চালাও · Start drive','resume')
    }
    if(this.page==='standings')
      sheet='<h2>'+(s.finished?raceResult(s):timeStr(s.timing))+' <small>'+difficultyNames[s.race.difficulty]+' · '+km(LENGTH)+'</small></h2>'+raceTable(s,p)
    if(['restart','trial','endTrial','endRace','travel','bookmark'].includes(this.page))sheet=this.confirm(mark)
    if(this.page==='splits')
      sheet='<h2>'+car.name+' <small>'+(s.competing?'Road race':s.racing?'Time trial':'Free drive')+'</small></h2>'+this.app.sectors.table(s,this.app.trial,p)
    if(this.page==='finish')sheet=this.result()
    if(this.page==='photo'){
      const seated=!!this.orbit.seat
      const title=photoLabels[this.photoIndex]+(seated?' · Drag to look around':' · Drag to orbit')
      const focus=seated?cabinFocus:focusLabels
      this.root.innerHTML='<button class="backKey" data-action="back" aria-label="Back">'+icon('left',26)+'</button><div class="tip">'+title+' &nbsp; · &nbsp; Scroll or pinch to zoom</div>'+
        '<div class="focusRing"><button data-action="aperture" aria-label="Aperture" title="Aperture (F)">'+icon('iris',18)+apertures[this.orbit.aperture]+'</button>'+
        '<button data-action="shot" aria-label="Photo size" title="Photo size (H)">'+icon('photo',17)+shotSizes[this.shot][0]+'</button>'+
        (this.orbit.aperture?'<button data-action="focus" aria-label="Focus distance" title="Focus distance (G)">'+icon('view',17)+focus[this.orbit.focus]+'</button>':'')+'</div><div class="hints">'+
        ['front','set-sky','download','back'].map((a,i)=>'<button data-action="'+a+'">'+icon(['view','sun','save','close'][i])+' '+['Camera','Light','Save photo','Exit'][i]+'</button>').join('')+'</div>'
    }else{
      const old=this.root.querySelector('.sheetBody'),keep=this.built===this.page&&old?old.scrollTop:0
      const strip=this.root.querySelector('.cards,.slots'),slide=this.built===this.page&&strip?strip.scrollLeft:0
      this.root.innerHTML=this.top()+body+(sheet?'<section class="sheet"><div class="sheetBody">'+sheet+'</div></section>':'')+
        '<p class="menuNote'+(this.noted?' in':'')+'" role="status">'+(this.noted||'')+'</p>'
      const next=this.root.querySelector('.sheetBody')
      if(next&&keep)next.scrollTop=keep
      const again=this.root.querySelector('.cards,.slots')
      if(again&&slide)again.scrollLeft=slide
      // Bring what is chosen into view: half of its neighbours show that
      // the strip goes on.
      else if(again){const on=again.querySelector('.on');if(on)again.scrollLeft=on.offsetLeft-(again.clientWidth-on.offsetWidth)/2}
    }
    if(this.page==='lobby')this.app.party.bind()
    if(this.page==='route')drawRoute(s,p.imperial,mark)
    this.items=Array.from(this.root.querySelectorAll('.item'))
    // Rows of neighbours for the arrow keys and the controller.
    this.lines=[]
    for(const item of this.items){
      const parent=item.closest('[data-line]'),last=this.lines.at(-1)
      if(parent&&last?.parent===parent)last.items.push(item)
      else this.lines.push({parent,items:[item]})
    }
    const fresh=this.built!==this.page
    this.built=this.page
    if(this.index<0||this.index>=this.items.length)this.index=this.first()
    // Keep headings visible on short screens when opening a page.
    this.highlight(this.index,false,fresh&&this.index!==this.first())
  }
  // The action a page opens on: the chosen card, else its main button.
  first(){
    const i=this.items.findIndex(b=>b.classList.contains('go')&&this.page!=='garage'||b.classList.contains('card')&&b.classList.contains('on')||b.classList.contains('slotOn'))
    if(i>=0&&this.page!=='settings')return i
    const j=this.items.findIndex(b=>!b.classList.contains('key')&&!b.classList.contains('tab'))
    return Math.max(0,j)
  }
  hub(event,locked,mark){
    const {state:s,prefs:p,party}=this.app,id=s.carId
    if(s.pair)return this.plate(true)+'<div class="dock">'+line(
      tile('resume','resume','চালিয়ে যাও','Continue','go')+
      tile('crewFinish','chequers','অবস্থান','Standings')+
      (party.canRegroup?tile('crew-regroup','duo','বন্ধুর কাছে','Regroup'):'')+
      (party.lead?tile('crew-end','duo','রুমে ফেরো','Room'):party.setup.race?'':tile('crew-out','car','গাড়ি বদলাও','Garage'))+
      tile('settings','settings','সেটিংস','Settings')+tile('photo','photo','ছবি','Photo')+tile('exitPair','close','বের হও','Leave'),'tiles')+'</div>'
    const driving=s.started&&!s.finished
    const chips=[
      mark?chip('bookmark','pin','আগের জায়গা',this.km(mark)):'',
      driving?chip('repairDrive','car','গাড়ি ঠিক করো'):'',
      driving&&!event?chip('pilotDrive','road',s.autopilot?'নিজে চলা বন্ধ':'নিজে চলুক'):'',
      event||driving?chip('restart','restart','আবার শুরু'):'',
      s.racing?chip('endTrial','close','ট্রায়াল ছাড়ো'):s.competing?chip('endRace','close','রেস ছাড়ো'):chip('trial','timer','টাইম ট্রায়াল'),
      s.sectorTimes.length?chip('splits','flag','ধাপে ধাপে সময়'):'',
      chip('ultra','settings',p.quality===ULTRA?'আল্ট্রা গ্রাফিক্স: চালু':'আল্ট্রা গ্রাফিক্স'),
      chip('photo','photo','8K ছবি তোলো'),chip('controls','controls','কন্ট্রোল')
    ]
    return this.plate(locked)+(locked?'':line('<button class="item turnKey prev" data-action="carPrev" aria-label="Previous vehicle" title="Q">'+icon('left',30)+'</button><button class="item turnKey next" data-action="carNext" aria-label="Next vehicle" title="E">'+icon('arrow',30)+'</button>','turnKeys'))+
      '<div class="dock">'+line(chips.join(''),'chips')+line(
        tile('resume','resume',driving?'চালিয়ে যাও':'চালাও',driving?'Continue':'Drive','go')+
        (locked?'':tile('garage','car','গ্যারেজ','Garage')+tile('workshop','tune','মডিফাই','Modify'))+
        (s.competing?tile('standings','chequers','অবস্থান','Place '+s.race.place+' / '+s.race.total):event?'':tile('race','chequers','রেস','Race'))+
        tile('maps','pin','ম্যাপ','Maps')+
        (!event&&party.online?tile('lobby','duo',party.room?'রুম · '+party.count+' জন':'বন্ধু','Friends'):'')+
        tile('settings','settings','সেটিংস','Settings'),'tiles')+'</div>'
  }
  plate(locked){
    const {state:s,prefs:p}=this.app,id=s.carId
    return '<section class="plateSign"><h2>'+lineup[id].name+'</h2><p class="detail">'+s.car.type+'</p>'+
      (locked?'<p class="detail">'+this.km(s.d)+(s.started?' · '+timeStr(s.timing):'')+'</p>':bars(ratings(id,p.mods[id])))+'</section>'
  }
  slots(){
    const id=this.app.state.carId
    return [{key:'paint',bn:'রং',label:'Colour',pic:'iris'},...slotsFor(id),...(isBike(id)?[trims[1]]:trims).map(([key,bn,label])=>({key,bn,label,trim:trims.findIndex(t=>t[0]===key)}))]
  }
  modify(){
    const {state:s,prefs:p}=this.app,id=s.carId,mods=p.mods[id],order=p.designs[id]
    const slots=this.slots()
    const slot=slots.find(v=>v.key===this.slot)??slots[0]
    this.slot=slot.key
    const choice=(on,action,label)=>'<button class="item option '+(on?'on':'')+'" data-action="'+action+'">'+label+'</button>'
    const options=slot.key==='paint'?this.swatches():
      line(slot.trim!=null?designOptions[slot.trim].map((v,i)=>choice(order[slot.trim]===i,'trim-'+slot.trim+'-'+i,v+(slot.trim===0&&i===2?' Nº '+raceNumbers[kitOf(id)]:''))).join(''):
        slot.options.map((v,i)=>choice(mods[slot.key]===i,'fit-'+slot.key+'-'+i,v)).join(''),'options')
    const body='<div class="dock">'+options+line(slots.map(v=>'<button class="item slot '+(v===slot?'slotOn':'')+'" data-action="slot-'+v.key+'">'+two(v.bn,v.label)+'</button>').join(''),'slots')+'</div>'
    const sheet=this.specs()+bars(ratings(id,mods),ratings(id,modsFor()))+go('resume','চালিয়ে দেখো · Test drive','resume')+row('factory','আগের মতো করো · Restore','restart')+row('garage','অন্য গাড়ি · Change ride','car')
    return [body,sheet]
  }
  confirm(mark){
    const {state:s,prefs:p}=this.app,car=lineup[s.carId]
    const total=this.km(LENGTH)
    const message={
      restart:['Back to the start','This will restart the entire route.','আবার শুরু · Restart','restartNow'],
      trial:['One road. '+sections.length+' sectors.','Drive all '+total+' to '+finishName+' against the clock. Traffic and cruise are off. Impacts and recoveries add time. The clock starts on throttle.','ট্রায়াল শুরু · Start time trial','trialNow'],
      endRace:['Switch to free drive','End this race and continue from here in a repaired car.','রেস ছাড়ো · Leave race','endRaceNow'],
      endTrial:['Switch to free drive','End this attempt and continue driving from here.','ট্রায়াল ছাড়ো · Leave time trial','endTrialNow'],
      bookmark:[sections[Math.min(sections.length-1,Math.floor(mark/STAGE))]?.name,'Pick up at '+this.km(mark)+' in the '+car.name+'. You’ll start parked with a repaired car.','চালিয়ে যাও · Continue drive','bookmarkNow'],
      travel:[sections[this.choice||0].name,'Start a new drive here with your current car and paint.','এখান থেকে · Start drive','travelNow']
    }[this.page]
    const target=this.app.trial.target(p.rival)
    const rival=target===this.app.trial.best&&target?'Best ghost':target?(p.rival===0?'Auto':'Pace car'):'Off'
    return '<h2>'+message[0]+'</h2><p class="detail">'+message[1]+'</p>'+
      (this.page==='trial'?stats([['Personal best',p.best?timeStr(p.best):'—']]):'')+
      go(message[3],message[2],'resume')+(this.page==='trial'?adjust('set-rival','Rival',rival+(target?' · '+timeStr(target.duration):'')):'')
  }
  result(){
    const {state:s,prefs:p}=this.app
    const times=s.sectorTimes.length?row('splits','ধাপে ধাপে সময় · Sector times','flag'):''
    if(s.competing){
      const {place,total,difficulty}=s.race
      titles.finish=place===1?['জিতেছ!','Winner']:[['','','২য়','৩য়','৪র্থ','৫ম','৬ষ্ঠ'][place]+' হয়েছ',place+' of '+total]
      const higher=place<=3&&difficulty<raceLevels.length-1
      return '<h2>'+timeStr(s.timing)+' <small>'+(place>1?'+'+s.race.leaderGapTime.toFixed(3)+' s · ':'')+difficultyNames[difficulty]+'</small></h2>'+
        raceTable(s,p)+(higher?go('nextLevel','পরের লেভেল · '+difficultyNames[difficulty+1],'chequers'):'')+
        row('restartNow','আবার রেস · Race again','restart','',higher?'':'go')+times+row('freeNow','ফ্রি ড্রাইভ · Free drive','road')+row('photo','ছবি তোলো · Photo mode','photo')
    }
    titles.finish=['পৌঁছে গেছ',finishName]
    return '<h2>'+finishName+' <small>'+(s.racing?(this.app.record?'New personal best':'Time trial'):'Drive complete')+'</small></h2>'+
      stats([['Distance',this.km(LENGTH-s.entry)],['Time',timeStr(s.timing)],['Peak speed',Math.round(s.peak*(p.imperial?.621371:1))+(p.imperial?' mph':' km/h')],s.racing?['Penalties','+'+s.penalty+' s']:['Overtakes',String(s.passes)]])+
      go('restartNow',s.racing?'আবার চেষ্টা · Retry trial':'আবার চালাও · Drive again','restart')+times+(s.racing?row('freeNow','ফ্রি ড্রাইভ · Free drive','road'):row('trialNow','টাইম ট্রায়াল · Time trial','timer'))+
      row('race','রেস · Road race','chequers')+row('photo','ছবি তোলো · Photo mode','photo')+(s.racing?'':row('route','কোথা থেকে · Route map','pin'))
  }
  keyPage(){
    const p=this.app.prefs
    if(coarse()){
      const how=[['Slide the wheel left or right. Release to centre it.','চাকাটা বামে-ডানে টানো, ছেড়ে দিলে সোজা হবে।'],['','বাম বা ডান বোতাম চেপে ধরো।'],['','ফোনটা স্টিয়ারিংয়ের মতো কাত করো।']][p.steering][1]
      return '<div class="touchGuide">'+
        [['steer','স্টিয়ারিং',how],
        ['brake','প্যাডেল','লম্বা প্যাডেলে গতি, চওড়াটায় ব্রেক। থেমে গিয়েও ব্রেক ধরে রাখলে পেছনে যাবে। আঙুল নিচে নামালে চাপ কমে।'],
        ['rear','ক্যামেরা','ক্যামেরা আইকনে চাপলে ভিউ বদলায়। আয়না চেপে ধরলে পেছনে দেখা যায়।'],
        ['left','ব্যাক','ওপরের তীর বা ফোনের ব্যাক বোতাম: আগের পাতায় ফেরা, চালানোর সময় মেনু।'],
        ['restart','মেরামত','ক্ষতির সতর্কবার্তায় চাপলেই গাড়ি ঠিক হয়ে যাবে।']].map(([pic,title,desc])=>
          '<div>'+icon(pic)+'<div><b>'+title+'</b><p>'+desc+'</p></div></div>').join('')+'</div>'+
        go('settings','বোতাম সাজাও · Touch settings','tune')
    }
    return '<p class="detail">কোনো বোতাম বদলাতে সেটার ওপর ক্লিক করো, তারপর নতুন কী চাপো। তীর কী সব সময় কাজ করে।</p><div class="keyGrid">'+
      keyActions.map(({name,label,bn,keys})=>'<button class="item row keyRow '+(p.keys[name]?'own':'')+'" data-action="bind-'+name+'"><span>'+bn+'<small>'+label+'</small></span><span class="end">'+
        (this.binding===name&&this.capture?'<kbd class="wait">…</kbd>':'<kbd>'+keyLabel(keyOf(p.keys,name))+'</kbd>'+(keys[1]?'<kbd>'+keyLabel(keys[1])+'</kbd>':''))+'</span></button>').join('')+
      '</div>'+row('keysReset','আগের কী ফিরিয়ে আনো · Reset keys','restart')+
      '<p class="detail">মেনু: তীর / Enter / Esc। পেছনে: Esc, Backspace, Alt+←, Alt+E। গেমপ্যাড: বাম স্টিক, ট্রিগার, Menu।</p>'
  }
  highlight(i,notify=true,scroll=true){
    if(!this.items?.length)return
    const len=this.items.length
    i=(i+len)%len
    if(i!==this.index&&notify)this.app.audio.cue('tap')
    this.index=i
    this.items.forEach((b,k)=>b.classList.toggle('selected',k===i))
    if(this.page==='settings'){
      const key=this.items[i].dataset.action?.slice(4)
      const help=groups.flatMap(g=>g[2]).find(v=>v[0]===key)?.[3]
      const text=this.root.querySelector('.optionHelp')
      if(text&&help)text.textContent=help
    }
    if(scroll)this.items[i].scrollIntoView({block:'nearest',inline:'nearest'})
  }
  move(step){
    if(this.page==='photo'){
      if(this.app.saving)return
      this.orbit.pitch+=step*.055
      if(this.orbit.seat)limitView(this.orbit)
      else this.orbit.pitch=clamp(this.orbit.pitch,.034,1.36)
      this.app.invalidate()
      return
    }
    if(!this.items?.length)return
    const now=this.items[this.index],from=this.lines.findIndex(l=>l.items.includes(now))
    const to=this.lines[(from+step+this.lines.length)%this.lines.length]
    let next=to.items[Math.min(to.items.length-1,this.lines[from].items.indexOf(now))]
    if(to.items.length>1&&typeof now.getBoundingClientRect==='function'){
      const centre=b=>{const {left,width}=boxOf(b);return left+width/2}
      const x=centre(now)
      if(Number.isFinite(x))next=to.items.reduce((a,b)=>Math.abs(centre(b)-x)<Math.abs(centre(a)-x)-.5?b:a)
    }
    this.highlight(this.items.indexOf(next))
  }
  slide(step){
    const now=this.items?.[this.index]
    if(!now)return
    if('adjust' in now.dataset||now.classList.contains('soundLevel')||now.hasAttribute('data-adjust')){this.act(now.dataset.action,step);return}
    const list=this.lines.find(l=>l.items.includes(now)).items
    if(list.length>1)this.highlight(this.items.indexOf(list[(list.indexOf(now)+step+list.length)%list.length]))
  }
  key(code){
    if(this.page==='settings'&&(code==='KeyQ'||code==='KeyE')){
      const list=visibleGroups(),i=list.indexOf(this.group)
      this.act('tab-'+list[(i+list.length+(code==='KeyQ'?-1:1))%list.length])
      return
    }
    if(code==='Escape'||code==='Backspace'||code==='KeyP'&&this.page==='photo'){this.act('back');return}
    if(this.page==='photo'&&(code==='KeyF'||code==='KeyG')){
      this.act(code==='KeyF'?'aperture':'focus');return
    }
    if(this.page==='photo'&&code==='KeyH'){this.act('shot');return}
    if(code==='KeyC'&&(this.page==='photo'||showroom(this.page))){this.act('front');return}
    if((code==='KeyQ'||code==='KeyE')&&['pause','garage'].includes(this.page)){this.act(code==='KeyQ'?'carPrev':'carNext');return}
    if(code==='KeyW'&&this.page==='pause'){this.act('resume');return}
    if(code==='ArrowDown'||code==='KeyS')this.move(1)
    if(code==='ArrowUp'||code==='KeyW')this.move(-1)
    if(code==='ArrowLeft'||code==='KeyA')this.act('decrease')
    if(code==='ArrowRight'||code==='KeyD')this.act('increase')
    if(code==='Enter'||code==='Space')this.act(this.page==='photo'?'download':'select')
    if(this.page==='photo'&&(code==='Equal'||code==='NumpadAdd'))this.zoom(-2)
    if(this.page==='photo'&&(code==='Minus'||code==='NumpadSubtract'))this.zoom(2)
  }
  // Put another vehicle on the road and keep the page where it is.
  async swap(id){
    this.busy=true
    try{await this.app.select(id)}
    catch{this.note('Could not load this vehicle. Check the connection.')}
    finally{this.busy=false}
    const on=this.items?.[this.index]?.dataset.action
    if(!this.page)return
    this.build()
    if(!on?.startsWith('car-'))return
    const i=this.items.findIndex(b=>b.dataset.action==='car-'+id)
    if(i>=0)this.highlight(i,false)
  }
  async act(name,step=1){
    const app=this.app,p=app.prefs,s=app.state
    const event=s.racing||s.competing
    if(this.busy||this.page==='photo'&&app.saving&&name!=='back'&&name!=='resume')return
    if(this.capture&&name!=='back'){this.capture=null;this.build()}
    if(this.page==='settings'&&name.startsWith('tab-')){
      const index=Number(name.slice(4))
      if(groups[index]){
        this.group=index;this.build()
        this.highlight(this.items.findIndex(b=>b.dataset.action===name),false)
        app.audio.cue('tap')
      }
      return
    }
    if(name.startsWith('crew-')){
      app.audio.cue('tap')
      await app.party.act(name.slice(5),step)
      return
    }
    if(name==='lobby'&&(event||s.pair||!app.party.online))return
    if(s.pair&&(['set-traffic','set-sky','set-weather','set-cinematic','set-rival','garage','workshop','maps','route','race','trial','restart','restartNow','raceNow','freeNow','trialNow','carPrev','carNext'].includes(name)||/^(car|map|sector|fit)-/.test(name)))return
    if(name==='select'){
      const b=this.items?.[this.index]
      if(b&&b.getAttribute('aria-disabled')!=='true')this.act(b.dataset.action,step)
      return
    }
    if(name==='increase'||name==='decrease'){
      const way=name==='increase'?1:-1
      if(this.page==='photo'){
        this.orbit.azimuth+=way*.139;limitView(this.orbit);app.invalidate()
      }else this.slide(way)
      return
    }
    if((name==='repairDrive'||name==='pilotDrive')&&this.page==='pause'){
      this.close()
      app.action(name==='repairDrive'?'recover':'pilot')
      return
    }
    if(name==='back'||name==='resume'){
      app.audio.cue('back')
      if(name==='back')this.back()
      else{goWide();this.close()}
      return
    }
    if(name==='aperture'||name==='focus'){
      if(this.page!=='photo'||app.saving||name==='focus'&&!this.orbit.aperture)return
      const n=name==='focus'?(this.orbit.seat?cabinFocus:focusLabels).length:apertures.length
      this.orbit[name]=(this.orbit[name]+step+n)%n
      this.build();app.invalidate();app.audio.cue('tap');return
    }
    if(name==='shot'){
      if(this.page!=='photo'||app.saving)return
      this.shot=(this.shot+step+shotSizes.length)%shotSizes.length
      this.build();app.audio.cue('tap');return
    }
    // One touch between the usual picture and the finest one.
    if(name==='ultra'){
      p.quality=p.quality===ULTRA?0:ULTRA
      if(p.quality&&p.lite===1)p.lite=0
      app.applyPrefs();this.build();app.audio.cue('confirm');return
    }
    if(name==='front'){
      if(this.page==='photo'){
        if(app.saving)return
        const count=isBike(s.carId)||app.game.cockpit?.ready===false?interiorFirst:photoCount
        this.photoIndex=(this.photoIndex+1)%count
        this.orbit=photoView(this.photoIndex,kitOf(s.carId),this.orbit)
        this.build()
      }else this.orbit.azimuth=Math.cos(this.orbit.azimuth)>0?2.385:.759
      app.invalidate();return
    }
    if(name==='download'){
      app.photo();app.audio.cue('confirm');return
    }
    if(name.startsWith('set-')){
      const key=name.slice(4)
      if(lockReason(app,key))return
      if(event&&(key==='traffic'||key==='cinematic'||key==='difficulty')||s.competing&&key==='rival')return
      if(key==='fullscreen'){await app.fullscreen()}
      else if(key==='sfx'||key==='music'){
        p[key]=clamp(Math.round(100*p[key]+step*5),0,100)/100
        p.muted=false
      }else if(labels[key]){
        const n=labels[key].length
        p[key]=(p[key]+step+n)%n
        if(key==='track'){app.audio.switchTrack(p.track);p.muted=false;if(!p.music)p.music=.35}
        if(key==='steering'&&p[key]===2&&!await app.input.tilt.start())this.note('এই ফোনে কাত করে চালানো যাচ্ছে না।')
      }else if(key==='cinematic'){
        if(!event&&!app.reducedMotion.matches)p.cinematic=!p.cinematic
      }else if(key!=='traffic'||!event)p[key]=!p[key]
      app.applyPrefs()
      this.build();app.audio.cue('tap');return
    }
    if(name.startsWith('bind-')){
      const command=name.slice(5)
      this.binding=command
      this.capture=code=>{
        this.capture=null
        if(code!=='Escape'){p.keys=bindKey(p.keys,command,code);app.input.bind();app.save()}
        this.build()
      }
      this.build();app.audio.cue('tap');return
    }
    if(name==='keysReset'){p.keys={};app.input.bind();app.save();this.build();app.audio.cue('confirm');return}
    if(name.startsWith('slot-')){
      this.slot=name.slice(5);this.build()
      this.highlight(this.items.findIndex(b=>b.dataset.action===name),false)
      app.audio.cue('tap');return
    }
    if(name.startsWith('level-')){
      const level=Number(name.slice(6))
      if(!event&&raceLevels[level]){p.difficulty=level;app.applyPrefs();this.build()}
      app.audio.cue('tap');return
    }
    app.audio.cue('confirm')
    if(event&&s.started&&(/^(car|paint|hex|order|trim|fit)-/.test(name)||['factory','repaint','garage','workshop','carPrev','carNext'].includes(name)))return
    if(event&&(/^(site|sector|map)-/.test(name)||['siteNow','travelNow','bookmarkNow','lookouts'].includes(name)))return
    if(event&&s.started&&!s.finished&&['race','raceNow','trialNow','freeNow'].includes(name))return
    if(s.competing&&!s.finished&&['trial','endTrial','endTrialNow'].includes(name))return
    if(!s.competing&&['endRace','endRaceNow','standings'].includes(name))return
    if(name==='raceNow'||name==='nextLevel'){
      if(name==='nextLevel')p.difficulty=Math.min(raceLevels.length-1,s.race.difficulty+1)
      goWide()
      this.busy=true
      this.build()
      try{await app.race()}
      catch{this.busy=false;this.build();this.note('Could not load the other cars. Check the connection.')}
      this.busy=false
      return
    }
    if(name==='endRaceNow'){app.restart(s.d,'drive');return}
    if(name.startsWith('map-')){app.travel(name.slice(4));return}
    if(name==='shelfCars'||name==='shelfBikes'){
      const list=name==='shelfCars'?cars:bikes
      if(!list.includes(s.carId))await this.swap(list[0])
      return
    }
    if(name==='carPrev'||name==='carNext'){await this.swap(nextVehicle(s.carId,name==='carNext'?1:-1));return}
    if(name.startsWith('car-')){
      const id=Number(name.slice(4))
      if(garage.includes(id))await this.swap(id)
      return
    }
    if(name.startsWith('fit-')){
      const [,key,value]=name.split('-'),id=s.carId
      const slot=slotsFor(id).find(v=>v.key===key)
      if(!slot||!slot.options[value]||p.mods[id][key]===Number(value))return
      p.mods[id]={...p.mods[id],[key]:Number(value)}
      if(slot.group==='body'&&key!=='ride'){
        this.busy=true
        try{await app.refit()}catch{this.note('Could not load this part. Check the connection.')}
        finally{this.busy=false}
      }else app.setPaint()
      this.build();return
    }
    if(name==='factory'||name==='repaint'||name.startsWith('order-')||name.startsWith('trim-')){
      const id=s.carId
      if(name==='factory'){
        p.designs[id]=designFor()
        p.paints[id]=lineup[id].tint
        p.mods[id]=modsFor()
        this.busy=true
        try{await app.refit()}finally{this.busy=false}
        this.build();return
      }
      if(name==='repaint'){
        const now=isHex(p.paints[id])?0:p.paints[id]
        p.paints[id]=(now+step+colours.length)%colours.length
      }else if(name.startsWith('trim-')){
        const [,slot,value]=name.split('-').map(Number)
        if(!designOptions[slot]?.[value])return
        p.designs[id][slot]=value
      }else{
        const slot=Number(name.slice(6)),n=designOptions[slot].length
        p.designs[id][slot]=(p.designs[id][slot]+step+n)%n
      }
      app.setPaint();this.build();return
    }
    if(name.startsWith('hex-')){
      const value='#'+name.slice(4)
      if(!isHex(value))return
      p.paints[s.carId]=value
      app.setPaint()
      // Leave the page alone: the browser's own colour window is open.
      this.root.querySelectorAll('.swatch').forEach(b=>b.classList.toggle('on',b.classList.contains('own')))
      this.root.querySelector('.swatch.own')?.style.setProperty('--color',value)
      return
    }
    if(name.startsWith('paint-')){
      const i=Number(name.slice(6))
      if(!colours[i])return
      p.paints[s.carId]=i
      app.setPaint();this.build();return
    }
    if(name.startsWith('site-')){
      const i=Number(name.slice(5))
      if(Number.isInteger(i)&&lookouts[i]){this.site=i;this.go('viewpoint')}
      return
    }
    if(name==='siteNow'){
      const site=lookouts[this.site]
      if(site&&this.page==='viewpoint')app.restart(site.d,'drive')
      return
    }
    if(name.startsWith('sector-')){
      this.choice=Number(name.slice(7));this.go('travel');return
    }
    if(name==='trialNow'){app.restart(0,'trial');return}
    if(name==='freeNow'){goWide();app.restart(0,'drive');return}
    if(name==='endTrialNow'){s.mode='drive';app.trial.start(s);s.valid=false;s.penalty=0;app.applyPrefs();this.close();return}
    if(name==='restartNow'){app.restart();return}
    if(name==='bookmarkNow'){
      const d=app.journey.option(s)
      if(d)app.restart(d,'drive')
      else this.back()
      return
    }
    if(name==='travelNow'){app.restart(this.choice*STAGE,'drive');return}
    if(name==='trial'&&s.racing)this.go('endTrial')
    else if(name===this.page)return
    else if(this.history.at(-1)?.[0]===name)this.back() // two pages that point at each other
    else this.go(name)
  }
}

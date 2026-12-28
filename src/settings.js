import {icon} from './icons.js'
import {clamp} from './route.js'

export const touchLabels={
  steering:['Slider','Buttons','Tilt phone'],
  sensitivity:['Calm','Standard','Quick'],
  reach:['Short','Standard','Long'],
  controlSize:['Small','Medium','Large'],
  contrast:['Subtle','Standard','Strong']
}
// key, title, Bengali title, what it does. "touch" and "keys" rows are only
// listed on the devices that have them.
export const groups=[
  ['কন্ট্রোল','Controls',[
    ['steering','Steering','স্টিয়ারিং','চাকা টেনে, বোতাম চেপে, নাকি ফোন কাত করে চালাবে।','touch'],
    ['sensitivity','Sensitivity','কতটা সাড়া দেবে','শান্ত রাখলে গাড়ি আস্তে ঘোরে, দ্রুত রাখলে একটু ছোঁয়াতেই ঘোরে।'],
    ['reach','Steering travel','কতটা ঘোরাতে হবে','ছোট রাখলে অল্প টানেই পুরো স্টিয়ারিং ঘুরে যায়।','touch'],
    ['autogas','Automatic throttle','নিজে নিজে গতি','গতি নিজে থেকেই বাড়বে, তোমার কাজ শুধু স্টিয়ারিং আর ব্রেক।','touch'],
    ['leftPedals','Pedal side','প্যাডেল কোন পাশে','বাঁহাতি হলে প্যাডেল বাম পাশে নিয়ে যাও।','touch'],
    ['controlSize','Button size','বোতামের মাপ','আঙুলের মাপমতো বোতাম বড় বা ছোট করো।','touch'],
    ['contrast','Button visibility','বোতাম কতটা দেখা যাবে','রাস্তার ওপর বোতাম কতটা স্পষ্ট হবে।','touch'],
    ['assist','Handling','হ্যান্ডলিং','Tour গাড়িকে লাইনে রাখতে সাহায্য করে। Sport দিলে পেছনের চাকা বেশি স্লাইড করে।'],
    ['gearbox','Transmission','গিয়ার','নিজে গিয়ার বদলাও, নাকি গাড়ি নিজেই বদলাক।'],
    ['vibration','Controller vibration','গেমপ্যাডের কাঁপুনি','ধাক্কা আর স্টিয়ারিংয়ের চাপ গেমপ্যাডে টের পাবে।'],
    ['keys','Keyboard keys','কীবোর্ডের বোতাম','কোন কী দিয়ে কী হবে, নিজের মতো বদলে নাও।','keys']
  ]],
  ['গ্রাফিক্স','Graphics',[
    ['quality','Graphics','গ্রাফিক্স','ফোন বা পিসি ধীর হলে Low, ভালো হলে High বা Ultra। শুরুর পাতায় এক চাপেও আল্ট্রা চালু হয়।'],
    ['lite','Light mode','হালকা মোড','পুরনো বা কম দামি ফোনের জন্য। দূরের গাছ আর বাড়ি কমে, গেম মসৃণ চলে।'],
    ['dynamic','Adaptive resolution','চলার সময় মসৃণ রাখা','চালানোর সময় ছবি যেন না আটকায়, সেজন্য রেজল্যুশন নিজে থেকে কমে-বাড়ে।'],
    ['frameLimit','Frame limit','ফ্রেম সীমা','৩০ দিলে ব্যাটারি কম খরচ হয়। Display মানে স্ক্রিন যতটা পারে।'],
    ['motion','Motion blur','গতির ঝাপসা ভাব','জোরে চললে রাস্তা আর দৃশ্য একটু ঝাপসা হয়।'],
    ['fps','Show FPS','FPS দেখাও','কোনায় ফ্রেম রেট দেখাবে।'],
    ['fullscreen','Fullscreen','পুরো পর্দা','পুরো পর্দা জুড়ে খেলো।']
  ]],
  ['দৃশ্য','View',[
    ['camera','Camera','ক্যামেরা','কোথা থেকে দেখবে। চালাতে চালাতে C চাপলেও বদলায়।'],
    ['weather','Weather','আবহাওয়া','বৃষ্টি হলে রাস্তা পিছলা হয়, দূরের দৃশ্য ঝাপসা হয়।'],
    ['sky','Lighting','আলো','Journey দিলে চলতে চলতে সূর্যের আলো বদলায়।'],
    ['imperial','Speed & distance','গতি ও দূরত্ব','কিলোমিটার, নাকি মাইল।'],
    ['layout','Instruments','মিটার','Minimal দিলে ম্যাপ আর ট্যাকোমিটার থাকে না।'],
    ['hands','Driver gloves','চালকের হাত','গাড়ির ভেতরের ক্যামেরায় হাত দেখা যাবে।'],
    ['cinematic','Crash camera','ধাক্কার ক্যামেরা','বড় ধাক্কা লাগলে মুহূর্তটা ধীরে দেখায়।']
  ]],
  ['রাস্তা','Road',[
    ['traffic','Road traffic','রাস্তার গাড়ি','ফ্রি ড্রাইভে সামনে-পেছনে অন্য গাড়ি চলবে।'],
    ['rival','Time trial rival','টাইম ট্রায়ালের সঙ্গী','নিজের সেরা দৌড় বা একটা নির্দিষ্ট গাড়ির সাথে পাল্লা।'],
  ]],
  ['শব্দ','Sound',[
    ['muted','Sound','শব্দ','সব শব্দ বন্ধ বা চালু।'],
    ['sfx','Engine & road','ইঞ্জিন আর রাস্তা','ইঞ্জিন, অন্য গাড়ি, বৃষ্টি আর ধাক্কার শব্দ।'],
    ['music','Music','গান','গাড়ির ভেতরের গান।'],
    ['track','Track','কোন গান','চালানোর সময় N চাপলেও গান বদলায়।']
  ]]
]
export const visibleGroups=()=>groups.map((_,i)=>i)
export function lockReason(app,key){
  const s=app.state,event=s.racing||s.competing
  if(s.pair&&['weather','sky'].includes(key))return 'Set by host'
  if(s.pair&&['traffic','rival','cinematic'].includes(key))return 'Private drive'
  if(event&&['traffic','cinematic'].includes(key)||s.competing&&key==='rival')return s.racing?'Off in trial':'Off in race'
  if(key==='cinematic'&&app.reducedMotion.matches)return 'Reduced motion'
  if(key==='reach'&&app.prefs.steering===1)return 'Slider and tilt'
  if(key==='fullscreen'&&document.fullscreenEnabled===false)return 'Unavailable'
  return ''
}
export function preferenceRows(app,labels,group){
  const p=app.prefs,touch=matchMedia('(pointer:coarse)').matches
  const tabs='<div class="line settingTabs" data-line role="group" aria-label="Settings categories">'+
    groups.map(([bn,title],i)=>'<button class="item tab" data-action="tab-'+i+'" aria-pressed="'+(i===group)+'"><b>'+bn+'</b><small>'+title+'</small></button>').join('')+'</div>'
  const items=groups[group][2].filter(v=>!v[4]||v[4]===(touch?'touch':'keys')).map(([key,title,bn])=>{
    const name='<span>'+bn+'<small>'+title+'</small></span>'
    if(key==='keys')return '<button class="item row" data-action="controls">'+name+'<span class="end">'+icon('controls',18)+icon('arrow',15)+'</span></button>'
    const action='set-'+key
    const blocked=lockReason(app,key)
    let control,extra=''
    if(blocked)control='<span class="disabledReason">'+blocked+'</span>'
    else if(key==='sfx'||key==='music'){
      const percent=Math.round(100*p[key])
      return '<label class="item row soundLevel" data-adjust data-action="'+action+'">'+name+'<input aria-label="'+title+'" type="range" min="0" max="100" step="1" value="'+percent+'" style="--volume:'+percent+'%"><output>'+percent+'%</output></label>'
    }else if(key in labels||key==='imperial'||key==='leftPedals'){
      const value=key==='imperial'?p.imperial?'mph':'km/h':key==='leftPedals'?p.leftPedals?'Left':'Right':labels[key][p[key]]
      control='<span class="end options">'+icon('minus',18)+'<b>'+value+'</b>'+icon('plus',18)+'</span>'
      extra=' data-adjust'
    }else{
      const on=key==='muted'?!p.muted:key==='fullscreen'?!!document.fullscreenElement:!!p[key]
      control='<span class="switch" aria-hidden="true"></span>'
      extra=' role="switch" aria-checked="'+on+'"'
    }
    return '<button class="item row" data-action="'+action+'"'+extra+(blocked?' aria-disabled="true"':'')+'>'+name+control+'</button>'
  })
  return tabs+'<div class="setList">'+items.join('')+'</div><p class="optionHelp">'+(groups[group][2].find(v=>!v[4]||v[4]===(touch?'touch':'keys'))?.[3]||'')+'</p>'
}
export function adjustVolume(menu,target,commit){
  const row=target.closest('.soundLevel')
  if(!row)return
  const app=menu.app,name=row.dataset.action.slice(4)
  const value=clamp(Math.round(Number(target.value)),0,100)
  target.style.setProperty('--volume',value+'%')
  row.querySelector('output').textContent=value+'%'
  app.prefs[name]=value/100
  app.prefs.muted=false
  menu.root.querySelector('[data-action="set-muted"]')?.setAttribute('aria-checked','true')
  app.audio.apply()
  if(commit){
    app.hud.updatePrefs(app.prefs)
    app.save()
  }
}

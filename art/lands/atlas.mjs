// Draws the boards of the lands in a browser, so Bengali is shaped
// properly, and writes public/surface/lands.webp with src/lands/atlas.js.
// node art/lands/atlas.mjs
import {createRequire} from 'node:module'
import {writeFileSync,readFileSync} from 'node:fs'
const {chromium}=createRequire(import.meta.url)('playwright-core')
const W=2048,H=2048
const cells={}
let html='',y=0
const put=(name,x,w,h,style,inner)=>{
  cells[name]=[x,y,w,h]
  html+=`<div class="c" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${style}">${inner}</div>`
}
const row=(h,list)=>{let x=0;for(const [name,w,style,inner] of list){put(name,x,w,h,style,inner);x+=w}y+=h}
const road=(bn,en,extra='')=>['background:#0b5b3a;color:#f7faf4;',`<div class="edge"></div><div class="col"><b class="bn">${bn}</b><span class="en">${en}</span>${extra}</div>`]
const sign=(name,bn,en,extra)=>[name,512,...road(bn,en,extra)]
row(256,[sign('signA1','মাওয়া এক্সপ্রেসওয়ে','MAWA EXPRESSWAY','<i>↑ &nbsp; ↑ &nbsp; ↑</i>'),sign('signA2','ভাঙ্গা &nbsp;২২ কিমি<br>পদ্মা সেতু &nbsp;১০ কিমি','BHANGA 22 &nbsp; PADMA BRIDGE 10'),
  sign('signB1','শ্রীনগর &nbsp;মাওয়া','SREENAGAR &nbsp; MAWA','<i>↑ &nbsp; ↑</i>'),sign('signB2','ধলেশ্বরী সেতু<br>৬০০ মিটার','DHALESHWARI BRIDGE 600 m')])
row(256,[sign('signC1','টোল প্লাজা<br>৫০০ মিটার','TOLL PLAZA 500 m'),['signC2',512,'background:#f0b518;color:#191919;','<div class="edge dark"></div><div class="col"><b class="bn">গতি কমান</b><span class="en">SLOW DOWN · PAY TOLL</span></div>'],
  sign('signD1','পদ্মা সেতু','PADMA BRIDGE','<i>↑ &nbsp; ↑ &nbsp; ↑</i>'),sign('signD2','শিবচর &nbsp;ভাঙ্গা','SHIBCHAR &nbsp; BHANGA','<i>↑ &nbsp; ↑</i>')])
row(256,[sign('signE1','ভাঙ্গা চত্বর<br>বাঁয়ে থাকুন','BHANGA CHATTAR','<i>↖</i>'),sign('signE2','বরিশাল &nbsp;ফরিদপুর','BARISHAL &nbsp; FARIDPUR','<i>↖ &nbsp; ↖</i>'),
  ['tollBoard',1024,'background:linear-gradient(#0a4c5c,#083844);color:#fff;','<div class="col"><b class="bn" style="font-size:104px">টোল প্লাজা</b><span class="en" style="font-size:40px;letter-spacing:9px">MAWA EXPRESSWAY TOLL PLAZA</span></div>']])
row(300,[['adA',512,'background:linear-gradient(120deg,#0d2230,#17607a 60%,#f2a33a);color:#fff;','<div class="col"><b class="bn" style="font-size:74px">নিরাপদে চালাও</b><span class="en">RAFSAN RIDER</span></div>'],
  ['adB',512,'background:linear-gradient(160deg,#fbe6b5,#f3b04c);color:#6c1d12;','<svg viewBox="0 0 200 80" style="position:absolute;left:40px;top:158px;width:430px"><path d="M8 40 Q60 4 132 26 L176 8 Q166 38 182 66 L132 54 Q60 76 8 40Z" fill="#8fa6b4" stroke="#445a68" stroke-width="3"/><circle cx="36" cy="36" r="4" fill="#111"/><path d="M58 24 Q66 40 58 56" stroke="#445a68" stroke-width="3" fill="none"/></svg><div class="col" style="justify-content:flex-start;padding-top:22px"><b class="bn" style="font-size:66px">পদ্মার তাজা ইলিশ · মাওয়া ঘাট</b></div>'],
  ['adC',512,'background:radial-gradient(circle at 80% 30%,#ff7a4f,#7d1f5c 55%,#25103a);color:#fff;','<div class="col"><b class="en" style="font-size:80px;letter-spacing:6px">RUNO ARCADE</b><span class="bn" style="font-size:44px">৩১টা গেম, এক ঠিকানা</span></div>'],
  ['bridgeName',512,'background:#1c2a33;color:#f0e2b8;','<div class="edge" style="border-color:#f0e2b8"></div><div class="col"><b class="bn" style="font-size:84px">পদ্মা সেতু</b><span class="en">PADMA BRIDGE</span></div>']])
const shop=[['মা স্টোর','#b3261e','#ffe9a8'],['ভাই ভাই হোটেল','#0f6b3f','#fff'],['নিউ ফার্মেসি','#fff','#0a7a3a'],['মোবাইল সার্ভিস','#173f8a','#fff'],['ঢাকা বস্ত্রালয়','#f4c21c','#7a1414'],['রহিম টি স্টল','#7a2f12','#ffdf9a'],['জননী ইলেকট্রিক','#124e5e','#ffe36b'],['বিসমিল্লাহ ট্রেডার্স','#e8f1e6','#125c2c']]
for(let k=0;k<2;k++)row(160,shop.slice(k*4,k*4+4).map(([t,bg,fg],i)=>['shop'+(k*4+i),512,`background:${bg};color:${fg};`,`<div class="col"><b class="bn" style="font-size:68px;white-space:nowrap">${t}</b><span class="bn" style="font-size:26px;opacity:.85">প্রোঃ ${['করিম','রহিম','সালমা','জামাল'][i]} · বাজার রোড</span></div>`]))
row(200,[['etc',512,'background:#125c9c;color:#fff;','<div class="col"><b class="en" style="font-size:88px">ETC</b><span class="bn" style="font-size:36px">টোল কার্ড লেন</span></div>'],
  ['cash',512,'background:#0b5b3a;color:#fff;','<div class="col"><b class="bn" style="font-size:84px">নগদ টোল</b><span class="en">CASH</span></div>'],
  ['finish',1024,'background:repeating-conic-gradient(#111 0 25%,#f3f0e6 0 50%) 0 0/50px 50px;','<div class="col"><b class="bn" style="font-size:92px;background:#c8102e;color:#fff;padding:0 40px;line-height:1.5">সমাপ্তি · FINISH</b></div>']])
row(200,[['start',1024,'background:linear-gradient(100deg,#0b5b3a 0 18%,#c8102e 18% 82%,#0b5b3a 82%);color:#fff;','<div class="col"><b class="bn" style="font-size:92px;line-height:1.35">শুভ যাত্রা · START</b></div>']])
const doc=`<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box;margin:0}body{width:${W}px;height:${H}px;background:#777;position:relative;font-family:"Nirmala UI","Segoe UI",sans-serif}
.c{position:absolute;overflow:hidden}.edge{position:absolute;inset:9px;border:7px solid #f7faf4;border-radius:22px}.edge.dark{border-color:#191919}
.col{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;line-height:1.2}
.bn{font-size:58px;font-weight:700}.en{font-size:30px;font-weight:700;letter-spacing:2px;margin-top:4px}i{font-style:normal;font-size:44px;font-weight:700;line-height:1}</style>${html}`
const b=await chromium.launch({channel:'chrome'})
const p=await b.newPage({viewport:{width:W,height:H}})
await p.setContent(doc);await p.evaluate(()=>document.fonts.ready)
// Shrink any line that would touch the edge of its board.
await p.evaluate(()=>{
  for(const c of document.querySelectorAll('.c')){
    const col=c.querySelector('.col'),w=c.clientWidth*.88,h=c.clientHeight*.84
    for(let n=0;n<40;n++){
      const box=[...col.children].filter(e=>!e.classList.contains('fish'))
      const wide=box.filter(e=>{e.style.whiteSpace='nowrap';return e.offsetWidth>w})
      const tall=box.reduce((t,e)=>t+e.offsetHeight,0)>h
      if(!wide.length&&!tall)break
      for(const e of tall?box:wide)e.style.fontSize=parseFloat(getComputedStyle(e).fontSize)*.96+'px'
    }
  }
})
const shot=await p.screenshot({type:'png'})
const webp=await p.evaluate(async src=>{
  const i=new Image();i.src=src;await i.decode()
  const c=document.createElement('canvas');c.width=1024*2;c.height=1024*2;c.getContext('2d').drawImage(i,0,0)
  return c.toDataURL('image/webp',.86)
},'data:image/png;base64,'+shot.toString('base64'))
writeFileSync('public/surface/lands.webp',Buffer.from(webp.split(',')[1],'base64'))
writeFileSync('src/lands/atlas.js','// Written by art/lands/atlas.mjs. Pixels in public/surface/lands.webp.\nconst size='+W+'\nconst cells='+JSON.stringify(cells).replace(/\],/g,'],\n  ')+
  '\nexport function cell(name){\n  const [x,y,w,h]=cells[name]\n  return [(x+1)/size,1-(y+h-1)/size,(x+w-1)/size,1-(y+1)/size]\n}\n')
await b.close()
console.log('used height',y,'bytes',readFileSync('public/surface/lands.webp').length)

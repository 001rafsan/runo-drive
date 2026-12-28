// Draws the boards of the lands in a browser, so Bengali and Japanese are
// shaped properly, and writes public/surface/lands*.webp with
// src/lands/atlas.js. node art/lands/atlas.mjs [land …]
import {createRequire} from 'node:module'
import {writeFileSync,readFileSync} from 'node:fs'
import {words} from './words.mjs'
const {chromium}=createRequire(import.meta.url)('playwright-core')
const W=2048,H=2048
const icons={
  fish:'<svg viewBox="0 0 200 80" style="position:absolute;left:40px;top:158px;width:430px"><path d="M8 40 Q60 4 132 26 L176 8 Q166 38 182 66 L132 54 Q60 76 8 40Z" fill="#8fa6b4" stroke="#445a68" stroke-width="3"/><circle cx="36" cy="36" r="4" fill="#111"/><path d="M58 24 Q66 40 58 56" stroke="#445a68" stroke-width="3" fill="none"/></svg>',
  tea:'<svg viewBox="0 0 200 110" style="position:absolute;left:116px;top:132px;width:290px"><path d="M40 34 H140 L128 96 Q90 108 52 96Z" fill="#fff8e6" stroke="#6c1d12" stroke-width="4"/><path d="M46 52 H134 L131 66 H49Z" fill="#b5472a"/><path d="M49 66 H131 L128 80 H52Z" fill="#3f7d3a"/><path d="M140 44 q30 4 20 28 q-8 14 -26 10" fill="none" stroke="#6c1d12" stroke-width="6"/><path d="M74 26 q-10 -12 4 -24 M104 26 q-10 -12 4 -24" stroke="#6c1d12" stroke-width="4" fill="none"/></svg>',
  honey:'<svg viewBox="0 0 200 110" style="position:absolute;left:106px;top:128px;width:300px"><g fill="#e8940f" stroke="#7a3b06" stroke-width="4">'+[[60,40],[100,40],[140,40],[80,75],[120,75]].map(([x,y])=>`<path d="M${x} ${y-22} l19 11 v22 l-19 11 l-19 -11 v-22z"/>`).join('')+'</g></svg>',
  sun:'<svg viewBox="0 0 200 110" style="position:absolute;left:106px;top:124px;width:300px"><circle cx="100" cy="58" r="44" fill="#d4212b"/><path d="M20 104 L78 46 L96 60 L108 50 L180 104Z" fill="#4d5d86"/><path d="M62 62 L78 46 L96 60 L108 50 L122 61 L108 70 L96 64 L82 72Z" fill="#fff"/></svg>'
}
const looks=[['#b3261e','#ffe9a8'],['#0f6b3f','#fff'],['#fff','#0a7a3a'],['#173f8a','#fff'],['#f4c21c','#7a1414'],['#7a2f12','#ffdf9a'],['#124e5e','#ffe36b'],['#e8f1e6','#125c2c']]
let cells
function page(o){
  cells={}
  let html='',y=0
  const put=(name,x,w,h,style,inner)=>{
    cells[name]=[x,y,w,h]
    html+=`<div class="c" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${style}">${inner}</div>`
  }
  const row=(h,list)=>{let x=0;for(const [name,w,style,inner] of list){put(name,x,w,h,style,inner);x+=w}y+=h}
  const col=(a,b,sa='',sb='',extra='')=>`<div class="col"><b class="bn" style="${sa}">${a}</b><span class="en" style="${sb}">${b}</span>${extra}</div>`
  const sign=(name,[bn,en,arrows])=>bn[0]==='!'
    ?[name,512,'background:#f0b518;color:#191919;','<div class="edge dark"></div>'+col(bn.slice(1),en)]
    :[name,512,`background:${o.japanese?'#0a6a48':'#0b5b3a'};color:#f7faf4;`,'<div class="edge"></div>'+col(bn,en,'','',arrows?`<i>${arrows}</i>`:'')]
  const ids=['A1','A2','B1','B2','C1','C2','D1','D2','E1','E2'].map(v=>'sign'+v),signs=ids.map((id,i)=>sign(id,o.signs[i]))
  row(256,signs.slice(0,4));row(256,signs.slice(4,8))
  row(256,[...signs.slice(8),['tollBoard',1024,'background:linear-gradient(#0a4c5c,#083844);color:#fff;',col(o.wide[0],o.wide[1],'font-size:104px','font-size:40px;letter-spacing:9px')]])
  row(300,[['adA',512,'background:linear-gradient(120deg,#0d2230,#17607a 60%,#f2a33a);color:#fff;',col(...o.adA,'font-size:74px')],
    ['adB',512,o.japanese?'background:linear-gradient(160deg,#ffdfe8,#ff9db8);color:#7a1030;':'background:linear-gradient(160deg,#fbe6b5,#f3b04c);color:#6c1d12;',icons[o.adB[0]]+`<div class="col" style="justify-content:flex-start;padding-top:22px"><b class="bn" style="font-size:66px">${o.adB[1]}</b></div>`],
    ['adC',512,'background:radial-gradient(circle at 80% 30%,#ff7a4f,#7d1f5c 55%,#25103a);color:#fff;',`<div class="col"><b class="en" style="font-size:80px;letter-spacing:6px">${o.adC[0]}</b><span class="bn" style="font-size:44px">${o.adC[1]}</span></div>`],
    ['bridgeName',512,'background:#1c2a33;color:#f0e2b8;','<div class="edge" style="border-color:#f0e2b8"></div>'+col(...o.bridge,'font-size:84px')]])
  for(let k=0;k<2;k++)row(160,o.shops.slice(k*4,k*4+4).map((t,i)=>['shop'+(k*4+i),512,`background:${looks[k*4+i][0]};color:${looks[k*4+i][1]};`,`<div class="col"><b class="bn" style="font-size:68px;white-space:nowrap">${t}</b><span class="bn" style="font-size:26px;opacity:.85">${o.sub(i)}</span></div>`]))
  row(200,[['etc',512,'background:#125c9c;color:#fff;',`<div class="col"><b class="en" style="font-size:88px">${o.etc[0]}</b><span class="bn" style="font-size:36px">${o.etc[1]}</span></div>`],
    ['cash',512,'background:#0b5b3a;color:#fff;',col(...o.cash,'font-size:84px')],
    ['finish',1024,'background:repeating-conic-gradient(#111 0 25%,#f3f0e6 0 50%) 0 0/50px 50px;',`<div class="col"><b class="bn" style="font-size:92px;background:#c8102e;color:#fff;padding:0 40px;line-height:1.5">${o.finish}</b></div>`]])
  const [a,b]=o.japanese?['#f4f1ea','#c8102e']:['#0b5b3a','#c8102e']
  row(200,[['start',1024,`background:linear-gradient(100deg,${a} 0 18%,${b} 18% 82%,${a} 82%);color:#fff;`,`<div class="col"><b class="bn" style="font-size:92px;line-height:1.35">${o.start}</b></div>`],
    ['tunnel',512,'background:#10243a;color:#f3ead0;','<div class="edge" style="border-color:#f3ead0"></div>'+col(...o.tunnel,'font-size:70px')],
    ['extra',512,'background:#f2ead6;color:#5a1a12;','<div class="edge" style="border-color:#5a1a12"></div>'+col(...o.extra,'font-size:72px')]])
  if(y>H)throw Error('The boards need '+y)
  return `<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box;margin:0}body{width:${W}px;height:${H}px;background:#777;position:relative;font-family:${o.japanese?'"Yu Gothic UI","Meiryo","Segoe UI"':'"Nirmala UI","Segoe UI"'},sans-serif}
.c{position:absolute;overflow:hidden}.edge{position:absolute;inset:9px;border:7px solid #f7faf4;border-radius:22px}.edge.dark{border-color:#191919}
.col{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;line-height:1.2}
.bn{font-size:58px;font-weight:700}.en{font-size:30px;font-weight:700;letter-spacing:2px;margin-top:4px}i{font-style:normal;font-size:44px;font-weight:700;line-height:1}</style>${html}`
}
const wanted=process.argv.slice(2),b=await chromium.launch({channel:'chrome'})
const p=await b.newPage({viewport:{width:W,height:H}})
for(const [id,o] of Object.entries(words)){
  if(wanted.length&&!wanted.includes(id))continue
  await p.setContent(page(o));await p.evaluate(()=>document.fonts.ready)
  // Shrink any line that would touch the edge of its board.
  await p.evaluate(()=>{
    for(const c of document.querySelectorAll('.c')){
      const col=c.querySelector('.col'),w=c.clientWidth*.88,h=c.clientHeight*.84
      for(let n=0;n<40;n++){
        const box=[...col.children]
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
    const c=document.createElement('canvas');c.width=c.height=2048;c.getContext('2d').drawImage(i,0,0)
    return c.toDataURL('image/webp',.84)
  },'data:image/png;base64,'+shot.toString('base64'))
  writeFileSync('public/surface/'+o.file+'.webp',Buffer.from(webp.split(',')[1],'base64'))
  console.log(id,readFileSync('public/surface/'+o.file+'.webp').length)
}
page(words.mawa)
writeFileSync('src/lands/atlas.js','// Written by art/lands/atlas.mjs. Pixels in public/surface/lands*.webp.\nconst size='+W+'\nconst cells='+JSON.stringify(cells).replace(/\],/g,'],\n  ')+
  '\nexport function cell(name){\n  const [x,y,w,h]=cells[name]\n  return [(x+1)/size,1-(y+h-1)/size,(x+w-1)/size,1-(y+1)/size]\n}\n')
await b.close()

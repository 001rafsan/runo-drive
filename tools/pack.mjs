// After `vite build`: join the model files that are fetched together into gzipped sets (half the bytes), tell the page
// where each one is, and ask the browser to start fetching them with the page instead of after the program.
import {readFile,writeFile,unlink,copyFile,readdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {existsSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {buildPacks} from './site-packs.mjs'
const root=fileURLToPath(new URL('../',import.meta.url)),dist=join(root,'dist')
const {manifest,content,markup}=await buildPacks(dist)
for(const [file,bytes] of content)await writeFile(join(dist,file),bytes)
for(const name of Object.keys(manifest.files))await unlink(join(dist,name))
const html=await readFile(join(dist,'index.html'),'utf8')
await writeFile(join(dist,'index.html'),html.replace('</head>',()=>'  '+markup.join('\n  ')+'\n</head>'))
for(const f of ['LICENSE-STRADA.txt','THREE-LICENSE.txt','QR-LICENSE.txt'])if(existsSync(join(root,f)))await copyFile(join(root,f),join(dist,f))
// the service worker keeps these files for good: a new set of them gets a new shelf
const sum=createHash('sha256')
for(const dir of ['models','surface','surface/half','plates'])for(const entry of (await readdir(join(dist,dir),{withFileTypes:true})).filter(e=>e.isFile()).sort((a,b)=>a.name<b.name?-1:1))
  sum.update(entry.name).update(await readFile(join(dist,dir,entry.name)))
const worker=await readFile(join(dist,'sw.js'),'utf8')
await writeFile(join(dist,'sw.js'),worker.replace("'runo-drive-v2'","'runo-drive-"+sum.digest('hex').slice(0,12)+"'"))

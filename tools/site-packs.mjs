import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
import assert from 'node:assert/strict'

// Batch files that are requested together. Keep the two additional hero
// cars independent, so visiting the garage is still optional. Already
// compressed files (e.g. dashboard and terrain) keep their original URLs.
const sets=[
  ['start',['pass.bin','lampglass.bin']],
  ['viaggio',['0.car']],
  ['traffic',Array.from({length:6},(_,i)=>i+'-lite.car')],
  ['scenery',['ali','argine','cascata','crinale','cronometro','falesia','funivia','ivy','osservatorio','pace',
    'pietra','porto','rami','sottobosco','stella'].map(n=>n+'.bin')],
  ['settlements',['villages.bin']],
  ['shores',['riva.bin']],
  ['falco',['1.car']],
  ['strale',['2.car']],
  // Our own cars and motorcycles, each on its own: only what is driven or met is fetched.
  ...Array.from({length:10},(_,i)=>i+6).flatMap(id=>[['car'+id,[id+'.car']],['lite'+id,[id+'-lite.car']]]),
  ['rider',['rider.car']],['riderlite',['rider-lite.car']]
]
export async function buildPacks(root){
  const files={},groups=[],content=new Map(),hints=[],cars={}
  let total=0,transfers=0
  for(const [id,names] of sets){
    const paths=names.map(n=>'models/'+n)
    const raw=await Promise.all(paths.map(k=>readFile(path.join(root,k))))
    const data=Buffer.concat(raw),z=gzipSync(data,{level:8})
    assert(z.length<data.length)
    const hash=createHash('sha256').update(z).digest('hex').slice(0,16)
    const file='models/set-'+id+'-'+hash+'.bin'
    let start=0
    for(const [i,name] of paths.entries()){
      assert.equal(files[name],undefined)
      files[name]=[groups.length,start,raw[i].length]
      start+=raw[i].length
    }
    assert.equal(start,data.length)
    content.set(file,z)
    groups.push(['./'+file,data.length,paths.length])
    total+=data.length
    transfers+=z.length
    if(/^car\d+$/.test(id))cars[id.slice(3)]=file
    else if(!/^(viaggio|falco|strale|rider|lite\d+|riderlite)$/.test(id))hints.push([id,file])
  }
  // Everybody needs these at once; the rest belongs to the mountain road
  // and is only fetched early by somebody who is going to drive there.
  const always=['start','traffic']
  const manifest={files,groups,early:{
    all:hints.filter(([id])=>always.includes(id)).map(v=>v[1]),
    cars,cabin:'models/cockpit.bin',
    home:[...hints.filter(([id])=>!always.includes(id)).map(v=>v[1]),'models/tunnels.bin','models/bridges.bin','models/lago.bin']
  }}
  const markup=[
    '<script type="application/json" id="strada-packs">'+JSON.stringify(manifest)+'</script>',
    '<script src="./early.js"></script>'
  ]
  console.log('Geometry',Object.keys(files).length,'files in',groups.length,'bundles.',total,'to',transfers,'bytes')
  return {manifest,content,markup}
}

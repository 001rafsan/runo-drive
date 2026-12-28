// Which road is being built. The window reads the address or the last
// choice, a scenery worker is started under the name of the road, and the
// tests set globalThis.riderMap before the first import.
import {mawa} from './mawa.js'
import {sylhet} from './sylhet.js'
import {japan} from './japan.js'
import {chattogram} from './chattogram.js'
import {sundarbans} from './sundarbans.js'
import {dhaka} from './dhaka.js'

export const lands=[mawa,sylhet,japan,chattogram,sundarbans,dhaka]
export const mapKey='rafsan-rider-map'
function wanted(){
  if(globalThis.riderMap)return globalThis.riderMap
  if(typeof document==='undefined'){
    const name=typeof self==='undefined'?'':self.name
    return typeof name==='string'&&name.startsWith('rider:')?name.slice(6):null
  }
  // An invitation names the road, so that a friend loads the right one.
  try{return new URLSearchParams(location.hash.slice(1)).get('map')||new URLSearchParams(location.search).get('map')||localStorage.getItem(mapKey)}catch{return null}
}
export const land=lands.find(v=>v.id===wanted())??null
// Records, ghosts and the bookmark belong to one road.
export const own=key=>land?key+':'+land.id:key

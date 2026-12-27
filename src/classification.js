import {lineup} from './motor.js'
import {raceField} from './race.js'
import {isBike} from './stable.js'
import {hexOf} from './motor.js'
import {timeStr} from './route.js'
import {lengthLabel} from './hud.js'

// Keep finished times separate from the live distance to the leader.
// The field freezes the instant you cross. No invented times for cars behind.
export function raceTable(s,p){
  const grid=!s.competing
  const rows=grid?[...raceField(p.difficulty,isBike(s.carId)),{name:'You',player:true,carId:s.carId}]:s.race.order
  const first=rows[0]
  const gap=r=>{
    if(grid)return ''
    if(r===first)return r.finishTime==null?'Leader':timeStr(r.finishTime)
    if(r.finishTime!=null)return '+'+(r.finishTime-first.finishTime).toFixed(3)+' s'
    const d=first.d-r.d
    if(d<.05)return 'Level'
    return lengthLabel(d,p.imperial)+(first.finishTime==null?'':' left')
  }
  return '<table class="lapChart places"><thead><tr><th>Pos</th><th>Driver</th><th>'+(isBike(s.carId)?'Bike':'Car')+'</th>'+
    (grid?'':'<th>'+(first.finishTime==null?'Gap':'Result')+'</th>')+'</tr></thead><tbody>'+
    rows.map((r,i)=>{
      const tint=r.player?p.paints[s.carId]:r.tint
      return '<tr'+(r.player?' class="playerRow"':'')+'><td>'+(i+1)+'</td><th scope="row">'+r.name+'</th>'+
        '<td><i style="--paint:'+hexOf(tint)+'"></i>'+lineup[r.carId].name+'</td>'+
        (grid?'':'<td>'+gap(r)+'</td>')+'</tr>'
    }).join('')+'</tbody></table>'
}
export function raceResult(s){
  const r=s.race
  const pos=['Victory','2nd place','3rd place','4th place','5th place','6th place'][r.place-1]
  return '<span class="raceResult">'+pos+'</span> &nbsp; '+timeStr(s.timing)
}

// Steering by tilting the phone. Works in either landscape direction and in
// the turned upright page: only the angle of gravity in the screen counts.
import {clamp} from './route.js'
import {turned} from './turn.js'
export class Tilt{
  constructor(){this.value=0;this.sign=1;this.on=false;this.seen=false}
  async start(){
    if(this.on||typeof DeviceMotionEvent==='undefined')return this.on
    try{
      // iPhones ask the driver once.
      if(typeof DeviceMotionEvent.requestPermission==='function'&&await DeviceMotionEvent.requestPermission()!=='granted')return false
    }catch{return false}
    addEventListener('devicemotion',e=>this.sense(e.accelerationIncludingGravity))
    return this.on=true
  }
  sense(g){
    if(!g||!Number.isFinite(g.x)||!Number.isFinite(g.y))return
    const angle=(turned()?90:0)+(globalThis.screen?.orientation?.angle??globalThis.orientation??0)
    const a=angle*Math.PI/180
    // Gravity along the page's own horizontal and vertical axes.
    let x=g.x*Math.cos(a)-g.y*Math.sin(a)
    const y=g.x*Math.sin(a)+g.y*Math.cos(a)
    // Phones disagree on the sign of gravity. The page is held upright.
    if(Math.abs(y)>2.4)this.sign=y<0?-1:1
    x*=this.sign
    const flat=Math.hypot(x,y,g.z||0)||9.8
    const lean=Math.asin(clamp(x/flat,-1,1))
    this.value+=(lean-this.value)*.35
    this.seen=true
  }
  read(reach=1){
    if(!this.seen)return 0
    const full=[.30,.44,.60][reach]??.44
    const x=clamp(-this.value/full,-1,1)
    return Math.sign(x)*Math.max(0,Math.abs(x)-.05)/.95
  }
}

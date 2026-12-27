import {lineup,vehicles,isBike,kitOf,winged} from './stable.js'
import {setup} from './chassis.js'
import {wheelStyles} from './motor.js'

// Everything the Modify page can fit. The first group changes the shape,
// the second only the way the vehicle drives.
export const modSlots=[
  {key:'aero',bn:'স্পয়লার',label:'Spoiler',group:'body',options:['Factory','Removed','Race wing']},
  {key:'kit',bn:'বডি কিট',label:'Body kit',group:'body',options:['Standard','Track kit']},
  {key:'scoop',bn:'বনেট',label:'Bonnet',group:'body',options:['Standard','Air scoop']},
  {key:'wheels',bn:'চাকা',label:'Wheels',group:'body',options:wheelStyles},
  {key:'ride',bn:'উচ্চতা',label:'Ride height',group:'body',options:['Standard','Lowered','Slammed','Raised']},
  {key:'engine',bn:'ইঞ্জিন',label:'Engine',group:'drive',options:['Stock','Stage 1','Stage 2','Stage 3']},
  {key:'tyres',bn:'টায়ার',label:'Tyres',group:'drive',options:['Road','Sport','Semi slick','Race']},
  {key:'brakes',bn:'ব্রেক',label:'Brakes',group:'drive',options:['Standard','Sport','Carbon']},
  {key:'diet',bn:'ওজন',label:'Weight',group:'drive',options:['Standard','Light','Race shell']},
  {key:'gearing',bn:'গিয়ার',label:'Gearing',group:'drive',options:['Standard','Short','Long']},
]
const bodyParts=new Set(['aero','kit','scoop'])
export function slotsFor(id){
  const v=vehicles.get(id)
  return modSlots.filter(s=>{
    if(isBike(id))return s.group==='drive'
    return !bodyParts.has(s.key)||!!v
  }).map(s=>s.key==='aero'&&winged(id)?{...s,options:['Factory wing','Removed','Low lip']}:s)
}
export function modsFor(saved){
  const out={}
  for(const {key,options} of modSlots){
    const v=saved?.[key]
    out[key]=Number.isInteger(v)&&v>=0&&v<options.length?v:0
  }
  return out
}
// Bits of the part table in the vehicle packet: 1 factory wing, 2 race
// wing, 4 track kit, 5 scoop.
export function lookOf(id,mods){
  if(!vehicles.has(id)||isBike(id))return 2
  return (mods.aero===0?2:mods.aero===2?4:0)|(mods.kit?16:0)|(mods.scoop?32:0)
}
export const dropOf=mods=>[0,-.022,-.040,.030][mods.ride]
export function tune(id,mods){
  const base=lineup[id],chassis=setup[id]
  const {engine,tyres,brakes,diet,gearing,ride,aero,kit}=mods
  const power=1+[0,.09,.19,.32][engine]
  const long=[1,.93,1.07][gearing]
  const lip=winged(id),wing=aero===1?1:aero===2?lip?2:3:0
  const drag=[1,1.012,1.006,.975][wing]*(kit?.99:1)
  const speed=Math.min(chassis.gears.at(-1)*long*.985,base.speed*power**.31*drag)
  const car={...base,
    power:Math.round(base.power*power),
    weight:Math.round(base.weight*(1-[0,.045,.095][diet])),
    grip:base.grip*(1+[0,.03,.065,.10][tyres]+(ride===2?.008:ride===1?.005:ride===3?-.012:0)),
    speed:Math.round(speed)}
  const cfg={...chassis,
    gears:chassis.gears.map(v=>v*long),
    aero:Math.max(0,chassis.aero*[1,.62,.8,1.42][wing]+(kit?.000045:0)),
    height:chassis.height+[0,-.018,-.032,.024][ride],
    stop:1+[0,.05,.10][brakes],
    delivery:chassis.delivery*(1-.12*engine)}
  return {id,car,cfg}
}
// Five bars for the garage, each from 0 to 1.
export function ratings(id,mods){
  const {car,cfg}=tune(id,mods)
  const clamp=v=>Math.max(.06,Math.min(1,v))
  return [
    ['Speed',clamp((car.speed-140)/290)],
    ['Power',clamp(Math.sqrt(car.power/car.weight*1000/ (isBike(id)?760:830)))],
    ['Grip',clamp((car.grip-.82)/.53)],
    ['Brakes',clamp(.58+(cfg.stop-1)*2.4+(car.grip-1)*.9)],
    ['Agility',clamp(1.18-car.weight/2600+(car.grip-1)*.5-(kitOf(id)===2?.06:0))]
  ]
}

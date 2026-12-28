// Up to five friends on one road. Each other car is a RoadPair of its own:
// it smooths that car's motion and settles the contact between the two. Of
// any two cars the one in the lower seat solves the blow, so every collision
// is worked out exactly once. All cars are simulated only by their drivers.
import {RoadPair} from './road-pair.js'
import {LENGTH,WIDE,clamp} from './route.js'

const {abs}=Math
export const seatColours=['#ffd21f','#71f1ee','#ff8d5e','#c3a5ff','#9be86d']

// Places on the starting line. Five lanes take five cars side by side. The
// mountain road has two lanes: there the cars stand in rows of two, and the
// order moves on by one with every start.
const abreast=[[0],[-1,1],[-1,0,1],[-2,-1,1,2],[-2,-1,0,1,2]]
export function startSlot(place,count,wide=WIDE){
  if(wide)return {d:0,l:abreast[clamp(count,1,5)-1][place]*3.2}
  const rows=Math.ceil(count/2)
  return {d:(rows-1-(place>>1))*8.5,l:place%2?1.68:-1.68}
}

export class Crew{
  constructor(seat,{race=false,round=1}={}){
    this.seat=seat
    this.race=race?{place:1,total:1,ahead:null,behind:null}:null
    this.round=round
    // Describes our own car. Its contact partner is nobody.
    this.self=new RoadPair(0,2)
    this.members=new Map()
    this.peers=[]
    this.finishTime=null
  }
  get host(){return true}
  get lane(){return this.seat%2?1.786:-1.786}
  get life(){return this.self.life}
  get safe(){return this.self.safe}
  set safe(v){this.self.safe=v;for(const m of this.members.values())m.road.safe=v}
  get suspended(){return this.self.suspended}
  set suspended(v){this.self.suspended=v;for(const m of this.members.values())m.road.suspended=v}
  // Who is on this road, from the room's list. A new driver in an old seat
  // starts from nothing.
  sync(seats){
    for(const [seat,m] of this.members){
      const now=seats.find(s=>s?.seat===seat)
      if(!now?.in||now.uid!==m.uid)this.members.delete(seat)
    }
    for(const s of seats){
      if(!s?.in||s.seat===this.seat)continue
      let m=this.members.get(s.seat)
      if(!m){
        const road=new RoadPair(this.seat<s.seat?0:1,2)
        road.life=this.self.life;road.safe=this.self.safe;road.suspended=this.self.suspended
        this.members.set(s.seat,m={seat:s.seat,uid:s.uid,road,heard:-Infinity})
      }
      m.on=s.on;m.name=s.name;m.time=s.time
      m.badge={seat:s.seat,name:s.name,colour:seatColours[s.seat],look:s.car.look,wheels:s.car.wheels}
    }
    // One friend is drawn with the full bodywork. In company everybody uses
    // the light models of the road races.
    for(const m of this.members.values())m.badge.light=this.members.size>1
    this.gather()
  }
  gather(){
    let n=0
    for(const m of this.members.values())this.peers[n++]=Object.assign(m.road.peer,m.badge)
    this.peers.length=n
  }
  resetCar(){
    this.self.resetCar()
    for(const {road} of this.members.values()){road.resetCar();road.life=this.self.life}
  }
  // Back on the road after a reload, in the next life of the same car.
  resume(row){
    this.self.resume(row)
    for(const {road} of this.members.values()){road.resetCar();road.life=this.self.life}
  }
  rail(hit,time){this.self.rail(hit,time)}
  // One packet for all: our car, then what each of the others is owed.
  frame(s,p,now,paused){
    const row=this.self.row(s,p,now,paused)
    const owed=[]
    for(const {seat,road} of this.members.values())owed.push([seat,road.ack,road.host?road.pending:[]])
    return JSON.stringify([this.seat,row,owed])
  }
  receive(text,now){
    if(typeof text!=='string'||text.length>4400)return false
    let packet
    try{packet=JSON.parse(text)}catch{return false}
    if(!Array.isArray(packet)||packet.length!==3||!Array.isArray(packet[1])||!Array.isArray(packet[2]))return false
    const [seat,row,owed]=packet,m=this.members.get(seat)
    if(!m||row.length!==27||!Array.isArray(row[25]))return false
    const mine=owed.find(v=>Array.isArray(v)&&v[0]===this.seat)
    const scar=row[25].filter(h=>h?.[0]===0).slice(0,1),hits=Array.isArray(mine?.[2])?mine[2]:[]
    row[22]=mine?.[1]??0
    row[25]=[...hits.length<5?scar:[],...hits]
    if(!m.road.receive(row,now))return false
    m.heard=performance.now()
    Object.assign(m.road.peer,m.badge)
    return true
  }
  touch(other){
    for(const m of this.members.values())if(m.road.peer===other)return m.road.solid
    return false
  }
  strike(other,...blow){
    for(const m of this.members.values())if(m.road.peer===other)m.road.strike(other,...blow)
  }
  step(s,dt){
    this.self.safe=Math.max(0,this.self.safe-dt)
    for(const m of this.members.values())m.road.step(s,dt)
    this.gather()
  }
  // Everybody in order: finished cars by time, the others by distance.
  table(s){
    const rows=[{seat:this.seat,player:true,d:s.d,time:this.finishTime,on:true,carId:s.carId}]
    for(const m of this.members.values()){
      const t=m.road.target
      rows.push({seat:m.seat,name:m.name,on:m.on,time:m.time??null,carId:t?.id??null,tint:t?.tint,
        d:m.time!=null||t?.finished?LENGTH:t?m.road.peer.active&&abs(m.road.peer.d-t.d)<60?m.road.peer.d:t.d:0,
        finished:!!t?.finished,paused:!!t?.paused,wrecked:!!t?.wrecked,known:!!t,silent:performance.now()-m.heard>2600})
    }
    rows.sort((a,b)=>(a.time??Infinity)-(b.time??Infinity)||b.d-a.d||a.seat-b.seat)
    rows.forEach((r,i)=>{r.place=i+1})
    if(this.race){
      const i=rows.findIndex(r=>r.player)
      Object.assign(this.race,{place:i+1,total:rows.length,
        ahead:i>0&&rows[i-1].time==null?rows[i-1].d-s.d:null,behind:i+1<rows.length?s.d-rows[i+1].d:null})
    }
    return rows
  }
}

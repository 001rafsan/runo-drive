// The survey of every land except Meghpahar: a road laid out from bends
// and a height profile, and natural ground that belongs to the world and
// not to the road. Two stretches of road that pass each other, or cross on
// a bridge, therefore see the same fields and the same river.
import {Vector3} from 'three'
import {land} from './pick.js'
import {bridges,ranges,roadPoint,heading,clamp,mix,smooth,noise} from '../route.js'
import {reliefs} from './relief.js'

const {abs,min,max,sin,cos}=Math
// route.js builds its table while this module is still loading, so the
// rail offset is worked out here as well.
const RAIL=4.68+(land?.wide??0)

// Heading gained after a fraction t of a bend, with the curvature eased in
// and out over a share e of its length like a transition curve.
export function turned(t,e=.36){
  if(t<=0)return 0
  if(t>=1)return 1
  const total=1-e
  return (t<e?t*t/(2*e):t<=1-e?t-e/2:total-(1-t)**2/(2*e))/total
}
export function landPath(land,{X,Y,Z,A,K,S,B},pad,size,spline){
  let hi=0
  const limit=land.bankMax??.065
  for(let i=0;i<size;i++){
    const d=i-pad
    let a=land.start??0
    for(const [from,to,angle,ease] of land.bends)if(d>from)a+=angle*turned((d-from)/(to-from),ease)
    while(hi<land.elevation.length-2&&d>land.elevation[hi+1][0])hi++
    A[i]=a
    Y[i]=spline(land.elevation,d,hi)+(land.roll??0)*(1.55*sin(.019*d+.16)+.8*sin(.0083*d+.51))
    if(i>0){
      const theta=(A[i-1]+A[i])*.5
      const len=Math.sqrt(1-(Y[i]-Y[i-1])**2)
      X[i]=X[i-1]+sin(theta)*len;Z[i]=Z[i-1]-cos(theta)*len
    }
  }
  for(let i=1;i<size-1;i++){
    S[i]=(Y[i+1]-Y[i-1])*.5
    K[i]=(A[i+1]-A[i-1])*.5
    B[i]=clamp((A[min(size-1,i+22)]-A[max(0,i-22)])*-.094,-limit,limit)
  }
  const ox=X[pad],oz=Z[pad]
  for(let i=0;i<size;i++){X[i]-=ox;Z[i]-=oz}
}

// Outer edges of the paved platform. The second carriageway lies to the
// right, beyond a planted median.
export const TWIN=22,MEDIAN=[RAIL+.15,13.05]
export const twinAt=d=>land?.twin?ranges(d,land.twin):null
export const leftEdge=RAIL+.42
export const rightEdge=d=>twinAt(d)?TWIN+RAIL+.42:RAIL+.42

// Rivers are bands through the world. Each one is fixed by the station at
// which it passes the road, so a bridge always stands over its own water.
let waters=null
function courses(){
  return waters??=(land.rivers??[]).map((r,i)=>{
    const c=roadPoint(r.d),a=heading(r.d)+Math.PI/2+(r.skew??0)
    return {...r,x:c.x,z:c.z,ux:sin(a),uz:-cos(a),vx:cos(a),vz:sin(a),seed:i*37.7+3.1}
  })
}
export function riverBank(x,z){
  // Signed distance to the nearest waterline: negative in the river.
  let best=1e6,hit=null,off=0,run=0
  for(const r of courses()){
    const dx=x-r.x,dz=z-r.z
    const t=dx*r.vx+dz*r.vz
    if(abs(t)>r.width*.5+r.wander*2.4+260)continue
    const s=dx*r.ux+dz*r.uz
    const w=t-r.wander*(noise(s*.0021,r.seed)-noise(0,r.seed)+.42*noise(s*.0067,r.seed+9)-.42*noise(0,r.seed+9))
    const edge=abs(w)-r.width*.5-9*noise(s*.013,r.seed+w*.004)-3*noise(s*.051,r.seed+5)
    if(edge<best){best=edge;hit=r;off=w;run=s}
  }
  return {edge:best,river:hit,off,run}
}

// Straight stretches of other roads at an interchange. Station s runs away
// from an anchor on our own road, t to the right of it.
let others=null
export function sideRoads(){
  return others??=(land?.roads??[]).map(r=>{
    const c=roadPoint(r.d,r.l??0),a=heading(r.d)+(r.turn??0)
    return {...r,x:c.x,z:c.z,a,fx:sin(a),fz:-cos(a),rx:cos(a),rz:sin(a)}
  })
}
export function profileAt(list,s){
  if(s<=list[0][0])return list[0][1]
  for(let i=1;i<list.length;i++)if(s<=list[i][0]){
    const [a,p]=list[i-1],[b,q]=list[i]
    return mix(p,q,smooth(a,b,s))
  }
  return list.at(-1)[1]
}

// The two banks of each river as one closed outline, for the map.
export function riverOutline(){
  return courses().map(r=>{
    const left=[],right=[]
    for(let s=-1500;s<=1500;s+=40){
      const bend=r.wander*(noise(s*.0021,r.seed)-noise(0,r.seed)+.42*noise(s*.0067,r.seed+9)-.42*noise(0,r.seed+9))
      for(const [list,k] of [[left,-1],[right,1]]){
        const t=bend+k*(r.width*.5+9*noise(s*.013,r.seed+k*r.width*.002))
        list.push([r.x+r.ux*s+r.vx*t,r.z+r.uz*s+r.vz*t])
      }
    }
    return left.concat(right.reverse())
  })
}

const at=new Vector3()
export const natural=(x,z)=>reliefs[land.terrain](x,z,riverBank,land)
// The abutment falls away under the first metres of a deck.
function viaduct(d){
  const b=ranges(d,bridges,0)
  return b?min(d-b[0],b[1]-d):-1
}
// Beyond the last single trees a grove is drawn as one raised surface.
// Where the road winds back through that distance the crowns stay away.
let centre=null,line=null
const middle=()=>centre??=roadPoint(land.chattar.d,land.chattar.l)
export function crowns(x,z){
  if(!land.knot)return 1
  const c=middle()
  return smooth(560,680,Math.hypot(x-c.x,z-c.z))
}
// The lawn inside the roundabout: 1 on the island, 0 on the road round it.
export function island(x,z,grow=0){
  if(!land?.chattar)return 0
  const c=middle(),r=Math.hypot(x-c.x,z-c.z),R=abs(land.chattar.l)-RAIL-.6+grow
  return r<R?1-smooth(R-1.2,R,r):0
}
// Where another road of the same level comes in the barrier is left open.
let junctions=null
export function joined(d,side){
  if(!land.knot||d<land.knot[0]||d>land.knot[1])return false
  if(!junctions){
    junctions=new Map()
    const p=new Vector3(),own=[]
    for(let e=land.knot[0];e<=land.knot[1];e+=4){const q=roadPoint(e);own.push([q.x,q.z,heading(e),q.y,e])}
    for(let e=land.knot[0];e<=land.knot[1];e+=2)for(const s of [-1,1]){
      roadPoint(e+1,s*RAIL,0,p)
      let open=own.some(([x,z,a,y,at])=>{
        if(abs(at-e)<110||abs(y-p.y)>1.6)return false
        const dx=p.x-x,dz=p.z-z
        return abs(dx*sin(a)-dz*cos(a))<3&&abs(dx*cos(a)+dz*sin(a))<RAIL-.2
      })
      if(!open)open=sideRoads().some(r=>{
        const dx=p.x-r.x,dz=p.z-r.z,t=dx*r.fx+dz*r.fz,l=dx*r.rx+dz*r.rz
        return !r.twin&&t>-6&&t<r.to&&l>-r.left+.3&&l<r.right-.3
      })
      if(open)junctions.set(e*s,true)
    }
  }
  return junctions.has(2*Math.floor(d/2)*side)
}
export function passes(x,z,reach){
  if(!land.knot)return false
  if(!line){line=[];for(let d=-1500;d<=land.knot[0]+400;d+=100){const p=roadPoint(d);line.push([p.x,p.z])}}
  return line.some(([X,Z])=>Math.hypot(x-X,z-Z)<reach)
}
export function landGround(d,l){
  roadPoint(d,l,0,at)
  const x=at.x,z=at.z,y=at.y
  let ground=natural(x,z),under=1e6
  const lawn=island(x,z)
  if(lawn)ground=mix(ground,roadPoint(land.chattar.d,0).y+.16+.5*lawn*smooth(80,20,Math.hypot(x-middle().x,z-middle().z)),lawn)
  for(const r of sideRoads()){
    const dx=x-r.x,dz=z-r.z,s=dx*r.fx+dz*r.fz
    if(s<r.from-30||s>r.to+30)continue
    const t=dx*r.rx+dz*r.rz
    const a=max(-r.left-t,t-r.right)
    if(a>34||r.bridge&&s>r.bridge[0]&&s<r.bridge[1])continue
    const h=profileAt(r.profile,s)-.07
    const end=max(0,r.from-s,s-r.to)
    ground=clamp(ground,h-max(0,a)*.52-end*.5,h+max(0,a)*.7+end*.5)
    if(a<-.4&&s>r.from+1&&s<r.to)under=min(under,h-.24*smooth(-.4,-1.4,a))
  }
  if(abs(l)>150)return min(ground,under)
  const right=rightEdge(d)
  const a=l>0?l-right:-l-leftEdge
  const slope=reliefs.banks[land.terrain]
  // Grass on the bank bulges and slumps a little between the culverts.
  const rough=a>1.2?.34*noise(d*.071,l*.24)*smooth(1.2,5,a):0
  const fill=y-.05-max(0,a)*slope.fill+rough,cut=y-.05+max(0,a-1.1)*slope.cut+rough*2
  const span=viaduct(d)
  if(span>=0)return min(ground,y-2.2)<fill-1.9-span*.62?max(min(ground,y-2.2),fill-1.9-span*.62):min(ground,y-2.2)
  if(a<=0){
    // The bed of the second carriageway sits just below its asphalt.
    // Ours lies lower still: five lanes of camber fall away to the edges.
    const lane=l>MEDIAN[1]+.3&&l<right-1.1
    return y-(lane?.16:abs(l)<leftEdge?.045+.26*smooth(.5,1.5,leftEdge-abs(l)):.045)
  }
  return min(under,clamp(ground,fill,max(cut,fill)))
}

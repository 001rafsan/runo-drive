// Natural ground of each kind of country, in world metres. The sea and
// every river surface lie at zero. Nothing here knows about the road.
import {noise,smooth,mix} from '../route.js'

const {abs,max,min}=Math

// Homesteads stand on raised ground among their own trees, in clusters
// that follow the old levees. One field for the soil, the trees, the
// houses and the far canopy, so a village is the same thing everywhere.
export function homestead(x,z){
  const a=noise(x*.00242+7.3,z*.00242-3.1),b=noise(x*.0081-11.7,z*.0081+5.2)
  return a*.74+b*.52
}
function delta(x,z,riverBank,land){
  const {edge,river,off,run}=riverBank(x,z)
  const h=land.plain+.21*noise(x*.0047,z*.0047)+.06*noise(x*.061,z*.057)
  const home=smooth(.29,.41,homestead(x,z))
  let y=h+home*(.92+.2*noise(x*.041,z*.041))
  // Ponds dug for the soil of the mounds, square-ish and near the houses.
  const pond=noise(x*.0137+61,z*.0137-23)+.24*noise(x*.034,z*.034+8)
  y=mix(y,-1.2,smooth(.585,.64,pond)*(1-.62*home))
  if(!river||edge>70)return y
  const levee=.85*smooth(64,16,edge)*smooth(1,16,edge)
  y=mix(y,land.plain+.4+levee,smooth(60,20,edge))
  if(edge>7)return y
  let bed=-river.depth
  if(river.chars){
    // Sand banks that the monsoon moves about, bare or with kash grass.
    const c=noise(run*.00115+4.7,off*.0027+2.2)+.34*noise(run*.0053,off*.011-6)
    const shoal=smooth(.33,.56,c)*smooth(120,420,river.width*.5-abs(off))
    bed=mix(bed,1.15+.5*noise(run*.012,off*.017),shoal)
  }
  return mix(y,bed,smooth(7,-13,edge))
}

export const reliefs={
  delta,
  banks:{delta:{fill:.5,cut:.8}}
}

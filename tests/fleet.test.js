import {test} from 'node:test'
import assert from 'node:assert/strict'
import {localTint,variantAt,fetchFleet,fleetKey,sports} from '../src/fleet.js'
import {resetTraffic} from '../src/traffic.js'

test('Touring cars, crossovers and light vans keep the collision footprint and appear in both streams',()=>{
  const count=Array(12).fill(0)
  for(let d=0;d<23100;d+=43){
    const a={},b={}
    resetTraffic(a,d);resetTraffic(b,d)
    assert.deepEqual(a.traffic,b.traffic)
    for(const t of a.traffic){
      // Local shells keep their donor's hull. Our own cars bring theirs.
      assert.equal(t.id,t.variant>2&&t.variant<6?t.variant-3:t.variant)
      assert.equal(fleetKey(t),t.variant)
      assert(t.tint>=0&&t.tint<=7)
      count[t.variant]++
    }
  }
  const seen=[...sports,3,4,5]
  assert(seen.every(i=>count[i]>90),count.join(' '))
  assert.equal(count[0]+count[2],0,'retired cars stay off the road')
  for(let i=0;i<3;i++){
    const own=sports[i],ratio=count[i+3]/(count[own]+count[i+3])
    assert(ratio>.61&&ratio<.79)
    assert.equal(fleetKey({id:i}),i)
    for(let n=0;n<8;n++)assert.equal(localTint(i,i,n),n)
  }
})
test('Traffic caching is indexed by the body shell and independent of the physics class',async()=>{
  const models=await fetchFleet((id,lite)=>({id,lite}))
  const ids=[...sports,3,4,5]
  assert.equal(models.filter(Boolean).length,6)
  assert(ids.every(i=>models[i].id===i&&models[i].lite))
  const a={id:0,variant:3},b={id:11,variant:11}
  assert.notEqual(models[fleetKey(a)],models[fleetKey(b)])
})

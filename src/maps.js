// The roads you can choose. Each one is the same world engine on a road of
// its own; the choice is made before the road is built.
import {LENGTH} from './route.js'
import {land,lands,mapKey} from './lands/pick.js'
export const maps=[
  {id:'meghpahar',name:'Meghpahar',bn:'মেঘপাহাড়',length:LENGTH,
    note:'হ্রদের পাড় থেকে শালবন, উঁচু ভায়াডাক্ট আর বরফের পাস পেরিয়ে সমুদ্রের ধারের বাতিঘর। ২৪ কিলোমিটার পাহাড়ি রাস্তা।'},
  ...lands.map(({id,name,bn,note})=>({id,name,bn,note,length:LENGTH}))
]
export function chooseMap(id){try{localStorage.setItem(mapKey,id)}catch{}}
// Another road is another world: build it from the start.
export function openMap(id){
  chooseMap(id)
  const clean=new URL(location.href)
  clean.searchParams.delete('map')
  history.replaceState(null,'',clean)
  location.reload()
}
export const currentMap=maps.find(m=>m.id===land?.id)??maps[0]

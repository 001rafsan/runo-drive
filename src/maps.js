// The roads you can choose. Each one is the same world engine on a road of
// its own; the choice is made before the road is built.
import {LENGTH} from './route.js'
export const maps=[
  {id:'meghpahar',name:'Meghpahar',bn:'মেঘপাহাড়',length:LENGTH,
    note:'হ্রদের পাড় থেকে শালবন, উঁচু ভায়াডাক্ট আর বরফের পাস পেরিয়ে সমুদ্রের ধারের বাতিঘর। ২৪ কিলোমিটার পাহাড়ি রাস্তা।'}
]
const mapKey="rafsan-rider-map"
function chosen(){
  try{return new URLSearchParams(location.search).get("map")||localStorage.getItem(mapKey)}catch{}
}
export function chooseMap(id){try{localStorage.setItem(mapKey,id)}catch{}}
export const currentMap=maps.find(m=>m.id===chosen())||maps[0]

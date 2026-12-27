// The game is always wide. A phone held upright shows the page turned by a
// quarter, so it opens in landscape even with rotation locked. Pointer
// positions and boxes are given back in the page's own (turned) axes.
const root=()=>globalThis.document?.documentElement
export const turned=()=>!!root()?.classList?.contains('turned')
export function at(e){
  return turned()?{x:e.clientY,y:innerWidth-e.clientX}:{x:e.clientX,y:e.clientY}
}
export function boxOf(node){
  const b=node.getBoundingClientRect()
  if(!turned())return b
  const left=b.top,right=b.bottom,top=innerWidth-b.right,bottom=innerWidth-b.left
  return {left,right,top,bottom,width:right-left,height:bottom-top}
}
export const coarse=()=>matchMedia('(pointer:coarse)').matches
export function watchTurn(changed){
  const query=matchMedia('(orientation:portrait)')
  const update=()=>{
    // An open keyboard shortens the page. It must not turn the game.
    const typing=/^(input|textarea)$/i.test(document.activeElement?.tagName||'')&&document.activeElement.type!=='range'
    if(typing)return
    const upright=coarse()&&innerHeight>innerWidth
    if(upright===turned())return
    root().classList.toggle('turned',upright)
    changed?.()
  }
  update()
  query.addEventListener?.('change',update)
  addEventListener('resize',update)
}
// First touch on Drive: fill the screen and hold it sideways. Browsers that
// do not allow it (iPhone) simply keep the turned page.
let asked=false
export async function goWide(){
  if(asked||!globalThis.document||!coarse())return
  asked=true
  try{
    if(!document.fullscreenElement)await document.documentElement.requestFullscreen({navigationUI:'hide'})
    await screen.orientation?.lock?.('landscape')
  }catch{}
}

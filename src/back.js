// The phone's back key, Alt+Left and the browser's arrow act inside the
// game. One spare history entry catches the press; a second press on the
// menu lets the player out for real.
export function backButton(app){
  if(!globalThis.history?.pushState)return
  const hold=()=>{try{history.pushState({ride:1},'')}catch{}}
  hold()
  let leaving=false
  addEventListener('popstate',()=>{
    if(leaving)return
    if(app.goBack())hold()
    else{leaving=true;history.back()}
  })
}

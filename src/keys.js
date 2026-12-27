// Every keyboard command, its two default keys and what the driver may
// change. The second key of the driving controls (arrows) always works.
export const keyActions=[
  {name:'throttle',label:'Accelerate',bn:'গতি বাড়াও',keys:['KeyW','ArrowUp'],hold:true},
  {name:'brake',label:'Brake / reverse',bn:'ব্রেক / পেছনে',keys:['KeyS','ArrowDown'],hold:true},
  {name:'left',label:'Steer left',bn:'বামে',keys:['KeyA','ArrowLeft'],hold:true},
  {name:'right',label:'Steer right',bn:'ডানে',keys:['KeyD','ArrowRight'],hold:true},
  {name:'hand',label:'Handbrake',bn:'হ্যান্ডব্রেক',keys:['Space'],hold:true},
  {name:'upshift',label:'Gear up',bn:'গিয়ার বাড়াও',keys:['KeyX']},
  {name:'downshift',label:'Gear down',bn:'গিয়ার কমাও',keys:['KeyZ']},
  {name:'recover',label:'Repair',bn:'গাড়ি ঠিক করো',keys:['KeyR']},
  {name:'camera',label:'Camera',bn:'ক্যামেরা',keys:['KeyC']},
  {name:'lookLeft',label:'Look left',bn:'বামে তাকাও',keys:['KeyQ'],hold:true},
  {name:'lookRight',label:'Look right',bn:'ডানে তাকাও',keys:['KeyE'],hold:true},
  {name:'back',label:'Look back',bn:'পেছনে তাকাও',keys:['KeyB'],hold:true},
  {name:'pilot',label:'Cruise',bn:'নিজে চলুক',keys:['KeyV']},
  {name:'photo',label:'Photo mode',bn:'ছবি তোলা',keys:['KeyP']},
  {name:'hud',label:'Hide dials',bn:'মিটার লুকাও',keys:['KeyH']},
  {name:'sound',label:'Sound',bn:'শব্দ',keys:['KeyM']},
  {name:'next',label:'Next song',bn:'পরের গান',keys:['KeyN']},
  {name:'full',label:'Fullscreen',bn:'পুরো পর্দা',keys:['KeyF']},
]
const byName=new Map(keyActions.map(a=>[a.name,a]))
const reserved=/^(Escape|Enter|Backspace|Tab|Arrow|Meta|Alt|Control|F\d|NumpadEnter)/
export const canBind=code=>typeof code==='string'&&/^[A-Za-z0-9]{1,24}$/.test(code)&&!reserved.test(code)
export function keyLabel(code){
  const names={Space:'Space',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',ShiftLeft:'L Shift',ShiftRight:'R Shift',
    Comma:',',Period:'.',Slash:'/',Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Backslash:'\\',Minus:'-',Equal:'=',Backquote:'`',CapsLock:'Caps'}
  return names[code]||code.replace(/^Key|^Digit/,'').replace(/^Numpad/,'Num ')
}
// Saved changes only: {command: code}. Anything malformed or doubled falls
// back to the factory key.
export function savedKeys(data){
  const out={},used=new Set()
  for(const {name,keys} of keyActions){
    const code=data?.[name]
    if(canBind(code)&&code!==keys[0]&&!used.has(code)){out[name]=code;used.add(code)}
  }
  for(const {name,keys} of keyActions)if(!out[name]&&used.has(keys[0])){
    // The factory key was given to another command and this one has none.
    const taker=Object.keys(out).find(k=>out[k]===keys[0])
    delete out[taker];used.delete(keys[0])
  }
  return out
}
export const keyOf=(custom,name)=>custom?.[name]??byName.get(name).keys[0]
export function bindKey(custom,name,code){
  const action=byName.get(name)
  if(!action||!canBind(code))return custom
  const next={...custom},old=keyOf(custom,name)
  const other=keyActions.find(a=>a.name!==name&&keyOf(custom,a.name)===code)
  const put=(a,value)=>{if(value===a.keys[0])delete next[a.name];else next[a.name]=value}
  put(action,code)
  if(other)put(other,old) // the two commands swap keys
  return next
}
export function keyMap(custom){
  const map=new Map([['Escape',{name:'pause'}]])
  for(const a of keyActions)for(const [i,code] of a.keys.entries())if(i)map.set(code,a)
  for(const a of keyActions)map.set(keyOf(custom,a.name),a)
  return map
}

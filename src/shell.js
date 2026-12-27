// What the RUNO family adds around the drive: the arcade's "all games" button hides itself while the car is moving
// (it reads these two classes), and a service worker keeps the big files, so the second visit starts from the device.
export function shell(app){
  const mark=()=>{
    const c=document.body.classList
    c.toggle('intro-ready',!!app.ready)
    c.toggle('menu-on',!!app.menu.page||!app.state.started)
  }
  setInterval(mark,400)
  if(!('serviceWorker' in navigator)||!import.meta.env.PROD)return
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(reg=>{
    // files that came down before the worker took over
    const files=performance.getEntriesByType('resource').map(r=>r.name).filter(u=>u.startsWith(location.origin))
    reg.active?.postMessage({cache:files})
  }).catch(()=>{})
}

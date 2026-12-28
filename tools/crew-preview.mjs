// The room of five friends on this computer: the same server code as on
// Cloudflare, with ordinary WebSockets and no storage. Serves the built game
// too:  node tools/crew-preview.mjs [port] [folder]
import {createServer} from 'node:http'
import {createReadStream,statSync} from 'node:fs'
import {resolve,sep,extname} from 'node:path'
import {pathToFileURL} from 'node:url'
import {CrewRoom,friendly,validCode} from '../server/crew-room.js'

// Rooms in memory. Tests bring their own clock and sockets.
export function hall({now=Date.now,timers=true}={}){
  const rooms=new Map()
  return code=>{
    if(!rooms.has(code)){
      const sockets=new Set(),tags=new WeakMap(),box={saved:null,alarm:0,sockets}
      let timer
      box.room=new CrewRoom({
        now,load:async()=>box.saved&&JSON.parse(box.saved),
        save:async r=>{box.saved=r&&JSON.stringify(r)},
        alarm:at=>{
          box.alarm=at
          if(!timers)return
          clearTimeout(timer)
          if(at)(timer=setTimeout(()=>box.room.tick(),Math.max(0,at-now()))).unref?.()
        },
        sockets:()=>[...sockets],
        tag:(ws,value)=>{if(value)tags.set(ws,value);return tags.get(ws)}
      })
      rooms.set(code,box)
    }
    return rooms.get(code)
  }
}

const types={'.html':'text/html;charset=utf-8','.css':'text/css;charset=utf-8','.js':'text/javascript;charset=utf-8',
  '.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2'}
export async function previewCrew({port=0,root='dist'}={}){
  const {WebSocketServer}=await import('ws')
  const files=resolve(root)+sep,room=hall()
  const server=createServer((req,res)=>{
    try{
      const {pathname}=new URL(req.url,origin)
      const target=pathname==='/'?'index.html':decodeURIComponent(pathname.slice(1)),file=resolve(root,target)
      if(!file.startsWith(files)||!/^([a-z0-9_\-.]+\/)*[a-z0-9_\-.]+$/i.test(target)||!statSync(file).isFile())throw Error('Path')
      res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'max-age=600'})
      createReadStream(file).pipe(res)
    }catch{res.writeHead(404);res.end()}
  })
  const sockets=new WebSocketServer({noServer:true,maxPayload:16384})
  server.on('upgrade',(req,socket,head)=>{
    const url=new URL(req.url,origin),code=url.searchParams.get('code')
    if(url.pathname!=='/api/crew'||!validCode(code)||req.headers.origin&&!friendly(req.headers.origin,origin))return socket.destroy()
    sockets.handleUpgrade(req,socket,head,ws=>{
      const box=room(code)
      box.sockets.add(ws)
      ws.on('message',(data,binary)=>{box.room.message(ws,binary?null:String(data)).catch(console.error)})
      ws.on('close',()=>{box.sockets.delete(ws);box.room.gone(ws).catch(console.error)})
      ws.on('error',()=>{})
    })
  })
  await new Promise((ok,fail)=>{server.once('error',fail);server.listen(port,'127.0.0.1',ok)})
  const origin='http://127.0.0.1:'+server.address().port
  return {origin,room,close(){for(const ws of sockets.clients)ws.terminate();server.close();server.closeAllConnections()}}
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  const {origin}=await previewCrew({port:Number(process.argv[2])||5433,root:process.argv[3]||'dist'})
  console.log(origin)
}

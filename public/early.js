// Runs before the game: asks the browser for the big files of the chosen
// road and vehicle while the program itself is still on its way.
(function(){
  try{
    var early=JSON.parse(document.getElementById('strada-packs').textContent).early
    var map=null,car=6,seat=false
    try{
      map=new URLSearchParams(location.search).get('map')||localStorage.getItem('rafsan-rider-map')
      var saved=JSON.parse(localStorage.getItem('rafsan-rider-1')||'null')
      if(saved&&saved.car>=6&&saved.car<16)car=saved.car
      seat=!!saved&&saved.camera===4&&car<12
    }catch(e){}
    var files=early.all.concat(!map||map==='meghpahar'?early.home:[],[early.cars[car]],seat?early.cabin:[])
    files.forEach(function(name){
      var link=document.createElement('link')
      link.rel='preload';link.as='fetch';link.crossOrigin='anonymous'
      link.setAttribute('fetchpriority','low')
      link.href='./'+name
      document.head.appendChild(link)
    })
  }catch(e){}
})()

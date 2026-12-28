// Khulna to the Sundarbans: a river city, the long concrete bridge over the
// Rupsha, brick domes among shrimp ponds, Mongla and its ships, and then
// the tidal forest down to the sea.
import {winding} from '../maths.js'

const bends=[
  ...winding(240,3700,{seed:9,turn:.32,length:340,gap:100,sharp:.0062,aim:.1}),
  ...winding(5900,12700,{seed:27,turn:.42,length:360,gap:110,sharp:.0066,aim:-.05}),
  ...winding(14600,23700,{seed:53,turn:.58,length:300,gap:50,sharp:.0084,aim:.1})
]
const forest=[]
for(let d=15500;d<25200;d+=950)forest.push([d,0,1150,.72])
// The direction of the open sea from the last beach.
export const SEA='1.10'
export const sundarbans={
  id:'sundarbans',name:'Khulna Sundarbans',bn:'খুলনা সুন্দরবন',
  note:'খুলনা শহর, রূপসা সেতু, বাগেরহাটের গম্বুজ আর চিংড়ির ঘের পেরিয়ে মোংলা, তারপর সুন্দরবন: গোলপাতা, হরিণ, কুমির, ওয়াচ টাওয়ার আর বাঘের দেশ।',
  terrain:'tide',plain:1.75,wide:4.25,spare:['slate','aretes.webp'],dyes:true,
  water:'vec3(.120,.135,.095),vec3(.270,.270,.190)',
  sections:[
    {name:'Khulna City',label:'River city',start:0},
    {name:'Rupsha Bridge',label:'High over the water',start:4000},
    {name:'Bagerhat',label:'Domes and ponds',start:8000},
    {name:'Mongla',label:'Ships on the Pashur',start:12000},
    {name:'The Sundarbans',label:'Tidal forest',start:16000},
    {name:'Kotka',label:'Down to the sea',start:20000}
  ],
  finish:'Kotka Beach',road:'Khulna Sundarbans',
  start:.12,bends,bankMax:.044,
  elevation:[[-600,3.6],[0,3.6],[2600,3.7],[3700,4.2],[4150,9.5],[4620,21],[5000,22.6],[5380,21],[5850,9.5],[6300,4],[9000,3.6],[12200,3.7],[12700,6.5],[13200,15.5],[13700,17.4],[14200,15.5],[14700,6.5],[15200,3.7],[16100,3.6],[16330,5.4],[16480,5.4],[16700,3.6],[18000,3.6],[18230,5.6],[18390,5.6],[18620,3.6],[20300,3.6],[20530,5.6],[20690,5.6],[20920,3.6],[22100,3.6],[22340,5.8],[22520,5.8],[22760,3.6],[24000,3.8],[25200,3.8]],
  bridges:[[4120,5880],[12720,14680],[16340,16470],[18240,18380],[20540,20680],[22350,22510]],
  tunnels:[],
  rivers:[
    {d:4990,width:640,skew:.12,wander:90,depth:11},
    {d:13700,width:760,skew:-.15,wander:110,depth:13},
    {d:16405,width:92,skew:.25,wander:46,depth:3},
    {d:18310,width:104,skew:-.3,wander:50,depth:3},
    {d:20610,width:100,skew:.2,wander:54,depth:3},
    {d:22430,width:124,skew:-.15,wander:46,depth:4}
  ],
  // Tidal channels right beside the road, nipa on both banks.
  canals:[{from:16760,to:18080,l:-37,width:32},{from:18660,to:20260,l:37,width:32},{from:20930,to:22160,l:-38,width:34}],
  clear:[[16700,18130,-1,52],[18600,20310,1,52],[20880,22210,-1,53],[22980,25200,1,72]],
  coast:{from:22900,to:25000,side:1,open:3,depth:7,offsets:[[22900,420],[23300,120],[23800,62],[25000,60]]},
  groves:forest,
  city:[[-80,3500,.82],[6050,6500,.4],[14760,15050,.35]],
  bazaars:[[3520,3800],[7300,7600],[10800,11080],[15080,15280]],
  lamps:[[-200,6500],[7250,7650],[12600,15300]],
  gantries:[[420,'gantryA'],[3860,'gantryB'],[7900,'gantryC'],[15480,'gantryD'],[20020,'gantryE']],
  boards:[[820,-1,'boardA'],[2300,1,'boardC'],[6700,-1,'boardB'],[11600,1,'boardA'],[15150,-1,'boardB']],
  things:[['sixtyDomes',8420,-62,Math.PI/2],['gateTiger',15360,-22,0],['watchTower',17150,31,.3],['watchTower',21500,33,-.4],['watchTower',23760,-32,0],['rangerHut',15640,-30,0],['rangerHut',19300,-32,0],
    ['tiger',17620,-17,2.7],['tiger',21780,-17,.5],['jetty',17380,-21,-1.35],['jetty',19620,21,1.35],['jetty',16290,26,1.2],['jetty',20500,-30,-1.4],['bulkShipA',13560,420,.5,1,0],['boxShipA',13900,-470,-.4,1,0],['bulkShipB',13350,-300,.2,1,0]],
  mosques:[[3640,-70],[9900,86],[11050,-84]],
  places:[
    [900,'খুলনা শহর','Balconies, boards and rickshaws of the river city.'],
    [4600,'রূপসা সেতু','A kilometre and a half of deck over the brown river.'],
    [8250,'ষাট গম্বুজ','Seventy-seven brick domes from the fifteenth century.'],
    [13300,'মোংলা','Ocean ships at anchor in the Pashur.'],
    [15900,'সুন্দরবন','The trees close in, their roots standing in mud.'],
    [17480,'বাঘের পথ','Keep the engine running.'],
    [23500,'কটকা','The forest ends at a long grey beach.']
  ],
  fronts:{rain:[[.75,16600,17100,19400,19900]],cover:[[.75,16300,16900,19700,20300]],damp:[[1,16800,17400,20000,21000]]}
}

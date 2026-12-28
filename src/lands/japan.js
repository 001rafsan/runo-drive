// Sakura Pass: a cherry-lined river town, the old capital, two tunnels
// through cedar mountains, a bridge over the lake with the great cone
// beyond, a valley in autumn red and a street of neon before the gate.
import {winding} from '../maths.js'

const bends=[
  ...winding(200,3900,{seed:5,turn:.40,length:330,gap:90,sharp:.0070,aim:.05}),
  ...winding(3950,7600,{seed:17,turn:.40,length:310,gap:80,sharp:.0075,aim:-.15}),
  ...winding(7650,12300,{seed:29,turn:.60,length:300,gap:50,sharp:.0090,aim:.25}),
  ...winding(14300,20000,{seed:43,turn:.60,length:290,gap:44,sharp:.0092,aim:-.05}),
  ...winding(20060,23500,{seed:61,turn:.34,length:330,gap:110,sharp:.0062,aim:.1})
]
export const japan={
  id:'japan',name:'Sakura Pass',bn:'জাপান',
  note:'চেরি ফুলের শহর, পুরোনো রাজধানীর প্যাগোডা, পাহাড়ের টানেল, বরফচূড়ার পাশে হ্রদের সেতু, লাল পাতার উপত্যকা আর নিয়ন আলোর রাস্তা। পাঁচ লেন।',
  terrain:'alp',wide:4.25,spare:['slate','aretes.webp'],
  water:'vec3(.028,.110,.165),vec3(.070,.225,.285)',
  sections:[
    {name:'Sakuragawa',label:'Cherry river town',start:0},
    {name:'Old Capital',label:'Pagoda and castle',start:4000},
    {name:'Fujimi Pass',label:'Cedars and tunnels',start:8000},
    {name:'Lakeside',label:'The long bridge',start:12000},
    {name:'Momiji Valley',label:'Autumn red',start:16000},
    {name:'Neon Street',label:'The city at night',start:20000}
  ],
  finish:'Great Torii',road:'Sakura Pass',
  start:0,bends,follow:{window:120,lift:1.3,limit:.056,ease:46},bankMax:.05,shoreWide:260,
  basins:[[-900,0,1500,9],[0,0,1300,8],[1000,0,1500,7],[2600,0,1500,8],[4600,0,1300,11],[5900,0,1300,12],[13300,0,1900,5,.9],[21000,0,1300,9],[22600,0,1500,8],[24200,0,1900,8],[25600,0,1700,9]],
  levels:[[2180,2420,12.4],[5300,6440,[13,17]],[6840,8060,[37,58]],[10780,11080,[47,50]],[11380,11620,[43,38]],[12760,13980,13.5],[17190,17470,[43,44]],[18430,18640,[56,57]]],
  bridges:[[2190,2410],[6530,6770],[8230,8410],[10510,10670],[11770,11970],[12770,13980],[17890,18070]],
  tunnels:[[6850,8050],[10790,11070],[11390,11610],[17200,17460],[18440,18630]],
  rivers:[
    {d:2300,width:110,skew:.35,wander:60,depth:2},
    {d:13370,width:1080,skew:-.35,wander:130,depth:16,reach:2300,lake:true}
  ],
  seasons:[[-400,8100,1],[8100,15300,0],[15300,20300,2],[20300,25000,1]],
  city:[[300,2050,.5,'sakura'],[2560,3750,.55,'sakura'],[4700,6300,.42,'old'],[20250,23500,.95,'neon']],
  bazaars:[[1500,2000],[3200,3520],[4560,5000],[5500,5980]],
  lamps:[[-200,3700],[4300,6300],[14800,15400],[20200,24400]],
  poles:true,
  gantries:[[420,'gantryA'],[4060,'gantryB'],[8060,'gantryC'],[12300,'gantryD'],[20100,'gantryE']],
  boards:[[760,-1,'boardB'],[3000,1,'boardA'],[7300,-1,'boardC'],[12200,1,'boardB'],[15600,-1,'boardA'],[20700,1,'boardC']],
  // A vermilion gate over the road at both ends of the old quarter.
  things:[['toriiGreat',4480,0,0],['toriiGreat',23860,0,0],['pagoda',5120,-74,.3],['castle',6180,170,-.7],['torii',12905,-78,-1.1,2.3,-.7],
    ['shrine',9560,-54,1.2],['shrine',16850,60,-1.4],['shrine',23700,-64,1.57],['toriiRow',23560,-40,1.57]],
  rail:{from:20250,to:23650,l:19.6,h:9.6,low:8.2,cars:8,speed:31,tone:[.68,.68,.66],stations:[21300,22900]},
  places:[
    [900,'桜川町 · Sakuragawa','Cherry trees meet over the road by the river.'],
    [4300,'Old Capital','Through the great gate to the five-storey pagoda.'],
    [6000,'White Castle','The keep on its stone base above the tiled roofs.'],
    [8280,'Fujimi Pass','Out of the long bore onto the first viaduct.'],
    [12700,'Lakeside','A kilometre of bridge, a gate in the water and the snow cone.'],
    [17600,'Momiji Valley','Maples in full red between two tunnels.'],
    [21100,'Neon Street','Boards of light and a train overhead.']
  ],
  fronts:{rain:[[.7,8600,9100,11300,11800],[.45,17300,17600,18800,19100]],cover:[[.7,8300,8900,11500,12100],[.5,17100,17500,19000,19300]],damp:[[1,8800,9300,11900,12700],[.7,17500,17800,19400,20200]]}
}

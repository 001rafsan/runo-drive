// The capital from the airport to the river: the elevated expressway, the
// lake bridges, the metro overhead, the assembly, the memorial, the towers
// of Motijheel and the launches at the ghat.
import {winding} from '../maths.js'

const bends=[
  ...winding(1700,4100,{seed:13,turn:.26,length:360,gap:120,sharp:.0055,aim:.15}),
  ...winding(4200,8300,{seed:21,turn:.42,length:330,gap:80,sharp:.0072,aim:-.05}),
  ...winding(8400,11500,{seed:33,turn:.60,length:280,gap:40,sharp:.0092,aim:.2}),
  ...winding(11600,20200,{seed:49,turn:.32,length:360,gap:120,sharp:.0060,aim:.1}),
  ...winding(20300,22300,{seed:71,turn:.42,length:300,gap:60,sharp:.0080,aim:.45})
]
export const dhaka={
  id:'dhaka',name:'Dhaka City',bn:'ঢাকা',
  note:'বিমানবন্দর থেকে এলিভেটেড এক্সপ্রেসওয়ে, হাতিরঝিল, মাথার উপর মেট্রোরেল, সংসদ ভবন, শহীদ মিনার, মতিঝিলের টাওয়ার আর সদরঘাটের লঞ্চ।',
  terrain:'city',plain:3.6,wide:4.25,spare:['slate','aretes.webp'],dyes:true,
  water:'vec3(.055,.110,.100),vec3(.150,.225,.190)',
  sections:[
    {name:'Airport Road',label:'Arrivals',start:0},
    {name:'Expressway',label:'Over the city',start:4000},
    {name:'Hatirjheel',label:'The lake road',start:8000},
    {name:'Farmgate',label:'Under the metro',start:12000},
    {name:'Shahbag',label:'Flowers and books',start:16000},
    {name:'Sadarghat',label:'Down to the river',start:20000}
  ],
  finish:'Sadarghat',road:'Dhaka City',
  start:-.1,bends,bankMax:.044,
  elevation:[[-600,4.9],[0,4.9],[3500,4.9],[3900,6.2],[4350,15.5],[4800,17],[7300,17],[7800,14.5],[8250,6],[8800,5],[9150,8.6],[9500,8.6],[9900,5],[10350,8.6],[10700,8.6],[11100,5],[13500,5],[13780,7.6],[14050,12.6],[14600,12.6],[14870,7.6],[15150,5],[19000,5],[19280,7.6],[19550,12.6],[20050,12.6],[20320,7.6],[20600,5],[25200,5]],
  bridges:[[4060,8080],[9130,9530],[10340,10720],[13850,14800],[19350,20250]],
  tunnels:[],
  rivers:[
    {d:9330,width:230,skew:.35,wander:70,depth:3,reach:1500},
    {d:10530,width:220,skew:-.3,wander:64,depth:3,reach:1500},
    {d:23100,l:232,along:true,width:330,wander:0,depth:7,reach:1300,quay:true}
  ],
  yard:[[-300,1980,.9,-1]],clear:[[12200,12660,-1,112],[21880,24600,1,190]],basins:[[600,-120,1500,3.7,1],[2000,0,500,3.6,1],[12420,-120,420,3.6,1]],
  groves:[[8800,-120,300,.45],[10050,110,320,.45],[12860,-170,240,.42],[700,150,420,.42],[1500,170,360,.42],[16700,120,340,.5]],
  city:[[2050,4050,.85,'capital'],[4050,8150,1,'capital'],[8250,9050,.7,'capital'],[9620,10250,.6,'capital'],[10820,11900,.85,'capital'],[12860,16080,1,'capital'],[16600,20450,1,'capital'],[20450,24400,.95,'old_dhaka']],
  bazaars:[[21200,21700]],
  poles:false,
  rail:{from:11750,to:20900,l:19.8,h:17.6,low:12.4,cars:6,speed:22,tone:[.67,.665,.64],stations:[13080,15500,17300,18900]},
  gantries:[[420,'gantryA'],[3900,'gantryB'],[8330,'gantryC'],[11980,'gantryD'],[16060,'gantryE']],
  boards:[[1750,-1,'boardA'],[3300,1,'boardC'],[8700,1,'boardB'],[11200,-1,'boardA'],[21000,1,'boardC']],
  things:[['terminal',820,-128,0],['jet',210,-58,1.2],['jet',420,-64,1.35],['jet',640,-190,1.75],['jet',980,-190,1.7],['jet',1220,-62,1.8],['jet',1430,-60,1.65],['jet',1650,-70,1.5],
    ['assembly',12420,-112,Math.PI/2],['memorial',16340,-58,-Math.PI/2],['pinkPalace',22950,-58,-Math.PI/2],['shed',-90,-70,0],['shed',1830,-72,0],['shed',1890,-72,0],
    ['footbridge',2700,0,0],['footbridge',12080,0,0],['footbridge',16900,0,0],['footbridge',21120,0,0]],
  mosques:[[3560,-70],[11060,84],[20700,-74]],
  places:[
    [500,'বিমানবন্দর','Airliners on the apron behind the terminal.'],
    [5200,'এলিভেটেড এক্সপ্রেসওয়ে','Four kilometres above the roofs.'],
    [9000,'হাতিরঝিল','Curved bridges over the lake.'],
    [12250,'সংসদ ভবন','Raw concrete, circles and triangles in the water.'],
    [15350,'মেট্রোরেল','Trains run past above the traffic.'],
    [16240,'শহীদ মিনার','White frames and the red sun.'],
    [22100,'সদরঘাট','The pink palace and the launches of the Buriganga.']
  ],
  fronts:{rain:[[.6,8300,8800,10900,11500]],cover:[[.6,8000,8600,11200,11900]],damp:[[1,8500,9000,11600,12600]]}
}

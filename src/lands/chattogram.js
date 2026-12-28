// The port city: towers of the centre, green hills with a lake, the docks,
// the sea drive at Patenga, the tunnel under the Karnaphuli and the quiet
// beach on the far side with its lighthouse.
import {winding} from '../maths.js'

const bends=[
  ...winding(260,3900,{seed:7,turn:.34,length:340,gap:90,sharp:.0066,aim:.1}),
  ...winding(3960,7900,{seed:19,turn:.60,length:280,gap:46,sharp:.0095,aim:-.1}),
  [8000,8420,.32],[11500,11960,.42],
  ...winding(12000,15900,{seed:31,turn:.20,length:420,gap:150,sharp:.0040,aim:.55}),
  [17100,18300,.30],
  ...winding(19300,23700,{seed:47,turn:.34,length:360,gap:90,sharp:.0062,aim:.25})
]
export const chattogram={
  id:'chattogram',name:'Chattogram Port City',bn:'চট্টগ্রাম',
  note:'জিইসি মোড় থেকে পাহাড়ি রাস্তা, জাহাজঘাটার ক্রেন আর কন্টেইনার, পতেঙ্গার সাগরপাড়, কর্ণফুলীর নিচের টানেল, শেষে পারকি সৈকতের বাতিঘর।',
  terrain:'port',wide:4.25,spare:['slate','aretes.webp'],dyes:true,
  water:'vec3(.050,.140,.140),vec3(.135,.290,.262)',
  sections:[
    {name:'GEC Circle',label:'City centre',start:0},
    {name:'Batali Hill',label:'The green hills',start:4000},
    {name:'The Port',label:'Cranes and ships',start:8000},
    {name:'Patenga',label:'The sea drive',start:12000},
    {name:'Karnaphuli Tunnel',label:'Under the river',start:16000},
    {name:'Parki Beach',label:'Casuarina coast',start:20000}
  ],
  finish:'Parki Lighthouse',road:'Chattogram Port City',
  start:-.3,bends,follow:{window:130,lift:1.25,limit:.046,ease:46},bankMax:.046,
  basins:[[600,0,1500,5],[2300,0,1500,5],[3500,0,900,6],[8500,0,1100,4]],
  levels:[[8260,8360,4.4],[8740,11180,13.8],[11620,15900,4.4],[16960,18560,-17.4],[19700,24600,4.6]],
  bridges:[[8620,11300]],tunnels:[[16720,18800]],trench:[[16480,16720],[18800,19040]],portal:[.62,.60,.55],
  rivers:[
    {d:17760,width:980,skew:.06,wander:60,depth:7.4,harbour:true},
    {d:9850,l:-345,along:true,width:300,wander:0,reach:1420,depth:11,quay:true},
    {d:5830,l:225,along:true,width:230,wander:30,reach:360,depth:4,lake:true}
  ],
  coast:{from:11700,to:24600,side:1,axis:.44,open:3,depth:12,
    offsets:[[11700,420],[12200,96],[13400,62],[15600,58],[16300,130],[17000,420],[18600,420],[19600,150],[20600,74],[22600,58],[24600,66]]},
  yard:[[8350,11350,.85]],belts:[[20250,24600,-1],[20250,24600,1,.12]],clear:[[12080,16250,1],[20500,24600,1]],
  groves:[[4700,-160,520,.62],[5500,-200,560,.6],[6500,180,560,.62],[7200,-160,520,.58],[12200,-260,460,-.4]],
  city:[[-80,3850,.95,'port'],[4000,4500,.4],[7500,8250,.6],[15300,15950,.35]],
  bazaars:[[7200,7520],[14900,15240],[19700,20060]],
  lamps:[[-200,4300],[7200,16480],[19040,20300],[22600,24400]],
  gantries:[[420,'gantryA'],[4060,'gantryB'],[8060,'gantryC'],[12000,'gantryD'],[16060,'gantryE']],
  boards:[[800,-1,'boardA'],[2100,1,'boardC'],[4300,-1,'boardB'],[7900,1,'boardA'],[12300,-1,'boardB'],[15200,-1,'boardC'],[19500,-1,'boardA']],
  things:[['tanks',8260,70,.1],['tanks',11700,-70,0],['lighthouse',23880,46,0],['jet',13150,-250,1.2]],
  mosques:[[3380,-72],[7360,90],[20250,-84]],
  places:[
    [900,'জিইসি মোড়','Glass towers and shop signs over ten lanes of trouble.'],
    [5200,'বাটালি হিল','The road climbs through trees with the lake below.'],
    [9500,'চট্টগ্রাম বন্দর','The expressway climbs over blue and red cranes and ships from everywhere.'],
    [12900,'পতেঙ্গা','Five lanes beside the open sea.'],
    [16620,'কর্ণফুলী টানেল','Down between the walls and under the river.'],
    [22600,'পারকি সৈকত','Casuarinas, sand and moon boats.']
  ],
  fronts:{rain:[[.6,12200,12800,15400,16200]],cover:[[.7,11800,12400,16000,16700],[.4,20800,21200,22300,22700]],damp:[[1,12400,13000,16300,16700]]}
}

// Sylhet: from the tea gardens of Srimangal through the rain forest and
// the town with its red bridge to the stone river at Jaflong, under the
// hills. The road follows the ground; only bridges have heights of their own.
import {winding} from '../maths.js'

const bends=[
  ...winding(160,3900,{seed:11,turn:.46,length:300,gap:70,sharp:.0078,aim:.1}),
  ...winding(3950,8000,{seed:23,turn:.62,length:270,gap:40,sharp:.0098,aim:.35}),
  ...winding(8060,11900,{seed:37,turn:.42,length:330,gap:90,sharp:.0072,aim:.05}),
  ...winding(12000,13500,{seed:41,turn:.20,length:320,gap:120,sharp:.005,aim:-.05}),
  ...winding(14700,20000,{seed:59,turn:.44,length:340,gap:70,sharp:.0076,aim:-.2}),
  ...winding(20060,23600,{seed:67,turn:.55,length:280,gap:60,sharp:.0090,aim:.15})
]
export const sylhet={
  id:'sylhet',name:'Sylhet Tea Valley',bn:'সিলেট চা বাগান',
  note:'শ্রীমঙ্গলের চা বাগান, লাউয়াছড়া বন, সুরমার লাল সেতু আর হাওর পেরিয়ে পাহাড়ের নিচে জাফলং। আঁকাবাঁকা পাহাড়ি রাস্তা, পাঁচ লেন।',
  terrain:'tea',wide:4.25,spare:['slate','aretes.webp'],
  water:'vec3(.045,.165,.150),vec3(.120,.300,.265)',
  sections:[
    {name:'Srimangal',label:'Tea gardens',start:0},
    {name:'Lawachara',label:'Rain forest',start:4000},
    {name:'Moulvibazar',label:'The low tilas',start:8000},
    {name:'Surma Bridge',label:'The red bridge',start:12000},
    {name:'Jaintapur',label:'Tea and haor',start:16000},
    {name:'Jaflong',label:'Stone river',start:20000}
  ],
  finish:'Jaflong',road:'Sylhet Tea Valley',
  start:0,bends,follow:{window:150,lift:1.25,limit:.05,ease:44},bankMax:.046,
  levels:[[9080,9420,9.2,260],[13720,14240,14.2,420],[17560,17980,9.6,260],[21900,22240,11.5,320]],
  bridges:[[9090,9410],[13740,14220],[17570,17970],[21910,22230]],
  tunnels:[],towns:[],lamps:[[-200,300],[3200,3640],[8240,8620],[12200,15300],[15600,16020],[20240,20680],[23240,24400]],
  rivers:[
    {d:9250,width:120,skew:.2,wander:44,depth:2.8},
    {d:13980,width:250,skew:-.12,wander:52,depth:4},
    {d:17770,width:210,skew:.25,wander:90,depth:2.2,chars:true},
    {d:22070,width:170,skew:-.3,wander:64,depth:2,stones:true}
  ],
  through:[[13800,14160,'red']],
  groves:[[4300,-300,700,.62],[4900,260,760,.66],[5600,-240,800,.7],[6300,200,800,.68],[7000,-200,760,.66],[7600,160,700,.6],
    [13300,0,620,-.5],[14700,0,560,-.4]],
  estates:[[900,-200,700,1],[2100,160,800,1],[3100,-120,700,1],[10400,200,800,1],[16500,-150,800,1],[18700,160,760,1]],
  city:[[12350,13640,.62],[14330,15300,.5]],
  bazaars:[[3300,3560],[8300,8560],[15700,15960],[20300,20620],[23300,23700]],
  gantries:[[420,'gantryA'],[4060,'gantryB'],[8060,'gantryC'],[13480,'gantryD'],[20060,'gantryE']],
  boards:[[780,-1,'boardA'],[2440,1,'boardB'],[8900,-1,'boardC'],[12500,1,'boardA'],[15500,-1,'boardB'],[19400,1,'boardC'],[22700,-1,'boardA']],
  things:[['factory',1540,-118,0],['factory',10900,128,Math.PI],['clock',13600,-34,0],['factory',18900,-130,0]],
  mosques:[[3420,-70],[12900,88],[15820,-84]],
  places:[
    [820,'শ্রীমঙ্গল চা বাগান','Rows of clipped tea under tall shade trees.'],
    [1380,'চা কারখানা','The long white factory where the leaf is dried.'],
    [5480,'লাউয়াছড়া বন','Rain forest closes over both sides of the road.'],
    [10300,'মাধবপুরের টিলা','Low round hills, tea to the very top.'],
    [13560,'সুরমার লাল সেতু','The red steel bridge into the old town.'],
    [17440,'হাওরের সেতু','Open water and sand banks to the horizon.'],
    [21760,'জাফলং','Boats and stones in the clear river below the hills.']
  ],
  fronts:{rain:[[.8,4500,5000,7300,7900],[.5,18200,18500,19300,19600]],cover:[[.8,4200,4800,7600,8100],[.6,18000,18400,19500,19900]],damp:[[1,4700,5200,7900,8800],[.7,18400,18700,19900,20600]]}
}

// Mawa Expressway: from the edge of Dhaka over the Buriganga and the
// Dhaleshwari, through the toll plaza, across the Padma and on to the
// interchange at Bhanga, where the road loops under itself and the race
// ends on the great roundabout. Distances in metres along our own lane.
// The proportions are ours: the real bridge is longer than this one.
export const mawa={
  id:'mawa',name:'Mawa Expressway',bn:'মাওয়া এক্সপ্রেসওয়ে',
  note:'ঢাকা থেকে বুড়িগঙ্গা, ধলেশ্বরী, টোল প্লাজা আর পদ্মা সেতু পেরিয়ে ভাঙ্গা চত্বর ঘুরে শেষ। পাঁচ লেনের একমুখী রাস্তা।',
  terrain:'delta',wide:4.25,spare:['slate','aretes.webp'],
  water:'vec3(.085,.170,.155),vec3(.205,.290,.245)',
  kerb:[23500,24160],
  sections:[
    {name:'Dhaka',label:'City edge',start:0},
    {name:'Keraniganj',label:'The two rivers',start:4000},
    {name:'Sreenagar',label:'Toll plaza',start:8000},
    {name:'Padma Bridge',label:'Mid river',start:12000},
    {name:'Shibchar',label:'Char country',start:16000},
    {name:'Bhanga',label:'The interchange',start:20000}
  ],
  finish:'Bhanga Chattar',road:'Mawa Expressway',
  bends:[
    [180,760,.34],[980,1460,-.22],[1620,2240,-.38],[2380,2960,.30],[3150,3820,.27],
    [4120,4760,-.44],[4900,5480,.36],[5600,6140,.22],[6560,6920,-.34],[7420,8060,.41],
    [8180,8760,-.31],[8900,9560,-.24],[9700,10180,.25],
    [10900,11700,-.30],[12100,13500,.34],[14200,15700,-.36],[15950,16800,.28],
    [16960,17560,.42],[17660,18260,-.36],[18740,19360,-.33],[19520,20060,.38],[20160,20760,.24],
    [21300,21900,-.28],[21980,22420,.17],
    // Off to the left, three quarters of a circle down to the plain, back
    // underneath the viaduct and clockwise round the chattar.
    [22690,22800,-.17,.5],[22800,23330,-4.5424,.13],[23436,23512,-.60,.4],[23512,24104,5.95,.05],
    [24104,24190,-.95,.4]
  ],
  elevation:[
    [-1700,5],[-400,5.1],[0,5.1],[420,5.4],[760,8],[1010,14.2],[1230,16.4],[1450,14],[1720,7.6],[2040,5.4],[2520,5.6],[2700,9.2],
    [2840,12.4],[3000,12.2],[3180,8.4],[3380,5.6],[4100,5],[5000,5.2],[5820,5.2],[6080,9],[6300,12.8],[6520,9.4],[6740,7.4],[6950,10.2],[7150,14.2],
    [7360,10],[7600,5.8],[8100,5.1],[8700,5.2],[8880,9.4],[9010,12.2],[9140,9.8],[9340,5.6],[9900,5.1],[10700,5.2],[11000,8.2],[11400,18.5],
    [11750,26.6],[12200,28.6],[13850,30.2],[15500,28.6],[15950,26.6],[16300,18.6],[16700,8.4],[16960,5.4],[17700,5],[18160,5.8],[18330,10.6],
    [18475,13.6],[18620,10.8],[18800,6],[19300,5],[20600,5.1],[20860,8.6],[21050,12.4],[21240,8.8],[21460,5.4],[22000,5.4],[22240,8.6],
    [22480,12.5],[22700,12.6],[22870,12.5],[23000,10.1],[23160,5.8],[23280,3.5],[23380,3.02],[23480,3],[24000,3],[25000,3],[27000,3]
  ],
  bankMax:.034,
  bridges:[[880,1580],[2700,3110],[6050,6540],[6910,7390],[8850,9170],[11000,16720],[18270,18680],[20850,21250],[22290,23090]],
  tunnels:[],
  towns:[],
  // The other carriageway keeps us company until the slip road leaves.
  twin:[[-1700,22660]],
  // Water crossing the line of the road: centre station, width, skew and
  // how far the course wanders.
  rivers:[
    {d:1230,width:470,skew:.16,wander:46,depth:4.4},
    {d:6300,width:300,skew:-.24,wander:52,depth:3.6},
    {d:7150,width:260,skew:.12,wander:60,depth:3.6},
    {d:13850,width:4180,skew:.05,wander:190,depth:6.2,chars:true},
    {d:18475,width:250,skew:-.2,wander:70,depth:3.8}
  ],
  truss:[11750,15950],
  // The expressway itself goes on past the slip road, first on its viaduct.
  roads:[
    {d:22660,from:0,to:2300,left:9.42,right:31.42,profile:[[0,12.6],[470,12.4],[860,5.2],[2300,5]],bridge:[-60,640],twin:true},
    {d:23760,l:-3,turn:-1.72,from:12,to:1500,left:9.3,right:9.3,profile:[[0,3],[200,3],[600,4.2],[1500,4]]}
  ],
  plain:1.55,
  knot:[22000,25600],
  city:[[-1700,840,1],[1660,3650,.6],[4300,5200,.16]],
  bazaars:[[3760,4040],[5360,5640],[7700,7940],[9580,9860],[17180,17420],[19660,19980],[21560,21840]],
  places:[
    [1040,'বুড়িগঙ্গা সেতু','Boats on the Buriganga and the towers of Dhaka behind you.'],
    [3780,'কেরানীগঞ্জ বাজার','A market row, rickshaws and tea stalls below the bank.'],
    [6120,'ধলেশ্বরী সেতু','Two long bridges, one after the other, over the Dhaleshwari.'],
    [10060,'টোল প্লাজা','Slow down, choose a lane and pay the toll.'],
    [11620,'পদ্মা সেতুতে ওঠা','The approach viaduct climbs to the first steel span.'],
    [13760,'পদ্মার মাঝখানে','Launches, sand barges and chars, thirty metres below.'],
    [17120,'শিবচর','Mustard and paddy on both sides of the bank.'],
    [21960,'ভাঙ্গা ইন্টারচেঞ্জ','Keep left for the loop under the viaduct.'],
    [23420,'ভাঙ্গা চত্বর','Round the water lily to the finish.']
  ],
  gantries:[[420,'gantryA'],[5520,'gantryB'],[9720,'gantryC'],[10820,'gantryD'],[22200,'gantryE']],
  boards:[[660,-1,'boardC'],[1880,-1,'boardA'],[4460,-1,'boardB'],[8420,-1,'boardA'],[10080,-1,'boardB'],[17660,-1,'boardC'],[20480,-1,'boardA'],[21700,-1,'boardB']],
  toll:10320,
  chattar:{d:23800,l:94.5},
  kilns:[[4720,250],[5080,-300],[7880,-270],[19160,280],[20180,-260]],
  mosques:[[3900,-74],[8260,-92],[17300,-88],[19820,-80]],
  pylons:[[3700,16900,340,175]],
  fronts:{rain:[[.72,17650,18050,19500,20050]],cover:[[.8,17250,18050,19700,20500]],damp:[[1,17800,18300,20400,21400],[.35,3900,4400,6000,6600]]}
}

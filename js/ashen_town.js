/* Ashenhold’s streets, residents, services, local homes and optional quests. */
const ASHEN_TOWN=(()=>{
 const A=ASHENHOLD,{D,state,ore,give,item,award,say,note,scene,interact,npc,dialogue}=A;
 const {point,prop,draw,time}=ASHEN_ART,buildings=ASHEN_MAPS.buildings;
 const {hubAt}=ASHEN_MAPS;
 const people={
  yara:['Yara','The forge comes first. Talk to me when you are ready to work the fire.',[9.2,5.7],
   ['The Flame That Never Dies','The Shattered Forge','Heart of the Forgemaster'],[13,15,20]],
  orin:['Orin','A good blade starts with patience and a cool head.',[17.1,5.8],
   ['The Perfect Alloy','The Tempered Secret','The Master’s Legacy'],[12,17,20]],
  bessa:['Bessa','Eat something warm before you take the road.',[3.1,7.7],
   ['A Meal Before the March','Hearth for the Miners','Feast of the Flame'],[13,14,20]],
  dren:['Dren','Listen to the lift before you touch the brake.',[4.1,15.7],
   ['Voices Beneath the Stone','The Missing Shipment','The Deep Vein'],[14,16,17]],
  talla:['Talla','The wagons are ready when the road is.',[24.2,21.65],
   ['The Last Caravan','Road of Embers','Trade Restored'],[11,16,18]],
  sera:['Sera','The ash has kept a record. We only have to read it.',[17.7,5.8],
   ['History Written in Ash','The Drowned Records','The First Witness'],[18,19,20]],
  varric:['Varric','A good guard brings everyone home.',[24.85,4.72],
   ['Hold the Emberline','The Fallen Guard','Oath of the Last Captain'],[14,19,20]]
 };
 const owner={12:'orin',13:'yara',14:'dren',15:'yara',16:'talla',17:'yara',18:'sera',19:'dren',20:'yara'};
 const recipes=[
  ['Cinder Stew',50,40],['Miner’s Broth',65,55],['Bellows Bread',75,68],['Regent’s Supper',100,95]
 ];
 const equipment={
  cinderfang:{title:'Cinderfang Greatsword',k:'w',b:'sword',gold:960,shards:6,stats:{dmg:1.31,spd:.88,reach:1.18},desc:'Cinder ore and iron. The Emberforged set builds heat from consecutive strikes.'},
  emberforged_mail:{title:'Emberforged Plate',k:'a',b:'heavy',gold:830,shards:5,stats:{hp:42,def:.095,move:-.04},desc:'Helmet, plate, gauntlets and boots in one armor slot.'}
 };
 Object.assign(GEAR.NAMED,equipment);
 const oldGearIcon=GEAR.icon;
 GEAR.icon=function(gear){
  if(equipment[gear?.pattern])return ASHEN_ART.icon('gear_set_emberforged',gear.k==='w'?4:1);
  return oldGearIcon.apply(this,arguments);
 };
 const festival=()=>state(20).complete&&(SAVE.day||1)%4===0;
 const fragments=()=>D().fragments??={};
 const lit=id=>state(id).complete;
 function linesFor(stars){return stars+' of 5 stars'}
 function offerChains(id){
  const [name,, ,titles,conditions]=people[id],level=D().personal?.[id]??0;
  if(level>=3)return null;
  const cost=level+1,chapter=conditions[level];
  return {label:titles[level],fn:()=>dialogue(id,name,lit(chapter)?
   'Bring '+cost+' cinder ore to finish this commission.':'Come back after Chapter '+chapter+'. This commission will wait.',[
   {label:'Deliver cinder ore',disabled:!lit(chapter)||ore()<cost,fn:()=>{
    const stages=D().personal??={};
    if((stages[id]??0)!==level||!lit(chapter)||ore()<cost)return;
    ore(-cost);stages[id]=level+1;SAVE.gold+=120+level*90;SAVE.shards+=level;
    if(id==='dren'&&level===0)fragments().depot=true;
    if(id==='orin'&&level===2)give('alloy');
    note(titles[level],'Commission complete.');
   }}
  ])};
 }
 function dispatch(id){
  if(id==='supplies')return supplies();
  if(!people[id])return;
  const [name,speech]=people[id],choices=[],m=A.current();
  if(m&&m.n>11&&owner[m.n]===id){
   if(m.n===17&&!item('pattern'))choices.push({label:'Visit Brannoc for the bellows pattern',fn:A.goHome});
   else choices.push({label:'Set out for '+m.place,fn:()=>A.start(m.n)});
  }
  const witness=AUREL_CAMPAIGN.witnessOption(id);if(witness)choices.unshift(witness);
  if(id==='yara'&&AURELHAVEN.D().ending)choices.push(AUREL_CAMPAIGN.endingNews(name,'Ashenhold'));
  if(id==='yara'&&lit(13))choices.push({label:'Use the workshop',fn:forge});
  if(id==='orin')choices.push({label:'View equipment commissions',fn:forge});
  if(id==='bessa')choices.push({label:'Order a meal or rest',fn:meals});
  if(id==='varric'&&lit(14))choices.push({label:'Enter Emberguard Bastion',fn:()=>A.start('defense')});
  if(id==='dren'&&lit(17)){
   choices.push({label:'Hunt in the Obsidian Vein',fn:()=>A.start('elites')},
    {label:'Study Gorvath’s trail',fn:()=>dialogue('dren','Dren','Defeat ten elite Magma Husks in the vein, then light three braziers in the hollow. Progress '+(D().eliteHusks??0)+' / 10.',[
     {label:'Enter Gorvath’s Hollow',disabled:(D().eliteHusks??0)<10,fn:()=>A.start('titan')}
    ])});
  }
  if(id==='sera'&&lit(18))choices.push({label:'Study the Burning Depths map',fn:treasure});
  if(id==='sera'&&lit(20))choices.push({label:'Read the Silverrun route',fn:()=>REEDHAVEN.openRoute()});
  const personal=offerChains(id);if(personal)choices.push(personal);
  dialogue(id,name,speech,choices);
 }
 function supplies(){
  const cost=55;
  dialogue('talla','General Supplies','Draughts for the road. '+goldStr(),[
   {label:'Healing draught · 55 crowns',disabled:!canPay(cost),fn:()=>{
    if(!canPay(cost))return;pay(cost);SAVE.potions=(SAVE.potions??0)+1;save();sfx('buy');supplies();
   }},
   {label:'Trail provisions · 30 crowns',disabled:!canPay(30)||!!SAVE.supplies?.rations,fn:()=>{
    if(!canPay(30)||SAVE.supplies?.rations)return;pay(30);(SAVE.supplies??={}).rations=1;save();supplies();
   }}
  ],'Caravan goods');
 }
 function forge(){
  const options=Object.entries(equipment).map(([id,spec],i)=>{
   const fuel=i?6:8;
   return {label:spec.title+' · '+spec.gold+' crowns, '+spec.shards+' shards, '+fuel+' ore',
    disabled:!lit(17)||ore()<fuel||!canPay(spec.gold,spec.shards)||GEAR.D().items.some(g=>g.pattern===id),fn:()=>{
     if(ore()>=fuel&&GEAR.buyNamed(id)){ore(-fuel);save();forge()}
    }};
  });
  dialogue('orin','Orin',(lit(17)?'The kiln is hot enough for Emberforged steel.':'Restore the Sleeping Kiln to unlock Emberforged steel.')+' Cinder ore: '+ore()+'.',options,'Equipment workshop');
 }
 function meals(){
  dialogue('bessa','Bessa','Have a bowl before you go. '+goldStr(),[
   ...recipes.map(([name,cost,hp],i)=>({label:name+' · '+cost+' crowns',disabled:!canPay(cost)||i===3&&!lit(20),fn:()=>{
    if(!canPay(cost))return;pay(cost);healP(hp);save();sfx('buy');meals();
   }})),
   {label:'Rest until morning',fn:rest}
  ],'Cinder Hearth Inn');
 }
 function rest(){
  const hour=VILLAGE_LIFE.hour();VILLAGE_LIFE.advanceHours((30-hour)%24||24);
  healP(P.maxHp);note('Day '+SAVE.day,'You wake rested in Ashenhold.');
 }
 function travel(){
  if(RUN)return;
  dialogue('vaeron','Vaeron','The waygate is free. A Wayfarer projection takes you directly across the regional boundary for 500 crowns.',[
   {label:'Travel to Thornwick · 500 crowns',disabled:!canPay(500),fn:()=>{if(canPay(500)&&!G.fadeDir){pay(500);A.goHome()}}},
   {label:'Walk to the free gate',fn:()=>say('Ashenhold waygate','The portal is south of the forge.')},
   ...(window.DEV_TRAVEL?.options('ashen',[{label:'Thornwick'}])??[])
  ],'Wayfarer Station');
 }
 function treasure(){
  const bits=fragments();
  const count=['depot','pocket','archive'].filter(id=>bits[id]).length;
  dialogue('sera','Sera',count+' of 3 Burning Depths map fragments. Look in the mine depot, the Ember Pocket, and this archive.',[
   {label:'Recover the archive fragment',disabled:!lit(18)||bits.archive,fn:()=>{bits.archive=true;save();treasure()}},
   {label:'Recover the depot fragment',disabled:!lit(14)||bits.depot,fn:()=>{bits.depot=true;save();treasure()}},
   {label:'Reconstruct the map and enter the vault',disabled:count<3,fn:()=>{if(count===3){give('burning_map');save();A.start('vault')}}}
  ]);
 }
 function merchant(){
  const choices=[
   {label:'Buy cinder ore · 120 crowns',disabled:!canPay(120)||(D().merchantDay===SAVE.day),fn:()=>{
    if(!canPay(120)||D().merchantDay===SAVE.day)return;pay(120);ore(3);D().merchantDay=SAVE.day;save();merchant();
   }},
   {label:'Buy a depot fragment · 220 crowns',disabled:fragments().depot||!canPay(220),fn:()=>{
    if(fragments().depot||!canPay(220))return;pay(220);fragments().depot=true;save();merchant();
   }}
  ];
  const stage=D().zareth??0;
  if(stage<3)choices.push({label:['The Nameless Merchant','Relics of Forgotten Worlds','The Collector’s Secret'][stage],
   disabled:stage===1&&!item('pocket_relic')||stage===2&&!item('burning_map'),fn:()=>{
    if((D().zareth??0)!==stage)return;
    D().zareth=stage+1;ore(2);note('The Collector','New clues are written in your journal.');
   }});
  dialogue('zareth','Zareth','Only a few goods today. Look for me by the old mine when the carts are quiet.',choices);
 }
 function contract(kind){
  const contracts=D().contracts??={},day=SAVE.day||1,cycle=Math.floor((day-1)/3);
  const accepted=contracts[kind],bounty=kind==='bounty',kills=D().kills?.cinder_beetle??0,goal=bounty?20:3;
  const canClaim=accepted?.active&&(bounty?kills-accepted.start>=goal:ore()>=goal);
  const text=bounty?'Hunt twenty Cinder Beetles in the Glass Road or Emberguard.':'Deliver three cinder ore to the forge.';
  dialogue(bounty?'varric':'yara',bounty?'Bounty Board':'Noticeboard',text,[
   {label:'Accept',disabled:!!accepted?.active||accepted?.paid===cycle,fn:()=>{
    if(contracts[kind]?.active||contracts[kind]?.paid===cycle)return;
    contracts[kind]={active:true,start:kills,paid:accepted?.paid};save();contract(kind);
   }},
   {label:bounty?'Claim · '+Math.max(0,kills-(accepted?.start??kills))+' / '+goal:'Deliver ore',disabled:!canClaim,fn:()=>{
    if(!contracts[kind]?.active||!(bounty?(D().kills?.cinder_beetle??0)-accepted.start>=goal:ore()>=goal))return;
    if(!bounty)ore(-goal);contracts[kind]={paid:cycle};
    SAVE.gold+=bounty?650:370;note('Contract paid','Check the boards again in a few days.');
   }},
   {label:'Abandon',disabled:!accepted?.active,fn:()=>{delete contracts[kind];save();contract(kind)}},
   ...(!bounty?VILLAGE_CONTRACTS.option('ashenhold'):[])
  ]);
 }
 function mailbox(){
  const letters=[['first','Talla','The ore trail','The caravan now docks by the south gate.',D().discovered],
   ['forge','Yara','The kiln is ready','Orin is taking Emberforged commissions.',lit(17)],
   ['festival','Bessa','Festival of Eternal Flame','Visit on every fourth day for the forge exhibition and duels.',lit(20)]];
  const mail=D().mail??={};
  dialogue('talla','Mailbox','Letters arrive as the region changes.',letters.filter(x=>x[4]).map(([id,from,title,body])=>({
   label:(mail[id]?'':'New · ')+from+' · '+title,fn:()=>{mail[id]=true;save();dialogue('talla',from,body,[{label:'Back to letters',fn:mailbox}])}
  })));
 }
 function storage(){
  const shelf=(SAVE.sharedStorage??={}).gear??=[];
  const gear=GEAR.D(),storable=gear.items.filter(i=>i.uid!==gear.w&&i.uid!==gear.a);
  const transfer=(item,from,to)=>{
   const ix=from.indexOf(item);if(ix<0)return;
   to.push(from.splice(ix,1)[0]);save();storage();
  };
  dialogue('talla','Shared gear chest','Equipment stored here is shared between Ashenhold and Thornwick.',[
   ...storable.slice(0,6).map(i=>({label:'Store '+GEAR.name(i),fn:()=>transfer(i,gear.items,shelf)})),
   ...shelf.slice(0,6).map(i=>({label:'Take '+GEAR.name(i),disabled:gear.items.length>=GEAR.CAP,
    fn:()=>{if(gear.items.length<GEAR.CAP)transfer(i,shelf,gear.items)}}))
  ]);
 }
 const oldInterior=buildInterior;
 buildInterior=function(id){
  const sc=oldInterior.apply(this,arguments);
  if(id==='home'&&D().discovered){
   sc.inter.push({x:559,y:347,range:54,label:'Open',name:'Shared gear chest',fn:storage});
   sc.inter.push({x:153,y:352,range:54,label:'Read',name:'Shared mailbox',fn:mailbox});
  }
  return sc;
 };
 function book(){
  const ids=Object.keys(D().kills??{});
  dialogue('sera','World Bestiary',ids.length?'Records for the creatures you’ve fought in Emberwake.':'The Emberwake pages are blank.',ids.map(id=>({
   label:(EDEF[id]?.name??id)+' · '+D().kills[id],fn:()=>dialogue('sera',EDEF[id]?.name??id,
    'Recorded kills: '+D().kills[id]+'. '+(EDEF[id]?.boss?'Regional guardian.':'Native to the Emberwake Highlands.'))
  })));
 }
 function report(){
  const m=A.current();
  dialogue('talla','Pilgrim posting',m?m.hint:'Ashenhold has been restored. Read Sera’s Silverrun records before leaving.',[
   ...(m&&m.n>11?[{label:'Set out for '+m.place,disabled:m.n===17&&!item('pattern'),fn:()=>A.start(m.n)}]:[]),
   {label:'Revisit a cleared route',fn:()=>dialogue('talla','Cleared routes','Choose a route to explore.',A.story.filter(x=>x.n>11&&lit(x.n)).map(x=>({
    label:x.place,fn:()=>A.start(x.n)
   })))},
   {label:'World Bestiary',fn:book}
  ]);
 }
 function door(id){
  return ()=>transition(()=>{A.present(build(id));G.banner=null});
 }
 function doorway([asset,,x,y,width]){
  const offset={emberforge:-.044,guardhouse:-.042,caravan_depot:-.035,wayfarer:-.033}[asset]??0;
  return [x+offset*width/96,y];
 }
 function returnToDoor(id){
  const [x,y]=doorway(buildings.find(building=>building[5]===id));
  A.arrive(false,[x,y+.58]);
 }
 function enterHall(region){
  if(G.fadeDir)return;
  transition(()=>{ASTRAVALE.present(hall(region));G.banner=null});
 }
 function leaveHall(region){
  if(region==='ashenhold')return returnToDoor('aldren');
  if(region==='reedhaven')return REED_TOWN.leaveHall();
  if(region==='astravale')return ASTRA_TOWN.leaveHall();
  if(region==='aurelhaven')return AUREL_TOWN.leaveHall();
  transition(()=>{
   enterVillage();
   P.x=THORNWICK_HALL.x;P.y=THORNWICK_HALL.y+35;snapCamera();save();
  });
 }
 const previousVillage=enterVillage;
 enterVillage=function(){
  const result=previousVillage.apply(this,arguments),sc=G.scene;
  if(sc.type!=='village'||sc.regionalHall)return result;
  sc.regionalHall=true;
  if(!sc.hallApproach){sc.hallApproach=true;sc.bg=renderVillageBg();}
  const {x,y,width}=THORNWICK_HALL;
  sc.props.push({y,draw(){
   if(!inView(x,y,260))return;
   shadow(x,y-1,width*.47,15,.24);
   shadow(x,y-2,width*.43,7,.38);
   draw('bld_hall_thornwick',0,x,y,width);
  }});
  sc.walls.push({x:x-81,y:y-68,w:162,h:68});
  sc.inter.push({x,y:y+22,range:60,name:'Hall of Legends',label:'Enter',fn:()=>enterHall('thornwick')});
  return result;
 };
 function buildHub(map){
  const sc=scene(map,false);
  const setProp=(asset,index,at,width,foot,opt)=>prop(sc,asset,index,hubAt(at),width,foot,opt);
  const setInteraction=(at,label,name,fn,range)=>interact(sc,hubAt(at),label,name,fn,range);
  const check=()=>D().gate?dialogue('vaeron','Ashenhold waygate','The return passage to Thornwick is free.',[
   {label:'Return to Thornwick',fn:A.goHome},
   ...(REEDHAVEN.unlocked()?[{label:REEDHAVEN.complete(21)?'Travel to Reedhaven':'Follow the Silverrun route',fn:REEDHAVEN.openRoute}]:[]),
   ...(window.DEV_TRAVEL?.options('ashen',[{label:'Thornwick'},{label:'Reedhaven'}])??[])
  ]):A.activate();
  setProp('pilgrim_gate_ash',0,[13,20.6],232,0,{glow:'#e19258',foundation:true,landing:true});
  setInteraction([13,21.1],D().gate?'Use':'Activate','Ashenhold waygate',check);
  setProp('bld_ash_gate',0,[24.88,7.76],325,80,{foundation:true,landing:true});
  setInteraction([24.88,8.24],'Read','Glass Road gate',report,60);
  for(const building of buildings){
   const [asset,name,x,y,width,role]=building;
   prop(sc,'bld_ash_'+asset,0,[x,y],width,0,{foundation:true,landing:true,flip:role==='home_talla'||role==='home_sera'});
   const pos=point([x,y]);
   sc.walls.push({x:pos.x-width*.36,y:pos.y-width*.38,w:width*.72,h:width*.38});
   const use=role==='cottage'?door('cottage'):role==='aldren'?()=>enterHall('ashenhold'):role==='vaeron'?travel:
    role==='hammer'?()=>ASHEN_HAMMER.menu():role.startsWith('home_')?door(role):
    role==='varric'&&!lit(14)?()=>say(name,'Captain Varric is missing. Ask Dren at the Mining Office.'):()=>dispatch(role);
   const [doorX,doorY]=doorway(building);
   interact(sc,[doorX,doorY+.39],'Enter',name,use,58);
   if(role==='cottage'||role.startsWith('home_')||role==='aldren'){
    const at=point([doorX,doorY]);
    sc.zones.push({x:at.x-25,y:at.y+7,w:50,h:25,onEnter:use});
   }
   if(people[role]&&(role!=='varric'||lit(14))){
    const actor=npc(sc,role,people[role][0],[x+.87,y+.85],()=>dispatch(role));
    actor.id=role;actor.work=point([x+.87,y+.85]);actor.home=point(hubAt(people[role][2]));
   }
  }
  setProp('ash_boards',0,[11,12.83],113,37);
  setProp('ash_boards',1,[16.4,12.8],115,40);
  setInteraction([11,12.83],'Read','Noticeboard',()=>contract('notice'),58);
  setInteraction([16.4,12.8],'Read','Bounty Board',()=>contract('bounty'),58);
  setProp('vaeron_signpost',0,[14.18,17.2],84,22);
  setInteraction([14.18,17.2],'Read','Pilgrim posting',report,58);
  setProp(()=>lit(13)?'ash_furnace':'ash_furnace_states',()=>lit(13)?time(5)%4:0,[15.58,10.52],142,55,{foundation:true});
  setProp('ash2_props',6,[15.98,11.12],68,28);
  setProp('ash2_props',7,[15.02,10.96],68,26);
  setProp('ash_lift',()=>lit(14)?time(3)%4:0,[3.8,5],134,44);
  setProp('ash_rails_states',()=>lit(14)?1:0,[4.4,10.26],232,91,{foundation:true});
  setProp('ash_kiln_states',()=>lit(17)?1:0,[18.7,6.6],152,62);
  for(const [x,y,frame,width] of [[4.7,8.65,0,104],[6.7,9.35,7,85],[8.8,10.4,3,82],
   [21.2,12.7,6,80],[20.6,16.9,2,78],[12.1,17.4,4,81],[16.3,19.2,5,79],[8.4,20.1,5,78],
   [23.5,15.8,0,90],[3.3,17.5,5,81],[24.7,12.7,5,82],[11.8,6.8,7,78]]){
   setProp('ash_props',frame,[x,y],width,width*.3,frame===5?{glow:'#d98755'}:{});
  }
  // Street dressing: ash trees in the gaps, lamps along the streets, and work clutter by each trade.
  for(const [x,y,w] of [[2.5,10.4,118],[2.4,13.1,104],[12,3.3,112],[14.7,3.1,120],[20.3,3.5,108],[26.4,13.3,116],
   [26.3,16.3,104],[20.1,21.3,112],[2.4,22.6,118],[7.9,22.9,104],[26.5,22.9,112],[19.9,15.3,98],[27.2,9.4,100]])
   setProp('ashfall_props',(x*7+y*3|0)%3?0:1,[x,y],w,30);
  for(const [x,y,i,w] of [[3.3,11.6,6,58],[13.3,3.9,2,56],[21.3,4.2,6,54],[25.6,14.6,6,60],[3.4,22.1,2,58],
   [19.2,21.9,6,56],[27.1,22.3,2,54],[8.8,22.3,6,52],[18.8,15.9,2,52]])
   setProp('ashfall_props',i,[x,y],w,0);
  for(const [x,y] of [[11.9,21.7],[14.2,21.7],[7.4,17.35],[11.6,17.35],[15.5,19.4],[20.2,19.4],
   [8.1,7.35],[14,7.35],[19.9,7.95],[10.1,9.55],[17.4,9.55],[3.6,16.2]])
   setProp('ash_props',5,[x,y],76,20,{glow:'#d98755'});
  for(const [x,y] of [[11.3,9.45],[16.6,9.45]])setProp('fest_ash_props',2,[x,y],70,18);
  for(const [asset,i,x,y,w,foot] of [['ash2_props',7,7.1,19.4,74,48],['ash_props',2,2.9,21.2,52,30],['ash_props',2,3.5,21.5,48,28],
   ['ashfall_props',5,25.5,17.4,68,40],['ash_props',2,26.1,18.1,50,28],['ashfall_props',4,25.9,20.3,92,60],
   ['ash2_props',4,8.6,8,76,40],['ash_props',1,2.6,8.4,62,36],
   ['ash_props',6,20.6,9.6,70,40],['ash_props',7,18.1,13.0,60,34],['ash_props',3,10.9,13.1,64,36],
   ['ash2_props',5,12.2,15.2,70,40],['ash_props',1,15.6,15.4,58,32]])
   setProp(asset,i,[x,y],w,foot);
  npc(sc,'vaeron','Vaeron',hubAt([18.35,22]),travel);
  npc(sc,'ash_apprentice','Forge apprentice',hubAt([11.1,10.8]),()=>say('Forge apprentice','Yara keeps the big anvil. The duel hall is across the plaza.'));
  npc(sc,'ash_miner','Ore worker',hubAt([5.4,7.7]),()=>say('Ore worker',lit(14)?'The lift runs again.':'The lift has been silent all week.'));
  visitMerchant(sc);
  for(const [i,x,y] of [[0,11.5,11.3],[1,14.55,11.9],[2,15.1,10.4],[4,10.1,15.9]]){
   const p=point(hubAt([x,y]));sc.props.push({y:p.y,draw(){if(festival())draw('fest_ash_props',i,p.x,p.y,103)}});
  }
  setInteraction([14.8,11.4],'View','Forge exhibition',()=>festival()?ASHEN_HAMMER.menu():
   say('Forge exhibition','The Festival of Eternal Flame takes place every fourth day after the Regent is released.'));
  return sc;
 }
 function room(id,art,name){
  const cols=id==='hall'?19:11,rows=id==='hall'?16:9;
  const grid=Array.from({length:rows},(_,y)=>y===0||y===rows-1?'#'.repeat(cols):'#'+'.'.repeat(cols-2)+'#');
  const interior=id!=='memory';
  const sc=scene({id,art,place:name,entry:[Math.floor(cols/2),rows-3],grid,interior},false);
  if(interior)sc.walls.push({x:96,y:96,w:sc.w-192,h:30});
  return sc;
 }
 function roomExit(sc,name,leave){
  const x=sc.w/2,y=sc.h-96-26;
  sc.zones.push({x:x-36,y,w:72,h:26,onEnter:leave});
  RETURN_SIGNS.add(sc,point([sc.map.entry[0],y/96-.5]),name,leave);
  sc.hint='Use the south door to leave';
 }
 function classicFurniture(sc,asset,at,width,foot=0){
  const {x,y}=point(at);
  if(foot)sc.walls.push({x:x-foot/2,y:y-15,w:foot,h:17});
  sc.props.push({y:asset==='rug'?-2:y,draw(){
   if(!inView(x,y,width))return;
   if(foot)shadow(x,y-1,width*.31,Math.max(3,width*.042),.32);
   if(asset==='rug'){
    const carpet=ASHEN_ART.image('hall_interior_tiles'),height=width*.54;
    if(!ASHEN_ART.available(carpet))return;
    cx.save();cx.translate(x,y-height*.6);cx.rotate(Math.PI/2);
    cx.drawImage(carpet,256+61,0,144,256,-height/2,-width/2,height,width);cx.restore();
   }else UPDATE_ART.draw(asset,0,0,x,y,width);
  }});
 }
 const homes={
  yara:{art:'ash',resident:[6.2,4.7],rug:[7.4,5.6,232],furniture:[
   ['ash_cottage_furniture',0,8.15,2.62,140,76],['ash_cottage_furniture',1,3.1,2.23,146,74],
   ['ash2_props',6,3.37,4.0,112,75],['ash_props',6,1.92,3.37,100,57],
   ['ash_props',1,2.04,4.81,90,50],['ash_props',3,5.0,3.08,88,40],
   ['ash2_props',7,1.95,2.22,75,44],['ash_cottage_furniture',3,7.8,4.62,142,66]
  ]},
  dren:{art:'mines',resident:[3.52,4.4],rug:[3.15,5.76,190],furniture:[
   ['ash_cottage_furniture',0,2.48,2.58,139,75],['ash_cottage_furniture',1,6.1,2.2,125,68],
   ['mines_props',5,8.28,3.72,141,84],['mines_props',1,8.72,2.36,91,42],
   ['mines_props',3,7.33,2.35,62,27],['ash_props',2,7.73,4.91,76,49],
   ['ash2_props',4,8.83,5.25,107,63],['ash_cottage_furniture',3,3.08,5.0,151,74]
  ]},
  sera:{art:'hall_interior',resident:[6.2,4.25],rug:[6.7,5.4,272],furniture:[
   ['ash_cottage_furniture',0,2.22,2.98,130,74],['burntarchive_props',0,6.5,2.41,150,91],
   ['burntarchive_props',0,8.31,2.42,155,92],['burntarchive_props',2,7.12,4.65,162,87],
   ['burntarchive_props',7,8.66,4.12,93,54],['burntarchive_props',3,3.67,3.25,101,46],
   ['hall_decor_props',2,1.81,4.5,76,42]
  ]},
  talla:{art:'hall_interior',resident:[6.1,4.34],rug:[3.1,5.89,215],furniture:[
   ['ash_cottage_furniture',0,8.52,2.67,140,75],['ash_cottage_furniture',1,6.27,2.2,119,65],
   ['ashfall_props',5,2.77,2.63,113,63],['ashfall_props',5,3.66,3.06,106,58],
   ['ash_props',2,1.69,3.51,89,51],['burntarchive_props',6,8.49,4.13,116,69],
   ['hall_decor_props',2,8.78,5.73,82,41]
  ],classic:[['courier_desk',[3.25,5.06],171,86]]},
  varric:{art:'emberguard',resident:[6.55,4.58],rug:[5.4,4.83,245],furniture:[
   ['ash_cottage_furniture',0,2.13,2.69,142,81],['ash_cottage_furniture',1,5.05,2.16,131,68],
   ['emberguard_props',5,7.42,2.88,159,89],['emberguard_props',6,8.75,2.57,105,42],
   ['emberguard_props',7,8.4,4.35,137,85],['ash_cottage_furniture',2,2.3,4.73,109,62],
   ['burntarchive_props',3,5.42,4.22,102,54]
  ]},
  bessa:{art:'hall_interior',resident:[5.9,4.43],rug:[7.23,5.72,265],furniture:[
   ['ash_cottage_furniture',0,8.43,2.57,132,74],['ash_cottage_furniture',1,2.25,2.43,144,76],
   ['ash2_props',7,1.71,3.65,93,55],['ash_props',2,4.02,2.46,79,47],
   ['ash_cottage_furniture',3,7.0,4.91,185,109],['hall_decor_props',2,8.83,5.88,75,39],
   ['mines_props',3,6.43,2.18,65,30]
  ],classic:[['bakery_workbench',[3.17,4.63],166,90]]}
 };
 function cottage(){
  const sc=room('cottage','ash','Ashenhold Cottage');
  prop(sc,'ash_cottage_furniture',0,[2.65,3],148,78);
  prop(sc,'ash_cottage_furniture',1,[5,2.35],129,75,{glow:'#f6a163'});
  prop(sc,'ash_cottage_furniture',2,[7.6,3.1],108,51);
  prop(sc,'ash_cottage_furniture',3,[6.95,5.15],150,75);
  classicFurniture(sc,'rug',[6.98,5.79],242);
  classicFurniture(sc,'home_bookcase',[8.2,2.27],88,48);
  prop(sc,'hall_decor_props',2,[2.15,5.34],80,40);
  prop(sc,'ash2_props',7,[5.98,2.6],66,35);
  prop(sc,'hall_decor_props',5,[1.8,4.19],98,54);
  interact(sc,[2.65,3.3],'Rest','Your bed',rest,62);
  interact(sc,[7.6,3.3],'Open','Shared gear chest',storage,65);
  interact(sc,[8.35,5.8],'Read','Shared mailbox',mailbox,62);
  roomExit(sc,'Ashenhold',()=>returnToDoor('cottage'));
  return sc;
 }
 function residence(id){
  const [,name]=buildings.find(b=>b[5]===id);
  const who=id.slice(5),plan=homes[who],sc=room(id,plan.art,name);
  const [rugX,rugY,rugWidth]=plan.rug;
  classicFurniture(sc,'rug',[rugX,rugY],rugWidth);
  for(const [asset,frame,x,y,width,foot] of plan.furniture){
   prop(sc,asset,frame,[x,y],width,foot,asset==='ash_cottage_furniture'&&frame===1?{glow:'#dc9365'}:{});
  }
  for(const placement of plan.classic??[])classicFurniture(sc,...placement);
  const h=VILLAGE_LIFE.hour(),here=(h<8||h>=19)&&(who!=='varric'||lit(14));
  if(here)npc(sc,who,people[who][0],plan.resident,()=>dispatch(who));
  roomExit(sc,'Ashenhold',()=>returnToDoor(id));
  return sc;
 }
 function register(region){
  const {regions,collection}=REGIONAL_TROPHIES;
  const got=collection(region).filter(t=>t.progress()).length;
  const description=region==='thornwick'?'The registry brings together the trophies from all five villages.':
   'This hall shows the trophies earned around '+regions[region]+'.';
  dialogue('aldren','Aldren',description+' You have earned '+got+'.',[
   {label:'Open trophy registry',fn:()=>HOME.openHall(region)},
   {label:'World Bestiary',fn:book}
  ],regions[region]);
 }
 function gallerySlots(count){
  if(count<=14)return Array.from({length:count},(_,i)=>[9+(i-(count-1)/2)*.87,2.31]);
  const north=Array.from({length:28},(_,i)=>[3.4+i%14*.87,1.95+Math.floor(i/14)*.81]);
  const wings=Array.from({length:count-28},(_,i)=>{
   const side=i%2,slot=Math.floor(i/2),x=1.75+Math.floor(slot/14)*.79;
   return [side?18-x:x,3.1+slot%14*.64];
  });
  return [...north,...wings].slice(0,count);
 }
 function hall(region){
  const sc=room('hall','hall_interior','Hall of Legends');
  sc.followCamera=true;   // the hall is too big to frame whole; the camera follows the knight at the usual distance
  sc.hallRegion=sc.enc.hallRegion=region;
  const trophies=REGIONAL_TROPHIES.collection(region);
  for(const [i,at] of gallerySlots(trophies.length).entries()){
   const t=trophies[i],pos=point(at),slotWidth=i<28?62:52;
   sc.props.push({y:pos.y,draw(){
    if(!inView(pos.x,pos.y,85))return;
    const earned=!!t.progress();
    shadow(pos.x,pos.y-1,slotWidth*.42,slotWidth*.08,.38);
    draw('hall_display_slot',earned?1:0,pos.x,pos.y,slotWidth);
    if(earned)REGIONAL_TROPHIES.draw(t,pos.x,pos.y-(i<28?17:14),i<28?52:43);
   }});
   if(trophies.length<=14)interact(sc,[at[0],at[1]+.49],'Inspect',t.name,
    ()=>dialogue('',t.name,t.desc+(t.progress()?' Earned.':''),[],REGIONAL_TROPHIES.regions[region]),42);
  }
  const pedestal=point([9,7]),width=186;
  sc.walls.push({x:pedestal.x-54,y:pedestal.y-17,w:108,h:20});
  sc.props.push({y:pedestal.y,draw(){
   const {x,y}=pedestal;
   if(!inView(x,y,width))return;
   shadow(x,y-4,69,16,.26);
   shadow(x,y-3,58,8,.46);
   draw('hall_pedestal',0,x,y,width);
   const sockets=[[159,127],[105,152],[213,152],[128,187],[191,187]];
   sockets.forEach(([sx,sy],i)=>{
    const gem=(region==='thornwick'||region==='ashenhold')&&i===1&&(D().hammerStars??0)===5?6:i;
    draw('hall_gems',gem,x+(sx-160)*width/320,y+(sy-320)*width/320+9,24);
   });
  }});
  interact(sc,[9,7.8],'Read','Trophy registry',()=>HOME.openHall(region));
  npc(sc,'aldren','Aldren',[11.4,10.2],()=>register(region));
  interact(sc,[13.5,11],'Enter','Memory Chamber',()=>transition(()=>ASTRAVALE.present(memory(region))));
  roomExit(sc,REGIONAL_TROPHIES.regions[region],()=>leaveHall(region));
  return sc;
 }
 function memory(region){
  const sc=room('memory','memory','Memory Chamber');
  sc.hallRegion=sc.enc.hallRegion=region;
  prop(sc,'memory_props',2,[5,2.5],144,52,{glow:'#ab90e2'});
  interact(sc,[5,3],'Read','Ashenhold memories',()=>dialogue('aldren','Aldren','These echoes remember achievements from the highlands.',[
   {label:'Cinder Regent',disabled:!lit(20),fn:()=>dialogue('cinder_regent','Cinder Regent','The vents exposed the flame behind the iron. You gave it back to the forge.')},
   {label:'Gorvath',disabled:!lit('titan'),fn:()=>say('Gorvath','The three mining braziers summoned the Obsidian Titan.')}
  ]));
  interact(sc,[5,7.1],'Return','Hall of Legends',()=>enterHall(region));return sc;
 }
 function build(id,region='ashenhold'){
  if(id==='cottage')return cottage();
  if(id==='hall')return hall(region);
  if(id==='memory')return memory(region);
  if(typeof id==='string'&&id.startsWith('home_'))return residence(id);
  return buildHub(id);
 }
 function visitMerchant(sc){
  const day=SAVE.day||1;if(sc.merchantDay===day)return;
  sc.merchantDay=day;
  sc.npcs=sc.npcs.filter(n=>n.ashenNpc!=='zareth');
  sc.inter=sc.inter.filter(i=>i.npc?.ashenNpc!=='zareth');
  if(day%3===1)npc(sc,'zareth','Zareth',hubAt([3.8,9.7]),merchant);
 }
 const stops={
  yara:[[12.1,11.05],[15.4,11.35],[13.33,10.22]],
  orin:[[18.02,12.3],[16.4,10.95],[19.1,12.9]],
  bessa:[[5.98,21.4],[4.33,20.77],[4.7,18.74]],
  dren:[[5.6,7.75],[4.8,6.81],[6.45,8.82]],
  talla:[[7.1,13.1],[6.25,9.82],[5.51,11.78]],
  sera:[[24.11,12.75],[22.41,11.73],[24.51,9.48]],
  varric:[[23.33,8.12],[24.65,8.94],[22.31,9.38]],
  vaeron:[[16.92,22.46],[15.69,20.94],[17.41,20.9]],
  ash_apprentice:[[12.13,10.51],[11.24,12.02],[10.02,10.67]],
  ash_miner:[[4.18,8.75],[5.92,9.12],[5.89,7.29]],
  zareth:[[3.89,9.29],[3.13,10.67],[4.89,9.68]]
 };
 // A resident's day: walk to work at dawn, run errands through the day, gather at the plaza or the inn at dusk, home at night.
 const errands={plaza:[[13.2,11.9],[14.6,12.2],[12.4,10.9]],notice:[[11,13.55],[16.4,13.5]],
  market:[[17.2,19.5],[23.2,19.5]],inn:[[5.4,21.45],[6.6,21.2],[4.6,21.1]],gate:[[13.6,19.5]]};
 const evening={yara:'plaza',orin:'plaza',bessa:'inn',dren:'inn',talla:'inn',sera:'plaza',varric:'plaza',
  ash_apprentice:'plaza',ash_miner:'inn'};
 const remarks={
  dawn:{yara:'Fire first, then breakfast.',orin:'Cold iron in the morning. Good.',bessa:'The stew pot is already on.',
   dren:'First shift to the lift.',talla:'Wagons check out before sunup.',sera:'The ash fell soft last night.',
   varric:'Changing of the guard.',ash_apprentice:'Yara wants the coals stacked.',ash_miner:'Another day under the stone.'},
  day:{yara:'Keep the bellows steady.',orin:'Patience makes the edge.',bessa:'Bread’s out of the oven.',
   dren:'Mind the rails.',talla:'Ore in, coin out.',sera:'Every ledger has a gap.',varric:'Eyes on the ridge.',
   ash_apprentice:'More coal for the plaza furnace!',ash_miner:'Heavy load today.',vaeron:'The waygate hums at noon.'},
  dusk:{yara:'The fire can rest a little.',orin:'A fair day’s work.',bessa:'Supper at the inn, everyone.',
   dren:'Lift’s locked for the night.',talla:'Who’s buying the first round?',sera:'I’ll read by the furnace light.',
   varric:'Lamps lit. Gate watched.',ash_apprentice:'My arms are done for today.',ash_miner:'Save me a seat by the hearth.'},
  night:{yara:'Sleep. The forge waits.',bessa:'Kitchen’s closed.',varric:'Quiet night. Keep it that way.',vaeron:'The gate never sleeps.'}
 };
 const spot=list=>list[Math.floor(Math.random()*list.length)];
 function plan(n,phase,outside,privateRoom,index){
  if(!outside)return point((privateRoom?[[4.84,5.24],[5.86,4.37],[5.41,5.89]]:[[11.4,10.2],[12.23,8.84],[10.54,11.15]])[index%3]);
  const own=(stops[n.ashenNpc]??[]).map(at=>point(hubAt(at))),gather=evening[n.ashenNpc];
  if(phase==='night'||(phase==='dawn'&&index===0&&n.home)){
   if(!n.home)return own[index%Math.max(1,own.length)];
   const h=n.home;return [h,{x:h.x-60,y:h.y+30},{x:h.x+44,y:h.y+40}][index%3];
  }
  if(phase==='dawn')return n.work??own[index%Math.max(1,own.length)];
  if(phase==='dusk'&&gather)return point(hubAt(spot(errands[gather])));
  // Daytime: mostly at work, with a trip to the plaza, the boards or the market now and then.
  if(index%5===3)return point(hubAt(spot(errands[['plaza','notice','market','gate'][(index+n.ashenNpc.length)%4]])));
  if(n.work&&index%3===0)return n.work;
  return own[index%Math.max(1,own.length)]??n.work;
 }
 function tick(sc,dt){
  const outside=sc.id==='hub',privateRoom=sc.id.startsWith('home_');
  if(!outside&&!privateRoom&&sc.id!=='hall')return;
  if(outside)visitMerchant(sc);
  const phase=outside?(VILLAGE_LIFE.residentsHome()&&VILLAGE_LIFE.phase()!=='dawn'?'night':VILLAGE_LIFE.phase()):'patrol';
  for(const [i,n] of sc.npcs.entries()){
   if(Math.hypot(P.x-n.x,P.y-n.y)<62||n.barkUntil>G.time+1.6){n.moving=false;continue}
   if(n.routine?.phase!==phase||!n.routine.daily)
    n.routine={phase,path:[],index:0,until:G.time+.28+i*.23,daily:true};
   const routine=n.routine;
   if(!routine.path.length&&G.time>=routine.until){
    const target=plan(n,phase,outside,privateRoom,routine.index++);
    if(!target)continue;
    routine.path=VILLAGER_ROUTINES.smoothRoute(sc,n,[target.x,target.y]);
    routine.until=G.time+(phase==='night'?9:phase==='dusk'?6:2.3)+(i+routine.index)%4*.61;
   }
   const step=routine.path[0];if(!step){n.moving=false;continue}
   const dx=step[0]-n.x,dy=step[1]-n.y,d=Math.hypot(dx,dy),move=Math.min(d,(phase==='dawn'?66:57)*dt);
   n.x+=dx/(d||1)*move;n.y+=dy/(d||1)*move;
   n.face=Math.atan2(dy,dx);n.walk+=move/29;n.moving=move>.01;
   if(d<=move+.01){
    routine.path.shift();
    if(!routine.path.length)routine.until=G.time+(phase==='night'?9:phase==='dusk'?6:2.3)+(i+routine.index)%4*.61;
   }
  }
  if(!outside||G.time<(sc.nextBark??4))return;
  sc.nextBark=G.time+7+Math.random()*3;
  const lines=remarks[phase]??{},near=sc.npcs.filter(n=>lines[n.ashenNpc]&&Math.hypot(n.x-P.x,n.y-P.y)<260);
  if(!near.length)return;
  const n=near[Math.floor(Math.random()*near.length)];
  n.bark=lines[n.ashenNpc];n.barkUntil=G.time+3.2;
 }
 function optionalReady(id){
  return {defense:lit(14),pocket:item('regulator'),titan:(D().eliteHusks??0)>=10,vault:item('burning_map'),elites:lit(17)}[id];
 }
 return {build,tick,optionalReady,report,book,enterHall};
})();

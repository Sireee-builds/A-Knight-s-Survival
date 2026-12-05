/* Reedhaven’s enterable buildings, services, day/night residents and optional quests. */
const REED_TOWN=(()=>{
 const A=REEDHAVEN,{CELL,point,grid,hub,buildings,route,people}=REED_MAPS;
 const {prop,draw,frame,icon,lantern,reduced}=REED_ART,byId=new Map(buildings.map(b=>[b.id,b]));
 const D=A.D,complete=A.complete;
 const reopenedDock=[26.65,16.18],dockShifts={marla:[25.95,17.03],olan:[27.63,17.43],selka:[28.45,13.68],reed_fisher:[26.15,17.7]};
 const dockRemarks={
  marla:'Fresh catch on the east boardwalk again.',
  olan:'We can unload on both sides now.',
  selka:'Hear the steady wheel? The levee is holding.',
  reed_fisher:'The east rail is open again. I can fish where my father did.'
 };
 const info={
  neris:['The upper boardwalk stays dry. If you’re taking the marsh road, read the posting by the fountain.','The levee held. I’ll bear witness to what you did here.'],
  olan:['Mind the tide marks on the old posts. I won’t take a boat out until the channel is clear.','The ferry’s running again. Take a ride to the mangroves if you want to see the hidden dock.'],
  marla:['The north hamlet’s food never made it to market. We’re counting every basket.','The market is full again. That was good work.'],
  selka:['Keep your boots out of the wheelrace. I need both hands for the sluice.','The wheel is turning without a hitch. We can work the forge again.'],
  tavin:['Come in out of that wind. A hot meal will settle you.','I’ve put out a fresh pot for the dockhands. There’s enough for you.'],
  nerel:['The old court kept its records on shell and stone. Bring me anything with the royal mark.','Sera’s copied the court’s testimony. The original belongs by the river.'],
  anwen:['The reed marks repeat the calls of the birds. Read the shapes if the wind carries the song off.','The marsh path is clear now. Keep a lantern handy for the quiet pools.']
 };
 const restored={neris:29,olan:24,marla:26,selka:29,tavin:26,nerel:28,anwen:22};
 const chains={
  tavin:[['The Feast of Silverrun','Catch two fish at the Reedhaven docks.',()=>((D().fishCount??0)>=2)],
   ['The Forgotten Recipe','Recover the village provisions in Chapter 26.',()=>complete(26)],
   ['Table of Two Shores','Restore the levee so the whole village can gather.',()=>complete(29)]],
  marla:[['Nets of Fortune','Clear the way through the Reed Maze.',()=>complete(22)],
   ['The Empty Market','Recover the missing food in The Pearl Debt.',()=>complete(26)],
   ['A Full Catch','Land five fish at the docks.',()=>((D().fishCount??0)>=5)]],
  olan:[['The Ferryman’s Last Journey','Recover Olan’s ferry token in the mangroves.',()=>complete(24)],
   ['Beyond the Silent Waters','Recover the tide chart from the vault.',()=>complete(25)],
   ['The Sunken Crossing','Take Olan’s ferry from the southern landing.',()=>D().rodeFerry]],
  selka:[['The Broken Waterwheel','Find the sluice key at the Sunken Causeway.',()=>complete(23)],
   ['The Forged Replacement','Recover the tide chart.',()=>complete(25)],
   ['Keeper of the Levee','Defend the levee pump.',()=>complete(29)]],
  neris:[['A Village Divided','Open Reedhaven’s waygate.',()=>complete(21)],
   ['The Shared Harvest','Bring back the hamlet’s provisions.',()=>complete(26)],
   ['A Promise of Unity','Release the Tidemother.',()=>complete(30)]],
  anwen:[['Footprints in the Reeds','Follow the signs in the Reed Maze.',()=>complete(22)],
   ['Calls in the Mist','Learn Old Moss’s moonpetal inscription.',()=>D().moonInscription],
   ['The Moonlit Trail','Return with the Silent Basin memory.',()=>complete('silent')]],
  nerel:[['The Black Pearl','Recover the Reflection Pearl.',()=>complete('reflection')],
   ['Memories Beneath the Tide','Recover the Drowned Court’s decree.',()=>complete(28)],
   ['Treasure of the Drowned King','Recover the treasure from the Sunken Treasury.',()=>complete('treasury')]]
 };
 const salary=()=>SAVE.gold.toLocaleString()+' crowns';
 function rest(){
  const elapsed=(31-VILLAGE_LIFE.hour())%24||24;
  VILLAGE_LIFE.advanceHours(elapsed);healP(P.maxHp);save();
  banner('Day '+SAVE.day,'You wake rested in Reedhaven.',2.5);
 }
 function sideQuest(id){
  const chain=chains[id],st=((D().residents??={})[id]??={step:0,active:false});
  const task=chain?.[st.step],name=people[id].name;
  if(!task)return A.dialogue(id,name,'Thank you. There’s a place for you on these boards whenever you need it.');
  const [title,goal,ready]=task;
  if(!st.active){
   A.dialogue(id,name,title+'\n\n'+goal,[{label:'Offer to help',fn:()=>{st.active=true;save();sideQuest(id)}}]);return;
  }
  A.dialogue(id,name,goal,[{label:'Turn in '+title,disabled:!ready(),fn:()=>{
   if(!st.active||!ready()||chain[st.step]!==task)return;
   SAVE.gold+=80+st.step*45;D().pearls=(D().pearls??0)+2+st.step;st.active=false;st.step++;
   EQUIPMENT.gainXp(260+st.step*120);save();sfx('win');sideQuest(id);
  }}]);
 }
 function buyPotions(){
  A.dialogue('','Reedhaven Supplies','Travel supplies. You have '+salary()+'.',[
   {label:'Healing draught · 45 crowns',disabled:!canPay(45)||SAVE.potions>=SAVE.potCap,fn:()=>{
    if(canPay(45)&&SAVE.potions<SAVE.potCap){pay(45);SAVE.potions++;save();sfx('buy')}buyPotions()
   }},
   {label:'Iron shard · 90 crowns',disabled:!canPay(90),fn:()=>{
    if(canPay(90)){pay(90);SAVE.shards++;save();sfx('buy')}buyPotions()
   }},
   {label:'Gear and bag',fn:()=> $('bagBtn').click()}
  ]);
 }
 const equipment={
  silvercurrent_spear:{k:'w',b:'spear',title:'Silvercurrent Spear',gold:690,shards:12,
   stats:{dmg:1.24,spd:1.02,reach:1.5,crit:.05},desc:'124% damage, 150% reach and +5% critical chance.'},
  tidebound_mail:{k:'a',b:'heavy',title:'Tidebound Mail',gold:640,shards:10,
   stats:{hp:60,def:.10,move:-.02},desc:'+60 max health, +10% guard and −2% move speed.'}
 };
 Object.assign(GEAR.NAMED,equipment);
 const gearHtml=GEAR.html;
 GEAR.html=function(it,klass){
  if(it?.pattern&&equipment[it.pattern])return icon('gear_set_tidebound',it.k==='w'?4:1,klass);
  return gearHtml.apply(this,arguments);
 };
 function forge(){
  A.dialogue('selka','Levee Workshop','The levee forge trades in Silverrun pearls. You carry '+(D().pearls??0)+'.',Object.entries(equipment).map(([id,e])=>{
   const price=e.k==='w'?9:7,owned=GEAR.D().items.some(item=>item.pattern===id);
   const reason=owned?'Already commissioned':!complete(25)?'Recover the tide chart first':
    !canPay(e.gold,e.shards)||(D().pearls??0)<price?'Materials or crowns needed':'';
   return {label:e.title,cost:e.gold+' crowns · '+e.shards+' shards · '+price+' pearls',
    art:['gear_set_tidebound',e.k==='w'?4:1],detail:e.desc,reason,disabled:!!reason,
    fn:()=>{if(complete(25)&&D().pearls>=price&&GEAR.buyNamed(id)){D().pearls-=price;save()}forge()}};
  }));
  A.displayArt([['Tidebound helm',0],['Tidebound gauntlets',2],['Tidebound boots',3]].map(([name,index])=>({
   sheet:'gear_set_tidebound',index,name,detail:'Workshop display'
  })));
 }
 function meal(){
  const choices=[['Dockside skewers',35,40],['River chowder',55,62],['Pearl rice',95,105],['Fruit tart',150,165]];
  A.dialogue('tavin','Tidepot Kitchen','Something hot for the road. You have '+salary()+'.',[
   ...choices.map(([name,cost,hp],i)=>{
    const reason=i===3&&!complete(26)?'Recover the village provisions first':!canPay(cost)?'More crowns needed':'';
    return {label:name,cost:cost+' crowns',detail:'Restores up to '+hp+' health',
     art:['food_reed',i],reason,disabled:!!reason,
     fn:()=>{if(canPay(cost)&&(i!==3||complete(26))){pay(cost);healP(hp);save();sfx('buy')}meal()}};
   }),
   {label:'Rest until morning',fn:rest}
  ]);
 }
 function travel(){
  A.dialogue('','Vaeron’s waygate','The waygate connects Reedhaven to both open routes.',[
   {label:'Return to Ashenhold',fn:()=>A.leaveFor('ashen')},
   {label:'Return to Thornwick',fn:()=>A.leaveFor('thornwick')},
   ...(window.DEV_TRAVEL?.options('reed',[{label:'Ashenhold'},{label:'Thornwick'}])??[]),
   {label:'Read the local routes',fn:A.routeMenu}
  ]);
 }
 function starChart(){
  A.dialogue('','Sera','The chart under the drowned palace follows an original pilgrim route. Astravale’s Grand Observatory can read its coordinates.',[
   D().chartRead?{label:'Travel to Astravale',fn:()=>ASTRAVALE.arrive()}:
    {label:'Study the chart',fn:()=>{D().chartRead=true;save();starChart()}}
  ]);
 }
 function takeFerry(){
  if(!complete(24))return;
  D().rodeFerry=true;save();A.start(24);
 }
 function ferryLanding(){
  const open=complete(24);
  A.dialogue('olan',open?'Ferry landing':'Ferry under repair',
   open?'The ferry is ready for the Mangrove Channels.':'The landing reopens after you bring Olan home.',[
    {label:'Travel to the Mangrove Channels',disabled:!open,fn:takeFerry}
   ]);
 }
 function tournamentMenu(){REED_FISHING.menu()}
 function talk(id){
  const person=people[id];if(!person)return;
  if(!info[id])return A.dialogue(id,person.name,person.barks[(Math.floor(G.time/7))%person.barks.length]);
  const opts=[{label:'Help '+person.name.split(' ')[0],fn:()=>sideQuest(id)}];
  if(id==='neris'){
   const witness=AUREL_CAMPAIGN.witnessOption(id);if(witness)opts.unshift(witness);
   if(AURELHAVEN.D().ending)opts.push(AUREL_CAMPAIGN.endingNews(person.name,'Reedhaven'));
   opts.unshift({label:'Discuss the main story',fn:A.routeMenu});
   if(complete(30))opts.unshift({label:'Show Sera the star chart',fn:starChart});
  }
  if(id==='olan'){
   opts.unshift({label:'Take the ferry to the mangroves',disabled:!complete(24),fn:takeFerry});
   opts.push({label:'Ask about the tournament',fn:tournamentMenu});
  }
  if(id==='marla')opts.push({label:'Fishing tournament',fn:tournamentMenu});
  if(id==='selka')opts.unshift({label:'View Tidebound commissions',fn:forge});
  if(id==='tavin')opts.unshift({label:'Buy a meal or rest',fn:meal});
  if(id==='nerel'&&complete(25))opts.push({label:'Inspect the Drowned King’s Map',fn:A.drownedMap});
  if(id==='anwen'&&complete(26)&&!D().moonInscription)opts.unshift({label:'Where can I find Old Moss?',fn:()=>A.dialogue('anwen',person.name,'His hut is in the Mistfen, east of the old Thornwood bandit camp. Ask about a moonpetal inscription.')});
  A.dialogue(id,person.name,info[id][complete(restored[id])?1:0],opts);
 }
 function board(bounty=false){
  if(!bounty)return A.routeMenu();
  const bonus=complete(29)&&SAVE.day%4===0;
  A.dialogue('','Reedhaven bounty board',bonus?'The lantern festival is on tonight. The tournament pavilion is open late.':'Routes secured here stay open for return visits.',[
   ...REED_MAPS.optional.filter(A.eligible).map(map=>({label:map.place,fn:()=>A.start(map.id)})),
   {label:'Read the regional posting',fn:A.routeMenu},
   ...VILLAGE_CONTRACTS.option('reedhaven')
  ]);
 }
 function shellChime(sc,x,y,width,sort=y+width){
  const bottom=y+width*.961;
  sc.props.push({y:sort,draw(){
   if(inView(x,bottom,70))draw('reed2_props',6,x,bottom,width);
  }});
 }
 const eaveChimes={nerel:[.81,.46],anwen:[.20,.48]};
 const indoorChimes={home_marla:4.1,home_nerel:2.8};
 function placeHome(sc,b){
  const base=point(b.at),depth=Math.min(96,b.width*.38);
  prop(sc,b.asset,0,b.at,b.width);
  const mount=eaveChimes[b.id];
  if(mount){
   const [u,v]=mount,[sw,sh]=REED_ASSETS[b.asset],rise=b.width*sh/sw;
   const top=base.y+4*b.width/sw-rise;
   shellChime(sc,base.x+(u-.5)*b.width,top+v*rise,37,base.y+.01);
  }
  sc.walls.push({x:base.x-b.width*.36,y:base.y-depth,w:b.width*.72,h:depth});
  const entry=()=>{if(!G.fadeDir)transition(()=>A.present(room(b)))};
  const d=point(b.door);
  A.interact(sc,b.door,'Enter',b.name,entry,59);
  sc.zones.push({x:d.x-21,y:base.y+4,w:42,h:22,onEnter:entry});
 }
 function hubScene(){
  const sc=A.scene(hub);
  sc.props.push({y:hub.grid.length*CELL,draw:()=>REED_FISHING.drawDock(sc)});
  buildings.forEach(b=>placeHome(sc,b));
  const gate=[20.5,5.37],north=[28.7,7.4],center=[16.65,11.85];
  prop(sc,'pilgrim_gate_reed',0,gate,168,{foot:126});
  for(const x of [gate[0]-1.45,gate[0]+1.45])
   prop(sc,'reed_boardwalk_planter',0,[x,gate[1]-.1],76,{foot:52});
  A.interact(sc,[gate[0],gate[1]+.46],'Use','Reedhaven waygate',travel,68);
  const fountainMoves=()=>complete(29)&&!reduced.matches;
  prop(sc,()=>fountainMoves()?'reed_fountain':'reed_fountain_states',
   ()=>fountainMoves()?frame(4)%4:Number(complete(29)),center,127,{foot:74});
  prop(sc,'reed_boards',0,[13.6,13.1],85,{foot:50});
  prop(sc,'reed_boards',1,[19.5,13.05],86,{foot:50});
  A.interact(sc,[13.6,13.48],'Read','Noticeboard',()=>board(),57);
  A.interact(sc,[19.5,13.43],'Read','Bounty board',()=>board(true),57);
  prop(sc,'reed2_props',5,[31.7,11.8],124);
  prop(sc,'reed_waterwheel',()=>frame(6)%4,[31.65,10.83],131);
  prop(sc,'fx_reed',()=>frame(5)%4,[31.6,11.01],63);
  prop(sc,'reed_levee_states',()=>complete(29)?1:0,[28.6,13.24],149,{foot:86});
  if(complete(29)){
   prop(sc,'reed_fish_market_stall',0,reopenedDock,139,{foot:76});
   prop(sc,'reed_props',4,[25.78,16.39],51,{foot:28});
   prop(sc,'reed_props',7,[27.55,16.39],54,{foot:31});
   prop(sc,'reed2_props',4,[30.15,16.02],78);
   A.interact(sc,[26.65,16.7],'Visit','East dock fish stand',()=>{
    A.dialogue('marla','East dock fish stand','The levee is holding. Fishing crews can unload here again.',[
     {label:'Fishing tournament',fn:tournamentMenu},
     {label:'Back to the docks'}
    ]);
   },63);
  }
  const landing=[20.57,27.19],boat=[landing[0],28.23],hull=point(boat);
  // Olan's timetable: once Olan is home, the ferry leaves on the hour every four hours, runs east along the
  // south water and is back at the landing before the next half hour.
  const ferryOut=()=>{
   if(!complete(24)||sc.enc.tournament)return 0;
   const h=VILLAGE_LIFE.hour(),t=(h%4)/.5;
   return t<1?Math.sin(t*Math.PI)*CELL*9:0;
  };
  sc.props.push({y:hull.y,draw(){
   const dx=ferryOut(),x=hull.x+dx;
   if(!inView(x,hull.y,250))return;
   const rise=reduced.matches?0:Math.round(Math.sin(G.time*1.7)*1.5);
   if(dx>4&&!reduced.matches){
    cx.fillStyle='rgba(196,230,220,.22)';
    for(let k=1;k<5;k++)cx.fillRect(x-122-k*26+Math.sin(G.time*3+k)*4,hull.y-6+k*3,20-k*3,2);
   }
   if(!draw('reed_village_ferry',0,x,hull.y+rise,244))draw('reed_props',0,x,hull.y,113);
  }});
  // Early anglers on their stands off the west docks, rods out to open water.
  for(const [x,y,sheet] of [[1.05,19.4,'npc_angler_b_fish'],[1.05,22.1,'npc_angler_c_fish']]){
   const at=point([x,y]);
   sc.props.push({y:at.y,draw(){
    const h=VILLAGE_LIFE.hour();
    if(sc.enc.tournament||h<5||h>=10||!inView(at.x,at.y,120))return;
    draw(sheet,[0,2,2,3][Math.floor(G.time/2.2+x)%4],at.x,at.y+12,96,{flip:true});
   }});
  }
  // Floating lanterns drift on the canals and the south water after dark, and every evening of the festival.
  for(const [x,y,k] of [[12,4.6,0],[24.6,15.2,1],[15.8,17.7,2],[7.2,16.1,3],[16.5,28.4,4],[26.5,27.8,5],[3.5,26.5,6]]){
   const base=point([x,y]);
   sc.props.push({y:base.y-30,draw(){
    const festival=complete(29)&&SAVE.day%4===0,lit=VILLAGE_LIFE.dark()>.45||festival&&VILLAGE_LIFE.hour()>=17;
    if(!lit)return;
    const sway=reduced.matches?0:Math.sin(G.time*.35+k*1.3),px=base.x+sway*18,py=base.y+Math.cos(G.time*.5+k)*4;
    if(!inView(px,py,60))return;
    draw('fest_reed_props',0,px,py,46);
   }});
  }
  prop(sc,()=>complete(24)?'reed_ferry_gangway':null,0,[landing[0],27.92],49,
   {sort:hull.y+.01,fallback:['reed2_props',3]});
  for(const at of [[19.08,27.33],[22.02,27.33]])prop(sc,'reed2_props',4,at,83,{foot:48});
  for(const at of [[20.03,26.25],[21.12,26.25]])lantern(sc,at,37,'reed_village_lamp');
  prop(sc,'reed_props',2,[19.78,27.62],56);
  prop(sc,()=>complete(24)?null:'reed_props',6,[21.38,27.36],73);
  A.interact(sc,landing,'Check','Ferry landing',ferryLanding,68);
  prop(sc,'reed_fishing_station',0,[15.17,25.35],75,{foot:49,fallback:['reed_props',1]});
  A.interact(sc,[16,25.17],'Cast','Fishing dock',()=>REED_FISHING.freeCast(sc),102);
  prop(sc,'reed2_props',0,[30.45,7.35],71);
  prop(sc,'reed_wayfinding_post',0,[north[0],north[1]-.38],64,{foot:29,fallback:['causeway_props',6]});
  A.interact(sc,north,'Read','Mangrove trail',A.routeMenu,66);
  for(const [asset,index,x,y,w] of [
   ['reed2_props',0,11.15,14.3,76],['reed2_props',1,11.1,17.1,67],
   ['reed2_props',0,20.91,17.15,78],['reed_props',4,14,12.82,52],['reed_props',4,19.42,10.15,53],
   ['reed_props',1,13,15.65,62],['reed_props',7,19.87,15.48,54],['reed2_props',7,14.54,8.38,62],
   ['reed2_props',7,18.25,9.8,61],['reed2_props',0,19.24,9.15,67],['reed_props',1,13.64,9.84,56],
  ])prop(sc,asset,index,[x,y],w);
  for(const [x,y] of [[14.7,26.62],[18.5,26.62],[3.15,15.05],[3.15,17.04],[13.55,4.05],[21.85,3.43],
   [26.1,11],[28.9,3.95],[29.95,23.45],[23.15,21.08],[10.38,17.8],[9.08,23.48]]) {
   prop(sc,'reed2_props',4,[x,y],78);
  }
  const lamps=[[14,7.78],[18.26,7.78],[11.24,12],[20.24,12.4],[11.7,16.48],[20.2,16.04],[15.2,21.1],
   [19.42,21.35],[27.3,12.25],[28.8,8.2],[7.9,13.5],[5.7,8.2],[8.7,19.3],[25.4,20.2],[18.44,24.25]];
  for(const at of [...lamps,[22.93,14.14]])lantern(sc,at,36,'reed_village_lamp');
  for(const [i,x,y,w] of [[1,4.8,11.55,58],[2,8.1,11.5,47],[4,12.28,9.95,51],[6,26.1,12,60],[7,14.96,23.3,57],
   [3,20.1,23.1,57],[1,22.8,10.2,55],[2,4.4,15.4,52],[4,23.75,16.53,54],[1,23.7,22,51]])
   prop(sc,'reed_props',i,[x,y],w);
  for(const [i,x,y,w] of [[0,2.2,12.8,93],[1,2.04,10.8,82],[1,8.1,3.4,83],[3,8.38,24.98,117],
   [0,32,10.4,85],[1,26,26,90],[1,10.7,24.8,83],
   [1,23.25,25.65,70],[0,10.6,21.5,79],[7,8.4,6.9,55]])
   prop(sc,'reed2_props',i,[x,y],w);
  for(const [x,y,w,flip] of [
   [4.46,7.14,132],[8.45,5.15,135,true],[5.64,17.34,137,true],[3.07,21.43,125],
   [10.86,22.26,135],[14.01,7,138,true],[22.2,16.4,133],[26.1,19.23,132,true],
   [29.42,9.55,126],[21.76,24.43,140,true],[29.8,24.46,139]
  ])prop(sc,'reed_platform_tree',0,[x,y],w,{foot:w*.51,flip});
  for(const [i,id] of Object.keys(people).entries()){
   const office=byId.get(id),home=byId.get('home_'+id);
   const pause=route[people[id].trip[0]];
   const at=office?[office.door[0]+.72,office.door[1]+.51]:pause;
   const n=A.actor(sc,id,people[id].name,at,()=>talk(id),id==='reed_child'?37:48);
   n.work=point(at);n.home=point(home?[home.door[0]+.24,home.door[1]+.64]:pause);
   n.routine={index:i,wait:1.3+i*.49,path:[]};
  }
  for(const [name,index,x,y,size,foot] of [
   // Market landing.
    ['reed_fish_market_stall',0,4.94,12.78,153,84],['hamlet_props',6,5.79,13.12,101,58],
    ['reed_props',1,4.14,13.44,70],['reed_props',4,4.3,12.3,52],['reed_props',7,6.11,12.85,62],
   // South dock work area.
    ['reed_cargo_hoist',0,19.30,23.92,184,84],['reed_props',2,20.29,24.33,59],['reed_props',1,18.44,22.78,67],
    ['reed2_props',0,22.08,24.18,72],['reed2_props',4,19.96,24.8,74],
   // Boardwalk gardens.
    ['reed_boardwalk_planter',0,11.58,19.32,123,76],['reed_boardwalk_planter',0,22.56,14.68,119,73],
    ['reed_boardwalk_planter',0,13.72,17.78,111,69],
    ['reed_boardwalk_planter',0,14.34,10.45,94,61],['reed_boardwalk_planter',0,18.84,10.45,94,61],
    ['reed2_props',7,13.54,17.45,56],
   // Water gardens.
    ['reed2_props',1,20.18,17.72,80],['reed2_props',1,10.74,16.77,59],
    ['reed2_props',0,1.92,11.2,100],['reed2_props',1,2.12,12.03,78],
    ['reed2_props',0,31.81,18.25,92],['reed2_props',1,32.55,17.68,69],
    ['reed_heron_roost',0,8.63,25.74,62],['reed_heron_roost',0,22.95,24.78,56],
   // Canals: moored boats, lily pads and reeds, with rope posts marking each bridge.
    ['reed2_props',1,12,4.3,70],['reed_props',0,12.02,5.75,84],['reed2_props',0,12.1,9.35,58],
    ['mangrove_props',1,24.55,9.45,104],['reed2_props',1,24.2,8.2,62],['reed2_props',1,25.1,15.1,66],
    ['reed2_props',0,24.25,16.35,66],['mangrove_props',7,25.3,14.3,50],
    ['reed2_props',1,15.55,17.55,64],['reed_props',0,15.9,18.45,80],['reed2_props',0,19.05,18.35,58],
    ['reed_props',2,11.62,6.62,40],['reed_props',2,12.4,6.62,40],['reed_props',2,11.62,8.55,40],['reed_props',2,12.4,8.55,40],
    ['reed_props',2,23.62,10.62,40],['reed_props',2,25.4,10.62,40],['reed_props',2,23.62,13.55,40],['reed_props',2,25.4,13.55,40],
    ['reed2_props',1,3.2,16.1,60],['reed_props',0,8.1,16.05,82],['reed2_props',0,9.2,16.3,56],['reed2_props',1,12.1,17.6,56],
    ['reed_props',2,4.62,15.62,40],['reed_props',2,6.4,15.62,40],['reed_props',2,4.62,16.55,40],['reed_props',2,6.4,16.55,40],
    ['reed_props',2,16.62,16.6,40],['reed_props',2,18.4,16.6,40],['reed_props',2,16.62,18.55,40],['reed_props',2,18.4,18.55,40]
  ])prop(sc,name,index,[x,y],size,{foot});
  for(const at of [[14.97,11.47],[18.16,11.47],[13.46,18.28],[11.64,20.11],[22.57,15.22]]){
   const {x,y}=point(at),width=91;
   sc.props.push({y,draw(){
    if(inView(x,y,width)&&!draw('reed_plaza_bench',0,x,y,width))vspr('bench',x,y,width);
   }});
   sc.walls.push({x:x-31,y:y-17,w:62,h:19});
  }
  if(complete(29)&&SAVE.day%4===0)for(const [i,x,y] of [[0,10.62,23.47],[1,12,9],[2,23.85,28.34],[5,9,13],[3,6,12.5],[4,19,12],[6,13,22.5],[7,5.9,11.8]])
   prop(sc,'fest_reed_props',i,[x,y],i===5?112:65);
  return sc;
 }
 const furniturePoint=[[2.15,2.8],[8.3,2.8],[2.1,5.7],[7.6,4.8]];
 const workrooms=new Set(['marla','olan','selka','tournament','supplies']);
 const stoneRooms=new Set(['neris','selka','home_selka','home_neris','wayfarer']);
 // Use the same reference floor for placements in rooms with different dimensions.
 const roomDecor={
  cottage:[['reed_boardwalk_planter',0,[7.91,6.4],111,70],['reed_props',5,[4.05,2.74],58],['reed2_props',7,[2.54,3.95],58]],
  home_tavin:[['reed_props',7,[3.03,3.28],75],['food_reed',0,[7.52,4.3],68],['hamlet_props',1,[8.8,4.5],92],['food_reed',1,[7.86,4.46],53]],
  home_marla:[['reed_props',1,[8.7,4.5],92],['reed_props',3,[2.2,4.25],86],['hamlet_props',6,[6.6,2.77],114,56]],
  home_olan:[['reed_props',2,[2.35,4.24],67],['reed_props',4,[8.55,3.6],79],['reed_props',1,[7.72,6.4],101,54],['reed_props',3,[5.74,2.6],84]],
  home_selka:[['levee_props',4,[8.55,4.15],99,48],['levee_props',1,[2.3,3.95],106,45],['reed2_props',5,[6.78,2.9],132,62],['levee_props',3,[8.9,6.05],74]],
  home_neris:[['reed_boards',0,[5.15,2.8],94,48],['reed_props',4,[8.25,4.18],85],['drownedcourt_props',5,[2.65,4.16],82],['reed_boardwalk_planter',0,[7.8,6.48],108,62]],
  home_anwen:[['reedmaze_props',1,[7.8,3.75],82],['reedmaze_props',7,[2.47,4.27],63],['reed_boardwalk_planter',0,[7.28,6.26],114,70],['reed_boards',1,[5.14,2.7],90]],
  home_nerel:[['reed2_props',7,[7.5,4.42],63],['drownedcourt_props',5,[8.1,6.18],103,45],['drownedref_props',0,[5,2.76],99,45]],
  neris:[['reed_boards',0,[5,2.72],110,60],['reed_boards',1,[2.28,3.03],101,54],['drownedcourt_props',7,[8.5,2.67],107],['reed_boardwalk_planter',0,[2.62,5.86],110,62]],
  marla:[['reed_fish_market_stall',0,[5,2.98],145,88],['hamlet_props',6,[2.35,3.12],122,64],['reed_props',1,[8.2,4.08],101,58],['reed_props',7,[2.4,5.7],85]],
  olan:[['reed_props',2,[5,2.87],83,46],['levee_props',4,[2.5,3.35],138,74],['reed_props',3,[8.13,3.12],102],['reed_props',4,[7.82,6.25],80]],
  selka:[['levee_props',4,[5,3],123,63],['reed2_props',5,[2.39,3.05],158,86],['levee_props',1,[2.83,5.25],105,52],['levee_props',0,[7.67,6.3],115,56],['causeway_props',7,[8.72,4.05],98]],
  tavin:[['food_reed',1,[5,2.97],72],['reed_cottage_furniture',3,[2.66,4.13],144,91],['food_reed',3,[2.66,3.84],51],['hamlet_props',1,[8.46,5.68],99,50],['reed_props',7,[7.4,2.68],83]],
  nerel:[['reed2_props',7,[5,2.86],102,52],['drownedref_props',0,[2.65,3.14],117,63],['drownedcourt_props',5,[8.15,4.5],105,54],['drownedref_props',1,[7.54,6.13],113,62]],
  anwen:[['reedmaze_props',1,[5,2.76],103,49],['reed_boards',1,[2.54,3.13],108,58],['reedmaze_props',4,[8.25,4.66],112,55],['reed_boardwalk_planter',0,[2.62,6.06],114,66]],
  supplies:[['reed_props',1,[5,2.85],120,64],['hamlet_props',1,[2.65,3.4],110,62],['reed_props',7,[7.68,3.5],97,51],['reed_props',2,[8.45,6.08],85]],
  tournament:[['mg_tourney_board',0,[5,3],164,80],['reed_cottage_furniture',3,[2.61,4.4],140,86],['mg_tourney_cups',0,[2.61,4.07],49],['mg_tourney_cups',2,[7.8,3.1],77],['reed_props',3,[8.36,5.85],94]],
  wayfarer:[['pilgrim_gate_reed',0,[5,2.95],132,71],['reed_boards',0,[2.33,3.37],108,55],['reed_props',4,[7.78,3.1],96],['reed_props',2,[8.2,5.6],74]]
 };
 function leaveHall(){
  if(G.fadeDir)return;
  const {door}=byId.get('hall');
  transition(()=>A.present(hubScene(),[door[0],door[1]+.46]));
 }
 function room(b){
  if(b.id==='hall')return ASHEN_TOWN.build('hall','reedhaven');
  const privateRoom=b.id==='cottage'||b.id.startsWith('home_');
  const spacious=['tavin','selka','tournament'].includes(b.id);
  const wide=privateRoom?12:spacious?14:13,high=spacious?10:9,mid=(wide-1)/2;
  const style=b.id==='neris'||b.id==='home_neris'?'hall':privateRoom?'residence':'services';
  const panels=[...b.id].reduce((a,c)=>a+c.charCodeAt(0),0)%6;
  const sc=A.scene({id:b.id,place:b.name,entry:[mid,high-3.04],art:'reed',interior:true,wall:style,panels,stone:stoneRooms.has(b.id),rug:!workrooms.has(b.id),
   grid:grid(wide,high,[[1,1,wide-2,high-2]],'#')});
  sc.walls.push({x:CELL,y:CELL,w:sc.w-2*CELL,h:CELL*.78});
  const leave=()=>{if(!G.fadeDir)transition(()=>A.present(hubScene(),[b.door[0],b.door[1]+.46]))};
  const exit=[mid,high-1.71],p=point(exit);
  RETURN_SIGNS.add(sc,p,'Reedhaven',leave,63);
  sc.zones.push({x:p.x-34,y:p.y-5,w:68,h:25,onEnter:leave});
  const fit=([x,y])=>[1+(x-1)*(wide-3)/8,1+(y-1)*(high-3)/6];
  const hook=indoorChimes[b.id];
  if(hook)shellChime(sc,point(fit([hook,1])).x,CELL+31,51);
  furniturePoint.forEach((pos,i)=>{
   if(!privateRoom&&(i===0||i===3))return;
   prop(sc,'reed_cottage_furniture',i,fit(pos),[124,105,96,122][i],{foot:[71,58,55,78][i]});
  });
  for(const [asset,i,pos,w,foot] of roomDecor[b.id]){
   const at=fit(pos);
   if(asset==='reed_props'&&i===5||asset==='levee_props'&&i===3)lantern(sc,at,w,asset);
   else prop(sc,asset,i,at,w,{foot});
  }
  const stove=point(fit(furniturePoint[1]));
  sc.props.push({y:stove.y+.07,draw(){
   if(inView(stove.x,stove.y,70))glow(stove.x,stove.y-31,55,'#e8a33d',.16+(frame(8)%4)*.012);
  }});
  if(privateRoom){
   const id=b.id.slice(5);
   if(b.id==='cottage'){
    A.interact(sc,fit([2.15,3.14]),'Rest','Your bed',()=>A.dialogue('','Your bed','Would you like to rest until morning?',[
     {label:'Sleep until morning',fn:rest}]));
    A.interact(sc,fit([2.1,6.13]),'Open','Sea chest',()=> $('bagBtn').click());
   }else if(people[id]&&VILLAGE_LIFE.residentsHome())
    A.actor(sc,id,people[id].name,fit([6.75,3.75]),()=>talk(id));
  }else{
   const actions={supplies:buyPotions,tournament:tournamentMenu,wayfarer:travel};
   const service=actions[b.id]??(()=>talk(b.id));
   if(people[b.id])A.actor(sc,b.id,people[b.id].name,fit([5.02,3.57]),service);
   else A.interact(sc,fit([5,3.45]),'Use',b.name,service,83);
  }
  return sc;
 }
 function tick(sc,dt){
  if(sc.id!=='hub')return;
  const phase=VILLAGE_LIFE.phase(),night=VILLAGE_LIFE.residentsHome();
  for(const n of sc.npcs){
   const person=people[n.id];if(!person)continue;
   const r=n.routine??={index:0,wait:1,path:[]};
   if(r.phase!==phase||!r.smoothed){r.phase=phase;r.smoothed=true;r.path=[];r.wait=.4+(n.id.length%5)*.23}
   if(Math.hypot(n.x-P.x,n.y-P.y)<57||n.barkUntil>G.time){n.moving=false;continue}
   if(r.wait>0){r.wait-=dt;n.moving=false;continue}
   if(!r.path.length){
    const index=r.index++,stop=route[person.trip[index%person.trip.length]];
    const dock=dockShifts[n.id];
    const gather=complete(29)&&SAVE.day%4===0&&phase==='dusk'?point([16.65+Math.cos(index*2.1+n.id.length)*1.9,11.85+.9+Math.sin(index*2.1+n.id.length)*1.1]):null;
    const target=gather??(night?n.home:complete(29)&&dock&&index%3===1?point(dock):index%4===0?n.work:point(stop));
    r.path=VILLAGER_ROUTINES.smoothRoute(sc,n,[target.x,target.y]);
    r.wait=r.path.length?0:2.4;
    if(!r.path.length){n.moving=false;continue}
   }
   const startX=n.x,startY=n.y;
   let remaining=n.speed*dt,travelled=0;
   while(remaining>0&&r.path.length){
    const [x,y]=r.path[0],dx=x-n.x,dy=y-n.y,len=Math.hypot(dx,dy);
    if(len<=remaining){n.x=x;n.y=y;r.path.shift();travelled+=len;remaining-=len}
    else{n.x+=dx/len*remaining;n.y+=dy/len*remaining;travelled+=remaining;remaining=0}
   }
   n.moving=travelled>.01;
   if(n.moving){n.face=Math.atan2(n.y-startY,n.x-startX);n.walk+=travelled*Math.PI/12}
   if(!r.path.length)r.wait=night?8:2.5+(r.index%4);
  }
  if(G.time<(sc.nextBark??3))return;
  sc.nextBark=G.time+8;
  const nearby=sc.npcs.filter(n=>people[n.id]&&Math.hypot(n.x-P.x,n.y-P.y)<235);
  if(nearby.length){
   const n=nearby[Math.floor(G.time/7)%nearby.length],lines=people[n.id].barks;
   const dock=dockShifts[n.id],at=dock&&point(dock);
   n.bark=complete(29)&&at&&Math.hypot(n.x-at.x,n.y-at.y)<150?dockRemarks[n.id]:lines[Math.floor(G.time/8)%lines.length];
   n.barkUntil=G.time+3.2;
  }
 }
 function mapView(){
  const sc=G.scene;if(sc?.type!=='reed'||G.fadeDir)return;
  const {map}=sc,unit=20,q=map.spots?A.status(sc.id):null;
  const instructions=sc.id==='hub'?
   'Steward Hall and the waygate are north. The market and inn are west, the workshop and marsh are east, and the ferry landing and fishing dock are south.':sc.hint;
  dialog(map.place,'',[{label:'Return to game',cancel:true}],map.n?'Chapter '+map.n+' · '+map.title:'Silverrun Expanse');
  const chart=document.createElement('div'),panel=document.createElement('aside'),stage=document.createElement('div');
  chart.className='reed-chart';stage.className='reed-chart-stage';panel.className='reed-chart-info';
  const surface=mk(map.grid[0].length*unit,map.grid.length*unit);
  surface.className='reed-map';surface.setAttribute('aria-label','Route map of '+sc.label);surface.setAttribute('role','img');
  const g=surface.getContext('2d');
  if(sc.bg)g.drawImage(sc.bg,0,0,surface.width,surface.height);
  const [water,ground,route]=map.design?.chart??['#24505a','#907452','#ce9c64'];
  g.globalAlpha=.68;
  map.grid.forEach((row,y)=>[...row].forEach((tile,x)=>{
   g.fillStyle=tile==='~'||tile==='T'&&!sc.enc.low?water:tile==='#'?'#211721':
    tile==='D'&&!(sc.enc.gateUntil>G.time)?'#634b59':'+=TD'.includes(tile)?route:ground;
   g.fillRect(x*unit,y*unit,unit,unit);
  }));
  g.globalAlpha=1;
  const marker=(x,y,fill,text)=>{g.fillStyle='#120f17';g.fillRect(x-9,y-9,18,18);g.fillStyle=fill;g.fillRect(x-7,y-7,14,14);
   if(text){g.fillStyle='#180f15';g.font='bold 12px monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(text,x,y+.5)}};
  const goal=document.createElement('p');goal.textContent=instructions;panel.append(goal);
  if(map.spots){
   const list=document.createElement('ol');
   map.spots.forEach(([x,y],index)=>{
    const done=q.complete||q.marks?.includes(index),item=document.createElement('li');
    marker((x+.5)*unit,(y+.5)*unit,done?'#8ed2c0':'#e6bd73',index+1);
    item.textContent=sc.inter[index].name+(done?' · Done':'');
    if(done)item.className='reed-chart-done';
    list.append(item);
   });
   panel.append(list);
  }
  if(sc.id==='hub'){
   for(const b of buildings){
    g.fillStyle=b.id.startsWith('home_')?'#e2b78a':'#8dd5c3';g.fillRect((b.at[0]+.24)*unit,(b.at[1]-.32)*unit,10,10);
   }
   const ferry=sc.inter.find(i=>i.name==='Ferry landing');
   marker(ferry.x/CELL*unit,ferry.y/CELL*unit,'#8dd5c3','F');
  }
  marker(P.x/CELL*unit,P.y/CELL*unit,'#fff0bd','•');
  const legend=document.createElement('p');legend.className='reed-chart-legend';
  legend.textContent=map.spots?'▪ You  ·  1–4 Objectives':sc.id==='hub'?'▪ You  ·  F Ferry landing':'▪ You';panel.append(legend);
  stage.append(surface);chart.append(stage,panel);$('dlgTxt').append(chart);
 }
 const areaButton=document.createElement('button');
 areaButton.id='reedMapBtn';areaButton.type='button';areaButton.className='ghost';areaButton.hidden=true;areaButton.textContent='Area map';
 $('resumeBtn').insertAdjacentElement('afterend',areaButton);
 areaButton.addEventListener('click',()=>{$('pause').hidden=true;G.modal=false;mapView()});
 const pauseObserver=new MutationObserver(()=>{areaButton.hidden=G.scene?.type!=='reed'});
 pauseObserver.observe($('pause'),{attributes:true,attributeFilter:['hidden']});
 addEventListener('keydown',event=>{if(event.code==='Tab'&&!event.repeat&&G.scene?.type==='reed'&&!G.modal){event.preventDefault();mapView()}});
 return {build:id=>id==='hub'?hubScene():room(byId.get(id)),tick,talk,mapView,forge,travel,starChart,leaveHall};
})();

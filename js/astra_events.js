/* Astravale’s festival, food, commissions and the local trophy display. */
const ASTRA_EVENTS=(()=>{
 const A=ASTRAVALE,{point,hub}=ASTRA_MAPS,{prop,sprite,reduced,icon}=ASTRA_ART,{sites}=hub;
 const records=()=>A.D().festival??={};
 const active=()=>ASTRA_CAMPAIGN.complete(40)&&SAVE.day%4===0&&VILLAGE_LIFE.hour()>=18;
 const foods=[
  ['Star-berry tea',18,34,'A hot berry infusion.'],
  ['Frost pie',30,58,'A baked pie with spiced mountain fruit.'],
  ['Crystal honey cake',42,82,'A thick slice glazed with mountain honey.'],
  ['Traveller’s stew',45,105,'Fenric’s stew for the long road.']
 ];
 const cupboard=()=>A.D().meals??={};
 const pieces=['Starwoven Helm','Starwoven Chestplate','Starwoven Gauntlets','Starwoven Boots','Riftcleaver'];
 const atlas='gear_set_starwoven';
 const [w,h,cols,rows]=ASTRA_ASSETS[atlas];
 UPDATE_ART.register(atlas,[w,h],[cols,rows],'assets/astravale/gear_set_starwoven.webp');
 Object.assign(GEAR.NAMED,{
  starwoven:{title:'Starwoven Regalia',k:'a',b:'heavy',r:3,regional:true,gold:590,shards:9,
   atlas:[atlas,1],stats:{hp:70,def:.095,move:-.035,skill:.84},
   desc:'Helmet, chestplate, gauntlets and boots worn as a set. +70 max health, +9.5% guard, −3.5% movement speed and 16% faster Spin recharge.'},
  riftcleaver:{title:'Riftcleaver',k:'w',b:'axe',r:3,regional:true,gold:660,shards:10,
   atlas:[atlas,4],stats:{dmg:1.48,spd:.9,reach:1.18,arc:1.38,crit:.06},
   desc:'148% damage, 90% swing speed, 118% reach, a wider sweep and +6% critical chance.'}
 });
 function showStock(name,names,sub){
  const group=document.createElement('ul');group.className='reed-display astra-stock';
  for(const [i,title] of names.entries()){
   const card=document.createElement('li');
   card.innerHTML=icon(name,i,'reed-display-icon');
   const body=document.createElement('div'),label=document.createElement('strong');
   label.textContent=title;body.append(label);
   if(sub){
    const detail=document.createElement('small');detail.textContent=sub(i);body.append(detail);
   }
   card.append(body);group.append(card);
  }
  $('dlgTxt').append(group);
 }
 function owns(id){return GEAR.D().items.some(item=>item.pattern===id)}
 function commission(id){
  const d=ASTRA_SIDE.state(),regalia=id==='starwoven',res=regalia?'starglass':'voidHeart',cost=regalia?3:1;
  const recipes=d.recipes??={};
  if(owns(id)||!recipes[id]&&!(d[res]>=cost))return workshop();
  if(GEAR.buyNamed(id)){
   if(!recipes[id]&&regalia)d[res]-=cost;
   recipes[id]=true;save();workshop();
  }
 }
 function workshop(){
  const d=ASTRA_SIDE.state(),why=d.starglass?'Lysa can weave star-glass from the Forgotten Astral Chamber.':
   'Vey’s lost atlas leads to the star-glass needed for Starwoven armor.';
  const choices=['starwoven','riftcleaver'].map((id,i)=>{
   const n=GEAR.NAMED[id],bought=owns(id),recipe=!!d.recipes?.[id],recorded=recipe||(i?d.voidHeart:d.starglass)>=(i?1:3);
   return {label:bought?n.title+' · owned':'Commission '+n.title,
    cost:n.gold+' crowns · '+n.shards+' shards'+(recipe?'':i?' · Void Heart':' · 3 star-glass'),
    disabled:bought||!recorded||GEAR.D().items.length>=GEAR.CAP||!canPay(n.gold,n.shards),fn:()=>commission(id)};
  });
  if(ASTRA_CAMPAIGN.complete(35)&&!ASTRA_CAMPAIGN.complete(36))
   choices.unshift({label:'Ask about the repaired lens',fn:ASTRA_CAMPAIGN.repairLens});
  choices.push({label:'Ask Vey about the lost atlas',fn:ASTRA_SIDE.atlasMenu});
  A.speak('lysa','Crystal Workshop',why+' A Void Heart imprint can shape the Riftcleaver.',choices);
  showStock(atlas,pieces,i=>i<4?'Starwoven Regalia':'Weapon commission');
 }
 function canEat(){return !!P&&!P.dead&&P.hp<P.maxHp}
 function buyFood(i,takeAway){
  const [name,price,hp]=foods[i],bag=cupboard();
  if(!canPay(price)||(takeAway?bag[i]:!canEat()))return;
  pay(price);
  if(takeAway)bag[i]=1;else{healP(hp);sfx('heal')}
  save();sfx('buy');
  A.speak('fenric',name,takeAway?'Wrapped for the road. Open your bag to eat it.':'Recovered up to '+hp+' health.',[
   {label:'Back to the menu',fn:()=>mealMenu(active())}
  ]);
 }
 function pickMeal(i,festival){
  const [name,price,hp,description]=foods[i];
  A.speak('fenric',name,description+' Restores up to '+hp+' health.',[
   {label:'Eat here',cost:price+' crowns',disabled:!canEat()||!canPay(price),fn:()=>buyFood(i,false)},
   {label:cupboard()[i]?'One already packed':'Pack for the road',cost:price+' crowns',
    disabled:!!cupboard()[i]||!canPay(price),fn:()=>buyFood(i,true)},
   {label:'Back to the menu',fn:()=>mealMenu(festival)}
  ]);
 }
 function mealMenu(festival=false){
  A.speak('fenric',festival?'Falling Stars food stall':'Frostlight Inn',
   'Eat here or pack a meal for the road.',foods.map(([name,price],i)=>({
    label:name,cost:price+' crowns',fn:()=>pickMeal(i,festival)
   })));
  showStock('food_astra',foods.map(f=>f[0]),i=>'Restores '+foods[i][2]+' health');
 }
 function foodItems(){
  return foods.flatMap(([name,,hp,desc],i)=>cupboard()[i]?[{
   id:'astra-meal-'+i,group:'supplies',name,description:desc+' Restores up to '+hp+' health.',qty:1,
   consume:{label:'Eat '+name,disabled:!canEat(),fn:()=>{
    if(!cupboard()[i]||!canEat())return;delete cupboard()[i];healP(hp);save();sfx('heal');
   }},html:icon('food_astra',i,'bag-item-icon')
  }]:[]);
 }
 function activities(){
  A.speak('cael','Astravale activities','The observatory records your Rune Memory mastery. Ask Vey about the lost atlas or speak to Elian to hunt the Rift Beasts.',[
   {label:'Rune Memory',fn:()=>ASTRA_RUNES.menu()},
   {label:'Night of Falling Stars',fn:programme},
   {label:'Atlas of the Lost Stars',fn:ASTRA_SIDE.atlasMenu},
   {label:'Riftwatch patrol',fn:ASTRA_SIDE.riftMenu},
   {label:'Crystal Workshop commissions',fn:workshop}
  ]);
 }
 function nextFestival(){
  const h=VILLAGE_LIFE.hour(),days=(4-SAVE.day%4)%4;
  return {day:SAVE.day+days,hours:days*24+18.08-h};
 }
 function programme(){
  if(!ASTRA_CAMPAIGN.complete(40))return A.speak('cael','Night of Falling Stars','The village will hold the festival when the Star Warden’s seal is safe.');
  if(active()){
   if(!records().visited){records().visited=true;save()}
   return A.speak('cael','Night of Falling Stars','The terraces are open. Find the telescope, exhibition and food stall in Star Plaza, or enter the rune competition.',[
    {label:'Enter the Rune Memory competition',fn:()=>ASTRA_RUNES.menu(true)},
    {label:'Tonight’s food stall',fn:()=>mealMenu(true)}
   ]);
  }
  const when=nextFestival();
  A.speak('cael','Night of Falling Stars','The festival opens at 18:00 on day '+when.day+'. The evening repeats every four days.',[
   {label:'Wait until the festival opens',fn:()=>{
    VILLAGE_LIFE.advanceHours(Math.max(.03,when.hours));save();sync(G.scene);programme();
   }}
  ]);
 }
 const festivalArt=[
  {at:[8.44,15.92],width:118},
  {at:[10.75,14.77],width:101},
  {at:sites.exhibition,width:116,name:'Starlight exhibition',action:'View',fn:exhibition},
  {at:[25.99,12.22],width:90},
  {at:sites.telescope,width:93,name:'Festival telescope',action:'Look through',fn:stargaze},
  {at:sites.foodStall,width:121,name:'Falling Stars food stall',action:'Browse',fn:()=>mealMenu(true)},
  {at:sites.competition,width:130,name:'Rune competition',action:'Enter',fn:()=>ASTRA_RUNES.menu(true)},
 ];
 function stargaze(){
  const names=['The Crown','The Lantern','The Bridge'];
  const index=Math.floor(SAVE.day/4)%names.length;
  const hints=['A curve of six stars above a single bright point.','Four lights around a bright center.','Two clusters joined by a row of three stars.'];
  A.speak('vey','Festival telescope',hints[index]+' Which constellation is it?',names.map((label,i)=>({label,fn:()=>{
   if(i!==index)return A.speak('vey','Festival telescope','Rotate the telescope a little farther north.',[{label:'Look again',fn:stargaze}]);
   const s=records(),old=s.skyDay===SAVE.day;
   if(!old){s.skyDay=SAVE.day;SAVE.gold+=35;save();sfx('relic')}
   banner(names[index],old?'Constellation already recorded tonight.':'Recorded in the festival ledger · 35 crowns.',2.5);
  }})));
 }
 function exhibition(){
  A.speak('lysa','Starlight exhibition','Lysa’s lens sends light across the terraces. Help her finish the demonstration.',[
   {label:'Light the falling-star firework',disabled:!!G.scene.festivalFirework?.show,
    fn:()=>ASTRA_FIREWORK.charge(G.scene)}
  ]);
 }
 function festival(sc){
  const notice=sites.programme;
  prop(sc,'astra_boards',0,notice,86,49);
  A.interact(sc,[notice[0],notice[1]+.39],'Read','Falling Stars programme',programme,65);
  sc.festivalStations=[];sc.festivalWalls=[];
  for(const [i,data] of festivalArt.entries()){
   const {at,width,name,action,fn}=data,p=point(at);
   if(i===6)ASTRA_ART.portal(sc,at,width,{festival:true,lit:()=>sc.festivalOn});
   else sc.props.push({y:p.y,draw(){
    if(!active()||!inView(p.x,p.y,220))return;
    sprite('fest_astra_props',i,p.x,p.y,width,true);
    if(i===2){
     const t=reduced.matches?0:G.time;
     for(const [j,[dx,dy,col]] of [[-.125,-.44,'#9981e4'],[0,-.55,'#81b5fc'],[.128,-.34,'#9decad']].entries()){
      const pulse=reduced.matches?0:Math.sin(t*4.5+j*2);
      glow(p.x+dx*width,p.y+dy*width,width*.15,col,.21+pulse*.10);
     }
    }
    if(i===0||i===5){
     const strength=.18+(reduced.matches?0:Math.sin(G.time*5+i)*.025);
     glow(p.x,p.y-width*.44,width*.81,'#e9ab55',strength);
    }
   }});
   if(fn)sc.festivalStations.push({...point([at[0],at[1]+.32]),name,label:action,fn,range:62});
   if([2,4,5].includes(i))sc.festivalWalls.push({x:p.x-width*.31,y:p.y-14,w:width*.62,h:18});
  }
  ASTRA_FIREWORK.place(sc,sites.brazier);
  const [bx,by]=sites.brazier;
  sc.festivalStations.push({...point([bx,by+.55]),name:'Firework brazier',label:'Watch',fn:exhibition,range:66});
  sync(sc);
 }
 function sync(sc){
  if(!sc.festivalStations)return;
  const enabled=active();
  ASTRA_FIREWORK.tick(sc);
  if(enabled===sc.festivalOn)return;
  sc.festivalOn=enabled;
  if(enabled){
   sc.inter.push(...sc.festivalStations);
   sc.walls.push(...sc.festivalWalls);
   if(sc===G.scene&&G.started&&P&&!P.dead&&!G.modal)banner('Night of Falling Stars','Festival is open in Star Plaza.',2.7);
  }else{
   sc.inter=sc.inter.filter(i=>!sc.festivalStations.includes(i));
   sc.walls=sc.walls.filter(w=>!sc.festivalWalls.includes(w));
  }
 }
 function hall(sc,fit){
  const details=[
   ['Arcane Mind','trophy_arcane_mind',()=>ASTRA_RUNES.grade()===5,
    'Complete level 30 of Rune Memory in the Chamber of Runes.',[3.34,4.61]],
   ['Heart of the Void','trophy_heart_void',()=>!!ASTRA_SIDE.state().xyDefeated,
    'Defeat Xytherion and recover the heart from the Fractured Dimension.',[6.66,4.61]]
  ];
  for(const [name,asset,earned,description,at] of details){
   const mapped=fit(at),p=point(mapped);
   sc.props.push({y:p.y,draw(){
    if(!inView(p.x,p.y,100))return;
    ASHEN_ART.draw('hall_pedestal',0,p.x,p.y,76);
    if(earned())sprite(asset,0,p.x,p.y-20,65,true);
   }});
   sc.walls.push({x:p.x-23,y:p.y-17,w:46,h:18});
   A.interact(sc,[mapped[0],mapped[1]+.41],'Inspect',name,
    ()=>A.speak('',name,earned()?'Earned on the Starfall Frontier.':description),59);
  }
 }
 return {mealMenu,foodItems,workshop,activities,programme,festival,sync,hall};
})();

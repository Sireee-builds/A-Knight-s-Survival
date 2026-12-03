/* Eastward expands Thornwick without moving the existing streets, buildings or saved progress. */
const EASTWARD=(()=>{
 const homes=[
  {id:'east_bakery',asset:'bakery',name:'Nessa & Corin’s Cottage',cx:1760,by:570,bw:156,windows:[[.495,.40,.10],[.23,.78,.16],[.76,.78,.14]]},
  {id:'east_weaver',asset:'weaver',name:'Ada’s Weaving House',cx:2140,by:570,bw:148,windows:[[.26,.75,.10],[.77,.75,.10]]},
  {id:'east_apiary',asset:'apiary',name:'Orson’s Honey Cottage',cx:1760,by:1050,bw:156,windows:[[.245,.78,.10],[.75,.78,.10]]},
  {id:'east_courier',asset:'courier',name:'Ivo’s Post House',cx:2140,by:1050,bw:148,windows:[[.285,.78,.10],[.72,.78,.10]]}
 ];
 const atNight=()=>VILLAGE_LIFE.residentsHome();
 const registrations={props_beehives:[[64,64],[3,1]]};
 for(const n of EASTWARD_RESIDENTS){registrations['npc_'+n.id]=[[64,96],[3,4]];registrations['portrait_'+n.id]=[[96,96],[1,1]]}
 for(const h of homes)registrations['house_'+h.asset]=[[192,160],[1,1]];
 for(const id of Object.keys(GEAR.NAMED))registrations['gear_'+id]=[[96,96],[1,1]];
 for(const[name,[cell,grid]]of Object.entries(registrations))UPDATE_ART.register(name,cell,grid,'assets/eastward/'+name+'.png');
 for(const n of EASTWARD_RESIDENTS){NPC_ART_NAMES[n.name]=n.id;NPC_ART[n.id]=UPDATE_ART.images['npc_'+n.id]}
 function path(points){ROADS.push(points);for(let i=1;i<points.length;i++){const[a,b]=[points[i-1],points[i]];PATHS.push([Math.min(a[0],b[0])-ROAD_W/2,Math.min(a[1],b[1])-ROAD_W/2,Math.abs(a[0]-b[0])+ROAD_W,Math.abs(a[1]-b[1])+ROAD_W])}}
 path([[1460,650],[2240,650]]);path([[1380,1135],[2240,1135]]);path([[1600,650],[1600,1135]]);path([[2240,650],[2240,1135]]);
 for(const h of homes){
  const spr='east_'+h.asset;VIMG[spr]=UPDATE_ART.images['house_'+h.asset];VDIM[spr]=[192,160];
  const b={id:h.id,name:h.name,cx:h.cx,by:h.by,bw:h.bw,spr,door:.5,base:.5,footprint:.78,smoke:.78,smokeY:.12,windows:h.windows},height=vh(spr,b.bw);
  b.w=Math.round(b.bw*b.footprint);b.x=Math.round(b.cx-b.w/2);b.h=Math.round(Math.min(130,height*.48));b.y=b.by-b.h;b.dx=b.cx;BUILD.push(b);path([[b.dx,b.by],[b.dx,b.by===570?650:1135]]);
  const furniture=h.asset==='bakery'?[['bed',120,180],['bed',200,180],['hearth',570,96],['shelf',580,270],['table',360,330],['barrel',610,410],['rug',350,390]]:h.asset==='weaver'?[['bed',120,180],['rack',330,110],['shelf',570,110],['table',490,330],['chest',130,340],['rug',350,390]]:h.asset==='apiary'?[['bed',120,180],['hearth',570,96],['shelf',350,110],['table',430,320],['barrel',600,390],['barrel',630,415]]:[['bed',120,180],['shelf',560,110],['table',380,320],['crate',560,390],['chest',620,390],['rug',350,390]];
  INTERIORS[h.id]={name:h.name,floor:'wood',wall:'#5a4030',wallFace:4,furn:furniture};
 }
 function actor(def,x,y){const n=mkNpc({id:def.id,name:def.name,x,y,speed:def.partner?40:38,look:def.look,talk:()=>NPCX.hub(def.id)});n.eastResident=true;return n}
 function worldPeople(sc){
  const night=atNight(),phase=night?'night':VILLAGE_LIFE.phase()==='dusk'?'dusk':'day';if(sc._eastPhase===phase)return;sc._eastPhase=phase;
  sc.npcs=sc.npcs.filter(n=>!n.eastResident);sc.inter=sc.inter.filter(i=>!i.npc?.eastResident);
  if(night)return;
  for(const def of EASTWARD_RESIDENTS){const home=BUILD.find(b=>b.id===def.home),n=actor(def,...def.job);if(phase==='dusk')n.eastTarget={x:home.dx+(def.id==='corin'?22:-12),y:home.by+26};else n.partner=def.partner;sc.npcs.push(n);sc.inter.push({npc:n,label:'Talk',name:n.name,range:76,fn:n.talk})}
 }
 function indoorPeople(sc){
  if(!homes.some(h=>h.id===sc.id))return;const night=atNight();if(sc._eastNight===night)return;sc._eastNight=night;sc.npcs=sc.npcs.filter(n=>!n.eastResident);sc.inter=sc.inter.filter(i=>!i.npc?.eastResident);
  if(night)EASTWARD_RESIDENTS.filter(n=>n.home===sc.id).forEach((def,i)=>{const n=actor(def,340+i*95,240);sc.npcs.push(n);sc.inter.push({npc:n,label:'Talk',name:n.name,range:86,fn:n.talk})});
  if(!sc._residentNote){sc._residentNote=true;sc.inter.push({x:320,y:370,label:'Read',name:'Household note',range:55,fn:()=>dialog(sc.label,atNight()?'The lamps are lit. Your neighbors have come home.':'The household is out in Eastward. Follow the lane outside to find them at work.',[{label:'Put the note down'}])})}
 }
 function walkTo(n,target,dt,walls){const dx=target.x-n.x,dy=target.y-n.y,d=Math.hypot(dx,dy);if(d<3||Math.hypot(P.x-n.x,P.y-n.y)<38){n.moving=false;return}const oldX=n.x,oldY=n.y;n.x+=dx/d*Math.min(d,n.speed*dt);n.y+=dy/d*Math.min(d,n.speed*dt);collideRects(n,walls);const moved=Math.hypot(n.x-oldX,n.y-oldY);n.moving=moved>.05;n.face=Math.atan2(dy,dx);n.walk+=moved*Math.PI/12}
 function decorateVillage(sc,{prop,occ,tree2}){
  for(const[i,x]of [1870,1912,1954].entries()){const y=1055;sc.props.push({y,draw:()=>UPDATE_ART.draw('props_beehives',i,0,x,y,34)});sc.walls.push({x:x-12,y:y-10,w:24,h:10})}occ(1845,1005,130,65);
  sc.inter.push({x:1912,y:1080,label:'Inspect',name:'Orson’s Hives',range:45,fn:()=>dialog('Orson’s Hives','The hive entrances hum softly. Orson keeps the boxes dry, the lids sound and the path clear.',[{label:'Leave the bees in peace'}])});
  for(const h of homes){prop('flower_box',h.cx-h.bw*.34,h.by+15,32,{depth:9});if(h.asset==='courier')prop('crates',h.cx+h.bw/2+24,h.by+7,32,{depth:10})}
  if(SAVE.eastward?.childHome){
   prop('bench',1880,605,60,{depth:12});
   prop('flower_box',1916,605,30,{depth:9});
   occ(1849,572,85,39);
  }
  prop('bench',1940,870,60,{depth:12});prop('bench',1940,950,60,{depth:12});prop('flower_box',1887,905,36,{depth:10});prop('flower_box',1993,905,36,{depth:10});occ(1860,820,170,165);
  for(const[x,y]of [[1620,620],[1980,685],[1620,1105],[1980,1170],[2245,880]]){sc.lamps.push([x,y]);sc.props.push({y,draw:()=>{if(!artCell(GAME_ART.lamppost,1,0,48,112,x,y,.65))vspr('lamp_post',x,y,34)}});sc.walls.push({x:x-6,y:y-8,w:12,h:8});occ(x-18,y-60,36,70)}
  for(const[x,y]of [[1670,820],[2100,840],[2290,1240],[1780,1280],[1970,1330]]){tree2(x,y,.95,'tree');sc.walls.push({x:x-8,y:y-9,w:16,h:9});occ(x-35,y-75,70,88)}
  for(const n of EASTWARD_RESIDENTS)occ(n.job[0]-60,n.job[1]-30,120,80);
 }
 const build=buildVillage;buildVillage=function(){const sc=build.apply(this,arguments);worldPeople(sc);return sc};
 const enter=enterVillage;enterVillage=function(){const r=enter.apply(this,arguments);worldPeople(G.scene);return r};
 const interior=buildInterior;buildInterior=function(){const sc=interior.apply(this,arguments);indoorPeople(sc);return sc};
 const furniture=furn;furn=function(k,x,y){if(k==='hearth'&&G.scene?.id?.startsWith('east_')&&COTTAGE_ART.hearth(x,y))return;return furniture.apply(this,arguments)};
 const updateWorld=update;update=function(dt){const r=updateWorld.apply(this,arguments);if(!G.started||!G.scene)return r;const sc=G.scene;if(sc.type==='village'){worldPeople(sc);sc.label=P.x>1530?'Eastward, Thornwick':'Thornwick';if(!G.modal){for(const n of sc.npcs)if(n.eastResident&&n.eastTarget)walkTo(n,n.eastTarget,dt,sc.walls);}}else if(sc.type==='interior')indoorPeople(sc);return r};
 const previousDialog=dialog;dialog=function(name){const r=previousDialog.apply(this,arguments),n=EASTWARD_RESIDENTS.find(n=>n.name===name),portrait=document.querySelector('.npcPortrait');if(n&&portrait){portrait.hidden=false;portrait.style.backgroundImage=`url(assets/eastward/portrait_${n.id}.png)`;portrait.style.backgroundSize='100% 100%';portrait.style.backgroundPosition='0 0'}return r};
 function stock(who,kind){const def=EASTWARD_RESIDENTS.find(n=>n.id===who),full=GEAR.D().items.length>=GEAR.CAP;dialog(def.name,kind==='w'?'Brannoc’s steel, fitted and balanced in Eastward. These specialist weapons also turn up among rare Spire finds.':'Armor fitted for different journeys. Read the trade-offs before choosing.',Object.entries(GEAR.NAMED).filter(([,n])=>n.k===kind).map(([id,n])=>({label:n.title+' — '+n.desc,cost:GEAR.D().items.some(it=>it.pattern===id)?'Owned':n.gold+' crowns + '+n.shards+' shards',disabled:full||!canPay(n.gold,n.shards)||GEAR.D().items.some(it=>it.pattern===id),fn:()=>{GEAR.buyNamed(id);stock(who,kind)}})).concat([{label:full?'Pack full — salvage gear in Equipment first.':'Back to the conversation',fn:()=>NPCX.hub(who,true)}]),'Eastward equipment');for(const el of $('dlgOpts').querySelectorAll('.l')){const entry=Object.entries(GEAR.NAMED).find(([,n])=>el.textContent.startsWith(n.title));if(entry)el.insertAdjacentHTML('afterbegin',UPDATE_ART.icon('gear_'+entry[0],0,'east-gear-preview'))}}
 function meal(who,hp,cost){const n=EASTWARD_RESIDENTS.find(n=>n.id===who);dialog(n.name,who==='nessa'?'A warm loaf and a place by the oven.':'A spoonful of honey, slowly. It will settle the stomach.',[{label:`Restore ${hp} health`,cost:cost+' crowns',disabled:P.hp>=P.maxHp||!canPay(cost),fn:()=>{pay(cost);healP(hp);save();meal(who,hp,cost)}},{label:'Another time'}],who==='nessa'?'Fresh bread':'Honey restorative')}
 NPCX.trade.nessa=[{label:'May I have some warm bread?',fn:()=>meal('nessa',25,12)}];NPCX.trade.corin=[{label:'Show me your specialist weapons.',fn:()=>stock('corin','w')}];NPCX.trade.ada=[{label:'Show me your fitted armor.',fn:()=>stock('ada','a')}];NPCX.trade.orson=[{label:'Could I try the honey restorative?',fn:()=>meal('orson',40,18)}];NPCX.trade.ivo=[{label:'Who lives in the new neighborhood?',fn:()=>dialog('Ivo the Courier','Northwest: Nessa and Corin’s bakery cottage.\nNortheast: Ada’s weaving house.\nSouthwest: Orson’s honey cottage.\nSoutheast: my post house.\n\nFollow either old eastbound street to reach Eastward.',[{label:'Thanks, Ivo.'}])}];
 Object.assign(VILLAGE_LIFE.FRIEND,{
  nessa:{gift:'fresh provisions (+1 draught)',give:S=>S.potions=Math.min(S.potCap,S.potions+1),perk:'+5 max health',fx:s=>s.maxHp+=5},
  corin:{gift:'two good iron fittings (+2 shards)',give:S=>S.shards+=2,perk:'strike 3% harder',fx:s=>s.dmg*=1.03},
  ada:{gift:'a lined coin purse (+60 crowns)',give:S=>S.gold+=60,perk:'take 2% less damage',fx:s=>s.def=Math.min(.6,s.def+.02)},
  orson:{gift:'a restorative honey jar (+1 draught)',give:S=>S.potions=Math.min(S.potCap,S.potions+1),perk:'heal 2% after each hall',fx:s=>s.roomHeal+=.02},
  ivo:{gift:'a delivery gratuity (+50 crowns)',give:S=>S.gold+=50,perk:'move 3% faster',fx:s=>s.move*=1.03}
 });
 return{homes,residents:EASTWARD_RESIDENTS,decorateVillage,worldPeople,indoorPeople,stock,meal};
})();

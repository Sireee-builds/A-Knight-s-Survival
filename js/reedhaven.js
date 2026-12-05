/* The Silverrun campaign, regional transitions, water controls, encounters and save state. */
const REEDHAVEN=(()=>{
 const {CELL,point,hub,buildings,story,optional}=REED_MAPS;
 const {prop,draw,frame,lantern}=REED_ART;
 const maps=new Map([...story,...optional].map(map=>[map.id,map]));
 const rooms=new Set(buildings.map(b=>b.id));
 const D=()=>SAVE.reedhaven??={};
 const status=id=>((D().chapters??={})[id]??={marks:[]});
 const complete=id=>!!D().chapters?.[id]?.complete;
 const unlocked=()=>DEV_MODE_ACTIVE||!!SAVE.ashenhold?.quests?.[20]?.complete;
 const current=()=>story.find(map=>!complete(map.id));
 const namedItems={
  manifest:['Dock ledger',6],reeds:['Reed signal',4],sluice:['Sluice key',1],ferry:['Ferry token',6],chart:['Tide chart',0],
  supplies:['Recovered food',6],moon:['Moonlit memory',4],decree:['Royal decree',3],
  levee:['Levee charter',7],seal:['Tide Fragment II',2],star:['Star chart',5],
  reflection:['Reflection pearl',2],silent:['Silent Basin memory',4],treasury:['Drowned King’s treasure',2]
 };
 const mapFragments=[
  ['Pearl fragment','Recover the Reflection Pearl.',()=>complete('reflection')],
  ['Court fragment','Read the Drowned Court’s testimony.',()=>complete(28)],
  ['Bottle fragment','Land a catch at the Reedhaven docks.',()=>D().fishCount>0]
 ];
 const recoveredMap=()=>mapFragments.every(([, ,found])=>found());
 const rewards=['manifest','reeds','sluice','ferry','chart','supplies','moon','decree','levee','seal'];
 const marks={
 21:[['Read','Olan’s tide marks',0,'reed_wayfinding_post',70],['Inspect','Damaged mooring',2],
   ['Clear','The flooded docks',0,'reed_dock_states',119],['Activate','Reedhaven waygate',0,'pilgrim_gate_reed',118]],
 22:[['Read','Heron reed sign',0],['Read','Forked reed sign',0],['Read','Water reed sign',0],['Open','Marsh shortcut',5]],
 23:[['Disarm','West pylon',2],['Disarm','East pylon',2],['Open','Timed floodgate',0],['Take','Sluice key',4]],
 24:[['Search','Washed-up cargo',6],['Investigate','Eel nest',2],['Free','Olan',0],['Launch','Ferry skiff',1]],
 25:[['Lower','Water-level lever',0],['Read','Tide gauge',1],['Inspect','Shell sentry plinth',2],['Recover','Tide chart',4]],
 26:[['Read','Market notice',0,'reed_boards',91],['Inspect','Empty food sacks',1],['Search','Stolen goods',3],['Recover','Village provisions',4]],
 27:[['Light','Moonpetal lantern',0],['Follow','First spirit',1],['Follow','Second spirit',7],['Read','Basin memory',5]],
 28:[['Inspect','Royal statue',2],['Read','Drowned inscription',7],['Open','Testimony chamber',6],['Recover','Decree record',1]],
 29:[['Turn','West reroute valve',1],['Turn','East reroute valve',1],['Defend','Levee pump',7],['Secure','Levee charter',1,'drownedcourt_props',90]],
 30:[['Stabilize','West sanctuary valve',0],['Stabilize','East sanctuary valve',0],['Unbind','Tidemother’s chain',2],['Recover','Tide seal',1]]
 };
 const optionalActions={
  reflection:[['Read','Pearl plinth',0],['Inspect','Drowned mirror',1],['Approach','Drained fountain',2],['Recover','Reflection Pearl',5]],
  silent:[['Read','Flood marker',4],['Inspect','Low-tide shrine',1],['Approach','Whirlpool',2],['Recover','Basin memory',0]],
  treasury:[['Read','Tide dial',4],['Inspect','Royal crown',3],['Approach','Pearl hoard',2],['Open','Drowned King’s chest',0]]
 };
 const foeData={
  river_lurker:['River Lurker',74,12,158,17,72],reed_stalker:['Reed Stalker',76,14,135,17,70],
  drowned_guard:['Drowned Guard',105,15,105,20,78],eel_swarm:['Eel Swarm',58,13,160,14,77],
  shell_sentry:['Shell Sentry',121,16,91,22,93],marsh_brigand:['Marsh Brigand',89,15,145,17,75],
  moon_wraith:['Moon Wraith',85,16,130,17,78],royal_revenant:['Royal Revenant',116,18,115,21,82],
  lantern_angler:['Lantern Angler',73,16,138,17,72],pale_heron:['The Pale Heron',510,24,117,30,150],
  flood_beast:['Flood Beast',122,18,119,22,94],reed_ferryman:['The Ferryman',470,23,100,28,139],
  bog_toad:['Bog Toad',79,14,116,18,73],silt_crab:['Silt Crab',112,17,96,20,80],
  reed_effigy:['Reed Effigy',82,15,109,17,75],leech_cluster:['Leech Cluster',65,16,154,15,68],
  pearl_thief:['Pearl Thief',96,17,158,17,76],causeway_warden:['Causeway Warden',114,17,110,22,91],
  reed_darter:['Reed Darter',65,13,137,14,77],tidecoil_guard:['Tidecoil Guard',111,16,99,20,92],
  sanctuary_bell_guard:['Sanctuary Bell Guard',104,17,109,17,91],
  drowned_prince:['Drowned Prince',125,19,155,21,92],
  tidemother:['The Tidemother',540,24,104,33,163],
  nythrassa:['Nythrassa',490,23,113,32,156]
 };
 const elites=new Set(['causeway_warden','drowned_prince']);
 for(const [id,[name,hp,dmg,spd,r]] of Object.entries(foeData)){
  EDEF[id]={name,hp,dmg,spd,r,gold:Math.ceil(hp/11),boss:['reed_ferryman','pale_heron','tidemother','nythrassa'].includes(id),moves:[]};
 }
 const eligible=map=>unlocked()&&(map.n?DEV_MODE_ACTIVE||map.n===21||complete(map.n-1):complete(map.after));
 const announce=(title,message)=>banner(title,message,3.3);
 function dialogue(id,name,message,choices=[]){
  const speaker=REED_MAPS.people[id]?.name;
  dialog(name,message,[...choices,{label:'Leave',cancel:true}],speaker&&speaker!==name?speaker+' · Reedhaven':'Reedhaven');
  const panel=$('dlg');panel.classList.add('reed-npc-panel');
  panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','dlgName');
  REED_ART.portrait(id);
  choices.forEach(({art,detail,reason},i)=>{
   const button=$('dlgOpts').children[i];if(!button||!art)return;
   button.classList.add('reed-choice');
   button.querySelector('.k').insertAdjacentHTML('afterend',REED_ART.icon(art[0],art[1],'reed-choice-icon'));
   const label=button.querySelector('.l');
   for(const [text,kind] of [[detail,'reed-choice-detail'],[reason,'reed-choice-reason']])if(text){
    const note=document.createElement('small');note.className=kind;note.textContent=text;label.append(note);
   }
  });
 }
 function displayArt(cards){
  const list=document.createElement('ul');list.className='reed-display';
  for(const {sheet,index,name,detail} of cards){
   const item=document.createElement('li'),caption=document.createElement('div');
   item.innerHTML=REED_ART.icon(sheet,index,'reed-display-icon');
   const label=document.createElement('strong');label.textContent=name;caption.append(label);
   if(detail){const note=document.createElement('small');note.textContent=detail;caption.append(note)}
   item.append(caption);list.append(item);
  }
  $('dlgTxt').append(list);
 }
 function drownedMap(){
  const ready=recoveredMap();
  dialogue('nerel','The Drowned King’s Map',ready
   ?'The lines join at the old royal treasury. You can set out from here or use the noticeboard.'
   :'The court hid its treasury on a torn map. I’ve marked where the missing pieces turned up.',[
    {label:'Explore the Sunken Treasury',disabled:!complete(28),fn:()=>start('treasury')}
   ]);
  displayArt(ready?[{sheet:'map_drowned',index:3,name:'Drowned King’s Map'}]:mapFragments.map(([name,detail,found],index)=>({
   sheet:'map_drowned',index,name,detail:found()?'Recovered':detail
  })));
 }
 const oldDialog=dialog;
 dialog=function(){
  const panel=$('dlg');
  if(panel.classList.contains('reed-npc-panel')){
   panel.classList.remove('reed-npc-panel');
   for(const attr of ['role','aria-modal','aria-labelledby'])panel.removeAttribute(attr);
   for(const im of panel.querySelectorAll('.reed-portrait'))im.remove();
  }
  return oldDialog.apply(this,arguments);
 };
 function interact(sc,at,label,name,fn,range=62){
  const p=point(at);sc.inter.push({...p,label,name,fn,range});return p;
 }
 function actor(sc,id,name,at,fn,width=48){
  const p=point(at),n=mkNpc({id,name,...p,reedActor:id,width,speed:id==='reed_child'?54:45,talk:fn,
   look:{body:'#4b7971',hair:'#4b392f',skin:'#d9ad8a',trim:'#ad884f'}});
  sc.npcs.push(n);sc.inter.push({npc:n,label:'Talk to',name,fn,range:64});return n;
 }
 function scene(map,combat=false){
  const sc={type:'reed',id:map.id,map,label:map.place,w:map.grid[0].length*CELL,h:map.grid.length*CELL,
   combat,talk:true,walls:[],circles:[],props:[],inter:[],zones:[],npcs:[],torches:[],lamps:[],
   hint:map.goal||(map.id==='hub'?'Follow the boards around Tide Plaza':'Use the marked doorway to leave'),
   act:{...ACTS[1],glow:map.design?.glow??'#e3a55e'},enc:{},tideWalls:[],gateWalls:[]};
  let bands=new Map();
  map.grid.forEach((row,y)=>{
   const next=new Map();
   for(let x=0;x<row.length;){
    const tile=row[x];if(!'~#TD'.includes(tile)){x++;continue}
    const from=x;while(x<row.length&&row[x]===tile)x++;
    const id=tile+from+':'+x,existing=bands.get(id);
    const w=existing??{x:from*CELL,y:y*CELL,w:(x-from)*CELL,h:0};
    if(!existing){
     if(tile==='T')sc.tideWalls.push(w);
     else if(tile==='D')sc.gateWalls.push(w);
     else sc.walls.push(w);
    }
    w.h+=CELL;next.set(id,w);
   }
   bands=next;
  });
  sc.fixedWalls=sc.walls;
  syncWater(sc);
  sc.bg=REED_ART.prepare(sc);
  if(!map.interior)sc.props.push({y:-10000,draw:()=>REED_ART.water(sc)});
  return sc;
 }
 function syncWater(sc){
  if(!sc.tideWalls.length&&!sc.gateWalls.length)return;
  const low=!!sc.enc.low, open=(sc.enc.gateUntil??0)>G.time;
  if(sc.waterKey===String(low)+open)return;
  sc.waterKey=String(low)+open;
  sc.walls=[...sc.fixedWalls,...(low?[]:sc.tideWalls),...(open?[]:sc.gateWalls)];
 }
 function present(sc,at,heal=false){
  // A saved spot that is now a canal (the town was re-cut) falls back to the waygate.
  const cell=at&&sc.map.grid[Math.round(at[1])]?.[Math.round(at[0])];
  if(cell==='~'&&!sc.enc?.tournament)at=null;
  const p=point(at??sc.map.entry);G.scene=sc;clearWorld();
  if(!P||P.dead||heal)newPlayer(p.x,p.y);
  else Object.assign(P,{...p,vx:0,vy:0,face:-Math.PI/2,dodgeT:0,atkT:0,skillT:0,moving:false});
  P.face=-Math.PI/2;sc.lock=true;snapCamera();sfx('door');save();
 }
 function bank(){
  if(!RUN?.reed)return;
  const near=G.scene?.combat;
  if(near)for(const p of picks)if(!p.got){
   if(p.type==='gold')RUN.gold+=p.v;
   if(p.type==='shard')RUN.shards+=p.v;
  }
  SAVE.gold+=Math.floor(RUN.gold||0);SAVE.shards+=RUN.shards||0;SAVE.kills+=RUN.kills||0;RUN=null;
 }
 function arrive(at,heal=false){
  if(!unlocked()||!DEV_MODE_ACTIVE&&!complete(21))return;
  transition(()=>{bank();present(REED_TOWN.build('hub'),at,heal)});
 }
 function leaveFor(region){
  if(RUN?.reed)bank();
  if(region==='ashen')ASHENHOLD.arrive();
  else ASHENHOLD.goHome();
 }
 function start(id){
  const map=maps.get(String(id));
  if(!map||!eligible(map)||G.fadeDir||RUN)return;
  transition(()=>{
   const q=status(map.id);q.entered=true;
   RUN={act:1,room:0,reed:map.id,gold:0,shards:0,kills:0,list:[],bc:{},t:0};
   SUPPLIES.begin();
   present(build(map.id));announce(map.place,map.goal);
  });
 }
 function openRoute(){
  if(!unlocked())return;
  D().heardRoute=true;save();
  dialogue('','Sera','The extraction lines end beneath Silverrun. Talla’s letter says the ferry has gone missing. Find Steward Neris at Reedhaven’s docks.',[
   {label:complete(21)?'Travel to Reedhaven':'Follow the Silverrun route',fn:()=>complete(21)?arrive():start(21)}
  ]);
 }
 function routeMenu(){
  const map=current();
  const extra=optional.filter(eligible).map(m=>({label:m.place,fn:()=>start(m.id)}));
  dialogue('neris','Reedhaven noticeboard',map?map.goal:'The levee is secure. Sera can read the star chart at Steward Hall.',[
   ...(map?[{label:'Set out for '+map.place,fn:()=>start(map.id)}]:[]),
   ...story.filter(m=>complete(m.id)).map(m=>({label:'Revisit '+m.place,fn:()=>start(m.id)})),...extra
  ]);
 }
 const markText={
  21:['The tide marks point along the boards.','Something is moving under the planks.','Keep the Lurkers away from the mooring.'],
  22:['A heron call. Follow the forked reeds next.','A broken note. Look for the reeds above water.','Follow the call to the shortcut.'],
  23:['The west pylon is quiet.','The east pylon is quiet.','The floodgate will close in 18 seconds.'],
  24:['Olan’s rope is wound around the crate.','The eel nest guards the only dry approach.','Olan is free. The drowned Ferryman waits on the barge to the northeast.'],
  25:['The basin drains. The low stone crossing is clear.','The gauge holds at low water.','The plinth stirs. Keep to the dry stone.'],
  26:['Marla’s shipment never reached the market.','A torn sack leads toward the far shelter.','The brigands are still guarding the food.'],
  27:['The inscription lights the lantern.','The spirit drifts toward the next island.','The last spirit points toward the Heron’s pool.'],
  28:['Nerel marked this royal seal in his notes.','The inscription names a witness to the erasure.','The royal guard still watches the decree.'],
  29:['The west valve turns.','The east valve turns. Selka braces the pump.','Protect the pump while the water is rerouted.'],
  30:['The western pressure falls.','The eastern pressure falls.','The chain breaks. The guardian rises.']
 };
 const orderName=(sc,i)=>(marks[sc.map.n]??optionalActions[sc.id])?.[i]?.[1]??'the previous marker';
 function treasuryObjective(){
  const sc=G.scene;
  if(RUN?.reed!=='treasury'||sc?.id!=='treasury')return null;
  const q=status('treasury');
  if(q.complete)return 'Return to Reedhaven.';
  if(q.won)return 'Open the Drowned King’s chest.';
  if(sc.enc.active)return 'Defeat Nythrassa.';
  const next=[0,1,2].find(i=>!q.marks.includes(i))??2;
  const [verb,name]=optionalActions.treasury[next];
  return verb+' '+name+'.';
 }
 function routeHint(n){
  const map=maps.get(String(n)),sc=G.scene;
  if(n===27&&!D().moonInscription)return 'Ask Old Moss in the Mistfen for the moonpetal inscription before lighting the Basin lantern.';
  if(String(RUN?.reed)!==map.id||sc?.id!==map.id){
   return n===21?'Read Sera’s Silverrun record or take the open Silverrun route from Ashenhold.':
    'Open the regional routes and set out for '+map.place+'.';
  }
  const q=status(map.id);
  if(q.won)return marks[n][3][0]+' '+marks[n][3][1]+'.';
  if(sc.enc.approach)return map.approach.start;
  if(n===24&&q.marks.includes(2))return sc.enc.active?'Defeat the Ferryman aboard the barge.':'Board the moored barge north of the mangroves.';
  if(n===27&&q.marks.includes(2))return sc.enc.active?'Face the Pale Heron at the pool.':'Approach the Heron’s pool at dusk.';
  if(n===30&&sc.enc.active)return 'Defeat the Tidemother.';
  if(sc.enc.active)return n===29?'Protect the levee pump and clear all three waves.':'Finish the encounter at '+marks[n][2][1]+'.';
  const next=[0,1,2].find(i=>!q.marks?.includes(i))??2;
  if(n===25&&!sc.enc.low&&next!==0)return 'Lower the water using the water-level lever before crossing.';
  if(n===23&&next===2&&q.marks?.includes(2))return 'Open the timed floodgate again to restart the encounter.';
  return marks[n][next][0]+' '+marks[n][next][1]+'.';
 }
 function tryMark(sc,i){
  if(G.scene!==sc||!RUN?.reed)return;
  const q=status(sc.id);
  if(i===3)return claim(sc);
  if(i>0&&!q.marks.includes(i-1))return announce('Follow the route','Find '+orderName(sc,i-1)+' first.');
  if(sc.map.n===27&&i===0&&!D().moonInscription)return announce('The lantern stays dark','Ask Old Moss in the Mistfen about the moonpetal inscription.');
  if(i===sc.map.approach?.mark&&!q.complete&&!q.marks.includes(i)){
   if(!sc.enc.active)begin(sc,true);
   return;
  }
  if(sc.map.n===25&&i===0){
   if(sc.enc.low){setTide(sc,false);return}
   setTide(sc,true);
  }
  if(sc.map.n===23&&i===2){
   sc.enc.gateUntil=G.time+18;syncWater(sc);
  }
  const newMark=!q.marks.includes(i);
  if(newMark){q.marks.push(i);sfx('bless');save()}
  if(i===2&&!sc.map.barge&&!sc.map.heron&&!q.won&&!q.complete&&!sc.enc.active)begin(sc);
  else announce(orderName(sc,i),markText[sc.map.n]?.[i]??'A route marker has been secured.');
 }
 function setTide(sc,low){
  if(!low&&(sc.tideWalls.some(w=>inRect(P,w))||sc.enc.active)){
   announce('Keep the crossing clear','Finish the encounter and step onto a dry landing first.');return;
  }
  sc.enc.low=low;sc.enc.tideChangedAt=G.time;syncWater(sc);
  announce(low?'Low tide':'High tide',low?'The stone crossing is exposed.':'Water fills the crossing again.');
  sfx('plop');save();
 }
 function begin(sc,approach=false){
  const {map,enc}=sc,waves=approach?[map.approach.foes]:map.waves??[[map.foe]];
  Object.assign(enc,{active:true,approach,wave:0,waves,next:G.time+.35});
  if(map.n===29)enc.pump={...point(map.spots[2]),r:23,hp:310,maxHp:310};
  if(map.tidemother&&!approach)enc.tidemotherKit={potions:SAVE.potions,ward:SAVE.ward};
  if(map.nythrassa)enc.nythrassaKit={potions:SAVE.potions,ward:SAVE.ward};
  const message=map.tidemother?'The chain breaks. The guardian rises.':map.nythrassa?'The hoard stirs. Nythrassa rises.':'The water stirs.';
  if(approach)announce(map.approach.title,map.approach.start);
  else announce(map.n===29?'Defend the levee':map.title,message);
  save();
 }
 function boardFerry(sc){
  if(G.scene!==sc||!RUN?.reed)return;
  const q=status(sc.id);
  if(!q.marks.includes(2))return announce('Find Olan','Free Olan before boarding the barge.');
  if(q.won||q.complete)return announce('The barge is clear','Launch the ferry skiff to finish.');
  if(sc.enc.active)return;
  Object.assign(P,point(sc.map.barge.boarding),{vx:0,vy:0,face:-Math.PI/2});
  sc.enc.ferryman=true;
  sc.enc.ferrymanKit={potions:SAVE.potions,ward:SAVE.ward};
  snapCamera();begin(sc);
 }
 function approachHeron(sc){
  if(G.scene!==sc||!RUN?.reed)return;
  const q=status(sc.id);
  if(!q.marks.includes(2))return announce('Follow the spirits','Light the Basin lantern and follow both spirits first.');
  if(q.complete||q.won)return announce('The water is still','Read the Basin memory to finish.');
  if(sc.enc.active)return;
  const start=()=>{
   Object.assign(P,point(sc.map.heron.landing),{vx:0,vy:0,face:0});
   sc.enc.heron=true;
   sc.enc.heronKit={potions:SAVE.potions,ward:SAVE.ward};
   snapCamera();begin(sc);
  };
  const phase=VILLAGE_LIFE.phase();
  if(phase==='dusk'||phase==='night')return start();
  dialogue('','Heron’s pool','The pale bird comes to the water when the sun goes down.',[
   {label:'Wait until dusk',fn:()=>{VILLAGE_LIFE.advanceHours((19-VILLAGE_LIFE.hour()+24)%24);start();}}
  ]);
 }
 function spawnWave(sc){
  const {map,enc}=sc;
  const wave=enc.waves[enc.wave++];
  const bossSite=enc.approach?null:map.barge??map.heron??map.tidemother??map.nythrassa;
  if(bossSite){
   const {x,y}=point(bossSite.arena);
   spawnEnemy(wave[0],x,y);
   if(map.tidemother||map.nythrassa)sc.bossEntranceFocus={x,y:y-68};
   enc.next=G.time+1;return;
  }
  const origin=point(map.spots[enc.approach?map.approach.mark:2]);
  const target=enc.pump??P;
  const cells=waveCells(sc,target,origin);
  const d=enc.pump?156:108;
  const preferred=cells.filter(p=>p.distance<435&&dist(p,target)>d&&dist(p,P)>108);
  const positions=preferred.length>=wave.length?preferred:cells.filter(p=>dist(p,target)>d&&dist(p,P)>108);
  const bag=(positions.length>=wave.length?positions:cells).slice(0,Math.max(wave.length*3,4));
  for(const type of wave){
   const p=bag.splice(Math.floor(Math.random()*bag.length),1)[0]??cells[0]??target;
   const e=spawnEnemy(type,p.x,p.y,{elite:elites.has(type)});
   if(e.elite){e.name=EDEF[type].name;e.nameplate=true}
  }
  enc.next=G.time+1;
  if(enc.waves.length>1)announce('Wave '+enc.wave+' of '+enc.waves.length,map.n===29?'Keep the pump working':map.place);
 }
 function waveCells(sc,target,origin){
  // Build waves on the target's connected side of tide barriers and the timed gate.
  const grid=sc.map.grid,width=grid[0].length;
  const walkable=([x,y])=>'.+='.includes(grid[y]?.[x]??'!')||(sc.enc.low&&grid[y]?.[x]==='T');
  let start=[Math.floor(target.x/CELL),Math.floor(target.y/CELL)];
  const around=([x,y])=>[[x+1,y],[x-1,y],[x,y+1],[x,y-1]];
  if(!walkable(start))start=around(start).find(walkable);
  if(!start)return [];
  const queue=[start],key=([x,y])=>y*width+x,seen=new Set([key(start)]),cells=[];
  for(let i=0;i<queue.length;i++){
   const at=queue[i],p=point(at);
   if(!pointInWalls(p.x,p.y))cells.push({...p,distance:dist(p,origin)});
   for(const next of around(at))if(walkable(next)&&!seen.has(key(next))){
    seen.add(key(next));queue.push(next);
   }
  }
  return cells.sort((a,b)=>a.distance-b.distance);
 }
 function encounter(sc){
  const enc=sc.enc,q=status(sc.id);
  if(enc.pump?.hp<=0){
   for(const e of enemies)if(e.reedFoe)e.dead=true;
   delete enc.pump;enc.active=false;
   announce('The pump gave way','Turn the marked valve again to retry the defense.');save();return;
  }
  if(G.time<enc.next||enemies.some(e=>e.reedFoe&&!e.reedPatrol&&!e.dead))return;
  if(enc.wave<enc.waves.length){spawnWave(sc);return}
  enc.active=false;
  for(const p of picks)p.mag=true;
  if(enc.approach){
   const {mark,title,cleared}=sc.map.approach;
   enc.approach=false;q.marks.push(mark);
   announce(title,cleared);sfx('bless');save();return;
  }
  q.won=true;
  announce('Path secured','Approach '+orderName(sc,3)+' to finish.');sfx('win');save();
 }
 function tickPatrol(sc){
  const patrol=sc.map.patrol;
  if(!patrol||sc.enc.patrolSeen||status(sc.id).won)return;
  const center=point(patrol.at);
  if(dist(P,center)>134)return;
  sc.enc.patrolSeen=true;
  for(const [type,at] of patrol.foes){
   const p=point(at);
   spawnEnemy(type,p.x,p.y).reedPatrol=center;
  }
  announce('Sanctuary patrol','The drowned gather by the western boards.');
 }
 function claim(sc){
  const {id,map}=sc,q=status(id);
  if(q.complete)return announce(map.place,'This route is already secured. The return point is open.');
  if(!q.won)return announce('Still guarded',q.marks.length===3?'Finish the encounter first.':'Follow the marked route first.');
  const key=map.n?rewards[map.n-21]:id;
  q.complete=true;(D().items??={})[key]=true;
  D().pearls=(D().pearls??0)+(map.n?Math.max(2,map.n-19):12);
  if(map.n===30){D().items.star=true;D().witness=true;}
  if(map.n===24)D().ferry=true;
  if(map.n===26)D().market=true;
  if(map.n===29)D().levee=true;
  if(map.n>=24&&map.n<=30)(D().trophies??={})[map.n-24]=true;
  const level=SAVE.level||1,catchUp=map.n&&level<map.level+1;
  const xp=catchUp?Math.ceil(EQUIPMENT.need(level)*1.9*(1+.02*(level-1))):1800;
  EQUIPMENT.gainXp(xp);
  SAVE.gold+=map.n?90+(map.n-21)*14:260;
  if(map.n===21)arrive();
  else if(map.n===30)dialogue('tidemother','The Tidemother',
   'The current is free again. Take the seal and the chart to Sera at Steward Hall. She’ll know where the water leads.');
  else announce(map.title,'Return to Reedhaven when ready.');
  sfx('relic');save();
 }
 // Shallows around each chapter's islands: reeds and lilies at the edge, boats, posts and trees further out.
 const RUINS=new Set(['drownedcourt','tidevault','sunkentreasury','sanctuary_tide','drownedref','silentbasin','causeway']);
 function waterScenery(sc,map){
  const grid=map.grid,h=grid.length,w=grid[0].length;
  const land=t=>t!==undefined&&t!=='~';
  const ruins=RUINS.has(map.art);
  const near=ruins?[['reed2_props',1,60],['reed2_props',1,52],['reed2_props',0,54]]:
   [['reed2_props',0,66],['reed2_props',1,62],['mangrove_props',5,70],['reed2_props',0,58]];
  const far=ruins?[['reed_props',2,42],['mangrove_props',7,50],['mangrove_props',1,98],['reed2_props',1,56]]:
   [['mangrove_props',3,122],['mangrove_props',1,98],['mangrove_props',7,50],['mangrove_props',2,104],['reed_props',2,42]];
  const keep=[map.entry,...(map.spots??[])].filter(Boolean);
  const hash=(x,y,k)=>{const v=Math.sin(x*91.7+y*47.3+k*13.1+map.n*7.7)*43758.5453;return v-Math.floor(v)};
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
   if(grid[y][x]!=='~')continue;
   if(map.barge&&Math.abs(x-map.barge.center[0])<6&&Math.abs(y-map.barge.center[1])<3)continue;
   if(map.heron&&x>=15&&x<=24&&y>=14&&y<=17)continue;
   let d=9,special=false;
   for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
    const t=grid[y+j]?.[x+i];
    if(t==='T'||t==='D'){if(Math.abs(i)<=1&&Math.abs(j)<=1)special=true}
    else if(land(t))d=Math.min(d,Math.max(Math.abs(i),Math.abs(j)));
   }
   if(special||d>4||keep.some(([kx,ky])=>Math.hypot(kx-x,ky-y)<2.2))continue;
   const chance=d===1?.3:d===2?.16:.06;
   if(hash(x,y,1)>chance)continue;
   const set=d===1?near:far,[asset,index,width]=set[Math.floor(hash(x,y,2)*set.length)];
   prop(sc,asset,index,[x-.3+hash(x,y,3)*.6,y-.3+hash(x,y,4)*.6],Math.round(width*(.85+hash(x,y,5)*.3)),{flip:hash(x,y,6)>.5});
  }
 }
 function build(id){
  if(id==='hub'||rooms.has(id))return REED_TOWN.build(id);
  const map=maps.get(String(id)),sc=scene(map,true),q=status(id);
  if(map.n===25&&(q.won||q.marks.includes(0)))sc.enc.low=true;
  if(map.n===23&&q.won)sc.enc.gateUntil=G.time+18;
  syncWater(sc);
  for(const [index,x,y,width=88,asset=map.art+'_props',foot,flip] of map.decor){
   if(asset==='reed_props'&&index===5||asset==='levee_props'&&index===3)lantern(sc,[x,y],width,asset);
   else prop(sc,asset,index,[x,y],width,{foot,flip});
  }
  waterScenery(sc,map);
  const actions=marks[map.n]??optionalActions[id];
  actions.forEach(([verb,name,index,asset=map.art+'_props',width],i)=>{
   const at=map.spots[i];
   const pose=()=>map.n===23&&i<2&&(q.marks.includes(i))?3:map.n===23&&i===2&&sc.enc.gateUntil>G.time?1:id==='treasury'&&i===3&&q.complete?1:index;
   if(map.n!==24||i!==2)prop(sc,asset,pose,at,width??(i===3?92:82),{
    fallback:asset==='reed_wayfinding_post'?['causeway_props',6]:null
   });
   if(map.n===24&&i===2){
    actor(sc,'olan','Olan',at,()=>tryMark(sc,i));return;
   }
   interact(sc,at,verb,name,()=>tryMark(sc,i),73);
   if(map.n===25&&i===0){
    const lever=sc.inter[sc.inter.length-1];
    Object.defineProperty(lever,'label',{get:()=>sc.enc.low?'Raise':'Lower'});
   }
  });
  if(map.barge){
   const {x,y}=point(map.barge.center),landing=point(map.barge.trigger);
   sc.props.push({y:-900,draw(){
    if(!inView(x,y,480))return;
    const ambient=sc.enc.canRock?.31:0,start=sc.enc.rockStarted??G.time,stop=sc.enc.rockUntil??0;
    const pulse=stop>G.time&&stop>start?Math.sin(Math.PI*(G.time-start)/(stop-start)):0;
    const strength=ambient+(1-ambient)*pulse;
    cx.save();cx.translate(x,y+Math.sin(G.time*2)*strength*3);
    cx.rotate(Math.sin(G.time*6)*strength*.018);
    draw('reed_village_ferry',0,0,0,880,{center:true});cx.restore();
    draw('reed_ferry_gangway',0,landing.x,landing.y,104);
   }});
   interact(sc,map.barge.trigger,'Board','Ferryman’s barge',()=>boardFerry(sc),66);
  }
  if(map.heron)interact(sc,map.heron.trigger,'Approach','Heron’s pool',()=>approachHeron(sc),68);
  if(map.n===25){
   const at=[20.2,9.28];
   prop(sc,'tidevault_props',0,at,78);
   interact(sc,at,'Use','Far-side water lever',()=>setTide(sc,!sc.enc.low),67);
  }
  if(map.n===21){
   actor(sc,'neris','Steward Neris',[14.4,19.1],()=>dialogue('neris','Steward Neris',
    'The upper boards are dry. Look for Olan’s tide marks on the old post, then follow the mooring line.'));
   actor(sc,'olan','Olan',[12,18.7],()=>dialogue('olan','Olan',
    'Read the post ahead. We can make the return crossing after you clear the north dock.'));
  }
  const exit=map.entry.map((v,i)=>i===1?v+.55:v);
  if(id==='reflection')prop(sc,'drownedref_props',3,[exit[0]+.76,exit[1]],89);
  else lantern(sc,[exit[0]+.56,exit[1]],49);
  RETURN_SIGNS.add(sc,point(exit),complete(21)?'Reedhaven':'Ashenhold',()=>{
   if(sc.enc.active)return announce('Still under attack','Finish the encounter or retreat from the pause menu.');
   if(complete(21))arrive();else leaveFor('ashen');
  },55);
  if(map.n===23)interact(sc,[12.5,10.8],'Open','Floodgate return lever',()=>{
   sc.enc.gateUntil=G.time+18;syncWater(sc);announce('Floodgate open','You have 18 seconds to cross.');save();
  },70);
  return sc;
 }
 const previousHale=talkHale;
 talkHale=function(){
  if(!D().heardRoute||!unlocked()||RUN)return previousHale.apply(this,arguments);
  dialogue('','Captain Hale','Silverrun is downstream from Ashenhold.',[
   {label:complete(21)?'Travel to Reedhaven':'Follow the Silverrun route',fn:openRoute},
   {label:'Discuss the other roads',fn:()=>previousHale()}
  ]);
 };
 function dryCheckpoint(sc,entity){
  let closest=point(sc.map.entry),best=Infinity;
  sc.map.grid.forEach((row,y)=>{
   for(let x=0;x<row.length;x++){
    if(!'.+=TDB'.includes(row[x]))continue;
    const p=point([x,y]),distance=dist(entity,p);
    if(distance<best&&!pointInWalls(p.x,p.y)){best=distance;closest=p}
   }
  });
  return closest;
 }
 function checkSave(id,run){
  return unlocked()&&((id==='hub'||rooms.has(id))?(DEV_MODE_ACTIVE||complete(21))&&!run:maps.has(id)&&String(run?.reed)===id);
 }
 function bagItems(){
  const out=Object.entries(namedItems).flatMap(([id,[name,i]])=>D().items?.[id]?[{id:'reed-'+id,group:'quest',name,
   description:'Recovered in the Silverrun Expanse.',html:REED_ART.icon('items_keys_reed',i),qty:1}]:[]);
  if(recoveredMap())out.push({id:'reed-drowned-map',group:'quest',name:'Drowned King’s Map',
   description:'The reconstructed map leads to the Sunken Treasury.',html:REED_ART.icon('map_drowned',3),qty:1});
  else mapFragments.forEach(([name, ,found],index)=>{
   if(found())out.push({id:'reed-map-'+index,group:'quest',name,description:'A piece of the Drowned King’s Map.',
    html:REED_ART.icon('map_drowned',index),qty:1});
  });
  if(D().pearls>0)out.push({id:'reed-pearls',group:'materials',name:'Silverrun pearls',description:'Used for Reedhaven commissions.',
   html:REED_ART.icon('reed2_props',7),qty:D().pearls});
  return out;
 }
 const chapters=story.map(map=>({...map,teaser:map.goal,steps:[
  ['Set out for '+map.place,map.goal,()=>!!D().chapters?.[map.id]?.entered],
  [map.barge||map.heron||map.tidemother?'Defeat '+EDEF[map.foe].name.replace(/^The /,'the '):marks[map.n][2][1],map.goal,()=>!!D().chapters?.[map.id]?.won],
  [marks[map.n][3][1],'Finish the route at '+marks[map.n][3][1]+'.',()=>complete(map.id)]
 ]}));
 const oldUpdate=update;
 update=function(dt){
  const previous=G.scene;
  if(previous?.type==='reed'&&G.modal){
   const enc=previous.enc;
   if(enc.gateUntil>G.time)enc.gateUntil+=dt;
   if(enc.active&&Number.isFinite(enc.next))enc.next+=dt;
  }
  if(P&&previous?.type==='reed'&&previous.gateWalls.some(w=>inRect(P,w))&&previous.enc.gateUntil>0)
   previous.enc.gateUntil=Math.max(previous.enc.gateUntil,G.time+.15);
  if(previous?.type==='reed')syncWater(previous);
  const result=oldUpdate.apply(this,arguments),sc=G.scene;
  if(!G.started||sc?.type!=='reed'||G.fadeDir||G.modal||!P||P.dead)return result;
  if(sc.combat){
   if(sc.enc.active)encounter(sc);
   else tickPatrol(sc);
  }else{REED_TOWN.tick(sc,dt);REED_FISHING.tick(sc,dt)}
  return result;
 };
 const oldEnd=endRun;
 endRun=function(){
  if(!RUN?.reed)return oldEnd.apply(this,arguments);
  if(complete(21))arrive(undefined,true);else leaveFor('ashen');
 };
 const oldTarget=enemyTarget;
 enemyTarget=function(e){
  const pump=G.scene?.enc?.pump;
  if(e.reedFoe&&pump?.hp>0&&Math.hypot(e.x-P.x,e.y-P.y)>120)return pump;
  return oldTarget.apply(this,arguments);
 };
 const oldHit=hitTarget;
 hitTarget=function(e,target,damage){
  if(target&&target===G.scene?.enc?.pump){target.hp=Math.max(0,target.hp-SUPPLIES.heartstone(damage));return}
  return oldHit.apply(this,arguments);
 };
 return {D,status,complete,unlocked,current,eligible,openRoute,routeMenu,arrive,start,build,present,leaveFor,
  scene,actor,interact,dialogue,displayArt,drownedMap,checkSave,dryCheckpoint,syncWater,chapters,foeData,bagItems,routeHint,treasuryObjective};
})();

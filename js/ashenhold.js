/* Phase 2 campaign and encounters. This module reuses the game's combat,
   transitions, journal, reward economy and atomic local checkpoints. */
const ASHENHOLD=(()=>{
 const {CELL,point,blocked,prop,draw,prepare,time}=ASHEN_ART,{story,extra,hub}=ASHEN_MAPS;
 const mapOf=id=>story.find(m=>String(m.n)===String(id))||extra.find(m=>m.id===id);
 const safeIds=new Set(['hub','cottage','hall','memory',...ASHEN_MAPS.buildings.map(b=>b[5]).filter(id=>id.startsWith('home_'))]);
 const D=()=>SAVE.ashenhold??={};
 const state=id=>((D().quests??={})[id]??={});
 const key=map=>map.id??map.n;
 const unlocked=()=>DEV_MODE_ACTIVE||PILGRIMAGE.cleared(10);
 const current=()=>story.find(m=>!state(m.n).complete&&!(m.n===11&&D().gate));
 const canPlay=m=>DEV_MODE_ACTIVE||unlocked()&&(m.n===11||m.n===12&&!!D().gate||state(m.n-1).complete);
 const say=(title,line)=>{banner(title,line,3);sfx('blip')};
 const note=(title,line)=>{save();say(title,line)};
 const ore=(amount=0)=>{const d=D();d.ore=(d.ore??0)+amount;return d.ore};
 const item=(id)=>!!D().items?.[id];
 const give=id=>{(D().items??={})[id]=true};
 const award=(id,name)=>{(D().trophies??={})[id]??={name,day:SAVE.day||1}};
 const cleared=(m,p)=>p.complete||(m.boss==='rockmaw'?p.rockmaw:p.won);
 const chapters=story.map(m=>({...m,teaser:m.hint,steps:[
  [m.n===11?'Cross the First Gate':'Set out for '+m.place,m.hint,()=>!!state(m.n).entered||m.n===11&&!!D().discovered],
  [m.job,m.job,()=>!!cleared(m,state(m.n))||m.n===11&&!!D().discovered],
  [m.claim,m.claim,()=>!!state(m.n).complete||m.n===11&&!!D().gate]
 ]}));
 const foes={
  ash_wolf:['Ash Wolf',53,10,128,15,50],
  cinder_beetle:['Cinder Beetle',70,12,83,18,58],
  soot_bandit:['Soot Bandit',62,11,105,15,54],
  rock_crawler:['Rock Crawler',86,13,92,19,61],
  forge_revenant:['Forge Revenant',106,13,102,17,65],
  ash_raider:['Ash Raider',95,14,119,17,61],
  ash_trail_hunter:['Ash Trail Hunter',59,10,109,14,64],
  vent_skitter:['Vent Skitter',62,11,125,14,68],
  basalt_mauler:['Basalt Mauler',107,15,94,19,76],
  magma_husk:['Magma Husk',139,15,77,25,79],
  scribe_spirit:['Scribe Spirit',107,14,95,18,68],
  fire_drake:['Fire Drake',148,16,112,25,82],
  kiln_moth:['Kiln Moth',48,10,132,14,53],
  glassblade_duelist:['Glassblade Duelist',78,12,107,15,56],
  bellows_golem:['Bellows Golem',105,13,65,23,77],
  obsidian_sentinel:['Obsidian Sentinel',113,14,48,22,72],
  pyre_cultist:['Pyre Cultist',86,12,84,17,62],
  captain_scorra:['Captain Scorra',218,18,104,23,83,27],
  rockmaw:['Rockmaw',400,21,70,36,152,140],
  kiln_heart:['The Kiln Heart',440,22,0,40,140,150],
  slag_imp:['Slag Imp',40,9,140,12,52,8],
  cinder_regent:['Cinder Regent',480,23,82,34,152],
  gorvath:['Gorvath, Obsidian Titan',620,25,66,41,164]
 };
 const aliases={ash_wolf_elite:'ash_wolf',cinder_beetle_elite:'cinder_beetle',magma_husk_elite:'magma_husk',
  ember_vault_guard:'forge_revenant'};
 for(const [id,[name,hp,dmg,spd,r,,gold=Math.ceil(hp/10)]] of Object.entries(foes)){
  EDEF[id]={name,hp,dmg,spd,r,gold,boss:['rockmaw','kiln_heart','cinder_regent','gorvath'].includes(id),moves:[]};
 }
 const fallbackArt={kiln_moth:'cinder_beetle',glassblade_duelist:'soot_bandit',bellows_golem:'magma_husk',
  obsidian_sentinel:'forge_revenant',pyre_cultist:'scribe_spirit',captain_scorra:'ash_raider',
  ash_trail_hunter:'soot_bandit',vent_skitter:'cinder_beetle',basalt_mauler:'rock_crawler'};
 for(const [id,base] of Object.entries(aliases)){
  const def=EDEF[base];EDEF[id]={...def,name:id==='ember_vault_guard'?'Ember Guard':'Elite '+def.name,
   hp:def.hp*1.9,dmg:def.dmg*1.17,r:def.r+3,gold:def.gold*2,boss:id==='ember_vault_guard'};
 }
 function interact(sc,at,label,name,fn,range=68){
  const p=point(at);sc.inter.push({...p,label,name,fn,range});return p;
 }
 function npc(sc,id,name,at,fn,width=51){
  const p=point(at),actor={...p,name,ashenNpc:id,face:Math.PI/2,walk:0,moving:false,width};
  sc.npcs.push(actor);sc.inter.push({...p,npc:actor,label:'Talk to',name,fn,range:64});return actor;
 }
 function dialogue(id,name,speech,choices=[],sub='Ashenhold'){
  dialog(name,speech,[...choices,{label:'Leave',cancel:true}],sub);ASHEN_ART.portrait(id);
 }
 function scene(map,combat){
  const sc={type:'ashen',id:String(key(map)),map,label:map.place,w:map.grid[0].length*CELL,
   h:map.grid.length*CELL,ashen:true,combat,talk:true,walls:[],circles:[],props:[],inter:[],zones:[],npcs:[],
   hint:combat?'Follow the route markers':map.id==='hub'?'Pilgrim posting south of the forge':'Use the marked exit to return',
   act:{...ACTS[1],glow:'#e5a261'},torches:[],enc:{}};
  let bands=new Map();
  map.grid.forEach((row,y)=>{
   const next=new Map();
   for(let x=0;x<row.length;){
    if(!blocked(row[x])){x++;continue}
    const from=x;
    while(x<row.length&&blocked(row[x]))x++;
    const id=from+'-'+x,prior=bands.get(id),wall=prior??{x:from*CELL,y:y*CELL,w:(x-from)*CELL,h:0};
    if(!prior)sc.walls.push(wall);
    wall.h+=CELL;next.set(id,wall);
   }
   bands=next;
  });
  sc.bg=prepare(sc);return sc;
 }
 function present(sc,at){
  G.scene=sc;const p=point(at??sc.map.entry);newPlayer(p.x,p.y);clearWorld();
  P.face=-Math.PI/2;snapCamera();save();sfx('door');
 }
 function bank(){
  if(!RUN)return;
  SAVE.gold+=Math.floor(RUN.gold||0);SAVE.shards+=RUN.shards||0;SAVE.kills+=RUN.kills||0;RUN=null;
 }
 function goHome(){
  transition(()=>{bank();newPlayer(0,0);enterVillage('gate');save()});
 }
 function arrive(reached=false,at){
  if(!unlocked())return;
  transition(()=>{
   bank();D().discovered=true;D().cottage=true;
   if(reached)state(11).reached=true;
   present(ASHEN_TOWN.build(hub),at);
   if(!at&&!D().gate)say('Ashenhold','Activate the waygate south of the forge.');
  });
 }
 function depart(){
  if(!unlocked()||G.fadeDir)return;
  if(D().discovered)return arrive();
  start(11,true);
 }
 function start(id,fromFirstGate=false){
  const m=mapOf(id);
  if(!m||!unlocked()||G.fadeDir||RUN&&!fromFirstGate)return;
  if(!m.id&&!canPlay(m))return say('The road is closed','Complete the preceding chapter first.');
  if(m.id&&!ASHEN_TOWN.optionalReady(m.id))return;
  transition(()=>{
   bank();state(key(m)).entered=true;
   RUN={act:1,room:0,gold:0,shards:0,kills:0,bc:{},list:[],t:0,ashen:key(m)};
   SUPPLIES.begin();present(build(key(m)));
   say(m.place,m.job??'Find the trial marker.');
  });
 }
 function leave(sc){
  if(sc.enc.mode)return say('Still under attack','Finish the encounter or retreat from the pause menu.');
  if(D().discovered)arrive();else goHome();
 }
 function mark(sc,id,name,index,ambushCleared=false){
  const m=sc.map,p=state(key(m));
  if(cleared(m,p))return;
  if(id==='bellows'&&!item('pattern'))return say('A missing pattern','Speak to Brannoc at his Thornwick forge.');
  if(id==='turn'&&!m.sequence.slice(0,2).every(s=>(p.marks??[]).includes(s)))
   return say('The wheel is hot','Redirect both heat switches first.');
  if(sc.enc.mode==='boss'&&m.n===20&&!m.id){
   const vents=sc.enc.vents??=[];
   if(!vents.includes(id))vents.push(id);
   if(vents.length===2){sc.enc.vents=[];sc.enc.until=G.time+13;return note('The core is exposed','Strike the Regent while the vents are reversed.')}
   return say(name,'Reverse the other vent to expose the core.');
  }
  const marks=p.marks??=[];
  if(marks.includes(id))return say(name,'This mechanism is already set.');
  if(m.ordered&&m.sequence[marks.length]!==id)
   return say('Check the order',m.nodes.map(n=>n[2]).join(' → '));
  const ambush=m.markAmbush;
  if(id===ambush?.mark&&!ambushCleared){
   if(sc.enc.mode)return;
   sc.enc={mode:'patrol',pendingMark:{id,name,index}};
   waveAt(sc,ambush.at,ambush.foes);
   return note(ambush.title,ambush.hint);
  }
  marks.push(id);if(m.turn)syncSpan(sc);
  const line=m.n===18?['Ore was taken from the mines.','The forge drew power from the stolen Heartstone.','The coolant and orders came from the Silverrun seal.'][index]:
   marks.length===m.sequence.length?'The route is ready. Approach the trial marker.':marks.length+' of '+m.sequence.length+' mechanisms set';
  note(name,line);
 }
 function syncSpan(sc){
  if(!sc.span)return;
  const open=state(key(sc.map)).marks?.includes('turn');
  sc.walls=sc.walls.filter(w=>w!==sc.span);
  if(!open)sc.walls.push(sc.span);
 }
 function nodes(sc){
  const m=sc.map,p=state(key(m));
  for(const [index,[id,verb,name,at,frame]] of (m.nodes??[]).entries()){
   const toggle=['peaks','gorvath'].includes(m.art)||m.n===15&&!m.id&&id!=='turn';
   prop(sc,m.art+'_props',()=>frame+(toggle&&p.marks?.includes(id)?1:0),at,82,24);
   interact(sc,at,verb,name,()=>mark(sc,id,name,index));
  }
  if(m.turn){
   const pos=point(m.turn);
   sc.span={x:pos.x-CELL/2,y:pos.y-CELL/2,w:CELL,h:CELL};
   sc.props.push({y:-100,draw(){
    if(!inView(pos.x,pos.y,110))return;
    ASHEN_ART.rotationDeck(cx,pos,p.marks?.includes('turn'));
   }});
   syncSpan(sc);
  }
 }
 function objective(at,hp){
  return {...point(at),r:20,hp,maxHp:hp};
 }
 function waveAt(sc,pos,types){
  const {x,y}=point(pos);
  const pass=(x0,y0,r)=>!sc.walls.some(w=>Math.hypot(x0-clamp(x0,w.x,w.x+w.w),y0-clamp(y0,w.y,w.y+w.h))<r);
  const placed=[];
  types.forEach((type,i)=>{
   const radius=EDEF[type].r+6;
   let sx=x,sy=y;
   for(let j=0;j<40;j++){
    const a=i*TAU/types.length+(j%8)*TAU/8,dist=83+Math.floor(j/8)*36;
    const nx=x+Math.cos(a)*dist,ny=y+Math.sin(a)*dist;
    if(nx<radius||ny<radius||nx>sc.w-radius||ny>sc.h-radius||!pass(nx,ny,radius)||Math.hypot(P.x-nx,P.y-ny)<54)continue;
    if(placed.some(e=>Math.hypot(e.x-nx,e.y-ny)<e.r+radius))continue;
    sx=nx;sy=ny;break;
   }
   const e=spawnEnemy(type,sx,sy);
   e.ashenFoe=true;
   if(type==='captain_scorra'){
    e.elite=true;e.name=EDEF[type].name;e.nameplate=true;
   }
   placed.push(e);
  });
 }
 function begin(sc){
  const m=sc.map,p=state(key(m));
  if(sc.enc.mode)return;
  if(cleared(m,p)&&m.id!=='defense')return say('The trial is clear',m.claim??'Collect the reward.');
  if(m.id==='pocket'&&!item('regulator'))return;
  if(m.sequence&&!m.sequence.every(k=>p.marks?.includes(k)))return say('The way is sealed',m.job??'Set all the mechanisms first.');
  if(m.boss){
   const {x,y}=point(m.arena),e=spawnEnemy(m.boss,x,y);
   e.ashenFoe=true;sc.enc={mode:'boss',until:m.boss==='cinder_regent'?G.time+13:0};
   const line={cinder_regent:'Reuse the two vents when the core closes.',rockmaw:'Stay ready to roll when the stone breaks.',
    kiln_heart:'Dodge the vent fire, then strike while the core is open.',
    gorvath:'Move off the path of his ground strikes.'};
   say(e.name,line[m.boss]??'Watch the titan’s wind-up.');return save();
  }
  sc.enc={mode:m.escort?'escort':'waves',wave:0,wait:.5,start:G.time};
  if(m.defend)sc.enc.core=objective(m.target,m.id==='defense'?390:290);
  if(m.escort){
   const first=m.escort[0];
   sc.enc.carts=[objective(first,125),objective([first[0]-.46,first[1]+.5],125)];
   sc.enc.stop=1;
  }
  note(m.escort?'Convoy on the move':m.defend?'Hold the line':'The clearing stirs',m.job??'Defeat the wave and protect the Heartstone.');
 }
 function meters(sc){
  const m=sc.map;
  if(m.target){
   prop(sc,m.id==='defense'?'emberguard_props':'ash_furnace',()=>m.id==='defense'?0:time(5)%4,
    m.target,106,20,{glow:'#fca452'});
  }
  if(!m.target&&!m.escort)return;
  sc.props.push({y:0,draw(){
   const list=sc.enc.carts??(sc.enc.core?[sc.enc.core]:[]);
   for(const body of list){
    if(!inView(body.x,body.y,120))continue;
    if(m.escort)draw('ashfall_props',body.hp>0?4:3,body.x,body.y,81);
    const fy=body.y-70;cx.fillStyle='#1f1720';cx.fillRect(body.x-25,fy,50,7);
    cx.fillStyle='#e98758';cx.fillRect(body.x-23,fy+2,46*body.hp/body.maxHp,3);
   }
  }});
 }
 const defensePool=['ash_wolf','cinder_beetle','bellows_golem','forge_revenant',
  'obsidian_sentinel','magma_husk','kiln_moth','pyre_cultist'];
 function defenseWave(n){
  const types=Array.from({length:Math.min(2+Math.floor(n/2),7)},(_,i)=>defensePool[(i+n-1)%defensePool.length]);
  if(n%5===0)types[0]='ember_vault_guard';
  return types;
 }
 function trial(sc,dt){
  const e=sc.enc,m=sc.map;
  if(!e.mode||e.mode==='boss')return;
  if(e.core?.hp<=0||e.carts?.every(c=>!c.hp)){
   enemies=[];projs=[];sc.enc={};
   return note('Hold lost','You can restart at the trial marker.');
  }
  if(enemies.some(o=>!o.dead))return;
  if(e.mode==='patrol'){
   sc.enc={};
   if(e.pendingMark){
    const {id,name,index}=e.pendingMark;
    if(m.n===11)state(key(m)).patrolCleared=true;
    mark(sc,id,name,index,true);return;
   }
   state(key(m)).patrolCleared=true;
   sc.inter=sc.inter.filter(it=>it.name!==m.patrol?.[0]);
   return note('Patrol defeated','The route is clear.');
  }
  if(m.boss){
   sc.enc={};
   if(m.boss==='rockmaw')return note('Something moves below','Approach the quarry door to challenge Rockmaw.');
   return note('The foundry stirs','Wake the kiln once the bellows and coolant are ready.');
  }
  e.wait-=dt;
  if(e.wait>0)return;
  if(m.escort&&e.stop<m.escort.length){
   if(Math.hypot(P.x-e.carts[0].x,P.y-e.carts[0].y)>230)return;
   const next=point(m.escort[e.stop]),cart=e.carts[0],dx=next.x-cart.x,dy=next.y-cart.y,len=Math.hypot(dx,dy);
   const t=Math.min(1,102*dt/Math.max(1,len));
   for(const c of e.carts){c.x+=dx*t;c.y+=dy*t}
   if(len>4)return;
   e.stop++;
   if(m.waves[e.wave]){waveAt(sc,m.escort[e.stop-1],m.waves[e.wave++]);e.wait=.7;return}
  }
  if(m.id==='defense'){
   if(e.wave>0){
    const d=D();d.defenseBest=Math.max(d.defenseBest??0,e.wave);
    d.defenseTimes??={};d.defenseTimes[e.wave]=Math.min(d.defenseTimes[e.wave]??Infinity,G.time-e.start);
    if(e.wave>(d.defensePaid??0)){
     d.defensePaid=e.wave;ore(e.wave%5===0?3:1);RUN.gold+=30+e.wave*4;
    }
    if(e.wave>=5)award('emberguard','Emberguard’s Oath');
    save();
   }
   e.wave++;waveAt(sc,m.arena,defenseWave(e.wave));e.wait=1.15;return say('Emberguard · Wave '+e.wave,'Protect the Heartstone.');
  }
  if(!m.escort&&e.wave<m.waves.length){
   const wave=e.wave++;
   waveAt(sc,m.waveSites?.[wave]??m.arena,m.waves[wave]);e.wait=.8;
   return say('Attack · '+e.wave+' of '+m.waves.length,m.job??'Hold the clearing.');
  }
  const p=state(key(m));p.won=true;
  if(e.carts?.every(c=>c.hp>0))p.both=true;
  sc.enc={};healP(P.maxHp*.23);note('The clearing is safe',m.claim??'Claim the reward.');
 }
 function finish(sc){
  const m=sc.map,p=state(key(m)),d=D();
  if(m.id==='defense'){
   if(sc.enc.mode&&enemies.some(e=>!e.dead))return say('In combat','Clear this wave before withdrawing.');
   sc.enc={};return arrive();
  }
  if(!cleared(m,p))return say('Still contested',m.job??'Finish the trial first.');
  if(p.complete)return say('Already secured','You can return to Ashenhold.');
  if(m.n===11&&!m.id)return arrive(true);
  p.complete=true;
  const loot={14:'counterweight',15:'regulator',18:'order',19:'beacon',20:'testimony'};
  if(!m.id&&loot[m.n])give(loot[m.n]);
  if(!m.id&&m.n===14){give('insignia');award(16,'Miner’s Salvation')}
  if(!m.id&&m.n===15){award(17,'Ember Vault Guardian');give('ember_guard')}
  if(!m.id&&m.n===16&&p.both)award(18,'Protector of the Convoy');
  if(!m.id&&m.n===17)award(19,'Heart of the Kiln');
  if(!m.id&&m.n===19)award(21,'Beacon of Three Fires');
  if(!m.id&&m.n===20){give('flame');d.witness=true;d.silverrun=true;award(22,'Cinder Regent’s Crown')}
  if(m.id==='pocket'){give('pocket_relic');award(20,'Lost Flame');(d.fragments??={}).pocket=true}
  if(m.id==='vault'){give('vault_seal');award('vault','Burning Depths')}
  if(m.id==='titan'){give('titan_core');award(71,'King Beneath the Ashes')}
  if(m.id==='elites')p.complete=p.won=false;
  if(m.id!=='elites'){ore(m.id?8:2);SAVE.gold+=m.id?440:230+m.n*13;SAVE.shards+=m.id?3:2;EQUIPMENT.gainXp(1570+(m.n-11)*170)}
  const next=m.id?'Return to Ashenhold when you are ready.':({
   13:'Yara opens the workshop. Dren is looking for Captain Varric.',
   15:'Ember Guard unlocked. Press G or use the guard button. The Ember Pocket is open.',
   20:'Flame Fragment I recovered. Sera marked the Silverrun route.'
  }[m.n]??'Return to Ashenhold when you are ready.');
  note(m.id==='titan'?'Gorvath falls':m.title??m.place,next);
 }
 function activate(){
  if(!D().discovered||D().gate)return;
  D().gate=true;give('manifest');state(11).entered=true;state(11).won=true;state(11).complete=true;
  ore(2);SAVE.gold+=310;EQUIPMENT.gainXp(1460);
  note('Ashenhold waygate active','Meet Orin at the workshop for the Glass Road.');
 }
 function build(id){
  if(safeIds.has(id))return ASHEN_TOWN.build(id==='hub'?hub:id);
  const m=mapOf(id),sc=scene(m,true),p=state(key(m));
  for(const [x,y,frame,width] of m.props??[])prop(sc,m.art+'_props',frame,[x,y],width,Math.round(width*.28));
  for(const vent of m.kilnVents??[])prop(sc,'foundry_props',7,vent,42,13);
  nodes(sc);meters(sc);
  if(m.hazards?.length)sc.props.push({y:-200,draw:()=>hazards(sc)});
  RETURN_SIGNS.add(sc,point([m.entry[0],m.entry[1]+.65]),D().discovered?'Ashenhold':'Thornwick',()=>leave(sc),55);
  const triggers={13:'Defend the smiths',14:'Challenge Rockmaw',16:'Talla’s convoy',17:'Wake the kiln',20:'Challenge the Regent',
   defense:'Start Emberguard',titan:'Summon Gorvath'};
  const ends={11:'Ashenhold south gate',14:'Free the miners',15:'Heat regulator',16:'Convoy delivery',
   17:'Kiln core',18:'Silverrun ledger',19:'Cathedral marker',20:'Release the Cinder Regent',defense:'Withdraw from Emberguard',
   titan:'Titan core'};
  interact(sc,m.trigger,'Begin',triggers[key(m)]??'Trial marker',()=>begin(sc),75);
  interact(sc,m.finish,m.id==='defense'?'Leave':'Collect',ends[key(m)]??'Regional report',()=>finish(sc),72);
  if(m.patrol&&!p.patrolCleared&&!cleared(m,p)){
   const [name,at,types]=m.patrol;
   interact(sc,at,'Search',name,()=>{
    if(sc.enc.mode||cleared(m,p))return;
    sc.enc={mode:'patrol'};
    waveAt(sc,at,types);note(name,'Defeat the enemies holding this route.');
   },68);
  }
  if(m.n===11&&!m.id)npc(sc,'talla','Talla',[12.2,19.2],()=>dialogue('talla','Talla',
   'The ore was taken off three wagons. The trail goes north, and the wolves have it now.'));
  if(m.n===14&&!m.id){
   npc(sc,p.complete?'varric':'varric_captive','Varric',[22,5.4],()=>cleared(m,p)?finish(sc):
    dialogue('varric_captive','Varric','The miners are down here with me. Clear the gallery so we can get them out.'));
   npc(sc,'ash_miner','Trapped miner',[23,6.5],()=>say('Trapped miner',p.complete?'We’re heading back to Ashenhold.':'Captain Varric kept us alive until help came.'));
  }
  if(m.n===15&&!m.id)interact(sc,[9,7],'Enter','Ember Pocket',()=>{
   if(!p.complete)return say('The vent is too hot','Recover the regulator first.');
   if(sc.enc.mode)return;
   transition(()=>{bank();RUN={act:1,room:0,gold:0,shards:0,kills:0,bc:{},list:[],t:0,ashen:'pocket'};present(build('pocket'))});
  });
  return sc;
 }
 function hazards(sc){
  const p=state(key(sc.map));
  for(const [id,x,y] of sc.map.hazards??[]){
   if(p.marks?.includes(id))continue;
   const pos=point([x,y]),phase=(G.time+x*.039+y*.07)%4.8;
   if(phase>1.2)continue;
   if(inView(pos.x,pos.y,90))draw('fx_ash',Math.min(3,Math.floor(phase*3)),pos.x,pos.y,90,cx,false,true);
  }
 }
 const beforeRender=render;
 render=function(){
  const sc=G.scene;
  if(!sc?.ashen)return beforeRender.apply(this,arguments);
  const old=PXU;
  if(GFX.dprCap>1)PXU=Math.min(PXU,1/(S*Math.min(DPR,Math.sqrt(3200000/(W*H)))));
  try{return beforeRender.apply(this,arguments)}finally{PXU=old}
 };
 const beforeUpdate=update;
 update=function(dt){
  const result=beforeUpdate.apply(this,arguments),sc=G.scene;
  if(!sc?.ashen||G.modal||G.fadeDir||P.dead)return result;
  if(sc.combat){
   if(sc.enc.mode)trial(sc,dt);
   if(sc.map.hazards?.length)for(const entry of sc.map.hazards){
    const [id,x,y]=entry,p=point([x,y]),age=(G.time+x*.039+y*.07)%4.8;
    if(age>.72&&age<1.2&&!state(key(sc.map)).marks?.includes(id)&&Math.hypot(P.x-p.x,P.y-p.y)<33)
     hurtPlayer(sc.map.n===19?16:12);
   }
   syncSpan(sc);
  }else ASHEN_TOWN.tick(sc,dt);
  return result;
 };
 const priorTarget=enemyTarget;
 enemyTarget=function(e){
  const en=G.scene?.enc,active=en?.carts?.filter(c=>c.hp>0)??(en?.core?.hp>0?[en.core]:[]);
  if(RUN?.ashen&&active.length&&Math.hypot(e.x-P.x,e.y-P.y)>115)
   return active.reduce((a,b)=>dist(e,a)<dist(e,b)?a:b);
  return priorTarget.apply(this,arguments);
 };
 const beforeHit=hitTarget;
 hitTarget=function(e,target,dmg){
  const en=G.scene?.enc;
  if(RUN?.ashen&&target&&(target===en?.core||en?.carts?.includes(target))){
   target.hp=Math.max(0,target.hp-SUPPLIES.heartstone(dmg));return;
  }
  return beforeHit.apply(this,arguments);
 };
 const lose=endRun;
 endRun=function(victory,why){
  if(!RUN?.ashen)return lose.apply(this,arguments);
  const back=D().discovered;
  if(back)arrive();else goHome();
  setTimeout(()=>{if(G.scene?.id==='hub'||G.scene?.type==='village')say('Returned safely',why??'Your progress was saved.')},950);
 };
 const beforeHale=talkHale;
 talkHale=function(){
  if(!unlocked()||RUN)return beforeHale.apply(this,arguments);
  dialogue('hale','Captain Hale','The First Gate stands open. Talla’s ore trail leads to Ashenhold.',[
   {label:D().discovered?'Travel to Ashenhold':'Cross the First Gate',fn:depart},
   {label:'Revisit Thornwick’s pilgrim routes',fn:()=>beforeHale()}
  ]);
 };
 const extraNPC=window.NPC_EXTRA;
 window.NPC_EXTRA=function(id){
  const list=extraNPC?.(id)||[];
  if(id==='brannoc'&&state(16).complete&&!item('pattern'))list.unshift({label:'Ask for the bellows pattern',fn:pattern});
  return list;
 };
 const beforeSmith=talkSmith;
 talkSmith=function(){
  if(state(16).complete&&!item('pattern'))return dialogue('brannoc','Brannoc','The kiln needs a wider intake. Take my old pattern to Yara.',[
   {label:'Take the bellows pattern',fn:pattern},{label:'Show me the forge',fn:()=>beforeSmith()}
  ],'Blacksmith');
  return beforeSmith.apply(this,arguments);
 };
 function pattern(){if(!state(16).complete)return;give('pattern');note('Bellows pattern','Bring Brannoc’s pattern to the Sleeping Kiln.')}
 function checkSave(id,run){return unlocked()&&(safeIds.has(id)?!run:!!mapOf(id)&&String(run?.ashen)===id)}
 function bagItems(){
  const labels=[['manifest','Ore manifest'],['regulator','Heat regulator'],['pattern','Bellows pattern'],
   ['order','Extraction order'],['beacon','Beacon torch'],['testimony','Yara’s testimony'],
   ['insignia','Guard insignia'],['counterweight','Lift counterweight']];
  const cards=labels.flatMap(([id,name],index)=>item(id)?[{id:'ashen-'+id,group:'quest',name,
   description:'Recovered in the Emberwake Highlands.',html:ASHEN_ART.icon('items_keys_ash',index),qty:1}]:[]);
  if(ore()>0)cards.push({id:'ashen-ore',group:'materials',name:'Cinder ore',description:'Used for Ashenhold commissions.',
   html:ASHEN_ART.icon('items_materials',0),qty:ore()});
  if(item('flame'))cards.push({id:'ashen-flame',group:'quest',name:'Flame Fragment I',description:'The restored flame of Ashenhold.',
   html:ASHEN_ART.icon('emberpocket_props',2),qty:1});
  return cards;
 }
 return {D,state,key,story,chapters,foes,aliases,fallbackArt,item,give,ore,award,say,note,scene,interact,npc,dialogue,
  build,depart,start,arrive,goHome,present,activate,unlocked,current,canPlay,checkSave,bagItems};
})();

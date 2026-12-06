/* Aldric's arena. A bout has its own record and returns to the village it started from. */
const BOSS_ARENA=(()=>{
 const WARDEN='arena_veilkeeper',ALPHA='arena_mutated_alpha',SAND='#eeb178';
 EDEF[ALPHA]={...EDEF.alpha,name:'Mutated Wolf Alpha',boss:true,hp:Math.max(800,EDEF.alpha.hp*3),moves:[]};
 EDEF[WARDEN]={name:'Sire, The Champion',hp:1850,dmg:32,spd:115,r:32,gold:0,boss:true,moves:[]};
 const byRegion=[
  ['The Spire',['warden','hexmother','king']],
  ['Thornwood',['briar','rook','hunter','rotheart',ALPHA]],
  ['Pilgrim Road',PILGRIMAGE_MAPS.map(m=>m.boss[0])],
  ['Ashenhold',['rockmaw','kiln_heart','cinder_regent','ember_vault_guard','gorvath']],
  ['Reedhaven',['reed_ferryman','pale_heron','tidemother','nythrassa']],
  ['Astravale',['high_zealot_orvane','unwritten','star_warden','xytherion']],
  ['Aurelhaven',['choir_commander','vaeltharion','seraphax']]
 ];
 const listed=new Set(byRegion.flatMap(([,ids])=>ids));
 const extra=Object.keys(EDEF).filter(id=>EDEF[id].boss&&id!==WARDEN&&!listed.has(id));
 if(extra.length)byRegion.push(['Other challengers',extra]);
 const roster=byRegion.flatMap(([,ids])=>ids.filter(id=>EDEF[id]?.boss));
 function data(){
  const record=SAVE.arena??={};
  if(!record.rosterIncludesUnwritten){
   const previousRoster=roster.filter(id=>id!=='unwritten'&&(id!=='high_zealot_orvane'||record.rosterIncludesOrvane)&&(id!=='pale_heron'||record.rosterIncludesHeron)&&(id!=='reed_ferryman'||record.rosterIncludesFerryman)&&
    (id!=='kiln_heart'||record.rosterIncludesKilnHeart)&&(id!=='rockmaw'||record.rosterIncludesRockmaw));
   const alreadyWon=previousRoster.every(id=>record.wins?.[id]);
   if(alreadyWon)record.championUnlocked=true;
   record.rosterIncludesRockmaw=true;
   record.rosterIncludesKilnHeart=true;
   record.rosterIncludesFerryman=true;
   record.rosterIncludesHeron=true;
   record.rosterIncludesOrvane=true;
   record.rosterIncludesUnwritten=true;
   save();
  }
  return record;
 }
 const beaten=id=>!!data().wins?.[id];
 // A boss joins Aldric's lists once the knight has faced it outside the arena (Dev Mode opens every bout).
 const metLog=()=>SAVE.bossesMet??={};
 function met(id){
  if(DEV_MODE_ACTIVE||metLog()[id]||SAVE.bosses?.[id]>0||beaten(id))return true;
  return id===ALPHA&&!!(SAVE.tw?.malpha||SAVE.tw?.alphaSpent>0);
 }
 const meet=id=>{if(id&&EDEF[id]?.boss&&id!==WARDEN&&!metLog()[id]){metLog()[id]=true;save()}};
 const storySpawn=spawnEnemy;
 spawnEnemy=function(type){const e=storySpawn.apply(this,arguments);if(!RUN?.arena)meet(type);return e};
 const count=()=>roster.filter(beaten).length;
 function unlocked(){
  const record=data();
  if(record.championUnlocked)return true;
  if(count()!==roster.length)return false;
  record.championUnlocked=true;save();
  return true;
 }
 const image=path=>{const im=new Image();im.src=path;return im};
 const content=name=>'assets/arena/'+name+'.webp';
 const backdrop=image(content('grandstand')),hostWalk=image(content('aldric_village_walk'));
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const crowdSections=[
  [[235,82],[267,82],[334,76],[386,83],[459,86],[522,83],[576,84],[633,85],[662,84],
   [217,149],[252,148],[315,150],[377,151],[435,150],[497,149],[562,150],[629,149],[708,149]],
  [[869,81],[902,82],[936,77],[992,82],[1048,84],[1074,82],[1123,83],[1178,83],[1231,87],[1293,82],
   [825,148],[882,149],[944,149],[1000,150],[1067,148],[1124,149],[1183,149],[1242,149],[1312,149]],
  [[17,207],[43,209],[26,239],[64,236],[16,268],[49,289],[19,309],[72,304],
   [16,362],[46,385],[71,378],[29,426],[68,434],[18,472],[56,482],
   [15,530],[55,544],[31,572],[66,579],[20,624],[57,630],[35,662],[66,668]],
  [[1493,207],[1518,228],[1472,234],[1505,258],[1451,278],[1496,287],[1519,309],
   [1492,372],[1520,361],[1468,378],[1495,411],[1522,436],[1473,460],[1500,476],
   [1511,529],[1481,555],[1521,555],[1474,583],[1512,611],[1483,636],[1513,662],[1469,664]]
 ];
 const sleeveColors=['#78412f','#5a3d46','#4d5938','#665137','#414a56'];
 const crowdSeats=crowdSections.flat().map(([x,y],i)=>({
  x,y,phase:(i*17%59)/59,rate:.55+(i*7%13)*.055,side:i%3===0?-1:1,
  sleeves:sleeveColors[i%sleeveColors.length],clap:i%4===0
 }));
 const bossArt={};
 const attackPatterns={
  briar:['slam','volley','volley'],rook:['charge','knife','slam'],
  rotheart:['slam','spores'],[ALPHA]:['charge','howl','charge'],
  ember_vault_guard:['charge','slam','volley'],
  tidemother:['volley','slam','volley'],nythrassa:['charge','volley','charge'],
  star_warden:['slam','volley','charge'],xytherion:['charge','volley','volley'],
  choir_commander:['volley','charge','slam'],vaeltharion:['volley','slam','charge','volley'],
  seraphax:['charge','charge','volley'],[WARDEN]:['charge','volley','slam','volley']
 };
 for(const map of PILGRIMAGE_MAPS)attackPatterns[map.boss[0]]=map.boss[7].map(move=>move==='sweep'?'charge':move==='ring'?'volley':move);
 const sheet=(path,cols,rows,width)=>({path:'assets/'+path,cols,rows,width});
 const bundledBoss=(region,id,width,layout)=>{
  const stem=region+'/boss_'+(id==='vaeltharion'?'vaeltharion_p1':id);
  const actions=sheet(stem+'_attack.webp',4,2,width);
  bossArt[id]={walk:sheet(stem+'_walk.webp',3,4,width),attack:actions,layout};
  if(layout!=='pilgrimage')bossArt[id].skill=sheet(stem+'_skill.webp',4,2,width);
 };
 for(const {boss:[id,,,,,,width]} of PILGRIMAGE_MAPS)bundledBoss('pilgrimage',id,width,'pilgrimage');
 for(const [region,layout,entries] of [
  ['reedhaven','side',[['tidemother',148],['nythrassa',156]]],
  ['astravale','back',[['star_warden',150],['xytherion',165]]],
  ['aurelhaven','back',[['choir_commander',142],['seraphax',158],['vaeltharion',166]]]
 ])for(const [id,width] of entries)bundledBoss(region,id,width,layout);
 for(const id of ['warden','hexmother','king']){
  bossArt[id]={attack:sheet('arena/'+id+'_attack.webp',4,1,193.33)};
 }
 bossArt[ALPHA]={walk:sheet('updates/mutated_wolf_alpha_walk.webp',3,4,122),
  attack:sheet('updates/mutated_wolf_alpha_attack.webp',6,1,122),frames:[0,1,3,5]};
 bossArt.briar={walk:sheet('updates/boss_briar.png',3,8,115),
  layout:'briar',frames:[0,0,1,2]};
 bossArt.rotheart={walk:sheet('seed_of_sorrow/rotheart.png',3,6,160),
  layout:'rotheart',frames:[0,0,1,2]};
 bossArt.rook={walk:sheet('kindling_road/rook_foe.png',3,5,72),layout:'rook',frames:[0,1,2,0]};
 const emberActions=sheet('arena/actions/ember_vault_guard.webp',4,2,121*1.3);
 bossArt.ember_vault_guard={walk:sheet('ashenhold/forge_revenant_walk.webp',3,4,121),
  attack:emberActions,skill:emberActions,layout:'regional',skillMove:'slam',skillColor:'#ffb26c'};
 for(const art of Object.values(bossArt))art.attack??=art.walk;
 function primeBoss(id){
  const refreshed=BOSS_SPRITES.warm(id);
  if(refreshed)return refreshed;
  if(id==='hunter')return HUNTER_BOSS.warm().life;
  if(id===WARDEN)return VEILED_CHAMPION.warm().life_one;
  const art=bossArt[id];
  if(art)for(const spec of [art.walk,art.attack,art.skill])if(spec)spec.image??=image(spec.path);
  return art?.walk?.image??art?.attack?.image;
 }
 const platePath=id=>'assets/arena/nameplates/'+id+'.webp?v='+(id==='star_warden'?'20261204starwarden':id==='xytherion'?'20261204xytherion':'20261204e');
 const plates=new Map();
 const plateTitleCenter={kiln_heart:.62,pale_heron:.65,unwritten:.58,xytherion:.57};
 // Width of each plate's dark label band, as a share of the image (measured from the art).
 const plateBand={arena_mutated_alpha:.62,arena_veilkeeper:.48,avarok:.59,bellbound:.56,briar:.61,choir_commander:.49,cinder_regent:.55,
  ember_vault_guard:.59,forsaken_pilgrim:.61,gorvath:.59,hexmother:.63,high_zealot_orvane:.78,hollow_remnant:.49,hunter:.6,ironbound:.56,
  kiln_heart:.64,king:.62,nythrassa:.57,pale_heron:.69,reed_ferryman:.83,rockmaw:.69,rook:.63,rotheart:.63,seraphax:.55,star_warden:.72,
  tidemother:.53,unwritten:.78,vaeltharion:.44,warden:.62,xytherion:.72};
 function loadNameplate(id){
  if(!plates.has(id))plates.set(id,image(platePath(id)));
  return plates.get(id);
 }
 function paintNameplate(id,x,bottom,maxWidth,maxHeight){
  const plate=loadNameplate(id);
  if(!plate?.naturalWidth)return null;
  const scale=Math.min(maxWidth/plate.naturalWidth,maxHeight/plate.naturalHeight);
  const width=plate.naturalWidth*scale,height=plate.naturalHeight*scale;
  cx.drawImage(plate,x-width/2,bottom-height,width,height);
  const titleCenter=plateTitleCenter[id]??.5;
  return {width,centerY:bottom-height*(1-titleCenter)};
 }
 const dialogBox=document.createElement('div');
 dialogBox.id='bossArenaMenu';dialogBox.className='overlay';dialogBox.hidden=true;
 dialogBox.setAttribute('role','dialog');dialogBox.setAttribute('aria-modal','true');dialogBox.setAttribute('aria-labelledby','arenaTitle');
 dialogBox.innerHTML=`<section class="box plaque arena-menu">
  <header><div><p class="arena-kicker">Aldric, Arena Herald</p><h2 id="arenaTitle">The Grand Arena</h2><p id="arenaProgress"></p></div>
   <button type="button" class="ghost" id="arenaClose">Back</button></header>
  <nav id="arenaRegions" aria-label="Boss regions"></nav>
  <div id="arenaBosses" class="arena-boss-grid" aria-live="polite"></div>
  <footer><div class="arena-challenges"><button type="button" id="arenaGauntlet">Full gauntlet</button>
   <button type="button" id="arenaSecret" data-ui-custom>Mysterious challenger</button></div>
   <p id="arenaHint"></p></footer>
 </section>`;
 document.body.append(dialogBox);
 function showRegion(region){
  const list=$('arenaBosses');
  for(const tab of $('arenaRegions').children)tab.setAttribute('aria-pressed',String(tab.dataset.region===region));
  list.replaceChildren();
  const ids=byRegion.find(([name])=>name===region)[1];
  for(const id of ids.filter(id=>roster.includes(id))){
   // The plate carries the short name; an epithet after the comma sits underneath it.
   const full=EDEF[id].name,[main,...rest]=full.split(/,\s*/),epithet=rest.join(', ');
   const button=document.createElement('button'),plate=document.createElement('span'),name=document.createElement('span');
   button.type='button';button.className='arena-nameplate';button.dataset.uiCustom='';
   plate.className='arena-plate';
   plate.style.setProperty('--arena-plate','url("'+new URL(platePath(id),document.baseURI)+'")');
   plate.style.setProperty('--title-y',((plateTitleCenter[id]??.5)-.5)*100+'%');
   name.className='arena-plate-name';name.textContent=main;name.dataset.plate=id;
   plate.append(name);button.append(plate);
   const caption=document.createElement('small');
   caption.className='arena-plate-caption';caption.textContent=epithet||(beaten(id)?'Defeated':'Undefeated');
   button.append(caption);
   button.setAttribute('aria-label',full+(beaten(id)?', defeated':''));
   if(!met(id)){
    button.disabled=true;button.classList.add('arena-locked');
    name.textContent='???';caption.textContent='Not yet encountered';
    button.setAttribute('aria-label','Locked: face this boss on your journey first');
   }else if(beaten(id)){
    button.classList.add('arena-beaten');
    const mark=document.createElement('i');
    mark.textContent='✓';mark.setAttribute('aria-hidden','true');plate.append(mark);
   }
   button.addEventListener('click',()=>{if(met(id))enter([id])});
   list.append(button);
  }
  requestAnimationFrame(fitNames);
 }
 // Shrink any name that would spill past its plate's label band.
 function fitNames(){
  for(const name of $('arenaBosses').querySelectorAll('.arena-plate-name')){
   name.style.fontSize='';
   const id=name.dataset.plate,art=loadNameplate(id),box=name.parentElement;
   if(art?.naturalWidth){
    const drawn=Math.min(box.clientWidth,box.clientHeight*art.naturalWidth/art.naturalHeight);
    name.style.maxWidth=Math.floor(drawn*(plateBand[id]??.55)*.84)+'px';
   }else art?.addEventListener('load',()=>requestAnimationFrame(fitNames),{once:true});
   let size=parseFloat(getComputedStyle(name).fontSize);
   while(size>11&&name.scrollWidth>name.clientWidth+1){size-=1;name.style.fontSize=size+'px'}
  }
 }
 function open(){
  if(RUN||G.fadeDir)return;
  if(!$('dlg').hidden)closeDialog();
  const tabs=$('arenaRegions');tabs.replaceChildren();
  for(const [region,ids] of byRegion){
   if(!ids.some(id=>roster.includes(id)))continue;
   const tab=document.createElement('button');
   const inRoster=ids.filter(id=>roster.includes(id)),won=inRoster.filter(beaten).length;
   tab.type='button';tab.dataset.region=region;
   tab.innerHTML='<span></span><small></small>';
   tab.firstChild.textContent=region;tab.lastChild.textContent=inRoster.some(met)?won+' / '+inRoster.length:'Locked';
   if(won===inRoster.length)tab.classList.add('arena-region-clear');
   tab.setAttribute('aria-controls','arenaBosses');
   tab.addEventListener('click',()=>showRegion(region));tabs.append(tab);
  }
  const town=regionOf(G.scene);
  showRegion(byRegion.some(([region])=>region===town)?town:byRegion[0][0]);
  $('arenaProgress').textContent=count()+' of '+roster.length+' bosses defeated';
  const secretReady=unlocked(),secretButton=$('arenaSecret');
  secretButton.disabled=!secretReady;
  secretButton.classList.toggle('arena-secret-ready',secretReady);
  secretButton.textContent=secretReady?EDEF[WARDEN].name:'Mysterious challenger';
  const ready=roster.filter(met),gauntlet=$('arenaGauntlet');
  gauntlet.disabled=ready.length<2;
  gauntlet.textContent=ready.length===roster.length?'Full gauntlet':'Gauntlet ('+ready.length+(ready.length===1?' boss)':' bosses)');
  $('arenaHint').textContent=secretReady?'The champion awaits.':
   ready.length<roster.length?'Bosses you have not faced on your journey stay locked. Defeat every listed boss to unlock the mysterious challenger.':
   'Defeat every listed boss in the arena to unlock the mysterious challenger.';
  dialogBox.hidden=false;G.modal=true;clearKeys();$('arenaClose').focus({preventScroll:true});
  requestAnimationFrame(fitNames);
 }
 function close(){preparing=null;dialogBox.hidden=true;G.modal=false;clearKeys();}
 $('arenaClose').addEventListener('click',close);
 $('arenaGauntlet').addEventListener('click',()=>{const ready=roster.filter(met);if(ready.length)enter(ready)});
 $('arenaSecret').addEventListener('click',()=>{if(unlocked())enter([WARDEN]);});
 addEventListener('keydown',e=>{
  if(dialogBox.hidden||e.code!=='Escape')return;
  e.preventDefault();e.stopImmediatePropagation();close();
 },true);
 function drawCheeringArm(g,x,y,handX,handY,sleeve){
  g.lineCap='square';
  g.beginPath();g.moveTo(x,y+9);g.lineTo(handX,handY);
  g.strokeStyle='#241910';g.lineWidth=8;g.stroke();
  g.strokeStyle=sleeve;g.lineWidth=5;g.stroke();
  g.fillStyle='#2e1e14';g.fillRect(handX-4,handY-3,8,7);
  g.fillStyle='#ba8555';g.fillRect(handX-3,handY-3,6,5);
  g.fillStyle='#edbe86';g.fillRect(handX-3,handY-3,4,2);
 }
 function animateCrowd(sc,round){
  if(!backdrop.naturalWidth)return;
  if(reducedMotion.matches){sc.bg=backdrop;return;}
  if(!sc.crowd){
   const canvas=mk(backdrop.naturalWidth,backdrop.naturalHeight),g=canvas.getContext('2d');
   g.drawImage(backdrop,0,0);
   sc.crowd={canvas,g,frame:-1};
  }
  const crowd=sc.crowd,{g}=crowd;
  sc.bg=crowd.canvas;
  const frame=Math.floor(G.time*12);
  if(frame===crowd.frame)return;
  crowd.frame=frame;
  const cheering=G.time<round.cheerUntil;
  for(const {x,y} of crowdSeats)g.drawImage(backdrop,x-24,y-22,49,41,x-24,y-22,49,41);
  for(const {x,y,phase,rate,side,sleeves,clap} of crowdSeats){
   const beat=(frame/12*rate*(cheering?1.4:1)+phase)%1;
   const activity=cheering?.74:.4;
   if(beat>activity)continue;
   const wave=Math.sin(beat/activity*Math.PI);
   const lift=Math.round(wave*(cheering?7:4));
   const sway=Math.round(Math.sin(beat/activity*TAU)*(cheering?2:1));
   g.save();g.beginPath();g.ellipse(x,y,11,14,0,0,TAU);g.clip();
   g.drawImage(backdrop,x-13,y-18,27,37,x-13+sway,y-18-lift,27,37);g.restore();
   if(lift<2||!cheering&&!clap)continue;
   const armY=y+4-lift;
   if(clap){
    const gap=3+Math.round(Math.abs(Math.sin(beat*24))*5);
    for(const hand of [-1,1])drawCheeringArm(g,x+hand*9,armY+3,x+hand*gap,armY+2,sleeves);
   }else{
    const reach=12+Math.round(Math.sin(beat*24)*3);
    drawCheeringArm(g,x+side*7,armY,x+side*reach,armY-7,sleeves);
   }
  }
 }
 const regionOf=sc=>sc.type==='village'?'Thornwick':sc.id==='aurelhaven'?'Aurelhaven':
  sc.id==='hub'?({ashen:'Ashenhold',reed:'Reedhaven',astra:'Astravale'})[sc.type]:null;
 const clearAt=(sc,x,y)=>x>42&&y>70&&x<sc.w-42&&y<sc.h-45&&
  !sc.walls.some(w=>x>w.x-20&&x<w.x+w.w+20&&y>w.y-20&&y<w.y+w.h+20)&&
  !sc.circles.some(c=>Math.hypot(x-c.x,y-c.y)<c.r+24);
 function addHost(sc){
  const entry=sc.map?.entry;
  const cell=({ashen:ASHEN_ART.CELL,reed:REED_MAPS.CELL,astra:ASTRA_ART.CELL})[sc.type]||96;
  const x=entry?(entry[0]+.5)*cell:810,y=entry?(entry[1]+.5)*cell:405;
  for(const [dx,dy] of [[74,36],[-75,36],[74,-42],[-75,-42],[0,80],[0,-78],[130,0],[-130,0],[0,0]]){
   const sx=x+dx,sy=y+dy;
   if(!clearAt(sc,sx,sy))continue;
   const points=[[sx,sy]];
   for(const [vx,vy] of [[125,0],[-125,0],[0,125],[0,-125],[104,76],[-104,-76]]){
    if([.25,.5,.75,1].every(t=>clearAt(sc,sx+vx*t,sy+vy*t)))points.push([sx+vx,sy+vy],[sx,sy]);
   }
   const actor=mkNpc({id:'arena_aldric',name:'Aldric, Arena Herald',x:sx,y:sy,arenaHost:true,points,index:0,rest:2});
   sc.arenaHost=actor;sc.npcs.push(actor);
   sc.inter.push({npc:actor,label:'Talk',name:actor.name,range:67,fn:()=>{
    dialog(actor.name,'The stands are full. Choose a rival or take on the entire roster, one boss at a time.',[
     {label:'Choose an arena fight',fn:open},{label:'Maybe later'}
    ],'The Grand Arena');
   }});
   return;
  }
 }
 function patrol(sc,dt){
  const actor=sc.arenaHost;
  if(!actor||actor.points.length<2)return;
  if(G.modal||dist(actor,P)<85){actor.moving=false;return;}
  if(actor.rest>0){actor.rest-=dt;actor.moving=false;return;}
  const [x,y]=actor.points[actor.index],dx=x-actor.x,dy=y-actor.y,d=Math.hypot(dx,dy);
  if(d<3){actor.index=(actor.index+1)%actor.points.length;actor.rest=1.6;actor.moving=false;return;}
  const travel=Math.min(d,38*dt);
  actor.face=Math.atan2(dy,dx);
  actor.x+=dx/d*travel;actor.y+=dy/d*travel;actor.walk+=travel*Math.PI/8;actor.moving=true;
 }
 const origNpc=drawNpc;
 drawNpc=function(n){
  if(!n.arenaHost)return origNpc.apply(this,arguments);
  shadow(n.x,n.y+1,11,4.5);
  if(!artCell(hostWalk,npcWalkFrame(n),heroDir(n.face),64,96,n.x,n.y,.625))
   human(n.x,n.y,{body:'#725137',trim:'#d9ac65',face:n.face,moving:n.moving,walk:n.walk,scale:1});
  if(dist(n,P)<180&&G.prompt?.npc!==n)label(n.name,n.x,n.y-60,'#efcf92',true);
 };
 let preparing=null;
 async function enter(ids){
  if(preparing||!ids.length||RUN||G.fadeDir||!G.scene||!regionOf(G.scene)||ids.some(id=>id===WARDEN?!unlocked():!roster.includes(id)||!met(id)))return;
  const first=primeBoss(ids[0]);
  if(first&&!first.naturalWidth){
   const request={};preparing=request;
   const hint=$('arenaHint'),message=hint.textContent;
   hint.textContent='Preparing the challenger…';
   try{await first.decode()}catch{}
   if(preparing!==request)return;
   preparing=null;hint.textContent=message;
   if(dialogBox.hidden||RUN||G.fadeDir||!regionOf(G.scene))return;
  }
  SESSION_SAVE.flush();close();
  const origin={scene:G.scene,player:P,potions:SAVE.potions,ward:SAVE.ward};
  transition(()=>{
   RUN={act:1,room:0,bc:{},list:[],t:0,kills:0,gold:0,shards:0,arena:{ids:[...ids],index:0,origin}};
   const w=1240,h=820,sc=baseCombatScene(w,h,'arena');
   sc.label='The Grand Arena';sc.talk=true;G.scene=sc;G.prompt=null;
   sc.walls.push({x:0,y:0,w,h:198},{x:0,y:198,w:101,h:622},{x:w-105,y:198,w:105,h:622},{x:0,y:721,w,h:99});
   if(backdrop.naturalWidth)sc.bg=backdrop;
   else{sc.bg=mk(w,h);const g=sc.bg.getContext('2d');g.fillStyle='#84664f';g.fillRect(0,0,w,h);}
   sc.inter.push({x:620,y:701,label:'Leave',name:'Arena gate',range:65,fn:()=>{if(!P.dead)leave();}});
   clearWorld();newPlayer(620,620);computeStats();P.hp=P.maxHp;
   snapCamera();spawn();
  });
 }
 function spawn(){
  const round=RUN.arena,id=round.ids[round.index];
  primeBoss(round.ids[round.index+1]);
  if(id===WARDEN)VEILED_CHAMPION.warm();
  if(id==='hunter')HUNTER_BOSS.warm();
  round.cheerUntil=G.time+2.25;
  const e=spawnEnemy(id,620,365);
  const l=SAVE.level||1;
  e.arenaFoe=true;e.boss=true;e.dmg=Math.max(14,EDEF[id].dmg)*(1+l*.014);
  e.hp=e.maxHp=Math.max(620,EDEF[id].hp)*(1+l*.035);
  e.strikeIndex=0;e.t=1.2;e.cd=1.1;
  loadNameplate(id);
  banner(e.name,round.ids.length>1?'Bout '+(round.index+1)+' of '+round.ids.length:'Defeat the challenger',2.4);
  sfx('boss');
 }
 function leave(message='You return from the arena.'){
  if(!RUN?.arena||G.fadeDir>0)return;
  const {origin}=RUN.arena;
  transition(()=>{
   clearWorld();RUN=null;G.scene=origin.scene;P=origin.player;
   SAVE.potions=origin.potions;SAVE.ward=origin.ward;
   G.hitstop=0;G.hurt=0;G.prompt=null;snapCamera();save();
   banner('The Grand Arena',message,2.5);
  });
 }
 const previousEnd=endRun;
 endRun=function(){if(RUN?.arena)return leave('The bout is over. Speak to Aldric to try again.');return previousEnd.apply(this,arguments);};
 const oldKill=killEnemy;
 killEnemy=function(e,silent){
  if(!RUN?.arena)return oldKill.apply(this,arguments);
  if(e.dead)return;
  e.dead=true;
  if(!e.arenaFoe||silent)return;
  (data().wins??={})[e.type]=true;
  RUN.arena.nextAt=G.time+1.65;
  RUN.arena.cheerUntil=RUN.arena.nextAt;
  burst(e.x,e.y-e.r,'#d9ae70',30,235,5,.8);shake(7);sfx('win');save();
  banner(e.name+' defeated',e.type===WARDEN?'The arena has a new champion.':'The crowd cheers from the stands.',1.8);
  if(!reducedMotion.matches){
   for(const x of [280,485,760,960])burst(x,204,'#f2cb78',9,90,4,1.15);
  }
 };
 const previousUpdate=update;
 update=function(dt){
  const r=previousUpdate.apply(this,arguments),sc=G.scene;
  if(!G.started||!P||!sc)return r;
  if(regionOf(sc)){if(!sc.arenaHost)addHost(sc);patrol(sc,dt);}
  const round=RUN?.arena;
  if(round&&!G.modal)animateCrowd(sc,round);
  if(!round||G.modal||P.dead||!round.nextAt||G.fadeDir>0||G.time<round.nextAt)return r;
  const ready=primeBoss(round.ids[round.index+1]);
  if(ready&&!ready.complete)return r;
  round.nextAt=null;round.index++;
  if(round.index===round.ids.length){
   if(round.ids.length>1){data().gauntlet=true;save();}
   leave(round.ids.length>1?'Full gauntlet cleared.':'Victory recorded.');
  }else{
   clearWorld();healP(P.maxHp*.24);P.x=620;P.y=620;P.vx=P.vy=0;spawn();
  }
  return r;
 };
 const previousEnemy=updateEnemy;
 updateEnemy=function(e,dt){
  if(!e.arenaFoe)return previousEnemy.apply(this,arguments);
  if(e.dead||P.dead)return;
  e.anim+=dt;e.flash-=dt;e.moving=false;
  if(e.burn>0){e.burn-=dt;e.burnT-=dt;if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);if(e.dead)return;}}
  const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy),angle=Math.atan2(dy,dx),secret=e.type===WARDEN;
  if(e.state==='spawn'||e.state==='recover'){
   if((e.t-=dt)<=0)e.state='move';return;
  }
  if(e.state==='arena-wind'){
   if((e.t-=dt)>0)return;
   const move=e.strike,px=P.x-e.x,py=P.y-e.y,reach=Math.hypot(px,py);
   const art=bossArt[e.type],skill=move===art?.skillMove;
   const color=skill?art.skillColor:secret?'#c991f7':SAND;
   if(move==='volley'||move==='knife'||move==='spores'){
    const count=move==='spores'?14:5,speed=move==='knife'?410:move==='spores'?150:260;
    const kind=move==='volley'?'orb':move==='spores'?'spore':'knife';
    for(let i=0;i<count;i++){
     const direction=move==='spores'?i*TAU/count:e.ca+(i-2)*.28;
     projs.push({x:e.x,y:e.y-(move==='spores'?30:18),vx:Math.cos(direction)*speed,vy:Math.sin(direction)*speed,
      r:8,dmg:e.dmg*.8,from:'e',life:3,kind,col:color,briar:e.type==='briar',bossFx:e.type});
    }
   }else if(reach<e.radius&&(move==='slam'||move==='howl'||Math.abs(angDiff(e.ca,Math.atan2(py,px)))<.44)){
    const before=P.hp;
    hurtPlayer(e.dmg,e);
    if(e.type==='rotheart'&&move==='slam'&&P.hp<before)TW.rootP(.8);
   }
   if(move==='howl'&&enemies.filter(wolf=>wolf.type==='wolf'&&!wolf.dead).length<2){
    const x=clamp(e.x+(Math.random()<.5?-86:86),132,G.scene.w-132);
    spawnEnemy('wolf',x,clamp(e.y+56,245,G.scene.h-115));
   }
   if(!BOSS_SPRITES.impact(e,move))burst(e.x,e.y-10,color,15,150,4,.42);
   if(skill)burst(e.x+Math.cos(e.ca)*35,e.y+Math.sin(e.ca)*18-20,color,22,215,5,.52);
   sfx(move==='knife'?'shoot':move==='howl'?'wave':move==='volley'||move==='spores'?'orb':'slam');e.t=e.recoverTotal=secret ? .57 : .82;e.state='recover';return;
  }
  e.face=angle;e.cd-=dt;
  if(e.cd<=0&&d<345){
   const sets=EDEF[e.type].moves?.filter(m=>['charge','slam','volley','ring'].includes(m));
   const moves=attackPatterns[e.type]||(sets?.length?sets:['slam','volley','charge']);
   const next=moves[e.strikeIndex++%moves.length];
   e.strike=next==='ring'?'slam':next;e.ca=angle;
   e.radius=e.strike==='charge'?255:e.strike==='howl'?130:150;e.state='arena-wind';e.t=e.windTotal=secret ? .8 : 1;e.cd=secret?1.2:1.6;
  }else if(d>100){step(e,dx/d,dy/d,Math.min(e.spd,135),dt);e.moving=true;}
  collideRects(e,G.scene.walls);
 };
 const previousDraw=drawEnemy;
 function drawBossSheet(e,art){
  const attacking=e.state==='arena-wind'||e.state==='recover';
  const volley=e.strike==='volley';
  const skill=e.strike===(art.skillMove??'volley');
  const spec=attacking?(skill&&art.skill||art.attack):art.walk;
  if(!spec)return false;
  const im=spec.image??=image(spec.path);
  if(!im.naturalWidth)return false;
  const {cols,rows,width}=spec,cw=im.naturalWidth/cols,ch=im.naturalHeight/rows;
  const dir=heroDir(e.face),height=width*ch/cw;
  let row=dir,col=e.moving?Math.floor(e.anim*8)%(art.attack===art.walk?2:cols):0,flip=false;
  if(attacking){
   const pose=e.state==='arena-wind'?(e.t>e.windTotal*.5?0:1):e.recoverTotal-e.t<.19?2:3;
   col=art.frames?.[pose]??pose;
   row=0;flip=dir===1;
   if(art.layout==='side')row=dir===1||dir===2?1:0;
   if(art.layout==='back')row=dir===3?1:0;
   if(art.layout==='pilgrimage'){row=e.strike==='charge'?0:1;flip=dir===2;}
   if(art.layout==='briar')row=volley?4:5;
   if(art.layout==='rotheart')row=volley?5:4;
   if(art.layout==='rook')row=4;
   if(art.layout==='regional')row=skill?1:0;
  }
  shadow(e.x,e.y+1,Math.min(44,width*.25),10,.45);
  cx.save();cx.translate(e.x,e.y);
  if(flip)cx.scale(-1,1);
  if(e.flash>0)cx.filter='brightness(1.35)';
  cx.drawImage(im,col*cw,row*ch,cw,ch,-width/2,-height+2,width,height);
  cx.restore();
  return true;
 }
 drawEnemy=function(e){
  if(!e.arenaFoe)return previousDraw.apply(this,arguments);
  if(BOSS_SPRITES.draw(e))return;
  const spec=bossArt[e.type];
  if(spec&&drawBossSheet(e,spec))return;
  if(e.type===ALPHA||e.type===WARDEN){
   human(e.x,e.y,{body:'#352740',trim:'#b99562',face:e.face,walk:e.anim*8,moving:e.moving,scale:2});return;
  }
  return previousDraw.apply(this,arguments);
 };
 return{roster,unlocked,met,paintNameplate};
})();

/* Atomic local checkpoints: persistent progress and its live scene are saved together. */
const SESSION_SAVE=(()=>{
 const VERSION=1,types=['village','interior','room','siege','wild','rescue','pilgrimage','ashen','reed','astra'];
 const originalSave=save;let restoring=false,queued=false,lastWrite=0,lastOwner=SAVE,forcedSeed=null,endingRun=null,summaryReturn=null;
 const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v,(k,x)=>x instanceof Set?{$set:[...x]}:typeof x==='function'?undefined:x),(k,x)=>x&&Array.isArray(x.$set)?new Set(x.$set):x);
 const fields=['queue','spawnT','first','cleared','clearT','wave','waveT','waveActive','lost','hurt','trophyChecked','relicDropped','enteredAt','fires','enc','seen','spikes','freed','openAt','_visualOpenAt','cried'];
 function actors(sc){return sc.npcs.map(n=>({id:n.id,name:n.name,x:n.x,y:n.y,face:n.face,walk:n.walk,t:n.t,tx:n.tx,ty:n.ty,moving:n.moving,ally:n.ally,milo:n.milo,cdA:n.cdA,routine:clone(n.routine),followPath:clone(n.followPath)}))}
 function readPick(){if($('pick').hidden)return null;return{title:$('pickTitle').textContent,sub:$('pickSub').textContent,ids:pickOpts.map(o=>BLESS.find(b=>b.name===o.name)?.id||null)}}
 function returnAt(sc){if(sc.type==='wild')return'west';if(sc.type==='rescue')return SAVE.eastward?.childHome?'east_bakery':'trail';return'gate'}
 function capture(){const sc=G.scene;if(!G.started||!P||!sc||!types.includes(sc.type))return null;
  const summary=!$('summary').hidden,run=clone(RUN),scene={type:sc.type,id:sc.id,seed:sc.resumeSeed,w:sc.w,h:sc.h,label:sc.label,state:{},circles:clone(sc.circles),npcs:actors(sc),door:clone(sc.door),hs:clone(sc.hs),chest:clone(sc.chest),slots:clone(sc.slots)};
  if(sc.type==='pilgrimage')scene.layout=sc.map.layout??PILGRIMAGE_LAYOUT;else scene.walls=clone(sc.walls);
  for(const k of fields)if(sc[k]!==undefined)scene.state[k]=clone(sc[k]);
  const player=clone(P);delete player.st;delete player.trail;delete player.outfitTrail;
  const snap={version:VERSION,time:G.time,scene,player,run,cam:clone(G.cam),pick:readPick(),drops:{gear:GEAR.snapshotDrops?.()||[],relics:RELICS.snapshotDrops?.()||[]},tipsy:TAVERN.snapshot?.(),combatFx:NEWFOES.snapshot?.()};
  if(summary)snap.summary={title:$('sumTitle').textContent,why:$('sumWhy').textContent,rows:[...$('sumTable').rows].map(r=>[r.cells[0].textContent,r.cells[1].textContent]),outcome:$('summary').dataset.outcome,kicker:$('summary').querySelector('.summary-kicker')?.textContent,at:summaryReturn||returnAt(sc),displayRun:clone(endingRun)};
  if(!summary&&run){if(P.dead)snap.finish={victory:false,why:'You fell, and the Spire cast you back into the light.'};else if(sc.lost)snap.finish={victory:false,why:'The Heartstone shattered and the horde poured through.'};else if(sc.type==='siege'&&sc.cleared&&run.act>=3)snap.finish={victory:true,why:'The Hollow King falls, and the curse retreats into the Spire.'}}
  return snap;
 }
 function flush(){queued=false;if(restoring)return;try{if(SAVE!==lastOwner){lastOwner=SAVE;endingRun=null;summaryReturn=null;delete SAVE.session}const snap=capture();if(snap)SAVE.session=JSON.parse(JSON.stringify(snap,(k,x)=>x instanceof Set?{$set:[...x]}:x));const draft=SAVE.cottageLayout;try{if(COTTAGE_LAYOUT.active)SAVE.cottageLayout=COTTAGE_LAYOUT.persistedLayout();originalSave()}finally{if(COTTAGE_LAYOUT.active)SAVE.cottageLayout=draft}lastWrite=G.time}catch(e){console.warn('Local checkpoint could not be saved.',e)}}
 function queue(){if(restoring||queued)return;queued=true;queueMicrotask(flush)}
 save=function(){queue()};
 function seeded(fn,seed){const random=Math.random;Math.random=mulberry(seed);try{return fn()}finally{Math.random=random}}
 for(const name of ['enterRoom','enterSiege']){const fn=window[name];window[name]=function(){const seed=forcedSeed??Math.floor(Math.random()*0x7fffffff);const r=seeded(()=>fn.apply(this,arguments),seed);G.scene.resumeSeed=seed;queue();return r}}
 const transitionScene=transition;transition=function(fn){return transitionScene.call(this,()=>{const r=fn();queue();return r})};
 const end=endRun;endRun=function(){endingRun=clone(RUN);summaryReturn=returnAt(G.scene);const r=end.apply(this,arguments);if(G.scene?.type==='rescue')summaryReturn=returnAt(G.scene);queue();return r};
 function savedHall(s){
  const {scene}=s??{};
  if(scene?.type==='reed'&&scene.id==='hall')return 'reedhaven';
  if(scene?.type==='astra'){
   if(scene.id==='hall')return 'astravale';
   if(scene.id==='aurel-hall')return 'aurelhaven';
  }
  if(scene?.type!=='ashen'||!['hall','memory'].includes(scene.id))return null;
  const region=scene.state?.enc?.hallRegion??ASHENHOLD.D().hallRegion;
  return Object.hasOwn(REGIONAL_TROPHIES.regions,region)?region:'ashenhold';
 }
 const hallUnlocked={
  thornwick:()=>!!ASHENHOLD.D().discovered,
  ashenhold:()=>ASHENHOLD.unlocked(),
  reedhaven:()=>REEDHAVEN.unlocked(),
  astravale:()=>ASTRAVALE.unlocked(),
  aurelhaven:()=>AURELHAVEN.unlocked()&&AURELHAVEN.discovered()
 };
 function valid(s){const region=savedHall(s);return structurallyValid(s,region)}
 function structurallyValid(s,region){return s?.version===VERSION&&types.includes(s.scene?.type)&&Number.isFinite(s.player?.x)&&Number.isFinite(s.player?.y)&&s.player.x>=0&&s.player.y>=0&&s.player.x<=s.scene.w&&s.player.y<=s.scene.h&&(!s.run||s.run.act>=1&&s.run.act<=3)&&(!['room','siege','wild','rescue','pilgrimage'].includes(s.scene.type)||s.run||s.summary)&&
  (s.scene.type!=='pilgrimage'||PILGRIMAGE_MAPS.some(m=>String(m.n)===s.scene.id&&m.n===(s.run||s.summary?.displayRun)?.pilgrimage))&&
  (region?!s.run&&hallUnlocked[region]():
   (s.scene.type!=='ashen'||ASHENHOLD.checkSave(s.scene.id,s.run))&&
   (s.scene.type!=='reed'||REEDHAVEN.checkSave(s.scene.id,s.run))&&
   (s.scene.type!=='astra'||ASTRAVALE.checkSave(s.scene.id,s.run)))}
 function applyActors(sc,saved){for(const v of saved||[]){let n=sc.npcs.find(n=>v.id?n.id===v.id:n.name===v.name);if(!n&&v.ally&&typeof TW.restoreAlly==='function')n=TW.restoreAlly(sc,v);if(!n)continue;for(const[k,x]of Object.entries(v))if(x!==undefined&&!['id','name'].includes(k))n[k]=clone(x)}}
 function applyScene(sc,s){for(const[k,v]of Object.entries(s.state||{}))sc[k]=clone(v);
  if(s.door&&sc.door)Object.assign(sc.door,clone(s.door));if(s.hs&&sc.hs)Object.assign(sc.hs,clone(s.hs));if(s.slots)sc.slots=clone(s.slots);
  const same=(a,b)=>a&&b&&a.x===b.x&&a.y===b.y&&a.w===b.w&&a.h===b.h;
  if(['room','siege','wild','rescue'].includes(sc.type))sc.walls=(s.walls||sc.walls).map(w=>same(w,sc.door)?sc.door:same(w,sc.gateWall)?sc.gateWall:same(w,sc.cageWall)?sc.cageWall:clone(w));
  if(['room','siege','wild','rescue'].includes(sc.type))sc.circles=(s.circles||[]).map(c=>sc.hs&&c.x===sc.hs.x&&c.y===sc.hs.y?sc.hs:clone(c));
  if(s.chest){sc.chest=clone(s.chest);sc.inter=sc.inter.filter(i=>i.name!=='Old chest');if(!sc.chest.open)sc.inter.push({x:sc.chest.x,y:sc.chest.y,label:'Open',name:'Old chest',fn:openChest,range:60})}
  applyActors(sc,s.npcs);sc.lock=true;
 }
 function restorePick(p){const sc=G.scene;if(!RUN)return;if(RUN.pendingDawn&&!p){RUN.pendingDawn=false;offerBlessing('The Dawn Prayer answers','Sister Ilse’s blessing travels with you.');return}
  if(p?.sub==='Prepare the Bastion'||sc.type==='siege'&&!sc.waveActive&&!sc.cleared&&sc.wave>0&&sc.waveT>=90){const old=blessChoices,id=p?.ids.find(Boolean);if(id)blessChoices=()=>[BL[id]];try{siegeChoices()}finally{blessChoices=old}return}
  if(p?.ids.length&&p.ids.every(id=>BL[id])){pickScreen(p.title,p.sub,p.ids.map(id=>{const b=BL[id];return{name:b.name,desc:b.desc,ico:b.ico,col:b.col,fn:()=>{addBlessing(id);if(sc.type==='room'&&sc.cleared&&sc.door&&!sc.door.open){sc.door.open=true;sc.walls=sc.walls.filter(w=>w!==sc.door)}else if(sc.type==='siege')nextWaveSoon();queue()}}}))}
 }
 function showSummary(s){RUN=null;G.modal=true;summaryReturn=s.at;endingRun=clone(s.displayRun);$('summary').hidden=false;$('sumTitle').textContent=s.title;$('sumWhy').textContent=s.why;$('summary').dataset.outcome=s.outcome||'return';const kicker=$('summary').querySelector('.summary-kicker');if(kicker)kicker.textContent=s.kicker||'';const crest=$('summary').querySelector('.summary-crest');if(crest)crest.hidden=s.outcome!=='victory';$('summary').querySelector('.box').classList.toggle('summary-no-crest',s.outcome!=='victory');$('sumTable').replaceChildren();for(const row of s.rows){const tr=document.createElement('tr');for(const t of row){const td=document.createElement('td');td.textContent=t;tr.append(td)}$('sumTable').append(tr)}}
 function restore(s){if(!valid(s))return false;restoring=true;try{
  const hub=ASHEN_MAPS.hub.grid,w=hub[0].length*ASHEN_ART.CELL,h=hub.length*ASHEN_ART.CELL;
  const expanded=s.scene.type==='ashen'&&s.scene.id==='hub'&&(s.scene.w!==w||s.scene.h!==h);
  if(expanded){
   const rx=w/s.scene.w,ry=h/s.scene.h;
   const grow=p=>p&&({...p,x:p.x*rx,y:p.y*ry});
   s={...s,player:grow(s.player),cam:grow(s.cam),scene:{...s.scene,w,h,
    npcs:s.scene.npcs?.map(n=>({...grow(n),routine:undefined}))}};
  }
  const map=s.scene.type==='pilgrimage'?PILGRIMAGE_MAPS[Number(s.scene.id)-6]:null;
  const moved=map&&s.scene.layout!==(map.layout??PILGRIMAGE_LAYOUT);
  if(moved){
   // A prior layout may place the checkpoint beyond a new boundary or gate.
   const where=PILGRIMAGE.migrateCheckpoint(Number(s.scene.id));
   s={...s,scene:{...s.scene,state:{}},cam:where,finish:null,pick:null,
    player:{...s.player,...where,dead:false,hp:Math.max(1,s.player.hp)},drops:{gear:[],relics:[]},
    enemies:[],projs:[],picks:[],hazards:[],turrets:[],combatFx:null};
  }
  G.time=s.time||0;G.fade=0;G.fadeDir=0;G.fadeCb=null;G.hitstop=0;G.modal=false;G.banner=null;clearKeys();clearWorld();RUN=clone(s.run||s.summary?.displayRun);if(!RUN&&['room','siege'].includes(s.scene.type))RUN={act:1,room:0,bc:{},list:[],homeDone:true};newPlayer(s.player.x,s.player.y);forcedSeed=s.scene.seed??1;
  const region=savedHall(s),migratingHall=region&&s.scene.type!=='ashen';
  if(region)G.scene=ASHEN_TOWN.build(s.scene.id==='memory'?'memory':'hall',region);
  else if(s.scene.type==='village'){RUN=null;VILLAGE=null;enterVillage()}
  else if(s.scene.type==='interior'){RUN=null;enterInterior(INTERIORS[s.scene.id]?s.scene.id:'home')}
  else if(s.scene.type==='room')enterRoom();else if(s.scene.type==='siege')enterSiege();else if(s.scene.type==='wild')G.scene=TW.buildWild();
  else if(s.scene.type==='pilgrimage')G.scene=PILGRIMAGE.build(Number(s.scene.id));
  else if(s.scene.type==='ashen')G.scene=ASHENHOLD.build(s.scene.id);
  else if(s.scene.type==='reed')G.scene=REEDHAVEN.build(s.scene.id);
  else if(s.scene.type==='astra')G.scene=ASTRAVALE.build(s.scene.id);
  else G.scene=EASTWARD_RESCUE.buildCamp();
  forcedSeed=null;
  const resizedScene=s.scene.w!==G.scene.w||s.scene.h!==G.scene.h;
  const layoutChanged=G.scene.type==='reed'&&G.scene.map.interior&&resizedScene;
  const astraMoved=G.scene.type==='astra'&&G.scene.id==='hub'&&resizedScene;
  applyScene(G.scene,layoutChanged||astraMoved?{...s.scene,npcs:[]}:s.scene);Object.assign(P,clone(s.player));computeStats();P.hp=clamp(s.player.hp,0,P.maxHp);P.vx=P.vy=0;P.moving=false;P.trail=[];P.outfitTrail=[];
  enemies=clone(s.enemies||[]);projs=clone(s.projs||[]);picks=clone(s.picks||[]);hazards=clone(s.hazards||[]);turrets=clone(s.turrets||[]);EID=Math.max(0,...enemies.map(e=>e.id||0));HS=G.scene.hs||null;
  if(s.scene.type==='pilgrimage')PILGRIMAGE.syncGates(G.scene);
  if(G.scene.type==='reed')REEDHAVEN.syncWater(G.scene);
  GEAR.restoreDrops?.(s.drops?.gear||[]);RELICS.restoreDrops?.(s.drops?.relics||[]);TAVERN.restore?.(s.tipsy);NEWFOES.restore?.(s.combatFx);Object.assign(G.cam,s.cam||{x:P.x,y:P.y-14});
  if(expanded&&pointInWalls(P.x,P.y))Object.assign(P,ASHEN_ART.point(ASHEN_MAPS.hub.entry));
  if(G.scene.type==='reed'){
   const sc=G.scene,resized=s.scene.w!==sc.w||s.scene.h!==sc.h;
   let repositioned=false;
   if(layoutChanged){
    const margin=REED_MAPS.CELL;
    P.x=margin+(P.x-margin)*(sc.w-2*margin)/(s.scene.w-2*margin);
    P.y=margin+(P.y-margin)*(sc.h-2*margin)/(s.scene.h-2*margin);
   }
   if(P.x<14||P.y<14||P.x>sc.w-14||P.y>sc.h-14||pointInWalls(P.x,P.y)){
    Object.assign(P,resized&&(sc.map.design||sc.map.interior)?REEDHAVEN.dryCheckpoint(sc,P):REED_MAPS.point(sc.map.entry));
    repositioned=true;
   }
   if(resized&&sc.map.design)for(const e of enemies)if(pointInWalls(e.x,e.y)){
    Object.assign(e,REEDHAVEN.dryCheckpoint(sc,e));
   }
   for(const n of G.scene.npcs)if(n.work&&pointInWalls(n.x,n.y)){
    Object.assign(n,n.work);delete n.routine;
   }
   if(repositioned||s.scene.w!==G.scene.w||s.scene.h!==G.scene.h)snapCamera();
  }
  if(region){
   G.scene.enc.hallRegion=region;
   if(migratingHall||pointInWalls(P.x,P.y)){
    Object.assign(P,ASHEN_ART.point(G.scene.map.entry));snapCamera();
   }
  }
  if(G.scene.type==='astra')ASTRAVALE.validateCheckpoint(G.scene,astraMoved?s.scene:null);
  if(moved||expanded)snapCamera();
  if(s.summary)showSummary(s.summary);else{restorePick(s.pick);if(G.scene.type==='wild')TW.resumeScene?.(G.scene);if(s.finish)endRun(s.finish.victory,s.finish.why)}
  return true;
 }catch(e){console.warn('Saved scene could not be restored.',e);RUN=null;newPlayer(0,0);enterVillage('home');delete SAVE.session;return false}finally{forcedSeed=null;restoring=false;queue()}}
 const makeSnapshot=capture;
 capture=function(){const s=makeSnapshot();if(s){s.enemies=clone(enemies);s.projs=clone(projs);s.picks=clone(picks);s.hazards=clone(hazards);s.turrets=clone(turrets)}return s};
 const updateGame=update;update=function(dt){const r=updateGame.apply(this,arguments);if(G.started&&!restoring&&G.time-lastWrite>=1)flush();return r};
 $('startBtn').addEventListener('click',e=>{if(!valid(SAVE.session))return;const s=clone(SAVE.session);e.preventDefault();e.stopImmediatePropagation();auInit();$('title').hidden=true;G.started=true;$('pauseBtn').hidden=false;restore(s)},true);
 if(valid(SAVE.session)){$('startBtn').textContent='Continue';$('startBtn').setAttribute('aria-label','Continue game')}
 $('sumBtn').addEventListener('click',e=>{if(!summaryReturn)return;e.stopImmediatePropagation();const at=summaryReturn;summaryReturn=null;endingRun=null;$('summary').hidden=true;G.modal=false;clearKeys();transition(()=>{newPlayer(0,0);enterVillage(at==='trail'?undefined:at);if(at==='trail'){P.x=2280;P.y=665;G.cam.x=P.x;G.cam.y=P.y}})},true);
 addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});addEventListener('beforeunload',flush);
 return{flush,restore,capture,valid,get restoring(){return restoring}};
})();

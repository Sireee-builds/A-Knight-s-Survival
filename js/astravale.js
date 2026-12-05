/* The Chapter 31 transition, Meteor Plain and Astravale checkpoint support. */
const ASTRAVALE=(()=>{
 const {CELL,point,buildings,hub,meteor}=ASTRA_MAPS;
 const {prop,sprite}=ASTRA_ART;
 const rooms=new Set(buildings.map(b=>b.id));
 const D=()=>SAVE.astravale??={};
 const unlocked=()=>DEV_MODE_ACTIVE||REEDHAVEN.complete(30)&&!!REEDHAVEN.D().chartRead;
 const lensCount=()=>D().lenses?.length??0;
 const here=()=>G.scene?.type==='astra';
 function speak(id,name,words,choices=[]){
  dialog(name,words,[...choices,{label:'Leave',cancel:true}],'Astravale');
  const panel=$('dlg');panel.classList.add('reed-npc-panel');
  panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','dlgName');
  if(['sera','orin'].includes(id))ASHEN_ART.portrait(id);
  else ASTRA_ART.portrait(id);
 }
 function interact(sc,at,label,name,fn,range=62){sc.inter.push({...point(at),label,name,fn,range})}
 function actor(sc,id,name,at,fn){
  const n=mkNpc({...point(at),id,name,astraActor:id});
  sc.npcs.push(n);
  if(fn)sc.inter.push({npc:n,label:'Talk',name,fn,range:66});
  return n;
 }
 function scene(map){
  const {grid}=map,w=grid[0].length*CELL,h=grid.length*CELL;
  const sc={type:'astra',id:map.id,map,w,h,label:map.place,combat:!!map.combat||map.id==='31',talk:true,
   walls:[],circles:[],props:[],inter:[],zones:[],npcs:[],torches:[],lamps:[],act:{...ACTS[1],glow:'#b095e2'},
   enc:{},hint:map.hint??(map.id==='31'?'Follow the marked road past the meteor craters':
    map.interior?'Use the doorway to leave':'The Grand Observatory is north of Star Plaza')};
  let active=new Map();
  for(let y=0;y<grid.length;y++){
   const next=new Map();
   for(let x=0;x<grid[y].length;){
    if(grid[y][x]!==' '&&grid[y][x]!=='#'){x++;continue}
    const start=x;
    while(x<grid[y].length&&(grid[y][x]===' '||grid[y][x]==='#'))x++;
    const key=start+':'+x,wall=active.get(key)??{x:start*CELL,y:y*CELL,w:(x-start)*CELL,h:0};
    if(wall.h===0)sc.walls.push(wall);
    wall.h+=CELL;next.set(key,wall);
   }
   active=next;
  }
  const aurel=map.region==='aurel';
  sc.bg=aurel?AUREL_ART.prepare(sc):ASTRA_ART.prepare(sc);
  sc.props.push({y:Infinity,draw(){
   if(aurel)AURELHAVEN.effects(sc);
   else{ASTRA_ART.drawFx(sc);if(sc.combat)ASTRA_CAMPAIGN.foeEffects?.();}
  }});
  return sc;
 }
 function present(sc,at,heal=false){
  clearWorld();G.scene=sc;
  const p=point(at??sc.map.entry);
  if(!P||P.dead||heal)newPlayer(p.x,p.y);
  else Object.assign(P,{...p,vx:0,vy:0,face:-Math.PI/2,dodgeT:0,atkT:0,skillT:0,moving:false});
  sc.lock=true;P.face=-Math.PI/2;snapCamera();sfx('door');save();
 }
 function visit(id,at){
  if(!unlocked()||G.fadeDir)return;
  transition(()=>present(build(id),at));
 }
 function arrive(){
  if(!unlocked()||RUN||G.fadeDir)return;
  transition(()=>{
   D().discovered=true;present(build('hub'));
   banner('Astravale','Speak to Cael at the Grand Observatory.',3);
  });
 }
 function travel(){
  speak('','Astravale waygate','Choose a stop on the pilgrim route.',[
   {label:'Return to Reedhaven · Steward Hall',fn:()=>REEDHAVEN.arrive([16.2,9.04])},
   {label:'Ashenhold',fn:()=>ASHENHOLD.arrive()},
   {label:'Thornwick',fn:()=>transition(()=>enterVillage('gate'))},
   ...(window.DEV_TRAVEL?.options('astra',[{label:'Reedhaven'},{label:'Ashenhold'},{label:'Thornwick'}])??[])
  ]);
 }
 function cael(){
  if(D().complete){
   if(AURELHAVEN.D().ending)return speak('cael','Cael','The observatory has received word from Aurelhaven.',[
    {label:'Ask about the new dawn',fn:()=>AUREL_CAMPAIGN.endingNews('Cael','Astravale').fn()},
    {label:'Review the Starfall Frontier routes',fn:ASTRA_CAMPAIGN.menu}
   ]);
   return ASTRA_CAMPAIGN.menu();
  }
  if(D().escorted){
   return speak('cael','Astronomer Cael','All three lenses came back whole. And so did the people who carried them. Thank you.',[
    {label:'Hand over the recovered lenses',fn:()=>{
     if(D().complete)return;
     D().complete=true;SAVE.gold+=240;SAVE.shards+=3;
     EQUIPMENT.gainXp(1250);save();sfx('relic');banner('The Fallen Star','The lenses are safe at the Grand Observatory.',3);
    }}
   ]);
  }
  if(D().charted)return routeMenu();
  speak('cael','Astronomer Cael','This chart points to the Meteor Plain. Three observatory lenses went down there, and the crew is waiting under canvas for a clear road home.',[
   {label:'Help recover the lenses',fn:()=>{D().charted=true;save();routeMenu()}}
  ]);
 }
 function routeMenu(){
  if(D().complete){
   if(AURELHAVEN.D().ending)return speak('cael','Cael','The observatory has received word from Aurelhaven.',[
    {label:'Ask about the new dawn',fn:()=>AUREL_CAMPAIGN.endingNews('Cael','Astravale').fn()},
    {label:'Review the Starfall Frontier routes',fn:ASTRA_CAMPAIGN.menu}
   ]);
   return ASTRA_CAMPAIGN.menu();
  }
  if(!D().charted)return speak('cael','Grand Observatory','Take Sera’s chart to Cael before heading to the Meteor Plain.',[{label:'Review the chart',fn:cael}]);
  speak('cael','The Fallen Star',D().complete?'The road across the Meteor Plain remains open.':
   D().escorted?'The crew is safe. Report to Cael with the lenses.':
   'Recover three cases on the plain, then lead the waiting refugees to the far waygate.',[
   {label:D().complete?'Revisit Meteor Plain':'Set out for Meteor Plain',fn:start}
  ]);
 }
 function start(){
  if(!unlocked()||!D().charted||RUN||G.fadeDir)return;
  transition(()=>{
   D().entered=true;
   RUN={act:1,room:0,astra:'31',gold:0,shards:0,kills:0,list:[],bc:{},t:0};
   SUPPLIES.begin();
   present(build('31'));banner('Meteor Plain','Recover the lens cases and find the shelter.',3);
  });
 }
 function backFromMeteor(at){
  if(!RUN?.astra||G.fadeDir)return;
  transition(()=>{
   SAVE.gold+=Math.floor(RUN.gold||0);SAVE.shards+=RUN.shards||0;SAVE.kills+=RUN.kills||0;
   RUN=null;present(build('hub'),at);
  });
 }
 function takeLens(i){
  const lenses=D().lenses??=[];
  if(lenses.includes(i))return;
  lenses.push(i);sfx('relic');save();
  banner('Lens recovered',lenses.length+' of 3. '+(lenses.length===3?'Return to the shelter.':'Follow the crater road.'),2.3);
 }
 function searchLens(sc,i){
  if(D().lenses?.includes(i))return;
  if(sc.enc.craterAmbush)return speak('','Crater patrol','Clear the patrol to recover the lens.');
  if(i!==1){takeLens(i);return}
  sc.enc.craterAmbush=true;
  for(const [type,x,y] of meteor.craterGuards){
   const p=point([x,y]);spawnEnemy(type,p.x,p.y);
  }
  banner('Crater patrol','Clear the patrol guarding the lens case.',2.5);save();
 }
 function briefing(sc){
  if(D().escorted)return speak('','Meteor Plain shelter','The crew returned to the Atlas Hall.');
  if(lensCount()<3)return speak('','Stranded Scholar','We gathered up what we could. The last cases are still out there. There are '+(3-lensCount())+' to find.');
  speak('','Stranded Scholar','That’s all three. Stay close to us on the marked route. We’ll wait for your signal when the Scavengers come out.',[
   {label:'Escort the refugees',disabled:!!sc.enc.escort,fn:()=>{
    if(sc.enc.escort||D().escorted)return;
    sc.enc.escort={stop:0,defend:false};save();
   }}
  ]);
 }
 function meteorScene(){
  const sc=scene(meteor);
  const {camp,exit,lenses}=meteor;
  for(const [index,x,y,w] of [[0,5.48,15.81,122],[1,6.11,12.18,87],[2,9.05,10.55,123],[4,11.3,9.08,75],
   [6,8.46,18,59],[7,10.71,17.45,79],[2,14.14,11.75,135],[5,17.97,15.42,88],[3,19.75,13.9,92],
   [6,21.24,8.23,88],[7,24.82,10.82,74],[2,26.77,12.37,143],[4,28.03,7.58,79],[6,12.61,6.16,112]]){
   prop(sc,'meteor_props',index,[x,y],w,index===2?57:0);
  }
  prop(sc,'astra_terrace_edges',1,[22.97,10.73],89);
  prop(sc,'meteor_refugee_shelter',0,camp,147,80);
  if(!D().escorted){
   actor(sc,'refugee_scholar','Stranded Scholar',[camp[0]+.69,camp[1]+.37],null).astraActor='astra_scholar';
   actor(sc,'refugee_guard','Expedition Guard',[camp[0]+.74,camp[1]+.83],null).astraActor='astra_starguard';
  }
  interact(sc,[camp[0],camp[1]+.49],'Check','Refugee shelter',()=>briefing(sc),67);
  for(const [i,at] of lenses.entries()){
   const p=point(at);
   sc.props.push({y:p.y,draw(){
    if(!inView(p.x,p.y,76))return;
    if(D().lenses?.includes(i)){sprite('meteor_props',7,p.x,p.y,45);return}
    sprite('meteor_lens_case',0,p.x,p.y,62);
   }});
   interact(sc,[at[0],at[1]+.27],'Search','Lens case',()=>searchLens(sc,i),64);
  }
  ASTRA_ART.portal(sc,[exit[0],exit[1]-.43],102,{foot:56});
  RETURN_SIGNS.add(sc,point(exit),'Astravale',()=>{
   if(!D().escorted)return speak('','Atlas waygate','Take the refugees to the waygate before returning.');
   backFromMeteor(hub.sites.atlasReturn);
  },65,'Astravale · Atlas Hall');
  RETURN_SIGNS.add(sc,point([meteor.entry[0]-.49,meteor.entry[1]+.54]),'Astravale',()=>{
   if(sc.enc.craterAmbush)return speak('','Meteor Plain','Clear the crater patrol, or retreat from the pause menu.');
   if(sc.enc.escort&&!D().escorted)return speak('','Meteor Plain','Finish the escort, or retreat from the pause menu.');
   backFromMeteor();
  });
  sc.props.push({y:point([0,22]).y,draw(){
   const fall=sc.enc.fall;if(!fall)return;
   const t=clamp(1-(fall.at-G.time)/.8,0,1);
   if(t<1)sprite('meteor_props',5,fall.x-(1-t)*116,fall.y-(1-t)*220,43);
   else if(G.time-fall.at<.37)sprite('meteor_props',0,fall.x,fall.y,42+31*(G.time-fall.at));
  }});
  return sc;
 }
 const build=id=>AURELHAVEN.has(id)?AURELHAVEN.build(id):id==='31'?meteorScene():ASTRA_CAMPAIGN.has(id)?ASTRA_CAMPAIGN.build(id):
  ASTRA_SIDE.has(id)?ASTRA_SIDE.build(id):ASTRA_TOWN.build(id);
 function walk(n,target,dt,offset=0){
  const dx=target.x+offset-n.x,dy=target.y-n.y,len=Math.hypot(dx,dy);
  const step=Math.min(len,55*dt);
  n.moving=step>.01;
  if(n.moving){n.face=Math.atan2(dy,dx);n.x+=dx/len*step;n.y+=dy/len*step;n.walk+=step*Math.PI/12}
  return len<3;
 }
 function escort(sc,dt){
  const e=sc.enc.escort,team=sc.npcs.filter(n=>n.id.startsWith('refugee_'));
  if(!e||D().escorted||!team.length)return;
  if(e.defend){
   if(enemies.some(n=>!n.dead))return;
   e.defend=false;save();
  }
  const origin=team[0],target=point(meteor.stops[e.stop]);
  if(Math.hypot(P.x-origin.x,P.y-origin.y)>245){
   team.forEach(n=>n.moving=false);
   return;
  }
  let there=true;
  for(const [i,n] of team.entries())there=walk(n,target,dt,i*30)&&there;
  if(!there)return;
  if(e.stop===1||e.stop===2){
   for(const [i,at] of meteor.waves[e.stop-1].entries()){
    const p=point(at);spawnEnemy(i%2?'star_scavenger':'meteor_mite',p.x,p.y);
   }
   e.defend=true;banner('Meteor Plain ambush','Protect the refugees from Scavengers and Meteor Mites.',2);
  }
  e.stop++;
  if(e.stop===meteor.stops.length){
   D().escorted=true;delete sc.enc.escort;
   banner('Refugees safe','Use Atlas waygate and report to Cael.',3);
  }
  save();
 }
 const fallSites=[[8.8,14.12],[11.19,9.57],[16.62,10.22],[18.53,12.05],[24.91,9.39],[23.82,7.29]].map(point);
 function meteorShower(sc){
  const enc=sc.enc,fall=enc.fall;
  if(fall&&G.time>=fall.at&&!fall.hit){
   fall.hit=true;
   if(Math.hypot(P.x-fall.x,P.y-fall.y)<32)hurtPlayer(27,{x:fall.x,y:fall.y});
   ASTRA_ART.effect(sc,1,fall.x,fall.y+20,107,.56);
   burst(fall.x,fall.y,'#d3a68d',10,110,2,.45);
   sfx('slam');
  }
  if(G.time<(enc.nextFall??0))return;
  enc.nextFall=G.time+3.8;
  const nearby=fallSites.filter(p=>Math.hypot(P.x-p.x,P.y-p.y)<375);
  if(nearby.length)enc.fall={...nearby[Math.floor(G.time*4)%nearby.length],at:G.time+.8};
  else delete enc.fall;
 }
 const oldUpdate=update;
 update=function(dt){
  const previous=G.scene;
  if(previous?.type==='astra'&&G.modal){
   if(previous.enc.fall)previous.enc.fall.at+=dt;
   if(previous.enc.bridgeUntil>G.time)previous.enc.bridgeUntil+=dt;
  }
  const result=oldUpdate.apply(this,arguments),sc=G.scene;
  if(!G.started||!here()||G.fadeDir||G.modal||!P||P.dead)return result;
  if(sc.map.region==='aurel')AURELHAVEN.tick(sc,dt);
  else if(sc.id==='31'){
   if(sc.enc.craterAmbush&&!enemies.some(e=>!e.dead)){
    delete sc.enc.craterAmbush;takeLens(1);
   }
   escort(sc,dt);meteorShower(sc);
  }
  else if(ASTRA_SIDE.has(sc.id))ASTRA_SIDE.tick(sc);
  else if(sc.combat)ASTRA_CAMPAIGN.tick(sc,dt);
  else ASTRA_TOWN.tick(sc,dt);
  if(sc.astraDeaths?.length){
   const expired=new Set(sc.astraDeaths.filter(d=>d.until<=G.time).map(d=>d.prop));
   if(expired.size){
    sc.props=sc.props.filter(p=>!expired.has(p));sc.astraDeaths=sc.astraDeaths.filter(d=>!expired.has(d.prop));
   }
  }
  return result;
 };
 const oldEnd=endRun;
 endRun=function(){
  if(!RUN?.astra)return oldEnd.apply(this,arguments);
  if(RUN.astra==='41')return AURELHAVEN.retreat();
  if(AUREL_CAMPAIGN.has(RUN.astra))return AUREL_CAMPAIGN.exitRoute(G.scene);
  backFromMeteor();
 };
 EDEF.star_scavenger={name:'Star Scavenger',hp:82,dmg:13,spd:125,r:15,gold:19};
 const oldFoe=updateEnemy;
 updateEnemy=function(e,dt){
  if(e.type!=='star_scavenger')return oldFoe.apply(this,arguments);
  e.anim+=dt;e.t-=dt;e.flash-=dt;e.moving=false;
  if(e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);if(e.dead)return}
  }
  const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1,angle=Math.atan2(dy,dx),reach=e.r+P.r;
  if(e.state==='move'){
   e.face=angle;e.cd-=dt;
   if(d>reach+4)step(e,dx/d,dy/d,e.spd,dt);
   if(e.hw)step(e,-dy/d*e.side,dx/d*e.side,e.spd*.8,dt);
   if(d<reach+16&&e.cd<=0){e.state='wind';e.t=e.windTotal=.52}
  }else if(e.state==='wind'&&e.t<=0){
   e.state='rec';e.t=.46;e.cd=.83;
   if(d<reach+25&&Math.abs(angDiff(e.face,angle))<1.15)hitTarget(e,P,e.dmg);
  }else if(e.t<=0)e.state='move';
  e.x+=e.kx*dt;e.y+=e.ky*dt;
  e.kx*=Math.max(0,1-dt*9);e.ky*=Math.max(0,1-dt*9);
  collideRects(e,G.scene.walls);
 };
 const oldDrawEnemy=drawEnemy;
 drawEnemy=function(e){
  if(e.type==='star_scavenger'&&!e.dead){
   const action=e.state==='wind'||e.state==='rec';
   const index=action?(e.state==='rec'?2:e.t>.27?0:1):heroDir(e.face)*3+(e.moving?Math.floor(e.anim*7)%3:0);
   cx.save();if(e.state==='spawn')cx.globalAlpha=.7;
   if(e.flash>0)cx.filter='brightness(1.38)';
   const drawn=sprite(action?'star_scavenger_actions':'star_scavenger_walk',index,e.x,e.y,51,true);
   cx.restore();if(drawn)return;
  }
  return oldDrawEnemy.apply(this,arguments);
 };
 const oldKill=killEnemy;
 killEnemy=function(e){
  if(!e.dead&&e.type==='star_scavenger'&&here()){
   const sc=G.scene,start=G.time,until=start+4/9;
   const prop={y:e.y,draw(){
    if(G.time<until)sprite('star_scavenger_death',Math.max(0,Math.floor((G.time-start)*9)),e.x,e.y,53,true);
   }};
   sc.props.push(prop);(sc.astraDeaths??=[]).push({prop,until});
  }
  return oldKill.apply(this,arguments);
 };
 // Atlas cells share a baseline, but the character silhouettes fill them at different heights.
 const actorWidths={cael:49,vey:49,lysa:49,fenric:51,elian:52,astra_scholar:64,astra_starguard:50};
 const oldDrawNpc=drawNpc;
 drawNpc=function(n){
  if(n.astraActor==='sera'&&ASHEN_ART.draw('npc_sera',heroDir(n.face)*3+npcWalkFrame(n),n.x,n.y,51))return;
  const width=actorWidths[n.astraActor];
  if(!width||!sprite('npc_'+n.astraActor,heroDir(n.face)*3+npcWalkFrame(n),Math.round(n.x),Math.round(n.y),width,true))
   return oldDrawNpc.apply(this,arguments);
  if(n.barkUntil>G.time&&!G.modal)label(n.bark,n.x,n.y-76,'#f1dfb7');
 };
 const chapters=[{n:31,title:'The Fallen Star',teaser:'Sera’s chart points north to the Meteor Plain.',steps:[
  ['Read the star chart','Show Sera the star chart at Steward Hall in Reedhaven.',unlocked],
  ['Find Cael','Review the chart with Cael at the Grand Observatory.',()=>!!D().charted],
  ['Recover the lenses',()=>('Recover the three lens cases on the Meteor Plain ('+lensCount()+'/3).'),()=>lensCount()===3],
  ['Escort the refugees','Lead the refugees from the Meteor Plain shelter to Atlas waygate.',()=>!!D().escorted],
  ['Return to Cael','Hand over the lenses at the Grand Observatory.',()=>!!D().complete]
 ]}];
 function checkSave(id,run){if(AURELHAVEN.has(id))return AURELHAVEN.checkSave(id,run);
  return unlocked()&&(id==='31'||ASTRA_CAMPAIGN.has(id)||ASTRA_SIDE.has(id)?String(run?.astra)===id:!run&&(id==='hub'||rooms.has(id)))}
 function validateCheckpoint(sc,oldHub){
  if(sc.map.region==='aurel')return AURELHAVEN.validate(sc);
  if(oldHub){
   const x=P.x*sc.w/oldHub.w,y=P.y*sc.h/oldHub.h,pad=P.r+2;
   const fits=(a,b)=>a>=pad&&b>=pad&&a<=sc.w-pad&&b<=sc.h-pad&&
    !sc.walls.some(w=>a+pad>w.x&&a-pad<w.x+w.w&&b+pad>w.y&&b-pad<w.y+w.h);
   if(fits(x,y))Object.assign(P,{x,y});
   else{
    let nearest=point(sc.map.entry),dist=Infinity;
    for(const [j,row] of sc.map.grid.entries())for(let i=0;i<row.length;i++){
     if(row[i]===' '||row[i]==='#')continue;
     const p=point([i,j]),d=Math.hypot(p.x-x,p.y-y);
     if(d<dist&&fits(p.x,p.y)){nearest=p;dist=d}
    }
    Object.assign(P,nearest);
   }
   snapCamera();
  }
  if(ASTRA_CAMPAIGN.has(sc.id)){
   ASTRA_CAMPAIGN.syncGate(sc);
   ASTRA_CAMPAIGN.syncOrvaneBridge(sc);
  }
  if(sc.map.archive)ASTRA_UNWRITTEN.restore(sc);
  if(sc.orvaneGaps?.some(gap=>inRect(P,gap))){
   Object.assign(P,point(sc.map.orvane.safe));snapCamera();
  }
  if(P.x>=14&&P.y>=14&&P.x<=sc.w-14&&P.y<=sc.h-14&&!pointInWalls(P.x,P.y))return;
  Object.assign(P,point(sc.map.entry));snapCamera();
 }
 return {D,unlocked,arrive,visit,travel,cael,routeMenu,scene,interact,actor,build,chapters,checkSave,validateCheckpoint,speak,present,backFromMeteor,startMeteor:start};
})();

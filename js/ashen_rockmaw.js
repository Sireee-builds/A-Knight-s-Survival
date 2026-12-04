/* Rockmaw uses the same encounter in the quarry and the Grand Arena. */
(()=>{
 const TYPE='rockmaw',A=ASHENHOLD,shape={cellWidth:256,cellHeight:256,anchorX:128,anchorY:248,scale:.8};
 const gates=[{at:.5}],transitionTime=.8;
 const art={
  bite:[1,2].map(n=>BOSS_ANIMATION.load('assets/ashenhold/rockmaw_phase_'+n+'.webp?v=20261204r')),
  emerge:[1,2].map(n=>BOSS_ANIMATION.load('assets/ashenhold/rockmaw_emerge_'+n+'.webp?v=20261204s')),
  spell:BOSS_ANIMATION.load('assets/ashenhold/rockmaw_shards.webp?v=20261204r'),
  effects:BOSS_ANIMATION.load('assets/ashenhold/rockmaw_effects.webp?v=20261204s')
 };
 const regularArenaHoles=[[620,275],[880,450],[620,605],[360,450]];
 const isRockmaw=e=>e?.type===TYPE&&(e.ashenFoe||e.arenaFoe);
 const round=e=>e.rockmaw??={state:'buried',time:.38,hole:-1,rises:0,visible:false,angle:e.face};
 const phase=e=>e.phaseSequence?.index??0;
 const atlas=e=>art.bite[phase(e)];
 function set(e,state,time){
  Object.assign(round(e),{state,time,total:time});
 }
 function areas(sc){
  return sc.map?.rockmawHoles?.map(ASHEN_ART.point)??regularArenaHoles.map(([x,y])=>({x,y}));
 }
 function effect(row,column,x,y,scale,anchorY=248){
  return BOSS_ANIMATION.draw(art.effects,{...shape,row,column,scale,anchorY},x,y);
 }
 function playEffect(sc,row,x,y,duration,scale){
  const start=G.time;
  const prop={y,draw(){
   const progress=(G.time-start)/duration;
   if(progress>=1){sc.props=sc.props.filter(item=>item!==prop);return;}
   effect(row,Math.min(3,Math.floor(progress*4)),x,y,scale);
  }};
  sc.props.push(prop);
 }
 function aim(e){
  e.face=round(e).angle=Math.atan2(P.y-e.y,P.x-e.x);
 }
 function chooseHole(e){
  const r=round(e),holes=areas(G.scene);
  const choices=holes.map((at,index)=>({index,distance:dist(at,P)})).filter(item=>item.index!==r.hole);
  choices.sort((a,b)=>a.distance-b.distance);
  const nearby=choices.filter(item=>item.distance<=420);
  r.hole=choice(nearby.length?nearby:choices.slice(0,2)).index;
  set(e,'underpass',phase(e) ? .8 : 1.2);
  sfx('blip');
 }
 function rise(e){
  const r=round(e),{x,y}=areas(G.scene)[r.hole];
  e.x=x;e.y=y;aim(e);
  r.visible=true;r.rises++;r.erupted=false;
  set(e,'rise',.58);
 }
 function spit(e){
  const angle=round(e).angle;
  for(const arc of [-.32,0,.32]){
   const a=angle+arc;
   projs.push({x:e.x+Math.cos(a)*28,y:e.y+Math.sin(a)*22-10,
    vx:Math.cos(a)*285,vy:Math.sin(a)*285,r:8,dmg:e.dmg*.72,from:'e',life:2.5,kind:'rockmaw-shard',col:'#ffa060',sourceType:TYPE});
  }
  sfx('orb');
 }
 function beginBites(e){
  const r=round(e);r.open=3;r.bites=0;
  set(e,'open',.2);
 }
 function recede(e){
  set(e,'sink',.42);
 }
 function hatchCrawlers(e){
  for(const dx of [-67,67]){
   const crawler=spawnEnemy('rock_crawler',e.x+dx,e.y+43);
   crawler.ashenFoe=true;
   collideRects(crawler,G.scene.walls);
   playEffect(G.scene,0,crawler.x,crawler.y+5,.46,.45);
  }
 }
 function updateRockmaw(e,dt){
  if(e.dead||P.dead)return;
  if(e.state==='spawn')e.state='move';
  e.anim+=dt;e.flash-=dt;e.moving=false;
  const sc=G.scene,r=round(e);
  if(e.ashenFoe&&sc.enc.mode==='boss'){
   if(!sc.enc.rockmawKit)sc.enc.rockmawKit={potions:SAVE.potions,ward:SAVE.ward};
   if(!sc.rockmawPromptCleared){
    sc.inter=sc.inter.filter(it=>it.name!=='Challenge Rockmaw');
    sc.rockmawPromptCleared=true;
   }
  }
  const change=BOSS_PHASES.tick(e,gates,dt,transitionTime);
  if(change==='started'){
   r.visible=true;r.rises=0;
   banner('Rockmaw sheds its armor','Molten rock splits through its shell.',1.8);
   playEffect(sc,3,e.x,e.y,transitionTime,.88);sfx('wave');
   return;
  }
  if(change==='ready'){hatchCrawlers(e);recede(e);return;}
  if(change)return;
  if(r.visible&&e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);}
   if(e.dead||e.hp<=e.healthFloor)return;
  }
  if(['open','bite','bite-recover'].includes(r.state))r.open-=dt;
  r.time-=dt;
  if(r.state==='rise'&&!r.erupted&&r.time<=r.total*.5){
   r.erupted=true;
   playEffect(sc,2,e.x,e.y+10,.55,.78);shake(5);sfx('slam');
   if(dist(e,P)<70+P.r)hitTarget(e,P,e.dmg*1.2);
  }
  if(r.time>0)return;
  switch(r.state){
   case 'buried':chooseHole(e);break;
   case 'sink':r.visible=false;set(e,'buried',.28);break;
   case 'signal': // Older checkpoints can still contain the underground timer.
   case 'underpass':rise(e);break;
   case 'rise':
    if(phase(e)){aim(e);set(e,'cast',.48);}
    else beginBites(e);
    break;
   case 'cast':spit(e);set(e,'cast-recover',.36);break;
   case 'cast-recover':
    if(r.rises<2){recede(e);break;}
    beginBites(e);break;
   case 'open':
    if(r.open<=.57||r.bites>=2){
     if(r.open>0){set(e,'open',r.open);break;}
     r.rises=0;recede(e);break;
    }
    aim(e);set(e,'bite',.55);break;
   case 'bite':{
    r.bites++;
    const angle=Math.atan2(P.y-e.y,P.x-e.x);
    if(dist(e,P)<90+P.r&&Math.abs(angDiff(angle,r.angle))<=.55)hitTarget(e,P,e.dmg);
    sfx('swing');set(e,'bite-recover',.44);break;
   }
   case 'bite-recover':set(e,'open',.32);break;
  }
 }
 const priorUpdate=updateEnemy;
 updateEnemy=function(e,dt){
  return isRockmaw(e)?updateRockmaw(e,dt):priorUpdate.apply(this,arguments);
 };
 const priorDamage=hurtEnemy;
 hurtEnemy=function(e){
  if(isRockmaw(e)){
   const form=BOSS_PHASES.prepare(e,gates);
   if(!round(e).visible||form.transition>0||e.hp<=e.healthFloor)return false;
  }
  return priorDamage.apply(this,arguments);
 };
 function sprite(e,sheet,column,y=e.y){
  const cell=sheet===art.spell?{...shape,cellWidth:384,anchorX:192}:shape;
  return BOSS_ANIMATION.draw(sheet,{...cell,column,row:heroDir(e.face)},e.x,y);
 }
 const priorDraw=drawEnemy;
 drawEnemy=function(e){
  if(!isRockmaw(e))return priorDraw.apply(this,arguments);
  if(e.dead||!round(e).visible)return;
  const r=round(e),changing=e.phaseSequence?.transition??0;
  cx.save();
  if(e.flash>0)cx.filter='brightness(1.28)';
  if(changing>0){
   const t=1-changing/transitionTime;
   cx.globalAlpha=1-t;
   sprite(e,art.bite[0],0);
   cx.globalAlpha=t;
   sprite(e,art.bite[1],0);
  }else if(r.state==='cast'||r.state==='cast-recover'){
   const column=r.state==='cast'?(r.time>r.total*.54?0:1):r.time>r.total*.49?2:3;
   sprite(e,art.spell,column);
  }else if(r.state==='rise'||r.state==='sink'){
   const progress=Math.max(0,Math.min(.999,1-r.time/r.total));
   const column=Math.floor(progress*4);
   sprite(e,art.emerge[phase(e)],r.state==='sink'?3-column:column);
  }else{
   const column=r.state==='bite'?1:r.state==='bite-recover'?(r.time>r.total*.55?2:3):0;
   sprite(e,atlas(e),column);
  }
  cx.restore();
 };
 const priorProjectile=drawProj;
 drawProj=function(p){
  if(p.kind!=='rockmaw-shard')return priorProjectile.apply(this,arguments);
  cx.save();cx.translate(p.x,p.y);cx.rotate(Math.atan2(p.vy,p.vx));
  effect(1,Math.floor(G.time*14)%4,0,0,.14,180);
  cx.restore();
 };
 const priorCombat=updateCombat;
 updateCombat=function(){
  const sc=G.scene,shards=projs.filter(p=>p.kind==='rockmaw-shard');
  const result=priorCombat.apply(this,arguments);
  for(const p of shards)if(p.life<=0)playEffect(sc,2,p.x,p.y+3,.34,.3);
  return result;
 };
 const priorKill=killEnemy;
 killEnemy=function(e,silent){
  const wasAlive=isRockmaw(e)&&!e.dead;
  const sc=G.scene;
  const result=priorKill.apply(this,arguments);
  if(!wasAlive||!e.dead||silent)return result;
  if(e.ashenFoe&&!e.arenaFoe){
   A.state(14).rockmaw=true;
   A.award('rockmaw','Rockmaw’s Fang');
   A.say('The quarry goes quiet.','Free Varric and the trapped miners.');
   save();
  }
  const start=G.time,form=art.emerge[phase(e)],prop={y:e.y,draw(){
   const progress=(G.time-start)/.85;
   if(progress>=1){sc.props=sc.props.filter(item=>item!==prop);return;}
   cx.save();cx.globalAlpha=1-progress;
   sprite(e,form,3-Math.floor(progress*4));
   cx.restore();
  }};
  sc.props.push(prop);
  return result;
 };
 const priorEnd=endRun;
 endRun=function(){
  const sc=G.scene;
  if(!P?.dead||RUN?.ashen!==14||sc?.enc.mode!=='boss'||sc.map.boss!==TYPE||G.fadeDir)
   return priorEnd.apply(this,arguments);
  const kit=sc.enc.rockmawKit;
  transition(()=>{
   if(kit){SAVE.potions=kit.potions;SAVE.ward=kit.ward;}
   A.present(A.build(14),sc.map.rockmawCheckpoint);
   G.hitstop=0;G.hurt=0;G.prompt=null;
   A.say('Quarry checkpoint','Challenge Rockmaw when you are ready.');
   save();
  });
 };
})();

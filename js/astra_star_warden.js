/* Astravale’s final guardian. The dome and Aldric’s rematch share the same three forms. */
const ASTRA_STAR_WARDEN=(()=>{
 const type='star_warden',chapter='40',A=ASTRAVALE,C=ASTRA_CAMPAIGN;
 const entrance=1.24,gates=[{at:.5},{at:0,refill:true}],evolution=1.46;
 const titles=['Star Warden','Star Warden · Awakened','Star Warden · Unveiled'];
 const rotations=[['thrust','volley'],['sweep','orbit'],['comet','lance','nova','cross','lance','comet','cross','nova']];
 const movement=[1,1.38,1.64],tempo=[1,1.10,1.50];
 const attacks={thrust:{range:148,wind:.52,active:.48,recover:.61},volley:{range:328,wind:.69,active:.61,recover:.62},
  sweep:{range:172,wind:.67,active:.52,recover:.64},orbit:{range:323,wind:.86,active:.58,recover:.69},
  comet:{range:405,wind:.78,active:.58,recover:.70},nova:{range:333,wind:.87,active:.60,recover:.76},
  lance:{range:468,wind:.82,active:.65,recover:.64},cross:{range:414,wind:.89,active:.59,recover:.68}};
 const body={cellWidth:448,cellHeight:448,anchorX:224,anchorY:394,scale:.86};
 const fxCell={cellWidth:256,cellHeight:256,anchorX:128,anchorY:128};
 const load=name=>BOSS_ANIMATION.load('assets/astravale/warden_'+name+'.webp?v=20261204ascended');
 let art;
 function loadArt(){
  return art??={
   walks:['guardian_walk','awakened_walk','unveiled_walk'].map(load),
   moves:{thrust:load('guardian_thrust'),volley:load('guardian_cast'),sweep:load('awakened_sweep'),
    orbit:load('orbit'),comet:load('celestial_comet'),nova:load('unveiled_nova'),
    lance:load('unveiled_lance'),cross:load('unveiled_cross')},
   life:load('life'),unveil:load('unveil'),effects:load('effects'),rites:load('rites'),
   comets:load('comet_fx'),sweep:load('sweep_fx'),highMagic:load('hard_fx')
  };
 }
 const isWarden=e=>e?.type===type&&(e.arenaFoe||G.scene?.id===chapter);
 const phase=e=>e.phaseSequence?.index??0;
 const warded=e=>!e.arenaFoe&&!C.damageAllowed(e);
 function state(e){
  if(e.warden)return e.warden;
  const legacy=e.astraWard!==undefined;
  if(legacy&&e.hp<=e.maxHp*.5&&!e.phaseSequence)e.phaseSequence={index:1,transition:0};
  return e.warden={mode:legacy?'approach':'entrance',left:legacy?.20:entrance,
   total:legacy?.20:entrance,angle:Math.PI/2,turn:0,clock:0,shots:[]};
 }
 const progress=r=>clamp(1-r.left/r.total,0,1);
 const frame=t=>Math.min(3,Math.floor(clamp(t,0,1)*4));
 function enter(r,mode,total){Object.assign(r,{mode,total,left:total});}
 function sprite(sheet,column,row,x,y,cell=body){
  return BOSS_ANIMATION.draw(sheet,{...cell,column,row},x,y);
 }
 function effect(sheet,row,col,x,y,scale,angle=0,alpha=1){
  cx.save();cx.translate(x,y);cx.rotate(angle);cx.globalAlpha*=alpha;
  sprite(sheet,col,row,0,0,{...fxCell,scale});cx.restore();
 }
 function cue(sc,sheet,row,x,y,scale,life=.55,angle=0){
  const start=G.time,item={y,draw(){
   const age=(G.time-start)/life;
   if(age>=1){sc.props=sc.props.filter(p=>p!==item);return;}
   effect(sheet,row,frame(age),x,y,scale,angle,Math.min(1,(1-age)*4));
  }};
  sc.props.push(item);
 }
 const staffTips=[[-99,-134],[-137,-132],[139,-126],[129,-146]];
 function fire(e,x,y,angle,speed,kind,damage,spriteX=0,spriteY=0){
  const crossing=kind==='cross';
  projs.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,r:crossing?11:kind==='nova'?10:8,
   from:'e',sourceType:type,dmg:e.dmg*damage*(phase(e)===2?1.15:1),
   kind:'warden-'+kind,wardenOwner:e.id,born:G.time,life:crossing?1.29:2.05,col:'#cec2f1',spriteX,spriteY});
 }
 function launch(e,r){
  while(r.shots.length&&r.shots[0].at<=r.clock){
   const shot=r.shots.shift();fire(e,shot.x,shot.y,shot.angle,shot.speed,shot.kind,shot.damage,shot.spriteX,shot.spriteY);
  }
 }
 function canReach(sc,x,y,angle,length,radius){
  return RavenCombatGeometry.rayDistance(sc,x,y,angle,length,radius);
 }
 function thrust(sc,e,r){
  const angle=r.angle,dx=Math.cos(angle),dy=Math.sin(angle);
  const length=canReach(sc,e.x,e.y,angle,136,8);
  const step=canReach(sc,e.x,e.y,angle,17,e.r);
  const along=(P.x-e.x)*dx+(P.y-e.y)*dy,across=(P.y-e.y)*dx-(P.x-e.x)*dy;
  if(along>=0&&along<=length+P.r&&Math.abs(across)<24+P.r)hitTarget(e,P,e.dmg);
  e.x+=dx*step;e.y+=dy*step;collideRects(e,sc.walls);
  cue(sc,art.effects,1,e.x+dx*71,e.y+dy*71-34,.57,.36,angle);sfx('swing');
 }
 function volley(sc,e,r){
  const [ox,oy]=staffTips[heroDir(r.angle)];
  // Draw the flash at the crystal and spawn the projectiles on the playable plane.
  const x=e.x+Math.cos(r.angle)*35,y=e.y+Math.sin(r.angle)*35-14;
  const aim=Math.atan2(r.goal.y-14-y,r.goal.x-x),offsets=[0,-.18,.18];
  r.shots=offsets.map((offset,i)=>({x,y,at:r.clock+i*.085,angle:aim+offset,speed:288,kind:'star',damage:.77,
   spriteX:e.x+ox-x,spriteY:e.y+oy-y}));
  cue(sc,art.effects,2,e.x+ox,e.y+oy,.42,.40);launch(e,r);sfx('orb');
 }
 function sweep(sc,e,r){
  const angle=r.angle;
  const d=dist(e,P),aim=Math.atan2(P.y-e.y,P.x-e.x);
  if(d<=166+P.r&&Math.abs(angDiff(aim,angle))<=.90&&canReach(sc,e.x,e.y,aim,d,6)>=d-2)
   hitTarget(e,P,e.dmg*1.10);
  const x=e.x+Math.cos(angle)*78,y=e.y+Math.sin(angle)*78-34;
  cue(sc,art.sweep,0,x,y,.86,.49,angle);sfx('swing');
 }
 function orbitPoints(e,r){
  return Array.from({length:3},(_,i)=>{
   const a=r.clock*3.9+i*TAU/3;
   return {x:e.x+Math.cos(a)*74,y:e.y+Math.sin(a)*49-18};
  });
 }
 function orbit(sc,e,r){
  r.shardsReturn=r.clock+1.24;
  for(const [i,p] of orbitPoints(e,r).entries()){
   const a=Math.atan2(r.goal.y-14-p.y,r.goal.x-p.x)+.16*(i-1);
   if(pointInWalls(p.x,p.y))continue;
   fire(e,p.x,p.y,a,350,'shard',.89,0,-54);
   cue(sc,art.effects,2,p.x,p.y-54,.28,.35);
  }
  sfx('relic');
 }
 const cometFall=.53;
 function comet(sc,e,r){
  const aim=r.angle,dx=Math.cos(aim+Math.PI/2),dy=Math.sin(aim+Math.PI/2);
  const stagger=r.turn%2===1?55:0;
  r.meteors=[0,-71,71].map((offset,i)=>({
   x:r.goal.x+dx*offset+(i?Math.cos(aim)*stagger:0),
   y:r.goal.y+dy*offset+(i?Math.sin(aim)*stagger:0),at:r.clock+i*.105}))
   .filter(p=>p.x>33&&p.y>33&&p.x<sc.w-33&&p.y<sc.h-33&&!pointInWalls(p.x,p.y));
  sfx('orb');
 }
 function landComets(sc,e,r){
  if(!r.meteors?.length)return;
  while(r.meteors.length&&r.meteors[0].at+cometFall<=r.clock){
   const p=r.meteors.shift();
   if(dist(p,P)<53+P.r)hitTarget(e,P,e.dmg*1.28);
   cue(sc,art.comets,1,p.x,p.y-10,.66,.44);sfx('slam');
  }
 }
 function nova(sc,e,r){
  const count=16,gap=r.angle+(r.turn%2===1?.68:-.68);
  for(let i=0;i<count;i++){
   const a=r.angle+i*TAU/count;
   if(Math.abs(angDiff(a,gap))<.47)continue;
   const x=e.x+Math.cos(a)*42,y=e.y+Math.sin(a)*42-11;
   if(!pointInWalls(x,y))fire(e,x,y,a,255,'nova',.95);
  }
  cue(sc,art.rites,0,e.x,e.y-8,.97,.66,r.angle);sfx('slam');
 }
 const lanceStuds=[[-2,-107],[-115,-129],[117,-132],[124,-194]];
 const lanceRange=465,lanceLife=.36;
 function lance(sc,e,r){
  const a=r.angle,dx=Math.cos(a),dy=Math.sin(a),length=canReach(sc,e.x,e.y,a,lanceRange,7);
  const [ox,oy]=lanceStuds[heroDir(a)],x=e.x+ox,y=e.y+oy;
  const tx=e.x+dx*length,ty=e.y+dy*length-13;
  r.lance={x,y,tx,ty,at:r.clock};
  const along=(P.x-e.x)*dx+(P.y-e.y)*dy,across=(P.y-e.y)*dx-(P.x-e.x)*dy;
  if(length>20&&along>=0&&along<=length+P.r&&Math.abs(across)<18+P.r){
   const hp=P.hp;
   hitTarget(e,P,e.dmg*1.34);
   if(P.hp<hp)cue(sc,art.highMagic,3,P.x,P.y-13,.46,.36,a);
  }
  if(length<lanceRange)cue(sc,art.highMagic,3,tx,ty,.42,.35,a);
  cue(sc,art.highMagic,2,x,y,.41,.30,a);sfx('orb');
 }
 function crossingStars(sc,e,r){
  const goal=r.goal,x=goal.x,y=goal.y-14;
  const skew=r.turn%4===3?.75:.57;
  // Two pairs cross the locked target in succession. Blocked placements never spawn at the player’s feet.
  const lanes=[r.angle-skew,r.angle+skew,r.angle-skew+Math.PI,r.angle+skew+Math.PI];
  const speeds=[377,365,377,365];
  const shots=[];
  for(const [i,a] of lanes.entries()){
   const range=canReach(sc,x,y,a+Math.PI,185,10);
   if(range<103)continue;
   shots.push({x:x-Math.cos(a)*range,y:y-Math.sin(a)*range,angle:a,at:r.clock+(i%2)*.19+Math.floor(i/2)*.06,
    speed:speeds[i],kind:'cross',damage:1.06});
  }
  r.shots=shots.sort((a,b)=>a.at-b.at);
  for(const shot of r.shots)cue(sc,art.highMagic,2,shot.x,shot.y,.32,.31,shot.angle);
  launch(e,r);sfx('relic');
 }
 function drawLance(r){
  const shot=r.lance;
  if(!shot)return;
  const age=(r.clock-shot.at)/lanceLife;
  if(age>=1)return;
  const dx=shot.tx-shot.x,dy=shot.ty-shot.y;
  cx.save();cx.translate(shot.x,shot.y);cx.rotate(Math.atan2(dy,dx));
  cx.scale(Math.max(1,Math.hypot(dx,dy))/209,.57);
  cx.globalAlpha*=Math.min(1,(1-age)*4);
  sprite(art.highMagic,frame(age),0,0,0,{...fxCell,anchorX:24,scale:1});
  cx.restore();
 }
 const release={thrust,volley,sweep,orbit,comet,nova,lance,cross:crossingStars};
 function updateWarden(e,dt){
  if(e.dead||P.dead)return;
  loadArt();
  const sc=G.scene,r=state(e);
  if(!e.arenaFoe&&sc.enc.wave)sc.enc.wardenKit??={potions:SAVE.potions,ward:SAVE.ward};
  e.nameplate=true;e.moving=false;e.anim+=dt*movement[phase(e)];e.flash-=dt;r.clock+=dt;
  if(r.mode==='entrance'){
   e.state='spawn';r.left-=dt;
   if(!e.arenaFoe)sc.bossEntranceFocus??={x:e.x,y:e.y-55};
   if(r.left<=0){e.state='move';delete sc.bossEntranceFocus;enter(r,'approach',.35);sfx('boss');}
   return;
  }
  const change=BOSS_PHASES.tick(e,gates,dt,evolution);
  if(change==='started'){
   r.shots=[];r.meteors=[];delete r.lance;r.turn=0;e.face=r.angle=Math.PI/2;
   projs=projs.filter(p=>p.wardenOwner!==e.id);
   if(!e.arenaFoe)C.resetLensWard(sc,phase(e));
   cue(sc,art.rites,1,e.x,e.y-86,.90,1.2);
   const message=e.arenaFoe?(phase(e)===2?'The last form begins at full health.':'Its astrolabe awakens.'):'Relight the two dimmed star lenses.';
   banner(titles[phase(e)],message,2.8);sfx('slam');save();return;
  }
  if(change==='ready')enter(r,'approach',.31);
  if(change)return;
  if(e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);}
   if(e.dead||e.hp<=e.healthFloor)return;
  }
  launch(e,r);
  landComets(sc,e,r);
  if(r.lance&&r.clock-r.lance.at>=lanceLife)delete r.lance;
  r.left-=dt*tempo[phase(e)];
  if(r.mode==='approach'){
   const set=rotations[phase(e)],id=set[r.turn%set.length],d=dist(e,P);
   const a=Math.atan2(P.y-e.y,P.x-e.x),ox=e.x,oy=e.y;
   e.face=a;
   if(d<=attacks[id].range&&r.left<=0){
    Object.assign(r,{action:id,angle:a,goal:{x:P.x,y:P.y},released:false});
    enter(r,'wind',attacks[id].wind);return;
   }
   const distance=attacks[id].range*.68;
   if(d>distance){
    const walk=a+(e.hw?e.side*.73:0);
    step(e,Math.cos(walk),Math.sin(walk),e.spd*movement[phase(e)],dt);collideRects(e,sc.walls);
    e.moving=Math.hypot(e.x-ox,e.y-oy)>.12;
   }
   return;
  }
  const action=attacks[r.action];
  if(r.mode==='active'&&!r.released&&progress(r)>=.24){
   r.released=true;release[r.action](sc,e,r);
  }
  if(r.left>0)return;
  if(r.mode==='wind')enter(r,'active',action.active);
  else if(r.mode==='active')enter(r,'recover',action.recover);
  else{r.turn++;enter(r,'approach',.24);}
 }
 const oldUpdate=updateEnemy;
 updateEnemy=function(e,dt){return isWarden(e)?updateWarden(e,dt):oldUpdate.apply(this,arguments);};
 const oldDamage=hurtEnemy;
 hurtEnemy=function(e,damage,angle,kb,quiet){
  if(isWarden(e)&&!e.dead){
   const r=state(e),gate=BOSS_PHASES.prepare(e,gates);
   if(r.mode==='entrance'||gate.transition>0||e.hp<=e.healthFloor)return false;
   if(warded(e)){
    if(!quiet&&G.time>=(r.wardText??0)){
     r.wardText=G.time+1.1;ftext(e.x,e.y-138,'Ward intact','#c0b4f5',15);
    }
    return false;
   }
  }
  return oldDamage.apply(this,arguments);
 };
 const oldDraw=drawEnemy;
 drawEnemy=function(e){
  if(!isWarden(e))return oldDraw.apply(this,arguments);
  if(e.dead)return;
  loadArt();
  const r=state(e),form=phase(e),change=e.phaseSequence?.transition??0,t=progress(r);
  const dir=heroDir(r.mode==='approach'?e.face:r.angle);
  const shards=form===1&&!change&&r.clock>=(r.shardsReturn??0)?orbitPoints(e,r):[];
  function drawShard(p){effect(art.effects,3,Math.floor(r.clock*8)%4,p.x,p.y-54,.23);}
  for(const p of shards)if(p.y<e.y-18)drawShard(p);
  shadow(e.x,e.y+4,34+6*form,9,.40);
  cx.save();
  if(e.flash>0)cx.filter='brightness(1.22)';
  else if(warded(e))cx.filter='brightness(1.13) saturate(1.18)';
  let painted;
  if(r.mode==='entrance')painted=sprite(art.life,frame(t),0,e.x,e.y);
  else if(change)painted=sprite(form===2?art.unveil:art.life,frame(1-change/evolution),form===2?0:1,e.x,e.y);
  else if(r.mode==='approach')painted=sprite(art.walks[form],e.moving?[1,0,2,3][Math.floor(e.anim*9)%4]:0,dir,e.x,e.y);
  else{
   const col=r.mode==='wind'?(t<.42?0:1):r.mode==='active'?(r.released?2:1):3;
   painted=sprite(art.moves[r.action],col,dir,e.x,e.y);
  }
  cx.restore();
  if(!painted)oldDraw.apply(this,arguments);
  if(form===2&&!change)drawLance(r);
  for(const p of shards)if(p.y>=e.y-18)drawShard(p);
  for(const p of r.meteors??[]){
   const t=(r.clock-p.at)/cometFall;
   if(t>=0&&t<1)effect(art.comets,0,frame(t),p.x,p.y-13-185*(1-t*t),.58);
  }
 };
 const oldProj=drawProj;
 drawProj=function(p){
  if(!p.wardenOwner)return oldProj.apply(this,arguments);
  loadArt();
  const age=Math.max(0,G.time-p.born),dir=Math.atan2(p.vy,p.vx),shard=p.kind==='warden-shard',nova=p.kind==='warden-nova';
  const rise=Math.max(0,1-age/.25);
  if(p.kind==='warden-cross')effect(art.highMagic,1,Math.floor(age*15)%4,p.x,p.y,.30,dir);
  else effect(art.effects,shard?3:0,Math.floor(age*16)%4,p.x+(p.spriteX??0)*rise*rise,p.y+(p.spriteY??0)*rise*rise,nova?.30:.22,dir);
 };
 const oldCombat=updateCombat;
 updateCombat=function(){
  const sc=G.scene;
  if(sc?.id!==chapter&&!RUN?.arena)return oldCombat.apply(this,arguments);
  const active=projs.filter(p=>p.wardenOwner);
  const result=oldCombat.apply(this,arguments);
  if(G.scene===sc)for(const p of active)if(p.life<=0){
   const crossing=p.kind==='warden-cross',a=loadArt();
   cue(sc,crossing?a.highMagic:a.effects,crossing?3:2,p.x,p.y,.28,.37);
  }
  return result;
 };
 const oldKill=killEnemy;
 killEnemy=function(e,silent){
  const main=isWarden(e)&&!e.dead&&!silent,sc=G.scene;
  const result=oldKill.apply(this,arguments);
  if(!main||!e.dead)return result;
  delete sc.bossEntranceFocus;
  projs=projs.filter(p=>p.wardenOwner!==e.id);
  const start=G.time,item={y:e.y,draw(){
   const age=(G.time-start)/1.47;
   if(age>=1){sc.props=sc.props.filter(p=>p!==item);return;}
   cx.save();cx.globalAlpha=Math.min(1,(1-age)*4);sprite(art.unveil,frame(age),1,e.x,e.y);cx.restore();
  }};
  sc.props.push(item);return result;
 };
 const oldEnd=endRun;
 endRun=function(){
  const sc=G.scene,kit=sc?.enc?.wardenKit;
  if(!P?.dead||RUN?.astra!==chapter||!kit||!sc.enc.wave||G.fadeDir)return oldEnd.apply(this,arguments);
  transition(()=>{
   SAVE.potions=kit.potions;SAVE.ward=kit.ward;
   const retry=C.build(chapter),[x,y]=retry.map.wardenChallenge;
   retry.enc.pylons=[true,true,true,true];
   A.present(retry,[x,y+.28],true);
   G.hitstop=0;G.hurt=0;G.prompt=null;
   banner('Star Warden checkpoint','Challenge the Warden when you’re ready.',2);save();
  });
 };
 return {warm:loadArt};
})();

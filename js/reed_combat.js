/* Directional Reedhaven enemies, their action and defeat art, and the Tide Step skill. */
(()=>{
 const A=REEDHAVEN,{draw,frame,icon,cell}=REED_ART,foes=A.foeData;
 const ranged=new Set(['moon_wraith','royal_revenant','reed_effigy','marsh_brigand','reed_darter','tidecoil_guard','sanctuary_bell_guard']);
 const quick=new Set(['river_lurker','eel_swarm','lantern_angler','bog_toad','leech_cluster','pearl_thief','drowned_prince']);
 const longReach=new Set(['drowned_guard','causeway_warden']);
 const launches={
  reed_effigy:{speed:245,spread:[-.18,.18],color:'#c1a575'},
  marsh_brigand:{speed:345,spread:[0],color:'#d8bf8a'},
  reed_darter:{speed:390,spread:[0],color:'#a5c982'},
  tidecoil_guard:{speed:232,spread:[-.12,.12],color:'#82e0d1',kind:'orb'},
  sanctuary_bell_guard:{speed:212,spread:[0],color:'#b2dcc4',kind:'orb'}
 };
 const pounces={bog_toad:330,leech_cluster:258,pearl_thief:364,drowned_prince:395};
 const asset=e=>(e.boss?'boss_':'')+e.type;
 function fx(sc,row,x,y,width,duration=.5){
  const started=G.time;
  const effect={y,draw(){
   const age=G.time-started;
   if(age>=duration)return;
   draw('fx_reed',row*4+Math.min(3,Math.floor(age/duration*4)),x,y,width);
  }};
  sc.props.push(effect);
  (sc.reedEffects??=[]).push({item:effect,end:started+duration});
 }
 const spawn=spawnEnemy;
 spawnEnemy=function(type){
  const e=spawn.apply(this,arguments);
  if(foes[type])e.reedFoe=true;
  return e;
 };
 const updateOld=updateEnemy;
 updateEnemy=function(e,dt){
  if(!e.reedFoe)return updateOld.apply(this,arguments);
  const sc=G.scene,home=e.reedPatrol,returning=home&&dist(P,home)>285;
  const target=returning?home:enemyTarget(e),dx=target.x-e.x,dy=target.y-e.y,d=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx);
  const reach=e.r+(target.r??13)+(longReach.has(e.type)?33:16);
  const fast=(e.boss||e.type==='drowned_prince')&&e.hp<e.maxHp*.5?1.27:1;
  e.anim+=dt;e.flash-=dt;e.aggro-=dt;e.moving=false;
  if(e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.44;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);if(e.dead)return}
  }
  if(!e.boss){
   e.x+=e.kx*dt;e.y+=e.ky*dt;
   e.kx*=Math.max(0,1-dt*9);e.ky*=Math.max(0,1-dt*9);
  }
  if(returning&&e.state!=='spawn'&&e.state!=='move'){
   e.state='move';e.dash=false;e.cd=Math.max(e.cd,.4);
  }
  if(e.state==='spawn'){
   e.t-=dt;if(e.t<=0)e.state='move';
  }else if(e.state==='move'){
   e.face=a;e.cd-=dt*fast;
   const far=ranged.has(e.type)&&target===P?175:reach-6;
   if(d>far){
    let dir=a;
    if(e.hw||e.reedPath?.length){
     if((e.routeDue??0)<G.time){
      e.reedPath=VILLAGER_ROUTINES.route(sc,e,[target.x,target.y]);e.routeDue=G.time+.95+e.id%4*.13;
     }
     const node=e.reedPath?.[0];
     if(node){
      if(Math.hypot(node[0]-e.x,node[1]-e.y)<14)e.reedPath.shift();
      else dir=Math.atan2(node[1]-e.y,node[0]-e.x);
     }
    }
    e.face=dir;step(e,Math.cos(dir),Math.sin(dir),e.spd*fast,dt);
   }
   if(!returning&&e.cd<=0&&d<(e.boss?220:ranged.has(e.type)?270:quick.has(e.type)?reach+56:reach+15)){
    e.state='reedWind';e.t=e.windTotal=(e.boss?.91:quick.has(e.type)?.45:.65)/fast;
    e.ca=a;e.mi++;sfx('blip');
   }
  }else if(e.state==='reedWind'){
   e.t-=dt;
   if(e.t<=0){
    const shot=(e.boss&&e.mi%3===2)||ranged.has(e.type)&&target===P;
    e.state='reedStrike';e.t=.23;e.didDash=false;e.dash=quick.has(e.type)||e.boss&&e.mi%3===0;
    if(shot){
     const launch=launches[e.type],speed=launch?.speed??270;
     const spread=e.boss?[-.7,-.35,0,.35,.7]:launch?.spread??[-.24,0,.24];
     for(const add of spread){
      const angle=e.ca+add;projs.push({x:e.x,y:e.y-31,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
       r:7,dmg:e.dmg*.78,from:'e',life:3.7,kind:launch?.kind??(launch?'arrow':'orb'),col:launch?.color??'#85e8cf',sourceType:e.type});
     }
     if(!launch)fx(sc,e.boss?2:3,e.x,e.y,e.boss?155:75);
     sfx(launch&&launch.kind!=='orb'?'shoot':'orb');
    }else if(!e.dash){
     if(d<reach+(e.boss?49:22)&&Math.abs(angDiff(e.ca,a))<1.28)hitTarget(e,target,e.dmg);
     if(e.boss)fx(sc,1,e.x,e.y,152);
     sfx(e.boss?'slam':'swing');
    }
   }
  }else if(e.state==='reedStrike'){
   e.t-=dt;
   if(e.dash){
    step(e,Math.cos(e.ca),Math.sin(e.ca),e.boss?400:pounces[e.type]??302,dt);
    if(!e.didDash&&d<reach+6){e.didDash=true;hitTarget(e,target,e.dmg);fx(sc,0,e.x,e.y,70)}
   }
   if(e.t<=0){e.state='rec';e.t=e.boss?.73:.54;e.dash=false}
  }else{
   e.t-=dt;
   if(e.t<=0){e.state='move';e.cd=e.boss?.95:1.3}
  }
  collideRects(e,sc.walls);e.x=clamp(e.x,19,sc.w-19);e.y=clamp(e.y,19,sc.h-19);
 };
 const renderEnemy=drawEnemy;
 drawEnemy=function(e){
  if(!e.reedFoe)return renderEnemy.apply(this,arguments);
  const name=asset(e),dir=heroDir(e.face),width=foes[e.type][5];
  const attack=['reedWind','reedStrike','rec'].includes(e.state);
  const pose=e.state==='reedWind'?(e.t>e.windTotal*.46?0:1):e.state==='reedStrike'?2:3;
  const side=dir===1||dir===2,kind=e.boss?(e.mi%3===2?'_skill':'_attack'):'_actions';
  cx.save();if(e.state==='spawn')cx.globalAlpha=clamp(1-e.t/1.4,.22,1);
  if(e.flash>0)cx.filter='brightness(1.42)';
  const shown=attack?draw(name+kind,e.boss?pose+(side?4:0):Math.min(2,pose),e.x,e.y,width,{flip:dir===1}):
   draw(name+'_walk',dir*3+(e.moving?Math.floor(e.anim*7)%3:0),e.x,e.y,width);
  cx.restore();if(!shown)renderEnemy.apply(this,arguments);
 };
 const die=killEnemy;
 killEnemy=function(e){
  const name=asset(e)+'_death',count=REED_ASSETS[name]?.[2];
  if(count&&e.reedFoe&&!e.dead&&!e.ferryman&&!e.heron&&!e.angler&&!e.tidemother&&!e.nythrassa&&G.scene.type==='reed'){
   const sc=G.scene,at=G.time,end=at+count/9;
   const item={y:e.y,draw(){if(G.time<end)draw(name,Math.floor((G.time-at)*9),e.x,e.y,foes[e.type][5],{flip:heroDir(e.face)===1})}};
   sc.props.push(item);(sc.reedEffects??=[]).push({item,end});
  }
  return die.apply(this,arguments);
 };
 const drawOldNpc=drawNpc;
 drawNpc=function(n){
  const id=n.reedActor;
  if(!id)return drawOldNpc.apply(this,arguments);
  const dir=heroDir(n.face??Math.PI/2),walk=npcWalkFrame(n);
  if(!draw('npc_'+id,dir*3+walk,Math.round(n.x),Math.round(n.y),n.width||48,{crisp:true}))drawOldNpc.apply(this,arguments);
  else if(n.barkUntil>G.time&&!G.modal)label(n.bark,n.x,n.y-n.width*1.52,'#f1dfb7');
 };
 const stepBtn=document.createElement('button');
 stepBtn.id='reedStep';stepBtn.type='button';stepBtn.className='reed-step';stepBtn.hidden=true;
 stepBtn.setAttribute('aria-label','Tide Step, shortcut G');document.body.appendChild(stepBtn);
 const haveStep=()=>A.complete(25)&&G.scene?.type==='reed'&&G.scene.combat;
 function tideStep(){
  if(!haveStep()||!P||P.dead||G.modal||G.fadeDir||P.dodgeT>0||(P.reedStepReady??0)>G.time)return;
  P.reedStepReady=G.time+9;P.dodgeT=.27;P.dvx=Math.cos(P.face)*720;P.dvy=Math.sin(P.face)*720;P.inv=Math.max(P.inv,.45);P.atkT=0;
  P.reedStepTrail=G.time+.27;P.reedStepAt=G.time;
  fx(G.scene,4,P.x,P.y,82,.55);sfx('dash');
 }
 stepBtn.addEventListener('click',tideStep);
 addEventListener('keydown',e=>{if(e.code==='KeyG'&&!e.repeat)tideStep()});
 const prior=update;
 update=function(dt){
  const result=prior.apply(this,arguments),sc=G.scene;
  if(sc?.type!=='reed'||!G.started||G.modal||!P)return result;
  if(P.reedStepTrail>G.time&&P.reedStepAt<=G.time){
   fx(sc,4,P.x,P.y,70,.28);P.reedStepAt=G.time+.07;
  }
  if(sc.reedEffects?.length){
   const expired=new Set(sc.reedEffects.filter(e=>e.end<=G.time).map(e=>e.item));
   if(expired.size)sc.props=sc.props.filter(item=>!expired.has(item));
   sc.reedEffects=sc.reedEffects.filter(e=>e.end>G.time);
  }
  return result;
 };
 const hud=drawHUD;
 drawHUD=function(){
  const sc=G.scene;
  if(sc?.type==='reed'&&!sc.combat&&!sc.map.interior){
   const darkness=VILLAGE_LIFE.dark();
   if(darkness>.02){cx.fillStyle='rgba(10,23,43,'+darkness*.25+')';cx.fillRect(0,0,W,H)}
  }
  const result=hud.apply(this,arguments);
  stepBtn.hidden=!haveStep()||G.modal;
  if(!stepBtn.hidden){
   const left=Math.max(0,(P.reedStepReady??0)-G.time);
   const text=left?'Tide Step · '+Math.ceil(left)+'s':'Tide Step · G';
   if(stepBtn.dataset.state!==text){stepBtn.dataset.state=text;stepBtn.innerHTML=icon('fx_reed',17,'reed-step-icon')+text;stepBtn.disabled=left>0}
  }
  const pump=sc?.type==='reed'?sc.enc.pump:null;
  if(pump&&sc.enc.active&&!(G.touch&&G.modal)){
   const w=G.touch?122:158,x=(W-w)/2,y=G.touch?mobileHudTop()+55:19;hudPlate(x-8,y-6,w+16,44);
   cx.textAlign='center';cx.fillStyle='#f1d8a1';cx.font='600 13px '+FONT_P;cx.fillText('Levee pump',W/2,y+10);
   cx.fillStyle='#342926';cx.fillRect(x,y+17,w,6);cx.fillStyle='#74af99';cx.fillRect(x,y+17,w*Math.max(0,pump.hp/pump.maxHp),6);
  }
  return result;
 };
})();

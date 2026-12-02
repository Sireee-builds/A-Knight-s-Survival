/* Emberwake enemy poses, combat and individual kill records. */
(()=>{
 const A=ASHENHOLD,{draw,time}=ASHEN_ART;
 const base=e=>A.aliases[e.type]??e.type;
 const reach=type=>({ash_wolf:39,cinder_beetle:32,forge_revenant:49,fire_drake:64}[type]??43);
 const ranged=type=>type==='scribe_spirit'||type==='fire_drake';
 function orb(e,angle,damage){
  projs.push({x:e.x+Math.cos(angle)*20,y:e.y-17+Math.sin(angle)*20,
   vx:Math.cos(angle)*235,vy:Math.sin(angle)*235,r:7,dmg:damage,from:'e',life:3,kind:'orb',col:'#eb8b50'});
 }
 function updateAsh(e,dt){
  const sc=G.scene,type=base(e),boss=e.boss,fast=e.hp<e.maxHp*.5?1.15:1;
  e.anim+=dt;e.flash-=dt;e.aggro-=dt;e.moving=false;
  if(e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true)}
   if(e.dead)return;
  }
  if(!boss){e.x+=e.kx*dt;e.y+=e.ky*dt;e.kx*=Math.max(0,1-dt*8);e.ky*=Math.max(0,1-dt*8)}
  const aim=enemyTarget(e),dx=aim.x-e.x,dy=aim.y-e.y,d=Math.hypot(dx,dy)||1;
  const a=Math.atan2(dy,dx),distance=e.r+(aim.r||13)+reach(type);
  if(e.state==='spawn'){e.t-=dt;if(e.t<=0)e.state='move'}
  else if(e.state==='move'){
   e.face=a;e.cd-=dt*fast;
   const far=(ranged(type)?162:distance-24);
   if(d>far)step(e,dx/d,dy/d,e.spd*fast,dt);
   if(e.hw)step(e,-dy/d*e.side,dx/d*e.side,e.spd*.57,dt);
   if(e.cd<=0&&d<(boss?250:ranged(type)?330:distance)){
    e.state='wind';e.ca=a;e.t=e.windTotal=(boss?.76:.52)/fast;
    e.mi=(e.mi||0)+1;sfx(boss?'wave':'blip');
   }
  }else if(e.state==='wind'){
   e.t-=dt;
   if(e.t<=0){
    e.state='ashStrike';e.t=.20;
    if(boss&&e.mi%3===0){
     e.dash=true;e.t=.38;e.done=false;sfx('dash');
    }else if((boss&&e.mi%3===2)||ranged(type)){
     const spread=boss?[-.8,-.4,0,.4,.8]:[-.24,0,.24];
     for(const off of spread)orb(e,e.ca+off,e.dmg*.72);
     sfx('orb');
    }else{
     if(d<distance+(boss?35:0)&&Math.abs(angDiff(a,e.ca))<(boss?1.45:1.18))hitTarget(e,aim,e.dmg);
     if(boss){shake(5);burst(e.x,e.y,'#f4a061',15,130,4,.4)}
     sfx(boss?'slam':'swing');
    }
   }
  }else if(e.state==='ashStrike'){
   e.t-=dt;
   if(e.dash){
    step(e,Math.cos(e.ca),Math.sin(e.ca),365,dt);
    if(!e.done&&d<e.r+(aim.r||13)+9){e.done=true;hitTarget(e,aim,e.dmg*1.2)}
   }
   if(e.t<=0){e.dash=false;e.state='rec';e.t=boss?.76:.64}
  }else{e.t-=dt;if(e.t<=0){e.state='move';e.cd=boss?.83:1.15}}
  collideRects(e,sc.walls);
  e.x=clamp(e.x,20,sc.w-20);e.y=clamp(e.y,20,sc.h-20);
 }
 const beforeUpdate=updateEnemy;
 updateEnemy=function(e,dt){
  if(!e.ashenFoe)return beforeUpdate.apply(this,arguments);
  return updateAsh(e,dt);
 };
 const render=drawEnemy;
 drawEnemy=function(e){
  if(!e.ashenFoe)return render.apply(this,arguments);
  const type=base(e),boss=type==='cinder_regent'||type==='gorvath';
  const width=A.foes[type][5]*(A.aliases[e.type]?1.15:1);
  shadow(e.x,e.y+1,e.r*1.05,e.r*.25,.5);
  const dir=heroDir(e.face??Math.PI/2),fighting=['wind','ashStrike','rec'].includes(e.state);
  const pose=e.state==='wind'?(e.t>e.windTotal*.48?0:1):e.state==='ashStrike'?2:3;
  const id=boss?'boss_'+type:type;
  cx.save();
  if(e.state==='spawn')cx.globalAlpha=clamp(1-e.t/1.2,.16,1);
  if(e.flash>0)cx.filter='brightness(1.45)';
  const footX=e.x,footY=e.y;
  const shown=fighting?(boss?
   draw(id+(e.mi%3===2?'_skill':'_attack'),pose+(dir===1||dir===2?4:0),footX,footY,width,cx,dir===1):
   draw(id+'_actions',Math.min(2,pose),footX,footY,width,cx,dir===1)):
   draw(id+'_walk',dir*3+(e.moving?Math.floor(e.anim*8)%3:0),footX,footY,width);
  cx.restore();
  if(!shown)render.apply(this,arguments);
 };
 const hit=hurtEnemy;
 hurtEnemy=function(e,dmg,...args){
  if(e?.ashenFoe&&e.type==='cinder_regent'&&(G.scene.enc.until??0)<=G.time){
   if(!e.armorText||e.armorText<G.time){
    e.armorText=G.time+1;ftext(e.x,e.y-115,'Redirect both vents','#f2bc7e',15);
   }
   return false;
  }
  if(e?.ashenFoe&&e.type==='gorvath'&&e.hp>e.maxHp*.58)dmg*=.54;
  if(e?.ashenFoe&&base(e)==='cinder_beetle'&&e.state==='wind')dmg*=.44;
  if(RUN?.ashen&&!args[2]&&GEAR.worn('w')?.pattern==='cinderfang'&&GEAR.worn('a')?.pattern==='emberforged_mail'){
   const set=RUN.ember??={heat:0,at:0};
   if(set.at+3<G.time)set.heat=0;
   set.at=G.time;
   if(++set.heat>=5){set.heat=0;dmg*=1.7;burst(e.x,e.y,'#ee8d47',10,90,3,.32)}
  }
  return hit.call(this,e,dmg,...args);
 };
 const guard=document.createElement('button');
 guard.type='button';guard.id='ashenGuard';guard.className='ashen-guard';
 guard.setAttribute('aria-label','Ember Guard, shortcut G');
 guard.hidden=true;document.body.appendChild(guard);
 function arm(){
  if(!G.scene?.combat||!RUN?.ashen||G.modal||G.fadeDir||P.dead||!A.item('regulator')||(P.emberGuardReady??0)>G.time)return;
  P.emberGuardUntil=G.time+4;P.emberGuardReady=G.time+15;
  parts.push({x:P.x,y:P.y,type:'ring',r:56,life:.42,max:.42,col:'#f6ab66'});
  sfx('bless');save();
 }
 guard.addEventListener('click',arm);
 addEventListener('keydown',event=>{if(event.code==='KeyG'&&!event.repeat)arm()});
 const playerHit=hurtPlayer;
 hurtPlayer=function(dmg,src){
  return playerHit.call(this,RUN?.ashen&&P.emberGuardUntil>G.time?dmg*.56:dmg,src);
 };
 const hud=drawHUD;
 drawHUD=function(){
  const result=hud.apply(this,arguments);
  guard.hidden=!RUN?.ashen||!G.scene?.combat||!A.item('regulator')||G.modal;
  if(!guard.hidden){
   const wait=Math.max(0,Math.ceil((P.emberGuardReady??0)-G.time));
   guard.disabled=!!wait;
   const label=P.emberGuardUntil>G.time?'Guard active':wait?'Guard · '+wait+'s':'Ember Guard · G';
   if(guard.textContent!==label)guard.textContent=label;
  }
  return result;
 };
 const kill=killEnemy;
 killEnemy=function(e,silent){
  const valid=e&&!e.dead&&e.ashenFoe&&!silent;
  const result=kill.apply(this,arguments);
  if(!valid||!e.dead)return result;
  const d=A.D(),ledger=d.kills??={},sc=G.scene,type=base(e);
  ledger[type]=(ledger[type]??0)+1;
  if(e.type==='ash_wolf_elite')A.award(14,'Ashfang');
  if(e.type==='cinder_beetle_elite')A.award(15,'Obsidian Shell');
  if(e.type==='magma_husk_elite')d.eliteHusks=(d.eliteHusks??0)+1;
  if(e.type.endsWith('_elite'))A.ore(1);
  if(sc?.enc.mode==='boss'&&sc.map.boss===e.type){
   A.state(A.key(sc.map)).won=true;
   sc.enc={};projs=[];for(const p of picks)p.mag=true;
   A.say(e.name+' falls',sc.map.claim??'Investigate the altar.');
  }
  const boss=type==='cinder_regent'||type==='gorvath',name=(boss?'boss_':'')+type+'_death',count=boss?6:4;
  const x=e.x,y=e.y,at=G.time,width=A.foes[type][5],prop={y,draw(){
   const age=G.time-at;
   if(age>1.1){sc.props=sc.props.filter(p=>p!==prop);return}
   if(inView(x,y,width))draw(name,Math.min(count-1,Math.floor(age*7)),x,y,width);
  }};
  sc.props.push(prop);save();return result;
 };
})();

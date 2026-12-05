/* Empyrean enemies and animation-backed attack tells. */
const AUREL_FOES=(()=>{
 const F=AUREL_ART;
 const data={
  judicator:['Judicator',99,17,103,17,24,62,'sweep'],
  seraph_scribe:['Seraph Scribe',86,16,106,15,24,60,'ray'],
  winged_lancer:['Winged Lancer',104,19,145,18,28,68,'lunge'],
  bell_angel:['Bell Angel',116,18,106,18,28,69,'pulse'],
  archon_captain:['Archon Captain',186,21,93,22,39,82,'sweep'],
  dawn_sentry:['Dawn Sentry',125,19,127,18,31,69,'ray'],
  gilded_hound:['Gilded Hound',74,14,157,14,13,68,'lunge'],
  censer_bearer:['Censer Bearer',92,13,92,15,18,69,'incense'],
  feather_swarm:['Feather Swarm',52,11,164,13,6,62,'sweep'],
  halo_sentinel:['Halo Sentinel',149,18,79,20,27,85,'sweep'],
  penitent:['Penitent',101,16,112,17,22,72,'sweep'],
  mirror_herald:['Mirror Herald',115,17,114,16,26,76,'ray'],
  choir_commander:['Choir Commander',330,23,112,29,118,122,['sweep','ray','pulse']],
  vaeltharion:['Vaeltharion, the Last Seraph',615,24,104,38,190,157,['sweep','ray','pulse']],
  seraphax:['Seraphax, Forsaken Archangel',520,23,117,34,151,144,['lunge','pulse','ray']]
 };
 for(const [type,[name,hp,dmg,spd,r,gold]] of Object.entries(data))
  EDEF[type]={name,hp,dmg,spd,r,gold,boss:Array.isArray(data[type][7]),moves:[]};
 const sets={
  1:['sweep','ray','lunge'],
  2:['collapse','ray','pulse'],
  3:['ray','pulse','collapse']
 };
 const active=sc=>sc?.map?.chapter===true||sc?.id==='41';
 const fallback={gilded_hound:'winged_lancer',censer_bearer:'seraph_scribe',feather_swarm:'bell_angel',
  halo_sentinel:'dawn_sentry',penitent:'judicator',mirror_herald:'dawn_sentry'};
 const currentPhase=()=>Math.max(1,G.scene?.enc?.phase||1);
 const choose=(e,set)=>Array.isArray(set)?set[e.mi%set.length]:set;
 const charged=e=>e.type==='vaeltharion'&&currentPhase()>1&&!G.scene.enc.open;
 const atlas=e=>e.type==='vaeltharion'?'boss_vaeltharion_p'+currentPhase():e.boss?'boss_'+e.type:fallback[e.type]??e.type;
 const oldTarget=enemyTarget;
 enemyTarget=function(e){
  const sc=G.scene;
  if(active(sc)&&!e.boss){
   const refugee=sc.enc.refugees?.[e.aurelGroup];
   if(e.type==='gilded_hound'&&refugee?.hp>0&&e.aggro<=0)return refugee;
   if(e.type==='halo_sentinel')return P;
   const target=e.aurelGroup==='anchor-guard'?sc.enc.anchor:sc.enc.defense;
   if(target&&target.hp>0&&!target.failed&&dist(P,e)>105&&e.aggro<=0)return target;
  }
  return oldTarget.apply(this,arguments);
 };
 const oldHit=hitTarget;
 hitTarget=function(e,target,damage){
  if(target&&target===G.scene?.enc?.refugees?.[e.aurelGroup]){
   target.hp=Math.max(0,target.hp-damage*.26);
   target.flashUntil=G.time+.5;sfx('hurt');return;
  }
  if(target&&(target===G.scene?.enc?.anchor||target===G.scene?.enc?.defense)&&active(G.scene)){
   const loss=(typeof SUPPLIES!=='undefined'?SUPPLIES.heartstone(damage):damage)*.29;
   target.hp=Math.max(0,target.hp-loss);ftext(target.x,target.y-92,Math.round(loss),'#f3b088',14);return;
  }
  return oldHit.apply(this,arguments);
 };
 const shapes={
  sweep:{r:76,frame:4,reach:111,duration:.7,damage:.98},
  lunge:{r:34,frame:4,reach:208,duration:.66,damage:1.04,length:220},
  ray:{r:35,frame:0,reach:355,duration:.83,damage:1.07,length:450},
  pulse:{r:111,frame:8,reach:162,duration:.85,damage:1.04},
  collapse:{r:73,frame:12,reach:295,duration:1.02,damage:1.12},
  incense:{r:92,frame:12,reach:143,duration:.85,damage:.61}
 };
 function cast(e,target,angle,kind,shape){
  const a=angle,x=e.x,y=e.y,r=shape.r+(e.boss?17:0);
  const fury=e.type==='penitent'&&e.hp<e.maxHp*.5;
  const damage=e.dmg*shape.damage*(fury?1.28:1);
  const displaced=kind==='sweep'?Math.min(51,dist(e,target)*.62):0;
  const common={x:x+Math.cos(a)*displaced,y:y+Math.sin(a)*displaced,r,a,kind,damage,frame:shape.frame,
   ttl:shape.duration,wind:shape.duration,source:e.id,sourceType:e.type,length:shape.length??0};
  const patterns=G.scene.enc.attacks??=[];
  if(kind==='collapse'){
   const axis=e.mi%2?0:Math.PI*.5;
   for(const offset of [-124,0,124])patterns.push({...common,x:target.x+Math.cos(axis)*offset,y:target.y+Math.sin(axis)*offset});
  }else patterns.push(common);
 }
 function covers(p,t){
  const x=t.x-p.x,y=t.y-p.y,r=t.r??13;
  if(p.length){
   const along=x*Math.cos(p.a)+y*Math.sin(p.a),side=-x*Math.sin(p.a)+y*Math.cos(p.a);
   return along>=-r&&along<=p.length+r&&Math.abs(side)<=p.r+r;
  }
  return x*x+y*y<=(p.r+r)**2;
 }
 const incense=(sc,target)=>sc.enc.incense?.some(p=>covers(p,target));
 function shieldFor(e){
  return e.type!=='halo_sentinel'&&enemies.find(o=>o.type==='halo_sentinel'&&!o.dead&&o.state!=='spawn'&&
   (!e.aurelGroup||e.aurelGroup===o.aurelGroup)&&dist(e,o)<103&&LATE_ENEMY_REFRESH.visible(o,e));
 }
 const oldHurt=hurtEnemy;
 hurtEnemy=function(e,damage,...rest){
  const sc=G.scene;
  if(!e.boss&&active(sc)&&data[e.type]){
   const sentinel=shieldFor(e);
   if(sentinel){
    damage*=.62;
    sentinel.shieldFlash=G.time+.27;
   }else if(e.type!=='censer_bearer'&&incense(sc,e))damage*=.76;
  }
  return oldHurt.call(this,e,damage,...rest);
 };
 const oldPlayer=updatePlayer;
 updatePlayer=function(dt){
  if(!active(G.scene)||!incense(G.scene,P)||P.dodgeT>0)return oldPlayer.apply(this,arguments);
  const stats=P.st,speed=stats.move;
  stats.move*=.67;
  try{return oldPlayer.apply(this,arguments);}
  finally{stats.move=speed;}
 };
 function tick(sc,dt){
  const e=sc.enc;
  if(e.incense)e.incense=e.incense.filter(p=>p.until>G.time);
  if(!e.attacks)return;
  for(const p of e.attacks){
   const before=p.ttl;p.ttl-=dt;
   if(before<=0||p.ttl>0)continue;
   const from=enemies.find(o=>o.id===p.source&&!o.dead);
   if(!from){p.ttl=-1;continue}
   if(p.kind==='incense')(e.incense??=[]).push({...p,until:G.time+2.6});
   if(covers(p,P))hitTarget(from,P,p.damage);
   const refugee=e.refugees?.[from.aurelGroup];
   if(from.type==='gilded_hound'&&refugee?.hp>0&&covers(p,refugee))hitTarget(from,refugee,p.damage);
   for(const target of [e.anchor,e.defense])if(target?.hp>0&&covers(p,target))hitTarget(from,target,p.damage*.63);
   sfx(p.kind==='ray'?'orb':'swing');
  }
  e.attacks=e.attacks.filter(p=>p.ttl>-.32);
 }
 function effects(sc){
  for(const p of sc.enc.incense||[]){
   if(!inView(p.x,p.y,p.r+80))continue;
   cx.save();cx.globalAlpha=Math.min(.34,(p.until-G.time)*.35);
   F.cell('fx_aurel',12+F.motion(5)%4,cx,p.x-p.r,p.y-p.r,p.r*2,p.r*2);cx.restore();
  }
  for(const e of enemies){
   if(e.type!=='halo_sentinel'||e.dead||e.state==='spawn'||!inView(e.x,e.y,117))continue;
   cx.save();cx.globalAlpha=e.shieldFlash>G.time?.71:.24;
   F.sprite('fx_aurel',16+F.motion(5)%4,e.x,e.y+27,118);cx.restore();
  }
  for(const p of sc.enc.attacks||[]){
   const reach=p.length||p.r;
   if(!inView(p.x,p.y,reach+96))continue;
   const warning=p.ttl>0,m=clamp(1-p.ttl/p.wind,0,1);
   const col=warning?(m>.72?1:0):p.ttl>-.12?2:3;
   cx.save();cx.globalAlpha=warning?.69:.94;
   if(p.length){
    cx.translate(p.x,p.y);cx.rotate(p.a);
    for(let at=0;at<p.length;at+=68){
     const width=Math.min(72,p.length-at);
     F.cell('fx_aurel',p.frame+col,cx,at,-p.r,width,p.r*2);
    }
   }else{
    F.cell('fx_aurel',p.frame+col,cx,p.x-p.r,p.y-p.r,p.r*2,p.r*2);
   }
   cx.restore();
   if(typeof ENEMY_FX!=='undefined')ENEMY_FX.spellHead?.(p);
  }
  for(const death of sc.aurelFoeDeaths||[]){
   const age=G.time-death.start;if(age>=death.frames/8)continue;
   F.sprite(death.atlas,Math.min(death.frames-1,Math.floor(age*8)),death.x,death.y,death.width);
  }
 }
 function mirrorStep(e,target){
  const angle=Math.atan2(target.y-e.y,target.x-e.x),side=e.side*Math.PI*.5;
  for(const a of [angle+side,angle-side]){
   const length=LATE_ENEMY_REFRESH.ray(e,a,108,e.r);
   if(length<75)continue;
   burst(e.x,e.y-21,'#b6e4ed',10,90,3,.29);
   e.x+=Math.cos(a)*length;e.y+=Math.sin(a)*length;
   burst(e.x,e.y-21,'#f4dd9e',10,90,3,.29);e.side*=-1;return;
  }
 }
 const oldUpdate=updateEnemy;
 updateEnemy=function(e,dt){
  const spec=data[e.type];if(!spec||!active(G.scene))return oldUpdate.apply(this,arguments);
  e.anim+=dt;e.t-=dt;e.cd-=dt;e.flash-=dt;e.aggro-=dt;e.moving=false;
  if(e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);if(e.dead)return}
  }
  const target=enemyTarget(e),x=target.x-e.x,y=target.y-e.y,distTo=Math.hypot(x,y)||1,angle=Math.atan2(y,x);
  if(e.type==='feather_swarm'&&e.state!=='spawn'&&P.dodgeT>0&&distTo<30&&(e.scatterAt??0)<=G.time){
   e.scatterAt=G.time+.55;e.state='rec';e.t=.69;e.cd=1.13;
   if(G.scene.enc.attacks)G.scene.enc.attacks=G.scene.enc.attacks.filter(o=>o.source!==e.id);
   e.kx=-Math.cos(angle)*200;e.ky=-Math.sin(angle)*200;
   burst(e.x,e.y-19,'#ffedcc',13,112,3,.42);
  }
  if(e.state==='move'){
   const kind=choose(e,e.type==='vaeltharion'?sets[currentPhase()]:spec[7]),shape=shapes[kind];
   const range=e.boss?shape.reach:kind==='ray'?250:kind==='lunge'?139:kind==='incense'?114:e.r+(target.r??13)+25;
   if(e.type==='mirror_herald'){
    LATE_ENEMY_REFRESH.reflect(e,dt,[0],'#bbebf2');
    e.mirrorStepAt??=G.time+1.2;
    if(distTo<230&&e.mirrorStepAt<=G.time){
     e.mirrorStepAt=G.time+3.8;mirrorStep(e,target);return;
    }
   }
   e.face=angle;
   if(distTo>range-10){
    if(e.hw&&!e.avoid)e.avoid=.4;
    const a=angle+(e.avoid>0?e.side*Math.PI*.43:0);
    e.avoid=Math.max(0,(e.avoid??0)-dt);
    const spd=e.type==='penitent'&&e.hp<e.maxHp*.5?e.spd*1.36:e.spd;
    step(e,Math.cos(a),Math.sin(a),spd,dt);
   }
   if(distTo<range&&e.cd<=0){
    const wind=e.type==='penitent'&&e.hp<e.maxHp*.5?.57:.76;
    const cue={...shape,duration:e.boss?shape.duration:Math.max(.43,shape.duration*wind)};
    e.t=e.windTotal=cue.duration;e.state='wind';e.action=kind;e.mi++;cast(e,target,angle,kind,cue);
   }
  }else if(e.state==='wind'&&e.t<=0){
   e.state='rec';e.t=e.boss?.77:.47;e.cd=e.boss?1.12:1.04;
   if(e.action==='lunge'){
    const momentum=e.type==='gilded_hound'?185:115;
    e.kx=Math.cos(e.face)*momentum;e.ky=Math.sin(e.face)*momentum;
   }
  }else if(e.t<=0)e.state='move';
  e.x+=e.kx*dt;e.y+=e.ky*dt;e.kx*=Math.max(0,1-dt*9);e.ky*=Math.max(0,1-dt*9);
  collideRects(e,G.scene.walls);
 };
 const oldDraw=drawEnemy;
 drawEnemy=function(e){
  const spec=data[e.type];if(!spec||e.dead||!active(G.scene))return oldDraw.apply(this,arguments);
  const stem=atlas(e),dir=heroDir(e.face),attack=e.state==='wind'||e.state==='rec';
  const progress=1-clamp(e.t/(e.windTotal||1),0,1);
  let name=stem+'_walk',index=dir*3+(e.moving?[1,0,2,0][Math.floor(e.anim*8)%4]:0);
  if(attack){
   name=stem+(e.boss?(['ray','pulse','collapse'].includes(e.action)?'_skill':'_attack'):'_actions');
   const frame=e.state==='rec'?3:Math.min(2,Math.floor(progress*3));
   if(e.boss){
    const skill=e.action==='pulse'||e.action==='collapse';
    index=(skill?4:0)+frame;
   }else index=Math.min(2,frame);
  }
  cx.save();
  if(e.state==='spawn')cx.globalAlpha=1-clamp(e.t/(e.windTotal||1),0,1)*.51;
  if(e.flash>0)cx.filter='brightness(1.32)';
  const drawn=F.sprite(name,index,e.x,e.y,spec[6]);
  cx.restore();
  if(!drawn)return oldDraw.apply(this,arguments);
  if(charged(e)){
   cx.save();cx.globalAlpha=.67;F.sprite('fx_aurel',16+F.motion(5)%4,e.x,e.y+8,126);cx.restore();
  }
  if(!e.boss&&(e.flash>0||e.hp<e.maxHp)){
   cx.fillStyle='#201626';cx.fillRect(e.x-14,e.y-spec[6],28,4);
   cx.fillStyle='#d88b69';cx.fillRect(e.x-13,e.y-spec[6]+1,26*Math.max(0,e.hp/e.maxHp),2);
  }
 };
 const oldKill=killEnemy;
 killEnemy=function(e,silent){
  const spec=data[e.type],sc=G.scene;
  if(!e.dead&&spec&&!fallback[e.type]&&active(sc)){
   const name=atlas(e)+'_death';
   const frames=F.image(name)&&AUREL_ASSETS[name][2];
   if(frames)sc.aurelFoeDeaths=[...(sc.aurelFoeDeaths||[]).filter(d=>G.time-d.start<d.frames/8),
    {atlas:name,start:G.time,frames,width:spec[6],x:e.x,y:e.y}];
  }
  return oldKill.apply(this,arguments);
 };
 return {tick,effects};
})();

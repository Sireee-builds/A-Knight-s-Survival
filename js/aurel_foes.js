/* Empyrean enemies and animation-backed attack tells. */
const AUREL_FOES=(()=>{
 const F=AUREL_ART,C=AUREL_CAMPAIGN;
 const data={
  judicator:['Judicator',99,17,103,17,24,62,'sweep'],
  seraph_scribe:['Seraph Scribe',86,16,106,15,24,60,'ray'],
  winged_lancer:['Winged Lancer',104,19,145,18,28,68,'lunge'],
  bell_angel:['Bell Angel',116,18,106,18,28,69,'pulse'],
  archon_captain:['Archon Captain',186,21,93,22,39,82,'sweep'],
  dawn_sentry:['Dawn Sentry',125,19,127,18,31,69,'ray'],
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
 const active=sc=>sc?.map?.chapter===true;
 const currentPhase=()=>Math.max(1,G.scene?.enc?.phase||1);
 const choose=(e,set)=>Array.isArray(set)?set[e.mi%set.length]:set;
 const charged=e=>e.type==='vaeltharion'&&currentPhase()>1&&!G.scene.enc.open;
 const atlas=e=>e.type==='vaeltharion'?'boss_vaeltharion_p'+currentPhase():e.boss?'boss_'+e.type:e.type;
 const oldTarget=enemyTarget;
 enemyTarget=function(e){
  const sc=G.scene;
  if(active(sc)&&!e.boss){
   const target=e.aurelGroup==='anchor-guard'?sc.enc.anchor:sc.enc.defense;
   if(target&&target.hp>0&&!target.failed&&dist(P,e)>105&&e.aggro<=0)return target;
  }
  return oldTarget.apply(this,arguments);
 };
 const oldHit=hitTarget;
 hitTarget=function(e,target,damage){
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
  collapse:{r:73,frame:12,reach:295,duration:1.02,damage:1.12}
 };
 function cast(e,target,angle,kind,shape){
  const a=angle,x=e.x,y=e.y,r=shape.r+(e.boss?17:0),damage=e.dmg*shape.damage;
  const displaced=kind==='sweep'?Math.min(51,dist(e,target)*.62):0;
  const common={x:x+Math.cos(a)*displaced,y:y+Math.sin(a)*displaced,r,a,kind,damage,frame:shape.frame,
   ttl:shape.duration,wind:shape.duration,source:e.id,length:shape.length??0};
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
 function tick(sc,dt){
  const e=sc.enc;if(!e.attacks)return;
  for(const p of e.attacks){
   const before=p.ttl;p.ttl-=dt;
   if(before<=0||p.ttl>0)continue;
   const from=enemies.find(o=>o.id===p.source&&!o.dead);
   if(!from){p.ttl=-1;continue}
   if(covers(p,P))hitTarget(from,P,p.damage);
   for(const target of [e.anchor,e.defense])if(target?.hp>0&&covers(p,target))hitTarget(from,target,p.damage*.63);
   sfx(p.kind==='ray'?'orb':'swing');
  }
  e.attacks=e.attacks.filter(p=>p.ttl>-.32);
 }
 function effects(sc){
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
  }
  for(const death of sc.aurelFoeDeaths||[]){
   const age=G.time-death.start;if(age>=death.frames/8)continue;
   F.sprite(death.atlas,Math.min(death.frames-1,Math.floor(age*8)),death.x,death.y,death.width);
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
  if(e.state==='move'){
   const kind=choose(e,e.type==='vaeltharion'?sets[currentPhase()]:spec[7]),shape=shapes[kind];
   const range=e.boss?shape.reach:kind==='ray'?250:kind==='lunge'?139:e.r+target.r+25;
   e.face=angle;
   if(distTo>range-10){
    if(e.hw&&!e.avoid)e.avoid=.4;
    const a=angle+(e.avoid>0?e.side*Math.PI*.43:0);
    e.avoid=Math.max(0,(e.avoid??0)-dt);
    step(e,Math.cos(a),Math.sin(a),e.spd,dt);
   }
   if(distTo<range&&e.cd<=0){
    const cue={...shape,duration:e.boss?shape.duration:Math.max(.43,shape.duration*.76)};
    e.t=e.windTotal=cue.duration;e.state='wind';e.action=kind;e.mi++;cast(e,target,angle,kind,cue);
   }
  }else if(e.state==='wind'&&e.t<=0){
   e.state='rec';e.t=e.boss?.77:.47;e.cd=e.boss?1.12:1.04;
   if(e.action==='lunge'){e.kx=Math.cos(e.face)*115;e.ky=Math.sin(e.face)*115}
  }else if(e.t<=0)e.state='move';
  e.x+=e.kx*dt;e.y+=e.ky*dt;e.kx*=Math.max(0,1-dt*9);e.ky*=Math.max(0,1-dt*9);
  collideRects(e,G.scene.walls);
 };
 const oldHurt=hurtEnemy;
 hurtEnemy=function(e,damage,angle,kb,quiet){
  if(e.type!=='vaeltharion'||e.dead||!active(G.scene))return oldHurt.apply(this,arguments);
  const sc=G.scene,phase=currentPhase();
  if(charged(e)){
   if(!quiet&&G.time>=(e.wardText??0)){e.wardText=G.time+.9;ftext(e.x,e.y-136,'Seal ward','#ffd890',17)}
   return false;
  }
  const threshold=phase<3?Math.floor(e.maxHp*(phase===1?.675:.34)):null;
  if(threshold!==null)e.healthFloor=threshold;
  try{
   const hit=oldHurt(e,damage,angle,kb,quiet);
   if(!e.dead&&threshold!==null&&e.hp-threshold<1)C.changePhase(sc,phase+1);
   return hit;
  }finally{delete e.healthFloor}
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
  if(!e.dead&&spec&&active(sc)){
   const name=atlas(e)+'_death';
   const frames=F.image(name)&&AUREL_ASSETS[name][2];
   if(frames)sc.aurelFoeDeaths=[...(sc.aurelFoeDeaths||[]).filter(d=>G.time-d.start<d.frames/8),
    {atlas:name,start:G.time,frames,width:spec[6],x:e.x,y:e.y}];
  }
  return oldKill.apply(this,arguments);
 };
 return {tick,effects};
})();

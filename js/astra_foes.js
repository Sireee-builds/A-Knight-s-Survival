/* Starfall Frontier opponents, sprite animation and the Warden’s changing ward. */
(()=>{
 const C=ASTRA_CAMPAIGN,{sprite,frame}=ASTRA_ART;
 const bestiary={
  lens_guardian:['Lens Guardian',97,18,89,17,24,62,.62,16],
  void_hound:['Void Hound',77,17,171,16,24,69,.36,32],
  astral_sentry:['Astral Sentry',103,19,114,17,28,58,.54,22],
  gate_zealot:['Gate Zealot',111,18,124,17,27,54,.48,26],
  clockwork_knight:['Clockwork Knight',142,21,88,19,32,62,.69,30],
  archive_phantom:['Archive Phantom',94,17,132,15,27,66,.45,23],
  rift_beast:['Rift Beast',143,21,119,21,35,82,.58,30],
  meteor_mite:['Meteor Mite',42,10,147,12,5,60,.40,14],
  crater_scorpion:['Crater Scorpion',89,16,116,19,19,76,.49,26],
  mirror_scribe:['Mirror Scribe',90,17,104,16,25,72,.69,19],
  dune_glass_viper:['Dune Glass Viper',94,17,130,16,24,76,.51,23],
  rift_binder:['Rift Binder',104,17,103,16,26,81,.73,18],
  prism_golem:['Prism Golem',152,19,78,21,32,83,.73,32],
  gravity_wisp:['Gravity Wisp',67,12,108,13,13,66,.72,19],
  constellation_spirit:['Constellation Spirit',82,14,106,14,18,70,.70,22],
  echo_thief:['Echo Thief',91,17,154,14,20,67,.44,25],
  crystal_matron:['Crystal Matron',289,23,80,24,64,105,.80,38],
  orvane_rift_touched:['Orvane Rift-Touched',252,23,111,20,66,98,.73,29],
  star_warden:['Star Warden',588,24,102,30,145,134,.72,52]
 };
 for(const [type,[name,hp,dmg,spd,r,gold]] of Object.entries(bestiary))
  EDEF[type]={name,hp,dmg,spd,r,gold,boss:type==='star_warden',moves:[]};
 EDEF.high_zealot_orvane={name:'High Zealot Orvane',hp:742,dmg:27,spd:105,r:28,gold:113,boss:true,moves:[]};
 EDEF.comet_lancer={name:'Comet Lancer',hp:94,dmg:17,spd:133,r:16,gold:17,moves:[]};
 EDEF.unwritten={name:'The Unwritten',hp:540,dmg:23,spd:96,r:32,gold:170,boss:true,moves:[]};
 const specials={
  gravity_wisp:{range:146,kind:'gravity',cooldown:2.7},
  constellation_spirit:{range:145,kind:'starlight',cooldown:2.5},
  mirror_scribe:{range:234,kind:'mirror_bolt',cooldown:1.8},
  rift_binder:{range:252,kind:'rift_volley',cooldown:2.15},
  orvane_rift_touched:{range:192,kind:'rift_volley',cooldown:2.1}
 };
 const fallback={
  meteor_mite:'void_hound',prism_golem:'lens_guardian',gravity_wisp:'archive_phantom',
  constellation_spirit:'archive_phantom',echo_thief:'astral_sentry',
  crystal_matron:'astral_sentry',orvane_rift_touched:'gate_zealot',
  crater_scorpion:'void_hound',mirror_scribe:'archive_phantom',dune_glass_viper:'void_hound',rift_binder:'archive_phantom'
 };
 const relicEcho={
  helm:'iron',locket:'wind',crown:'might',ember:'kindle',tooth:'blood',feather:'fleet',coin:'greed',
  lantern:'storm',thorn:'thorn',monocle:'keen',gauntlet:'reach',moon:'moon',boots:'cinder',skin:'stone',
  'dawn-aegis':'stone','aurel-memory':'iron'
 };
 const beforeTarget=enemyTarget;
 enemyTarget=function(e){
  const anchor=G.scene?.enc?.anchor;
  if(['rift_beast','orvane_rift_touched'].includes(e.type)&&anchor?.hp>0&&e.aggro<=0&&dist(e,P)>115)return anchor;
  return beforeTarget.apply(this,arguments);
 };
 const beforeHit=hitTarget;
 hitTarget=function(e,target,damage){
  if(target===G.scene?.enc?.anchor&&target){C.hitAnchor(target,damage);return}
  return beforeHit.apply(this,arguments);
 };
 function orb(e,angle,damage,col){
  const mirror=e.type==='mirror_scribe';
  const offset=mirror?12:0;
  projs.push({x:e.x+Math.cos(angle)*offset,y:e.y-(mirror?29:e.boss?19:13)+Math.sin(angle)*offset,
   vx:Math.cos(angle)*265,vy:Math.sin(angle)*265,r:7,dmg:damage,
   from:'e',life:2.6,kind:'orb',col,sourceType:e.type});
 }
 function spiritPartner(e){
  return enemies.find(o=>o!==e&&o.type===e.type&&!o.dead&&o.state!=='spawn'&&dist(o,e)<205&&LATE_ENEMY_REFRESH.visible(e,o));
 }
 const linkedSpirit=e=>enemies.find(o=>o.id===e.starLinkId&&!o.dead);
 function copyBlessing(e){
  if(e.copiedBlessing!==undefined)return;
  const relicId=SAVE.equipped?.findLast(id=>relicEcho[id]);
  const blessing=RUN?.list?.at(-1);
  e.copiedBlessing=blessing??relicEcho[relicId]??null;
  const copied=blessing?BL[blessing]:RELICS.BY[relicId];
  if(e.copiedBlessing==='greed')e.gold=Math.round(e.gold*1.35);
  if(copied)ftext(e.x,e.y-62,copied.name,copied.col,13);
 }
 function attack(e,target,d,angle,reach){
  if(e.moveKind==='gravity'){
   if(d<148&&target===P&&P.dodgeT<=0&&LATE_ENEMY_REFRESH.visible(e,P)){
    P.vx-=Math.cos(angle)*290;P.vy-=Math.sin(angle)*290;
    if(d<76)hitTarget(e,P,e.dmg);
   }
   ASTRA_ART.effect(G.scene,2,e.x,e.y+12,114,.46);sfx('orb');
  }else if(e.moveKind==='starlight'){
   const other=linkedSpirit(e);
   if(other&&!other.dead&&dist(other,e)<220&&LATE_ENEMY_REFRESH.visible(e,other)){
    const x=other.x-e.x,y=other.y-e.y,square=x*x+y*y||1;
    const t=clamp(((P.x-e.x)*x+(P.y-e.y)*y)/square,0,1);
    if(Math.hypot(P.x-e.x-t*x,P.y-e.y-t*y)<P.r+13)hitTarget(e,P,e.dmg);
   }else orb(e,e.face,e.dmg*.78,'#c4c9ff');
   sfx('orb');
  }else if(e.moveKind==='mirror_bolt'){
   orb(e,e.face,e.dmg,'#d7bfff');sfx('orb');
  }else if(e.moveKind==='volley'||e.moveKind==='rift_volley'){
   const offsets=e.boss?[-.28,-.14,0,.14,.28]:[-.23,0,.23];
   for(const offset of offsets){
    const a=e.face+offset;
    orb(e,a,e.dmg*.76,e.boss?'#9cd8e3':'#dd9cfa');
   }
   burst(e.x,e.y-17,'#afdde9',13,105,3,.36);sfx('orb');
   if(!e.boss&&target!==P&&d<reach+35)hitTarget(e,target,e.dmg);
  }else{
   const blessing=e.copiedBlessing;
   const extraReach=blessing==='reach'?15:0;
   const strikeReach=['crater_scorpion','dune_glass_viper'].includes(e.type)?8:31;
   if(d<reach+strikeReach+extraReach&&Math.abs(angDiff(e.face,angle))<1.09){
    const strength=blessing==='might'?1.2:blessing==='keen'&&e.mi%3===0?1.55:1;
    hitTarget(e,target,e.dmg*strength);
    if(blessing==='blood'||blessing==='wind')e.hp=Math.min(e.maxHp,e.hp+e.maxHp*.08);
   }
   if(blessing==='moon'||blessing==='kindle'||blessing==='cinder')orb(e,e.face,e.dmg*.68,BL[blessing].col);
   if(e.type==='void_hound'||e.type==='rift_beast'){
    e.kx+=Math.cos(e.face)*163;e.ky+=Math.sin(e.face)*163;
   }
   if(e.type==='crystal_matron')ASTRA_ART.effect(G.scene,3,e.x,e.y+15,100,.44);
   if(e.boss){
    const x=e.x+Math.cos(e.face)*43,y=e.y+Math.sin(e.face)*30;
    burst(x,y,'#c8afda',19,130,4,.35);sfx('slam');
   }
  }
 }
 const beforeFoe=updateEnemy;
 updateEnemy=function(e,dt){
  const data=bestiary[e.type];if(!data)return beforeFoe.apply(this,arguments);
  e.anim+=dt;e.t-=dt;e.flash-=dt;e.aggro-=dt;e.moving=false;
  if(e.burn>0){
   e.burn-=dt;e.burnT-=dt;
   if(e.burnT<=0){e.burnT=.45;hurtEnemy(e,2+P.st.dmg*.12*P.st.burn,0,0,true);if(e.dead)return}
  }
  const target=enemyTarget(e),dx=target.x-e.x,dy=target.y-e.y,d=Math.hypot(dx,dy)||1;
  const angle=Math.atan2(dy,dx),reach=e.r+(target.r||13)+data[8];
  const special=specials[e.type];
  if(e.type==='prism_golem'&&e.state==='move')LATE_ENEMY_REFRESH.reflect(e,dt,[-.24,.24],'#b3edff');
  if(e.type==='crystal_matron'&&e.state!=='spawn'&&G.scene.enc.matronCrystals?.some(c=>!c.broken)){
   e.hp=Math.min(e.maxHp,e.hp+e.maxHp*dt*.016);
  }
  if(e.state==='move'){
   e.face=angle;e.cd-=dt;
   const volley=e.boss&&e.mi%3===1;
   const range=volley?330:special?.range??reach;
   const clear=!special||LATE_ENEMY_REFRESH.visible(e,target);
   if(d>(volley?225:range-8)||!clear){
    if(e.hw){
     e.avoid=Math.max(e.avoid??0,.22);
     if(Math.random()<.05)e.side=-e.side;
    }
    const sidestep=e.avoid>0;
    const a=sidestep?angle+e.side*Math.PI*.5:angle;
    e.avoid=Math.max(0,(e.avoid??0)-dt);
    step(e,Math.cos(a),Math.sin(a),e.spd*(e.copiedBlessing==='fleet'?1.15:1),dt);
   }
   if(d<range&&clear&&e.cd<=0){
    if(e.type==='echo_thief')copyBlessing(e);
    if(e.type==='constellation_spirit')e.starLinkId=spiritPartner(e)?.id;
    e.moveKind=volley?'volley':special?.kind??'strike';e.mi++;e.state='wind';e.t=e.windTotal=data[7];
   }
  }else if(e.state==='wind'&&e.t<=0){
   attack(e,target,d,angle,reach);e.state='rec';e.t=e.boss ? .66 : .42;
   const fast=['quick','storm'].includes(e.copiedBlessing);
   e.cd=e.boss?1.04:special?.cooldown??(fast?.66:.81);
  }else if(e.state!=='wind'&&e.t<=0)e.state='move';
  e.x+=e.kx*dt;e.y+=e.ky*dt;
  e.kx*=Math.max(0,1-dt*9);e.ky*=Math.max(0,1-dt*9);
  collideRects(e,G.scene.walls);
 };
 const beforeHurt=hurtEnemy;
 hurtEnemy=function(e,damage,...rest){
  const blessing=e.copiedBlessing;
  if(blessing==='stone'||blessing==='iron')damage*=.86;
  const hit=beforeHurt.call(this,e,damage,...rest);
  if(hit&&blessing==='thorn'&&!rest[2]&&dist(P,e)<85)hurtPlayer(e.dmg*.34,e);
  return hit;
 };
 function foeEffects(){
  for(const e of enemies){
   if(e.dead||e.state!=='wind')continue;
   if(e.moveKind==='gravity'){
    ASTRA_ART.sprite('fx_astra',3,e.x,e.y+44,148,true);
   }else if(e.moveKind==='starlight'){
    const target=linkedSpirit(e);
    if(!target||!LATE_ENEMY_REFRESH.visible(e,target))continue;
    cx.save();cx.strokeStyle='#b8a7ef';cx.lineWidth=e.t<.19?4:2;
    cx.setLineDash(e.t<.19?[]:[6,7]);
    cx.beginPath();cx.moveTo(e.x,e.y-4);cx.lineTo(target.x,target.y-4);cx.stroke();cx.restore();
   }
  }
 }
 C.foeEffects=foeEffects;
 const beforeDraw=drawEnemy;
 drawEnemy=function(e){
  const data=bestiary[e.type];
  if(!data||e.dead)return beforeDraw.apply(this,arguments);
  const stem=e.boss?'boss_star_warden':fallback[e.type]??e.type;
  const action=e.state==='wind'||e.state==='rec',dir=heroDir(e.face);
  const progress=1-clamp(e.t/(e.windTotal||1),0,1);
  let atlas=stem+'_walk',index=dir*3+(e.moving?[1,0,2,0][Math.floor(e.anim*8)%4]:0);
  if(action){
   if(e.boss){
    atlas=stem+(e.moveKind==='volley'?'_skill':'_attack');
    index=(dir===3?4:0)+(e.state==='rec'?3:Math.min(2,Math.floor(progress*3)));
   }else{
    atlas=stem+'_actions';index=e.state==='rec'?2:progress>.53?1:0;
   }
  }
  cx.save();
  if(e.state==='spawn')cx.globalAlpha=1-clamp(e.t/(e.windTotal||1),0,1)*.55;
  if(e.type==='archive_phantom')cx.globalAlpha*=.86;
  if(e.flash>0)cx.filter='brightness(1.4)';
  const shown=sprite(atlas,index,Math.round(e.x),Math.round(e.y),data[6],true);
  cx.restore();
  if(!shown)return beforeDraw.apply(this,arguments);
  if(e.boss&&!C.damageAllowed(e))sprite('fx_astra',frame(5)%4,e.x,e.y-55,100,true);
  if(!e.boss&&(e.flash>0||e.hp<e.maxHp)){
   cx.fillStyle='#201626';cx.fillRect(e.x-14,e.y-data[6]-.5,28,4);
   cx.fillStyle='#cf846f';cx.fillRect(e.x-13,e.y-data[6]+.5,Math.max(0,26*e.hp/e.maxHp),2);
  }
 };
 const beforeKill=killEnemy;
 killEnemy=function(e,silent){
  const data=bestiary[e.type],sc=G.scene;
  if(!e.dead&&data&&!fallback[e.type]&&sc?.type==='astra'){
   const atlas=e.boss?'boss_star_warden_death':e.type+'_death';
   const length=ASTRA_ASSETS[atlas][2],start=G.time,until=start+length/8;
   const prop={y:e.y,draw(){
    if(G.time<until)sprite(atlas,Math.min(length-1,Math.floor((G.time-start)*8)),e.x,e.y,data[6],true);
   }};
   sc.props.push(prop);(sc.astraDeaths??=[]).push({prop,until});
  }
  if(!e.dead&&!silent&&e.type==='meteor_mite'&&!e.miteFragment){
   for(const side of [-1,1]){
    const angle=e.face+side*Math.PI*.5,x=e.x+Math.cos(angle)*23,y=e.y+Math.sin(angle)*23;
    const fragment=spawnEnemy(e.type,x,y);
    Object.assign(fragment,{miteFragment:true,enemyRefreshScale:.65,r:8,gold:1,dmg:fragment.dmg*.65,
     hp:fragment.hp*.38,maxHp:fragment.maxHp*.38,t:.36,windTotal:.36});
    collideRects(fragment,sc.walls);
   }
   burst(e.x,e.y-6,'#efa269',10,96,3,.39);
  }
  return beforeKill.apply(this,arguments);
 };
})();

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
  star_warden:['Star Warden',588,24,102,30,145,134,.72,52]
 };
 for(const [type,[name,hp,dmg,spd,r,gold]] of Object.entries(bestiary))
  EDEF[type]={name,hp,dmg,spd,r,gold,boss:type==='star_warden',moves:[]};
 const beforeTarget=enemyTarget;
 enemyTarget=function(e){
  const anchor=G.scene?.enc?.anchor;
  if(e.type==='rift_beast'&&anchor?.hp>0&&e.aggro<=0&&dist(e,P)>115)return anchor;
  return beforeTarget.apply(this,arguments);
 };
 const beforeHit=hitTarget;
 hitTarget=function(e,target,damage){
  if(target===G.scene?.enc?.anchor&&target){C.hitAnchor(target,damage);return}
  return beforeHit.apply(this,arguments);
 };
 function attack(e,target,d,angle,reach){
  if(e.moveKind==='volley'){
   for(const offset of [-.28,-.14,0,.14,.28]){
    const a=e.face+offset;
    projs.push({x:e.x,y:e.y-19,vx:Math.cos(a)*265,vy:Math.sin(a)*265,r:7,dmg:e.dmg*.76,
     from:'e',life:2.6,kind:'orb',col:'#9cd8e3',sourceType:e.type});
   }
   burst(e.x,e.y-17,'#afdde9',13,105,3,.36);sfx('orb');
  }else{
   if(d<reach+31&&Math.abs(angDiff(e.face,angle))<1.09)hitTarget(e,target,e.dmg);
   if(e.type==='void_hound'||e.type==='rift_beast'){
    e.kx+=Math.cos(e.face)*163;e.ky+=Math.sin(e.face)*163;
   }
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
  if(e.state==='move'){
   e.face=angle;e.cd-=dt;
   const volley=e.boss&&e.mi%3===1;
   if(d>(volley?225:reach-8)){
    if(e.hw){
     e.avoid=Math.max(e.avoid??0,.22);
     if(Math.random()<.05)e.side=-e.side;
    }
    const sidestep=e.avoid>0;
    const a=sidestep?angle+e.side*Math.PI*.5:angle;
    e.avoid=Math.max(0,(e.avoid??0)-dt);
    step(e,Math.cos(a),Math.sin(a),e.spd,dt);
   }
   if(d<(volley?330:reach)&&e.cd<=0){
    e.moveKind=volley?'volley':'strike';e.mi++;e.state='wind';e.t=e.windTotal=data[7];
   }
  }else if(e.state==='wind'&&e.t<=0){
   attack(e,target,d,angle,reach);e.state='rec';e.t=e.boss ? .66 : .42;e.cd=e.boss?1.04:.81;
  }else if(e.state!=='wind'&&e.t<=0)e.state='move';
  e.x+=e.kx*dt;e.y+=e.ky*dt;
  e.kx*=Math.max(0,1-dt*9);e.ky*=Math.max(0,1-dt*9);
  collideRects(e,G.scene.walls);
 };
 const beforeDamage=hurtEnemy;
 hurtEnemy=function(e,damage,angle,kb,quiet){
  if(e.type!=='star_warden'||e.dead)return beforeDamage.apply(this,arguments);
  if(!C.damageAllowed(e)){
   if(!quiet&&G.time>=(e.wardText??0)){
    e.wardText=G.time+1.1;ftext(e.x,e.y-125,'Ward intact','#a9dae4',15);
   }
   return false;
  }
  const phase=e.astraWard??0;
  if(phase<2)e.healthFloor=e.maxHp*(phase===0 ? .687 : .347);
  try{
   const r=beforeDamage(e,damage,angle,kb,quiet);
   if(!e.dead)C.resetLensWard(e);
   return r;
  }finally{delete e.healthFloor}
 };
 const beforeDraw=drawEnemy;
 drawEnemy=function(e){
  const data=bestiary[e.type];
  if(!data||e.dead)return beforeDraw.apply(this,arguments);
  const stem=e.boss?'boss_star_warden':e.type;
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
 killEnemy=function(e){
  const data=bestiary[e.type],sc=G.scene;
  if(!e.dead&&data&&sc?.type==='astra'){
   const atlas=e.boss?'boss_star_warden_death':e.type+'_death';
   const length=ASTRA_ASSETS[atlas][2],start=G.time,until=start+length/8;
   const prop={y:e.y,draw(){
    if(G.time<until)sprite(atlas,Math.min(length-1,Math.floor((G.time-start)*8)),e.x,e.y,data[6],true);
   }};
   sc.props.push(prop);(sc.astraDeaths??=[]).push({prop,until});
  }
  return beforeKill.apply(this,arguments);
 };
})();

/* Pilgrim bosses use their own wind-up poses and attack sounds. The ground
   stays clear during a wind-up; collision is resolved on the active frames. */
(()=>{
 const moves={
  sweep:{wind:.67,active:.17,reach:92,arc:1.14,sound:'swing'},
  slam:{wind:.88,active:.19,reach:110,sound:'slam'},
  ring:{wind:.8,active:.16,sound:'orb'},
  volley:{wind:.64,active:.18,sound:'orb'},
  charge:{wind:.75,active:.46,sound:'dash'}
 };
 function projectile(e,angle,speed){
  const col=G.scene.map.color;
  projs.push({x:e.x+Math.cos(angle)*24,y:e.y-17+Math.sin(angle)*24,
   vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,r:7,dmg:e.dmg*.73,life:3.2,from:'e',kind:'orb',col});
 }
 function strike(e,d,ang){
  const move=moves[e.move];
  sfx(move.sound);
  if(e.move==='ring'){
   const gap=Math.round(e.ca*12/TAU);
   for(let i=0;i<12;i++)if(((i-gap+12)%12+12)%12!==0)projectile(e,i*TAU/12,210);
  }else if(e.move==='volley'){
   for(const offset of [-.43,-.21,0,.21,.43])projectile(e,e.ca+offset,284);
  }else if(e.move!=='charge'){
   if(d<move.reach+P.r&&(!move.arc||Math.abs(angDiff(e.ca,ang))<move.arc)){
    hitTarget(e,P,e.dmg*(e.move==='slam'?1.2:1));
   }
   if(e.move==='slam'){
    shake(6);burst(e.x,e.y,G.scene.map.color,18,150,4,.46);
   }
  }
 }
 function updatePilgrim(e,d,ang,dt){
  const sc=G.scene,map=sc.map,phase=e.hp<e.maxHp*.48;
  if(e.pilgrimage===9&&!e.exposed){
   const [x,y]=map.event;
   if(Math.hypot(e.x-(x+.5)*PILGRIMAGE_ART.CELL,e.y-(y+.5)*PILGRIMAGE_ART.CELL)<53){
    e.exposed=true;e.state='pRecover';e.t=.95;sfx('slam');
    banner('The core is exposed','Strike the Colossus while it recovers.',2);
   }
  }
  if(e.pilgrimage===10&&phase&&!e.sealedOnce){
   e.sealedOnce=e.shield=true;
   banner('Avarok binds his shield','Break the rune seal on the west side of the chamber.',2.5);
   sfx('bless');
  }
  const speed=phase?1.2:1;
  if(e.state==='move'){
   e.face=ang;e.cd-=dt*speed;
   if(d>e.r+30)step(e,Math.cos(ang),Math.sin(ang),e.spd*speed,dt);
   if(e.cd<=0&&d<310){
    const pattern=map.boss[7];
    const move=pattern[e.mi%pattern.length];
    e.move=d>148&&moves[move].reach?pattern.find(k=>!moves[k].reach)||move:move;
    if(!moves[e.move].reach||d<moves[e.move].reach+42){
     e.mi++;e.state='pWind';e.ca=ang;
     e.t=e.windTotal=moves[e.move].wind/speed;
     sfx(e.move==='slam'?'wave':'blip');
    }
   }
  }else if(e.state==='pWind'){
   e.t-=dt;e.face=e.ca;
   if(e.t<=0){e.state='pStrike';e.t=moves[e.move].active;e.pHit=false;strike(e,d,ang)}
  }else if(e.state==='pStrike'){
   e.t-=dt;
   if(e.move==='charge'){
    step(e,Math.cos(e.ca),Math.sin(e.ca),420,dt);
    if(!e.pHit&&Math.hypot(P.x-e.x,P.y-e.y)<e.r+P.r+9){
     e.pHit=true;hitTarget(e,P,e.dmg*1.2);
    }
   }
   if(e.t<=0){e.state='pRecover';e.t=.65/speed}
  }else{
   e.t-=dt;if(e.t<=0){e.state='move';e.cd=phase?.65:1.05}
  }
  collideRects(e,sc.walls);
  e.y=Math.min(e.y,sc.pilgrimGate.wall.y-e.r-5);
 }
 const updateBase=updateBoss;updateBoss=function(e,target,d,ang,dt){
  if(!e.pilgrimage)return updateBase.apply(this,arguments);
  return updatePilgrim(e,d,ang,dt);
 };
 const harm=hurtEnemy;hurtEnemy=function(e,dmg,...args){
  if(e?.pilgrimage&&!e.dead){
   if(e.shield||e.pilgrimage===9&&!e.exposed){
    if(!e.armorAt||G.time>=e.armorAt){
     e.armorAt=G.time+.85;ftext(e.x,e.y-e.r-35,'Guarded',G.scene.map.color,15);sfx('blip');
    }
    return false;
   }
   // Avarok must cross the seal phase even when a high-level knight lands a large hit.
   if(e.pilgrimage===10&&!e.sealedOnce){
    const cap=Math.max(1,Math.ceil(e.hp-e.maxHp*.44)/2);
    dmg=Math.min(dmg,cap);
   }
  }
  return harm.call(this,e,dmg,...args);
 };
 const draw=drawEnemy;drawEnemy=function(e){
  return e.pilgrimage?PILGRIMAGE_ART.boss(e):draw.apply(this,arguments);
 };
 const kill=killEnemy;killEnemy=function(e,silent){
  const alive=e&&!e.dead,r=kill.apply(this,arguments),sc=G.scene;
  if(alive&&e.dead&&e.pilgrimage&&!silent&&sc?.map?.n===e.pilgrimage){
   SAVE.pilgrimage[e.pilgrimage].defeated=true;
   sc.enc={};projs=[];PILGRIMAGE_ART.fallen(sc,e.x,e.y);
   for(const p of picks)p.mag=true;
   banner(`${e.name} falls`,sc.map.claim,3);
   save();
  }
  return r;
 };
})();

/* The Mutated Wolf Alpha (Thornwood, Wolf Hollow).
   - Every Wolf Alpha you defeat is counted (SAVE.tw.alphaKills). After 10, the next Alpha refuses to die: at 0 health
     it howls, its fur splits and smoulders, and it rises again as the Mutated Wolf Alpha, a boss with three times
     the health, harder bites, a double lunge and a howl that scorches anyone close and calls more wolves.
   - Beating it earns the Pack Breaker trophy (thornwood.js now asks for SAVE.tw.malpha) and a purse of crowns.
     It can be fought again on later forays, once you have beaten 10 more Alphas.
   - Art: assets/updates/mutated_wolf_alpha_*.webp, packed by tools/pack_mutated_wolf_alpha.py (384 px cells:
     walk 3x4 facing down/left/right/up; attack 6, skill 4 and death 4 frames, all facing right, mirrored for the left).
   Loaded after thornwood.js and before chapter_scaling.js. */
const MUTATED_ALPHA=(()=>{
 const NEED=10,DRAW=124;   // Alpha kills before the change; the drawn width of one 384 px cell, in world units
 for(const[n,cols,rows]of[['walk',3,4],['attack',6,1],['skill',4,1],['death',4,1]])
  UPDATE_ART.register('malpha_'+n,[384,384],[cols,rows],'assets/updates/mutated_wolf_alpha_'+n+'.webp');
 const tw=()=>SAVE.tw||(SAVE.tw={});
 const kills=()=>tw().alphaKills||0;
 // older saves that already beat the Alpha count that once
 const fix=()=>{const t=tw();if(t.alpha&&!t.alphaKills)t.alphaKills=1};
 const ready=e=>e&&e.type==='alpha'&&!e.mutated&&RUN&&RUN.wild&&kills()-(tw().alphaSpent||0)>=NEED;

 /* ---------- the change: at 0 health the Alpha rises again ---------- */
 function transform(e){e.hp=1;e.state='transform';e.t=1.9;e.kx=e.ky=0;e.mutating=true;
  banner('The Alpha will not fall','Its fur splits and smoulders. Something worse is rising.',2.6);shake(8);sfx('wave');
  burst(e.x,e.y-24,'#ff8a3a',30,260,4,0.8)}
 function finish(e){e.mutating=false;e.mutated=true;e.boss=true;e.name='Mutated Wolf Alpha';e.r=22;
  e.maxHp*=3;e.hp=e.maxHp;e.dmg*=1.4;e.spd*=1.15;e.state='move';e.howl=4;e.cd=1;
  const t=tw();t.alphaSpent=(t.alphaSpent||0)+NEED;save();
  UPDATE_ART.effect('tw_howl',e.x,e.y-30,.9,220);burst(e.x,e.y-30,'#ff6a2a',40,320,5,1);shake(12)}
 const he=hurtEnemy;
 hurtEnemy=function(e,dmg,ang,kb,quiet){
  if(e&&e.mutating)return false;                                  // untouchable while it changes
  if(!ready(e))return he.apply(this,arguments);
  e.hp+=1e7;const r=he.apply(this,arguments);e.hp-=1e7;            // let the blow land without killing it
  if(e.hp<=0&&!e.dead)transform(e);return r};

 /* ---------- how it fights: the Alpha's moves, faster and with a few more of its own ---------- */
 // the Thornwood runs the Alpha's own moves (its update step); this adds the change and the mutated extras around it
 const ue=updateEnemy;
 updateEnemy=function(e,dt){
  if(e.state==='transform'){e.anim+=dt;e.flash-=dt;e.t-=dt;if(P)e.face=Math.atan2(P.y-e.y,P.x-e.x);
   if(Math.random()<.5)part(e.x+rnd(-20,20),e.y-rnd(10,50),{vy:-rnd(40,90),col:'#ff7a2a',size:3,life:.6});if(e.t<=0)finish(e);return}
  if(!e.mutated)return ue.apply(this,arguments);
  const was=e.state;const r=ue.apply(this,arguments);if(e.dead||!P)return r;
  const d=Math.hypot(P.x-e.x,P.y-e.y);
  // a second lunge straight after the first
  if(was==='lunge'&&e.state==='rec'){if(!e.twice){e.twice=true;e.state='wind';e.t=0.22;e.ca=Math.atan2(P.y-e.y,P.x-e.x)}else e.twice=false}
  // its howl scorches the ground around it and calls one more wolf
  if(was==='howl'&&e.state==='move'){e.howl=6.5;
   for(let i=0;i<14;i++){const a=TAU*i/14;part(e.x+Math.cos(a)*30,e.y-10+Math.sin(a)*20,{vx:Math.cos(a)*260,vy:Math.sin(a)*190,col:'#ff7a2a',size:4,life:.5})}
   if(d<130)hitTarget(e,P,e.dmg*0.8);
   if(enemies.filter(o=>!o.dead&&o.type==='wolf').length<6){const p=TW.spotNear(e.x,e.y,140);const w=spawnEnemy('wolf',p.x,p.y);w.enc=e.enc}}
  return r};

 /* ---------- drawing ---------- */
 const de=drawEnemy;
 drawEnemy=function(e){
  if(!(e.mutated||e.mutating)||!UPDATE_ART.has('malpha_walk'))return de.apply(this,arguments);
  const fl=e.flash>0,dir=heroDir(e.face),left=Math.cos(e.face)<0,x=e.x,y=e.y+6;
  cx.save();shadow(x,y-4,40,11,.45);
  cx.globalCompositeOperation='lighter';glow(x,y-34,e.mutating?90:58,'#ff5a1a',e.mutating?.35+.15*Math.sin(G.time*20):.16+.05*Math.sin(G.time*4));cx.globalCompositeOperation='source-over';
  const st=e.state;
  if(st==='transform'){const f=Math.min(3,Math.floor((1-e.t/1.9)*4));UPDATE_ART.draw('malpha_skill',[0,1,2,2][f],0,x,y,DRAW,cx,left,false,fl)}
  else if(st==='howl')UPDATE_ART.draw('malpha_skill',Math.min(2,Math.floor((1-e.t/.8)*3)),0,x,y,DRAW,cx,left,false,fl);
  else if(st==='wind')UPDATE_ART.draw('malpha_attack',e.t>.2?0:1,0,x,y,DRAW,cx,left,false,fl);
  else if(st==='lunge')UPDATE_ART.draw('malpha_attack',2+Math.min(3,Math.floor((1-e.t/.28)*4)),0,x,y,DRAW,cx,left,false,fl);
  else if(st==='rec'&&fl)UPDATE_ART.draw('malpha_death',0,0,x,y,DRAW,cx,left,false,fl);    // flinch
  else UPDATE_ART.draw('malpha_walk',e.moving||st==='rec'?Math.floor(e.anim*7)%3:1,dir,x,y,DRAW,cx,false,false,fl);
  cx.restore()};

 /* ---------- its fall, the trophy and the count ---------- */
 const ke=killEnemy;
 killEnemy=function(e,silent){const was=e&&e.dead;if(e&&e.type==='alpha')fix();const r=ke.apply(this,arguments);
  if(!was&&e&&!silent&&RUN&&RUN.wild&&e.type==='alpha'){const t=tw();
   if(e.mutated){t.malpha=(t.malpha||0)+1;save();if(typeof HOME!=='undefined')HOME.unlock('alpha');
    RUN.gold=(RUN.gold||0)+150;ftext(e.x,e.y-70,'+150 crowns','#ffd060',18);
    // the body stays down for a moment, playing its fall
    const at=G.time,sc=G.scene,left=Math.cos(e.face)<0,prop={y:e.y,draw:()=>{const k=G.time-at;if(k>3.2){sc.props=sc.props.filter(p=>p!==prop);return}
     cx.save();cx.globalAlpha=k>2.4?Math.max(0,1-(k-2.4)/.8):1;UPDATE_ART.draw('malpha_death',Math.min(3,Math.floor(k*4)),0,e.x,e.y+6,DRAW,cx,left);cx.restore()}};
    if(UPDATE_ART.has('malpha_death'))sc.props.push(prop)}
   else{t.alphaKills=(t.alphaKills||0)+1;save();const left=NEED-(t.alphaKills-(t.alphaSpent||0));
    if(left===0)setTimeout(()=>banner('The pack remembers','Ten Alphas have fallen. The next one will not go quietly.',3.2),1200);
    else if(left>0&&left<=3)ftext(e.x,e.y-60,`${left} more and the pack changes`,'#ffb070',14)}}
  return r};

 fix();
 return{NEED,kills,ready};
})();

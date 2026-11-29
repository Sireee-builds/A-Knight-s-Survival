/* The Endless Halls: survive wave after wave in one hall of the Spire, as long as you can.
   - Opened from Captain Hale once you have been on one expedition.
   - Each wave is larger and tougher; new foes join as the waves climb; every 5th wave brings a boss.
   - A blessing at the start, every 3rd wave, and after each boss wave (with a heal).
   - Crowns every wave and shards every 5 waves; your best wave is kept in SAVE.endless.
   - The hall's look moves through the three acts every 5 waves.
   An endless run is not checkpointed mid-run (session_save.js only knows the regular scene types). */
const ENDLESS=(()=>{
 const E=()=>SAVE.endless??={best:0,bestKills:0,runs:0};
 const unlocked=()=>(SAVE.runs||0)>=1;
 const W=1040,H=820;
 const BOSSES=['warden','hexmother','king','treant','alpha'];   // treant and alpha come as elites (they are not flagged as bosses)
 const WILD=['wolf','cutthroat','bowman','crawler','hbandit'];
 // which foes can appear, growing with the wave
 function pool(n){const p1=ACTS[1].pool,p2=ACTS[2].pool,p3=ACTS[3].pool;
  if(n<4)return p1;if(n<8)return p1.concat(p2);if(n<12)return p2.concat(p3,['wolf','cutthroat','bowman']);return p1.concat(p2,p3,WILD)}
 // foes get tougher each wave, on top of the curse and the hero's level (LEVEL_FOE in game.js)
 const baseDiff=diff;diff=function(){if(!RUN?.endless)return baseDiff.apply(this,arguments);
  const n=Math.max(1,RUN.endlessWave||1),c=SAVE.curse||0,level=SAVE.level||1;
  return{hp:(1+0.11*(n-1))*(1+c*0.3)*levelFoeScale('hp',level),dmg:(1+0.045*(n-1))*(1+c*0.15)*levelFoeScale('dmg',level)}};

 /* ---------- the hall ---------- */
 function buildHall(){const sc=baseCombatScene(W,H,'endless');sc.endless={wave:0,phase:'start',t:1,queue:[],spawnT:0};
  sc.label='The Endless Halls';
  sc.walls.push({x:-60,y:-60,w:W+120,h:120},{x:-60,y:H-40,w:W+120,h:100},{x:-60,y:0,w:100,h:H},{x:W-40,y:0,w:100,h:H});
  for(const[x,y]of[[300,300],[694,300],[300,540],[694,540]]){const p={x,y,w:46,h:24};sc.walls.push(p);sc.props.push({y:p.y+p.h,draw:()=>pillar(p,sc.act)})}
  sc.torches=[[150,40],[W/2-110,40],[W/2+110,40],[W-150,40]];
  sc.bg=renderDungeonBg(W,H,sc.act,true);return sc}
 function setTier(sc,n){const act=1+Math.floor((n-1)/5)%3;if(RUN.act===act&&sc.bgAct===act)return;RUN.act=act;sc.act=ACTS[act];sc.bgAct=act;sc.bg=renderDungeonBg(W,H,sc.act,true)}

 /* ---------- waves ---------- */
 function startWave(sc){const e=sc.endless,n=++e.wave;RUN.endlessWave=n;setTier(sc,n);sc.label=`The Endless Halls, wave ${n}`;
  const count=Math.min(42,6+n*2+(SAVE.curse||0)),p=pool(n),eliteChance=Math.min(.25,.015*n);e.queue=[];
  for(let i=0;i<count;i++)e.queue.push({type:choice(p),elite:Math.random()<eliteChance});
  if(n>=4&&n%4===0)e.queue.push({type:choice(['brute','hbandit','shieldbearer']),elite:true});
  const boss=n%5===0;
  if(boss){const b=BOSSES[(n/5-1)%BOSSES.length],q={type:b,elite:!EDEF[b]?.boss};e.queue.splice(Math.floor(count/3),0,q);
   if(n>=20)e.queue.push({type:'brute',elite:true},{type:'hbandit',elite:true});
   if(n>=30)e.queue.push({type:BOSSES[(n/5)%BOSSES.length],elite:!EDEF[BOSSES[(n/5)%BOSSES.length]]?.boss})}
  e.phase='fight';e.spawnT=.4;e.first=true;
  const best=E().best;banner(boss?`Wave ${n}: a boss comes`:`Wave ${n}`,best&&n===best+1?'Beyond your best':best?`Best: wave ${best}`:'Survive as long as you can',2);sfx(boss?'boss':'wave')}
 function waveCleared(sc){const e=sc.endless,n=e.wave;RUN.endlessCleared=n;
  const g=Math.round((8*n)*(P.st.goldMult||1));RUN.gold+=g;let sh=0;if(n%5===0){sh=n%10===0?2:1;RUN.shards+=sh}
  for(const p of picks)p.mag=true;if(P.st.roomHeal)healP(P.maxHp*P.st.roomHeal);
  if(n>E().best){E().best=n;E().bestKills=Math.max(E().bestKills,RUN.kills);save()}
  sfx('win');banner(`Wave ${n} cleared`,`+${g} crowns${sh?`, +${sh} iron shard${sh>1?'s':''}`:''}`,1.6);
  const next=()=>{e.phase='break';e.t=3};
  if(n%5===0){healP(P.maxHp*.3);e.phase='pick';setTimeout(()=>{if(G.scene===sc&&RUN)offerBlessing(`Wave ${n} held`,'The boss falls. Choose a blessing.',next)},900)}
  else if(n%3===0){e.phase='pick';setTimeout(()=>{if(G.scene===sc&&RUN)offerBlessing(`Wave ${n} held`,'Choose a blessing.',next)},900)}
  else next()}
 function tick(sc,dt){const e=sc.endless;if(P.dead)return;
  if(e.phase==='start'){e.t-=dt;if(e.t<=0){e.phase='pick';offerBlessing('The Endless Halls','Choose a blessing to begin.',()=>{e.phase='break';e.t=1.5})}return}
  if(e.phase==='break'){e.t-=dt;if(e.t<=0)startWave(sc);return}
  if(e.phase!=='fight')return;
  const alive=enemies.filter(x=>!x.dead).length,cap=Math.min(10,4+Math.floor(e.wave/3));e.spawnT-=dt;
  if(e.queue.length&&e.spawnT<=0&&alive<cap){const batch=e.first?Math.min(e.queue.length,3):Math.min(e.queue.length,2);e.first=false;
   for(let i=0;i<batch;i++){const q=e.queue.shift(),p=spawnPos();spawnEnemy(q.type,p.x,p.y,q)}e.spawnT=Math.max(.35,1-e.wave*.03)}
  if(!e.queue.length&&alive===0)waveCleared(sc)}

 // Endless waves bring many more elites than a Spire run, so most of their iron-shard drops become crowns instead
 // (bosses still drop shards). Otherwise a long run would buy every forge tier at once.
 const kill=killEnemy;killEnemy=function(e,silent){const before=picks.length,r=kill.apply(this,arguments);
  if(RUN?.endless&&e&&!e.boss)for(let i=before;i<picks.length;i++){const p=picks[i];if(p.type==='shard'&&Math.random()<.8){p.type='gold';p.v=12}}
  return r};

 /* ---------- setting out and coming home ---------- */
 function start(){if(RUN)return;transition(()=>{
  RUN={act:1,room:0,gold:0,shards:0,kills:0,bc:{},list:[],whet:SAVE.whet,stew:SAVE.stew,t:0,endless:true,endlessWave:0,endlessCleared:0,bestAtStart:E().best};
  SAVE.whet=false;SAVE.stew=false;E().runs++;save();
  newPlayer(0,0);computeStats();P.hp=P.maxHp;
  const sc=buildHall();G.scene=sc;clearWorld();P.x=W/2;P.y=H-120;P.face=-Math.PI/2;G.cam.x=P.x;G.cam.y=P.y;
  banner('The Endless Halls',E().best?`Your best: wave ${E().best}`:'How long can you last?',2.4);sfx('door')})}
 const upd=update;update=function(dt){const r=upd.apply(this,arguments);const sc=G.scene;if(G.started&&sc?.endless&&RUN?.endless&&!G.modal)tick(sc,dt);return r};
 const end=endRun;endRun=function(victory,why){if(!RUN?.endless)return end.apply(this,arguments);
  const r=RUN,cleared=r.endlessCleared||0,bestAct=SAVE.bestAct;
  const newBest=cleared>(r.bestAtStart||0);
  const out=end.call(this,false,why);SAVE.bestAct=bestAct;save();   // the hall's act art is not real progress through the Spire
  $('sumTitle').textContent=newBest?'A new record':/retreated/.test(why||'')?'Retreat':'The halls claim you';
  $('sumWhy').textContent=newBest?`You held the Endless Halls for ${cleared} wave${cleared===1?'':'s'}, further than ever before.`:`You held the Endless Halls for ${cleared} wave${cleared===1?'':'s'}. Your best is wave ${E().best}.`;
  const mins=Math.floor(r.t/60),secs=Math.floor(r.t%60);
  const rows=[['Waves cleared',cleared],['Best wave',E().best+(newBest?'  (new!)':'')],['Foes slain',r.kills],['Crowns carried home',r.gold],['Iron shards',r.shards],['Blessings taken',r.list.length],['Time',`${mins}:${String(secs).padStart(2,'0')}`]];
  $('sumTable').innerHTML='';for(const[k,v]of rows){const tr=document.createElement('tr');tr.innerHTML='<td></td><td></td>';tr.children[0].textContent=k;tr.children[1].textContent=v;$('sumTable').appendChild(tr)}
  return out};

 /* ---------- the wave counter at the top of the screen ---------- */
 const renderWorld=render;render=function(){const r=renderWorld.apply(this,arguments);const sc=G.scene;if(!sc?.endless||!RUN?.endless)return r;
  const e=sc.endless,w=210,h=38,x=innerWidth/2-w/2,y=8;mainCx.save();mainCx.setTransform(DPR,0,0,DPR,0,0);
  if(typeof GAME_UI==='undefined'||!GAME_UI.plate(mainCx,x,y,w,h)){mainCx.fillStyle='#1c141ce0';mainCx.fillRect(x,y,w,h);mainCx.strokeStyle='#b58a48';mainCx.strokeRect(x+.5,y+.5,w-1,h-1)}
  const left=e.phase==='fight'?e.queue.length+enemies.filter(q=>!q.dead).length:0;
  mainCx.textAlign='center';mainCx.textBaseline='middle';mainCx.fillStyle='#f0c278';mainCx.font='700 16px "Alegreya Sans", sans-serif';
  mainCx.fillText(e.wave?`Wave ${e.wave}${left?`  ·  ${left} left`:''}`:'The Endless Halls',x+w/2,y+15);
  mainCx.fillStyle='#bba88c';mainCx.font='600 11px "Alegreya Sans", sans-serif';mainCx.fillText(`Best: wave ${E().best||'none yet'}`,x+w/2,y+29);
  mainCx.restore();return r};

 /* ---------- Captain Hale opens the way ---------- */
 const open=()=>{if(!unlocked()){dialog('Captain Hale','Go down the Spire properly once first. I won’t send a knight into the Endless Halls who hasn’t seen a single hall.',[{label:'Fair enough.'}],'Captain of the North Gate');return}
  dialog('Captain Hale',`Beneath the first hall there’s a chamber the curse keeps refilling. The old guard called it the Endless Halls. Nobody clears it. You just last.${E().best?` Your best so far: wave ${E().best}.`:''}\n\nBlessings at the start and every third wave. Something big every fifth. Leave whenever you like; you keep what you carry.`,[
   {label:'Take me to the Endless Halls.',fn:start},{label:'Not today.'}],'Captain of the North Gate')};
 if(NPCX?.trade?.hale)NPCX.trade.hale.splice(1,0,{label:'The Endless Halls',fn:open});
 if(NPC_KB.hale)NPC_KB.hale.facts.unshift({keys:['endless','halls','waves','record'],text:()=>E().best?`Wave ${E().best}, your best in the Endless Halls. The old guard’s record was wave 20. Nobody living has seen it.`:'The Endless Halls lie beneath the first hall. The curse refills them faster than anyone can clear them. Ask me when you’re ready.'});
 return{start,open,unlocked,record:E};
})();

/* Divine Archery uses the original moving target and bow art, with local mastery. */
const AUREL_ARCHERY=(()=>{
 const F=AUREL_ART,W=960,H=490,arrows=12;
 const ranks=['Apprentice','Wind Archer','Sky Ranger','Sun Guard','Divine Archer'];
 const need=[70,85,98,106,114],overlay=document.createElement('div');
 overlay.id='aurelArchery';overlay.className='overlay';overlay.hidden=true;
 overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','archeryTitle');
 overlay.innerHTML='<section class="box plaque aurel-archery-panel"><header class="archery-header">'+
  '<div class="archery-heading"><h2 id="archeryTitle">Divine Archery</h2><p id="archeryRank"></p></div>'+
  '<div class="archery-tallies" aria-hidden="true"><span><small>Score</small><b id="archeryPoints"></b></span>'+
  '<span><small>Arrows</small><b id="archeryArrows"></b></span></div>'+
  '<button type="button" id="archeryClose" class="ghost">Leave</button></header>'+
  '<p id="archeryScore" role="status" class="archery-sr"></p>'+
  '<div class="archery-field"><canvas id="archeryRange" width="960" height="490" aria-label="Archery range. Aim with the pointer or arrow keys and shoot with Space."></canvas></div>'+
  '<footer class="archery-footer"><p id="archeryMessage"></p><div class="archery-actions">'+
  '<button type="button" id="archeryAim" class="ghost" aria-pressed="false">Aim mode</button>'+
  '<button type="button" id="archeryShoot">Shoot</button></div></footer></section>';
 document.body.append(overlay);
 const canvas=$('archeryRange'),g=canvas.getContext('2d');
 const bow={x:480,y:456},aim={x:480,y:194},keys=new Set();
 const D=()=>AURELHAVEN.D().archery??={};
 const grade=()=>D().stars||0;
 let game=null,frameId=0;
 const menu=()=>{
  const stars=grade(),best=D().best??{};
  AURELHAVEN.speak('iriel','Divine Archery',stars+' of 5 stars. Aim ahead of moving targets and account for the wind. A gold center is worth 10 points.',
   [...ranks.map((label,i)=>({label:label+(best[i]?' · best '+best[i]:''),disabled:i>stars,fn:()=>start(i,false)})),
    {label:'Practice',fn:()=>start(Math.min(stars,4),true)}]);
 };
 function position(t,now){
  const a=(now-game.start)/1000;
  const sweep=game.rank&&!F.reduced.matches?Math.sin(a*(.7+game.rank*.19)+t.phase)*t.sweep:0;
  return {x:t.x+sweep,y:t.y+Math.sin(a*.84+t.phase)*(game.rank>1&&!F.reduced.matches?6:0)};
 }
 function sprite(name,frame,x,y,w,h=w){return F.cell(name,frame,g,x-w/2,y-h/2,w,h)}
 function status(){
  const s=game,score=s.score+' / '+need[s.rank],left=arrows-s.spent;
  $('archeryPoints').textContent=score;$('archeryArrows').textContent=String(left);
  $('archeryScore').textContent=score+' points · '+left+' arrows remaining';
 }
 function start(rank,practice){
  cancelAnimationFrame(frameId);closeDialog();clearKeys();keys.clear();G.modal=true;
  const now=performance.now();
  game={rank,practice,start:now,last:now,score:0,spent:0,decoys:0,shot:null,effect:null,done:false,
   targets:[{x:273,y:209,sweep:87,phase:0},{x:478,y:154,sweep:69,phase:1.9},{x:682,y:215,sweep:97,phase:3.2}]};
  if(rank>=2)game.targets.push({x:567,y:260,sweep:46,phase:1.1,decoy:true});
  game.bullseyes=0;
  if(!practice)game.contract=VILLAGE_CONTRACTS.ticket('archery');
  Object.assign(aim,{x:480,y:194});$('archeryRank').textContent=ranks[rank]+(practice?' · Practice':'');
  $('archeryAim').setAttribute('aria-pressed','false');
  $('archeryMessage').textContent='Click or tap to shoot. Use the arrow keys to aim and Space to shoot.';
  $('archeryShoot').disabled=false;$('archeryShoot').textContent='Shoot';$('archeryAim').disabled=false;
  overlay.hidden=false;status();$('archeryShoot').focus();frameId=requestAnimationFrame(draw);
 }
 function close(){
  if(!game)return;
  game=null;keys.clear();cancelAnimationFrame(frameId);overlay.hidden=true;G.modal=false;clearKeys();
 }
 function wind(now){return game.rank?Math.sin((now-game.start)/2700)*game.rank*7.5:0}
 function shoot(){
  if(!game||game.shot)return;
  if(game.done){start(game.nextRank,game.practice);return}
  const at=performance.now();
  game.shot={at,x:aim.x+wind(at),y:aim.y,originX:bow.x,originY:bow.y};
  game.spent++;$('archeryShoot').disabled=true;status();sfx('swing');
 }
 function score(now,shot){
  const s=game;let best=null,dist=Infinity;
  for(const t of s.targets){
   const p=position(t,now),d=Math.hypot(p.x-shot.x,p.y-shot.y);
   if(d<dist){best=t;dist=d}
  }
  const points=dist<=13?10:dist<=24?8:dist<=36?5:0;
  if(points&&best.decoy){s.decoys++;s.score=Math.max(0,s.score-5)}
  else{ s.score+=points; if(points===10)s.bullseyes++; }
  s.effect={x:shot.x,y:shot.y,at:now,hit:points>0};s.shot=null;status();
  $('archeryMessage').textContent=points&&best.decoy?'Decoy · 5 point penalty':points===10?'Bullseye · 10 points':points?'Hit · '+points+' points':'Miss';
  if(points){best.lastHit=now;sfx(best.decoy?'no':'hit')}
  if(s.spent<arrows){$('archeryShoot').disabled=false;return}
  s.done=true;
  const win=s.score>=need[s.rank]&&!s.decoys;
  if(!s.practice){
   const d=D(),best=d.best??={};best[s.rank]=Math.max(best[s.rank]??0,s.score);
   if(win&&s.rank===grade()){
    d.stars=s.rank+1;SAVE.gold+=115+s.rank*55;SAVE.shards++;
   }
   if(s.rank===4&&s.bullseyes===arrows&&!s.decoys)d.perfect=true;
   save();
  }
  const ready=VILLAGE_CONTRACTS.result(s.contract,{score:s.score,decoys:s.decoys,bullseyes:s.bullseyes});
  $('archeryMessage').textContent=(win?'Rank cleared.':'The rank requires '+need[s.rank]+' points with no decoy hits.')+' · '+s.score+' points'+
   (ready?' · Contract ready to claim at the Dawn Plaza noticeboard.':'');
  s.nextRank=win&&!s.practice?Math.min(s.rank+1,ranks.length-1):s.rank;
  $('archeryShoot').textContent=s.nextRank===s.rank?'Play again':'Next rank';
  $('archeryShoot').disabled=false;$('archeryAim').disabled=true;
 }
 function draw(now){
  if(!game)return;
  const s=game,age=now-s.start,dt=Math.min(.05,(now-s.last)/1000);s.last=now;
  aim.x=clamp(aim.x+dt*300*(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))),45,W-45);
  aim.y=clamp(aim.y+dt*280*(Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'))),45,H-45);
  g.imageSmoothingEnabled=false;g.fillStyle='#251d35';g.fillRect(0,0,W,H);
  F.cell('mg_archery_bg',0,g,0,0,W,H);
  for(const t of s.targets){
   const p=position(t,now),i=F.reduced.matches?0:Math.floor(age/160)%4,hit=now-(t.lastHit??-1000);
   if(t.decoy)sprite('mg_archery_decoy',i,p.x,p.y,75);
   else if(hit<280)sprite('mg_archery_target_fade',Math.min(3,Math.floor(hit/70)),p.x,p.y,94);
   else if(s.rank)sprite('mg_archery_target_move',i,p.x,p.y,96);
   else sprite('mg_archery_target',0,p.x,p.y,96);
  }
  const shot=s.shot,windPx=wind(now);
  if(s.rank){
   sprite('mg_archery_wind',windPx>=0?1:3,83,52,60);g.fillStyle='#fbedd9';g.font='bold 15px system-ui';g.fillText('Wind '+(windPx>=0?'→ ':'← ')+Math.round(Math.abs(windPx)),122,58);
  }
  sprite('mg_archery_bow',shot?2:s.effect&&now-s.effect.at<165?3:1,bow.x,bow.y,103);
  if(shot){
   const a=clamp((now-shot.at)/322,0,1),x=bow.x+(shot.x-bow.x)*a,y=bow.y+(shot.y-bow.y)*a-Math.sin(a*Math.PI)*13;
   g.save();g.translate(x,y);g.rotate(Math.atan2(shot.y-bow.y,shot.x-bow.x));
   sprite('mg_archery_arrow',0,0,0,61,17);g.restore();
   if(a===1)score(now,shot);
  }
  if(s.effect&&now-s.effect.at<380){
   const e=s.effect;if(e.hit)sprite('mg_archery_hit',Math.floor((now-e.at)/96),e.x,e.y,67);
  }
  drawAim();
  frameId=requestAnimationFrame(draw);
 }
 function drawAim(){
  const x=Math.round(aim.x),y=Math.round(aim.y);
  // A dark rim and gaps keep the sight legible against both the sun and the dark targets.
  const marks=[[-20,-1,12,2],[9,-1,12,2],[-1,-20,2,12],[-1,9,2,12],[-2,-2,4,4]];
  for(const [dx,dy,w,h] of marks){
   g.fillStyle='#190f20';g.fillRect(x+dx-1,y+dy-1,w+2,h+2);
   g.fillStyle=game.shot?'#c7b797':'#ffe7a6';g.fillRect(x+dx,y+dy,w,h);
  }
 }
 function pointer(event){
  const r=canvas.getBoundingClientRect();
  aim.x=(event.clientX-r.left)*W/r.width;aim.y=(event.clientY-r.top)*H/r.height;
 }
 canvas.addEventListener('pointermove',pointer);
 canvas.addEventListener('pointerdown',event=>{
  event.preventDefault();pointer(event);
  if(game&&!game.aimOnly&&!game.done)shoot();
 });
 $('archeryAim').addEventListener('click',()=>{
  if(!game||game.done)return;
  game.aimOnly=!game.aimOnly;
  $('archeryAim').setAttribute('aria-pressed',String(game.aimOnly));
  $('archeryMessage').textContent=game.aimOnly?'Tap or drag to move the sight, then press Shoot.':'Click or tap to shoot.';
 });
 $('archeryShoot').addEventListener('click',shoot);$('archeryClose').addEventListener('click',close);
 addEventListener('keydown',event=>{
  if(!game||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','Escape'].includes(event.code))return;
  if(event.code==='Space'&&event.target instanceof HTMLButtonElement&&event.target.id!=='archeryShoot')return;
  event.preventDefault();event.stopImmediatePropagation();
  if(event.code==='Escape')close();else if(event.code==='Space'){if(!event.repeat)shoot()}else keys.add(event.code);
 },true);
 addEventListener('keyup',event=>keys.delete(event.code));
 addEventListener('blur',()=>keys.clear());
 return {menu,grade,perfect:()=>!!D().perfect,contractRound:()=>start(0,false)};
})();

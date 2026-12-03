/* Hammer Duel uses the same free exit, keyboard and touch input across ranks. */
const ASHEN_HAMMER=(()=>{
 const ranks=[
  ['Apprentice','apprentice',.21,.44,.0,0,10],
  ['Journeyman','journeyman',.17,.52,.60,0,14],
  ['Expert Smith','expert',.13,.61,.75,0,18],
  ['Master Orin','orin',.11,.72,.85,0,22],
  ['Legendary Forgemaster','forgemaster',.091,.82,.95,10,29]
 ];
 const overlay=document.createElement('div');
 overlay.id='ashenHammer';overlay.className='overlay';overlay.hidden=true;
 overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
 overlay.setAttribute('aria-labelledby','hammerHeading');
 overlay.innerHTML='<section class="box plaque ashen-hammer-panel"><header><h2 id="hammerHeading">Hammer Duel</h2>'+
  '<button type="button" id="hammerExit" class="ghost">Leave</button></header><canvas id="hammerCanvas" width="760" height="326" aria-hidden="true"></canvas>'+
  '<p id="hammerScore" role="status"></p><p id="hammerExplain">Strike when the marker reaches the center. Space or tap Strike.</p>'+
  '<button type="button" id="hammerStrike">Strike</button></section>';
 document.body.appendChild(overlay);
 const pane=$('hammerCanvas').getContext('2d');
 let duel=null;
 const progress=()=>ASHENHOLD.D().hammerStars??0;
 function menu(){
  const stars=progress(),best=ASHENHOLD.D().hammerBest??{};
  ASHENHOLD.dialogue('yara','Hammer Duel',stars+' of 5 stars. Time a strike at the center of the bar. Win each rank to open the next.',[
   ...ranks.map(([name,, , ,accuracy,combo],i)=>({label:name+(i<stars?' · replay':'')+(best[i]?' · best '+best[i]+' pts':''),
    disabled:i>stars,fn:()=>start(i,false)})),
   {label:'Practice',fn:()=>start(Math.min(stars,4),true)}
  ],'Emberforge Arena');
 }
 function start(i,practice){
  if(!practice&&i>progress())return;
  closeDialog();duel={i,practice,at:performance.now(),tries:0,good:0,combo:0,best:0,score:0,last:0};
  if(!practice)duel.contract=VILLAGE_CONTRACTS.ticket('hammer');
  overlay.hidden=false;G.modal=true;clearKeys();
  $('hammerHeading').textContent=ranks[i][0]+(practice?' · Practice':'');
  $('hammerExplain').textContent='Strike when the marker reaches the center. Space or tap Strike.';
  $('hammerStrike').disabled=false;$('hammerStrike').focus();
  requestAnimationFrame(frame);
 }
 function close(){
  if(!duel)return;
  duel=null;overlay.hidden=true;G.modal=false;clearKeys();
 }
 function cursor(now){
  const cycle=(now-duel.at)*ranks[duel.i][3]/1000%2;
  return cycle<=1?cycle:2-cycle;
 }
 function frame(now){
  if(!duel)return;
  const {i,tries,score,last}=duel,r=ranks[i],age=now-last;
  const bg=ASHEN_ART.image('mg_hammer_bg');
  pane.fillStyle='#271d23';pane.fillRect(0,0,760,326);
  if(ASHEN_ART.available(bg)){
   const height=bg.naturalWidth*326/760;
   pane.drawImage(bg,0,(bg.naturalHeight-height)*.66,bg.naturalWidth,height,0,0,760,326);
  }
  pane.fillStyle='rgba(13,10,18,.20)';pane.fillRect(0,0,760,326);
  const pose=age<360?Math.min(3,Math.floor(age/90)):0;
  ASHEN_ART.draw('mg_hammer_anvil',pose,277,241,132,pane);
  ASHEN_ART.draw('mg_hammer_anvil',pose,464,241,129,pane);
  ASHEN_ART.draw('npc_hd_'+r[1]+'_strike',(tries+pose)%4,552,244,112,pane);
  ASHEN_ART.draw('npc_hd_apprentice_strike',pose,200,244,103,pane,true);
  if(pose>1)ASHEN_ART.draw('mg_hammer_fx',Math.min(7,pose+duel.i),277,208,70,pane);
  const portraits=ASHEN_ART.image(r[1]==='orin'?'portrait_orin':'portrait_hd_'+r[1]);
  if(ASHEN_ART.available(portraits))pane.drawImage(portraits,625,9,122,122);
  const x=135,y=276,w=490;
  ASHEN_ART.draw('mg_hammer_bar',0,380,307,516,pane);
  pane.fillStyle='#241a21';pane.fillRect(x,y,w,19);
  pane.fillStyle='#9e532e';pane.fillRect(x+w*(.5-r[2]),y,w*r[2]*2,19);
  pane.fillStyle='#f0b957';pane.fillRect(x+w*(.5-r[2]*.5),y,w*r[2],19);
  if(age<360)ASHEN_ART.draw('mg_hammer_zones',duel.rating??0,380,270,85,pane);
  const marker=x+w*(duel.done?.5:cursor(now));
  pane.fillStyle='#fce1ab';pane.fillRect(marker-2,y-4,4,27);
  ASHEN_ART.draw('mg_hammer_marker',tries%2,marker,y+22,22,pane);
  if(tries!==duel.shown){
   duel.shown=tries;
   $('hammerScore').textContent=score+' points · '+tries+' of 14 strikes · Best combo '+duel.best;
  }
  requestAnimationFrame(frame);
 }
 function strike(){
  if(!duel||duel.done)return;
  const now=performance.now();if(now-duel.last<180)return;
  const r=ranks[duel.i],error=Math.abs(cursor(now)-.5);
  const perfect=error<r[2]*.5,hit=error<r[2];
  duel.tries++;duel.last=now;duel.rating=perfect?2:hit?1:0;
  if(hit)duel.good++;
  duel.combo=perfect?duel.combo+1:0;duel.best=Math.max(duel.best,duel.combo);
  duel.score+=perfect?3:hit?1:0;sfx(perfect?'crit':hit?'hit':'blip');
  if(duel.tries!==14)return;
  duel.done=true;$('hammerStrike').disabled=true;
  const acc=duel.good/14,win=duel.score>r[6]&&acc>=r[4]&&duel.best>=r[5];
  const d=ASHENHOLD.D();
  if(!duel.practice){
   const best=d.hammerBest??={};
   best[duel.i]=Math.max(best[duel.i]??0,duel.score);
   if(win&&d.hammerStars!==(duel.i+1)&&progress()===duel.i){
    d.hammerStars=duel.i+1;SAVE.gold+=120+duel.i*60;SAVE.shards++;ASHENHOLD.ore(1);
    if(d.hammerStars===5)ASHENHOLD.award('golden_hammer','Golden Hammer');
   }
   save();
  }
  const ready=VILLAGE_CONTRACTS.result(duel.contract,{score:duel.score,combo:duel.best});
  $('hammerExplain').textContent=(win?'You won. ':'Try again. ')+Math.round(acc*100)+'% accuracy · Opponent '+r[6]+' points'+
   (ready?' · Contract ready to claim at the Ashenhold noticeboard.':'');
 }
 $('hammerStrike').onclick=strike;$('hammerExit').onclick=close;
 addEventListener('keydown',event=>{
  if(!duel)return;
  if(event.code==='Space'||event.code==='Escape'){
   event.preventDefault();event.stopImmediatePropagation();
   if(event.code==='Escape')close();else if(!event.repeat)strike();
  }
 },true);
 return {menu,contractRound:()=>start(0,false)};
})();

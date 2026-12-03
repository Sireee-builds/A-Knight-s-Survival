/* Hammer Duel: a turn-based forging contest in the Emberforge arena. The meter, zones, marker,
   anvils and smiths are all drawn from the Hammer Duel art set. Same exit, keyboard and touch input across ranks. */
const ASHEN_HAMMER=(()=>{
 const ranks=[
  ['Apprentice','apprentice',.21,.44,.0,0,10],
  ['Journeyman','journeyman',.17,.52,.60,0,14],
  ['Expert Smith','expert',.13,.61,.75,0,18],
  ['Master Orin','orin',.11,.72,.85,0,22],
  ['Legendary Forgemaster','forgemaster',.091,.82,.95,10,29]
 ];
 const STRIKES=14,W=960,H=540;
 const overlay=document.createElement('div');
 overlay.id='ashenHammer';overlay.className='overlay';overlay.hidden=true;
 overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
 overlay.setAttribute('aria-labelledby','hammerHeading');
 overlay.innerHTML='<section class="box plaque ashen-hammer-panel"><header><h2 id="hammerHeading">Hammer Duel</h2>'+
  '<button type="button" id="hammerExit" class="ghost">Leave</button></header><canvas id="hammerCanvas" width="'+W+'" height="'+H+'" aria-hidden="true"></canvas>'+
  '<div class="hammer-foot"><p id="hammerScore" role="status"></p><button type="button" id="hammerStrike">Strike</button></div>'+
  '<p id="hammerExplain">Strike when the marker crosses the gold plate. Space or tap Strike.</p></section>';
 document.body.appendChild(overlay);
 const pane=$('hammerCanvas').getContext('2d');
 let duel=null;
 const progress=()=>ASHENHOLD.D().hammerStars??0;
 const img=name=>ASHEN_ART.image(name);
 // Draw one cell of a sprite sheet into an exact rectangle; (sx,sy,sw,sh) crop inside the cell.
 function cell(name,frame,dx,dy,dw,dh,crop){
  const spec=ASHEN_ASSETS[name],im=img(name);
  if(!spec||!ASHEN_ART.available(im))return false;
  const [cw,ch,cols]=spec,ox=frame%cols*cw,oy=Math.floor(frame/cols)*ch;
  const [sx,sy,sw,sh]=crop??[0,0,cw,ch];
  pane.drawImage(im,ox+sx,oy+sy,sw,sh,dx,dy,dw,dh);return true;
 }
 // Bottom-centred sprite at a given width, height from the sheet's cell ratio.
 function sprite(name,frame,x,bottom,width,flip=false){
  const spec=ASHEN_ASSETS[name];if(!spec)return;
  const h=width*spec[1]/spec[0];
  pane.save();pane.translate(x,0);if(flip)pane.scale(-1,1);
  cell(name,frame,-width/2,bottom-h,width,h);pane.restore();
 }
 // Opponent strikes: a fixed set of perfects and goods that totals the rank's score, in shuffled order.
 function opponentPlan(total){
  let perfect=Math.max(0,Math.ceil((total-STRIKES)/2));
  perfect=Math.min(Math.floor(total/3),perfect+1+Math.floor(Math.random()*2));
  const good=total-perfect*3,list=[...Array(perfect).fill(2),...Array(good).fill(1)];
  while(list.length<STRIKES)list.push(0);
  for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
  return list;
 }
 function placeZone(){
  const half=ranks[duel.i][2],m=half+.05;
  duel.zone=m+Math.random()*(1-m*2);
 }
 function menu(){
  const stars=progress(),best=ASHENHOLD.D().hammerBest??{};
  ASHENHOLD.dialogue('yara','Hammer Duel',stars+' of 5 stars. Strike when the marker crosses the gold plate. Out-forge your rival over '+STRIKES+' strikes to earn a star.',[
   ...ranks.map(([name],i)=>({label:name+(i<stars?' · replay':'')+(best[i]?' · best '+best[i]+' pts':''),
    disabled:i>stars,fn:()=>start(i,false)})),
   {label:'Practice',fn:()=>start(Math.min(stars,4),true)}
  ],'Emberforge Arena');
 }
 function start(i,practice){
  if(!practice&&i>progress())return;
  closeDialog();
  if(duel)for(const t of duel.timers)clearTimeout(t);
  duel={i,practice,at:performance.now(),tries:0,good:0,combo:0,best:0,score:0,last:-9999,
   opp:opponentPlan(ranks[i][6]),oppTries:0,oppScore:0,oppLast:-9999,mine:[],theirs:[],pops:[],shake:0,timers:[]};
  placeZone();
  if(!practice)duel.contract=VILLAGE_CONTRACTS.ticket('hammer');
  overlay.hidden=false;G.modal=true;clearKeys();
  $('hammerHeading').textContent=ranks[i][0]+(practice?' · Practice':'');
  $('hammerExplain').textContent='Strike when the marker crosses the gold plate. Gold is 3 points, orange is 1.';
  const button=$('hammerStrike');button.textContent='Strike';button.disabled=false;button.onclick=strike;button.focus();
  updateScore();
  requestAnimationFrame(frame);
 }
 function close(){
  if(!duel)return;
  for(const t of duel.timers)clearTimeout(t);duel=null;overlay.hidden=true;G.modal=false;clearKeys();
 }
 function cursor(now){
  const cycle=(now-duel.at)*ranks[duel.i][3]/1000%2;
  return cycle<=1?cycle:2-cycle;
 }
 function updateScore(){
  $('hammerScore').textContent='You '+duel.score+' · '+ranks[duel.i][0]+' '+duel.oppScore+
   ' · Strike '+Math.min(STRIKES,duel.tries+ (duel.done?0:1))+' of '+STRIKES+' · Best combo '+duel.best;
 }
 function pop(text,x,y,colour,size=30){duel.pops=duel.pops.filter(p=>p.x!==x);duel.pops.push({text,x,y,colour,size,at:performance.now()})}
 // Arena layout, in canvas pixels. The background's two forge platforms sit at about x 157 and x 814.
 const ME={x:168,y:342},THEM={x:808,y:346};
 const BAR={x:W/2-344,y:392,w:688,h:131};
 const TRACK={x:BAR.x+66*BAR.w/672,y:BAR.y+51*BAR.h/128,w:(605-66)*BAR.w/672,h:43*BAR.h/128};
 const ratingColour=['#c75a4a','#f0a14b','#ffd968'];
 function board(now){
  const r=ranks[duel.i];
  // Two scoreboard plates under the arena banners.
  const plate=(x,flip,name,score,list,face)=>{
   pane.save();
   pane.fillStyle='rgba(24,15,20,.82)';pane.strokeStyle='#a2683c';pane.lineWidth=2;
   pane.beginPath();pane.roundRect(x,12,300,78,8);pane.fill();pane.stroke();
   pane.strokeStyle='rgba(255,200,130,.18)';pane.beginPath();pane.roundRect(x+4,16,292,70,6);pane.stroke();
   const fx=flip?x+300-70:x+8;
   pane.fillStyle='#2a1c1e';pane.fillRect(fx,20,62,62);
   if(face&&ASHEN_ART.available(img(face)))pane.drawImage(img(face),fx,20,62,62);
   else cell('mg_hammer_marker',1,fx+3,20-46,56,112,[0,0,64,128]);
   pane.strokeStyle='#d08a4b';pane.strokeRect(fx+.5,20.5,61,61);
   const tx=flip?x+222:x+78;
   pane.textAlign=flip?'right':'left';pane.fillStyle='#f3d3a2';pane.font='600 15px '+FONT_P;
   pane.fillText(name,tx,36);
   pane.font='700 30px '+FONT_P;pane.fillStyle='#ffe2a6';pane.fillText(String(score),tx,66);
   // Strike pips: gold, orange or red for each strike taken.
   for(let k=0;k<STRIKES;k++){
    const v=list[k];
    pane.fillStyle=v==null?'rgba(255,255,255,.14)':ratingColour[v];
    pane.beginPath();pane.arc(flip?x+217-k*14.4:x+83+k*14.4,80,4,0,Math.PI*2);pane.fill();
   }
   pane.restore();
  };
  plate(14,false,'You',duel.score,duel.mine,null);
  plate(W-314,true,r[0],duel.oppScore,duel.theirs,r[1]==='orin'?'portrait_orin':'portrait_hd_'+r[1]);
  // Versus seal and turn counter.
  pane.save();pane.textAlign='center';
  pane.fillStyle='rgba(24,15,20,.85)';pane.beginPath();pane.arc(W/2,52,30,0,Math.PI*2);pane.fill();
  pane.strokeStyle='#c98445';pane.lineWidth=2;pane.stroke();
  pane.fillStyle='#ffd27e';pane.font='700 20px '+FONT_P;pane.fillText(Math.min(STRIKES,duel.tries+(duel.done?0:1)),W/2,52);
  pane.font='500 11px '+FONT_P;pane.fillStyle='#d9b88f';pane.fillText('of '+STRIKES,W/2,68);
  if(duel.combo>1){
   const pulse=1+Math.sin(now/90)*.05;
   pane.font='700 '+Math.round(20*pulse)+'px '+FONT_P;pane.fillStyle='#ffdf7a';
   pane.strokeStyle='rgba(30,14,10,.9)';pane.lineWidth=4;
   pane.strokeText('Combo ×'+duel.combo,W/2,110);pane.fillText('Combo ×'+duel.combo,W/2,110);
  }
  pane.restore();
 }
 function meter(now){
  const r=ranks[duel.i],half=r[2];
  // Track: the red plate as the base, the orange plate over the good band, the gold plate over the perfect band.
  const body=[10,46,108,44];
  const band=(frame,from,to)=>{
   const a=TRACK.x+TRACK.w*Math.max(0,from),b=TRACK.x+TRACK.w*Math.min(1,to);
   cell('mg_hammer_zones',frame,a,TRACK.y,b-a,TRACK.h,body);
  };
  pane.fillStyle='#1b1216';pane.fillRect(TRACK.x,TRACK.y,TRACK.w,TRACK.h);
  band(0,0,1);
  band(1,duel.zone-half,duel.zone+half);
  band(2,duel.zone-half*.5,duel.zone+half*.5);
  // Gold banner cap above the perfect band.
  const gw=Math.max(54,TRACK.w*half),gx=TRACK.x+TRACK.w*duel.zone;
  cell('mg_hammer_zones',2,gx-gw/2,TRACK.y-gw*46/108*.92,gw,gw*46/108,[10,0,108,46]);
  // Frame drawn over the track so its rails sit on top of the plates.
  cell('mg_hammer_bar',0,BAR.x,BAR.y,BAR.w,BAR.h);
  // Marker: the anvil badge rides above the track with a hot needle through it.
  const at=duel.done||duel.resolving?duel.lastAt??.5:cursor(now),mx=TRACK.x+TRACK.w*at;
  const inGold=Math.abs(at-duel.zone)<half*.5;
  pane.save();pane.globalCompositeOperation='lighter';
  const glow=pane.createLinearGradient(mx-8,0,mx+8,0);
  glow.addColorStop(0,'rgba(255,150,60,0)');glow.addColorStop(.5,inGold?'rgba(255,236,160,.85)':'rgba(255,170,90,.6)');glow.addColorStop(1,'rgba(255,150,60,0)');
  pane.fillStyle=glow;pane.fillRect(mx-8,TRACK.y-2,16,TRACK.h+4);pane.restore();
  pane.fillStyle='#fff1cc';pane.fillRect(mx-1.5,TRACK.y-3,3,TRACK.h+6);
  const mw=58,mh=mw*2;
  cell('mg_hammer_marker',inGold?1:0,mx-mw/2,TRACK.y-mh*.97+6,mw,mh);
 }
 function stage(now){
  const r=ranks[duel.i];
  // Player's anvil: hammer raised while waiting, impact sparks just after a strike.
  const mine=now-duel.last;
  let anvil=mine<110?2:mine<260?3:1;
  if(duel.done&&mine>260)anvil=0;
  sprite('mg_hammer_anvil',anvil,ME.x,ME.y,206);
  // Rival smith at the far forge, swinging on their turn.
  const theirs=now-duel.oppLast,swing=theirs<480?[1,2,2,3][Math.min(3,Math.floor(theirs/120))]:0;
  sprite('npc_hd_'+r[1]+'_strike',swing,THEM.x,THEM.y,r[1]==='orin'?150:140);
  // Hit sparks and miss smoke at both anvils.
  const burst=(x,y,age,rating)=>{
   if(age>420)return;
   const f=Math.min(3,Math.floor(age/105));
   ASHEN_ART.draw('mg_hammer_fx',rating?f:4+f,x,y,rating===2?118:rating?88:96,pane,false,true);
  };
  burst(ME.x+4,ME.y-82,mine,duel.lastRating);
  burst(THEM.x-30,THEM.y-58,theirs,duel.oppRating);
 }
 function popups(now){
  duel.pops=duel.pops.filter(p=>now-p.at<900);
  pane.save();pane.textAlign='center';
  for(const p of duel.pops){
   const t=(now-p.at)/900,y=p.y-t*38,scale=t<.12?.6+t/.12*.4:1;
   pane.globalAlpha=t<.7?1:1-(t-.7)/.3;
   pane.font='700 '+Math.round(p.size*scale)+'px '+FONT_P;
   pane.lineWidth=5;pane.strokeStyle='rgba(28,12,10,.92)';pane.strokeText(p.text,p.x,y);
   pane.fillStyle=p.colour;pane.fillText(p.text,p.x,y);
  }
  pane.restore();
 }
 function finale(now){
  if(!duel.result)return;
  const age=Math.min(1,(now-duel.result.at)/400),{win}=duel.result;
  pane.save();pane.globalAlpha=age;
  pane.fillStyle='rgba(14,8,12,.55)';pane.fillRect(0,150,W,170);
  pane.textAlign='center';pane.font='700 52px '+FONT_P;pane.lineWidth=7;pane.strokeStyle='rgba(28,12,10,.95)';
  const title=win?'Victory':duel.score===duel.oppScore?'Draw':'Defeated';
  pane.strokeText(title,W/2,232);pane.fillStyle=win?'#ffd772':'#e39a7f';pane.fillText(title,W/2,232);
  pane.font='500 18px '+FONT_P;pane.fillStyle='#f0d6b0';
  pane.fillText(duel.result.line,W/2,272);
  if(win&&!duel.practice){
   for(let k=0;k<5;k++){
    pane.fillStyle=k<progress()?'#ffd25e':'rgba(255,255,255,.18)';
    pane.beginPath();
    for(let q=0;q<10;q++){const rad=q%2?7:16,ang=-Math.PI/2+q*Math.PI/5;pane[q?'lineTo':'moveTo'](W/2-88+k*44+Math.cos(ang)*rad,300+Math.sin(ang)*rad)}
    pane.fill();
   }
  }
  pane.restore();
 }
 function frame(now){
  if(!duel)return;
  pane.save();
  if(duel.shake>now){const k=(duel.shake-now)/180*4;pane.translate((Math.random()-.5)*k,(Math.random()-.5)*k)}
  const bg=img('mg_hammer_bg');
  pane.fillStyle='#271d23';pane.fillRect(0,0,W,H);
  if(ASHEN_ART.available(bg))pane.drawImage(bg,0,0,W,H);
  const shade=pane.createLinearGradient(0,330,0,H);
  shade.addColorStop(0,'rgba(12,8,12,0)');shade.addColorStop(1,'rgba(12,8,12,.55)');
  pane.fillStyle=shade;pane.fillRect(0,330,W,H-330);
  stage(now);
  meter(now);
  board(now);
  popups(now);
  finale(now);
  pane.restore();
  requestAnimationFrame(frame);
 }
 function opponentTurn(){
  if(!duel||duel.oppTries>=STRIKES)return;
  const rating=duel.opp[duel.oppTries++];
  duel.oppRating=rating;duel.oppLast=performance.now();duel.oppScore+=rating===2?3:rating;duel.theirs.push(rating);
  pop(['Miss','Good','Perfect'][rating],THEM.x-20,THEM.y-170,ratingColour[rating],24);
  sfx(rating===2?'crit':rating?'hit':'blip');updateScore();
  if(duel.done&&duel.oppTries>=STRIKES)settle();
 }
 function strike(){
  if(!duel||duel.done)return;
  const now=performance.now();if(now-duel.last<400)return;
  const r=ranks[duel.i],at=cursor(now),error=Math.abs(at-duel.zone);
  const perfect=error<r[2]*.5,hit=error<r[2],rating=perfect?2:hit?1:0;
  duel.tries++;duel.last=now;duel.lastRating=rating;duel.lastAt=at;duel.mine.push(rating);
  if(hit)duel.good++;
  duel.combo=perfect?duel.combo+1:0;duel.best=Math.max(duel.best,duel.combo);
  duel.score+=perfect?3:hit?1:0;sfx(perfect?'crit':hit?'hit':'blip');
  if(perfect)duel.shake=now+180;
  pop(['Miss','Good','Perfect!'][rating],ME.x,ME.y-170,ratingColour[rating],perfect?34:28);
  duel.resolving=true;
  const turn=duel.tries,current=duel;
  current.timers.push(setTimeout(()=>{
   if(duel!==current)return;
   if(duel.tries===turn){duel.resolving=false;if(!duel.done)placeZone()}
   opponentTurn();
  },380));
  updateScore();
  if(duel.tries!==STRIKES)return;
  duel.done=true;$('hammerStrike').disabled=true;
 }
 function settle(){
  if(!duel||duel.result)return;
  const r=ranks[duel.i],acc=duel.good/STRIKES,win=duel.score>r[6]&&acc>=r[4]&&duel.best>=r[5];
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
  const needs=[];
  if(duel.score<=r[6])needs.push('beat '+r[6]+' points');
  if(acc<r[4])needs.push(Math.round(r[4]*100)+'% accuracy');
  if(duel.best<r[5])needs.push('a combo of '+r[5]);
  const line=duel.score+' to '+duel.oppScore+' · '+Math.round(acc*100)+'% accuracy · best combo '+duel.best;
  duel.result={win,at:performance.now(),line};
  sfx(win?'crit':'blip');
  $('hammerExplain').textContent=(win?'You won the duel. ':'Not this time. You need to '+needs.join(', ')+'. ')+
   (ready?'Contract ready to claim at the Ashenhold noticeboard.':'');
  const button=$('hammerStrike'),{i,practice}=duel;
  button.textContent='Duel again';button.disabled=false;button.onclick=()=>start(practice?i:Math.min(i,progress()),practice);
  button.focus();
 }
 $('hammerStrike').onclick=strike;$('hammerExit').onclick=close;
 $('hammerCanvas').addEventListener('pointerdown',event=>{if(duel&&!duel.done){event.preventDefault();strike()}});
 addEventListener('keydown',event=>{
  if(!duel)return;
  if(event.code==='Space'||event.code==='Escape'){
   event.preventDefault();event.stopImmediatePropagation();
   if(event.code==='Escape')close();
   else if(!event.repeat){if(duel.result)$('hammerStrike').click();else strike()}
  }
 },true);
 return {menu,contractRound:()=>start(0,false)};
})();

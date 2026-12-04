/* A crown-only cabinet at the Drowsy Wyvern. Results are saved before the reels stop. */
const TAVERN_SCATTER=(()=>{
 const names=['Moonpetal','Tankard','Seal','Potion','Key','Wild Stag','Bonus Chest'];
 const weights=[12,21,19,17.5,17,8.5,5];
 const stakes=[5,25,100],rowPays=[0,0,0,1,2,4],scatterPays=[0,0,0,2,4,8,12];
 const COLS=5,ROWS=3,WILD=5,CHEST=6,JACKPOT=40,END=1220;
 const cabinet={x:410,y:152,width:94};
 const cabinetArt=new Image();
 cabinetArt.src='assets/features/scatter_cabinet.webp?v=20261203zn';
 const reelArt=new Image();
 reelArt.src='assets/features/scatter_symbols_v2.webp';
 // Apertures measured inside the brass frames of the 243 px cabinet sprite.
 const reelWindows=[46,79,111,144,176];
 const aperture={top:122,width:19,height:29,radius:4};
 const idleFaces=[1,2,0,3,4];
 const reelStop=(col,rate=1)=>Math.round((850+80*col)*rate);
 let worldSpin=null,celebrationTimer;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let stake=5,lastFocus=null,fromDice=false,rolling=false,timers=[];
 const panel=document.createElement('div');
 panel.id='tavernScatter';panel.className='overlay';panel.hidden=true;
 panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','scatterTitle');
 panel.innerHTML=`<div class="box plaque scatter-box"><header class="scatter-head">
  <img class="scatter-crest" src="assets/features/scatter_red_emblem.webp" alt="">
  <h2 id="scatterTitle">Scatter</h2><button class="ghost" id="scatterBack" type="button" data-ui-custom aria-label="Leave cabinet" title="Leave cabinet"><span aria-hidden="true"></span></button>
 </header>
 <div id="scatterPlay">
 <div class="scatter-reel-stage">
 <div id="scatterCelebration" aria-hidden="true" hidden><span class="scatter-celebration-art"></span><strong></strong></div>
 <div id="scatterGrid" aria-label="Reel results"></div></div>
 <div class="scatter-readout"><span id="scatterPurse"></span><span id="scatterFree" hidden></span></div>
 <div class="scatter-spin-row"><button type="button" id="scatterSpin" data-ui-custom>Spin</button><button type="button" id="scatterSpeed" data-ui-custom aria-pressed="false" aria-label="Fast reels">Speed <strong>1×</strong></button></div>
 <div id="scatterStakes" role="group" aria-label="Crown stake">
  ${stakes.map(n=>`<button type="button" class="ghost" data-stake="${n}">${n} crowns</button>`).join('')}
 </div>
 <p id="scatterResult" role="status" aria-live="polite"></p>
 <button type="button" id="scatterRulesOpen" class="ghost" aria-controls="scatterPaytable">How to win</button>
 </div>
 <section id="scatterPaytable" class="scatter-paytable" aria-labelledby="scatterRulesTitle" hidden>
  <h3 id="scatterRulesTitle">How to win</h3>
  <dl>
   <div><dt><span class="scatter-symbol" style="--symbol:5" aria-hidden="true"></span>Wild Stag</dt><dd>Stags stand in for Tankards, Seals, Potions, and Keys. Match 3, 4, or 5 in a row starting at the left for 1×, 2×, or 4× your stake per row.</dd></div>
   <div><dt><span class="scatter-symbol" style="--symbol:0" aria-hidden="true"></span>Moonpetal</dt><dd>Land 3, 4, 5, or 6+ Moonpetals anywhere for 2×, 4×, 8×, or 12× your stake.</dd></div>
   <div><dt><span class="scatter-symbol" style="--symbol:6" aria-hidden="true"></span>Bonus Chest</dt><dd>Land 3 or more chests anywhere on a paid spin for 5 free spins at that stake.</dd></div>
   <div><dt><img src="assets/features/scatter_red_emblem.webp" alt="">Jackpot</dt><dd>Land all five Wild Stags in one row for 40× your stake on that row.</dd></div>
  </dl>
  <button type="button" id="scatterRulesClose" class="ghost">Back to reels</button>
 </section></div>`;
 document.body.append(panel);

 function addCabinet(sc){
  const {x,y,width}=cabinet;
  sc.walls.push({x:x-35,y:y-17,w:70,h:19});
  sc.props.push({y,draw(){
   if(!inView(x,y,140))return;
   shadow(x,y-1,39,8,.24);
   shadow(x-32,y-1,9,3,.61);
   shadow(x+29,y-1,9,3,.61);
   if(cabinetArt.naturalWidth){
    const height=width*cabinetArt.naturalHeight/cabinetArt.naturalWidth;
    cx.save();cx.imageSmoothingEnabled=false;
    const left=x-width/2,top=y-height;
    cx.drawImage(cabinetArt,left,top,width,height);
    drawCabinetReels(left,top,width);
    cx.restore();
   }
  }});
  sc.inter.push({x,y:y+27,label:'Play',name:'Scatter cabinet',range:57,fn:()=>open()});
 }
 function drawCabinetReels(left,top,width){
  if(!reelArt.naturalWidth)return;
  const now=performance.now();
  const idle=(now+2500)%10000;
  const played=SAVE.scatter?.last?.strips;
  const elapsed=worldSpin?now-worldSpin.time:idle;
  const showing=worldSpin||(panel.hidden&&idle<END);
  const scale=width/cabinetArt.naturalWidth;
  const {top:reelTop,width:reelWidth,height:reelHeight,radius}=aperture;
  const y=top+reelTop*scale,w=reelWidth*scale,h=reelHeight*scale;
  for(const [col,start] of reelWindows.entries()){
   const x=left+start*scale;
   const progress=showing&&!reduced.matches?clamp(elapsed/reelStop(col,worldSpin?.rate),0,1):1;
   const final=played?.[col]?.[1]??idleFaces[col];
   const turns=5+col,advance=progress===1?turns:turns*(1-Math.pow(1-progress,1.7));
   const frame=Math.floor(advance),offset=(advance-frame)*h;
   const face=i=>i===0?(worldSpin?.previous[col]??final):i>=turns?final:(i+col*2)%names.length;
   cx.save();cx.beginPath();cx.roundRect(x,y,w,h,radius*scale);cx.clip();
   const parchment=cx.createLinearGradient(0,y,0,y+h);
   parchment.addColorStop(0,'#543323');parchment.addColorStop(.22,'#bf9467');
   parchment.addColorStop(.48,'#efd3a2');parchment.addColorStop(.72,'#c49c6c');
   parchment.addColorStop(1,'#68432e');
   cx.fillStyle=parchment;cx.fillRect(x,y,w,h);
   const size=w*.84;
   for(let i=0;i<2;i++){
    const row=frame+i;
    cx.drawImage(reelArt,face(row)*96,0,96,96,x+(w-size)/2,y+(h-size)/2+i*h-offset,size,size);
   }
   const shade=cx.createLinearGradient(x,0,x+w,0);
   shade.addColorStop(0,'#3b231883');shade.addColorStop(.25,'#3b231800');
   shade.addColorStop(.75,'#3b231800');shade.addColorStop(1,'#3b231883');
   cx.fillStyle=shade;cx.fillRect(x,y,w,h);cx.restore();
  }
 }
 const data=()=>SAVE.scatter??={};
 function rollSymbol(){
  let sample=Math.random()*100;
  return weights.findIndex(weight=>(sample-=weight)<0);
 }
 function evaluateSpin(strips,bet,isFree){
  const symbols=strips.flat(),moon=symbols.filter(id=>id===0).length,chests=symbols.filter(id=>id===CHEST).length;
  let rowReward=0,jackpot=0;
  for(let row=0;row<ROWS;row++){
   const line=strips.map(strip=>strip[row]);
   if(line.every(id=>id===WILD)){jackpot+=bet*JACKPOT;continue;}
   let longest=0;
   for(let id=1;id<WILD;id++){
    const stop=line.findIndex(symbol=>symbol!==id&&symbol!==WILD);
    longest=Math.max(longest,stop===-1?COLS:stop);
   }
   rowReward+=bet*rowPays[longest];
  }
  return {rowReward,jackpot,moon,scatterReward:bet*scatterPays[Math.min(moon,6)],freeAward:!isFree&&chests>=3?5:0};
 }
 function currentStrips(){
  const saved=data().last?.strips;
  if(saved?.length===COLS)return saved;
  return [[1,0,2],[2,3,5],[0,4,1],[3,2,6],[4,1,3]];
 }
 function symbol(id,accessible){
  const el=document.createElement('span');
  el.className='scatter-symbol';el.style.setProperty('--symbol',id);
  if(accessible){el.setAttribute('role','img');el.setAttribute('aria-label',names[id]);}
  else el.setAttribute('aria-hidden','true');
  return el;
 }
 function paint(strips,previous){
  const grid=$('scatterGrid');
  grid.replaceChildren();
  for(const [col,finished] of strips.entries()){
   const reel=document.createElement('div'),strip=document.createElement('div');
   reel.className='scatter-reel';strip.className='scatter-strip';
   if(previous){
    const filler=Array.from({length:6+col},rollSymbol);
    for(const id of [...previous[col],...filler])strip.append(symbol(id,false));
    strip.style.setProperty('--reel-stop',reelStop(col,worldSpin?.rate)+'ms');
   }
   for(const id of finished)strip.append(symbol(id,true));
   reel.append(strip);grid.append(reel);
  }
 }
 function renderStatus(){
  const {last,free,fast}=data(),remaining=free?.remaining||0;
  const speed=$('scatterSpeed');
  speed.disabled=rolling;
  speed.setAttribute('aria-pressed',String(!!fast));
  speed.querySelector('strong').textContent=fast?'2×':'1×';
  for(const btn of $('scatterStakes').querySelectorAll('button')){
   btn.disabled=rolling||remaining>0;
   btn.setAttribute('aria-pressed',String(Number(btn.dataset.stake)===(remaining?free.stake:stake)));
  }
  const spin=$('scatterSpin');
  spin.disabled=rolling||(!remaining&&SAVE.gold<stake);
  spin.textContent=rolling?'Spinning…':remaining?'Free spin':'Spin';
  $('scatterPurse').textContent=SAVE.gold.toLocaleString()+' crowns';
  const bonus=$('scatterFree');
  bonus.hidden=!remaining;bonus.textContent=remaining+` free ${remaining===1?'spin':'spins'}`;
  const status=$('scatterResult');
  status.classList.toggle('scatter-won',!rolling&&!!(last?.reward||last?.freeAward));
  if(rolling){status.textContent='';return;}
  if(!last?.strips){status.textContent=SAVE.gold<stake?'Choose a lower stake or earn more crowns.':' ';return;}
  const announcements=[];
  if(last.jackpot)announcements.push('Jackpot: '+last.jackpot+' crowns!');
  if(last.rowReward)announcements.push('Matching rows: '+last.rowReward+' crowns.');
  if(last.scatterReward)announcements.push(last.moon+' Moonpetals: '+last.scatterReward+' crowns.');
  if(last.freeAward)announcements.push('Bonus chests: '+last.freeAward+' free spins!');
  status.textContent=announcements.join(' ')||'No payout this spin.';
 }
 function setRules(show){
  $('scatterPlay').hidden=show;$('scatterPaytable').hidden=!show;
  const target=$(show?'scatterRulesClose':'scatterRulesOpen');
  panel.querySelector('.scatter-box').scrollTop=0;
  target.focus({preventScroll:true});
 }
 function clearCelebration(){
  clearTimeout(celebrationTimer);
  $('scatterCelebration').hidden=true;
 }
 function celebrate(last){
  if(!last?.reward&&!last?.freeAward)return;
  const overlay=$('scatterCelebration'),kind=last.jackpot?'jackpot':last.freeAward?'bonus':'win';
  const heading=overlay.querySelector('strong'),art=overlay.querySelector('span');
  overlay.dataset.kind=kind;
  heading.textContent=kind==='jackpot'?'Jackpot!':kind==='bonus'?'5 free spins!':last.reward+' crowns';
  art.className='scatter-celebration-art'+(kind==='jackpot'?'':' scatter-symbol');
  art.style.setProperty('--symbol',kind==='bonus'?CHEST:0);
  overlay.hidden=false;
  celebrationTimer=setTimeout(clearCelebration,reduced.matches?1250:kind==='win'?1250:1800);
 }
 function schedule(fn,delay){timers.push(setTimeout(fn,delay));}
 function finishSpin(){
  rolling=false;worldSpin=null;timers.forEach(clearTimeout);timers=[];
  if(panel.hidden)return;
  paint(currentStrips());renderStatus();celebrate(data().last);
  sfx(data().last?.reward||data().last?.freeAward?'relic':'blip');
 }
 function spin(){
  const ledger=data(),free=ledger.free,isFree=!!free?.remaining,bet=isFree?free.stake:stake;
  if(panel.hidden||rolling||(!isFree&&SAVE.gold<bet))return;
  clearCelebration();
  const previous=currentStrips(),strips=Array.from({length:COLS},()=>Array.from({length:ROWS},rollSymbol));
  const outcome=evaluateSpin(strips,bet,isFree),reward=outcome.rowReward+outcome.scatterReward+outcome.jackpot;
  if(isFree&&!--free.remaining)delete ledger.free;
  if(outcome.freeAward)ledger.free={remaining:outcome.freeAward,stake:bet};
  ledger.last={...outcome,strips,reward};
  SAVE.gold=Math.min(Number.MAX_SAFE_INTEGER,SAVE.gold-(isFree?0:bet)+reward);
  save();
  if(reduced.matches){finishSpin();return;}
  const rate=ledger.fast ? .5 : 1;
  rolling=true;worldSpin={time:performance.now(),rate,previous:previous.map(strip=>strip[1])};
  renderStatus();paint(strips,previous);
  const grid=$('scatterGrid');
  grid.classList.remove('scatter-reels-running');void grid.offsetWidth;
  grid.classList.add('scatter-reels-running');
  sfx('blip');
  for(let i=0;i<COLS;i++)schedule(()=>sfx('blip'),reelStop(i,rate));
  schedule(finishSpin,END*rate);
 }
 function close(){
  if(panel.hidden)return;
  panel.hidden=true;clearCelebration();
  if(rolling)finishSpin();
  G.modal=false;clearKeys();
  if(fromDice){TAVERN.open();lastFocus?.focus({preventScroll:true});}
 }
 function open(returnToDice=false){
  if(G.scene?.id!=='tavern'||TAVERN.rolling||!panel.hidden)return;
  fromDice=returnToDice;lastFocus=document.activeElement;
  const exit=$('scatterBack');
  exit.title=fromDice?'Back to dice':'Leave cabinet';exit.setAttribute('aria-label',exit.title);
  TAVERN.close();panel.hidden=false;G.modal=true;clearKeys();
  $('scatterPaytable').hidden=true;$('scatterPlay').hidden=false;
  paint(currentStrips());renderStatus();$('scatterBack').focus({preventScroll:true});
 }
 $('scatterBack').addEventListener('click',close);
 $('scatterSpin').addEventListener('click',spin);
 $('scatterSpeed').addEventListener('click',()=>{
  if(rolling)return;
  const ledger=data();
  ledger.fast=!ledger.fast;
  save();renderStatus();
 });
 $('scatterRulesOpen').addEventListener('click',()=>setRules(true));
 $('scatterRulesClose').addEventListener('click',()=>setRules(false));
 $('scatterStakes').addEventListener('click',event=>{
  const amount=Number(event.target.closest('button')?.dataset.stake);
  if(!rolling&&!data().free?.remaining&&stakes.includes(amount)){stake=amount;renderStatus();}
 });
 window.addEventListener('keydown',event=>{
  if(panel.hidden||event.code!=='Escape')return;
  event.preventDefault();event.stopImmediatePropagation();
  if(!$('scatterPaytable').hidden)setRules(false);else close();
 },true);
 return{open,addCabinet};
})();

/* Cael’s optional Rune Memory challenge and permanent mastery records. */
const ASTRA_RUNES=(()=>{
 const overlay=document.createElement('div');
 overlay.id='astraRune';overlay.className='overlay';overlay.hidden=true;
 overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','runeTitle');
 overlay.innerHTML=`<section class="box plaque rune-panel">
  <header class="rune-header"><div><h2 id="runeTitle">Rune Memory</h2><p id="runeRank"></p></div><button type="button" id="runeExit" class="ghost">Leave</button></header>
  <div class="rune-status"><span id="runeInstruction" role="status" aria-live="polite"></span><span id="runeLives" aria-label=""></span></div>
  <div class="rune-board" id="runeBoard" aria-label="Rune tiles"></div>
  <footer class="rune-controls"><label class="rune-pace"><input id="runeSlow" type="checkbox"> Slower sequence</label>
   <button type="button" id="runeNext" hidden></button></footer>
 </section>`;
 document.body.append(overlay);
 const runes=['Circle','Triangle','Crescent','Star','Eye','Wave','Flame','Key','Tree','Crown','Arrow','Target'];
 const keys=['1','2','3','4','5','6','7','8','9','0','-','='];
 const positions=[
  [[32.3,51.5],[44.05,51.5],[56.1,51.5],[67.8,51.5]],
  [[30.5,61.1],[43.55,61.1],[56.45,61.1],[69.48,61.1]],
  [[28.95,72.4],[42.72,72.4],[57.32,72.4],[71.12,72.4]]
 ];
 const buttons=runes.map((name,i)=>{
  const button=document.createElement('button'),[x,y]=positions[Math.floor(i/4)][i%4];
  button.type='button';button.className='rune-cell';button.dataset.rune=String(i);
  button.style.setProperty('--x',x+'%');button.style.setProperty('--y',y+'%');
  button.style.setProperty('--glyph',i*100/(runes.length-1)+'%');
  button.style.setProperty('--w',[10.3,11.5,12.5][Math.floor(i/4)]+'%');
  button.style.setProperty('--h',[7.2,8.45,9.85][Math.floor(i/4)]+'%');
  button.setAttribute('aria-label',name+' · '+keys[i]);
  button.innerHTML='<span class="rune-glyph" aria-hidden="true"></span><span class="rune-key">'+keys[i]+'</span><span class="rune-flash" aria-hidden="true"></span>';
  button.addEventListener('click',()=>choose(i));
  $('runeBoard').append(button);return button;
 });
 let game=null,timer=0,fromFestival=false;
 const record=()=>ASTRAVALE.D().runes??={};
 const best=()=>record().best??0;
 const cap=()=>ASTRA_CAMPAIGN.complete(40)?30:18;
 const grade=()=>Math.floor(best()/6);
 const startLevels=()=>[1,7,13,19,25].filter(n=>n<=Math.min(cap(),best()+1));
 const available=()=>ASTRAVALE.unlocked()&&G.scene?.type==='astra'&&!RUN&&!G.fadeDir;
 const settings=n=>{
  const ranges=[[3,4],[4,6],[6,8],[8,10],[10,12]];
  const tier=Math.floor((n-1)/6),[min,max]=ranges[tier],step=(n-1)%6;
  return {tier,length:min+Math.floor((max-min)*step/5),pool:Math.min(12,5+tier*2),
   pace:620-tier*64-step*13,reverse:n>=19&&n%2===0};
 };
 function menu(festival=false){
  if(!available())return;
  fromFestival=festival;
  const cleared=best(),start=startLevels().at(-1),stats=record();
  const choices=[
   {label:'Challenge · start at level '+start,fn:()=>open(start,false)},
   {label:'Choose a checkpoint',fn:checkpoints},
   {label:'Practice a level',fn:practice},
   {label:'How to play',fn:()=>ASTRAVALE.speak('cael','Rune Memory',
    'Watch the runes light up, then select them in order. Click, tap, or use the key shown in a tile’s corner. A reverse round asks you to start with the last rune. Challenge gives you three lives and saves your progress every six levels.',[
     {label:'Back to Rune Memory',fn:()=>menu(festival)}
    ])}
  ];
  ASTRAVALE.speak('cael',festival?'Falling Stars Rune Competition':'Rune Memory',
   grade()+' of 5 stars · best level '+cleared+(festival?' · festival best '+(stats.festivalBest??0):'')+
   (cap()<30?' · Levels 19–30 open after the Star Warden.':''),choices);
 }
 function checkpoints(){
  ASTRAVALE.speak('cael','Rune Memory checkpoints','Resume at any checkpoint you have reached.',
   [...startLevels().map(level=>({label:'Level '+level,fn:()=>open(level,false)})),
    {label:'Back to Rune Memory',fn:()=>menu(fromFestival)}]);
 }
 function practice(){
  const limit=Math.min(cap(),best()+1);
  const list=Array.from({length:Math.ceil(limit/6)},(_,i)=>i*6+1);
  ASTRAVALE.speak('cael','Practice a rune sequence','Choose a group. Practice keeps your challenge records as they are.',
   [...list.map(first=>({label:'Levels '+first+'–'+Math.min(first+5,limit),fn:()=>practiceGroup(first,limit)})),
    {label:'Back to Rune Memory',fn:()=>menu(fromFestival)}]);
 }
 function practiceGroup(first,limit){
  ASTRAVALE.speak('cael','Practice a level','Watch the pattern as many times as you want.',
   Array.from({length:Math.min(6,limit-first+1)},(_,i)=>({label:'Level '+(first+i),fn:()=>open(first+i,true)})));
 }
 function after(ms,fn){
  clearTimeout(timer);const session=game;
  timer=setTimeout(()=>{if(game===session)fn()},ms);
 }
 function message(words){$('runeInstruction').textContent=words}
 function light(i){
  for(const [j,b] of buttons.entries())b.classList.toggle('is-lit',i===j);
 }
 function showFlash(i,correct){
  const b=buttons[i],fx=b.querySelector('.rune-flash');
  b.classList.remove('rune-right','rune-wrong');
  void fx.offsetWidth;b.classList.add(correct?'rune-right':'rune-wrong');
 }
 function lifeGems(){
  const box=$('runeLives');box.replaceChildren();
  box.setAttribute('aria-label',game.practice?'Practice lives are unlimited':game.lives+' of 3 lives');
  if(game.practice){box.textContent='Practice';return}
  for(let i=0;i<3;i++){
   const gem=document.createElement('i');gem.className=i<game.lives?'rune-gem':'rune-gem is-cracked';
   gem.setAttribute('aria-hidden','true');box.append(gem);
  }
 }
 function status(){
  const s=settings(game.level);
  $('runeRank').textContent='Level '+game.level+' of 30'+(game.festival?' · Festival':'')+(s.reverse?' · Reverse order':'');
  lifeGems();
 }
 function newRound(){
  const s=settings(game.level);
  game.sequence=[];
  for(let i=0;i<s.length;i++){
   const previous=game.sequence.at(-1),draw=Math.floor(Math.random()*(s.pool-(previous===undefined?0:1)));
   game.sequence.push(previous!==undefined&&draw>=previous?draw+1:draw);
  }
  game.answer=s.reverse?[...game.sequence].reverse():[...game.sequence];
  for(const [i,b] of buttons.entries()){
   b.classList.toggle('rune-unavailable',i>=s.pool);
   b.setAttribute('aria-disabled',String(i>=s.pool));b.disabled=i>=s.pool;
   b.classList.remove('rune-right','rune-wrong');
  }
  status();showSequence();
 }
 function showSequence(){
  game.phase='show';game.index=0;light(-1);$('runeNext').hidden=true;
  message('Watch the runes…');
  const pace=$('runeSlow').checked?Math.max(780,settings(game.level).pace*1.45):settings(game.level).pace;
  let i=0;
  const step=()=>{
   if(i>=game.sequence.length){
    game.phase='input';light(-1);
    message(settings(game.level).reverse?'Repeat from the last rune.':'Repeat the sequence.');
    if(!G.touch&&document.activeElement===$('runeExit'))buttons[0].focus({preventScroll:true});
    return;
   }
   const rune=game.sequence[i++];
   light(rune);message('Watch · '+runes[rune]+' ('+i+' of '+game.sequence.length+')');sfx('blip');
   after(pace,()=>{light(-1);after($('runeSlow').checked?190:130,step)});
  };
  after(600,step);
 }
 function open(level,practiceMode){
  if(!available()||level<1||level>Math.min(cap(),best()+1))return;
  closeDialog();G.modal=true;clearKeys();
  game={level,lives:3,practice:practiceMode,festival:fromFestival,perfect:level===25,phase:'show'};
  if(!practiceMode)game.contract=VILLAGE_CONTRACTS.ticket('runes');
  $('runeSlow').checked=record().slow??ASTRA_ART.reduced.matches;
  overlay.hidden=false;$('runeExit').focus({preventScroll:true});newRound();
 }
 function leave(){
  if(!game)return;
  clearTimeout(timer);game=null;overlay.hidden=true;G.modal=false;clearKeys();
 }
 function setNext(label,fn){
  const btn=$('runeNext');btn.textContent=label;btn.hidden=false;btn.onclick=fn;btn.focus({preventScroll:true});
 }
 function progress(){
  const r=record(),previous=best(),festivalBest=r.festivalBest??0;
  if(game.level>previous){
   r.best=game.level;
   if(game.level%6===0){
    SAVE.gold+=40+5*game.level;SAVE.shards+=game.level===30?4:1;sfx('relic');
   }
  }
  if(game.festival){
   r.festivalBest=Math.max(festivalBest,game.level);
   if(game.level>=6&&r.lastFestivalPrize!==SAVE.day){
    r.lastFestivalPrize=SAVE.day;SAVE.gold+=60;
   }
  }
  if(game.level===30&&game.perfect&&!r.perfect){
   r.perfect=true;SAVE.shards+=3;
   banner('Mind Beyond the Stars','Levels 25–30 cleared without a mistake.',3);
  }
  save();
 }
 function choose(i){
  if(!game||game.phase!=='input'||buttons[i].disabled)return;
  if(game.answer[game.index]!==i){
   showFlash(i,false);sfx('slam');game.phase='pause';game.perfect=false;
   if(!game.practice)game.lives--;
   lifeGems();
   if(game.lives<=0){
    message('Challenge ended. Your best level is '+best()+'.');
    setNext('Retry from checkpoint',()=>{const n=startLevels().at(-1);leave();open(n,false)});
   }else{
    message(game.practice?'Try the pattern again.':'Wrong rune · '+game.lives+' '+(game.lives===1?'life':'lives')+' left.');
    setNext('Watch again',showSequence);
   }
   return;
  }
  showFlash(i,true);sfx('coin');
  if(++game.index<game.answer.length){message(game.index+' of '+game.answer.length+' correct');return}
  game.phase='cleared';
  if(game.practice){message('Practice complete.');setNext('Play again',newRound);return}
  progress();
  const ready=VILLAGE_CONTRACTS.result(game.contract,{level:game.level});
  const contractMessage=ready?' Contract ready to claim at the Astravale noticeboard.':'';
  if(game.level>=cap()){
   message((game.level===30?'Arcane Mind earned. · Level 30 complete.':'Level '+game.level+' complete. Advanced levels open after the Star Warden.')+contractMessage);
   setNext('Return to Cael',()=>{leave();menu(fromFestival)});
  }else{
   message('Level '+game.level+' complete.'+(game.level%6===0?' Checkpoint saved.':'')+contractMessage);
   setNext('Next level',()=>{game.level++;if(game.level===25)game.perfect=true;newRound()});
  }
 }
 $('runeExit').addEventListener('click',leave);
 $('runeSlow').addEventListener('change',()=>{record().slow=$('runeSlow').checked;save()});
 overlay.addEventListener('pointerdown',e=>e.stopPropagation());
 window.addEventListener('keydown',e=>{
  if(!game)return;
  if(e.key==='Tab'){
   const nodes=[...overlay.querySelectorAll('button:not(:disabled):not([hidden]),input')];
   const first=nodes[0],last=nodes.at(-1);
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
   return;
  }
  const i=keys.indexOf(e.key);
  if(e.key==='Escape'||i>=0){
   e.preventDefault();e.stopImmediatePropagation();
   if(e.key==='Escape')leave();else if(!e.repeat)choose(i);
  }
 },true);
 return {menu,grade,best,record,contractRound:()=>{fromFestival=false;open(1,false)}};
})();

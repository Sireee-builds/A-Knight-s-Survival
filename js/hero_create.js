/* Character creation, shown when a new game begins (the title's New Game button, or after "Erase and start over").
   - The knight turns on a lit plinth (hero_atlas.png walk frames); arrow buttons or ←/→ turn him.
   - Choose a form of address (Sir, Dame, or none) and type a name, or roll a random one. Saved as SAVE.heroTitle and
     SAVE.heroName; HERO.name() gives the full name ("Sir Rowan") for other files.
   - "Begin" fades the screen to black, shows the name and Chapter 1, starts the game underneath, and fades in.
   The name also appears on the character card, on the title's save line, and in Maud's and Hale's first words. */
const HERO=(()=>{
 const TITLES=['Sir','Dame',''];
 const NAMES=['Aldric','Rowan','Elowen','Garrick','Isolde','Tamsin','Cedric','Wynn','Osric','Maren','Edric','Linnea','Corwin','Ysolde','Alaric','Sorrel','Emeric','Gwendolyn','Halvard','Briony','Leofric','Odette','Percival','Rosalind'];
 const MAX=16;
 const name=()=>{const n=(SAVE.heroName||'').trim();if(!n)return'';const t=SAVE.heroTitle||'';return t?`${t} ${n}`:n};
 const clean=s=>s.replace(/\s+/g,' ').replace(/[^\p{L}\p{M}' .-]/gu,'').slice(0,MAX);

 /* ---------- the screen ---------- */
 const ov=document.createElement('div');ov.id='heroCreate';ov.className='overlay';ov.hidden=true;
 ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','heroCreateTitle');
 ov.innerHTML=`<div class="box plaque hc-panel">
  <header class="hc-header"><p class="hc-kicker">A new story begins</p><h2 id="heroCreateTitle">Your Knight</h2><div class="hc-rule" aria-hidden="true"><span></span></div></header>
  <div class="hc-body">
   <section class="hc-stage" aria-label="Your knight">
    <div class="hc-plinth"><canvas id="hcHero" width="224" height="192" role="img" aria-label="Your knight, in armour with a red cape and plume"></canvas></div>
    <div class="hc-turn"><button type="button" class="ghost hc-arrow" id="hcTurnL" aria-label="Turn left">‹</button><span id="hcPlate" class="hc-plate">A knight of Thornwick</span><button type="button" class="ghost hc-arrow" id="hcTurnR" aria-label="Turn right">›</button></div>
   </section>
   <section class="hc-form">
    <p class="hc-lead">Thornwick will know you by this name. Choose it well.</p>
    <fieldset class="hc-titles"><legend>Be called</legend>
     <div class="hc-seg" role="radiogroup" aria-label="Form of address">${TITLES.map((t,i)=>`<button type="button" class="ghost hc-seg-btn" role="radio" data-title="${t}" aria-checked="${i===0}">${t||'Name only'}</button>`).join('')}</div>
    </fieldset>
    <label class="hc-label" for="hcName">Name</label>
    <div class="hc-name-row"><input id="hcName" class="hc-input" type="text" maxlength="${MAX}" autocomplete="off" spellcheck="false" placeholder="Enter a name" aria-describedby="hcHint hcErr"><button type="button" class="ghost hc-dice" id="hcRandom" title="Random name" aria-label="Choose a random name">Random</button></div>
    <p class="hc-hint" id="hcHint">Up to ${MAX} letters. Spaces, apostrophes and hyphens are fine.</p>
    <p class="hc-err" id="hcErr" role="alert"></p>
    <div class="hc-actions"><button type="button" class="ghost" id="hcBack">Back</button><button type="button" class="big" id="hcBegin">Begin your story</button></div>
   </section>
  </div>
 </div>`;
 document.body.appendChild(ov);
 const veil=document.createElement('div');veil.id='fadeVeil';veil.setAttribute('aria-hidden','true');veil.innerHTML='<div class="fv-name"></div><div class="fv-sub"></div>';document.body.appendChild(veil);

 const input=$('hcName'),err=$('hcErr'),plate=$('hcPlate');
 let title='Sir',dir=0,open=false,returnTo=null,onBegin=null,raf=0,t0=0;
 const DIRS=[0,1,3,2];   // atlas rows: 0 down, 1 left, 2 right, 3 up; turning goes down → left → up → right
 function full(){const n=clean(input.value).trim();return n?(title?`${title} ${n}`:n):''}
 function syncPlate(){plate.textContent=full()||'A knight of Thornwick'}
 function setTitle(t){title=t;for(const b of ov.querySelectorAll('.hc-seg-btn'))b.setAttribute('aria-checked',String(b.dataset.title===t));syncPlate()}
 ov.querySelectorAll('.hc-seg-btn').forEach(b=>b.addEventListener('click',()=>setTitle(b.dataset.title)));
 input.addEventListener('input',()=>{const c=clean(input.value);if(c!==input.value)input.value=c;err.textContent='';input.removeAttribute('aria-invalid');syncPlate()});
 input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();begin()}});
 $('hcRandom').addEventListener('click',()=>{let n;do n=NAMES[Math.floor(Math.random()*NAMES.length)];while(n===input.value&&NAMES.length>1);input.value=n;err.textContent='';input.removeAttribute('aria-invalid');syncPlate();input.focus()});
 $('hcTurnL').addEventListener('click',()=>{dir=(dir+3)%4});$('hcTurnR').addEventListener('click',()=>{dir=(dir+1)%4});
 $('hcBack').addEventListener('click',()=>close(true));
 $('hcBegin').addEventListener('click',begin);
 ov.addEventListener('pointerdown',e=>e.stopPropagation());
 addEventListener('keydown',e=>{if(!open)return;e.stopImmediatePropagation();
  if(e.key==='Escape'){e.preventDefault();close(true);return}
  if(document.activeElement!==input&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();dir=(dir+(e.key==='ArrowLeft'?3:1))%4}
  if(e.key==='Tab'){const items=[...ov.querySelectorAll('button,input')].filter(x=>x.getClientRects().length),first=items[0],last=items[items.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}},true);

 // the knight walks in place on the plinth
 const cv=$('hcHero'),g=cv.getContext('2d');
 function paint(now){if(!open)return;raf=requestAnimationFrame(paint);const img=typeof HERO_IMG!=='undefined'?HERO_IMG:null;g.clearRect(0,0,224,192);
  if(!img||!img.naturalWidth)return;g.imageSmoothingEnabled=false;const col=[0,1,2,1][Math.floor((now-t0)/220)%4];g.drawImage(img,col*224,DIRS[dir]*192,224,192,0,0,224,192)}

 function show(cb){if(open)return;onBegin=cb;returnTo=document.activeElement;open=true;ov.hidden=false;err.textContent='';input.removeAttribute('aria-invalid');
  input.value=(SAVE.heroName||'');setTitle(SAVE.heroTitle??'Sir');dir=0;syncPlate();clearKeys();t0=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(paint);
  setTimeout(()=>input.focus({preventScroll:true}),30)}
 function close(back){if(!open)return;open=false;ov.hidden=true;cancelAnimationFrame(raf);clearKeys();if(back&&returnTo?.isConnected)returnTo.focus({preventScroll:true})}
 function begin(){const n=clean(input.value).trim();
  if(n.replace(/[^\p{L}]/gu,'').length<2){err.textContent=n?'Use at least two letters.':'Enter a name for your knight, or choose Random.';input.setAttribute('aria-invalid','true');input.focus();return}
  SAVE.heroName=n;SAVE.heroTitle=title;save();const who=name();close(false);sfx('bless');
  fadeIn(who,()=>{if(onBegin)onBegin()})}

 /* ---------- the fade into the game ---------- */
 const slow=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function fadeIn(who,startGame){veil.querySelector('.fv-name').textContent=who;const ch=typeof MAIN_STORY!=='undefined'&&MAIN_STORY.current?MAIN_STORY.current():null;veil.querySelector('.fv-sub').textContent=ch?`Chapter ${ch.n} · ${ch.title}`:'Chapter 1 · The Spire Wakes';
  const r=slow(),toBlack=r?150:700,hold=r?600:1500,toGame=r?200:1300;
  veil.style.transitionDuration=toBlack+'ms';veil.classList.add('is-on');
  setTimeout(()=>{veil.classList.add('show-text');startGame();G.modal=true;   // the game starts under the veil; no input until it lifts
   if(typeof snapCamera==='function')snapCamera();                             // the village fills the screen as the veil lifts
   setTimeout(()=>{veil.classList.remove('show-text');veil.style.transitionDuration=toGame+'ms';veil.classList.remove('is-on');
    setTimeout(()=>{G.modal=false;clearKeys();banner('Thornwick','Welcome home, '+who,2.6);
     if(freshStart()&&$('dlg').hidden)setTimeout(()=>{if(!G.modal&&freshStart())dialog('Elder Maud',`Over here, by the well, ${SAVE.heroName}! Come and talk to me before you go anywhere.`,[{label:'Coming.'}])},500)},toGame)},hold)},toBlack)}

 /* ---------- the name on the character card ---------- */
 const card=$('charCard'),main=card?.querySelector('.cc-main');let nameEl=null;
 if(main){nameEl=document.createElement('span');nameEl.className='cc-name';main.prepend(nameEl)}
 let lastName=null;setInterval(()=>{const n=name();if(n!==lastName&&nameEl){lastName=n;nameEl.textContent=n;nameEl.hidden=!n}},400);

 return{show,close,name,isOpen:()=>open,fadeIn};
})();

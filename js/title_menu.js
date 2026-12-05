/* The title screen's main menu: Continue (with a line about the save), New Game, How to Play, Settings and Credits.
   - With no progress, the big button reads "New Game" and the separate New Game button stays hidden.
   - New Game over an existing save asks first, then erases the save and reloads the page into a fresh start, so
     every system begins from a clean slate. Loaded last (after session_save.js, which handles Continue). */
const TITLE_MENU=(()=>{
 const NEW_FLAG='ks-start-new-game';
 const start=$('startBtn'),info=$('titleSaveInfo'),newBtn=$('titleNewBtn');
 const hasSession=()=>typeof SESSION_SAVE!=='undefined'&&SESSION_SAVE.valid(SAVE.session);
 const hasProgress=()=>!!(SAVE.metMaud||(SAVE.runs||0)>0||(SAVE.level||1)>1||hasSession());
 function saveLine(){const who=typeof HERO!=='undefined'?HERO.name():'',bits=who?[who,`Level ${SAVE.level||1}`]:[`Level ${SAVE.level||1}`];if(SAVE.day)bits.push(`Day ${SAVE.day}`);
  if(typeof MAIN_STORY!=='undefined'){const c=MAIN_STORY.current();bits.push(c?`Chapter ${c.n}: ${c.title}`:'Main story complete')}
  bits.push(`${SAVE.gold||0} crowns`);return bits.join(' · ')}
 function refresh(){const has=hasProgress();
  start.textContent=DEV_MODE_ACTIVE?'Continue Dev Mode':has?'Continue':'New Game';start.setAttribute('aria-label',DEV_MODE_ACTIVE?'Continue Dev Mode':has?'Continue your game':'Start a new game');
  newBtn.hidden=DEV_MODE_ACTIVE||!has;info.hidden=!has;if(has)info.textContent=saveLine()}

 /* ---------- small panels on the title: confirm a new game, and the credits ---------- */
 function panel(id,label,html){const ov=document.createElement('div');ov.id=id;ov.className='overlay title-panel';ov.hidden=true;
  ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby',id+'Title');
  ov.innerHTML=`<div class="box plaque"><h2 id="${id}Title">${label}</h2><div class="title-rule" aria-hidden="true"><span></span></div>${html}</div>`;
  document.body.appendChild(ov);return ov}
 const confirmOv=panel('newGameConfirm','Start a new game?',`<p class="title-panel-text">Your knight, gear, crowns, quests, trophies and story progress will be erased. This can’t be undone.</p>
  <div class="title-panel-actions"><button type="button" class="ghost" id="newGameKeep">Keep my save</button><button type="button" class="big" id="newGameErase">Erase and start over</button></div>`);
 const creditsOv=panel('credits','Credits',`<dl class="credits-list">
  <div><dt>Created by</dt><dd>Sire</dd></div>
  <div><dt>Game design and original art</dt><dd>Sire</dd></div>
  <div><dt>Generated artwork</dt><dd>Made from Sire’s designs with Codex and ChatGPT, by OpenAI</dd></div>
  <div><dt>Music and sound</dt><dd>Composed in code with the Web Audio API, with recorded farm sounds</dd></div>
  <div><dt>Fonts</dt><dd>Grenze Gotisch, Pixelify Sans and Alegreya Sans, under the SIL Open Font License</dd></div>
  <div><dt>Built with help from</dt><dd>Claude, by Anthropic · Codex, by OpenAI · Antigravity, by Google</dd></div>
 </dl><p class="title-panel-text credits-thanks">Thank you for playing.</p>
 <div class="title-panel-actions"><button type="button" class="ghost" id="creditsClose">Back</button></div>`);
 let openOv=null,returnTo=null;
 function show(ov,focusId){if(openOv)return;returnTo=document.activeElement;openOv=ov;ov.hidden=false;clearKeys();$(focusId).focus({preventScroll:true})}
 function hide(){if(!openOv)return;openOv.hidden=true;openOv=null;clearKeys();if(returnTo?.isConnected)returnTo.focus({preventScroll:true})}
 for(const ov of[confirmOv,creditsOv])ov.addEventListener('click',e=>{if(e.target===ov)hide()});
 addEventListener('keydown',e=>{if(!openOv)return;e.stopImmediatePropagation();
  if(e.key==='Escape'){e.preventDefault();hide();return}
  if(e.key==='Tab'){const items=[...openOv.querySelectorAll('button')].filter(b=>b.getClientRects().length),first=items[0],last=items[items.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}},true);

 /* ---------- the buttons ---------- */
 newBtn.addEventListener('click',()=>show(confirmOv,'newGameKeep'));
 $('newGameKeep').addEventListener('click',hide);
 $('newGameErase').addEventListener('click',()=>{
  // a fresh save in place first (so the checkpoint written on page exit can only write the fresh one), then reload
  SAVE=Object.assign({},DEF_SAVE);
  try{localStorage.setItem(GAME_SAVE_KEY,JSON.stringify(SAVE))}catch(e){}
  try{sessionStorage.setItem(NEW_FLAG,'1')}catch(e){}
  hide();location.reload()});
 $('titleHelpBtn').addEventListener('click',()=>{if(typeof HOWTO!=='undefined')HOWTO.open()});
 $('titleCreditsBtn').addEventListener('click',()=>show(creditsOv,'creditsClose'));
 $('creditsClose').addEventListener('click',hide);

 // a new game opens character creation first (hero_create.js); its "Begin" presses the start button for real
 let bypass=false;
 // (a save without a name, from before names existed or left unnamed, asks for one too; the save itself is kept)
 const named=()=>!!String(SAVE.heroName||'').trim();
 start.addEventListener('click',e=>{if(bypass){bypass=false;return}if((hasProgress()&&named())||typeof HERO==='undefined')return;
  e.preventDefault();e.stopImmediatePropagation();HERO.show(()=>{bypass=true;start.click()})},true);

 refresh();
 // after "Erase and start over" the page reloads straight into character creation
 let fresh=false;try{fresh=sessionStorage.getItem(NEW_FLAG)==='1';sessionStorage.removeItem(NEW_FLAG)}catch(e){}
 if(fresh&&!hasProgress())setTimeout(()=>{if(!G.started)start.click()},60);
 return{refresh,hasProgress,get openPanel(){return openOv?openOv.id:null}};
})();

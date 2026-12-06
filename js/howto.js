/* How to Play: one wide screen, everything visible at once (no folding sections).
   Every control on the keyboard and on touch screens, then a guide to how the game works: the Spire, blessings,
   fighting, growing stronger, Thornwick, your cottage, day and night, the Thornwood, the Endless Halls and saving.
   Opened from the title's How to Play button and the pause menu. Edit GUIDE and KEYS below to change what it teaches. */
const HOWTO=(()=>{
 const KEYS=[
  [['W','A','S','D'],'or arrow keys','Move'],
  [['J'],'or left click','Strike. Every third strike in a row is a heavy blow'],
  [['Space'],'Shift or K','Roll out of the way of attacks'],
  [['R'],'L or right click','Spin: hit everything around you, then wait for it to recharge'],
  [['Q'],'','Drink a healing draught'],
  [['E'],'F or Enter','Talk, open, pick up and use things'],
  [['I'],'','Equipment, level and stat points'],
  [['B'],'','Bag: everything you carry'],
  [['N'],'','Quest journal'],
  [['C'],'','Chronicle: the main story'],
  [['Tab'],'in the Thornwood','Forest map'],
  [['M'],'','Music on or off'],
  [['1','–','9'],'in a conversation','Choose an answer'],
  [['Esc'],'or P','Pause, or step back out of a menu']];
 const TOUCH=['Start dragging anywhere on the left side to move. The stick disappears when you lift your finger.','Tap or hold Strike to swing. Tapping the right side of the field also strikes during combat.','Use Roll, Spin and the draught icon on the right to dodge, use your skill or heal. Interact appears when you are near something usable.','Tap the character card for Equipment, and the story line under it for the Chronicle.'];
 const GUIDE=[
  {t:'Your goal',p:['The Spire of Mournhold woke the night you did, and its curse creeps toward Thornwick. Go down, grow stronger, and break it.','Press C for the Chronicle to see the main story chapter by chapter. When Captain Hale has news, a mark floats over his head.']},
  {t:'Expeditions into the Spire',p:['Captain Hale sees you off at the north gate. The Spire has three acts: the Gloomhalls, the Drowned Crypts and the Hollow Throne. Each act has three halls, then a bastion.','At a bastion, guard the Heartstone through three waves. If it shatters, the expedition ends.','If you fall, or retreat from the pause menu, you wake in Thornwick and keep the crowns and iron shards you carried.']},
  {t:'Blessings',p:['Clearing halls and holding waves lets you choose a blessing: a power that lasts until the expedition ends. Mix them. Some grow stronger when you take them again.','Sister Ilse’s Dawn Prayer grants one before you even reach the first hall.']},
  {t:'Fighting well',p:['Roll through attacks instead of trading blows. Strike in threes to land the heavy blow, and spin when you are surrounded.','Shieldbearers block from the front: get behind them, or break the guard with a heavy blow or a spin. Bloaters burst into poison, so step back. Shades vanish and strike from behind. Gargoyles sleep as statues until you come close.','Drink a draught (Q) before your health runs low. You can only carry a few.']},
  {t:'Growing stronger',p:['Defeating foes gives experience. Each level, up to 60, gives 3 points for Strength, Vitality, Agility and Focus on the Equipment screen (I).','Weapons and armour drop with rarities and traits. Wear the best, salvage the rest. Brannoc’s forge turns iron shards into better steel.','Relics are lasting charms. You can wear two (three after your first victory). Swap them at the relic table in your cottage.']},
  {t:'Thornwick',p:['Villagers ask for help. You can take up to three quests at a time. The journal (N) tracks them, and the noticeboard by the shed suggests what to do next.','Talk to people each day to raise their friendship. At 6 hearts they bring you a gift, and at 12 they grant a lasting favour.','Mira sells draughts. Brannoc forges. Tobin serves stew and dice at the Drowsy Wyvern. Sister Ilse lights candles that let you carry more draughts. Corin and Ada in Eastward sell weapons and armour.']},
  {t:'Your cottage',p:['Sleep in your bed to rest until morning or nap until evening. The ledger buys upgrades for the house, and each one helps on the road.','The relic table holds your relics, the Trophy Hall shows what you have earned, and the decoration chest lets you arrange the room.']},
  {t:'Your farm',p:['The fenced plot across the road from your chickens is yours. Press E on a bed to till it, plant, water, harvest or clear it. Crops grow one day for each day you water them, and wither after two dry days. Refill your can at the trough inside the gate.','Mira sells seeds and chicken grain. Fill the coop’s feeder and the hens lay by morning. Ship produce in the crate for crowns, or ask Tobin to cook a meal that helps on your next expedition. Chase off crows before 13:00.']},
  {t:'Day and night',p:['A full day passes in about ten minutes of play. From 20:00 to 07:00 villagers are home, the village lights its lamps, and the forest changes.','Some things happen only at night, like moonpetals opening in the Mistfen. Rest at a campfire to wait for dark.']},
  {t:'The Thornwood',p:['The west gate opens in Chapter 2. A trip into the forest is a foray. Falling or walking home ends it, and you keep your loot, experience and gear.','Each campfire heals you once per foray, and lets you travel to the other fires you have found. Press Tab for the forest map.']},
  {t:'The Endless Halls',p:['After your first expedition, ask Captain Hale about the Endless Halls: one hall, wave after wave. A boss comes every fifth wave. Your best wave is remembered.']},
  {t:'Saving',p:['The game saves by itself all the time. Continue on the title screen picks up exactly where you left off.','Saves live in this browser. Clearing the browser’s site data, or New Game, erases them.']}];
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const ov=document.createElement('div');ov.id='howto';ov.className='overlay';ov.hidden=true;
 ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','howtoTitle');
 ov.innerHTML=`<div class="box plaque howto-panel">
  <header class="howto-header"><h2 id="howtoTitle">How to Play</h2><button type="button" class="ghost" id="howtoCloseBtn">Back</button></header>
  <div class="howto-rule" aria-hidden="true"><span></span></div>
  <div class="howto-scroll">
   <section class="howto-controls" aria-labelledby="howtoKeysTitle">
    <h3 id="howtoKeysTitle">Controls</h3>
    <div class="howto-controls-grid">
     <dl class="howto-keys">${KEYS.map(([k,alt,what])=>`<div class="howto-key"><dt>${k.map(x=>x==='–'?'<span class="howto-dash">–</span>':`<kbd>${esc(x)}</kbd>`).join('')}${alt?`<span class="howto-alt">${esc(alt)}</span>`:''}</dt><dd>${esc(what)}</dd></div>`).join('')}</dl>
     <div class="howto-touch"><h4>On touch screens</h4><ul>${TOUCH.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>
    </div>
   </section>
   <section class="howto-guide" aria-labelledby="howtoGuideTitle">
    <h3 id="howtoGuideTitle">Guide to Thornwick and the Spire</h3>
    <div class="howto-cards">${GUIDE.map(g=>`<article class="howto-card"><h4>${esc(g.t)}</h4>${g.p.map(p=>`<p>${esc(p)}</p>`).join('')}</article>`).join('')}</div>
   </section>
  </div>
 </div>`;
 document.body.appendChild(ov);
 let isOpen=false,fromPause=false,prevModal=false,returnTo=null;
 function open(){if(isOpen)return;returnTo=document.activeElement;fromPause=!$('pause').hidden;prevModal=G.modal;if(fromPause)$('pause').hidden=true;
  isOpen=true;G.modal=true;clearKeys();ov.hidden=false;const sc=ov.querySelector('.howto-scroll');if(sc)sc.scrollTop=0;$('howtoCloseBtn').focus({preventScroll:true})}
 function close(){if(!isOpen)return;isOpen=false;ov.hidden=true;G.modal=prevModal;clearKeys();if(fromPause)$('pause').hidden=false;if(returnTo?.isConnected)returnTo.focus({preventScroll:true})}
 $('howtoCloseBtn').addEventListener('click',close);
 ov.addEventListener('click',e=>{if(e.target===ov)close()});ov.addEventListener('pointerdown',e=>e.stopPropagation());
 addEventListener('keydown',e=>{if(!isOpen)return;e.stopImmediatePropagation();
  if(e.key==='Escape'){e.preventDefault();close();return}
  if(e.key==='Tab'){e.preventDefault();$('howtoCloseBtn').focus()}},true);
 // the pause menu gets a How to Play button, under Settings
 {const set=$('pauseSettingsBtn');if(set){const b=document.createElement('button');b.className=set.className;b.id='pauseHowtoBtn';b.textContent='How to Play';b.addEventListener('click',open);set.after(b)}}
 return{open,close,isOpen:()=>isOpen,KEYS,GUIDE};
})();

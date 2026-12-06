/* The Settings screen (title and pause menu): audio, graphics and performance, display, interface and gameplay.
   Choices are kept in this browser (localStorage 'ks-settings-v1', volumes in sound.js's own 'ravenmoor-audio'),
   separately from the game save, so New Game keeps them. The engine reads GFX in game.js; the rest is applied here. */
const SETTINGS=(()=>{
 const KEY='ks-settings-v1';
 const DEF={quality:'high',fpsCap:0,showFps:false,camera:'normal',brightness:100,shake:'full',hitPause:true,damageNumbers:true,
  textSize:'normal',storyTracker:true,autoPause:true,bgMute:true,touch:'auto'};
 // a system that asks for reduced motion starts with lighter screen shake (the player can still change it)
 try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)DEF.shake='reduced'}catch(e){}
 const st=Object.assign({},DEF);try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
 const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
 const QUALITY={high:{dprCap:2,parts:1},balanced:{dprCap:1.5,parts:0.7},smooth:{dprCap:1,parts:0.4}};
 const CAMERA={close:1.12,normal:1,far:0.88};
 const SHAKE={full:1,reduced:0.45,off:0};
 const pref=()=>SOUND.pref;

 /* ---------- applying the settings ---------- */
 function apply(){const q=QUALITY[st.quality]||QUALITY.high;GFX.dprCap=q.dprCap;GFX.parts=q.parts;GFX.zoom=CAMERA[st.camera]||1;GFX.fpsCap=+st.fpsCap||0;GFX.autoPause=st.autoPause;
  resize();
  cv.style.filter=st.brightness===100?'':`brightness(${st.brightness/100})`;
  document.body.dataset.textSize=st.textSize;
  document.body.classList.toggle('hide-story-track',!st.storyTracker);
  fps.hidden=!st.showFps;
  // Always shows the touch buttons now; going back to Auto hides them again (a real touch shows them once more)
  if(st.touch==='always'){if(!G.touch&&typeof enableTouch==='function'){enableTouch();forcedTouch=true}}
  else if(forcedTouch){forcedTouch=false;if(!matchMedia('(pointer:coarse)').matches)disableTouch()}}
 let forcedTouch=false;
 // screen shake, hit pause and damage numbers wrap the engine's own functions
 const sh=shake;shake=function(a){return sh.call(this,a*(SHAKE[st.shake]??1))};
 const up=update;update=function(){if(!st.hitPause)G.hitstop=0;return up.apply(this,arguments)};
 const ft=ftext;ftext=function(x,y,txt){if(!st.damageNumbers&&/^[-+]?\d+!?$/.test(String(txt)))return;return ft.apply(this,arguments)};
 // quiet while the game is in the background
 let mutedByUs=false;
 document.addEventListener('visibilitychange',()=>{if(!AU.ctx)return;
  if(document.hidden&&st.bgMute&&AU.ctx.state==='running'){AU.ctx.suspend();mutedByUs=true}
  else if(!document.hidden&&mutedByUs){AU.ctx.resume();mutedByUs=false}});
 // an optional frame-rate meter
 const fps=document.createElement('div');fps.id='fpsMeter';fps.hidden=true;fps.setAttribute('aria-hidden','true');document.body.appendChild(fps);
 // it counts the frames the game actually draws (GFX.frames, from game.js), so a frame-rate limit shows up in it
 {let f0=GFX.frames||0,t0=performance.now();setInterval(()=>{const now=performance.now(),f=GFX.frames||0;if(!fps.hidden)fps.textContent=Math.round((f-f0)*1000/(now-t0))+' FPS';f0=f;t0=now},500)}

 /* ---------- the screen ---------- */
 const SECTIONS=[
  {title:'Audio',rows:[
   {k:'master',label:'Master volume',desc:'Everything you hear.',type:'vol'},
   {k:'music',label:'Music',desc:'A theme for every village, its chapters and its bosses. M turns it on and off.',type:'vol'},
   {k:'sfx',label:'Sound effects',desc:'Swords, footsteps, spells and the world around you.',type:'vol'},
   {k:'bgMute',label:'Mute in the background',desc:'Go quiet when you switch to another window or tab.',type:'toggle'}]},
  {title:'Graphics and performance',rows:[
   {k:'quality',label:'Graphics quality',desc:'Balanced and Smooth draw fewer pixels and particles, so the game runs better on older computers and phones.',type:'seg',opts:[['high','High'],['balanced','Balanced'],['smooth','Smooth']]},
   {k:'fpsCap',label:'Frame rate limit',desc:'A limit saves battery and keeps the fans quiet. No limit is smoothest.',type:'seg',opts:[[0,'No limit'],[60,'60'],[30,'30']]},
   {k:'showFps',label:'Show frame rate',desc:'A small counter in the corner of the screen.',type:'toggle'}]},
  {title:'Display and effects',rows:[
   {k:'camera',label:'Camera distance',desc:'Close shows your knight bigger. Far shows more of the world.',type:'seg',opts:[['close','Close'],['normal','Normal'],['far','Far']]},
   {k:'brightness',label:'Brightness',desc:'Lighten dark halls and nights, or darken a bright screen.',type:'range',min:70,max:130,step:5,unit:'%'},
   {k:'shake',label:'Screen shake',desc:'How much the screen shakes on heavy hits and explosions.',type:'seg',opts:[['full','Full'],['reduced','Reduced'],['off','Off']]},
   {k:'hitPause',label:'Hit pause',desc:'A split-second freeze when a strike lands, to make hits feel heavy.',type:'toggle'},
   {k:'damageNumbers',label:'Damage numbers',desc:'Numbers that rise when you deal or take damage, or heal.',type:'toggle'}]},
  {title:'Interface',rows:[
   {k:'textSize',label:'Text size',desc:'Dialogue, menus and the quest journal.',type:'seg',opts:[['normal','Normal'],['large','Large'],['larger','Larger']]},
   {k:'storyTracker',label:'Story tracker',desc:'Your next main story step, under the character card.',type:'toggle'},
   {k:'touch',label:'Touch buttons',desc:'Auto shows them when you first touch the screen. Always shows them from the start.',type:'seg',opts:[['auto','Auto'],['always','Always']]}]},
  {title:'Gameplay',rows:[
   {k:'autoPause',label:'Pause when you look away',desc:'Pause an expedition when the game’s window or tab loses focus.',type:'toggle'}]}];
 const body=$('settingsBody');
 const val=r=>r.type==='vol'?Math.round((r.k==='master'?(pref().master??1):pref()[r.k])*100):st[r.k];
 function control(r){const id='set_'+r.k;
  if(r.type==='vol'||r.type==='range'){const min=r.min??0,max=r.max??100,step=r.step??5,unit=r.unit??'%';
   return`<div class="set-slide"><input type="range" id="${id}" data-k="${r.k}" min="${min}" max="${max}" step="${step}" value="${val(r)}" style="--p:${(val(r)-min)/(max-min)*100}%" aria-describedby="${id}_d"><output for="${id}" id="${id}_o">${val(r)}${unit}</output></div>`}
  if(r.type==='toggle')return`<button type="button" class="set-toggle" id="${id}" data-k="${r.k}" aria-pressed="${!!st[r.k]}" aria-describedby="${id}_d"><span class="set-knob" aria-hidden="true"></span><span class="set-on">${st[r.k]?'On':'Off'}</span></button>`;
  return`<div class="set-seg" role="radiogroup" aria-labelledby="${id}_l" aria-describedby="${id}_d">${r.opts.map(([v,l])=>`<button type="button" class="set-seg-btn" role="radio" data-k="${r.k}" data-v="${v}" aria-checked="${String(st[r.k])===String(v)}">${l}</button>`).join('')}</div>`}
 function render(){body.innerHTML=SECTIONS.map(s=>`<section class="set-sec"><h3>${s.title}</h3>${s.rows.map(r=>`<div class="set-row"><div class="set-text"><span class="set-label" id="set_${r.k}_l">${r.label}</span><span class="set-desc" id="set_${r.k}_d">${r.desc}</span></div><div class="set-ctl">${control(r)}</div></div>`).join('')}</section>`).join('')
  +'<div class="set-foot"><button type="button" class="ghost" id="settingsReset">Restore defaults</button></div>';
  if(typeof GAME_UI!=='undefined')GAME_UI.decorate(body)}
 function rowOf(k){for(const s of SECTIONS)for(const r of s.rows)if(r.k===k)return r}
 body.addEventListener('input',e=>{const el=e.target;if(el.type!=='range')return;const r=rowOf(el.dataset.k),v=+el.value;
  const o=document.getElementById(el.id+'_o');if(o)o.textContent=v+(r.unit??'%');
  const lo=r.min??0,hi=r.max??100;el.style?.setProperty?.('--p',(v-lo)/(hi-lo)*100+'%');   // the brass fill in the groove
  if(r.type==='vol'){pref()[r.k]=v/100;if(r.k!=='master')AU.on=true;SOUND.savePref();SOUND.applyVol();if(r.k==='music')for(const k in SOUND.FILES?.music||{})SOUND.FILES.music[k].volume=pref().music}
  else{st[r.k]=v;store();apply()}});
 body.addEventListener('change',e=>{if(e.target.type==='range'&&rowOf(e.target.dataset.k)?.k==='sfx')sfx('blip')});
 body.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='settingsReset'){Object.assign(st,DEF);store();Object.assign(pref(),{master:1,music:0.55,sfx:0.8});SOUND.savePref();SOUND.applyVol();apply();render();$('settingsReset')?.focus();sfx('blip');return}
  const k=b.dataset.k;if(!k)return;
  if(b.classList.contains('set-toggle')){st[k]=!st[k];b.setAttribute('aria-pressed',String(st[k]));b.querySelector('.set-on').textContent=st[k]?'On':'Off'}
  else if(b.classList.contains('set-seg-btn')){const raw=b.dataset.v;st[k]=typeof DEF[k]==='number'?+raw:raw;for(const x of b.parentElement.querySelectorAll('.set-seg-btn'))x.setAttribute('aria-checked',String(x===b))}
  store();apply();sfx('blip')});
 // refresh the values each time the screen opens (M can change the music while it is closed)
 new MutationObserver(()=>{if(!$('settings').hidden){const f=document.activeElement;render();if(f&&f.id==='settingsCloseBtn')f.focus({preventScroll:true})}}).observe($('settings'),{attributes:true,attributeFilter:['hidden']});
 render();apply();
 return{st,apply,render,DEF};
})();

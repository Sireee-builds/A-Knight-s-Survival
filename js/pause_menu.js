/* The pause menu, regrouped so it stays short. Other files still add their own buttons (with their own actions);
   this file, loaded last, moves them into place:
     Resume                                  (big)
     Bag · Equipment · Journal · Chronicle · Friends   (small tiles with their keys; Forest map or Road map joins out in the wild)
     Settings · How to Play
     Retreat to Thornwick (only on an expedition) · Save and quit to title
   Relics is left out: the relic slots on the Equipment screen do the same job. */
const PAUSE_MENU=(()=>{
 const box=document.querySelector('#pause .box'),col=box?.querySelector('.col');if(!box||!col)return null;
 const byText=t=>[...col.querySelectorAll('button')].find(b=>b.textContent.trim()===t);
 const QUICK=[['Bag',byText('Bag'),'B'],['Equipment',$('equipPauseBtn'),'I'],['Journal',$('journalBtn'),'N'],['Chronicle',$('chronicleBtn'),'C'],['Friends',$('friendsBtn'),''],['Forest map',$('forestMapBtn'),'Tab'],['Road map',$('roadMapBtn'),'Tab'],['Reedhaven map',$('reedMapBtn'),'Tab']];
 const quick=document.createElement('div');quick.className='pause-quick';quick.setAttribute('role','group');quick.setAttribute('aria-label','Your things');
 for(const[label,b,key]of QUICK){if(!b)continue;b.classList.add('pause-tile');b.classList.remove('big');b.textContent='';
  const l=document.createElement('span');l.className='pause-tile-l';l.textContent=label;b.append(l);
  if(key){const k=document.createElement('kbd');k.textContent=key;k.setAttribute('aria-hidden','true');b.append(k);b.setAttribute('aria-keyshortcuts',key)}
  quick.append(b)}
 const pair=document.createElement('div');pair.className='pause-pair';
 for(const id of['pauseSettingsBtn','pauseHowtoBtn'])if($(id))pair.append($(id));
 const foot=document.createElement('div');foot.className='pause-foot';
 const quit=document.createElement('button');quit.type='button';quit.className='ghost';quit.id='pauseQuitBtn';quit.textContent='Save and quit to title';
 quit.addEventListener('click',()=>{if(!quit.dataset.c){quit.dataset.c='1';quit.textContent='Tap again to quit (your game is saved)';return}
  try{if(typeof SESSION_SAVE!=='undefined')SESSION_SAVE.flush();else save()}catch(e){}location.reload()});
 if($('abandonBtn'))foot.append($('abandonBtn'));foot.append(quit);
 const relic=$('relicBtn');if(relic)relic.hidden=true;   // reachable from the Equipment screen's relic slots
 // order: Resume, the tiles, the pair, then the two ways out
 col.append($('resumeBtn'),quick,pair,foot);
 for(const b of[...col.children])if(b.tagName==='BUTTON'&&b.id!=='resumeBtn'&&b!==relic)b.hidden=true;   // anything left over from older layouts
 // reset the quit confirmation whenever the menu opens
 new MutationObserver(()=>{if(!$('pause').hidden){quit.dataset.c='';quit.textContent='Save and quit to title'}}).observe($('pause'),{attributes:true,attributeFilter:['hidden']});
 return{quick,pair,foot};
})();

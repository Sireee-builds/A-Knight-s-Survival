/* Local title entry and shared settings. Settings preserve the pause state. */
(()=>{'use strict';
 const title=$('title'),controls=$('titleControls'),settings=$('settings');
 let returnTo=null,fromPause=false,previousModal=false;
 function openSettings(){
  if(!settings.hidden)return;
  returnTo=document.activeElement;fromPause=!$('pause').hidden;previousModal=G.modal;
  if(fromPause)$('pause').hidden=true;
  clearKeys();G.modal=true;settings.hidden=false;$('settingsCloseBtn').focus({preventScroll:true});
 }
 function closeSettings(){
  if(settings.hidden)return;
  settings.hidden=true;controls.open=false;G.modal=previousModal;clearKeys();
  if(fromPause)$('pause').hidden=false;
  if(returnTo?.isConnected)returnTo.focus({preventScroll:true});
 }
 $('titleSettingsBtn').addEventListener('click',openSettings);
 $('pauseSettingsBtn').addEventListener('click',openSettings);
 $('settingsCloseBtn').addEventListener('click',closeSettings);
 settings.addEventListener('click',e=>{if(e.target===settings)closeSettings()});
 addEventListener('keydown',e=>{
  if(settings.hidden)return;
  e.stopImmediatePropagation();
  if(e.key==='Escape'){e.preventDefault();closeSettings();return}
  if(e.key==='Tab'){
   const items=[...settings.querySelectorAll('button:not(:disabled),summary,[href],[tabindex="0"]')].filter(el=>el.getClientRects().length);
   const first=items[0],last=items[items.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  }
 },true);
 title.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')enableTouch()});
 document.getElementById('startBtn').addEventListener('click',()=>{controls.open=false;clearKeys()});
})();

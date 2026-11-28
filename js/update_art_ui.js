/* Local PNG artwork in the existing interfaces; all interaction stays in its original module. */
(()=>{
 const style=document.createElement('style');
 style.textContent=`.update-art-icon{display:inline-block;flex:none;width:32px;height:32px;vertical-align:middle;background-repeat:no-repeat;image-rendering:pixelated}#dlg .l>.update-art-icon{width:28px;height:28px;margin-right:9px}.eq-attr>.update-art-icon{width:28px;height:28px}.eq-ico.update-art-icon{width:40px;height:40px}.hall-shield.has-art{position:relative;display:block;flex:none;width:40px;height:40px;background:none;border:0;clip-path:none;box-shadow:none}.hall-shield.has-art:before,.hall-shield.has-art:after{display:none}.hall-shield .trophy-base{position:absolute;inset:0;width:40px;height:40px}.hall-shield .trophy-emblem{position:absolute;left:10px;top:11px;width:20px;height:20px}`;
 document.head.append(style);
 style.textContent+=`#hall .hall-shield.has-art,#hall .is-on .hall-shield.has-art{width:40px;height:40px;background:none;clip-path:none;box-shadow:none;border:0;filter:none}#hall .hall-shield.has-art:before,#hall .hall-shield.has-art:after{display:none}`;
 style.textContent+=`#hall .hall-shield.has-art,#hall .is-on .hall-shield.has-art{width:48px;height:48px}#hall .hall-shield .trophy-base{width:48px;height:48px}#hall .hall-shield .trophy-emblem{width:26px;height:26px;left:11px;top:15px;opacity:.72}#hall .is-on .hall-shield .trophy-emblem{opacity:1}#hall .hall-t{opacity:1}#hall .hall-t:not(.is-on) .hall-name{color:#b8ab98}`;
 const previous=dialog;
 dialog=function(name,text,options,sub){
  const portrait=document.querySelector('.npcPortrait');
  if(portrait){portrait.style.backgroundImage='';portrait.style.backgroundSize=''}
  const r=previous.apply(this,arguments);
  if(name==='Wolf-Fang Charm')$('dlgName').insertAdjacentHTML('afterbegin',(UPDATE_ART.icon('ui_relic_fang',0)||UPDATE_ART.icon('relic_fang',0)));
  const names=['Wenna the Trapper','Brother Aldous','Teo'],p=names.indexOf(name);
  if(portrait&&p>=0&&UPDATE_ART.has('portraits_tw')){
   const idx=p===2&&SAVE.tw?.briar&&SAVE.tw?.teo==='spared'?3:p;
   portrait.hidden=false;portrait.style.backgroundImage='url(assets/updates/portraits_tw.png)';portrait.style.backgroundSize='400% 100%';portrait.style.backgroundPosition=idx*100/3+'% 0';
  }
  for(const el of $('dlgOpts').querySelectorAll('.l')){
   let icon='';const label=el.textContent;
   if(name==='Home ledger'){const i=HOME.UP.findIndex(u=>label.includes(u.name));if(i>=0)icon=UPDATE_ART.icon('home_upgrades',i)}
   else if(/Wolf-Fang Charm/i.test(label))icon=(UPDATE_ART.icon('ui_relic_fang',0)||UPDATE_ART.icon('relic_fang',0));
   else if(/Wolfbane oil/i.test(label))icon=UPDATE_ART.icon('tw_items',1);
   else if(/fur lining/i.test(label))icon=UPDATE_ART.icon('tw_items',2);
   else if(/satchel/i.test(label))icon=UPDATE_ART.icon('tw_items',3);
   else if(/letter/i.test(label))icon=UPDATE_ART.icon('tw_items',4);
   else if(/flask/i.test(label))icon=UPDATE_ART.icon('tw_items',5);
   if(icon)el.insertAdjacentHTML('afterbegin',icon);
  }
  return r;
 };
})();

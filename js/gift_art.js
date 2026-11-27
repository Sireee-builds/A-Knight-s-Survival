/* Generated gift artwork replaces the platform emoji without changing reward callbacks. */
(()=>{
 UPDATE_ART.register('ui_gift_reward',[96,96],[1,1],'assets/ui/gift_reward.png');
 const style=document.createElement('style');style.textContent='.gift-reward-icon{display:inline-block;width:26px;height:26px;flex:none;vertical-align:middle;margin-right:7px;background:url(assets/ui/gift_reward.png) center/contain no-repeat;image-rendering:pixelated}#dlg .l:has(>.gift-reward-icon){display:flex;align-items:center;gap:0}';document.head.append(style);
 const previous=dialog;dialog=function(){const r=previous.apply(this,arguments);for(const el of $('dlgOpts').querySelectorAll('.l'))if(el.textContent.includes('🎁')){el.textContent=el.textContent.replace(/🎁\uFE0F?\s*/g,'');const icon=document.createElement('span');icon.className='gift-reward-icon';icon.setAttribute('aria-hidden','true');el.prepend(icon)}return r};
})();

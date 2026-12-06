/* The HUD portrait can be selected independently of the outfit on the map. */
const PLAYER_AVATAR=(()=>{
 const free=['equipped','sword','beginner'];
 const startingChoices=[
  {id:'equipped',name:'Current equipment',hint:'Follows your equipped weapon'},
  {id:'sword',name:'Thornwick Knight',hint:'Starting knight'},
  {id:'beginner',name:'Village Wanderer',hint:'Starting clothes'},
  ...['spear','daggers','hammer','axe','lantern_sabre','thorn_pike','raven_talons','hearthbreaker'].map(id=>({
   id,name:GEAR.NAMED[id]?.title||GEAR.WEAPONS[id].noun,hint:'Obtain '+(GEAR.NAMED[id]?.title||GEAR.WEAPONS[id].noun)
  })),
  ...['leather','heavy','robe','thorn'].map(id=>({
   id:'armor_'+id,name:GEAR.ARMORS[id].noun,hint:'Obtain '+GEAR.ARMORS[id].noun+' or matching named armor'
  }))
 ];
 const outfitChoices=HERO_APPEARANCE.outfits.map(outfit=>({
  id:'outfit-'+outfit.id,outfit,
  name:outfit.id==='thornwick'?'Thornwick Village Knight':outfit.name,
  hint:outfit.cost?'Buy the matching armor in Cosmetics':outfit.hint
 }));
 const choices=[...startingChoices,...outfitChoices];
 const byId=new Map(choices.map(choice=>[choice.id,choice]));
 const portraits=new Map();
 for(const id of ['beginner','leather','heavy','robe','thorn']){
  UPDATE_ART.register('avatar_'+id,[128,128],[3,4],'assets/hero_equipment/'+id+'_walk.png');
 }

 let active=false,lastPaint='',tab='avatar',opener=null,parent=null;
 const crownNumber=new Intl.NumberFormat('en-US');
 const crowns=value=>crownNumber.format(value)+' crowns';

 function obtain(it){
  if(!it)return;
  const ids=it.k==='w'?[it.b,it.pattern]:['armor_'+it.b];
  const known=new Set(Array.isArray(SAVE.avatarUnlocks)?SAVE.avatarUnlocks:[]);
  for(const id of ids){if(byId.has(id)&&!free.includes(id))known.add(id)}
  SAVE.avatarUnlocks=[...known];
 }
 function unlocked(id){
  const outfit=byId.get(id)?.outfit;
  return outfit?HERO_APPEARANCE.unlocked(outfit.id):free.includes(id)||(SAVE.avatarUnlocks||[]).includes(id);
 }
 function sync(){
  for(const it of SAVE.gear?.items||[])obtain(it);
  if(!byId.has(SAVE.avatarChoice)||!unlocked(SAVE.avatarChoice))SAVE.avatarChoice='equipped';
 }
 function selected(){sync();return SAVE.avatarChoice}

 function source(id){
  if(id==='equipped')id=EQUIPPED_KNIGHT.weaponKey();
  if(id==='beginner'||id.startsWith('armor_')){
   return {im:UPDATE_ART.images['avatar_'+id.replace('armor_','')],cw:128,ch:128,col:0,ax:64,ay:116,small:true};
  }
  if(id==='sword')return {im:HERO_IMG,cw:224,ch:192,col:1,ax:112,ay:176};
  return EQUIPPED_KNIGHT.frame(0,0,0,false,id);
 }

 // Crop each original sheet to its centered, shoulders-up portrait.
 const CROP={sword:[78,56,78,80],beginner:[37,31,55,56],armor_leather:[37,32,54,55],armor_heavy:[39,31,55,56],armor_robe:[37,34,53,54],armor_thorn:[39,33,53,54],
  spear:[195,162,83,85],daggers:[187,164,81,84],hammer:[186,165,81,84],axe:[199,165,81,83],lantern_sabre:[182,164,82,84],thorn_pike:[195,161,83,85],raven_talons:[187,165,81,84],hearthbreaker:[188,164,82,84]};
 function outfitPortrait(id){
  if(!portraits.has(id)){
   const im=new Image();
   im.addEventListener('load',refresh,{once:true});
   portraits.set(id,im);
   im.src='assets/hero_appearance/portraits/'+id+'.webp';
  }
  return portraits.get(id);
 }
 function portrait(canvas,id){
  const g=canvas.getContext('2d');
  g.clearRect(0,0,canvas.width,canvas.height);
  g.imageSmoothingEnabled=false;
  const outfit=byId.get(id)?.outfit;
  if(outfit){
   const im=outfitPortrait(outfit.id);
   if(!im.naturalWidth)return false;
   g.drawImage(im,0,0,canvas.width,canvas.height);
   return true;
  }
  const f=source(id);
  if(!f?.im||!(f.im.naturalWidth||f.im.width))return false;
  const key=id==='equipped'?EQUIPPED_KNIGHT.weaponKey():id;
  const [x,y,w,h]=CROP[key]||(f.small?[f.ax-26,f.ay-87,52,56]:[f.ax-39,f.ay-120,78,80]);
  const scale=Math.min(canvas.width/w,canvas.height/h),dw=w*scale,dh=h*scale;
  g.drawImage(f.im,(f.col||0)*f.cw+x,y,w,h,(canvas.width-dw)/2,(canvas.height-dh)/2,dw,dh);
  return true;
 }
 function paintHud(){
  const canvas=$('playerAvatarCanvas');
  if(!canvas)return;
  const id=selected(),key=id==='equipped'?id+'|'+EQUIPPED_KNIGHT.weaponKey():id;
  if(lastPaint!==key&&portrait(canvas,id))lastPaint=key;
  const name=byId.get(id).name,button=$('playerAvatarBtn');
  button.title='Change avatar: '+name;
  button.setAttribute('aria-label','Change player avatar: '+name);
 }

 const ov=document.createElement('div');
 ov.id='avatarPicker';ov.className='overlay';ov.hidden=true;
 ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','avatarTitle');
 ov.innerHTML=`<section class="box plaque avatar-panel">
  <div class="appearance-header">
   <header><h2 id="avatarTitle">Character Appearance</h2><button type="button" id="avatarClose" class="ghost" aria-label="Close appearance picker">Close</button></header>
   <div class="appearance-bar">
    <div class="appearance-choices" role="group" aria-label="Appearance options">
     <button type="button" class="ghost" data-appearance="avatar" aria-controls="avatarPanel">Avatars</button>
     <button type="button" class="ghost" data-appearance="cosmetics" aria-controls="cosmeticsPanel">Cosmetics</button>
    </div>
    <span id="cosmeticCrowns" class="appearance-balance" hidden></span>
   </div>
  </div>
  <div id="appearanceScroll" class="appearance-scroll" role="region" aria-label="Appearance options list" tabindex="0">
   <div id="avatarPanel">
    <section class="appearance-section" aria-labelledby="regionalPortraitsTitle">
     <h3 id="regionalPortraitsTitle">Regional portraits</h3><div class="avatar-grid" id="regionalPortraits"></div>
    </section>
    <section class="appearance-section" aria-labelledby="elementalPortraitsTitle">
     <h3 id="elementalPortraitsTitle">Elemental portraits</h3><div class="avatar-grid" id="elementalPortraits"></div>
    </section>
    <section class="appearance-section" aria-labelledby="equipmentPortraitsTitle">
     <h3 id="equipmentPortraitsTitle">Equipment and starting portraits</h3><div class="avatar-grid" id="equipmentPortraits"></div>
    </section>
   </div>
   <div id="cosmeticsPanel" hidden>
    <section class="appearance-section" aria-labelledby="normalAppearancesTitle">
     <h3 id="normalAppearancesTitle">Normal appearances</h3><div class="avatar-grid cosmetic-grid" id="equipmentCosmetics"></div>
    </section>
    <section class="appearance-section" aria-labelledby="elementalArmorsTitle">
     <div class="appearance-section-heading"><h3 id="elementalArmorsTitle">Elemental armors</h3><span>Weaponless</span></div>
     <div class="avatar-grid cosmetic-grid" id="elementalCosmetics"></div>
    </section>
   </div>
  </div>
  <p id="avatarStatus" role="status"></p>
 </section>`;
 document.body.appendChild(ov);

 function card({name,id},attribute,size,category){
  const button=document.createElement('button');
  button.type='button';button.className='avatar-choice';button.dataset[attribute]=id;
  if(category)button.dataset.region=category;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;canvas.setAttribute('aria-hidden','true');
  const label=document.createElement('strong');
  label.textContent=name;
  button.append(canvas,label,document.createElement('small'));
  return button;
 }
 const avatarCards=choices.map(choice=>{
  const outfit=choice.outfit;
  const button=card(choice,'avatar',96,outfit&&(outfit.region||outfit.id));
  $(outfit?(outfit.cost?'elementalPortraits':'regionalPortraits'):'equipmentPortraits').append(button);
  button.onclick=()=>choose(choice.id);
  return {choice,button};
 });
 const cosmeticCards=HERO_APPEARANCE.outfits.map(outfit=>{
  const button=card(outfit,'cosmetic',144,outfit.region||outfit.id);
  $(outfit.cost?'elementalCosmetics':'equipmentCosmetics').append(button);
  button.onclick=()=>chooseCosmetic(outfit);
  return {outfit,button};
 });

 function cardState(button,disabled,pressed,state,message){
  button.disabled=disabled;
  if(pressed===null)button.removeAttribute('aria-pressed');
  else button.setAttribute('aria-pressed',String(pressed));
  button.dataset.state=state;
  button.querySelector('small').textContent=message;
 }
 function refreshCosmetics(){
  if(!active||tab!=='cosmetics')return;
  const equipped=HERO_APPEARANCE.selected();
  $('cosmeticCrowns').textContent=crowns(SAVE.gold);
  for(const {outfit,button} of cosmeticCards){
   const ok=HERO_APPEARANCE.unlocked(outfit.id),chosen=equipped===outfit.id;
   const price=outfit.cost;
   if(ok){
    cardState(button,false,chosen,chosen?'selected':'available',chosen?'Equipped':'Equip');
   }else if(price){
    const affordable=SAVE.gold>=price;
    cardState(button,!affordable,null,affordable?'buy':'unaffordable','Buy · '+crowns(price));
   }else cardState(button,true,null,'locked',outfit.hint);
   button.title=price&&!ok&&SAVE.gold<price?'You need '+crowns(price-SAVE.gold)+' more.':'';
   HERO_APPEARANCE.preview(button.querySelector('canvas'),outfit.id);
  }
 }
 function refresh(){
  paintHud();
  if(!active)return;
  if(tab==='cosmetics'){refreshCosmetics();return}
  for(const {choice,button} of avatarCards){
   const ok=unlocked(choice.id),chosen=SAVE.avatarChoice===choice.id;
   cardState(button,!ok,ok?chosen:null,ok?(chosen?'selected':'available'):'locked',
    chosen?'Selected':ok?(choice.id==='equipped'?choice.hint:'Select'):choice.hint);
   portrait(button.querySelector('canvas'),choice.id);
  }
 }
 function choose(id){
  if(!byId.has(id)||!unlocked(id))return false;
  SAVE.avatarChoice=id;save();refresh();
  $('avatarStatus').textContent=byId.get(id).name+' avatar selected.';
  return true;
 }
 function chooseCosmetic(outfit){
  const buying=outfit.cost&&!HERO_APPEARANCE.unlocked(outfit.id);
  if(!(buying?HERO_APPEARANCE.buy(outfit.id):HERO_APPEARANCE.choose(outfit.id)))return;
  refreshCosmetics();
  if(parent)EQUIPMENT.render();
  $('avatarStatus').textContent=buying?outfit.name+' purchased and equipped. '+crowns(SAVE.gold)+' remaining.':outfit.name+' equipped.';
 }
 function setTab(next){
  tab=next;
  $('avatarPanel').hidden=tab!=='avatar';
  $('cosmeticsPanel').hidden=tab!=='cosmetics';
  $('cosmeticCrowns').hidden=tab!=='cosmetics';
  for(const button of ov.querySelectorAll('[data-appearance]')){
   button.setAttribute('aria-pressed',String(button.dataset.appearance===tab));
  }
  $('avatarStatus').textContent='';
  $('appearanceScroll').scrollTop=0;
  refresh();
 }
 for(const button of ov.querySelectorAll('[data-appearance]')){
  button.onclick=()=>setTab(button.dataset.appearance);
 }
 function open(next='avatar',from=$('playerAvatarBtn')){
  const equip=from.closest('#equip');
  if(active||!G.started||(G.modal&&(!equip||equip.hidden)))return;
  parent=equip;opener=from;
  active=true;G.modal=true;clearKeys();ov.hidden=false;
  if(parent)parent.inert=true;
  setTab(next);
  ov.querySelector('[data-appearance="'+tab+'"]').focus({preventScroll:true});
 }
 function close(){
  if(!active)return;
  active=false;ov.hidden=true;
  if(parent)parent.inert=false;
  G.modal=!!parent&&!parent.hidden;clearKeys();
  (opener?.isConnected?opener:$('playerAvatarBtn')).focus({preventScroll:true});
  opener=parent=null;
 }
 $('avatarClose').onclick=close;
 ov.addEventListener('pointerdown',event=>event.stopPropagation());
 ov.addEventListener('click',event=>{if(event.target===ov)close()});
 addEventListener('keydown',event=>{
  if(!active)return;
  if(event.code==='Escape'){event.preventDefault();event.stopImmediatePropagation();close();return}
  if(event.code==='Tab'){
   const nodes=[...ov.querySelectorAll('button:not(:disabled),[tabindex="0"]')].filter(node=>node.getClientRects().length);
   const index=nodes.indexOf(document.activeElement);
   if(event.shiftKey&&index<=0){event.preventDefault();nodes.at(-1).focus()}
   else if(!event.shiftKey&&index===nodes.length-1){event.preventDefault();nodes[0].focus()}
  }else if(!['Enter','Space'].includes(event.code)){
   event.stopImmediatePropagation();
  }
 },true);

 const persist=save;
 save=function(){sync();return persist.apply(this,arguments)};
 const salvage=GEAR.salvage;
 GEAR.salvage=function(){sync();return salvage.apply(this,arguments)};
 addEventListener('updateartload',refresh);
 HERO_IMG.addEventListener('load',refresh);
 addEventListener('heroappearanceload',refreshCosmetics);
 window.RavenAvatar={obtain,refresh};
 refresh();
 return {open,close,choose,unlocked,choices,paintHud,refresh,portrait,get active(){return active}};
})();

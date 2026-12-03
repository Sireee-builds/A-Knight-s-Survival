/* Read the real inventory; item use and equipment stay with their existing systems. */
const BAG=(()=>{
 UPDATE_ART.register('ui_bag',[96,96],[1,1],'assets/ui/bag.png');
 const button=document.createElement('button');button.id='bagBtn';button.type='button';button.hidden=true;button.title='Bag (B)';button.setAttribute('aria-label','Open bag (B)');button.innerHTML='<img src="assets/ui/bag.png" alt="">';document.body.append(button);
 const overlay=document.createElement('div');overlay.id='bag';overlay.className='overlay';overlay.hidden=true;overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','bagTitle');overlay.innerHTML='<section class="box plaque"><header><div><p class="bag-kicker">YOUR BELONGINGS</p><h2 id="bagTitle">Bag</h2></div><button id="bagClose" type="button">Back</button></header><div id="bagPurse"></div><nav id="bagTabs" aria-label="Inventory categories"></nav><p id="bagCount" role="status"></p><div id="bagContents"></div><footer><span id="bagCapacity"></span><button id="bagEquipment" type="button">Open Equipment</button></footer></section>';document.body.append(overlay);
 let category='all';const groups=[['all','All'],['gear','Gear'],['relics','Relics'],['supplies','Supplies'],['farm','Farm'],['quest','Quest']];
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const icon=(name,i=0)=>UPDATE_ART.icon(name,i,'bag-item-icon');
 function inventory(){const a=[],g=GEAR.D(),tw=SAVE.tw||{},s=tw.sos||{},path=SAVE.eastward?.path;
  // gear: rarity colour, worn badge and traits as separate chips (shown by render())
  for(const it of g.items){const base=GEAR.base(it),rar=GEAR.RAR[it.r]||GEAR.RAR[0],worn=g[it.k]===it.uid;
   a.push({id:it.uid,group:'gear',name:GEAR.name(it),description:base?.desc||'',traits:(it.t||[]).map(t=>GEAR.TRAITS[t]?.name&&`${GEAR.TRAITS[t].name}: ${GEAR.TRAITS[t].txt}`).filter(Boolean),tags:[worn&&'Worn',rar.name],col:rar.col,image:GEAR.icon(it).url||undefined,html:GEAR.html(it,'bag-item-icon'),order:(worn?0:1)*10+(3-it.r)})}
  for(const k of ['w','a'])if(!g[k]){const it=GEAR.worn(k);a.unshift({id:'forged-'+k,group:'gear',name:GEAR.name(it),description:GEAR.base(it)?.desc||'',tags:['Worn','Forged'],col:GEAR.RAR[0].col,image:GEAR.icon(it).url||undefined,html:GEAR.html(it,'bag-item-icon'),order:-1})}
  for(const id of SAVE.relics||[]){const relic=RELICS.BY[id];if(!relic)continue;const i=RELICS.LIST.indexOf(relic),on=(SAVE.equipped||[]).includes(id);a.push({id:'relic-'+id,group:'relics',name:relic.name,description:relic.desc,tags:[on&&'Equipped','Relic'],col:relic.col||'#c9a25a',html:relic.badge?icon(...relic.badge):id==='tear'?icon('sos_seed_relic'):icon(i<14?'ui_relics':'ui_relic_fang',i<14?i:0)})}
  const add=(id,name,description,qty,html,note='')=>{if(qty)a.push({id,group:'supplies',name,description,qty,html,note})};
  add('draught','Healing draught','Restores 40% of your maximum health.',SAVE.potions||0,icon('ui_draught'),`${SAVE.potions||0} / ${SAVE.potCap||3} carried`);
  add('ward','Ward Charm','Prepared protection for your next expedition.',SAVE.ward,icon('ui_items',0));add('whet','Whetstone','Prepared for your next expedition.',SAVE.whet,icon('ui_items',1));add('stew',path?.cake?'Edda’s honey cake':'Warm stew','Prepared meal for your next expedition.',SAVE.stew,icon('ui_items',2));add('candle','Blessed candle','Prepared for your next expedition.',SAVE.candle,icon('ui_items',3));add('dawn','Dawn prayer','A blessing for your next expedition.',SAVE.dawn,icon('ui_items',4));add('wolfbane','Wolfbane oil','Coat your blade before entering the Thornwood.',tw.wolfbane,icon('ui_tw_items',1));
  if(typeof SUPPLIES!=='undefined')a.push(...SUPPLIES.bagItems());
  const q=(id,name,description,html,qty=1)=>a.push({id,group:'quest',name,description,html,qty});
  if(tw.camp&&tw.q2===1)q('satchel','Teo’s satchel','Take the satchel to Mira.',icon('ui_tw_items',3));if(tw.letter&&!tw.briar)q('letter','Teo’s letter','Keep this while following Teo’s trail.',icon('ui_tw_items',4));
  if(path?.badge&&!SAVE.eastward.childHome)q('watchbadge','Rook’s watch badge','A clue from Edda at Millbrook.',icon('kindling_road_items',0));
  if(typeof FARM!=='undefined')a.push(...FARM.bagItems());   // produce, eggs, seeds, grain and a packed meal (farm.js)
  if(typeof PILGRIMAGE!=='undefined')a.push(...PILGRIMAGE.bagItems());
  if(typeof ASHENHOLD!=='undefined')a.push(...ASHENHOLD.bagItems());
  if(typeof REEDHAVEN!=='undefined')a.push(...REEDHAVEN.bagItems(),...REED_FISHING.bagItems());
  if(typeof ASTRA_CAMPAIGN!=='undefined')a.push(...ASTRA_CAMPAIGN.bagItems(),...ASTRA_SIDE.bagItems(),...ASTRA_EVENTS.foodItems());
  if(typeof AUREL_CAMPAIGN!=='undefined')a.push(...AUREL_CAMPAIGN.bagItems());
  if(s.seed&&!s.cleansed)q('blackseed','The Black Seed','Bring it to the Moonwell.',icon('sos_seed_items',0));if(s.petals?.length&&!s.lantern)q('petals','Moonpetals','Old Moss needs three night-blooming flowers.',icon('sos_seed_items',1),s.petals.length);if(s.lantern)q('moonlantern','Moonpetal Lantern','Its light parts the Moonwell mist.',icon('sos_seed_items',2));if(s.token)q('bramtoken','Wenna’s carved antler','A keepsake for Bram.',icon('sos_seed_items',3));if(s.log)q('watchlog','Watch-log notes','The old watchtower’s account of the roots.',icon('sos_seed_items',4));
  return a;
 }
 function render(){const all=inventory(),shown=all.filter(i=>category==='all'||i.group===category);$('bagTabs').innerHTML=groups.map(([id,label])=>`<button type="button" data-category="${id}" aria-pressed="${id===category}">${label} <span>${id==='all'?all.length:all.filter(i=>i.group===id).length}</span></button>`).join('');
  $('bagPurse').innerHTML=`<span>${icon('coin_spin')}<b>${Math.floor(SAVE.gold||0).toLocaleString()}</b> crowns in purse</span><span>${icon('shard_shimmer')}<b>${SAVE.shards||0}</b> iron shards</span>`+(RUN?`<span class="bag-run">This expedition: <b>${Math.floor(RUN.gold||0)}</b> crowns · <b>${RUN.shards||0}</b> shards</span>`:'');
  $('bagCount').textContent=`${shown.length} ${shown.length===1?'item':'items'}${category==='all'?'':` in ${groups.find(g=>g[0]===category)[1].toLowerCase()}`}`;
  /* Inventory grid + inspector: square slots framed in their rarity colour; the selected item is shown in full beside
     (desktop) or below (phone) the grid. Slots are divs with role=button, so the theme's wooden button frame skips them. */
  const sorted=list=>list.slice().sort((x,y)=>(x.order??0)-(y.order??0));
  const order=[];let grid='';
  const slot=i=>{order.push(i.id);const on=i.id===selected,worn=(i.tags||[]).some(t=>t==='Worn'||t==='Equipped');
   return `<div class="bag-slot${on?' is-on':''}" role="button" tabindex="${on?0:-1}" aria-pressed="${on}" aria-label="${esc(i.name)}${i.qty>1?', '+i.qty:''}" data-sel="${esc(i.id)}" style="--rc:${esc(colour(i))}">${art(i)}${i.qty>1?`<b class="bag-quantity">${i.qty}</b>`:''}${worn?'<i class="bag-worn" title="Worn"></i>':''}</div>`};
  if(category==='all'){for(const[id,label]of groups.slice(1)){const part=sorted(shown.filter(i=>i.group===id));if(part.length)grid+=`<div class="bag-sec">${label}<span>${part.length}</span></div>`+part.map(slot).join('')}}
  else grid=sorted(shown).map(slot).join('');
  if(!shown.some(i=>i.id===selected)){selected=(category==='all'?groups.slice(1).flatMap(([id])=>sorted(shown.filter(i=>i.group===id))):sorted(shown))[0]?.id??null;if(selected)return render()}
  const cur=shown.find(i=>i.id===selected);
  $('bagContents').innerHTML=shown.length?`<div class="bag-layout"><div class="bag-grid" role="group" aria-label="Items">${grid}</div><aside class="bag-inspect" aria-live="polite">${inspect(cur)}</aside></div>`
   :`<div class="bag-empty">${category==='quest'?'No quest items right now. Story items appear here while you carry them.':'Nothing carried in this section.'}</div>`;
  BAG_ORDER=order;
  $('bagCapacity').innerHTML=`Pack space <b>${GEAR.D().items.length} / ${GEAR.CAP}</b> <span>(worn forged gear takes no space)</span>`;
 }
 let selected=null,BAG_ORDER=[];
 const colour=i=>i.col||(i.group==='quest'?'#e8a33d':i.group==='supplies'?'#8ab07a':'#8a673c');
 const art=i=>i.image?`<img src="${esc(i.image)}" alt="">`:i.html||'';
 const tagCls={Worn:'is-worn',Equipped:'is-worn',Forged:'is-plain',Relic:'is-plain',Quest:'is-quest'};
 function inspect(i){if(!i)return'';const tags=[...(i.tags||[]),...(i.note?[i.note]:[]),...(i.group==='quest'?['Quest']:[])].filter(Boolean),rarity=i.group==='gear'?tags.find(t=>!tagCls[t]):null;
  const acts=i.id==='draught'?`<button type="button" data-drink ${!P||P.hp>=P.maxHp?'disabled':''}>${P&&P.hp>=P.maxHp?'Already at full health':'Drink a draught'}</button>`
   :i.consume?`<button type="button" data-consume ${i.consume.disabled?'disabled':''}>${esc(i.consume.label)}</button>`
   :i.group==='gear'||i.group==='relics'?`<button type="button" data-equip>Manage in Equipment</button>`:'';
  return `<div class="bag-hero" style="--rc:${esc(colour(i))}">${art(i)}${i.qty>1?`<b class="bag-quantity">${i.qty}</b>`:''}</div>
   <h3 class="bag-title" style="--rc:${esc(colour(i))}">${esc(i.name)}</h3>
   <div class="bag-tags">${tags.map(t=>`<span class="bag-tag ${tagCls[t]||(t===rarity?'is-rarity':'')}" style="--rc:${esc(colour(i))}">${esc(t)}</span>`).join('')}</div>
   ${i.description?`<p class="bag-desc">${esc(i.description)}</p>`:''}
   ${i.traits?.length?`<ul class="bag-traits">${i.traits.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}
   ${acts?`<div class="bag-acts">${acts}</div>`:''}`}
 function select(id,focus){if(!id)return;selected=id;render();if(focus)$('bagContents').querySelector(`[data-sel="${CSS.escape(id)}"]`)?.focus({preventScroll:false});sfx('blip')}
 // left/right walk the list; up/down jump to the nearest slot in the row above/below (sections leave ragged rows)
 function move(dx,dy){const i=BAG_ORDER.indexOf(selected);if(i<0)return;
  if(dx){const n=Math.max(0,Math.min(BAG_ORDER.length-1,i+dx));if(n!==i)select(BAG_ORDER[n],true);return}
  const slots=[...$('bagContents').querySelectorAll('[data-sel]')],me=slots.find(s=>s.dataset.sel===selected);if(!me)return;
  const r=me.getBoundingClientRect(),cx=r.left+r.width/2;let best=null,bd=Infinity;
  for(const s of slots){const b=s.getBoundingClientRect(),vy=(b.top-r.top)*dy;if(vy<r.height/2)continue;const d=vy*4+Math.abs(b.left+b.width/2-cx);if(d<bd){bd=d;best=s}}
  if(best)select(best.dataset.sel,true)}
 function open(){if(!G.started||P.dead||!overlay.hidden)return;if($('pause').hidden&&(!hudReady()||G.modal))return;$('pause').hidden=true;G.modal=true;clearKeys();overlay.hidden=false;category='all';try{render()}catch(e){console.error('Bag:',e)}$('bagClose').focus({preventScroll:true});sfx('blip')}
 function close(){if(overlay.hidden)return;overlay.hidden=true;G.modal=false;clearKeys();button.focus({preventScroll:true})}
 button.onclick=()=>open();   // open() decides: a plain message is dismissed, a question waits
 $('bagClose').onclick=close;$('bagEquipment').onclick=()=>{close();EQUIPMENT.open()};$('bagTabs').onclick=e=>{const b=e.target.closest('[data-category]');if(b){category=b.dataset.category;render();$('bagTabs').querySelector(`[data-category="${category}"]`).focus({preventScroll:true})}};$('bagContents').onclick=e=>{const s=e.target.closest('[data-sel]');if(s){select(s.dataset.sel,true);return}
  if(e.target.closest('[data-drink]')){drinkPotion();render();$('bagContents').querySelector('[data-drink]:not(:disabled)')?.focus({preventScroll:true})}
  else if(e.target.closest('[data-consume]')){const i=inventory().find(x=>x.id===selected);if(i?.consume&&!i.consume.disabled){i.consume.fn();render();$('bagClose').focus({preventScroll:true})}}
  else if(e.target.closest('[data-equip]')){close();EQUIPMENT.open()}};
 // arrow keys walk the grid (row length read from the live layout); Enter/Space on a slot moves focus to its action
 $('bagContents').addEventListener('keydown',e=>{if(!e.target.closest('[data-sel]'))return;const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(d){e.preventDefault();e.stopPropagation();move(...d)}else if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();$('bagContents').querySelector('.bag-acts button:not(:disabled)')?.focus({preventScroll:true})}});
 overlay.addEventListener('pointerdown',e=>e.stopPropagation());overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
 addEventListener('keydown',e=>{if(!overlay.hidden){if(e.code==='Escape'||e.code==='KeyB'){e.preventDefault();e.stopImmediatePropagation();close()}else if(e.code==='Tab'){const nodes=[...overlay.querySelectorAll('button:not(:disabled),[data-sel][tabindex="0"]')],first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}return}if(e.code==='KeyB'&&(!G.modal||!$('dlg').hidden||!$('pick').hidden)&&!e.repeat&&!/INPUT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();e.stopImmediatePropagation();open()}},true);
 const sync=()=>button.hidden=$('pauseBtn').hidden;new MutationObserver(sync).observe($('pauseBtn'),{attributes:true,attributeFilter:['hidden']});sync();
 const pause=document.querySelector('#pause .col');if(pause){const b=document.createElement('button');b.type='button';b.textContent='Bag';b.onclick=open;pause.insertBefore(b,pause.children[1]||null)}
 const help=$('helpKeys');if(help)help.insertAdjacentHTML('beforeend','<div><dt><kbd>B</kbd></dt><dd>Open bag</dd></div>');
 return{open,close,render,inventory,get isOpen(){return!overlay.hidden}};
})();

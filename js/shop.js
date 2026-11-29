/* The shop screen: one place to browse and buy, instead of a long list of dialogue options.
   The shopkeeper stands on the left (portrait, a line of talk, your purse). On the right: tabs, a grid of item cards,
   and a bar for the selected item with an amount, the total and one Buy (or Cook, or Forge) button.
   It doesn't replace any shop's rules. Each tab runs the shop's own dialogue function with dialog() caught, and shows
   that function's options as cards; buying runs the option's own code. So prices, limits, sold-out states and
   confirmations stay exactly as each shop defines them. A shop's follow-up line ("Eat it all, now") or a question
   ("Reforge it? There's no taking it back") shows in the shopkeeper's speech, with its answers as buttons.
   SHOPS below says which shopkeeper has which tabs. */
const SHOP=(()=>{
 const SHOPS={
  mira:{name:'Mira',sub:'Merchant',greet:'Draughts, charms and supplies for the road, and seeds for your farm.',tabs:[{label:'Supplies',run:()=>talkStore()},{label:'Seeds',run:()=>FARM.seedShop(),need:()=>typeof FARM!=='undefined'}]},
  tobin:{name:'Old Tobin',sub:'Innkeeper',greet:'Sit, sit. Fire’s warm and the stew’s warmer.',tabs:[{label:'Menu',run:()=>talkTavern()},{label:'Cook',run:()=>FARM.kitchen(),action:'Cook',need:()=>typeof FARM!=='undefined'}]},
  brannoc:{name:'Brannoc',sub:'Blacksmith',greet:'Crowns and iron shards. Bring me both and I’ll make you something worth swinging.',tabs:[{label:'Forge',run:()=>talkSmith(),action:'Forge'}]},
  ilse:{name:'Sister Ilse',sub:'Keeper of the Chapel',greet:'The light remembers everyone who walks into the dark.',tabs:[{label:'Chapel',run:()=>talkChapel(),action:'Ask'}]},
  wenna:{name:'Wenna the Trapper',sub:'Trapper of the Thornwood',greet:'Pelts, oil and the odd draught. Crowns only, no credit.',tabs:[{label:'Supplies',run:()=>TW.wennaShop()},{label:'Moonpetal stock',run:()=>SOS.moonShop(),need:()=>!!SAVE.tw?.sos?.cleansed}]},
  corin:{name:'Corin',sub:'Weaponsmith',greet:'Specialist weapons, fitted and balanced here in Eastward.',tabs:[{label:'Weapons',run:()=>EASTWARD.stock('corin','w')}]},
  ada:{name:'Ada',sub:'Armorer',greet:'Armor fitted for different journeys. Read the trade-offs before choosing.',tabs:[{label:'Armor',run:()=>EASTWARD.stock('ada','a')}]}};

 /* ---------- catching a shop's dialogue ---------- */
 function capture(fn){const real=dialog;let got=null;dialog=function(name,text,opts,sub){got={name,text,opts:opts||[],sub}};try{fn()}finally{dialog=real}return got}
 const LEAVE=/^(leave|that’s all|that's all|back to the conversation|not today|not now, thanks|close|farewell)/i;
 const isItem=o=>o&&o.cost!=null&&!o.cancel;
 // prices come written as "25c", "150c · 2 shards" or "520 crowns + 4 shards"
 const priceOf=c=>{const g=/(\d+)\s*(?:c\b|crowns)/.exec(c||''),s=/(\d+)\s*(?:iron\s*)?shards?/.exec(c||'');return{g:g?+g[1]:0,s:s?+s[1]:0,has:!!g}};
 // whatever else the price text says ("3 days · you have 3"), without the price itself
 const notes=c=>String(c||'').replace(/\s*\+\s*\d+\s*(?:iron\s*)?shards?/g,'').replace(/\d+\s*(?:iron\s*)?shards?/g,'').replace(/\d+\s*(?:c\b|crowns)/g,'').replace(/(\s*·\s*)+/g,' · ').replace(/^\s*·\s*|\s*·\s*$/g,'').trim();
 const keyOf=l=>String(l).split(/ — |:| \(|×/)[0].trim().toLowerCase();
 function split(o){const l=String(o.label),m=/^(.*?)(?: — |: )(.*)$/.exec(l);let title=m?m[1]:l,desc=m?m[2]:'';
  const p=/^(.*?) \((.*)\)$/.exec(title);if(p){title=p[1];desc=desc?desc+' · '+p[2]:p[2]}
  return{title:title.replace(/ ×\d+$/,''),desc}}
 // the picture on a card, from the item's name
 function art(o){const l=String(o.label).toLowerCase(),U=UPDATE_ART,ic=(n,i)=>U.has(n)?U.icon(n,i,'shop-ico-img'):'';
  if(typeof SUPPLIES!=='undefined'){const i=SUPPLIES.LIST.findIndex(x=>l.startsWith(x.name.toLowerCase()));if(i>=0)return ic('mira_supplies',i)}
  if(typeof FARM!=='undefined'){const c=FARM.CROPS.find(c=>l.startsWith((c.seedName||c.name).toLowerCase()+' seeds'));if(c)return ic('farm_seed_packets',c.row);
   if(/chicken grain/.test(l))return ic('farm_farm_tools',5);const m=FARM.MEALS.findIndex(m=>l.startsWith(m.name.toLowerCase()));if(m>=0){const ml=FARM.MEALS[m];return ml.art?ic(ml.art[0],ml.art[1]):ic('farm_meals',m)}}
  if(/draught/.test(l))return ic('ui_draught',0);if(/ward charm/.test(l))return ic('ui_items',0);if(/whetstone/.test(l))return ic('ui_items',1);if(/stew|honey|bread|restorative/.test(l))return ic('ui_items',2);
  if(/candle/.test(l))return ic('ui_items',3);if(/dawn prayer/.test(l))return ic('ui_items',4);if(/wolfbane/.test(l))return ic('ui_tw_items',1);if(/fur lining/.test(l))return ic('ui_tw_items',0);
  if(/moonpetal flask/.test(l))return ic('farm_farm_items',7);
  // the forge: the gear icon sheet (row 1: weapons, starting with the sword; row 2: armor, starting with plate)
  if(/reforge blade|dawnbreaker/.test(l))return ic('ui_gear_icons',0)||ic('gear_icons',0);if(/rework armor|aegis/.test(l))return ic('ui_gear_icons',5)||ic('gear_icons',5);
  if(typeof GEAR!=='undefined'){const named=Object.entries(GEAR.NAMED||{}).find(([,n])=>l.startsWith(n.title.toLowerCase()));if(named)return ic('gear_'+named[0],0)}
  return''}
 // Mira's supplies: one still waiting on a story chapter, and one you've already packed
 const lockOf=k=>typeof SUPPLIES!=='undefined'&&S&&S.id==='mira'?SUPPLIES.LIST.find(x=>k===x.name.toLowerCase()&&SUPPLIES.locked(x))||null:null;
 const isPacked=o=>/you carry one|already whetted/i.test(o.label)&&!/draught/i.test(o.label);
 const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

 /* ---------- the screen ---------- */
 const ov=document.createElement('div');ov.id='shop';ov.className='overlay';ov.hidden=true;ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','shopName');
 ov.innerHTML=`<section class="box plaque shop-panel">
  <aside class="shop-keeper"><div class="shop-portrait" id="shopPortrait"></div><h2 id="shopName"></h2><p class="shop-sub" id="shopSub"></p>
   <div class="shop-talk"><p class="shop-say" id="shopSay" aria-live="polite"></p><div class="shop-answers" id="shopAnswers"></div></div>
   <div class="shop-purse" id="shopPurse"></div></aside>
  <div class="shop-main"><header class="shop-top"><nav class="shop-tabs" id="shopTabs" aria-label="Shop sections"></nav><button type="button" class="ghost shop-close" id="shopClose">Leave</button></header>
   <div class="shop-grid" id="shopGrid" role="listbox" aria-label="Items"></div>
   <div class="shop-bar" id="shopBar"></div>
   <div class="shop-more" id="shopMore"></div></div>
 </section>`;
 document.body.appendChild(ov);
 let S=null;   // {id, def, tab, view:{name,text,opts}, sel, qty, msg}
 function portrait(name,sub){const real=dialog;real(name,'',[{label:'…'}],sub);const p=document.querySelector('#dlg .npcPortrait'),out=p&&!p.hidden?{bg:p.style.backgroundImage,size:p.style.backgroundSize,pos:p.style.backgroundPosition}:null;closeDialog();return out}
 function open(id,tab=0){const def=SHOPS[id];if(!def||!G.started)return;
  ov.classList.toggle('is-mira',id==='mira');
  S={id,def,tab:0,sel:null,qty:1,msg:null,tabs:def.tabs.filter(t=>!t.need||t.need())};S.tab=Math.min(tab,S.tabs.length-1);
  const pt=portrait(def.name,def.sub),box=$('shopPortrait');box.style.backgroundImage=pt?.bg||'';box.style.backgroundSize=pt?.size||'';box.style.backgroundPosition=pt?.pos||'';box.classList.toggle('is-empty',!pt?.bg);
  $('shopName').textContent=def.name;$('shopSub').textContent=def.sub;
  loadTab();ov.hidden=false;G.modal=true;clearKeys();sfx('blip');setTimeout(()=>($('shopGrid').querySelector('.is-sel')||$('shopClose')).focus({preventScroll:true}),20)}
 function close(){if(ov.hidden)return;ov.hidden=true;G.modal=false;clearKeys();S=null}
 function loadTab(){const t=S.tabs[S.tab];S.view=capture(t.run)||{text:'',opts:[]};S.msg=null;const items=S.view.opts.filter(isItem);
  if(!items.find(o=>keyOf(o.label)===S.sel))S.sel=items.find(o=>!o.disabled)?keyOf(items.find(o=>!o.disabled).label):items[0]?keyOf(items[0].label):null;S.qty=1;render()}
 // after choosing something: stay in the grid if the shop simply re-lists its stock; otherwise show what it said
 function follow(got){if(!got){loadTab();return}
  const items=got.opts.filter(isItem),small=got.opts.length<=2&&got.opts.some(o=>o.cancel);
  if(items.length&&!small){S.view=got;S.msg=null;render();return}
  if(got.opts.length>4){close();dialog(got.name,got.text,got.opts,got.sub);return}   // it turned into a conversation: hand it back
  S.msg=got;render()}
 function choose(o){if(!o||o.disabled)return;if(!o.fn){if(LEAVE.test(o.label))close();else loadTab();return}follow(capture(o.fn))}
 function buy(){const items=S.view.opts.filter(isItem);let o=items.find(x=>keyOf(x.label)===S.sel);if(!o||o.disabled)return;
  let n=Math.max(1,S.qty),done=0,got=null;
  while(n-->0&&o&&!o.disabled){got=capture(o.fn);done++;
   const again=got&&got.opts.filter(isItem).find(x=>keyOf(x.label)===S.sel);if(!again||got.opts.length<=2&&got.opts.some(x=>x.cancel))break;o=again}
  S.qty=1;follow(got);if(done>1)toast(`Bought ${done}`)}
 let toastT=0;function toast(t){const b=$('shopBar').querySelector('.shop-done');if(b){b.textContent=t;b.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{b.hidden=true},1600)}}

 function render(){const t=S.tabs[S.tab],v=S.view,items=v.opts.filter(isItem),more=v.opts.filter(o=>!isItem(o)&&!LEAVE.test(o.label)&&!o.cancel);
  // keep a valid selection (an item's name can change after buying it, like a reforged blade)
  if(items.length&&!items.some(o=>keyOf(o.label)===S.sel)){const first=items.find(o=>!o.disabled)||items[0];S.sel=keyOf(first.label);S.qty=1}
  $('shopTabs').innerHTML=S.tabs.map((x,i)=>`<button type="button" data-tab="${i}" aria-pressed="${i===S.tab}">${esc(x.label)}</button>`).join('');
  $('shopTabs').hidden=S.tabs.length<2;
  // the shopkeeper speaks: their reply to what you chose, or the shop's own opening line
  const say=S.msg?S.msg.text:(v.text||S.def.greet).replace(/\s*You have \d+ crowns( and \d+ iron shards?)?\.?/g,'').trim();   // the purse is shown below instead
  $('shopSay').textContent=say||S.def.greet;
  $('shopAnswers').innerHTML=S.msg?S.msg.opts.map((o,i)=>`<button type="button" data-ans="${i}" ${o.disabled?'disabled':''}>${esc(o.label)}${o.cost?` <span>${esc(o.cost)}</span>`:''}</button>`).join(''):'';
  $('shopPurse').innerHTML=`<span>${UPDATE_ART.icon('coin_spin',0,'shop-coin')||'●'} <b>${Math.floor(SAVE.gold||0).toLocaleString()}</b> crowns</span><span>${UPDATE_ART.icon('shard_shimmer',0,'shop-coin')||'◆'} <b>${SAVE.shards||0}</b> shards</span>`;
  $('shopGrid').innerHTML=items.length?items.map(o=>{const s=split(o),k=keyOf(o.label),p=priceOf(o.cost),a=art(o);
   const locked=lockOf(k),packed=!locked&&isPacked(o);
   const price=locked?`Chapter ${locked.chapter}`:packed?'Packed':p.has?`${p.g}c${p.s?` · ${p.s}◆`:''}`:/owned/i.test(o.cost||'')?'Owned':o.disabled?'Not ready':'Ready';
   return`<button type="button" class="shop-card${k===S.sel?' is-sel':''}${o.disabled?' is-off':''}${locked?' is-locked':''}${packed?' is-packed':''}" role="option" aria-selected="${k===S.sel}" data-key="${esc(k)}">
    ${locked?UPDATE_ART.icon('supplies_chapter_badges',locked.chapter-1,'shop-chapter-badge'):''}<span class="shop-ico">${a||`<b>${esc(s.title.charAt(0))}</b>`}</span><span class="shop-title">${esc(s.title)}</span>
    <span class="shop-price">${price}</span></button>`}).join('')
   :`<p class="shop-empty">${esc(S.msg?'':'Nothing for sale here right now.')}</p>`;
  // the bar: everything about the selected item, and one button to buy it
  const o=items.find(x=>keyOf(x.label)===S.sel);
  // only things you'd buy several of get an amount: packets of seeds, grain and draughts
  if(o){const s=split(o),p=priceOf(o.cost),reps=p.has&&!o.disabled&&/×\d|draught|grain/i.test(o.label),act=t.action||'Buy',lk=lockOf(keyOf(o.label));
   s.desc=s.desc.replace(/\s*[·(]?\s*(Chapter \d|you carry one|blade already whetted)\)?$/i,'');
   const why=lk?`Mira stocks this once Chapter ${lk.chapter} begins.`:isPacked(o)?'Packed for your next trip. It’s used up when you set out.':o.disabled?(p.has&&!canPay(p.g,p.s)?'You can’t afford this yet.':'Not available right now.'):'';
      // details that live in the price text ("3 days · you have 3") are shown as part of the description
   const desc=[s.desc,notes(o.cost)].filter(Boolean).join(' · ');
   $('shopBar').innerHTML=`<div class="shop-bar-ico">${art(o)||''}</div><div class="shop-bar-txt"><b>${esc(s.title)}</b><span>${esc(desc)}</span>${why?`<em>${why}</em>`:''}</div>
    ${reps?`<div class="shop-qty" aria-label="Amount"><button type="button" data-q="-1" aria-label="One fewer">−</button><output>${S.qty}</output><button type="button" data-q="1" aria-label="One more">+</button></div>`:''}
    ${p.has?`<span class="shop-total">${p.g*S.qty}c${p.s?` · ${p.s*S.qty}◆`:''}</span>`:''}
    <button type="button" class="big shop-buy" id="shopBuy" ${o.disabled?'disabled':''}>${act}</button><span class="shop-done" hidden></span>`}
  else $('shopBar').innerHTML='';
  // the shop shows only things to buy; side questions ("Where do I find iron shards?") stay in conversation
  $('shopMore').innerHTML='';S.more=[];void more;
  if(typeof GAME_UI!=='undefined')GAME_UI.decorate(ov)}

 /* ---------- input ---------- */
 ov.addEventListener('click',e=>{if(!S)return;const b=e.target.closest('button');if(e.target===ov){close();return}if(!b)return;
  if(b.dataset.tab!=null){S.tab=+b.dataset.tab;loadTab();sfx('blip');return}
  if(b.dataset.key!=null){if(S.sel===b.dataset.key&&!b.classList.contains('is-off')){buy();return}S.sel=b.dataset.key;S.qty=1;S.msg=null;render();$('shopGrid').querySelector('.is-sel')?.focus({preventScroll:true});return}
  if(b.dataset.q){const o=S.view.opts.filter(isItem).find(x=>keyOf(x.label)===S.sel),p=priceOf(o?.cost),cap=p.g?Math.max(1,Math.floor((SAVE.gold||0)/p.g)):20;S.qty=Math.max(1,Math.min(Math.min(20,cap),S.qty+(+b.dataset.q)));render();return}
  if(b.id==='shopBuy'){buy();return}
  if(b.id==='shopClose'){close();return}
  if(b.dataset.ans!=null){choose(S.msg.opts[+b.dataset.ans]);return}
  if(b.dataset.more!=null){choose(S.more[+b.dataset.more]);return}});
 ov.addEventListener('pointerdown',e=>e.stopPropagation());
 // pictures that finish loading after the screen opened are drawn in as they arrive
 let artT=0;addEventListener('updateartload',()=>{if(!S||ov.hidden)return;clearTimeout(artT);artT=setTimeout(()=>{if(S&&!ov.hidden)render()},60)});
 addEventListener('keydown',e=>{if(ov.hidden||!S)return;e.stopImmediatePropagation();
  if(e.key==='Escape'){e.preventDefault();if(S.msg){S.msg=null;render()}else close();return}
  const cards=[...$('shopGrid').querySelectorAll('.shop-card')],i=cards.findIndex(c=>c.dataset.key===S.sel);
  const cols=Math.max(1,Math.round($('shopGrid').clientWidth/(cards[0]?.offsetWidth||150)));
  const move={ArrowRight:1,ArrowLeft:-1,ArrowDown:cols,ArrowUp:-cols}[e.key];
  if(move&&cards.length&&!/INPUT/.test(document.activeElement?.tagName||'')){e.preventDefault();const n=Math.max(0,Math.min(cards.length-1,(i<0?0:i)+move));S.sel=cards[n].dataset.key;S.qty=1;render();$('shopGrid').querySelector('.is-sel')?.focus({preventScroll:true});return}
  if((e.key==='+'||e.key==='=')){$('shopBar').querySelector('[data-q="1"]')?.click();return}if(e.key==='-'){$('shopBar').querySelector('[data-q="-1"]')?.click();return}
  if(e.key==='Tab'){const f=[...ov.querySelectorAll('button:not(:disabled)')].filter(x=>x.getClientRects().length),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}},true);

 /* ---------- the shopkeepers' menus open the screen ---------- */
 const T=NPCX.trade;
 T.mira=[{label:'Let me see what you have.',fn:()=>open('mira')}];
 T.tobin=[{label:'What’s on the menu?',fn:()=>open('tobin')}];
 T.brannoc=[{label:'Could you work on my gear?',fn:()=>open('brannoc')}];
 T.ilse=[{label:'I’d like the chapel’s help.',fn:()=>open('ilse')}];
 if(T.corin){T.corin=T.corin.map(o=>/specialist weapons/i.test(o.label)?{label:o.label,fn:()=>open('corin')}:o)}
 if(T.ada){T.ada=T.ada.map(o=>/fitted armor/i.test(o.label)?{label:o.label,fn:()=>open('ada')}:o)}
 // Wenna's shop options come from the Thornwood's story options
 const extra=window.NPC_EXTRA;window.NPC_EXTRA=function(id){const o=extra?extra(id)||[]:[];if(id!=='wenna')return o;
  return o.map(x=>/^let’s trade/i.test(x.label)?{label:x.label,fn:()=>open('wenna',0)}:/^new stock/i.test(x.label)?{label:x.label,fn:()=>open('wenna',1)}:x)};
 return{open,close,SHOPS,isOpen:()=>!ov.hidden,get state(){return S},capture};
})();

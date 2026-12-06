/* Ravenmoor equipment and character screen.
   Left: the knight, with his blade, armor and relic slots around him; under him his level, XP and stat points.
   Right: what is available for the chosen slot (spare relics to wear or swap in, or the forging ladder),
   then what he carries and his purse.
   Open it with the armor button next to pause, the I key, or "Equipment" in the pause menu.
   Levels: kills give XP (more for elites and bosses); each level gives 3 points for Strength, Vitality, Agility or Focus,
   up to level 100. Past 25 points a stat gives half as much per point, and speed and cooldowns have hard limits.
   Foes grow a little with your level too (diff() in game.js).
   Like npc.js and relics.js, this file adds to game.js without editing it. */
(function(){
const ICON={ward:0,whet:1,stew:2,candle:3,dawn:4,sword:5,armor:6,gold:7,shard:8};   // assets/art/icons_items.png, 3x3 grid
const MAX_LEVEL=100,PTS_PER_LEVEL=3;
// Append after Thornwood's six trophies so every existing emblem keeps its index.
HOME.addTrophy({id:'lv50',name:'Legend of Thornwick',desc:'Reach level 50.',gold:500,test:S=>(S.level||1)>=50,prog:S=>[S.level||1,50]});
// diminishing returns: the first SOFT_CAP points in a stat count fully, each point after that counts PAST_CAP
const SOFT_CAP=25,PAST_CAP=0.5;
const eff=p=>Math.min(p,SOFT_CAP)+Math.max(0,p-SOFT_CAP)*PAST_CAP;
// hard limits, so a high-level knight stays controllable
const LIMIT={move:1.6,cd:0.5};   // at most +60% move speed; rolls and spin recharge at most twice as fast
const ATTR=[
  {id:'str',name:'Strength',fx:'+3% damage per point'},
  {id:'vit',name:'Vitality',fx:'+8 max health per point'},
  {id:'agi',name:'Agility',fx:'+2% move speed (up to +60%), rolls recharge 2% faster'},
  {id:'foc',name:'Focus',fx:'+1% critical chance, spin recharges 2% faster'},
];

/* ---------- level and stat points (kept in the save) ---------- */
function C(){if(!SAVE.level)SAVE.level=1;if(!SAVE.xp)SAVE.xp=0;if(!SAVE.pts)SAVE.pts=0;
  SAVE.attr=Object.assign({str:0,vit:0,agi:0,foc:0},SAVE.attr||{});return SAVE}
// XP for the next level: about a third more than before
const need=L=>80+L*L*16;
// every XP gain is cut: 70% at level 1, sliding down as you rise (about 59% at 10, 51% at 20, 44% at 30, 35% at 50)
const xpRate=L=>0.7/(1+0.02*(L-1));
const spent=()=>{const a=C().attr;return a.str+a.vit+a.agi+a.foc};
function xpFor(e){return Math.max(1,Math.round((e.maxHp||10)*(e.xpRatio||1)/(e.boss?5:6)*(e.elite?1.5:1)*(e.xpMult||1)))}   // xpMult: chapter bonus (chapter_scaling.js)
function gainXp(n,x,y){const S=C();if(S.level>=MAX_LEVEL)return;
  n=Math.max(1,Math.round(n*xpRate(S.level)*(typeof HOME!=='undefined'?HOME.xpMult():1)));   // the Training Dummy in your cottage (home.js)
  S.xp+=n;
  if(x!==undefined)ftext(x,y,`+${n} xp`,'#b8d0ff',12);
  let up=0;while(S.level<MAX_LEVEL&&S.xp>=need(S.level)){S.xp-=need(S.level);S.level++;S.pts+=PTS_PER_LEVEL;up++}
  if(S.level>=MAX_LEVEL)S.xp=0;
  if(up){banner(`Level ${S.level}`,`+${up*PTS_PER_LEVEL} stat points. Open Equipment to spend them.`,2.8);sfx('bless');
    if(P&&typeof LEVELUP_FX!=='undefined')LEVELUP_FX.play();
    save();syncBadge()}
  syncCard()}
// stats: each point applied on top of gear, relics and blessings
const _cs=computeStats;
computeStats=function(){
  const hp=P?P.hp:0,mh=P?P.maxHp:0;const st=_cs.apply(this,arguments);const r=C().attr;
  const a={str:eff(r.str),vit:eff(r.vit),agi:eff(r.agi),foc:eff(r.foc)};
  st.dmg*=1+0.03*a.str;st.maxHp+=8*a.vit;st.move*=Math.min(LIMIT.move,1+0.02*a.agi);st.dodgeCD*=Math.max(LIMIT.cd,Math.pow(0.98,a.agi));
  st.crit=Math.min(0.75,st.crit+0.01*a.foc);st.skillCD*=Math.max(LIMIT.cd,Math.pow(0.98,a.foc));
  if(P){P.hp=hp||st.maxHp;P.maxHp=mh||st.maxHp;P.st=st;const old=P.maxHp;P.maxHp=st.maxHp;if(st.maxHp>old)P.hp+=st.maxHp-old;P.hp=Math.min(P.hp,P.maxHp)}
  return st};
// XP for every enemy you put down
const _kill=killEnemy;
killEnemy=function(e,silent){const was=e&&e.dead;const r=_kill.apply(this,arguments);
  if(!was&&!silent&&e&&RUN)gainXp(xpFor(e),e.x,e.y-(e.r||12)-26);return r};
function spend(id){const S=C();if(S.pts<=0)return;S.pts--;S.attr[id]++;save();if(P)computeStats();sfx('blip');syncBadge();syncCard();render();
  // the value that changed gives a short pop
  const v=ov.querySelector(`.eq-attr-${id} .eq-attr-val`);if(v&&v.classList){v.classList.add('is-bump');setTimeout(()=>v.classList.remove('is-bump'),350)}}
function resetPts(){if(RUN)return;const S=C();S.pts+=spent();S.attr={str:0,vit:0,agi:0,foc:0};save();if(P)computeStats();sfx('blip');syncBadge();syncCard();render()}

/* ---------- markup ---------- */
const btn=document.createElement('button');
btn.id='gearBtn';btn.type='button';btn.hidden=true;btn.setAttribute('aria-label','Equipment (I)');btn.title='Equipment (I)';
btn.innerHTML='<span class="gear-ico" aria-hidden="true"></span>';
document.body.appendChild(btn);

const ov=document.createElement('div');
ov.id='equip';ov.className='overlay';ov.hidden=true;ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','equipTitle');
ov.innerHTML=`<div class="box plaque">
  <div class="equip-header"><h2 id="equipTitle">Equipment</h2><button type="button" class="ghost" id="equipCloseBtn">Back</button></div>
  <div class="equip-rule" aria-hidden="true"><span></span></div>
  <div class="eq-layout">
    <section class="eq-col eq-col-knight" aria-label="Your knight">
      <div class="eq-doll" id="equipDoll">
        <div class="eq-hero"><canvas id="equipHero" width="200" height="260" aria-hidden="true"></canvas></div>
      </div>
      <div class="eq-levelbox" id="equipLevel"></div>
      <div id="equipRunWrap" hidden><h3>Blessings this expedition</h3><div class="equip-list" id="equipRun"></div></div>
    </section>
    <section class="eq-col eq-col-stats" aria-labelledby="equipStatsTitle">
      <h3 id="equipStatsTitle">Character</h3>
      <div id="equipChar"></div>
    </section>
    <section class="eq-col eq-col-avail" aria-labelledby="equipAvailTitle">
      <h3 id="equipAvailTitle"></h3>
      <div id="equipAvail"></div>
      <div class="eq-bag">
        <h3>Carried</h3><div class="eq-carried" id="equipCarried"></div>
        <div class="equip-purse" id="equipPurse"></div>
      </div>
    </section>
  </div>
</div>`;
document.body.appendChild(ov);

/* ---------- helpers ---------- */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const icon=i=>UPDATE_ART.icon('ui_items',i,'eq-ico')||`<span class="eq-ico" style="background-position:${(i%3)*50}% ${Math.floor(i/3)*50}%"></span>`;
// the relic sheet holds 14; later relics (the Wolf-Fang Charm) show a gem in their own colour
const relicIcon=idx=>UPDATE_ART.icon(idx<14?'ui_relics':'ui_relic_fang',idx<14?idx:0,'eq-ico')||(idx<14?`<span class="eq-ico eq-relic" style="background-position:${(idx%7)*100/6}% ${Math.floor(idx/7)*100}%"></span>`
  :UPDATE_ART.has('relic_fang')?UPDATE_ART.icon('relic_fang',0,'eq-ico'):`<span class="eq-ico eq-relic eq-relic-gem" style="--gem:${(RL()&&RL().LIST[idx]&&RL().LIST[idx].col)||'#c9a25a'}"></span>`);
function card(ico,name,lines,cls='',extra=''){return `<div class="eq-card ${cls}">${ico}<div class="eq-text"><div class="eq-name">${esc(name)}</div>${lines.map(l=>`<div class="eq-line">${esc(l)}</div>`).join('')}${extra}</div></div>`}
function pips(n,max){let s='';for(let i=0;i<max;i++)s+=`<i class="${i<n?'on':i===n?'next':''}"></i>`;return `<span class="eq-pips" aria-label="${n} of ${max}">${s}</span>`}
const RL=()=>typeof RELICS!=='undefined'?RELICS:null;

let sel='sword';   // chosen slot: 'sword', 'armor', or relic slot 0, 1, 2

/* ---------- the knight and his slots ---------- */
const heroImg=(typeof HERO_IMG!=='undefined'&&HERO_IMG)||(()=>{const i=new Image();i.src='assets/hero_atlas.png';return i})();
function drawHero(){const c=$('equipHero');if(typeof HERO_APPEARANCE!=='undefined'&&HERO_APPEARANCE.preview(c,undefined,true))return;
  if(typeof EQUIPPED_KNIGHT!=='undefined'&&EQUIPPED_KNIGHT.drawPreview(c))return;const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);
  if(!heroImg.complete||!heroImg.naturalWidth){heroImg.addEventListener('load',drawHero,{once:true});return}
  // front-facing idle frame (row 0, column 1); the knight fills x 66-166, y 50-180 of the 224x192 cell
  g.imageSmoothingEnabled=false;g.drawImage(heroImg,224+62,46,100,130,0,0,200,260)}
function tile(slot,inner,name,label,cls=''){return `<button type="button" class="eq-tile eq-at-${slot} ${cls}${sel===slot?' is-sel':''}" data-slot="${slot}" aria-label="${esc(label)}" aria-pressed="${sel===slot}" title="${esc(label)}">${inner}<span class="eq-tile-name">${esc(name)}</span></button>`}
function renderDoll(){
  const sw=SAVE.sword|0,ar=SAVE.armor|0;let h='';
  {const w=GEAR.worn('w'),a=GEAR.worn('a');
    h+=tile('sword',gIcon(w),GEAR.name(w),`Weapon: ${GEAR.name(w)}`,'r'+w.r);
    h+=tile('armor',gIcon(a),GEAR.name(a),`Armor: ${GEAR.name(a)}`,'r'+a.r)}
  const R=RL();
  if(R){const S=R.data(),n=R.slots();
    for(let i=0;i<3;i++){const id=S.equipped[i];
      if(id){const r=R.BY[id];h+=tile(i,relicIcon(R.LIST.indexOf(r)),r.name,`Relic slot ${i+1}: ${r.name}`)}
      else if(i<n)h+=tile(i,'<span class="eq-ico eq-empty"></span>','Empty',`Relic slot ${i+1}: empty`,'is-empty');
      else h+=tile(i,'<span class="eq-ico eq-locked"></span>','Locked','Relic slot 3: opens after your first victory','is-empty is-locked')}}
  const d=$('equipDoll');d.querySelectorAll('.eq-tile').forEach(t=>t.remove());d.insertAdjacentHTML('beforeend',h)}

/* ---------- level, XP and stat points ---------- */
function renderChar(){const S=C(),st=P&&P.st?P.st:computeStats(),max=S.level>=MAX_LEVEL,nx=need(S.level);
  const rows=ATTR.map((a,i)=>`<div class="eq-attr eq-attr-${a.id}">${UPDATE_ART.icon('ui_stat_icons',i)||UPDATE_ART.icon('stat_icons',i)||'<span class="eq-attr-gem" aria-hidden="true"></span>'}<div class="eq-attr-txt"><span class="eq-attr-name">${a.name}</span><span class="eq-attr-fx">${a.fx}</span></div>
    <span class="eq-attr-val">${S.attr[a.id]}</span><button type="button" class="eq-plus" data-attr="${a.id}" aria-label="Add a point to ${a.name}"${S.pts>0?'':' disabled'}>+</button></div>`).join('');
  $('equipLevel').innerHTML=`
    <div class="eq-level"><span class="eq-lvbadge${S.level>=10?' is-double':''}" aria-hidden="true"><b>${S.level}</b></span><span class="eq-lv">Level ${S.level}</span><span class="eq-xp-txt">${max?'Highest level':`${S.xp} / ${nx} XP`}</span></div>
    <div class="eq-xpbar" role="progressbar" aria-label="Experience" aria-valuemin="0" aria-valuemax="${nx}" aria-valuenow="${max?nx:S.xp}"><i style="width:${max?100:Math.min(100,S.xp/nx*100)}%"></i></div>
    <div class="eq-points${S.pts?' has':''}">${S.pts?`${S.pts} stat point${S.pts>1?'s':''} to spend`:'Defeat foes in the Spire to earn XP.'}</div>`;
  $('equipChar').innerHTML=`
    <div class="eq-appearance"><button type="button" class="ghost" data-act="avatar">Avatar</button><button type="button" class="ghost" data-act="cosmetics">Cosmetics</button></div>
    <div class="eq-ptsline${S.pts?' has':''}"><span class="eq-ptsnum">${S.pts}</span> point${S.pts===1?'':'s'} to spend</div>
    <div class="eq-attrs">${rows}</div>
    <p class="eq-pick-msg">Past ${SOFT_CAP} points, a stat gives half as much per point.</p>
    <dl class="eq-derived">
      <div><dt>Damage</dt><dd>${Math.round(st.dmg)}</dd></div><div><dt>Max health</dt><dd>${Math.round(st.maxHp)}</dd></div>
      <div><dt>Guard</dt><dd>${Math.round(st.def*100)}%</dd></div><div><dt>Critical</dt><dd>${Math.round(st.crit*100)}%</dd></div>
    </dl>
    <div class="eq-reset-row"><button type="button" class="ghost eq-reset" data-act="reset"${!spent()||RUN?' disabled':''}>Reset points</button><span class="eq-pick-msg">${RUN?'Reset in Thornwick, between expeditions.':spent()?'Free while you are in Thornwick.':'Nothing spent yet.'}</span></div>`}

/* ---------- what is available for the chosen slot ---------- */
/* weapon and armor: what you wear, the forge tier, and the gear in your pack (from gear.js) */
const GK=s=>s==='sword'?'w':'a';
const gIcon=it=>{const h=GEAR.html(it,'eq-ico eq-gico'),rc=GEAR.RAR[it.r].col;return /style="/.test(h)?h.replace('style="',`style="--rc:${rc};`):h.replace(/^<(img|span)/,`<$1 style="--rc:${rc}"`)};
let salvArm=null;   // the item whose Salvage button is waiting for a second press
let forgeArm=null;  // 'sword' or 'armor' while its Reforge button is waiting for a second press
let availSel=null;  // the slot the item list was last drawn for, so a redraw keeps its scroll position
// a button that asks for a second press: both labels share one grid cell, so it keeps the size of the longer one
// and nothing around it moves when it switches to "Confirm" (css: .eq-2state)
const twoLabels=(a,b)=>`<span class="eq-2s-a">${esc(a)}</span><span class="eq-2s-b">${esc(b)}</span>`;
function gearLines(it,st){const b=GEAR.base(it);
  return it.k==='w'?[`Damage ${Math.round(st.dmg)} · speed ${Math.round(b.spd*100)}% · reach ${Math.round(b.reach*100)}%`]
                   :[`Max health ${Math.round(st.maxHp)} · guard ${Math.round(st.def*100)}%`]}
const traitsHtml=it=>it.t.length?`<ul class="eq-traits">${it.t.map(t=>`<li>${esc(GEAR.TRAITS[t].name)}: ${esc(GEAR.TRAITS[t].txt)}</li>`).join('')}</ul>`:'';
// what changes if you put this item on: green gains, red losses
function diffChips(k,uid){const now=GEAR.preview(k,GEAR.D()[k]),then=GEAR.preview(k,uid),ch=[];
  const add=(label,d,fmt)=>{if(Math.abs(d)<0.005)return;ch.push(`<span class="eq-chip ${d>0?'up':'down'}">${d>0?'+':'−'}${fmt(Math.abs(d))} ${label}</span>`)};
  add('damage',Math.round(then.dmg)-Math.round(now.dmg),v=>v);
  add('swing speed',then.atkSpd/now.atkSpd-1,v=>Math.round(v*100)+'%');
  add('reach',then.reach/now.reach-1,v=>Math.round(v*100)+'%');
  add('health',Math.round(then.maxHp)-Math.round(now.maxHp),v=>v);
  add('guard',then.def-now.def,v=>Math.round(v*100)+'%');
  add('critical',then.crit-now.crit,v=>Math.round(v*100)+'%');
  add('move speed',then.move/now.move-1,v=>Math.round(v*100)+'%');
  return `<div class="eq-chips">${ch.length?ch.join(''):'<span class="eq-chip">Same stats</span>'}</div>`}
function gearView(kind){const k=GK(kind),sword=k==='w',it=GEAR.worn(k),rc=GEAR.RAR[it.r],st=P&&P.st?P.st:computeStats(),b=GEAR.base(it);
  let h=`<div class="eq-card is-worn eq-gear" style="--rc:${rc.col}">${gIcon(it)}<div class="eq-text"><div class="eq-name" style="color:${rc.col}">${esc(GEAR.name(it))}</div>
    <div class="eq-line">${rc.name} ${sword?'weapon':'armor'}. ${esc(b.desc)}</div>${gearLines(it,st).map(l=>`<div class="eq-line eq-strong">${esc(l)}</div>`).join('')}${traitsHtml(it)}</div></div>`;
  // forge tier: Brannoc's work powers whatever you wear
  const lv=sword?SAVE.sword|0:SAVE.armor|0,c=upCost(lv),here=G.scene&&G.scene.id==='forge',ok=canPay(c.gold,c.shards);
  const cost=`${c.gold} crowns${c.shards?`, ${c.shards} shard${c.shards>1?'s':''}`:''}`;
  const fArmed=forgeArm===kind&&here&&ok&&lv<5;
  h+=`<div class="eq-forgerow"><div class="eq-forge-info"><span class="eq-forge-label">Forge tier: ${GEAR.TIER[lv]}</span>${pips(lv,5)}
    <span class="eq-pick-msg">${lv<5?`Next: ${GEAR.TIER[lv+1]}, ${cost}`:'Highest tier'}</span>
    <span class="eq-pick-msg">Brannoc’s forge tier powers whatever ${sword?'weapon':'armor'} you wear.</span></div>
    ${lv<5?(here?`<button type="button" class="ghost eq-forge eq-2state${fArmed?' is-armed':''}" data-act="forge"${ok?'':' disabled'}>${twoLabels('Reforge',`Confirm: ${cost}`)}</button>`:'<span class="eq-pick-msg eq-forge-where">Reforge at Brannoc’s forge</span>'):''}</div>`;
  // the pack: every other weapon (or armor) you own, plus the forged one if you are wearing a found piece
  const opts=(it.uid?[{uid:null,k,b:sword?'sword':'plate',r:0,t:[]}]:[]).concat(GEAR.items(k).filter(x=>x.uid!==it.uid)).sort((a,b2)=>b2.r-a.r);
  h+=`<div class="eq-pick-head">${sword?'Weapons':'Armor'} in your pack <span class="eq-count" title="Gear in your pack, of the most you can carry">${GEAR.D().items.length} / ${GEAR.CAP}</span></div>`;
  if(!opts.length)h+=`<p class="eq-pick-msg">Nothing else yet. Bosses always drop gear; elites, old chests and the odd foe sometimes do.</p>`;
  else h+=`<div class="eq-gopts">`+opts.map(o=>{const r=GEAR.RAR[o.r],ob=GEAR.base(o),armed=salvArm===o.uid,v=GEAR.SALVAGE[o.r];
    return `<div class="eq-gopt" style="--rc:${r.col}">${gIcon(o)}<div class="eq-text"><div class="eq-name" style="color:${r.col}">${esc(GEAR.name(o))}</div>
      <div class="eq-line">${o.uid?r.name:'Forged'} ${sword?'weapon':'armor'}. ${esc(ob.desc)}</div>${traitsHtml(o)}${diffChips(k,o.uid)}</div>
      <div class="eq-gbtns"><button type="button" class="ghost eq-equip" data-act="equip" data-uid="${o.uid||''}">Equip</button>
      ${o.uid?`<button type="button" class="ghost eq-salv eq-2state${armed?' is-armed':''}" data-act="salvage" data-uid="${o.uid}">${twoLabels('Salvage',`Confirm: +${v.gold} crowns${v.shards?`, +${v.shards} shard${v.shards>1?'s':''}`:''}`)}</button>`:''}</div></div>`}).join('')+'</div>';
  return[sword?'Weapon':'Armor',h]}
function relicView(i){const R=RL();if(!R)return['Relics','<p class="eq-pick-msg">No relics in this game.</p>'];
  const S=R.data(),n=R.slots(),cur=S.equipped[i],spare=S.relics.filter(id=>!S.equipped.includes(id));
  if(i>=n)return['Locked relic slot','<p class="eq-pick-msg">A third relic slot opens after your first victory over the Hollow King.</p>'];
  let h='';
  if(cur){const r=R.BY[cur];h+=card(relicIcon(R.LIST.indexOf(r)),r.name,[r.desc],'is-worn')+`<div class="eq-pick-actions"><button type="button" class="ghost" data-act="off">Take off</button></div>`}
  if(spare.length)h+=`<div class="eq-pick-head">${cur?'Swap it for':'Wear one of these'}</div><div class="eq-choices">`+spare.map(id=>{const r=R.BY[id];
      return `<button type="button" class="eq-choice" data-relic="${id}">${card(relicIcon(R.LIST.indexOf(r)),r.name,[r.desc])}</button>`}).join('')+'</div>';
  else h+=`<p class="eq-pick-msg">${S.relics.length?'Every relic you own is already worn.':'You have no relics yet. Bosses carry them, elites guard them and old chests hide them.'}</p>`;
  h+=`<p class="eq-foot">Relics found: ${S.relics.length} of ${R.LIST.length}</p>`;
  return[`Relic slot ${i+1}`,h]}
function renderAvail(){const[t,h]=sel==='sword'||sel==='armor'?gearView(sel):relicView(sel);
  // the title carries the chosen slot's icon, so it is clear which slot this column is about
  let ico;const R=RL();
  if(sel==='sword'||sel==='armor')ico=gIcon(GEAR.worn(GK(sel)));
  else{const id=R&&R.data().equipped[sel];ico=id?relicIcon(R.LIST.indexOf(R.BY[id])):'<span class="eq-ico eq-empty"></span>'}
  $('equipAvailTitle').innerHTML=`<span class="eq-title-ico">${ico}</span>${esc(t)}`;
  // keep the list where it was when only its contents change (Salvage, Equip, Reforge); start at the top for a new slot
  const a=$('equipAvail'),same=availSel===sel,top=a.scrollTop;a.innerHTML=h;a.scrollTop=same?Math.min(top,a.scrollHeight-a.clientHeight):0;availSel=sel}

/* ---------- carried, blessings, purse ---------- */
function renderBag(){const run=!!RUN,c=[];
  c.push(card('<span class="eq-ico eq-draught"></span>','Healing draughts',[`${SAVE.potions} of ${SAVE.potCap} carried`]));
  if(SAVE.ward)c.push(card(icon(ICON.ward),'Ward Charm',['Rise again once if you fall.']));
  if(run?RUN.whet:SAVE.whet)c.push(card(icon(ICON.whet),'Whetted blade',[run?'Strikes 25% harder this expedition.':'Strikes 25% harder next expedition.']));
  if(run?RUN.stew:SAVE.stew)c.push(card(icon(ICON.stew),'Hearty stew',[run?'+25 max health this expedition.':'+25 max health next expedition.']));
  if(SAVE.dawn)c.push(card(icon(ICON.dawn),'Dawn Prayer',['Choose a blessing at the Spire’s door.']));
  if(SAVE.candles)c.push(card(icon(ICON.candle),'Vigil Candles',[`${SAVE.candles} lit: +${SAVE.candles} draught${SAVE.candles>1?'s':''} carried`]));
  $('equipCarried').innerHTML=c.join('');
  const bl=run&&RUN.bc?Object.entries(RUN.bc).filter(([,n])=>n>0):[];
  $('equipRunWrap').hidden=!bl.length;
  $('equipRun').innerHTML=bl.map(([id,n])=>{const b=BL[id];return b?`<div class="eq-bless"><span class="eq-bico" style="background:${b.col}">${esc(b.ico)}</span><span><b>${esc(b.name)}${n>1?' '+ROMAN[Math.min(5,n)]:''}</b> ${esc(b.desc)}</span></div>`:''}).join('');
  const gold=Math.round(SAVE.gold+(run?RUN.gold:0)),sh=SAVE.shards+(run?RUN.shards:0);
  $('equipPurse').innerHTML=`<span title="Crowns"><i class="eq-ico eq-coin" aria-hidden="true"></i>${gold} crowns</span><span title="Iron shards"><i class="eq-ico eq-shard" aria-hidden="true"></i>${sh} iron shard${sh===1?'':'s'}</span>`}

function render(){
  // a redraw must not move the screen under the cursor: remember every scrolled panel and put it back afterwards
  // (the item list itself starts at the top again when you pick a different slot)
  const prevSel=availSel,keep=ov.hidden?[]:[ov,...ov.querySelectorAll('*')].filter(e=>e.scrollTop>0).map(e=>[e,e.scrollTop]);
  try{drawHero()}catch(e){console.error('Knight preview:',e)}C();const R=RL();if(typeof sel==='number'&&R&&sel>=3)sel='sword';renderDoll();renderChar();renderAvail();renderBag();
  for(const[e,t]of keep)if(e.isConnected&&!(e.id==='equipAvail'&&prevSel!==sel))e.scrollTop=t}
function refocus(q){const b=ov.querySelector(q);if(b&&!b.disabled)b.focus({preventScroll:true});else $('equipCloseBtn').focus({preventScroll:true})}

/* ---------- actions ---------- */
function setRelic(i,id){const S=RELICS.data();
  if(id){const at=S.equipped.indexOf(id);if(at>=0)S.equipped.splice(at,1);if(i<S.equipped.length)S.equipped[i]=id;else S.equipped.push(id)}
  else S.equipped.splice(i,1);
  save();if(P)computeStats();sfx(id?'bless':'blip');
  if(!id||i>=S.equipped.length)sel=Math.min(i,S.equipped.length);render();refocus(`.eq-tile[data-slot="${sel}"]`)}
function reforge(kind){const lv=SAVE[kind]|0;if(lv>=5||!(G.scene&&G.scene.id==='forge'))return;const c=upCost(lv);if(!canPay(c.gold,c.shards))return;
  forgeArm=null;pay(c.gold,c.shards);SAVE[kind]=lv+1;save();sfx('anvil');if(P)computeStats();render();refocus('.eq-forge')}
ov.addEventListener('click',e=>{
  if(e.target===ov){close();return}
  const t=e.target.closest('.eq-tile');
  if(t){const v=t.dataset.slot;sel=v==='sword'||v==='armor'?v:+v;salvArm=null;forgeArm=null;sfx('blip');render();refocus(`.eq-tile[data-slot="${v}"]`);return}
  const p=e.target.closest('.eq-plus');if(p&&!p.disabled){forgeArm=null;spend(p.dataset.attr);refocus(`.eq-plus[data-attr="${p.dataset.attr}"]`);return}
  const c=e.target.closest('.eq-choice');if(c&&typeof sel==='number'){setRelic(sel,c.dataset.relic);return}
  const a=e.target.closest('[data-act]');if(!a||a.disabled)return;
  if((a.dataset.act==='avatar'||a.dataset.act==='cosmetics')&&typeof PLAYER_AVATAR!=='undefined'){
    PLAYER_AVATAR.open(a.dataset.act,a);
    return;
  }
  if(a.dataset.act!=='forge')forgeArm=null;
  if(a.dataset.act==='off'&&typeof sel==='number')setRelic(sel,null);
  else if(a.dataset.act==='forge'&&(sel==='sword'||sel==='armor')){
    if(forgeArm!==sel){forgeArm=sel;salvArm=null;sfx('blip');render();refocus('.eq-forge')}   // first press asks to confirm
    else reforge(sel)}
  else if(a.dataset.act==='reset')resetPts();
  else if(a.dataset.act==='equip'&&(sel==='sword'||sel==='armor')){salvArm=null;GEAR.equip(GK(sel),a.dataset.uid||null);sfx('bless');render();refocus(`.eq-tile[data-slot="${sel}"]`)}
  else if(a.dataset.act==='salvage'){const uid=a.dataset.uid;
    if(salvArm!==uid){salvArm=uid;sfx('blip');render();refocus(`.eq-salv[data-uid="${uid}"]`)}   // first press asks to confirm
    else{salvArm=null;GEAR.salvage(uid);render();refocus('.eq-equip')}}
});

/* ---------- open and close ---------- */
let fromPause=false;
function open(){
  if(!G.started||!ov.hidden)return;
  forgeArm=null;salvArm=null;availSel=null;
  fromPause=!$('pause').hidden;
  if(fromPause)$('pause').hidden=true;
  else if(!hudReady()||G.modal)return;   // a simple message is dismissed; a question or another menu waits
  // show the screen first and draw it after, so a drawing error can never leave the game paused with nothing on screen
  ov.hidden=false;G.modal=true;try{render()}catch(e){console.error('Equipment screen:',e)}sfx('blip');
  refocus(`.eq-tile[data-slot="${sel}"]`)}
function close(){
  if(ov.hidden)return;ov.hidden=true;
  if(fromPause){$('pause').hidden=false;$('resumeBtn').focus({preventScroll:true})}
  else{G.modal=false;clearKeys();btn.focus({preventScroll:true})}
  fromPause=false}
btn.addEventListener('click',e=>{e.stopPropagation();auInit();open()});
btn.addEventListener('pointerdown',e=>e.stopPropagation());
$('equipCloseBtn').addEventListener('click',close);
// keys: I opens and closes; Esc closes. Runs before game.js's own handler.
addEventListener('keydown',e=>{
  if(typeof PLAYER_AVATAR!=='undefined'&&PLAYER_AVATAR.active)return;
  if(e.target&&e.target.tagName==='INPUT')return;
  if(!ov.hidden){if(e.code==='Escape'||e.code==='KeyI'){e.preventDefault();e.stopImmediatePropagation();close()}return}
  if(e.code==='KeyI'&&G.started&&$('title').hidden&&(!G.modal||!$('pause').hidden||!$('dlg').hidden||!$('pick').hidden)){e.preventDefault();e.stopImmediatePropagation();open()}
},true);
addEventListener('heroappearanceload',()=>{if(!ov.hidden)drawHero()});

// The icon stays clear; available points remain on the character card and attributes screen.
function syncBadge(){const n=C().pts;
  btn.setAttribute('aria-label',n?`Equipment (I), ${n} stat point${n>1?'s':''} to spend`:'Equipment (I)')}
/* ---------- character ccard on the HUD (top left): level, XP and points; opens this screen ---------- */
const ccard=document.createElement('div');
ccard.id='charCard';ccard.hidden=true;
ccard.innerHTML='<button type="button" class="cc-avatar" id="playerAvatarBtn" aria-label="Change player avatar" title="Change player avatar"><canvas id="playerAvatarCanvas" width="96" height="96" aria-hidden="true"></canvas></button><button type="button" class="cc-main" id="characterStatsBtn" aria-label="Open Equipment and attributes"><span class="cc-top"><span class="cc-lv"></span><span class="cc-pts" hidden></span></span><span class="cc-xp" aria-hidden="true"><i></i></span><span class="cc-xptxt"></span></button>';
document.body.appendChild(ccard);
$('characterStatsBtn').addEventListener('click',e=>{e.stopPropagation();auInit();open()});
$('playerAvatarBtn').addEventListener('click',e=>{e.stopPropagation();auInit();if(typeof PLAYER_AVATAR!=='undefined')PLAYER_AVATAR.open()});
ccard.addEventListener('pointerdown',e=>e.stopPropagation());   // not the touch joystick
function syncCard(){const S=C(),max=S.level>=MAX_LEVEL,nx=need(S.level);
  if(typeof PLAYER_AVATAR!=='undefined')PLAYER_AVATAR.paintHud();
  ccard.querySelector('.cc-lv').textContent=`Level ${S.level}`;
  const p=ccard.querySelector('.cc-pts');p.hidden=!S.pts;p.textContent=`+${S.pts} point${S.pts>1?'s':''}`;
  ccard.querySelector('.cc-xp i').style.width=(max?100:Math.min(100,S.xp/nx*100))+'%';
  ccard.querySelector('.cc-xptxt').textContent=max?'Highest level':`${S.xp} / ${nx} XP`;
  ccard.classList.toggle('has-pts',!!S.pts);
  ccard.setAttribute('aria-label',`Character: level ${S.level}, ${max?'highest level':`${S.xp} of ${nx} XP`}${S.pts?`, ${S.pts} stat point${S.pts>1?'s':''} to spend`:''}. Open Equipment`)}

const sync=()=>{btn.hidden=ccard.hidden=$('pauseBtn').hidden;syncBadge();syncCard()};
new MutationObserver(sync).observe($('pauseBtn'),{attributes:true,attributeFilter:['hidden']});sync();
// keep the badge and ccard right whatever changes them (kills, level-ups, spending, a loaded save)
let lastKey='';setInterval(()=>{const S=C(),k=S.level+'|'+S.xp+'|'+S.pts;if(k!==lastKey){lastKey=k;syncBadge();syncCard()}},250);

// pause menu entry, under Resume
{const col=document.querySelector('#pause .col');if(col){const b=document.createElement('button');b.className='ghost';b.id='equipPauseBtn';b.type='button';b.textContent='Equipment';
  b.addEventListener('click',open);col.insertBefore(b,col.children[1]||null)}}
// How to play lists the key
{const dl=document.getElementById('helpKeys');if(dl){const d=document.createElement('div');d.innerHTML='<dt><kbd>I</kbd></dt><dd>Equipment and level</dd>';dl.appendChild(d)}}

window.EQUIPMENT={open,close,render,drawHero,gainXp,need,maxLevel:MAX_LEVEL,pointsPerLevel:PTS_PER_LEVEL};
})();

/* Ravenmoor home: the trophy hall and cottage upgrades.
   - Trophies: feats tracked across expeditions (bosses, flawless halls, kills, levels, finds). Each pays crowns once and
     hangs as a small shield on the cottage's back wall. The trophy chest opens the Trophy Hall panel.
   - Cottage upgrades, bought from the Home ledger by the door: Feather Bed, Herb Garden, Training Dummy, Armory Rack,
     Runed Hearthstone. Each shows up in the cottage once built.
   Loaded after village.js (it wraps sleep) and before equipment.js and gear.js's pack limit uses it.
   Like relics.js, this file wraps game.js functions and does not edit them. */
const HOME=(()=>{
/* ---------- save ---------- */
function H(){SAVE.home=Object.assign({bed:0,herbs:0,dummy:0,rack:0,hearth:0},SAVE.home||{});SAVE.troph=SAVE.troph||{};return SAVE}

/* ---------- cottage upgrades ---------- */
const UP=[
  {id:'bed',   name:'Feather Bed',      max:3,cost:[{g:120},{g:300,s:1},{g:600,s:3}],desc:l=>`Sleep in it to wake Well Rested: +${l*10} max health on your next expedition.`},
  {id:'herbs', name:'Herb Garden',      max:2,cost:[{g:200},{g:450,s:2}],        desc:l=>`Start each expedition with ${l} extra draught${l>1?'s':''}, up to what you can carry.`},
  {id:'dummy', name:'Training Dummy',   max:2,cost:[{g:250},{g:550,s:2}],        desc:l=>`Earn ${l*10}% more XP from every foe.`},
  {id:'rack',  name:'Armory Rack',      max:1,cost:[{g:300,s:1}],                desc:()=>'Carry 20 more pieces of gear in your pack.'},
  {id:'hearth',name:'Runed Hearthstone',max:1,cost:[{g:500,s:3}],                desc:()=>'+15 max health, always.'},
];
const lvl=id=>H().home[id]|0;
const xpMult=()=>1+0.1*lvl('dummy');
const packBonus=()=>lvl('rack')?20:0;
const allMaxed=()=>UP.every(u=>lvl(u.id)>=u.max);
const costTxt=c=>`${c.g} crowns${c.s?`, ${c.s} shard${c.s>1?'s':''}`:''}`;
function ledger(){H();
  const opts=UP.filter(u=>!u.req||u.req()).map(u=>{const l=lvl(u.id),ix=UP.indexOf(u);   // u.req: an upgrade that unlocks later (the Wolf Pelt Rug, thornwood.js)
    if(l>=u.max)return{label:`${u.name}${u.max>1?' '+ROMAN[l]:''}: built. ${u.desc(l)}`,disabled:true,ledger:{ix,u,l,built:true}};
    const c=u.cost[l];return{label:`${l?'Improve':'Build'} ${u.name}${u.max>1?' '+ROMAN[l+1]:''}. ${u.desc(l+1)}`,cost:costTxt(c),disabled:!canPay(c.g,c.s||0),ledger:{ix,u,l,c},
      fn:()=>{pay(c.g,c.s||0);H().home[u.id]=l+1;save();if(P)computeStats();sfx('anvil');
        banner(`${u.name}${u.max>1?' '+ROMAN[l+1]:''}`,u.desc(l+1),2.6);rebuildHome();check();ledger()}}});
  opts.push({label:'Close the ledger'});
  dialog('Home ledger',`Improve your cottage. You have ${SAVE.gold} crowns and ${SAVE.shards} iron shard${SAVE.shards===1?'':'s'}.`,opts,'Your cottage');
  ledgerLayout()}
/* The ledger's rows, laid out after the dialog is drawn: icon | name, level pips and effect | cost or "Built".
   The plain label stays as each button's accessible name; only the visible layout changes (css: home.css .lg-*). */
function ledgerLayout(){if(typeof dlgOpts==='undefined')return;const btns=$('dlgOpts').children;
  const ico=(n,i,cls)=>typeof UPDATE_ART!=='undefined'?UPDATE_ART.icon(n,i,cls):'';
  const coin=ico('ui_items',7,'lg-cur'),shard=ico('ui_items',8,'lg-cur');
  $('dlgTxt').innerHTML=`Improve your cottage. <span class="lg-purse"><span>${coin}${SAVE.gold} crowns</span><span>${shard}${SAVE.shards} shard${SAVE.shards===1?'':'s'}</span></span>`;
  dlgOpts.forEach((o,i)=>{const L=o.ledger,b=btns[i];if(!L||!b)return;const{u,l}=L,next=L.built?l:l+1;
    // level gems (the forge-tier gems from the Equipment screen): filled = owned, amber outline = the level you'd buy, dark = still to come
    const gem=k=>{const f=k<l?1:(k===l&&!L.built?2:0);return ico('forge_tier_pips',f,'lg-gem'+(f===1?' on':''))||`<i class="lg-pip${f===1?' on':''}"></i>`};
    const pips=u.max>1?`<span class="lg-pips" title="Level ${l} of ${u.max}">${Array.from({length:u.max},(_,k)=>gem(k)).join('')}</span>`:'';
    const title=L.built?`${esc(u.name)}${u.max>1?' '+ROMAN[l]:''}`:`${l?'Improve':'Build'} ${esc(u.name)}${u.max>1?' '+ROMAN[next]:''}`;
    b.classList.add('ledger-row');b.classList.toggle('is-built',!!L.built);b.setAttribute('aria-label',o.label+(o.cost?' Cost: '+o.cost+'.':''));
    b.querySelector('.l').innerHTML=`${ico('home_upgrades',L.ix,'lg-ico')||'<span class="lg-ico"></span>'}<span class="lg-title">${title}${pips}</span><span class="lg-desc">${esc(u.desc(next))}</span>`;
    let cost;if(L.built)cost='<span class="lg-built">✓ Built</span>';
    else{const c=L.c,ng=Math.max(0,c.g-SAVE.gold),ns=Math.max(0,(c.s||0)-SAVE.shards);
      cost=`<span class="lg-amts"><span class="lg-amt${ng?' short':''}">${coin}${c.g}</span>${c.s?`<span class="lg-amt${ns?' short':''}">${shard}${c.s}</span>`:''}</span>`
        +(ng||ns?`<span class="lg-need">Need ${[ng?ng+' crowns':'',ns?ns+' shard'+(ns>1?'s':''):''].filter(Boolean).join(', ')}</span>`:'')}
    b.querySelector('.c').innerHTML=`<span class="lg-cost">${cost}</span>`})}

// stats: the hearthstone always, the feather bed's rest for one expedition
const _cs=computeStats;
computeStats=function(){const hp=P?P.hp:0,mh=P?P.maxHp:0;const st=_cs.apply(this,arguments);
  if(lvl('hearth'))st.maxHp+=15;if(RUN&&RUN.rested)st.maxHp+=10*RUN.rested;
  if(P){P.hp=hp||st.maxHp;P.maxHp=mh||st.maxHp;P.st=st;const old=P.maxHp;P.maxHp=st.maxHp;if(st.maxHp>old)P.hp+=st.maxHp-old;P.hp=Math.min(P.hp,P.maxHp)}
  return st};
// sleeping in the feather bed leaves you Well Rested
// (village.js keeps sleep() private, so it calls this hook after you sleep)
window.ON_SLEEP=function(){if(lvl('bed')){H().rested=lvl('bed');save();setTimeout(()=>{if(P)ftext(P.x,P.y-50,'Well Rested','#ffe08a',16)},400)}};
// at the start of an expedition: rest and herbs take effect
const _enterRoom=enterRoom;
enterRoom=function(){const r=_enterRoom.apply(this,arguments);
  if(RUN&&!RUN.homeDone){RUN.homeDone=true;let note=[];
    if(SAVE.rested){RUN.rested=SAVE.rested;SAVE.rested=0;note.push(`Well Rested: +${RUN.rested*10} max health`)}
    const hb=lvl('herbs');if(hb&&SAVE.potions<SAVE.potCap){const add=Math.min(hb,SAVE.potCap-SAVE.potions);SAVE.potions+=add;note.push(`+${add} draught${add>1?'s':''} from your garden`)}
    save();if(P){computeStats();P.hp=P.maxHp}
    if(note.length)setTimeout(()=>ftext(P.x,P.y-60,note.join('  ·  '),'#ffe08a',14),700)}
  return r};

/* ---------- trophies ---------- */
const tk=S=>(S.kills||0)+(RUN?RUN.kills||0:0);
const bk=(S,type)=>(S.bossKills&&S.bossKills[type])||0;            // times each boss has been beaten
const heirs=S=>(S.gear&&S.gear.items||[]).filter(i=>i.r===3).length;
const relicCount=S=>new Set(S.relics||[]).size;
// prog(S) gives [now, needed] so the Trophy Hall can show how far along an unearned trophy is
const TR=[
  {id:'setout', name:'Well Travelled',       desc:'Set out on 25 expeditions.',                            gold:60, test:S=>(S.runs||0)>=25,prog:S=>[S.runs||0,25]},
  {id:'warden', name:'Bone Breaker',         desc:'Defeat the Bone Warden 5 times.',                       gold:120,test:S=>bk(S,'warden')>=5,prog:S=>[bk(S,'warden'),5]},
  {id:'hexmother',name:'Hex Unwoven',        desc:'Defeat Hexmother Vael 3 times.',                        gold:180,test:S=>bk(S,'hexmother')>=3,prog:S=>[bk(S,'hexmother'),3]},
  {id:'king',   name:'Crownfall',            desc:'Defeat the Hollow King 3 times.',                       gold:300,test:S=>(S.wins||0)>=3,prog:S=>[S.wins||0,3]},
  {id:'steady', name:'Steady Hand',          desc:'Defeat the Hollow King without drinking a single draught on that expedition.',gold:250},
  {id:'untouched',name:'Untouched',          desc:'Clear 8 halls in a row without taking a single hit.',   gold:150,test:S=>(S.cleanBest||0)>=8,prog:S=>[S.cleanRun||0,8]},
  {id:'k100',   name:'Five Hundred Fallen',  desc:'Slay 500 foes.',                                        gold:100,test:S=>tk(S)>=500,prog:S=>[tk(S),500]},
  {id:'k1000',  name:'Five Thousand Fallen', desc:'Slay 5,000 foes.',                                      gold:400,test:S=>tk(S)>=5000,prog:S=>[tk(S),5000]},
  {id:'lv10',   name:'Seasoned',             desc:'Reach level 20.',                                       gold:120,test:S=>(S.level||1)>=20,prog:S=>[S.level||1,20]},
  {id:'lv25',   name:'Veteran of the Spire', desc:'Reach level 35.',                                       gold:250,test:S=>(S.level||1)>=35,prog:S=>[S.level||1,35]},
  {id:'heir',   name:'Heirloom Hoard',       desc:'Own 3 pieces of Heirloom gear at once.',                gold:200,test:S=>heirs(S)>=3,prog:S=>[heirs(S),3]},
  {id:'relics5',name:'Collector',            desc:'Find 12 different relics.',                             gold:250,test:S=>relicCount(S)>=12,prog:S=>[relicCount(S),12]},
  {id:'master', name:'Brannoc’s Masterwork', desc:'Forge both your blade and your armor to their highest tier.',gold:200,test:S=>S.sword>=5&&S.armor>=5,prog:S=>[Math.min(5,S.sword||0)+Math.min(5,S.armor||0),10]},
  {id:'rich',   name:'Full Coffers',         desc:'Hold 5,000 crowns at once.',                            gold:0,  test:S=>S.gold>=5000,prog:S=>[S.gold||0,5000]},
  {id:'curse3', name:'Deep in the Curse',    desc:'Reach curse tier 6.',                                   gold:400,test:S=>(S.curse||0)>=6,prog:S=>[S.curse||0,6]},
  {id:'homely', name:'Home Sweet Home',      desc:'Make every improvement to your cottage.',               gold:100,test:()=>allMaxed()},
];
const BY=Object.fromEntries(TR.map(t=>[t.id,t]));
// a trophy's crowns are paid once per save, even if it is lost to the stricter rules and earned again
function unlock(id){const S=H();if(S.troph[id])return;const t=BY[id];S.troph[id]=Math.max(1,S.runs||1);
  S.trophPaid=S.trophPaid||{};const pay=t.gold&&!S.trophPaid[id];if(pay)S.gold+=t.gold;S.trophPaid[id]=true;save();sfx('win');
  banner(`Trophy: ${t.name}`,`${t.desc}${pay?` +${t.gold} crowns.`:''}`,3);
  if(G.scene&&G.scene.id==='home')rebuildHome()}
// once per save: trophies won under the old, easier rules are taken back unless they meet the new ones
const RULES=2,EVENT_ONLY_REVOKE=['steady'];
function migrate(S){if(S.trophyRules>=RULES)return;S.trophPaid=S.trophPaid||{};
  for(const t of TR)if(S.troph[t.id]){S.trophPaid[t.id]=true;
    if(EVENT_ONLY_REVOKE.includes(t.id)||(t.test&&!t.test(S)))delete S.troph[t.id]}
  S.trophyRules=RULES;save()}
function check(){const S=H();migrate(S);for(const t of TR)if(t.test&&!S.troph[t.id]&&t.test(S))unlock(t.id)}
// boss kills are counted; the Hollow King beaten without a draught earns Steady Hand
const _kill=killEnemy;
killEnemy=function(e,silent){const was=e&&e.dead;const r=_kill.apply(this,arguments);
  if(!was&&!silent&&e&&e.boss&&RUN){const S=H();S.bossKills=S.bossKills||{};S.bossKills[e.type]=(S.bossKills[e.type]||0)+1;
    if(BY[e.type]&&!BY[e.type].test)unlock(e.type);
    if(e.type==='king'&&!RUN.drank)unlock('steady');check()}return r};
const _drink=drinkPotion;
drinkPotion=function(){const before=SAVE.potions;const r=_drink.apply(this,arguments);if(RUN&&SAVE.potions<before)RUN.drank=true;return r};
// taking a hit marks the hall as touched and breaks the run of clean halls
const _hurt=hurtPlayer;
hurtPlayer=function(){const hp=P?P.hp:0;const r=_hurt.apply(this,arguments);if(P&&P.hp<hp&&G.scene){G.scene.hurt=true;SAVE.cleanRun=0}return r};
// watch for cleared halls and stat-based feats
setInterval(()=>{if(!G.started)return;const sc=G.scene;
  if(sc&&sc.type==='room'&&sc.cleared&&!sc.trophyChecked){sc.trophyChecked=true;
    if(!sc.hurt){SAVE.cleanRun=(SAVE.cleanRun||0)+1;SAVE.cleanBest=Math.max(SAVE.cleanBest||0,SAVE.cleanRun)}else SAVE.cleanRun=0}
  check()},400);

/* ---------- the trophy hall panel ---------- */
const ov=document.createElement('div');ov.id='hall';ov.className='overlay';ov.hidden=true;
ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','hallTitle');
ov.innerHTML=`<div class="box plaque">
  <div class="hall-header"><h2 id="hallTitle">Trophy Hall</h2><button type="button" class="ghost" id="hallCloseBtn">Back</button></div>
  <div class="hall-rule" aria-hidden="true"><span></span></div>
  <div class="hall-stats" id="hallStats"></div>
  <div class="hall-controls">
    <div class="hall-filters">
      <label id="hallRegionField">Village <select id="hallRegion"></select></label>
      <label>Show <select id="hallStatus"><option value="all">All trophies</option><option value="earned">Earned</option><option value="unearned">To earn</option></select></label>
    </div>
    <div class="hall-progress" id="hallProgress" aria-live="polite"></div>
  </div>
  <div class="hall-grid" id="hallGrid"></div>
</div>`;
document.body.appendChild(ov);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let hallRegion='thornwick';
function renderHall(){
  const S=H(),{regions,collection,icon}=REGIONAL_TROPHIES;
  const filter=hallRegion==='thornwick'?$('hallRegion').value:hallRegion;
  const status=$('hallStatus').value;
  const trophies=collection(hallRegion).filter(t=>filter==='all'||t.region===filter).map(t=>[t,t.progress()]);
  const earned=trophies.filter(([,progress])=>progress).length;
  const visible=trophies.filter(([,progress])=>status==='all'||(status==='earned')===!!progress);
  const grid=$('hallGrid'),opened=new Set([...grid.querySelectorAll('details[open]')].map(el=>el.dataset.trophy));
  const scrollTop=grid.scrollTop;
  $('hallProgress').innerHTML=`<span>${earned} of ${trophies.length} earned</span><span class="hall-bar" aria-hidden="true"><i style="width:${trophies.length?100*earned/trophies.length:0}%"></i></span>`;
  grid.innerHTML=visible.map(([t,progress])=>{
    const art=icon(t);
    return `<details class="hall-t${progress?' is-on':''}" data-trophy="${esc(t.id)}">
      <summary class="hall-t-head"><span class="hall-shield${art?' has-art':''}" aria-hidden="true">${art}</span>
        <span class="hall-txt"><span class="hall-name">${esc(t.name)}</span>
        <span class="hall-meta">${esc(progress?.label??progLine(t,S))} · ${esc(regions[t.region])}</span></span>
        <span class="hall-expand" aria-hidden="true"></span>
      </summary>
      <div class="hall-guide">
        ${t.art?REGIONAL_TROPHIES.icon(t,'hall-detail-art'):''}
        <p class="hall-desc">${esc(t.desc)}</p><p><strong>Where to go</strong> ${esc(QUEST_DIRECTIONS.trophy(t))}</p>
      </div>
    </details>`;
  }).join('')||`<p class="hall-empty">${status==='earned'?'No trophies earned here yet.':'No trophies match this filter.'}</p>`;
  for(const card of grid.querySelectorAll('details'))card.open=opened.has(card.dataset.trophy);
  grid.scrollTop=scrollTop;
}
function progLine(t,S){const parts=[];
  if(t.prog){const[n,need]=t.prog(S);parts.push(`${Math.min(n,need).toLocaleString()} / ${need.toLocaleString()}`)}
  parts.push(t.gold&&!(S.trophPaid&&S.trophPaid[t.id])?`Reward: ${t.gold} crowns`:'Not yet earned');return parts.join(' · ')}
function openHall(requested){
  if(!ov.hidden||G.modal)return;
  const {regions}=REGIONAL_TROPHIES,S=H();
  hallRegion=typeof requested==='string'&&Object.hasOwn(regions,requested)?requested:G.scene?.hallRegion??'thornwick';
  const all=hallRegion==='thornwick',select=$('hallRegion');
  $('hallTitle').textContent=all?'Hall of Legends':regions[hallRegion]+' Trophy Hall';
  $('hallRegionField').hidden=!all;
  if(all)select.replaceChildren(new Option('All villages','all'),...Object.entries(regions).map(([id,name])=>new Option(name,id)));
  $('hallStatus').value='all';
  $('hallGrid').replaceChildren();
  const stats=$('hallStats'),stat=(k,v)=>`<div><dt>${k}</dt><dd>${v}</dd></div>`;
  stats.hidden=!all;
  if(all)stats.innerHTML=`<dl>${stat('Expeditions',S.runs||0)}${stat('Victories',S.wins||0)}${stat('Deepest',S.bestAct?'Act '+ROMAN[S.bestAct]:'None')}${stat('Foes slain',tk(S))}${stat('Level',S.level||1)}${stat('Curse tier',S.curse||0)}</dl>`;
  check();G.modal=true;renderHall();ov.hidden=false;sfx('blip');$('hallCloseBtn').focus({preventScroll:true});
}
for(const id of ['hallRegion','hallStatus'])$(id).addEventListener('change',()=>{$('hallGrid').replaceChildren();renderHall()});
addEventListener('updateartload',e=>{if(!ov.hidden&&e.detail.startsWith('troph'))renderHall()});
function closeHall(){if(ov.hidden)return;ov.hidden=true;G.modal=false;clearKeys()}
$('hallCloseBtn').addEventListener('click',closeHall);
ov.addEventListener('click',e=>{if(e.target===ov)closeHall()});
addEventListener('keydown',e=>{if(!ov.hidden&&(e.code==='Escape'||e.code==='KeyE')){e.preventDefault();e.stopImmediatePropagation();closeHall()}},true);
trophies=openHall;   // the trophy chest in the cottage opens the hall

/* ---------- the cottage shows what you have built and earned ---------- */
function rebuildHome(){const sc=G.scene;if(!sc||sc.id!=='home')return;const px=P.x,py=P.y;G.scene=buildInterior('home');P.x=px;P.y=py;G.scene.lock=true}
const _bi=buildInterior;
const _furn=furn;
furn=function(k,x,y){if(k==='hearth'&&G.scene?.id==='home'&&COTTAGE_ART.hearth(x,y))return;return _furn.apply(this,arguments)};
buildInterior=function(id){const sc=_bi.apply(this,arguments);if(id!=='home')return sc;H();
  for(const i of sc.inter)if(i.name==='Trophy chest'){i.name='Trophy hall';i.label='View';i.fn=openHall}
  sc.inter.push({x:150,y:390,label:'Improve',name:'Home ledger',fn:ledger,range:70});
  sc.props.push({y:390,draw:()=>drawLedger(150,390)});
  sc.walls.push({x:133,y:374,w:34,h:16});
  // Furnish the side walls and keep the center of the room open for walking.
  sc.props.push({y:300,draw:()=>UPDATE_ART.draw('home_bookcase',0,0,120,300,68)});
  sc.walls.push({x:94,y:286,w:52,h:14});
  sc.props.push({y:143,draw:()=>UPDATE_ART.draw('home_firewood',0,0,640,143,44)});
  sc.walls.push({x:623,y:133,w:34,h:10});
  sc.inter.push({x:300,y:115,label:'View',name:'Trophy display',fn:openHall,range:92});
  // trophy shields on the back wall, two rows of eight
  sc.props.push({y:-998,draw:drawWall});
  sc.props.push({y:125,draw:drawChimney});   // after the fireplace (and the walls), before anyone standing in the room
  if(lvl('rack'))addFurn(sc,['rack',640,220]);
  if(lvl('herbs')){for(let i=0;i<lvl('herbs');i++){const x=200+i*60,y=440;sc.walls.push({x:x-24,y:y-12,w:48,h:14});sc.props.push({y,draw:()=>planter(x,y)})}}
  if(lvl('dummy')){const x=640,y=420;sc.walls.push({x:x-10,y:y-8,w:20,h:10});sc.props.push({y,draw:()=>dummy(x,y,lvl('dummy'))})}
  if(lvl('hearth'))sc.props.push({y:146,draw:()=>{if(UPDATE_ART.draw('hearthstone_runes',[0,1,2,3,2,1][Math.floor(G.time*4)%6],0,560,140,42,cx,false,true))return;cx.globalCompositeOperation='lighter';glow(560,70,70,'#7ab8ff',0.22+Math.sin(G.time*2)*0.05);cx.globalCompositeOperation='source-over'}});
  if(lvl('bed'))sc.props.push({y:151,draw:()=>quilt(120,150,lvl('bed'))});
  return sc};
const ledgerReducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function drawLedger(x,y){
  if(!UPDATE_ART.has('home_ledger'))return;
  const im=UPDATE_ART.images.home_ledger,w=52,s=w/48,left=x-w/2,top=y-w,t=ledgerReducedMotion.matches?0:G.time;
  const flicker=.55*Math.sin(t*10.1)+.25*Math.sin(t*23.7+1.6)+.2*Math.sin(t*4.3+.9);
  const flameH=(6+Math.round(flicker*1.2))*s,lean=ledgerReducedMotion.matches?0:Math.round((Math.sin(t*3.7)+.4*Math.sin(t*8.9))*.65);
  cx.save();cx.globalCompositeOperation='lighter';glow(left+16.5*s,top+6*s,22,'#e8a33d',.09+flicker*.018);cx.restore();
  // Isolate the existing flame; every pixel of the book, quill, wax and lectern stays still.
  cx.save();cx.imageSmoothingEnabled=false;cx.beginPath();cx.rect(left,top,w,w);cx.rect(left+14*s,top+2*s,5*s,6*s);cx.clip('evenodd');cx.drawImage(im,left,top,w,w);cx.restore();
  cx.save();cx.imageSmoothingEnabled=false;cx.translate(left+16.5*s,top+8*s);cx.transform(1,0,lean/6,1,0,0);cx.globalAlpha=.9+flicker*.08;
  cx.drawImage(im,14,2,5,6,-2.5*s,-flameH,5*s,flameH);cx.restore();
}
/* The trophy wall. Two rows of twelve on the panel; any more hang on the chimney above the fireplace.
   The shields and emblems only change when a trophy is earned, so they are painted once into a cached picture
   (the grey of a locked emblem uses a canvas filter, which is far too slow to run for every shield on every frame).
   Each frame draws that picture, plus the breathing glow behind earned shields. */
const WALL={x0:60,y0:-24,w:600,h:150,k:3},CHIMNEY=[[548,4],[574,4],[548,29],[574,29]];   // a 2 x 2 block on the chimney stack, above the mantel (which starts at y 41)
const wallCache={},wallKey={};
function shieldSpots(){const per=12,gap=32,inPanel=Math.min(TR.length,per*2);
 return TR.map((t,i)=>{if(i>=inPanel){const c=CHIMNEY[(i-inPanel)%CHIMNEY.length];return{x:c[0],y:c[1]+Math.floor((i-inPanel)/CHIMNEY.length)*50,chimney:true,s:0.75}}
  const row=Math.floor(i/per),count=Math.min(per,inPanel-row*per);return{x:294+(i%per-(count-1)/2)*gap,y:32+row*35}})}
function paintShield(g,i,x,y,on,s=1){const b=TR[i]&&TR[i].badge;
 // a trophy with its own badge art (fishing.js) hangs that badge instead of a shield and emblem
 if(b&&UPDATE_ART.has(b[0])){g.save();if(!on){if('filter' in g)g.filter='grayscale(1) brightness(0.55)';g.globalAlpha=.6}UPDATE_ART.draw(b[0],b[1]%4,Math.floor(b[1]/4),x,y+15*s,34*s,g);g.restore();return}
 if(UPDATE_ART.has('trophy_shield')){UPDATE_ART.draw('trophy_shield',on?1:0,0,x,y+14*s,32*s,g);
  g.save();if(!on){if('filter' in g)g.filter='grayscale(1) brightness(0.55)';g.globalAlpha=.55}
  UPDATE_ART.draw('trophy_icons',i%8,Math.floor(i/8),x,y+1*s,22*s,g,false,true);g.restore();return}
 g.fillStyle='#1a1214';g.fillRect(x-1,y-12,2,4);
 g.beginPath();g.moveTo(x-10,y-8);g.lineTo(x+10,y-8);g.lineTo(x+10,y+2);g.quadraticCurveTo(x+10,y+10,x,y+14);g.quadraticCurveTo(x-10,y+10,x-10,y+2);g.closePath();
 g.fillStyle=on?'#6e4c22':'rgba(20,14,16,0.55)';g.fill();g.lineWidth=1.5;g.strokeStyle=on?'#e8c88a':'rgba(120,96,64,0.5)';g.stroke();
 if(on){g.fillStyle='#f0b450';g.beginPath();g.moveTo(x,y-3);g.lineTo(x+4,y+2);g.lineTo(x,y+7);g.lineTo(x-4,y+2);g.closePath();g.fill()}}
// the cached picture of the panel and every shield, repainted only when a trophy is earned or new art arrives
function wallPicture(chimney=false){const S=H(),key=TR.map(t=>S.troph[t.id]?1:0).join('')+['home_trophy_panel','trophy_shield','trophy_icons'].map(n=>UPDATE_ART.has(n)?1:0).join('');
const id=chimney?'chimney':'panel';
 if(wallCache[id]&&key===wallKey[id])return wallCache[id];wallKey[id]=key;
 const c=wallCache[id]||mk(WALL.w*WALL.k,WALL.h*WALL.k),g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);
 g.imageSmoothingEnabled=false;g.setTransform(WALL.k,0,0,WALL.k,-WALL.x0*WALL.k,-WALL.y0*WALL.k);
 if(!chimney)UPDATE_ART.draw('home_trophy_panel',0,0,294,87,408,g);
 const spots=shieldSpots();TR.forEach((t,i)=>{if(!!spots[i].chimney===chimney)paintShield(g,i,spots[i].x,spots[i].y,!!S.troph[t.id],spots[i].s||1)});
 wallCache[id]=c;return c}
addEventListener('updateartload',()=>{for(const k in wallKey)wallKey[k]=''});
function wallGlow(chimney){const S=H(),spots=shieldSpots();
 TR.forEach((t,i)=>{if(!!spots[i].chimney!==chimney||!S.troph[t.id])return;const{x,y}=spots[i];cx.save();cx.globalCompositeOperation='lighter';glow(x,y+3,26,'#f0b450',0.2+0.06*Math.sin(G.time*1.6+i*0.7));cx.restore()})}
function drawWall(){wallGlow(false);const c=wallPicture(false);cx.save();cx.imageSmoothingEnabled=false;cx.drawImage(c,WALL.x0,WALL.y0,WALL.w,WALL.h);cx.restore()}
// the shields on the chimney are drawn after the fireplace, so they hang on its stonework
function drawChimney(){if(!shieldSpots().some(s=>s.chimney))return;wallGlow(true);const c=wallPicture(true);cx.save();cx.imageSmoothingEnabled=false;cx.drawImage(c,WALL.x0,WALL.y0,WALL.w,WALL.h);cx.restore()}
function planter(x,y){if(UPDATE_ART.draw('herb_planter',Math.floor(G.time*2)%2,0,x,y+2,52))return;shadow(x,y+2,26,6,0.3);cx.fillStyle='#5a3a22';cx.fillRect(x-24,y-12,48,14);cx.fillStyle='#7a5432';cx.fillRect(x-24,y-14,48,4);
  cx.fillStyle='#3a2a1a';cx.fillRect(x-21,y-10,42,4);
  for(let i=0;i<6;i++){const sx=x-18+i*7,h=8+((i*37)%7),sway=Math.sin(G.time*2+i)*1.2;cx.strokeStyle=i%2?'#7fbf6a':'#5a9a4a';cx.lineWidth=2;cx.beginPath();cx.moveTo(sx,y-10);cx.lineTo(sx+sway,y-10-h);cx.stroke();
    if(i%3===0){cx.fillStyle='#e8d070';cx.beginPath();cx.arc(sx+sway,y-11-h,2,0,TAU);cx.fill()}}}
function dummy(x,y,l){if(UPDATE_ART.draw('training_dummy',l-1,0,x,y,40))return;shadow(x,y+1,12,4,0.3);cx.fillStyle='#5a3a22';cx.fillRect(x-2,y-34,4,34);cx.fillRect(x-16,y-30,32,4);
  cx.fillStyle='#c8a86a';cx.beginPath();cx.ellipse(x,y-24,10,13,0,0,TAU);cx.fill();cx.strokeStyle='#7a5a32';cx.lineWidth=1;cx.stroke();
  cx.fillStyle='#c8a86a';cx.beginPath();cx.arc(x,y-42,7,0,TAU);cx.fill();cx.stroke();
  cx.strokeStyle='#b8423a';cx.lineWidth=2;cx.beginPath();cx.arc(x,y-24,5,0,TAU);cx.stroke();if(l>1){cx.beginPath();cx.arc(x,y-24,9,0,TAU);cx.stroke()}}
function quilt(x,y,l){if(UPDATE_ART.draw('bed_quilts',l-1,0,x,y+12,54))return;const col=['','#7a5a8a','#3a6a8a','#a8423a'][l];cx.globalAlpha=0.55;cx.fillStyle=col;cx.fillRect(x-26,y-10,52,22);cx.globalAlpha=1;
  cx.fillStyle='rgba(255,230,160,0.5)';for(let i=0;i<3;i++)cx.fillRect(x-24+i*18,y-10,2,22)}

// other files add trophies and upgrades (thornwood.js)
function addTrophy(t){if(BY[t.id])return;TR.push(t);BY[t.id]=t}
function addUpgrade(u){if(!UP.some(x=>x.id===u.id))UP.push(u);H().home[u.id]=H().home[u.id]|0}
return{UP,TR,lvl,xpMult,packBonus,ledger,openHall,check,unlock,addTrophy,addUpgrade,rebuildHome}})();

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
  const opts=UP.filter(u=>!u.req||u.req()).map(u=>{const l=lvl(u.id);   // u.req: an upgrade that unlocks later (the Wolf Pelt Rug, thornwood.js)
    if(l>=u.max)return{label:`${u.name}${u.max>1?' '+ROMAN[l]:''}: built. ${u.desc(l)}`,disabled:true};
    const c=u.cost[l];return{label:`${l?'Improve':'Build'} ${u.name}${u.max>1?' '+ROMAN[l+1]:''}. ${u.desc(l+1)}`,cost:costTxt(c),disabled:!canPay(c.g,c.s||0),
      fn:()=>{pay(c.g,c.s||0);H().home[u.id]=l+1;save();if(P)computeStats();sfx('anvil');
        banner(`${u.name}${u.max>1?' '+ROMAN[l+1]:''}`,u.desc(l+1),2.6);rebuildHome();check();ledger()}}});
  opts.push({label:'Close the ledger'});
  dialog('Home ledger',`Improve your cottage. You have ${SAVE.gold} crowns and ${SAVE.shards} iron shard${SAVE.shards===1?'':'s'}.`,opts,'Your cottage')}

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
const TR=[
  {id:'setout', name:'First Steps',          desc:'Set out on your first expedition.',                     gold:20, test:S=>S.runs>=1},
  {id:'warden', name:'Bone Breaker',         desc:'Defeat the Bone Warden.',                               gold:60},
  {id:'hexmother',name:'Hex Unwoven',        desc:'Defeat Hexmother Vael.',                                gold:90},
  {id:'king',   name:'Crownfall',            desc:'Defeat the Hollow King.',                               gold:150},
  {id:'steady', name:'Steady Hand',          desc:'Defeat a boss without drinking a draught that expedition.',gold:80},
  {id:'untouched',name:'Untouched',          desc:'Clear a hall without taking a single hit.',              gold:40},
  {id:'k100',   name:'A Hundred Fallen',     desc:'Slay 100 foes.',                                        gold:50, test:S=>tk(S)>=100},
  {id:'k1000',  name:'A Thousand Fallen',    desc:'Slay 1,000 foes.',                                      gold:200,test:S=>tk(S)>=1000},
  {id:'lv10',   name:'Seasoned',             desc:'Reach level 10.',                                       gold:80, test:S=>(S.level||1)>=10},
  {id:'lv25',   name:'Veteran of the Spire', desc:'Reach level 25.',                                       gold:200,test:S=>(S.level||1)>=25},
  {id:'heir',   name:'Heirloom',             desc:'Find a piece of Heirloom gear.',                        gold:100,test:S=>!!(S.gear&&S.gear.items&&S.gear.items.some(i=>i.r===3))},
  {id:'relics5',name:'Collector',            desc:'Find 5 relics.',                                        gold:100,test:S=>(S.relics||[]).length>=5},
  {id:'master', name:'Brannoc’s Masterwork', desc:'Forge a blade or armor to its highest tier.',           gold:120,test:S=>S.sword>=5||S.armor>=5},
  {id:'rich',   name:'Full Coffers',         desc:'Hold 1,000 crowns at once.',                            gold:0,  test:S=>S.gold>=1000},
  {id:'curse3', name:'Thrice Cursed',        desc:'Reach curse tier 3.',                                   gold:250,test:S=>(S.curse||0)>=3},
  {id:'homely', name:'Home Sweet Home',      desc:'Make every improvement to your cottage.',               gold:100,test:()=>allMaxed()},
];
const BY=Object.fromEntries(TR.map(t=>[t.id,t]));
function unlock(id){const S=H();if(S.troph[id])return;const t=BY[id];S.troph[id]=Math.max(1,S.runs||1);
  if(t.gold)S.gold+=t.gold;save();sfx('win');
  banner(`Trophy: ${t.name}`,`${t.desc}${t.gold?` +${t.gold} crowns.`:''}`,3);
  if(G.scene&&G.scene.id==='home')rebuildHome()}
function check(){const S=H();for(const t of TR)if(t.test&&!S.troph[t.id]&&t.test(S))unlock(t.id)}
// boss kills, and a boss beaten without a draught
const _kill=killEnemy;
killEnemy=function(e,silent){const was=e&&e.dead;const r=_kill.apply(this,arguments);
  if(!was&&!silent&&e&&e.boss&&RUN){if(BY[e.type])unlock(e.type);if(!RUN.drank)unlock('steady')}return r};
const _drink=drinkPotion;
drinkPotion=function(){const before=SAVE.potions;const r=_drink.apply(this,arguments);if(RUN&&SAVE.potions<before)RUN.drank=true;return r};
// taking a hit marks the hall as touched
const _hurt=hurtPlayer;
hurtPlayer=function(){const hp=P?P.hp:0;const r=_hurt.apply(this,arguments);if(P&&P.hp<hp&&G.scene)G.scene.hurt=true;return r};
// watch for cleared halls and stat-based feats
setInterval(()=>{if(!G.started)return;const sc=G.scene;
  if(sc&&sc.type==='room'&&sc.cleared&&!sc.trophyChecked){sc.trophyChecked=true;if(!sc.hurt)unlock('untouched')}
  check()},400);

/* ---------- the trophy hall panel ---------- */
const ov=document.createElement('div');ov.id='hall';ov.className='overlay';ov.hidden=true;
ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','hallTitle');
ov.innerHTML=`<div class="box plaque">
  <div class="hall-header"><h2 id="hallTitle">Trophy Hall</h2><button type="button" class="ghost" id="hallCloseBtn">Back</button></div>
  <div class="hall-rule" aria-hidden="true"><span></span></div>
  <div class="hall-stats" id="hallStats"></div>
  <div class="hall-progress" id="hallProgress"></div>
  <div class="hall-grid" id="hallGrid"></div>
</div>`;
document.body.appendChild(ov);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function renderHall(){const S=H(),got=TR.filter(t=>S.troph[t.id]).length;
  const stat=(k,v)=>`<div><dt>${k}</dt><dd>${v}</dd></div>`;
  $('hallStats').innerHTML=`<dl>${stat('Expeditions',S.runs||0)}${stat('Victories',S.wins||0)}${stat('Deepest',S.bestAct?'Act '+ROMAN[S.bestAct]:'None')}${stat('Foes slain',tk(S))}${stat('Level',S.level||1)}${stat('Curse tier',S.curse||0)}</dl>`;
  $('hallProgress').innerHTML=`<span>${got} of ${TR.length} trophies</span><span class="hall-bar"><i style="width:${got/TR.length*100}%"></i></span>`;
  $('hallGrid').innerHTML=TR.map(t=>{const on=!!S.troph[t.id];
    return `<div class="hall-t${on?' is-on':''}"><span class="hall-shield" aria-hidden="true"></span><div class="hall-txt"><div class="hall-name">${esc(t.name)}</div><div class="hall-desc">${esc(t.desc)}</div>
      <div class="hall-meta">${on?`Earned on expedition ${S.troph[t.id]}`:(t.gold?`Reward: ${t.gold} crowns`:'Not yet earned')}</div></div></div>`}).join('')}
function openHall(){if(!$('hall').hidden||G.modal)return;check();G.modal=true;renderHall();ov.hidden=false;sfx('blip');$('hallCloseBtn').focus({preventScroll:true})}
function closeHall(){if(ov.hidden)return;ov.hidden=true;G.modal=false;clearKeys()}
$('hallCloseBtn').addEventListener('click',closeHall);
ov.addEventListener('click',e=>{if(e.target===ov)closeHall()});
addEventListener('keydown',e=>{if(!ov.hidden&&(e.code==='Escape'||e.code==='KeyE')){e.preventDefault();e.stopImmediatePropagation();closeHall()}},true);
trophies=openHall;   // the trophy chest in the cottage opens the hall

/* ---------- the cottage shows what you have built and earned ---------- */
function rebuildHome(){const sc=G.scene;if(!sc||sc.id!=='home')return;const px=P.x,py=P.y;G.scene=buildInterior('home');P.x=px;P.y=py;G.scene.lock=true}
const _bi=buildInterior;
buildInterior=function(id){const sc=_bi.apply(this,arguments);if(id!=='home')return sc;H();
  for(const i of sc.inter)if(i.name==='Trophy chest'){i.name='Trophy hall';i.label='View';i.fn=openHall}
  sc.inter.push({x:100,y:400,label:'Improve',name:'Home ledger',fn:ledger,range:70});
  // trophy shields on the back wall, two rows of eight
  sc.props.push({y:-998,draw:drawWall});
  if(lvl('rack'))addFurn(sc,['rack',470,96]);
  if(lvl('herbs')){for(let i=0;i<lvl('herbs');i++){const x=200+i*60,y=440;sc.walls.push({x:x-24,y:y-12,w:48,h:14});sc.props.push({y,draw:()=>planter(x,y)})}}
  if(lvl('dummy')){const x=640,y=420;sc.walls.push({x:x-10,y:y-8,w:20,h:10});sc.props.push({y,draw:()=>dummy(x,y,lvl('dummy'))})}
  if(lvl('hearth'))sc.props.push({y:97,draw:()=>{cx.globalCompositeOperation='lighter';glow(560,70,70,'#7ab8ff',0.22+Math.sin(G.time*2)*0.05);cx.globalCompositeOperation='source-over'}});
  if(lvl('bed'))sc.props.push({y:151,draw:()=>quilt(120,150,lvl('bed'))});
  return sc};
function drawWall(){const S=H(),per=TR.length>16?11:8,gap=per>8?26:34;TR.forEach((t,i)=>{const x=172+(i%per)*gap,y=26+Math.floor(i/per)*30,on=!!S.troph[t.id];
  cx.fillStyle='#1a1214';cx.fillRect(x-1,y-12,2,4);   // the peg
  cx.beginPath();cx.moveTo(x-10,y-8);cx.lineTo(x+10,y-8);cx.lineTo(x+10,y+2);cx.quadraticCurveTo(x+10,y+10,x,y+14);cx.quadraticCurveTo(x-10,y+10,x-10,y+2);cx.closePath();
  cx.fillStyle=on?'#6e4c22':'rgba(20,14,16,0.55)';cx.fill();cx.lineWidth=1.5;cx.strokeStyle=on?'#e8c88a':'rgba(120,96,64,0.5)';cx.stroke();
  if(on){cx.fillStyle='#f0b450';cx.beginPath();cx.moveTo(x,y-3);cx.lineTo(x+4,y+2);cx.lineTo(x,y+7);cx.lineTo(x-4,y+2);cx.closePath();cx.fill();
    cx.globalCompositeOperation='lighter';glow(x,y+2,14,'#f0b450',0.15);cx.globalCompositeOperation='source-over'}})}
function planter(x,y){shadow(x,y+2,26,6,0.3);cx.fillStyle='#5a3a22';cx.fillRect(x-24,y-12,48,14);cx.fillStyle='#7a5432';cx.fillRect(x-24,y-14,48,4);
  cx.fillStyle='#3a2a1a';cx.fillRect(x-21,y-10,42,4);
  for(let i=0;i<6;i++){const sx=x-18+i*7,h=8+((i*37)%7),sway=Math.sin(G.time*2+i)*1.2;cx.strokeStyle=i%2?'#7fbf6a':'#5a9a4a';cx.lineWidth=2;cx.beginPath();cx.moveTo(sx,y-10);cx.lineTo(sx+sway,y-10-h);cx.stroke();
    if(i%3===0){cx.fillStyle='#e8d070';cx.beginPath();cx.arc(sx+sway,y-11-h,2,0,TAU);cx.fill()}}}
function dummy(x,y,l){shadow(x,y+1,12,4,0.3);cx.fillStyle='#5a3a22';cx.fillRect(x-2,y-34,4,34);cx.fillRect(x-16,y-30,32,4);
  cx.fillStyle='#c8a86a';cx.beginPath();cx.ellipse(x,y-24,10,13,0,0,TAU);cx.fill();cx.strokeStyle='#7a5a32';cx.lineWidth=1;cx.stroke();
  cx.fillStyle='#c8a86a';cx.beginPath();cx.arc(x,y-42,7,0,TAU);cx.fill();cx.stroke();
  cx.strokeStyle='#b8423a';cx.lineWidth=2;cx.beginPath();cx.arc(x,y-24,5,0,TAU);cx.stroke();if(l>1){cx.beginPath();cx.arc(x,y-24,9,0,TAU);cx.stroke()}}
function quilt(x,y,l){const col=['','#7a5a8a','#3a6a8a','#a8423a'][l];cx.globalAlpha=0.55;cx.fillStyle=col;cx.fillRect(x-26,y-10,52,22);cx.globalAlpha=1;
  cx.fillStyle='rgba(255,230,160,0.5)';for(let i=0;i<3;i++)cx.fillRect(x-24+i*18,y-10,2,22)}

// other files add trophies and upgrades (thornwood.js)
function addTrophy(t){if(BY[t.id])return;TR.push(t);BY[t.id]=t}
function addUpgrade(u){if(!UP.some(x=>x.id===u.id))UP.push(u);H().home[u.id]=H().home[u.id]|0}
return{UP,TR,lvl,xpMult,packBonus,ledger,openHall,check,unlock,addTrophy,addUpgrade,rebuildHome}})();

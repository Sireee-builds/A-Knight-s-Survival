/* Ravenmoor gear: weapons and armor found in the Spire.
   - Weapon types (Blade, Spear, Twin Daggers, Warhammer, Battle Axe) and armor types (forged armor, Brigandine,
     Bastion Mail, Thornguard, Pilgrim Robes) change how the knight fights.
   - Brannoc's forge tier (SAVE.sword / SAVE.armor) still sets the strength of whatever is worn.
   - Rarity: Common, Fine, Rare, Heirloom, with 0-3 bonus traits.
   - Bosses always drop one, elites sometimes, chests sometimes, ordinary foes rarely. Found gear is kept even if you fall.
   - Equip and salvage from the Equipment screen (equipment.js).
   Like relics.js, this file wraps game.js functions and does not edit them. Loaded after relics.js, before equipment.js. */
const GEAR=(()=>{
const TIER=['Rusted','Iron','Steel','Knightly','Runed','Dawnforged'];
const RAR=[{name:'Common',col:'#c9c0b2'},{name:'Fine',col:'#8fd07a'},{name:'Rare',col:'#7aa8ff'},{name:'Heirloom',col:'#f0b450'}];
const WEAPONS={
  sword:  {noun:'Blade',       dmg:1,   spd:1,   reach:1,   desc:'Balanced cuts. The blade Brannoc forges for you.'},
  spear:  {noun:'Spear',       dmg:0.95,spd:0.85,reach:1.4, desc:'Long reach, slower thrusts.'},
  daggers:{noun:'Twin Daggers',dmg:0.68,spd:1.5, reach:0.8, crit:0.08,desc:'Quick, light cuts that land more criticals.'},
  hammer: {noun:'Warhammer',   dmg:1.5, spd:0.7, reach:1.05,kb:2.2,desc:'Slow, crushing blows that throw foes back.'},
  axe:    {noun:'Battle Axe',  dmg:1.2, spd:0.9, reach:1,   arc:1.35,desc:'Heavy sweeps that cut a wide arc.'},
};
const ARMORS_T={
  plate:  {noun:'',            desc:'Your forged armor. Steady and dependable.'},
  leather:{noun:'Brigandine',  hp:-15,def:-0.02,move:0.08,dodge:0.85,desc:'Light: move faster and roll more often.'},
  heavy:  {noun:'Bastion Mail',hp:30, def:0.06, move:-0.07,desc:'Heavy: more health and guard, but slower.'},
  thorn:  {noun:'Thornguard',  hp:-5, thorns:18,desc:'Foes that strike you are cut in return.'},
  robe:   {noun:'Pilgrim Robes',hp:-20,skill:0.8,heal:0.05,desc:'Spin recharges faster, and you heal after each hall.'},
};
const TRAITS={
  sharp:{only:'w',name:'Sharpened',txt:'+8% damage',suf:'of Edges',fx:s=>{s.dmg*=1.08}},
  reach:{only:'w',name:'Long',txt:'+10% reach',suf:'of Reach',fx:s=>{s.reach*=1.1}},
  ember:{only:'w',name:'Kindled',txt:'hits set foes burning',suf:'of Embers',fx:s=>{s.burn+=1}},
  keen: {name:'Keen',txt:'+5% critical chance',suf:'of Precision',fx:s=>{s.crit=Math.min(0.75,s.crit+0.05)}},
  leech:{name:'Leeching',txt:'heal 1 health per hit',suf:'of the Leech',fx:s=>{s.lifesteal+=1}},
  stout:{name:'Stout',txt:'+15 max health',suf:'of the Bear',fx:s=>{s.maxHp+=15}},
  guard:{only:'a',name:'Guarded',txt:'+4% guard',suf:'of the Wall',fx:s=>{s.def=Math.min(0.6,s.def+0.04)}},
  swift:{name:'Swift',txt:'+5% move speed',suf:'of the Hare',fx:s=>{s.move*=1.05}},
  greed:{name:'Gilded',txt:'+15% crowns from foes',suf:'of Greed',fx:s=>{s.goldMult*=1.15}},
  storm:{name:'Stormbound',txt:'spin recharges 10% faster',suf:'of Storms',fx:s=>{s.skillCD*=0.9}},
};
/* Named Eastward equipment uses the existing weapon animations and forge progression. */
const NAMED={
 lantern_sabre:{title:'Lanternwatch Sabre',k:'w',b:'sword',gold:420,shards:3,stats:{dmg:1.12,spd:1.08,reach:1,crit:.04},desc:'112% damage, 108% swing speed, +4% critical chance. A quick watchman’s blade.'},
 thorn_pike:{title:'Thornwood Pike',k:'w',b:'spear',gold:460,shards:3,stats:{dmg:.98,spd:.82,reach:1.55,crit:.03},desc:'98% damage, 82% swing speed, 155% reach, +3% critical chance. Keep foes at a distance.'},
 raven_talons:{title:'Raven’s Talons',k:'w',b:'daggers',gold:500,shards:4,stats:{dmg:.74,spd:1.52,reach:.8,crit:.13},desc:'74% damage, 152% swing speed, 80% reach, +13% critical chance. Rapid close cuts.'},
 hearthbreaker:{title:'Hearthbreaker',k:'w',b:'hammer',gold:560,shards:5,stats:{dmg:1.65,spd:.67,reach:1.08,kb:2.5},desc:'165% damage, 67% swing speed, 108% reach, 250% knockback. Heavy, deliberate blows.'},
 lantern_cuirass:{title:'Lanternwatch Cuirass',k:'a',b:'heavy',gold:520,shards:4,stats:{hp:45,def:.09,move:-.07},desc:'+45 max health, +9% guard, −7% movement speed. Reinforced watch armor.'},
 wayfarer_coat:{title:'Wayfarer Coat',k:'a',b:'leather',gold:380,shards:2,stats:{hp:-10,def:-.01,move:.12,dodge:.8},desc:'−10 max health, −1% guard, +12% movement speed; rolls recharge 20% faster.'},
 ember_vestments:{title:'Emberweave Vestments',k:'a',b:'robe',gold:480,shards:4,stats:{hp:-15,skill:.72,heal:.075},desc:'−15 max health; Spin recharges 28% faster; restore 7.5% health after each hall.'},
 briar_hauberk:{title:'Briarbound Hauberk',k:'a',b:'thorn',gold:500,shards:4,stats:{hp:15,thorns:25,def:.02},desc:'+15 max health, +2% guard; return 25 thorn damage to attackers.'}
};
const cap=()=>30+(typeof HOME!=='undefined'?HOME.packBonus():0);   // the Armory Rack in your cottage adds 20 (home.js)
const SALVAGE=[{gold:10,shards:0},{gold:25,shards:0},{gold:60,shards:1},{gold:150,shards:2}];

/* ---------- save ---------- */
function D(){if(!SAVE.gear||!Array.isArray(SAVE.gear.items))SAVE.gear={items:[],w:null,a:null,n:1};
  const g=SAVE.gear;if(g.w&&!g.items.some(i=>i.uid===g.w))g.w=null;if(g.a&&!g.items.some(i=>i.uid===g.a))g.a=null;return g}
const FORGED={w:{uid:null,k:'w',b:'sword',r:0,t:[]},a:{uid:null,k:'a',b:'plate',r:0,t:[]}};
function worn(k){const g=D(),uid=g[k];return uid?g.items.find(i=>i.uid===uid):FORGED[k]}
function items(k){return D().items.filter(i=>i.k===k)}
function base(it){const b=it.k==='w'?WEAPONS[it.b]:ARMORS_T[it.b],n=NAMED[it.pattern];return n?Object.assign({},b,n.stats,{desc:n.desc}):b}
// Only the forged blade and armor (no uid) are named by Brannoc's forge tier. Found gear keeps its own name,
// so a dropped piece never looks as if it was reforged; the forge tier still powers it (shown on the Equipment screen).
function name(it){const tier=it.k==='w'?SAVE.sword|0:SAVE.armor|0;
  if(it.title)return it.title;   // named pieces, such as the Briarheart Mail
  let n=!it.uid?(it.k==='w'?SWORDS[tier]:ARMORS[tier]):it.k==='w'?WEAPONS[it.b].noun:(ARMORS_T[it.b].noun||'Plate Armor');
  if(it.r>=2&&it.t[0])n+=' '+TRAITS[it.t[0]].suf;if(it.k==='w'&&it.uid&&it.r>0)n=RAR[it.r].name+' '+n;return n}

/* ---------- stats: weapon and armor type, then traits ---------- */
function apply(st,it){const b=base(it);
  if(it.k==='w'){st.dmg*=b.dmg;st.atkSpd*=b.spd;st.reach*=b.reach;if(b.crit)st.crit=Math.min(0.75,st.crit+b.crit);st.arc=b.arc||1;st.kb=b.kb||1}
  else{if(b.hp)st.maxHp+=b.hp;if(b.def)st.def=Math.max(0,Math.min(0.6,st.def+b.def));if(b.move)st.move*=1+b.move;if(b.dodge)st.dodgeCD*=b.dodge;
    if(b.thorns)st.thorns+=b.thorns;if(b.skill)st.skillCD*=b.skill;if(b.heal)st.roomHeal+=b.heal}
  for(const t of it.t)TRAITS[t]&&TRAITS[t].fx(st)}
const _cs=computeStats;
computeStats=function(){const hp=P?P.hp:0,mh=P?P.maxHp:0;const st=_cs.apply(this,arguments);
  apply(st,worn('w'));apply(st,worn('a'));st.maxHp=Math.max(40,st.maxHp);
  if(P){P.hp=hp||st.maxHp;P.maxHp=mh||st.maxHp;P.st=st;const old=P.maxHp;P.maxHp=st.maxHp;if(st.maxHp>old)P.hp+=st.maxHp-old;P.hp=Math.min(P.hp,P.maxHp)}
  return st};
// stats as they would be with another item worn, without touching the knight (for comparisons)
function preview(k,uid){const g=D(),was=g[k],p=P;g[k]=uid;P=null;try{return computeStats()}finally{g[k]=was;P=p}}

/* ---------- making items ---------- */
function roll(k,minR=0){const r0=Math.random(),r=Math.max(minR,r0<0.6?0:r0<0.88?1:r0<0.98?2:3);   // common 60%, fine 28%, rare 10%, heirloom 2%
  const types=k==='w'?['spear','daggers','hammer','axe','sword']:['leather','heavy','thorn','robe','plate'];
  const b=types[Math.floor(Math.random()*(types.length-(r>=2?0:1)))];   // plain blades and plate only as rare finds
  // traits marked with a zone only roll there (the Thornwood's traits only drop in the Thornwood)
  const pool=Object.keys(TRAITS).filter(t=>(!TRAITS[t].only||TRAITS[t].only===k)&&(!TRAITS[t].zone||(RUN&&RUN.zone===TRAITS[t].zone))),t=[];
  while(t.length<r&&pool.length)t.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  const g=D(),it={uid:'g'+(g.n++),k,b,r,t};if(r>=2&&Math.random()<.35){const ids=Object.keys(NAMED).filter(id=>NAMED[id].k===k&&!NAMED[id].regional),id=ids[Math.floor(Math.random()*ids.length)],n=NAMED[id];Object.assign(it,{b:n.b,pattern:id,title:n.title})}return it}
function makeNamed(id){const n=NAMED[id];if(!n)return null;return{uid:'g'+(D().n++),k:n.k,b:n.b,r:n.r??2,t:[],pattern:id,title:n.title}}
function buyNamed(id){const n=NAMED[id],g=D();if(!n||g.items.length>=cap()||!canPay(n.gold,n.shards)||g.items.some(it=>it.pattern===id))return false;pay(n.gold,n.shards);g.items.push(makeNamed(id));window.RavenAvatar?.obtain(g.items[g.items.length-1]);save();sfx('buy');return true}
function add(it,quiet){window.RavenAvatar?.obtain(it);const g=D();
  if(g.items.length>=cap()){const v=SALVAGE[it.r];SAVE.gold+=v.gold;SAVE.shards+=v.shards;save();
    if(!quiet)banner('Pack full',`${RAR[it.r].name} ${name(it)} salvaged for ${v.gold} crowns.`,2.6);return false}
  g.items.push(it);save();
  if(!quiet){banner(`${RAR[it.r].name} ${it.k==='w'?'weapon':'armor'}`,`${name(it)}. Open Equipment to wear it.`,3);sfx('relic')}
  return true}
function equip(k,uid){const g=D();g[k]=uid;save();if(P)computeStats();
  if(k==='w'&&typeof HERO_APPEARANCE!=='undefined')HERO_APPEARANCE.warm();
  window.RavenAvatar?.refresh()}
function salvage(uid){const g=D(),it=g.items.find(i=>i.uid===uid);if(!it||g.w===uid||g.a===uid)return null;
  g.items=g.items.filter(i=>i!==it);const v=SALVAGE[it.r];SAVE.gold+=v.gold;SAVE.shards+=v.shards;save();sfx('buy');return v}

/* ---------- pixel icons, drawn once ---------- */
const PIX={
  sword:  ['..........om','.........omo','........omo.','.......omo..','......omo...','.....omo....','..o.omo.....','..ogmo......','...ogo......','..owog......','.owo.oo.....','.oo.........'],
  spear:  ['.........ooo','........ommo','.......omMo.','......owoo..','.....owo....','....owo.....','...owo......','..owo.......','.owo........','owo.........','oo..........','............'],
  daggers:['o..........o','om........mo','.om......mo.','..om....mo..','...om..mo...','....omom....','....gomg....','...gwoowg...','..owo..owo..','.oo......oo.','............','............'],
  hammer: ['..oooooo....','.oMmmmMMo...','.oMmmmMMo...','.oMMMMMMo...','..oooowo....','.....owo....','....owo.....','...owo......','..owo.......','.owo........','.oo.........','............'],
  axe:    ['....ooo.....','...ommo.....','..ommMMo....','..omMMowo...','..omMMoowo..','...oMoowo...','....oowo....','.....owo....','....owo.....','...owo......','..owo.......','..oo........'],
  torso:  ['............','..oo....oo..','.oSSo..oSSo.','.oSBSooSBSo.','..oBBBBBBo..','..oBBgBBBo..','..oBBBBBBo..','..oBBBBBBo..','...oBBBBo...','...oTTTTo...','....oooo....','............'],
  robe:   ['....oooo....','...oSSSSo...','..oSBBBBSo..','..oBBgBBBo..','..oBBBBBBo..','.oBBBBBBBBo.','.oBBBBBBBBo.','oBBBBBBBBBBo','oBBBBBBBBBBo','oTTTTTTTTTTo','.oooooooooo.','............'],
};
const APAL={plate:{S:'#c9ccd4',B:'#8a92a0',T:'#5a6270',g:'#e8b45a'},leather:{S:'#a87850',B:'#7a5236',T:'#4e3422',g:'#c9a25a'},
  heavy:{S:'#9aa0aa',B:'#6a7180',T:'#3a404c',g:'#f0c060'},thorn:{S:'#8fa07a',B:'#5a6a4a',T:'#3a4a30',g:'#c8d8a0'},robe:{S:'#b8a8d0',B:'#5a4a7a',T:'#3a2e52',g:'#e8b45a'}};
const ICONS={};
// Turning a canvas into an image link is refused when the game is opened as a local file and the canvas holds a loaded picture
// (a "tainted" canvas). The icon then links the picture file itself, or keeps its sheet cell (c.sprite) for screens to show as a CSS sprite.
function link(c,fallback){try{c.url=c.toDataURL()}catch(e){c.url=fallback||''}return c}
function html(it,cls){const c=icon(it);return c.url?'<img class="'+cls+'" src="'+c.url+'" alt="">':c.sprite?UPDATE_ART.icon(c.sprite.name,c.sprite.index,cls):'<span class="'+cls+'"></span>'}
function icon(it){
 const atlas=NAMED[it.pattern]?.atlas;
 if(atlas&&UPDATE_ART.has(atlas[0])){
  const [name,index]=atlas,key='named|'+it.pattern;
  if(ICONS[key])return ICONS[key];
  const [cw,ch,cols]=UPDATE_ART.sizes[name],c=mk(96,96),g=c.getContext('2d');
  g.imageSmoothingEnabled=false;
  g.drawImage(UPDATE_ART.images[name],index%cols*cw,Math.floor(index/cols)*ch,cw,ch,0,0,96,96);
  c.sprite={name,index};link(c,'');return ICONS[key]=c;
 }
 const variant=typeof WEAPON_ART!=='undefined'?WEAPON_ART.key(it):null;if(variant&&UPDATE_ART.has(variant)){const key='variant|'+variant;if(ICONS[key])return ICONS[key];const c=mk(96,96),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(UPDATE_ART.images[variant],0,0,96,96);link(c,UPDATE_ART.images[variant].src);return ICONS[key]=c}if(it.pattern&&UPDATE_ART.has('gear_'+it.pattern)){const key='named|'+it.pattern;if(ICONS[key])return ICONS[key];const c=mk(96,96),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(UPDATE_ART.images['gear_'+it.pattern],0,0,96,96);link(c,UPDATE_ART.images['gear_'+it.pattern].src);return ICONS[key]=c}const high=UPDATE_ART.has('ui_gear_icons');if(high||UPDATE_ART.has('gear_icons')){const key=(high?'ui|':'png|')+it.k+'|'+it.b+'|'+it.r+'|'+(it.title||'');if(ICONS[key])return ICONS[key];
  const index=(it.k==='w'?['sword','spear','daggers','hammer','axe']:['plate','leather','heavy','thorn','robe']).indexOf(it.b)+(it.k==='w'?0:5),cell=high?96:32,size=high?96:48,c=mk(size,size),g=c.getContext('2d');g.imageSmoothingEnabled=false;
  if(it.title==='Briarheart Mail'&&UPDATE_ART.has(high?'ui_tw_items':'tw_items')){g.drawImage(UPDATE_ART.images[high?'ui_tw_items':'tw_items'],0,0,cell,cell,0,0,size,size);c.sprite={name:high?'ui_tw_items':'tw_items',index:0}}else{g.drawImage(UPDATE_ART.images[high?'ui_gear_icons':'gear_icons'],index%5*cell,Math.floor(index/5)*cell,cell,cell,0,0,size,size);c.sprite={name:high?'ui_gear_icons':'gear_icons',index}}link(c,'');return ICONS[key]=c}
  const key=it.b+'|'+it.r;if(ICONS[key])return ICONS[key];
  const rows=it.k==='w'?PIX[it.b]:(it.b==='robe'?PIX.robe:PIX.torso).map((r,y)=>it.b==='thorn'&&y===1?'.o.oo..oo.o.':r);
  const pal=it.k==='w'?{o:'#140f16',m:'#eef2f8',M:'#a8b0bc',w:'#7a4e2a',g:'#e8b45a'}:Object.assign({o:'#140f16'},APAL[it.b]);
  if(it.k==='w'&&it.r===3)pal.m='#ffe8a0';if(it.k==='w'&&it.b==='axe')pal.M='#8a909a';
  const S=4,c=document.createElement('canvas');c.width=c.height=12*S;const g=c.getContext('2d');
  rows.forEach((r,y)=>{for(let x=0;x<12;x++){const col=pal[r[x]];if(col){g.fillStyle=col;g.fillRect(x*S,y*S,S,S)}}});
  ICONS[key]=c;c.url=c.toDataURL();return c}

/* ---------- drops: a glowing item that drifts to you ---------- */
let pending=[];
function drop(it,x,y){const sc=G.scene;if(!sc||!sc.props)return;const r={it,x,y,sx:x,t:0,got:false,sc};pending.push(r);
  const prop={y,draw:()=>drawDrop(r,prop)};r.prop=prop;sc.props.push(prop);ftext(x,y-40,RAR[it.r].name+' '+(it.k==='w'?'weapon':'armor'),RAR[it.r].col,16);sfx('coin');return r}
function drawDrop(r,prop){if(r.got)return;const dt=Math.min(0.05,Math.max(0,G.time-(r.last||G.time)));r.last=G.time;r.t+=dt;
  if(P&&!G.modal){const d=Math.hypot(P.x-r.x,P.y-r.y);if(r.t>0.6&&d<180){const k=Math.min(1,dt*(d<60?14:5));r.x+=(P.x-r.x)*k;r.y+=(P.y-6-r.y)*k}if(r.t>0.6&&d<26)collect(r)}
  prop.y=r.y;const b=Math.sin(G.time*3+r.sx)*4,c=RAR[r.it.r].col,x=r.x,y=r.y-24+b;
  shadow(r.x,r.y,11,4,0.35);glow(x,y,48,c,0.5+Math.sin(G.time*5)*0.1);
  cx.save();cx.imageSmoothingEnabled=false;cx.drawImage(icon(r.it),x-14,y-14,28,28);cx.restore();
  if(Math.random()<0.22)part(x+rnd(-8,8),y+rnd(-8,8),{vx:rnd(-20,20),vy:rnd(-50,-20),col:c,size:2,life:0.5})}
function collect(r){if(r.got)return;r.got=true;pending=pending.filter(p=>p!==r);if(r.sc&&r.sc.props)r.sc.props=r.sc.props.filter(p=>p!==r.prop);add(r.it)}
function sweep(){for(const r of pending.slice())collect(r);pending=[]}
for(const fn of['enterRoom','enterSiege','endRun']){const o=window[fn];window[fn]=function(){sweep();return o.apply(this,arguments)}}
const _kill=killEnemy;
killEnemy=function(e,silent){const was=e&&e.dead;const res=_kill.apply(this,arguments);
  if(was||silent||!e||!RUN||!G.scene)return res;
  const ch=e.boss?0.3:e.elite?0.05:0.005;   // bosses 30%, elites 5%, other foes 0.5%
  if(Math.random()<ch)drop(roll(Math.random()<0.5?'w':'a',e.boss?2:e.elite?1:0),e.x+rnd(-20,20),e.y+rnd(-10,10));
  return res};
const _chest=openChest;
openChest=function(){const sc=G.scene,c=sc&&sc.chest,was=c&&c.open;const res=_chest.apply(this,arguments);
  if(c&&!was&&c.open&&RUN&&Math.random()<0.06)drop(roll(Math.random()<0.5?'w':'a',1),c.x+rnd(-24,24),c.y+30);return res};

/* ---------- the swing shows the weapon: a slash arc in its reach and colour ---------- */
const _dp=drawPlayer;
drawPlayer=function(){_dp.apply(this,arguments);if(!P||P.atkT<=0||!P.st)return;
  if(typeof HERO_APPEARANCE!=='undefined'&&HERO_APPEARANCE.renderedAttack)return;
  const it=worn('w'),big=P.combo===2,arc=(big?2.6:2.0)*(P.st.arc||1),prog=1-P.atkT/P.atkDur,e=1-Math.pow(1-prog,3);
  if(typeof EQUIPPED_KNIGHT!=='undefined'&&EQUIPPED_KNIGHT.ready())return;
  if(UPDATE_ART.has('hero_attack_'+it.b))return; // the generated strike frames already contain their own motion streak
  const R=P.st.reach*(big?1.25:1),a0=P.swingAng-P.swingDir*arc/2,a1=P.swingAng+P.swingDir*(-arc/2+arc*e);
  const col=it.r?RAR[it.r].col:'#e8eef8';
  cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=0.32*(1-prog)+0.08;cx.strokeStyle=col;cx.lineCap='round';
  cx.lineWidth=it.b==='hammer'?12:it.b==='daggers'?4:it.b==='spear'?5:8;
  cx.beginPath();cx.arc(P.x,P.y-12,R*0.85,Math.min(a0,a1),Math.max(a0,a1));cx.stroke();cx.restore()};

function snapshotDrops(){return pending.filter(r=>!r.got&&r.sc===G.scene).map(r=>({it:r.it,x:r.x,y:r.y,sx:r.sx,t:r.t}))}
function restoreDrops(list){pending=[];for(const v of list){const r=drop(v.it,v.x,v.y);if(r){r.sx=v.sx;r.t=v.t||0;r.last=G.time}}}
return{snapshotDrops,restoreDrops,TIER,RAR,WEAPONS,ARMORS:ARMORS_T,TRAITS,NAMED,makeNamed,buyNamed,get CAP(){return cap()},SALVAGE,D,worn,items,base,name,icon,html,equip,salvage,preview,add,roll}})();

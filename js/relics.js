/* Ravenmoor relics and loot.
   Relics are permanent trinkets found in the Spire. You wear a few at a time (2 slots, 3 after your first victory)
   and swap them on the relic table in your cottage. Like npc.js, this file wraps game.js functions and does not edit it. */
const RELICS=(()=>{
const LIST=[
  {id:'helm',   name:'Warden’s Helm',     col:'#c9c2b0',desc:'+20 max health and take 8% less damage.',      from:'warden',   hint:'The Bone Warden wears it.',           fx:s=>{s.maxHp+=20;s.def=Math.min(0.6,s.def+0.08)}},
  {id:'locket', name:'Vael’s Locket',     col:'#68d8b6',desc:'Heal 20% after each cleared hall or wave.',     from:'hexmother',hint:'Hexmother Vael keeps it close.',      fx:s=>{s.roomHeal+=0.2}},
  {id:'crown',  name:'The Hollow Crown',  col:'#ff6a5a',desc:'Strike 30% harder, but 20 less max health.',     from:'king',     hint:'Only the Hollow King can lose it.',  fx:s=>{s.dmg*=1.3;s.maxHp=Math.max(40,s.maxHp-20)}},
  {id:'ember',  name:'Ember Heart',       col:'#ff8a3a',desc:'Your hits set foes burning.',                                    hint:'Found somewhere in the Spire.',      fx:s=>{s.burn+=1}},
  {id:'tooth',  name:'Ghoul’s Tooth',     col:'#a8c890',desc:'Heal 1 health for every hit you land.',                          hint:'Found somewhere in the Spire.',      fx:s=>{s.lifesteal+=1}},
  {id:'feather',name:'Raven Feather',     col:'#8a9ad8',desc:'Move 12% faster and roll more often.',                          hint:'Found somewhere in the Spire.',      fx:s=>{s.move*=1.12;s.dodgeCD*=0.85}},
  {id:'coin',   name:'Miser’s Coin',      col:'#f0c040',desc:'Foes drop 30% more crowns.',                                     hint:'Found somewhere in the Spire.',      fx:s=>{s.goldMult*=1.3}},
  {id:'lantern',name:'Pilgrim’s Lantern', col:'#ffe08a',desc:'Your spin recharges 20% faster.',                                hint:'Found somewhere in the Spire.',      fx:s=>{s.skillCD*=0.8}},
  {id:'thorn',  name:'Iron Thorn',        col:'#9aa0a8',desc:'Foes that strike you take 15 damage back.',                      hint:'Found somewhere in the Spire.',      fx:s=>{s.thorns+=15}},
  {id:'monocle',name:'Seer’s Monocle',    col:'#d8a8ff',desc:'+10% chance to land a double-damage critical.',                  hint:'Found somewhere in the Spire.',      fx:s=>{s.crit=Math.min(0.75,s.crit+0.1)}},
  {id:'gauntlet',name:'Long Gauntlet',    col:'#b08a5a',desc:'Your blade reaches 15% farther.',                                hint:'Found somewhere in the Spire.',      fx:s=>{s.reach*=1.15}},
  {id:'moon',   name:'Moonstone Pendant', col:'#c8e0ff',desc:'Your third combo strike sends a crescent wave.',                 hint:'Found somewhere in the Spire.',      fx:s=>{s.moon+=1}},
  {id:'boots',  name:'Smouldering Boots', col:'#e8603a',desc:'Rolling leaves burning embers behind you.',                      hint:'Found somewhere in the Spire.',      fx:s=>{s.cinder+=1}},
  {id:'skin',   name:'Stoneskin Charm',   col:'#8a8478',desc:'Take 6% less damage.',                                           hint:'Found somewhere in the Spire.',      fx:s=>{s.def=Math.min(0.6,s.def+0.06)}},
];
const BY=Object.fromEntries(LIST.map(r=>[r.id,r]));
const BOSS=Object.fromEntries(LIST.filter(r=>r.from).map(r=>[r.from,r.id]));

function data(){if(!Array.isArray(SAVE.relics))SAVE.relics=[];if(!Array.isArray(SAVE.equipped))SAVE.equipped=[];
  SAVE.equipped=SAVE.equipped.filter(id=>SAVE.relics.includes(id)&&BY[id]).slice(0,slots());return SAVE}
function slots(){return DEV_MODE_ACTIVE||(SAVE.wins||0)>=1?3:2}
function owned(id){return data().relics.includes(id)}
function worn(id){return data().equipped.includes(id)}

/* ---------- stats ---------- */
const _cs=computeStats;
computeStats=function(){
  const hp=P?P.hp:0,mh=P?P.maxHp:0;
  const st=_cs.apply(this,arguments);
  for(const id of data().equipped)BY[id].fx(st);
  if(P){P.hp=hp||st.maxHp;P.maxHp=mh||st.maxHp;P.st=st;const old=P.maxHp;P.maxHp=st.maxHp;if(st.maxHp>old)P.hp+=st.maxHp-old;P.hp=Math.min(P.hp,P.maxHp)}
  return st};

/* ---------- finding a relic ---------- */
let pending=[];   // relics on the floor of the current scene
function grant(id,quiet){const S=data();if(S.relics.includes(id))return false;
  S.relics.push(id);let note='Hang it on the relic table at home to wear it.';
  if(S.equipped.length<slots()){S.equipped.push(id);note='You are wearing it now.'}
  save();if(RUN&&P)computeStats();
  if(!quiet){banner(BY[id].name,BY[id].desc+' '+note,3.2);sfx('relic');if(P){burst(P.x,P.y-20,BY[id].col,26,220,4,0.7);ftext(P.x,P.y-50,'Relic found','#ffe890',18)}}
  return true}
function drop(id,x,y){const sc=G.scene;if(!sc||!sc.props)return;
  const r={id,x,y,sx:x,sy:y,t:0,got:false,sc};pending.push(r);
  const prop={y,draw:()=>drawRelic(r,prop)};r.prop=prop;sc.props.push(prop);
  ftext(x,y-40,'A relic!',BY[id].col,18);sfx('coin');return r}
function drawRelic(r,prop){
  if(r.got)return;
  const dt=Math.min(0.05,Math.max(0,G.time-(r.last||G.time)));r.last=G.time;r.t+=dt;
  if(P&&!G.modal){const d=Math.hypot(P.x-r.x,P.y-r.y);
    if(r.t>0.6&&d<180){const k=Math.min(1,dt*(d<60?14:5));r.x+=(P.x-r.x)*k;r.y+=(P.y-6-r.y)*k}   // drifts to you
    if(r.t>0.6&&d<26)collect(r)}
  prop.y=r.y;const b=Math.sin(G.time*3+r.sx)*4,c=BY[r.id].col,x=r.x,y=r.y-22+b;
  shadow(r.x,r.y,10,4,0.35);glow(x,y,46,c,0.55+Math.sin(G.time*5)*0.12);
  cx.save();cx.translate(x,y);cx.rotate(Math.sin(G.time*2)*0.25);
  const ri=LIST.findIndex(v=>v.id===r.id);   // the art sheet holds 14 relics; later ones are drawn as a gem
  if(r.badge&&UPDATE_ART.draw(r.badge[0],r.badge[1]%UPDATE_ART.sizes[r.badge[0]][2],Math.floor(r.badge[1]/UPDATE_ART.sizes[r.badge[0]][2]),0,0,26,cx,false,true)){}
  else if(r.id==='fang'&&UPDATE_ART.draw('relic_fang',0,0,0,0,26,cx,false,true)){}
  else if(GAME_ART.relics?.naturalWidth&&ri<14){cx.imageSmoothingEnabled=false;cx.drawImage(GAME_ART.relics,ri%7*32,Math.floor(ri/7)*32,32,32,-13,-13,26,26)}else{
  cx.fillStyle='#1a1418';cx.beginPath();cx.moveTo(0,-13);cx.lineTo(10,0);cx.lineTo(0,13);cx.lineTo(-10,0);cx.closePath();cx.fill();
  cx.fillStyle=c;cx.beginPath();cx.moveTo(0,-10);cx.lineTo(7,0);cx.lineTo(0,10);cx.lineTo(-7,0);cx.closePath();cx.fill();
  cx.fillStyle='rgba(255,255,255,0.75)';cx.fillRect(-3,-6,3,4)}cx.restore();
  if(Math.random()<0.25)part(x+rnd(-8,8),y+rnd(-8,8),{vx:rnd(-20,20),vy:rnd(-50,-20),col:c,size:2,life:0.5})}
function collect(r){if(r.got)return;r.got=true;pending=pending.filter(p=>p!==r);
  if(r.sc&&r.sc.props)r.sc.props=r.sc.props.filter(p=>p!==r.prop);grant(r.id)}
function sweep(){for(const r of pending.slice())collect(r);pending=[]}   // leaving a scene picks up whatever you left behind

function randomUnowned(){const pool=LIST.filter(r=>!r.from&&!owned(r.id)&&!pending.some(p=>p.id===r.id));return pool.length?choice(pool).id:null}

/* ---------- drops ---------- */
const _kill=killEnemy;
killEnemy=function(e,silent){const was=e&&e.dead;const res=_kill.apply(this,arguments);
  if(was||silent||!e||!RUN||!G.scene)return res;
  const sc=G.scene;
  if(e.boss&&BOSS[e.type]){const id=BOSS[e.type];
    // a boss's own relic drops 40% of the time; beat it again for another chance
    if(!owned(id)&&!pending.some(p=>p.id===id)){if(Math.random()<0.4)drop(id,e.x,e.y);else ftext(e.x,e.y-60,'No relic this time','#c8b8a0',14)}
    else{RUN.gold+=Math.round(40*RUN.act);ftext(e.x,e.y-60,'+'+Math.round(40*RUN.act)+' crowns (relic already owned)','#f0c040',15)}}
  else if(!sc.relicDropped){const ch=e.elite?0.04:0.0015;/* elites 4%, other foes 0.15% */if(Math.random()<ch){const id=randomUnowned();if(id){sc.relicDropped=true;drop(id,e.x,e.y)}}}
  return res};
const _chest=openChest;
openChest=function(){const sc=G.scene,c=sc&&sc.chest,was=c&&c.open;const res=_chest.apply(this,arguments);
  if(c&&!was&&c.open&&RUN){
    if(!sc.relicDropped&&Math.random()<0.1){const id=randomUnowned();if(id){sc.relicDropped=true;drop(id,c.x,c.y+30)}}
    else if(Math.random()<0.35){const n=ri(2,4);for(let i=0;i<n;i++)picks.push({x:c.x,y:c.y,vx:rnd(-160,160),vy:rnd(-160,160),type:'gold',v:Math.round(8*RUN.act*P.st.goldMult),t:0,mag:true});ftext(c.x,c.y-40,'A hidden purse!','#f0c040',16)}}
  return res};
for(const fn of['enterRoom','enterSiege','endRun']){const o=window[fn];window[fn]=function(){sweep();if(fn==='endRun'&&RUN)RUN.gold=Math.round(RUN.gold);return o.apply(this,arguments)}}
if(SAVE.gold%1){SAVE.gold=Math.round(SAVE.gold);save()}   // older saves could hold fractions of a crown

/* ---------- relic table (home) ---------- */
const _bi=buildInterior;
buildInterior=function(id){const sc=_bi.apply(this,arguments);
  if(id==='home'){sc.inter.push({x:560,y:330,label:'Browse',name:'Relic table',fn:()=>shelf(0),range:90});
    sc.props.push({get y(){return 352+tablePlace(sc).dy},draw:()=>drawShelfGlow(sc)})}   // sorts with the table wherever it stands
  return sc};
// Where the relic table stands now: the cottage layout (cottage_layout.js) can move, flip or store it.
// Returns the offset from its original spot, so the relics on top travel with it.
function tablePlace(sc=G.scene){const d=sc?.decorations?.find(d=>d.kind==='relic_table');if(!d)return{dx:0,dy:0,x:560,flip:false,stored:false};
  const v=SAVE.cottageLayout?.[d.id]||{};return{dx:(v.x??d.x)-d.x,dy:(v.y??d.y)-d.y,x:v.x??d.x,flip:!!v.flip,stored:!!v.stored}}
function drawShelfGlow(sc){const n=data().relics.length;if(!n)return;const t=tablePlace(sc);if(t.stored)return;   // a table in the chest shows no relics
  // sized to the large relic table (drawn at 1.25x in game.js)
  for(let i=0;i<Math.min(n,3);i++){const r=BY[SAVE.relics[i]];let x=532+i*28+t.dx;const y=290+t.dy;if(t.flip)x=2*t.x-x;glow(x,y,20,r.col,0.4);const index=LIST.findIndex(v=>v.id===r.id);if(r.id==='fang'&&UPDATE_ART.draw('relic_fang',0,0,x,y,20,cx,false,true)){}else if(GAME_ART.relics?.naturalWidth&&index<14){cx.save();cx.imageSmoothingEnabled=false;cx.drawImage(GAME_ART.relics,index%7*32,Math.floor(index/7)*32,32,32,x-10,y-10,20,20);cx.restore()}else{cx.fillStyle=r.col;cx.fillRect(x-3,y-4,6,9)}}}
function summary(){const S=data();
  return `Slots: ${S.equipped.length} of ${slots()} worn.${slots()<3?' A third slot opens after your first victory.':''} Relics found: ${S.relics.length} of ${LIST.length}.`+
    (S.equipped.length?'\n\nWearing: '+S.equipped.map(id=>BY[id].name).join(', ')+'.':'')}
function shelf(page){const S=data();
  if(!S.relics.length){dialog('Relic table','The table is bare. Relics are carried by the masters of the bastions, guarded by elites and hidden in old chests. Bring one home and it will rest here.\n\n'+summary(),[{label:'Unfound relics',fn:unfound},{label:'Step away'}]);return}
  const per=5,list=S.relics.map(id=>BY[id]),pages=Math.ceil(list.length/per);page=Math.max(0,Math.min(page,pages-1));
  const opts=list.slice(page*per,page*per+per).map(r=>({label:r.name,cost:worn(r.id)?'worn':'',fn:()=>inspect(r.id,page)}));
  if(pages>1)opts.push({label:`More relics (page ${page+1} of ${pages})`,fn:()=>shelf((page+1)%pages)});
  opts.push({label:'Unfound relics',fn:unfound});opts.push({label:'Step away'});
  dialog('Relic table',summary(),opts)}
function inspect(id,page){const r=BY[id],S=data();const back={label:'Back to the table',fn:()=>shelf(page)};
  if(worn(id)){dialog(r.name,r.desc+'\n\nYou are wearing it.',[{label:'Take it off',fn:()=>{S.equipped=S.equipped.filter(x=>x!==id);save();sfx('blip');shelf(page)}},back]);return}
  if(S.equipped.length<slots()){dialog(r.name,r.desc,[{label:'Wear it',fn:()=>{S.equipped.push(id);save();sfx('bless');shelf(page)}},back]);return}
  dialog(r.name,r.desc+'\n\nYour slots are full. Swap it for one you are wearing?',S.equipped.map(w=>({label:`Swap for ${BY[w].name}`,fn:()=>{S.equipped[S.equipped.indexOf(w)]=id;save();sfx('bless');shelf(page)}})).concat([back]))}
function unfound(){const miss=LIST.filter(r=>!owned(r.id));
  const boss=miss.filter(r=>r.from),rest=miss.length-boss.length;
  const txt=miss.length?boss.map(r=>`• ${r.name}: ${r.hint}`).concat(rest?[`• ${rest} more relic${rest>1?'s':''}, hidden in the Spire. Elites carry them and old chests hide them.`]:[]).join('\n'):'You have found every relic in the Spire. Brannoc would be jealous.';
  dialog('Unfound relics',txt,[{label:'Back to the table',fn:()=>shelf(0)},{label:'Step away'}])}
function worn_list(){const S=data();
  dialog('Relics',S.equipped.length?S.equipped.map(id=>`${BY[id].name}: ${BY[id].desc}`).join('\n\n')+'\n\n'+summary():'You are not wearing any relics. Find them in the Spire and wear them from the table in your cottage.\n\n'+summary(),[{label:'Close'}])}

/* pause-menu button */
{const col=document.querySelector('#pause .col');if(col){const b=document.createElement('button');b.className='ghost';b.id='relicBtn';b.textContent='Relics';
  b.addEventListener('click',()=>{$('pause').hidden=true;G.modal=false;worn_list()});col.insertBefore(b,col.children[2]||null)}}

/* what the villagers know about relics */
if(typeof NPC_KB!=='undefined'){
  NPC_KB.brannoc&&NPC_KB.brannoc.facts.push({keys:['relic','relics','trinket','charm','amulet','gauntlet'],text:S=>(S.relics||[]).length?`You’ve found ${(S.relics||[]).length} relics so far. Good. Old pilgrims carried them into the Spire, and the Spire kept them. Wear them from the table in your cottage, but you can only carry so many before they start arguing with each other.`:'Relics? Trinkets from the old pilgrims. Elites guard them and the bastion masters wear them like jewels. Bring one back and lay it on your table at home.'});
  NPC_KB.ilse&&NPC_KB.ilse.facts.push({keys:['relic','relics','crown','locket','helm'],text:S=>(S.relics||[]).includes('crown')?'You carry the Hollow Crown. It makes your arm strong and your heart thin. Wear it if you must, but say a prayer first.':'Each master of the Spire wears something it took from the living. Break them, and their relics are yours. The Light does not mind.'});
}
function snapshotDrops(){return pending.filter(r=>!r.got&&r.sc===G.scene).map(r=>({id:r.id,x:r.x,y:r.y,sx:r.sx,sy:r.sy,t:r.t}))}
function restoreDrops(list){pending=[];for(const v of list){const r=drop(v.id,v.x,v.y);if(r){r.sx=v.sx;r.sy=v.sy;r.t=v.t||0;r.last=G.time}}}
return{snapshotDrops,restoreDrops,LIST,BY,grant,drop,shelf,slots,data}})();

/* ============================================================================
   Ravenmoor NPC brain. Loaded after game.js and npc_data.js.
   - Every NPC opens a conversation hub: greeting that reacts to your progress,
     their shop or service, their quest, "Ask about..." topics, a free-typed
     question box, and what's new today.
   - Answers come from that NPC's own knowledge base (npc_data.js). If they
     don't know, they point you to the villager who does.
   - Memory lives in the save: kills by enemy, bosses beaten, last expedition,
     rapport with each NPC, topics asked, quests.
   - Everything is data-driven and offline: no AI model, no internet.
   ========================================================================== */
const NPCX=(()=>{
/* ---------- memory in the save ---------- */
function M(){
  SAVE.npc=SAVE.npc||{};SAVE.bosses=SAVE.bosses||{};SAVE.killsBy=SAVE.killsBy||{};SAVE.quests=SAVE.quests||{};
  SAVE.deaths=SAVE.deaths||0;SAVE.retreats=SAVE.retreats||0;SAVE.bought=SAVE.bought||0;
  return SAVE}
function mem(id){M();return SAVE.npc[id]=SAVE.npc[id]||{talks:0,seenRun:-1,rapport:0,topics:{}}}
const day=()=>SAVE.runs||0;
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
const pickDay=(arr,id)=>arr[(day()+hash(id))%arr.length];
const val=t=>typeof t==='function'?t(M()):t;
const KB=id=>NPC_KB[id];

/* ---------- progress events (wrapped around game.js functions) ---------- */
let runBosses=[];
function ev(type,d){M();
  if(type==='kill'){const t=d.type;if(!t)return;SAVE.killsBy[t]=(SAVE.killsBy[t]||0)+1;if(d.boss){SAVE.bosses[t]=(SAVE.bosses[t]||0)+1;runBosses.push(t)}}
  if(type==='act'){for(const q of activeQuests())if(q.def.goal.type==='reach'&&d>=q.def.goal.id)q.st.reached=true}
  if(type==='runEnd'){SAVE.lastRun={victory:d.victory,act:d.act,kills:d.kills,retreat:d.retreat,bosses:runBosses.slice(),run:SAVE.runs};runBosses=[];
    if(d.retreat)SAVE.retreats++;else if(!d.victory)SAVE.deaths++}
  if(type==='buy')SAVE.bought++;
  // tell the player when a quest goal is met
  for(const q of activeQuests()){if(!q.st.told&&progress(q)>=q.def.goal.n){q.st.told=true;setTimeout(()=>banner('Quest complete: '+q.def.title,'Return to '+KB(q.id).name,2.6),300)}}
  save()}

/* ---------- quests ---------- */
function count(goal){M();if(goal.type==='rescue')return SAVE.eastward?.childHome?1:0;return goal.type==='kill'?(SAVE.killsBy[goal.id]||0):goal.type==='boss'?(SAVE.bosses[goal.id]||0):0}
function activeQuests(){M();const out=[];for(const id in NPC_KB){const def=KB(id).quest;if(!def)continue;const st=SAVE.quests[def.id];if(st&&st.state==='active')out.push({id,def,st})}return out}
function questProgress(def,st){
  if(!st)return 0;
  const goal=def.goal;
  if(st.state==='done')return goal.n;
  if(goal.type==='reach')return st.reached?goal.n:0;
  if(goal.type==='rescue')return count(goal);
  return Math.max(0,Math.min(goal.n,count(goal)-(st.base??0)));
}
function progress(q){return questProgress(q.def,q.st)}
function giveReward(r){const got=[];
  if(r.gold){SAVE.gold+=r.gold;got.push(r.gold+' crowns')}
  if(r.shards){SAVE.shards+=r.shards;got.push(r.shards+' iron shard'+(r.shards>1?'s':''))}
  if(r.ward){if(!SAVE.ward){SAVE.ward=1;got.push('a Ward Charm')}else{SAVE.gold+=60;got.push('60 crowns (you already carry a charm)')}}
  if(r.stew){if(!SAVE.stew){SAVE.stew=true;got.push('a free hearty stew for your next run')}else{SAVE.gold+=30;got.push('30 crowns')}}
  if(r.candle){if(SAVE.potCap<6){SAVE.potCap++;SAVE.candles++;got.push('+1 draught carried')}else{SAVE.gold+=100;got.push('100 crowns')}}
  sfx('buy');save();return got.join(', ')}
function questOption(id){const def=KB(id).quest;if(!def)return null;M();const st=SAVE.quests[def.id],name=KB(id).name;
  if(!st){if(activeQuests().length>=3)return null;
    return{label:'Need a hand with anything?',fn:()=>dialog(name,def.ask,[
      {label:'Of course. I’ll do it.',fn:()=>{SAVE.quests[def.id]={state:'active',base:count(def.goal)};save();sfx('bless');say(id,'Thank you. I’ll be waiting.',[])}},
      {label:'Not right now, sorry.',fn:()=>menu(id,choice(['No harm in asking.','Another time, then.','I understand.']))}],KB(id).title)}}
  if(st.state==='active'){const q={id,def,st},p=progress(q);
    if(p>=def.goal.n)return{label:'✔ I’ve done what you asked.',fn:()=>{st.state='done';mem(id).rapport+=3;const got=giveReward(def.reward);say(id,def.done+(got?`\n\nReceived: ${got}.`:''),[])}};
    return{label:`About that favour… (${goalText(def.goal,p)})`,fn:()=>say(id,'Still counting on you. '+goalText(def.goal,p)+'.',[])}}
  return null}
function goalText(g,p){if(g.type==='rescue')return p?'Milo is home':'bring Milo home';if(g.type==='reach')return p?'reached':'reach '+ACTS[g.id].name;if(g.type==='boss')return p>=g.n?'defeated':'defeat '+EDEF[g.id].name;return `${p} of ${g.n} ${g.id}${g.n>1?'s':''}`}
function journal(){const qs=activeQuests(),done=Object.values(M().quests).filter(s=>s.state==='done').length;
  const story=typeof window.STORY_JOURNAL==='function'?window.STORY_JOURNAL():[];   // the Thornwood story (thornwood.js)
  const all=qs.map(q=>`• ${q.def.title} for ${KB(q.id).name}: ${goalText(q.def.goal,progress(q))}${progress(q)>=q.def.goal.n?' (return to them)':''}`).concat(story);
  const lines=all.length?all.join('\n'):'No open quests. Villagers sometimes need a hand; talk to them.';
  dialog('Quest journal',lines+`\n\nThornwick NPC requests finished: ${done}.`,[{label:'Close'}])}

/* ---------- understanding a question ---------- */
const SYN={armour:'armor',potion:'draught',potions:'draught',heal:'draught',castle:'spire',tower:'spire',dungeon:'spire',monster:'enemy',monsters:'enemy',enemies:'enemy',boss:'bosses'};
function norm(q){return' '+q.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9 ]+/g,' ').split(/\s+/).filter(Boolean).map(w=>SYN[w]||w).join(' ')+' '}
function has(n,k){k=norm(k).trim();return k&&n.includes(' '+k+' ')||(k.length>4&&n.includes(' '+k.replace(/s$/,'')+' '))}
function factKeys(f){return f.keys||(f.topic?WORLD_TOPICS[f.topic]:[])}
function scoreFact(n,f){let s=0;for(const k of factKeys(f))if(has(n,k))s+=1+k.split(' ').length;return s}
function best(id,n){let b=null,bs=0;for(const f of KB(id).facts){const s=scoreFact(n,f);if(s>bs){bs=s;b=f}}return bs?b:null}
const SHORT={maud:'Maud',hale:'Hale',pell:'Pell',wren:'Wren',brannoc:'Brannoc',mira:'Mira',tobin:'Tobin',gorm:'Gorm',ilse:'Sister Ilse'};
for(const[id,k]of Object.entries(NPC_KB))SHORT[id]??=k.name.split(' ')[0];
const ALIAS={maud:['maud','elder'],hale:['hale','captain'],pell:['pell','shepherd'],wren:['wren','girl','child','kid'],brannoc:['brannoc','smith','blacksmith'],mira:['mira','merchant','shopkeeper'],tobin:['tobin','innkeeper'],gorm:['gorm','drunk'],ilse:['ilse','sister','priest','nun']};
function answer(id,q){const k=KB(id),n=norm(q),m=mem(id);
  if(/^ (hi|hello|hey|greetings|good (morning|evening|day)) /.test(n))return choice(k.voice.greet);
  if(/ (thanks|thank you|cheers) /.test(n))return choice(['Any time.','Mm. Go on, then.','Glad to help.']);
  if(/ how are you| how do you feel| you ok /.test(n))return m.rapport>=6?'Better for seeing you, honestly.':m.rapport>=2?'Well enough. The Spire keeps us all on edge.':'Busy. Ask what you came to ask.';
  if(/ (news|new|today|gossip|happening) /.test(n)&&!/ rumou?r /.test(n))return whatsNew(id);
  if(/ (how am i doing|my progress|my stats|how many|kills|killed) /.test(n))return progressTalk(id);
  if(/ (quest|job|task|help you|need) /.test(n)){const d=k.quest;return d?(M().quests[d.id]?'You already know what I need.':d.ask):'I need nothing but quiet. And ale.'}
  // asking about another villager: give their opinion, unless the question is clearly about a topic they know better
  for(const o in ALIAS){if(o===id)continue;if(ALIAS[o].some(a=>has(n,a))){const f=best(id,n);if(f&&!factKeys(f).some(x=>ALIAS[o].includes(x))&&scoreFact(n,f)>2){remember(id,f);return val(f.text)}return k.opinions[o]||`${KB(o).name}? We don’t talk much.`}}
  if((ALIAS[id]||[]).some(a=>has(n,a))||/ (who are you|about you|yourself|your name) /.test(n)){const f=best(id,' who are you ');if(f)return val(f.text)}
  const f=best(id,n);if(f){remember(id,f);return val(f.text)}
  // they don't know: point to someone who does
  for(const o in NPC_KB){if(o===id)continue;const g=best(o,n);if(g)return `${choice(k.voice.unknown)} ${KB(o).name} would know. You’ll find them ${KB(o).where}.`}
  return choice(k.voice.unknown)}
function remember(id,f){const m=mem(id),key=(f.keys||[f.topic])[0];if(!m.topics[key]){m.topics[key]=1;m.rapport=Math.min(20,m.rapport+1);save()}}

/* ---------- memory-driven lines ---------- */
const REACT={
  won:{maud:'You broke him. The Hollow King. I heard the Spire groan from here.',hale:'Victory. Good work, recruit. Don’t get proud.',pell:'The fog lifted for an hour when you won! The sheep cheered. Well, bleated.',wren:'You WON? You beat the KING? Tell me everything!',brannoc:'Heard you won. Hm. The steel held, then.',mira:'A victor! Victors spend more. Just saying.',tobin:'A victory! I’ll need a new verse.',gorm:'You beat him? Hic. Drinks are on... you.',ilse:'The light burned brighter last night. That was you.'},
  died:{maud:'The Spire spat you out again. You’re alive. That’s what counts.',hale:'You fell. Everyone falls. Get up.',pell:'You looked so pale at the gate. Have some bread.',wren:'Did it hurt? Was it a big one? Are you going back?',brannoc:'Dented armor. I saw. Come by the forge.',mira:'Back in one piece, mostly. I have draughts for that.',tobin:'Rough one? Sit. Stew first, stories later.',gorm:'Died again? Hic. Me too, most nights.',ilse:'You walked into the dark and the light brought you home. Rest.'},
  retreat:{maud:'Knowing when to turn back is wisdom, not cowardice.',hale:'Tactical retreat. Acceptable.',wren:'You came back early! Did you forget something?',tobin:'Back so soon? Kettle’s still warm.',_:'Back already? Wise, maybe.'},
};
const BOSSLINE={warden:'the Bone Warden',hexmother:'Hexmother Vael',king:'the Hollow King'};
function greeting(id){const k=KB(id),m=mem(id),L=M().lastRun;
  if(m.talks===0)return `${choice(k.voice.greet)} ${val(k.facts[0].text)}`;
  if(L&&m.seenRun<L.run){const r=L.victory?'won':L.retreat?'retreat':'died';let s=(REACT[r][id]||REACT[r]._||choice(k.voice.greet));
    if(!L.victory&&L.bosses&&L.bosses.length)s+=` And you felled ${BOSSLINE[L.bosses[L.bosses.length-1]]} on the way.`;
    else if(!L.victory&&!L.retreat&&L.act)s+=` You reached ${ACTS[L.act].name} this time.`;return s}
  const g=choice(k.voice.greet);return Math.random()<0.5?`${g} ${pickDay(k.gossip,id)}`:g}
function whatsNew(id){const k=KB(id),S=M();const dyn=[];
  if(S.kills>20)dyn.push(`Folk say you’ve put down ${S.kills} horrors. Children play “knight and ghoul” now.`);
  if(S.wins)dyn.push(`The whole village knows you broke the Hollow King ${S.wins===1?'once':S.wins+' times'}.`);
  if(S.bosses.warden&&!S.wins)dyn.push('Word is the Bone Warden fell. Hale hasn’t smiled, but he’s close.');
  const pool=k.gossip.concat(dyn);return pickDay(pool,id+'n')}
function progressTalk(id){const S=M(),kb=Object.entries(S.killsBy).sort((a,b)=>b[1]-a[1]);const top=kb[0];
  return `${S.runs} expedition${S.runs===1?'':'s'}, ${S.kills} kills${top?`, mostly ${top[0]}s (${top[1]})`:''}. ${S.wins?`${S.wins} victor${S.wins>1?'ies':'y'} over the King.`:'No victory yet.'} ${S.deaths?`You’ve fallen ${S.deaths} time${S.deaths>1?'s':''}.`:''}`.replace(/\s+/g,' ').trim()}

/* ---------- conversation hub ---------- */
const TRADE={
  hale:[{label:'I’m ready. Open the gate.',fn:()=>startRun()},{label:'Can you look over my gear?',fn:()=>_orig.talkHale()}],
  maud:[{label:'Tell me about the Spire again?',fn:()=>{SAVE.metMaud=false;_orig.talkMaud()}}],
  brannoc:[{label:'Could you work on my gear?',fn:()=>talkSmith()}],
  mira:[{label:'What are you selling today?',fn:()=>talkStore()}],
  tobin:[{label:'I could use a meal.',fn:()=>talkTavern()}],
  ilse:[{label:'I’d like the chapel’s help.',fn:()=>talkChapel()}],
};
let cur=null,used=new Set();
/* natural ways to bring up what each villager knows */
const TQ={spire:'What happened to the Spire?',curse:'What is this curse, really?',heartstone:'What are the Heartstones for?',ballista:'Any tips for the ballistas?',gloomhalls:'What are the Gloomhalls like?',crypts:'What’s down in the Drowned Crypts?',throne:'What waits at the Hollow Throne?',warden:'How do I beat the Bone Warden?',hexmother:'Who is the Hexmother?',king:'Who is the Hollow King?',ghoul:'Any advice on ghouls?',wisp:'What are those wisps?',archer:'How do I handle the archers?',hexer:'What about the hexers?',brute:'How do I deal with brutes?',shards:'Where do I find iron shards?',blessings:'How do blessings work?',draught:'Tell me about healing draughts.',ward:'What does a Ward Charm do?',stew:'What’s in the stew, honestly?',candle:'What are Vigil Candles for?',roll:'Any tips on dodging?',spin:'How does the spin attack work?',thornwick:'How long have you lived in Thornwick?',grandfather:'Did you know my grandfather?',
  vael:'Who was Vael to you?','what should i do':'What should I do next?',squad:'What happened to your old squad?',ready:'Do you think I’m ready?',fog:'What’s wrong with the fog?',parents:'Where are your parents, Wren?',chicken:'Why are you chasing the chickens?',knight:'So you really want to be a knight?',upgrade:'What should I upgrade first?',dwarf:'Where did you learn smithing?',whetstone:'What does a whetstone do?',brother:'Do you have any family, Mira?',price:'Why are your prices so high?',rumor:'Heard any good rumours?',dawn:'What is the Dawn Prayer?',
  relic:'Do you know anything about relics?',shieldbearer:'How do I get past a shield?',bloater:'What are those bloated things?',gargoyle:'Are the statues in the Throne dangerous?',shade:'What are shades?',night:'What do you get up to at night?',friend:'How do I make friends around here?'};
function factQ(f){const key=(f.keys||[f.topic])[0];if(key==='who are you')return null;return TQ[key]||(f.keys?`What can you tell me about ${key}?`:null)}
function prompts(id){const k=KB(id),m=mem(id),list=[];
  for(const t of(SMALLTALK[id]||{}).talk||[])list.push({key:'t:'+t.you,label:t.you,fn:()=>talkLine(id,t)});
  list.push({key:'mood',label:choice(['How are you doing today?','How have you been?']),fn:()=>reply(id,answer(id,'how are you'))});
  list.push({key:'news',label:choice(['Heard any news?','Anything new around town?','What’s the talk of the village?']),fn:()=>reply(id,whatsNew(id))});
  list.push({key:'self',label:'Tell me a bit about yourself.',fn:()=>reply(id,val(k.facts[0].text))});
  if(M().runs)list.push({key:'me',label:'How do you think I’m doing?',fn:()=>reply(id,progressTalk(id)+' '+choice(['Keep at it.','Not bad at all.','The village is proud of you, you know.']))});
  for(const o of Object.keys(k.opinions))list.push({key:'o:'+o,label:`What do you think of ${SHORT[o]}?`,fn:()=>reply(id,k.opinions[o])});
  for(const f of k.facts){const q=factQ(f);if(q)list.push({key:'f:'+q,fk:(f.keys||[f.topic])[0],label:q,fn:()=>{remember(id,f);reply(id,val(f.text))}})}
  // unheard small talk first, then topics they haven't told you about, then the rest
  const score=o=>(used.has(o.key)?100:0)+(o.key.startsWith('t:')?0:o.key.startsWith('f:')?(m.topics[o.fk]?6:2):o.key.startsWith('o:')?4:3)+Math.random()*3;
  return list.sort((a,b)=>score(a)-score(b)).slice(0,3).map(o=>Object.assign({},o,{fn:()=>{used.add(o.key);o.fn()}}))}
// conversation starters: the small-talk chats you've heard least come first, then other topics
function chats(id,n){if(n<=0)return[];const m=mem(id);m.heard=m.heard||{};
  const talks=((SMALLTALK[id]||{}).talk||[]).filter(t=>!used.has('t:'+t.you)).sort((a,b)=>(m.heard[a.you]||0)-(m.heard[b.you]||0)+Math.random()*0.5-0.25);
  const out=talks.slice(0,n).map(t=>({key:'t:'+t.you,label:t.you,fn:()=>{used.add('t:'+t.you);m.heard[t.you]=(m.heard[t.you]||0)+1;save();talkLine(id,t)}}));
  if(out.length<n)for(const p of prompts(id)){if(out.length>=n)break;if(!out.some(o=>o.key===p.key)&&!p.key.startsWith('t:'))out.push(p)}
  return out}
// the menu is short: their service (shop, gate…), their quest, one conversation, goodbye
function menu(id,text){const k=KB(id);cur=id;
  const opts=[];(TRADE[id]||[]).forEach(o=>opts.push(o));
  if(typeof window.NPC_EXTRA==='function')for(const o of window.NPC_EXTRA(id)||[])opts.push(o);   // story options (thornwood.js)
  const q=questOption(id);if(q)opts.push(q);
  for(const p of chats(id,q?1:2))opts.push(p);
  opts.push({label:choice(k.voice.bye)});
  dialog(k.name,text,opts,k.title)}
// they answer, and you can react before moving on
const REACTS=[['Ha! I’ll remember that.',['Do.','Good.','You’d better.']],['Huh. I didn’t know that.',['Most folk don’t.','Now you do.','Stick around, you’ll learn plenty.']],['That makes sense.',['Glad something does, these days.','Mm.','I thought it might.']],['Thanks for telling me.',['Any time.','Of course.','That’s what neighbours are for.']]];
function reply(id,text){const k=KB(id),r=choice(REACTS);
  dialog(k.name,text,[{label:r[0],fn:()=>menu(id,choice(r[1])+' '+choice(['What else is on your mind?','Anything else?','Go on, then.','Was there something else?']))},{label:choice(k.voice.bye)}],k.title)}
// a conversation goes back and forth: each reply may carry a further exchange [you, they, next replies]
function convo(id,text,replies){const k=KB(id);
  dialog(k.name,val(text),replies.map(([you,they,more])=>({label:you,fn:()=>more&&more.length?convo(id,they,more):menu(id,val(they))})).concat([{label:choice(k.voice.bye)}]),k.title)}
function talkLine(id,t){convo(id,t.they,t.then)}
function opener(id){const st=SMALLTALK[id];if(!st||!st.asks||!st.asks.length)return null;const m=mem(id);m.asked=m.asked||{};
  const fresh=st.asks.filter(a=>m.asked[a.they]!==day());if(!fresh.length||Math.random()<0.4)return null;const a=choice(fresh);m.asked[a.they]=day();return a}
function say(id,text,extra){const k=KB(id);dialog(k.name,text,(extra||[]).concat([{label:'Let’s talk about something else.',fn:()=>menu(id,choice(['Sure.','Of course.','All right.']))},{label:choice(k.voice.bye)}]),k.title)}
function hub(id,again){const k=KB(id),m=mem(id);cur=id;
  if(id==='maud'&&!SAVE.metMaud){_orig.talkMaud();return}
  if(again){menu(id,choice(['What else?','Mm?','Go on.']));return}
  used=new Set();
  const first=m.talks===0,L=M().lastRun,react=L&&m.seenRun<L.run;
  const text=greeting(id);
  if(m.seenRun!==day()){m.rapport=Math.min(20,m.rapport+1)}m.talks++;m.seenRun=day();save();
  // sometimes they start the conversation with a question of their own
  const a=!first&&!react&&opener(id);
  if(a){dialog(k.name,val(a.they),a.then.map(([you,they,more])=>({label:you,fn:()=>more&&more.length?convo(id,they,more):menu(id,val(they))})),k.title);return}
  menu(id,text)}
function topics(id){menu(id,'What would you like to talk about?')}
/* ---------- typed questions ---------- */
function askBox(id){const k=KB(id);
  dialog(k.name,`Ask ${SHORT[id]} anything. Try: the Spire, the Hollow King, brutes, “what should I do next?”, or another villager’s name.`,[{label:'Ask',fn:()=>{}},{label:'Back',fn:()=>hub(id,true)}],k.title);
  const box=$('dlgOpts'),inp=document.createElement('input');inp.className='askIn';inp.type='text';inp.maxLength=140;inp.placeholder='Type your question…';inp.autocomplete='off';
  box.insertBefore(inp,box.firstChild);
  const submit=()=>{const q=inp.value.trim();if(!q)return;closeDialog();respond(id,q)};
  // the Ask button submits instead of closing
  dlgOpts[0].fn=null;const askBtn=box.querySelectorAll('button.opt')[0];askBtn.replaceWith(askBtn.cloneNode(true));box.querySelectorAll('button.opt')[0].addEventListener('click',e=>{e.stopPropagation();submit()});
  inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();submit()}else if(e.key==='Escape'){closeDialog();hub(id,true)}});
  setTimeout(()=>inp.focus(),30)}
function respond(id,q){say(id,answer(id,q),[{label:'Ask another question',fn:()=>askBox(id)}])}

/* ---------- hook into game.js ---------- */
const _orig={talkMaud,talkHale,talkPell,talkWren,talkGorm};
talkMaud=()=>hub('maud');talkHale=()=>hub('hale');talkPell=()=>hub('pell');talkWren=()=>hub('wren');
for(const [iid,d] of Object.entries(INTERIORS)){for(const n of [d.npc,d.extra]){if(n&&NPC_IDS[n.name]){const nid=NPC_IDS[n.name];n.talk=()=>hub(nid)}}}
if(typeof VILLAGE!=='undefined'&&VILLAGE)for(const it of VILLAGE.inter){if(it.npc&&NPC_IDS[it.npc.name]){const nid=NPC_IDS[it.npc.name];it.fn=it.npc.talk=()=>hub(nid)}}
const _kill=killEnemy;killEnemy=function(e,silent){const was=e&&e.dead;const r=_kill.apply(this,arguments);if(!was&&!silent&&e&&RUN)ev('kill',e);return r};
const _enterRoom=enterRoom;enterRoom=function(){const r=_enterRoom.apply(this,arguments);if(RUN)ev('act',RUN.act);return r};
const _enterSiege=enterSiege;enterSiege=function(){const r=_enterSiege.apply(this,arguments);if(RUN)ev('act',RUN.act);return r};
const _endRun=endRun;endRun=function(victory,why){const r0=RUN&&!RUN.rescueChild?{act:RUN.act,kills:RUN.kills}:null;const r=_endRun.apply(this,arguments);if(r0)ev('runEnd',{victory,act:r0.act,kills:r0.kills,retreat:!!(why&&why.startsWith('You retreated'))});return r};
const _pay=pay;pay=function(){const r=_pay.apply(this,arguments);ev('buy');return r};
// quest journal: a button in the pause menu, and the J key-free shortcut "N" in the village
{const col=document.querySelector('#pause .col');if(col){const b=document.createElement('button');b.className='ghost';b.id='journalBtn';b.textContent='Quest journal';b.addEventListener('click',()=>{$('pause').hidden=true;G.modal=false;journal()});col.insertBefore(b,col.children[1])}}
addEventListener('keydown',e=>{if(e.code==='KeyN'&&!G.modal&&G.started)journal()});
return{ev,hub,answer,journal,activeQuests,questProgress,trade:TRADE}})();
// style for the typed-question box
{const st=document.createElement('style');st.textContent='.askIn{width:100%;box-sizing:border-box;font:inherit;font-size:17px;padding:10px 12px;border-radius:8px;border:1px solid var(--edge,#6b5a3e);background:#140f18;color:#eadfc6;margin-bottom:2px}.askIn:focus{outline:none;border-color:var(--lantern,#e8a33d)}#dlg .txt{white-space:pre-line}';document.head.appendChild(st)}

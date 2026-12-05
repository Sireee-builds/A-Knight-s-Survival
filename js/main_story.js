/* The main story: one chronicle that joins every story in the game, chapter by chapter, in a fixed order.
     1 The Spire Wakes      first expedition, reach the Drowned Crypts, Teo's tracks lead west      (game.js, npc.js)
     2 The Briar's Due      the Thornwood story                                                     (thornwood.js)
     3 The Kindling Road    Milo's rescue; the bandits who fled the Thornwood went east             (eastward_rescue.js)
     4 The Seed of Sorrow   the Black Seed, the watch-log (now required) and the Moonwell           (thornwood_seed.js)
     5 The Hollow Throne    the final climb with the Moonwell's light; an epilogue shaped by Teo, Rook and Bram
     6–10 The Forgotten Pilgrimage and the First Gate                                             (pilgrimage.js)
   31–40 Astravale and the Starfall Frontier                                              (astravale.js, astra_campaign.js)
   21–30 Reedhaven and the Silverrun Expanse                                                   (reedhaven.js)
   11–20 Ashenhold and the Emberwake Highlands                                                    (ashenhold.js)
   Captain Hale carries the story between chapters. Each chapter opens only when the one before it is complete,
   except where an older save has already started it. Progress is read from the stories' own saves, so older
   saves land on the right chapter; the few new bridging steps live in SAVE.story.
   Also: the Chronicle panel (C, the pause menu, or the line under the character card), the main story at the top of
   the quest journal and noticeboard, quest marks on Hale, and the final climb's boons. Loaded after every story file. */
const MAIN_STORY=(()=>{
 const ms=()=>{if(!SAVE.story||typeof SAVE.story!=='object')SAVE.story={};return SAVE.story};
 const tw=()=>TW.T();
 const sos=()=>{const t=tw();return t.sos||{}};
 const ea=()=>SAVE.eastward||{};
 const quest=id=>SAVE.quests?.[id];
 const xp=n=>{if(typeof EQUIPMENT!=='undefined'&&EQUIPMENT.gainXp)EQUIPMENT.gainXp(n)};
 const reachedCrypts=()=>!!(ms().tracks||(SAVE.bestAct||0)>=2||(SAVE.bosses?.warden||0)>0);
 const miloFree=()=>!!(ea().childHome||ea().childFreed||(ea().path?.stage||0)>=3);
 const slotsFull=()=>typeof NPCX!=='undefined'&&NPCX.activeQuests().length>=3;

 /* ---------- the chapters: [short line for the HUD, the full step, done?] ---------- */
 const CHAPTERS=[
  {n:1,title:'The Spire Wakes',teaser:'Something stirs beneath Thornwick, and a merchant’s brother is missing.',steps:[
   ['Talk to Captain Hale','Hear Captain Hale out at the north gate',()=>!!ms().brief||(SAVE.runs||0)>=1],
   ['Go down into the Spire','Enter the Spire for your first expedition',()=>(SAVE.runs||0)>=1],
   ['Reach the Drowned Crypts','Reach the Drowned Crypts, the Spire’s second act',()=>reachedCrypts()||tw().q1>0],
   ['Tell Hale about the tracks','Tell Captain Hale about the tracks in the Crypts',()=>!!ms().tracksTold||tw().q1>0]]},
  {n:2,title:'The Briar’s Due',teaser:'Smoke on the west road, and a forest that has learned to hunger.',steps:[
   // one thread at a time: Aldous and the shrine, then (from Aldous) the bandit camp and Teo's satchel for Mira,
   // then back to Aldous to part the thorns. A step's wording follows where you are inside it.
   ['Meet Wenna at the lodge','Follow the smoke to the Hunter’s Lodge and meet Wenna',()=>tw().q1>=2],
   [()=>tw().q3===0?'Find Brother Aldous':tw().shrine?'Return to Brother Aldous':'Break the shrine’s roots',
    ()=>tw().q3===0?'Find Brother Aldous, the lost pilgrim on the old road between the Trailhead and the lodge':tw().shrine?'Tell Brother Aldous at the Hunter’s Lodge that the shrine is cleansed':'Break the three cursed roots at the Rootbound Shrine, north-west of the lodge',()=>tw().q3>=2],
   [()=>tw().letter?'Bring Teo’s satchel to Mira':tw().q2===1?'Clear the Bandit Camp':'Ask Aldous about the camp',
    ()=>tw().letter?'Take Teo’s satchel and letter to Mira in Thornwick':tw().q2===1?'Clear the Bandit Camp, east of the Hunter’s Lodge':'Ask Brother Aldous at the lodge about the young man at the bandit camp',()=>tw().q2>=2],
   [()=>tw().q4>=1?'Defeat Old Mother Briar':'Ask Aldous to part the thorns',
    ()=>tw().q4>=1?'Go north through the parted thorns and defeat Old Mother Briar in the Heart Glade':'Ask Brother Aldous at the lodge to part the wall of thorns to the north',()=>!!tw().briar],
   ['Tell Mira about Teo','Tell Mira what became of Teo',()=>!!tw().epilogue]]},
  {n:3,title:'The Kindling Road',teaser:'The bandits who fled the Thornwood went east, and a boy did not come home.',steps:[
   ['Ask Hale for news','Ask Captain Hale for news from the roads',()=>!!ms().eastWarn||!!quest('nessa_milo')],
   ['Speak to Nessa in Eastward','Speak to Nessa in Eastward about her son Milo',()=>!!quest('nessa_milo')],
   ['Search the bandit camps','Break the three bandit camps on the Kindling Road and search each one for a clue',()=>(ea().path?.clues||[]).length>=3||!!ea().path?.badge||miloFree()],
   ['Cross Edda’s bridge','Clear the bandits off Edda’s bridge at Millbrook Crossing and speak to Edda',()=>!!ea().path?.badge||miloFree()],
   ['Free Milo at the Quarry Camp','Break Rook’s camp in the old quarry, across the river, and free Milo',miloFree],
   ['Bring Milo home','Lead Milo home over Edda’s bridge and down to the East Lane',()=>!!ea().childHome],
   ['Return to Nessa','Return to Nessa',()=>quest('nessa_milo')?.state==='done'],
   ['Report to Captain Hale','Tell Captain Hale what the Quarry Camp revealed',()=>!!ms().towerLead||(sos().seed||0)>=1]]},
  {n:4,title:'The Seed of Sorrow',teaser:'The Briar left something behind, and every root bends the same way.',steps:[
   ['Speak to Brother Aldous','Ask Brother Aldous at the Hunter’s Lodge what the Briar left behind',()=>!!sos().told||(sos().seed||0)>=1],
   ['Search the Heart Tree’s roots','Search the Heart Tree’s roots in the Heart Glade, where the Briar fell',()=>(sos().seed||0)>=1],
   ['Show the seed to Aldous','Show the Black Seed to Brother Aldous at the Hunter’s Lodge',()=>(sos().seed||0)>=2],
   ['Read the watchtower log','Clear the Ruined Watchtower and read the watch-log',()=>!!sos().log],
   ['Make the Moonpetal Lantern','Bring Old Moss three moonpetals picked at night in the Mistfen',()=>!!sos().lantern],
   ['Face the Antlered Hunter','Face the Antlered Hunter on Stag Ridge',()=>!!sos().bram],
   ['Cleanse the Moonwell','Plant the Black Seed in the Moonwell and hold it',()=>!!sos().cleansed],
   ['Tell Brother Aldous','Tell Brother Aldous the Moonwell is clear',()=>!!sos().aldousEpi]]},
  {n:5,title:'The Hollow Throne',teaser:'The light the curse fears, carried to the top of the Spire.',steps:[
   ['Answer Hale’s summons','Meet Captain Hale at the north gate',()=>!!ms().council],
   ['Break the Hollow King','Climb the Spire with the Moonwell’s light and break the Hollow King',()=>!!ms().kingBroken],
   ['Return to Thornwick','Return to Thornwick',()=>!!ms().epilogue]]},...PILGRIMAGE.chapters,...ASHENHOLD.chapters,...REEDHAVEN.chapters,...ASTRAVALE.chapters,...ASTRA_CAMPAIGN.chapters,...AURELHAVEN.campaigns,...AUREL_CAMPAIGN.chapters];

 /* ---------- progress ---------- */
 const doneSteps=c=>c.steps.filter(s=>s[2]()).length;
 const complete=c=>c.n<=5&&!!ms().epilogue||c.steps.every(s=>s[2]());
 function current(){for(const c of CHAPTERS)if(!complete(c))return c;return null}
 const nextStep=c=>c&&c.steps.find(s=>!s[2]());
 const L=(s,i)=>typeof s[i]==='function'?s[i]():s[i];   // a step's short label (0) or full text (1)
 const allDone=()=>!current();
 // a chapter is open when the one before it is complete, or when an older save already started it
 const STARTED={1:()=>true,2:()=>tw().q1>0,3:()=>!!quest('nessa_milo'),4:()=>(sos().seed||0)>=1,5:()=>!!ms().council};
 const open=n=>DEV_MODE_ACTIVE||n<=1||!!STARTED[n]?.()||CHAPTERS.slice(0,n-1).every(complete);
 const westOpen=()=>open(2);
 const kindlingOpen=()=>!!ms().eastWarn||!!quest('nessa_milo');
 // the seed only appears once Chapter 3 is done and Brother Aldous has told you about it
 const seedOpen=()=>(!!ms().towerLead&&!!sos().told)||(sos().seed||0)>=1;
 const finaleReady=()=>!!ms().council&&!ms().kingBroken;
 // where the player should go for the current step
 function hint(c=current()){
  if(!c)return AUREL_CAMPAIGN.endingLine();
  const step=nextStep(c),i=c.steps.indexOf(step),n=c.n,text=L(step,1);
  if(n===3){
   if(i===1&&slotsFull())return 'Finish one active NPC request, then accept Nessa’s rescue request in Eastward.';
   if(i===2)return text+` (${(ea().path?.clues||[]).length} of 3 found)`;
   if(i===3&&ea().path?.toll)return 'Speak to Edda at Millbrook now that the bridge is clear.';
   if(i===5&&!RUN?.rescueChild)return 'Read the Kindling Road sign in Eastward and set out to escort Milo home from Edda’s mill.';
  }
  if(n===4){
   const seed=sos(),petals=seed.petals?.length??0;
   if(i===3&&seed.tower)return 'Read the watch-log on the desk in the cleared watchtower.';
   if(i===4){
    if(!seed.moss)return 'Speak to Old Moss in the Mistfen to learn about moonpetals.';
    if(petals>=3)return 'Take the three moonpetals back to Old Moss.';
    return `Pick moonpetals in the Mistfen after dark (${petals} of 3). Rest at a campfire to wait for nightfall.`;
   }
   if(i===5&&seed.hunterSeen&&!seed.token)return 'Speak to Wenna at the Hunter’s Lodge for her carved antler, or return to Stag Ridge to fight the hunter.';
   if(i===6&&RUN?.sos?.well)return 'Defend the Moonwell until the Black Seed takes root.';
  }
  if(n===11&&ASHENHOLD.D().discovered&&!ASHENHOLD.D().gate)return 'Activate the Ashenhold waygate south of the Emberforge.';
  if(n===17&&i===0&&ASHENHOLD.item('pattern'))return 'Return to Yara at the Emberforge and set out for the Sleeping Kiln.';
  if(n>=21&&n<=30)return REEDHAVEN.routeHint(n);
  if(n>=32&&n<=40)return ASTRA_CAMPAIGN.routeGuide(n).objective;
  if(n>=42&&n!==46&&RUN?.astra!==String(n))return 'Open Aurelhaven expeditions and set out for '+AUREL_CHAPTER_MAPS.byId.get(String(n)).place+'.';
  return text;
 }

 /* ---------- Captain Hale carries the story between chapters ---------- */
 const HALE='Captain of the North Gate';
 function haleNews(){const m=ms(),c=current();
  if(!m.brief&&(SAVE.runs||0)===0)return'brief';
  if(reachedCrypts()&&tw().q1===0)return'tracks';
  if(c&&c.n===3&&!kindlingOpen()&&complete(CHAPTERS[1]))return'east';
  if(c&&c.n===3&&quest('nessa_milo')?.state==='done'&&!m.towerLead&&!((sos().seed||0)>=1))return'tower';
  if(c&&c.n===5&&!m.council&&CHAPTERS.slice(0,4).every(complete))return'council';
  return null}
 const allies=()=>({teo:tw().teo==='spared',bram:sos().bram==='freed',rook:ea().path?.rook==='spared'});
 // Hale's own banner announces the new chapter, so the chapter watcher below doesn't repeat it
 const seen=()=>{const c=current();ms().seenCh=c?c.n:CHAPTERS.length+1};
 function haleTalk(kind){const m=ms(),say=(t,o)=>dialog('Captain Hale',t,o.map(x=>({...x,fn:()=>{x.fn();seen();save()}})),HALE);
  if(kind==='brief')say((SAVE.heroName?`${typeof HERO!=='undefined'?HERO.name():SAVE.heroName}. Maud told me about you. The new blade in Thornwick.`:'You’re the new blade in Thornwick?')+' Good. The Spire has been waking. Lights in its windows at night, bells with no ringers, and things crawling out of its doors that used to stay down.\n\nGo down. See how deep the rot goes. And if you ever reach the Drowned Crypts, keep an eye out for Mira’s brother, Teo. He went in a year ago and never came out.',
   [{label:'I’ll go down.',fn:()=>{m.brief=true;save();banner('Chapter 1: The Spire Wakes','Enter the Spire through the north gate',3)}}]);
  if(kind==='tracks')say('Boot prints? In the Crypts? Nobody walks the Crypts and leaves prints… unless they walked out.\n\nAnd they lead to the western stair. West. That fits. There’s been smoke on the west road three nights running, out past the brambles, in the Thornwood. Thornwick stopped going there before you were born.\n\nI’ll have the west gate cleared. Follow the old road north and find out who lit that fire. If Teo is alive, that’s where he went.',
   [{label:'I’ll take the west road.',fn:()=>{m.tracksTold=true;tw().q1=1;save();xp(100);sfx('bless');banner('Chapter 2: The Briar’s Due','Take the west gate into the Thornwood',3)}}]);
  if(kind==='east')say('The Briar is dead and Mira has her answer. You did well.\n\nBut not every thorn was in that wood. The bandits who scattered from the Thornwood camp went east, and they’ve joined a man called Rook. He stood this wall with me for nine years before he ran.\n\nAnd this morning Nessa, the baker from Eastward, was at my gate in tears. Her boy Milo went out for kindling and didn’t come back. I don’t like those two things happening in the same week.',
   [{label:'I’ll go to Nessa.',fn:()=>{m.eastWarn=true;save();xp(80);sfx('bless');banner('Chapter 3: The Kindling Road','Speak to Nessa in Eastward',3)}}]);
  if(kind==='tower'){const rook=ea().path?.rook;
   say((rook==='spared'?'Rook told me everything, standing at this gate with his helmet in his hands. Someone paid his band to keep travellers out of the north-east Thornwood, near our old watchtower.':rook==='fought'?'We found a roster on Rook’s body. Names, wages, and a line about guarding the north-east Thornwood, near our old watchtower.':'The men from the Quarry Camp had orders to keep travellers out of the north-east Thornwood, near our old watchtower.')+'\n\nWe pulled back from that tower in the first year of the curse. And Brother Aldous sent word from the Hunter’s Lodge. The Briar is dead, he says, but something she left behind is not, and he will not put it in a letter.\n\nGo to the lodge and hear him out. Then find out what is in that tower.',
    [{label:'I’ll go to Brother Aldous.',fn:()=>{m.towerLead=true;save();xp(120);sfx('bless');banner('Chapter 4: The Seed of Sorrow','Speak to Brother Aldous at the Hunter’s Lodge',3)}}])}
  if(kind==='council'){const a=allies(),with_=[a.teo&&'Teo',a.bram&&'Bram',a.rook&&'Rook'].filter(Boolean);
   say('Dace’s watch-log. Aldous’s seed. Every root in that forest bent toward one place, and it was never the Briar. It was the Spire. The Hollow King is the heart of this curse, and every victory we have had only sent it somewhere else.\n\nBut the Moonwell is clear, and its light is the one thing the curse fears. Carry it up the Spire. Break the King while he is weak, and this time he stays broken.\n\n'+(with_.length?`You won’t climb alone. ${with_.join(with_.length>2?', ':' and ').replace(/, (?=[^,]*$)/,' and ')} ${with_.length>1?'are':'is'} waiting at the gate. They’ll guard your back the whole way up.`:'Nobody else from those roads is coming. It will be you and the light. It will be enough.'),
    [{label:'To the Hollow Throne.',fn:()=>{m.council=true;save();xp(150);sfx('bless');banner('Chapter 5: The Hollow Throne','Climb the Spire and break the Hollow King',3.4)}}])}}
 const extra=window.NPC_EXTRA;window.NPC_EXTRA=function(id){const o=extra?extra(id)||[]:[];
  const witness=AUREL_CAMPAIGN.witnessOption(id);if(witness)o.unshift(witness);
  if(id==='hale'&&AURELHAVEN.D().ending)o.push(AUREL_CAMPAIGN.endingNews('Captain Hale','Thornwick'));
  if(id==='hale'){const k=haleNews();if(ms().epilogue)o.unshift({label:'Where does the pilgrim road lead?',fn:()=>talkHale()});
   else if(k)o.unshift({label:{brief:'What’s stirring in the Spire?',tracks:'I found tracks in the Crypts.',east:'Any news from the roads?',tower:'Milo is home.',council:'The Moonwell is clear.'}[k],fn:()=>haleTalk(k)})}
  return o};
 if(window.RavenArt){const qf=RavenArt.questFrame;RavenArt.questFrame=function(n){if(n.name==='Captain Hale'&&!(G.prompt&&G.prompt.npc===n)&&(haleNews()||ms().epilogue&&!PILGRIMAGE.cleared(10)))return GAME_ART.quest_marks?.naturalWidth?0:-1;return qf.apply(this,arguments)}}

 /* ---------- Chapter 3 waits for Hale's news: until then Milo is just out gathering kindling ---------- */
 if(NPC_KB.nessa){let q=NPC_KB.nessa.quest;Object.defineProperty(NPC_KB.nessa,'quest',{configurable:true,get(){return q&&(kindlingOpen()||quest(q.id))?q:null},set(v){q=v}})}
 for(const id of['nessa','corin']){const f=NPC_KB[id]?.facts.find(x=>(x.keys||[]).includes('milo'));if(!f)continue;const old=f.text;
  f.text=S=>kindlingOpen()?(typeof old==='function'?old(S):old):id==='nessa'?'Milo? Out gathering kindling past the north lane, as always. That boy would bring home half the wood if I let him.':'Milo’s off gathering kindling. He likes to help. Says he’s going to be a woodcutter, or a knight, depending on the day.'}

 /* ---------- Chapter 1: Teo's tracks in the Crypts ---------- */
 const er=enterRoom;enterRoom=function(){const r=er.apply(this,arguments);
  if(RUN&&!RUN.wild&&!RUN.endless&&!RUN.rescueChild){
   if(RUN.finale===undefined){RUN.finale=finaleReady();if(RUN.finale&&P){computeStats();P.hp=P.maxHp}if(RUN.finale)setTimeout(()=>{if(RUN?.finale)banner('The final climb','The Moonwell’s light goes with you'+(Object.values(allies()).some(Boolean)?', and so do your friends':''),3.2)},700)}
   if(RUN.act>=2&&!ms().tracks){ms().tracks=true;save();setTimeout(()=>{if(RUN)banner('Teo’s trail','Fresh boot prints in the silt lead toward a western stair. Tell Captain Hale.',4)},1400)}}
  return r};

 /* ---------- Chapter 5: the final climb ---------- */
 // the Moonwell's light weakens the Hollow King; friends you saved lend a hand
 const cs=computeStats;computeStats=function(){const hp=P?P.hp:0,st=cs.apply(this,arguments);
  if(st&&RUN?.finale){const a=allies(),mh=st.maxHp;if(a.teo)st.dmg*=1.1;if(a.bram)st.move*=1.06;if(a.rook)st.maxHp+=25;
   if(P&&st.maxHp!==mh){P.maxHp=st.maxHp;P.hp=Math.min(P.maxHp,(hp||0)+(st.maxHp-mh))}}
  return st};
 const se=spawnEnemy;spawnEnemy=function(type){const e=se.apply(this,arguments);
  if(e&&type==='king'&&RUN?.finale){e.hp*=0.7;e.maxHp=e.hp;e.dimmed=true;setTimeout(()=>banner('The Moonwell’s light','The Hollow King flinches from it. He is weaker now.',3),900)}
  return e};
 const end=endRun;endRun=function(victory){const fin=RUN?.finale,r=end.apply(this,arguments);
  if(victory&&fin&&!ms().kingBroken){ms().kingBroken=true;ms().epiPending=true;save()}
  const c=current();if(fin||c){try{const tr=document.createElement('tr');tr.innerHTML='<td></td><td></td>';tr.children[0].textContent='Main story';tr.children[1].textContent=ms().kingBroken&&fin&&victory?'The Hollow King is broken':c?`Chapter ${c.n}: ${L(nextStep(c),0)}`:'Complete';$('sumTable')?.appendChild(tr)}catch(e){}}
  return r};
 function epilogue(){const m=ms(),a=allies();m.epiPending=false;m.epilogue=true;SAVE.gold+=600;SAVE.shards+=5;save();xp(2000);sfx('win');
  const lines=[a.teo?'Teo walked the last hall at your side. Mira closes the shop early now, every evening, so the two of them can eat together.':'Mira keeps Teo’s flask on the shelf behind the counter. She says the shop feels less empty than it did.',
   a.bram?'Bram and Wenna came down from the Thornwood for the first market in a year. He sold every pelt by noon and spent it all on her.':'Wenna came down to Thornwick alone, with an antler charm on a cord. She stayed for the bonfire, and for once she talked about him.',
   a.rook?'Rook stands the north gate at night. Hale says he has never seen the wall kept so well.':'The north gate has a new bar, built by Corin. Milo carved his name into it.'];
  dialog('Captain Hale','You came down those steps with the light still in your hand, and the whole village was at the gate to see it.\n\nThe Spire will knit itself back together. It always does. But what climbs back onto that throne now is an echo, and the curse doesn’t reach Thornwick any more. You did that.\n\nThe watch’s purse, the chapel’s, the forge’s… everyone put something in. Take it.\n\nReceived: 600 crowns and 5 iron shards.',
   [{label:'Thank you, Captain.',fn:()=>dialog('Epilogue',lines.join('\n\n')+'\n\nAnd far past the eastern hills, on a quiet night, a bell rang that Thornwick had never heard before.',
    [{label:'The story goes on…',fn:()=>banner('Chapter 6: Echoes of the Hollow Throne','Speak to Captain Hale about the pilgrim road.',4)}],'Thornwick')}],HALE)}
 if(typeof HOME!=='undefined')HOME.addTrophy({id:'ms_throne',name:'Breaker of the Hollow Throne',desc:'Break the Hollow King for good.',gold:200,test:S=>!!S.story?.kingBroken});

 /* ---------- the quest journal and the noticeboard show the main story first ---------- */
 const journal=window.STORY_JOURNAL;window.STORY_JOURNAL=function(){const L=journal?journal():[],c=current();
  const where=c&&QUEST_DIRECTIONS.chapter(c,c.steps.indexOf(nextStep(c)));
  L.unshift(c?`• Main story, Chapter ${c.n} (${c.title}): ${hint()} · ${where.region} · ${where.landmark}`:'• Main story complete. Village contracts are available on the noticeboards.');
  return L};
 {const h=document.querySelector('#questBoardStory h3');if(h)h.textContent='The story'}

 /* ---------- the Chronicle panel ---------- */
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const ov=document.createElement('div');ov.id='chronicle';ov.className='overlay';ov.hidden=true;
 ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','chronicleTitle');
 ov.innerHTML=`<div class="box plaque">
  <div class="chron-header"><h2 id="chronicleTitle">Chronicle</h2><button type="button" class="ghost" id="chronicleCloseBtn">Back</button></div>
  <div class="chron-rule" aria-hidden="true"><span></span></div>
  <div class="chron-progress" id="chronProgress"></div>
  <section class="chron-directions" aria-labelledby="chronDirectionsHeading" id="chronDirections"></section>
  <div class="chron-list" id="chronList"></div>
 </div>`;
 document.body.appendChild(ov);
 function render(){const c=current(),objective=c?hint(c):'',done=CHAPTERS.filter(complete).length;
  const tally=DEV_MODE_ACTIVE?`${CHAPTERS.length} chapters unlocked · ${done} complete`:`${done} of ${CHAPTERS.length} chapters complete`;
  $('chronProgress').innerHTML=`<span class="chron-count">${tally}</span><span class="chron-bar"><i style="width:${done/CHAPTERS.length*100}%"></i></span>`;
  if(c){
   const step=nextStep(c),where=QUEST_DIRECTIONS.chapter(c,c.steps.indexOf(step));
   $('chronDirections').innerHTML=`<h3 id="chronDirectionsHeading">Recommended next step</h3>
    <p class="chron-objective">${esc(objective)}</p>
    <p class="chron-landmark"><strong>${esc(where.region)}</strong><span>${esc(where.landmark)}</span></p>`;
  }else{
   $('chronDirections').innerHTML='<h3 id="chronDirectionsHeading">The story is complete</h3>'+
    '<p class="chron-objective">Read your village noticeboard for rotating contracts and trophy rewards.</p>';
  }
  $('chronList').innerHTML=CHAPTERS.map(ch=>{const isDone=complete(ch),isCur=ch===c,locked=!isDone&&!open(ch.n),
    state=isDone?'Complete':isCur||!locked?`${doneSteps(ch)} of ${ch.steps.length}`:'<span class="chron-lock-ico" aria-hidden="true"></span>Locked';
    const steps=locked?`<p class="chron-lock">Finish Chapter ${ch.n-1} to begin.</p>`:`<ol class="chron-steps">${ch.steps.map(s=>{const d=s[2](),now=!d&&isCur&&s===nextStep(ch);return`<li class="${d?'is-done':now?'is-now':''}"><span class="chron-tick" aria-hidden="true"></span><span>${esc(now?objective:L(s,1))}</span>${d?'<span class="sr">(done)</span>':now?'<span class="sr">(current)</span>':''}</li>`}).join('')}</ol>`;
    const jump=DEV_MODE_ACTIVE?`<button type="button" class="ghost chron-jump" data-dev-chapter="${ch.n}" aria-label="Play chapter ${ch.n}, ${esc(ch.title)}">Play</button>`:'';
    return`<section class="chron-ch${isDone?' is-done':''}${isCur?' is-cur':''}${locked?' is-locked':''}"><header><span class="chron-n">Chapter ${ch.n}</span><h3>${esc(ch.title)}</h3><span class="chron-state">${state}</span>${jump}</header><p class="chron-teaser">${esc(ch.teaser)}${typeof CHAPTER_SCALING!=='undefined'&&CHAPTER_SCALING.recommended(ch.n)?`<span class="chron-rec${(SAVE.level||1)<CHAPTER_SCALING.recommended(ch.n)?' is-under':''}">Recommended level ${CHAPTER_SCALING.recommended(ch.n)}</span>`:''}</p>${steps}</section>`}).join('')
   ;
  const cur=$('chronList').querySelector('.is-cur');if(cur&&cur.scrollIntoView)cur.scrollIntoView({block:'nearest'})}
 let active=false;
 function openPanel(){if(active||!G.started)return;if(G.modal&&$('pause').hidden)return;if(!$('pause').hidden){$('pause').hidden=true}active=true;G.modal=true;if(typeof clearKeys==='function')clearKeys();ov.hidden=false;render();sfx('blip');$('chronicleCloseBtn').focus({preventScroll:true})}
 function close(){if(!active)return;active=false;ov.hidden=true;G.modal=false;if(typeof clearKeys==='function')clearKeys();cv?.focus?.({preventScroll:true})}
 $('chronicleCloseBtn').addEventListener('click',close);
 ov.addEventListener('pointerdown',e=>e.stopPropagation());ov.addEventListener('click',e=>{if(e.target===ov)close()});
 addEventListener('keydown',e=>{if(active){if(e.code==='Escape'||e.code==='KeyC'){e.preventDefault();e.stopImmediatePropagation();close()}return}
  if(e.code==='KeyC'&&G.started&&!G.modal&&$('dlg').hidden)openPanel()},true);
 {const col=document.querySelector('#pause .col');if(col){const b=document.createElement('button');b.className='ghost';b.id='chronicleBtn';b.textContent='Chronicle';b.addEventListener('click',openPanel);col.insertBefore(b,$('journalBtn')?.nextSibling||col.children[1])}}

 /* ---------- the current step under the character card, and chapter banners ---------- */
 const card=$('charCard');let line=null;
 if(card){line=document.createElement('button');line.type='button';line.className='cc-story';line.id='storyTrackBtn';line.innerHTML='<span class="cc-story-ch"></span><span class="cc-story-t"></span>';card.appendChild(line);
  line.addEventListener('click',e=>{e.stopPropagation();if(typeof auInit==='function')auInit();openPanel()})}
 let lastKey='';
 function tick(){const c=current(),m=ms();
  if(line){const treasury=REEDHAVEN.treasuryObjective(),objective=treasury??(c?hint(c):'Complete');
   const k=(treasury?'treasury':c?.n??'done')+'|'+objective;
   if(k!==lastKey){lastKey=k;line.querySelector('.cc-story-ch').textContent=treasury?'Treasury':'Ch. '+(c?.n??CHAPTERS.at(-1).n);line.querySelector('.cc-story-t').textContent=objective;
    line.setAttribute('aria-label',treasury?`Sunken Treasury. ${objective} Open the Chronicle.`:c?`Main story, chapter ${c.n}, ${c.title}. ${objective} Open the Chronicle.`:'Chapter '+CHAPTERS.at(-1).n+' complete. Open the Chronicle')}}
  const n=c?c.n:CHAPTERS.length+1;
  if(m.seenCh===undefined){m.seenCh=n;save()}
  else if(n>m.seenCh&&G.started&&!G.modal&&!G.banner){m.seenCh=n;save();if(c&&c.n>1)banner(`Chapter ${c.n}: ${c.title}`,hint(c),3.2)}
  if(m.epiPending&&G.started&&G.scene?.type==='village'&&!G.modal&&!RUN&&$('dlg').hidden)epilogue()}
 setInterval(tick,500);

 return{CHAPTERS,current,complete,chapterOpen:open,hint,westOpen,kindlingOpen,seedOpen,finaleReady,open:openPanel,isOpen:()=>active,close,haleNews,allies,tick};
})();

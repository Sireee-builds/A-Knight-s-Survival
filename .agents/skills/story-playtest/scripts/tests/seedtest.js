// Seed of Sorrow: no seed from the Briar; after Chapter 3 -> Hale -> Aldous -> search the roots where the Briar fell.
const {run}=require('../harness.js');const log=(...a)=>console.log(...a);
const step=(n=1)=>{for(let i=0;i<n;i++)run('update(1/60);render();')};
const opts=id=>run(`(NPC_EXTRA('${id}')||[]).map(o=>o.label).join(' | ')||'(none)'`);
const pick=(id,re)=>run(`(()=>{const o=(NPC_EXTRA('${id}')||[]).find(o=>${re}.test(o.label));if(!o)return 'NO OPTION';o.fn();return 'ok'})()`);
const where=()=>'step: '+run('SOS.step()')+' | Ch'+run('MAIN_STORY.current()?.n')+' | hint: '+run('MAIN_STORY.hint()')+' | seed='+run('SOS.S().seed')+' told='+run('SOS.S().told');
const roots=()=>run(`G.scene&&G.scene.inter?G.scene.inter.some(i=>i.name==='The Heart Tree’s roots'):'no scene'`);
const mark=n=>run(`(()=>{const n=(G.scene?.npcs||[]).find(x=>x.name===${JSON.stringify(n)});return n?RavenArt.questFrame(n):'not here'})()`);
setTimeout(()=>{try{
 run(`SAVE.metMaud=true;SAVE.runs=4;SAVE.bestAct=3;SAVE.level=12;Object.assign(SAVE.story=SAVE.story||{},{brief:true,tracksTold:true,eastWarn:true});
  Object.assign(TW.T(),{q1:2,q2:2,q3:2,q4:2,briar:true,epilogue:true,shrine:true,letter:true,teo:'spared'});
  SAVE.quests=SAVE.quests||{};SAVE.quests.nessa_milo={state:'active'};SAVE.eastward=Object.assign(SAVE.eastward||{},{childHome:true});
  TW.T().sos={seed:1};SAVE.heroName=SAVE.heroName||'Test';document.getElementById('startBtn').click()`);
 run(`{const q=document.querySelector.bind(document);document.querySelector=s=>/not\\(\\[hidden\\]\\)/.test(s)?(['dlg','pick'].some(id=>document.getElementById(id).hidden===false)?{}:null):q(s)}`);
 run(`for(const id of['pick','dlg','summary','pause'])document.getElementById(id).hidden=true`);run('G.modal=false');step(5);
 log('1 old save that picked the seed up early (Ch3 not done):',where());
 run('const tr=transition;transition=f=>f();TW.startForay();transition=tr');step(20);
 log('2 in the forest, Heart Tree roots searchable?',roots());
 run(`SOS.findSeed()`);log('3 forced findSeed before Ch3:',where());
 // killing a Briar no longer drops the seed
 run(`globalThis.__to=setTimeout;setTimeout=(f,ms)=>{globalThis.__seedTimer=(globalThis.__seedTimer||0)+1;return 0}`);
 run(`{const e=spawnEnemy('briar',P.x+50,P.y);killEnemy(e)}`);run('setTimeout=globalThis.__to');
 log('4 after a Briar kill: seed=',run('SOS.S().seed'));
 run('RUN&&endRun&&0');
 // finish Chapter 3
 run(`SAVE.quests.nessa_milo.state='done'`);
 log('5 Ch3 Nessa done:',where(),'| Hale:',opts('hale'));
 log('   Aldous before Hale:',opts('aldous'));
 log('   pick Hale:',pick('hale',/Milo is home/),run('dlgOpts.map(o=>o.label).join("/")'));run('chooseOpt(0)');
 log('6 after Hale:',where());log('   Aldous now:',opts('aldous'),'| Aldous mark:',mark('Brother Aldous'));log('   roots searchable?',roots());
 log('   pick Aldous:',pick('aldous',/Hale sent me/));run(`for(let i=0;i<4&&!document.getElementById('dlg').hidden;i++){try{chooseOpt(0)}catch(e){closeDialog()}}`);
 log('7 after Aldous:',where());log('   roots searchable now?',roots(),'| Aldous options:',opts('aldous'));
 run(`G.scene.inter.find(i=>i.name==='The Heart Tree’s roots').fn()`);
 log('8 searched the roots:',where());log('   Aldous:',opts('aldous'));
 log('ERRORS:',run('(globalThis.__errs||[]).join("; ")')||'none');
}catch(e){log('TEST ERROR',e.stack)}process.exit(0)},300);

// Chapter 2, in order: Wenna -> Aldous & shrine -> (Aldous) bandit camp -> satchel to Mira -> Aldous parts the thorns.
const {run}=require('../harness.js');const log=(...a)=>console.log(...a);
const step=(n=1)=>{for(let i=0;i<n;i++)run('update(1/60);render();')};
const opts=id=>run(`(NPC_EXTRA('${id}')||[]).map(o=>o.label).join(' | ')||'(none)'`);
const pick=(id,re)=>run(`(()=>{const o=(NPC_EXTRA('${id}')||[]).find(o=>${re}.test(o.label));if(!o)return 'NO OPTION';o.fn();return 'ok'})()`);
const answer=re=>run(`(()=>{const i=dlgOpts.findIndex(o=>${re}.test(o.label));if(i<0)return 'no answer: '+dlgOpts.map(o=>o.label).join('/');chooseOpt(i);return 'ok'})()`);
const card=()=>run(`document.querySelector('.cc-story-t')?document.querySelector('.cc-story-t').textContent:MAIN_STORY.hint()`);
const where=()=>run('TW.storyStep()')+' | card: '+run(`(()=>{const c=MAIN_STORY.current&&MAIN_STORY.current();return c?'Ch'+c.n:''})()`)+' '+card()+' | hint: '+run('MAIN_STORY.hint()');
const near=(x,y)=>{run(`P.x=${x};P.y=${y}`);step(20)};
const foes=()=>run(`enemies.filter(e=>!e.dead).map(e=>e.type).join(',')||'none'`);
const errs=[];
setTimeout(()=>{try{
 run(`SAVE.metMaud=true;SAVE.runs=2;SAVE.bestAct=2;SAVE.level=8;Object.assign(SAVE.story=SAVE.story||{},{brief:true,tracksTold:true});TW.T().q1=1;SAVE.heroName=SAVE.heroName||'Test';document.getElementById('startBtn').click()`);run(`{const q=document.querySelector.bind(document);document.querySelector=s=>/not\\(\\[hidden\\]\\)/.test(s)?(['dlg','pick'].some(id=>document.getElementById(id).hidden===false)?{}:null):q(s)}`);run(`for(const id of['pick','dlg','summary','pause'])document.getElementById(id).hidden=true`);run('G.modal=false');step(10);
 log('1 start:',where());
 pick('wenna',/smoke/i);run('closeDialog()');log('2 met Wenna:',where());
 log('   Mira options now:',opts('mira'));
 log('   Aldous options now:',opts('aldous'));
 // a foray: the camp must be empty before Aldous gives the quest
 run('const tr=transition;transition=f=>f();TW.startForay();transition=tr');step(30);
 log('3 in forest, scene',run('G.scene.type'),'modal',run('G.modal'),'dlg',run(`document.getElementById('dlg').hidden+' '+document.getElementById('dlgName').textContent+': '+String(document.getElementById('dlgTxt').textContent).slice(0,60)`),'pick',run(`document.getElementById('pick').hidden+' '+document.getElementById('pickTitle').textContent`));
 near(1530,1150);log('-- at the camp path, foes:',foes());near(1850,1000);log('-- at the camp, foes:',foes(),'| camp encounter started:',run('!!G.scene.enc.camp'));
 pick('aldous',/lost/i);answer(/break/i);log('4 took Aldous quest:',where());
 run('TW.T().shrine=true');pick('aldous',/cleansed/i);log('5 shrine reported, dialog answers:',run(`dlgOpts.map(o=>o.label).join(' / ')`));answer(/camp/i);
 log('   after accepting:',where());
 near(1500,1050);near(1850,1000);log('6 back at the camp, foes:',foes(),'| modal',run('G.modal'),'q2',run('TW.T().q2'),'pos',run('Math.round(P.x)+\',\'+Math.round(P.y)'),'scene',run('G.scene.type'),'enc keys',run('Object.keys(G.scene.enc||{}).join()'),'| camp encounter started:',run('!!G.scene.enc.camp'));
 for(let w=0;w<4;w++){run(`enemies.forEach(e=>{if(!e.dead&&e.enc)killEnemy(e)})`);step(90)}
 log('7 camp cleared: letter',run('TW.T().letter'),'|',where());
 log('   Aldous now says:',(()=>{pick('aldous',/next/i);const t=run(`document.getElementById('dlgTxt').textContent.slice(0,70)`);run('closeDialog()');return t})());
 pick('mira',/satchel/i);run('closeDialog()');log('8 satchel to Mira:',where());
 log('   Aldous options:',opts('aldous'));pick('aldous',/part/i);answer(/remember/i);log('9 thorns parted:',where());
}catch(e){console.log('ERROR',e.stack)}process.exit(0)},300);







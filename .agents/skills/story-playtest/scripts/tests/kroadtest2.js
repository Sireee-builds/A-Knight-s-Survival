// Chapter 3, the new open Kindling Road: camps -> clues -> bridge & Edda -> quarry 5 waves -> Rook -> walk Milo home. And chapter scaling.
const {run}=require('../harness.js');const log=(...a)=>console.log(...a);
const step=(n=1)=>{for(let i=0;i<n;i++)run('update(1/60);render();')};
const answer=re=>run(`(()=>{if(document.getElementById('dlg').hidden)return 'no dialog';const i=dlgOpts.findIndex(o=>${re}.test(o.label));if(i<0)return 'no answer: '+dlgOpts.map(o=>o.label).join('/');chooseOpt(i);return 'ok'})()`);
const dlgText=()=>run(`document.getElementById('dlg').hidden?'(none)':document.getElementById('dlgName').textContent+': '+String(document.getElementById('dlgTxt').textContent).slice(0,90)`);
const closeAll=()=>{for(let i=0;i<6;i++){if(run(`document.getElementById('dlg').hidden`))break;run(`try{chooseOpt(0)}catch(e){closeDialog()}`)}};
const foes=()=>run(`enemies.filter(e=>!e.dead).map(e=>e.type+(e.elite?'*':'')).join(',')||'none'`);
const at=(x,y)=>{run(`P.x=${x};P.y=${y};G.cam.x=P.x;G.cam.y=P.y`);step(3)};
const clearFoes=(rounds=12)=>{for(let k=0;k<rounds;k++){closeAll();run(`for(const e of enemies)if(!e.dead&&e.type!=='rook'){e.hp=1;hurtEnemy(e,999,0,0)}`);step(110)}closeAll()};
const inter=name=>run(`(()=>{const i=G.scene.inter.find(i=>i.name===${JSON.stringify(name)});if(!i)return 'NO INTER';i.fn();return 'ok'})()`);
const step_=()=>run('EASTWARD_RESCUE.step()')+' | hint: '+run('MAIN_STORY.hint()');
setTimeout(()=>{try{
 run(`SAVE.metMaud=true;SAVE.runs=4;SAVE.bestAct=3;SAVE.level=12;Object.assign(SAVE.story=SAVE.story||{},{brief:true,tracksTold:true,eastWarn:true});
  Object.assign(TW.T(),{q1:2,q2:2,q3:2,q4:2,briar:true,epilogue:true,shrine:true,letter:true,teo:'spared'});
  SAVE.quests=SAVE.quests||{};SAVE.quests.nessa_milo={state:'active'};SAVE.eastward={path:{stage:1,clues:['scarf','kindling','ruts'],badge:false,rook:null}};SAVE.heroName=SAVE.heroName||'Test';document.getElementById('startBtn').click()`);
 run(`{const q=document.querySelector.bind(document);document.querySelector=s=>/not\\(\\[hidden\\]\\)/.test(s)?(['dlg','pick'].some(id=>document.getElementById(id).hidden===false)?{}:null):q(s)}`);
 run(`for(const id of['pick','dlg','summary','pause'])document.getElementById(id).hidden=true`);run('G.modal=false');step(3);

 log('0 old save migrated:',run('JSON.stringify(EASTWARD_RESCUE.path())'));
 run('globalThis.__tr=transition;transition=f=>f()');
 run(`Object.assign(EASTWARD_RESCUE.path(),{stage:2,badge:true,toll:true})`);
 run('EASTWARD_RESCUE.start()');step(5);closeAll();
 log('1 bar wall present?',run(`G.scene.walls.some(w=>w.x===1755&&w.y===1530)`));
 at(1900,700);step(5);closeAll();
 for(let w=0;w<5;w++){step(200);clearFoes(1)}step(300);answer(/Let the boy go/);step(60);
 run(`{const e=enemies.find(e=>e.type==='rook');hurtEnemy(e,e.maxHp*2,0,0)}`);step(60);log('2 yield:',run(`enemies.find(e=>e.type==='rook')?.state`));
 log('   finish:',answer(/Finish/));step(30);log('   rook=',run('EASTWARD_RESCUE.path().rook'),'rook alive?',run(`enemies.some(e=>e.type==='rook'&&!e.dead)`),'bosses',run('JSON.stringify(SAVE.bosses||{})'));closeAll();
 inter('Milo’s cage');closeAll();log('3 stage',run('EASTWARD_RESCUE.path().stage'));
 at(1800,1250);step(10);log('   chase at bridge:',foes());
 run(`endRun(false,'You fell on the Kindling Road.')`);log('4 after fall:',run(`document.getElementById('sumTitle').textContent`),'|',run(`document.getElementById('sumWhy').textContent`));
 run(`document.getElementById('summary').hidden=true;RUN=null;G.modal=false`);
 run('EASTWARD_RESCUE.start()');step(5);closeAll();log('5 restart: Milo at',run('Math.round(G.scene.child.x)+","+Math.round(G.scene.child.y)'),'waiting',run('G.scene.child.waiting'));
 at(1690,1780);step(20);log('   met:',dlgText(),'waiting',run('G.scene.child.waiting'));closeAll();
 log('ERRORS:',run('(globalThis.__errs||[]).join("; ")')||'none');
}catch(e){log('TEST ERROR',e.stack)}process.exit(0)},300);

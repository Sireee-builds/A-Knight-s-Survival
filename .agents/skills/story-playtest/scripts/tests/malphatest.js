// The Mutated Wolf Alpha: after 10 Alpha kills the next Alpha transforms on arrival and awards Pack Breaker.
const {run}=require('../harness.js');const log=(...a)=>console.log(...a);
const step=(n=1)=>{for(let i=0;i<n;i++)run('update(1/60);render();')};
setTimeout(()=>{try{
 run(`Object.assign(SAVE,{metMaud:true,runs:4,heroName:'Test',level:8});Object.assign(SAVE.story=SAVE.story||{},{brief:true,tracksTold:true});document.getElementById('startBtn').click()`);
 run(`for(const id of['pick','dlg','summary','pause','title','heroCreate','settings'])if(document.getElementById(id))document.getElementById(id).hidden=true;G.modal=false;transition=f=>f()`);
 run(`{const q=document.querySelector.bind(document);document.querySelector=s=>s.includes(':not([hidden])')?(['dlg','pick'].some(id=>document.getElementById(id).hidden===false)?{}:null):q(s)}`);
 run(`Object.assign(TW.T(),{q1:2});TW.startForay();G.modal=false`);step(5);
 const trophy=()=>run(`!!(SAVE.home&&SAVE.home.troph&&SAVE.home.troph.alpha)||!!(SAVE.troph&&SAVE.troph.alpha)`);
 const alpha=()=>run(`(()=>{const e=spawnEnemy('alpha',P.x+90,P.y);e.state='move';globalThis.__a=e;return Math.round(e.maxHp)})()`);
 const hit=()=>run(`(()=>{const e=__a;hurtEnemy(e,e.hp+50,0,0,true);return e.dead?'dead':e.state})()`);
 log('1 an Alpha with no kills yet: hp',alpha(),'| big hit ->',hit(),'| kills',run('TW.T().alphaKills'),'| Pack Breaker?',trophy());
 run('TW.T().alphaKills=9');alpha();log('2 the 10th Alpha ->',hit(),'| kills',run('TW.T().alphaKills'),'| ready for the change?',run('MUTATED_ALPHA.kills()-(TW.T().alphaSpent||0)>=10'));
 const hp0=alpha();step(1);
 if(!run("__a.mutating&&__a.state==='transform'&&!__a.dead"))throw Error('The eleventh Alpha must transform before taking damage');
 log('3 the 11th Alpha transforms on arrival (base hp',hp0+')');
 log('   hit while changing does nothing:',run('hurtEnemy(__a,999,0,0,true)'),'| hp',run('__a.hp'));
 step(130);
 log('4 after the change: state',run('__a.state'),'| name',run('__a.name'),'| boss',run('!!__a.boss'),'| hp',run('Math.round(__a.hp)'),'(x'+run('(__a.maxHp/'+hp0+').toFixed(1)')+')','| draws with new art?',run(`UPDATE_ART.has('malpha_walk')`));
 for(const s of['move','wind','lunge','howl','rec']){run(`__a.state='${s}';__a.t=.2;__a.flash=${s==='rec'?.1:0}`);run('render()')}
 run(`__a.state='move'`);step(60);log('   fought for a second: alive',run('!__a.dead'),'| wolves now',run(`enemies.filter(o=>!o.dead&&o.type==='wolf').length`));
 const gold=run('RUN.gold||0');run('killEnemy(__a)');step(30);
 log('5 Mutated Alpha beaten: malpha',run('TW.T().malpha'),'| Pack Breaker?',trophy(),'| crowns +',run('(RUN.gold||0)')-gold,'| death frames on the ground?',run(`G.scene.props.length>0`));
 alpha();log('6 next Alpha (only',run('TW.T().alphaKills-TW.T().alphaSpent'),'kills since) ->',hit());
 log('ERRORS:',run('(globalThis.__errs||[]).join("; ")')||'none');
}catch(e){log('TEST ERROR',e.stack)}process.exit(0)},300);

// The Antlered Hunter: every animation is chosen, the ghost stag runs down its warned lane, the change at half health, his fall.
const {run}=require('../harness.js');const log=(...a)=>console.log(...a);
const step=(n=1)=>{for(let i=0;i<n;i++)run("if(G.modal&&!document.getElementById('dlg').hidden)closeDialog();update(1/60);render();")};
setTimeout(()=>{try{
 run(`Object.assign(SAVE,{metMaud:true,runs:4,heroName:'Test',level:20});Object.assign(SAVE.story=SAVE.story||{},{brief:true,tracksTold:true});document.getElementById('startBtn').click()`);
 run(`for(const id of['pick','dlg','summary','pause','title','heroCreate','settings'])if(document.getElementById(id))document.getElementById(id).hidden=true;G.modal=false;transition=f=>f()`);
 run(`{const q=document.querySelector.bind(document);document.querySelector=s=>s.includes(':not([hidden])')?(['dlg','pick'].some(id=>document.getElementById(id).hidden===false)?{}:null):q(s)}`);
 run(`Object.assign(TW.T(),{q1:2});TW.startForay();G.modal=false`);step(5);
 run(`P.x=2700;P.y=2250;globalThis.__h=spawnEnemy('hunter',2700,2080);__h.state='move';P.inv=99;P.hp=P.maxHp=99999`);
 log('1 spawned:',run('__h.name'),'| boss',run('!!__h.boss'),'| hp',run('Math.round(__h.hp)'));
 // walk him through his moves and record which animation each shows
 const seen={};for(let i=0;i<60*14;i++){run("if(G.modal&&!document.getElementById('dlg').hidden)closeDialog();update(1/60);render();P.hp=P.maxHp");if(i%3===0){const s=run('JSON.stringify(HUNTER_BOSS.sheetFor(__h))');const n=JSON.parse(s)[0];seen[n]=(seen[n]||0)+1}}
 log('2 animations shown in 14 s of phase 1:',JSON.stringify(seen));
 // the ghost stag's lane: force the call
 run(`__h.ph=1;__h.state='move';__h.cd=0;__h.mi=1;__h.hp=__h.maxHp*0.9`);
 // phase 1 has no stag in its list, so check it in phase 2 (below); first the change at half health
 run(`hurtEnemy(__h,__h.hp-__h.maxHp*0.45,0,0,true)`);step(2);
 log('3 at half health: changing',run('(__h.changing||0).toFixed(2)'),'| state',run('__h.state'),'| shows',run('HUNTER_BOSS.sheetFor(__h)[0]'));
 const hp=run('__h.hp');log('   a hit while changing does nothing:',run('hurtEnemy(__h,100,0,0,true)'),run('__h.hp')===hp);
 step(100);log('   after the change: state',run('__h.state'),'| phase',run('__h.ph'),'| walks with',run(`(()=>{__h.moving=true;return HUNTER_BOSS.sheetFor(__h)[0]})()`));
 // the stag call in phase 2: wait for it and compare the lane with the stag
 let lane=null,got=null;for(let i=0;i<60*20&&!got;i++){run("if(G.modal&&!document.getElementById('dlg').hidden)closeDialog();update(1/60);render();P.hp=P.maxHp");if(!lane)lane=run(`__h.lane?Math.round(__h.lane.y):null`);
  if(lane!==null){const s=run(`(()=>{const p=projs.find(p=>p.kind==='stag');return p?Math.round(p.y)+','+Math.round(p.vx):null})()`);if(s)got=s}}
 log('4 ghost stag: warned lane y',lane,'| stag ran at y,vx',got);
 // every move's drawing at least once without errors
 for(const s of[['wind','spear'],['wind','charge'],['wind','howl'],['wind','stag'],['charge','charge'],['rec','spear'],['rec','howl']]){run(`__h.state='${s[0]}';__h.mv='${s[1]}';__h.t=.3;__h.ca=0;if('${s[1]}'==='stag')__h.lane={y:P.y,side:1};render()`)}
 run(`__h.state='move';__h.flinch=.15;render();__h.flinch=0`);
 log('5 drew every move:',run(`['spear','charge','howl','call','hurt','idle','walk','walk2','change'].every(n=>UPDATE_ART.sizes['hb_'+n])`));
 // his fall
 run(`__h.state='move';killEnemy(__h)`);step(30);log('6 beaten: dead',run('__h.dead'),'| death pose on the ground',run(`G.scene.props.some(p=>p.y===__h.y)`),'| Bram',run('TW.T().sos?.bram||SAVE.tw?.sos?.bram'));
 step(60*5);log('   pose cleared after 4 s:',!run(`G.scene.props.some(p=>p.y===__h.y&&p.draw.toString().includes('death'))`));
 log('ERRORS:',run('(globalThis.__errs||[]).join("; ")')||'none');
}catch(e){log('TEST ERROR',e.stack)}process.exit(0)},300);

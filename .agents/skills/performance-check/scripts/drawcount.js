// Draw calls per frame in each area (village, home, tavern, dungeon, Thornwood, Kindling Road), counted with a fake canvas.
// usage (repo root): node .agents/skills/performance-check/scripts/drawcount.js "$PWD"   (NOCULL=1 turns off-screen culling off, to compare)
const {run,CNT}=require('./harness_count.js');const log=(...a)=>console.log(...a);
const reset=()=>{for(const k in CNT)delete CNT[k]};
setTimeout(()=>{try{if(process.env.NOCULL)run('inView=()=>true');
 run(`Object.assign(SAVE,{metMaud:true,runs:4,heroName:'Test',level:20});Object.assign(SAVE.story=SAVE.story||{},{brief:true,tracksTold:true,eastWarn:true});SAVE.quests=SAVE.quests||{};SAVE.quests.nessa_milo={state:'active'};document.getElementById('startBtn').click()`);
 run(`globalThis.hide=()=>{for(const id of['pick','dlg','summary','pause','title','heroCreate'])if(document.getElementById(id))document.getElementById(id).hidden=true;G.modal=false};hide();transition=f=>f()`);
 const m=label=>{run('hide()');for(let i=0;i<5;i++)run('update(1/60);render()');reset();for(let i=0;i<20;i++)run('render()');const t=Object.values(CNT).reduce((a,b)=>a+b,0)/20;log(label.padEnd(22),'calls/frame',t.toFixed(0),'drawImage',((CNT.drawImage||0)/20).toFixed(0),'fill',((CNT.fill||0)/20).toFixed(0),'fillRect',((CNT.fillRect||0)/20).toFixed(0))};
 run(`enterVillage('home')`);m('village');
 run(`P.x=1200;P.y=700`);m('village square');
 run(`enterInterior('home')`);m('home');run(`enterInterior('tavern')`);m('tavern');
 run(`startRun()`);run(`for(let i=0;i<8;i++)spawnEnemy('ghoul',P.x+100*Math.cos(i),P.y+100*Math.sin(i))`);m('dungeon +8');
 run(`RUN=null;enterVillage('home');TW.startForay()`);m('thornwood');
 run(`RUN=null;enterVillage('home');EASTWARD_RESCUE.start()`);m('kindling road');
 log('ERRORS:',run('(globalThis.__errs||[]).join("; ")')||'none');
}catch(e){log('TEST ERROR',e.stack)}process.exit(0)},300);

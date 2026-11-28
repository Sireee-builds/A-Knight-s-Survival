// Start must ask for a name first, also for a save with progress but no name.
const {run}=require('../harness.js');const log=(...a)=>console.log(...a);
setTimeout(()=>{try{
 const hcOpen=()=>run(`HERO.isOpen()`);
 // 1) a save with progress and no name
 run(`Object.assign(SAVE,{metMaud:true,runs:3,level:6,heroName:''});SAVE.session=null`);
 run(`document.getElementById('startBtn').click()`);
 log('1 progress, no name -> started?',run('G.started'),'| name screen open?',hcOpen());
 // try Begin with an empty name
 run(`document.getElementById('hcName').value='';document.getElementById('hcBegin').click()`);
 log('   empty Begin -> open?',hcOpen(),'| error:',run(`document.getElementById('hcErr').textContent`),'| started?',run('G.started'));
 run(`document.getElementById('hcName').value='Rowan';document.getElementById('hcBegin').click()`);
 log('   named Begin -> open?',hcOpen(),'| saved name:',run('SAVE.heroName'),'| fade sub:',run(`document.querySelector('#fadeVeil .fv-sub').textContent`));
 log('ERRORS:',run('(globalThis.__errs||[]).join("; ")')||'none');
}catch(e){log('TEST ERROR',e.stack)}process.exit(0)},300);

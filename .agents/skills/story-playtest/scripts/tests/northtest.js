const {run}=require('../harness.js');const log=(...a)=>console.log(...a);
const reach=()=>run(`(()=>{const ok=(x,y)=>![[0,0],[10,0],[-10,0],[0,10],[0,-10]].some(([a,b])=>pointInWalls(x+a,y+b));
 const st=12,x0=0,y0=1540,nx=267,ny=122,seen=new Set(),q=[[Math.round((1500-x0)/st),Math.round((2200-y0)/st)]];
 while(q.length){const[i,j]=q.pop();const k=i+','+j;if(seen.has(k)||i<0||j<0||i>=nx||j>=ny)continue;const x=x0+i*st,y=y0+j*st;if(!ok(x,y))continue;seen.add(k);
  if(Math.hypot(x-1730,y-1760)<40)return true;q.push([i+1,j],[i-1,j],[i,j+1],[i,j-1])}return false})()`);
setTimeout(()=>{try{
 run(`Object.assign(SAVE,{metMaud:true,runs:4,heroName:'Test',level:12});SAVE.quests=SAVE.quests||{};SAVE.quests.nessa_milo={state:'active'};document.getElementById('startBtn').click()`);
 run(`for(const id of['pick','dlg','summary','pause','title','heroCreate'])if(document.getElementById(id))document.getElementById(id).hidden=true;G.modal=false;transition=f=>f()`);
 run(`const p=EASTWARD_RESCUE.path();p.camps=['camp1','camp2','camp3'];p.clues=['kindling','scarf'];EASTWARD_RESCUE.start()`);
 log('2 clues: block?',run('!!G.scene.northBlock'),'| crossroads -> mill reachable?',reach());
 run(`P.x=1600;P.y=2060;render()`);
 const r=run(`(()=>{const it=G.scene.inter.find(i=>i.label==='Search'&&/Waystation|camp3/i.test(i.name))||G.scene.inter.filter(i=>i.label==='Search')[2];it.fn();return it.name})()`);
 log('searched',r,'| clues',run('EASTWARD_RESCUE.path().clues.length'),'| block?',run('!!G.scene.northBlock'),'| reachable now?',reach(),'| stage',run('EASTWARD_RESCUE.path().stage'));
 run(`closeDialog();RUN=null;enterVillage('home');EASTWARD_RESCUE.start()`);log('re-enter with 3 clues: block?',run('!!G.scene.northBlock'),'| reachable?',reach());
 log('ERRORS:',run('(globalThis.__errs||[]).join("; ")')||'none');
}catch(e){log('TEST ERROR',e.stack)}process.exit(0)},300);

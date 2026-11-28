// Quarry Camp and Charcoal Pits art: walls must not cut off the quarry road, the cage, the clue spot, or trap spawned foes.
const {run}=require('../harness.js');const log=(...a)=>console.log(...a);
const reach=(fx,fy,tx,ty,x0,y0,nx,ny)=>run(`(()=>{const ok=(x,y)=>![[0,0],[10,0],[-10,0],[0,10],[0,-10]].some(([a,b])=>pointInWalls(x+a,y+b));
 const st=10,seen=new Set(),q=[[Math.round((${fx}-${x0})/st),Math.round((${fy}-${y0})/st)]];
 while(q.length){const[i,j]=q.pop();const k=i+','+j;if(seen.has(k)||i<0||j<0||i>=${nx}||j>=${ny})continue;const x=${x0}+i*st,y=${y0}+j*st;if(!ok(x,y))continue;seen.add(k);
  if(Math.hypot(x-${tx},y-${ty})<30)return true;q.push([i+1,j],[i-1,j],[i,j+1],[i,j-1])}return false})()`);
setTimeout(()=>{try{
 run(`Object.assign(SAVE,{metMaud:true,runs:4,heroName:'Test',level:12});SAVE.quests=SAVE.quests||{};SAVE.quests.nessa_milo={state:'active'};document.getElementById('startBtn').click()`);
 run(`for(const id of['pick','dlg','summary','pause','title','heroCreate'])if(document.getElementById(id))document.getElementById(id).hidden=true;G.modal=false;transition=f=>f()`);
 run(`const p=EASTWARD_RESCUE.path();p.camps=['camp1','camp2','camp3'];p.clues=['kindling','scarf','ruts'];p.toll=true;p.stage=2;EASTWARD_RESCUE.start()`);
 log('art loaded:',run(`['quarry_floor','quarry_cliff','quarry_rocks','quarry_blocks','quarry_winch','rook_tent','charcoal_kiln','charcoal_smoke','charcoal_props','soot_ground'].filter(n=>!UPDATE_ART.has('kindling_'+n)).join(',')||'all'`));
 log('quarry road -> south of cage (1900,390):',reach(1830,1000,1900,390,1400,150,100,100));
 log('quarry road -> campfire side (1900,620):',reach(1830,1000,1900,620,1400,150,100,100));
 log('crossroads -> scarf clue (1650,2690):',reach(1500,2200,1650,2690,1200,2100,90,90));
 // foes spawned around the quarry the way the waves do: none inside a wall
 const bad=run(`(()=>{let bad=0;for(let i=0;i<200;i++){const s=TW.spotNear(1900,640,280);if(pointInWalls(s.x,s.y))bad++}return bad})()`);
 log('quarry spawn spots inside walls (of 200):',bad);
 run(`P.x=1900;P.y=600;G.cam.x=P.x;G.cam.y=P.y`);for(let i=0;i<5;i++)run('update(1/60);render()');
 run(`P.x=1650;P.y=2760;G.cam.x=P.x;G.cam.y=P.y`);for(let i=0;i<5;i++)run('update(1/60);render()');
 log('ERRORS:',run('(globalThis.__errs||[]).join("; ")')||'none');
}catch(e){log('TEST ERROR',e.stack)}process.exit(0)},300);

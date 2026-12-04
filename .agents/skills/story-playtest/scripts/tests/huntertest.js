const assert=require('node:assert/strict');
const {run}=require('../harness.js');

setTimeout(()=>{
 try{
  run("Object.assign(SAVE,{metMaud:true,runs:4,heroName:'Test',level:20}); document.getElementById('startBtn').click()");
  run("for(const id of ['pick','dlg','summary','pause','title','heroCreate','settings'])document.getElementById(id).hidden=true; G.modal=false; transition=fn=>fn()");
  run("Object.assign(TW.T(),{q1:2}); TW.startForay(); G.modal=false; P.x=2700; P.y=2230; P.inv=99; snapCamera()");
  run("globalThis.rider=spawnEnemy('hunter',2700,2085); rider.enc='hunter'; updateEnemy(rider,.01)");
  assert.equal(run("hurtEnemy(rider,1000,0,0,true)"),false,'arrival is protected');
  run("updateEnemy(rider,1.4)");
  assert.equal(run("rider.stagRider.mode"),'approach');
  run("hurtEnemy(rider,rider.maxHp*10,0,0,true)");
  assert.equal(run("rider.hp>=Math.ceil(rider.maxHp*.5)&&rider.hp<Math.ceil(rider.maxHp*.5)+1&&!rider.dead"),true,'a strong hit stops at the phase gate');
  run("updateEnemy(rider,.02)");
  assert.equal(run("rider.phaseSequence.index"),1);
  assert.equal(run("hurtEnemy(rider,1000,0,0,true)"),false,'the transformation is protected');
  run("updateEnemy(rider,1.4); Object.assign(rider.stagRider,{left:0,turn:0,nextSide:1})");
  for(let i=0;i<140&&!run("rider.stagRider.herd.length");i++)run("updateEnemy(rider,.01)");
  assert.equal(run("rider.stagRider.herd.length"),3,'the evolved Rider summons three stags');
  assert.equal(run("rider.stagRider.herd.map(stag=>stag.direction).join(',')"),'1,-1,1');
  assert.equal(run("rider.stagRider.herd.every(stag=>Math.abs(stag.to-stag.from)>W/S)"),true);
  run("globalThis.herd=[...rider.stagRider.herd]; for(let i=0;i<360;i++)updateEnemy(rider,.015)");
  assert.equal(run("herd.every(stag=>stag.done&&stag.direction*(stag.x-stag.to)>=0)"),true,'each stag travels past the opposite edge');
  run("hurtEnemy(rider,rider.maxHp*10,0,0,true)");
  assert.equal(run("rider.dead&&SOS.S().bram==='fought'"),true,'final health depletion awards the campaign win');
  console.log('Stag Rider phases, three full-width stag runs, and quest victory passed');
 }catch(error){console.error('TEST ERROR',error.stack);process.exitCode=1}
},300);

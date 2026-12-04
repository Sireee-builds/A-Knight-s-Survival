/* Shared boss phase gates and directional sprite cells. */
const BOSS_PHASES=(()=>{
 function prepare(enemy,gates){
  const phase=enemy.phaseSequence??={index:0,transition:0};
  const gate=gates[phase.index];
  if(gate){
   enemy.healthFloor=gate.refill?1:Math.ceil(enemy.maxHp*gate.at);
  }else delete enemy.healthFloor;
  return phase;
 }
 function tick(enemy,gates,dt,duration){
  const phase=prepare(enemy,gates);
  if(phase.transition>0){
   phase.transition=Math.max(0,phase.transition-dt);
   return phase.transition?'changing':'ready';
  }
  const gate=gates[phase.index];
  if(!gate||enemy.hp-enemy.healthFloor>=1)return null;
  if(gate.refill)enemy.hp=enemy.maxHp;
  else enemy.hp=enemy.healthFloor;
  phase.index++;
  phase.transition=duration;
  enemy.burn=0;
  prepare(enemy,gates);
  return 'started';
 }
 return {prepare,tick};
})();

const BOSS_ANIMATION=(()=>{
 /* Boss sheets download when their boss is near, not on the title screen: on entering a fight area of the boss's
    village, when the boss appears, or on the first frame that draws them. */
 const pending=new Map();
 function load(path){
  const sheet=new Image();
  sheet.fetchPriority='high';
  pending.set(sheet,path);
  return sheet;
 }
 function start(sheet){const path=pending.get(sheet);if(path){pending.delete(sheet);sheet.src=path}}
 function warm(test){for(const [sheet,path] of pending)if(test(path))start(sheet)}
 const folderOf=sc=>sc.type==='ashen'?'ashenhold':sc.type==='reed'?'reedhaven':sc.type==='astra'?(sc.map?.region==='aurel'?'aurelhaven':'astravale'):null;
 let seen=null;
 setInterval(()=>{
  if(!pending.size||typeof G==='undefined'||!G.scene)return;
  const sc=G.scene;
  if(sc!==seen){seen=sc;const f=sc.combat&&folderOf(sc);if(f)warm(p=>p.includes('assets/'+f+'/'))}
  if(typeof enemies!=='undefined')for(const e of enemies)if(e.boss&&!e.dead){
   const words=String(e.type).replace(/^arena_/,'').split('_').filter(w=>w.length>=4);
   if(words.length)warm(p=>words.some(w=>p.includes(w)))}
 },300);
 function draw(sheet,{column,row,cellWidth,cellHeight,anchorX,anchorY,scale},x,y){
  if(!sheet.naturalWidth){start(sheet);return false}
  cx.save();cx.imageSmoothingEnabled=true;
  cx.drawImage(sheet,column*cellWidth,row*cellHeight,cellWidth,cellHeight,
   x-anchorX*scale,y-anchorY*scale,cellWidth*scale,cellHeight*scale);
  cx.restore();
  return true;
 }
 return {load,draw,warm,start};
})();

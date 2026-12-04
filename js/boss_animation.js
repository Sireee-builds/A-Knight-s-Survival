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
 function load(path){
  const sheet=new Image();
  sheet.fetchPriority='high';
  sheet.src=path;
  return sheet;
 }
 function draw(sheet,{column,row,cellWidth,cellHeight,anchorX,anchorY,scale},x,y){
  if(!sheet.naturalWidth)return false;
  cx.save();cx.imageSmoothingEnabled=true;
  cx.drawImage(sheet,column*cellWidth,row*cellHeight,cellWidth,cellHeight,
   x-anchorX*scale,y-anchorY*scale,cellWidth*scale,cellHeight*scale);
  cx.restore();
  return true;
 }
 return {load,draw};
})();

const assert=require('node:assert/strict');
const {run}=require('../harness.js');
const maps=JSON.parse(run('JSON.stringify(PILGRIMAGE_MAPS)'));

const cellByPoint=([x,y])=>[Math.floor(x+.5),Math.floor(y+.5)];
const tile=(map,x,y)=>map.grid[y]?.[x]??'#';
const floor=t=>t!=='#'&&t!=='~';

function walk(map,{gateOpen=false,timedOpen=false}={}){
 const first=cellByPoint(map.entry),queue=[first],seen=new Set([first.join(',')]);
 for(let i=0;i<queue.length;i++){
  const [x,y]=queue[i];
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=x+dx,ny=y+dy,t=tile(map,nx,ny),id=nx+','+ny;
   if(seen.has(id)||!floor(t)||t==='D'&&!gateOpen||t==='T'&&!timedOpen)continue;
   seen.add(id);queue.push([nx,ny]);
  }
 }
 return point=>seen.has(cellByPoint(point).join(','));
}

for(const map of maps){
 const label='Chapter '+map.n;
 const locked=walk(map),opened=walk(map,{gateOpen:true,timedOpen:true});
 assert.ok(locked(map.exit),label+' entrance can reach the exit');
 assert.ok(!locked(map.trial),label+' closed main gate cannot be bypassed');
 assert.ok(!locked(map.arena),label+' closed main gate protects the guardian');

 for(const point of [map.entry,map.exit,map.arena,map.trial,map.relic,map.event,map.reset,map.seal,
  ...map.landmark,...map.scenery,...map.accents,...map.places].filter(Boolean)){
  assert.ok(opened(point),label+' placed object is off the connected map: '+point);
 }
 const initialObjectives=map.n===9?map.landmark.slice(0,2):map.landmark;
 for(const point of initialObjectives)assert.ok(locked(point),label+' initial quest objective is unreachable');
 for(const wave of map.waves??[])for(const [type,x,y] of wave){
  assert.ok(locked([x,y]),label+' '+type+' wave spawn is outside the encounter side');
 }
 if(map.n===9){
  const crossing=walk(map,{timedOpen:true});
  assert.ok(!locked(map.landmark[2])&&crossing(map.landmark[2]),label+' junction is beyond the timed gate');
  assert.ok(crossing(map.reset),label+' reset lever is accessible on the far landing');
  const bridge=map.grid.flatMap((row,y)=>Array.from(row,(t,x)=>t==='='?[x,y]:null).filter(Boolean));
  assert.deepEqual(bridge,[[19,16],[19,17],[19,18]],
   label+' relay deck is one continuous span');
  assert.equal(tile(map,19,19),'T',label+' south landing leads to the timed gate');
 }
}

console.log('Pilgrim paths, gates, placements and wave spawns pass');

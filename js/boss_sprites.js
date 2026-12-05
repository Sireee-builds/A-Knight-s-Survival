/* Refreshed bosses share the same feet line across body sheets. */
const BOSS_SPRITES=(()=>{
 const cell=384,feet=338;
 const image=(id,clip)=>{
  const folder=id==='ember_vault_guard'?'ashenhold':'thornwick_bosses';
  return BOSS_ANIMATION.load('assets/'+folder+'/'+id+'_'+clip+'.webp');
 };
 const clips=(id,width,extra=[],altMoves=[])=>({width,altMoves,...Object.fromEntries(
  ['walk','attack','cast',...extra].map(clip=>[clip,image(id,clip)]))});
 const sheets={
  briar:clips('briar',148,['arrival','effects']),
  rook:clips('rook',113,['arrival','effects']),
  rotheart:clips('rotheart',188,['effects']),
  arena_mutated_alpha:clips('arena_mutated_alpha',167,['effects']),
  warden:clips('warden',148,['effects'],['slam']),
  hexmother:clips('hexmother',147,['effects']),
  king:clips('king',159,['effects'],['slam']),
  hollow_remnant:clips('hollow_remnant',157,['effects'],['slam']),
  bellbound:clips('bellbound',173,['effects']),
  forsaken_pilgrim:clips('forsaken_pilgrim',146,['effects']),
  ironbound:clips('ironbound',181,['effects'],['slam']),
  avarok:clips('avarok',178,['effects'],['slam']),
  ember_vault_guard:clips('ember_vault_guard',128,['effects'],['slam'])
 };
 const windStates=new Set(['wind','arena-wind','pWind','slamWind','chargeWind','ringWind','volleyWind','summonWind','howl']);
 const activeStates=new Set(['slash','charge','lunge','pStrike','ashStrike']);
 const recoverStates=new Set(['rec','recover','pRecover']);
 const spellMoves=new Set(['volley','ring','summon','rootall','fan','knife','spores','howl']);
 const artId=e=>e.mutated?'arena_mutated_alpha':e.type;
 const available=sheet=>{
  if(sheet)BOSS_ANIMATION.start(sheet);
  return sheet?.naturalWidth>0;
 };
 function warm(id){
  const art=sheets[id];
  if(art)for(const sheet of [art.walk,art.attack,art.cast,art.arrival,art.effects])available(sheet);
  return art?.walk;
 }
 function frame(sheet,col,row,x,y,width,anchorY=feet){
  return BOSS_ANIMATION.draw(sheet,{column:col,row,cellWidth:cell,cellHeight:cell,
   anchorX:cell/2,anchorY,scale:width/cell},x,y);
 }
 function draw(e){
  const id=artId(e),art=sheets[id];
  if(!art||e.dead||e.mutating)return false;
  warm(id);
  if(!available(art.walk))return false;
  const dir=heroDir(e.face);
  const released=G.time-(e.bossCastAt??-Infinity)<.16;
  let sheet=art.walk,row=dir,col=e.moving?1+Math.floor(e.anim*9)%3:0;
  if(e.state==='spawn'&&available(art.arrival)){
   const i=Math.min(5,Math.floor(clamp(1-e.t/(e.arenaFoe?1.2:1.4),0,1)*6));
   sheet=art.arrival;row=Math.floor(i/3);col=i%3;
  }else if(released||windStates.has(e.state)||activeStates.has(e.state)||recoverStates.has(e.state)){
   let strike=e.arenaFoe?e.strike:e.pilgrimage?e.move:e.mv;
   if(!e.arenaFoe&&id==='ember_vault_guard')strike=['charge','sweep','volley'][e.mi%3];
   const casting=released||e.state==='howl'||spellMoves.has(strike)||art.altMoves.includes(strike);
   const action=casting?art.cast:art.attack;
   if(available(action)){
    sheet=action;
    if(released||activeStates.has(e.state))col=2;
    else if(recoverStates.has(e.state))col=e.t>(e.recoverTotal??.8)*.65?2:3;
    else col=e.t>(e.windTotal??.8)*.47?0:1;
   }
  }
  shadow(e.x,e.y+2,art.width*.23,9,.45);
  cx.save();
  if(e.flash>0)cx.filter='brightness(1.35)';
  frame(sheet,col,row,e.x,e.y,art.width);
  cx.restore();
  return true;
 }
 function effect(id,row,column,x,y,width,angle=0,grounded=row!==0){
  const effects=sheets[id]?.effects;
  if(!available(effects))return false;
  cx.save();cx.translate(x,y);cx.rotate(angle);
  const drawn=frame(effects,column,row,0,0,width,grounded?feet:row===0?cell/2:feet-105);
  cx.restore();
  return drawn;
 }
 const impacts=[];
 function impact(e,move){
  const id=artId(e);
  if(id==='briar'||!available(sheets[id]?.effects))return false;
  const scene=G.scene,start=G.time,angle=e.ca??e.face,cast=spellMoves.has(move);
  const root=id==='rotheart',wolf=id==='arena_mutated_alpha';
  const sweep=id==='rook'||wolf&&!cast;
  const row=(root||id==='rook')&&cast||wolf&&!cast||!wolf&&(move==='charge'||move==='sweep')?2:1;
  const reach=sweep?24:0,duration=move==='howl'?.56:.36;
  const width=move==='howl'?224:root?152:sweep?77:116;
  const x=e.x+Math.cos(angle)*reach,y=e.y+Math.sin(angle)*reach-(sweep?20:0);
  const prop={y:y+1,draw(){
   const age=G.time-start;
   if(age>=duration)return;
   const effectRow=wolf&&!cast&&age<duration*.58?0:row;
   effect(id,effectRow,Math.min(3,Math.floor(age/duration*4)),x,y,width,sweep?angle:0,!sweep);
  }};
  scene.props.push(prop);impacts.push({scene,prop,expires:start+duration});
  return true;
 }
 const baseUpdate=update;
 update=function(){
  const result=baseUpdate.apply(this,arguments);
  for(let i=impacts.length-1;i>=0;i--){
   const item=impacts[i];
   if(item.scene===G.scene&&G.time<item.expires)continue;
   const index=item.scene.props.indexOf(item.prop);
   if(index>=0)item.scene.props.splice(index,1);
   impacts.splice(i,1);
  }
  return result;
 };
 const baseBoss=updateBoss;
 updateBoss=function(e){
  if(!sheets[e.type])return baseBoss.apply(this,arguments);
  const before=e.state,projectiles=projs.length;
  const result=baseBoss.apply(this,arguments);
  if(windStates.has(before)&&(e.state!==before||projs.length>projectiles)){
   const move=e.pilgrimage?e.move:e.mv;
   if(spellMoves.has(move))e.bossCastAt=G.time;
   impact(e,move);
  }
  return result;
 };
 const baseEnemy=drawEnemy;
 drawEnemy=function(e){
  if(!e.arenaFoe&&draw(e)){
   if(e.type==='rook'&&e.state!=='spawn')label(e.state==='yield'?'Rook (yielded)':e.name,e.x,e.y-84,'#e3c07b',true);
   return;
  }
  return baseEnemy.apply(this,arguments);
 };
 const baseProjectile=drawProj;
 drawProj=function(p){
  const id=p.briar?'briar':p.bossFx;
  if(id&&effect(id,0,Math.floor(G.time*13)%4,p.x,p.y,id==='rook'?32:40,Math.atan2(p.vy,p.vx)))return;
  return baseProjectile.apply(this,arguments);
 };
 return {draw,warm,impact,briarEffect:(...args)=>effect('briar',...args)};
})();

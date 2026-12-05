/* Generated attack effects for regular enemies, attached to existing attacks and collision results. */
const ENEMY_FX=(()=>{
 const cell=192;
 const art=new Map(),active=[];
 const dedicated=new Set([
  'ash_wolf','ash_trail_hunter','reed_darter','tidecoil_guard','crater_scorpion','mirror_scribe',
  'vent_skitter','basalt_mauler','sanctuary_bell_guard','dune_glass_viper','rift_binder'
 ]);
 const wind=/(wind|swell|throw|slam|spikes|howl|cast|snap|bite|bash)$/i;
 const regular=e=>e&&!e.boss&&!e.mutating&&!e.mutated&&ENEMY_REFRESH.has(e.type);
 function theme(sc,type){
  if(type==='ash_wolf_elite')type='ash_wolf';
  if(dedicated.has(type))return type;
  if(sc?.type==='ashen'||sc?.type==='reed')return sc.type;
  if(sc?.type==='astra')return sc.map?.region==='aurel'||sc.map?.n>=41||String(sc.id).startsWith('aurel')?'aurel':'astra';
  if(sc?.type==='wild'||sc?.type==='rescue')return 'thornwood';
  return 'spire';
 }
 function sheet(style){
  if(!art.has(style)){
   const im=new Image();
   im.src='assets/enemy_refresh/fx_'+style+'.webp';
   art.set(style,im);
  }
  return art.get(style);
 }
 function frame(style,row,column,x,y,width,angle=0){
  const im=sheet(style);
  if(!im.naturalWidth)return false;
  cx.save();cx.translate(x,y);cx.rotate(angle);cx.imageSmoothingEnabled=true;
  const sheetRow=dedicated.has(style)?Number(row===3):row;
  cx.drawImage(im,column*cell,sheetRow*cell,cell,cell,-width/2,-width/2,width,width);
  cx.restore();
  return true;
 }
 function effect(style,row,x,y,width,angle,duration=.3){
  const sc=G.scene;
  if(!sc?.props||!sheet(style).naturalWidth)return false;
  const from=G.time,to=from+duration;
  const prop={y:y+3,draw(){
   if(G.time>=to)return;
   const col=clamp(Math.floor(4*(G.time-from)/duration),0,3);
   frame(style,row,col,x,y,width,angle);
  }};
  sc.props.push(prop);active.push({sc,prop,to});
  return true;
 }
 function projectileTheme(p){
  return p.enemyFx??(p.from==='e'&&!p.bossFx&&!p.briar&&ENEMY_REFRESH.has(p.sourceType)?theme(G.scene,p.sourceType):null);
 }
 function projectileImpact(p){
  const style=projectileTheme(p);
  if(!style)return false;
  return effect(style,3,p.x,p.y,p.kind==='arrow'?40:53,Math.atan2(p.vy,p.vx));
 }
 function spellHead(p){
  if(p.ttl>0||p.ttl<-.24||!['ray','pulse','collapse','incense'].includes(p.kind))return false;
  const source=enemies.find(e=>e.id===p.source);
  if(!regular(source))return false;
  const progress=clamp(-p.ttl/.24,0,1);
  const offset=p.length?Math.min(p.length,17+p.length*progress*.76):0;
  const x=p.x+Math.cos(p.a)*offset,y=p.y+Math.sin(p.a)*offset;
  return frame('aurel',1,Math.min(3,Math.floor(progress*4)),x,y,p.length?57:clamp(p.r*1.48,45,114),p.a);
 }
 function targetImpact(e,target){
  if(!regular(e))return;
  ENEMY_REFRESH.release(e);
  effect(theme(G.scene,e.type),3,target.x,target.y-(target===P?17:12),50,e.face||0);
 }
 const spawn=spawnEnemy;
 spawnEnemy=function(){
  const e=spawn.apply(this,arguments);
  if(regular(e))sheet(theme(G.scene,e.type));
  return e;
 };
 const foe=updateEnemy;
 updateEnemy=function(e){
  if(!regular(e)||e.dead)return foe.apply(this,arguments);
  const style=theme(G.scene,e.type),state=e.state,shots=projs,before=shots.length;
  sheet(style);
  const result=foe.apply(this,arguments);
  if(!regular(e)||projs!==shots)return result;
  let launched=false;
  for(let i=before;i<shots.length;i++){
   const p=shots[i];
   if(p.from!=='e'||p.bossFx||p.briar)continue;
   p.enemyFx=style;p.enemyFxStart=G.time;launched=true;
  }
  if(launched)ENEMY_REFRESH.release(e);
  if(state==='swell'&&e.dead)effect(style,3,e.x,e.y-14,100,0,.39);
  if(!launched&&wind.test(state)&&state!==e.state&&!wind.test(e.state)&&!e.dead){
   const angle=e.ca??e.face??0;
   if(e.moveKind==='gravity')effect(style,1,e.x,e.y+8,112,0,.43);
   else if(e.moveKind!=='starlight'){
    effect(style,2,e.x+25*Math.cos(angle),e.y-12+18*Math.sin(angle),Math.max(55,e.r*3.3),angle,.25);
   }
  }
  return result;
 };
 const previousDraw=drawProj;
 drawProj=function(p){
  const row=p.kind==='arrow'?0:['orb','spore','thorn','bolt'].includes(p.kind)?1:-1;
  const style=projectileTheme(p);
  if(style&&row>=0){
   const launch=p.enemyFxStart??=G.time;
   const age=Math.max(0,G.time-launch),col=Math.floor(age*14)%4;
   const width=row===0?43:Math.max(dedicated.has(style)?48:32,p.r*4);
   if(frame(style,row,col,p.x,p.y,width,Math.atan2(p.vy,p.vx)))return;
  }
  return previousDraw.apply(this,arguments);
 };
 const hit=hitTarget;
 hitTarget=function(e,target){
  const hp=target?.hp,result=hit.apply(this,arguments);
  if(target!==P&&target?.hp<hp)targetImpact(e,target);
  return result;
 };
 const hurt=hurtPlayer;
 hurtPlayer=function(damage,source){
  const hp=P?.hp,devHit=DEV_MODE_ACTIVE&&RUN&&!P?.dead&&P?.inv<=0;
  const result=hurt.apply(this,arguments);
  if((P?.hp<hp||devHit)&&Number.isFinite(source?.x))targetImpact(source,P);
  return result;
 };
 const updateGame=update;
 update=function(){
  const result=updateGame.apply(this,arguments);
  for(let i=active.length-1;i>=0;i--){
   const item=active[i];
   if(item.sc===G.scene&&G.time<item.to)continue;
   const at=item.sc.props.indexOf(item.prop);
   if(at>=0)item.sc.props.splice(at,1);
   active.splice(i,1);
  }
  return result;
 };
 return {projectileImpact,spellHead};
})();

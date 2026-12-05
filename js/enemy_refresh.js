/* Regular enemy art. Bosses, transformations and existing death effects stay in their own renderers. */
const ENEMY_REFRESH=(()=>{
 const size=256,feet=224;
 const poses=new Map(),images=new Map();
 const wind=/(wind|windup|aim|warn|prepare)$/i;
 const strike=/(strike|swing)$|^(dive|charge|lunge|throw|slash|swell|slam|spikes|howl|cast|snap|bite|bash)/i;
 const extended=new Set([
  'ash_wolf','ash_trail_hunter','reed_darter','tidecoil_guard','crater_scorpion','mirror_scribe',
  'vent_skitter','basalt_mauler','sanctuary_bell_guard','dune_glass_viper','rift_binder'
 ]);
 const directionRows=[0,1,1,2];
 const walkFrames=[0,1,0,2];
 function add(id,{width,fallback=null,floating=false,skip=null,art=id}){
  poses.set(id,{width,fallback,floating,skip,art});
 }
 function load(art){
  if(!images.has(art)){
   const image=new Image();
   image.src='assets/enemy_refresh/'+art+'_motion.webp?v=20261205packed';
   images.set(art,image);
  }
  return images.get(art);
 }
 const spawn=spawnEnemy;
 spawnEnemy=function(type){
  const e=spawn.apply(this,arguments),spec=poses.get(type);
  if(spec&&e&&!e.boss)load(spec.art);
  return e;
 };
 function release(e){
  if(e&&!e.dead&&!e.boss&&poses.has(e.type))e.refreshStrikeUntil=G.time+.25;
 }
 const advance=updateEnemy;
 updateEnemy=function(e){
  if(e.boss||!poses.has(e.type)||e.dead)return advance.apply(this,arguments);
  const prior=e.state,x=e.x,y=e.y;
  const result=advance.apply(this,arguments);
  if(e.moving)e.refreshWalk=(e.refreshWalk??0)+Math.min(48,Math.hypot(e.x-x,e.y-y));
  if(wind.test(prior)&&!wind.test(e.state))release(e);
  return result;
 };
 const draw=drawEnemy;
 drawEnemy=function(e){
  const spec=poses.get(e.type);
  if(!spec||e.boss||e.dead||e.mutated||e.mutating||spec.skip?.(e))return draw.apply(this,arguments);
  const motion=load(spec.art);
  if(!motion.naturalWidth){
   if(spec.fallback)return draw({...e,type:spec.fallback});
   return draw.apply(this,arguments);
  }
  const facing=Number.isFinite(e.face)?e.face:Math.PI/2,dir=heroDir(facing);
  const angle=directionRows[dir];
  const winding=wind.test(e.state),attacking=!winding&&(strike.test(e.state)||(e.refreshStrikeUntil??0)>G.time);
  const phase=Math.floor((e.refreshWalk??0)/clamp(e.r*.7,8,15));
  const walking=!spec.floating&&e.moving&&!winding&&!attacking;
  const hasExtendedMotion=extended.has(spec.art);
  let col=0;
  if(attacking)col=4;
  else if(winding&&(hasExtendedMotion||angle===0))col=3;
  else if(walking)col=hasExtendedMotion?walkFrames[phase%walkFrames.length]:phase%2;
  const width=spec.width*(e.elite?1.11:1)*(e.enemyRefreshScale??1);
  const anticipation=winding?clamp(1-e.t/(e.windTotal||.55),0,1):0;
  const lean=attacking?3:-3*anticipation;
  const x=e.x+Math.cos(facing)*lean,y=e.y+Math.sin(facing)*lean;
  const bob=spec.floating?-5+2*Math.sin(e.anim*7):0;
  const swell=e.state==='swell'?1.14+Math.sin(e.anim*18)*.025:1;
  const height=width*swell;
  const spawnFade=e.state==='spawn'?clamp(1-e.t/(e.windTotal||.8),0,1):1;
  cx.save();
  cx.globalAlpha*=spawnFade*(e.state==='fade'?.45:1);
  if(e.elite)glow(x,y-e.r,e.r*2.8,'#ffcf40',.23);
  if(!spec.floating)shadow(x,y+1,e.r,e.r*.35,.43);
  cx.translate(x,y+bob);
  if(dir===2)cx.scale(-1,1);
  if(e.flash>0)cx.filter='brightness(1.45)';
  cx.imageSmoothingEnabled=true;
  cx.drawImage(motion,col*size,angle*size,size,size,-width*swell/2,-height*feet/size,width*swell,height);
  cx.restore();
  if(e.elite&&e.nameplate&&e.name)label(e.name,e.x,e.y-height*.8-12,'#efc797',true);
  if(e.hp<e.maxHp&&e.state!=='spawn'){
   const span=Math.round(e.r*2.2/2)*2,left=Math.round(e.x/2)*2-span/2;
   cx.fillStyle='rgba(0,0,0,0.7)';cx.fillRect(left,e.y+6,span,4);
   cx.fillStyle=e.elite?'#ffcf40':'#d84a4a';cx.fillRect(left,e.y+6,span*clamp(e.hp/e.maxHp,0,1),4);
  }
  if(e.burn>0&&Math.random()<.3)part(e.x+rnd(-e.r,e.r),e.y-rnd(0,e.r*2),{vy:-50,col:'#ff8a3a',size:3,life:.35});
 };
 return {add,release,has:id=>poses.has(id)};
})();

/* Starfall Frontier and Empyrean regular-enemy art and projectile reactions. */
const LATE_ENEMY_REFRESH=(()=>{
 const bestiary={
  star_scavenger:{width:67},lens_guardian:{width:70,floating:true},astral_sentry:{width:75},void_hound:{width:69},
  gate_zealot:{width:74},clockwork_knight:{width:80},archive_phantom:{width:69,floating:true},rift_beast:{width:92},
  meteor_mite:{width:60,fallback:'void_hound'},prism_golem:{width:91,fallback:'lens_guardian'},
  crater_scorpion:{width:95,fallback:'void_hound'},mirror_scribe:{width:80,fallback:'archive_phantom',floating:true},
  dune_glass_viper:{width:91,fallback:'void_hound'},rift_binder:{width:78,fallback:'archive_phantom',floating:true},
  gravity_wisp:{width:67,fallback:'archive_phantom',floating:true},
  constellation_spirit:{width:74,fallback:'archive_phantom',floating:true},
  echo_thief:{width:73,fallback:'astral_sentry'},crystal_matron:{width:105,fallback:'astral_sentry'},
  orvane_rift_touched:{width:98,fallback:'gate_zealot'},
  choir_scout:{width:70},judicator:{width:80},seraph_scribe:{width:73},winged_lancer:{width:77},
  bell_angel:{width:74},archon_captain:{width:90},dawn_sentry:{width:77},
  gilded_hound:{width:68,fallback:'winged_lancer'},censer_bearer:{width:72,fallback:'seraph_scribe'},
  feather_swarm:{width:67,fallback:'bell_angel',floating:true},halo_sentinel:{width:88,fallback:'dawn_sentry'},
  penitent:{width:74,fallback:'judicator'},mirror_herald:{width:81,fallback:'dawn_sentry'}
 };
 for(const [id,spec] of Object.entries(bestiary))ENEMY_REFRESH.add(id,spec);
 function ray(from,angle,length,radius=0){
  return RavenCombatGeometry.rayDistance(G.scene,from.x,from.y,angle,length,radius);
 }
 function visible(from,to){
  const x=to.x-from.x,y=to.y-from.y,length=Math.hypot(x,y);
  return ray(from,Math.atan2(y,x),length)>=length;
 }
 function reflect(e,dt,spread,col){
  if((e.reflectAt??0)>G.time)return;
  const y=e.y-e.r*.6;
  for(const p of projs){
   if(p.from!=='p'||p.life<=0||p.hit?.has(e.id))continue;
   const nextX=p.x+p.vx*dt,nextY=p.y+p.vy*dt;
   if(Math.hypot(nextX-e.x,nextY-y)>=p.r+e.r||pointInWalls(nextX,nextY))continue;
   const angle=Math.atan2(-p.vy,-p.vx),speed=clamp(Math.hypot(p.vx,p.vy)*.8,165,335);
   const reflected={x:p.x,y:p.y,r:6,dmg:e.dmg*.69,from:'e',life:1.75,kind:'orb',col,sourceType:e.type};
   for(const [i,offset] of spread.entries()){
    const a=angle+offset,shot={...reflected,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed};
    if(i===0)Object.assign(p,shot);
    else projs.push(shot);
   }
   e.reflectAt=G.time+.69;
   burst(p.x,p.y,col,9,107,3,.35);sfx('orb');return;
  }
 }
 return {ray,visible,reflect};
})();

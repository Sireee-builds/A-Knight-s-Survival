/* Spire, Thornwood, Kindling Road and the Pilgrim Road bestiary. */
(()=>{
 Object.assign(EDEF,{
  ossuary_archer:{name:'Ossuary Archer',hp:27,spd:82,r:12,dmg:9,gold:4},
  underroad_watcher:{name:'Underroad Watcher',hp:86,spd:48,r:22,dmg:15,gold:7}
 });
 const add=ENEMY_REFRESH.add;
 for(const [id,width] of Object.entries({
  ghoul:57,archer:62,brute:92,hexer:64,shieldbearer:70,bloater:74,
  wolf:62,alpha:83,crawler:61,cutthroat:62,bowman:62,hbandit:75,teo:71,
  root:75,treant:99,drowned:67
 }))add(id,{width});
 for(const [id,width] of Object.entries({wisp:31,shade:64,boglight:42}))add(id,{width,floating:true});
 add('gargoyle',{width:73,floating:true,skip:e=>e.state==='statue'||e.state==='wake'});
 add('mire',{width:68,skip:e=>e.sub});
 add('echo_shade',{width:66,floating:true,fallback:'shade'});
 add('ossuary_archer',{width:66,fallback:'archer'});
 add('underroad_watcher',{width:88,fallback:'brute'});
})();

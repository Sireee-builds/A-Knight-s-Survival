/* Ashenhold's regular enemies and their larger elite variants. */
(()=>{
 const sprites={
  ash_wolf:{width:80},
  cinder_beetle:{width:83},
  soot_bandit:{width:98},
  rock_crawler:{width:92},
  forge_revenant:{width:113},
  ash_raider:{width:110},
  ash_trail_hunter:{width:93,fallback:'soot_bandit'},
  vent_skitter:{width:80,fallback:'cinder_beetle'},
  basalt_mauler:{width:104,fallback:'rock_crawler'},
  magma_husk:{width:112},
  scribe_spirit:{width:101,floating:true},
  fire_drake:{width:111},
  kiln_moth:{width:81,fallback:'cinder_beetle',floating:true},
  glassblade_duelist:{width:103,fallback:'soot_bandit'},
  bellows_golem:{width:108,fallback:'magma_husk'},
  obsidian_sentinel:{width:106,fallback:'forge_revenant'},
  pyre_cultist:{width:104,fallback:'scribe_spirit'},
  captain_scorra:{width:115,fallback:'ash_raider'},
  ash_wolf_elite:{art:'ash_wolf',width:92,fallback:'ash_wolf'},
  cinder_beetle_elite:{art:'cinder_beetle',width:95,fallback:'cinder_beetle'},
  magma_husk_elite:{art:'magma_husk',width:128,fallback:'magma_husk'}
 };
 for(const [id,spec] of Object.entries(sprites))ENEMY_REFRESH.add(id,spec);
})();

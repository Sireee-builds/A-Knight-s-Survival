/* Directional art for Reedhaven's regular enemies and two field elites. */
(()=>{
 const add=ENEMY_REFRESH.add;
 add('river_lurker',{width:94});
 add('reed_stalker',{width:100});
 add('drowned_guard',{width:100});
 add('eel_swarm',{width:74});
 add('shell_sentry',{width:94});
 add('marsh_brigand',{width:97});
 add('moon_wraith',{width:98,floating:true});
 add('royal_revenant',{width:100});
 add('flood_beast',{width:100});
 add('bog_toad',{width:76,fallback:'river_lurker'});
 add('silt_crab',{width:85,fallback:'shell_sentry'});
 add('reed_effigy',{width:93,fallback:'reed_stalker'});
 add('leech_cluster',{width:70,fallback:'eel_swarm'});
 add('pearl_thief',{width:92,fallback:'marsh_brigand'});
 add('reed_darter',{width:91,fallback:'marsh_brigand'});
 add('tidecoil_guard',{width:104,fallback:'shell_sentry'});
 add('sanctuary_bell_guard',{width:100,fallback:'drowned_guard'});
 add('causeway_warden',{width:100,fallback:'drowned_guard'});
 add('drowned_prince',{width:100,fallback:'royal_revenant'});
})();

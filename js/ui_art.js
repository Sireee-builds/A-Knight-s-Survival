/* UI sheets are repacked from full generated originals, not enlarged 32px game sprites. */
(()=>{const specs={victory_crest:[192,1,1],ui_blessings:[96,5,3],ui_abilities:[96,4,1],ui_spin:[96,1,1],ui_gear_icons:[96,5,2],ui_stat_icons:[96,4,1],ui_relics:[96,7,2],ui_relic_fang:[96,1,1],ui_items:[96,3,3],ui_tw_items:[96,6,1],ui_draught:[96,1,1],ui_trophy_icons:[96,8,3],ui_trophy_shield:[96,2,1],forge_tier_pips:[64,3,1],level50_trophy:[96,1,1]};
 for(const[name,[cell,cols,rows]]of Object.entries(specs))UPDATE_ART.register(name,[cell,cell],[cols,rows],'assets/ui/'+name+'.png');
})();

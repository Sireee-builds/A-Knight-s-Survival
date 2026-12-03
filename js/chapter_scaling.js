/* Foes grow stronger chapter by chapter. Each region outside the Spire belongs to a chapter with a recommended level:
     Chapter 2  the Thornwood (the old wood)                       level 5
     Chapter 3  the Kindling Road                                  level 12
     Chapter 4  the deep Thornwood: Mistfen, Watchtower, Stag Ridge, Moonwell   level 17
   Below the recommended level a region's foes keep that chapter's strength, so a knight who comes too early meets foes
   that hit hard and take a long time to fall. Above it they grow with your level at the same rate as the Spire's foes
   (levelFoeScale in game.js), so an old chapter stays a fair fight instead of becoming a walk. The Spire (Chapters 1 and 5) keeps its own act-based
   scaling (diff() in game.js). Stronger foes give more XP, since XP follows a foe's health (equipment.js), and each
   chapter's foes give extra XP on top (XPM), so finishing a chapter's story brings you close to the next one's level.
   Loaded after every story file, so it scales foes from all of them. */
const CHAPTER_SCALING=(()=>{
 const REC={2:5,3:12,4:17,...Object.fromEntries([...PILGRIMAGE_MAPS,...ASHEN_MAPS.story,...REED_MAPS.story,ASTRA_MAPS.meteor,...ASTRA_CHAPTER_MAPS.story,AUREL_MAPS.stair,...AUREL_CHAPTER_MAPS.story].map(m=>[m.n,m.level]))};
 // XP bonus for foes on a chapter's ground: the level curve is steep, so without it the story alone left a knight
 // about 3 levels short of Chapter 3 and 6 short of Chapter 4
 const XPM={2:2,3:3,4:3,...Object.fromEntries([...PILGRIMAGE_MAPS,...ASHEN_MAPS.story,...REED_MAPS.story,ASTRA_MAPS.meteor,...ASTRA_CHAPTER_MAPS.story,AUREL_MAPS.stair,...AUREL_CHAPTER_MAPS.story].map(m=>[m.n,3]))};
 // a chapter's strength at its recommended level R: x2.2 health and x1.5 damage at level 12, x2.8 and x1.7 at level 17
 const tier=R=>({hp:1+(R-1)*0.11,dmg:1+(R-1)*0.045});
 const OVER={hp:0.012,dmg:0.008};   // the old growth above the recommended level, kept for working out XP
 // which chapter's ground the knight is fighting on
 function chapterHere(x,y){if(!RUN)return 0;
  if(RUN.pilgrimage)return RUN.pilgrimage;
  if(RUN.ashen||RUN.reed||RUN.astra)return G.scene?.map?.n??0;
  if(RUN.rescueChild)return 3;
  if(RUN.wild){if(x>=2150||(x>=1420&&y>=1900))return 4;return 2}   // the deep wood lies past the two east gates (thornwood_seed.js)
  return 0}
 function scale(e){const ch=chapterHere(e.x,e.y);if(!ch||e.scaled)return;e.scaled=ch;
  const level=SAVE.level||1,R=REC[ch],t=tier(R),over=Math.max(0,Math.min(level,50)-R);
  // undo the level growth spawnEnemy already gave (diff() in game.js), then apply the chapter's own strength
  const lv=Math.min(level,100),grow=k=>Math.max(1,levelFoeScale(k,lv)/levelFoeScale(k,R));
  const hp=t.hp*grow('hp')/levelFoeScale('hp',level),dmg=t.dmg*grow('dmg')/levelFoeScale('dmg',level);
  e.hp*=hp;e.maxHp*=hp;e.dmg*=dmg;e.xpMult=XPM[ch]||1;
  e.xpRatio=(1+over*OVER.hp)/grow('hp')}   // XP as before: the chapter's strength, not your level's
 const se=spawnEnemy;spawnEnemy=function(){const e=se.apply(this,arguments);if(e)scale(e);return e};
 // a warning when you walk into a chapter's ground too weak for it
 let warned={};
 const upd=update;update=function(dt){const r=upd.apply(this,arguments);
  if(!G.started||!RUN||!P||G.modal){if(!RUN)warned={};return r}
  const ch=chapterHere(P.x,P.y),R=REC[ch];
  if(R&&!warned[ch]&&(SAVE.level||1)<R){warned[ch]=true;setTimeout(()=>{if(RUN)banner(`Recommended level ${R}`,`You are level ${SAVE.level||1}. The foes here will be hard to beat.`,3.2)},1800)}
  return r};
 return{REC,XPM,chapterHere,recommended:n=>REC[n]||null,tier};
})();

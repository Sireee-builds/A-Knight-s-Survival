/* Foes grow stronger chapter by chapter. Each region outside the Spire belongs to a chapter with a recommended level:
     Chapter 2  the Thornwood (the old wood)                       level 5
     Chapter 3  the Kindling Road                                  level 12
     Chapter 4  the deep Thornwood: Mistfen, Watchtower, Stag Ridge, Moonwell   level 17
   A region's foes have that chapter's strength whatever your level, so a knight who comes too early meets foes that hit
   hard and take a long time to fall. Above the recommended level they still grow a little with you (much more slowly
   than you do), so a strong knight clears an old chapter quickly. The Spire (Chapters 1 and 5) keeps its own act-based
   scaling (diff() in game.js). Stronger foes give more XP, since XP follows a foe's health (equipment.js), and each
   chapter's foes give extra XP on top (XPM), so finishing a chapter's story brings you close to the next one's level.
   Loaded after every story file, so it scales foes from all of them. */
const CHAPTER_SCALING=(()=>{
 const REC={2:5,3:12,4:17};
 // XP bonus for foes on a chapter's ground: the level curve is steep, so without it the story alone left a knight
 // about 3 levels short of Chapter 3 and 6 short of Chapter 4
 const XPM={2:2,3:3,4:3};
 // a chapter's strength at its recommended level R: x2.2 health and x1.5 damage at level 12, x2.8 and x1.7 at level 17
 const tier=R=>({hp:1+(R-1)*0.11,dmg:1+(R-1)*0.045});
 const OVER={hp:0.012,dmg:0.008};   // per level above the recommended one
 // which chapter's ground the knight is fighting on
 function chapterHere(x,y){if(!RUN)return 0;
  if(RUN.rescueChild)return 3;
  if(RUN.wild){if(x>=2150||(x>=1420&&y>=1900))return 4;return 2}   // the deep wood lies past the two east gates (thornwood_seed.js)
  return 0}
 function scale(e){const ch=chapterHere(e.x,e.y);if(!ch||e.scaled)return;e.scaled=ch;
  const l=Math.max(0,(SAVE.level||1)-1),R=REC[ch],t=tier(R),over=Math.max(0,(SAVE.level||1)-R);
  // undo the level growth spawnEnemy already gave (diff() in game.js), then apply the chapter's own strength
  const hp=t.hp*(1+over*OVER.hp)/(1+l*LEVEL_FOE.hp),dmg=t.dmg*(1+over*OVER.dmg)/(1+l*LEVEL_FOE.dmg);
  e.hp*=hp;e.maxHp*=hp;e.dmg*=dmg;e.xpMult=XPM[ch]||1}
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

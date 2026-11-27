/* A physical stone floor decal replaces the old decorative circle strokes. */
const DUNGEON_ART=(()=>{
 UPDATE_ART.register('dungeon_floor_inlay',[384,256],[3,1],'assets/dungeon/dungeon_floor_inlay.png');
 UPDATE_ART.register('coin_spin',[64,64],[6,1],'assets/dungeon/coin_spin.png');
 UPDATE_ART.register('shard_shimmer',[64,64],[6,1],'assets/dungeon/shard_shimmer.png');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function coin(p){if(!UPDATE_ART.has('coin_spin'))return false;p.coinPhase??=((p.x*.037+p.y*.019)%1)*6;const t=reduced.matches?0:G.time,frame=reduced.matches?0:Math.floor(t*6+p.coinPhase)%6,bob=reduced.matches?0:Math.sin(t*3+p.coinPhase)*.8;shadow(p.x,p.y+3,6,2,.24);return UPDATE_ART.draw('coin_spin',frame,0,p.x,p.y-5+bob,16,cx,false,true)}
 function drawInlay(g,w,h,a,isRoom){if(!UPDATE_ART.has('dungeon_floor_inlay'))return;const frame=[1,0,2][Math.max(0,Math.min(2,ACTS.indexOf(a)-1))];g.save();g.globalAlpha=.9;UPDATE_ART.draw('dungeon_floor_inlay',frame,0,w/2,h/2,isRoom?300:220,g,false,true);g.restore()}
 addEventListener('updateartload',e=>{const sc=G.scene;if(e.detail==='dungeon_floor_inlay'&&sc&&['room','siege'].includes(sc.type))sc.bg=renderDungeonBg(sc.w,sc.h,sc.act,sc.type==='room')});
 function cinders(h){if(!UPDATE_ART.has('cinders'))return false;const frame=h.life<.45?5:reduced.matches?2:1+Math.floor(G.time*8+h.x*.03+h.y*.01)%4;cx.save();cx.globalAlpha=Math.min(1,h.life/.45)*.92;const ok=UPDATE_ART.draw('cinders',frame,0,h.x,h.y+5,h.r*2.2);cx.restore();return ok}
 function shard(p){if(!UPDATE_ART.has('shard_shimmer'))return false;p.shardPhase??=((p.x*.023+p.y*.017)%1)*6;const t=reduced.matches?0:G.time,frame=reduced.matches?0:Math.floor(t*5+p.shardPhase)%6,bob=reduced.matches?0:Math.sin(t*2.7+p.shardPhase)*.6;shadow(p.x,p.y+3,6,2,.2);return UPDATE_ART.draw('shard_shimmer',frame,0,p.x,p.y-6+bob,21,cx,false,true)}
 return{drawInlay,coin,cinders,shard};
})();

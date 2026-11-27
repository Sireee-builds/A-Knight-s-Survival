/* One complete celebration at the player's feet; level/XP/reward logic lives in Equipment. */
const LEVELUP_FX=(()=>{
 UPDATE_ART.register('levelup_v2',[128,160],[4,2],'assets/features/levelup_v2.png');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),times=[0,.08,.18,.32,.5,.72,.9,1.08];let record=null;
 function play(){if(!P||!G.scene)return;record={scene:G.scene,player:P,start:G.time,duration:reduced.matches ? .45 : 1.3}}
 function current(){if(!record)return null;const t=G.time-record.start;if(record.scene!==G.scene||record.player!==P||P.dead||t>=record.duration){record=null;return null}
  let frame=0;if(!reduced.matches)while(frame<7&&t>=times[frame+1])frame++;
  return{t,frame,duration:record.duration,x:P.x,y:P.y+4};
 }
 const player=drawPlayer;drawPlayer=function(){const r=player.apply(this,arguments),v=current();if(v){cx.save();cx.globalAlpha*=Math.min(1,(v.duration-v.t)/.2);try{UPDATE_ART.draw('levelup_v2',v.frame%4,Math.floor(v.frame/4),v.x,v.y,92)}finally{cx.restore()}}return r};
 const tick=update;update=function(dt){const r=tick.apply(this,arguments);current();return r};
 return{play,get active(){return current()}};
})();

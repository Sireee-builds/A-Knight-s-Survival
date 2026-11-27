/* Presentation/layout fixes kept separate from the concurrently edited story module. */
const SEED_ART_LAYOUT=(()=>{
 UPDATE_ART.sizes.sos_mist_wall=[192,128,4,4];
 const image=UPDATE_ART.draw;UPDATE_ART.draw=function(name,col,row,x,y,width,...rest){if(name==='sos_mist_wall'){if(row===0){const f=Math.floor(G.time*6)%12;col=f%4;row=Math.floor(f/4)}else row=3;width=250;const g=rest[0]||cx;g.save();g.globalAlpha*=.68;try{return image.call(this,name,col,row,x,y,width,...rest)}finally{g.restore()}}return image.call(this,name,col,row,x,y,width,...rest)};
 const wells=new WeakMap(),shift=72.5;
 function align(sc){const m=wells.get(sc);if(!m)return;const wall=sc.walls.find(w=>w.x===m.x-56&&w.w===112&&w.h===40&&w.y===m.base-34);if(wall)wall.y+=shift;
  if(G.scene===sc&&P&&P.x>m.x-70&&P.x<m.x+70&&P.y>m.base-34+shift-14&&P.y<m.base+6+shift+14)P.y=m.base+6+shift+15;
  if(G.scene===sc){const drops=RELICS.snapshotDrops();let changed=false;for(const d of drops)if(d.id==='tear'&&d.x===m.x&&d.y===m.base+50){d.y+=shift;if(Number.isFinite(d.sy))d.sy+=shift;changed=true}if(changed)RELICS.restoreDrops(drops)}
 }
 TW.EXT.build.push(sc=>{const it=sc.inter.find(i=>i.name==='The Moonwell');if(!it)return sc;const base=it.y-40,prop=sc.props.filter(p=>p.y===base).at(-1);if(!prop)return sc;
  const draw=prop.draw;prop.y+=shift;prop.draw=function(){cx.save();cx.translate(0,shift);try{return draw.apply(this,arguments)}finally{cx.restore()}};it.y+=shift;wells.set(sc,{x:it.x,base});align(sc);return sc});
 const tick=update;let lastScene=null,lastWalls=null;update=function(dt){const r=tick.apply(this,arguments),sc=G.scene;if(sc!==lastScene||sc?.walls!==lastWalls){align(sc);lastScene=sc;lastWalls=sc?.walls}return r};
 const drop=RELICS.drop;RELICS.drop=function(id,x,y){const m=wells.get(G.scene);if(id==='tear'&&m&&x===m.x&&y===m.base+50)y+=shift;return drop.call(this,id,x,y)};
 return{shift,get center(){const m=wells.get(G.scene);return m?{x:m.x,y:m.base+20}:null}};
})();

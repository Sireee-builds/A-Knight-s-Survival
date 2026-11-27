/* Visual-only death poses. The existing kill and poison logic still applies immediately. */
const ENEMY_DEATHS=(()=>{
 UPDATE_ART.register('bloater_death',[96,96],[6,4],'assets/enemy_deaths/bloater_death.png');
 const extra={drowned:{cell:[96,112],scale:1,duration:1},mire:{cell:[80,80],scale:1.1,duration:1},hunter:{cell:[224,192],scale:1.25,duration:1.45},rotheart:{cell:[192,176],scale:1.25,duration:1.45}};
 for(const[name,spec]of Object.entries(extra))UPDATE_ART.register(name+'_death',spec.cell,[6,4],'assets/enemy_deaths/'+name+'_death.png');
 UPDATE_ART.register('sos_rotheart_spore',[40,40],[4,1],'assets/seed_of_sorrow/rotheart_spore.png');
 const records=[],times=[0,.09,.24,.55,.68,.82],duration=1;
 const frame=t=>{let f=0;while(f<5&&t>=times[f+1])f++;return f};
 const supported=type=>type==='bloater'||type==='boglight'||!!extra[type];
 function pose(v,t){return v.type==='bloater'?frame(t):Math.min(v.frames-1,Math.floor(t/v.duration*v.frames))}
 const kill=killEnemy;killEnemy=function(e,silent){const play=e&&supported(e.type)&&!e.dead&&(!silent||(e.type==='bloater'&&e.popped)),offset=e?.type==='bloater'&&e.popped ? .55 : 0,sc=G.scene;const r=kill.apply(this,arguments);
  if(play&&e.dead&&sc){const spec=extra[e.type],bog=e.type==='boglight',v={type:e.type,scene:sc,x:e.x,y:e.y,row:bog?4:heroDir(e.face),at:G.time,offset,duration:spec?.duration||(bog ? .55 : duration),frames:bog?4:6,name:bog?'sos_boglight':e.type+'_death',width:spec?spec.cell[0]*spec.scale:bog?44.16:57.6};
   v.prop={y:e.y,draw:()=>{const t=G.time-v.at+v.offset;if(t>=0&&t<v.duration){cx.save();if(e.type!=='bloater'&&t>v.duration-.2)cx.globalAlpha*=Math.max(0,(v.duration-t)/.2);try{UPDATE_ART.draw(v.name,pose(v,t),v.row,v.x,v.y,v.width)}finally{cx.restore()}}}};records.push(v);sc.props.push(v.prop)}return r};
 const enemy=drawEnemy;drawEnemy=function(e){if(supported(e.type)&&e.dead)return;return enemy.apply(this,arguments)};
 const projectile=drawProj;drawProj=function(p){if(p.kind==='spore'&&UPDATE_ART.has('sos_rotheart_spore')){UPDATE_ART.draw('sos_rotheart_spore',Math.floor(G.time*10)%4,0,p.x,p.y,24,cx,false,true);return}return projectile.apply(this,arguments)};
 const tick=update;update=function(dt){const r=tick.apply(this,arguments);for(let i=records.length-1;i>=0;i--){const v=records[i];if(v.scene!==G.scene||G.time-v.at+v.offset>=v.duration){v.scene.props=v.scene.props.filter(p=>p!==v.prop);records.splice(i,1)}}return r};
 return{frame,get active(){return records.map(v=>({type:v.type,x:v.x,y:v.y,row:v.row,frame:pose(v,G.time-v.at+v.offset)}))}};
})();

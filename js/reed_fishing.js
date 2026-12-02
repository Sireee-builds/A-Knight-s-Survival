/* Four anglers share the southern dock. Score and reel behavior build on Willow Landing. */
const REED_FISHING=(()=>{
 const A=REEDHAVEN,{CELL,point}=REED_MAPS,{draw,icon,cell}=REED_ART;
 const names=['Reed Minnow','Marsh Perch','Teal Snapper','Mangrove Eel','Silver Mullet',
  'Pearl Bream','Moonveil Koi','Tidefin Tuna','Abyssal Angler','Golden Leviathan Fry'];
 const fish=names.map((name,i)=>({id:'reed_fish_'+i,name,index:i,tier:i===9?4:i>=6?3:i>=4?2:i>=2?1:0}));
 const opponents=['North Bank Angler','Marsh Angler','Ferry Angler'];
 const cupNames=['Beginner','River','Silverfin','Golden Tide','Grand Angler'];
 const score=[10,25,50,100,250],qualify=[0,250,400,600,800];
 const lane=point([16.1,26.05]);
 const rivals=[point([14.25,26.05]),point([17.35,26.05]),point([18.49,26.05])];
 const fishingRod=()=>({...FISHING.RODS[1],window:1.5,zone:.38});
 function chooseFish(){
  let chance=Math.random()*100,tier=0;
  for(const weight of [25,28,28,15,4]){chance-=weight;if(chance<0)break;tier++}
  const eligible=fish.filter(f=>f.tier===tier);
  return eligible[Math.floor(Math.random()*eligible.length)]??fish[0];
 }
 function catchFish(f,perfect,sc){
  if(G.scene!==sc)return;
  const d=A.D(),items=d.fish??={};
  items[f.index]=(items[f.index]??0)+1;d.fishCount=(d.fishCount??0)+1;
  const earned=Math.round(score[f.tier]*(perfect?1.2:1)),round=sc.enc.tournament;
  if(round){
   round.score[0]+=earned;if(perfect)round.perfect++;
   ftext(P.x,P.y-65,'+'+earned+(perfect?' · Perfect catch':''),'#f1d38e',15);
  }else ftext(P.x,P.y-65,f.name+(perfect?' · Perfect catch':''),'#a8e5d4',16);
  if(f.index===6&&VILLAGE_LIFE.isNight())d.nightKoi=true;
  if(f.tier>=2)d.pearls=(d.pearls??0)+(f.tier>=4?3:1);
  save();
 }
 function drawTournamentRod(x,y,angle){
  const hand=[15,109],tip=[115,9],length=50;
  const dx=tip[0]-hand[0],dy=tip[1]-hand[1],scale=length/Math.hypot(dx,dy);
  cx.save();cx.translate(x,y);cx.rotate(angle-Math.atan2(dy,dx));cx.imageSmoothingEnabled=false;
  // The cast has its own bobber, so keep the rod and ribbon from the display sprite.
  cx.beginPath();cx.rect(-hand[0]*scale,-hand[1]*scale,108*scale,128*scale);
  cx.rect((108-hand[0])*scale,-hand[1]*scale,20*scale,16*scale);cx.clip();
  const shown=cell('mg_tourney_rod',0,cx,-hand[0]*scale,-hand[1]*scale,128*scale,128*scale);
  cx.restore();
  if(shown)return {x:x+Math.cos(angle)*length,y:y+Math.sin(angle)*length};
 }
 function freeCast(sc){
  if(sc!==G.scene||FISHING.state)return;
  if(!sc.enc.tournament&&sc.id!=='hub')return;
  const at=sc.enc.tournament?lane:point([16,25.17]),bob=[at.x+33,(sc.enc.tournament?27.16:27.06)*CELL];
  FISHING.regionalCast({...at,id:'reed',name:'Reedhaven fishing dock',bob,spread:12},{
   scene:sc,rod:fishingRod(),choose:chooseFish,onCatch:(f,perfect)=>catchFish(f,perfect,sc),
   drawRod:sc.enc.tournament?drawTournamentRod:null
  });
 }
 function start(rank){
  if(!A.complete(24)||G.fadeDir)return;
  transition(()=>{
   const sc=REED_TOWN.build('hub');
   sc.enc.tournament={rank,left:180,score:[0,0,0,0],next:[9,12,15],perfect:0};
   A.present(sc,[16.1,25.66]);save();
   banner(cupNames[rank-1]+' Cup','Wait for a bite, then hold to reel.',2.8);
  });
 }
 function menu(){
  const d=A.D(),max=Math.min(5,(d.tourneyRank??0)+1);
  A.dialogue('marla','Fisherman’s Tournament',A.complete(24)?
   'Three minutes. Rare fish earn more points, and a perfect catch adds 20%. Olan and I will lend you a rod.':
   'The tournament opens once Olan and the ferry are back.',cupNames.map((name,i)=>({
    label:name+' Cup',cost:i===0?'First place':'First place · '+qualify[i]+' pts'+(i===4?' · 5 perfect':''),
    disabled:!A.complete(24)||i>=max,fn:()=>start(i+1)
   })));
  A.displayArt(cupNames.map((name,index)=>({sheet:'mg_tourney_cups',index,name:name+' Cup',
   detail:(d.tourneyRank??0)>index?'Won':A.complete(24)&&index<max?'Available':'Locked'})));
 }
 function finish(sc,quit=false){
  const round=sc.enc.tournament;if(!round)return;
  delete sc.enc.tournament;FISHING.stopRegional();
  const d=A.D(),won=!quit&&round.score[0]>Math.max(...round.score.slice(1))&&round.score[0]>=qualify[round.rank-1]&&
   (round.rank<5||round.perfect>=5);
  const best=d.tourneyBest??={};best[round.rank]=Math.max(best[round.rank]??0,round.score[0]);
  if(won&&round.rank>(d.tourneyRank??0)){
   d.tourneyRank=round.rank;SAVE.gold+=round.rank*110;d.pearls=(d.pearls??0)+round.rank*2;
   if(round.rank===5)d.goldenAngler=true;
   EQUIPMENT.gainXp(round.rank*180);
  }
  save();sfx(won?'win':'blip');
  A.dialogue('marla',quit?'Tournament ended':won?'Cup won':'Round complete',
   'Your score: '+round.score[0]+' points. Perfect catches: '+round.perfect+'.'+(won?' The '+cupNames[round.rank-1]+' Cup is yours.':''),[
    {label:'See the cups',fn:menu}
   ]);
 }
 function tick(sc,dt){
  const round=sc.enc.tournament;
  if(!round)return;
  if(Math.hypot(P.x-lane.x,P.y-lane.y)>310){finish(sc,true);return}
  round.left=Math.max(0,round.left-dt);
  for(let i=0;i<3;i++){
   round.next[i]-=dt;
   if(round.next[i]<=0){
    const skill=[.88,1,1.13][i]*(.72+round.rank*.09),roll=Math.random()*skill;
    round.score[i+1]+=score[roll>.96?3:roll>.72?2:roll>.4?1:0];
    round.next[i]=rnd(5.8,12.2)/skill;
   }
  }
  if(!round.left)finish(sc);
 }
 function drawDock(sc){
  FISHING.regionalFloat();
  if(!sc.enc.tournament)return;
  rivals.forEach((p,i)=>{
   if(!inView(p.x,p.y,70))return;
   const t=Math.floor(G.time*(.8+i*.22))%4;
   draw('npc_angler_'+['a','b','c'][i]+'_fish',t,p.x,p.y,54);
   const x=p.x+48,y=(27.08+i%2*.09)*CELL;
   cx.strokeStyle='rgba(229,222,191,.68)';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(p.x+26,p.y-28);cx.lineTo(x,y);cx.stroke();
   cx.fillStyle=i===1?'#e7ce81':'#ce814b';cx.fillRect(x-2,y-3,5,5);
  });
 }
 const hud=drawHUD;
 drawHUD=function(){
  const result=hud.apply(this,arguments),round=G.scene?.type==='reed'?G.scene.enc.tournament:null;
  if(!round||G.modal)return result;
  const w=W<590?158:205, x=W-w-15,y=W<590?65:78,lines=round.score.map((s,i)=>({s,i})).sort((a,b)=>b.s-a.s||a.i-b.i);
  cx.save();hudPlate(x,y,w,111);cx.font='600 13px '+FONT_P;cx.textAlign='left';cx.fillStyle='#f4cc89';
  cell('mg_tourney_timer',0,cx,x+8,y+6,22,22);
  const time=Math.ceil(round.left);
  cx.fillText(Math.floor(time/60)+':'+String(time%60).padStart(2,'0'),x+34,y+21);
  cx.textAlign='right';cx.fillText(cupNames[round.rank-1],x+w-8,y+21);
  lines.forEach(({s,i},line)=>{
   const row=y+36+16*line;
   if(!i){cx.fillStyle='#245150';cx.fillRect(x+5,row-10,w-10,15)}
   cx.fillStyle=i?'#ded0b7':'#ffdd9c';cx.textAlign='left';
   cx.fillText(i?W<590?'Angler '+i:opponents[i-1]:'You',x+10,row);
   cx.textAlign='right';cx.fillText(String(s),x+w-12,row);
  });
  cx.restore();return result;
 };
 function bagItems(){return fish.flatMap(f=>A.D().fish?.[f.index]?[{id:f.id,group:'farm',name:f.name,
  description:'Caught at Reedhaven.',html:icon('reed_fish_icons',f.index),qty:A.D().fish[f.index]}]:[])}
 return {menu,freeCast,tick,drawDock,bagItems};
})();

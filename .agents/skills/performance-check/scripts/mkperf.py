# Builds _probe_perf.html: a copy of index.html that, on load, starts a game and times render() in each area. Used by run_timing.sh.
import sys
root=sys.argv[1]
s=open(root+'/index.html',encoding='utf-8').read()
probe='''<script>addEventListener('load',()=>{const out=[];const R=(label,fn)=>{try{fn()}catch(e){out.push(label+' ERR '+e.message)}};
try{Object.assign(SAVE,{metMaud:true,runs:4,heroName:'Test',level:20});Object.assign(SAVE.story=SAVE.story||{},{brief:true,tracksTold:true,eastWarn:true});
 SAVE.quests=SAVE.quests||{};SAVE.quests.nessa_milo={state:'active'};
 document.getElementById('startBtn').click();const hide=()=>{for(const id of['pick','dlg','summary','pause','title','heroCreate'])if(document.getElementById(id))document.getElementById(id).hidden=true;G.modal=false};hide();
 transition=f=>f();setTimeout=(f)=>0;
 const time=(label,n=120)=>{hide();for(let i=0;i<10;i++){update(1/60);render()}const ds=[];for(let i=0;i<n;i++){update(1/60);const t=performance.now();render();ds.push(performance.now()-t)}ds.sort((a,b)=>a-b);out.push(label+': median '+ds[n>>1].toFixed(2)+' p90 '+ds[Math.floor(n*.9)].toFixed(2))};
 const foes=(t,k=8)=>{for(let i=0;i<k;i++)R('spawn',()=>spawnEnemy(t,P.x+120*Math.cos(i),P.y+120*Math.sin(i)))};
 R('village',()=>{enterVillage('home');time('village day')});
 R('night',()=>{if(SAVE.clock!=null)SAVE.clock=22*60;time('village night')});
 for(const id of ['home','tavern','forge'])R(id,()=>{enterInterior(id);time('interior '+id)});
 R('run',()=>{startRun();foes('ghoul');time('dungeon act1 +8 foes')});
 R('run3',()=>{RUN.act=3;enterRoom();foes('shade');foes('gargoyle',4);time('dungeon act3 +12 foes')});
 R('end',()=>{RUN=null;enterVillage('home')});
 R('tw',()=>{TW.startForay();foes('wolf');time('thornwood')});
 R('end2',()=>{RUN=null;enterVillage('home')});
 R('kr',()=>{EASTWARD_RESCUE.start();time('kindling road')});
}catch(e){out.push('ERR '+e.stack)}document.body.dataset.log=out.join(' | ')});</script></body>'''
open(root+'/_probe_perf.html','w',encoding='utf-8').write(s.replace('</body>',probe))

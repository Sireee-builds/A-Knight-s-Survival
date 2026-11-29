// Willow Landing: walk in from the village, reach every spot, buy a rod from Perrin, cast, hook, reel, land, sell, walk home.
const {run}=require('../harness.js');const log=(...a)=>console.log(...a);
const step=(n=1)=>{for(let i=0;i<n;i++)run('update(1/60);render();')};
setTimeout(()=>{try{
 run(`Object.assign(SAVE,{metMaud:true,runs:4,heroName:'Test',level:8,gold:2000,clock:10});Object.assign(SAVE.story=SAVE.story||{},{brief:true,tracksTold:true});document.getElementById('startBtn').click()`);
 run(`for(const id of['pick','dlg','summary','pause','title','heroCreate','settings'])if(document.getElementById(id))document.getElementById(id).hidden=true;G.modal=false;transition=f=>f()`);
 run(`{const q=document.querySelector.bind(document);document.querySelector=s=>s.includes(':not([hidden])')?(['dlg','pick'].some(id=>document.getElementById(id).hidden===false)?{}:null):q(s)}`);
 step(3);run('G.modal=false');
 log('1 village has the way in:',run(`G.scene.type`),run(`!!G.scene.zones.find(z=>z.kind==='landing')`));
 // walk south from the end of the road into the gap
 run(`P.x=800;P.y=1380;G.scene.lock=false`);run(`keys.KeyS=true`);step(40);run(`keys.KeyS=false`);
 log('2 walked through the south gap ->',run('G.scene.type'),'| at',run('Math.round(P.x)+","+Math.round(P.y)'),'| label',run('G.scene.label'));
 // can you reach everything? flood fill over the walls with the knight's radius
 const reach=run(`(()=>{const sc=G.scene,c=10,cols=Math.ceil(sc.w/c),rows=Math.ceil(sc.h/c),ok=(x,y)=>!sc.walls.some(w=>{const nx=Math.max(w.x,Math.min(x,w.x+w.w)),ny=Math.max(w.y,Math.min(y,w.y+w.h));return (x-nx)**2+(y-ny)**2<13*13});
  const seen=new Uint8Array(cols*rows),q=[[100,13]];seen[13*cols+100]=1;while(q.length){const[a,b]=q.pop();for(const[da,db]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=a+da,y=b+db;if(x<0||y<0||x>=cols||y>=rows||seen[y*cols+x])continue;if(!ok(x*c,y*c))continue;seen[y*cols+x]=1;q.push([x,y])}}
  const at=(x,y)=>{for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)if(seen[(Math.round(y/c)+dy)*cols+Math.round(x/c)+dx])return true;return false};
  return JSON.stringify({dock:at(1000,1150),bank:at(1575,822),perrin:at(560,600),back:at(1000,125),river:at(600,1000),underDock:at(1000,1250),beyondBank:at(1575,1000)})})()`);
 log('3 reachable:',reach,'(river, under the dock and past the platform should be false)');
 // Perrin, the shop
 run('update(1/60)');log('4 Perrin at his counter at 10:00:',run(`G.scene.npcs.some(n=>n.id==='perrin')`));
 run(`G.scene.inter.find(i=>i.npc&&i.npc.id==='perrin').fn()`);log('   he says:',run(`document.getElementById('dlgTxt').textContent.slice(0,60)`));
 run(`chooseOpt(dlgOpts.findIndex(o=>o.label==='Buy rods and bait'))`);log('   shop options:',run(`dlgOpts.map(o=>o.label+(o.cost?' ['+o.cost+']':'')+(o.disabled?' (x)':'')).join(' | ')`));
 run(`chooseOpt(0)`);log('   bought:',run(`FISHING.F().rod`),'gold',run('SAVE.gold'));
 run(`chooseOpt(3)`);log('   worms:',run(`FISHING.F().bait.worm`));run(`closeDialog()`);
 // fishing at the end of the dock
 run(`P.x=1000;P.y=1187;G.scene.inter.find(i=>i.name==='The end of the dock').fn()`);
 log('5 bait choice:',run(`document.getElementById('dlg').hidden?'none':dlgOpts.map(o=>o.label).join(' | ')`));run(`chooseOpt(0)`);
 log('   casting:',run(`FISHING.state&&FISHING.state.phase`));step(40);
 log('   bobber in the water:',run(`FISHING.state.phase`),run(`Math.round(FISHING.state.bob.x)+","+Math.round(FISHING.state.bob.y)`));
 run(`FISHING.state.wait=FISHING.state.t+4.5`);step(40);run(`IN.press.act=true`);step(1);log('   countdown showing, an early E keeps the line out:',run(`FISHING.state.phase`));
 run(`FISHING.state.wait=0`);step(2);log('   bite:',run(`FISHING.state.phase`));
 run(`IN.press.act=true`);step(1);log('   hooked:',run(`FISHING.state.phase`),run(`FISHING.state.fish.name`),'| worms left',run(`FISHING.F().bait.worm`));
 // reel by holding E and following the fish with the zone
 let n=0;while(run(`!!(FISHING.state&&FISHING.state.phase==='reel')`)&&n<1800){run(`{const R=FISHING.state.reel;keys.KeyE=R.f>R.z+R.zs*0.5}`);step(1);n++}run('keys.KeyE=false');
 log('6 landed after',(n/60).toFixed(1),'s:',run(`JSON.stringify(FISHING.F().caught)`),'| total',run(`FISHING.F().total`),'| in the bag',run(`JSON.stringify(Object.fromEntries(Object.entries(FARM.F().items).filter(([k,v])=>v>0)))`));
 log('   bag lists:',run(`FARM.bagItems().map(i=>i.name+' x'+i.qty).join(', ')`));
 // the quest banner waits for the catch card
 run(`FISHING.F().q={i:0,active:true,base:FISHING.F().total-2,told:false};G.banner=null`);run(`P.x=1000;P.y=1192;G.scene.inter.find(i=>i.name==='The end of the dock').fn()`);if(run(`!document.getElementById('dlg').hidden`))run('chooseOpt(0)');
 step(40);run(`FISHING.state.wait=0`);step(2);run(`IN.press.act=true`);step(1);
 {let n=0;while(run(`!!(FISHING.state&&FISHING.state.phase==='reel')`)&&n<1800){run(`{const R=FISHING.state.reel;keys.KeyE=R.f>R.z+R.zs*0.5}`);step(1);n++}run('keys.KeyE=false')}
 log('   just landed: banner showing over the card?',run(`!!(G.banner&&/Quest complete/.test(G.banner.txt))`));step(60*3.3);log('   after the card: quest banner',run(`G.banner?G.banner.txt:'none'`));
 // walking off cancels a cast
 run(`G.scene.inter.find(i=>i.name==='The end of the dock').fn()`);step(5);run('keys.KeyW=true');step(5);run('keys.KeyW=false');log('7 walking away cancels:',run(`FISHING.state===null`));
 // what bites where
 const odds=(setup)=>run(`(()=>{${setup};const c={};for(let i=0;i<4000;i++){const f=FISHING.choose();c[f.id]=(c[f.id]||0)+1}return JSON.stringify(c)})()`);
 run(`P.x=1000;P.y=1150;FISHING.startFishing({id:'dock',x:1000,y:1150,bob:[1000,1292],spread:30})`);
 log('8 dock, willow rod, worms, 10:00:',odds(`FISHING.state.bait='worm';SAVE.clock=10`));
 log('  dock, iron rod, glow-flies, 23:00:',odds(`FISHING.F().rod=3;FISHING.state.bait='fly';SAVE.clock=23`));
 run(`FISHING.state.spot={id:'bank'}`);log('  bank, iron rod, glow-flies, 6:00:',odds(`FISHING.state.bait='fly';SAVE.clock=6`));
 run(`keys.KeyW=true`);step(3);run('keys.KeyW=false;SAVE.clock=10');step(2);
 // sell to Perrin, and the shipping crate knows fish
 run(`FARM.F().items.pike=2;FARM.F().items.sturgeon=1`);const g0=run('SAVE.gold');run(`G.scene.inter.find(i=>i.npc&&i.npc.id==='perrin').fn()`);
 log('9 Perrin offers:',run(`dlgOpts.map(o=>o.label).join(' | ')`));run(`chooseOpt(dlgOpts.findIndex(o=>o.label.startsWith('Sell my catch')))`);log('   sold catch: +',run('SAVE.gold')-g0,'crowns; sturgeon kept:',run('FARM.F().items.sturgeon'));run('closeDialog()');
 log('   crate prices:',run(`['minnow','pike','salmon','old_boot'].map(k=>k+' '+FARM.GOODS[k].sell).join(', ')`));
 run(`SAVE.clock=22`);step(2);log('10 Perrin goes home at 22:00:',!run(`G.scene.npcs.some(n=>n.id==='perrin')`));
 // home again
 run(`P.x=1000;P.y=170;G.scene.lock=false;keys.KeyW=true`);step(30);run('keys.KeyW=false');
 log('11 walked north ->',run('G.scene.type'),'at',run('Math.round(P.x)+","+Math.round(P.y)'));
 step(30);log('   still in the village (no bounce back):',run('G.scene.type'));
 // Perrin's requests
 run(`SAVE.clock=10;FISHING.enter()`);step(2);const talk=()=>run(`G.scene.inter.find(i=>i.npc&&i.npc.id==='perrin').fn()`);const opts=()=>run(`dlgOpts.map(o=>o.label).join(' | ')`);
 run(`FISHING.F().q=undefined`);talk();log('12 Perrin asks:',opts().split(' | ')[0]);run('chooseOpt(0)');run('chooseOpt(0)');run('closeDialog()');
 log('   journal line:',run(`STORY_JOURNAL().filter(l=>/Perrin/.test(l)).join(' / ')`));
 run(`FISHING.F().total+=3`);talk();log('   after 3 fish:',opts().split(' | ')[0]);const g1=run('SAVE.gold'),w1=run('FISHING.F().bait.worm');run('chooseOpt(0)');
 log('   reward:',run(`document.getElementById('dlgTxt').textContent.split('Received: ')[1]`),'| gold +',run('SAVE.gold')-g1,'| worms +',run('FISHING.F().bait.worm')-w1);
 run('chooseOpt(0)');log('   next request:',opts().split(' | ')[0]);run('chooseOpt(0)');run('chooseOpt(0)');run('closeDialog()');
 run(`FARM.F().items.trout=2`);talk();log('   with 2 trout:',opts().split(' | ')[0]);run('chooseOpt(0)');log('   trout handed over, left:',run('FARM.F().items.trout'),'| quest now',run('FISHING.F().q.i'));run('closeDialog()');
 // Tobin cooks fish
 run(`FARM.F().items.trout=1;FARM.F().meal=null;FARM.kitchen()`);log('13 Tobin offers:',run(`dlgOpts.filter(o=>!o.disabled).map(o=>o.label).join(' | ')`));
 run(`chooseOpt(dlgOpts.findIndex(o=>o.label==='Grilled trout'))`);log('   packed:',run('FARM.F().meal'),'| bag:',run(`FARM.bagItems().filter(i=>i.id==='meal').map(i=>i.name+' ('+i.description+')').join('')`));run('closeDialog()');
 log('   all fish meals listed:',run(`FARM.MEALS.slice(-4).map(m=>m.name).join(', ')`));
 // the trophies
 run('FISHING.addTrophies();FISHING.addTrophies()');log('14 trophies:',run(`HOME.TR.slice(-2).map((t,i)=>HOME.TR.length-2+i+' '+t.name).join(', ')`),'| of',run('HOME.TR.length'));
 run(`FISHING.F().caught.salmon={n:1,best:90};HOME.check()`);log('   Legend of the Deep earned:',run('!!SAVE.troph.fish_legend'),'| Angler (needs 50):',run('!!SAVE.troph.fish_angler'));
 run(`FISHING.F().total=50;HOME.check()`);log('   Angler at 50:',run('!!SAVE.troph.fish_angler'));
 run(`enterInterior('home')`);step(3);log('15 cottage draws with 4 chimney badges: scene',run('G.scene.id'));
 log('ERRORS:',run('(globalThis.__errs||[]).join("; ")')||'none');
}catch(e){log('TEST ERROR',e.stack)}process.exit(0)},300);

/* Cottage decorations have stable identities, collision bounds and a local saved layout. */
const COTTAGE_LAYOUT=(()=>{
 const names={bed:'Your bed',relic_table:'Relic table',rug:'Woven rug',crate:'Wooden crate',rack:'Armory rack',bookcase:'Bookcase',firewood:'Firewood basket',herbs0:'Herb planter',herbs1:'Second herb planter',dummy:'Training dummy',pelt:'Wolf pelt rug'};
 let active=false,selected=null,baseline=null,view=null,drag=null;
 const root=()=>SAVE.cottageLayout??={};
 const data=(region=G.scene?.cottageRegion)=>region?(root()[region]??={}):root();
 const panel=document.createElement('aside');panel.id='cottageArrange';panel.hidden=true;panel.setAttribute('aria-label','Arrange cottage decorations');
 panel.innerHTML='<h2>Arrange your cottage</h2><p>Drag a decoration, or select one below and use the arrows. Stored decorations stay in your chest.</p><select id="cottageDecor" aria-label="Decoration"></select><div class="layout-arrows"><button data-move="0,-8" aria-label="Move up">↑</button><button data-move="-8,0" aria-label="Move left">←</button><button data-move="0,8" aria-label="Move down">↓</button><button data-move="8,0" aria-label="Move right">→</button></div><div class="layout-actions"><button id="decorFlip">Flip</button><button id="decorStore">Store in chest</button><button id="decorPlace">Place from chest</button></div><p id="decorMessage" role="status"></p><div class="layout-actions"><button id="decorDone">Save layout</button><button id="decorCancel" class="ghost">Cancel</button></div>';
 document.body.appendChild(panel);
 function entries(){return G.scene?.decorations||[]}
 function item(){return entries().find(d=>d.id===selected)}
 function apply(d){const v=data(d.region)[d.id]||{},dx=(v.x??d.x)-d.x,dy=(v.y??d.y)-d.y;d.prop.y=d.depth<0?d.depth:d.depth+dy;d.prop.draw=()=>{if(v.stored)return;cx.save();cx.translate(dx,dy);if(v.flip){cx.translate(d.x*2,0);cx.scale(-1,1)}d.original();cx.restore()};
  if(d.wall){Object.assign(d.wall,d.wallBase);if(v.stored){d.wall.w=0;d.wall.h=0}else{d.wall.x+=dx;d.wall.y+=dy}}
  for(const i of d.inter){i.x=i._layoutX+dx;i.y=i._layoutY+dy;i.range=v.stored?-1:i._layoutRange}
  if(d.extra){d.extra.y=d.prop.y+.1;d.extra.draw=()=>{if(v.stored)return;cx.save();cx.translate(dx,dy);if(v.flip){cx.translate(d.x*2,0);cx.scale(-1,1)}d.extraDraw();cx.restore()}};
 }
 function build(sc,region){const used={};let herbIndex=0;sc.decorations=[];if(region)sc.cottageRegion=region;
  for(const p of sc.props){let m=p.decor;if(!m&&!region){const spec=p.y===300?['bookcase',120,300,94,286,52,14]:p.y===143?['firewood',640,143,623,133,34,10]:p.y===420?['dummy',640,420,630,412,20,10]:p.y===440?['herbs'+herbIndex,200+(herbIndex++)*60,440,0,0,48,14]:p.y===-997?['pelt',470,410]:null;if(spec){const[k,x,y,wx,wy,w,h]=spec;m={kind:k,x,y,wall:w?sc.walls.find(r=>r.w===w&&r.h===h&&(k.startsWith('herbs')?Math.abs(r.x-x)<30:r.x===wx&&r.y===wy)):null}}}
   if(!m||!names[m.kind])continue;const id=m.kind+(used[m.kind]?used[m.kind]:'' );used[m.kind]=(used[m.kind]||0)+1;
   const d={id,region:region??null,kind:m.kind,x:m.x,y:m.y,prop:p,depth:p.y,original:p.draw,wall:m.wall,wallBase:m.wall?{...m.wall}:null,inter:[]};
   const target=m.kind==='bed'?'Your bed':m.kind==='relic_table'?'Relic table':null;
   if(target)for(const i of sc.inter)if(i.name===target){i._layoutX=i.x;i._layoutY=i.y;i._layoutRange=i.range;d.inter.push(i)}
   if(m.kind==='bed'&&!region){d.extra=sc.props.find(q=>q.y===151&&!q.decor);if(d.extra)d.extraDraw=d.extra.draw}
   sc.decorations.push(d);apply(d);
  }
  if(!region)sc.inter.push({x:380,y:165,label:'Arrange',name:'Decoration chest',range:60,fn:open});return sc;
 }
 const bi=buildInterior;buildInterior=function(id){const sc=bi.apply(this,arguments);return id==='home'?build(sc):sc};
 // The ledger also exposes arrangement without displacing its upgrade controls.
 const dlg=dialog;dialog=function(name,text,opts,sub){if(name==='Home ledger')opts=[...opts.slice(0,-1),{label:'Arrange decorations / open storage chest',fn:open},opts.at(-1)];return dlg.call(this,name,text,opts,sub)};
 function refresh(message=''){const el=$('cottageDecor');el.innerHTML='';for(const d of entries()){const o=document.createElement('option');o.value=d.id;o.textContent=names[d.kind]+(data()[d.id]?.stored?' — in chest':'');el.appendChild(o)}el.value=selected;const stored=!!data()[selected]?.stored;$('decorStore').disabled=stored;$('decorPlace').disabled=!stored;$('decorFlip').disabled=stored;for(const b of panel.querySelectorAll('[data-move]'))b.disabled=stored;$('decorMessage').textContent=message}
 function fit(){const sc=G.scene,mobile=W<700,regional=sc.cottageRegion;
  const wide=regional?sc.w-152:740,high=regional?sc.h-152:520;
  S=Math.max(.25,Math.min(1.8,(W-(mobile?16:330))/wide,(H-(mobile?280:50))/high));
  G.cam.x=(regional?sc.w/2:360)+(mobile?0:160/S);
  G.cam.y=(regional?sc.h/2:250)+(mobile?130/S:0);
 }
 function open(){if((G.scene?.id!=='home'&&!G.scene?.cottageRegion)||RUN)return;closeDialog();active=true;G.modal=true;G.banner=null;clearKeys();baseline=JSON.stringify(root());view={s:S,cam:{...G.cam}};selected=entries()[0]?.id;panel.hidden=false;refresh();fit();$('cottageDecor').focus()}
 function close(keep){if(!active)return;if(!keep){SAVE.cottageLayout=JSON.parse(baseline);for(const d of entries())apply(d)}else save();active=false;panel.hidden=true;S=view.s;Object.assign(G.cam,view.cam);G.modal=false;clearKeys();if(P){collideRects(P,G.scene.walls);P.vx=P.vy=0}}
 function limits(){const sc=G.scene;return sc.cottageRegion?[135,sc.w-135,266,sc.h-126,sc.w/2,sc.h-160]:[75,645,136,448,360,418]}
 function valid(d,x,y){const [minX,maxX,minY,maxY,center,exit]=limits();if(x<minX||x>maxX||y<minY||y>maxY)return false;
  const w=d.wallBase?.w||40,h=d.wallBase?.h||12,r={x:x-w/2,y:y-h/2,w,h};if(x+w/2>center-45&&x-w/2<center+45&&y+h/2>exit)return false;if(!d.wall)return true;return !G.scene.walls.some(q=>q!==d.wall&&q.w&&q.h&&r.x<q.x+q.w+5&&r.x+r.w>q.x-5&&r.y<q.y+q.h+5&&r.y+r.h>q.y-5)}
 function move(x,y){const d=item();if(!d||data()[d.id]?.stored)return false;x=Math.round(x/8)*8;y=Math.round(y/8)*8;if(!valid(d,x,y)){refresh('Keep decorations clear of walls, furniture and the doorway.');return false}data()[d.id]={...data()[d.id],x,y};apply(d);refresh();return true}
 function store(){const d=item();if(!d)return;data()[d.id]={...data()[d.id],stored:true};apply(d);refresh('Stored in your decoration chest. Purchased bonuses stay active.')}
 function place(){const d=item();if(!d)return;const regional=G.scene.cottageRegion;const [minX,maxX,minY,maxY]=limits();for(let y=regional?minY+30:200;y<=(regional?maxY-12:416);y+=24)for(let x=regional?minX+44:200;x<=(regional?maxX-44:600);x+=24)if(valid(d,x,y)){data()[d.id]={...data()[d.id],x,y,stored:false};apply(d);refresh('Placed. Drag it to arrange.');return}refresh('Make some room before placing this decoration.')}
 $('cottageDecor').onchange=e=>{selected=e.target.value;refresh()};$('decorDone').onclick=()=>close(true);$('decorCancel').onclick=()=>close(false);$('decorStore').onclick=store;$('decorPlace').onclick=place;$('decorFlip').onclick=()=>{const d=item();if(d){data()[d.id]={...data()[d.id],flip:!data()[d.id]?.flip};apply(d);refresh()}};
 for(const b of panel.querySelectorAll('[data-move]'))b.onclick=()=>{const d=item(),v=data()[selected]||{},[x,y]=b.dataset.move.split(',').map(Number);if(d)move((v.x??d.x)+x,(v.y??d.y)+y)};
 const point=e=>({x:(e.clientX-W/2)/S+G.camR.x,y:(e.clientY-H/2)/S+G.camR.y});
 cv.addEventListener('pointerdown',e=>{if(!active)return;e.preventDefault();e.stopImmediatePropagation();const p=point(e),d=entries().filter(d=>!data()[d.id]?.stored).reverse().find(d=>{const v=data()[d.id]||{};return Math.abs(p.x-(v.x??d.x))<55&&p.y<(v.y??d.y)+20&&p.y>(v.y??d.y)-90});if(d){selected=d.id;const v=data()[d.id]||{};drag={id:e.pointerId,dx:p.x-(v.x??d.x),dy:p.y-(v.y??d.y)};cv.setPointerCapture(e.pointerId);refresh()}},true);
 addEventListener('pointermove',e=>{if(!active||drag?.id!==e.pointerId)return;e.preventDefault();const p=point(e);move(p.x-drag.dx,p.y-drag.dy)},true);addEventListener('pointerup',()=>drag=null,true);
 addEventListener('keydown',e=>{if(!active)return;if(e.target.tagName==='SELECT'&&e.code.startsWith('Arrow'))return;const map={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-8],ArrowDown:[0,8]};if(map[e.code]){e.preventDefault();e.stopImmediatePropagation();const d=item(),v=data()[selected]||{},[x,y]=map[e.code];if(d)move((v.x??d.x)+x,(v.y??d.y)+y)}else if(e.code==='KeyF'){$('decorFlip').click();e.stopImmediatePropagation()}else if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();close(false)}},true);
 const renderWorld=render;render=function(){if(active)fit();const r=renderWorld.apply(this,arguments);if(active){const d=item(),v=data()[selected]||{};if(d&&!v.stored){const p=w2s(v.x??d.x,v.y??d.y);mainCx.save();mainCx.setTransform(DPR,0,0,DPR,0,0);mainCx.strokeStyle='#e8a33d';mainCx.lineWidth=2;mainCx.setLineDash([5,4]);mainCx.strokeRect(p.x-50*S,p.y-85*S,100*S,100*S);mainCx.restore()}}return r};
 return{open,close,move,store,place,entries,installRegional:build,persistedLayout:()=>active?JSON.parse(baseline):root(),get active(){return active}};
})();

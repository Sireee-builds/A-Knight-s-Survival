/* Distinct home silhouettes and trade-specific interior furniture, all local PNGs. */
(()=>{
 const workshops={east_bakery:['bakery_workbench',360,330,104,'Nessa’s baking bench','Flour dust, a worn rolling pin, and loaves cooling in their basket. Corin keeps the bench level.'],east_weaver:['weaving_loom',490,340,90,'Ada’s loom','A burgundy length of cloth hangs from the loom. The shuttle is worn smooth by years of work.'],east_apiary:['honey_workbench',430,320,104,'Orson’s honey bench','Sealed honey jars, beeswax and the little smoker Orson carries to the hives.'],east_courier:['courier_desk',380,320,104,'Ivo’s writing desk','Letters are sorted by street. A leather satchel waits for the morning post.']};
 for(const[name,cell]of Object.entries({bakery_workbench:[128,96],weaving_loom:[96,128],honey_workbench:[128,96],courier_desk:[128,96]}))UPDATE_ART.register(name,cell,[1,1],'assets/village_life/'+name+'.png');
 for(const kind of ['weaver','apiary','courier']){const name='house_'+kind+'_v2';UPDATE_ART.register(name,[192,160],[1,1],'assets/village_life/'+name+'.png');VIMG['east_'+kind]=UPDATE_ART.images[name]}
 const measures={weaver:{door:.60,smoke:.84,smokeY:.12,windows:[[.60,.43,.12],[.80,.78,.12]]},apiary:{door:.50,smoke:.25,smokeY:.11,windows:[[.25,.65,.11],[.72,.65,.11]]},courier:{door:.43,smoke:.79,smokeY:.10,windows:[[.44,.43,.12],[.16,.50,.065],[.79,.76,.11]]}};
 for(const[kind,m]of Object.entries(measures)){const b=BUILD.find(b=>b.id==='east_'+kind);Object.assign(b,m);b.dx=Math.round(b.cx+(b.door-.5)*b.bw)}
 for(const id of Object.keys(workshops))INTERIORS[id].furn=INTERIORS[id].furn.filter(f=>f[0]!=='table');
 INTERIORS.east_courier.wallFace=5;INTERIORS.east_courier.floor='stone';
 const bi=buildInterior;buildInterior=function(id){const sc=bi.apply(this,arguments),w=workshops[id];if(!w)return sc;const[name,x,y,width,title,text]=w;sc.props.push({y,draw:()=>UPDATE_ART.draw(name,0,0,x,y,width)});sc.walls.push({x:x-width*.4,y:y-22,w:width*.8,h:24});sc.inter.push({x,y:y+35,label:'Inspect',name:title,range:46,fn:()=>dialog(title,text,[{label:'Leave it as you found it.'}],sc.label)});return sc};
})();

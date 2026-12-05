/* One readable return symbol, with each destination's own stonework and crest. */
const RETURN_SIGNS=(()=>{
 const asset='return_signs',names=['Thornwick','Ashenhold','Reedhaven','Astravale','Aurelhaven'];
 const width=61,height=width*144/128,foot=2;
 UPDATE_ART.register(asset,[128,144],[5,1],'assets/features/return_signs.webp?v=20261205returns');
 function mount(sc,at,destination,caption=false){
  const index=names.indexOf(destination);
  if(index<0)return;
  const free=({x,y})=>x>26&&x<sc.w-26&&y>30&&y<sc.h-12&&
   !sc.walls.some(w=>x+19>w.x&&x-19<w.x+w.w&&y+4>w.y&&y-9<w.y+w.h);
  const spots=[[-36,-4],[36,-4],[-25,-22],[25,-22],[0,-23]]
   .map(([dx,dy])=>({x:at.x+dx,y:at.y+dy}));
  const {x,y}=spots.find(free)??at;
  const anchor={x,y:y+foot-height};
  sc.props.push({y,returnSign:destination,draw(){
   if(!inView(x,y,80)||!UPDATE_ART.has(asset))return;
   shadow(x,y,22,6,.44);
   UPDATE_ART.draw(asset,index,0,x,y+foot,width);
   if(caption&&P&&!G.modal&&dist(P,at)<180)label(destination,anchor.x,anchor.y-18/S,'#e8a33d');
  }});
  return anchor;
 }
 function add(sc,at,destination,fn,range=64,name=destination){
  const promptAnchor=mount(sc,at,destination);
  sc.inter.push({...at,label:'Return',name,fn,range,promptAnchor});
 }
 return {mount,add};
})();

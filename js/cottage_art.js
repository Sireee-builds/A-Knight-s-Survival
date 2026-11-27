/* Individually generated cottage furnishings. All artwork and animation run locally. */
const COTTAGE_ART=(()=>{
 const specs={home_hearth:[[128,128],[6,1]],home_trophy_panel:[[512,96],[1,1]],home_bookcase:[[128,192],[1,1]],home_firewood:[[64,64],[1,1]]};
 for(const [name,[cell,grid]]of Object.entries(specs))UPDATE_ART.register(name,cell,grid,'assets/cottage/'+name+'.png');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),poses=[0,1,2,1,3,4,5,4,2,3,5,1];
 function frameAt(t){return reduced.matches?0:poses[Math.floor(t*8+.35*Math.sin(t*1.7))%poses.length]}
 function hearth(x,y){
  if(!UPDATE_ART.has('home_hearth'))return false;
  const t=reduced.matches?0:G.time,f=.025*Math.sin(t*8.7)+.018*Math.sin(t*17.3)+.014*Math.sin(t*3.1);
  cx.save();cx.globalCompositeOperation='lighter';glow(x,y-22,68,'#e8a33d',.14+f);cx.restore();
  return UPDATE_ART.draw('home_hearth',frameAt(t),0,x,y+12,100);
 }
 return{hearth,frameAt};
})();

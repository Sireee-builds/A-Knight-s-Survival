/* Chimney, steam and fire anchors are measured within the source atlas cells. */
const ASHEN_AMBIENT=(()=>{
 const buildings={
  emberforge:{smoke:[[.278,.364],[.534,.183],[.740,.420]],fire:[[.474,.849,23],[.803,.852,9]]},
  hammer_arena:{fire:[[.210,.298,7],[.790,.298,7]]},
  workshop:{smoke:[[.689,.175]],fire:[[.767,.773,12]]},
  inn:{smoke:[[.294,.249],[.677,.192]]},
  mining_office:{smoke:[[.292,.190]]},
  caravan_depot:{smoke:[[.590,.305]]},
  archive:{smoke:[[.333,.150]],fire:[[.708,.147,7]]},
  guardhouse:{smoke:[[.277,.177],[.333,.245]],fire:[[.773,.682,8]]},
  supplies:{smoke:[[.701,.150]]},
  cottage_player:{smoke:[[.721,.183]]},
  hall:{smoke:[[.281,.226],[.671,.146]],fire:[[.497,.214,7]]},
  wayfarer:{smoke:[[.646,.190]]},
  house_a:{smoke:[[.690,.180]],fire:[[.733,.823,6]]},
  house_b:{smoke:[[.685,.174]]},
  house_c:{smoke:[[.650,.154]]},
  gate:{fire:[[.238,.146,8],[.751,.146,8]]}
 };
 const props={
  pilgrim_gate_ash:{smoke:[[.294,.182],[.686,.215]],fire:[[.273,.733,7],[.754,.733,7]]},
  'ash_props:3':{smoke:[[.535,.542]],steam:true},
  'ash_props:5':{fire:[[.659,.572,5]]},
  'ash_cottage_furniture:1':{smoke:[[.490,.245]],fire:[[.488,.797,15]]}
 };
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const cleanFrames=new Map(),puffs=[];
 function metadata(name,frame){
  return buildings[name.slice(8)]&&name.startsWith('bld_ash_')?
   buildings[name.slice(8)]:props[name+':'+frame]??props[name];
 }
 function clean(name,frame,source,sx,sy,w,h,style){
  const key=name+':'+frame;
  if(cleanFrames.has(key))return cleanFrames.get(key);
  const canvas=mk(w,h),g=canvas.getContext('2d',{willReadFrequently:true});
  g.drawImage(source,sx,sy,w,h,0,0,w,h);
  const buffer=g.getImageData(0,0,w,h),rgba=buffer.data;
  for(const [u,v] of style.smoke){
   const x0=Math.round(u*w),y0=Math.round(v*h);
   for(let y=Math.max(0,y0-Math.floor(h*.28));y<y0;y++){
    const rise=(y0-y)/w,center=x0+rise*w*(style.steam?.27:1.04);
    const spread=w*(.069+rise*.31);
    for(let x=Math.max(0,Math.floor(center-spread));x<Math.min(w,Math.ceil(center+spread));x++){
     const i=(y*w+x)*4,r=rgba[i],green=rgba[i+1],b=rgba[i+2];
     if(rgba[i+3]<232||r-green<50&&b-green>-23&&b-green<28)rgba[i+3]=0;
    }
   }
  }
  g.putImageData(buffer,0,0);cleanFrames.set(key,canvas);
  return canvas;
 }
 function puff(index){
  if(puffs[index])return puffs[index];
  const c=puffs[index]=mk(20,16),g=c.getContext('2d');
  const lumps=[[9,8,5],[6,9,3.5],[12,6+index%2,4.1],[15,8-index%3,3.3],[10,11,3.4]];
  for(let y=1;y<15;y++)for(let x=1;x<19;x++){
   const a=Math.max(...lumps.map(([cx,cy,r])=>1-Math.hypot(x-cx,(y-cy)*1.16)/r));
   if(a<=0)continue;
   const shade=a>.56?'190,174,169':a>.28?'168,152,150':'137,119,125';
   g.fillStyle='rgba('+shade+','+(a>.24?.92:.49)+')';g.fillRect(x,y,1,1);
  }
  return c;
 }
 function smoke(g,x,y,scale,seed,steam){
  const cycle=G.time*(steam?.53:.31)+seed;
  g.save();g.imageSmoothingEnabled=false;
  for(let i=0;i<5;i++){
   const age=(cycle+i/5)%1,size=(13+age*22)*scale;
   const bx=x+((steam?10:29)*age+5*Math.sin(age*4+i+seed)*age)*scale;
   const by=y-(2+age*(steam?32:57))*scale;
   g.globalAlpha=(1-age)*(.67+Math.sin(i*9.2)*.1)*Math.min(1,age*13+.45);
   g.drawImage(puff(i%3),Math.round(bx-size/2),Math.round(by-size*.75),size,size*.8);
  }
  g.restore();
 }
 function fire(g,x,y,size,seed){
  const phase=G.time*16+seed,tip=Math.sin(phase*.67);
  const radius=size*(1.36+.27*Math.sin(phase));
  const glow=g.createRadialGradient(x,y,0,x,y,radius);
  glow.addColorStop(0,'rgba(255,163,71,.29)');glow.addColorStop(1,'rgba(207,84,34,0)');
  g.fillStyle=glow;g.fillRect(x-radius,y-radius,radius*2,radius*2);
  if(size>12){
   for(let i=0;i<5;i++){
    const age=(G.time*.96+i*.213+seed)%1,dx=Math.sin(i*2.45+age*2)*size*.27;
    g.fillStyle='rgba('+((i%2)?'248,129,52':'255,184,84')+','+((1-age)*.82)+')';
    const dot=1+Math.floor(size*.04*(1-age));
    g.fillRect(Math.round(x+dx),Math.round(y-size*(.2+age*.72)),dot,dot);
   }
   return;
  }
  const unit=Math.max(1,Math.round(size/7)),width=unit*3;
  const cx=Math.round(x),cy=Math.round(y);
  g.fillStyle='rgba(224,106,39,.74)';g.fillRect(cx-width/2,cy-unit*2,width,unit*2);
  g.fillRect(cx+Math.round(tip*unit)-unit,cy-unit*(3+(tip>.1?1:0)),unit*2,unit*2);
  g.fillStyle='#f5bd72';g.fillRect(cx-unit,cy-unit*2,unit*2,unit*2);
  g.fillStyle='#f9d298';g.fillRect(cx,cy-unit*2,unit,unit);
 }
 function paint(g,name,frame,im,sx,sy,w,h,x,y,width,height,seed){
  const style=metadata(name,frame);
  if(!style||reduced.matches)return false;
  const source=style.smoke?clean(name,frame,im,sx,sy,w,h,style):im;
  g.drawImage(source,style.smoke?0:sx,style.smoke?0:sy,w,h,x,y,width,height);
  const scale=width/230;
  for(const [i,[u,v]] of (style.smoke??[]).entries())smoke(g,x+u*width,y+v*height,style.steam?scale*1.9:scale,seed+i*.231,style.steam);
  for(const [i,[u,v,size]] of (style.fire??[]).entries())fire(g,x+u*width,y+v*height,size*scale,seed+i*1.3);
  return true;
 }
 return {paint};
})();

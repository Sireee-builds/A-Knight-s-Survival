/* Illustrated expedition HUD. Art comes from generated full-resolution UI originals. */
const HUD_ART=(()=>{
 function slot(x,y,w,h){cx.fillStyle='#100e15';cx.fillRect(x,y,w,h);cx.strokeStyle='#59442d';cx.lineWidth=1;cx.strokeRect(x+.5,y+.5,w-1,h-1)}
 function icon(name,frame,x,y,w){return UPDATE_ART.draw(name,frame,0,x,y,w,cx,false,true)}
 function compactStatus(x,y){
  const width=clamp(W*.44,132,188),barWidth=width-12;
  const ids=Object.keys(RUN?.bc||{}).filter(id=>BL[id]&&RUN.bc[id]>0);
  const height=ids.length?49:31;
  cx.save();
  hudPlate(x,y,width,height);
  cx.textAlign='left';cx.font=`700 10px ${FONT_P}`;cx.fillStyle='#e0cfa7';
  cx.fillText('VITALITY',x+6,y+12);
  const f=clamp(P.hp/P.maxHp,0,1);
  HUDG.hp=HUDG.hp==null||f>=HUDG.hp?f:Math.max(f,HUDG.hp-.012);
  hudBar(x+6,y+16,barWidth,10,f,HUDG.hp,f<.3?['#ff7a5a','#c02a22']:['#d75a46','#801e24']);
  cx.textAlign='right';cx.fillStyle='#fff3e6';
  cx.fillText(Math.ceil(P.hp)+' / '+Math.round(P.maxHp),x+width-6,y+12,barWidth*.54);
  if(SAVE.ward)icon('ui_items',0,x+62,y+8,12);
  for(const [i,id] of ids.slice(0,5).entries()){
   const n=BLESS.findIndex(b=>b.id===id),bx=x+14+i*17;
   if(n<15)UPDATE_ART.draw('ui_blessings',n%5,Math.floor(n/5),bx,y+38,14,cx,false,true);
   else icon('ui_abilities',n-15,bx,y+38,14);
   const count=RUN.bc[id];
   if(count>1){cx.fillStyle='#fff2cf';cx.fillText(count,bx+6,y+45)}
  }
  if(ids.length>5){cx.fillStyle='#e0cfa7';cx.fillText('+'+(ids.length-5),x+width-7,y+42)}
  cx.restore();
  return height;
 }
 function drawStatus(sc,L,top){
  if(G.touch)return compactStatus(L,top);
  const pw=Math.min(248,W-24),bx=L+8,bw=pw-20,ids=RUN?Object.keys(RUN.bc).filter(id=>BL[id]&&RUN.bc[id]>0):[],perRow=Math.floor((pw-20)/32),rows=Math.ceil(ids.length/perRow),ph=82+(rows?rows*34+8:0);
  cx.save();cx.imageSmoothingEnabled=false;hudPlate(L-2,top,pw,ph);
  cx.textAlign='left';cx.font=`600 10px ${FONT_P}`;cx.fillStyle='#c6b795';cx.fillText('VITALITY',bx,top+13);
  const f=clamp(P.hp/P.maxHp,0,1);HUDG.hp=HUDG.hp==null?f:f>HUDG.hp?f:Math.max(f,HUDG.hp-.012);
  hudBar(bx,top+19,bw,18,f,HUDG.hp,f<.3?['#ff7a5a','#c02a22']:['#d75a46','#801e24']);
  cx.textAlign='center';cx.font=`700 13px ${FONT_P}`;cx.lineWidth=3;cx.strokeStyle='#140f16';const ht=`${Math.ceil(P.hp)} / ${Math.round(P.maxHp)}`;cx.strokeText(ht,bx+bw/2,top+33);cx.fillStyle='#fff3e6';cx.fillText(ht,bx+bw/2,top+33);
  slot(bx,top+44,64,31);icon('ui_draught',0,bx+15,top+59,27);cx.textAlign='left';cx.font=`700 14px ${FONT_P}`;cx.fillStyle=SAVE.potions?'#d8edbd':'#9c9081';cx.fillText('×'+SAVE.potions,bx+31,top+65);
  const sx=bx+72,sk=Math.max(0,P.skillCD),max=P.st?.skillCD||7;slot(sx,top+44,bw-72,31);icon('ui_spin',0,sx+17,top+59,30);
  cx.fillStyle=sk>0?'#bcaf99':'#f1cc7d';cx.font=`600 12px ${FONT_P}`;cx.fillText(sk>0?`Spin · ${sk.toFixed(1)}s`:(G.touch?'Spin ready':'Spin ready · R'),sx+36,top+58);
  const meterW=bw-116;cx.fillStyle='#28212a';cx.fillRect(sx+36,top+65,meterW,3);cx.fillStyle=sk>0?'#7c899d':'#dca344';cx.fillRect(sx+36,top+65,Math.round(meterW*clamp(1-sk/max,0,1)),3);
  if(SAVE.ward){icon('ui_items',0,bx+bw-7,top+9,18)}
  ids.forEach((id,i)=>{const n=BLESS.findIndex(b=>b.id===id),x=bx+(i%perRow)*32,y=top+84+Math.floor(i/perRow)*34;slot(x,y,29,29);
   if(n<15)UPDATE_ART.draw('ui_blessings',n%5,Math.floor(n/5),x+14,y+14,28,cx,false,true);else icon('ui_abilities',n-15,x+14,y+14,28);
   const count=RUN.bc[id];if(count>1){const t=String(count);cx.font=`700 11px ${FONT_P}`;cx.textAlign='right';const tw=cx.measureText(t).width;cx.fillStyle='#140f16';cx.fillRect(x+29-tw-4,y+19,tw+5,13);cx.fillStyle='#ffe2a0';cx.fillText(t,x+28,y+29)}
  });cx.restore();cx.textAlign='left';return ph;
 }
 return{drawStatus};
})();

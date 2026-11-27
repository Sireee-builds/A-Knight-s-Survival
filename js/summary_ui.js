/* Expedition results retain the existing reward logic and use local generated artwork. */
(()=>{
 const ov=$('summary'),box=ov.querySelector('.box');
 ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','sumTitle');ov.setAttribute('aria-describedby','sumWhy');
 const art=document.createElement('img');art.className='summary-crest';art.alt='';art.src='assets/ui/victory_crest.png';box.prepend(art);
 const kicker=document.createElement('div');kicker.className='summary-kicker';box.insertBefore(kicker,$('sumTitle'));
 const end=endRun;endRun=function(victory,why){const run=RUN;if(!run)return;const result=end.apply(this,arguments),title=$('sumTitle').textContent,returned=/Retreat|Back from/.test(title);
  ov.dataset.outcome=victory?'victory':returned?'return':'fallen';kicker.textContent=victory?'THE SPIRE FALLS SILENT':returned?'EXPEDITION COMPLETE':'THE JOURNEY CONTINUES';
  art.hidden=!victory;box.classList.toggle('summary-no-crest',!victory);
  for(const row of $('sumTable').rows){const label=row.cells[0].textContent;if(label==='Crowns carried home'||label==='Iron shards'){
    const shard=label==='Iron shards';row.className='summary-reward '+(shard?'shards':'crowns');const icon=document.createElement('span');icon.className='summary-loot-icon';icon.setAttribute('aria-hidden','true');row.cells[0].prepend(icon);
    const n=Number(row.cells[1].textContent);if(Number.isFinite(n))row.cells[1].textContent=Math.round(n).toLocaleString();
   }else if(label==='Curse deepens to tier')row.className='summary-curse';
  }
  return result;
 };
 // Keep keyboard focus in the results while the local game is paused behind it.
 ov.addEventListener('keydown',e=>{if(e.code==='Tab'){e.preventDefault();$('sumBtn').focus()}});
})();

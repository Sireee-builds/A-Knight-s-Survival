/* Title-only interaction. The page uses local artwork and the existing game entry. */
(()=>{'use strict';
 const title=document.getElementById('title'),controls=document.getElementById('titleControls');
 title.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')enableTouch()});
 title.addEventListener('keydown',e=>{if(e.key==='Escape'&&controls.open){controls.open=false;controls.querySelector('summary').focus();e.stopPropagation()}});
 document.getElementById('startBtn').addEventListener('click',()=>{controls.open=false;clearKeys()});
})();

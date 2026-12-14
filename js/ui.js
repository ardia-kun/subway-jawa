'use strict';
/* ===== UI: menu, jeda, pengaturan, aksesibilitas, loading ===== */
$('bPlay').onclick=startGame;$('bAgain').onclick=startGame;
function toMenu(){state='menu';reset();$('over').classList.remove('on');$('pause').classList.remove('on');$('cd').hidden=true;resuming=0;$('hud').style.display='none';$('menu').classList.add('on')}
$('bMenu').onclick=toMenu;

/* --- Jeda --- */
let resuming=0;
function pauseGame(){if(state!=='play')return;state='pause';$('pause').classList.add('on');$('bLanjut').focus()}
function resumeGame(){if(state!=='pause'||resuming)return;$('pause').classList.remove('on');resuming=1;let n=3;const cd=$('cd');
 (function step(){if(state!=='pause'){cd.hidden=true;resuming=0;return}
  if(n>0){SFX.tick();cd.textContent=n--;cd.hidden=false;setTimeout(step,650)}else{SFX.go();cd.hidden=true;resuming=0;state='play'}})()}
$('bPause').onclick=pauseGame;$('bLanjut').onclick=resumeGame;$('bPauseMenu').onclick=toMenu;
$('bPauseSet').onclick=()=>openSet('pause');
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame()});
let _pv=null;function uiTick(){const v=state==='play';if(v!==_pv){_pv=v;$('bPause').hidden=!v}}

/* --- Pengaturan --- */
let setFrom='menu';
function renderSet(){document.querySelectorAll('#set .seg').forEach(seg=>{const k=seg.dataset.k;seg.querySelectorAll('button').forEach(b=>{
  const cur=k==='quality'?String(qI):String(SET[k]);const on=b.dataset.v===cur;b.classList.toggle('g',on);b.classList.toggle('s',!on);b.setAttribute('aria-pressed',on)})})}
function applySet(){const d=document.documentElement;d.dataset.contrast=SET.contrast;d.style.setProperty('--ts',SET.text);d.classList.toggle('calm',!SET.motion);
 musOn=SET.music;$('mute').textContent=musOn?'🎵':'🔇';applyLook()}
function openSet(from){setFrom=from;$(from).classList.remove('on');$('set').classList.add('on');renderSet();$('setX').focus()}
function closeSet(){$('set').classList.remove('on');$(setFrom).classList.add('on')}
document.querySelectorAll('#set .seg button').forEach(b=>b.onclick=()=>{const k=b.parentNode.dataset.k,v=b.dataset.v;
 if(k==='quality')setQ(+v);else{SET[k]=v==='true'?true:v==='false'?false:k==='text'?+v:v;saveSet();applySet()}renderSet()});
$('bSet').onclick=()=>openSet('menu');$('setX').onclick=closeSet;

/* --- Keyboard: Esc/P = jeda, 1-4 / A-D = jawab soal --- */
addEventListener('keydown',e=>{const k=e.key;
 if(k==='Escape'){if($('set').classList.contains('on')){closeSet();return}if(state==='play')pauseGame();else if(state==='pause')resumeGame();return}
 if((k==='p'||k==='P')&&!e.target.matches('input,textarea')){if(state==='play')pauseGame();else if(state==='pause'&&!$('set').classList.contains('on'))resumeGame();return}
 if(state==='quiz'&&quizOpen&&k.length===1){const n='1234'.indexOf(k)>=0?'1234'.indexOf(k):'abcd'.indexOf(k.toLowerCase());if(n>=0){const b=$('opts').children[n];if(b)b.click()}}});

/* --- PWA Offline & Tombol Instal --- */
let deferredInstall=null;
if('serviceWorker' in navigator&&location.protocol!=='file:'){
  navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();
  deferredInstall=e;
  const bi=$('bInstall');if(bi)bi.hidden=false;
});
addEventListener('appinstalled',()=>{
  deferredInstall=null;
  const bi=$('bInstall');if(bi)bi.hidden=true;
  toast('📲 Aplikasi wis diinstal!');
});
if($('bInstall'))$('bInstall').onclick=async()=>{
  if(!deferredInstall)return;
  deferredInstall.prompt();
  try{await deferredInstall.userChoice}catch(e){}
  deferredInstall=null;
  $('bInstall').hidden=true;
};

/* --- Mulai --- */
addEventListener('pointerdown',startMusic,{once:true});addEventListener('keydown',startMusic,{once:true});
applySet();setQ(qI);renderSet();
prewarm();
requestAnimationFrame(loop);
if(window.gameReady)gameReady();

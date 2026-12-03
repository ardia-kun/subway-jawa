'use strict';
addEventListener('error',e=>{const d=document.createElement('div');d.style.cssText='position:fixed;left:0;right:0;top:0;z-index:99;background:#b71c1c;color:#fff;padding:10px;font:14px sans-serif';d.textContent='Error: '+e.message+(/THREE|WebGL/i.test(e.message||'')?' — pastikan internet aktif dan WebGL/akselerasi hardware browser menyala.':'');document.body.append(d)});
const $=id=>document.getElementById(id),rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
/* ===== Bank soal ===== */
let best=0;try{best=+localStorage.getItem('bsj_best')||0}catch(e){}
let tt;function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),1900)}
/* ===== Pengaturan pemain (disimpan di localStorage) ===== */
const LOW=(navigator.hardwareConcurrency||4)<=4||(navigator.deviceMemory||4)<=2; /* perangkat kelas bawah */
const SET=Object.assign({music:true,sfx:true,text:1,contrast:'lembut',motion:null},(()=>{try{return JSON.parse(localStorage.getItem('bsj_set'))||{}}catch(e){return {}}})());
if(SET.motion===null)SET.motion=!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function saveSet(){try{localStorage.setItem('bsj_set',JSON.stringify(SET))}catch(e){}}

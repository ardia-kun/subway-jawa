'use strict';
/* ===== Loop ===== */
let last=performance.now(),fAcc=0,fN=0,PR=1;
const QN=['Rendah','Sedang','Tinggi'];let qI=1;try{const s=localStorage.getItem('bsj_q');qI=s!==null?+s:((navigator.hardwareConcurrency||4)<=4||(navigator.deviceMemory||4)<=2?0:1)}catch(e){}
function setQ(i,auto){qI=i;try{localStorage.setItem('bsj_q',i)}catch(e){}PR=[.8,Math.min(devicePixelRatio,1.5),Math.min(devicePixelRatio,2)][i];R.setPixelRatio(PR);resize();sun.castShadow=i>0;OLM.visible=i>0;decor.forEach((g,k)=>{g.visible=i>0||k%2===0});const b=$('bQ');if(b)b.textContent='\u2699\ufe0f Kualitas: '+QN[i];if(auto)toast('Kualitas grafik diturunkan otomatis ke '+QN[i])}
setQ(qI);
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000);last=t;uiTick();fAcc+=dt;if(++fN>=30){if(fAcc/fN>.036&&qI>0)setQ(qI-1,true);fAcc=fN=0}
if(state==='play')update(dt);else if(state==='quiz')tickQuiz(dt);
else if(state==='menu'||state==='over'){const d=6*dt;phase+=dt*4;P.rotation.y=$('kos').classList.contains('on')?Math.sin(performance.now()*.0015)*1.1:0;pose();sleepers.forEach(s=>{s.position.z+=d;if(s.position.z>10)s.position.z-=124.8});decor.forEach(g=>{g.position.z+=d;if(g.position.z>20){g.position.z-=196}});gan.forEach(g=>{g.position.z+=d;if(g.position.z>20)g.position.z-=200});groundTex.offset.y+=d*.1;paddyTex.offset.y+=d*.1}
{const k=Math.min(1,dt*1.2);S.background.lerp(skyT,k);S.fog.color.copy(S.background);sunI.material.color.lerp(sunT,k);hemi.intensity+=(hT*LK.h-hemi.intensity)*k;sun.intensity+=(sT*LK.s-sun.intensity)*k}
clouds.forEach(c=>{c.position.x+=dt*1.2;if(c.position.x>130)c.position.x=-130});police(dt);cy+=((gnd+(py-gnd)*.3)*.85-cy)*Math.min(1,dt*6);shake*=.9;const sk=SET.motion?shake:0;cam.position.set(px*.6+(Math.random()-.5)*sk,5.4+cy+(Math.random()-.5)*sk,8.5);cam.lookAt(px*.4,1.2+cy,-9);R.render(S,cam)}

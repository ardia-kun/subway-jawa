'use strict';
/* ===== Loop ===== */
let last=performance.now(),fAcc=0,fN=0,PR=1,camRoll=0;
const QN=['Rendah','Sedang','Tinggi'];
let qI=1;
try{
  const s=localStorage.getItem('bsj_q');
  qI=s!==null?+s:((navigator.hardwareConcurrency||4)<=4||(navigator.deviceMemory||4)<=2?0:1);
}catch(e){}

function setQ(i,auto){
  qI=i;
  try{localStorage.setItem('bsj_q',i)}catch(e){}
  PR=[.8,Math.min(devicePixelRatio,1.5),Math.min(devicePixelRatio,2)][i];
  R.setPixelRatio(PR);
  resize();
  sun.castShadow=i>0;
  OLM.visible=i>0;
  decor.forEach((g,k)=>{g.visible=i>0||k%2===0});
  const b=$('bQ');
  if(b)b.textContent='\u2699\ufe0f Kualitas: '+QN[i];
  if(auto)toast('Kualitas grafik diturunkan otomatis ke '+QN[i]);
}
setQ(qI);

function loop(t){
  requestAnimationFrame(loop);
  const dt=Math.min(.05,(t-last)/1000);
  last=t;
  uiTick();
  fAcc+=dt;
  if(++fN>=30){
    if(fAcc/fN>.036&&qI>0)setQ(qI-1,true);
    fAcc=fN=0;
  }

  const inKos=$('kos').classList.contains('on');
  if(state==='play'){
    update(dt);
  }else if(state==='quiz'){
    tickQuiz(dt);
    updateWorldVisuals(dt,0);
  }else if(state==='menu'||state==='over'){
    const d=6*dt;
    phase+=dt*4;
    P.rotation.y=inKos?Math.PI+Math.sin(performance.now()*.0018)*.95:0;
    pose();
    sleepers.forEach(s=>{s.position.z+=d;if(s.position.z>10)s.position.z-=129.6});
    decor.forEach(g=>{g.position.z+=d;if(g.position.z>20)g.position.z-=196});
    gan.forEach(g=>{g.position.z+=d;if(g.position.z>20)g.position.z-=200});
    updateWorldVisuals(dt,d);
  }

  /* Smooth Sky & Lighting Theme Transition */
  const k=Math.min(1,dt*1.2);
  S.background.lerp(skyT,k);
  S.fog.color.copy(S.background);
  sunI.material.color.lerp(sunT,k);
  hemi.intensity+=(hT*LK.h-hemi.intensity)*k;
  sun.intensity+=(sT*LK.s-sun.intensity)*k;

  clouds.forEach(c=>{c.position.x+=dt*1.2;if(c.position.x>130)c.position.x=-130});
  police(dt);

  /* Dynamic Camera */
  cy+=((gnd+(py-gnd)*.32)*.85-cy)*Math.min(1,dt*6);
  shake*=.89;
  const sk=SET.motion?shake:0;
  const targetFov=inKos?50:baseFov+(state==='play'&&SET.motion?(pw.jet>0?10:pw.brd>0?6:Math.max(0,(speed-24)*.28)):0);
  if(Math.abs(cam.fov-targetFov)>.05){
    cam.fov+=(targetFov-cam.fov)*Math.min(1,dt*5);
    cam.updateProjectionMatrix();
  }

  if(inKos){
    /* Showcase camera framed so full character stands cleanly below the Kostum modal */
    cam.position.set(0,2.4,6.4);
    cam.lookAt(0,2.55,0);
  }else{
    const camZ=state==='play'&&pw.jet>0?10.2:8.6;
    const camY=state==='play'&&pw.jet>0?6.4:5.4;
    cam.position.set(px*.62+(Math.random()-.5)*sk,camY+cy+(Math.random()-.5)*sk,camZ);
    cam.lookAt(px*.42,1.25+cy,-9.5);
    const targetRoll=state==='play'&&SET.motion?(px-LX[lane])*-.018:0;
    camRoll+=(targetRoll-camRoll)*Math.min(1,dt*10);
    cam.rotation.z+=camRoll;
  }

  R.render(S,cam);
}

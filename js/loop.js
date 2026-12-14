'use strict';
/* ===== Loop ===== */
const clock=new THREE.Clock();let fAcc=0,fN=0,PR=1,camRoll=0;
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

function loop(){
  requestAnimationFrame(loop);
  /* v31: delta time via THREE.Clock, dibatasi 0.1 dtk (jeda tab/pop-up soal tidak membuat dunia meloncat) */
  const dt=Math.min(clock.getDelta(),.1);
  uiTick();
  fAcc+=dt;
  if(++fN>=30){
    if(fAcc/fN>.036&&qI>0)setQ(qI-1,true);
    fAcc=fN=0;
  }

  const inKos=$('kos').classList.contains('on');
  if(state==='play'){
    /* langkah fisika maks 1/20 dtk supaya tabrakan tidak 'tembus' saat FPS rendah */
    let rem=dt;
    do{const h=Math.min(rem,.05);update(h);rem-=h}while(rem>1e-4&&state==='play');
  }else if(state==='quiz'){
    tickQuiz(dt);
    updateWorldVisuals(dt,0);
  }else if(state==='menu'||state==='over'){
    const d=6*dt;
    phase+=dt*4;
    P.rotation.y=0;
    pose(inKos);
    moveSleepers(d);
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
  if(state!=='pause')police(dt);
  if(state!=='play'){
    const rv=$('rageV'),wn=$('warn'),lo=$('leafOv');
    if(rv)rv.classList.remove('on');
    if(wn)wn.classList.remove('on');
    if(lo)lo.style.display='none';
  }else{
    const lo=$('leafOv');
    if(lo&&lo.style.display)lo.style.display='';
  }

  /* Dynamic Camera */
  cy+=((gnd+(py-gnd)*.32)*.85-cy)*Math.min(1,dt*6);
  shake*=.89;
  const sk=SET.motion?shake:0;
  const targetFov=baseFov+(state==='play'&&SET.motion?(pw.jet>0?10:pw.brd>0?6:Math.max(0,(speed-30)*.24)+(rage>0?3:0)):0);
  if(Math.abs(cam.fov-targetFov)>.05){
    cam.fov+=(targetFov-cam.fov)*Math.min(1,dt*5);
    cam.updateProjectionMatrix();
  }

  {
    const camZ=state==='play'&&pw.jet>0?10.2:8.6;
    const camY=state==='play'&&pw.jet>0?6.4:5.4;
    const bump=(state==='play'&&SET.motion&&typeof camBump==='number')?camBump:0;
    cam.position.set(px*.62+(Math.random()-.5)*sk,camY+cy-bump+(Math.random()-.5)*sk,camZ);
    cam.lookAt(px*.42,1.25+cy,-9.5);
    const targetRoll=state==='play'&&SET.motion?(px-LX[lane])*-.018:0;
    camRoll+=(targetRoll-camRoll)*Math.min(1,dt*10);
    cam.rotation.z+=camRoll;
  }

  syncCoins();
  R.render(S,cam);
  /* v21: kotak pratinjau karakter ala inventory Minecraft */
  if(inKos)renderKosPreview(dt);
}

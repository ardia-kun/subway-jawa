'use strict';
/* ===== State ===== */
let state='menu',lane=1,prevLane=1,px=0,py=0,vy=0,rollT=0,speed=30,dist=0,score=0,coinN=0,revives=3,inv=0,rowT=15,phase=0,shake=0,quizT=0,quizMax=15,quizOpen=false,lastQ=-1,curQ=null;
let gnd=0,jumpBuf=0,rollBuf=0,coyoteT=0,wasAir=false,stumbleT=0,combo=0,comboT=0,coinStreak=0,coinStreakT=0,jetCoinT=0,jetLane=1,nextMile=250,slideDustT=0,boardSparkT=0;
let soalStreak=0;
let cpStart=0,squash=0,camBump=0,hornCD=0,warnT=0,beatBest=false;
$('bestS').textContent=best;

let popTimer;
/* v31: timer gameplay terikat 'generasi' permainan; Main Lagi / Menu menaikkan gen sehingga timer lama otomatis batal */
let gen=0;function later(fn,ms){const g=gen;return setTimeout(()=>{if(g===gen)fn()},ms)}
function popText(txt,col='#ffe14d'){
  const e=$('pop');if(!e)return;
  e.textContent=txt;
  e.style.color=col;
  e.classList.remove('on');
  void e.offsetWidth;
  e.classList.add('on');
  clearTimeout(popTimer);
  popTimer=setTimeout(()=>e.classList.remove('on'),950);
}

function scheduleCP(fromDist,level){
  cpStart=fromDist;
  const minGap=340+level*170,maxGap=520+level*260;
  cpAt=fromDist+Math.round(rnd(minGap,maxGap));
  nextCP=cpAt-120;
}

/* v24: Daun menutupi seluruh layar POV secara realistis saat angin kencang */
let leafClearT=0;
const LEAF_PALS=[
  ['#4caf50','#2e7d32','#1b5e20','#a5d6a7'],
  ['#689f38','#33691e','#1e4620','#c5e1a5'],
  ['#7cb342','#558b2f','#33691e','#dce775'],
  ['#558b2f','#2e7d32','#1b4d20','#aed581'],
  ['#8d6e63','#5d4037','#3e2723','#d7ccc8']
];
function mkLeafSvg(pal,wide,id){
  const [c1,c2,str,vein]=pal,gid='lg'+id;
  if(wide){
    /* Daun pisang lebar realistis dengan gradasi & tulang daun */
    return '<svg viewBox="0 0 260 150" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="'+c1+'"/><stop offset="100%" stop-color="'+c2+'"/></linearGradient></defs><path d="M8 76 C52 10 176 2 252 72 C182 146 56 142 8 76 Z" fill="url(#'+gid+')" stroke="'+str+'" stroke-width="5"/><path d="M10 76 Q132 70 246 72" fill="none" stroke="'+vein+'" stroke-width="5" stroke-linecap="round"/><path d="M56 74 L82 28 M94 72 L124 18 M136 71 L168 18 M178 71 L206 32 M64 76 L92 124 M106 75 L136 132 M148 74 L178 130 M188 73 L212 114" stroke="'+vein+'" stroke-width="3" stroke-linecap="round" opacity=".7"/></svg>';
  }
  /* Daun jati / ketapang besar realistis */
  return '<svg viewBox="0 0 220 180" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="'+c1+'"/><stop offset="100%" stop-color="'+c2+'"/></linearGradient></defs><path d="M12 92 C36 14 140 4 210 88 C148 174 44 166 12 92 Z" fill="url(#'+gid+')" stroke="'+str+'" stroke-width="5"/><path d="M12 92 Q112 88 202 88" fill="none" stroke="'+vein+'" stroke-width="5" stroke-linecap="round"/><path d="M56 90 L84 36 M98 88 L128 28 M142 88 L168 42 M64 92 L92 146 M108 90 L138 152 M148 89 L172 136" stroke="'+vein+'" stroke-width="3" stroke-linecap="round" opacity=".7"/></svg>';
}
function clearPovLeaves(graceful){
  const ov=$('leafOv');if(!ov)return;
  clearTimeout(leafClearT);
  ov.classList.remove('on');
  if(graceful&&ov.children.length){
    [...ov.children].forEach(el=>el.classList.add('drop'));
    leafClearT=setTimeout(()=>{ov.innerHTML=''},700);
  }else{
    ov.innerHTML='';
  }
}
function spawnPovLeaves(dir){
  const ov=$('leafOv');if(!ov)return;
  clearPovLeaves(false);
  /* 13 daun besar berlapis menutupi seluruh layar (sudut, tepi, dan tengah) */
  const spots=[
    [12,15],[50,12],[88,15],
    [10,50],[36,42],[64,44],[90,50],
    [14,86],[50,88],[86,86],
    [28,68],[72,68],[50,52]
  ].sort(()=>Math.random()-.5);
  spots.forEach(([lx,ly],idx)=>{
    const el=document.createElement('div');
    el.className='pov-leaf';
    el.innerHTML=mkLeafSvg(pick(LEAF_PALS),idx%2===0,idx);
    const rot=rnd(-65,65),vm=Math.round(rnd(54,84));
    el.style.left=(lx+rnd(-6,6))+'%';
    el.style.top=(ly+rnd(-6,6))+'%';
    el.style.setProperty('--w',vm+'vmax');
    el.style.setProperty('--r',rot+'deg');
    el.style.setProperty('--r0',(rot-dir*60)+'deg');
    el.style.setProperty('--sx',(-dir*70)+'vw');
    el.style.setProperty('--sy',rnd(-25,20)+'vh');
    el.style.setProperty('--dx',(dir*rnd(35,60))+'vw');
    el.style.setProperty('--dr',(dir*rnd(55,110))+'deg');
    ov.append(el);
    setTimeout(()=>{if(el.parentNode)el.classList.add('in')},idx*26+15);
  });
  setTimeout(()=>{if(ov.children.length)ov.classList.add('on')},120);
}

function reset(){
  gen++;clearAll();
  lane=prevLane=1;px=py=vy=rollT=dist=score=coinN=inv=0;
  speed=30;revives=3;rowT=15;
  P.rotation.set(0,0,0);P.scale.set(1,1,1);P.visible=true;
  qz=5;qx=0;qy=0;gnd=0;cy=0;
  jumpBuf=rollBuf=coyoteT=stumbleT=combo=comboT=coinStreak=coinStreakT=jetCoinT=0;
  squash=camBump=hornCD=warnT=0;beatBest=best<=0;
  rage=0;rageMax=8;rageVis=0;rageCD=rnd(18,28);
  windT=0;windMax=4;windCD=rnd(22,34);windDropping=false;clearPovLeaves(false);
  wasAir=false;jetLane=1;nextMile=250;
  cpMode=false;lvl=0;soalBenar=0;soalStreak=0;
  scheduleCP(0,0);
  theme(0);
  const rv=$('rageV'),wn=$('warn');
  if(rv)rv.classList.remove('on');
  if(wn)wn.classList.remove('on');
  gate.visible=false;gate.userData.t=0;
  for(const k in pw)pw[k]=0;
}

function startGame(){
  if(!readId())return;
  if(!BANK.length){toast('Soal belum dimuat. Pastikan soal.csv ada di repository.');loadBank().catch(()=>{});return}
  if(document.activeElement)document.activeElement.blur();
  ac();reset();
  $('menu').classList.remove('on');
  $('over').classList.remove('on');
  $('hud').style.display='block';
  state='play';
}

function mv(d){
  const n=Math.max(0,Math.min(2,lane+d));
  if(n!==lane){prevLane=lane;lane=n;SFX.move()}
}
function doJump(){
  const sup=pw.sn>0;
  vy=sup?17.5:13.0;
  rollT=0;jumpBuf=0;coyoteT=0;
  squash=.22;buzz(12);
  SFX.jump(sup);
  FX.dust(px,py,0,sup?9:5);
}
function jump(){
  if(pw.jet>0)return;
  if(py<gnd+.1||coyoteT>0)doJump();
  else jumpBuf=.14;
}
function roll(){
  if(pw.jet>0)return;
  if(py<gnd+.1){
    if(rollT<=0)SFX.slide();
    rollT=.68;rollBuf=0;buzz(15);
    FX.dust(px,py,0,4);
  }else{
    vy=Math.min(vy,-27);
    rollBuf=.22;
  }
}

addEventListener('keydown',e=>{
  if(state!=='play')return;
  const k=e.key;
  if(e.repeat){if([' ','ArrowUp','ArrowDown'].includes(k))e.preventDefault();return}
  if(k==='ArrowLeft'||k==='a'||k==='A')mv(-1);
  else if(k==='ArrowRight'||k==='d'||k==='D')mv(1);
  else if(k==='ArrowUp'||k==='w'||k==='W'||k===' ')jump();
  else if(k==='ArrowDown'||k==='s'||k==='S')roll();
  if([' ','ArrowUp','ArrowDown'].includes(k))e.preventDefault();
});

/* Swipe responsif: dibaca saat jari bergerak, SATU aksi per geseran (angkat jari untuk geseran berikutnya). Ambang: SWIPE_MIN px atau 8,5% sisi layar terpendek */
let tx=0,ty=0,tid=null,sw=false;
const SWIPE_MIN=34;
const cv=$('c');
function swipeDir(dx,dy,T){const ax=Math.abs(dx),ay=Math.abs(dy),m=Math.max(ax,ay),n=Math.min(ax,ay);if(m<T||(m<T*2&&m<n*1.35))return null;return ax>ay?(dx>0?'R':'L'):(dy<0?'U':'D')}
cv.addEventListener('touchstart',e=>{const t=e.changedTouches[0];tid=t.identifier;tx=t.clientX;ty=t.clientY;sw=false;ac()},{passive:true});
cv.addEventListener('touchmove',e=>{
  if(state!=='play'||tid===null||sw)return;
  for(const t of e.changedTouches){
    if(t.identifier!==tid)continue;
    const k=swipeDir(t.clientX-tx,t.clientY-ty,Math.max(SWIPE_MIN,Math.min(innerWidth,innerHeight)*.085));
    if(k){sw=true;if(k==='L')mv(-1);else if(k==='R')mv(1);else if(k==='U')jump();else roll()}
  }
},{passive:true});
const tEnd=e=>{for(const t of e.changedTouches)if(t.identifier===tid)tid=null};
cv.addEventListener('touchend',tEnd,{passive:true});
cv.addEventListener('touchcancel',tEnd,{passive:true});

function pose(idle){
  const now=performance.now();
  const air=py>gnd+.08,s=Math.sin(phase);
  const j=pw.jet>0&&!idle,b=pw.brd>0&&!j&&!idle;
  const hoverOff=b?.32+Math.sin(now*.01)*.06:0;
  const bank=(px-LX[lane]);
  P.position.set(px,py+hoverOff+(idle||air||rollT>0||b||j?0:Math.abs(s)*.08)+(j?Math.sin(now*.005)*.14:0),0);

  const w=Math.sin(now*.012)*.15;
  armL.rotation.y=armR.rotation.y=0;
  legL.rotation.z=legR.rotation.z=0;
  if(idle){
    /* Pose santai untuk pratinjau Kostum: napas & ayunan tangan lembut */
    const br=Math.sin(now*.0025);
    legL.rotation.x=legR.rotation.x=0;
    legL.rotation.z=-.04;legR.rotation.z=.04;
    armL.rotation.x=br*.06;armR.rotation.x=-br*.06;
    armL.rotation.z=-.1-br*.03;armR.rotation.z=.1+br*.03;
    P.scale.set(1,1+br*.012,1);
    P.rotation.x=0;P.rotation.z=0;
  }else if(b){
    /* Cool surfer stance on Hoverboard */
    legL.rotation.x=-.25;legR.rotation.x=.25;
    armL.rotation.x=-.2;armR.rotation.x=.2;
    armL.rotation.z=-.55;armR.rotation.z=.55;
  }else if(j){
    /* Pose terbang jetpack aerodinamis: condong ke depan, kaki menjuntai ke belakang, tangan terentang seimbang */
    const kick=Math.sin(now*.018)*.12;
    legL.rotation.x=-.26+kick;legR.rotation.x=-.52-kick;
    legL.rotation.z=-.07;legR.rotation.z=.07;
    armL.rotation.x=-.42+w*.18;armR.rotation.x=-.42-w*.18;
    armL.rotation.z=-.58-bank*.06;armR.rotation.z=.58-bank*.06;
  }else{
    legL.rotation.x=air?-.6:s*.92;
    legR.rotation.x=air?.5:-s*.92;
    armL.rotation.x=air?-2.4:-s*.92;
    armR.rotation.x=air?-2.4:s*.92;
    armL.rotation.z=0;
    armR.rotation.z=0;
  }
  if(!idle){
    if(rollT>0)P.scale.set(1.12,.5,1.12);
    else if(!j){const sy=1+squash,sxz=1-squash*.55;P.scale.set(sxz,sy,sxz)}
    else P.scale.set(1,1,1);
    P.rotation.x+=((j?-.58:rollT>0?.38:0)-P.rotation.x)*.2;
    P.rotation.z=bank*.14+(j?Math.sin(now*.004)*.07+bank*.14:b?bank*.08:0);
  }
  P.visible=inv>0&&!idle?Math.floor(inv*12)%2===0:true;

  /* Power-up visual attachments */
  jetM.visible=j;
  if(j){
    const fls=1+Math.random()*.95;
    jetM.children[2].scale.y=jetM.children[3].scale.y=fls;
    jetCore[0].scale.y=jetCore[1].scale.y=.75+Math.random()*.7;
  }

  shieldM.visible=pw.shd>0;
  if(pw.shd>0){
    shieldM.rotation.y=now*.003;
    const pulse=1+Math.sin(now*.008)*.04;
    shieldM.scale.setScalar(pulse);
  }

  boardM.visible=b;
  if(b)boardM.position.y=-.08;

  magRing.visible=pw.mag>0;
  if(pw.mag>0){
    magRing.rotation.z=now*.005;
    magRing.scale.setScalar(1+Math.sin(now*.01)*.1);
  }

  shoeL.visible=shoeR.visible=pw.sn>0;

  x2Aura.visible=pw.x2>0;
  if(pw.x2>0){
    x2Aura.rotation.y=now*.006;
    x2Aura.position.y=2.82+Math.sin(now*.008)*.12;
  }

  /* Grounded blob shadow */
  const hAbove=Math.max(0,py-gnd);
  playerShadow.position.set(px,gnd+.2,0);
  const shScale=Math.max(.35,1-hAbove*.11);
  playerShadow.scale.setScalar(shScale);
  playerShadow.material.opacity=Math.max(.12,.6-hAbove*.08);
}

/* v31: HUD hanya menyentuh DOM kalau nilainya berubah (hindari layout/reflow & alokasi string tiap frame) */
const _hc={},_he={};
function setT(id,v){if(_hc[id]!==v){_hc[id]=v;(_he[id]||(_he[id]=$(id))).textContent=v}}
let _pwHtml='';
function hud(){
  setT('sc',Math.floor(score));
  setT('dm',Math.floor(dist)+' m · 📍 '+Math.max(0,Math.ceil(cpAt-dist))+' m · Lv '+(lvl+1)+(combo>1?' · 🔥x'+combo:''));
  setT('cn',coinN);
  setT('hr',revives>0?'❤️'.repeat(revives):'—');
  const cb=$('cpBar');
  if(cb){
    const pct=Math.max(0,Math.min(100,(dist-cpStart)/Math.max(1,cpAt-cpStart)*100));
    const pw_=pct.toFixed(1)+'%';if(_hc.cbw!==pw_){_hc.cbw=pw_;cb.firstChild.style.width=pw_}
    const nr=cpAt-dist<80;if(_hc.cbn!==nr){_hc.cbn=nr;cb.classList.toggle('near',nr)}
  }
  let anyPw=false;for(const k in pw)if(pw[k]>0){anyPw=true;break}
  const pwEl=_he.pw||(_he.pw=$('pw'));
  if(!anyPw&&!(rage>0)&&!(windT>0)){
    if(_pwHtml){_pwHtml='';pwEl.innerHTML=''}
  }else{
    let html='';
    if(rage>0){
      const rpct=Math.round(Math.max(0,Math.min(100,rage/Math.max(1,rageMax)*100)));
      html+='<span class="pill rage">🔥 Murka '+Math.ceil(rage)+'s<i style="width:'+rpct+'%;background:#ff3d00"></i></span>';
    }
    if(windT>0){
      const wpct=Math.round(Math.max(0,Math.min(100,windT/Math.max(1,windMax)*100)));
      html+='<span class="pill wind">🍃 Angin '+Math.ceil(windT)+'s<i style="width:'+wpct+'%;background:#66bb6a"></i></span>';
    }
    for(const k in pw){
      if(!(pw[k]>0))continue;
      const pct=Math.round(Math.max(0,Math.min(100,pw[k]/IT[k].t*100)));
      const hex='#'+IT[k].c.toString(16).padStart(6,'0');
      html+='<span class="pill">'+IT[k].i+' '+Math.ceil(pw[k])+'s<i style="width:'+pct+'%;background:'+hex+'"></i></span>';
    }
    if(html!==_pwHtml){_pwHtml=html;pwEl.innerHTML=html}
  }
  const rv=$('rageV'),wn=$('warn');
  if(rv)rv.classList.toggle('on',rage>0&&state==='play');
  if(wn)wn.classList.toggle('on',warnT>0&&state==='play');
}

function absorbHit(kind){
  if(kind==='shd'){
    pw.shd=0;
    FX.burst(px,py+1.2,0,0x26c6da,22);
    toast('🛡️ Perisai Nahan Tabrakan!');
    popText('🛡️ AMAN!','#40c4ff');
  }else{
    pw.brd=0;
    FX.burst(px,py+.6,0,0xff8f00,22);
    toast('🛹 Papan Batik Nylametake!');
    popText('🛹 SELAMET!','#ffd54f');
  }
  SFX.shieldBreak();
  buzz([30,20,40]);
  shake=.55;
  clearAhead();
  inv=2.2;
  stumbleT=0;
  if(SET.motion)$('flash').animate([{opacity:.45,background:'#40c4ff'},{opacity:0,background:'#f33'}],{duration:450});
}

function update(dt){
  const slowMul=pw.slw>0?.7:1;
  const brdBoost=pw.brd>0?3:0;
  const jetBoost=pw.jet>0?7:0;
  const rageBoost=rage>0?2.5:0;
  const rawSpeed=Math.min(30+lvl*3.5+dist/75,52+lvl*3.5)+brdBoost+jetBoost+rageBoost;
  speed=rawSpeed*slowMul;
  const d=speed*dt;
  dist+=d;
  /* Score runs at full speed even during slow-mo! */
  score+=(rawSpeed*dt)*(pw.x2>0?.8:.4)*(rage>0?1.25:1);

  if(!beatBest&&score>best){
    beatBest=true;
    SFX.record();buzz([20,20,40]);
    FX.burst(px,py+1.5,0,0xffe14d,20);
    popText('🏆 REKOR ANYAR!','#ffe14d');
    toast('🏆 Biji paling dhuwur anyar!');
  }

  if(dist>=nextMile){
    popText('🏁 '+nextMile+' m!','#69f0ae');
    nextMile+=250;
  }

  const pj=pw.jet>0;
  for(const k in pw)if(pw[k]>0)pw[k]=Math.max(0,pw[k]-dt);
  if(pj&&pw.jet<=0)inv=Math.max(inv,2.2);

  /* Mode Murka polisi */
  if(rage>0){
    rage-=dt;
    if(rage<=0){
      rage=0;
      rageCD=Math.max(14,rnd(24,38)-lvl*2.5);
      const rPts=75*(pw.x2>0?2:1);
      score+=rPts;
      SFX.rageEnd();
      popText('😅 LOLOS MURKA! +'+rPts,'#69f0ae');
    }
  }else if(pw.jet<=0&&inv<=0&&dist>80){
    rageCD-=dt;
    if(rageCD<=0){
      rage=rageMax=rnd(6.5,9.5)+Math.min(3,lvl*.6);
      SFX.rage();buzz([40,30,80]);
      shake=Math.max(shake,.4);
      toast('🔥 PULISI NESU! Ati-ati aja kesenggol!');
      popText('🔥 PULISI MURKA!','#ff5722');
    }
  }

  /* v23: Angin kencang + daun menutupi POV selama beberapa detik */
  if(windT>0){
    windT-=dt;
    if(windT<=.7&&!windDropping){
      windDropping=true;
      clearPovLeaves(true);
    }
    if(windT<=0){
      windT=0;
      windCD=Math.max(16,rnd(26,40)-lvl*2);
      const wPts=40*(pw.x2>0?2:1);
      score+=wPts;
      popText('🍃 ANGIN LIWAT! +'+wPts,'#a5d6a7');
    }
  }else if(pw.jet<=0&&inv<=0&&dist>120){
    windCD-=dt;
    if(windCD<=0){
      if(pw.shd>0){
        windCD=rnd(18,28);
        SFX.wind();
        toast('🛡️ Perisai Keris nangkis godhong angin!');
        popText('🛡️ KEBAL ANGIN!','#40c4ff');
      }else{
        windDir=Math.random()<.5?1:-1;
        windMax=windT=SET.motion?rnd(2.6,3.6):2.2;
        windDropping=false;
        spawnPovLeaves(windDir);
        SFX.wind();
        later(()=>{if(state==='play'&&windT>0)SFX.leafSplat()},160);
        buzz([20,20,30]);
        toast('🍃 Angin gedhe! Godhong nutupi layar!');
        popText('🍃 ANGIN KENCENG!','#a5d6a7');
      }
    }
  }

  /* Spawn sky coin highway during Jetpack */
  if(pw.jet>0){
    jetCoinT-=d;
    if(jetCoinT<=0){
      jetLane=Math.max(0,Math.min(2,jetLane+pick([-1,0,1])));
      spawnSkyCoins(-112,jetLane);
      jetCoinT=24;
    }
  }

  /* Checkpoint Pos Soal Gate (singleton reused) */
  if(dist>=nextCP){nextCP=1e9;gate.position.z=-120;gate.userData.t=0;gate.visible=true}
  if(gate.visible){
    gate.position.z+=d;
    if(!gate.userData.t&&gate.position.z>=0){gate.userData.t=1;cpQuiz();return}
    if(gate.position.z>25)gate.visible=false;
  }

  rowT-=d;
  for(let i=0;i<3;i++)busy[i]-=d;
  if(rowT<=0){
    const patLen=spawnRow();
    rowT=patLen>0?patLen+14:Math.max(15,rnd(23,30)-lvl*1.8)+speed*.34;
  }

  /* Timers */
  if(jumpBuf>0)jumpBuf-=dt;
  if(rollBuf>0)rollBuf-=dt;
  if(stumbleT>0)stumbleT-=dt;
  if(hornCD>0)hornCD-=dt;
  if(warnT>0)warnT-=dt;
  if(comboT>0){comboT-=dt;if(comboT<=0)combo=0}
  if(coinStreakT>0){coinStreakT-=dt;if(coinStreakT<=0)coinStreak=0}
  squash+=(0-squash)*Math.min(1,dt*14);
  camBump*=Math.pow(.04,dt);

  /* Physics: Ground, Coyote Time, Jump Buffer, Fast-Fall Roll */
  const prevGnd=gnd;
  gnd=groundAt();
  if(pw.jet>0){
    py+=(5.5-py)*Math.min(1,dt*4.5);
    vy=0;wasAir=false;coyoteT=0;
  }else{
    if(py<=prevGnd+.08&&gnd<prevGnd&&vy<=0)coyoteT=.09;
    else if(coyoteT>0)coyoteT-=dt;
    vy-=35*dt;
    py+=vy*dt;
    if(py<=gnd){
      if(wasAir){
        SFX.land();
        squash=-.22;
        camBump=Math.max(camBump,Math.min(.32,Math.abs(vy)*.01));
        FX.dust(px,gnd,0,5);
        if(rollBuf>0){rollT=.58;rollBuf=0;SFX.slide()}
      }
      py=gnd;vy=0;wasAir=false;
      if(jumpBuf>0)doJump();
    }else{
      wasAir=true;
    }
  }

  px+=(LX[lane]-px)*Math.min(1,dt*17.5);
  if(rollT>0){
    rollT-=dt;
    slideDustT-=dt;
    if(slideDustT<=0&&py<=gnd+.1){slideDustT=.08;FX.dust(px,py,0,2)}
  }
  if(pw.brd>0&&pw.jet<=0){
    boardSparkT-=dt;
    if(boardSparkT<=0){
      boardSparkT=.06;
      FX.spawn(px+rnd(-.3,.3),py+.15,.7,pick([0xffd54f,0x40c4ff]),rnd(-.8,.8),rnd(.3,1.2),speed*.35,.28,.8,2);
    }
  }
  if(inv>0)inv-=dt;
  phase+=dt*speed*.55;

  const ph=rollT>0?.8:1.9;
  pose();

  /* Obstacles collision + Stumble + Near-Miss */
  for(let i=obs.length-1;i>=0;i--){
    const o=obs[i],p=o.m.position;
    p.z+=(speed+o.vz*slowMul)*dt;
    if(p.z>16+o.hd){releaseObs(o);obs.splice(i,1);continue}

    /* Telegraph oncoming moving trains/carts/andong */
    if(!o.horn&&o.vz>0&&p.z+(o.t==='mtrain'?o.hd-20:0)>-72&&p.z+(o.t==='mtrain'?o.hd-20:0)<-22&&Math.abs(p.x-LX[lane])<1.5){
      o.horn=true;
      const wn=$('warn');
      if(wn)wn.textContent=o.t==='mtrain'?'⚠️ SEPUR CEPET!':o.t==='andong'?'⚠️ ANDONG!':'⚠️ GEROBAK!';
      warnT=.9;
      if(hornCD<=0){if(o.t==='andong')SFX.bell();else SFX.horn();hornCD=2.5}
    }

    /* Desir angin saat kereta/gerobak panjang melintas di jalur sebelah */
    if(!o.ww&&o.hd>=5&&p.z+o.hd>-2){o.ww=true;const dx=p.x-px;if(Math.abs(dx)>1.8&&Math.abs(dx)<5.2)SFX.whoosh(dx/5,o.vz>0?.2:.1)}

    /* Near-miss detection when cleanly clearing low/drum/barrier/cart/high/gapura obstacles */
    if(!o.nm&&pw.jet<=0&&p.z>o.hd+.2&&p.z<o.hd+3.5&&Math.abs(p.x-px)<1.2){
      const clearedOver=(o.t==='low'||o.t==='drum'||o.t==='barrier'||o.t==='cart')&&py>=o.y1-.1;
      const clearedUnder=(o.t==='high'||o.t==='gapura')&&rollT>0;
      if(clearedOver||clearedUnder){
        o.nm=true;
        combo++;comboT=4.5;
        const pts=(25+Math.min(combo,5)*5)*(pw.x2>0?2:1);
        score+=pts;
        SFX.nearMiss();
        popText((clearedUnder?'SLIDE MANTAP! +':'LOMPAT KEREN! +')+pts,'#69f0ae');
      }
    }

    /* Last-second lane-dodge near-miss */
    if(!o.nm&&pw.jet<=0&&Math.abs(px-LX[lane])>.35&&lane!==prevLane&&Math.abs(p.x-LX[prevLane])<.6&&p.z>-o.hd-6&&p.z<o.hd+1.2){
      o.nm=true;
      combo++;comboT=4.5;
      const pts=(20+Math.min(combo,6)*5)*(pw.x2>0?2:1);
      score+=pts;
      SFX.nearMiss();
      popText('⚡ MEPET! +'+pts,'#40c4ff');
    }

    if(inv<=0&&pw.jet<=0&&Math.abs(p.z)<o.hd+.35+speed*dt*.48&&Math.abs(p.x-px)<o.hw+.18&&py<o.y1&&py+ph>o.y0){
      /* Glancing side-bump on train/andong while switching lanes = Stumble! */
      const isSideBump=(o.t==='train'||o.t==='wagon'||o.t==='mtrain'||o.t==='short'||o.t==='andong')&&Math.abs(px-LX[lane])>.42&&lane!==prevLane&&p.z>-o.hd+.6;
      if(isSideBump&&stumbleT<=0){
        lane=prevLane;
        stumbleT=4.0;
        shake=.35;
        SFX.stumble();buzz(35);
        FX.dust(px,py+.8,0,8);
        popText('⚠️ KESENGGOL!','#ffab40');
        if(rage<=0&&rageCD<10)rageCD=0;
        continue;
      }
      /* Shield or Hoverboard absorbs crash! */
      if(pw.shd>0){absorbHit('shd');return}
      if(pw.brd>0){absorbHit('brd');return}
      crash();return;
    }
  }

  /* Coins collection (pooled) */
  for(let i=coins.length-1;i>=0;i--){
    const c=coins[i];
    c.position.z+=d;
    c.rotation.y+=dt*5;
    if(pw.mag>0&&c.position.z>-22&&c.position.z<3.5){
      const k=Math.min(1,dt*11);
      c.position.x+=(px-c.position.x)*k;
      c.position.y+=(py+1.0-c.position.y)*k;
      c.position.z+=(0-c.position.z)*k;
    }
    if(c.position.z>8){releaseCoin(c);coins.splice(i,1);continue}
    if(Math.abs(c.position.z)<.95&&Math.abs(c.position.x-px)<.95&&(pw.jet>0||Math.abs(c.position.y-(py+ph/2))<1.35)){
      FX.coin(c.position.x,c.position.y,c.position.z);
      releaseCoin(c);coins.splice(i,1);
      coinN++;
      coinStreak++;coinStreakT=.9;
      score+=pw.x2>0?20:10;
      SFX.coin(coinStreak);
    }
  }

  /* Power-up Items collection (pooled) */
  const nowS=performance.now()*.003;
  for(let i=items.length-1;i>=0;i--){
    const c=items[i];
    c.position.z+=d;
    c.rotation.y+=dt*3.2;
    c.position.y=c.userData.baseY+Math.sin(nowS+c.userData.ph)*.2;
    if(c.position.z>8){releaseItem(c);items.splice(i,1);continue}
    if(Math.abs(c.position.z)<1.15&&Math.abs(c.position.x-px)<1.05&&(pw.jet>0||Math.abs(c.position.y-(py+ph/2))<1.45)){
      const k=c.userData.k;
      FX.item(c.position.x,c.position.y,c.position.z,IT[k].c);
      releaseItem(c);items.splice(i,1);
      if(k==='cbg'){
        const bonus=pw.x2>0?50:25;
        coinN+=25;
        score+=bonus*10;
        SFX.coinBag();
        toast('💰 Peti Koin! +25 Koin');
        popText('💰 +25 KOIN!','#ffe14d');
      }else{
        pw[k]=IT[k].t;
        if(k==='jet'){shake=.4;vy=0;jetCoinT=0;jetLane=lane}
        if(k==='slw')SFX.slowMo();else SFX.powerup();
        toast(IT[k].i+' '+IT[k].n+'!');
        popText(IT[k].i+' '+IT[k].n.toUpperCase()+'!','#ffffff');
      }
    }
  }

  moveSleepers(d);
  decor.forEach(g=>{g.position.z+=d;if(g.position.z>20){g.position.z-=196;g.position.x=g.userData.s*rnd(g.userData.a,g.userData.b)}});
  gan.forEach(g=>{g.position.z+=d;if(g.position.z>20)g.position.z-=200});
  updateWorldVisuals(dt,d);
  puff(dt);
  hud();
}

/* ===== Tabrakan & kuis (TIDAK DIUBAH sistem soalnya) ===== */
function crash(){state='quiz';rage=0;windT=0;clearPovLeaves(false);SFX.hit();later(()=>SFX.whistle(),320);buzz([80,40,100]);shake=.7;SET.motion&&$('flash').animate([{opacity:.75},{opacity:0}],{duration:700});const rv=$('rageV'),wn=$('warn');if(rv)rv.classList.remove('on');if(wn)wn.classList.remove('on');P.rotation.x=-1.35;P.position.y=.4;P.visible=true;
later(()=>{if(revives>0)showQuiz();else over()},750)}
function cpQuiz(){state='quiz';cpMode=true;rage=0;windT=0;clearPovLeaves(false);const rv=$('rageV'),wn=$('warn');if(rv)rv.classList.remove('on');if(wn)wn.classList.remove('on');SFX.ok();toast('📍 Pos Soal!');shake=.2;later(showQuiz,600)}
let BANK=[],curKey=0,recent=[];
function parseCSV(t){t=t.replace(/^\ufeff/,'');const f=t.split(/\r?\n/)[0],d=(f.match(/;/g)||[]).length>(f.match(/,/g)||[]).length?';':',',rows=[];let r=[],c='',q=false;
for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}else if(ch==='"')q=true;else if(ch===d){r.push(c);c=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(c);c='';rows.push(r);r=[]}else c+=ch}
if(c||r.length){r.push(c);rows.push(r)}return rows}
function loadBank(){return fetch(SOAL_URL+'?v='+Date.now()).then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>{const rows=parseCSV(t);rows.shift();
BANK=rows.map(r=>({paket:(r[0]||'').trim()||'Umum',q:(r[1]||'').trim(),o:[r[2],r[3],r[4],r[5]].map(s=>(s||'').trim()),a:'ABCD'.indexOf((r[6]||'').trim().toUpperCase())})).filter(x=>x.q&&x.a>=0&&x.o.every(Boolean));if(!BANK.length)throw 0;
const sel=$('pkSel');sel.innerHTML='<option>Semua</option>';[...new Set(BANK.map(x=>x.paket))].forEach(p=>{const o=document.createElement('option');o.textContent=o.value=p;sel.append(o)});sel.value=paketSoal;if(sel.value!==paketSoal)setPaket('Semua')})}
function showQuiz(){document.querySelector('#quiz h2').textContent=cpMode?'\ud83d\udccd Pos Soal! Jawab untuk lanjut':'\ud83d\udca5 Tabrakan! Jawab untuk bangkit';
const pool=BANK.filter(x=>paketSoal==='Semua'||x.paket===paketSoal);let c=pool.filter(x=>!recent.includes(x));if(!c.length)c=pool;if(!c.length){over();return}
const x=pick(c);recent.push(x);if(recent.length>5)recent.shift();curQ=x;const ord=[0,1,2,3].sort(()=>Math.random()-.5);curKey=ord.indexOf(x.a);
quizMax=quizT=cpMode?Math.max(8,15-lvl):[0,10,12,15][revives];$('tbar').firstChild.style.width='100%';
$('qtext').textContent=x.q;$('qch').textContent=(cpMode?'\ud83d\udccd Pos Soal: jawab benar untuk lanjut':'Kesempatan bangun tersisa: '+revives)+' \u00b7 Waktu '+quizMax+' detik';
const box=$('opts');box.innerHTML='';ord.forEach((oi,k)=>{const b=document.createElement('button'),n=document.createElement('b'),s=document.createElement('span');n.textContent='ABCD'[k];s.textContent=x.o[oi];b.className='opt';b.dataset.k=k;b.append(n,s);b.onclick=()=>answer(k,b);box.append(b)});
quizOpen=true;$('quiz').classList.add('on')}
function mark(){[...$('opts').children].forEach(b=>{b.disabled=true;if(+b.dataset.k===curKey)b.classList.add('good')})}
function answer(k,b){if(!quizOpen)return;quizOpen=false;mark();if(k===curKey){soalBenar++;soalStreak++;const bonus=Math.min(soalStreak,5)*25;score+=bonus;SFX.ok();toast(soalStreak>1?'Leres! \ud83d\udd25 Beruntun x'+soalStreak+' (+'+bonus+' skor)':'Leres! Bener banget! \ud83c\udf89');later(revive,1000)}else{soalStreak=0;b.classList.add('bad');SFX.bad();toast('Lepat! Jawaban salah \ud83d\ude22');later(over,1800)}}
function revive(){$('quiz').classList.remove('on');jumpBuf=rollBuf=stumbleT=0;if(cpMode){cpMode=false;lvl++;theme(lvl);clearAhead();inv=3;if(revives<3){revives++;later(()=>{if(state==='play')popText('\u2764\ufe0f +1 kesempatan!','#ff8a80')},1000)}scheduleCP(dist,lvl);SFX.levelUp();SFX.firework();buzz([25,25,50]);const bn=THEMES[biomeCur].name;popText('⬆️ LV '+(lvl+1)+' · '+bn,'#ffe14d');toast('⬆️ Level '+(lvl+1)+' ('+bn+') · Pos Soal ±'+Math.round(cpAt-dist)+' m');FX.firework(px-3,6.5,-14,0xffe14d);later(()=>FX.firework(px+3.2,7.2,-18,0xff5252),180);later(()=>FX.firework(px,8.0,-22,0x40c4ff),360)}else{revives--;clearAhead();inv=3;vy=py=rollT=0;P.rotation.x=0}state='play';hud()}
function over(){state='over';windT=0;clearPovLeaves(false);submitScore();$('oQ').textContent=soalBenar;quizOpen=false;$('quiz').classList.remove('on');$('hud').style.display='none';const rv=$('rageV'),wn=$('warn');if(rv)rv.classList.remove('on');if(wn)wn.classList.remove('on');const s=Math.floor(score);if(s>best){best=s;try{localStorage.setItem('bsj_best',s)}catch(e){}}
$('oS').textContent=s;$('oC').textContent=coinN;$('oD').textContent=Math.floor(dist);$('oB').textContent=best;$('bestS').textContent=best;$('over').classList.add('on')}
function tickQuiz(dt){if(!quizOpen)return;quizT-=dt;$('tbar').firstChild.style.width=Math.max(0,quizT/quizMax*100)+'%';$('tbar').firstChild.style.background=quizT<4?'#e53935':'#43a047';
if(quizT<=0){quizOpen=false;mark();SFX.bad();toast('Waktu habis! ⏰');later(over,1800)}}

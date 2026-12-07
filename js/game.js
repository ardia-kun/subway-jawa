'use strict';
/* ===== State ===== */
let state='menu',lane=1,prevLane=1,px=0,py=0,vy=0,rollT=0,speed=16,dist=0,score=0,coinN=0,revives=3,inv=0,rowT=20,phase=0,shake=0,quizT=0,quizMax=15,quizOpen=false,lastQ=-1,curQ=null;
let gnd=0,jumpBuf=0,rollBuf=0,coyoteT=0,wasAir=false,stumbleT=0,combo=0,comboT=0,coinStreak=0,coinStreakT=0,jetCoinT=0,jetLane=1,nextMile=250,slideDustT=0,boardSparkT=0;
$('bestS').textContent=best;

let popTimer;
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

function reset(){
  clearAll();
  lane=prevLane=1;px=py=vy=rollT=dist=score=coinN=inv=0;
  speed=16;revives=3;rowT=20;
  P.rotation.set(0,0,0);P.scale.set(1,1,1);P.visible=true;
  qz=5;qx=0;qy=0;gnd=0;cy=0;
  jumpBuf=rollBuf=coyoteT=stumbleT=combo=comboT=coinStreak=coinStreakT=jetCoinT=0;
  wasAir=false;jetLane=1;nextMile=250;
  cpMode=false;nextCP=300;cpAt=420;lvl=0;soalBenar=0;
  theme(0);
  if(gate){S.remove(gate);gate=null}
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
    rollT=.68;rollBuf=0;
    FX.dust(px,py,0,4);
  }else{
    vy=Math.min(vy,-27);
    rollBuf=.22;
  }
}

addEventListener('keydown',e=>{
  if(state!=='play')return;
  const k=e.key;
  if(k==='ArrowLeft'||k==='a'||k==='A')mv(-1);
  else if(k==='ArrowRight'||k==='d'||k==='D')mv(1);
  else if(k==='ArrowUp'||k==='w'||k==='W'||k===' ')jump();
  else if(k==='ArrowDown'||k==='s'||k==='S')roll();
  if([' ','ArrowUp','ArrowDown'].includes(k))e.preventDefault();
});

/* Instant responsive mobile swipe */
let tx=null,ty=null,swiped=false;
const cv=$('c');
cv.addEventListener('touchstart',e=>{
  tx=e.touches[0].clientX;ty=e.touches[0].clientY;swiped=false;ac();
},{passive:true});
cv.addEventListener('touchmove',e=>{
  if(state!=='play'||tx===null||swiped)return;
  const t=e.touches[0],dx=t.clientX-tx,dy=t.clientY-ty;
  if(Math.max(Math.abs(dx),Math.abs(dy))<26)return;
  swiped=true;
  if(Math.abs(dx)>Math.abs(dy))mv(dx>0?1:-1);
  else dy<0?jump():roll();
},{passive:true});
cv.addEventListener('touchend',()=>{tx=ty=null;swiped=false},{passive:true});

function pose(){
  const now=performance.now();
  const air=py>gnd+.08,s=Math.sin(phase);
  const j=pw.jet>0,b=pw.brd>0&&!j;
  const hoverOff=b?.32+Math.sin(now*.01)*.06:0;
  P.position.set(px,py+hoverOff+(air||rollT>0||b?0:Math.abs(s)*.08)+(j?Math.sin(now*.006)*.1:0),0);

  const w=Math.sin(now*.012)*.15;
  if(b){
    /* Cool surfer stance on Hoverboard */
    legL.rotation.x=-.25;legR.rotation.x=.25;
    armL.rotation.x=-.2;armR.rotation.x=.2;
    armL.rotation.z=-.55;armR.rotation.z=.55;
  }else{
    legL.rotation.x=j?.12+w*.4:air?-.6:s*.92;
    legR.rotation.x=j?.22-w*.4:air?.5:-s*.92;
    armL.rotation.x=j?-.35:air?-2.4:-s*.92;
    armR.rotation.x=j?-.35:air?-2.4:s*.92;
    armL.rotation.z=j?-.25:0;
    armR.rotation.z=j?.25:0;
  }
  P.scale.y=rollT>0?.5:1;
  P.rotation.x+=((j?-.22:rollT>0?.38:0)-P.rotation.x)*.25;
  P.rotation.z=(px-LX[lane])*.14+(j?Math.sin(now*.004)*.06:b?(px-LX[lane])*.08:0);
  P.visible=inv>0?Math.floor(inv*12)%2===0:true;

  /* Power-up visual attachments */
  jetM.visible=j;
  if(j)jetM.children[2].scale.y=jetM.children[3].scale.y=1+Math.random()*.95;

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

function hud(){
  $('sc').textContent=Math.floor(score);
  $('dm').textContent=Math.floor(dist)+' m · 📍 '+Math.max(0,Math.ceil(cpAt-dist))+' m · Lv '+(lvl+1)+(combo>1?' · 🔥x'+combo:'');
  $('cn').textContent=coinN;
  $('hr').textContent=revives>0?'❤️'.repeat(revives):'—';
  const active=Object.keys(pw).filter(k=>pw[k]>0);
  const pwEl=$('pw');
  if(!active.length){
    if(pwEl.innerHTML)pwEl.innerHTML='';
  }else{
    pwEl.innerHTML=active.map(k=>{
      const pct=Math.max(0,Math.min(100,pw[k]/IT[k].t*100));
      const hex='#'+IT[k].c.toString(16).padStart(6,'0');
      return '<span class="pill">'+IT[k].i+' '+Math.ceil(pw[k])+'s<i style="width:'+pct+'%;background:'+hex+'"></i></span>';
    }).join('');
  }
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
  shake=.55;
  clearAhead();
  inv=2.2;
  stumbleT=0;
  if(SET.motion)$('flash').animate([{opacity:.45,background:'#40c4ff'},{opacity:0,background:'#f33'}],{duration:450});
}

function update(dt){
  const slowMul=pw.slw>0?.7:1;
  const brdBoost=pw.brd>0?3:0;
  const rawSpeed=Math.min(24+lvl*3+dist/90,46+lvl*3)+brdBoost;
  speed=rawSpeed*slowMul;
  const d=speed*dt;
  dist+=d;
  /* Score runs at full speed even during slow-mo! */
  score+=(rawSpeed*dt)*(pw.x2>0?.8:.4);

  if(dist>=nextMile){
    popText('🏁 '+nextMile+' m!','#69f0ae');
    nextMile+=250;
  }

  const pj=pw.jet>0;
  for(const k in pw)if(pw[k]>0)pw[k]=Math.max(0,pw[k]-dt);
  if(pj&&pw.jet<=0)inv=Math.max(inv,2.2);

  /* Spawn sky coin highway during Jetpack */
  if(pw.jet>0){
    jetCoinT-=d;
    if(jetCoinT<=0){
      jetLane=Math.max(0,Math.min(2,jetLane+pick([-1,0,1])));
      spawnSkyCoins(-112,jetLane);
      jetCoinT=24;
    }
  }

  /* Checkpoint Pos Soal Gate */
  if(dist>=nextCP){nextCP=1e9;gate=mkGate();gate.position.z=-120;S.add(gate)}
  if(gate){
    gate.position.z+=d;
    if(!gate.userData.t&&gate.position.z>=0){gate.userData.t=1;cpQuiz();return}
    if(gate.position.z>25){S.remove(gate);gate=null}
  }

  rowT-=d;
  for(let i=0;i<3;i++)busy[i]-=d;
  if(rowT<=0){
    spawnRow();
    rowT=Math.max(18,rnd(29,37)-lvl*2.4)+speed*.38;
  }

  /* Timers */
  if(jumpBuf>0)jumpBuf-=dt;
  if(rollBuf>0)rollBuf-=dt;
  if(stumbleT>0)stumbleT-=dt;
  if(comboT>0){comboT-=dt;if(comboT<=0)combo=0}
  if(coinStreakT>0){coinStreakT-=dt;if(coinStreakT<=0)coinStreak=0}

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
        FX.dust(px,gnd,0,5);
        if(rollBuf>0){rollT=.58;rollBuf=0;SFX.slide()}
      }
      py=gnd;vy=0;wasAir=false;
      if(jumpBuf>0)doJump();
    }else{
      wasAir=true;
    }
  }

  px+=(LX[lane]-px)*Math.min(1,dt*15);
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
    if(p.z>16+o.hd){S.remove(o.m);obs.splice(i,1);continue}

    /* Near-miss detection when cleanly clearing low/drum/high obstacles */
    if(!o.nm&&pw.jet<=0&&p.z>o.hd+.2&&p.z<o.hd+3.5&&Math.abs(p.x-px)<1.2){
      const clearedOver=(o.t==='low'||o.t==='drum')&&py>=o.y1-.1;
      const clearedUnder=o.t==='high'&&rollT>0;
      if(clearedOver||clearedUnder){
        o.nm=true;
        combo++;comboT=4.5;
        const pts=(25+Math.min(combo,5)*5)*(pw.x2>0?2:1);
        score+=pts;
        SFX.nearMiss();
        popText((clearedUnder?'SLIDE MANTAP! +':'LOMPAT KEREN! +')+pts,'#69f0ae');
      }
    }

    if(inv<=0&&pw.jet<=0&&Math.abs(p.z)<o.hd+.35+speed*dt*.48&&Math.abs(p.x-px)<o.hw+.18&&py<o.y1&&py+ph>o.y0){
      /* Glancing side-bump on train while switching lanes = Stumble! */
      const isSideBump=(o.t==='train'||o.t==='mtrain'||o.t==='short')&&Math.abs(px-LX[lane])>.42&&lane!==prevLane&&p.z>-o.hd+.6;
      if(isSideBump&&stumbleT<=0){
        lane=prevLane;
        stumbleT=4.0;
        shake=.35;
        SFX.stumble();
        FX.dust(px,py+.8,0,8);
        popText('⚠️ KESENGGOL!','#ffab40');
        continue;
      }
      /* Shield or Hoverboard absorbs crash! */
      if(pw.shd>0){absorbHit('shd');return}
      if(pw.brd>0){absorbHit('brd');return}
      crash();return;
    }
  }

  /* Coins collection */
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
    if(c.position.z>8){S.remove(c);coins.splice(i,1);continue}
    if(Math.abs(c.position.z)<.95&&Math.abs(c.position.x-px)<.95&&(pw.jet>0||Math.abs(c.position.y-(py+ph/2))<1.35)){
      FX.coin(c.position.x,c.position.y,c.position.z);
      S.remove(c);coins.splice(i,1);
      coinN++;
      coinStreak++;coinStreakT=.9;
      score+=pw.x2>0?20:10;
      SFX.coin(coinStreak);
    }
  }

  /* Power-up Items collection */
  const nowS=performance.now()*.003;
  for(let i=items.length-1;i>=0;i--){
    const c=items[i];
    c.position.z+=d;
    c.rotation.y+=dt*3.2;
    c.position.y=c.userData.baseY+Math.sin(nowS+c.userData.ph)*.2;
    if(c.position.z>8){S.remove(c);items.splice(i,1);continue}
    if(Math.abs(c.position.z)<1.15&&Math.abs(c.position.x-px)<1.05&&(pw.jet>0||Math.abs(c.position.y-(py+ph/2))<1.45)){
      const k=c.userData.k;
      FX.item(c.position.x,c.position.y,c.position.z,IT[k].c);
      S.remove(c);items.splice(i,1);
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

  sleepers.forEach(s=>{s.position.z+=d;if(s.position.z>10)s.position.z-=129.6});
  decor.forEach(g=>{g.position.z+=d;if(g.position.z>20){g.position.z-=196;g.position.x=g.userData.s*rnd(g.userData.a,g.userData.b)}});
  gan.forEach(g=>{g.position.z+=d;if(g.position.z>20)g.position.z-=200});
  updateWorldVisuals(dt,d);
  puff(dt);
  hud();
}

/* ===== Tabrakan & kuis (TIDAK DIUBAH sistem soalnya) ===== */
function crash(){state='quiz';SFX.hit();shake=.7;SET.motion&&$('flash').animate([{opacity:.75},{opacity:0}],{duration:700});P.rotation.x=-1.35;P.position.y=.4;P.visible=true;
setTimeout(()=>{if(revives>0)showQuiz();else over()},750)}
function cpQuiz(){state='quiz';cpMode=true;SFX.ok();toast('📍 Pos Soal!');shake=.2;setTimeout(showQuiz,600)}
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
function answer(k,b){if(!quizOpen)return;quizOpen=false;mark();if(k===curKey){soalBenar++;SFX.ok();toast('Leres! Bener banget! \ud83c\udf89');setTimeout(revive,1000)}else{b.classList.add('bad');SFX.bad();toast('Lepat! Jawaban salah \ud83d\ude22');setTimeout(over,1800)}}
function revive(){$('quiz').classList.remove('on');jumpBuf=rollBuf=stumbleT=0;if(cpMode){cpMode=false;lvl++;theme(lvl);inv=3;cpAt=dist+450+lvl*200;nextCP=cpAt-120;SFX.levelUp();toast('⬆️ Level '+(lvl+1)+'! Makin cepat & padat')}else{revives--;clearAhead();inv=3;vy=py=rollT=0;P.rotation.x=0}state='play';hud()}
function over(){state='over';submitScore();$('oQ').textContent=soalBenar;quizOpen=false;$('quiz').classList.remove('on');$('hud').style.display='none';const s=Math.floor(score);if(s>best){best=s;try{localStorage.setItem('bsj_best',s)}catch(e){}}
$('oS').textContent=s;$('oC').textContent=coinN;$('oD').textContent=Math.floor(dist);$('oB').textContent=best;$('bestS').textContent=best;$('over').classList.add('on')}
function tickQuiz(dt){if(!quizOpen)return;quizT-=dt;$('tbar').firstChild.style.width=Math.max(0,quizT/quizMax*100)+'%';$('tbar').firstChild.style.background=quizT<4?'#e53935':'#43a047';
if(quizT<=0){quizOpen=false;mark();SFX.bad();toast('Waktu habis! ⏰');setTimeout(over,1800)}}

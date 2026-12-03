'use strict';
/* ===== State ===== */
let state='menu',lane=1,px=0,py=0,vy=0,rollT=0,speed=16,dist=0,score=0,coinN=0,revives=3,inv=0,rowT=20,phase=0,shake=0,quizT=0,quizMax=15,quizOpen=false,lastQ=-1,curQ=null;
$('bestS').textContent=best;
function reset(){clearAll();lane=1;px=py=vy=rollT=dist=score=coinN=inv=0;speed=16;revives=3;rowT=20;P.rotation.set(0,0,0);P.scale.set(1,1,1);P.visible=true;qz=5;qx=0;qy=0;gnd=0;cy=0;cpMode=false;nextCP=300;cpAt=420;lvl=0;soalBenar=0;theme(0);if(gate){S.remove(gate);gate=null}pw.mag=pw.sn=pw.x2=pw.jet=0}
function startGame(){if(!readId())return;if(!BANK.length){toast('Soal belum dimuat. Pastikan soal.csv ada di repository.');loadBank().catch(()=>{});return}if(document.activeElement)document.activeElement.blur();ac();reset();$('menu').classList.remove('on');$('over').classList.remove('on');$('hud').style.display='block';state='play'}
function mv(d){const n=Math.max(0,Math.min(2,lane+d));if(n!==lane){lane=n;SFX.move()}}
let gnd=0;function jump(){if(py<gnd+.08){vy=pw.sn>0?17:12.5;rollT=0;SFX.jump()}}
function roll(){if(py<gnd+.08){if(rollT<=0)SFX.slide();rollT=.7}else vy=-24}
addEventListener('keydown',e=>{if(state!=='play')return;const k=e.key;if(k==='ArrowLeft'||k==='a'||k==='A')mv(-1);else if(k==='ArrowRight'||k==='d'||k==='D')mv(1);else if(k==='ArrowUp'||k==='w'||k==='W'||k===' ')jump();else if(k==='ArrowDown'||k==='s'||k==='S')roll();if([' ','ArrowUp','ArrowDown'].includes(k))e.preventDefault()});
let tx,ty;const cv=$('c');
cv.addEventListener('touchstart',e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY;ac()},{passive:true});
cv.addEventListener('touchend',e=>{if(state!=='play'||tx==null)return;const t=e.changedTouches[0],dx=t.clientX-tx,dy=t.clientY-ty;if(Math.max(Math.abs(dx),Math.abs(dy))<28)return;if(Math.abs(dx)>Math.abs(dy))mv(dx>0?1:-1);else dy<0?jump():roll();tx=null},{passive:true});
function pose(){const air=py>gnd+.08,s=Math.sin(phase);P.position.set(px,py+(air||rollT>0?0:Math.abs(s)*.08)+(pw.jet>0?Math.sin(performance.now()*.006)*.1:0),0);
const j=pw.jet>0,w=Math.sin(performance.now()*.012)*.15;legL.rotation.x=j?.12+w*.4:air?-.6:s*.9;legR.rotation.x=j?.22-w*.4:air?.5:-s*.9;armL.rotation.x=j?-.35:air?-2.4:-s*.9;armR.rotation.x=j?-.35:air?-2.4:s*.9;armL.rotation.z=j?-.25:0;armR.rotation.z=j?.25:0;
P.scale.y=rollT>0?.5:1;P.rotation.x+=((j?-.2:rollT>0?.35:0)-P.rotation.x)*.25;P.rotation.z=(px-LX[lane])*.12+(j?Math.sin(performance.now()*.004)*.05:0);P.visible=inv>0?Math.floor(inv*12)%2===0:true;jetM.visible=j;jetM.children[2].scale.y=jetM.children[3].scale.y=1+Math.random()*.9}
function hud(){$('sc').textContent=Math.floor(score);$('dm').textContent=Math.floor(dist)+' m · 📍 '+Math.max(0,Math.ceil(cpAt-dist))+' m · Lv '+(lvl+1);$('cn').textContent=coinN;$('hr').textContent=revives>0?'❤️'.repeat(revives):'—';$('pw').textContent=Object.keys(pw).filter(k=>pw[k]>0).map(k=>IT[k].i+Math.ceil(pw[k])).join('  ')}
function update(dt){speed=Math.min(24+lvl*3+dist/90,46+lvl*3);const d=speed*dt;dist+=d;score+=d*(pw.x2>0?.8:.4);const pj=pw.jet>0;for(const k in pw)if(pw[k]>0)pw[k]-=dt;if(pj&&pw.jet<=0)inv=Math.max(inv,2);if(dist>=nextCP){nextCP=1e9;gate=mkGate();gate.position.z=-120;S.add(gate)}if(gate){gate.position.z+=d;if(!gate.userData.t&&gate.position.z>=0){gate.userData.t=1;cpQuiz();return}if(gate.position.z>25){S.remove(gate);gate=null}}rowT-=d;for(let i=0;i<3;i++)busy[i]-=d;if(rowT<=0){spawnRow();rowT=Math.max(18,rnd(30,38)-lvl*2.5)+speed*.4}
gnd=groundAt();if(pw.jet>0){py+=(5.5-py)*Math.min(1,dt*4);vy=0}else{vy-=34*dt;py+=vy*dt;if(py<=gnd){py=gnd;vy=0}}px+=(LX[lane]-px)*Math.min(1,dt*14);if(rollT>0)rollT-=dt;if(inv>0)inv-=dt;phase+=dt*speed*.55;
const ph=rollT>0?.8:1.9;pose();
for(let i=obs.length-1;i>=0;i--){const o=obs[i],p=o.m.position;p.z+=(speed+o.vz)*dt;if(p.z>16+o.hd){S.remove(o.m);obs.splice(i,1);continue}
if(inv<=0&&pw.jet<=0&&Math.abs(p.z)<o.hd+.35+speed*dt*.5&&Math.abs(p.x-px)<o.hw+.2&&py<o.y1&&py+ph>o.y0){crash();return}}
for(let i=coins.length-1;i>=0;i--){const c=coins[i];c.position.z+=d;c.rotation.y+=dt*5;if(pw.mag>0&&c.position.z>-16&&c.position.z<3){const k=Math.min(1,dt*9);c.position.x+=(px-c.position.x)*k;c.position.y+=(py+1-c.position.y)*k;c.position.z+=(0-c.position.z)*k}if(c.position.z>8){S.remove(c);coins.splice(i,1);continue}
if(Math.abs(c.position.z)<.9&&Math.abs(c.position.x-px)<.9&&(pw.jet>0||Math.abs(c.position.y-(py+ph/2))<1.3)){S.remove(c);coins.splice(i,1);coinN++;score+=pw.x2>0?20:10;SFX.coin()}}
for(let i=items.length-1;i>=0;i--){const c=items[i];c.position.z+=d;c.rotation.y+=dt*3;if(c.position.z>8){S.remove(c);items.splice(i,1);continue}
if(Math.abs(c.position.z)<1.1&&Math.abs(c.position.x-px)<1&&(pw.jet>0||Math.abs(c.position.y-(py+ph/2))<1.4)){const k=c.userData.k;pw[k]=IT[k].t;if(k==='jet'){shake=.4;vy=0}S.remove(c);items.splice(i,1);SFX.ok();toast(IT[k].i+' '+IT[k].n+'!')}}
sleepers.forEach(s=>{s.position.z+=d;if(s.position.z>10)s.position.z-=124.8});
decor.forEach(g=>{g.position.z+=d;if(g.position.z>20){g.position.z-=196;g.position.x=g.userData.s*rnd(g.userData.a,g.userData.b)}});gan.forEach(g=>{g.position.z+=d;if(g.position.z>20)g.position.z-=200});groundTex.offset.y+=d*.1;paddyTex.offset.y+=d*.1;puff(dt);hud()}
/* ===== Tabrakan & kuis ===== */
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
function revive(){$('quiz').classList.remove('on');if(cpMode){cpMode=false;lvl++;theme(lvl);inv=3;cpAt=dist+450+lvl*200;nextCP=cpAt-120;toast('⬆️ Level '+(lvl+1)+'! Makin cepat & padat')}else{revives--;clearAhead();inv=3;vy=py=rollT=0;P.rotation.x=0}state='play';hud()}
function over(){state='over';submitScore();$('oQ').textContent=soalBenar;quizOpen=false;$('quiz').classList.remove('on');$('hud').style.display='none';const s=Math.floor(score);if(s>best){best=s;try{localStorage.setItem('bsj_best',s)}catch(e){}}
$('oS').textContent=s;$('oC').textContent=coinN;$('oD').textContent=Math.floor(dist);$('oB').textContent=best;$('bestS').textContent=best;$('over').classList.add('on')}
function tickQuiz(dt){if(!quizOpen)return;quizT-=dt;$('tbar').firstChild.style.width=Math.max(0,quizT/quizMax*100)+'%';$('tbar').firstChild.style.background=quizT<4?'#e53935':'#43a047';
if(quizT<=0){quizOpen=false;mark();SFX.bad();toast('Waktu habis! ⏰');setTimeout(over,1800)}}

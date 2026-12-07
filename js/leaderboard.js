'use strict';
/* ===== Papan Peringkat (Firebase + fallback lokal) ===== */
let P0={nama:'',kelas:''},soalBenar=0,paketSoal='Semua',db=null,online=false,fbLB=null,localLB={},pn='';
/* ===== Reset harian: papan peringkat berlaku per hari kalender WIB (reset 00.00 WIB) ===== */
let srvOff=0,curDay='',fbRef=null;
const WIB=7*36e5; /* WIB = UTC+7, tanpa DST */
const nowMs=()=>Date.now()+srvOff,dayOf=ms=>new Date(ms+WIB).toISOString().slice(0,10),today=()=>dayOf(nowMs());
function msToReset(){const n=nowMs()+WIB;return Math.ceil((n+1)/864e5)*864e5-n}
function loadLocalLB(){curDay=today();try{const o=JSON.parse(localStorage.getItem('bsj_lb2'));localLB=o&&o.day===curDay&&o.data?o.data:{}}catch(e){localLB={}}try{localStorage.removeItem('bsj_lb')}catch(e){}}
function saveLocalLB(){try{localStorage.setItem('bsj_lb2',JSON.stringify({day:curDay,data:localLB}))}catch(e){}}
loadLocalLB();
function subscribeLB(){if(!db)return;try{if(fbRef)fbRef.off();fbRef=db.ref('leaderboard/'+curDay);fbRef.on('value',s=>{fbLB=s.val()||{};lbRender()},()=>{fbLB=null})}catch(e){}}
function checkDay(){const d=today();if(d===curDay)return;curDay=d;localLB={};saveLocalLB();fbLB=null;subscribeLB();lbRender()}
setInterval(()=>{checkDay();lbRender()},30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkDay()});
try{const p=JSON.parse(localStorage.getItem('bsj_player'));if(p){P0=p;$('pN').value=p.nama||'';$('pK').value=p.kelas||''}}catch(e){}
try{paketSoal=localStorage.getItem('bsj_paket')||'Semua'}catch(e){}
const lbKey=d=>(d.nama+'_'+d.kelas+'_'+d.paketSoal).toLowerCase().replace(/[^a-z0-9]+/g,'_');
const better=(n,o)=>!o||n.skor>o.skor||(n.skor===o.skor&&n.soalBenar>(o.soalBenar||0));
function setPaket(n){paketSoal=(n||'').trim().slice(0,40)||'Semua';try{localStorage.setItem('bsj_paket',paketSoal)}catch(e){}$('pkSel').value=paketSoal}
setPaket(paketSoal);$('pkSel').onchange=e=>setPaket(e.target.value);
loadBank().catch(()=>toast('Gagal memuat soal.csv'));
function readId(){const nama=$('pN').value.trim().slice(0,40),kelas=$('pK').value.trim().slice(0,15);if(!nama||!kelas){const e=!nama?$('pN'):$('pK');e.style.borderColor='#e53935';e.focus();toast('Isi Nama Lengkap dan Kelas / No. Absen dulu ya!');return false}$('pN').style.borderColor=$('pK').style.borderColor='';P0={nama,kelas};try{localStorage.setItem('bsj_player',JSON.stringify(P0))}catch(e){}return true}
function submitScore(){checkDay();const d={nama:P0.nama,kelas:P0.kelas,skor:Math.floor(score),koin:coinN,soalBenar,paketSoal,timestamp:nowMs()},k=lbKey(d);
if(better(d,localLB[k])){localLB[k]=d;saveLocalLB();}
if(db)try{db.ref('leaderboard/'+curDay+'/'+k).transaction(c=>better(d,c)?d:undefined)}catch(e){}}
function opts(id,vals,all){const s=$(id),keep=s.value;s.innerHTML='';const o=document.createElement('option');o.value='';o.textContent=all;s.append(o);vals.forEach(v=>{const x=document.createElement('option');x.value=v;x.textContent=v;s.append(x)});s.value=vals.includes(keep)?keep:''}
let rows=[];
function lbRender(){if(!$('lb').classList.contains('on'))return;const live=db&&online&&fbLB,src=Object.entries(live?fbLB:localLB).filter(([k,v])=>v&&typeof v.skor==='number');
const uq=a=>[...new Set(a)].sort();opts('fPk',uq(src.map(e=>String(e[1].paketSoal))),'Semua Paket');opts('fKl',uq(src.map(e=>String(e[1].kelas))),'Semua Kelas');
const fp=$('fPk').value,fk=$('fKl').value,me=P0.nama||$('pN').value.trim(),mk=P0.kelas||$('pK').value.trim();
rows=src.filter(([k,v])=>(!fp||v.paketSoal===fp)&&(!fk||v.kelas===fk)).sort((a,b)=>b[1].skor-a[1].skor||(b[1].soalBenar||0)-(a[1].soalBenar||0)||a[1].timestamp-b[1].timestamp).slice(0,20);
const T=$('lbT');T.innerHTML='';if(!rows.length)T.textContent='Belum ada data peringkat.';
rows.forEach(([k,v],i)=>{const r=document.createElement('div'),a=document.createElement('span'),b=document.createElement('span'),n=document.createElement('b'),c=document.createElement('small'),g=document.createElement('span'),s=document.createElement('span');
r.className='lr'+(me&&String(v.nama).toLowerCase()===me.toLowerCase()&&String(v.kelas).toLowerCase()===mk.toLowerCase()?' me':'');a.className='rk';a.textContent=['🥇','🥈','🥉'][i]||(i+1);b.className='nm';n.textContent=v.nama;c.textContent=v.kelas+' · '+v.paketSoal;b.append(n,c);g.className='bd';g.textContent=(v.soalBenar||0)+' Soal';s.className='sk';s.textContent=v.skor;r.append(a,b,g,s);T.append(r)});
{const ms=msToReset(),h=Math.floor(ms/36e5),m=Math.floor(ms%36e5/6e4);$('lbSt').textContent=(live?'🌐 Online · real-time':db?'💾 Offline · data lokal':'💾 Mode lokal')+' · Reset 00.00 WIB ('+h+'j '+m+'m lagi)'}}
function openLB(){checkDay();$('lb').classList.add('on');lbRender()}
$('bLb').onclick=$('bLb2').onclick=openLB;$('lbX').onclick=()=>$('lb').classList.remove('on');$('fPk').onchange=$('fKl').onchange=lbRender;
$('lbCsv').onclick=()=>{const q=s=>{s=String(s==null?'':s);if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'},h=['Peringkat','Nama','Kelas','Skor','Koin','Soal Benar','Paket Soal','Waktu'];
const t='\ufeff'+[h.map(q).join(','),...rows.map(([k,v],i)=>[i+1,v.nama,v.kelas,v.skor,v.koin,v.soalBenar||0,v.paketSoal,new Date(v.timestamp).toLocaleString('id-ID')].map(q).join(','))].join('\r\n');
try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv;charset=utf-8'}));a.download='rekap-peringkat-'+curDay+'.csv';a.click()}catch(e){}try{navigator.clipboard.writeText(t)}catch(e){}toast('CSV diunduh (juga disalin ke clipboard)')};
function ld(u){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.append(s)})}
function initFB(){try{if(window.firebase){firebase.initializeApp(firebaseConfig);db=firebase.database();db.ref('.info/connected').on('value',s=>{online=!!s.val();lbRender()});db.ref('.info/serverTimeOffset').on('value',s=>{srvOff=+s.val()||0;checkDay()});subscribeLB()}}catch(e){db=null}}
if(firebaseConfig.apiKey&&firebaseConfig.databaseURL)ld('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js').then(()=>ld('https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js')).then(initFB).catch(()=>{});
const KL={topi:'Topi',baju:'Baju',celana:'Celana',kulit:'Kulit',sepatu:'Sepatu'};
function kosRender(){const box=$('kosR');box.innerHTML='';Object.keys(KOS_OPT).forEach(k=>{const row=document.createElement('div'),lb=document.createElement('b');row.style.margin='6px 0';lb.textContent=KL[k]+': ';row.append(lb);KOS_OPT[k].forEach(v=>{const b=document.createElement('button');b.className='b s'+(KOS[k]===v?' g':'');b.style.margin='3px 2px';b.textContent=v;b.onclick=()=>{KOS[k]=v;try{localStorage.setItem('bsj_kostum',JSON.stringify(KOS))}catch(e){}dress();kosRender();if(typeof kosPop!=='undefined')kosPop=1;SFX.move()};row.append(b)});box.append(row)})}
$('bQ').onclick=()=>setQ((qI+1)%3);
$('bKos').onclick=()=>{$('menu').classList.remove('on');$('kos').classList.add('on');if(typeof kosYaw!=='undefined'){kosYaw=0;kosPop=.65}kosRender()};
if($('kosRnd'))$('kosRnd').onclick=()=>{Object.keys(KOS_OPT).forEach(k=>KOS[k]=pick(KOS_OPT[k]));try{localStorage.setItem('bsj_kostum',JSON.stringify(KOS))}catch(e){}dress();kosRender();if(typeof kosPop!=='undefined')kosPop=1;SFX.nearMiss()};
$('kosX').onclick=()=>{$('kos').classList.remove('on');$('menu').classList.add('on')};

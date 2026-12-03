'use strict';
/* ===== Audio ===== */
let AC;function ac(){if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f,d,t='sine',v=.15,f2=f,dl=0){if(!SET.sfx)return;const a=ac();if(!a)return;const o=a.createOscillator(),g=a.createGain(),s=a.currentTime+dl;o.type=t;o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(f2,s+d);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g);g.connect(a.destination);o.start(s);o.stop(s+d)}
const SFX={coin(){tone(988,.08,'square',.07);tone(1319,.14,'square',.07,1319,.07)},jump(){tone(300,.18,'sine',.2,700)},slide(){tone(500,.22,'triangle',.15,150)},move(){tone(420,.06,'sine',.08,300)},hit(){tone(180,.5,'sawtooth',.22,40);tone(90,.4,'square',.2,30)},ok(){[523,659,784,1047].forEach((f,i)=>tone(f,.16,'triangle',.18,f,i*.09))},bad(){tone(300,.3,'sawtooth',.18,200);tone(200,.5,'sawtooth',.18,90,.25)}};
/* ===== Backsound (gamelan pentatonik) ===== */
let mus=null,musOn=SET.music,mStep=0;
const SCS=[[0,2,4,7,9,12,14,16,19,21],[0,2,5,7,10,12,14,17,19,22],[0,1,3,7,8,12,13,15,19,20]],DARK=[0,1,3,6,7,10,12,13,15,18],ROOTS=[293.66,261.63,329.63,246.94];
const PAT=[[0,-1,2,-1,4,2,0,-1,3,-1,2,0,-1,2,4,-1],[4,-1,3,2,-1,0,2,-1,4,-1,5,4,-1,3,2,-1],[5,-1,4,-1,3,2,4,-1,2,-1,0,1,-1,0,2,-1],[0,0,-1,2,-1,4,-1,5,-1,4,2,-1,3,-1,2,-1],[6,-1,5,-1,4,-1,2,3,-1,2,0,-1,2,-1,-1,0],[2,-1,4,5,-1,7,5,-1,4,-1,2,-1,0,2,-1,-1]];let pat=PAT[0];
function mtone(f,d,t,v,s){const o=AC.createOscillator(),g=AC.createGain();o.type=t;o.frequency.setValueAtTime(f,s);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g);g.connect(mus.g);o.start(s);o.stop(s+d)}
function startMusic(){const a=ac();if(!a||mus)return;const g=a.createGain();g.gain.value=0;g.connect(a.destination);mus={g,next:a.currentTime+.1};
setInterval(()=>{const play=state==='play',ten=play?Math.max(0,Math.min(1,(speed-24-lvl*3)/20)):0,dark=ten>.7;
g.gain.setTargetAtTime(!musOn?0:play?.55:state==='quiz'||state==='pause'?.12:.3,a.currentTime,.25);const dur=30/(98+(play?speed*1.4:15)+ten*28);
while(mus.next<a.currentTime+.3){const t=mus.next,k=mStep%16,bar=mStep>>4,sc=dark?DARK:SCS[lvl%3],root=ROOTS[lvl%4];if(k===0)pat=pick(PAT);
const n=pat[k];if(n>=0){const f=root*Math.pow(2,sc[n%sc.length]/12)*(bar%4===3?2:1);mtone(f,dark?.3:.5,dark?'sawtooth':'triangle',dark?.06:.11,t);mtone(f*2,.25,'sine',.04,t)}
if(k%8===0)mtone(root/2,.9,dark?'sawtooth':'sine',dark?.15:.22,t);else if(k%8===4)mtone(root/2*Math.pow(2,(dark?6:7)/12),.6,'sine',.16,t);
if(k%4===0)mtone(90,.12,'sine',.25,t);if(k%4===2)mtone(2400,.04,'square',.025,t);
if(ten>.35&&k%2===1)mtone(3400,.03,'square',.02,t);
if(ten>.6&&(k===0||k===3||k===8||k===11))mtone(60,.22,'sine',.32,t);
if(dark){if(k%4===0)mtone(root*Math.pow(2,6/12),.35,'sawtooth',.045,t);if(k===0)mtone(root/4,dur*16,'sawtooth',.08,t)}
mStep++;mus.next+=dur}},60)}
$('mute').onclick=e=>{musOn=!musOn;SET.music=musOn;saveSet();e.currentTarget.textContent=musOn?'🎵':'🔇'};

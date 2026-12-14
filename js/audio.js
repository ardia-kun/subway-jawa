'use strict';
/* ===== Audio ===== */
let AC;
function ac(){
  if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}
  if(AC&&AC.state==='suspended')AC.resume();
  return AC;
}
function tone(f,d,t='sine',v=.15,f2=f,dl=0){
  if(!SET.sfx)return;
  const a=ac();if(!a)return;
  const o=a.createOscillator(),g=a.createGain(),s=a.currentTime+dl;
  o.type=t;
  o.frequency.setValueAtTime(Math.max(20,f),s);
  o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),s+d);
  g.gain.setValueAtTime(v,s);
  g.gain.exponentialRampToValueAtTime(.001,s+d);
  o.connect(g);g.connect(a.destination);
  o.start(s);o.stop(s+d);
}
const SFX={
  coin(streak=0){
    const m=Math.pow(2,Math.min(streak,10)/24);
    tone(988*m,.07,'square',.065);
    tone(1319*m,.13,'square',.065,1319*m,.06);
  },
  jump(superJump=false){
    if(superJump){
      tone(280,.16,'triangle',.2,880);
      tone(520,.18,'sine',.14,1180,.06);
    }else{
      tone(300,.17,'sine',.19,700);
    }
  },
  slide(){tone(500,.2,'triangle',.14,150)},
  land(){tone(140,.08,'sine',.11,65)},
  move(){tone(420,.055,'sine',.075,300)},
  hit(){tone(180,.48,'sawtooth',.22,40);tone(90,.38,'square',.2,30)},
  stumble(){tone(210,.16,'sawtooth',.16,95);tone(130,.14,'triangle',.14,70,.05)},
  nearMiss(){tone(740,.08,'triangle',.11,1110);tone(1110,.12,'sine',.09,1480,.06)},
  /* v25: desir kereta lewat (stereo sesuai jalur) & peluit polisi saat tabrakan */
  whoosh(pan=0,v=.16){
    if(!SET.sfx)return;const a=ac();if(!a)return;
    if(!SFX._nb||SFX._nb.sampleRate!==a.sampleRate){const n=a.createBuffer(1,Math.floor(a.sampleRate*.6),a.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;SFX._nb=n}
    const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(),t=a.currentTime;
    s.buffer=SFX._nb;f.type='bandpass';f.Q.value=.9;f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(1800,t+.25);f.frequency.exponentialRampToValueAtTime(250,t+.55);
    g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(v,t+.2);g.gain.exponentialRampToValueAtTime(.001,t+.58);
    s.connect(f);f.connect(g);let out=g;
    if(a.createStereoPanner){const p=a.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p);out=p}
    out.connect(a.destination);s.start(t);s.stop(t+.6)
  },
  whistle(){tone(2300,.16,'triangle',.07,2650);tone(2650,.3,'triangle',.07,2300,.2)},
  powerup(){
    [523,659,784,1047,1319].forEach((f,i)=>tone(f,.13,'triangle',.15,f*1.04,i*.055));
  },
  shieldBreak(){
    tone(620,.14,'sawtooth',.18,180);
    tone(980,.22,'triangle',.15,240,.04);
    tone(220,.32,'square',.14,60,.08);
  },
  coinBag(){
    [880,1047,1319,1568,1760].forEach((f,i)=>tone(f,.12,'square',.07,f,i*.045));
  },
  slowMo(){
    tone(640,.35,'sine',.16,220);
    tone(420,.35,'triangle',.12,160,.06);
  },
  levelUp(){
    [293.66,369.99,440,587.33,739.99].forEach((f,i)=>tone(f,.26,'triangle',.16,f,i*.07));
    tone(146.83,.65,'sine',.2,140,.05);
  },
  tick(){tone(660,.07,'triangle',.12,660)},
  go(){tone(990,.18,'triangle',.16,1320)},
  ok(){[523,659,784,1047].forEach((f,i)=>tone(f,.16,'triangle',.18,f,i*.09))},
  bad(){tone(300,.3,'sawtooth',.18,200);tone(200,.5,'sawtooth',.18,90,.25)},
  /* v21 */
  horn(){tone(392,.32,'square',.07,380);tone(494,.32,'square',.06,480);tone(392,.26,'square',.06,370,.38);tone(494,.26,'square',.05,470,.38)},
  rage(){tone(110,.6,'sawtooth',.18,70);tone(165,.5,'square',.1,90,.05);tone(880,.25,'triangle',.06,440,.1)},
  rageEnd(){tone(330,.12,'triangle',.12,520);tone(520,.16,'triangle',.11,780,.08)},
  record(){[784,988,1175,1568].forEach((f,i)=>tone(f,.15,'square',.08,f,i*.08));tone(1568,.4,'triangle',.1,1580,.32)},
  /* v22: Lonceng Andong & Kembang Api */
  bell(){tone(1480,.14,'sine',.1,1460);tone(2220,.12,'triangle',.06,2180,.02);tone(1480,.16,'sine',.1,1460,.18);tone(2220,.14,'triangle',.06,2180,.2)},
  firework(){tone(220,.22,'sawtooth',.08,780);tone(120,.26,'triangle',.14,45,.2);[1047,1319,1568,1976].forEach((f,i)=>tone(f,.16,'sine',.07,f*.85,.22+i*.04))},
  /* v23: Angin kencang & daun menempel di layar */
  wind(){
    if(!SET.sfx)return;
    const a=ac();if(!a)return;
    const len=Math.floor(a.sampleRate*1.05),buf=a.createBuffer(1,len,a.sampleRate),ch=buf.getChannelData(0);
    for(let i=0;i<len;i++)ch[i]=Math.random()*2-1;
    const src=a.createBufferSource();src.buffer=buf;
    const flt=a.createBiquadFilter();flt.type='bandpass';flt.Q.value=2.4;
    const s=a.currentTime;
    flt.frequency.setValueAtTime(320,s);
    flt.frequency.exponentialRampToValueAtTime(980,s+.45);
    flt.frequency.exponentialRampToValueAtTime(280,s+1.0);
    const g=a.createGain();
    g.gain.setValueAtTime(.001,s);
    g.gain.linearRampToValueAtTime(.16,s+.25);
    g.gain.exponentialRampToValueAtTime(.001,s+1.02);
    src.connect(flt);flt.connect(g);g.connect(a.destination);
    src.start(s);src.stop(s+1.04);
  },
  leafSplat(){tone(260,.08,'triangle',.11,110);tone(420,.06,'sine',.06,180,.03)}
};
/* Getar HP (hanya bila efek obah aktif) */
function buzz(p){try{if(SET.motion&&navigator.vibrate)navigator.vibrate(p)}catch(e){}}

/* ===== Backsound (gamelan pentatonik) ===== */
let mus=null,musOn=SET.music,mStep=0;
const SCS=[[0,2,4,7,9,12,14,16,19,21],[0,2,5,7,10,12,14,17,19,22],[0,1,3,7,8,12,13,15,19,20]],DARK=[0,1,3,6,7,10,12,13,15,18],ROOTS=[293.66,261.63,329.63,246.94];
const PAT=[[0,-1,2,-1,4,2,0,-1,3,-1,2,0,-1,2,4,-1],[4,-1,3,2,-1,0,2,-1,4,-1,5,4,-1,3,2,-1],[5,-1,4,-1,3,2,4,-1,2,-1,0,1,-1,0,2,-1],[0,0,-1,2,-1,4,-1,5,-1,4,2,-1,3,-1,2,-1],[6,-1,5,-1,4,-1,2,3,-1,2,0,-1,2,-1,-1,0],[2,-1,4,5,-1,7,5,-1,4,-1,2,-1,0,2,-1,-1]];
let pat=PAT[0];
function mtone(f,d,t,v,s){
  const o=AC.createOscillator(),g=AC.createGain();
  o.type=t;o.frequency.setValueAtTime(f,s);
  g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+d);
  o.connect(g);g.connect(mus.g);o.start(s);o.stop(s+d);
}
function startMusic(){
  const a=ac();if(!a||mus)return;
  const g=a.createGain();g.gain.value=0;g.connect(a.destination);
  mus={g,next:a.currentTime+.1};
  setInterval(()=>{
    const play=state==='play',ten=play?Math.max(0,Math.min(1,(speed-24-lvl*3)/20)):0,dark=ten>.7;
    const slowFactor=(typeof pw!=='undefined'&&pw.slw>0)?.72:1;
    g.gain.setTargetAtTime(!musOn?0:play?.55:state==='quiz'||state==='pause'?.12:.3,a.currentTime,.25);
    const dur=30/((98+(play?speed*1.4:15)+ten*28)*slowFactor);
    while(mus.next<a.currentTime+.3){
      const t=mus.next,k=mStep%16,bar=mStep>>4,sc=dark?DARK:SCS[lvl%3],root=ROOTS[lvl%4];
      if(k===0)pat=pick(PAT);
      const n=pat[k];
      if(n>=0){
        const f=root*Math.pow(2,sc[n%sc.length]/12)*(bar%4===3?2:1);
        mtone(f,dark?.3:.5,dark?'sawtooth':'triangle',dark?.06:.11,t);
        mtone(f*2,.25,'sine',.04,t);
      }
      if(k%8===0)mtone(root/2,.9,dark?'sawtooth':'sine',dark?.15:.22,t);
      else if(k%8===4)mtone(root/2*Math.pow(2,(dark?6:7)/12),.6,'sine',.16,t);
      if(k%4===0)mtone(90,.12,'sine',.25,t);
      if(k%4===2)mtone(2400,.04,'square',.025,t);
      if(ten>.35&&k%2===1)mtone(3400,.03,'square',.02,t);
      if(ten>.6&&(k===0||k===3||k===8||k===11))mtone(60,.22,'sine',.32,t);
      if(dark){
        if(k%4===0)mtone(root*Math.pow(2,6/12),.35,'sawtooth',.045,t);
        if(k===0)mtone(root/4,dur*16,'sawtooth',.08,t);
      }
      mStep++;mus.next+=dur;
    }
  },60);
}
$('mute').onclick=e=>{musOn=!musOn;SET.music=musOn;saveSet();e.currentTarget.textContent=musOn?'🎵':'🔇'};

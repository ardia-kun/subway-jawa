'use strict';
/* ===== Three.js ===== */
const R=new THREE.WebGLRenderer({canvas:$('c'),antialias:!LOW,powerPreference:'high-performance'});R.setPixelRatio(1);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const S=new THREE.Scene();S.background=new THREE.Color(0x8fd2f5);S.fog=new THREE.Fog(0x8fd2f5,45,150);
const cam=new THREE.PerspectiveCamera(60,1,.1,190);
const hemi=new THREE.HemisphereLight(0xffffff,0xb4c9a0,1.05);S.add(hemi);
const sun=new THREE.DirectionalLight(0xfff4d6,.65);sun.position.set(10,20,8);sun.target.position.set(0,0,-10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-18,right:18,top:35,bottom:-35,far:80});S.add(sun,sun.target);
const gm=new THREE.DataTexture(new Uint8Array([190,218,240,255]),4,1,THREE.LuminanceFormat);gm.minFilter=gm.magFilter=THREE.NearestFilter;gm.needsUpdate=true;
const MC={},Mu=c=>{const k=new THREE.Color(c);k.offsetHSL(0,-.07,.01);return new THREE.MeshToonMaterial({color:k,gradientMap:gm})},M=c=>MC[c]||(MC[c]=Mu(c)),B=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
const OLM=new THREE.MeshBasicMaterial({color:0x5b4634,side:THREE.BackSide});let OLON=false;
const mesh=(g,m,x,y,z,cs=true)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cs;o.receiveShadow=true;
if(OLON&&cs){if(!g.boundingBox)g.computeBoundingBox();const s=new THREE.Vector3();g.boundingBox.getSize(s);const f=v=>Math.min(6,1+.08/Math.max(v,.02)),l=new THREE.Mesh(g,OLM);l.scale.set(f(s.x),f(s.y),f(s.z));o.add(l)}return o};
function resize(){R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?78:60;cam.updateProjectionMatrix()}addEventListener('resize',resize);resize();
const LX=[-3.2,0,3.2];
/* dunia statis */
const gc=document.createElement('canvas');gc.width=gc.height=256;{const x=gc.getContext('2d');x.fillStyle='#6fcf4a';x.fillRect(0,0,256,256);x.strokeStyle='#3f9c2c';x.lineWidth=3;x.lineCap='round';for(let i=0;i<46;i++){const a=Math.random()*240+8,b=Math.random()*240+12;x.beginPath();x.moveTo(a,b);x.lineTo(a-5,b-9);x.moveTo(a,b);x.lineTo(a+5,b-9);x.moveTo(a,b);x.lineTo(a,b-12);x.stroke()}}
const groundTex=new THREE.CanvasTexture(gc);groundTex.wrapS=groundTex.wrapT=THREE.RepeatWrapping;groundTex.repeat.set(40,60);groundTex.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
const pc=document.createElement('canvas');pc.width=pc.height=128;{const x=pc.getContext('2d');for(let i=0;i<8;i++){x.fillStyle=i%2?'#b5e05a':'#8bc34a';x.fillRect(0,i*16,128,16)}}
const paddyTex=new THREE.CanvasTexture(pc);paddyTex.wrapS=paddyTex.wrapT=THREE.RepeatWrapping;paddyTex.repeat.set(3,60);
[-1,1].forEach(s=>{const p=mesh(new THREE.PlaneGeometry(40,600),new THREE.MeshToonMaterial({map:paddyTex,gradientMap:gm}),s*38,.04,-200,false);p.rotation.x=-Math.PI/2;S.add(p)});
const gr=mesh(new THREE.PlaneGeometry(400,600),new THREE.MeshToonMaterial({map:groundTex,gradientMap:gm}),0,0,-200,false);
const cloudM=new THREE.MeshBasicMaterial({color:0xffffff,fog:false}),clouds=[];
for(let i=0;i<9;i++){const c=new THREE.Group();for(let j=0;j<4;j++){const s=new THREE.Mesh(new THREE.SphereGeometry(3+Math.random()*2,10,8),cloudM);s.position.set(j*3.2-5,Math.random()*1.5,Math.random());s.scale.y=.7;c.add(s)}c.position.set(-110+i*28,rnd(32,48),-rnd(120,170));S.add(c);clouds.push(c)}
const sunO=new THREE.Mesh(new THREE.CircleGeometry(13,24),new THREE.MeshBasicMaterial({color:0xffb300,fog:false})),sunI=new THREE.Mesh(new THREE.CircleGeometry(9.5,24),new THREE.MeshBasicMaterial({color:0xffe14d,fog:false}));sunO.position.set(45,50,-176);sunI.position.set(45,50,-175);S.add(sunO,sunI);
const THEMES=[{c:0x8fd2f5,h:1,s:.62,u:0xffe9a0},{c:0xf2b48a,h:.95,s:.55,u:0xffa070},{c:0xa99ad6,h:.9,s:.5,u:0xffd9cc},{c:0x38487c,h:.82,s:.42,u:0xf5f5dc}],skyT=new THREE.Color(0x8fd2f5),sunT=new THREE.Color(0xffe9a0);let hT=1,sT=.62;
function theme(l){const t=THEMES[l%4];skyT.setHex(t.c);sunT.setHex(t.u);hT=t.h;sT=t.s}gr.rotation.x=-Math.PI/2;S.add(gr);
S.add(mesh(B(11,.1,600),M(0x9a8f80),0,.05,-250,false));
LX.forEach(x=>[-.7,.7].forEach(o=>S.add(mesh(B(.1,.14,600),M(0xbfc3c8),x+o,.15,-250,false))));
const sleepers=[];for(let i=0;i<52;i++){const s=mesh(B(10.4,.08,.35),M(0x6b4423),0,.12,8-i*2.4,false);S.add(s);sleepers.push(s)}
[[-40,-150,48,45,0x6a8caf],[55,-165,60,55,0x8e7cc3],[-95,-170,40,34,0x5b9bd5]].forEach(([x,z,r,hh,c])=>S.add(mesh(new THREE.ConeGeometry(r,hh,7),M(c),x,hh/2,z,false)));
const hill=mesh(new THREE.SphereGeometry(30,12,8),M(0x66bb6a),20,-8,-120,false);hill.scale.y=.6;S.add(hill);
/* dekorasi sisi jalan: joglo, kelapa, pohon */
function joglo(){const g=new THREE.Group(),r=new THREE.Mesh(new THREE.ConeGeometry(4.8,2.2,4),M(0x8b3a1e)),r2=new THREE.Mesh(new THREE.ConeGeometry(2.4,1.5,4),M(0x6e2a14));
r.position.y=3.7;r2.position.y=5.2;r.rotation.y=r2.rotation.y=Math.PI/4;r.castShadow=r2.castShadow=true;
g.add(mesh(B(5,2.6,5),M(0xf1e4c3),0,1.3,0),r,r2,mesh(B(1.2,1.8,.1),M(0x5a3a1a),0,.9,2.52,false));
[[-2.4,-2.4],[2.4,-2.4],[-2.4,2.4],[2.4,2.4]].forEach(p=>g.add(mesh(new THREE.CylinderGeometry(.18,.18,2.6,8),M(0x7a3b14),p[0],1.3,p[1])));return g}
function palm(){const g=new THREE.Group();g.add(mesh(new THREE.CylinderGeometry(.22,.35,7,8),M(0x8a6a3a),0,3.5,0));
for(let k=0;k<4;k++){const l=mesh(new THREE.SphereGeometry(1,8,6),M(0x2e8b3a),0,7,0);l.scale.set(2.2,.12,.55);const h=new THREE.Group();h.add(l);l.position.x=1.9;h.rotation.y=k*Math.PI/2;h.rotation.z=-.15;g.add(h)}return g}
function tree(){const g=new THREE.Group();g.add(mesh(new THREE.CylinderGeometry(.3,.45,3,8),M(0x6b4423),0,1.5,0),mesh(new THREE.SphereGeometry(2.1,10,8),M(0x3a9d3a),0,4.4,0),mesh(new THREE.SphereGeometry(1.5,10,8),M(0x4fb04f),1,5.4,.5));return g}
const wallM=[0xf5e6c8,0xffd6a5,0xcaffbf,0xbde0fe,0xffc8dd];
function lamp(){const g=new THREE.Group();g.add(mesh(new THREE.CylinderGeometry(.08,.12,5,8),M(0x546e7a),0,2.5,0),mesh(B(.9,.14,.14),M(0x546e7a),.35,4.9,0),mesh(B(.4,.22,.3),M(0xfff59d),.8,4.8,0,false));return g}
function bush(){const g=new THREE.Group(),c=pick([0x4caf50,0x66bb6a,0x2e9e4a]);g.add(mesh(new THREE.SphereGeometry(1,10,8),M(c),0,.7,0),mesh(new THREE.SphereGeometry(.7,10,8),M(c),.9,.5,.3),mesh(new THREE.SphereGeometry(.6,10,8),M(0x81c784),-.8,.45,-.2));return g}
function fence(){const g=new THREE.Group();g.add(mesh(B(.3,1.2,7),M(0xd7a27a),0,.6,0),mesh(B(.45,.18,7.1),M(0xa1664a),0,1.25,0,false));for(let i=-3;i<=3;i+=2)g.add(mesh(B(.34,1.3,.3),M(0xbf8860),0,.65,i,false));return g}
function bamboo(){const g=new THREE.Group();for(let i=0;i<6;i++){const hh=rnd(5,8),b=mesh(new THREE.CylinderGeometry(.08,.1,hh,6),M(pick([0x9ccc65,0x7cb342,0xc0ca33])),rnd(-.8,.8),hh/2,rnd(-.8,.8));b.rotation.z=rnd(-.12,.12);g.add(b,mesh(new THREE.SphereGeometry(.5,6,4),M(0x66bb6a),b.position.x,hh-.3,b.position.z,false))}return g}
function rumah(){const g=new THREE.Group(),r=new THREE.Mesh(new THREE.ConeGeometry(3.6,1.9,4),M(0xc0563b));r.position.y=3.4;r.rotation.y=Math.PI/4;r.castShadow=true;g.add(mesh(B(4,2.5,4),M(pick(wallM)),0,1.25,0),r,mesh(B(.9,1.6,.1),M(0x6d4c41),0,.8,2.03,false),mesh(B(.8,.8,.1),M(0x90caf9),1.2,1.5,2.03,false));return g}
function warung(){const g=new THREE.Group(),aw=mesh(B(3.6,.15,1.8),M(pick([0xe53935,0x1e88e5,0x43a047])),0,2.4,1.5,false);aw.rotation.x=.25;g.add(mesh(B(3,2.2,2.4),M(0xffe0b2),0,1.1,0),aw,mesh(B(2.4,.8,.8),M(0x8d6e63),0,.4,1.6),mesh(B(.15,2.2,.15),M(0x5d4037),-1.7,1.1,2.2),mesh(B(.15,2.2,.15),M(0x5d4037),1.7,1.1,2.2));return g}
const BB=['SUGENG RAWUH','MATUR NUWUN','ALON-ALON WATON KELAKON','NGUDI BASA JAWA'].map((t,i)=>{const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.fillStyle=['#ffe14d','#ff8a65','#81d4fa','#a5d6a7'][i];x.fillRect(0,0,512,256);x.strokeStyle='#1a1209';x.lineWidth=14;x.strokeRect(7,7,498,242);x.fillStyle='#1a1209';x.textAlign='center';x.textBaseline='middle';x.font='bold '+(t.length>14?44:68)+'px Impact,Arial Black,sans-serif';const w=t.split(' ');if(w.length>2){x.fillText(w.slice(0,2).join(' '),256,95);x.fillText(w.slice(2).join(' '),256,165)}else x.fillText(t,256,128);return new THREE.CanvasTexture(c)});
function billboard(){const g=new THREE.Group();g.add(mesh(B(.25,5,.25),M(0x455a64),-1.8,2.5,0),mesh(B(.25,5,.25),M(0x455a64),1.8,2.5,0),mesh(B(4.8,2.6,.2),new THREE.MeshBasicMaterial({map:pick(BB)}),0,5,.1,false));return g}
const DT=[[lamp,8.2,9.2,2],[bush,8.4,11,2],[fence,8.2,8.7,1],[bamboo,10,13,1],[joglo,12,17,2],[rumah,11,16,2],[warung,9.4,11,1],[palm,10,16,2],[tree,10,17,2],[billboard,10,12,1]].flatMap(e=>Array(e[3]).fill(e));
const decor=[];for(let s=-1;s<=1;s+=2)for(let i=0;i<16;i++){const e=pick(DT),g=e[0]();g.userData={s,a:e[1],b:e[2]};g.position.set(s*rnd(e[1],e[2]),0,-i*12.25+rnd(-3,3));g.rotation.y=e[0]===billboard?-s*.8:e[0]===lamp?(s>0?Math.PI:0):e[0]===fence?0:rnd(0,6);S.add(g);decor.push(g)}
OLON=true;
/* gerbang sinyal */
let cpMode=false,nextCP=300,cpAt=420,gate=null,lvl=0;
function mkGate(){const g=new THREE.Group(),m=M(0x37474f),cv=document.createElement('canvas');cv.width=960;cv.height=128;const x=cv.getContext('2d');x.fillStyle='#ffca28';x.fillRect(0,0,960,128);for(let i=0;i<30;i++){x.fillStyle=i%2?'#222':'#fff';x.fillRect(i*32,0,32,14);x.fillRect(i*32,114,32,14)}x.strokeStyle='#1a1209';x.lineWidth=8;x.strokeRect(4,4,952,120);x.font='bold 84px Impact,Arial Black,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=14;x.strokeText('POS SOAL',480,68);x.fillStyle='#e53935';x.fillText('POS SOAL',480,68);
[-5.8,5.8].forEach(p=>g.add(mesh(B(.5,9.4,.5),m,p,4.7,0)));g.add(mesh(B(12,1.6,.3),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}),0,8.6,0,false),mesh(B(10.4,.04,1.2),M(0xffffff),0,.2,0,false));return g}
const gan=[];function mkGantry(){const g=new THREE.Group(),m=M(0x555a63);[-5.8,5.8].forEach(x=>g.add(mesh(B(.3,8,.3),m,x,4,0)));g.add(mesh(B(12,.4,.4),m,0,8,0));LX.forEach((x,i)=>{g.add(mesh(B(.9,1.6,.4),M(0x222222),x,7,.3,false),mesh(B(.5,.5,.1),new THREE.MeshBasicMaterial({color:i===1?0x66ff66:0xff4444}),x,7,.52,false))});return g}
for(let i=0;i<5;i++){const g=mkGantry();g.position.z=-i*40;S.add(g);gan.push(g)}
/* pemain */
const P=new THREE.Group();
const limb=(w,h,c,x,y,par=P)=>{const p=new THREE.Group();p.position.set(x,y,0);p.add(mesh(B(w,h,w),c.isMaterial?c:M(c),0,-h/2,0));par.add(p);return p};
const MT={shirt:Mu(0xe53935),pants:Mu(0x2b3a67),skin:Mu(0xffcc99),shoe:Mu(0x222222)};
const batik=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#7a4a1e';x.fillRect(0,0,64,64);x.strokeStyle='#f3d28a';x.lineWidth=3;[[16,16],[48,48],[16,48],[48,16]].forEach(([a,b])=>{x.beginPath();x.moveTo(a,b-12);x.lineTo(a+12,b);x.lineTo(a,b+12);x.lineTo(a-12,b);x.closePath();x.stroke();x.fillStyle='#e8b04a';x.fillRect(a-2,b-2,4,4)});const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();
P.add(mesh(B(.72,.85,.42),MT.shirt,0,1.2,0),mesh(B(.74,.14,.44),M(0xfdd835),0,.8,0),mesh(new THREE.SphereGeometry(.38,22,16),MT.skin,0,1.92,0));
const armL=limb(.2,.7,MT.skin,-.47,1.55),armR=limb(.2,.7,MT.skin,.47,1.55),legL=limb(.26,.8,MT.pants,-.18,.8),legR=limb(.26,.8,MT.pants,.18,.8);
[legL,legR].forEach(l=>l.add(mesh(B(.3,.2,.46),MT.shoe,0,-.74,-.06)));
let hatG=null;
const KOS_OPT={topi:['blangkon','udeng','caping','peci','baseball','rambut'],baju:['merah','biru','hijau','kuning','putih','batik'],celana:['biru tua','hitam','cokelat','putih'],kulit:['terang','sawo','gelap'],sepatu:['hitam','putih','merah']};
const KC={baju:{merah:0xe53935,biru:0x1e88e5,hijau:0x43a047,kuning:0xfdd835,putih:0xf5f5f5,batik:0xffffff},celana:{'biru tua':0x2b3a67,hitam:0x222222,cokelat:0x6d4c41,putih:0xeeeeee},kulit:{terang:0xffe0bd,sawo:0xe0a878,gelap:0x8d5524},sepatu:{hitam:0x222222,putih:0xf5f5f5,merah:0xe53935}};
let KOS={topi:'blangkon',baju:'merah',celana:'biru tua',kulit:'sawo',sepatu:'hitam'};try{Object.assign(KOS,JSON.parse(localStorage.getItem('bsj_kostum')))}catch(e){}
function mkHat(n){const g=new THREE.Group(),S0=new THREE.SphereGeometry(.4,18,10,0,Math.PI*2,0,Math.PI/2);
if(n==='blangkon')g.add(mesh(new THREE.CylinderGeometry(.33,.38,.28,18),M(0x6d3a14),0,2.25,0),mesh(B(.2,.2,.12),M(0x4e2a14),0,2.15,.38));
else if(n==='udeng'){g.add(mesh(new THREE.CylinderGeometry(.36,.4,.22,18),M(0x283593),0,2.22,0));const c=mesh(new THREE.ConeGeometry(.14,.4,8),M(0xffd54f),0,2.5,-.2);c.rotation.x=-.5;g.add(c)}
else if(n==='caping')g.add(mesh(new THREE.ConeGeometry(.85,.5,20),M(0xd9b36c),0,2.4,0));
else if(n==='peci')g.add(mesh(new THREE.CylinderGeometry(.3,.33,.32,18),M(0x111111),0,2.3,0),mesh(new THREE.CylinderGeometry(.34,.34,.05,18),M(0xffd54f),0,2.17,0,false));
else if(n==='baseball')g.add(mesh(S0,M(0xe53935),0,2.05,0),mesh(B(.5,.06,.4),M(0xb71c1c),0,2.07,-.5));
else g.add(mesh(S0,M(0x2b1d14),0,2.0,0));return g}
function dress(){MT.shirt.color.setHex(KC.baju[KOS.baju]||0xe53935);MT.shirt.map=KOS.baju==='batik'?batik:null;MT.shirt.needsUpdate=true;MT.pants.color.setHex(KC.celana[KOS.celana]||0x2b3a67);MT.skin.color.setHex(KC.kulit[KOS.kulit]||0xe0a878);MT.shoe.color.setHex(KC.sepatu[KOS.sepatu]||0x222222);if(hatG)P.remove(hatG);hatG=mkHat(KOS.topi);P.add(hatG)}
dress();
S.add(P);
const jetM=new THREE.Group(),tk=new THREE.CylinderGeometry(.17,.17,.95,12),fl=new THREE.ConeGeometry(.16,.7,10).rotateX(Math.PI),FM=new THREE.MeshBasicMaterial({color:0xffa000});
jetM.add(mesh(tk,M(0xe53935),-.2,1.25,.42),mesh(tk,M(0xe53935),.2,1.25,.42),mesh(fl,FM,-.2,.38,.42,false),mesh(fl,FM,.2,.38,.42,false),mesh(B(.7,.5,.2),M(0x455a64),0,1.3,.28),mesh(new THREE.CylinderGeometry(.12,.17,.14,10),M(0x90a4ae),-.2,.72,.42,false),mesh(new THREE.CylinderGeometry(.12,.17,.14,10),M(0x90a4ae),.2,.72,.42,false));jetM.visible=false;P.add(jetM);
const smk=[];let smkT=0;for(let i=0;i<18;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.18,6,5),new THREE.MeshBasicMaterial({color:0xffb74d,transparent:true,opacity:.7}));m.visible=false;m.userData.l=0;S.add(m);smk.push(m)}
function puff(dt){let e=pw.jet>0&&(smkT-=dt)<=0;if(e)smkT=.03;for(const m of smk){const u=m.userData;if(u.l>0){u.l-=dt;m.position.z+=speed*dt;m.position.y-=dt*1.5;const k=Math.max(0,u.l/.5);m.scale.setScalar(.6+(1-k)*2.2);m.material.opacity=k*.7;if(u.l<=0)m.visible=false}else if(e){e=false;m.visible=true;u.l=.5;m.position.set(px+(Math.random()-.5)*.5,py+.45,.55);m.material.color.setHex(pick([0xffb74d,0xeeeeee,0xff7043]))}}}
/* polisi pengejar */
const Q=new THREE.Group();let qz=3.2,qx=0,cy=0,qy=0;
Q.add(mesh(B(.8,.9,.46),M(0x1f3b8f),0,1.2,0),mesh(B(.84,.14,.5),M(0x111111),0,.8,0),mesh(new THREE.SphereGeometry(.38,14,10),M(0xe0ac8a),0,1.93,0),mesh(new THREE.CylinderGeometry(.3,.33,.2,14),M(0x14213d),0,2.12,0),mesh(B(.5,.06,.3),M(0x0b1226),0,2.02,.3),mesh(B(.14,.14,.05),M(0xfdd835),.2,1.4,.24,false));
const qaL=limb(.22,.75,0x1f3b8f,-.52,1.55,Q),qaR=limb(.22,.75,0x1f3b8f,.52,1.55,Q),qL=limb(.28,.8,0x14213d,-.2,.8,Q),qR=limb(.28,.8,0x14213d,.2,.8,Q);qaR.add(mesh(B(.08,.08,.6),M(0x222222),0,-.7,.3));const dog=new THREE.Group();dog.add(mesh(B(.4,.4,.9),M(0x8d5524),0,.6,0),mesh(B(.3,.3,.35),M(0x8d5524),0,.85,-.6),mesh(B(.1,.1,.35),M(0x5a3510),0,.6,.6,false),mesh(B(.14,.4,.14),M(0x5a3510),-.14,.2,.25),mesh(B(.14,.4,.14),M(0x5a3510),.14,.2,-.25));dog.position.x=1.1;Q.add(dog);S.add(Q);
function police(dt){const caught=state==='quiz'||state==='over',run=state==='play'||state==='menu',tz=caught?1.4:3.2-(3-revives)*.5,s=Math.sin(phase-.6)*.9;qz+=(tz-qz)*Math.min(1,dt*3);qx+=(px-qx)*Math.min(1,dt*3);qy+=(gAt(qx,qz,qy)-qy)*Math.min(1,dt*12);Q.position.set(qx,qy,qz);dog.position.y=Math.abs(Math.sin(phase*1.3))*.15;qL.rotation.x=run?s:0;qR.rotation.x=run?-s:0;qaL.rotation.x=run?-s:-.6;qaR.rotation.x=run?s:-.6;Q.rotation.x=caught?.15:0}
/* rintangan & koin */
const TC=[0xe53935,0x1e88e5,0xfb8c00,0x43a047,0x8e24aa,0x00acc1,0xfdd835,0xec407a,0x6d4c41,0x00897b,0x5e35b1,0xff7043];
function mkTrain(L=40){const g=new THREE.Group(),c=pick(TC),a=pick(TC.filter(x=>x!==c)),cars=L>20?[-10.25,10.25]:[0],cl=L>20?19.5:L-.5,fz=L/2;
cars.forEach(z=>g.add(mesh(B(2.8,4,cl),M(c),0,2,z),mesh(B(2.9,.25,cl+.1),M(pick([0xdddddd,0x90a4ae,a])),0,4.1,z),mesh(B(2.84,1,cl*.77),M(0x1a2b44),0,2.8,z,false),mesh(B(2.84,.4,cl+.05),M(a),0,1.1,z,false),mesh(B(2.86,1.1,3+Math.random()*3),M(pick(TC)),0,1.9,z+rnd(-cl/3,cl/3),false)));
if(L>20)g.add(mesh(B(1.8,2.4,1.2),M(0x222222),0,1.8,0,false));
g.add(mesh(B(2.2,1.2,.05),M(0x1a2b44),0,3,fz+.03,false),mesh(B(.4,.4,.05),M(0xffee58),-.9,.9,fz+.03,false),mesh(B(.4,.4,.05),M(0xffee58),.9,.9,fz+.03,false));return g}
function mkDrum(){const g=new THREE.Group(),c=pick([0xff7043,0x1e88e5,0xfdd835]);g.add(mesh(new THREE.CylinderGeometry(.6,.6,1.3,18),M(c),0,.65,0),mesh(new THREE.CylinderGeometry(.62,.62,.14,18),M(0xffffff),0,.4,0,false),mesh(new THREE.CylinderGeometry(.62,.62,.14,18),M(0xffffff),0,.9,0,false));return g}
function mkBarrier(){const g=new THREE.Group();g.add(mesh(B(3,1.6,1.1),M(0xb0bec5),0,.8,0));for(let i=-1;i<=1;i++)g.add(mesh(B(.4,1.62,1.12),M(0xffd54f),i*.9,.8,0,false));return g}
function mkBar(h,by){const g=new THREE.Group();g.add(mesh(B(.25,h,.25),M(0x555555),-1.5,h/2,0),mesh(B(.25,h,.25),M(0x555555),1.5,h/2,0),mesh(B(3.2,.5,.3),M(0xd32f2f),0,by,0));for(let i=-1;i<=1;i++)g.add(mesh(B(.45,.52,.32),M(0xffffff),i*1,by,0,false));return g}
const obs=[],coins=[],items=[],busy=[0,0,0];
const IT={mag:{c:0xe53935,t:10,i:'🧲',n:'Magnet'},sn:{c:0x1e88e5,t:12,i:'👟',n:'Sepatu Super'},x2:{c:0xab47bc,t:12,i:'⚡',n:'Skor 2x'},jet:{c:0x43a047,t:6,i:'🚀',n:'Jetpack'}},pw={mag:0,sn:0,x2:0,jet:0};
function addObs(t,l,z){let m,o;if(t==='train'||t==='mtrain')[m,o]=[mkTrain(),{hw:1.4,hd:20,y0:0,y1:t==='mtrain'?3.9:3.0,vz:t==='mtrain'?26+lvl*3:0,ramp:t==='train'}];else if(t==='short')[m,o]=[mkTrain(10),{hw:1.4,hd:5,y0:0,y1:3.6,vz:0}];else if(t==='drum')[m,o]=[mkDrum(),{hw:.8,hd:.8,y0:0,y1:1.4,vz:0}];else if(t==='barrier')[m,o]=[mkBarrier(),{hw:1.5,hd:.6,y0:0,y1:1.7,vz:0}];else if(t==='low')[m,o]=[mkBar(1.1,.7),{hw:1.6,hd:.25,y0:0,y1:.95,vz:0}];else[m,o]=[mkBar(2.6,1.6),{hw:1.6,hd:.25,y0:1.2,y1:2.0,vz:0}];
if(t==='train'||t==='mtrain')z-=20;if(t==='short')z-=5;m.position.set(LX[l],0,z);o.m=m;S.add(m);obs.push(o);
if(t==='train'){const rp=mesh(B(2.8,.3,10.8),M(0xc9b27c),0,1.85,25,false);rp.rotation.x=.38;m.add(rp);for(let i=-7;i<=7;i++)addCoin(l,z+i*2.6,5)}}
function gAt(x,z,y){let g=0;for(const o of obs){if(!o.ramp)continue;const p=o.m.position;if(Math.abs(p.x-x)>=1.3)continue;const zf=p.z+20-z;if(zf<=0&&zf>=-10)g=Math.max(g,4*(zf+10)/10);else if(zf>0&&p.z-20-z<=0&&y>=3.0)g=4}return g}function groundAt(){return gAt(px,0,py)}
const cG=new THREE.CylinderGeometry(.38,.38,.07,18).rotateX(Math.PI/2),cH=B(.15,.15,.1),cM=new THREE.MeshToonMaterial({color:0xffc107,emissive:0x8a5a00,gradientMap:gm}),cD=M(0x5a3a00);
function addCoin(l,z,y=1){const g=new THREE.Group();const ol=new THREE.Mesh(cG,OLM);ol.scale.set(1.16,1.16,2.4);g.add(new THREE.Mesh(cG,cM),new THREE.Mesh(cH,cD),ol);g.position.set(LX[l],y,z);S.add(g);coins.push(g)}
function addItem(k,l,z,y=1.5){const c=IT[k].c,mt=new THREE.MeshToonMaterial({color:c,emissive:c,emissiveIntensity:.5,gradientMap:gm}),g=new THREE.Group();g.add(new THREE.Mesh(k==='mag'?new THREE.TorusGeometry(.4,.16,8,14):k==='sn'?B(.6,.6,.9):k==='x2'?new THREE.OctahedronGeometry(.55):new THREE.CylinderGeometry(.3,.3,.9,10),mt));{const m0=g.children[0],ol=new THREE.Mesh(m0.geometry,OLM);ol.scale.setScalar(1.2);m0.add(ol)}g.position.set(LX[l],y,z);g.userData.k=k;S.add(g);items.push(g)}
function spawnRow(){const Z=-120,ls=[0,1,2].sort(()=>Math.random()-.5),used=[],placed=[];
if(Math.random()<.95){const n=Math.min(Math.random()<.65+lvl*.05?2:1,2-busy.filter(b=>b>0).length);for(const l of ls){if(used.length>=n)break;if(busy[l]>0)continue;used.push(l);const r=Math.random();const m0=.4+Math.min(.12,lvl*.04);let t=r<.08?'train':r<m0?'mtrain':r<m0+.09?'short':r<m0+.18?'drum':r<m0+.27?'barrier':r<m0+.39?'low':'high';if(t==='mtrain'&&obs.some(o=>o.vz===0&&Math.abs(o.m.position.x-LX[l])<.5))t=pick(['low','high']);addObs(t,l,Z);placed.push([t,l]);busy[l]=t==='train'?50:t==='mtrain'?42:t==='short'?20:10}}
const f=ls.filter(l=>!used.includes(l)&&busy[l]<=0)[0],n=Math.random()<.5?6:4;if(f!==undefined){for(let i=0;i<n;i++)addCoin(f,Z-i*2.2);busy[f]=Math.max(busy[f],14)}
if(placed.length&&Math.random()<.1){const [t,l]=pick(placed),k=pick(Object.keys(IT));if(t==='train')addItem(k,l,Z-20,5.6);else if(t==='low')addItem(k,l,Z,2.7);else if(t==='high')addItem(k,l,Z,.8);else addItem(k,l,Z+14,1.5)}}
function clearAhead(){for(let i=items.length-1;i>=0;i--)if(items[i].position.z>-50){S.remove(items[i]);items.splice(i,1)}for(let i=obs.length-1;i>=0;i--)if(obs[i].m.position.z>-50){S.remove(obs[i].m);obs.splice(i,1)}for(let i=coins.length-1;i>=0;i--)if(coins[i].position.z>-50){S.remove(coins[i]);coins.splice(i,1)}}
function clearAll(){obs.forEach(o=>S.remove(o.m));coins.forEach(c=>S.remove(c));obs.length=coins.length=0;items.forEach(c=>S.remove(c));items.length=0;busy.fill(0)}

/* ===== Profil kontras 3D: lembut (default) / normal / tinggi ===== */
const LOOKS={lembut:{h:1.08,s:.8,ol:0x6b5442},normal:{h:1,s:1,ol:0x4a3626},tinggi:{h:.9,s:1.3,ol:0x1a1209}};let LK=LOOKS.lembut;
function applyLook(){LK=LOOKS[SET.contrast]||LOOKS.lembut;OLM.color.setHex(LK.ol)}

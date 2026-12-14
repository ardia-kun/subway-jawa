'use strict';
/* ===== Three.js Engine & World ===== */
const R=new THREE.WebGLRenderer({canvas:$('c'),antialias:!LOW,powerPreference:'high-performance'});
R.setPixelRatio(1);
R.shadowMap.enabled=true;
R.shadowMap.type=THREE.PCFSoftShadowMap;

const S=new THREE.Scene();
S.background=new THREE.Color(0x8fd2f5);
S.fog=new THREE.Fog(0x8fd2f5,48,160);

const cam=new THREE.PerspectiveCamera(60,1,.1,220);
const hemi=new THREE.HemisphereLight(0xffffff,0xb4c9a0,1.08);
S.add(hemi);
const sun=new THREE.DirectionalLight(0xfff4d6,.72);
sun.position.set(12,24,10);
sun.target.position.set(0,0,-12);
sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-20,right:20,top:38,bottom:-38,near:4,far:70});
S.add(sun,sun.target);

const gm=new THREE.DataTexture(new Uint8Array([175,212,240,255]),4,1,THREE.LuminanceFormat);
gm.minFilter=gm.magFilter=THREE.NearestFilter;
gm.needsUpdate=true;

const MC={};
const Mu=c=>{
  const k=new THREE.Color(c);
  k.offsetHSL(0,-.05,.01);
  return new THREE.MeshToonMaterial({color:k,gradientMap:gm});
};
const M=c=>MC[c]||(MC[c]=Mu(c));
const BG={};
const B=(w,h,d)=>{const k=w+','+h+','+d;return BG[k]||(BG[k]=new THREE.BoxGeometry(w,h,d))};
const OLM=new THREE.MeshBasicMaterial({color:0x5b4634,side:THREE.BackSide});
let OLON=false;

const mesh=(g,m,x,y,z,cs=true)=>{
  const o=new THREE.Mesh(g,m);
  o.position.set(x,y,z);
  o.castShadow=cs;
  o.receiveShadow=true;
  if(OLON&&cs){
    if(!g.boundingBox)g.computeBoundingBox();
    const s=new THREE.Vector3();
    g.boundingBox.getSize(s);
    const f=v=>Math.min(5,1+.075/Math.max(v,.02));
    const l=new THREE.Mesh(g,OLM);
    l.scale.set(f(s.x),f(s.y),f(s.z));
    o.add(l);
  }
  return o;
};

let baseFov=60;
function resize(){
  R.setSize(innerWidth,innerHeight);
  cam.aspect=innerWidth/innerHeight;
  baseFov=cam.aspect<1?76:60;
  cam.fov=baseFov;
  cam.updateProjectionMatrix();
}
addEventListener('resize',resize);
resize();

const LX=[-3.2,0,3.2];

/* ===== Procedural Textures ===== */
function mkTex(w,h,fn,rx=1,ry=1){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  fn(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.repeat.set(rx,ry);
  t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
  return t;
}

const groundTex=mkTex(256,256,(x)=>{
  x.fillStyle='#6ac948';x.fillRect(0,0,256,256);
  x.fillStyle='#5eb83e';
  for(let i=0;i<18;i++)x.fillRect(Math.random()*240,Math.random()*240,18+Math.random()*24,10+Math.random()*16);
  x.strokeStyle='#3d962a';x.lineWidth=3;x.lineCap='round';
  for(let i=0;i<44;i++){
    const a=Math.random()*240+8,b=Math.random()*240+12;
    x.beginPath();x.moveTo(a,b);x.lineTo(a-5,b-9);x.moveTo(a,b);x.lineTo(a+5,b-9);x.moveTo(a,b);x.lineTo(a,b-12);x.stroke();
  }
  const fl=['#fff176','#ffab91','#ffffff'];
  for(let i=0;i<10;i++){x.fillStyle=fl[i%3];x.beginPath();x.arc(Math.random()*240+8,Math.random()*240+8,2.6,0,7);x.fill()}
},40,60);

const paddyTex=mkTex(128,128,(x)=>{
  for(let i=0;i<8;i++){
    x.fillStyle=i%2?'#aee055':'#81be42';
    x.fillRect(0,i*16,128,16);
    x.fillStyle='rgba(255,255,255,0.12)';
    x.fillRect(0,i*16+12,128,3);
  }
  x.fillStyle='#6d5233';
  x.fillRect(0,0,6,128);
  x.fillRect(122,0,6,128);
},3,60);

const ballastTex=mkTex(256,256,(x)=>{
  x.fillStyle='#8c8275';x.fillRect(0,0,256,256);
  x.fillStyle='#786f63';x.fillRect(0,0,16,256);x.fillRect(240,0,16,256);
  const cols=['#9e9588','#70675c','#a9a093','#615950','#b5ac9f'];
  for(let i=0;i<420;i++){
    x.fillStyle=cols[i%cols.length];
    x.fillRect(Math.random()*252,Math.random()*252,3+Math.random()*5,3+Math.random()*5);
  }
},3,140);

const rampTex=mkTex(128,256,(x)=>{
  x.fillStyle='#d8b775';x.fillRect(0,0,128,256);
  x.fillStyle='#c49f5a';
  for(let i=0;i<16;i++)x.fillRect(0,i*16,128,2);
  x.fillStyle='#ffb300';x.fillRect(0,0,14,256);x.fillRect(114,0,14,256);
  x.fillStyle='#222';
  for(let i=0;i<16;i+=2){x.fillRect(0,i*16,14,16);x.fillRect(114,i*16,14,16)}
  x.strokeStyle='#ffe14d';x.lineWidth=10;x.lineCap='round';x.lineJoin='round';
  for(let y=46;y<240;y+=64){
    x.beginPath();x.moveTo(32,y+24);x.lineTo(64,y);x.lineTo(96,y+24);x.stroke();
  }
},1,1);

/* ===== Sky, Sun, Moon, Stars & 4 Javanese Biomes ===== */
const THEMES=[
  {name:'🌾 Pedesaan & Sawah',c:0x8fd2f5,h:.92,s:.58,u:0xffe9a0,night:0,gr:0xffffff,pd:0xffffff},
  {name:'🛕 Kawasan Candi',c:0xf2a777,h:.88,s:.55,u:0xff9452,night:.25,gr:0xf5d4a8,pd:0xe0bd80},
  {name:'🏮 Pasar Malam',c:0x6b5aa8,h:.80,s:.46,u:0xffb8a8,night:.65,gr:0x9ea8cc,pd:0x8692b8},
  {name:'👑 Malam Keraton',c:0x1b274d,h:.70,s:.36,u:0xf5f5dc,night:1,gr:0x7384b0,pd:0x5d6e96}
];
const skyT=new THREE.Color(0x8fd2f5),sunT=new THREE.Color(0xffe9a0),grT=new THREE.Color(0xffffff),pdT=new THREE.Color(0xffffff);
let hT=.92,sT=.58,nightT=0,nightCur=0,biomeCur=0;
function theme(l){
  biomeCur=l%4;
  const t=THEMES[biomeCur];
  skyT.setHex(t.c);sunT.setHex(t.u);grT.setHex(t.gr);pdT.setHex(t.pd);hT=t.h;sT=t.s;nightT=t.night;
}

const sunHalo=new THREE.Mesh(new THREE.CircleGeometry(21,28),new THREE.MeshBasicMaterial({color:0xffe082,transparent:true,opacity:.28,fog:false}));
const sunO=new THREE.Mesh(new THREE.CircleGeometry(13.5,24),new THREE.MeshBasicMaterial({color:0xffb300,fog:false}));
const sunI=new THREE.Mesh(new THREE.CircleGeometry(9.8,24),new THREE.MeshBasicMaterial({color:0xffe14d,fog:false}));
sunHalo.position.set(45,50,-182);sunO.position.set(45,50,-181);sunI.position.set(45,50,-180);
S.add(sunHalo,sunO,sunI);

const moonG=new THREE.Group();
moonG.add(
  new THREE.Mesh(new THREE.CircleGeometry(11,24),new THREE.MeshBasicMaterial({color:0xfff9c4,transparent:true,opacity:.22,fog:false})),
  new THREE.Mesh(new THREE.CircleGeometry(7.2,24),new THREE.MeshBasicMaterial({color:0xfffde7,fog:false}))
);
moonG.position.set(-48,54,-180);
moonG.visible=false;
S.add(moonG);

const starGeo=new THREE.BufferGeometry();
const starPos=new Float32Array(120*3);
for(let i=0;i<120;i++){
  starPos[i*3]=rnd(-150,150);
  starPos[i*3+1]=rnd(26,95);
  starPos[i*3+2]=-rnd(155,195);
}
starGeo.setAttribute('position',new THREE.BufferAttribute(starPos,3));
const starMat=new THREE.PointsMaterial({color:0xffffff,size:1.5,transparent:true,opacity:0,fog:false});
const stars=new THREE.Points(starGeo,starMat);
S.add(stars);

const cloudM=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.92,fog:false}),clouds=[];
for(let i=0;i<10;i++){
  const c=new THREE.Group();
  for(let j=0;j<4;j++){
    const s=new THREE.Mesh(new THREE.SphereGeometry(3.2+Math.random()*2.2,10,8),cloudM);
    s.position.set(j*3.2-5,Math.random()*1.6,Math.random());
    s.scale.y=.68;
    c.add(s);
  }
  c.position.set(-120+i*27,rnd(34,52),-rnd(125,175));
  S.add(c);
  clouds.push(c);
}

/* Ground, Paddy, Track Bed & Rails */
const paddyMat=new THREE.MeshToonMaterial({map:paddyTex,gradientMap:gm});
[-1,1].forEach(s=>{
  const p=mesh(new THREE.PlaneGeometry(44,620),paddyMat,s*39,.04,-210,false);
  p.rotation.x=-Math.PI/2;
  S.add(p);
});
const groundMat=new THREE.MeshToonMaterial({map:groundTex,gradientMap:gm});
const gr=mesh(new THREE.PlaneGeometry(420,620),groundMat,0,0,-210,false);
gr.rotation.x=-Math.PI/2;
S.add(gr);

const ballastMat=new THREE.MeshToonMaterial({map:ballastTex,gradientMap:gm});
S.add(mesh(B(11.4,.12,620),ballastMat,0,.06,-255,false));
/* Raised curb edges along the railway */
[-5.85,5.85].forEach(x=>S.add(mesh(B(.4,.26,620),M(0xbdb5a8),x,.13,-255,false)));

const railMat=M(0xdce2e8);
LX.forEach(x=>[-.72,.72].forEach(o=>S.add(mesh(B(.11,.16,620),railMat,x+o,.16,-255,false))));

/* v31: 55 bantalan rel digabung jadi SATU mesh (1 draw call, bukan 54) yang digeser berulang tiap 2.4 unit */
const SL_SP=2.4,SL_N=55;let slOff=0;
const sleeperMesh=(()=>{
  const n=SL_N,pos=new Float32Array(n*24*3),nor=new Float32Array(n*24*3),idx=new Uint16Array(n*36),bg=new THREE.BoxGeometry(10.5,.09,.38),bp=bg.attributes.position,bn=bg.attributes.normal,bi=bg.index;
  for(let i=0;i<n;i++){
    for(let v=0;v<24;v++){pos.set([bp.getX(v),bp.getY(v)+.13,bp.getZ(v)+8-i*SL_SP],(i*24+v)*3);nor.set([bn.getX(v),bn.getY(v),bn.getZ(v)],(i*24+v)*3)}
    for(let k=0;k<36;k++)idx[i*36+k]=bi.getX(k)+i*24;
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setIndex(new THREE.BufferAttribute(idx,1));
  const m=new THREE.Mesh(g,M(0x5c381c));m.receiveShadow=true;m.frustumCulled=false;S.add(m);bg.dispose();return m;
})();
function moveSleepers(d){slOff=(slOff+d)%SL_SP;sleeperMesh.position.z=slOff}

/* Distant Javanese Volcanoes, Hills & Prambanan Silhouette */
[[-44,-158,52,52,0x5c82a8],[56,-170,64,62,0x7d6bb5],[-100,-174,44,38,0x4f8ec7],[108,-168,46,42,0x6780a8]].forEach(([x,z,r,hh,c])=>{
  const m=mesh(new THREE.ConeGeometry(r,hh,8),M(c),x,hh/2,z,false);
  S.add(m);
  const cap=mesh(new THREE.ConeGeometry(r*.28,hh*.28,8),M(0xdce8f5),x,hh*.86,z,false);
  S.add(cap);
});
const hill=mesh(new THREE.SphereGeometry(34,12,8),M(0x5eb862),22,-10,-128,false);hill.scale.y=.55;S.add(hill);
const hill2=mesh(new THREE.SphereGeometry(28,12,8),M(0x4ea854),-28,-9,-136,false);hill2.scale.y=.5;S.add(hill2);

const candiBg=new THREE.Group();
[[-18,0,22],[0,0,34],[18,0,22],[-34,4,15],[34,4,15]].forEach(([x,z,h])=>{
  const sm=M(0x5c4f49);
  candiBg.add(
    mesh(B(h*.38,h*.35,h*.38),sm,x,h*.17,z,false),
    mesh(B(h*.28,h*.3,h*.28),sm,x,h*.48,z,false),
    mesh(new THREE.ConeGeometry(h*.18,h*.42,4),sm,x,h*.82,z,false)
  );
});
candiBg.position.set(0,0,-148);
candiBg.visible=false;
S.add(candiBg);

/* ===== Javanese Roadside Decor ===== */
const glowWinMat=new THREE.MeshBasicMaterial({color:0xffe082});
const lampBulbMat=new THREE.MeshBasicMaterial({color:0xfff59d});
const oborFlameMat=new THREE.MeshBasicMaterial({color:0xff9100});
const lenteraMat=new THREE.MeshBasicMaterial({color:0xff5252});
const nightGlowMeshes=[],oborFlames=[];

function joglo(){
  const g=new THREE.Group();
  const r=new THREE.Mesh(new THREE.ConeGeometry(5.2,2.1,4),M(0x9a3d1e));
  const r2=new THREE.Mesh(new THREE.ConeGeometry(2.5,1.6,4),M(0x742812));
  r.position.y=3.8;r2.position.y=5.3;r.rotation.y=r2.rotation.y=Math.PI/4;
  r.castShadow=r2.castShadow=true;
  g.add(
    mesh(B(6.2,.28,6.2),M(0xbcaaa4),0,.14,0,false),
    mesh(B(5,2.6,5),M(0xf3e5c8),0,1.5,0),
    r,r2,
    mesh(B(1.2,1.8,.12),M(0x5a3416),0,1.1,2.52,false)
  );
  [-1.5,1.5].forEach(wx=>{
    const w=mesh(B(.85,.85,.1),glowWinMat,wx,1.65,2.52,false);
    g.add(w);nightGlowMeshes.push(w);
  });
  [[-2.5,-2.5],[2.5,-2.5],[-2.5,2.5],[2.5,2.5]].forEach(p=>g.add(mesh(new THREE.CylinderGeometry(.17,.19,2.8,8),M(0x6d3512),p[0],1.5,p[1])));
  return g;
}

function candi(){
  const g=new THREE.Group(),st=M(0x8d8278),dk=M(0x6e645b);
  [-1.5,1.5].forEach(x=>{
    g.add(
      mesh(B(1.6,1.1,1.6),dk,x,.55,0),
      mesh(B(1.3,1.5,1.3),st,x,1.8,0),
      mesh(B(1.0,1.2,1.0),dk,x,3.1,0),
      mesh(B(.72,.9,.72),st,x,4.1,0),
      mesh(B(.42,.7,.42),dk,x,4.85,0)
    );
  });
  return g;
}

function obor(){
  const g=new THREE.Group();
  const flm=new THREE.Mesh(new THREE.ConeGeometry(.24,.65,7),oborFlameMat);
  flm.position.set(0,3.55,0);
  g.add(
    mesh(B(.7,.6,.7),M(0x6e645b),0,.3,0,false),
    mesh(new THREE.CylinderGeometry(.12,.16,2.8,7),M(0x6d4c23),0,1.8,0,false),
    mesh(new THREE.CylinderGeometry(.24,.16,.32,8),M(0x3e2723),0,3.15,0,false),
    flm
  );
  oborFlames.push(flm);
  return g;
}

function lenteraKeraton(){
  const g=new THREE.Group();
  const lnt=mesh(new THREE.OctahedronGeometry(.42),lenteraMat,0,4.1,0,false);
  g.add(
    mesh(B(.8,.4,.8),M(0x263238),0,.2,0,false),
    mesh(new THREE.CylinderGeometry(.1,.13,3.8,8),M(0x1a1a1a),0,2.1,0,false),
    mesh(B(.55,.12,.55),M(0xffca28),0,4.65,0,false),
    lnt
  );
  nightGlowMeshes.push(lnt);
  return g;
}

function palm(){
  const g=new THREE.Group();
  for(let i=0;i<5;i++){
    const seg=mesh(new THREE.CylinderGeometry(.2+.03*(4-i),.24+.03*(4-i),1.55,7),M(i%2?0x8a6738:0x78582e),i*.12,i*1.4+.75,0);
    seg.rotation.z=-.08;
    g.add(seg);
  }
  const topX=.55,topY=7.2;
  for(let k=0;k<6;k++){
    const h=new THREE.Group();
    h.position.set(topX,topY,0);
    const l=mesh(new THREE.SphereGeometry(1,8,6),M(k%2?0x2e8b3a:0x38a144),1.9,0,0);
    l.scale.set(2.3,.14,.55);
    h.add(l);
    h.rotation.y=k*(Math.PI/3);
    h.rotation.z=-.24;
    g.add(h);
  }
  for(let k=0;k<3;k++){
    const a=k*2.1;
    g.add(mesh(new THREE.SphereGeometry(.26,7,6),M(0x6d4c23),topX+Math.cos(a)*.35,topY-.3,Math.sin(a)*.35,false));
  }
  return g;
}

function tree(){
  const g=new THREE.Group();
  g.add(
    mesh(new THREE.CylinderGeometry(.34,.52,3.2,8),M(0x6b4423),0,1.6,0),
    mesh(new THREE.SphereGeometry(2.2,10,8),M(0x359638),0,4.5,0),
    mesh(new THREE.SphereGeometry(1.6,10,8),M(0x4cb04c),1.1,5.4,.5),
    mesh(new THREE.SphereGeometry(1.4,10,8),M(0x2d8232),-1.1,4.8,-.5)
  );
  return g;
}

const wallM=[0xf5e6c8,0xffd6a5,0xcaffbf,0xbde0fe,0xffc8dd];
function lamp(){
  const g=new THREE.Group();
  const bulb=mesh(B(.46,.24,.34),lampBulbMat,.85,4.85,0,false);
  g.add(
    mesh(new THREE.CylinderGeometry(.09,.14,5.1,8),M(0x455a64),0,2.55,0),
    mesh(B(1.0,.14,.14),M(0x455a64),.4,5.0,0),
    bulb
  );
  nightGlowMeshes.push(bulb);
  return g;
}

function bush(){
  const g=new THREE.Group(),c=pick([0x4caf50,0x66bb6a,0x2e9e4a]);
  g.add(
    mesh(new THREE.SphereGeometry(1.05,10,8),M(c),0,.7,0),
    mesh(new THREE.SphereGeometry(.72,10,8),M(c),.9,.52,.3),
    mesh(new THREE.SphereGeometry(.62,10,8),M(0x81c784),-.82,.45,-.2),
    mesh(new THREE.SphereGeometry(.18,6,5),M(0xffeb3b),.3,1.2,.6,false),
    mesh(new THREE.SphereGeometry(.16,6,5),M(0xff7043),-.4,.9,.65,false)
  );
  return g;
}

function fence(){
  const g=new THREE.Group();
  g.add(mesh(B(.28,1.15,7),M(0xd7a27a),0,.58,0),mesh(B(.44,.18,7.1),M(0x9e6346),0,1.22,0,false));
  for(let i=-3;i<=3;i+=2)g.add(mesh(B(.34,1.3,.3),M(0xbf8860),0,.65,i,false));
  return g;
}

function bamboo(){
  const g=new THREE.Group();
  for(let i=0;i<6;i++){
    const hh=rnd(5.2,8.4),b=mesh(new THREE.CylinderGeometry(.08,.11,hh,6),M(pick([0x9ccc65,0x7cb342,0xc0ca33])),rnd(-.8,.8),hh/2,rnd(-.8,.8));
    b.rotation.z=rnd(-.12,.12);
    g.add(b,mesh(new THREE.SphereGeometry(.55,6,4),M(0x66bb6a),b.position.x,hh-.3,b.position.z,false));
  }
  return g;
}

function rumah(){
  const g=new THREE.Group(),r=new THREE.Mesh(new THREE.ConeGeometry(3.8,2.0,4),M(0xc0563b));
  r.position.y=3.5;r.rotation.y=Math.PI/4;r.castShadow=true;
  const win=mesh(B(.85,.85,.1),glowWinMat,1.2,1.5,2.03,false);
  nightGlowMeshes.push(win);
  g.add(mesh(B(4,2.5,4),M(pick(wallM)),0,1.25,0),r,mesh(B(.9,1.6,.1),M(0x6d4c41),0,.8,2.03,false),win);
  return g;
}

function warung(){
  const g=new THREE.Group(),aw=mesh(B(3.8,.16,1.9),M(pick([0xe53935,0x1e88e5,0x43a047])),0,2.45,1.5,false);
  aw.rotation.x=.25;
  const lantern=mesh(new THREE.SphereGeometry(.22,8,6),lampBulbMat,0,2.15,2.0,false);
  nightGlowMeshes.push(lantern);
  g.add(
    mesh(B(3,2.2,2.4),M(0xffe0b2),0,1.1,0),aw,lantern,
    mesh(B(2.6,.85,.8),M(0x8d6e63),0,.42,1.6),
    mesh(B(.15,2.2,.15),M(0x5d4037),-1.7,1.1,2.2),
    mesh(B(.15,2.2,.15),M(0x5d4037),1.7,1.1,2.2)
  );
  return g;
}

const BB=['SUGENG RAWUH','MATUR NUWUN','ALON-ALON WATON KELAKON','NGUDI BASA JAWA','RAHAYU SLAMET'].map((t,i)=>{
  const c=document.createElement('canvas');c.width=512;c.height=256;
  const x=c.getContext('2d');
  x.fillStyle=['#ffe14d','#ff8a65','#81d4fa','#a5d6a7','#ce93d8'][i];
  x.fillRect(0,0,512,256);
  x.strokeStyle='#1a1209';x.lineWidth=14;x.strokeRect(7,7,498,242);
  x.fillStyle='#1a1209';x.textAlign='center';x.textBaseline='middle';
  x.font='bold '+(t.length>14?42:64)+'px Impact,Arial Black,sans-serif';
  const w=t.split(' ');
  if(w.length>2){x.fillText(w.slice(0,2).join(' '),256,95);x.fillText(w.slice(2).join(' '),256,165)}
  else x.fillText(t,256,128);
  return new THREE.CanvasTexture(c);
});
function billboard(){
  const g=new THREE.Group();
  g.add(
    mesh(B(.25,5,.25),M(0x455a64),-1.8,2.5,0),
    mesh(B(.25,5,.25),M(0x455a64),1.8,2.5,0),
    mesh(B(4.8,2.6,.2),new THREE.MeshBasicMaterial({map:pick(BB)}),0,5,.1,false)
  );
  return g;
}

const DT=[[lamp,8.2,9.2,2],[obor,8.1,8.9,2],[lenteraKeraton,8.1,8.9,1],[bush,8.4,11,2],[fence,8.2,8.7,1],[bamboo,10,13,1],[joglo,12,17,2],[candi,9.8,12.5,2],[rumah,11,16,2],[warung,9.4,11,2],[palm,10,16,2],[tree,10,17,2],[billboard,10,12,1]].flatMap(e=>Array(e[3]).fill(e));
const decor=[];
for(let s=-1;s<=1;s+=2){
  for(let i=0;i<16;i++){
    const e=pick(DT),g=e[0]();
    g.userData={s,a:e[1],b:e[2]};
    g.position.set(s*rnd(e[1],e[2]),0,-i*12.25+rnd(-3,3));
    g.rotation.y=e[0]===billboard?-s*.8:e[0]===lamp?(s>0?Math.PI:0):e[0]===fence?0:e[0]===candi?(s>0?Math.PI/2:-Math.PI/2):rnd(0,6);
    S.add(g);
    decor.push(g);
  }
}

OLON=true;

/* ===== Gerbang Pos Soal (dengan Ornamen Wayang Gunungan) & Sinyal ===== */
let cpMode=false,nextCP=300,cpAt=420,lvl=0;
function mkGate(){
  const g=new THREE.Group(),m=M(0x5d3a1a),cv=document.createElement('canvas');
  cv.width=960;cv.height=128;
  const x=cv.getContext('2d');
  x.fillStyle='#ffca28';x.fillRect(0,0,960,128);
  for(let i=0;i<30;i++){x.fillStyle=i%2?'#222':'#fff';x.fillRect(i*32,0,32,14);x.fillRect(i*32,114,32,14)}
  x.strokeStyle='#1a1209';x.lineWidth=8;x.strokeRect(4,4,952,120);
  x.font='bold 84px Impact,Arial Black,sans-serif';x.textAlign='center';x.textBaseline='middle';
  x.lineJoin='round';x.lineWidth=14;x.strokeText('POS SOAL',480,68);
  x.fillStyle='#e53935';x.fillText('POS SOAL',480,68);
  [-5.8,5.8].forEach(p=>{
    g.add(mesh(B(.62,9.6,.62),m,p,4.8,0));
    g.add(mesh(B(.9,.42,.9),M(0xffca28),p,9.7,0,false));
    g.add(mesh(new THREE.ConeGeometry(.45,1.1,4),M(0xffb300),p,10.45,0,false));
  });
  /* Ornamen Wayang Gunungan di puncak gerbang */
  const gun=new THREE.Group();
  gun.add(
    mesh(B(2.8,.45,.3),M(0x5d3a1a),0,9.6,0,false),
    mesh(new THREE.ConeGeometry(1.75,3.2,4),M(0xffb300),0,11.35,0,false),
    mesh(new THREE.ConeGeometry(1.25,2.4,4),M(0x8d4e1f),0,11.2,.08,false),
    mesh(new THREE.OctahedronGeometry(.36),new THREE.MeshBasicMaterial({color:0xe53935}),0,10.95,.36,false)
  );
  gun.children[1].rotation.y=gun.children[2].rotation.y=Math.PI/4;
  g.add(
    gun,
    mesh(B(12.2,1.65,.32),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}),0,8.6,0,false),
    mesh(B(10.6,.06,1.3),M(0xffffff),0,.2,0,false)
  );
  return g;
}
/* Reuse singleton gate agar tidak membuat CanvasTexture ulang */
const gate=mkGate();
gate.visible=false;
S.add(gate);

const gan=[],ganLights=[],festGroups=[];
const FEST_COLS=[0xff5252,0xffd740,0x69f0ae,0x40c4ff,0xffab40,0xe040fb,0xffe082];
function mkGantry(){
  const g=new THREE.Group(),m=M(0x555a63);
  [-5.8,5.8].forEach(x=>g.add(mesh(B(.32,8.2,.32),m,x,4.1,0)));
  g.add(mesh(B(12.2,.42,.42),m,0,8.1,0));
  LX.forEach((x,i)=>{
    g.add(mesh(B(.9,1.65,.42),M(0x222222),x,7,.3,false));
    const lt=new THREE.Mesh(B(.5,.5,.1),new THREE.MeshBasicMaterial({color:i===1?0x66ff66:0xff4444}));
    lt.position.set(x,7,.52);
    g.add(lt);
    ganLights.push({m:lt,i});
  });
  /* Untaian lampu gantung Pasar Malam / Keraton */
  const fg=new THREE.Group();
  for(let i=0;i<7;i++){
    const lx=-4.8+i*1.6,sag=Math.sin(i/6*Math.PI)*.65;
    const bulb=new THREE.Mesh(new THREE.SphereGeometry(.22,7,6),new THREE.MeshBasicMaterial({color:FEST_COLS[i%FEST_COLS.length]}));
    bulb.position.set(lx,7.55-sag,.12);
    fg.add(bulb);
  }
  fg.visible=false;
  g.add(fg);
  festGroups.push(fg);
  return g;
}
for(let i=0;i<5;i++){const g=mkGantry();g.position.z=-i*40;S.add(g);gan.push(g)}

/* ===== Pemain (Character) & Kostum ===== */
const P=new THREE.Group();
const limb=(w,h,c,x,y,par=P)=>{
  const p=new THREE.Group();
  p.position.set(x,y,0);
  p.add(mesh(B(w,h,w),c.isMaterial?c:M(c),0,-h/2,0));
  par.add(p);
  return p;
};

const MT={shirt:Mu(0xe53935),pants:Mu(0x2b3a67),skin:Mu(0xffcc99),shoe:Mu(0x222222)};

const batik=mkTex(64,64,(x)=>{
  x.fillStyle='#7a4a1e';x.fillRect(0,0,64,64);
  x.strokeStyle='#f3d28a';x.lineWidth=3;
  [[16,16],[48,48],[16,48],[48,16]].forEach(([a,b])=>{
    x.beginPath();x.moveTo(a,b-12);x.lineTo(a+12,b);x.lineTo(a,b+12);x.lineTo(a-12,b);x.closePath();x.stroke();
    x.fillStyle='#e8b04a';x.fillRect(a-2,b-2,4,4);
  });
},1,1);

const batikParang=mkTex(64,64,(x)=>{
  x.fillStyle='#233158';x.fillRect(0,0,64,64);
  x.strokeStyle='#f5c962';x.lineWidth=5;
  for(let i=-64;i<128;i+=16){
    x.beginPath();x.moveTo(i,0);x.lineTo(i+64,64);x.stroke();
  }
  x.strokeStyle='#fff1c1';x.lineWidth=2;
  for(let i=-56;i<128;i+=16){
    x.beginPath();x.moveTo(i,0);x.lineTo(i+64,64);x.stroke();
  }
},1,1);

const surjanTex=mkTex(64,64,(x)=>{
  x.fillStyle='#4e342e';x.fillRect(0,0,64,64);
  for(let i=0;i<64;i+=8){
    x.fillStyle=i%16?'#d7b892':'#8d6e63';
    x.fillRect(i,0,3,64);
  }
},1,1);

/* Torso, belt, head, face */
P.add(
  mesh(B(.74,.86,.44),MT.shirt,0,1.2,0),
  mesh(B(.76,.14,.46),M(0xfdd835),0,.8,0),
  mesh(B(.22,.16,.06),M(0xffb300),0,.8,-.24,false),
  mesh(new THREE.SphereGeometry(.38,22,16),MT.skin,0,1.92,0),
  /* Eyes & smile on front (-z) */
  mesh(new THREE.SphereGeometry(.055,8,6),M(0x1a1209),-.13,1.96,-.34,false),
  mesh(new THREE.SphereGeometry(.055,8,6),M(0x1a1209),.13,1.96,-.34,false),
  mesh(new THREE.SphereGeometry(.02,6,4),M(0xffffff),-.11,1.98,-.39,false),
  mesh(new THREE.SphereGeometry(.02,6,4),M(0xffffff),.15,1.98,-.39,false),
  mesh(B(.18,.045,.04),M(0x8d3b24),0,1.81,-.36,false)
);

const armL=limb(.2,.7,MT.skin,-.48,1.55);
const armR=limb(.2,.7,MT.skin,.48,1.55);
/* Short sleeves */
armL.add(mesh(B(.24,.26,.24),MT.shirt,0,-.13,0));
armR.add(mesh(B(.24,.26,.24),MT.shirt,0,-.13,0));

const legL=limb(.26,.8,MT.pants,-.18,.8);
const legR=limb(.26,.8,MT.pants,.18,.8);
[legL,legR].forEach(l=>{
  l.add(mesh(B(.31,.2,.48),MT.shoe,0,-.74,-.06));
  l.add(mesh(B(.32,.06,.5),M(0xf5f5f5),0,-.84,-.06,false));
});

/* Super Sneaker visual overlays */
const shoeMat=new THREE.MeshBasicMaterial({color:0x29b6f6});
const shoeL=new THREE.Group(),shoeR=new THREE.Group();
[shoeL,shoeR].forEach((sh,idx)=>{
  sh.add(
    mesh(B(.38,.26,.58),shoeMat,0,-.73,-.08,false),
    mesh(B(.42,.08,.18),M(0xffe14d),0,-.72,-.4,false),
    mesh(B(.1,.22,.28),M(0xffffff),idx===0?-.22:.22,-.66,.12,false)
  );
  sh.visible=false;
});
legL.add(shoeL);
legR.add(shoeR);

/* Grounded Blob Shadow under player for crisp jump depth perception */
const shadowTex=mkTex(64,64,(x)=>{
  const g=x.createRadialGradient(32,32,4,32,32,30);
  g.addColorStop(0,'rgba(15,10,5,0.52)');
  g.addColorStop(1,'rgba(15,10,5,0)');
  x.fillStyle=g;x.fillRect(0,0,64,64);
},1,1);
const playerShadow=new THREE.Mesh(
  new THREE.PlaneGeometry(1.5,1.5),
  new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false})
);
playerShadow.rotation.x=-Math.PI/2;
playerShadow.position.y=.22;
S.add(playerShadow);

let hatG=null;
const KOS_OPT={
  topi:['blangkon','udeng','caping','peci','mahkota','baseball','rambut'],
  baju:['merah','biru','hijau','kuning','putih','batik','parang','surjan'],
  celana:['biru tua','hitam','cokelat','putih','jarik'],
  kulit:['terang','sawo','gelap'],
  sepatu:['hitam','putih','merah','emas']
};
const KC={
  baju:{merah:0xe53935,biru:0x1e88e5,hijau:0x43a047,kuning:0xfdd835,putih:0xf5f5f5,batik:0xffffff,parang:0xffffff,surjan:0xffffff},
  celana:{'biru tua':0x2b3a67,hitam:0x222222,cokelat:0x6d4c41,putih:0xeeeeee,jarik:0xffffff},
  kulit:{terang:0xffe0bd,sawo:0xe0a878,gelap:0x8d5524},
  sepatu:{hitam:0x222222,putih:0xf5f5f5,merah:0xe53935,emas:0xffb300}
};
let KOS={topi:'blangkon',baju:'merah',celana:'biru tua',kulit:'sawo',sepatu:'hitam'};
try{Object.assign(KOS,JSON.parse(localStorage.getItem('bsj_kostum')))}catch(e){}

function mkHat(n){
  const g=new THREE.Group(),S0=new THREE.SphereGeometry(.4,18,10,0,Math.PI*2,0,Math.PI/2);
  if(n==='blangkon'){
    g.add(mesh(new THREE.CylinderGeometry(.33,.39,.28,18),M(0x6d3a14),0,2.24,0),mesh(B(.22,.22,.14),M(0x4e2a14),0,2.14,.38));
  }else if(n==='udeng'){
    g.add(mesh(new THREE.CylinderGeometry(.36,.4,.22,18),M(0x283593),0,2.22,0));
    const c=mesh(new THREE.ConeGeometry(.14,.42,8),M(0xffd54f),0,2.5,-.2);c.rotation.x=-.5;g.add(c);
  }else if(n==='caping'){
    g.add(mesh(new THREE.ConeGeometry(.88,.5,20),M(0xd9b36c),0,2.42,0),mesh(new THREE.CylinderGeometry(.38,.38,.06,16),M(0x8d6e63),0,2.18,0,false));
  }else if(n==='peci'){
    g.add(mesh(new THREE.CylinderGeometry(.3,.34,.32,18),M(0x111111),0,2.3,0),mesh(new THREE.CylinderGeometry(.35,.35,.05,18),M(0xffd54f),0,2.17,0,false));
  }else if(n==='mahkota'){
    g.add(mesh(new THREE.CylinderGeometry(.38,.34,.24,12),M(0xffc107),0,2.26,0));
    for(let i=0;i<5;i++){
      const a=i*(Math.PI*2/5);
      g.add(mesh(new THREE.ConeGeometry(.09,.28,5),M(0xffe082),Math.sin(a)*.3,2.48,Math.cos(a)*.3,false));
    }
    g.add(mesh(new THREE.OctahedronGeometry(.08),M(0xe53935),0,2.28,-.36,false));
  }else if(n==='baseball'){
    g.add(mesh(S0,M(0xe53935),0,2.05,0),mesh(B(.5,.06,.42),M(0xb71c1c),0,2.07,-.5));
  }else{
    g.add(mesh(S0,M(0x2b1d14),0,2.0,0));
  }
  return g;
}

function dress(){
  MT.shirt.color.setHex(KC.baju[KOS.baju]||0xe53935);
  MT.shirt.map=KOS.baju==='batik'?batik:KOS.baju==='parang'?batikParang:KOS.baju==='surjan'?surjanTex:null;
  MT.shirt.needsUpdate=true;
  MT.pants.color.setHex(KC.celana[KOS.celana]||0x2b3a67);
  MT.pants.map=KOS.celana==='jarik'?batik:null;
  MT.pants.needsUpdate=true;
  MT.skin.color.setHex(KC.kulit[KOS.kulit]||0xe0a878);
  MT.shoe.color.setHex(KC.sepatu[KOS.sepatu]||0x222222);
  if(hatG)P.remove(hatG);
  hatG=mkHat(KOS.topi);
  P.add(hatG);
}
dress();
S.add(P);

/* ===== Power-Up Visuals on Player ===== */
/* Jetpack */
const jetM=new THREE.Group(),tk=new THREE.CylinderGeometry(.17,.17,.96,12),fl=new THREE.ConeGeometry(.17,.8,10).rotateX(Math.PI),FM=new THREE.MeshBasicMaterial({color:0xff6d00});
const flCore=new THREE.ConeGeometry(.095,.55,8).rotateX(Math.PI),coreM=new THREE.MeshBasicMaterial({color:0xfff59d});
const coreL=mesh(flCore,coreM,-.2,.42,.42,false),coreR=mesh(flCore,coreM,.2,.42,.42,false);
const nozL=mesh(new THREE.CylinderGeometry(.12,.17,.14,10),M(0x90a4ae),-.2,.72,.42,false);
const nozR=mesh(new THREE.CylinderGeometry(.12,.17,.14,10),M(0x90a4ae),.2,.72,.42,false);
const jetNoz=[nozL,nozR],jetCore=[coreL,coreR],_jetV=new THREE.Vector3();
let smkSide=0;
jetM.add(
  mesh(tk,M(0xe53935),-.2,1.25,.42),
  mesh(tk,M(0xe53935),.2,1.25,.42),
  mesh(fl,FM,-.2,.34,.42,false),
  mesh(fl,FM,.2,.34,.42,false),
  mesh(B(.72,.52,.22),M(0x455a64),0,1.3,.28),
  nozL,
  nozR,
  coreL,
  coreR
);
jetM.visible=false;
P.add(jetM);

/* Shield Dome (Perisai) */
const shieldM=new THREE.Group();
const shSphere=new THREE.Mesh(
  new THREE.SphereGeometry(1.38,18,14),
  new THREE.MeshBasicMaterial({color:0x26c6da,transparent:true,opacity:.26,side:THREE.DoubleSide,depthWrite:false})
);
const shRing=new THREE.Mesh(
  new THREE.TorusGeometry(1.36,.055,8,28),
  new THREE.MeshBasicMaterial({color:0xffe082,transparent:true,opacity:.75})
);
shRing.rotation.x=Math.PI/2;
shieldM.add(shSphere,shRing);
shieldM.position.y=1.18;
shieldM.visible=false;
P.add(shieldM);

/* Hoverboard (Papan Batik) */
const boardM=new THREE.Group();
boardM.add(
  mesh(B(.95,.12,2.1),new THREE.MeshToonMaterial({map:batikParang,gradientMap:gm}),0,.08,0,false),
  mesh(B(1.02,.07,2.16),new THREE.MeshBasicMaterial({color:0xffd54f}),0,.03,0,false),
  mesh(new THREE.CylinderGeometry(.14,.14,.06,10),new THREE.MeshBasicMaterial({color:0x40c4ff}),0,-.02,.7,false),
  mesh(new THREE.CylinderGeometry(.14,.14,.06,10),new THREE.MeshBasicMaterial({color:0x40c4ff}),0,-.02,-.7,false)
);
boardM.visible=false;
P.add(boardM);

/* Magnet Aura Ring */
const magRing=new THREE.Mesh(
  new THREE.TorusGeometry(1.08,.055,8,24),
  new THREE.MeshBasicMaterial({color:0xff5252,transparent:true,opacity:.7})
);
magRing.rotation.x=Math.PI/2;
magRing.position.y=1.05;
magRing.visible=false;
P.add(magRing);

/* 2x Score Golden Aura */
const x2Aura=new THREE.Mesh(
  new THREE.OctahedronGeometry(.24),
  new THREE.MeshBasicMaterial({color:0xffd740})
);
x2Aura.position.set(0,2.85,0);
x2Aura.visible=false;
P.add(x2Aura);

/* ===== Pooled Particle System (FX) & Jetpack Smoke & Speed Lines ===== */
const smk=[];let smkT=0;
for(let i=0;i<22;i++){
  const m=new THREE.Mesh(new THREE.SphereGeometry(.18,6,5),new THREE.MeshBasicMaterial({color:0xffb74d,transparent:true,opacity:.75}));
  m.visible=false;m.userData.l=0;S.add(m);smk.push(m);
}
function puff(dt){
  let e=pw.jet>0&&(smkT-=dt)<=0;
  if(e)smkT=.026;
  for(const m of smk){
    const u=m.userData;
    if(u.l>0){
      u.l-=dt;
      m.position.z+=speed*dt;
      m.position.y-=dt*1.5;
      const k=Math.max(0,u.l/.5);
      m.scale.setScalar(.6+(1-k)*2.2);
      m.material.opacity=k*.75;
      if(u.l<=0)m.visible=false;
    }else if(e){
      e=false;m.visible=true;u.l=.5;
      P.updateMatrixWorld();
      jetNoz[(smkSide++)&1].getWorldPosition(_jetV);
      m.position.set(_jetV.x+rnd(-.08,.08),_jetV.y-.15,_jetV.z+.12);
      m.material.color.setHex(pick([0xffb74d,0xfff59d,0xff7043,0xeeeeee]));
    }
  }
}

const ptGeo=new THREE.BoxGeometry(.16,.16,.16);
const pts=[];
for(let i=0;i<96;i++){
  const m=new THREE.Mesh(ptGeo,new THREE.MeshBasicMaterial({color:0xffd54f,transparent:true,opacity:1}));
  m.visible=false;
  m.userData={l:0,max:1,vx:0,vy:0,vz:0,g:0};
  S.add(m);
  pts.push(m);
}
const FX={
  spawn(x,y,z,c,vx,vy,vz,life=.45,sc=1,g=14){
    for(const m of pts){
      if(m.userData.l<=0){
        const u=m.userData;
        u.l=u.max=life;u.vx=vx;u.vy=vy;u.vz=vz;u.g=g;
        m.position.set(x,y,z);
        m.scale.setScalar(sc);
        m.material.color.setHex(c);
        m.material.opacity=1;
        m.visible=true;
        return;
      }
    }
  },
  coin(x,y,z){
    for(let i=0;i<6;i++){
      const a=Math.random()*6.28;
      this.spawn(x,y,z,i%2?0xffe14d:0xffffff,Math.cos(a)*rnd(1.5,3.8),rnd(2,5),Math.sin(a)*rnd(1.5,3.5),.36,rnd(.7,1.2),12);
    }
  },
  item(x,y,z,c){
    for(let i=0;i<14;i++){
      const a=i*(6.28/14);
      this.spawn(x,y,z,i%3?c:0xffffff,Math.cos(a)*rnd(2.5,5.5),rnd(1.5,5.5),Math.sin(a)*rnd(2.5,5.5),.52,rnd(.9,1.5),10);
    }
  },
  dust(x,y,z,n=5){
    for(let i=0;i<n;i++){
      this.spawn(x+rnd(-.35,.35),y+.1,z+rnd(-.2,.2),pick([0xd7ccc8,0xbcaaa4,0xffe0b2]),rnd(-1.8,1.8),rnd(.8,2.6),rnd(.5,2.5),.35,rnd(.8,1.4),6);
    }
  },
  burst(x,y,z,c,n=18){
    for(let i=0;i<n;i++){
      const a=Math.random()*6.28;
      this.spawn(x,y,z,i%2?c:0xffffff,Math.cos(a)*rnd(3,7.5),rnd(1,6.5),Math.sin(a)*rnd(3,7.5),.58,rnd(1.1,1.8),12);
    }
  },
  firework(x,y,z,c){
    for(let i=0;i<22;i++){
      const a=i*(6.28/22),el=rnd(-.6,.8),sp=rnd(4,9.5);
      this.spawn(x,y,z,i%3===0?0xffffff:c,Math.cos(a)*Math.cos(el)*sp,Math.sin(el)*sp+2.5,Math.sin(a)*Math.cos(el)*sp,.85,rnd(1.1,1.9),7);
    }
  },
  update(dt){
    for(const m of pts){
      const u=m.userData;
      if(u.l<=0)continue;
      u.l-=dt;
      if(u.l<=0){m.visible=false;continue}
      u.vy-=u.g*dt;
      m.position.x+=u.vx*dt;
      m.position.y+=u.vy*dt;
      m.position.z+=u.vz*dt;
      m.rotation.x+=dt*8;
      m.rotation.y+=dt*7;
      const k=u.l/u.max;
      m.material.opacity=k;
      m.scale.multiplyScalar(1-dt*.8);
    }
  }
};

/* Subtle 3D Speed Lines for high speed / Jetpack / Hoverboard */
const speedLines=[];
const slGeo=B(.04,.04,3.4);
for(let i=0;i<14;i++){
  const m=new THREE.Mesh(slGeo,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0}));
  m.position.set(rnd(-9,9),rnd(1.2,7.5),-rnd(10,55));
  S.add(m);
  speedLines.push(m);
}

/* v23: Angin kencang & daun 3D beterbangan melintas POV */
let windT=0,windMax=4,windDir=1,windCD=24,windDropping=false;
const windLeaves=[];
const lfGeo=new THREE.PlaneGeometry(.52,.26);
const LF_COLS=[0x43a047,0x66bb6a,0x8bc34a,0xc0ca33,0x9ccc65,0x8d6e63];
for(let i=0;i<18;i++){
  const m=new THREE.Mesh(lfGeo,new THREE.MeshBasicMaterial({color:LF_COLS[i%LF_COLS.length],side:THREE.DoubleSide}));
  m.visible=false;
  m.userData={vx:0,vy:0,vz:0,rx:rnd(3,7),ry:rnd(3,8)};
  S.add(m);
  windLeaves.push(m);
}

/* ===== Polisi Pengejar & Anjing ===== */
const Q=new THREE.Group();
let qz=3.2,qx=0,cy=0,qy=0;
Q.add(
  mesh(B(.82,.92,.46),M(0x1f3b8f),0,1.2,0),
  mesh(B(.86,.14,.5),M(0x111111),0,.8,0),
  mesh(new THREE.SphereGeometry(.38,14,10),M(0xe0ac8a),0,1.93,0),
  mesh(new THREE.CylinderGeometry(.3,.34,.22,14),M(0x14213d),0,2.14,0),
  mesh(B(.52,.06,.32),M(0x0b1226),0,2.04,-.28),
  mesh(B(.14,.14,.05),M(0xfdd835),.22,1.4,-.24,false),
  mesh(B(.26,.07,.06),M(0x2b1d14),0,1.83,-.36,false)
);
const qaL=limb(.22,.75,0x1f3b8f,-.52,1.55,Q);
const qaR=limb(.22,.75,0x1f3b8f,.52,1.55,Q);
const qL=limb(.28,.8,0x14213d,-.2,.8,Q);
const qR=limb(.28,.8,0x14213d,.2,.8,Q);
qaR.add(mesh(B(.08,.08,.62),M(0x222222),0,-.7,-.3));

const dog=new THREE.Group();
const dogTail=mesh(B(.1,.1,.36),M(0x5a3510),0,.68,.58,false);
dog.add(
  mesh(B(.42,.4,.92),M(0x8d5524),0,.6,0),
  mesh(B(.32,.32,.38),M(0x8d5524),0,.86,-.58),
  mesh(B(.1,.2,.12),M(0x5a3510),-.18,.88,-.55,false),
  mesh(B(.1,.2,.12),M(0x5a3510),.18,.88,-.55,false),
  mesh(B(.44,.08,.12),M(0xe53935),0,.72,-.38,false),
  dogTail,
  mesh(B(.14,.4,.14),M(0x5a3510),-.14,.2,.26),
  mesh(B(.14,.4,.14),M(0x5a3510),.14,.2,.26),
  mesh(B(.14,.4,.14),M(0x5a3510),-.14,.2,-.26),
  mesh(B(.14,.4,.14),M(0x5a3510),.14,.2,-.26)
);
dog.position.x=1.12;
Q.add(dog);
S.add(Q);

/* ===== v21: Mode Murka (polisi berapi-api) ===== */
let rage=0,rageCD=26,rageVis=0,rageMax=8;
const rageAura=new THREE.Mesh(
  new THREE.SphereGeometry(1.05,14,10),
  new THREE.MeshBasicMaterial({color:0xff3d00,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false})
);
rageAura.position.y=1.3;rageAura.scale.set(1,1.45,1);
Q.add(rageAura);
const rageCrown=new THREE.Group();
const rageCrownMat=[];
[[0,2.38,.08,.36,.75,0xff6d00],[-.42,1.72,.22,.22,.52,0xffea00],[.42,1.72,.22,.22,.52,0xffea00]].forEach(([x,y,z,r,h,c])=>{
  const mt=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
  const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,8),mt);
  m.position.set(x,y,z);
  rageCrown.add(m);
  rageCrownMat.push(mt);
});
rageCrown.visible=false;
Q.add(rageCrown);
const rageEyeM=new THREE.MeshBasicMaterial({color:0xff1744,transparent:true,opacity:0});
[-.13,.13].forEach(x=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),rageEyeM);e.position.set(x,1.97,-.35);Q.add(e)});
const fireGeo=new THREE.SphereGeometry(.22,7,5),fire=[];
for(let i=0;i<44;i++){
  const m=new THREE.Mesh(fireGeo,new THREE.MeshBasicMaterial({color:0xffab00,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));
  m.visible=false;m.userData={l:0,max:.5,vx:0,vy:0};
  S.add(m);fire.push(m);
}
let fireT=0;
function fireTick(dt){
  if(rageVis>.05&&(fireT-=dt)<=0){
    fireT=.016;
    for(let n=0;n<3;n++)for(const m of fire){
      const u=m.userData;if(u.l>0)continue;
      u.l=u.max=rnd(.32,.6);u.vx=rnd(-.6,.6);u.vy=rnd(2.2,4.2);
      const onDog=Math.random()<.22;
      m.position.set(Q.position.x+(onDog?1.12:0)+rnd(-.42,.42),Q.position.y+(onDog?rnd(.3,.9):rnd(.5,2.3)),Q.position.z+rnd(-.25,.25));
      m.scale.setScalar(rnd(.7,1.35));
      m.visible=true;break;
    }
  }
  for(const m of fire){
    const u=m.userData;if(u.l<=0)continue;
    u.l-=dt;if(u.l<=0){m.visible=false;continue}
    const k=u.l/u.max;
    m.position.x+=u.vx*dt;m.position.y+=u.vy*dt;
    if(state==='play')m.position.z+=speed*.14*dt;
    m.scale.multiplyScalar(1-dt*1.6);
    m.material.color.setHex(k>.7?0xfff176:k>.4?0xffa000:0xff3d00);
    m.material.opacity=Math.min(1,k*1.4)*rageVis;
  }
}

function police(dt){
  const caught=state==='quiz'||state==='over',run=state==='play'||state==='menu';
  const stumbleClose=(typeof stumbleT!=='undefined'&&stumbleT>0)?1.3:0;
  rageVis+=((rage>0&&state==='play'?1:0)-rageVis)*Math.min(1,dt*5);
  const rageClose=rageVis*1.0;
  const tz=caught?1.35:Math.max(1.35,3.4-(3-revives)*.45-stumbleClose-rageClose);
  const ph=phase*(1+rageVis*.35);
  const s=Math.sin(ph-.6)*.92;
  qz+=(tz-qz)*Math.min(1,dt*3.5);
  qx+=(px-qx)*Math.min(1,dt*(3.5+rageVis*2));
  qy+=(gAt(qx,qz,qy)-qy)*Math.min(1,dt*12);
  Q.position.set(qx+(rageVis>.05?(Math.random()-.5)*.05*rageVis:0),qy,qz);
  dog.position.y=run?Math.abs(Math.sin(ph*1.4))*.18:0;
  dogTail.rotation.y=Math.sin(performance.now()*.02)*.5;
  qL.rotation.x=run?s:0;qR.rotation.x=run?-s:0;
  qaL.rotation.x=run?-s:-.6;qaR.rotation.x=run?(rageVis>.5?-2.2+Math.sin(ph*2)*.3:s):-.6;
  Q.rotation.x=caught?.15:-.12*rageVis;
  const now=performance.now();
  rageAura.material.opacity=rageVis*(.2+Math.sin(now*.02)*.07);
  rageAura.scale.set(1+Math.sin(now*.015)*.06,1.45+Math.sin(now*.019)*.08,1);
  rageCrown.visible=rageVis>=.03;
  if(rageCrown.visible){
    rageCrown.children.forEach((c,idx)=>{
      c.scale.set(1+Math.sin(now*.03+idx)*.18,1+Math.sin(now*.04+idx*2)*.32,1);
      rageCrownMat[idx].opacity=rageVis*(.68+Math.sin(now*.025+idx)*.18);
    });
  }
  rageEyeM.opacity=rageVis;
  fireTick(dt);
}

/* ===== Rintangan (Trains, Barriers, Drums) ===== */
const TC=[0xe53935,0x1e88e5,0xfb8c00,0x43a047,0x8e24aa,0x00acc1,0xfdd835,0xec407a,0x6d4c41,0x00897b,0x5e35b1,0xff7043];
const rampMat=new THREE.MeshToonMaterial({map:rampTex,gradientMap:gm});
/* ===== v27: gambar (dekal) badan kereta: jendela, pintu, batik kawung, tulisan, wajah depan ===== */
const TRAIN_TXT=['SEPUR LOKAL','NGUDI BASA JAWA','SUGENG RAWUH','MATUR NUWUN','ALON-ALON WATON KELAKON'];
const TRAIN_DEST=['PONOROGO','MADIUN','SOLO BALAPAN','JOGJA','SURABAYA'];
const TRAIN_FONT="'Bangers','Impact','Arial Black',sans-serif";
const trainTexC={},trainSideGeoC={},trainDecalMat={};
const trainFrontGeo=new THREE.PlaneGeometry(2.8,3.95),trainGlassGeo=new THREE.PlaneGeometry(2.25,1.2);
function trainCanvas(W,H){const c=document.createElement('canvas');c.width=W;c.height=H;return c}
function kawung(x,cx,cy,r,col,lw){x.strokeStyle=col;x.lineWidth=lw;for(let k=0;k<4;k++){const a=k*Math.PI/2;x.beginPath();x.arc(cx+Math.cos(a)*r*.62,cy+Math.sin(a)*r*.62,r*.62,0,Math.PI*2);x.stroke()}x.fillStyle=col;x.beginPath();x.arc(cx,cy,r*.16,0,Math.PI*2);x.fill()}
/* ===== v28: kaca realistis (gradasi langit, kilau miring, siluet isi kereta, karet bingkai) ===== */
function rrp(x,a,b,w,h,r){x.moveTo(a+r,b);x.lineTo(a+w-r,b);x.quadraticCurveTo(a+w,b,a+w,b+r);x.lineTo(a+w,b+h-r);x.quadraticCurveTo(a+w,b+h,a+w-r,b+h);x.lineTo(a+r,b+h);x.quadraticCurveTo(a,b+h,a,b+h-r);x.lineTo(a,b+r);x.quadraticCurveTo(a,b,a+r,b);x.closePath()}
function glassPane(x,a,b,w,h,r,seed,people){
  const g=x.createLinearGradient(0,b,0,b+h);
  g.addColorStop(0,'#a9d6ec');g.addColorStop(.3,'#6397b5');g.addColorStop(.58,'#2b4d68');g.addColorStop(1,'#0e1a26');
  x.beginPath();rrp(x,a,b,w,h,r);x.fillStyle=g;x.fill();
  x.save();x.beginPath();rrp(x,a,b,w,h,r);x.clip();
  x.fillStyle='rgba(255,255,255,.12)';x.fillRect(a,b+h*.36,w,h*.05);
  x.fillStyle='rgba(255,246,214,.38)';x.fillRect(a,b+h*.05,w,Math.max(1.5,h*.05));
  if(people){
    x.fillStyle='rgba(8,16,24,.62)';
    if(seed%5<3){const px=a+w*(.3+(seed%3)*.2),py=b+h*.56,hr=Math.max(2.4,h*.12);x.beginPath();x.arc(px,py,hr,0,Math.PI*2);x.fill();x.beginPath();x.ellipse(px,py+hr*2.6,hr*1.9,hr*1.7,0,0,Math.PI*2);x.fill()}
    x.fillStyle='rgba(10,28,30,.7)';x.fillRect(a+w*.08,b+h*.76,w*.84,h*.3);
    x.strokeStyle='rgba(210,218,224,.4)';x.lineWidth=1.4;x.beginPath();x.moveTo(a+w*.9,b);x.lineTo(a+w*.9,b+h);x.stroke();
  }
  x.restore();
  x.beginPath();rrp(x,a,b,w,h,r);x.strokeStyle='#0c1217';x.lineWidth=3.2;x.stroke();
  x.strokeStyle='rgba(255,255,255,.3)';x.lineWidth=1;x.beginPath();x.moveTo(a+r,b+1.6);x.lineTo(a+w-r,b+1.6);x.stroke();
}
function glassShine(x,panes,W0,W1,H0,H1,step){
  x.save();x.beginPath();panes.forEach(p=>rrp(x,p[0],p[1],p[2],p[3],p[4]));x.clip();
  for(let u=W0-40;u<W1;u+=step){
    x.fillStyle='rgba(255,255,255,.15)';x.beginPath();x.moveTo(u+26,H0);x.lineTo(u+62,H0);x.lineTo(u+30,H1);x.lineTo(u-6,H1);x.closePath();x.fill();
    x.fillStyle='rgba(255,255,255,.09)';x.beginPath();x.moveTo(u+72,H0);x.lineTo(u+82,H0);x.lineTo(u+50,H1);x.lineTo(u+40,H1);x.closePath();x.fill();
  }
  x.restore();
}
function trainSideDraw(x,W,H,txt){
  x.fillStyle='rgba(255,255,255,.22)';x.fillRect(0,0,W,7);
  x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,H-9,W,9);
  /* deretan jendela: kaca tiap panel + tiang karet + ambang logam */
  const wx0=W*.11,wx1=W*.89,wy0=27,wy1=68,n=8,gap=7,pw=((wx1-wx0)-gap*(n-1))/n,panes=[];
  x.fillStyle='rgba(14,20,26,.92)';x.fillRect(wx0-5,wy0-5,wx1-wx0+10,wy1-wy0+10);
  for(let j=0;j<n;j++){const a=wx0+j*(pw+gap);panes.push([a,wy0,pw,wy1-wy0,4]);glassPane(x,a,wy0,pw,wy1-wy0,4,j*3+txt.length,true)}
  glassShine(x,panes,wx0,wx1,wy0,wy1,150);
  x.fillStyle='rgba(205,214,222,.6)';x.fillRect(wx0-5,wy1+5,wx1-wx0+10,3);
  /* dua pintu */
  [W*.16,W*.84].forEach(cx=>{
    x.fillStyle='rgba(222,228,234,.96)';x.fillRect(cx-24,22,48,106);
    x.strokeStyle='rgba(28,38,48,.92)';x.lineWidth=3;x.strokeRect(cx-24,22,48,106);
    x.beginPath();x.moveTo(cx,22);x.lineTo(cx,128);x.stroke();
    glassPane(x,cx-20,29,17,40,3,7,false);glassPane(x,cx+3,29,17,40,3,9,false);
    x.fillStyle='#455a64';x.fillRect(cx-7,84,3,16);x.fillRect(cx+4,84,3,16);
  });
  /* tulisan ala grafiti di tengah */
  let fs=44;x.font=fs+'px '+TRAIN_FONT;const tw=x.measureText(txt).width,maxW=W*.46;if(tw>maxW){fs=Math.floor(fs*maxW/tw);x.font=fs+'px '+TRAIN_FONT}
  x.save();x.translate(W/2,98);x.rotate(-.025);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
  x.lineWidth=9;x.strokeStyle='rgba(20,12,5,.95)';x.strokeText(txt,0,0);x.fillStyle='#fff3c4';x.fillText(txt,0,0);x.restore();
  /* pita batik kawung */
  x.fillStyle='rgba(40,24,10,.62)';x.fillRect(0,128,W,23);
  for(let cx=14;cx<W;cx+=28)kawung(x,cx,139.5,9,'rgba(255,224,130,.92)',1.6);
}
/* kaca depan masinis: dua panel, tiang tengah, wiper, sun-visor, siluet masinis */
function trainGlassDraw(x,W,H){
  x.fillStyle='#0b1015';x.fillRect(0,0,W,H);
  const pl=[8,8,(W-30)/2,H-16,16],pr=[W/2+7,8,(W-30)/2,H-16,16];
  glassPane(x,pl[0],pl[1],pl[2],pl[3],16,1,false);glassPane(x,pr[0],pr[1],pr[2],pr[3],16,2,false);
  x.save();x.beginPath();rrp(x,pr[0],pr[1],pr[2],pr[3],16);x.clip();
  x.fillStyle='rgba(6,12,18,.66)';x.beginPath();x.arc(W*.76,H*.46,17,0,Math.PI*2);x.fill();x.beginPath();x.ellipse(W*.76,H*.46+52,38,32,0,0,Math.PI*2);x.fill();
  x.restore();
  glassShine(x,[pl,pr],0,W,8,H-8,170);
  x.save();x.beginPath();rrp(x,pl[0],pl[1],pl[2],pl[3],16);rrp(x,pr[0],pr[1],pr[2],pr[3],16);x.clip();
  const sv=x.createLinearGradient(0,8,0,48);sv.addColorStop(0,'rgba(0,0,0,.45)');sv.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=sv;x.fillRect(0,8,W,40);
  x.strokeStyle='rgba(8,8,8,.85)';x.lineWidth=3.2;x.lineCap='round';
  x.beginPath();x.moveTo(40,H-12);x.lineTo(150,H*.42);x.moveTo(W/2+40,H-12);x.lineTo(W/2+150,H*.42);x.stroke();
  x.restore();
}
function trainFrontDraw(x,W,H,dest){
  x.fillStyle='rgba(255,255,255,.26)';x.fillRect(0,0,12,H);x.fillRect(W-12,0,12,H);
  /* papan tujuan */
  x.fillStyle='#14110c';x.fillRect(26,3,W-52,31);x.strokeStyle='#8d6e63';x.lineWidth=3;x.strokeRect(26,3,W-52,31);
  let fs=26;x.font=fs+'px '+TRAIN_FONT;const tw=x.measureText(dest).width;if(tw>W-80){fs=Math.floor(fs*(W-80)/tw);x.font=fs+'px '+TRAIN_FONT}
  x.fillStyle='#ffb300';x.textAlign='center';x.textBaseline='middle';x.fillText(dest,W/2,20);
  /* bingkai kaca depan */
  x.strokeStyle='#263238';x.lineWidth=7;x.strokeRect(21,34,W-42,130);
  /* medali batik kawung */
  x.fillStyle='rgba(30,18,8,.55)';x.beginPath();x.arc(W/2,232,66,0,Math.PI*2);x.fill();
  x.strokeStyle='#ffe082';x.lineWidth=4;x.beginPath();x.arc(W/2,232,66,0,Math.PI*2);x.stroke();
  kawung(x,W/2,232,52,'#ffe082',5);
  /* pelat nomor */
  x.fillStyle='#f5f5f5';x.fillRect(W/2-34,300,68,24);x.strokeStyle='#212121';x.lineWidth=2;x.strokeRect(W/2-34,300,68,24);
  x.fillStyle='#212121';x.font='18px '+TRAIN_FONT;x.fillText('KA '+(10+dest.length*3),W/2,313);
  /* garis peringatan kuning-hitam di atas bemper */
  x.save();x.beginPath();x.rect(0,331,W,16);x.clip();
  for(let i=-4;i<W/16+4;i++){x.fillStyle=i%2?'#ffd600':'#212121';x.beginPath();x.moveTo(i*16,347);x.lineTo(i*16+16,347);x.lineTo(i*16+32,331);x.lineTo(i*16+16,331);x.closePath();x.fill()}
  x.restore();
}
function trainTex(kind,i){
  const k=kind+i;if(trainTexC[k])return trainTexC[k];
  const side=kind==='s',gl=kind==='g',W=side?800:gl?450:280,H=side?160:gl?240:395,c=trainCanvas(W,H),x=c.getContext('2d');
  if(side)trainSideDraw(x,W,H,TRAIN_TXT[i]);else if(gl)trainGlassDraw(x,W,H);else trainFrontDraw(x,W,H,TRAIN_DEST[i]);
  const t=new THREE.CanvasTexture(c);t.anisotropy=4;return trainTexC[k]=t;
}
function trainDecalMaterial(kind,i){const k=kind+i;if(trainDecalMat[k])return trainDecalMat[k];const t=trainTex(kind,i);
  return trainDecalMat[k]=kind==='g'?new THREE.MeshToonMaterial({map:t,gradientMap:gm,emissive:0x1b2a38,emissiveMap:t,emissiveIntensity:.55}):new THREE.MeshToonMaterial({map:t,transparent:true,gradientMap:gm})}
function trainSideGeo(cl){
  if(trainSideGeoC[cl])return trainSideGeoC[cl];
  const g=new THREE.PlaneGeometry(cl,3.95);
  if(cl<19){const h=cl/19.5/2,uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,.5-h+uv.getX(i)*2*h)}
  return trainSideGeoC[cl]=g;
}

/* Panjang kereta (unit dunia). 60 = 3 gerbong; ubah angka ini untuk memanjang/memendekkan SEMUA kereta (hitbox, rampa, koin ikut menyesuaikan) */
const TRAIN_L=60,TRAIN_H=TRAIN_L/2;
/* ===== v30: model kereta baru (lokomotif + gerbong) =====
   Semua detail statis digabung jadi SATU mesh ber-warna-vertex per kereta (hemat draw call di HP).
   Dimensi utama TIDAK berubah: lebar 2.8, tinggi bodi s.d. 4.0, atap berdiri 4.1 -> hitbox di gAt()/addObs() tetap akurat. */
const trainVM=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gm});
const trainGlassM=new THREE.MeshStandardMaterial({color:0x0b1a2c,roughness:.1,metalness:.8,emissive:0x143a5c,emissiveIntensity:.55});
const trainHeadM=new THREE.MeshStandardMaterial({color:0xfff9c4,emissive:0xffffaa,emissiveIntensity:.8,roughness:.4});
const trainTailM=new THREE.MeshStandardMaterial({color:0xb71c1c,emissive:0xff1111,emissiveIntensity:.8,roughness:.4});
const trainGlowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,2,32,32,32);
  r.addColorStop(0,'rgba(255,250,200,.95)');r.addColorStop(.35,'rgba(255,240,150,.4)');r.addColorStop(1,'rgba(255,240,150,0)');x.fillStyle=r;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const trainGlowM=new THREE.MeshBasicMaterial({map:trainGlowTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
const trainGlowG=new THREE.PlaneGeometry(2.6,2.6);
function trainMerger(){
  const P=[],N=[],C=[],I=[],q=new THREE.Quaternion(),e=new THREE.Euler(),s=new THREE.Vector3(1,1,1),p=new THREE.Vector3(),m4=new THREE.Matrix4(),col=new THREE.Color();let off=0;
  return{
    add(geo,x,y,z,hex,rx,rz){
      geo.applyMatrix4(m4.compose(p.set(x,y,z),q.setFromEuler(e.set(rx||0,0,rz||0)),s));
      col.setHex(hex);
      const pa=geo.attributes.position,na=geo.attributes.normal,ix=geo.index;
      for(let i=0;i<pa.count;i++){P.push(pa.getX(i),pa.getY(i),pa.getZ(i));N.push(na.getX(i),na.getY(i),na.getZ(i));C.push(col.r,col.g,col.b)}
      for(let i=0;i<ix.count;i++)I.push(ix.getX(i)+off);
      off+=pa.count;geo.dispose();
    },
    box(w,h,d,x,y,z,hex,rx,rz){this.add(new THREE.BoxGeometry(w,h,d),x,y,z,hex,rx,rz)},
    build(){
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);
      const o=new THREE.Mesh(g,trainVM);o.castShadow=true;o.receiveShadow=true;return o;
    }
  };
}
function mkTrain(L=TRAIN_L,moving=false,withRamp=false){
  const g=new THREE.Group(),c=pick(TC),a=pick(TC.filter(x=>x!==c));
  const nc=L>20?Math.max(2,Math.round(L/20)):1,cl=L>20?19.5:L-.5,csp=nc>1?(L-cl)/(nc-1):0,cars=Array.from({length:nc},(_,i)=>(i-(nc-1)/2)*csp),fz=L/2;
  const full=cl>19,BY0=.45,BH=3.55,NOSE=3.25,DROP=1.0; /* bodi: y .45..4.0; kolong .0..45 = sasis+roda */
  const T=trainMerger(),roofC=pick([0xeceff1,0xb0bec5,0xcfd8dc]),WH=0xeceff1,YL=0xffc107,DK=0x263238,MT=0x546e7a;
  cars.forEach((z,ci)=>{
    const lead=moving&&ci===nc-1,rl=lead?cl-NOSE-.05:cl,rz=lead?z-(cl-rl)/2:z; /* panjang & posisi atap */
    /* bodi (dengan outline lewat mesh()); lokomotif: moncong miring di ujung depan */
    let bg;
    if(lead){
      bg=new THREE.BoxGeometry(2.8,BH,cl,1,1,6);const pa=bg.attributes.position;
      for(let i=0;i<pa.count;i++)if(pa.getY(i)>0&&pa.getZ(i)>cl/2-.01)pa.setY(i,pa.getY(i)-DROP);
      bg.computeVertexNormals();
    }else bg=B(2.8,BH,cl);
    g.add(mesh(bg,M(c),0,BY0+BH/2,z));
    /* atap bertingkat + lis lengkung + AC */
    T.box(2.92,.26,rl+.1,0,4.1,rz,roofC);
    T.box(2.3,.1,rl*.92,0,4.28,rz,roofC);
    T.box(.34,.2,rl+.1,1.5,4.0,rz,roofC,0,.7);T.box(.34,.2,rl+.1,-1.5,4.0,rz,roofC,0,-.7);
    const nac=lead?1:2;
    for(let k=0;k<nac;k++){const az=rz+(nac===1?-rl*.18:(k?1:-1)*rl*.27);
      T.box(1.4,.24,2.5,0,4.45,az,0x78909c);T.box(1.1,.06,1.9,0,4.59,az,DK);T.box(.7,.12,.7,0,4.63,az,MT);}
    /* livery: putih, warna aksen, garis kuning */
    [[3.88,.12,WH],[3.68,.26,a],[3.5,.07,YL]].forEach(([y,h,k])=>T.box(2.86,h,rl+.04,0,y,rz,k));
    /* sasis gelap + 2 bogie (as, roda besi, pegas) */
    T.box(2.3,.4,cl*.94,0,.24,z,DK);
    [-.3,.3].forEach(f=>{const bz=z+cl*f;
      T.box(2.1,.14,2.9,0,.36,bz,MT);
      [-.75,.75].forEach(d=>{
        T.box(2.2,.09,.09,0,.34,bz+d,0x90a4ae);
        [-1.2,1.2].forEach(sx=>{T.add(new THREE.CylinderGeometry(.34,.34,.13,10),sx,.34,bz+d,0x37474f,0,Math.PI/2);T.add(new THREE.CylinderGeometry(.14,.14,.15,8),sx,.34,bz+d,0xb0bec5,0,Math.PI/2)});
      });
    });
    /* bingkai jendela + pintu geser (pegangan tangga, pijakan) di kedua sisi */
    [-1,1].forEach(sd=>{
      const wl=full?cl*.78+.3:cl;
      T.box(.05,.07,wl,sd*1.485,3.37,z,DK);T.box(.05,.07,wl,sd*1.485,2.29,z,DK);
      if(full)[-1,1].forEach(dd=>{
        const dz=z+dd*cl*.34;
        T.box(.12,.07,1.5,sd*1.5,.62,dz,DK);
        [-.78,.78].forEach(o=>T.box(.07,1.6,.07,sd*1.52,1.7,dz+o,YL));
        T.box(.07,.07,1.65,sd*1.52,2.5,dz,YL);
      });
    });
    /* ujung belakang: pintu gelap + lampu belakang merah */
    if(ci===0){
      T.box(1.3,1.3,.05,0,2.7,z-cl/2-.03,0x1c2833);T.box(1.5,.08,.06,0,3.38,z-cl/2-.04,0x78909c);
      [-1,1].forEach(sd=>{const lm=mesh(B(.42,.3,.08),trainTailM,sd*.95,1.05,z-cl/2-.04);g.add(lm)});
    }
  });
  /* sambungan antar-gerbong: soft-connector + coupler */
  for(let i=0;i<nc-1;i++){const jz=(i+.5-(nc-1)/2)*csp;
    T.box(1.85,2.4,csp-cl+.5,0,1.8,jz,0x222222);T.box(.32,.3,csp-cl+1.2,0,.62,jz,0x90a4ae);T.box(.8,.22,.42,0,.62,jz,YL);}
  /* bemper depan (cowcatcher miring) */
  const cg=new THREE.BoxGeometry(2.7,.52,.5),cp=cg.attributes.position;
  for(let i=0;i<cp.count;i++)if(cp.getY(i)>0)cp.setZ(i,cp.getZ(i)-.4);
  cg.computeVertexNormals();T.add(cg,0,.3,fz-.1,YL);
  T.box(2.72,.08,.3,0,.3,fz+.02,DK);
  g.add(T.build());
  /* dekal gambar (jendela/pintu/batik) + wajah depan */
  const t0=Math.random()*TRAIN_TXT.length|0;
  cars.forEach((z,ci)=>{
    const ti=(t0+ci)%TRAIN_TXT.length,sm=trainDecalMaterial('s',ti),sg=trainSideGeo(cl);
    [1,-1].forEach(sd=>{const r=new THREE.Mesh(sg,sm);r.position.set(sd*1.455,BY0+BH/2,z);r.rotation.y=sd*Math.PI/2;r.scale.y=BH/3.95;r.receiveShadow=true;g.add(r)});
  });
  const fh=moving?3.0-BY0:BH,fy=BY0+fh/2; /* lokomotif: wajah depan lebih pendek (moncong miring di atasnya) */
  const fd=new THREE.Mesh(trainFrontGeo,trainDecalMaterial('f',t0%TRAIN_DEST.length));fd.position.set(0,fy,fz+.03);fd.scale.y=fh/3.95;fd.receiveShadow=true;g.add(fd);
  const gy=moving?2.36:3.11,gs=moving?.7:.975;
  const fg=new THREE.Mesh(trainGlassGeo,trainDecalMaterial('g',0));fg.position.set(0,gy,fz+.1);fg.scale.y=gs;fg.receiveShadow=true;g.add(fg);
  /* lampu utama menyala (emissive) */
  const hs=moving?[.62,.5,.1]:[.48,.42,.08];
  [-.88,.88].forEach(x=>g.add(mesh(B(hs[0],hs[1],hs[2]),trainHeadM,x,.95,fz+.06)));
  if(moving){
    /* kaca depan masinis miring (MeshStandardMaterial mengkilap) + bingkai */
    const sl=Math.atan2(DROP,NOSE),sm=Math.hypot(NOSE,DROP),mz=fz-NOSE/2,my=4.0-DROP/2;
    const fr=mesh(B(2.45,.05,sm-.1),M(DK),0,my+.012,mz,false);fr.rotation.x=sl;
    const gl=mesh(B(2.2,.05,sm-.5),trainGlassM,0,my+.04,mz,true);gl.rotation.x=sl;
    g.add(fr,gl);
    /* lampu utama atas + cahaya (glow) */
    g.add(mesh(B(.8,.3,.1),trainHeadM,0,2.95,fz+.06));
    [-.88,.88,0].forEach((x,i)=>{const w=new THREE.Mesh(trainGlowG,trainGlowM);w.position.set(x,i<2?.95:2.95,fz+.5);w.scale.setScalar(i<2?1:.8);g.add(w)});
    /* beacon peringatan berkedip (dipakai loop) */
    const beacon=new THREE.Mesh(new THREE.SphereGeometry(.26,8,6),new THREE.MeshBasicMaterial({color:0xff1744}));
    beacon.position.set(0,4.75,fz-NOSE-.6);
    g.add(beacon);
    g.userData.beacon=beacon;
  }
  if(withRamp){
    const rp=mesh(B(2.85,.32,10.8),rampMat,0,1.88,fz+5,false);
    rp.rotation.x=.38;
    g.add(rp);
    /* pagar pinggir papan landai (visual saja) */
    [-1,1].forEach(sd=>{const rl=mesh(B(.1,.18,10.8),M(YL),sd*1.4,1.88+.17,fz+5,false);rl.rotation.x=.38;g.add(rl)});
  }
  return g;
}

function mkDrum(){
  const g=new THREE.Group(),c=pick([0xff7043,0x1e88e5,0xfdd835]);
  g.add(
    mesh(new THREE.CylinderGeometry(.62,.62,1.32,18),M(c),0,.66,0),
    mesh(new THREE.CylinderGeometry(.65,.65,.14,18),M(0xffffff),0,.4,0,false),
    mesh(new THREE.CylinderGeometry(.65,.65,.14,18),M(0xffffff),0,.92,0,false),
    mesh(new THREE.CylinderGeometry(.56,.56,.06,16),M(0x37474f),0,1.34,0,false)
  );
  return g;
}

function mkBarrier(){
  const g=new THREE.Group();
  g.add(mesh(B(3.0,1.6,1.1),M(0xb0bec5),0,.8,0));
  for(let i=-1;i<=1;i++)g.add(mesh(B(.42,1.62,1.12),M(0xffd54f),i*.9,.8,0,false));
  g.add(mesh(B(3.04,.16,1.14),M(0xe53935),0,1.56,0,false));
  return g;
}

function mkBar(h,by){
  const g=new THREE.Group();
  g.add(
    mesh(B(.25,h,.25),M(0x455a64),-1.5,h/2,0),
    mesh(B(.25,h,.25),M(0x455a64),1.5,h/2,0),
    mesh(B(3.25,.54,.32),M(0xd32f2f),0,by,0)
  );
  for(let i=-1;i<=1;i++)g.add(mesh(B(.46,.56,.34),M(0xffffff),i*1,by,0,false));
  /* Blinking amber warning caps on posts */
  g.add(
    mesh(new THREE.SphereGeometry(.14,7,6),new THREE.MeshBasicMaterial({color:0xffca28}),-1.5,h+.12,0,false),
    mesh(new THREE.SphereGeometry(.14,7,6),new THREE.MeshBasicMaterial({color:0xffca28}),1.5,h+.12,0,false)
  );
  return g;
}

/* v21: Gerobak angkringan yang meluncur ke arah pemain (bisa dilompati) */
function mkCart(){
  const g=new THREE.Group(),c=pick([0x2e7d32,0xc62828,0x1565c0,0x6a1b9a]);
  g.add(
    mesh(B(2.3,.95,1.5),M(0x8d5524),0,.95,0),
    mesh(B(2.36,.16,1.56),M(c),0,1.45,0,false),
    mesh(B(.08,.24,.08),M(0x5d4037),0,1.54,.78,false),
    /* Cerek & teko di atas meja */
    mesh(new THREE.CylinderGeometry(.18,.22,.36,10),M(0xb0bec5),-.5,1.72,0,false),
    mesh(new THREE.CylinderGeometry(.15,.18,.3,10),M(0xffcc80),.45,1.68,.1,false)
  );
  const wG=new THREE.CylinderGeometry(.42,.42,.16,14).rotateZ(Math.PI/2);
  const wheels=[];
  [[-1.2,.45],[1.2,.45]].forEach(([x,z])=>{const w=mesh(wG,M(0x3e2723),x,.42,z,false);g.add(w);wheels.push(w)});
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),new THREE.MeshBasicMaterial({color:0xffee58}));
  lamp.position.set(0,1.66,.82);
  g.add(lamp);
  g.userData.wheels=wheels;g.userData.beacon=lamp;
  return g;
}

/* v21: Gapura bambu tinggi — wajib ngglundhung (tidak bisa dilompati) */
function mkGapura(){
  const g=new THREE.Group(),bm=M(0xc0ca33),dk=M(0x827717);
  [-1.5,1.5].forEach(x=>g.add(mesh(new THREE.CylinderGeometry(.16,.18,5.4,8),bm,x,2.7,0)));
  g.add(mesh(B(3.3,3.6,.3),M(0xffe082),0,3.25,0));
  for(let i=0;i<5;i++)g.add(mesh(B(3.34,.1,.34),dk,0,1.6+i*.8,0,false));
  g.add(mesh(B(3.34,.22,.08),M(0xd32f2f),0,1.52,.17,false));
  for(let i=-1;i<=1;i++)g.add(mesh(B(.48,.24,.1),M(0xffffff),i*1,1.52,.17,false));
  const j=new THREE.Mesh(new THREE.ConeGeometry(.3,1.1,6),M(0x9ccc65));
  j.position.set(0,5.6,0);g.add(j);
  return g;
}

/* v22: Andong / Delman Jawa yang melaju (kuda + kereta beratap) */
function mkAndong(){
  const g=new THREE.Group(),wood=M(0x5d3a1a),canopy=M(0x8e1b1b),horse=M(0x7b4a22),mane=M(0x2b180a);
  /* Kereta belakang (-z) */
  g.add(
    mesh(B(2.2,1.1,2.6),wood,0,1.25,-1.1),
    mesh(B(2.35,.22,2.8),M(0xffca28),0,1.82,-1.1,false),
    mesh(B(2.35,.28,2.9),canopy,0,3.0,-1.1),
    mesh(B(.12,1.2,.12),wood,-1.05,2.4,-2.35,false),
    mesh(B(.12,1.2,.12),wood,1.05,2.4,-2.35,false),
    mesh(B(.12,1.2,.12),wood,-1.05,2.4,.1,false),
    mesh(B(.12,1.2,.12),wood,1.05,2.4,.1,false),
    /* Batang penarik kuda */
    mesh(B(.1,.1,2.1),wood,-.58,1.05,1.0,false),
    mesh(B(.1,.1,2.1),wood,.58,1.05,1.0,false)
  );
  /* Roda kayu besar */
  const wG=new THREE.CylinderGeometry(.68,.68,.16,14).rotateZ(Math.PI/2);
  const wheels=[];
  [[-1.22,-1.25],[1.22,-1.25]].forEach(([x,z])=>{const w=mesh(wG,M(0x3e2723),x,.68,z,false);g.add(w);wheels.push(w)});
  /* Kuda di depan (+z) */
  g.add(
    mesh(B(.72,.78,1.55),horse,0,1.32,1.65),
    mesh(B(.42,.75,.48),horse,0,1.9,2.3),
    mesh(B(.36,.36,.68),horse,0,2.22,2.68),
    mesh(B(.14,.55,.22),mane,0,2.05,2.08,false),
    mesh(B(.14,.5,.16),mane,0,1.2,.82,false)
  );
  const legs=[];
  [[-.24,2.18],[.24,2.18],[-.24,1.12],[.24,1.12]].forEach(([x,z])=>{
    const p=new THREE.Group();
    p.position.set(x,.96,z);
    p.add(mesh(B(.18,.96,.18),horse,0,-.48,0,false));
    g.add(p);legs.push(p);
  });
  /* Lentera depan andong */
  const lampM=new THREE.MeshBasicMaterial({color:0xffe082});
  const l1=new THREE.Mesh(new THREE.SphereGeometry(.16,7,6),lampM);l1.position.set(-1.12,2.15,.22);
  const l2=new THREE.Mesh(new THREE.SphereGeometry(.16,7,6),lampM);l2.position.set(1.12,2.15,.22);
  g.add(l1,l2);
  g.userData.wheels=wheels;g.userData.legs=legs;g.userData.beacon=l1;
  return g;
}

/* ===== Obstacles, Coins & 8 Power-Up Items (Object Pooled) ===== */
const obs=[],coins=[],items=[],busy=[0,0,0];
const IT={
  mag:{c:0xe53935,t:10,i:'🧲',n:'Magnet'},
  sn:{c:0x1e88e5,t:12,i:'👟',n:'Sepatu Super'},
  x2:{c:0xab47bc,t:12,i:'⚡',n:'Skor 2x'},
  jet:{c:0x43a047,t:7,i:'🚀',n:'Jetpack'},
  shd:{c:0x00acc1,t:15,i:'🛡️',n:'Perisai Keris'},
  brd:{c:0xff8f00,t:12,i:'🛹',n:'Papan Batik'},
  slw:{c:0x26a69a,t:8,i:'⏳',n:'Jam Pasir'},
  cbg:{c:0xffca28,t:0,i:'💰',n:'Peti Koin +25'}
};
const pw={mag:0,sn:0,x2:0,jet:0,shd:0,brd:0,slw:0};

const obsPool={},coinPool=[],itemPool={};
function acquireObsMesh(t){
  const list=obsPool[t];
  if(list&&list.length){
    const m=list.pop();
    m.visible=true;
    return m;
  }
  let m;
  if(t==='train')m=mkTrain(TRAIN_L,false,true);
  else if(t==='mtrain')m=mkTrain(TRAIN_L,true,false);
  else if(t==='wagon')m=mkTrain(TRAIN_L,false,false);
  else if(t==='short')m=mkTrain(10,false,false);
  else if(t==='drum')m=mkDrum();
  else if(t==='barrier')m=mkBarrier();
  else if(t==='low')m=mkBar(1.1,.7);
  else if(t==='cart')m=mkCart();
  else if(t==='gapura')m=mkGapura();
  else if(t==='andong')m=mkAndong();
  else m=mkBar(2.65,1.65);
  S.add(m);
  return m;
}
function releaseObs(o){
  o.m.visible=false;
  (obsPool[o.t]||(obsPool[o.t]=[])).push(o.m);
}

function addObs(t,l,z){
  const m=acquireObsMesh(t);
  let o;
  if(t==='train'||t==='mtrain'||t==='wagon'){
    o={t,hw:1.4,hd:TRAIN_H,y0:0,y1:t==='train'?3.0:3.95,vz:t==='mtrain'?26+lvl*3:0,ramp:t==='train',roof:t!=='mtrain',nm:false,horn:false};
  }else if(t==='short'){
    o={t,hw:1.4,hd:5,y0:0,y1:3.6,vz:0,roof:true,nm:false,horn:false};
  }else if(t==='drum'){
    o={t,hw:.78,hd:.78,y0:0,y1:1.38,vz:0,nm:false,horn:false};
  }else if(t==='barrier'){
    o={t,hw:1.48,hd:.58,y0:0,y1:1.65,vz:0,nm:false,horn:false};
  }else if(t==='low'){
    o={t,hw:1.58,hd:.25,y0:0,y1:.95,vz:0,nm:false,horn:false};
  }else if(t==='cart'){
    o={t,hw:1.2,hd:.8,y0:0,y1:1.55,vz:9+lvl*1.5,nm:false,horn:false};
  }else if(t==='gapura'){
    o={t,hw:1.6,hd:.25,y0:1.22,y1:6,vz:0,nm:false,horn:false};
  }else if(t==='andong'){
    o={t,hw:1.35,hd:3.0,y0:0,y1:3.1,vz:13+lvl*2,nm:false,horn:false};
  }else{
    o={t,hw:1.58,hd:.25,y0:1.22,y1:2.05,vz:0,nm:false,horn:false};
  }
  if(t==='train'||t==='mtrain'||t==='wagon')z-=TRAIN_H;
  if(t==='short')z-=5;
  if(t==='andong')z-=3;
  m.position.set(LX[l],0,z);
  o.m=m;
  obs.push(o);
  if(t==='train'){
    const K=Math.floor((TRAIN_H-1.8)/2.6);for(let i=-K;i<=K;i++)addCoin(l,z+i*2.6,5.0);
  }
}

function gAt(x,z,y){
  let g=0;
  for(const o of obs){
    /* atap bisa diinjak di semua kereta diam (rampa, gerbong, pendek); rampa hanya di kereta berrampa */
    if(!o.roof)continue;
    const p=o.m.position;
    if(Math.abs(p.x-x)>=1.38)continue;
    const zf=p.z+o.hd-z;
    if(o.ramp&&zf<=0&&zf>=-10.2)g=Math.max(g,4.1*(zf+10.2)/10.2);
    else if(zf>0&&p.z-o.hd-z<=0&&y>=2.9)g=4.1;
  }
  return g;
}
function groundAt(){return gAt(px,0,py)}

const cG=new THREE.CylinderGeometry(.4,.4,.08,18).rotateX(Math.PI/2);
const cH=B(.16,.16,.11);
const cM=new THREE.MeshToonMaterial({color:0xffca28,emissive:0x996500,gradientMap:gm});
const cD=M(0x5a3a00);

/* v31: koin = 3 InstancedMesh (badan, titik, outline) -> 3 draw call berapa pun jumlah koinnya.
   Tiap koin hanya Object3D ringan (tidak masuk scene); matriks disalin ke instance sekali per frame oleh syncCoins(). */
const COIN_MAX=256,_cs=new THREE.Matrix4().makeScale(1.16,1.16,2.4),_cmx=new THREE.Matrix4();
const coinIM=new THREE.InstancedMesh(cG,cM,COIN_MAX),coinDotIM=new THREE.InstancedMesh(cH,cD,COIN_MAX),coinOlIM=new THREE.InstancedMesh(cG,OLM,COIN_MAX);
[coinIM,coinDotIM,coinOlIM].forEach(m=>{m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);S.add(m)});
function syncCoins(){
  const n=Math.min(coins.length,COIN_MAX);
  for(let i=0;i<n;i++){
    const c=coins[i];c.updateMatrix();
    coinIM.setMatrixAt(i,c.matrix);coinDotIM.setMatrixAt(i,c.matrix);
    coinOlIM.setMatrixAt(i,_cmx.multiplyMatrices(c.matrix,_cs));
  }
  coinIM.count=coinDotIM.count=coinOlIM.count=n;
  if(n){coinIM.instanceMatrix.needsUpdate=coinDotIM.instanceMatrix.needsUpdate=coinOlIM.instanceMatrix.needsUpdate=true}
}
function addCoin(l,z,y=1){
  const g=coinPool.pop()||new THREE.Object3D();
  g.visible=true;
  g.rotation.y=0;
  g.position.set(LX[l],y,z);
  coins.push(g);
}
function releaseCoin(c){
  c.visible=false;
  coinPool.push(c);
}

function spawnSkyCoins(zStart,l){
  for(let i=0;i<7;i++)addCoin(l,zStart-i*2.6,5.5);
}

const haloGeo=new THREE.TorusGeometry(.72,.055,8,20);
const itemMats={},itemHalos={};
function addItem(k,l,z,y=1.55){
  const list=itemPool[k];
  let g=list&&list.length?list.pop():null;
  if(!g){
    const c=IT[k].c;
    const mt=itemMats[k]||(itemMats[k]=new THREE.MeshToonMaterial({color:c,emissive:c,emissiveIntensity:.45,gradientMap:gm}));
    g=new THREE.Group();
    let main;
    if(k==='mag'){
      main=new THREE.Group();
      const u=new THREE.Mesh(new THREE.TorusGeometry(.36,.13,8,14,Math.PI),mt);
      u.rotation.z=Math.PI;
      const tipM=M(0xeceff1);
      main.add(u,mesh(B(.24,.24,.24),tipM,-.36,.12,0,false),mesh(B(.24,.24,.24),tipM,.36,.12,0,false));
    }else if(k==='sn'){
      main=new THREE.Group();
      main.add(mesh(B(.5,.45,.88),mt,0,0,0,false),mesh(B(.54,.12,.92),M(0xffffff),0,-.22,0,false),mesh(B(.12,.25,.35),M(0xffe14d),-.3,.12,.2,false),mesh(B(.12,.25,.35),M(0xffe14d),.3,.12,.2,false));
    }else if(k==='x2'){
      main=new THREE.Mesh(new THREE.OctahedronGeometry(.54),mt);
    }else if(k==='jet'){
      main=new THREE.Group();
      main.add(mesh(new THREE.CylinderGeometry(.18,.18,.82,10),mt,-.2,0,0,false),mesh(new THREE.CylinderGeometry(.18,.18,.82,10),mt,.2,0,0,false),mesh(new THREE.ConeGeometry(.16,.34,8).rotateX(Math.PI),M(0xffca28),-.2,-.52,0,false),mesh(new THREE.ConeGeometry(.16,.34,8).rotateX(Math.PI),M(0xffca28),.2,-.52,0,false));
    }else if(k==='shd'){
      main=new THREE.Group();
      main.add(new THREE.Mesh(new THREE.OctahedronGeometry(.48),mt),new THREE.Mesh(new THREE.TorusGeometry(.5,.07,8,16),M(0xffe082)));
    }else if(k==='brd'){
      main=new THREE.Group();
      const b=mesh(B(.55,.12,1.15),mt,0,0,0,false);b.rotation.x=.35;
      main.add(b,mesh(B(.62,.06,1.2),M(0xffe14d),0,-.05,0,false));
    }else if(k==='slw'){
      main=new THREE.Group();
      main.add(
        mesh(new THREE.ConeGeometry(.34,.44,10).rotateX(Math.PI),mt,0,.22,0,false),
        mesh(new THREE.ConeGeometry(.34,.44,10),mt,0,-.22,0,false),
        mesh(B(.76,.08,.76),M(0xffd54f),0,.46,0,false),
        mesh(B(.76,.08,.76),M(0xffd54f),0,-.46,0,false)
      );
    }else{
      /* cbg: Peti Koin */
      main=new THREE.Group();
      main.add(
        mesh(B(.76,.52,.56),M(0x8d4e1f),0,-.04,0,false),
        mesh(B(.8,.12,.6),mt,0,.2,0,false),
        mesh(B(.22,.22,.62),mt,0,.04,0,false)
      );
    }
    const hm=itemHalos[k]||(itemHalos[k]=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.55}));
    const halo=new THREE.Mesh(haloGeo,hm);
    halo.rotation.x=Math.PI/2;
    g.add(main,halo);
    S.add(g);
  }
  g.visible=true;
  g.rotation.y=0;
  g.position.set(LX[l],y,z);
  g.userData={k,baseY:y,ph:Math.random()*6.28};
  items.push(g);
}
function releaseItem(c){
  c.visible=false;
  const k=c.userData.k;
  (itemPool[k]||(itemPool[k]=[])).push(c);
}

/* ===== v21/v22: Pola rintangan menantang (selalu ada jalan keluar) ===== */
function guideCoins(t,l,z){
  if(t==='low'||t==='drum'||t==='barrier'||t==='cart')for(let i=-2;i<=2;i++)addCoin(l,z+i*2.1,1.0+Math.cos(i*.65)*1.75);
  else if(t==='high'||t==='gapura')for(let i=-1;i<=1;i++)addCoin(l,z+i*2.2,.65);
}
function spawnPattern(Z){
  const sp=typeof speed==='number'?speed:30;
  const gap=Math.max(20,sp*.82+4);
  const ls=[0,1,2].sort(()=>Math.random()-.5);
  const kinds=['zig','jr','wall','rush','ramp','pass','pass','pass','wag','wag'];
  const kind=pick(kinds);
  let len=0;
  if(kind==='zig'){
    /* Zig-zag kereta pendek: 1 jalur bebas yang berpindah-pindah */
    let f=ls[0];const rows=2+Math.min(2,lvl);
    for(let r=0;r<rows;r++){
      const z=Z-r*(10+gap);
      [0,1,2].forEach(l=>{if(l!==f)addObs('short',l,z)});
      for(let i=0;i<5;i++)addCoin(f,z-i*2.2,1);
      const nf=[0,1,2].filter(l=>l!==f);f=pick(nf);
    }
    len=rows*(10+gap);
  }else if(kind==='jr'){
    /* Lompat lalu ngglundhung di jalur yang sama + kereta ramp di sebelah */
    const a=ls[0],b=ls[1],c=ls[2],g2=gap*1.25;
    addObs('low',a,Z);guideCoins('low',a,Z);
    addObs(lvl>0&&Math.random()<.5?'gapura':'high',a,Z-g2);guideCoins('high',a,Z-g2);
    addObs('wagon',b,Z+6);
    addObs('drum',c,Z-g2*.5);guideCoins('drum',c,Z-g2*.5);
    len=g2+TRAIN_L;
  }else if(kind==='wall'){
    /* Tembok campuran 3 jalur: pilih lompat atau ngglundhung */
    const rows=lvl===0?1:2;
    for(let r=0;r<rows;r++){
      const z=Z-r*gap*1.15,set=(r%2?['drum','gapura','low']:['low','high','barrier']).sort(()=>Math.random()-.5);
      set.forEach((t,l)=>{addObs(t,l,z);if(Math.random()<.5)guideCoins(t,l,z)});
    }
    len=rows*gap*1.15;
  }else if(kind==='wag'){
    /* Dua gerbong penuh berdampingan; satu jalur bebas (berkoin) */
    const a=ls[0],b=ls[1],c=ls[2];
    addObs('wagon',a,Z);addObs('wagon',b,Z+(Math.random()<.5?0:-14));
    for(let i=0;i<6;i++)addCoin(c,Z-i*2.2,1);
    len=TRAIN_L+8;
  }else if(kind==='pass'){
    /* Dua sepur melintas bergantian di dua jalur; satu jalur selalu bebas (berkoin) */
    const a=ls[0],b=ls[1],c=ls[2],rel=(sp+26+lvl*3)/Math.max(1,sp),dz=Math.round(gap*1.1*rel);
    addObs('mtrain',a,Z);
    addObs('mtrain',b,Z-dz);
    for(let i=0;i<5;i++)addCoin(c,Z-i*2.2,1);
    len=Math.round(dz*.5)+TRAIN_L;
  }else if(kind==='ramp'){
    /* Kereta ramp + item atap + jalur samping kombinasi lompat & slide */
    const a=ls[0],b=ls[1],c=ls[2];
    addObs('train',a,Z);
    if(Math.random()<.55){
      const keys=Object.keys(IT),pool=lvl===0?keys.filter(k=>k!=='slw'):keys;
      addItem(pick(pool),a,Z-TRAIN_H,5.6);
    }
    addObs('low',b,Z);guideCoins('low',b,Z);
    addObs('gapura',b,Z-gap);guideCoins('gapura',b,Z-gap);
    if(Math.random()<.5)addObs('cart',c,Z-14);
    else{addObs('drum',c,Z-gap*.5);guideCoins('drum',c,Z-gap*.5)}
    len=Math.max(gap,TRAIN_L);
  }else{
    /* Andong / Gerobak meluncur + palang di jalur lain */
    const a=ls[0],b=ls[1],c=ls[2];
    addObs(Math.random()<.5?'andong':'cart',a,Z-10);
    addObs('low',b,Z);guideCoins('low',b,Z);
    addObs(Math.random()<.5?'high':'barrier',c,Z-gap*.6);
    len=gap+12;
  }
  for(let i=0;i<3;i++)busy[i]=len+12;
  return len;
}

function spawnRow(){
  const Z=-124,ls=[0,1,2].sort(()=>Math.random()-.5),used=[],placed=[];
  if(busy.every(b=>b<=0)&&!obs.some(o=>o.vz>0&&o.m.position.z<-40)&&Math.random()<.32+Math.min(.18,lvl*.04))return spawnPattern(Z);
  if(Math.random()<.95){
    const n=Math.min(Math.random()<.65+lvl*.05?2:1,2-busy.filter(b=>b>0).length);
    for(const l of ls){
      if(used.length>=n)break;
      if(busy[l]>0)continue;
      used.push(l);
      const r=Math.random();
      const m0=.24+Math.min(.12,lvl*.03);
      /* Di Bioma Pasar Malam (biomeCur===2), gerobak angkringan & andong lebih ramai */
      const cartBonus=biomeCur===2?.08:0;
      let t=r<.02?'train':r<.07?'wagon':r<m0?'mtrain':r<m0+.04?'short':r<m0+.12+cartBonus?'cart':r<m0+.20+cartBonus?'andong':r<m0+.29?'gapura':r<m0+.37?'drum':r<m0+.46?'barrier':r<m0+.55?'low':'high';
      if((t==='mtrain'||t==='cart'||t==='andong')&&obs.some(o=>Math.abs(o.m.position.x-LX[l])<.5&&(o.vz===0?o.m.position.z>Z-50:o.m.position.z<-60)))t=pick(['low','high']);
      addObs(t,l,Z);
      placed.push([t,l]);
      busy[l]=t==='train'?10+TRAIN_L:t==='wagon'?10+TRAIN_L:t==='mtrain'?2+TRAIN_L:t==='andong'?30:t==='short'?20:t==='cart'?24:10;
      /* Guide coins over low barriers/drums and under high barriers! */
      if(t!=='cart'&&t!=='andong'&&Math.random()<.45)guideCoins(t,l,Z);
    }
  }
  const f=ls.filter(l=>!used.includes(l)&&busy[l]<=0)[0];
  const n=Math.random()<.5?6:4;
  if(f!==undefined){
    for(let i=0;i<n;i++)addCoin(f,Z-i*2.2,1);
    busy[f]=Math.max(busy[f],14);
  }
  /* Spawn Power-Up Item (~16% chance) */
  if(Math.random()<.16){
    const keys=Object.keys(IT);
    /* Slightly favor slow-mo only when lvl >= 1 */
    const pool=lvl===0?keys.filter(k=>k!=='slw'):keys;
    const k=pick(pool);
    if(placed.length&&Math.random()<.65){
      const [t,l]=pick(placed);
      if(t==='train')addItem(k,l,Z-TRAIN_H,5.6);
      else if(t==='low')addItem(k,l,Z,2.8);
      else if(t==='high'||t==='gapura')addItem(k,l,Z,.85);
      else addItem(k,l,Z+14,1.55);
    }else if(f!==undefined){
      addItem(k,f,Z-n*2.2-3,1.55);
    }
  }
  return 0;
}

function clearAhead(){
  for(let i=items.length-1;i>=0;i--)if(items[i].position.z>-55){releaseItem(items[i]);items.splice(i,1)}
  for(let i=obs.length-1;i>=0;i--)if(obs[i].m.position.z>-55){releaseObs(obs[i]);obs.splice(i,1)}
  for(let i=coins.length-1;i>=0;i--)if(coins[i].position.z>-55){releaseCoin(coins[i]);coins.splice(i,1)}
}
function clearAll(){
  obs.forEach(releaseObs);coins.forEach(releaseCoin);
  obs.length=coins.length=0;
  items.forEach(releaseItem);items.length=0;
  smk.forEach(m=>{m.userData.l=0;m.visible=false});
  fire.forEach(m=>{m.userData.l=0;m.visible=false});
  windLeaves.forEach(m=>{m.visible=false});
  busy.fill(0);
}

/* ===== Dynamic World Visuals & Biome Transitions ===== */
function updateWorldVisuals(dt,d){
  const now=performance.now()*.001;
  const lk=Math.min(1,dt*1.5);
  nightCur+=(nightT-nightCur)*lk;
  groundMat.color.lerp(grT,lk);
  paddyMat.color.lerp(pdT,lk);
  starMat.opacity=nightCur*(.75+.25*Math.sin(now*2.5));
  moonG.visible=nightCur>.2;
  sunHalo.visible=sunO.visible=sunI.visible=nightCur<.85;
  candiBg.visible=biomeCur===1||biomeCur===3;
  glowWinMat.color.setHex(nightCur>.35?0xffe082:0x90caf9);
  lampBulbMat.color.setHex(nightCur>.25?0xfff176:0xe0e0e0);
  lenteraMat.color.setHex(nightCur>.25?0xff5252:0xb71c1c);

  /* Lampu gantung Pasar Malam & Keraton */
  const showFest=biomeCur===2||biomeCur===3;
  for(const fg of festGroups){
    fg.visible=showFest;
    if(showFest)fg.rotation.z=Math.sin(now*2.2)*.025;
  }
  /* Obor berkedip saat senja/malam */
  const showObor=nightCur>.15;
  for(let i=0;i<oborFlames.length;i++){
    const f=oborFlames[i];
    f.visible=showObor;
    if(showObor)f.scale.set(1+Math.sin(now*11+i)*.15,1+Math.sin(now*15+i*2)*.28,1);
  }

  /* Blinking gantry signal lights */
  const blink=Math.floor(now*1.8)%3;
  for(const gl of ganLights){
    gl.m.material.color.setHex(gl.i===blink?0x69f0ae:0xff5252);
  }
  /* Moving train/cart/andong beacons, wheels & horse legs */
  const bOn=Math.floor(now*8)%2===0;
  for(const o of obs){
    if(o.m.userData.beacon){
      o.m.userData.beacon.material.color.setHex(o.t==='andong'?(bOn?0xfff176:0xffb300):(bOn?0xff1744:0x550000));
    }
    if(o.m.userData.wheels)for(const w of o.m.userData.wheels)w.rotation.x+=dt*(speed+o.vz)*1.4;
    if(o.m.userData.legs){
      const ls=Math.sin(now*14)*.65;
      o.m.userData.legs[0].rotation.x=ls;
      o.m.userData.legs[1].rotation.x=-ls;
      o.m.userData.legs[2].rotation.x=-ls;
      o.m.userData.legs[3].rotation.x=ls;
    }
  }
  /* 3D daun beterbangan saat angin kencang */
  const windy=state==='play'&&windT>0;
  for(const lf of windLeaves){
    if(windy){
      if(!lf.visible){
        lf.visible=true;
        lf.position.set(-windDir*rnd(8,16),rnd(1.0,6.5),-rnd(2,28));
        lf.userData.vx=windDir*rnd(14,24);
        lf.userData.vy=rnd(-2.2,1.6);
        lf.userData.vz=rnd(8,18);
      }
      lf.position.x+=lf.userData.vx*dt;
      lf.position.y+=lf.userData.vy*dt+Math.sin(now*6+lf.position.z)*dt*1.4;
      lf.position.z+=lf.userData.vz*dt;
      lf.rotation.x+=lf.userData.rx*dt;
      lf.rotation.y+=lf.userData.ry*dt;
      if(Math.abs(lf.position.x)>18||lf.position.z>10||lf.position.y<.2)lf.visible=false;
    }else if(lf.visible){
      lf.position.x+=lf.userData.vx*dt;
      lf.position.z+=lf.userData.vz*dt;
      lf.rotation.x+=lf.userData.rx*dt;
      if(Math.abs(lf.position.x)>18||lf.position.z>10)lf.visible=false;
    }
  }
  /* Speed lines */
  const fast=state==='play'&&(speed>35||rage>0||windT>0||pw.jet>0||pw.brd>0)&&SET.motion;
  for(const s of speedLines){
    if(fast){
      s.position.z+=(speed*1.8)*dt;
      if(s.position.z>10){
        s.position.set((Math.random()<.5?-1:1)*rnd(4.5,11),rnd(1.5,8),-rnd(45,85));
      }
      s.material.opacity=pw.jet>0?.32:pw.brd>0?.24:.14;
    }else{
      s.material.opacity=0;
    }
  }
  /* Scroll ground & ballast textures */
  if(d>0){
    groundTex.offset.y+=d*.1;
    paddyTex.offset.y+=d*.1;
    ballastTex.offset.y+=d*.085;
  }
  FX.update(dt);
}

/* ===== v31: hemat GPU & cegah patah-patah saat objek baru pertama muncul ===== */
/* Mesh kecil (< 1.3 unit) tidak perlu melempar bayangan -> pass shadow-map jauh lebih ringan. Bayangan benda besar tetap ada. */
function trimShadows(root){
  root.traverse(o=>{
    if(!o.isMesh||!o.castShadow)return;
    const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();
    const b=g.boundingBox,sc=o.scale;
    if(Math.max((b.max.x-b.min.x)*sc.x,(b.max.y-b.min.y)*sc.y,(b.max.z-b.min.z)*sc.z)<1.3)o.castShadow=false;
  });
}
decor.forEach(trimShadows);gan.forEach(trimShadows);
/* Prewarm: bangun mesh kereta/rintangan/item sekali di awal (masuk pool), unggah tekstur & kompilasi shader SEBELUM main.
   Tanpa ini, kereta pertama tiap jenis membuat canvas+tekstur+shader di tengah permainan = lag tiba-tiba. */
function prewarm(){
  try{
    const warm=[];
    ['mtrain','mtrain','mtrain','train','wagon','wagon','wagon','short','short','drum','barrier','low','cart','gapura','andong','high'].forEach(t=>{
      const m=acquireObsMesh(t);m.position.set(0,0,-30);warm.push([t,m]);
    });
    const itm=[];
    for(const k in IT){addItem(k,1,-30,1.55);itm.push(items.pop())}
    for(const k in trainTexC)R.initTexture(trainTexC[k]);
    R.initTexture(rampTex);R.initTexture(trainGlowTex);
    coinIM.count=coinDotIM.count=coinOlIM.count=1;
    /* satu kali render dengan semuanya terlihat -> geometri, tekstur, shader utama & shader shadow ter-upload ke GPU */
    cam.position.set(0,5.4,8.6);cam.lookAt(0,1.25,-9.5);
    R.render(S,cam);
    warm.forEach(([t,m])=>{m.visible=false;(obsPool[t]||(obsPool[t]=[])).push(m)});
    itm.forEach(releaseItem);
    coinIM.count=coinDotIM.count=coinOlIM.count=0;
  }catch(e){console.warn('prewarm',e)}
}

/* ===== Profil kontras 3D: lembut (default) / normal / tinggi ===== */
const LOOKS={lembut:{h:1.08,s:.8,ol:0x6b5442},normal:{h:1,s:1,ol:0x4a3626},tinggi:{h:.9,s:1.3,ol:0x1a1209}};
let LK=LOOKS.lembut;
function applyLook(){LK=LOOKS[SET.contrast]||LOOKS.lembut;OLM.color.setHex(LK.ol)}

/* ===== v21: Pratinjau karakter ala inventory Minecraft (kotak kanan atas di menu Kostum) ===== */
const PS=new THREE.Scene();
PS.background=new THREE.Color(0x3b3f4a);
PS.add(new THREE.HemisphereLight(0xffffff,0x8a7a6a,1.05));
const psSun=new THREE.DirectionalLight(0xfff4d6,.75);psSun.position.set(3,6,7);PS.add(psSun);
const psRim=new THREE.DirectionalLight(0x9ad7ff,.35);psRim.position.set(-4,4,-5);PS.add(psRim);
const psFloor=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.35,.16,28),new THREE.MeshBasicMaterial({color:0x5d6475}));
psFloor.position.y=-.08;PS.add(psFloor);
const psRing=new THREE.Mesh(new THREE.TorusGeometry(1.26,.04,8,32),new THREE.MeshBasicMaterial({color:0xffd54f}));
psRing.rotation.x=Math.PI/2;psRing.position.y=.01;PS.add(psRing);
const pCam=new THREE.PerspectiveCamera(32,.75,.1,50);
let kosYaw=0,kosDrag=null,kosLook=0,kosLookY=0,kosLookCur=0,kosLookYCur=0,kosPop=0;
(function(){
  const box=$('kosView');if(!box)return;
  box.addEventListener('pointerdown',e=>{kosDrag={x:e.clientX,y:kosYaw};box.setPointerCapture&&box.setPointerCapture(e.pointerId)});
  box.addEventListener('pointermove',e=>{if(kosDrag)kosYaw=kosDrag.y+(e.clientX-kosDrag.x)*.012});
  const end=()=>{kosDrag=null};
  box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end);
  box.addEventListener('dblclick',()=>{kosYaw=0;kosPop=.5});
  /* Seperti Minecraft: karakter menoleh mengikuti kursor */
  addEventListener('pointermove',e=>{
    const r=box.getBoundingClientRect();
    kosLook=Math.max(-1,Math.min(1,(e.clientX-(r.left+r.width/2))/Math.max(200,innerWidth*.5)));
    kosLookY=Math.max(-1,Math.min(1,(e.clientY-(r.top+r.height/2))/Math.max(180,innerHeight*.5)));
  });
})();
function renderKosPreview(dt=.016){
  const box=$('kosView');if(!box)return;
  const r=box.getBoundingClientRect();
  if(r.width<4||r.height<4)return;
  const lk=Math.min(1,dt*12);
  kosLookCur+=(kosLook-kosLookCur)*lk;
  kosLookYCur+=(kosLookY-kosLookYCur)*lk;
  if(kosPop>0)kosPop=Math.max(0,kosPop-dt*2.4);
  const H=R.domElement.clientHeight;
  /* Simpan transform, pindahkan karakter ke scene pratinjau */
  const op=P.position.clone(),oy=P.rotation.y,ox=P.rotation.x,oz=P.rotation.z,os=P.scale.clone(),ov=P.visible;
  P.position.set(0,kosPop>0?Math.sin(kosPop*Math.PI)*.28:0,0);
  P.rotation.set(kosDrag?0:kosLookYCur*.1,Math.PI+kosYaw+(kosDrag?0:kosLookCur*.65)+kosPop*.55,0);
  P.visible=true;
  playerShadow.visible=false;
  PS.add(P);
  pCam.aspect=r.width/r.height;pCam.updateProjectionMatrix();
  /* Karakter menghadap -z; rotasi PI memutarnya menghadap kamera di +z */
  pCam.position.set(0,1.52,6.6);pCam.lookAt(0,1.28,0);
  const bw=4,x=Math.max(0,r.left+bw),y=Math.max(0,H-(r.bottom-bw)),w=Math.max(1,r.width-bw*2),h=Math.max(1,r.height-bw*2);
  R.setScissorTest(true);
  R.setScissor(x,y,w,h);
  R.setViewport(x,y,w,h);
  R.render(PS,pCam);
  R.setScissorTest(false);
  R.setViewport(0,0,R.domElement.clientWidth,H);
  S.add(P);
  P.position.copy(op);P.rotation.set(ox,oy,oz);P.scale.copy(os);P.visible=ov;
  playerShadow.visible=true;
}

/* 로제타의 집 — 헬렌의 고양이
   하얀 털에 순한 동그란 눈을 한 고양이를 그림책 그림(걷기 4장, 앉기, 눈 감기, 눕기, 잠자기)으로 그려
   집 안 바닥 위에 세워 둔다. 고양이는 집 안을 천천히 걷다가 창가 햇살 아래 앉거나 눕고,
   가까이 가면 이쪽을 보며 작게 야옹하고, 누르면 다가가 골골 소리를 들려준다.
   index.html 본문과 house.js 다음에 불러, 같은 이름의 함수를 감싸 끼운다. */
(function(){
if(typeof THREE==='undefined'||typeof H==='undefined') return;

/* 그림 한 칸의 정보: 시트의 칸, 발이 닿는 높이(그림 위에서부터의 비율), 옆모습인지 */
var FR={walk0:[0,0,0.934,1],walk1:[1,0,0.934,1],walk2:[2,0,0.934,1],walk3:[3,0,0.934,1],
  sit:[0,1,0.945,0],sitblink:[1,1,0.945,0],lie:[2,1,0.822,1],sleep:[3,1,0.822,1]};
var SIZE=0.68;                 /* 그림 한 칸의 실제 높이(미터) */
var HALL={x1:-11.4,x2:11.7,z1:0.75,z2:2.25};

var C={floor:1,x:-4.2,z:1.7,room:null,mode:'sit',path:[],timer:4,dir:1,phase:0,away:0,
  blink:3,blinkT:0,purr:0,meowT:6,near:false,speed:0.5,frame:'sit'};
var M={mesh:null,blob:null,tex:null};

function rnd(a,b){ return a+Math.random()*(b-a); }
function floorY(){ return FLOOR_Y[C.floor]||0; }
function pfloor(){ try{ return currentFloorNum(); }catch(e){ return 1; } }

/* ---------- 그리기 ---------- */
function blobTex(){
  var c=document.createElement('canvas'); c.width=128; c.height=64; var g=c.getContext('2d');
  var r=g.createRadialGradient(64,32,2,64,32,62); r.addColorStop(0,'rgba(40,24,12,.55)'); r.addColorStop(0.6,'rgba(40,24,12,.22)'); r.addColorStop(1,'rgba(40,24,12,0)');
  g.save(); g.scale(1,0.5); g.translate(0,32); g.fillStyle=r; g.fillRect(0,-32,128,128); g.restore();
  var t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t;
}
function build(){
  if(!H.scene) return;
  if(!M.tex){
    M.tex=new THREE.TextureLoader().load('assets/cat.webp?v=1227y');
    M.tex.colorSpace=THREE.SRGBColorSpace; M.tex.repeat.set(0.25,0.5); M.tex.anisotropy=4;
    M.tex.generateMipmaps=true; M.tex.minFilter=THREE.LinearMipmapLinearFilter;
  }
  var mat=new THREE.MeshBasicMaterial({map:M.tex,transparent:true,alphaTest:0.06,depthWrite:true,side:THREE.DoubleSide,fog:false,toneMapped:false});
  M.mesh=new THREE.Mesh(new THREE.PlaneGeometry(SIZE,SIZE),mat); M.mesh.renderOrder=2; M.mesh.userData.cat=true;
  H.scene.add(M.mesh);
  M.blob=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:blobTex(),transparent:true,depthWrite:false,fog:false,toneMapped:false}));
  M.blob.rotation.x=-Math.PI/2; M.blob.renderOrder=1; H.scene.add(M.blob);
  setFrame(C.frame);
  C.spawn=true;
}
function setFrame(k){
  C.frame=k; if(!M.tex) return; var f=FR[k];
  M.tex.offset.set(f[0]*0.25,0.5-f[1]*0.5);
}
function place(){
  if(!M.mesh||!H.camera) return;
  var f=FR[C.frame], y=floorY()+0.006, cam=H.camera.position;
  /* 바닥에 선 채로 늘 나를 향해 돌아선다(위아래로는 기울지 않게) */
  M.mesh.position.set(C.x,y+f[2]*SIZE-SIZE/2,C.z);
  M.mesh.rotation.set(0,Math.atan2(cam.x-C.x,cam.z-C.z),0);
  /* 옆모습은 걷는 방향에 맞춰 좌우를 뒤집는다 */
  var flip=1;
  if(f[3]){ var rx=Math.cos(M.mesh.rotation.y), rz=-Math.sin(M.mesh.rotation.y); flip=(C.hx*rx+C.hz*rz)>=0?1:-1; }
  M.mesh.scale.set(flip*1.16,.93,1); /* 조금 통통하게 */
  var side=f[3]&&C.frame!=='sit';
  M.blob.position.set(C.x,y,C.z);
  var bw=side?0.52:0.34, bd=side?0.2:0.24;
  M.blob.scale.set(bw,bd,1); M.blob.rotation.z=side?Math.atan2(-(C.hz||0),C.hx||1):0;
  /* 낮과 밤의 밝기에 맞춘다 */
  var hemi=(H.lights&&H.lights.hemi)?H.lights.hemi.intensity:1.4, k=Math.max(0.62,Math.min(1.04,0.52+0.3*hemi));
  M.mesh.material.color.setScalar(k);
  var vis=C.floor===pfloor()||H.floor==='stair';
  M.mesh.visible=M.blob.visible=vis;
}
C.hx=1; C.hz=0;

/* ---------- 갈 수 있는 곳 ---------- */
function occFree(id,x,z){
  var o=H.occ&&H.occ[id]; if(!o) return true;
  var i=Math.floor((x-o.x0)/0.12), j=Math.floor((z-o.z0)/0.12);
  if(i<0||j<0||i>=o.nx||j>=o.nz) return false;
  return !o.a[j*o.nx+i];
}
function lineFree(id,a,b){
  var n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/0.1);
  for(var i=1;i<=n;i++) if(!occFree(id,a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n)) return false;
  return true;
}
function doorOpen(id){ var d=H.doors&&H.doors[id]; return !!(d&&d.openT>0.35); }
function entry(id){ var p=PLAN[id]; return {x:p.cx+(ENTRY[id]?ENTRY[id].dx:0),z:5.6}; }
function inRoomSpot(id,want){
  var p=PLAN[id], e=entry(id);
  if(want&&occFree(id,want.x,want.z)&&lineFree(id,e,want)) return want;
  for(var k=0;k<24;k++){
    var q={x:rnd(p.cx-p.half+0.5,p.cx+p.half-0.5),z:rnd(3.9,9.8)};
    if(occFree(id,q.x,q.z)&&lineFree(id,e,q)) return q;
  }
  return e;
}
function pathTo(target,targetRoom){
  /* 지금 있는 곳(복도나 방)에서 목표까지 문을 지나는 길 */
  var pts=[];
  if(C.room&&C.room!==targetRoom){ var p=PLAN[C.room]; pts.push(entry(C.room),{x:p.doorX,z:3.7},{x:p.doorX,z:1.5}); }
  if(targetRoom&&C.room!==targetRoom){ var q=PLAN[targetRoom]; pts.push({x:q.doorX,z:1.5},{x:q.doorX,z:3.7},entry(targetRoom)); }
  else if(targetRoom&&C.room===targetRoom&&!lineFree(targetRoom,{x:C.x,z:C.z},target)) pts.push(entry(targetRoom));
  pts.push(target);
  return pts;
}
function playerArea(){
  var z=H.zone; if(z&&PLAN[z]) return z; if(z==='garden') return 'garden'; return null;
}

/* ---------- 마음먹기 ---------- */
function rest(){
  var sunny=C.room&&Math.abs(C.x-(PLAN[C.room].cx-PLAN[C.room].half+0.8))<0.3&&Math.abs(C.z-7.9)<0.5;
  var night=false; try{ night=currentPhase()==='밤'; }catch(e){}
  if(sunny||C.atWindow){ C.mode=night||Math.random()<0.4?'sleep':'lie'; C.timer=rnd(20,40); }
  else if(Math.random()<0.62){ C.mode='sit'; C.timer=rnd(7,14); }
  else { C.mode='lie'; C.timer=rnd(14,26); }
  C.atWindow=false;
}
function decide(){
  var pa=playerArea(), pf=pfloor(), dp=Math.hypot(H.pos.x-C.x,H.pos.z-C.z);
  C.speed=0.5;
  /* 내 쪽으로 조금 따라온다 */
  if(pf===C.floor&&pa!=='garden'&&dp<7&&dp>1.3&&Math.random()<0.38&&(pa===C.room||(!pa&&!C.room)||(pa&&doorOpen(pa))||(C.room&&doorOpen(C.room)))){
    var ux=(C.x-H.pos.x)/(dp||1), uz=(C.z-H.pos.z)/(dp||1), t={x:H.pos.x+ux*0.95,z:H.pos.z+uz*0.95};
    if(pa){ t=inRoomSpot(pa,t); } else { t.x=Math.max(HALL.x1,Math.min(HALL.x2,t.x)); t.z=Math.max(HALL.z1,Math.min(HALL.z2,t.z)); }
    C.path=pathTo(t,pa); C.speed=0.72; C.mode='walk'; return;
  }
  /* 가끔은 그 자리에서 자세만 바꿔 더 쉰다 */
  if(Math.random()<0.3){ rest(); return; }
  if(C.room){
    var p=PLAN[C.room], r=Math.random();
    if(r<0.22&&doorOpen(C.room)){ C.path=pathTo({x:rnd(HALL.x1,HALL.x2),z:rnd(HALL.z1,HALL.z2)},null); C.mode='walk'; return; }
    if(r<0.6){ var w={x:p.cx-p.half+0.8,z:7.9}, s=inRoomSpot(C.room,w); C.path=pathTo(s,C.room); C.atWindow=(s===w); C.mode='walk'; return; }
    C.path=pathTo(inRoomSpot(C.room,null),C.room); C.mode='walk'; return;
  }
  /* 복도: 열린 방에 들어가 보거나, 복도 끝 큰 창가, 아니면 복도를 거닌다 */
  var open=[]; Object.keys(PLAN).forEach(function(id){ if(PLAN[id].floor===C.floor&&doorOpen(id)) open.push(id); });
  var r2=Math.random();
  if(open.length&&r2<0.45){ var id=open[Math.floor(Math.random()*open.length)], q=PLAN[id], ws={x:q.cx-q.half+0.8,z:7.9}, s2=inRoomSpot(id,ws); C.path=pathTo(s2,id); C.atWindow=(s2===ws); C.mode='walk'; return; }
  if(r2<0.62){ C.path=[{x:11.5,z:rnd(1.2,1.8)}]; C.atWindow=true; C.mode='walk'; return; }
  C.path=[{x:rnd(HALL.x1,HALL.x2),z:rnd(HALL.z1,HALL.z2)}]; C.mode='walk';
}
function teleport(){
  /* 다른 층으로 올라오면, 보이지 않는 사이 고양이도 그 층 복도 끝에서 기다린다 */
  C.floor=pfloor(); C.room=null; C.path=[]; C.x=H.pos.x>0?rnd(-10,-7):rnd(7,10); C.z=rnd(1.2,2.0); C.mode='sit'; C.timer=rnd(3,7);
}

/* ---------- 소리 ---------- */
var AC=null;
function ac(){ if(!AC){ var A=window.AudioContext||window.webkitAudioContext; if(!A) return null; try{ AC=new A(); }catch(e){ return null; } } if(AC.state==='suspended') AC.resume(); return AC; }
function meow(){
  var a=AC; if(!a||a.state!=='running') return; var t=a.currentTime;
  var o=a.createOscillator(), g=a.createGain(), f1=a.createBiquadFilter(), f2=a.createBiquadFilter(), mix=a.createGain();
  o.type='sawtooth'; o.frequency.setValueAtTime(560,t); o.frequency.linearRampToValueAtTime(820,t+0.16); o.frequency.linearRampToValueAtTime(620,t+0.42); o.frequency.linearRampToValueAtTime(470,t+0.62);
  f1.type='bandpass'; f1.Q.value=7; f1.frequency.setValueAtTime(800,t); f1.frequency.linearRampToValueAtTime(1300,t+0.2); f1.frequency.linearRampToValueAtTime(900,t+0.6);
  f2.type='bandpass'; f2.Q.value=9; f2.frequency.value=2500;
  g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(0.05,t+0.06); g.gain.setValueAtTime(0.05,t+0.38); g.gain.exponentialRampToValueAtTime(0.0003,t+0.66);
  o.connect(f1); o.connect(f2); f1.connect(mix); f2.connect(mix); mix.connect(g); g.connect(a.destination); mix.gain.value=0.9;
  o.start(t); o.stop(t+0.7);
}
function purr(){
  var a=AC; if(!a||a.state!=='running') return; var t=a.currentTime, d=2.6;
  var b=a.createBuffer(1,Math.floor(a.sampleRate*d),a.sampleRate), x=b.getChannelData(0);
  for(var i=0;i<x.length;i++){ var s=i/a.sampleRate, am=Math.pow(0.5+0.5*Math.sin(2*Math.PI*24*s),2.2); x[i]=(Math.random()*2-1)*am; }
  var src=a.createBufferSource(), lp=a.createBiquadFilter(), g=a.createGain();
  src.buffer=b; lp.type='lowpass'; lp.frequency.value=260; lp.Q.value=0.8;
  g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(0.16,t+0.35); g.gain.setValueAtTime(0.16,t+d-0.6); g.gain.linearRampToValueAtTime(0.0001,t+d);
  src.connect(lp); lp.connect(g); g.connect(a.destination); src.start(t);
}

/* ---------- 매 장면 ---------- */
function cue(t){ var c=document.getElementById('sceneCue'); if(c) c.textContent=t; }
/* 집에 들어오면 고양이가 내 앞 복도에 마중 나와 앉아 있다 */
function spawnNear(){
  C.floor=pfloor(); C.room=null; C.path=[];
  var fx=Math.sin(H.yaw||0), fz=Math.cos(H.yaw||0);
  C.x=Math.max(HALL.x1,Math.min(HALL.x2,H.pos.x+fx*1.8+fz*0.7)); C.z=Math.max(HALL.z1,Math.min(HALL.z2,H.pos.z+fz*1.8-fx*0.7));
  if(Math.hypot(C.x-H.pos.x,C.z-H.pos.z)<1.1) C.x=Math.max(HALL.x1,Math.min(HALL.x2,C.x+1.2));
  C.mode='sit'; C.timer=rnd(8,14); C.meowT=1.5; C.near=false;
}
/* 내가 방에 들어가면 잠시 뒤 고양이도 따라 들어온다(다른 층이면 그 층 복도에서 나타나 들어온다) */
function follow(id){
  var p=PLAN[id]; if(!p) return;
  if(C.floor!==p.floor){ C.floor=p.floor; C.room=null; C.x=Math.max(HALL.x1,Math.min(HALL.x2,p.doorX+(Math.random()<0.5?-1.6:1.6))); C.z=1.6; }
  var ux=H.pos.x-p.cx, t={x:H.pos.x-Math.sign(ux||1)*0.9,z:Math.min(9.6,H.pos.z+0.9)};
  t=inRoomSpot(id,t);
  C.path=pathTo(t,id); C.speed=0.8; C.mode='walk'; C.comeIn=id;
}
/* 정원 밥그릇: 현관에서 걸어 나와 밥을 먹고, 잠시 앉아 있다가 집으로 돌아간다 */
C.feed=function(bowl,from,onEat,onDone){
  if(!M.mesh){ onEat(); setTimeout(onDone,3500); return; }
  var d=Math.hypot(C.x-bowl.x,C.z-bowl.z); if(!C.eat||d>4){ C.x=from.x; C.z=from.z; } C.floor=1; C.room=null; C.path=[];
  var ux=C.x-bowl.x,uz=C.z-bowl.z,l=Math.hypot(ux,uz)||1; C.eat={s:'go',x:bowl.x+ux/l*0.42,z:bowl.z+uz/l*0.42,bx:bowl.x,bz:bowl.z,t:0,on:onEat,off:onDone};
};
function eatStep(dt){
  var E=C.eat,k='sit'; E.t+=dt;
  if(H.zone!=='garden'&&E.s==='rest'||E.s==='rest'&&E.t>40){ C.eat=null; M.mesh.rotation.z=0; C.x=-4.2; C.z=1.7; C.mode='sit'; C.timer=4; return; }
  if(E.s==='go'){ var dx=E.x-C.x,dz=E.z-C.z,d=Math.hypot(dx,dz); if(d<0.05||E.t>25){ E.s='eat'; E.t=0; E.on(); } else { var st=Math.min(d,0.85*dt); C.x+=dx/d*st; C.z+=dz/d*st; C.hx=dx/d; C.hz=dz/d; C.phase+=st/0.11; } k='walk'+(Math.floor(C.phase)%4); }
  else if(E.s==='eat'){ k='walk0'; C.hx=E.bx-C.x; C.hz=E.bz-C.z; if(E.t>5){ E.s='rest'; E.t=0; C.purr=2.8; purr(); E.off(); } }
  else { C.purr=Math.max(0,C.purr-dt); C.blink-=dt; if(C.blink<0){ C.blinkT=0.16; C.blink=rnd(2.5,6); } C.blinkT-=dt; k=(C.purr>0||C.blinkT>0)?'sitblink':'sit'; }
  if(k!==C.frame) setFrame(k); place();
  if(E.s==='eat') M.mesh.position.y-=0.015+0.02*Math.abs(Math.sin(E.t*6));
}
function step(dt){
  if(!M.mesh||!H.pos) return;
  if(C.eat){ eatStep(dt); return; }
  if(C.spawn){ C.spawn=false; spawnNear(); C.lastZone=H.zone; }
  if(H.zone!==C.lastZone){ C.lastZone=H.zone; C.comeT=PLAN[H.zone]&&C.room!==H.zone?2.2:0; }
  if(C.comeT>0){ C.comeT-=dt; if(C.comeT<=0&&PLAN[H.zone]&&C.room!==H.zone) follow(H.zone); }
  var pf=pfloor(), dp=Math.hypot(H.pos.x-C.x,H.pos.z-C.z), same=pf===C.floor;
  if(!same&&H.floor!=='stair'){ C.away+=dt; if(C.away>2.5){ C.away=0; teleport(); } } else C.away=0;
  C.meowT-=dt; C.purr=Math.max(0,C.purr-dt);
  if(C.path.length){
    var w=C.path[0], dx=w.x-C.x, dz=w.z-C.z, d=Math.hypot(dx,dz);
    /* 나에게 너무 가까워지면 그 자리에서 멈춰 앉는다 */
    if(same&&dp<0.8&&C.speed>0.6){ C.path=[]; C.mode='sit'; C.timer=rnd(6,12); updRoom(); if(C.comeIn){ cue('헬렌의 고양이가 따라 들어왔어요'); C.comeIn=null; } }
    else if(d<0.06){ C.path.shift(); if(!C.path.length){ updRoom(); if(C.comeIn&&C.room===C.comeIn&&H.zone===C.comeIn){ C.mode='sit'; C.timer=rnd(10,18); C.meowT=0; C.near=false; cue('헬렌의 고양이가 따라 들어왔어요'); } else rest(); C.comeIn=null; } }
    else { var st=Math.min(d,C.speed*dt); C.x+=dx/d*st; C.z+=dz/d*st; C.hx=dx/d; C.hz=dz/d; C.phase+=st/0.11; C.mode='walk'; if(Math.abs(C.z-3.1)<0.6) updRoom(); }
  } else {
    C.timer-=dt;
    if(C.purr>0){ C.mode='sit'; }
    else if(C.timer<=0) decide();
  }
  /* 가까이 오면 바라보고 작게 야옹 */
  var close=same&&dp<1.9&&H.zone!=='garden';
  if(close&&!C.near&&C.meowT<=0){ meow(); C.meowT=rnd(35,60); if(C.mode==='lie'||C.mode==='sleep'){ C.mode='sit'; C.timer=rnd(5,9); } }
  C.near=close;
  /* 그림 고르기 */
  var k;
  if(C.mode==='walk') k='walk'+(Math.floor(C.phase)%4);
  else if(C.mode==='sit'){ C.blink-=dt; if(C.blink<0){ C.blinkT=0.16; C.blink=rnd(2.5,6); } C.blinkT-=dt; k=(C.purr>0||C.blinkT>0)?'sitblink':'sit'; }
  else k=C.mode;
  if(k!==C.frame) setFrame(k);
  place();
}
function updRoom(){
  if(C.z>3.25){ var best=null; Object.keys(PLAN).forEach(function(id){ var p=PLAN[id]; if(p.floor===C.floor&&C.x>p.cx-p.half-0.2&&C.x<p.cx+p.half+0.2) best=id; }); C.room=best; }
  else C.room=null;
}

/* ---------- 누르면 다가가서 골골 ---------- */
var down=null;
document.addEventListener('pointerdown',function(e){
  if(!e.target||!e.target.closest||!e.target.closest('#stage')) return;
  ac(); down={x:e.clientX,y:e.clientY,t:performance.now()};
},true);
document.addEventListener('pointerup',function(e){
  if(!down||!M.mesh||!M.mesh.visible||!H.camera) return; var d0=down; down=null;
  if(Math.hypot(e.clientX-d0.x,e.clientY-d0.y)>10||performance.now()-d0.t>600) return;
  var stage=document.getElementById('stage'); if(!stage||e.target.tagName!=='CANVAS') return;
  var r=stage.getBoundingClientRect(), q=new THREE.Raycaster();
  q.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1),H.camera);
  var h=q.intersectObject(M.mesh,false)[0]; if(!h||h.distance>9) return;
  /* 그림의 투명한 가장자리는 빼고, 고양이 몸을 눌렀을 때만 */
  var uv=h.uv; if(uv&&(uv.y<0.08||uv.y>0.86)) return;
  setTimeout(function(){
    if(document.querySelector('.play-panel:not([hidden])')) return;
    var dp=Math.hypot(H.pos.x-C.x,H.pos.z-C.z), ux=(H.pos.x-C.x)/(dp||1), uz=(H.pos.z-C.z)/(dp||1);
    var t={x:C.x+ux*0.85,z:C.z+uz*0.85};
    if(C.room){ t.x=Math.max(PLAN[C.room].cx-PLAN[C.room].half+0.45,Math.min(PLAN[C.room].cx+PLAN[C.room].half-0.45,t.x)); }
    if(dp>1.1&&typeof setPath==='function'){ H.tapWalk=true; setPath([t],Math.atan2(C.x-t.x,C.z-t.z),-0.5); if(H.marker) H.markerT=0; }
    else { H.finalYaw=Math.atan2(C.x-H.pos.x,C.z-H.pos.z); H.finalPitch=-0.5; }
    C.path=[]; C.mode='sit'; C.purr=2.8; C.timer=rnd(8,14); purr();
    var cue=document.getElementById('sceneCue'); if(cue) cue.textContent='헬렌의 고양이 곁에 쪼그려 앉아요…';
    /* 곁에 다가가면 위에서 내려다보며 직접 쓰다듬는 화면이 열린다 */
    if(window.openPetCat) setTimeout(function(){ if(!document.querySelector('.play-panel:not([hidden])')) window.openPetCat(); },dp>1.1?Math.min(2600,700+dp*520):650);
  },0);
},true);

/* ---------- 집에 끼워 넣기 ---------- */
if(typeof buildHouse==='function'){ var _bh=buildHouse; buildHouse=function(){ var r=_bh.apply(this,arguments); M.mesh=null; M.blob=null; try{ build(); }catch(e){} return r; }; }
if(typeof disposeGL==='function'){ var _dg=disposeGL; disposeGL=function(){ if(M.mesh){ try{ M.mesh.geometry.dispose(); M.mesh.material.dispose(); M.blob.geometry.dispose(); M.blob.material.map.dispose(); M.blob.material.dispose(); }catch(e){} } M.mesh=null; M.blob=null; return _dg.apply(this,arguments); }; }
if(typeof updateWindows==='function'){ var _uw=updateWindows; updateWindows=function(dt,t){ var r=_uw.apply(this,arguments); try{ if(H.gl) step(Math.min(dt||0.016,0.05)); }catch(e){} return r; }; }
window.HELEN_CAT=C;
})();

/* 로제타의 집 — 헬렌의 고양이
   하얀 털에 순한 동그란 눈을 한 통통한 고양이를 three.js 프리미티브(둥근 몸통, 머리, 귀,
   다리, 휘어진 꼬리)로 만들어 집 안 바닥 위에 세워 둔다. 고양이는 집 안을 천천히 걷다가
   창가 햇살 아래 앉거나 눕고, 가까이 가면 이쪽을 보며 작게 야옹하고, 누르면 다가가
   골골 소리를 들려준다.
   index.html 본문과 house.js 다음에 불러, 같은 이름의 함수를 감싸 끼운다. */
(function(){
if(typeof THREE==='undefined'||typeof H==='undefined') return;

var SIZE=0.68;                 /* 서 있을 때 귀 끝까지의 높이(미터) */
var HALL={x1:-11.4,x2:11.7,z1:0.75,z2:2.25};

var C={floor:1,x:-4.2,z:1.7,room:null,mode:'sit',path:[],timer:4,dir:1,phase:0,away:0,
  blink:3,blinkT:0,purr:0,meowT:6,near:false,speed:0.5,yaw:Math.PI/2,meowAnim:0};
var M={root:null,blob:null,parts:null};

function rnd(a,b){ return a+Math.random()*(b-a); }
function floorY(){ return FLOOR_Y[C.floor]||0; }
function pfloor(){ try{ return currentFloorNum(); }catch(e){ return 1; } }
function angLerp(a,b,k){ var d=(b-a)%(Math.PI*2); if(d>Math.PI)d-=Math.PI*2; if(d<-Math.PI)d+=Math.PI*2; return a+d*k; }

/* ---------- 자세 ----------
   by/bz/bp/bsy: 몸통 그룹의 높이·앞뒤·기울기·납작함, hy/hz/hp: 머리, fy/fp/fz: 앞다리,
   byy/bp2/bz2/bs: 뒷다리(높이·접힘·앞뒤·벌림), ty/tz/tx/tyw: 꼬리, eye: 눈 뜬 정도,
   bw/bd: 바닥 그림자 크기. 자세 사이는 매 장면 부드럽게 이어진다. */
var POSES={
  stand:{by:0,bz:0,bp:0,bsy:1,hy:0.42,hz:0.235,hp:0.02,fy:0.205,fp:0,fz:0.145,byy:0.215,bp2:0,bz2:-0.155,bs:0,ty:0.30,tz:-0.21,tx:-0.12,tyw:0,eye:1,bw:0.66,bd:0.38},
  sit:{by:-0.08,bz:-0.03,bp:-0.42,bsy:1.02,hy:0.44,hz:0.10,hp:0.12,fy:0.205,fp:0.05,fz:0.12,byy:0.11,bp2:-1.2,bz2:-0.10,bs:0.42,ty:0.16,tz:-0.15,tx:1.12,tyw:2.05,eye:0.92,bw:0.5,bd:0.46},
  lie:{by:-0.115,bz:0,bp:0.05,bsy:0.9,hy:0.33,hz:0.25,hp:0.08,fy:0.095,fp:-1.42,fz:0.15,byy:0.11,bp2:-1.05,bz2:-0.14,bs:0.55,ty:0.15,tz:-0.20,tx:1.0,tyw:1.25,eye:0.85,bw:0.68,bd:0.44},
  sleep:{by:-0.12,bz:0,bp:0.07,bsy:0.88,hy:0.28,hz:0.27,hp:0.5,fy:0.10,fp:-1.15,fz:0.15,byy:0.11,bp2:-1.15,bz2:-0.14,bs:0.5,ty:0.14,tz:-0.20,tx:1.15,tyw:1.9,eye:0.07,bw:0.68,bd:0.44},
  eat:{by:-0.01,bz:0,bp:0.16,bsy:1,hy:0.28,hz:0.315,hp:0.8,fy:0.205,fp:-0.08,fz:0.15,byy:0.215,bp2:0.06,bz2:-0.155,bs:0,ty:0.31,tz:-0.21,tx:-0.3,tyw:0,eye:0.65,bw:0.66,bd:0.4}
};
C.p={}; for(var pk in POSES.stand) C.p[pk]=POSES.stand[pk];

/* ---------- 그리기 ---------- */
function blobTex(){
  var c=document.createElement('canvas'); c.width=128; c.height=64; var g=c.getContext('2d');
  var r=g.createRadialGradient(64,32,2,64,32,62); r.addColorStop(0,'rgba(40,24,12,.55)'); r.addColorStop(0.6,'rgba(40,24,12,.22)'); r.addColorStop(1,'rgba(40,24,12,0)');
  g.save(); g.scale(1,0.5); g.translate(0,32); g.fillStyle=r; g.fillRect(0,-32,128,128); g.restore();
  var t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t;
}
function build(){
  if(!H.scene) return;
  var furC=document.createElement('canvas'); furC.width=furC.height=256; var fg=furC.getContext('2d');
  fg.fillStyle='#fdf8f0'; fg.fillRect(0,0,256,256);
  for(var fi=0;fi<5200;fi++){ var fx=Math.random()*256,fy=Math.random()*256,fl=5+Math.random()*9,fa=1.25+(Math.random()-.5)*.5;
    fg.strokeStyle=Math.random()<.5?'rgba(214,196,168,.5)':'rgba(255,255,252,.75)'; fg.lineWidth=1;
    fg.beginPath(); fg.moveTo(fx,fy); fg.lineTo(fx+Math.cos(fa)*fl,fy+Math.sin(fa)*fl); fg.stroke(); }
  var furTex=new THREE.CanvasTexture(furC); furTex.wrapS=furTex.wrapT=THREE.RepeatWrapping; furTex.repeat.set(3,2); furTex.colorSpace=THREE.SRGBColorSpace;
  var fur=new THREE.MeshStandardMaterial({color:0xffffff,map:furTex,bumpMap:furTex,bumpScale:0.6,roughness:1});
  var cream=new THREE.MeshStandardMaterial({color:0xf7e8d2,roughness:0.95});
  var pink=new THREE.MeshStandardMaterial({color:0xf2a7b8,roughness:0.6});
  var dark=new THREE.MeshStandardMaterial({color:0x2b1d16,roughness:0.25});
  var mouthM=new THREE.MeshStandardMaterial({color:0x8a5a4a,roughness:0.7});
  var blushM=new THREE.MeshStandardMaterial({color:0xf6b8c4,roughness:1,transparent:true,opacity:0.5,depthWrite:false});
  var hiM=new THREE.MeshBasicMaterial({color:0xffffff});
  var sphGeo=new THREE.SphereGeometry(0.5,28,22);
  function sph(mat,sx,sy,sz,x,y,z,parent){
    var m=new THREE.Mesh(sphGeo,mat); m.scale.set(sx,sy,sz); m.position.set(x,y,z);
    m.castShadow=true; (parent||root).add(m); return m;
  }
  function capsule(r,len){
    return THREE.CapsuleGeometry?new THREE.CapsuleGeometry(r,len,6,14)
      :new THREE.CylinderGeometry(r,r,len+2*r,14);
  }
  /* 고양이는 +Z 쪽을 바라본다. 그룹 원점은 발밑 바닥 */
  var root=new THREE.Group(); root.userData.cat=true;
  var bodyG=new THREE.Group(); root.add(bodyG);
  sph(fur,0.37,0.32,0.46,0,0.255,-0.03,bodyG);           /* 낮고 통통한 몸통 */
  sph(cream,0.29,0.24,0.38,0,0.20,0.0,bodyG);            /* 연한 크림 배 */
  sph(fur,0.28,0.27,0.24,0,0.27,0.145,bodyG);            /* 가슴 */
  sph(fur,0.20,0.24,0.28,0.115,0.235,-0.15,bodyG);       /* 뒷다리 위 통통한 엉덩이 */
  sph(fur,0.20,0.24,0.28,-0.115,0.235,-0.15,bodyG);
  /* 복슬복슬한 털 뭉치: 몸 둘레에 작은 털 공을 둘러 실루엣을 부드럽게 */
  for(var ti=0;ti<26;ti++){ var ta=ti/26*Math.PI*2; sph(fur,0.11,0.10,0.11,Math.cos(ta)*0.155,0.255+Math.sin(ta)*0.135,-0.03+((ti%5)-2)*0.075,bodyG); }

  var headG=new THREE.Group(); root.add(headG);
  sph(fur,0.33,0.29,0.30,0,0,0,headG);                   /* 큰 머리 */
  for(var hi2=0;hi2<14;hi2++){ var ha=hi2/14*Math.PI*2; sph(fur,0.10,0.09,0.09,Math.cos(ha)*0.145,Math.sin(ha)*0.125,-0.02,headG); }
  sph(fur,0.17,0.14,0.15,0.095,-0.055,0.06,headG);       /* 볼 */
  sph(fur,0.17,0.14,0.15,-0.095,-0.055,0.06,headG);
  sph(cream,0.13,0.095,0.10,0,-0.06,0.115,headG);        /* 주둥이 */
  var tuft=new THREE.Mesh(new THREE.ConeGeometry(0.03,0.07,12),fur);
  tuft.position.set(0,0.125,0.02); tuft.rotation.x=-0.4; tuft.scale.z=0.6; tuft.castShadow=true; headG.add(tuft);
  var ears=[],eyes=[];
  [1,-1].forEach(function(s){
    var ear=new THREE.Group(); ear.position.set(s*0.088,0.105,-0.015);
    ear.rotation.set(-0.12,0,-s*0.28); headG.add(ear); ears.push(ear);
    var outer=new THREE.Mesh(new THREE.ConeGeometry(0.058,0.14,18),fur);
    outer.position.y=0.05; outer.scale.z=0.62; outer.castShadow=true; ear.add(outer);
    var inner=new THREE.Mesh(new THREE.ConeGeometry(0.034,0.09,14),pink);
    inner.position.set(0,0.038,0.022); inner.scale.z=0.4; ear.add(inner);
    var eye=sph(dark,0.05,0.06,0.034,s*0.074,0.022,0.13,headG);
    eye.castShadow=false; eyes.push(eye);
    var hi=new THREE.Mesh(sphGeo,hiM); hi.scale.set(0.32,0.32,0.32); hi.position.set(-0.2,0.32,0.42); eye.add(hi);
    var bl=sph(blushM,0.045,0.028,0.012,s*0.108,-0.045,0.082,headG);
    bl.rotation.y=s*0.55; bl.castShadow=false;
    var arc=new THREE.Mesh(new THREE.TorusGeometry(0.014,0.0032,8,16,Math.PI),mouthM);
    arc.position.set(s*0.013,-0.062,0.142); arc.rotation.z=Math.PI; headG.add(arc);
    for(var i=0;i<3;i++){                                 /* 수염 */
      var w=new THREE.Mesh(new THREE.CylinderGeometry(0.0016,0.0016,0.11,5),
        new THREE.MeshStandardMaterial({color:0xd8cfc4,roughness:1}));
      w.position.set(s*0.105,-0.045+(i-1)*0.012,0.115);
      w.rotation.set(0,s*0.35,s*(Math.PI/2+(i-1)*0.16)); headG.add(w);
    }
  });
  sph(pink,0.038,0.022,0.02,0,-0.04,0.168,headG);        /* 코 */

  function leg(front,x){
    var g=new THREE.Group(); g.position.x=x; root.add(g);
    if(!front) sph(fur,0.16,0.20,0.22,0,-0.05,-0.015,g); /* 뒷다리 허벅지 */
    var c=new THREE.Mesh(capsule(0.062,0.07),fur);
    c.position.y=-0.10; c.castShadow=true; g.add(c);
    sph(fur,0.10,0.06,0.13,0,-0.175,0.022,g);            /* 통통한 발 */
    return g;
  }
  var legFL=leg(true,0.095),legFR=leg(true,-0.095),legBL=leg(false,0.11),legBR=leg(false,-0.11);

  var tailG=new THREE.Group(); root.add(tailG);
  var curve=new THREE.CatmullRomCurve3([
    new THREE.Vector3(0,0,0),new THREE.Vector3(0,0.02,-0.13),new THREE.Vector3(0.01,0.10,-0.21),
    new THREE.Vector3(0.03,0.22,-0.235),new THREE.Vector3(0.05,0.31,-0.20)]);
  var tail=new THREE.Mesh(new THREE.TubeGeometry(curve,24,0.058,12),fur);
  tail.castShadow=true; tailG.add(tail);
  sph(fur,0.09,0.09,0.09,0,0,0,tailG);
  sph(fur,0.085,0.085,0.085,0.05,0.31,-0.20,tailG);      /* 꼬리 끝 */

  H.scene.add(root); M.root=root;
  M.parts={bodyG:bodyG,headG:headG,ears:ears,eyes:eyes,legFL:legFL,legFR:legFR,legBL:legBL,legBR:legBR,tailG:tailG};
  M.blob=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:blobTex(),transparent:true,depthWrite:false,fog:false,toneMapped:false}));
  M.blob.rotation.x=-Math.PI/2; M.blob.renderOrder=1; H.scene.add(M.blob);
  C.spawn=true;
}
/* 자세를 이어 붙이고, 걷기·꼬리·눈 깜빡임 같은 작은 움직임을 얹어 제자리에 놓는다 */
function animate(dt){
  if(!M.root||!H.camera) return;
  var t=performance.now()/1000, P=M.parts;
  var name=C.eat?(C.eat.s==='go'?'stand':C.eat.s==='eat'?'eat':'sit')
    :(C.mode==='walk'?'stand':C.mode);
  var walking=(C.mode==='walk'&&!C.eat)||(C.eat&&C.eat.s==='go');
  var target=POSES[name], k=1-Math.exp(-dt*6), moving=0;
  for(var key in target){ var d=target[key]-C.p[key]; C.p[key]+=d*k; moving+=Math.abs(d); }
  var p=C.p, ph=C.phase*Math.PI, amp=walking?Math.min(1,(C.eat?0.85:C.speed)/0.55):0;
  var breath=(name==='sleep'?0.02:0.012)*Math.sin(t*(name==='sleep'?1.4:2.1));
  /* 몸통: 걸을 때 통통 튀고 좌우로 살짝 흔들린다 */
  P.bodyG.position.set(0,p.by+(walking?Math.abs(Math.sin(ph))*0.014:0),p.bz);
  P.bodyG.rotation.set(p.bp+(walking?Math.sin(ph*2)*0.025:0),0,walking?Math.sin(ph)*0.045:0);
  P.bodyG.scale.set(1+breath*0.5,p.bsy*(1+breath),1);
  /* 머리: 끄덕임, 밥 먹을 때 숙여 끄덕이기, 앉았을 때 나를 바라보기 */
  var nod=walking?Math.sin(ph*2)*0.04:0;
  if(C.eat&&C.eat.s==='eat') nod+=Math.abs(Math.sin(C.eat.t*6))*0.13;
  if(C.meowAnim>0) nod-=Math.sin(Math.min(1,C.meowAnim/0.55)*Math.PI)*0.22;
  if(C.purr>0) nod+=Math.sin(t*9)*0.012;
  P.headG.position.set(0,p.hy+(walking?Math.abs(Math.cos(ph))*0.008:0),p.hz);
  var lookY=0, dp=Math.hypot(H.pos.x-C.x,H.pos.z-C.z);
  if(!walking&&name!=='sleep'&&name!=='eat'&&pfloor()===C.floor&&dp<3){
    var rel=Math.atan2(H.pos.x-C.x,H.pos.z-C.z)-C.yaw;
    rel=(rel%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI;
    lookY=Math.max(-0.6,Math.min(0.6,rel));
  } else if(name==='sit') lookY=Math.sin(t*0.35)*0.18;
  P.headG.rotation.set(p.hp+nod,lookY,walking?Math.sin(ph)*0.03:0);
  /* 다리: 대각선 쌍으로 교차하며 흔들린다 */
  var sw=Math.sin(ph)*0.55*amp;
  P.legFL.position.set(0.095,p.fy,p.fz); P.legFL.rotation.set(p.fp+sw,0,0);
  P.legFR.position.set(-0.095,p.fy,p.fz); P.legFR.rotation.set(p.fp-sw,0,0);
  P.legBL.position.set(0.11,p.byy,p.bz2); P.legBL.rotation.set(p.bp2-sw,0,p.bs);
  P.legBR.position.set(-0.11,p.byy,p.bz2); P.legBR.rotation.set(p.bp2+sw,0,-p.bs);
  /* 꼬리 살랑살랑 */
  P.tailG.position.set(0,p.ty,p.tz);
  P.tailG.rotation.set(p.tx+(walking?Math.sin(t*3.1)*0.06:Math.sin(t*1.6)*0.04),
    p.tyw+Math.sin(t*1.7)*0.08,Math.sin(t*(walking?2.6:1.9))*(walking?0.17:0.11));
  /* 눈: 깜빡임, 골골댈 때 가늘게, 잘 때 감기 */
  var eye=p.eye*(C.blinkT>0?0.08:1)*(C.purr>0?0.4:1);
  P.eyes.forEach(function(e){ e.scale.y=0.06*Math.max(0.05,eye); });
  /* 방향: 걸을 땐 가는 쪽, 앉았을 땐 가까이 있는 나를 천천히 바라본다 */
  var want=null,rate=6;
  if(walking) want=Math.atan2(C.hx,C.hz);
  else if(C.eat&&C.eat.s==='eat') want=Math.atan2(C.eat.bx-C.x,C.eat.bz-C.z);
  else if(pfloor()===C.floor&&dp<3&&H.zone!=='garden'){ want=Math.atan2(H.pos.x-C.x,H.pos.z-C.z); rate=1.4; }
  if(want!==null) C.yaw=angLerp(C.yaw,want,1-Math.exp(-dt*rate));
  var y=floorY()+0.004;
  M.root.position.set(C.x,y,C.z);
  M.root.rotation.y=C.yaw;
  M.blob.position.set(C.x,y,C.z);
  M.blob.scale.set(p.bw,p.bd,1); M.blob.rotation.z=C.yaw-Math.PI/2;
  var vis=C.floor===pfloor()||H.floor==='stair'||!!C.eat;
  M.root.visible=M.blob.visible=vis;
  if(vis&&(walking||moving>0.02)) H.shadowDirty=1;   /* 움직일 때만 그림자를 다시 그린다 */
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
  C.meowAnim=0.55;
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
  if(!M.root){ onEat(); setTimeout(onDone,3500); return; }
  var d=Math.hypot(C.x-bowl.x,C.z-bowl.z); if(!C.eat||d>4){ C.x=from.x; C.z=from.z; } C.floor=1; C.room=null; C.path=[];
  var ux=C.x-bowl.x,uz=C.z-bowl.z,l=Math.hypot(ux,uz)||1; C.eat={s:'go',x:bowl.x+ux/l*0.42,z:bowl.z+uz/l*0.42,bx:bowl.x,bz:bowl.z,t:0,on:onEat,off:onDone};
};
function eatStep(dt){
  var E=C.eat; E.t+=dt;
  if(H.zone!=='garden'&&E.s==='rest'||E.s==='rest'&&E.t>40){ C.eat=null; C.x=-4.2; C.z=1.7; C.mode='sit'; C.timer=4; return; }
  if(E.s==='go'){ var dx=E.x-C.x,dz=E.z-C.z,d=Math.hypot(dx,dz); if(d<0.05||E.t>25){ E.s='eat'; E.t=0; E.on(); } else { var st=Math.min(d,0.85*dt); C.x+=dx/d*st; C.z+=dz/d*st; C.hx=dx/d; C.hz=dz/d; C.phase+=st/0.11; } }
  else if(E.s==='eat'){ C.hx=E.bx-C.x; C.hz=E.bz-C.z; if(E.t>5){ E.s='rest'; E.t=0; C.purr=2.8; purr(); E.off(); } }
  else { C.purr=Math.max(0,C.purr-dt); }
  animate(dt);
}
function step(dt){
  if(!M.root||!H.pos) return;
  if(C.eat){ eatStep(dt); return; }
  if(C.spawn){ C.spawn=false; spawnNear(); C.lastZone=H.zone; }
  if(H.zone!==C.lastZone){ C.lastZone=H.zone; C.comeT=PLAN[H.zone]&&C.room!==H.zone?2.2:0; }
  if(C.comeT>0){ C.comeT-=dt; if(C.comeT<=0&&PLAN[H.zone]&&C.room!==H.zone) follow(H.zone); }
  var pf=pfloor(), dp=Math.hypot(H.pos.x-C.x,H.pos.z-C.z), same=pf===C.floor;
  if(!same&&H.floor!=='stair'){ C.away+=dt; if(C.away>2.5){ C.away=0; teleport(); } } else C.away=0;
  C.meowT-=dt; C.purr=Math.max(0,C.purr-dt); C.meowAnim=Math.max(0,C.meowAnim-dt);
  C.blink-=dt; if(C.blink<0){ C.blinkT=0.16; C.blink=rnd(2.5,6); } C.blinkT-=dt;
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
  animate(dt);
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
  if(!down||!M.root||!M.root.visible||!H.camera) return; var d0=down; down=null;
  if(Math.hypot(e.clientX-d0.x,e.clientY-d0.y)>10||performance.now()-d0.t>600) return;
  var stage=document.getElementById('stage'); if(!stage||e.target.tagName!=='CANVAS') return;
  var r=stage.getBoundingClientRect(), q=new THREE.Raycaster();
  q.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1),H.camera);
  var h=q.intersectObject(M.root,true)[0]; if(!h||h.distance>9) return;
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
if(typeof buildHouse==='function'){ var _bh=buildHouse; buildHouse=function(){ var r=_bh.apply(this,arguments); M.root=null; M.blob=null; M.parts=null; try{ build(); }catch(e){} return r; }; }
if(typeof disposeGL==='function'){ var _dg=disposeGL; disposeGL=function(){
  [M.root,M.blob].forEach(function(o){ if(!o) return; var seen={};
    o.traverse(function(n){ if(n.geometry&&!seen[n.geometry.uuid]){ seen[n.geometry.uuid]=1; n.geometry.dispose(); }
      if(n.material&&!seen[n.material.uuid]){ seen[n.material.uuid]=1; if(n.material.map)n.material.map.dispose(); n.material.dispose(); } });
  });
  M.root=null; M.blob=null; M.parts=null; return _dg.apply(this,arguments); }; }
if(typeof updateWindows==='function'){ var _uw=updateWindows; updateWindows=function(dt,t){ var r=_uw.apply(this,arguments); try{ if(H.gl) step(Math.min(dt||0.016,0.05)); }catch(e){} return r; }; }
window.HELEN_CAT=C;
})();

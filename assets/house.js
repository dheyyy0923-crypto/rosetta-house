/* 로제타의 집 — 집 안의 빛, 재질, 커튼, 걷기, 방 꾸미기.
   index.html 본문 스크립트 다음에 불러와, 같은 이름의 함수를 이 판으로 바꿔 끼운다. */
(function(){
if(typeof THREE==='undefined') return;
var SMALL=Math.min(window.innerWidth,window.innerHeight)<620;

/* ---------- 시간대별 빛 ---------- */
var LIGHT={
 '새벽':{ex:0.98,hemi:1.25,sky:0xb9c6e8,gnd:0x8a7466,amb:0.42,sun:2.2,sunC:0xffc4a0,fill:3.0,pend:5.2,follow:2.2,glow:0.8,env:0.34,out:0.95,sat:1.05,bg:0x2a3346},
 '아침':{ex:0.98,hemi:1.55,sky:0xfff3dc,gnd:0xb99a80,amb:0.36,sun:14,sunC:0xffdca0,fill:4.2,pend:1.4,follow:0.5,glow:0.26,env:0.42,out:1.25,sat:1.08,bg:0xcfe6ee},
 '낮':{ex:1.0,hemi:1.85,sky:0xffffff,gnd:0xc4ab90,amb:0.42,sun:15,sunC:0xfff0cc,fill:4.8,pend:0.6,follow:0.3,glow:0.12,env:0.46,out:1.45,sat:1.08,bg:0xd8edf6},
 '저녁':{ex:1.00,hemi:1.25,sky:0xffc9a0,gnd:0x8a6a58,amb:0.44,sun:5.6,sunC:0xff9a5a,fill:4.0,pend:5.6,follow:2.2,glow:0.8,env:0.36,out:1.05,sat:1.08,bg:0x4a3a48},
 '밤':{ex:1.02,hemi:0.80,sky:0x9db0dc,gnd:0x6e5848,amb:0.40,sun:1.5,sunC:0xaec4ff,fill:1.4,pend:7.4,follow:3.0,glow:1.0,env:0.26,out:0.8,sat:1.05,bg:0x101c2a}};
var CLOUD={'맑음':1,'흐림':0.55,'비':0.35,'눈':0.6};

/* ---------- 내 방 꾸미기 (이 기기에만 저장) ---------- */
var DECO_KEY='rosetta-house:deco:v1', ITEM_KEY='rosetta-house:placed:v1';
var ROOM_BASE={
 sense:{wall:'#f0cbb4',cloth:'#c76f5a',pat:'bloom'},emotion:{wall:'#d8c9e4',cloth:'#84669c',pat:'bloom'},
 understand:{wall:'#c2d8bd',cloth:'#39805a',pat:'stripe'},idea:{wall:'#bfd4e3',cloth:'#4678a0',pat:'house'},
 awareness:{wall:'#eed6a0',cloth:'#b27b30',pat:'stripe'},hall:{wall:'#f0dfb8',cloth:'#7a3f45',pat:'stripe'}};
var WALLS=[['','방 기본색'],['#f3ead6','크림'],['#f3c7a8','살구'],['#e9b9b9','장미'],['#d6c6e8','라벤더'],['#b9d5ea','하늘'],['#c6dcae','새싹'],['#3f6e57','깊은 숲']];
var CLOTHS=[['','방 기본색'],['#c76f5a','산호'],['#d9a441','꿀'],['#4d8a63','잎'],['#4678a0','바다'],['#84669c','포도'],['#e6d8bd','아마'],['#6a4a3a','호두']];
var PATS=[['','기본'],['plain','민무늬'],['stripe','줄무늬'],['bloom','들꽃'],['house','작은 집']];
var LAMPS=[['warm','전구빛',0xffcf94],['candle','촛불',0xffa860],['clear','맑은 빛',0xfff2de]];
var DECO=(function(){ try{ var d=JSON.parse(localStorage.getItem(DECO_KEY)||'{}'); return d&&typeof d==='object'?d:{}; }catch(e){ return {}; } })();
if(!DECO.rooms) DECO.rooms={}; if(!DECO.lamp) DECO.lamp='warm'; if(DECO.paint==null) DECO.paint=0; if(DECO.step==null) DECO.step=true;
function saveDeco(){ try{ localStorage.setItem(DECO_KEY,JSON.stringify(DECO)); }catch(e){} }
function deco(id){ var b=ROOM_BASE[id]||ROOM_BASE.hall,d=DECO.rooms[id]||{}; return {wall:d.wall||b.wall,cloth:d.cloth||b.cloth,pat:d.pat||b.pat}; }
/* 놓아 둔 아이템도 이 기기에 남긴다 */
(function(){ try{ var s=JSON.parse(localStorage.getItem(ITEM_KEY)||'null'); if(!s) return;
  Object.keys(placedByRoom).forEach(function(z){ if(!Array.isArray(s[z])) return;
    var all=boxItems(z); s[z].slice(0,40).forEach(function(p){ var it=null; all.forEach(function(o){ if(o.n===p.n) it=o; });
      if(!it||typeof p.x!=='number'||typeof p.z!=='number') return;
      placedByRoom[z].push({n:it.n,i:it.i,g:it.g,t:it.t,meaning:String(p.meaning||'').slice(0,80),x:p.x,y:p.y,z:p.z,ry:p.ry||0,wall:!!p.wall}); }); });
}catch(e){} })();
function saveItems(){ try{ var o={}; Object.keys(placedByRoom).forEach(function(z){ o[z]=placedByRoom[z].map(function(p){ return {n:p.n,meaning:p.meaning,x:p.x,y:p.y,z:p.z,ry:p.ry,wall:p.wall}; }); }); localStorage.setItem(ITEM_KEY,JSON.stringify(o)); }catch(e){} }
var _rpl=rebuildPlacedLabels; rebuildPlacedLabels=function(){ _rpl(); saveItems(); };
var _rpi=rebuildPlacedItems; rebuildPlacedItems=function(){ _rpi(); if(H.placedGroup) shadowFlags(H.placedGroup); H.shadowDirty=2; };

/* ---------- 재질: 벽지, 마루, 러그 ---------- */
function rgb(h){ var n=parseInt(h.slice(1),16); return [(n>>16)&255,(n>>8)&255,n&255]; }
function tone(h,f,a){ var c=rgb(h).map(function(v){ return Math.round(f>1?v+(255-v)*(f-1):v*f); }); return a==null?'rgb('+c+')':'rgba('+c+','+a+')'; }
function lum(h){ var c=rgb(h); return (c[0]*0.3+c[1]*0.59+c[2]*0.11)/255; }
function rnd(seed){ var s=seed||1; return function(){ s=(s*16807)%2147483647; return (s&0xffffff)/0xffffff; }; }
function finish(t){ t.anisotropy=8; return t; }
function paperTex(d){
  var key='paper'+d.wall+d.pat; if(H.texCache[key]) return H.texCache[key];
  var W=SMALL?640:1024, HH=Math.round(W*1.375), R=rnd(77), k=W/1024;
  var t=canvasTex(W,HH,function(g){
    var base=d.wall, dark=lum(base)<0.5, top=HH*0.742, i,x,y;
    g.fillStyle=base; g.fillRect(0,0,W,HH);
    if(d.pat==='stripe'){ for(x=0;x<8;x++){ g.fillStyle=tone(base,dark?1.10:1.32,0.55); g.fillRect(x*W/8,0,W/16,top); g.fillStyle=tone(base,0.86,0.38); g.fillRect(x*W/8+W/16+4*k,0,1.6*k,top); g.fillRect(x*W/8-6*k,0,1.6*k,top); } }
    if(d.pat==='bloom'||d.pat==='house'){
      var n=6,s=W/n, rows=Math.floor(top/s);
      for(y=0;y<=rows;y++) for(x=0;x<=n;x++){
        var cx=x*s+(y%2?s/2:0), cy=(y+0.5)*top/(rows+0.0), c1=tone(base,dark?1.38:0.80,0.72), c2=tone(base,dark?1.6:1.6,0.8);
        g.save(); g.translate(cx,cy); g.scale(k*1.05,k*1.05);
        g.strokeStyle=c1; g.fillStyle=c1; g.lineWidth=2.4; g.lineCap='round'; g.lineJoin='round';
        if(d.pat==='bloom'){
          g.rotate((x+y)%2?0.14:-0.14);
          g.beginPath(); g.moveTo(0,36); g.quadraticCurveTo(5,10,0,-12); g.moveTo(1,16); g.quadraticCurveTo(16,12,20,0); g.moveTo(1,24); g.quadraticCurveTo(-14,20,-19,8); g.stroke();
          [[20,0,0.7],[-19,8,-0.7]].forEach(function(o){ g.save(); g.translate(o[0],o[1]); g.rotate(o[2]); g.beginPath(); g.ellipse(0,-7,4.4,9,0,0,7); g.fill(); g.restore(); });
          for(i=0;i<5;i++){ g.save(); g.translate(0,-22); g.rotate(i*1.2566); g.fillStyle=c2; g.beginPath(); g.ellipse(0,-8.5,5.2,8.5,0,0,7); g.fill(); g.restore(); }
          g.fillStyle=c1; g.beginPath(); g.arc(0,-22,3.6,0,7); g.fill();
        }else if((x+y)%2===0){
          g.beginPath(); g.moveTo(-19,-3); g.lineTo(0,-20); g.lineTo(19,-3); g.moveTo(-14,-6); g.lineTo(-14,19); g.lineTo(14,19); g.lineTo(14,-6); g.moveTo(-5,19); g.lineTo(-5,8); g.arc(0,8,5,Math.PI,0); g.lineTo(5,19); g.stroke();
        }else{ g.beginPath(); g.moveTo(0,-9); g.lineTo(0,9); g.moveTo(-9,0); g.lineTo(9,0); g.moveTo(-5,-5); g.lineTo(5,5); g.moveTo(5,-5); g.lineTo(-5,5); g.stroke(); }
        g.restore();
      }
    }
    /* 종이 결과 부드러운 얼룩 */
    for(i=0;i<2600;i++){ g.fillStyle=R()<0.5?'rgba(255,255,255,.055)':'rgba(70,45,20,.045)'; g.fillRect(R()*W,R()*top,(1+R()*2)*k*1.6,(3+R()*9)*k); }
    var sh=g.createLinearGradient(0,0,0,top); sh.addColorStop(0,'rgba(60,35,20,.20)'); sh.addColorStop(0.10,'rgba(60,35,20,.03)'); sh.addColorStop(0.86,'rgba(60,35,20,0)'); sh.addColorStop(1,'rgba(60,35,20,.10)');
    g.fillStyle=sh; g.fillRect(0,0,W,top);
    /* 천장 몰딩 */
    [['#fbf4e4',0,20],['#dccfb4',20,5],['#f6eddb',25,13],['#c7b795',38,3]].forEach(function(o){ g.fillStyle=o[0]; g.fillRect(0,o[1]*k,W,o[2]*k); });
    /* 아래 징두리 판 */
    var wc='#f1e7d3'; g.fillStyle=wc; g.fillRect(0,top,W,HH-top);
    [['#fffaf0',0,9],['#e9dcc2',9,11],['#b9a682',20,3]].forEach(function(o){ g.fillStyle=o[0]; g.fillRect(0,top+o[1]*k,W,o[2]*k); });
    var np=4,pw=W/np,ph=HH-top, pt=top+48*k, pb=HH-78*k;
    for(i=0;i<np;i++){ var px=i*pw+26*k, w2=pw-52*k;
      g.fillStyle='rgba(120,92,54,.42)'; g.fillRect(px,pt,w2,5*k); g.fillRect(px,pt,5*k,pb-pt);
      g.fillStyle='rgba(255,255,255,.95)'; g.fillRect(px,pb-5*k,w2,5*k); g.fillRect(px+w2-5*k,pt,5*k,pb-pt);
      g.fillStyle='#f7efdf'; g.fillRect(px+5*k,pt+5*k,w2-10*k,pb-pt-10*k);
      g.fillStyle='rgba(255,255,255,.9)'; g.fillRect(px+20*k,pt+20*k,w2-40*k,3.4*k); g.fillRect(px+20*k,pt+20*k,3.4*k,pb-pt-40*k);
      g.fillStyle='rgba(120,92,54,.34)'; g.fillRect(px+20*k,pb-23*k,w2-40*k,3.4*k); g.fillRect(px+w2-23*k,pt+20*k,3.4*k,pb-pt-40*k); }
    g.fillStyle='#e6d8bc'; g.fillRect(0,HH-46*k,W,46*k); g.fillStyle='#fff9ec'; g.fillRect(0,HH-46*k,W,5*k); g.fillStyle='rgba(80,55,28,.34)'; g.fillRect(0,HH-7*k,W,7*k); g.fillStyle='rgba(110,82,46,.25)'; g.fillRect(0,HH-51*k,W,5*k);
  },1,1);
  t.userData.wall=true; return H.texCache[key]=finish(t);
}
wallTex=function(base){ var d=deco('hall'); if(base==='#c3d2bd'&&!(DECO.rooms.hall&&DECO.rooms.hall.wall)) d.wall='#cfdcc6'; var t=paperTex(d); return t; };
woodTex=function(){
  if(H.texCache.wood) return H.texCache.wood;
  var W=1024,R=rnd(9);
  var t=canvasTex(W,W,function(g){
    var rows=8,rh=W/rows,cols=['#b98955','#c39561','#ae7e4b','#c8996a','#b5844f','#bd8d5c'];
    for(var r=0;r<rows;r++){ var x=-R()*400; while(x<W){ var L=360+R()*330, c=cols[Math.floor(R()*cols.length)];
        [0,W].forEach(function(o){ var X=x+(o&&x<0?o:0); if(o&&x>=0) return; g.save(); g.beginPath(); g.rect(X,r*rh,L,rh); g.clip(); g.fillStyle=c; g.fillRect(X,r*rh,L,rh);
          var q=rnd(Math.floor(r*977+L*13)+3); for(var i=0;i<34;i++){ var y=r*rh+q()*rh,a=0.05+q()*0.13; g.strokeStyle=q()<0.7?'rgba(92,54,22,'+a+')':'rgba(255,225,176,'+a+')'; g.lineWidth=0.8+q()*2.2; g.beginPath(); g.moveTo(X,y); g.bezierCurveTo(X+L*0.3,y+(q()-0.5)*16,X+L*0.7,y+(q()-0.5)*16,X+L,y+(q()-0.5)*8); g.stroke(); }
          if(q()<0.4){ var kx=X+L*(0.2+q()*0.6),ky=r*rh+rh*(0.3+q()*0.4); for(var m=5;m>0;m--){ g.strokeStyle='rgba(86,48,20,.22)'; g.lineWidth=1.6; g.beginPath(); g.ellipse(kx,ky,m*8,m*3.4,0,0,7); g.stroke(); } }
          g.fillStyle='rgba(58,32,12,.62)'; g.fillRect(X+L-2.5,r*rh,2.5,rh); g.fillStyle='rgba(255,232,196,.28)'; g.fillRect(X,r*rh,1.6,rh); g.restore(); });
        x+=L; }
      g.fillStyle='rgba(58,32,12,.66)'; g.fillRect(0,(r+1)*rh-2.6,W,2.6); g.fillStyle='rgba(255,232,196,.30)'; g.fillRect(0,r*rh,W,1.6); }
  },1,1);
  t.userData.floor=true; return H.texCache.wood=finish(t);
};
rugTex=function(color){
  var key='rug2'+color; if(H.texCache[key]) return H.texCache[key];
  return H.texCache[key]=finish(canvasTex(768,768,function(g){
    var W=768,c=color,R=rnd(31),i,cream='#f3e4c4'; g.fillStyle=c; g.fillRect(0,0,W,W);
    g.fillStyle=tone(c,0.80); g.fillRect(18,18,W-36,W-36); g.fillStyle=cream; g.fillRect(34,34,W-68,W-68); g.fillStyle=tone(c,0.92); g.fillRect(44,44,W-88,W-88);
    for(i=0;i<22;i++){ var p=62+i*(W-124)/21; [[p,73],[p,W-73],[73,p],[W-73,p]].forEach(function(o,q){ g.save(); g.translate(o[0],o[1]); g.rotate(Math.PI/4); g.fillStyle=(i+q)%2?tone(cream,0.94,0.8):tone(c,1.45,0.85); g.fillRect(-7,-7,14,14); g.restore(); }); }
    g.fillStyle=cream; g.fillRect(100,100,W-200,W-200); g.fillStyle=tone(c,1.07); g.fillRect(107,107,W-214,W-214);
    g.save(); g.translate(W/2,W/2); g.strokeStyle=tone(cream,1,0.5); g.fillStyle=tone(c,1.24,0.6); g.lineWidth=4;
    g.beginPath(); g.ellipse(0,0,206,206,0,0,7); g.fill(); g.stroke(); g.fillStyle=tone(c,0.94,0.9); g.beginPath(); g.arc(0,0,150,0,7); g.fill();
    for(i=0;i<12;i++){ g.save(); g.rotate(i*Math.PI/6); g.fillStyle=i%2?tone(cream,0.96,0.75):tone(c,1.5,0.75); g.beginPath(); g.moveTo(0,-58); g.quadraticCurveTo(24,-96,0,-136); g.quadraticCurveTo(-24,-96,0,-58); g.fill(); g.restore(); }
    g.fillStyle=tone(cream,0.98,0.85); g.beginPath(); g.arc(0,0,40,0,7); g.fill(); g.fillStyle=tone(c,1.1); g.beginPath(); g.arc(0,0,24,0,7); g.fill(); g.restore();
    [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(function(o){ g.save(); g.translate(W/2+o[0]*218,W/2+o[1]*218); g.fillStyle=tone(cream,0.96,0.55); for(i=0;i<6;i++){ g.rotate(Math.PI/3); g.beginPath(); g.ellipse(0,-17,7,15,0,0,7); g.fill(); } g.restore(); });
    for(i=0;i<W;i+=3){ g.fillStyle=i%2?'rgba(255,255,255,.045)':'rgba(40,20,10,.075)'; g.fillRect(0,i,W,1.4); }
    for(i=0;i<9000;i++){ g.fillStyle=R()<0.5?'rgba(255,245,225,.09)':'rgba(40,20,10,.10)'; g.fillRect(R()*W,R()*W,2,4); }
  },1,1));
};
function clothTex(color){
  var key='cloth'+color; if(H.texCache[key]) return H.texCache[key];
  return H.texCache[key]=finish(canvasTex(512,512,function(g){ var i,R=rnd(5); g.fillStyle=color; g.fillRect(0,0,512,512);
    for(i=0;i<512;i+=2){ g.fillStyle=i%4?'rgba(255,255,255,.05)':'rgba(30,15,8,.06)'; g.fillRect(i,0,1,512); g.fillRect(0,i,512,1); }
    for(var y=0;y<5;y++) for(var x=0;x<8;x++){ g.save(); g.translate(x*64+(y%2?32:0)+8,y*92+44); g.fillStyle=tone(color,1.38,0.55); for(i=0;i<4;i++){ g.rotate(Math.PI/2); g.beginPath(); g.ellipse(0,-7,3.2,7,0,0,7); g.fill(); } g.restore(); }
    g.fillStyle=tone(color,0.72); g.fillRect(0,468,512,44); g.fillStyle='#f1d79b'; g.fillRect(0,466,512,5); g.fillRect(0,498,512,3); },1,1));
}
panelMoldingBack=function(){};
function worldUV(m){
  var geo=m.geometry.clone(),p=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv,v=new THREE.Vector3(),nn=new THREE.Vector3(),fl=m.material.map.userData.floor;
  m.updateMatrixWorld(true); var nm=new THREE.Matrix3().getNormalMatrix(m.matrixWorld);
  for(var i=0;i<p.count;i++){ v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld); nn.fromBufferAttribute(n,i).applyMatrix3(nm);
    if(fl) uv.setXY(i,v.x/3.4,v.z/3.4); else uv.setXY(i,(Math.abs(nn.x)>0.5?v.z:v.x)/3.2,v.y/4.4); }
  m.geometry=geo;
}
function shadowFlags(root){ root.traverse(function(o){ if(!o.isMesh) return; var m=o.material; if(m.isMeshBasicMaterial||m.transparent) return; o.castShadow=true; o.receiveShadow=true; }); }

/* 모서리를 둥글려 빛이 맺히게 — 천 가구는 더 푹신하게 */
function roundBox(w,h,d,r,s){
  var g=new THREE.BoxGeometry(1,1,1,s*2+1,s*2+1,s*2+1),p=g.attributes.position,n=g.attributes.normal,v=new THREE.Vector3(),c=new THREE.Vector3(),hw=w/2-r,hh=h/2-r,hd=d/2-r,N=s*2+1;
  function m(t,H2){ var k=Math.round((t+0.5)*N); if(k<=s) return [-H2,-1+k/s]; return [H2,(k-s-1)/s]; }
  for(var i=0;i<p.count;i++){ var a=m(p.getX(i),hw),b=m(p.getY(i),hh),e=m(p.getZ(i),hd); c.set(a[0],b[0],e[0]); v.set(a[1],b[1],e[1]);
    /* 정육면체 면 위 점을 구로 눌러 둥근 모서리를 만든다 */
    v.normalize(); if(!isFinite(v.x)) v.set(0,1,0); n.setXYZ(i,v.x,v.y,v.z); p.setXYZ(i,c.x+v.x*r,c.y+v.y*r,c.z+v.z*r); }
  return g;
}
var _box=box; box=function(w,h,d,x,y,z,material,parent){
  var mn=Math.min(w,h,d),mx=Math.max(w,h,d); if(mn<0.05||mx>3.4||(material.map&&material.map.userData.wall)) return _box(w,h,d,x,y,z,material,parent);
  var soft=material.roughness>=0.9&&!material.map,r=soft?Math.min(mn*0.44,0.13):Math.min(mn*0.24,0.022),s=soft?4:2;
  var m=new THREE.Mesh(cachedGeo('rb'+w.toFixed(3)+','+h.toFixed(3)+','+d.toFixed(3)+','+r.toFixed(3),function(){return roundBox(w,h,d,r,s);}),material); m.position.set(x,y,z); (parent||H.scene).add(m); return m;
};
var WOODS={0x4a3420:0x7a5636,0x4f3520:0x86603a,0x5f4023:0x966a40,0x3a2817:0x66492e,0x5a3d22:0x8a6239,0x6b4a2c:0xa1734a,0x7a5230:0xae7f50,0x27573e:0x3f7d5c,0x2e6b4a:0x4c9470};
var _mat=mat; mat=function(c,r){ return _mat(WOODS[c]||c,r); };
function runnerTex(color){
  var key='runner'+color; if(H.texCache[key]) return H.texCache[key];
  return H.texCache[key]=finish(canvasTex(512,512,function(g){ var i,cr='#efdcb4',R=rnd(12); g.fillStyle=color; g.fillRect(0,0,512,512);
    [0,1].forEach(function(s){ g.save(); if(s){ g.translate(0,512); g.scale(1,-1); } g.fillStyle=tone(color,0.74); g.fillRect(0,10,512,14); g.fillStyle=cr; g.fillRect(0,30,512,6); g.fillRect(0,78,512,3); g.fillStyle=tone(cr,0.95,0.75); for(i=0;i<8;i++){ g.save(); g.translate(32+i*64,57); g.rotate(Math.PI/4); g.fillRect(-7,-7,14,14); g.restore(); } g.restore(); });
    g.save(); g.translate(256,256); g.strokeStyle=tone(cr,1,0.55); g.lineWidth=3; g.beginPath(); g.moveTo(-190,0); g.lineTo(0,-112); g.lineTo(190,0); g.lineTo(0,112); g.closePath(); g.stroke(); for(i=0;i<8;i++){ g.save(); g.rotate(i*Math.PI/4); g.fillStyle=i%2?tone(cr,0.97,0.7):tone(color,1.4,0.8); g.beginPath(); g.moveTo(0,-14); g.quadraticCurveTo(17,-42,0,-70); g.quadraticCurveTo(-17,-42,0,-14); g.fill(); g.restore(); } g.restore();
    [[0,256],[512,256]].forEach(function(o){ g.fillStyle=tone(cr,0.95,0.6); for(i=0;i<6;i++){ g.save(); g.translate(o[0],o[1]); g.rotate(i*Math.PI/3); g.beginPath(); g.ellipse(0,-14,6,12,0,0,7); g.fill(); g.restore(); } });
    for(i=0;i<512;i+=3){ g.fillStyle=i%2?'rgba(255,255,255,.05)':'rgba(40,20,10,.07)'; g.fillRect(i,0,1.3,512); } for(i=0;i<5000;i++){ g.fillStyle=R()<0.5?'rgba(255,245,225,.08)':'rgba(40,20,10,.09)'; g.fillRect(R()*512,R()*512,4,2); } },12,1));
}
/* ---------- 식물: 잎 하나하나 ---------- */
plant=function(x,z,fy,s){
  var g=new THREE.Group(); g.position.set(x,fy,z); g.rotation.y=x*3.1+z; H.scene.add(g);
  cyl(0.24*s,0.17*s,0.36*s,0,0.18*s,0,mat(0xc77f5c,0.75),g); cyl(0.26*s,0.26*s,0.07*s,0,0.37*s,0,mat(0xd18d69,0.75),g); cyl(0.215*s,0.215*s,0.02*s,0,0.405*s,0,mat(0x4a3526,1),g);
  var geo=cachedGeo('leaf',function(){ var L=new THREE.PlaneGeometry(0.24,0.62,4,8),p=L.attributes.position; for(var i=0;i<p.count;i++){ var u=Math.max(0,(p.getY(i)+0.31)/0.62),w=Math.sin(Math.pow(u,0.75)*Math.PI)*1.0; var X=p.getX(i)*w; p.setXYZ(i,X,u*0.62,-u*u*0.24+Math.abs(X)*0.35); } L.computeVertexNormals(); return L; });
  var cols=[0x3f8f5c,0x57a368,0x2f7a4e,0x74b56f];
  for(var i=0;i<17;i++){ var ring=i<6?0:i<12?1:2, m=new THREE.Mesh(geo,leafMat(cols[i%4])); m.rotation.order='YXZ'; m.rotation.y=i*2.4; m.rotation.x=[1.02,0.62,0.2][ring]*(0.85+((i*7)%5)*0.07); var q=s*[0.95,1.12,1.2][ring]*(0.8+((i*3)%4)*0.08); m.scale.set(q,q,q); m.position.y=0.4*s; g.add(m); }
};
function leafMat(c){ var k='leaf'+c; if(!MAT_CACHE[k]) MAT_CACHE[k]=new THREE.MeshStandardMaterial({color:c,roughness:0.62,side:THREE.DoubleSide}); return MAT_CACHE[k]; }
sconce=function(x,y,z,ry){
  var g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=ry||0; H.scene.add(g);
  var br=new THREE.MeshStandardMaterial({color:0xd9ae5e,roughness:0.32,metalness:0.85});
  sph(0.075,0,-0.02,0.02,br,g,1,1.5,0.4); tubeBetween(v3(0,-0.04,0.03),v3(0,-0.02,0.17),0.014,br,g); cyl(0.03,0.02,0.05,0,0,0.18,br,g);
  var sh=new THREE.Mesh(cachedGeo('scshade',function(){return new THREE.CylinderGeometry(0.07,0.115,0.17,20,1,true);}),new THREE.MeshStandardMaterial({color:0xfff0d2,roughness:0.8,side:THREE.DoubleSide,emissive:0xffc27a,emissiveIntensity:0.9})); sh.position.set(0,0.1,0.18); sh.userData.lamp=1; g.add(sh);
  glowSprite(0,0.08,0.2,0.95,0.55,g);
};

/* ---------- 방 짓기 ---------- */
var _brp=buildRoomProps;
buildRoom=function(r){
  var p=PLAN[r.id],fy=FLOOR_Y[p.floor],d=deco(r.id),S=H.scene,start=S.children.length;
  var wm=new THREE.MeshStandardMaterial({map:paperTex(d),roughness:0.94});
  plane(p.half*2+0.4,4.4,p.cx,fy+2.2,10.62,wm,0,Math.PI); plane(7.7,4.4,p.cx-p.half-0.05,fy+2.2,6.85,wm,0,Math.PI/2); plane(7.7,4.4,p.cx+p.half+0.05,fy+2.2,6.85,wm,0,-Math.PI/2);
  /* 문 쪽 벽 안면 */
  [[p.cx-p.half-0.2,p.doorX-0.6],[p.doorX+0.6,p.cx+p.half+0.2]].forEach(function(q){ if(q[1]-q[0]>0.05) plane(q[1]-q[0],4.4,(q[0]+q[1])/2,fy+2.2,3.10,wm,0,0); });
  plane(1.3,1.5,p.doorX,fy+3.65,3.10,wm,0,0);
  box(0.2,0.72,1.72,p.cx-p.half+0.2,fy+0.48,7.9,mat(0xf4efe4,0.45)); for(var i=0;i<9;i++) box(0.06,0.62,0.11,p.cx-p.half+0.32,fy+0.48,7.18+i*0.18,mat(0xfbf7ee,0.4));
  var rm=new THREE.MeshStandardMaterial({map:rugTex(d.cloth),roughness:0.98}); plane(Math.min(6.4,p.half*1.7),6.0,p.cx,fy+0.02,7.1,rm,-Math.PI/2,0);
  box(0.02,0.9,0.02,p.cx,fy+3.95,7.7,mat(0x6a5436,0.6));
  var shd=new THREE.Mesh(new THREE.ConeGeometry(0.46,0.36,32,1,true),new THREE.MeshStandardMaterial({color:0xfbe9c8,roughness:0.7,side:THREE.DoubleSide,emissive:0xffc27a,emissiveIntensity:0.7})); shd.position.set(p.cx,fy+3.42,7.7); shd.userData.lamp=1; S.add(shd);
  sph(0.09,p.cx,fy+3.32,7.7,new THREE.MeshBasicMaterial({color:0xffe8b8})); glowSprite(p.cx,fy+3.3,7.7,2.0,0.6);
  buildWindow(r); sconce(p.cx-p.half+0.02,fy+2.5,9.35,Math.PI/2); sconce(p.cx+p.half-0.02,fy+2.5,5.4,-Math.PI/2);
  _brp(r);
  var objs=S.children.slice(start); H.roomObjs[r.id]=objs; H.decoMats[r.id]={wall:wm,rug:rm};
  objs.forEach(function(o){ shadowFlags(o); });
  makeOcc(r.id,objs);
  buildDoor(r);
};
/* 가구 자리 — 걸을 때 가구를 피해 간다 */
var CELL=0.12;
function makeOcc(id,objs){
  var p=PLAN[id],fy=FLOOR_Y[p.floor],x0=p.cx-p.half,z0=3.1,nx=Math.ceil(p.half*2/CELL),nz=Math.ceil(7.6/CELL),a=new Uint8Array(nx*nz),bb=new THREE.Box3(),r=0.24;
  objs.forEach(function(o){ o.updateMatrixWorld(true); o.traverse(function(m){ if(!m.isMesh) return; bb.setFromObject(m); if(bb.max.y<fy+0.16||bb.min.y>fy+1.45) return; var w=bb.max.x-bb.min.x,d=bb.max.z-bb.min.z; if(w>p.half*1.96&&d<0.4&&bb.max.y-bb.min.y>2) return; if(d>7) return;
    for(var j=Math.max(0,Math.floor((bb.min.z-r-z0)/CELL));j<=Math.min(nz-1,Math.floor((bb.max.z+r-z0)/CELL));j++) for(var i=Math.max(0,Math.floor((bb.min.x-r-x0)/CELL));i<=Math.min(nx-1,Math.floor((bb.max.x+r-x0)/CELL));i++) a[j*nx+i]=1; }); });
  function clear(cx,cz,R){ for(var j=0;j<nz;j++) for(var i=0;i<nx;i++){ var dx=x0+(i+0.5)*CELL-cx,dz=z0+(j+0.5)*CELL-cz; if(dx*dx+dz*dz<R*R) a[j*nx+i]=0; } }
  for(var t=0;t<=8;t++) clear(p.doorX+(p.cx+ENTRY[id].dx-p.doorX)*t/8,3.4+2.2*t/8,0.42);
  H.occ[id]={x0:x0,z0:z0,nx:nx,nz:nz,a:a};
}
function occAt(x,z){ var o=H.occ&&H.occ[H.zone]; if(!o) return false; var i=Math.floor((x-o.x0)/CELL),j=Math.floor((z-o.z0)/CELL); if(i<0||j<0||i>=o.nx||j>=o.nz) return false; return !!o.a[j*o.nx+i]; }
var _col=collides; collides=function(x,z){ if(_col(x,z)) return true; if(H.ghost>0) return false; return occAt(x,z)&&!occAt(H.pos.x,H.pos.z); };
function lineFree(a,b){ var n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/0.1); for(var i=1;i<=n;i++) if(occAt(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n)) return false; return true; }
function route(a,b){
  var o=H.occ&&H.occ[H.zone]; if(!o||lineFree(a,b)) return [b];
  function idx(p){ return [clampN(Math.floor((p.x-o.x0)/CELL),0,o.nx-1),clampN(Math.floor((p.z-o.z0)/CELL),0,o.nz-1)]; }
  function near(c){ if(!o.a[c[1]*o.nx+c[0]]) return c; for(var r=1;r<22;r++) for(var j=-r;j<=r;j++) for(var i=-r;i<=r;i++){ if(Math.max(Math.abs(i),Math.abs(j))!==r) continue; var x=c[0]+i,y=c[1]+j; if(x>=0&&y>=0&&x<o.nx&&y<o.nz&&!o.a[y*o.nx+x]) return [x,y]; } return c; }
  var s=near(idx(a)),t=near(idx(b)),N=o.nx*o.nz,prev=new Int32Array(N).fill(-1),q=[s[1]*o.nx+s[0]],goal=t[1]*o.nx+t[0]; prev[q[0]]=q[0];
  for(var h=0;h<q.length&&prev[goal]<0;h++){ var c=q[h],cx=c%o.nx,cy=(c/o.nx)|0; for(var k=0;k<8;k++){ var x=cx+[1,-1,0,0,1,1,-1,-1][k],y=cy+[0,0,1,-1,1,-1,1,-1][k]; if(x<0||y<0||x>=o.nx||y>=o.nz) continue; var m=y*o.nx+x; if(prev[m]>=0||o.a[m]) continue; prev[m]=c; q.push(m); } }
  if(prev[goal]<0) return [b]; var path=[],g=goal; while(prev[g]!==g){ path.push({x:o.x0+(g%o.nx+0.5)*CELL,z:o.z0+(((g/o.nx)|0)+0.5)*CELL}); g=prev[g]; } path.reverse();
  var out=[],cur=a,i2=0; while(i2<path.length){ var far=i2; for(var e=path.length-1;e>i2;e--) if(lineFree(cur,path[e])){ far=e; break; } out.push(path[far]); cur=path[far]; i2=far+1; } return out.length?out:[b];
}
function clampN(v,a,b){ return v<a?a:v>b?b:v; }
var _sp=setPath; setPath=function(pts,y,pt){ var P=pts.slice(); if(P.length&&H.occ&&H.occ[H.zone]) P=route({x:H.pos.x,z:H.pos.z},P[0]).concat(P.slice(1)); H.stuck=0; _sp(P,y,pt); };

/* ---------- 창문과 커튼 ---------- */
function makeCloth(parent,side,z,o){
  var nu=o.nu||44,nv=o.nv||18,geo=new THREE.PlaneGeometry(1,1,nu,nv),m=new THREE.Mesh(geo,o.mat); m.position.z=z; m.frustumCulled=false; parent.add(m);
  var c={mesh:m,side:side,nu:nu,nv:nv,p:0,v:0,off:new Float32Array(nv+1),vel:new Float32Array(nv+1),folds:o.folds,amp:o.amp,wind:o.wind,k:o.k,damp:o.damp,outer:1.08,span:o.span,h:o.h,top:o.top,seed:Math.random()*9,rings:[]};
  if(o.ring) for(var i=0;i<7;i++){ var r=torus(0.038,0.007,0,1.395,z,o.ring,parent,0,Math.PI/2); c.rings.push(r); }
  c.off.fill(0); return c;
}
function sheetStep(c,dt,t,wind){
  var n=c.nv+1,i,sub=2,h=dt/sub,edge=c.p*c.span;
  for(var s=0;s<sub;s++) for(i=0;i<n;i++){ if(i===0){ c.off[0]=edge; continue; } var q=i/(n-1),K=c.k*(0.10+0.90*Math.pow(1-q,2.2))+c.k*0.02,D=2*Math.sqrt(K)*c.damp; c.vel[i]+=((edge-c.off[i])*K-c.vel[i]*D)*h; c.off[i]+=c.vel[i]*h; }
  var pos=c.mesh.geometry.attributes.position,nu=c.nu,nv=c.nv,sd=c.side;
  for(var j=0;j<=nv;j++){ var v=j/nv,inner=Math.min(c.outer-0.05,c.off[j]),w=c.outer-inner,gather=1-w/c.outer,A=c.amp*(0.55+1.9*gather)*(0.72+0.42*v),bv=Math.pow(v,1.45);
    for(var u0=0;u0<=nu;u0++){ var u=u0/nu,g1=Math.sin(t*1.15+u*2.6+c.seed+v*1.7)*0.5+0.5,g2=Math.sin(t*2.3+u*5.1-v*3.2+c.seed*2)*0.28,b=wind*c.wind*bv*(0.35+0.75*g1+g2)*(0.35+0.65*Math.sin(Math.PI*(0.12+u*0.8)));
      var ph=u*c.folds*6.2832+Math.sin(v*2.4+c.seed)*0.55+Math.sin(t*0.9+u*4+v*2)*wind*0.55, zz=Math.sin(ph)*A+Math.sin(ph*2+1)*A*0.16+b;
      var x=c.outer-w*u-Math.cos(ph)*A*0.38*(u>0.02?1:0)-b*0.16*u; pos.setXYZ(j*(nu+1)+u0,sd*x,c.top-c.h*v+b*b*0.42,zz); } }
  pos.needsUpdate=true; c.mesh.geometry.computeVertexNormals();
  c.rings.forEach(function(r,i){ r.position.x=sd*(c.outer-(c.outer-c.off[0])*(i+0.15)/6.3); });
}
buildWindow=function(r){
  var p=PLAN[r.id],fy=FLOOR_Y[p.floor],d=deco(r.id); if(!H.windows) H.windows={};
  if(!H.outsideTex){ drawOutside(); H.outsideTex=new THREE.CanvasTexture(H.outsideCanvas); H.outsideTex.colorSpace=THREE.SRGBColorSpace; }
  if(!H.outMat) H.outMat=new THREE.MeshBasicMaterial({map:H.outsideTex});
  var g=new THREE.Group(); g.position.set(p.cx-p.half+0.0,fy+2.35,7.9); g.rotation.y=Math.PI/2; H.scene.add(g);
  var fm=mat(0xfbf5e8,0.42),brass=new THREE.MeshStandardMaterial({color:0xd9ae5e,roughness:0.3,metalness:0.85});
  plane(1.78,2.3,0,0,0.0,H.outMat,0,0,g);
  var glass=new THREE.MeshStandardMaterial({color:0xdff0f6,transparent:true,opacity:0.12,roughness:0.05,metalness:0,envMapIntensity:2,depthWrite:false});
  /* 두 짝 창문 — 가운데서 바깥이 아니라 방 안쪽으로 열린다 */
  var hinges=[-1,1].map(function(s){ var h=new THREE.Group(); h.position.set(s*0.86,0,0.05); g.add(h); plane(0.82,2.16,-s*0.43,0,0,glass,0,0,h);
    box(0.055,2.24,0.055,-s*0.03,0,0,fm,h); box(0.055,2.24,0.055,-s*0.83,0,0,fm,h); [1.095,0.34,-0.38,-1.095].forEach(function(y,i){ box(0.84,i===0||i===3?0.06:0.032,0.05,-s*0.43,y,0,fm,h); }); box(0.028,2.16,0.04,-s*0.43,0,0,fm,h);
    sph(0.03,-s*0.8,-0.05,0.05,brass,h); return h; });
  box(2.02,0.07,0.34,0,-1.2,0.13,fm,g); box(2.02,0.13,0.10,0,1.2,0.04,fm,g); [-0.95,0.95].forEach(function(x){ box(0.12,2.42,0.10,x,0,0.04,fm,g); });
  var rod=cyl(0.021,0.021,2.5,0,1.43,0.30,brass,g,0,Math.PI/2); [-1.27,1.27].forEach(function(x){ sph(0.05,x,1.43,0.30,brass,g); }); [-1.12,1.12].forEach(function(x){ box(0.022,0.022,0.30,x,1.43,0.15,brass,g); });
  var rod2=cyl(0.012,0.012,2.3,0,1.36,0.17,brass,g,0,Math.PI/2);
  var cm=new THREE.MeshStandardMaterial({map:clothTex(d.cloth),roughness:0.93,side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:clothTex(d.cloth),emissiveIntensity:0.1});
  var sm=new THREE.MeshStandardMaterial({color:0xfffdf6,roughness:0.95,side:THREE.DoubleSide,transparent:true,opacity:0.52,depthWrite:false,emissive:0xfff6e4,emissiveIntensity:0.2});
  var cl=[-1,1].map(function(s){ var c=makeCloth(g,s,0.30,{mat:cm,folds:6,amp:0.030,wind:0.16,k:420,damp:0.42,span:0.80,h:2.72,top:1.40,ring:brass}); c.mesh.userData.windowRoom=r.id; c.mesh.userData.cloth=c; return c; });
  var sh=[-1,1].map(function(s){ var c=makeCloth(g,s,0.17,{mat:sm,folds:8,amp:0.012,wind:0.85,k:200,damp:0.26,span:0.62,h:2.52,top:1.35,nu:36,nv:16}); c.mesh.renderOrder=3; return c; });
  var snow=weatherPoints('snow'),rain=weatherPoints('rain'); snow.position.z=rain.position.z=0.03; g.add(snow); g.add(rain);
  /* 빛줄기 */
  var bt=H.texCache.beam||(H.texCache.beam=canvasTex(64,128,function(c){ var a=c.createLinearGradient(0,0,0,128); a.addColorStop(0,'rgba(255,255,255,.85)'); a.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle=a; c.fillRect(0,0,64,128); c.globalCompositeOperation='destination-in'; var b=c.createLinearGradient(0,0,64,0); b.addColorStop(0,'rgba(0,0,0,0)'); b.addColorStop(0.3,'#000'); b.addColorStop(0.7,'#000'); b.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=b; c.fillRect(0,0,64,128); },1,1));
  var bm=new THREE.MeshBasicMaterial({map:bt,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,color:0xffe9c0}),beams=[];
  [-0.42,0.42].forEach(function(x){ var b=new THREE.Mesh(cachedGeo('beam',function(){return new THREE.PlaneGeometry(0.72,4.3);}),bm); b.position.set(x,-1.02,1.72); b.rotation.x=-0.98; b.renderOrder=4; g.add(b); beams.push(b); });
  H.windows[r.id]={state:0,openT:0,glassT:0,curtains:cl,sheers:sh,hinges:hinges,snow:snow,rain:rain,cm:cm,sm:sm,bm:bm,target:null,grab:null,gust:0,g:g,curtainL:cl[0].mesh,curtainR:cl[1].mesh};
};
function winLabel(id){ var w=H.windows[id]; H.doorEls.forEach(function(o){ if(o.kind==='window'&&o.room===id) o.el.innerHTML=w.state===0?'창문<small>커튼 걷기</small>':w.state===1?'창문<small>창문 열기</small>':'창문<small>모두 닫기</small>'; }); }
toggleWindow=function(id){
  var w=H.windows&&H.windows[id]; if(!w) return; w.state=(w.state+1)%3; w.target=w.state>=1?1:0; winLabel(id);
  sfx(w.state===2?'latch':'swish',w.state===2?0.5:0.7);
  var cue=document.getElementById('sceneCue'); if(cue) cue.textContent=w.state===1?'커튼이 걷히고 빛이 들어와요. 한 번 더 누르면 창문이 열려요':w.state===2?'창문이 활짝 열렸어요. 속커튼도 걷혀 밖이 보여요':'창문을 닫고 커튼을 쳤어요';
};
updateWindows=function(dt,t){
  if(!H.windows) return;
  Object.keys(H.windows).forEach(function(id){ var w=H.windows[id]; if(H.roomShown&&!H.roomShown[id]) return;
    var open=0,spd=0;
    w.curtains.forEach(function(c){
      if(w.grab===c){ var want=clampN(c.want,0,1); var nv=(want-c.p)*16; c.v+=(nv-c.v)*Math.min(1,dt*18); }
      else if(w.target!=null){ c.v+=((w.target-c.p)*7.5-c.v*4.6)*dt*2.2; if(Math.abs(w.target-c.p)<0.004&&Math.abs(c.v)<0.01){ c.p=w.target; c.v=0; } }
      else c.v*=Math.exp(-dt*3.4);
      c.p+=c.v*dt; if(c.p<0){c.p=0;c.v*=-0.15;} if(c.p>1){c.p=1;c.v*=-0.15;} open+=c.p/2; spd=Math.max(spd,Math.abs(c.v)); });
    w.openT=open; w.gust+=((w.state===2?1:0)-w.gust)*Math.min(1,dt*0.9);
    w.glassT=clampN(w.glassT+(w.state===2?dt*1.1:-dt*1.3),0,1); var e=w.glassT*w.glassT*(3-2*w.glassT); w.hinges[0].rotation.y=-e*1.95; w.hinges[1].rotation.y=e*1.95;
    var gust=w.gust*(0.55+0.45*Math.sin(t*0.42)+0.3*Math.sin(t*0.97+1.3)), wind=0.05+Math.min(0.45,spd*0.28)+Math.max(0.12*w.gust,gust);
    if(reducedMotion) wind=0.03;
    /* 가만히 드리운 커튼은 천천히 흔들리니 세 번에 한 번만 다시 계산한다 */
    w.sk=(w.sk||0)+dt; w.sn=(w.sn||0)+1; var calm=w.grab==null&&spd<0.02&&w.state!==2, go=!calm||w.sn%3===0, sd=Math.min(0.05,w.sk); if(go) w.sk=0;
    if(go) w.curtains.forEach(function(c){ sheetStep(c,sd,t,wind*(0.35+0.65*c.p)); });
    w.sheers.forEach(function(c){ var g=w.state===2?0.96:open*0.16; c.v+=((g-c.p)*5-c.v*3.2)*dt*2; c.p=clampN(c.p+c.v*dt,0,1); if(go) sheetStep(c,sd,t,wind*(w.state===2?0.55:1.15)*(0.08+0.92*open)); });
    [w.snow,w.rain].forEach(function(pts){ if(!pts||!pts.visible) return; var a=pts.geometry.attributes.position.array,sp=pts.userData.spd; for(var i=0;i<sp.length;i++){ a[i*3+1]-=sp[i]*dt; if(pts.userData.kind==='snow') a[i*3]+=Math.sin(t*1.6+i)*0.0016; else a[i*3]-=dt*0.35; if(a[i*3+1]<-1.1){ a[i*3+1]=1.1; a[i*3]=-0.82+Math.random()*1.64; } if(a[i*3]<-0.86) a[i*3]=0.84; } pts.geometry.attributes.position.needsUpdate=true; });
    if(spd>0.25&&Math.random()<dt*spd*9) sfx('ring',Math.min(1,spd)*0.5);
  });
};

/* ---------- 작은 소리: 발걸음, 커튼, 문고리 ---------- */
var AC=null,NB=null;
function audio(){ if(!DECO.step) return null; if(!AC){ var A=window.AudioContext||window.webkitAudioContext; if(!A) return null; try{AC=new A();}catch(e){return null;} NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate); var d=NB.getChannelData(0); for(var i=0;i<d.length;i++) d[i]=Math.random()*2-1; } if(AC.state==='suspended') AC.resume(); return AC; }
function sfx(k,vol){ if(!DECO.step||!AC||AC.state!=='running') return; var t=AC.currentTime,g=AC.createGain(),f=AC.createBiquadFilter(); g.connect(AC.destination);
  if(k==='ring'){ var o=AC.createOscillator(); o.type='triangle'; o.frequency.value=2300+Math.random()*1500; g.gain.setValueAtTime(0.012*vol,t); g.gain.exponentialRampToValueAtTime(0.0002,t+0.07); o.connect(g); o.start(t); o.stop(t+0.08); return; }
  var s=AC.createBufferSource(); s.buffer=NB; s.connect(f); f.connect(g);
  var c={step:[300,0.085,0.005,0.10,'lowpass'],swish:[1500,0.06,0.18,0.75,'bandpass'],latch:[1900,0.05,0.004,0.06,'bandpass']}[k]; f.type=c[4]; f.frequency.setValueAtTime(c[0]*(0.85+Math.random()*0.3),t); g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(c[1]*vol,t+c[2]); g.gain.exponentialRampToValueAtTime(0.0002,t+c[3]); s.start(t,Math.random()*0.2,c[3]+0.02); }

/* ---------- 집 짓기 마무리: 창, 빛, 그림자 ---------- */
var _bh=buildHouse;
buildHouse=function(){
  H.roomObjs={}; H.decoMats={}; H.occ={}; H.outMat=null; H.windows={}; H.glows=[]; H.lamps=[];
  _bh(); var S=H.scene;
  /* 복도 동쪽 끝 큰 창 */
  [0,4.4].forEach(function(fy){ var g=new THREE.Group(); g.position.set(12.69,fy+2.25,1.5); g.rotation.y=-Math.PI/2; S.add(g); var fm=mat(0xfbf5e8,0.42);
    plane(1.7,2.5,0,0,0,H.outMat,0,0,g); [-0.88,0,0.88].forEach(function(x){ box(x?0.12:0.05,2.6,0.1,x,0,0.03,fm,g); }); [1.28,0.45,-0.4,-1.28].forEach(function(y,i){ box(1.86,i===0||i===3?0.12:0.04,0.1,0,y,0.03,fm,g); }); box(2.05,0.07,0.28,0,-1.36,0.1,fm,g); shadowFlags(g); });
  S.traverse(function(o){ if(!o.isMesh) { if(o.isSprite) H.glows.push({m:o.material,o:o.material.opacity}); return; }
    var u=o.material.map&&o.material.map.userData; if(u&&(u.wall||u.floor)){ worldUV(o); o.castShadow=false; o.receiveShadow=true; } else if(!o.material.isMeshBasicMaterial&&!o.material.transparent) o.receiveShadow=true;
    if(o.userData.lamp) H.lamps.push(o.material); });
  S.traverse(function(o){ if(o.isMesh&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width===23.5){ o.material.map=runnerTex(o.position.y>4?'#8a4a52':'#3d7259'); o.material.needsUpdate=true; } });
  var hallMats={}; S.traverse(function(o){ if(o.isMesh&&o.material.map&&o.material.map.userData.wall) hallMats[o.material.uuid]=o.material; });
  Object.keys(H.decoMats).forEach(function(k){ delete hallMats[H.decoMats[k].wall.uuid]; }); H.hallMats=Object.keys(hallMats).map(function(k){ return hallMats[k]; });
  /* 창으로 드는 햇살 — 창살 무늬 그대로 바닥에 떨어진다 */
  var cookie=canvasTex(256,256,function(g){ g.fillStyle='#000'; g.fillRect(0,0,256,256); g.filter='blur(2px)'; g.fillStyle='#fff'; for(var x=0;x<4;x++) for(var y=0;y<3;y++) g.fillRect(50+x*40,26+y*70,34,62); },1,1); cookie.wrapS=cookie.wrapT=THREE.ClampToEdgeWrapping;
  var sun=new THREE.SpotLight(0xfff1cf,0,20,0.25,0.12,0); sun.map=cookie; sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); sun.shadow.camera.near=1; sun.shadow.camera.far=16; sun.shadow.bias=-0.0006; sun.shadow.normalBias=0.03; sun.shadow.radius=2; S.add(sun); S.add(sun.target); H.sun=sun;
  var pend=new THREE.SpotLight(0xffcf94,0,9,1.22,0.85,0.9); pend.castShadow=true; pend.shadow.mapSize.set(1024,1024); pend.shadow.camera.near=0.5; pend.shadow.camera.far=8; pend.shadow.bias=-0.0008; pend.shadow.normalBias=0.035; pend.shadow.radius=4; S.add(pend); S.add(pend.target); H.pend=pend;
  var fill=new THREE.PointLight(0xe9f3ff,0,8,1.5); S.add(fill); H.fill=fill;
  H.lights.points=[]; H.followLight.color.set(0xffdcae); H.followLight.distance=8;
  /* 길잡이 불빛 */
  var guide=new THREE.Group(); var core=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:0xfff0c0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})); core.scale.set(0.10,0.10,1); var halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:0xffc873,transparent:true,opacity:0.45,depthWrite:false,blending:THREE.AdditiveBlending})); halo.scale.set(0.26,0.26,1); guide.add(halo); guide.add(core); S.add(guide); H.guide=guide; H.guidePos=null;
  /* 걸어갈 자리 표시 */
  var mk=new THREE.Mesh(new THREE.RingGeometry(0.17,0.22,40),new THREE.MeshBasicMaterial({color:0xffe2a0,transparent:true,opacity:0,depthWrite:false})); mk.rotation.x=-Math.PI/2; mk.renderOrder=5; S.add(mk); H.marker=mk; H.markerT=0;
  /* 물모래 탁자에 내가 만든 모래가 보인다 */
  var sp=PLAN.sense,sm=null; S.traverse(function(o){ if(o.isMesh&&o.geometry.type==='PlaneGeometry'&&Math.abs(o.position.x-(sp.cx-0.2))<0.01&&Math.abs(o.position.y-(FLOOR_Y[2]+0.8))<0.02) sm=o; });
  if(sm){ H.sandMesh=sm; var put=function(c){ var t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; if(sm.material.map) sm.material.map.dispose(); sm.material.map=t; sm.material.needsUpdate=true; }; SAND.onTable=put; if(SAND.table) put(SAND.table); }
  /* 은은한 반사 */
  var es=new THREE.Scene(); es.background=new THREE.Color(0xbfb6a6); function eb(c,i,x,y,z,w,h,d){ var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i)})); m.position.set(x,y,z); es.add(m); }
  eb(0xffffff,5,-5,2,0,0.2,4,3); eb(0xffe0b0,3,0,5,0,3,0.2,3); eb(0x8a6a4a,0.7,0,-4,0,12,0.2,12); eb(0xfff0dc,1.4,5,1,3,0.2,5,5); var pm=new THREE.PMREMGenerator(H.renderer); H.envRT=pm.fromScene(es,0.04); S.environment=H.envRT.texture; pm.dispose();
  H.lit=null; H.shadowDirty=3; H.roomShown={};
};
function litRoom(){ if(H.zone!=='hall'&&H.zone!=='garden') return H.zone; var best=null; ROOMS.forEach(function(r){ var d=H.doors[r.id]; if(d&&d.openT>0.02&&PLAN[r.id].floor===currentFloorNum()) best=r.id; }); return best||H.zone; }
function placeLights(){
  var id=litRoom(),f=currentFloorNum(),key=id+(id==='hall'?f+Math.round(H.pos.x/5):''); ROOMS.forEach(function(r){ var show=H.zone===r.id||(H.doors[r.id]&&H.doors[r.id].openT>0.01); if(H.roomShown[r.id]!==show){ H.roomShown[r.id]=show; /* 불빛 개수가 바뀌면 모든 재료를 다시 준비하느라 멈추므로, 불빛은 숨기지 않고 밝기만 0으로 둔다 */ H.roomObjs[r.id].forEach(function(o){ o.visible=show||!!o.isLight; }); H.shadowDirty=2; } });
  if(key!==H.lit){ H.lit=key; H.shadowDirty=3; var fy; if(window.GARDENFX){ GARDENFX.light(H.zone==='garden'); if(H.zone==='garden') return; }
    if(PLAN[id]){ var p=PLAN[id]; fy=FLOOR_Y[p.floor]; H.sun.position.set(p.cx-p.half-4.3,fy+6.6,8.5); H.sun.target.position.set(p.cx-p.half+2.55,fy,7.35); H.pend.position.set(p.cx,fy+3.28,7.7); H.pend.target.position.set(p.cx,fy,7.55); H.fill.position.set(p.cx-p.half+0.9,fy+2.5,7.9); }
    else { fy=FLOOR_Y[f]||0; var hx=clampN(Math.round(H.pos.x/5)*5,-10,10); H.sun.position.set(18.2,fy+6.2,1.5); H.sun.target.position.set(9.0,fy,1.5); H.pend.position.set(hx,fy+4.2,1.5); H.pend.target.position.set(hx,fy,1.5); H.fill.position.set(11.6,fy+2.4,1.5); }
  }
}
function tuneLights(dt){
  var P=LIGHT[currentPhase()],cl=CLOUD[TW.weather]||1,id=litRoom(),w=H.windows[id],op=w?w.openT:1,k=dt==null?1:Math.min(1,dt*4),room=!!PLAN[id],garden=H.zone==='garden';
  function to(o,p,v){ o[p]+=(v-o[p])*k; } var day=P.sun>5?1:0;
  to(H.sun,'intensity',garden?(window.GARDENFX?GARDENFX.sun[currentPhase()]*cl:0):P.sun*cl*(0.04+0.96*op)); to(H.fill,'intensity',garden?0:P.fill*(0.25+0.75*op)*(room?1:0.7)); to(H.pend,'intensity',garden?0:P.pend*(room?2.0:1.7)); to(H.followLight,'intensity',P.follow);
  to(H.lights.hemi,'intensity',P.hemi*(cl*0.18+0.82)*(garden?1.35:(room?0.80+0.26*op:1.0))); to(H.lights.amb,'intensity',P.amb); H.scene.environmentIntensity=P.env;
  if(w){ w.bm.opacity=Math.min(0.17,P.sun*0.013)*cl*op; w.bm.color.set(P.sunC); w.cm.emissiveIntensity=0.05+0.32*(Math.min(1,P.sun/12))*cl; w.sm.emissiveIntensity=0.10+0.42*(Math.min(1,P.sun/12))*cl; }
}
var _atw=applyTimeWeather;
applyTimeWeather=function(){
  _atw(); if(!H.gl||!H.sun) return; var P=LIGHT[currentPhase()],lc=0xffcf94; LAMPS.forEach(function(l){ if(l[0]===DECO.lamp) lc=l[2]; });
  H.lights.hemi.color.set(P.sky); H.lights.hemi.groundColor.set(P.gnd); H.lights.amb.color.set(0xfff4e2); H.sun.color.set(P.sunC); H.pend.color.set(lc); H.scene.background=new THREE.Color(P.bg); H.scene.fog.color=new THREE.Color(P.bg); H.scene.fog.near=26; H.scene.fog.far=60;
  H.outMat.color.setScalar(P.out); H.glows.forEach(function(g){ g.m.opacity=g.o*P.glow; }); H.lamps.forEach(function(m){ m.emissive.set(lc); m.emissiveIntensity=0.18+0.95*P.glow; });
  if(H.paintMat){ H.paintMat.uniforms.ex.value=P.ex; H.paintMat.uniforms.sat.value=P.sat; H.paintMat.uniforms.brush.value=DECO.paint; } tuneLights();
};

/* ---------- 화면 그리기 ---------- */
/* 집 그림을 열 수 없는 기기에서도 그림이 가벼운 놀이는 바로 연다 */
function noGlPlays(stage){ var d=document.createElement('div'); d.id='noGlPlays'; d.className='nogl-plays'; d.innerHTML='<p>지금은 기기의 메모리가 모자라 집 안을 펼치지 못했어요. 놀이는 여기서 바로 할 수 있어요.</p>'; [['sense','물모래 놀이'],['emotion','감정 그림일기']].forEach(function(o){ var b=document.createElement('button'); b.type='button'; b.textContent=o[1]; b.onclick=function(){ openPlay(o[0]); }; d.appendChild(b); }); var r=document.createElement('button'); r.type='button'; r.textContent='집 다시 펼치기'; r.onclick=function(){ H.fails=0; H.low=true; initGL(); updateZone(true); }; d.appendChild(r); stage.appendChild(d); }
initGL=function(){
  disposeGL(); var stage=document.getElementById('stage'); H.gl=false;
  H.lost=0; var old=document.getElementById('noGlPlays'); if(old) old.remove();
  try{ H.renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:H.low?'default':'high-performance'}); }catch(e){ stage.classList.add('no-gl'); noGlPlays(stage); return; }
  /* 메모리가 모자라 브라우저가 화면을 꺼 버리면, 가벼운 설정으로 스스로 다시 짓는다 */
  H.renderer.domElement.addEventListener('webglcontextlost',function(e){ if(!H.renderer||H.renderer.domElement!==this) return; e.preventDefault(); H.lost=performance.now(); H.low=true; H.rs=0.7; H.fails=(H.fails||0)+1; });
  H.gl=true; stage.classList.remove('no-gl'); var R=H.renderer; R.setPixelRatio(Math.min(window.devicePixelRatio||1,2)); R.outputColorSpace=THREE.LinearSRGBColorSpace; R.toneMapping=THREE.NoToneMapping; R.shadowMap.enabled=true; R.shadowMap.type=THREE.PCFShadowMap; R.shadowMap.autoUpdate=false;
  stage.insertBefore(R.domElement,stage.firstChild); H.scene=new THREE.Scene(); H.camera=new THREE.PerspectiveCamera(62,1,0.06,70);
  H.paintRT=new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType,samples:H.low?0:4}); H.paintScene=new THREE.Scene(); H.paintCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  var geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)); geo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,0,2,0,0,2]),2));
  H.paintMat=new THREE.ShaderMaterial({uniforms:{tDiffuse:{value:H.paintRT.texture},resolution:{value:new THREE.Vector2(2,2)},time:{value:0},ex:{value:1},sat:{value:1.1},brush:{value:0}},depthTest:false,depthWrite:false,toneMapped:false,
   vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:['uniform sampler2D tDiffuse;uniform vec2 resolution;uniform float time,ex,sat,brush;varying vec2 vUv;',
   'void quad(vec2 c,vec2 d,vec2 px,inout vec3 b,inout float bv){vec3 s=vec3(0.),q=vec3(0.);for(int i=0;i<=3;i++)for(int j=0;j<=3;j++){vec3 k=min(texture2D(tDiffuse,c+vec2(d.x*float(i),d.y*float(j))*px).rgb,vec3(4.));s+=k;q+=k*k;}vec3 m=s/16.,v=q/16.-m*m;float a=v.r+v.g+v.b;if(a<bv){bv=a;b=m;}}',
   'vec3 neutral(vec3 c){float s=.76,d=.15;float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<s)return c;float k=1.-s;float n=1.-k*k/(p+k-s);c*=n/p;float g=1.-1./(d*(p-n)+1.);return mix(c,vec3(n),g);}',
   'void main(){vec2 px=1./resolution;vec3 c=texture2D(tDiffuse,vUv).rgb;if(brush>.01){vec3 b=c;float v=1e9;quad(vUv,vec2(1,1),px,b,v);quad(vUv,vec2(-1,1),px,b,v);quad(vUv,vec2(1,-1),px,b,v);quad(vUv,vec2(-1,-1),px,b,v);c=mix(c,b,brush);}',
   'vec3 bl=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.785;bl+=max(texture2D(tDiffuse,vUv+vec2(cos(a),sin(a))*px*14.).rgb-1.05,0.);}c+=min(bl*.028,vec3(.5));',
   'c=neutral(c*ex);c=pow(max(c,0.),vec3(1./2.2));float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,sat);c=mix(c,c*c*(3.-2.*c),.14);c*=1.-.10*smoothstep(.45,1.,distance(vUv,vec2(.5,.48)));',
   'float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);gl_FragColor=vec4(c+(g-.5)*.006,1.);}'].join('\n')});
  H.paintScene.add(new THREE.Mesh(geo,H.paintMat)); H.walls=[]; H.doors={}; H.windows={}; H.paintMats=[]; H.outsideTex=null; H.ghost=0; H.yawV=0; H.bob=0;
  R.debug.checkShaderErrors=false;
  buildHouse(); resizeGL(); applyTimeWeather(); warmHouse(); H.lastT=performance.now(); cancelAnimationFrame(H.raf); H.raf=requestAnimationFrame(frameGL);
};
/* ---------- 멈춤 없이 펼치기 ----------
   재료 준비(셰이더)를 그리는 순간에 하면 화면이 몇 초씩 굳는다. 먼저 기기에 맡겨 두고 다 되면 그린다.
   1) 지금 있는 복도와 들어갈 방  2) 다른 방들과 정원 */
function warmHouse(){
  var R=H.renderer,S=H.scene,t0=performance.now(),room=ROOMS[cur]&&ROOMS[cur].id,later=[],now=[],owner=new Map(); H.warm=true; H.gardenReady=false;
  Object.keys(H.roomObjs||{}).forEach(function(k){ H.roomObjs[k].forEach(function(o){ owner.set(o,k); }); });
  var inGarden=detectZone()==='garden';
  S.children.forEach(function(o){ var k=owner.get(o); if(H.garden&&o===H.garden.g){ (inGarden?now:later).push(o); return; } (k&&k!==room?later:now).push(o); });
  function make(list){ var prev=R.getRenderTarget(); R.setRenderTarget(H.paintRT); try{ R.compile({traverse:function(f){ list.forEach(function(o){ o.traverse(f); }); },traverseVisible:function(){}},H.camera,S); }catch(e){} R.setRenderTarget(prev); }
  function ready(){ return R.info.programs.every(function(p){ return p.isReady(); }); }
  function wait(max,done){ var s=performance.now(); (function go(){ if(H.renderer!==R) return; if(H.lost||ready()||performance.now()-s>max){ done(); return; } setTimeout(go,30); })(); }
  var st=document.getElementById('stage'),cv=document.createElement('div'); cv.className='house-warm'; cv.setAttribute('role','status'); cv.innerHTML='<img alt="" src="'+SCENES[room||'sense'].src+'"><p>집을 펼치고 있어요</p>'; st.appendChild(cv);
  placeLights(); make(now);
  wait(20000,function(){ H.warm=false; H.lastT=performance.now(); H.warmMs=Math.round(performance.now()-t0);
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ cv.classList.add('bye'); setTimeout(function(){ cv.remove(); },480); }); });
    if(inGarden) H.gardenReady=true;
    setTimeout(function(){ if(H.renderer!==R) return; make(later); if(room==='sense'&&typeof sandPrewarm==='function') sandPrewarm(); wait(30000,function(){ H.gardenReady=true; H.warmAll=Math.round(performance.now()-t0); }); },250);
  });
}
var _plb=projectLabels; projectLabels=function(){ _plb(); var n=performance.now(); H.doorEls.forEach(function(o){ if(o.kind!=='play') return; if(o.room!==H.zone||o.el.style.display==='none'){ if(o.trail) o.trail=null; return; } var T=o.trail||(o.trail=[]); T.push([n,o.el._x,o.el._y]); while(T.length&&n-T[0][0]>600) T.shift(); }); };
function sizeRT(){ if(!H.paintRT||!H.stageW) return; var pr=Math.min(window.devicePixelRatio||1,1.75)*(H.rs||1),w=Math.max(2,Math.floor(H.stageW*pr)),h=Math.max(2,Math.floor(H.stageH*pr)); H.paintRT.setSize(w,h); H.paintMat.uniforms.resolution.value.set(w,h); }
var _rgl=resizeGL; resizeGL=function(){ _rgl(); if(H.gl) sizeRT(); };
var _dgl=disposeGL; disposeGL=function(){ var gone=H.renderer; if(gone) setTimeout(function(){ try{ gone.forceContextLoss(); }catch(e){} },0); if(H.envRT){ H.envRT.dispose(); H.envRT=null; } H.sun=null; _dgl(); };
frameGL=function(now){
  H.raf=requestAnimationFrame(frameGL); if(!H.gl||overlay.hidden) return;
  if(H.lost){ if(SAND.open||window.__petOpen||document.querySelector('.play-panel:not([hidden])')||now-H.lost<900) return; if(H.fails>3){ var sg=document.getElementById('stage'); disposeGL(); sg.classList.add('no-gl'); noGlPlays(sg); return; } initGL(); updateZone(true); return; }
  if(SAND.open||window.__petOpen||document.querySelector('.play-panel:not([hidden])')){ H.lastT=now; return; }
  if(H.warm){ H.lastT=now; return; }
  var raw=(now-H.lastT)/1000||0.016,dt=Math.min(0.05,raw),t=now/1000; H.lastT=now; H.avg=(H.avg||0.016)*0.96+Math.min(0.2,raw)*0.04; H.fc=(H.fc||0)+1; if(H.fc>70){ H.fc=0; var rs=H.rs||1; if(H.avg>0.024&&rs>0.55) rs=Math.max(0.55,rs-0.15); else if(H.avg<0.0175&&rs<1) rs=Math.min(1,rs+0.1); if(rs!==H.rs){ H.rs=rs; sizeRT(); } } var ox=H.pos.x,oz=H.pos.z; if(H.ghost>0) H.ghost-=dt;
  if(H.path.length){
    var wp=H.path[0],dx=wp.x-H.pos.x,dz=wp.z-H.pos.z,dist=Math.sqrt(dx*dx+dz*dz),last=H.path.length===1;
    /* 부드럽게 걷기: 길 앞쪽을 미리 바라보며 모퉁이를 둥글게 돌고, 몸을 돌리는 동안·모퉁이에서는 살짝 느려지고, 도착할 때는 미끄러지듯 멈춘다 */
    var ending=last&&H.finalYaw!=null&&dist<1.1, la=lookAhead(1.6), ty=ending?H.finalYaw:Math.atan2(la.x-H.pos.x,la.z-H.pos.z);
    var face=Math.cos(angDiff(H.yaw,Math.atan2(dx,dz))), faceF=ending?1:clamp(0.3+0.7*(face+0.15),0.22,1), cornerF=1;
    if(!last&&dist<1.4){ var nw=H.path[1],bx=nw.x-wp.x,bz=nw.z-wp.z,bl=Math.hypot(bx,bz)||1,cosA=(dx*bx+dz*bz)/(dist*bl); cornerF=1-(1-(0.62+0.38*Math.max(0,cosA)))*(1-dist/1.4); }
    var want=(last&&dist<1.1)?Math.max(0.32,dist*2.6):2.9*cornerF*faceF;
    H.walk=lerp(H.walk||0,want,Math.min(1,dt*(want<(H.walk||0)?5:3.6)));
    if(dist<(last?0.05:0.32)) H.path.shift();
    else{ var st=Math.min(dist,H.walk*dt); tryMove(dx/dist*st,dz/dist*st); if(!(last&&H.finalYaw==null&&dist<0.5)) H.yaw=angLerp(H.yaw,ty,Math.min(1,dt*(ending?2.8:3.2))); H.pitch=lerp(H.pitch,last?H.finalPitch:-0.02,Math.min(1,dt*2.2));
      if(Math.hypot(H.pos.x-ox,H.pos.z-oz)<st*0.25){ H.stuck=(H.stuck||0)+dt; if(H.stuck>0.5){ if(H.tapWalk){ H.path=[]; } else H.ghost=1.2; H.stuck=0; } } else H.stuck=0; }
  }else{ H.walk=0; if(H.finalYaw!=null){ H.yaw=angLerp(H.yaw,H.finalYaw,Math.min(1,dt*3.4)); H.pitch=lerp(H.pitch,H.finalPitch,Math.min(1,dt*3)); var dd=Math.abs(((H.finalYaw-H.yaw)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI); if(dd<0.02) H.finalYaw=null; } }
  var K=H.keys,f=-H.joy.y,s=H.joy.x; if(K['w']||K['arrowup']||K['ㅈ']) f+=1; if(K['s']||K['arrowdown']||K['ㄴ']) f-=1; if(K['a']||K['ㅁ']) s-=1; if(K['d']||K['ㅇ']) s+=1;
  if(K['arrowleft']) H.turn=lerp(H.turn||0,1.9,Math.min(1,dt*8)); else if(K['arrowright']) H.turn=lerp(H.turn||0,-1.9,Math.min(1,dt*8)); else H.turn=lerp(H.turn||0,0,Math.min(1,dt*10)); H.yaw+=H.turn*dt;
  if(H.lookX||H.lookY){ var lk=1-Math.exp(-dt*22),ax=(H.lookX||0)*lk,ay=(H.lookY||0)*lk; H.yaw+=ax; var np=H.pitch+ay,pm=H.pitchMax||0.85; H.pitch=clamp(np,-0.85,pm); H.lookX-=ax; H.lookY=(np<-0.85||np>pm)?0:H.lookY-ay; if(Math.abs(H.lookX)<1e-4) H.lookX=0; if(Math.abs(H.lookY)<1e-4) H.lookY=0; }
  if(!H.dragging&&Math.abs(H.yawV)>0.01){ H.yaw+=H.yawV*dt; H.yawV*=Math.exp(-dt*4.4); }
  /* 걸음에 무게가 실리게: 천천히 출발하고 천천히 멈춘다 */
  var raw0=Math.min(1,Math.sqrt(f*f+s*s)),mag=raw0<0.1?0:Math.pow((raw0-0.1)/0.9,1.3),sp=(K['shift']?4.4:3.1); H.vx=H.vx||0; H.vz=H.vz||0; var tx=0,tz=0;
  if(mag>0.02){ H.path=[]; H.finalYaw=null; H.markerT=0; var n=Math.sqrt(f*f+s*s),sy=Math.sin(H.yaw),cy=Math.cos(H.yaw); tx=(sy*f-cy*s)/n*mag*sp; tz=(cy*f+sy*s)/n*mag*sp; }
  var ac=1-Math.exp(-dt*(mag>0.02?5.5:6.5)); H.vx+=(tx-H.vx)*ac; H.vz+=(tz-H.vz)*ac; if(Math.abs(H.vx)+Math.abs(H.vz)>0.01) tryMove(H.vx*dt,H.vz*dt);
  updateFloorState();
  ROOMS.forEach(function(r){ var d=H.doors[r.id]; if(!d) return; var p=PLAN[r.id],q=Math.hypot(H.pos.x-p.doorX,H.pos.z-3),want=((currentFloorNum()===p.floor&&q<1.75)||d.wantOpen)?1:0; if(q>3.2&&!H.path.length) d.wantOpen=false; if(q>3.2&&H.zone===r.id) d.wantOpen=false; var was=d.openT; d.openT=clamp(d.openT+(want?dt*2.2:-dt*1.5),0,1); if(was===0&&d.openT>0) sfx('latch',0.6); var e=d.openT*d.openT*(3-2*d.openT); d.hinge.rotation.y=-e*1.82; d.glow.material.opacity=(0.12+0.4*e)*LIGHT[currentPhase()].glow; });
  if(H.dollyVel&&Math.abs(H.dollyVel)>0.015){ (window.dollyMove||tryMove)(Math.sin(H.yaw)*H.dollyVel*dt,Math.cos(H.yaw)*H.dollyVel*dt); H.dollyVel*=Math.exp(-dt*7); } else H.dollyVel=0;
  var tf=(H.baseFov||62)-clamp(H.dollyVel||0,-4.6,4.6)*1.35; if(Math.abs(H.camera.fov-tf)>0.02){ H.camera.fov=lerp(H.camera.fov,tf,Math.min(1,dt*7)); H.camera.updateProjectionMatrix(); }
  if(H.dust){ H.dust.rotation.y=t*0.006; H.dust.material.opacity=0.42; H.dust.material.size=0.035; }
  if(H.fire&&H.roomShown.awareness){ H.fire.forEach(function(m,i){ var fl=1+Math.sin(t*9+i*1.7)*0.16+Math.sin(t*23+i)*0.07; m.scale.set(1,fl,1); m.rotation.y=t*2+i; }); H.fireLight.intensity=7+Math.sin(t*11)*1.2+Math.sin(t*27)*0.6; } else if(H.fireLight) H.fireLight.intensity=0;
  if(window.GARDENFX) GARDENFX.frame(dt,t); updateZone(false); placeLights(); tuneLights(dt); updateWindows(dt,t);
  var moved=Math.hypot(H.pos.x-ox,H.pos.z-oz)/Math.max(dt,0.001); H.pace=lerp(H.pace||0,Math.min(1,moved/2.6),Math.min(1,dt*7)); var pb=H.bob; H.bob+=moved*dt*1.62; if(Math.floor(H.bob)!==Math.floor(pb)&&H.pace>0.3) sfx('step',0.5+H.pace*0.3);
  var gy=groundY(); if(H.camY==null) H.camY=gy+1.56; H.camY=lerp(H.camY,gy+(H.eye||1.56),Math.min(1,dt*(H.eye?2.2:7)));
  var amp=reducedMotion?0:H.pace,by=-Math.abs(Math.sin(H.bob*Math.PI))*0.017*amp,bx=Math.sin(H.bob*Math.PI)*0.007*amp,yaw=H.yaw+H.gyroYaw,pitch=clamp(H.pitch+H.gyroPitch,-0.95,H.pitchMax||0.95);
  var C=H.camera; C.position.set(H.pos.x-Math.cos(yaw)*bx,H.camY+by,H.pos.z+Math.sin(yaw)*bx); C.lookAt(C.position.x+Math.sin(yaw)*Math.cos(pitch),C.position.y+Math.sin(pitch),C.position.z+Math.cos(yaw)*Math.cos(pitch));
  H.followLight.position.set(H.pos.x+Math.sin(yaw)*0.6,H.camY+0.8,H.pos.z+Math.cos(yaw)*0.6); guide(dt,t,yaw,gy);
  if(H.markerT>0){ H.markerT-=dt*(H.path.length?0:2.4); var u=Math.max(0,Math.min(1,H.markerT)); H.marker.material.opacity=0.85*u; var z=1+Math.sin(t*5)*0.09; H.marker.scale.set(z,z,z); } else H.marker.material.opacity=0;
  if(H.shadowDirty>0){ H.renderer.shadowMap.needsUpdate=true; H.shadowDirty--; }
  H.paintMat.uniforms.time.value=t; H.renderer.setRenderTarget(H.paintRT); H.renderer.render(H.scene,C); H.renderer.setRenderTarget(null); H.renderer.render(H.paintScene,H.paintCam); projectLabels();
};
/* 각도 차이(-π..π) */
function angDiff(a,b){ var d=(b-a)%(Math.PI*2); if(d>Math.PI) d-=Math.PI*2; if(d<-Math.PI) d+=Math.PI*2; return d; }
/* 걷는 길을 따라 d미터 앞의 점: 미리 그쪽을 바라보면 모퉁이에서 고개가 자연스럽게 먼저 돈다 */
function lookAhead(d){ var x=H.pos.x,z=H.pos.z,left=d; for(var i=0;i<H.path.length;i++){ var w=H.path[i],sx=w.x-x,sz=w.z-z,l=Math.hypot(sx,sz); if(l>=left&&l>1e-6) return {x:x+sx/l*left,z:z+sz/l*left}; left-=l; x=w.x; z=w.z; } var lw=H.path[H.path.length-1]||H.pos; if(Math.hypot(lw.x-H.pos.x,lw.z-H.pos.z)<0.4) return {x:H.pos.x+Math.sin(H.yaw),z:H.pos.z+Math.cos(H.yaw)}; return lw; }
/* 앞서 가는 작은 불빛 */
function guide(dt,t,yaw,gy){
  var g=H.guide,tx,ty,tz; if(H.path.length){ var w=H.path[0],d=Math.hypot(w.x-H.pos.x,w.z-H.pos.z),n=H.path[1],k=Math.min(1,1.9/Math.max(d,0.01)); tx=H.pos.x+(w.x-H.pos.x)*k; tz=H.pos.z+(w.z-H.pos.z)*k; if(d<1.9&&n){ var q=Math.hypot(n.x-w.x,n.z-w.z)||1,r=Math.min(1,(1.9-d)/q); tx=w.x+(n.x-w.x)*r; tz=w.z+(n.z-w.z)*r; } ty=gy+1.32; }
  else { tx=H.pos.x+Math.sin(yaw+0.36)*1.7; tz=H.pos.z+Math.cos(yaw+0.36)*1.7; ty=gy+1.62; }
  ty+=Math.sin(t*1.7)*0.06; tx+=Math.sin(t*0.8)*0.07; if(!H.guidePos||Math.hypot(H.guidePos.x-tx,H.guidePos.z-tz)>6) H.guidePos={x:tx,y:ty,z:tz}; var e=Math.min(1,dt*2.6),G=H.guidePos; G.x+=(tx-G.x)*e; G.y+=(ty-G.y)*e; G.z+=(tz-G.z)*e; g.position.set(G.x,G.y,G.z); var pu=1+Math.sin(t*3.1)*0.08; g.children[0].scale.set(0.26*pu,0.26*pu,1); g.children[0].material.opacity=0.18+0.3*LIGHT[currentPhase()].glow;
}

/* ---------- 만지기: 둘러보기, 눌러서 걷기, 커튼 잡아끌기 ---------- */
bindStageInput=function(){
  var stage=document.getElementById('stage'),ptr={},drag=null,pinch=null,cloth=null;
  function list(){ return Object.keys(ptr).map(function(k){return ptr[k];}); }
  function ray(e){ var r=stage.getBoundingClientRect(),q=new THREE.Raycaster(); q.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1),H.camera); return q; }
  stage.addEventListener('gesturestart',function(e){ e.preventDefault(); });
  stage.addEventListener('pointerdown',function(e){
    if(e.target.closest&&e.target.closest('button,input,.drawer,.joy,.play-panel,.sand-panel,.lock-panel,.item-card,a')) return; audio(); ptr[e.pointerId]={x:e.clientX,y:e.clientY}; var L=list();
    if(L.length===2){ drag=null; if(cloth){ cloth.w.grab=null; cloth=null; } H.dragging=false; H.path=[]; H.finalYaw=null; pinch={dist:Math.hypot(L[0].x-L[1].x,L[0].y-L[1].y),cx:(L[0].x+L[1].x)/2,cy:(L[0].y+L[1].y)/2}; H.dragMoved=true; return; }
    if(L.length!==1) return; H.yawV=0; drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,moved:false,id:e.pointerId,t:performance.now(),touch:e.pointerType!=='mouse'};
    var w=H.gl&&H.windows[H.zone]; if(w&&!H.moveMode){ var h=ray(e).intersectObjects([w.curtainL,w.curtainR],false)[0]; if(h&&h.distance<7){ var c=h.object.userData.cloth,a=new THREE.Vector3(-1,0,0.3),b=new THREE.Vector3(1,0,0.3); w.g.localToWorld(a); w.g.localToWorld(b); a.project(H.camera); b.project(H.camera); cloth={w:w,c:c,id:e.pointerId,px:(b.x-a.x)/2*stage.clientWidth/2,p0:c.p,x:e.clientX,pull:false}; } }
  });
  stage.addEventListener('pointermove',function(e){
    if(!ptr[e.pointerId]){ if(e.pointerType==='mouse'&&H.gl&&!H.hoverWait&&H.windows[H.zone]){ H.hoverWait=true; setTimeout(function(){ H.hoverWait=false; },120); var hw=H.windows[H.zone],hh=ray(e).intersectObjects([hw.curtainL,hw.curtainR],false)[0]; stage.style.cursor=hh&&hh.distance<7?'ew-resize':''; } return; }
    ptr[e.pointerId]={x:e.clientX,y:e.clientY}; var L=list();
    if(pinch&&L.length>=2){ var d=Math.hypot(L[0].x-L[1].x,L[0].y-L[1].y),cx=(L[0].x+L[1].x)/2,cy=(L[0].y+L[1].y)/2; if(pinch.dist>8&&d>8) H.dollyVel=clamp((H.dollyVel||0)+Math.log(d/pinch.dist)*40,-6,6); H.lookX=(H.lookX||0)-(cx-pinch.cx)*0.0008; H.lookY=(H.lookY||0)-(cy-pinch.cy)*0.0006; pinch={dist:d,cx:cx,cy:cy}; return; }
    if(!drag||e.pointerId!==drag.id) return; var dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>(drag.touch?9:5)){ drag.moved=true; H.dragMoved=true; if(cloth&&Math.abs(e.clientX-drag.sx)>Math.abs(e.clientY-drag.sy)*0.8){ cloth.pull=true; cloth.w.grab=cloth.c; cloth.w.target=null; } else cloth=null; if(!cloth){ H.path=[]; H.finalYaw=null; H.markerT=0; H.dragging=true; } }
    if(cloth&&cloth.pull){ var span=Math.max(60,Math.abs(cloth.px)),sg=(cloth.px>=0?1:-1)*cloth.c.side; cloth.c.want=clamp(cloth.p0+sg*(e.clientX-cloth.x)/span/0.80,0,1); drag.x=e.clientX; drag.y=e.clientY; return; }
    if(drag.moved){ var now=performance.now(),q=drag.touch?0.0052:0.0036,ddt=Math.max(0.006,(now-drag.t)/1000); drag.t=now; H.lookX=(H.lookX||0)-dx*q; H.lookY=(H.lookY||0)-dy*q*0.8; H.yawV=H.yawV*0.6+clamp(-dx*q/ddt,-3.4,3.4)*0.4; }
    drag.x=e.clientX; drag.y=e.clientY;
  });
  function end(e){
    if(!ptr[e.pointerId]) return; var was=!!pinch; delete ptr[e.pointerId]; if(list().length<2) pinch=null; var dragged=drag&&drag.moved;
    if(cloth&&cloth.id===e.pointerId){ if(cloth.pull){ var w=cloth.w; w.grab=null; var op=(w.curtains[0].p+w.curtains[1].p)/2; if(w.state!==2) w.state=op>0.42?1:0; winLabel(H.zone); var cue=document.getElementById('sceneCue'); if(cue) cue.textContent=op>0.42?'커튼이 걷혔어요. 창문을 누르면 열려요':'커튼을 잡고 옆으로 끌어 보세요'; } cloth=null; }
    if(drag&&drag.id===e.pointerId){ if(performance.now()-drag.t>90) H.yawV=0; drag=null; H.dragging=false; } setTimeout(function(){H.dragMoved=false;},90);
    if(!was&&!dragged&&e.type==='pointerup'&&H.gl) tap(e);
  }
  /* 걸어 들어가는 동안 이름표가 움직여 살짝 빗나가도, 방금 있던 자리를 누른 것이면 놀이를 연다 */
  function nearPlay(e){ var r=stage.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,n=performance.now(); return H.doorEls.some(function(o){ return o.kind==='play'&&o.room===H.zone&&(o.trail||[]).some(function(p){ return n-p[0]<600&&Math.abs(p[1]-x)<85&&Math.abs(p[2]-y)<50; }); }); }
  function tap(e){
    if(!H.moveMode&&nearPlay(e)){ openPlay(H.zone); return; }
    if(H.moveMode){ var mm=H.moveMode; H.moveMode=null; placeFromDrop(mm.zone,mm.it,mm.k,e.clientX,e.clientY); return; }
    var r=ray(e),T=[]; Object.keys(H.doors).forEach(function(id){ if(PLAN[id].floor===currentFloorNum()) T.push(H.doors[id].panel); }); var w=H.windows[H.zone]; if(w) T.push(w.curtainL,w.curtainR);
    var solid=[]; if(H.roomObjs[H.zone]) solid=r.intersectObjects(H.roomObjs[H.zone],true).filter(function(h){ return h.object.isMesh&&!h.object.material.transparent; });
    var h=r.intersectObjects(T,false)[0],near=solid[0]; if(h&&near&&near.distance<h.distance-0.05&&!near.object.userData.windowRoom) h=null;
    if(h){ var u=h.object.userData; if(u.doorRoom){ H.tapWalk=false; if(H.zone===u.doorRoom) exitRoom(); else goToRoom(roomIdxById(u.doorRoom)); return; } if(u.windowRoom){ toggleWindow(u.windowRoom); return; } }
    var o=r.ray.origin,d=r.ray.direction,gy=groundY(),pl=PLAYS[H.zone];
    if(near&&pl){ var c=near.point; if(Math.hypot(c.x-(pl.tx!=null?pl.tx:pl.x),c.z-pl.z)<(H.zone==='sense'?1.35:0.95)&&c.y>gy+0.15){ openPlay(H.zone); return; } }
    if(w&&d.x<-0.05){ var tw=(PLAN[H.zone].cx-PLAN[H.zone].half-o.x)/d.x,wy=o.y+d.y*tw-gy,wz=o.z+d.z*tw; if(tw>0&&Math.abs(wz-7.9)<1&&wy>1.1&&wy<3.6&&(!near||near.distance>tw-0.5)){ toggleWindow(H.zone); return; } }
    var p=null; if(d.y<-0.02){ var t=(gy-o.y)/d.y; if(t<(H.zone==='garden'?24:16)) p={x:o.x+d.x*t,z:o.z+d.z*t}; } if(near&&(!p||near.distance<Math.hypot(p.x-o.x,p.z-o.z,gy-o.y)-0.1)) p={x:near.point.x-d.x*0.5,z:near.point.z-d.z*0.5}; if(!p) return;
    if(H.zone==='garden'){ p.x=clamp(p.x,GARDEN.x1+0.6,-13.3); p.z=clamp(p.z,GARDEN.z1+0.6,GARDEN.z2-0.6); } else if(PLAN[H.zone]){ var P=PLAN[H.zone]; if(p.z<3.2&&Math.abs(p.x-P.doorX)<0.8){ exitRoom(); return; } p.x=clamp(p.x,P.cx-P.half+0.45,P.cx+P.half-0.45); p.z=clamp(p.z,3.6,10.0); } else { p.x=clamp(p.x,-12.2,12.3); p.z=clamp(p.z,0.42,2.6); }
    H.tapWalk=true; setPath([p],null,-0.04); var E=H.path[H.path.length-1]; H.marker.position.set(E.x,gy+0.035,E.z); H.markerT=1;
  }
  stage.addEventListener('pointerup',end); stage.addEventListener('pointercancel',end);
  stage.addEventListener('wheel',function(e){ if(e.target.closest&&e.target.closest('.drawer,.sand-panel,.play-panel')) return; e.preventDefault(); H.dollyVel=clamp((H.dollyVel||0)+(e.deltaY<0?1.5:-1.5),-4.6,4.6); H.path=[]; H.finalYaw=null; },{passive:false});
  var joy=document.getElementById('joy'),knob=document.getElementById('joyKnob'),mv=document.getElementById('moveToggle'),jid=null;
  function show(on){ stage.classList.toggle('move-on',on); if(mv){ mv.setAttribute('aria-pressed',on?'true':'false'); mv.textContent=on?'접기':'이동'; } }
  if(mv) mv.onclick=function(){ DECO.joy=!stage.classList.contains('move-on'); saveDeco(); show(DECO.joy); }; show(DECO.joy!==false);
  /* 엄지가 닿은 곳이 곧 가운데: 어디를 눌러도 그 자리에서 부드럽게 밀린다 */
  var org=null;
  function set(e){ var r=joy.getBoundingClientRect(),c0x=r.left+r.width/2,c0y=r.top+r.height/2,ox=org?org.x:c0x,oy=org?org.y:c0y,m=r.width/2-8,dx=e.clientX-ox,dy=e.clientY-oy,l=Math.sqrt(dx*dx+dy*dy); if(l>m){ dx*=m/l; dy*=m/l; } H.joy.x=dx/m; H.joy.y=dy/m; knob.style.transition='none'; knob.style.transform='translate(calc(-50% + '+(ox-c0x+dx)+'px),calc(-50% + '+(oy-c0y+dy)+'px))'; }
  joy.addEventListener('pointerdown',function(e){ audio(); jid=e.pointerId; joy.setPointerCapture(jid); H.path=[]; var r=joy.getBoundingClientRect(),k=r.width*0.2; org={x:clamp(e.clientX,r.left+r.width/2-k,r.left+r.width/2+k),y:clamp(e.clientY,r.top+r.height/2-k,r.top+r.height/2+k)}; set(e); e.preventDefault(); e.stopPropagation(); }); joy.addEventListener('pointermove',function(e){ if(e.pointerId===jid) set(e); });
  function off(e){ if(e.pointerId!==jid) return; jid=null; org=null; H.joy.x=0; H.joy.y=0; knob.style.transition='transform .22s cubic-bezier(.2,.8,.3,1)'; knob.style.transform='translate(-50%,-50%)'; } joy.addEventListener('pointerup',off); joy.addEventListener('pointercancel',off);
};
['goToRoom','exitRoom','goGarden','exitGarden','useStairs'].forEach(function(n){ var f=window[n]; window[n]=function(){ H.tapWalk=false; H.markerT=0; H.yawV=0; return f.apply(this,arguments); }; });
document.addEventListener('keydown',function(){ if(!overlay.hidden) audio(); });

/* ---------- 방 꾸미기 창, 방 이름 띄우기 ---------- */
var _rs=renderStage;
renderStage=function(){
  _rs(); var tw=document.getElementById('twBtn'),b=document.createElement('button'); b.type='button'; b.id='decoBtn'; b.textContent='방 꾸미기'; b.setAttribute('aria-expanded','false'); b.setAttribute('aria-controls','decoPanel'); tw.parentNode.appendChild(b);
  var p=document.createElement('div'); p.className='drawer tw-panel deco-panel'; p.id='decoPanel'; p.hidden=true; p.setAttribute('role','dialog'); p.setAttribute('aria-label','방 꾸미기'); document.getElementById('stage').appendChild(p);
  var n=document.createElement('div'); n.className='room-title'; n.id='roomTitle'; n.setAttribute('aria-hidden','true'); document.getElementById('stage').appendChild(n);
  var twp=document.getElementById('twPanel'),old=tw.onclick; tw.onclick=function(){ p.hidden=true; b.setAttribute('aria-expanded','false'); old.call(tw); };
  b.onclick=function(){ p.hidden=!p.hidden; b.setAttribute('aria-expanded',p.hidden?'false':'true'); twp.hidden=true; tw.setAttribute('aria-expanded','false'); if(!p.hidden) renderDeco(); };
};
function applyDeco(id){
  if(!H.gl) return; if(id==='hall'){ H.hallMats.forEach(function(m){ m.map=paperTex(deco('hall')); m.needsUpdate=true; }); return; }
  var d=deco(id),m=H.decoMats[id]; if(!m) return; m.wall.map=paperTex(d); m.rug.map=rugTex(d.cloth); var w=H.windows[id]; w.cm.map=w.cm.emissiveMap=clothTex(d.cloth); [m.wall,m.rug,w.cm].forEach(function(x){ x.needsUpdate=true; });
}
function renderDeco(){
  var p=document.getElementById('decoPanel'); if(!p||p.hidden) return; var id=PLAN[H.zone]?H.zone:'hall',cur=DECO.rooms[id]||{};
  function sw(key,arr){ return '<div class="deco-row" role="group">'+arr.map(function(a){ var c=a[0]||ROOM_BASE[id][key]; return '<button type="button" class="deco-sw'+((cur[key]||'')===a[0]?' on':'')+'" data-k="'+key+'" data-v="'+a[0]+'" style="--c:'+c+'" aria-label="'+a[1]+'" title="'+a[1]+'">'+(a[0]?'':'기본')+'</button>'; }).join('')+'</div>'; }
  function ch(key,arr,now){ return '<div class="concept-tabs">'+arr.map(function(a){ return '<button type="button" data-k="'+key+'" data-v="'+a[0]+'" class="'+(now===a[0]?'on':'')+'">'+a[1]+'</button>'; }).join('')+'</div>'; }
  p.innerHTML='<h4>'+(id==='hall'?'복도':ZONE_NAMES[id])+' 꾸미기</h4><p class="tw-sub">고른 모습은 이 기기에만 남아요</p><b>벽 색</b>'+sw('wall',WALLS)+'<b>벽지 무늬</b>'+ch('pat',PATS,cur.pat||'')+(id==='hall'?'':'<b>커튼과 러그</b>'+sw('cloth',CLOTHS))+
   '<b>불빛</b>'+ch('lamp',LAMPS,DECO.lamp)+'<b>화면 느낌</b>'+ch('paint',[['0','또렷하게'],['0.8','붓결로']],String(DECO.paint))+'<b>발걸음과 커튼 소리</b>'+ch('step',[['1','켜기'],['0','끄기']],DECO.step?'1':'0')+'<div class="deco-foot"><button type="button" id="decoReset">이 방 처음 모습으로</button><button type="button" id="decoClose">닫기</button></div>';
  p.querySelectorAll('[data-k]').forEach(function(b){ b.onclick=function(){ var k=b.dataset.k,v=b.dataset.v; if(k==='lamp') DECO.lamp=v; else if(k==='paint') DECO.paint=+v; else if(k==='step') DECO.step=v==='1'; else { DECO.rooms[id]=DECO.rooms[id]||{}; if(v) DECO.rooms[id][k]=v; else delete DECO.rooms[id][k]; applyDeco(id); } saveDeco(); applyTimeWeather(); var y=p.scrollTop; renderDeco(); p.scrollTop=y; }; });
  document.getElementById('decoReset').onclick=function(){ delete DECO.rooms[id]; saveDeco(); applyDeco(id); renderDeco(); }; document.getElementById('decoClose').onclick=function(){ p.hidden=true; document.getElementById('decoBtn').setAttribute('aria-expanded','false'); };
}
var _uz=updateZone,titleT=0;
updateZone=function(force){ var z=H.zone,f=H.zoneFloor; _uz(force); if(H.zone===z&&H.zoneFloor===f&&!force) return; var db=document.getElementById('decoBtn'); if(db) db.style.display=H.zone==='garden'?'none':''; renderDeco();
  var el=document.getElementById('roomTitle'),r=PLAN[H.zone]&&ROOMS[roomIdxById(H.zone)]; if(!el) return; el.classList.remove('show'); clearTimeout(titleT); if(!r&&H.zone!=='garden') return; el.innerHTML='<b>'+(r?r.name:'정원')+'</b><span>'+(r?r.short:'집 밖의 방')+'</span>'; void el.offsetWidth; el.classList.add('show'); titleT=setTimeout(function(){ el.classList.remove('show'); },2600);
  if(H.windows&&H.windows[H.zone]) winLabel(H.zone); };
window.HOUSE={LIGHT:LIGHT,DECO:DECO,route:route};
})();

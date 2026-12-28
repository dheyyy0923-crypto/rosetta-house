/* 로제타의 집 — 휴대폰과 마음숲 틀 안에서 매끄럽게 (12-24)
   1. 길게 누르거나 문지를 때 파랗게 선택되는 것, 두 손가락 확대로 화면 전체가 커지는 것을 막는다
   2. 마음숲 틀 안에서는 방이나 놀이를 열 때 틀이 화면 안에 다 보이게 끌어온다
   3. 첫 화면의 정원 버튼과 정원 그림 자리
   4. 두 손가락으로 다가갈 때 벽에 코를 박지 않게
   5. 창문 앞에 서면 밖에 지어 둔 정원이 보인다
   6. 말하는 거울과 내 얼굴 사진 한 장 */
(function(){
var IN_FRAME=false; try{ IN_FRAME=window.top!==window.self; }catch(e){ IN_FRAME=true; }
if(IN_FRAME) document.documentElement.classList.add('in-frame');
function typing(t){ return !!(t&&t.closest&&t.closest('input,textarea,select,[contenteditable="true"],.mirror-photo img')); }

/* ---------- 1. 선택과 확대 막기 ---------- */
document.addEventListener('selectstart',function(e){ if(!typing(e.target)) e.preventDefault(); });
document.addEventListener('contextmenu',function(e){ if(!typing(e.target)) e.preventDefault(); });
['gesturestart','gesturechange','gestureend'].forEach(function(n){ document.addEventListener(n,function(e){ e.preventDefault(); },{passive:false}); });
document.addEventListener('touchmove',function(e){ if(e.touches&&e.touches.length>1) e.preventDefault(); },{passive:false});
/* 그림판·집 화면에서 길게 눌러도 아이폰이 선택이나 메뉴를 띄우지 않게(누르기·끌기는 그대로) */
document.addEventListener('touchstart',function(e){ var t=e.target; if(!t||!t.closest||typing(t)) return; if(t.closest('button,a,input,label,select,textarea,.drawer,.play-controls,.sand-tools,.bgm-player,.bgm-list,.mirror-photo')) return;
  if(t.tagName==='CANVAS'||(t.classList&&(t.classList.contains('stage')||t.classList.contains('play-stage')))) { if(e.cancelable) e.preventDefault(); } },{passive:false});
/* 두 번·세 번 빠르게 눌러 생기는 선택도 막는다 */
document.addEventListener('dblclick',function(e){ if(!typing(e.target)) e.preventDefault(); },{passive:false});
function clearSel(){ var s=window.getSelection&&window.getSelection(); if(!s||!s.rangeCount||s.isCollapsed) return; var n=s.anchorNode; n=n&&(n.nodeType===1?n:n.parentElement); if(typing(n)||typing(document.activeElement)) return; s.removeAllRanges(); }
document.addEventListener('selectionchange',clearSel);
document.addEventListener('touchend',function(){ setTimeout(clearSel,0); },{passive:true});
/* 혹시 남은 선택이 있으면 지운다 */
document.addEventListener('pointerup',function(e){ if(typing(e.target)) return; var s=window.getSelection&&window.getSelection(); if(s&&s.rangeCount&&!s.isCollapsed){ var a=document.activeElement; if(!typing(a)) s.removeAllRanges(); } },{passive:true});

/* ---------- 2. 마음숲 틀 안: 틀이 화면에 다 보이게 ---------- */
var endMark=document.createElement('i'); endMark.className='frame-end'; endMark.setAttribute('aria-hidden','true'); document.body.appendChild(endMark);
function fitFrame(){ if(!IN_FRAME) return; try{ endMark.scrollIntoView({block:'end',inline:'nearest',behavior:'smooth'}); }catch(e){ try{ endMark.scrollIntoView(false); }catch(x){} } }
window.fitFrame=fitFrame;
if(typeof openRoom==='function'){ var _or=openRoom; openRoom=function(){ var ov=document.getElementById('roomOverlay'),was=ov&&!ov.hidden, r=_or.apply(this,arguments); if(!was&&typeof hpush==='function') hpush('house'); setTimeout(fitFrame,60); return r; }; }
if(typeof openPlay==='function'){ var _op=openPlay; openPlay=function(){ var r=_op.apply(this,arguments); setTimeout(fitFrame,60); return r; }; }

/* ---------- 2-1. 뒤로 가기는 집 안에서 ----------
   방이나 놀이를 열 때 기록을 한 칸 남겨, 휴대폰의 뒤로 가기가 서사분석실을 떠나지 않고
   놀이 → 방 → 복도 → 집 밖(첫 화면) 순서로 한 걸음씩 돌아오게 한다 */
var HD=0, IGN=0, FROMPOP=false;
/* 닫자마자 다른 놀이를 열면(모래 → 오감 메모) 뒤로 가기와 새 기록이 엇갈려 사이트 밖으로 나가 버린다.
   그래서 뒤로 가기는 잠깐 모아 두었다가 하고, 그 사이 새로 열면 서로 지운다 */
var PEND=0,PT=0,WAITQ=[];
function hpush(tag){ if(PEND>0){ PEND--; HD++; try{ history.replaceState({rosetta:tag},''); }catch(e){} return; } if(IGN>0){ HD++; WAITQ.push(tag); return; } try{ history.pushState({rosetta:tag},''); HD++; }catch(e){} }
function hdrop(n){ n=Math.min(n,HD); if(n<=0) return; HD-=n; while(n>0&&WAITQ.length){ WAITQ.pop(); n--; } if(!n) return; PEND+=n; clearTimeout(PT); PT=setTimeout(function(){ var k=PEND; PEND=0; if(!k) return; IGN++; try{ history.go(-k); }catch(e){ IGN--; } },70); }
function playOpen(){ var p=document.querySelector('.play-panel:not([hidden])'); if(p) return true; var sp=document.getElementById('sandPanel'); return !!(sp&&!sp.hidden); }
window.addEventListener('popstate',function(){
  if(IGN>0){ IGN--; if(!IGN) WAITQ.splice(0).forEach(function(t){ try{ history.pushState({rosetta:t},''); }catch(e){} }); return; }
  if(HD>0) HD--;
  var ov=document.getElementById('roomOverlay'); FROMPOP=true;
  try{
    var sp=document.getElementById('sandPanel');
    if(document.querySelector('.play-panel:not([hidden])')&&typeof closePlay==='function') closePlay();
    else if(sp&&!sp.hidden&&typeof closeSand==='function') closeSand();
    else if(ov&&!ov.hidden){
      if(H.zone==='garden'&&typeof exitGarden==='function'){ exitGarden(); hpush('house'); }
      else if(PLAN[H.zone]&&typeof exitRoom==='function'){ exitRoom(); hpush('house'); }
      else closeRoom();
    }
  }catch(e){}
  FROMPOP=false;
});
['openPlay','openSand'].forEach(function(n){ if(typeof window[n]!=='function') return; var f=window[n]; window[n]=function(){ var was=playOpen(), r=f.apply(this,arguments); if(!was&&playOpen()) hpush('play'); return r; }; });
window.houseHistory=hpush; /* 나중에 불러온 놀이도 뒤로 가기에 잇는다 */
['closePlay','closeSand'].forEach(function(n){ if(typeof window[n]!=='function') return; var f=window[n]; window[n]=function(){ var was=playOpen(), r=f.apply(this,arguments); if(!FROMPOP&&was&&!playOpen()&&HD>1) hdrop(1); return r; }; });

/* ---------- 3. 첫 화면: 집 안으로, 정원으로 ---------- */
function roomIdx(id){ for(var i=0;i<ROOMS.length;i++) if(ROOMS[i].id===id) return i; return 0; }
function openGarden(el){
  if(IN_FRAME&&!window.__fullTried&&goFull('garden',function(){ window.__fullTried=true; openGarden(el); setTimeout(function(){ window.__fullTried=false; },1200); })) return;
  openRoom(roomIdx('understand'),el);
  if(typeof hideHouseIntro==='function'&&typeof introDone!=='undefined'&&introDone) hideHouseIntro();
  H.floor=1; H.zoneFloor=1; H.pos={x:-10.4,z:1.5}; H.yaw=-Math.PI/2; H.pitch=0;
  if(typeof updateZone==='function') updateZone(true);
  setTimeout(function(){ if(typeof goGarden==='function') goGarden(); },380);
}
window.openGarden=openGarden;
var hh=document.getElementById('heroHouse'), hg=document.getElementById('heroGarden');
if(hh) hh.onclick=function(){ openRoom(roomIdx('understand'),hh); };
if(hg) hg.onclick=function(){ openGarden(hg); };
/* 다섯 방 카드 곁에 정원 입구 카드 */
var row=document.getElementById('stairRow');
if(row&&!row.querySelector('.rc-garden')){
  var gc=document.createElement('button'); gc.type='button'; gc.className='step rc rc-garden'; gc.style.setProperty('--c','#5f9a5a'); gc.setAttribute('aria-label','정원으로 산책 가기. 산책길과 꽃밭, 새와 하늘이 있는 집 밖의 방');
  gc.innerHTML='<span class="rc-img" aria-hidden="true" style="background-image:url(assets/mansion.webp)"></span><span class="rc-shade" aria-hidden="true"></span>'+
    '<span class="rc-txt"><span class="rc-floor">집 밖</span><h3>정원</h3><p>산책길과 꽃밭, 새와 하늘</p><span class="go">정원으로 산책 가기 →</span></span>';
  gc.onclick=function(){ openGarden(gc); }; row.appendChild(gc);
}
/* 첫 화면 집 그림의 꽃밭 자리도 정원 입구 */
var mz=document.getElementById('mansion');
if(mz&&!mz.querySelector('.garden-spot')){
  var gs=document.createElement('button'); gs.type='button'; gs.className='hotspot garden-spot'; gs.setAttribute('aria-label','정원으로 산책 가기');
  gs.style.left='22%'; gs.style.top='79%'; gs.style.width='56%'; gs.style.height='13%'; gs.innerHTML='<span>정원</span>';
  gs.onclick=function(){ openGarden(gs); }; mz.appendChild(gs);
}

/* ---------- 4. 두 손가락으로 다가갈 때 벽 앞에서 멈춘다 ---------- */
window.dollyMove=function(dx,dz){
  if(!H||!H.pos) return;
  var d=Math.hypot(dx,dz); if(d<1e-6) return;
  var ux=dx/d,uz=dz/d,x=H.pos.x,z=H.pos.z;
  /* 가는 쪽으로 0.38m 앞이 벽에 닿으면(벽까지 약 0.7m) 더 다가가지 않는다 */
  if(typeof collides==='function'&&collides(x+ux*0.38,z+uz*0.38)&&!collides(x,z)){ H.dollyVel=0; return; }
  tryMove(dx,dz);
};

/* ---------- 5. 창문 밖에 정원이 보인다 ----------
   창 바깥 판을 '뚫린 창'처럼 만든다. 지금 내 눈(카메라)을 집 서쪽 바깥벽으로 옮겨 그 자리에서 본 정원을
   그대로 그려 창 모양에만 비춘다. 그래서 창 앞에 다가가 고개를 돌리면 밖이 진짜처럼 따라 움직인다 */
var EDGE=-13.2;
function winPlane(w){
  if(w._outPlane!==undefined) return w._outPlane; w._outPlane=null;
  if(!w.g) return null;
  w.g.children.forEach(function(m){ if(!w._outPlane&&m.isMesh&&m.geometry&&m.geometry.parameters&&Math.abs(m.geometry.parameters.width-1.78)<0.01&&Math.abs(m.geometry.parameters.height-2.3)<0.01) w._outPlane=m; });
  return w._outPlane;
}
function portal(){
  if(H.winMat) return H.winMat;
  H.winRT=new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType});
  H.winMat=new THREE.ShaderMaterial({uniforms:{t:{value:H.winRT.texture},res:{value:new THREE.Vector2(2,2)}},
    vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D t;uniform vec2 res;void main(){gl_FragColor=vec4(texture2D(t,gl_FragCoord.xy/res).rgb,1.);}',
    toneMapped:false,fog:false});
  H.winCam=new THREE.PerspectiveCamera(62,1,0.05,140);
  return H.winMat;
}
var GV={t:0,fail:false,room:''};
function gardenView(id){
  var w=H.windows&&H.windows[id], G=H.garden; if(!w||!G||!G.g||GV.fail||!H.paintMat||!H.gardenReady) return;
  var pl=winPlane(w); if(!pl) return;
  try{
    var R=H.renderer, M=portal(), res=H.paintMat.uniforms.resolution.value;
    var rw=Math.max(2,Math.round(res.x*0.6)), rh=Math.max(2,Math.round(res.y*0.6));
    if(H.winRT.width!==rw||H.winRT.height!==rh) H.winRT.setSize(rw,rh);
    M.uniforms.res.value.copy(res);
    if(pl.material!==M){ pl.userData.paint=pl.material; pl.material=M; }
    var p=PLAN[id], wallX=p.cx-p.half, P=H.winCam, C=H.camera;
    P.fov=C.fov; P.aspect=C.aspect; P.near=0.05; P.far=140; P.updateProjectionMatrix();
    P.position.copy(C.position); P.position.x+=EDGE-wallX; P.quaternion.copy(C.quaternion);
    /* 어느 방 창문이든 높은 곳에서 정원 전체를 내려다보는 풍경: 눈을 9m 위로 올리고 아래로 숙인다.
       창 안에는 하늘이나 집 대신 정원만 가득 보인다 */
    P.position.y=9.2; P.position.x=Math.min(P.position.x,EDGE-0.6); P.rotateX(-0.82);
    P.updateMatrixWorld(true);
    var vis=G.g.visible, L=H.lights||{}, hemi=L.hemi, amb=L.amb, hi=hemi?hemi.intensity:0, ai=amb?amb.intensity:0, gd=H.guide&&H.guide.visible, mk=H.marker&&H.marker.visible, hid=[];
    /* 창밖에는 정원만 보인다. 집 안의 가구와 벽까지 다시 그리지 않게 잠깐 숨긴다 */
    if(H.notGarden==null||H.notGardenN!==H.scene.children.length){ H.notGardenN=H.scene.children.length; H.notGarden=H.scene.children.filter(function(o){ if(o===G.g) return false; var lit=false; o.traverse(function(q){ if(q.isLight) lit=true; }); return !lit&&o.type!=='Object3D'; }); }
    H.notGarden.forEach(function(o){ if(o.visible){ o.visible=false; hid.push(o); } });
    G.g.visible=true; if(hemi) hemi.intensity=Math.max(hi*1.6,0.95); if(amb) amb.intensity=Math.max(ai,0.35); if(H.guide) H.guide.visible=false; if(H.marker) H.marker.visible=false;
    var prev=R.getRenderTarget(); R.setRenderTarget(H.winRT); R.render(H.scene,P); R.setRenderTarget(prev);
    hid.forEach(function(o){ o.visible=true; });
    G.g.visible=vis; if(hemi) hemi.intensity=hi; if(amb) amb.intensity=ai; if(H.guide) H.guide.visible=gd; if(H.marker) H.marker.visible=mk;
  }catch(e){ GV.fail=true; if(pl&&pl.userData.paint) pl.material=pl.userData.paint; }
}
if(typeof disposeGL==='function'){ var _dg=disposeGL; disposeGL=function(){ if(H.winRT){ try{ H.winRT.dispose(); if(H.winMat) H.winMat.dispose(); }catch(e){} } H.winRT=null; H.winMat=null; H.notGarden=null; GV.room=''; return _dg.apply(this,arguments); }; }
if(typeof updateWindows==='function'){
  var _uw=updateWindows;
  updateWindows=function(dt,t){
    _uw(dt,t);
    if(!H.gl||!H.windows) return;
    var id=H.zone, w=H.windows[id]; if(!w){ GV.room=''; return; }
    var p=PLAN[id], d=Math.hypot(H.pos.x-(p.cx-p.half),H.pos.z-7.9), west=Math.sin(H.yaw)<0.15;
    GV.t-=dt; if(GV.room!==id){ GV.room=id; GV.t=0; }
    /* 창을 바라볼 때는 매 장면, 아니면 가끔 */
    var key=H.pos.x.toFixed(2)+H.pos.z.toFixed(2)+H.yaw.toFixed(3)+H.pitch.toFixed(3), shut=w.openT<0.03&&w.state===0;
    if(shut?GV.t<=0:(west&&d<7&&(key!==GV.key||GV.t<=1.12))||GV.t<=0){ gardenView(id); GV.key=key; GV.t=1.2; }
  };
}
/* 창문을 활짝 열면 창 앞으로 걸어가 밖을 바라본다 */
if(typeof toggleWindow==='function'){
  var _tw=toggleWindow;
  toggleWindow=function(id){
    var r=_tw.apply(this,arguments), w=H.windows&&H.windows[id];
    if(H.gl&&w&&w.state===2&&PLAN[id]&&typeof setPath==='function'){
      var p=PLAN[id]; setPath([{x:p.cx-p.half+0.72,z:7.9}],-Math.PI/2,-0.06);
      var cue=document.getElementById('sceneCue'); if(cue) cue.textContent='창가에 섰어요. 높은 곳에서 정원을 내려다봐요. 화면을 밀어 둘러보세요';
    }
    return r;
  };
}

/* ---------- 6. 말하는 거울 ---------- */
var QS=['오늘은 어땠어요?','나를 보니 어떤 느낌이 드나요?','나를 보니까 어떤 생각이 드나요?','오늘 하루도 잘 지냈나요?','오늘 하루도 잘 살았나요?','아쉬웠다면 어떤 부분이 아쉬웠나요?',
  '거울 속 내 표정에는 어떤 마음이 보이나요?','오늘 나를 웃게 한 순간은 언제였나요?','지금의 나에게 해 주고 싶은 말이 있나요?','내 얼굴에서 오늘 가장 마음에 드는 곳은 어디인가요?'];
/* 거울 목소리는 처음엔 꺼 둔다. '거울 목소리 듣기'를 눌렀을 때만 소리 내어 말한다(글로는 늘 보인다) */
var TALK={on:false,i:0,timer:0,live:false,voice:null,unlocked:false,saying:false};
var SS=window.speechSynthesis||null;
function pickVoice(){
  if(!SS) return null; var vs=SS.getVoices()||[], ko=vs.filter(function(v){ return /^ko/i.test(v.lang||''); });
  if(!ko.length) return null;
  var male=/minsu|injoon|jinho|hyunsu|male|남성|남자/i, fem=/yuna|유나|sora|소라|heami|sunhi|선희|jimin|female|여성|여자|google/i;
  var good=ko.filter(function(v){ return fem.test(v.name)&&!male.test(v.name)||/female/i.test(v.name); });
  var any=ko.filter(function(v){ return !male.test(v.name); });
  /* 폰에 내려받은 고품질 목소리(아이폰 '프리미엄·향상된' 유나 등)가 있으면 그 목소리를 먼저: 훨씬 사람처럼 들린다 */
  var hq=/premium|프리미엄|enhanced|향상|고품질|natural|neural/i, best=good.filter(function(v){ return hq.test(v.name); })[0]||any.filter(function(v){ return hq.test(v.name); })[0];
  return best||good[0]||any[0]||ko[0];
}
if(SS){ TALK.voice=pickVoice(); try{ SS.addEventListener('voiceschanged',function(){ TALK.voice=pickVoice(); }); }catch(e){} }
/* 아이폰은 첫 말을 터치 안에서 해야 그 뒤에도 말할 수 있다 */
function unlockVoice(){ if(!SS||TALK.unlocked) return; try{ var u=new SpeechSynthesisUtterance(' '); u.volume=0; u.lang='ko-KR'; SS.speak(u); TALK.unlocked=true; }catch(e){} }
document.addEventListener('click',function(e){ if(e.target.closest&&e.target.closest('#mirrorCam,#mirrorFace,[data-cam],.mirror-acts,[data-play-open],.pin')) unlockVoice(); },true);
function stageEl(){ var c=document.getElementById('mirrorCanvas'); return c&&c.parentElement; }
function ui(){
  var st=stageEl(); if(!st) return null;
  var say=st.querySelector('.mirror-say');
  if(!say){
    say=document.createElement('div'); say.className='mirror-say'; say.hidden=true; say.setAttribute('aria-live','polite'); st.appendChild(say);
    var acts=document.createElement('div'); acts.className='mirror-acts'; acts.hidden=true;
    acts.innerHTML='<button type="button" data-ma="snap"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg><span>사진 찍기</span></button>'+
      '<button type="button" data-ma="next"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14v10H9l-4 4z"/></svg><span>다른 질문</span></button>'+
      '<button type="button" data-ma="voice" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 10v4h3l4 4V6L8 10zM15 9c1.5 2 1.5 4 0 6"/></svg><span>거울 목소리 듣기</span></button>';
    st.appendChild(acts);
    acts.querySelector('[data-ma="snap"]').onclick=snap;
    acts.querySelector('[data-ma="next"]').onclick=function(){ unlockVoice(); ask(true); };
    acts.querySelector('[data-ma="voice"]').onclick=function(){ TALK.on=!TALK.on; if(!TALK.on&&SS){ SS.cancel(); duck(false); } voiceUI(); if(TALK.on){ unlockVoice(); ask(false,true); } };
    var ph=document.createElement('div'); ph.className='mirror-photo'; ph.hidden=true; ph.setAttribute('role','dialog'); ph.setAttribute('aria-label','찍은 내 얼굴 사진'); st.appendChild(ph);
  }
  return {say:say,acts:st.querySelector('.mirror-acts'),photo:st.querySelector('.mirror-photo')};
}
function voiceUI(){ var st=stageEl(), b=st&&st.querySelector('[data-ma="voice"]'); if(!b) return; b.classList.toggle('on',TALK.on); b.setAttribute('aria-pressed',TALK.on?'true':'false'); b.querySelector('span').textContent=TALK.on?'거울 목소리 끄기':'거울 목소리 듣기'; }
function duck(on){ if(window.__bgmDuck) window.__bgmDuck(on); }
function caption(t){ var u=ui(); if(!u) return; u.say.innerHTML='<small>거울이 묻습니다</small>'+t; u.say.hidden=false; }
function speak(t,then){
  caption(t);
  if(!TALK.on||!SS){ TALK.timer=setTimeout(then||function(){},9000); return; }
  try{
    SS.cancel();
    /* 차분하게: 조금 느리고 낮게, 문장마다 숨을 한 번 쉬듯 끊어서 말한다 */
    var parts=(t.match(/[^.?!]+[.?!]*/g)||[t]).map(function(x){ return x.trim(); }).filter(Boolean), n=parts.length;
    var done=false; function fin(){ if(done) return; done=true; TALK.saying=false; duck(false); clearTimeout(TALK.timer); TALK.timer=setTimeout(then||function(){},8500); }
    parts.forEach(function(p,i){
      var u=new SpeechSynthesisUtterance(p); u.lang='ko-KR'; if(TALK.voice) u.voice=TALK.voice; u.rate=0.84; u.pitch=0.95; u.volume=1;
      if(i===0) u.onstart=function(){ TALK.saying=true; duck(true); };
      if(i===n-1){ u.onend=fin; } u.onerror=fin;
      if(i>0){ var gap=new SpeechSynthesisUtterance(' '); gap.lang='ko-KR'; gap.volume=0; gap.rate=0.5; SS.speak(gap); }
      SS.speak(u);
    });
    /* 말이 시작되지 않는 브라우저에서도 다음 질문으로 넘어가게 */
    clearTimeout(TALK.timer); TALK.timer=setTimeout(fin,Math.max(6000,t.length*480));
  }catch(e){ TALK.timer=setTimeout(then||function(){},9000); }
}
function ask(manual,again){
  if(!TALK.live) return; clearTimeout(TALK.timer);
  if(!again&&manual) TALK.i=(TALK.i+1)%QS.length;
  var q=QS[TALK.i];
  /* 처음 여섯 질문은 차례로 저절로 묻고, 그 뒤로는 '다른 질문'을 누를 때 묻는다 */
  speak(q,function(){ if(!TALK.live) return; if(TALK.i<5){ TALK.i++; ask(false,true); } });
}
function talkStart(){
  var u=ui(); if(!u) return; TALK.live=true; TALK.i=0; u.acts.hidden=false; talkBtn();
  var sb=u.acts.querySelector('[data-ma="snap"]'); if(sb) sb.hidden=!(typeof CAM!=='undefined'&&CAM.on);
  clearTimeout(TALK.timer);
  TALK.timer=setTimeout(function(){ if(!TALK.live) return; speak('안녕하세요. 거울이에요. '+QS[0],function(){ if(TALK.live){ TALK.i=1; ask(false,true); } }); },1300);
}
function talkStop(){
  TALK.live=false; setTimeout(talkBtn,0); clearTimeout(TALK.timer); if(SS){ try{ SS.cancel(); }catch(e){} } duck(false);
  var st=stageEl(); if(!st) return; var s=st.querySelector('.mirror-say'),a=st.querySelector('.mirror-acts'); if(s) s.hidden=true; if(a) a.hidden=true;
}
/* 놀이판에 늘 보이는 '거울과 이야기하기' 버튼: 카메라 없이도 거울이 말을 건다 */
function talkBtn(){
  var b=document.getElementById('mirrorTalk');
  if(!b){ var after=document.getElementById('mirrorFace')||document.getElementById('mirrorClear'); if(!after) return;
    b=document.createElement('button'); b.type='button'; b.id='mirrorTalk'; after.insertAdjacentElement('afterend',b);
    b.onclick=function(){ unlockVoice(); if(TALK.live) talkStop(); else talkStart(); }; }
  b.textContent=TALK.live?'거울 이야기 멈추기':'거울과 이야기하기'; b.classList.toggle('on',TALK.live); b.setAttribute('aria-pressed',TALK.live?'true':'false');
}
if(typeof openPlay==='function'){ var _op2=openPlay; openPlay=function(id){ var r=_op2.apply(this,arguments); if(id==='awareness') setTimeout(talkBtn,30); return r; }; }
/* 내 얼굴 사진 한 장 — 이 폰 안에서만 만들고, 어디에도 보내지 않는다 */
function snap(){
  if(typeof CAM==='undefined'||!CAM.on) return;
  var src=null,sw=0,sh=0;
  if(CAM.v&&CAM.v.readyState>=2){ src=CAM.v; sw=CAM.v.videoWidth; sh=CAM.v.videoHeight; } else if(CAM.cv){ src=CAM.cv; sw=CAM.cv.width; sh=CAM.cv.height; }
  if(!src||!sw||!sh) return;
  var W=Math.min(1080,sw),Hh=Math.round(W*sh/sw),pad=Math.round(W*0.05),foot=Math.round(W*0.11);
  var c=document.createElement('canvas'); c.width=W+pad*2; c.height=Hh+pad*2+foot; var g=c.getContext('2d');
  var bg=g.createLinearGradient(0,0,0,c.height); bg.addColorStop(0,'#5c4020'); bg.addColorStop(1,'#241708'); g.fillStyle=bg; g.fillRect(0,0,c.width,c.height);
  g.save(); g.beginPath(); if(g.roundRect) g.roundRect(pad,pad,W,Hh,W*0.04); else g.rect(pad,pad,W,Hh); g.clip();
  if(src===CAM.v){ g.translate(pad+W,pad); g.scale(-1,1); g.drawImage(src,0,0,sw,sh,0,0,W,Hh); } else g.drawImage(src,0,0,sw,sh,pad,pad,W,Hh);
  g.restore(); g.strokeStyle='#d9ab58'; g.lineWidth=Math.max(4,W*0.008); if(g.roundRect){ g.beginPath(); g.roundRect(pad,pad,W,Hh,W*0.04); g.stroke(); } else g.strokeRect(pad,pad,W,Hh);
  var d=new Date(), day=d.getFullYear()+'. '+(d.getMonth()+1)+'. '+d.getDate();
  g.fillStyle='#f6d08a'; g.textAlign='center'; g.font='700 '+Math.round(foot*0.36)+'px "Noto Serif KR",serif'; g.fillText('로제타의 집 · 인식방 거울 · '+day,c.width/2,pad*2+Hh+foot*0.45);
  var url=c.toDataURL('image/jpeg',0.92), u=ui(); if(!u) return;
  u.photo.innerHTML='<i class="flash"></i><img alt="거울 앞에서 찍은 내 얼굴 사진" src="'+url+'"><p>사진을 꾹 누르면 <b>사진 앱에 저장</b>할 수 있어요. 이 사진은 이 기기 안에만 있고 어디에도 보내지 않아요.</p><div><button type="button" class="main" data-ph="save">사진 저장하기</button><button type="button" data-ph="close">거울로 돌아가기</button></div>';
  u.photo.hidden=false;
  if(window.pxTone) try{ pxTone(1200,0.06,0.05,'triangle'); }catch(e){}
  u.photo.querySelector('[data-ph="close"]').onclick=function(){ u.photo.hidden=true; u.photo.innerHTML=''; };
  u.photo.querySelector('[data-ph="save"]').onclick=function(){
    var name='rosetta-mirror-'+d.getFullYear()+(''+(d.getMonth()+1)).padStart(2,'0')+(''+d.getDate()).padStart(2,'0')+'-'+(''+d.getHours()).padStart(2,'0')+(''+d.getMinutes()).padStart(2,'0')+'.jpg';
    c.toBlob(function(b){
      if(!b) return; var file=null; try{ file=new File([b],name,{type:'image/jpeg'}); }catch(e){}
      if(file&&navigator.canShare&&navigator.share){ try{ if(navigator.canShare({files:[file]})){ navigator.share({files:[file]}).catch(function(){}); return; } }catch(e){} }
      var a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=name; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },4000);
    },'image/jpeg',0.92);
  };
}
/* 카메라와 잇기 */
if(typeof camShow==='function'){ var _cs=camShow; camShow=function(){ var r=_cs.apply(this,arguments); if(!TALK.live) talkStart(); else { var u=ui(); var sb=u&&u.acts.querySelector('[data-ma="snap"]'); if(sb) sb.hidden=false; } return r; }; }
if(typeof camOff==='function'){ var _co=camOff; camOff=function(){ talkStop(); setTimeout(function(){ try{ if(navigator.audioSession) navigator.audioSession.type='playback'; }catch(e){} if(window.__bgmComeBack) window.__bgmComeBack(); },300); var u=stageEl()&&stageEl().querySelector('.mirror-photo'); if(u){ u.hidden=true; u.innerHTML=''; } return _co.apply(this,arguments); }; }
/* 거울 안에 움직이는 내 얼굴을 먼저 켠다(누르는 그 순간 바로 카메라를 청한다).
   마음숲 틀이 카메라를 허락하지 않아 막히면, 그때 '앞 카메라로 얼굴 찍기'를 권한다 */
if(typeof camStart==='function'&&typeof camOn==='function'){
  var _cst=camStart;
  camStart=function(){
    unlockVoice();
    if(!CAM.on){ camOn(); return; }
    return _cst.apply(this,arguments);
  };
}
/* ---------- 마음숲 틀 안에서는 집을 새 창 전체 화면으로 ----------
   서사분석실 틀 안의 작은 창 대신, 집으로 들어가는 버튼을 누르면 로제타의 집을 새 창에 통째로 연다.
   새 창이 막히면 화면 전체를 이 집으로 바꾸고, 그것도 막히면 예전처럼 틀 안에서 연다 */
function goFull(where,fb){
  var u=location.origin+location.pathname+'?enter='+encodeURIComponent(where||'house')+(window.__bgmQuiet&&window.__bgmQuiet()?'&quiet=1':''), w=null;
  try{ w=window.open(u,'_blank'); }catch(e){ w=null; }
  if(w){ if(window.__bgmHandOver) window.__bgmHandOver(w); try{ w.opener=null; }catch(e){} return true; }
  try{ window.top.location.href=u; }catch(e){ return false; }
  /* 화면 바꾸기가 조용히 막혔으면 잠시 뒤 틀 안에서라도 연다 */
  if(fb) setTimeout(function(){ if(document.visibilityState!=='hidden') fb(); },900);
  return true;
}
window.goFull=goFull;
if(IN_FRAME&&typeof openRoom==='function'){ var _orF=openRoom; openRoom=function(i){ var ov=document.getElementById('roomOverlay'); if(ov&&ov.hidden&&!window.__fullTried){ var r=ROOMS[i], me=this, args=arguments; window.__fullTried=true; setTimeout(function(){ window.__fullTried=false; },1200); if(goFull(r?r.id:'house',function(){ window.__fullTried=true; _orF.apply(me,args); setTimeout(function(){ window.__fullTried=false; },1200); })) return; } return _orF.apply(this,arguments); }; }
if(IN_FRAME){ Array.prototype.forEach.call(document.querySelectorAll('a[href="#rooms"]'),function(a){ a.addEventListener('click',function(e){ if(goFull('house')){ e.preventDefault(); } }); }); }
/* 새 창으로 열렸을 때: 누른 곳(집, 방, 정원)으로 바로 들어간다 */
(function(){ var m=/[?&]enter=([^&]+)/.exec(location.search); if(!m||IN_FRAME) return; var where=decodeURIComponent(m[1]);
  try{ history.replaceState(history.state,'',location.pathname); }catch(e){}
  function enter(){ try{ if(where==='garden') openGarden(null); else { var i=-1; for(var k=0;k<ROOMS.length;k++) if(ROOMS[k].id===where) i=k; openRoom(i>=0?i:roomIdx('understand'),null); } }catch(e){} }
  /* 모든 준비물이 실린 바로 그때 들어간다 */
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){ setTimeout(enter,0); }); else setTimeout(enter,0); })();
if(typeof closeRoom==='function'){ var _cr=closeRoom; closeRoom=function(){ var r=_cr.apply(this,arguments); if(!FROMPOP&&HD>0) hdrop(HD); return r; }; }
})();

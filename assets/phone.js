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
/* 혹시 남은 선택이 있으면 지운다 */
document.addEventListener('pointerup',function(e){ if(typing(e.target)) return; var s=window.getSelection&&window.getSelection(); if(s&&s.rangeCount&&!s.isCollapsed){ var a=document.activeElement; if(!typing(a)) s.removeAllRanges(); } },{passive:true});

/* ---------- 2. 마음숲 틀 안: 틀이 화면에 다 보이게 ---------- */
var endMark=document.createElement('i'); endMark.className='frame-end'; endMark.setAttribute('aria-hidden','true'); document.body.appendChild(endMark);
function fitFrame(){ if(!IN_FRAME) return; try{ endMark.scrollIntoView({block:'end',inline:'nearest',behavior:'smooth'}); }catch(e){ try{ endMark.scrollIntoView(false); }catch(x){} } }
window.fitFrame=fitFrame;
if(typeof openRoom==='function'){ var _or=openRoom; openRoom=function(){ var r=_or.apply(this,arguments); setTimeout(fitFrame,60); return r; }; }
if(typeof openPlay==='function'){ var _op=openPlay; openPlay=function(){ var r=_op.apply(this,arguments); setTimeout(fitFrame,60); return r; }; }

/* ---------- 3. 첫 화면: 집 안으로, 정원으로 ---------- */
function roomIdx(id){ for(var i=0;i<ROOMS.length;i++) if(ROOMS[i].id===id) return i; return 0; }
function openGarden(el){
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

/* ---------- 4. 두 손가락으로 다가갈 때 벽 앞에서 멈춘다 ---------- */
window.dollyMove=function(dx,dz){
  if(!H||!H.pos) return;
  var d=Math.hypot(dx,dz); if(d<1e-6) return;
  var ux=dx/d,uz=dz/d,x=H.pos.x,z=H.pos.z;
  /* 가는 쪽으로 0.55m 앞이 벽에 닿으면(벽까지 약 0.9m) 더 다가가지 않는다 */
  if(typeof collides==='function'&&collides(x+ux*0.55,z+uz*0.55)&&!collides(x,z)){ H.dollyVel=0; return; }
  tryMove(dx,dz);
};

/* ---------- 5. 창문 밖에 정원이 보인다 ---------- */
function winPlane(w){
  if(w._outPlane!==undefined) return w._outPlane; w._outPlane=null;
  if(!w.g) return null;
  w.g.children.forEach(function(m){ if(!w._outPlane&&m.isMesh&&m.material===H.outMat&&m.geometry&&m.geometry.parameters&&Math.abs(m.geometry.parameters.width-1.78)<0.01) w._outPlane=m; });
  return w._outPlane;
}
var GV={t:0,room:'',fail:false};
function gardenView(id,force){
  var w=H.windows&&H.windows[id], G=H.garden; if(!w||!G||!G.g||GV.fail) return;
  var pl=winPlane(w); if(!pl) return;
  try{
    var R=H.renderer;
    if(!H.winRT){ H.winRT=new THREE.WebGLRenderTarget(540,700,{type:THREE.HalfFloatType}); H.winCam=new THREE.PerspectiveCamera(60,1.78/2.3,0.3,140); H.winMat=new THREE.MeshBasicMaterial({map:H.winRT.texture}); }
    if(pl.material!==H.winMat) pl.material=H.winMat;
    var p=PLAN[id], fy=FLOOR_Y[p.floor], C=H.winCam;
    C.position.set(-13.55,fy+1.75,7.4); C.lookAt(-27.5,Math.max(0.6,fy*0.42+0.9),3.2); C.updateMatrixWorld();
    var vis=G.g.visible, hemi=H.lights&&H.lights.hemi, hi=hemi?hemi.intensity:0, guide=H.guide&&H.guide.visible, mk=H.marker&&H.marker.visible;
    G.g.visible=true; if(hemi) hemi.intensity=hi*1.45; if(H.guide) H.guide.visible=false; if(H.marker) H.marker.visible=false;
    var prev=R.getRenderTarget(); R.setRenderTarget(H.winRT); R.render(H.scene,C); R.setRenderTarget(prev);
    G.g.visible=vis; if(hemi) hemi.intensity=hi; if(H.guide) H.guide.visible=guide; if(H.marker) H.marker.visible=mk;
  }catch(e){ GV.fail=true; if(pl&&H.outMat) pl.material=H.outMat; }
}
if(typeof disposeGL==='function'){ var _dg=disposeGL; disposeGL=function(){ if(H.winRT){ try{ H.winRT.dispose(); }catch(e){} H.winRT=null; H.winMat=null; } GV.room=''; return _dg.apply(this,arguments); }; }
if(typeof updateWindows==='function'){
  var _uw=updateWindows;
  updateWindows=function(dt,t){
    _uw(dt,t);
    if(!H.gl||!H.windows) return;
    var id=H.zone, w=H.windows[id];
    if(!w){ GV.room=''; return; }
    /* 방에 들어오면 한 번, 창 가까이 있거나 창이 열려 있으면 자주 다시 그린다 */
    var p=PLAN[id], near=Math.hypot(H.pos.x-(p.cx-p.half),H.pos.z-7.9)<4.2;
    GV.t-=dt;
    if(GV.room!==id){ GV.room=id; GV.t=0; }
    if(GV.t<=0){ gardenView(id); GV.t=(near||w.state>0)?0.45:3; }
  };
}

/* ---------- 6. 말하는 거울 ---------- */
var QS=['오늘은 어땠어요?','나를 보니 어떤 느낌이 드나요?','나를 보니까 어떤 생각이 드나요?','오늘 하루도 잘 지냈나요?','오늘 하루도 잘 살았나요?','아쉬웠다면 어떤 부분이 아쉬웠나요?',
  '거울 속 내 표정에는 어떤 마음이 보이나요?','오늘 나를 웃게 한 순간은 언제였나요?','지금의 나에게 해 주고 싶은 말이 있나요?','내 얼굴에서 오늘 가장 마음에 드는 곳은 어디인가요?'];
var TALK={on:true,i:0,timer:0,live:false,voice:null,unlocked:false,saying:false};
var SS=window.speechSynthesis||null;
function pickVoice(){
  if(!SS) return null; var vs=SS.getVoices()||[], ko=vs.filter(function(v){ return /^ko/i.test(v.lang||''); });
  if(!ko.length) return null;
  var male=/minsu|injoon|jinho|hyunsu|male|남성|남자/i, fem=/yuna|유나|sora|소라|heami|sunhi|선희|jimin|female|여성|여자|google/i;
  var good=ko.filter(function(v){ return fem.test(v.name)&&!male.test(v.name)||/female/i.test(v.name); });
  var any=ko.filter(function(v){ return !male.test(v.name); });
  return good[0]||any[0]||ko[0];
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
      '<button type="button" data-ma="voice" aria-pressed="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 10v4h3l4 4V6L8 10zM15 9c1.5 2 1.5 4 0 6"/></svg><span>거울 목소리 켜짐</span></button>';
    st.appendChild(acts);
    acts.querySelector('[data-ma="snap"]').onclick=snap;
    acts.querySelector('[data-ma="next"]').onclick=function(){ unlockVoice(); ask(true); };
    acts.querySelector('[data-ma="voice"]').onclick=function(){ TALK.on=!TALK.on; if(!TALK.on&&SS){ SS.cancel(); duck(false); } this.classList.toggle('on',!TALK.on); this.setAttribute('aria-pressed',TALK.on?'true':'false'); this.querySelector('span').textContent=TALK.on?'거울 목소리 켜짐':'거울 목소리 꺼짐'; if(TALK.on){ unlockVoice(); ask(false,true); } };
    var ph=document.createElement('div'); ph.className='mirror-photo'; ph.hidden=true; ph.setAttribute('role','dialog'); ph.setAttribute('aria-label','찍은 내 얼굴 사진'); st.appendChild(ph);
  }
  return {say:say,acts:st.querySelector('.mirror-acts'),photo:st.querySelector('.mirror-photo')};
}
function duck(on){ if(window.__bgmDuck) window.__bgmDuck(on); }
function caption(t){ var u=ui(); if(!u) return; u.say.innerHTML='<small>거울이 묻습니다</small>'+t; u.say.hidden=false; }
function speak(t,then){
  caption(t);
  if(!TALK.on||!SS){ TALK.timer=setTimeout(then||function(){},9000); return; }
  try{
    SS.cancel(); var u=new SpeechSynthesisUtterance(t); u.lang='ko-KR'; if(TALK.voice) u.voice=TALK.voice; u.rate=0.86; u.pitch=1.1; u.volume=1;
    var done=false; function fin(){ if(done) return; done=true; TALK.saying=false; duck(false); clearTimeout(TALK.timer); TALK.timer=setTimeout(then||function(){},8500); }
    u.onstart=function(){ TALK.saying=true; duck(true); }; u.onend=fin; u.onerror=fin;
    SS.speak(u);
    /* 말이 시작되지 않는 브라우저에서도 다음 질문으로 넘어가게 */
    clearTimeout(TALK.timer); TALK.timer=setTimeout(fin,Math.max(5000,t.length*420));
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
  var u=ui(); if(!u) return; TALK.live=true; TALK.i=0; u.acts.hidden=false;
  clearTimeout(TALK.timer);
  TALK.timer=setTimeout(function(){ if(!TALK.live) return; speak('안녕하세요. 거울이에요. '+QS[0],function(){ if(TALK.live){ TALK.i=1; ask(false,true); } }); },1300);
}
function talkStop(){
  TALK.live=false; clearTimeout(TALK.timer); if(SS){ try{ SS.cancel(); }catch(e){} } duck(false);
  var st=stageEl(); if(!st) return; var s=st.querySelector('.mirror-say'),a=st.querySelector('.mirror-acts'); if(s) s.hidden=true; if(a) a.hidden=true;
}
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
if(typeof camShow==='function'){ var _cs=camShow; camShow=function(){ var r=_cs.apply(this,arguments); talkStart(); return r; }; }
if(typeof camOff==='function'){ var _co=camOff; camOff=function(){ talkStop(); var u=stageEl()&&stageEl().querySelector('.mirror-photo'); if(u){ u.hidden=true; u.innerHTML=''; } return _co.apply(this,arguments); }; }
/* 마음숲 틀 안처럼 카메라 영상을 바로 못 켜는 곳에서는, 새 창을 열지 않고 그 자리에서 앞 카메라로 얼굴을 찍는다 */
if(typeof camStart==='function'){
  var _cst=camStart;
  camStart=function(){
    unlockVoice();
    /* 틀 안에서 카메라가 허락됐다고 분명히 알 수 있을 때만 움직이는 카메라를 켠다(아이폰은 알려 주지 않아 사진으로) */
    if(!CAM.on&&IN_FRAME&&!(typeof camFramed==='function'&&camFramed()===false)){
      var fi=document.getElementById('mirrorFile');
      if(fi){ CAM.ask++; if(typeof camCard==='function') camCard(''); fi.click(); if(typeof mirrorHint==='function') mirrorHint('앞 카메라가 열리면 내 얼굴을 찍어 보세요. 찍은 얼굴이 거울에 비치고 거울이 말을 걸어요'); return; }
    }
    return _cst.apply(this,arguments);
  };
}
})();

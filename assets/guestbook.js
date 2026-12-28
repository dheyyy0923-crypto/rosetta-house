/* 로제타의 집 — 놀이 기록 메모와 우체통 방명록 (12-28)
   1. 놀이 기록 메모지: 집 안에 있는 동안 화면 오른쪽 메모지에 어느 방에서 무엇을 하고 놀았는지 저절로 적힌다
   2. 발자국: 걸어온 길이 방 색깔 발자국으로 바닥에 남고, 메모지에는 한 장의 길 그림으로 남는다
   3. 우체통 방명록: 집 앞 우체통에 메모를 부치면 다른 손님들의 메모와 함께 쌓인다. 스스로 부칠 때만 남는다
   데이터: 정원 그림일기 벽과 같은 houseExhibit 을 쓴다(규칙을 새로 게시하지 않아도 된다).
     방명록 메모는 emotion 이 '방명록' 이고 문서 이름이 'g' 로 시작한다. 그림일기는 숫자로 시작해 서로 섞이지 않는다. */
(function(){
if(window.GUESTBOOK) return;
var T=window.TOGETHER, K=T&&T.kit, KIND='방명록', TKEY='rosetta-house:trail:v1', LKEY='rosetta-house:guestbook:v1', PAGE=24;
if(!K||typeof H==='undefined') return;
var Z={sense:{n:'감각방',c:'#c96f5e'},emotion:{n:'감정방',c:'#8a62a3'},understand:{n:'이해방',c:'#2f8a5e'},idea:{n:'관념방',c:'#4a7fa5'},awareness:{n:'인식방',c:'#b07d2b'},garden:{n:'정원',c:'#6d9a3f'},front:{n:'집 앞',c:'#b5483a'}};
var PLAY={sand:['sense','물모래 놀이'],senses:['sense','-'],emotion:['emotion','그림일기 쓰기'],understand:['understand','차 따르고 마시기'],idea:['idea','가베 놀이'],awareness:['awareness','거울 놀이'],concept:['idea','-'],plates:['idea',''],map:['awareness','지도 놀이']};
var GPLAY={walk:'산책길 걷기',can:'꽃밭에 물 주기',watch:'새 보기',sky:'누워서 하늘 보기'};
var PAPERS=['#f1e2bd','#edd3bd','#dde0bd','#cfdcd6'];
var calm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 작은 도구 ---------- */
function el(t,c,x){ var e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; }
function btn(x,c,f){ var b=el('button',c||'',x); b.type='button'; b.onclick=function(e){ e.stopPropagation(); f(b); }; return b; }
function read(st,k,d){ try{ var v=JSON.parse(st.getItem(k)); return v||d; }catch(e){ return d; } }
function write(st,k,v){ try{ st.setItem(k,JSON.stringify(v)); }catch(e){} }
/* 진동은 되는 휴대폰에서만 느껴진다(아이폰 사파리와 컴퓨터에는 없다). 그래서 늘 소리와 움직임을 함께 준다 */
function buzz(p){ if(calm||!navigator.vibrate) return; try{ navigator.vibrate(p); }catch(e){} }
function tone(f,d,v){ try{ if(typeof pxTone==='function') pxTone(f,d,v,'triangle'); }catch(e){} }
function tint(hex){ return parseInt(hex.slice(1),16); }

/* ---------- 놀이 기록 ---------- */
var S=read(sessionStorage,TKEY,null);
if(!S||!Array.isArray(S.steps)||Date.now()-S.at>3*3600e3) S={steps:[],at:Date.now(),asked:0};
S.steps=S.steps.filter(function(s){ return s&&Z[s.z]&&Array.isArray(s.p); });
if(!S.id) S.id=Date.now();
function saveTrail(){ S.at=Date.now(); write(sessionStorage,TKEY,S); if(S.steps.length) keepLog(); }
/* 지난 걸음: 인식방 지도 놀이에서 여러 날의 발자국을 겹쳐 본다. 이 기기에만 남는다 */
var LOGK='rosetta-house:walks:v1'; function keepLog(){ var L=read(localStorage,LOGK,[]); if(!Array.isArray(L)) L=[]; L=L.filter(function(x){ return x&&x.id!==S.id; }); L.push({id:S.id,steps:S.steps.map(function(x){ return {z:x.z,p:x.p,t:Math.round(x.t||0)}; })}); write(localStorage,LOGK,L.slice(-30)); }
function last(){ return S.steps[S.steps.length-1]; }
function enter(z){ var l=last(); if(l&&l.z===z) return; S.steps.push({z:z,p:[]}); if(S.steps.length>40) S.steps.shift(); wrote(); }
function played(z,name){ if(!name) return; enter(z); var l=last(); if(l.p.indexOf(name)>=0) return; l.p.push(name); wrote(); }
/* 오감 메모에서 지은 말. 방명록에 실릴 수 있으니 고운 말만 옮긴다 */
function note(z,label,raw){ if(K.clean(raw,24)) played(z,label.slice(0,26)); }
function wrote(){ S.asked=0; saveTrail(); drawPad(true); buzz(12); tone(880,0.05,0.012); }
function nowPlay(){
  var sp=document.getElementById('sandPanel'); if(sp&&!sp.hidden) return PLAY.sand;
  if(window.__petOpen) return [Z[H.zone]?H.zone:(last()?last().z:'understand'),'고양이 쓰다듬기'];
  var p=document.querySelector('.play-panel:not([hidden])');
  if(p){
    if(p.dataset.play==='item') return [Z[p.dataset.zone]?p.dataset.zone:H.zone,(document.getElementById('itemPlayTitle')||{}).textContent||''];
    var d=PLAY[p.dataset.play]; if(!d) return null; if(d[1]==='-') return [d[0],''];
    var h=p.querySelector('.play-head h4'); return [d[0],d[1]||(h?h.textContent.trim().slice(0,16):'')];
  }
  if(H.zone==='garden'){ var b=document.querySelector('#gardenBar button.on[data-g]:not([data-g="snd"])'); if(b&&GPLAY[b.dataset.g]) return ['garden',GPLAY[b.dataset.g]]; }
  return null;
}
var zc={z:'',n:0}, wasIn=false;
function inHouse(){ var o=document.getElementById('roomOverlay'); return !!o&&!o.hidden&&!o.classList.contains('closing'); }
function tick(){
  var on=inHouse();
  if(on){
    var np=nowPlay(), lz=last(); if(lz&&!document.hidden&&(H.zone===lz.z||np&&np[0]===lz.z)){ lz.t=(lz.t||0)+.4; if(Math.floor(lz.t/10)!==Math.floor((lz.t-.4)/10)) saveTrail(); }
    if(np&&Z[np[0]]){ played(np[0],np[1]); zc.n=0; }
    else if(H.zone===zc.z) { if(++zc.n===2&&Z[zc.z]) enter(zc.z); } else zc={z:H.zone,n:0};
  }
  if(wasIn&&!on) left();
  if(!wasIn&&on) hideAsk();
  wasIn=on; placePad(on);
}

/* ---------- 오른쪽 메모지 ---------- */
var css=el('style'); css.textContent=[
/* 고서(오래된 책) 결: 누렇게 바랜 종이, 금박 이중선, 그을린 가장자리, 촛불빛. 만년필 글씨는 고운바탕 + 잉크 남색 */
'.gb-pad,.gb-book,.gb-ask{--pen:"Nanum Myeongjo","Gowun Batang","Noto Serif KR",serif;--inkpen:#232c52;--sepia:#5a3d22;--gold:#b98d3e;--gold2:#d9b96a;--wine:#6e2434;color:#3a2c1c;line-height:1.45;-webkit-user-select:none;user-select:none}',
'.gb-pad{position:fixed;right:12px;bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:150;width:198px;font-family:var(--pen);animation:gbFade .8s ease both;transition:transform .45s cubic-bezier(.3,.7,.3,1),opacity .45s}',
'.gb-pad.out{transform:translateX(calc(100% + 24px));opacity:0;pointer-events:none}',
'.gb-pad .gb-sheet{cursor:pointer}',
'@keyframes gbFade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}',
'.gb-pad[hidden],.gb-book[hidden],.gb-ask[hidden]{display:none}',
/* 바랜 종이 한 장: 얼룩(radial 겹), 책등 그림자(왼쪽), 그을림 비네트(inset shadow) */
'.gb-sheet,.gb-form,.gb-ask,.gb-say{background-color:#efe0ba;background-image:radial-gradient(90px 60px at 18% 12%,#c99b4d33,transparent 70%),radial-gradient(120px 80px at 86% 78%,#a86a2e2e,transparent 72%),radial-gradient(60px 44px at 72% 22%,#8a5a2430,transparent 70%),radial-gradient(46px 34px at 30% 88%,#b98d3e26,transparent 70%),linear-gradient(105deg,#e8d5a8 0%,#f4e8c4 22%,#f7edd0 48%,#eedcae 78%,#e2c98f 100%)}',
'.gb-pad .gb-sheet{position:relative;padding:16px 16px 13px 20px;border:1px solid #8a6a34;border-radius:3px 10px 10px 3px;box-shadow:inset 14px 0 20px -12px #6b4a1fcc,inset 0 0 34px #8a5a2459,inset 0 0 4px #6b4a1f66,0 16px 36px #0009,0 3px 8px #0006}',
/* 금박 이중 테두리선 */
'.gb-pad .gb-sheet::before,.gb-form::before{content:"";position:absolute;inset:6px;border:1px solid #b98d3e99;outline:1px solid #b98d3e55;outline-offset:3px;border-radius:2px 7px 7px 2px;pointer-events:none;z-index:0}',
'.gb-pad .gb-sheet::after,.gb-form::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0;background:linear-gradient(90deg,#5a3d2238,transparent 12%),radial-gradient(120% 90% at 50% 42%,transparent 62%,#6b4a1f40 100%);box-shadow:inset 0 0 22px #7a522266}',
'.gb-sheet>*,.gb-form>*{position:relative;z-index:1}',
'.gb-sheet>.gb-fold{position:absolute;z-index:3}',
/* 모서리 장미·덩굴 장식 */
'.gb-corner{position:absolute;width:27px;height:27px;z-index:2;pointer-events:none;opacity:.9}.gb-corner svg{width:100%;height:100%;display:block;overflow:visible}',
'.gb-corner.c1{left:3px;top:3px}.gb-corner.c2{right:3px;top:3px;transform:scaleX(-1)}.gb-corner.c3{left:3px;bottom:3px;transform:scaleY(-1)}.gb-corner.c4{right:3px;bottom:3px;transform:scale(-1,-1)}',
'.gb-pad h5{margin:0 0 9px;padding-bottom:8px;border-bottom:1px solid #b98d3e77;font:700 16px/1 var(--pen);letter-spacing:.04em;display:flex;align-items:center;gap:6px;color:#4a2e16;white-space:nowrap;overflow:hidden}'+
'.gb-pad h5 .gb-ttl{flex:none;white-space:nowrap}',
'.gb-pad h5 small{font:400 11.5px var(--pen);letter-spacing:.06em;color:#8a6a3c}',
'.gb-pad h5 small i{font-style:normal;animation:gbDot 1.5s infinite}.gb-pad h5 small i:nth-child(2){animation-delay:.3s}.gb-pad h5 small i:nth-child(3){animation-delay:.6s}',
'.gb-mini-pen{margin-left:auto;align-self:center;line-height:0;filter:drop-shadow(0 2px 2px #6b4a1f66)}.gb-mini-pen svg{width:26px;height:12px;display:block}',
'@keyframes gbDot{0%,60%{opacity:1}80%,100%{opacity:.15}}',
'.gb-pad ol{list-style:none;margin:0;padding:0;max-height:132px;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y}',
'.gb-pad li{font-family:var(--pen);font-size:14.5px;line-height:1.6;display:flex;gap:7px;word-break:keep-all;color:var(--inkpen);padding:2px 0;text-shadow:0 0 .5px #232c5255}',
'.gb-pad li svg{display:none}.gb-pad li::before{content:"";width:5px;height:5px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#e8c87a,#a87c2e);flex:none;margin-top:8px;box-shadow:0 1px 2px #6b4a1f88}',
'.gb-pad li b{font-weight:400}',
'.gb-pad li.new{animation:gbWrite .9s ease-out}',
'@keyframes gbWrite{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}',
'.gb-pad button,.gb-ask button,.gb-book button{font-family:inherit;cursor:pointer}',
'.gb-pad .gb-send{display:block;width:100%;min-height:40px;margin-top:11px;border:1px solid #d9b96a;border-radius:4px;background:linear-gradient(165deg,#7a2b3d,#571c2a 60%,#45141f);color:#f4dfae;font:700 14.5px var(--pen);letter-spacing:.14em;box-shadow:inset 0 1px 0 #ffffff33,inset 0 0 0 3px #00000022,0 6px 14px #4a2e1655;transition:filter .4s}.gb-pad .gb-send:hover{filter:brightness(1.14)}',
'.gb-pad .gb-fold{right:5px;top:5px;width:36px;height:32px;border:0;background:none;color:#8a6a3c;font-size:16px}',
'.gb-pad .gb-tab{display:none;position:relative;border:1px solid #8a6a34;border-right:0;color:#4a2e16;padding:14px 7px;width:40px;border-radius:8px 0 0 8px;box-shadow:inset 0 0 18px #8a5a2459,inset 3px 0 6px -3px #6b4a1f99,0 10px 24px #0007;font:700 13.5px var(--pen);letter-spacing:.4em;writing-mode:vertical-rl;text-orientation:upright;min-height:112px;background-color:#efe0ba;background-image:radial-gradient(50px 70px at 50% 18%,#c99b4d33,transparent 70%),linear-gradient(180deg,#f4e8c4,#e8d5a8)}',
'.gb-pad .gb-tab svg{display:none}',
'.gb-pad .gb-tab.new svg{animation:gbStep .5s ease-out}',
'@keyframes gbStep{0%{transform:translateY(-12px) scale(1.7);opacity:0}100%{transform:none;opacity:1}}',
'.gb-pad.fold{width:auto;right:0}.gb-pad.fold .gb-sheet{display:none}.gb-pad.fold .gb-tab{display:block}',
'.gb-pad.play{bottom:auto!important;top:60%;transform:translateY(-50%)}',
'.gb-pad.play.out{transform:translate(calc(100% + 24px),-50%)}',
'@media (min-width:900px){.gb-pad.side{right:348px}}',
'@media (max-width:899px){body:has(.play-panel[data-play="emotion"]:not([hidden])) .gb-pad.play,body:has(.play-panel[data-play="concept"]:not([hidden])) .gb-pad.play,body:has(.play-panel[data-play="map"]:not([hidden])) .gb-pad.play{top:26%}}',
'@media (max-width:760px){.gb-pad{bottom:calc(150px + env(safe-area-inset-bottom,0px));width:202px}.gb-pad.fold{bottom:calc(168px + env(safe-area-inset-bottom,0px))}.gb-pad ol{max-height:130px}}',
/* 집 앞 우체통 */
'.hotspot.gb-post{position:absolute;right:19%;top:auto;bottom:15%;width:56px;height:118px;overflow:visible;opacity:1;z-index:8;border:0;background:none;box-shadow:none;padding:0}',
'.gb-post svg{position:absolute;left:0;top:0;width:100%;height:calc(100% - 24px);overflow:visible;filter:drop-shadow(0 5px 7px #000a)}',
'.gb-post .flag{transform-box:fill-box;transform-origin:0% 100%;transition:transform .4s}.gb-post:hover .flag,.gb-post.sent .flag{transform:rotate(-14deg)}',
'.hotspot.gb-post span{bottom:0;top:auto;left:50%;transform:translateX(-50%);background:#0e241bd9;color:#f0dfae;font:800 12px var(--pen);letter-spacing:.12em;padding:3px 10px;border-radius:999px;white-space:nowrap}',
'.hotspot.gb-bowl{position:absolute;left:19%;top:auto;bottom:15%;width:64px;height:58px;overflow:visible;z-index:8;opacity:1;border:0;background:none;box-shadow:none;padding:0}.gb-bowl svg{position:absolute;left:2px;top:0;width:calc(100% - 4px);height:auto;overflow:visible;filter:drop-shadow(0 4px 4px #000a)}.hotspot.gb-bowl span{bottom:0;top:auto;left:50%;transform:translateX(-50%);background:#0e241bd9;color:#f0dfae;font:800 12px var(--pen);letter-spacing:.1em;padding:3px 10px;border-radius:999px;white-space:nowrap}',
'.gb-bowl .kib{opacity:1;transition:opacity .5s}.gb-bowl.full .kib{opacity:1}.gb-bowl .fall circle{opacity:0}.gb-bowl.pour .fall circle{animation:gbFall .5s ease-in calc(var(--i)*70ms) both}@keyframes gbFall{0%{transform:translateY(-70px);opacity:0}20%{opacity:1}90%{opacity:1}100%{transform:none;opacity:0}}',
'.gb-cat{position:absolute;left:112%;top:84%;width:11%;aspect-ratio:1;pointer-events:none;background:url(assets/cat.webp) 0 0/400% 200%;transform:translateZ(62px) scaleX(calc(var(--f,1)*1.16)) scaleY(.93);transform-origin:50% 100%;transition:left linear;filter:sepia(.28) saturate(1.15) contrast(1.03) drop-shadow(0 8px 6px #1a0f0888)}.gb-cat[hidden]{display:none}',
'.gb-cat.eat{animation:gbEat .55s ease-in-out infinite alternate;transform-origin:22% 92%}@keyframes gbEat{from{transform:translateZ(62px) scaleX(calc(var(--f,1)*1.16)) scaleY(.93) rotate(-9deg)}to{transform:translateZ(62px) scaleX(calc(var(--f,1)*1.16)) scaleY(.93) rotate(-14deg)}}',
'.gb-post.sent{animation:gbShake .6s}@keyframes gbShake{0%,100%{rotate:0deg}25%{rotate:-4deg}55%{rotate:4deg}80%{rotate:-2deg}}',
/* 고양이 밥 안내: 작은 고서 쪽지 */
'.gb-ask{position:fixed;left:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:90;max-width:min(320px,calc(100vw - 28px));transform:rotate(-.7deg);border:1px solid #8a6a34;padding:12px 12px 12px 20px;border-radius:3px 9px 9px 3px;box-shadow:inset 10px 0 16px -10px #6b4a1fcc,inset 0 0 26px #8a5a2459,0 16px 36px #0009;font-family:var(--pen);font-size:15.5px;color:var(--inkpen);display:flex;align-items:center;gap:12px;animation:gbSlipIn .8s ease both}',
'.gb-ask::before{content:"";position:absolute;inset:4px;border:1px solid #b98d3e88;outline:1px solid #b98d3e44;outline-offset:2px;border-radius:2px 6px 6px 2px;pointer-events:none}',
'@keyframes gbSlipIn{from{opacity:0;transform:translateY(10px) rotate(-2deg)}to{opacity:1;transform:rotate(-.7deg)}}',
'.gb-felt-cat{width:54px;height:54px;object-fit:cover;border-radius:50%;border:2px solid #d9b96a;box-shadow:0 4px 10px #6b4a1f55;flex:none;position:relative;z-index:1}.gb-ask p{margin:0;position:relative;z-index:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 0 .5px #232c5255}.gb-ask div{display:flex;gap:5px;flex:none;position:relative;z-index:1}',
'.gb-ask button{min-height:36px;border-radius:4px;border:1px solid #b98d3e88;background:#f7edd055;color:#6b4a1f;font:700 13.5px var(--pen);letter-spacing:.05em;padding:4px 10px}.gb-ask button.main{border-color:#d9b96a;background:linear-gradient(165deg,#7a2b3d,#571c2a 60%,#45141f);color:#f4dfae;padding:4px 14px;box-shadow:inset 0 1px 0 #ffffff33,0 4px 10px #4a2e1644}',
/* 방명록: 깊은 녹색 + 버건디 + 촛불빛 */
'.gb-book{position:fixed;inset:0;z-index:210;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;font-family:var(--pen);background-color:#1d4230;background-image:radial-gradient(820px 520px at 50% -4%,#f2c97988,transparent 64%),radial-gradient(700px 520px at 88% 104%,#8a304966,transparent 66%),radial-gradient(640px 480px at 4% 92%,#e9b45f44,transparent 64%),radial-gradient(120% 90% at 50% 42%,transparent 58%,#0a1f1488 100%),linear-gradient(180deg,#24503a 0%,#1a3d2c 45%,#122b1f 100%);padding:calc(16px + env(safe-area-inset-top,0px)) 16px calc(40px + env(safe-area-inset-bottom,0px))}',
'.gb-in{max-width:1080px;margin:0 auto;position:relative}',
'.gb-in>.gb-corner{width:38px;height:38px;opacity:.75}.gb-in>.gb-corner.c1{left:-6px;top:-4px}.gb-in>.gb-corner.c2{right:-6px;top:-4px}.gb-in>.gb-corner.c3{left:-6px;bottom:-4px}.gb-in>.gb-corner.c4{right:-6px;bottom:-4px}',
'.gb-top{display:flex;align-items:flex-start;gap:12px;color:#f0e6cc;padding:4px 6px 0}.gb-top h3{margin:0;font:700 33px/1.25 var(--pen);letter-spacing:.06em;color:#f6e7bc;text-shadow:0 0 22px #e9b45f66,0 2px 6px #000c}.gb-top h3::after{content:"";display:block;height:5px;margin-top:9px;background:linear-gradient(90deg,#b98d3e,#e9c87a 38%,transparent);border-top:1px solid #e9c87a88}.gb-top p{margin:9px 0 0;font-size:15.5px;line-height:1.7;color:#e3d3a8;word-break:keep-all;text-shadow:0 1px 4px #000a}.gb-top button{margin-left:auto;flex:none}.gb-top-pen{flex:none;align-self:flex-end;margin-bottom:2px}.gb-top-pen svg{width:118px}@media (max-width:520px){.gb-top-pen{display:none}}',
'.gb-book button{min-height:42px;border-radius:4px;border:1px solid #b98d3e;background:linear-gradient(170deg,#f4e8c4,#e8d5a8);color:#4a2e16;font-family:var(--pen);font-weight:700;font-size:14.5px;letter-spacing:.06em;padding:8px 18px;box-shadow:inset 0 0 14px #8a5a2438,0 6px 16px #0007;transition:filter .4s}',
'.gb-book button:hover{filter:brightness(1.06)}',
'.gb-book button.main{background:linear-gradient(165deg,#7a2b3d,#571c2a 60%,#45141f);border-color:#d9b96a;color:#f4dfae;box-shadow:inset 0 1px 0 #ffffff33,inset 0 0 0 3px #00000022,0 8px 18px #0008}.gb-book button.main:hover{filter:brightness(1.14)}',
'.gb-row{display:flex;flex-wrap:wrap;gap:9px;align-items:center;margin:14px 0}',
'.gb-say{position:relative;color:var(--inkpen);border:1px solid #8a6a34;border-radius:3px 9px 9px 3px;box-shadow:inset 10px 0 16px -10px #6b4a1fcc,inset 0 0 26px #8a5a2459,0 12px 28px #0008;padding:13px 18px 13px 22px;font-size:15.5px;line-height:1.7;margin:14px 0;word-break:keep-all;text-shadow:0 0 .5px #232c5244}',
'.gb-say::before{content:"";position:absolute;inset:4px;border:1px solid #b98d3e77;outline:1px solid #b98d3e3d;outline-offset:2px;border-radius:2px 6px 6px 2px;pointer-events:none}',
'.gb-wall{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,226px),1fr));gap:28px 22px;align-items:start;margin:26px 4px}',
'.gb-memo{position:relative;margin:0;transform:rotate(var(--r,0deg));transition:transform .45s cubic-bezier(.3,.7,.3,1)}.gb-memo:hover{transform:rotate(0deg) translateY(-3px)}',
'.gb-memo img{display:block;width:100%;height:auto;box-shadow:0 18px 38px #000a,0 3px 9px #0007;border:1px solid #8a6a3455;border-radius:3px}',
'.gb-memo figcaption{display:flex;gap:6px;justify-content:flex-end;margin-top:8px;flex-wrap:wrap}.gb-memo figcaption button{min-height:40px;padding:4px 12px;font-size:13px;font-weight:700}',
'.gb-memo figcaption em{margin-right:auto;align-self:center;font-style:normal;font-family:var(--pen);font-size:13.5px;color:#e6d9b8;text-shadow:0 1px 4px #000a}.gb-memo.off{opacity:.5}',
'.gb-write{display:grid;grid-template-columns:minmax(0,340px) minmax(0,1fr);gap:28px;align-items:start;margin-top:24px}@media (max-width:760px){.gb-write{grid-template-columns:minmax(0,1fr)}.gb-write .gb-memo{max-width:300px;margin:0 auto}}',
/* 방명록 폼: 줄 쳐진 고서 페이지 + 만년필 */
'.gb-form{position:relative;color:#3a2c1c;border:1px solid #8a6a34;border-radius:4px 12px 12px 4px;box-shadow:inset 20px 0 28px -18px #6b4a1fd9,inset 0 0 44px #8a5a2466,inset 0 0 5px #6b4a1f66,0 20px 44px #0009;padding:24px 24px 20px 38px}',
'.gb-pen-head{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;margin-bottom:6px}',
'.gb-form label{display:block;font:800 19px/1.3 var(--pen);letter-spacing:.02em;color:#4a2e16;margin-bottom:8px;white-space:nowrap;word-break:keep-all}.gb-pen-head{flex-wrap:nowrap}.gb-pen-head label{flex:none}',
'.gb-pen-art{flex:none;line-height:0;filter:drop-shadow(0 5px 6px #6b4a1f55)}.gb-pen-art svg{width:168px;height:auto;display:block}@media (max-width:760px){.gb-pen-art svg{width:126px}}',
'.gb-form textarea{width:100%;box-sizing:border-box;border:0;border-bottom:1px solid #a87c2e88;border-radius:0;color:var(--inkpen);caret-color:#6e2434;padding:0 4px;font:400 19px/36px var(--pen);letter-spacing:.01em;resize:none;outline:none;-webkit-user-select:text;user-select:text;text-shadow:0 0 .6px #232c5266;background:repeating-linear-gradient(transparent 0 35px,#a87c2e55 35px 36px);transition:box-shadow .45s,background-color .45s}',
'.gb-form textarea::placeholder{color:#9a7c4c;font-style:italic}',
'.gb-form textarea:focus{box-shadow:0 10px 24px -12px #232c5299,inset 0 -14px 22px -16px #232c5288;background-color:#fff8e033}',
'@media (pointer:coarse){.gb-form textarea{font-size:19px!important}}',
'.gb-form .nk{font:700 18px/1 var(--pen);color:var(--inkpen);letter-spacing:.05em;text-shadow:0 0 .5px #232c5255}.gb-form .gb-swatch{width:44px;padding:0;border-radius:50%;border-width:2px;box-shadow:inset 0 0 12px #8a5a244d,0 4px 10px #6b4a1f44}.gb-form .gb-swatch.on{border-color:#6e2434;box-shadow:0 0 0 2px #f4e8c4,0 0 0 4px #6e2434}',
'.gb-form small{display:block;font-size:13.5px;line-height:1.7;color:#7a5c30;margin-top:12px;word-break:keep-all}',
'body.gb-open{overflow:hidden}body.gb-open .bgm-player{display:none}',
'.gb-ta-wrap{position:relative}.gb-pen-cursor{position:absolute;left:0;top:0;width:56px;transition:opacity .35s,transform .12s ease-out;pointer-events:none;z-index:5;opacity:0;transition:opacity .35s;filter:drop-shadow(0 4px 4px #6b4a1f55);will-change:transform}.gb-pen-cursor svg{width:100%;display:block;overflow:visible}.gb-pen-cursor.on{opacity:1}',
'@media (prefers-reduced-motion:reduce){.gb-pad *,.gb-post,.gb-post *,.gb-memo{animation:none!important;transition:none!important}}'
].join('\n'); document.head.appendChild(css);

var FOOT='M6.900 7.200C3.900 7 2.700 9.300 3.300 12c.4 1.900 1.300 2.700 1.100 4.800-.3 3 .5 5.900 3 5.900 2.700 0 3.400-2.900 2.800-5.600-.4-1.800.3-2.900.7-4.600.7-2.900-.9-5.100-4-5.300zM1.800 6.900a1 1.200 0 1 0 2 0a1 1.200 0 1 0-2 0zM3.700 4.900a1 1.250 0 1 0 2 0a1 1.250 0 1 0-2 0zM6 3.800a1.050 1.350 0 1 0 2.100 0a1.050 1.350 0 1 0-2.100 0zM8.500 3.900a1.150 1.500 0 1 0 2.300 0a1.150 1.500 0 1 0-2.300 0zM10.900 5.600a1.500 1.900 0 1 0 3 0a1.500 1.900 0 1 0-3 0z';
function foot(c){ var s=el('span'); s.innerHTML='<svg viewBox="0 0 14 24" aria-hidden="true"><path fill="'+c+'" d="'+FOOT+'"/></svg>'; return s.firstChild; }
function cornerArt(c){ var e=el('span','gb-corner '+c); e.setAttribute('aria-hidden','true');
  e.innerHTML='<svg viewBox="0 0 28 28"><path d="M2.5 26C2.5 15 6 6.5 15 3.5c3.5-1.2 7.5-1.3 10.5-.5" fill="none" stroke="#8a6a34" stroke-width="1.3" stroke-linecap="round"/><path d="M4 20c3.5.3 6-1.6 7-5-3.5-.3-6 1.6-7 5zM13 6.5c.8 3.4 3.2 5.3 6.7 5.6-.8-3.4-3.2-5.3-6.7-5.6z" fill="#4a6b3f" opacity=".85"/><g fill="#8a3049"><circle cx="9" cy="5.6" r="3.4"/><circle cx="12.2" cy="8.6" r="3.4"/><circle cx="9" cy="11.6" r="3.4"/><circle cx="5.8" cy="8.6" r="3.4"/></g><circle cx="9" cy="8.6" r="3.1" fill="#6e2434"/><path d="M7.2 8.6a1.8 1.8 0 1 1 1.8 1.8a1.1 1.1 0 1 0-1.1-1.1" fill="none" stroke="#d9b96a" stroke-width="1"/></svg>'; return e; }
function corners(parent){ ['c1','c2','c3','c4'].forEach(function(c){ parent.appendChild(cornerArt(c)); }); }
function penArt(){ var e=el('div','gb-pen-art'); e.setAttribute('aria-hidden','true');
  e.innerHTML='<svg viewBox="0 0 220 98"><defs><linearGradient id="gbPenBody" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#06060c"/><stop offset=".45" stop-color="#2c2c3c"/><stop offset=".62" stop-color="#55556e"/><stop offset="1" stop-color="#101018"/></linearGradient><linearGradient id="gbNib" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#a87c2e"/><stop offset=".5" stop-color="#e9c87a"/><stop offset="1" stop-color="#b98d3e"/></linearGradient><linearGradient id="gbInkGlass" x1="0" x2="1"><stop offset="0" stop-color="#141a38"/><stop offset=".4" stop-color="#2e3a6e"/><stop offset="1" stop-color="#0c1026"/></linearGradient></defs>'
  +'<ellipse cx="42" cy="92" rx="30" ry="4.5" fill="#6b4a1f" opacity=".35"/><path d="M24 88V52c0-6 4-9 9-11h18c5 2 9 5 9 11v36c0 3-2 5-5 5H29c-3 0-5-2-5-5z" fill="url(#gbInkGlass)" stroke="#b98d3e" stroke-width="1.4"/><rect x="33" y="31" width="18" height="11" rx="2" fill="#1a1a26" stroke="#b98d3e" stroke-width="1.3"/><ellipse cx="42" cy="32" rx="8" ry="2.6" fill="#232c52"/><rect x="29" y="60" width="26" height="21" rx="2" fill="#f4e8c4" stroke="#b98d3e"/><circle cx="42" cy="67" r="3.4" fill="#6e2434"/><circle cx="42" cy="67" r="1.4" fill="#d9b96a"/><path d="M34 75h16M36 78.5h12" stroke="#8a6a34" stroke-width="1.2" stroke-linecap="round"/>'
  +'<path d="M137.7 43.1 183 7.1 187.3 12.6 143 49.7z" fill="url(#gbPenBody)"/><path d="M183 7.1 188.5 3l4 5.5-5.2 4.1z" fill="url(#gbNib)"/><path d="M141 40 182 8" stroke="#ffffff" stroke-opacity=".38" stroke-width="2.4" stroke-linecap="round"/>'
  +'<path d="M133 46.8 137.7 43.1 143 49.7 138 53z" fill="url(#gbNib)"/><path d="M122 55.5 133 46.8 138 53 127.6 62.5z" fill="#17171f"/>'
  +'<path d="M86 84Q104 66 116.4 48.5Q124 52 127.6 62.5Q108 78 86 84z" fill="url(#gbNib)" stroke="#8a6420" stroke-width="1"/><path d="M90 80.5 119 55" stroke="#6b4a10" stroke-width="1.3" stroke-linecap="round"/><circle cx="118" cy="56.5" r="2.3" fill="#3a2a08"/>'
  +'<path d="M80 88c2.4 3.4 3.6 5.2 3.6 7a3.6 3.6 0 1 1-7.2 0c0-1.8 1.2-3.6 3.6-7z" fill="#232c52"/></svg>'; return e; }
function miniPen(){ var e=el('span','gb-mini-pen'); e.setAttribute('aria-hidden','true');
  e.innerHTML='<svg viewBox="0 0 42 18"><path d="M15 11 36 2l2.5 4L19 14z" fill="#1c1c28"/><path d="M36 2l3.5-1 1.5 3-2.5 2z" fill="#d9b96a"/><path d="M12 12.5 15 11l4 3-3.5 1.8z" fill="#d9b96a"/><path d="M2 17Q8 12 12 12.5Q9 16.5 2 17z" fill="#e9c87a" stroke="#8a6420" stroke-width=".8"/></svg>'; return e; }
var pad=el('aside','gb-pad'); pad.hidden=true; pad.setAttribute('aria-label','놀이 기록 메모지');
var tab=btn('','gb-tab',function(){ fold(false); }), sh=el('div','gb-sheet'), h5=el('h5','','놀이 기록'), dots=el('small'), ol=el('ol');
dots.innerHTML='기록 중<i>.</i><i>.</i><i>.</i>'; h5.firstChild.replaceWith(el('span','gb-ttl','놀이 기록')); h5.appendChild(dots); h5.appendChild(miniPen()); sh.appendChild(h5); sh.appendChild(ol); corners(sh);
sh.appendChild(btn('방명록에 남기기','gb-send',function(){ openBook('write'); }));
var fb=btn('–','gb-fold',function(){ fold(true); }); fb.setAttribute('aria-label','메모지 접기'); sh.appendChild(fb);
pad.appendChild(tab); pad.appendChild(sh); document.body.appendChild(pad);
var folded=read(localStorage,'rosetta-house:pad:v1',null), peek=false;
if(!folded) folded={v:window.innerWidth<900}; 
var foldT=0;
function fold(v){
  clearTimeout(foldT);
  if(v&&!pad.classList.contains('fold')){ pad.classList.add('out'); foldT=setTimeout(function(){ if(pad.classList.contains('play')) peek=false; else { folded.v=true; write(localStorage,'rosetta-house:pad:v1',folded); } placePad(inHouse()); pad.classList.remove('out'); },calm?0:400); return; }
  pad.classList.remove('out');
  if(pad.classList.contains('play')) peek=!v; else { folded.v=v; write(localStorage,'rosetta-house:pad:v1',folded); }
  placePad(inHouse()); if(!v) ol.scrollTop=ol.scrollHeight;
}
/* 기록지를 한 번 터치하면 바로 옆으로 빠진다 (버튼은 제 일만 한다) */
sh.addEventListener('click',function(e){ if(e.target.closest&&e.target.closest('button')) return; fold(true); });
function stepText(s){ return Z[s.z].n+(s.p.length?' · '+s.p.join(', '):' 들렀음'); }
var FED='고양이 밥 주기'; function fedIn(st){ return st.some(function(x){ return x.p.indexOf(FED)>=0; }); }
function drawPad(fresh){
  ol.innerHTML='';
  if(!S.steps.length){ ol.appendChild(el('li','','방에 들어가면 여기에 저절로 적혀요')); }
  S.steps.forEach(function(s,i){ var li=el('li',fresh&&i===S.steps.length-1?'new':''); li.appendChild(foot(Z[s.z].c)); li.appendChild(el('b','',stepText(s))); ol.appendChild(li); });
  ol.scrollTop=ol.scrollHeight;
  var l=last(); tab.innerHTML=''; tab.classList.remove('new'); void tab.offsetWidth; var dot=el('span'); dot.style.cssText='display:block;width:6px;height:6px;border-radius:50%;margin:0 auto 8px;background:'+(l?Z[l.z].c:'#b98d5a'); tab.appendChild(dot); tab.appendChild(document.createTextNode('놀이 기록')); if(fresh) tab.classList.add('new');
  tab.setAttribute('aria-label','놀이 기록 메모지 펼치기'+(l?'. 지금 '+stepText(l):''));
}
function shown(q){ var e=document.querySelector(q); return !!e; }
function placePad(on){
  var st=document.getElementById('stage'), intro=document.getElementById('houseIntro');
  var busy=!on||!book.hidden||(intro&&!intro.hidden)||shown('.tg-sheet:not([hidden])')||shown('#lockPanel:not([hidden])')||(st&&(st.classList.contains('drawer-open')||st.classList.contains('card-open')));
  pad.hidden=!!busy; if(busy) return;
  var p=document.querySelector('.play-panel:not([hidden])'), sp=document.getElementById('sandPanel'), playing=!!p||window.__petOpen||!!(sp&&!sp.hidden);
  if(!playing) peek=false;
  pad.classList.toggle('play',playing); pad.classList.toggle('side',!!p);
  pad.classList.toggle('fold',playing?!peek:folded.v);
}

/* ---------- 메모 한 장 그리기 ---------- */
var SPOT={sense:[128,62],emotion:[224,62],idea:[320,62],understand:[150,128],awareness:[298,128],garden:[46,136],front:[224,150]};
function pen(q,px,w){ q.font=(w||400)+' '+px+'px "Gowun Batang","Noto Serif KR",serif'; }
function lines(q,t,w){ var out=[],cur=''; Array.from(t).forEach(function(ch){ if(ch==='\n'||q.measureText(cur+ch).width>w){ out.push(cur); cur=ch==='\n'?'':ch; } else cur+=ch; }); if(cur) out.push(cur); return out; }
function drawFoot(q,x,y,a,c,s,flip){ q.save(); q.translate(x,y); q.rotate(a); q.scale(flip?-s:s,s); q.translate(-7,-12); q.fillStyle=c; q.fill(new Path2D(FOOT)); q.restore(); }
function drawMap(q,steps){
  q.lineWidth=2; q.strokeStyle='#8a6a4a'; q.lineJoin='round';
  q.beginPath(); q.moveTo(66,30); q.lineTo(224,2); q.lineTo(382,30); q.closePath(); q.stroke();
  [['sense',80,32,96],['emotion',176,32,96],['idea',272,32,96],['understand',80,96,130],['awareness',238,96,130]].forEach(function(r){ q.globalAlpha=.2; q.fillStyle=Z[r[0]].c; q.fillRect(r[1],r[2],r[3],62); q.globalAlpha=1; q.strokeRect(r[1],r[2],r[3],62); });
  q.strokeRect(210,112,28,46);
  q.strokeStyle='#6d9a3f'; q.beginPath(); q.arc(26,118,13,0,7); q.moveTo(26,131); q.lineTo(26,158); q.moveTo(4,158); q.lineTo(74,158); q.stroke();
  q.textAlign='center'; q.textBaseline='alphabetic'; pen(q,18); q.fillStyle='#6b4a2c';
  [['sense',128,51],['emotion',224,51],['idea',320,51],['understand',145,115],['awareness',303,115],['garden',50,176]].forEach(function(o){ q.fillText(Z[o[0]].n,o[1],o[2]); });
  var P=steps.slice(-14).map(function(s,i,A){ var c=SPOT[s.z],k=A.slice(0,i).filter(function(x){ return x.z===s.z; }).length; return {x:c[0]+[0,-24,24,-12,12][k%5],y:c[1]+[14,20,9,24,16][k%5],c:Z[s.z].c}; });
  P.forEach(function(b,i){ if(!i){ if(P.length===1){ drawFoot(q,b.x-6,b.y,0.1,b.c,.8); drawFoot(q,b.x+7,b.y-5,0.1,b.c,.8,true); } return; }
    var a=P[i-1],dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,bow=(i%2?1:-1)*Math.min(20,L*.16),mx=(a.x+b.x)/2-dy/L*bow,my=(a.y+b.y)/2+dx/L*bow,n=Math.max(2,Math.round(L/15));
    for(var j=i===1?0:1;j<=n;j++){ var t=j/n,u=1-t,x=u*u*a.x+2*u*t*mx+t*t*b.x,y=u*u*a.y+2*u*t*my+t*t*b.y,tx=2*u*(mx-a.x)+2*t*(b.x-mx),ty=2*u*(my-a.y)+2*t*(b.y-my),l=Math.hypot(tx,ty)||1,sd=j%2?3.4:-3.4; drawFoot(q,x-ty/l*sd,y+tx/l*sd,Math.atan2(tx,-ty),t<.5?a.c:b.c,.56,j%2); } });
}
function drawRose(q,x,y,fx,fy){ q.save(); q.translate(x,y); q.scale(fx,fy);
  q.strokeStyle='rgba(138,106,52,.85)'; q.lineWidth=1.6; q.beginPath(); q.moveTo(0,34); q.quadraticCurveTo(1,14,16,4); q.quadraticCurveTo(24,-1,34,0); q.stroke();
  q.fillStyle='rgba(74,107,63,.85)';
  [[5,24,-.7],[20,7,.5]].forEach(function(l){ q.save(); q.translate(l[0],l[1]); q.rotate(l[2]); q.beginPath(); q.ellipse(0,0,8,3.4,0,0,7); q.fill(); q.restore(); });
  q.fillStyle='rgba(138,48,73,.92)';
  [[0,-6],[6,0],[0,6],[-6,0]].forEach(function(o){ q.beginPath(); q.arc(11+o[0],11+o[1],6,0,7); q.fill(); });
  q.fillStyle='#6e2434'; q.beginPath(); q.arc(11,11,5.6,0,7); q.fill();
  q.strokeStyle='#d9b96a'; q.lineWidth=1.4; q.beginPath(); q.arc(11,11,3.1,.4,5.4); q.stroke(); q.beginPath(); q.arc(11,11,1.5,2.2,7.6); q.stroke();
  q.restore(); }
function memo(o){
  /* 고서 한 페이지: 바랜 종이, 얼룩, 그을린 가장자리, 금박 이중선, 모서리 장미, 만년필 잉크 글씨 */
  var W=480,c=document.createElement('canvas'),q=c.getContext('2d'); c.width=W; c.height=10;
  var d=new Date(o.at), rows=[]; pen(q,21);
  o.steps.slice(-8).forEach(function(s){ lines(q,stepText(s),356).forEach(function(t,i){ rows.push({t:t,c:i?null:Z[s.z].c}); }); });
  if(o.steps.length>8) rows.unshift({t:'앞서 '+(o.steps.length-8)+'곳을 더 다녀왔고,',c:null});
  pen(q,25); var msg=o.line?lines(q,o.line,392):[];
  var yR=150, h=yR+rows.length*34+(msg.length?26+msg.length*38:0)+56;
  c.height=h; q=c.getContext('2d');
  q.fillStyle=o.paper; q.fillRect(0,0,W,h);
  var lg=q.createLinearGradient(0,0,W,h); lg.addColorStop(0,'rgba(201,155,77,.30)'); lg.addColorStop(.38,'rgba(255,248,224,.16)'); lg.addColorStop(.72,'rgba(185,141,62,.14)'); lg.addColorStop(1,'rgba(138,90,36,.34)');
  q.fillStyle=lg; q.fillRect(0,0,W,h);
  [[86,54,120,64,'rgba(168,106,46,.20)'],[404,h-70,140,84,'rgba(150,92,36,.22)'],[372,86,84,52,'rgba(138,90,36,.18)'],[120,h-46,96,56,'rgba(185,141,62,.18)'],[250,h*.55,170,90,'rgba(201,155,77,.10)']].forEach(function(st){
    q.save(); q.translate(st[0],st[1]); q.scale(1,st[3]/st[2]);
    var rg=q.createRadialGradient(0,0,4,0,0,st[2]/2); rg.addColorStop(0,st[4]); rg.addColorStop(1,'rgba(138,90,36,0)');
    q.fillStyle=rg; q.beginPath(); q.arc(0,0,st[2]/2,0,7); q.fill(); q.restore(); });
  var sp=q.createLinearGradient(0,0,52,0); sp.addColorStop(0,'rgba(90,61,34,.42)'); sp.addColorStop(1,'rgba(90,61,34,0)');
  q.fillStyle=sp; q.fillRect(0,0,52,h);
  q.strokeStyle='rgba(150,116,66,.30)'; q.lineWidth=1;
  for(var y=118;y<h-18;y+=34){ q.beginPath(); q.moveTo(44,y); q.lineTo(436,y); q.stroke(); }
  q.strokeStyle='rgba(150,116,66,.45)'; q.beginPath(); q.moveTo(44,34); q.lineTo(436,34); q.stroke();
  var vg=q.createRadialGradient(W/2,h/2,Math.min(W,h)*.34,W/2,h/2,Math.max(W,h)*.72);
  vg.addColorStop(0,'rgba(90,58,28,0)'); vg.addColorStop(.78,'rgba(90,58,28,.13)'); vg.addColorStop(1,'rgba(74,44,18,.44)');
  q.fillStyle=vg; q.fillRect(0,0,W,h);
  q.strokeStyle='rgba(185,141,62,.85)'; q.lineWidth=1.8; q.strokeRect(15,15,W-30,h-30);
  q.strokeStyle='rgba(185,141,62,.45)'; q.lineWidth=1; q.strokeRect(21,21,W-42,h-42);
  drawRose(q,24,24,1,1); drawRose(q,W-24,24,-1,1); drawRose(q,24,h-24,1,-1); drawRose(q,W-24,h-24,-1,-1);
  q.strokeStyle='rgba(90,50,20,.55)'; q.lineWidth=3; q.strokeRect(1.5,1.5,W-3,h-3);
  q.textBaseline='alphabetic'; q.textAlign='left';
  q.fillStyle='#7a5c30'; pen(q,17); q.fillText(d.getFullYear()+'. '+(d.getMonth()+1)+'. '+d.getDate()+'  '+'일월화수목금토'[d.getDay()]+'요일',48,62);
  q.shadowColor='rgba(35,44,82,.45)'; q.shadowBlur=1.1;
  q.fillStyle='#5c1f2e'; pen(q,32,700); q.fillText(o.nick,48,104);
  var nw=q.measureText(o.nick).width; q.shadowBlur=0; q.fillStyle='#7a5c30'; pen(q,19); q.fillText(' 다녀감',52+nw,104);
  q.textAlign='right'; q.fillStyle='#a87c2e'; pen(q,16,700); q.fillText('로제타의 집',432,62); q.textAlign='left';
  pen(q,22); q.shadowColor='rgba(35,44,82,.5)'; q.shadowBlur=1;
  rows.forEach(function(r,i){ var yy=yR+8+i*34;
    if(r.c){ q.shadowBlur=0; q.fillStyle=r.c; q.beginPath(); q.arc(56,yy-7,3.6,0,7); q.fill(); q.shadowBlur=1; }
    q.fillStyle='#2a3358'; q.fillText(r.t,70,yy); });
  var y2=yR+rows.length*34+(rows.length?16:0);
  if(msg.length){ pen(q,26); q.fillStyle='#232c52'; q.shadowBlur=1.3; msg.forEach(function(t,i){ q.fillText(t,48,y2+30+i*38); }); }
  q.shadowBlur=0;
  if(fedIn(o.steps)){ q.fillStyle='#7a5c30'; pen(q,16); q.textAlign='right'; q.fillText('고양이에게 밥을 주었어요',420,h-24); q.textAlign='left'; }
  return c;
}
function memoUrl(o){ var c=memo(o),k=.86,u=c.toDataURL('image/jpeg',k); while(u.length>100000&&k>.3){ k-=.1; u=c.toDataURL('image/jpeg',k); } return u; }
function fontReady(t){ if(!document.fonts||!document.fonts.load) return Promise.resolve(); return Promise.race([Promise.all([document.fonts.load('30px "Gowun Batang"',t),document.fonts.load('700 30px "Gowun Batang"',t)]),new Promise(function(r){ setTimeout(r,2500); })]).catch(function(){}); }

/* ---------- 방명록 ---------- */
var book=el('section','gb-book'); book.hidden=true; book.setAttribute('role','dialog'); book.setAttribute('aria-modal','true'); book.setAttribute('aria-label','우체통 방명록'); document.body.appendChild(book);
var B={view:'',items:[],end:false,busy:false,conf:'',host:false,rep:{},msg:'',draft:'',paper:0,back:null,seq:0};
var LOCAL=read(localStorage,LKEY,[]); if(!Array.isArray(LOCAL)) LOCAL=[];
function saveLocal(){ write(localStorage,LKEY,LOCAL.slice(0,12)); }
function openBook(v){ if(book.hidden) B.back=document.activeElement; book.hidden=false; document.body.classList.add('gb-open'); hideAsk(); placePad(false); B.msg=''; if(v==='write') viewWrite(); else viewWall(true); book.scrollTop=0; var f=book.querySelector('button'); if(f) f.focus({preventScroll:true}); }
function closeBook(){ book.hidden=true; book.innerHTML=''; B.view=''; document.body.classList.remove('gb-open'); placePad(inHouse()); if(B.back&&B.back.focus) B.back.focus({preventScroll:true}); }
document.addEventListener('keydown',function(e){ if(book.hidden) return; e.stopPropagation(); if(e.key==='Escape') closeBook(); },true);
function top(t,s){ book.innerHTML=''; var i=el('div','gb-in'),h=el('div','gb-top'),d=el('div'); d.appendChild(el('h3','',t)); d.appendChild(el('p','',s)); h.appendChild(d); var pa=penArt(); pa.classList.add('gb-top-pen'); h.appendChild(pa); h.appendChild(btn('닫기','',closeBook)); i.appendChild(h); corners(i); book.appendChild(i); return i; }

function viewWrite(){
  B.view='write'; var i=top('방명록에 한마디','오늘 다녀간 길이 책 한 페이지에 담겼어요. 만년필로 쓱싹, 한마디만 남겨 주세요.');
  var g=el('div','gb-write'),f=el('figure','gb-memo'),im=el('img'); f.appendChild(im); g.appendChild(f);
  var steps=S.steps.map(function(s){ return {z:s.z,p:s.p.slice()}; }), at=Date.now();
  function pack(){ return {nick:K.clean(T.nick(),12)||'누군가',steps:steps,line:K.clean(B.draft.replace(/\s+/g,' '),60),paper:PAPERS[B.paper],at:at}; }
  var tm=0,seq=0; function paint(){ var o=pack(),n=++seq; fontReady(o.nick+o.line+'왔다감로제타의집우체통앞서곳을더다녀왔고년월일요화수목금토들렀음'+steps.map(stepText).join('')).then(function(){ if(n!==seq||B.view!=='write') return; im.src=memo(o).toDataURL('image/png'); im.alt=o.nick+' 왔다 감. '+steps.map(stepText).join(', ')+(o.line?'. '+o.line:''); }); }
  var F=el('div','gb-form'),lb=el('label','','남기고 싶은 한마디'),ta=el('textarea'); ta.id='gbLine'; lb.htmlFor='gbLine'; ta.rows=2; ta.maxLength=60; ta.placeholder='오늘 놀이는 어땠나요?'; ta.value=B.draft;
  ta.oninput=function(){ B.draft=ta.value; clearTimeout(tm); tm=setTimeout(paint,180); movePen(); }; var ph=el('div','gb-pen-head'); ph.appendChild(lb); ph.appendChild(penArt()); F.appendChild(ph); var tw=el('div','gb-ta-wrap'); tw.appendChild(ta); var penCur=el('div','gb-pen-cursor'); penCur.setAttribute('aria-hidden','true'); penCur.innerHTML='<svg viewBox="0 0 100 64"><defs><linearGradient id="gbNib2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#a87c2e"/><stop offset=".5" stop-color="#e9c87a"/><stop offset="1" stop-color="#b98d3e"/></linearGradient></defs><path d="M30 34 84 4l5 7L38 42z" fill="#1c1c28"/><path d="M84 4l7-3 4 6-6 4z" fill="url(#gbNib2)"/><path d="M34 32 80 7" stroke="#fff" stroke-opacity=".35" stroke-width="2.4" stroke-linecap="round"/><path d="M24 38l6-4 8 8-6 4z" fill="url(#gbNib2)"/><path d="M2 60Q14 44 24 40Q28 48 30 52Q16 60 2 60z" fill="url(#gbNib2)" stroke="#8a6420"/><path d="M6 56 22 44" stroke="#6b4a10" stroke-width="1.3" stroke-linecap="round"/></svg>'; tw.appendChild(penCur); F.appendChild(tw); corners(F);
  /* 글자가 생길 때마다 만년필 펜촉이 캐럿 자리로 따라 움직이며 쓴다 */
  var mirror=el('div'); mirror.setAttribute('aria-hidden','true'); mirror.style.cssText='position:absolute;visibility:hidden;white-space:pre-wrap;word-break:break-all;pointer-events:none'; tw.appendChild(mirror);
  var penX=0,penY=0,penTx=0,penTy=0,penRaf=0,penTilt=0;
  function caretPos(){
    var cs=getComputedStyle(ta); mirror.style.font=cs.font; mirror.style.letterSpacing=cs.letterSpacing; mirror.style.lineHeight=cs.lineHeight; mirror.style.padding=cs.padding; mirror.style.width=ta.clientWidth+'px'; mirror.style.boxSizing='border-box';
    var upto=ta.value.slice(0,ta.selectionStart==null?ta.value.length:ta.selectionStart);
    mirror.textContent=upto; var mark=el('span','', '\u200b'); mirror.appendChild(mark);
    return {x:mark.offsetLeft,y:mark.offsetTop-ta.scrollTop};
  }
  function penFrame(){
    penX+=(penTx-penX)*.32; penY+=(penTy-penY)*.32; penTilt*=.82;
    penCur.style.transform='translate('+(penX-4)+'px,'+(penY-52)+'px) rotate('+penTilt.toFixed(2)+'deg)';
    if(Math.abs(penTx-penX)>.4||Math.abs(penTy-penY)>.4||Math.abs(penTilt)>.2) penRaf=requestAnimationFrame(penFrame); else penRaf=0;
  }
  function movePen(){ if(!ta.isConnected) return; var c=caretPos(); penTx=c.x; penTy=c.y+34; penTilt=-7-Math.random()*5; penCur.classList.add('on'); if(!penRaf) penRaf=requestAnimationFrame(penFrame); }
  ta.addEventListener('focus',movePen); ta.addEventListener('click',movePen); ta.addEventListener('keyup',movePen);
  ta.addEventListener('blur',function(){ penCur.classList.remove('on'); });
  var r=el('div','gb-row'),nk=el('span','nk',T.nick()); r.appendChild(nk); r.appendChild(btn('다른 별명','',function(){ T.newNick(); nk.textContent=T.nick(); paint(); })); F.appendChild(r);
  var r2=el('div','gb-row'); PAPERS.forEach(function(p,k){ var b=btn('','gb-swatch'+(k===B.paper?' on':''),function(){ B.paper=k; r2.querySelectorAll('button').forEach(function(x,j){ x.classList.toggle('on',j===k); x.setAttribute('aria-pressed',j===k); }); paint(); }); b.style.background=p; b.setAttribute('aria-pressed',k===B.paper); b.setAttribute('aria-label',['크림','분홍','연두','하늘색'][k]+' 종이'); r2.appendChild(b); }); F.appendChild(r2);
  var note=el('p','gb-say'); note.hidden=true; note.style.background='#f3e2d2'; F.appendChild(note);
  var r3=el('div','gb-row'); r3.appendChild(btn('우체통에 넣기','main',function(b){
    if(b.disabled) return; if(!steps.length&&!B.draft.trim()){ note.hidden=false; note.textContent='아직 놀이 기록이 없어요. 한마디를 적거나 방에서 놀다 와 주세요.'; return; }
    if(B.draft.trim()&&!K.clean(B.draft.replace(/\s+/g,' '),60)){ note.hidden=false; note.textContent='다른 손님도 함께 보는 방명록이에요. 고운 말로 바꿔 주세요.'; return; }
    b.disabled=true; b.textContent='넣는 중…'; var o=pack();
    fontReady(o.nick+o.line).then(function(){ var m={id:newId(),fed:fedIn(o.steps),nick:o.nick,line:o.line,img:memoUrl(o),at:at}; return post(m).then(function(){ return true; },function(){ LOCAL.unshift(m); saveLocal(); return false; }); }).then(function(ok){
      S={steps:[],at:Date.now(),asked:1,id:Date.now()}; saveTrail(); drawPad(); B.draft=''; buzz([18,50,34]); tone(392,.12,.04); setTimeout(function(){ tone(587,.2,.035); },120); knock();
      if(book.hidden) return; viewWall(true); B.msg=ok?'메모를 우체통에 넣었어요. 고마워요, 또 놀러 오세요!':'지금은 우체통에 넣지 못해서 이 기기에 간직해 두었어요. 아래에서 다시 부칠 수 있어요.'; renderWall();
    });
  })); r3.appendChild(btn('다른 메모 구경하기','',function(){ B.msg=''; viewWall(true); })); F.appendChild(r3);
  F.appendChild(el('small','','메모는 별명으로 남고 이 집에 온 다른 손님도 볼 수 있어요. 이름이나 연락처는 적지 말아 주세요. 내가 쓴 메모는 이 기기에서 언제든 뗄 수 있어요.'));
  g.appendChild(F); i.appendChild(g); paint();
}
function newId(){ var n=String(9e12-Date.now()); while(n.length<13) n='0'+n; return 'g'+n+'-'+Math.random().toString(36).slice(2,8); }
function col(){ return T.db.collection('houseExhibit'); }
function post(m){ if(!K.imgRe.test(m.img)||m.img.length>100000) return Promise.reject(); return T.open.start().then(function(ok){ if(!ok) throw 0; return col().doc(m.id).set({uid:T.uid,nick:m.nick,emotion:m.fed?KIND+'밥':KIND,line:m.line,img:m.img,at:K.srvTime(),hidden:false}); }); }
function load(reset){
  if(B.busy&&!reset) return; var n=++B.seq; if(reset){ B.items=[]; B.end=false; } B.busy=true; B.fail=false; renderWall();
  T.open.start().then(function(ok){
    if(!ok) throw 0; var id=firebase.firestore.FieldPath.documentId(),q=col(); if(!T.host) q=q.where('hidden','==',false); q=q.orderBy(id); B.host=T.host;
    var l=B.items[B.items.length-1]; q=l?q.startAfter(l.id):q.startAt('g'); return q.endBefore('h').limit(PAGE).get();
  }).then(function(s){ if(n!==B.seq) return; s.forEach(function(d){ var x=d.data(); x.id=d.id; if(String(x.emotion).indexOf(KIND)===0&&K.imgRe.test(x.img||'')) B.items.push(x); }); B.end=s.size<PAGE; B.busy=false; renderWall(); if(T.host&&reset) counts(); })
  .catch(function(e){ if(n!==B.seq) return; try{ if(e) console.info('[우체통 방명록]',e.code||e); }catch(x){} B.busy=false; B.fail=true; renderWall(); });
}
function counts(){ T.db.collection('houseReports').limit(300).get().then(function(s){ B.rep={}; s.forEach(function(d){ var k=d.data().item; B.rep[k]=(B.rep[k]||0)+1; }); renderWall(); }).catch(function(){}); }
function viewWall(reset){ B.view='wall'; B.conf=''; load(reset); }
function card(d,local){
  var f=el('figure','gb-memo'+(d.hidden?' off':'')),k=0; for(var j=0;j<d.id.length;j++) k=(k*31+d.id.charCodeAt(j))%997; f.style.setProperty('--r',(k%7-3)*.7+'deg');
  var im=el('img'); im.src=d.img; im.loading='lazy'; im.alt=d.nick+' 왔다 감'+(d.line?'. '+d.line:''); f.appendChild(im); var c=el('figcaption'),mine=d.uid===T.uid;
  function gone(p){ p.then(function(){ B.items=B.items.filter(function(x){ return x.id!==d.id; }); B.conf=''; renderWall(); }).catch(function(){ B.msg='지금은 떼지 못했어요. 잠시 뒤 다시 해 주세요.'; renderWall(); }); }
  if(local){ c.appendChild(el('em','','이 기기에만 있어요')); c.appendChild(btn('다시 부치기','',function(b){ b.disabled=true; b.textContent='넣는 중…'; post(d).then(function(){ LOCAL=LOCAL.filter(function(x){ return x.id!==d.id; }); saveLocal(); knock(); B.msg='메모를 우체통에 넣었어요.'; load(true); }).catch(function(){ B.msg='아직 부치지 못했어요. 잠시 뒤 다시 해 주세요.'; renderWall(); }); })); }
  else if(B.conf===d.id){ c.appendChild(btn('정말 떼기','main',function(){ gone(col().doc(d.id).delete()); })); c.appendChild(btn('그만두기','',function(){ B.conf=''; renderWall(); })); }
  else{
    if(mine) c.appendChild(el('em','','내 메모')); else if(!B.host&&d.emotion===KIND+'밥') c.appendChild(el('em','','고양이 밥 준 손님')); else if(B.host&&B.rep[d.id]) c.appendChild(el('em','','이상해요 '+B.rep[d.id]));
    if(B.host) c.appendChild(btn(d.hidden?'다시 보이기':'숨기기','',function(){ col().doc(d.id).update({hidden:!d.hidden}).then(function(){ d.hidden=!d.hidden; renderWall(); }).catch(function(){}); }));
    if(mine||B.host) c.appendChild(btn('떼기','',function(){ B.conf=d.id; renderWall(); })); else c.appendChild(btn('이상해요','',function(){ K.report(d.id); renderWall(); }));
  }
  f.appendChild(c); return f;
}
function renderWall(){
  if(book.hidden||B.view!=='wall') return; var keep=book.scrollTop, i=top('우체통 방명록','로제타의 집에 다녀간 손님들이 남긴 메모예요.');
  var r=el('div','gb-row'); r.appendChild(btn('나도 메모 남기기','main',viewWrite)); if(K.hostMode&&!T.host) r.appendChild(btn('집주인으로 들어가기 (구글)','',K.hostSignIn)); i.appendChild(r);
  if(B.msg) { var m=el('p','gb-say',B.msg); m.setAttribute('role','status'); i.appendChild(m); }
  var fed=[]; B.items.forEach(function(d){ if(d.emotion===KIND+'밥'&&!d.hidden&&fed.indexOf(d.nick)<0) fed.push(d.nick); });
  if(fed.length) i.appendChild(el('p','gb-say gb-fed','헬렌의 고양이에게 밥을 준 손님: '+fed.slice(0,8).join(', ')+(fed.length>8?' 그리고 '+(fed.length-8)+'명':'')));
  var g=el('div','gb-wall'); LOCAL.forEach(function(d){ g.appendChild(card(d,true)); });
  var L=B.items.filter(function(d){ return B.host||K.me.hid.indexOf(d.id)<0; }); L.forEach(function(d){ g.appendChild(card(d)); });
  if(g.children.length) i.appendChild(g);
  if(B.busy) i.appendChild(el('p','gb-say','우체통을 여는 중이에요…'));
  else if(B.fail){ i.appendChild(el('p','gb-say','지금은 우체통을 열지 못했어요.')); i.appendChild(btn('다시 열기','',function(){ load(!B.items.length); })); }
  else if(!L.length&&!LOCAL.length) i.appendChild(el('p','gb-say','아직 메모가 없어요. 첫 손님이 되어 주세요.'));
  else if(!B.end) i.appendChild(btn('메모 더 보기','',function(){ load(false); }));
  if(L.length){ var n=el('p','','\'이상해요\'를 누르면 그 메모가 내 화면에서 사라지고 집주인에게 알려져요.'); n.style.cssText='color:#c9d4c2;font-size:13px;line-height:1.6'; i.appendChild(n); }
  book.scrollTop=keep;
}
setInterval(function(){ if(!book.hidden&&B.view==='wall'&&!B.busy&&T.host!==B.host&&T.state==='ready') load(true); },1500);

/* ---------- 집 앞 우체통 (첫 화면) ---------- */
var mz=document.getElementById('mansion'),post2=null;
if(mz){
  post2=el('button','hotspot gb-post'); post2.type='button'; post2.setAttribute('aria-label','우체통 방명록 열기');
  post2.innerHTML='<svg viewBox="0 0 100 210" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs><linearGradient id="gbRed" x1="0" x2="1"><stop offset="0" stop-color="#7c2b20"/><stop offset=".3" stop-color="#c4553f"/><stop offset=".55" stop-color="#b0432f"/><stop offset="1" stop-color="#5f2018"/></linearGradient><linearGradient id="gbWood" x1="0" x2="1"><stop offset="0" stop-color="#4a2f1a"/><stop offset=".45" stop-color="#8a5f36"/><stop offset="1" stop-color="#3a2210"/></linearGradient><radialGradient id="gbSh"><stop offset="0" stop-color="#0009"/><stop offset="1" stop-color="#0000"/></radialGradient></defs>'+
   '<ellipse cx="52" cy="203" rx="44" ry="8" fill="url(#gbSh)"/><path d="M42 104h17v98H42z" fill="url(#gbWood)"/><path d="M30 104h41l-6 12H36z" fill="#3a2210"/>'+
   '<path d="M8 104V52C8 22 27 6 50 6s42 16 42 46v52z" fill="url(#gbRed)" stroke="#4d1a13" stroke-width="2"/><path d="M16 98V54c0-24 15-39 34-39s34 15 34 39v44z" fill="none" stroke="#e58d6f" stroke-opacity=".45" stroke-width="2"/>'+
   '<rect x="24" y="43" width="52" height="10" rx="4" fill="#2a0f0a"/><path d="M30 47l7-15 36 5-3 12z" fill="#fff3c4"/><path d="M39 37l27 4M37 41l22 3" stroke="#a5502f" stroke-width="1.500"/><rect x="24" y="46" width="52" height="7" rx="3" fill="#4d1a13"/>'+
   '<rect x="27" y="65" width="46" height="26" rx="3" fill="#f2dfb8" stroke="#4d1a13" stroke-width="1.500"/><path d="M28 66l22 14 22-14" fill="none" stroke="#7c2b20" stroke-width="2"/><g class="flag"><path d="M90 60V30h4v30z" fill="#e9b45f"/><path d="M94 30h14l-4 6 4 6H94z" fill="#e9b45f"/></g></svg><span>방명록</span>';
  post2.onclick=function(){ openBook(S.steps.length?'write':'wall'); }; mz.appendChild(post2);
}
/* ---------- 헬렌의 고양이 밥 ---------- */
var bowl=null,cat=null,feeding=false;
function shot(c,r){ cat.style.backgroundPosition=(c/3*100)+'% '+(r*100)+'%'; }
function ate(z){ enter(z); var l=last(); if(l.p.indexOf(FED)<0){ l.p.push(FED); wrote(); } }
function crunch(n){ for(var i=0;i<n;i++) setTimeout(function(){ tone(210+Math.random()*90,.04,.03); },i*320); }
if(mz){
  bowl=el('button','hotspot gb-bowl'); bowl.type='button'; bowl.setAttribute('aria-label','헬렌의 고양이에게 밥 주기');
  bowl.innerHTML='<svg viewBox="0 0 100 46" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs><linearGradient id="gbBw" x1="0" x2="1"><stop offset="0" stop-color="#b9c8d4"/><stop offset=".4" stop-color="#f4f1e6"/><stop offset="1" stop-color="#8ba0b0"/></linearGradient></defs><path d="M8 14h84l-9 27c-1 3-3 4-6 4H23c-3 0-5-1-6-4z" fill="url(#gbBw)"/><path d="M12 26h76l-2 6H14z" fill="#4a7fa5"/><ellipse cx="50" cy="14" rx="42" ry="9" fill="#d9e1e6"/><ellipse cx="50" cy="15" rx="36" ry="6.500" fill="#5b6b76"/><g class="kib" fill="#a8703c"><ellipse cx="50" cy="13" rx="33" ry="7"/><g fill="#c98f4e"><circle cx="32" cy="12" r="4"/><circle cx="43" cy="9" r="4"/><circle cx="55" cy="10" r="4"/><circle cx="66" cy="12" r="4"/><circle cx="49" cy="14" r="4"/></g></g><g class="fall" fill="#c98f4e">'+[30,40,48,56,64,44,60,36,52].map(function(x,i){ return '<circle cx="'+x+'" cy="10" r="3.500" style="--i:'+i+'"/>'; }).join('')+'</g><ellipse cx="50" cy="45" rx="40" ry="3" fill="#000" opacity=".35"/></svg><span>고양이 밥</span>';
  cat=el('i','gb-cat'); cat.hidden=true; cat.setAttribute('aria-hidden','true'); mz.appendChild(cat); mz.appendChild(bowl);
  bowl.onclick=function(){
    if(feeding) return; feeding=true; bowl.classList.remove('pour'); void bowl.offsetWidth; bowl.classList.add('pour','full'); crunch(3); buzz([10,60,10,60,10]); hideAsk();
    var fr=0,iv; cat.hidden=false; cat.style.setProperty('--f',1); cat.style.transitionDuration='0s'; cat.style.left='60%'; shot(0,0); void cat.offsetWidth;
    var walk=calm?200:3600; cat.style.transitionDuration=walk+'ms'; cat.style.left=((bowl.offsetLeft+6)/mz.clientWidth*100)+'%'; iv=setInterval(function(){ shot(fr=(fr+1)%4,0); },190);
    setTimeout(function(){ clearInterval(iv); shot(0,0); cat.classList.add('eat'); crunch(10); buzz([8,300,8,300,8,300,8]); ate('front'); },walk);
    setTimeout(function(){ cat.classList.remove('eat'); bowl.classList.remove('full','pour'); shot(1,1); tone(330,.5,.02); feeding=false; if(!inHouse()&&book.hidden) slip('고양이가 밥을 먹었어요'); setTimeout(function(){ if(!feeding) shot(0,1); },1400); },walk+4300);
  };
}

/* 그림 속 귀퉁이: 화면에 박지 않고 집 그림 좌표에 붙인다. 폰에서는 그림 옆이 잘리므로
   보이는 그림 가장자리 안쪽 구석에 놓아 첫 화면에서 찾을 수 있게 한다 */
function cornerInPicture(){
  if(!mz) return; var stage=document.getElementById('heroStage'); if(!stage) return;
  var m=mz.getBoundingClientRect(), st=stage.getBoundingClientRect(); if(!m.width) return;
  var visL=Math.max(0,st.left-m.left), visR=Math.min(m.width,st.right-m.left);
  if(bowl) bowl.style.left=(visL+28)+'px';
  if(post2) post2.style.right=(m.width-visR+28)+'px';
}
if(mz){ cornerInPicture(); window.addEventListener('resize',cornerInPicture); window.addEventListener('orientationchange',cornerInPicture); setTimeout(cornerInPicture,300); setTimeout(cornerInPicture,1200); }
function knock(){ [post2].forEach(function(p){ if(!p) return; p.classList.remove('sent'); void p.offsetWidth; p.classList.add('sent'); setTimeout(function(){ p.classList.remove('sent'); },900); }); }

/* 놀고 집을 나설 때 한 번만 묻는다 */
var ask=el('div','gb-ask'); ask.hidden=true; ask.setAttribute('role','status'); document.body.appendChild(ask);
function hideAsk(){ ask.hidden=true; }
var FELTCAT='data:image/jpeg;base64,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';
function slip(t){ ask.innerHTML=''; if(t.indexOf('고양이')>=0){ var ci=el('img','gb-felt-cat'); ci.src=FELTCAT; ci.alt='양모 펠트 고양이'; ask.appendChild(ci); } ask.appendChild(el('p','',t)); var d=el('div'); d.appendChild(btn('방명록에 남기기','main',function(){ openBook('write'); })); d.appendChild(btn('닫기','',hideAsk)); ask.appendChild(d); corners(ask); ask.hidden=false; }
function left(){ if(S.asked||!S.steps.length||!book.hidden) return; S.asked=1; saveTrail(); var m={}; S.steps.forEach(function(s){ m[s.z]=1; }); setTimeout(function(){ if(!inHouse()&&book.hidden) slip('오늘 '+Object.keys(m).length+'곳을 다녀왔어요'); },500); }

/* ---------- 3D: 바닥 발자국과 정원 우체통 ---------- */
var FT={scene:null,m:null,i:0,n:0,lx:0,lz:0,fl:0,side:1,c:'#e9b45f'}, MAXF=160, MB={x:-15.6,z:5.4,yaw:-Math.PI/2+.5,root:null,tag:null}, BW={x:-15.9,z:4.3,root:null,tag:null,busy:false};
function steps3d(){
  if(!H.gl||!H.scene||!H.pos||!window.THREE) return;
  if(FT.scene!==H.scene){
    var c=document.createElement('canvas'); c.width=56; c.height=96; var q=c.getContext('2d'); q.scale(4,4); q.fillStyle='#fff'; q.fill(new Path2D(FOOT));
    var g=new THREE.PlaneGeometry(.17,.3); g.rotateX(-Math.PI/2);
    FT.m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),MAXF);
    FT.m.count=0; FT.m.renderOrder=2; FT.m.frustumCulled=false; FT.m.raycast=function(){}; FT.m.setColorAt(0,new THREE.Color('#fff')); H.scene.add(FT.m); FT.scene=H.scene; FT.i=FT.n=0; FT.lx=H.pos.x; FT.lz=H.pos.z; FT.fl=currentFloorNum();
  }
  var f=currentFloorNum(),dx=H.pos.x-FT.lx,dz=H.pos.z-FT.lz,d=Math.hypot(dx,dz);
  if(Z[H.zone]) FT.c=Z[H.zone].c;
  if(f!==FT.fl||d>2.5){ FT.fl=f; FT.lx=H.pos.x; FT.lz=H.pos.z; return; }
  if(d<.42) return;
  /* 계단 위에서는 찍지 않는다 */
  var y=H.camera.position.y,base=FLOOR_Y[f]; if(Math.abs(y-base-1.6)>.45){ FT.lx=H.pos.x; FT.lz=H.pos.z; return; }
  var a=Math.atan2(-dx,-dz),s=FT.side; FT.side=-s; var o=new THREE.Object3D(); o.position.set(FT.lx+dz/d*.1*s,base+(H.zone==='garden'?.03:.05),FT.lz-dx/d*.1*s); o.rotation.y=a; o.scale.x=s; o.scale.z=1; o.updateMatrix();
  FT.m.setMatrixAt(FT.i,o.matrix); FT.m.setColorAt(FT.i,new THREE.Color(FT.c)); FT.i=(FT.i+1)%MAXF; FT.n=Math.min(MAXF,FT.n+1); FT.m.count=FT.n; FT.m.instanceMatrix.needsUpdate=true; FT.m.instanceColor.needsUpdate=true; FT.lx=H.pos.x; FT.lz=H.pos.z; buzz(6);
}
function mailbox3d(){
  var root=H.gl&&H.garden&&H.garden.g; if(!root) return;
  if(MB.root!==root){
    MB.root=root; var g=new THREE.Group(),M=function(c){ return new THREE.MeshStandardMaterial({color:c,roughness:.65}); },red=M(0xb5483a),dark=M(0x3a1510),cream=M(0xf2dfb8),wood=M(0x8a5f36),gold=M(0xe9b45f);
    function add(geo,m,x,y,z){ var o=new THREE.Mesh(geo,m); o.position.set(x,y,z); o.castShadow=true; g.add(o); return o; }
    add(new THREE.BoxGeometry(.13,.95,.13),wood,0,.47,0); add(new THREE.BoxGeometry(.5,.05,.42),wood,0,.95,0);
    add(new THREE.BoxGeometry(.46,.3,.56),red,0,1.12,0); var r=add(new THREE.CylinderGeometry(.23,.23,.56,28),red,0,1.27,0); r.rotation.x=Math.PI/2;
    add(new THREE.BoxGeometry(.3,.045,.02),dark,0,1.32,.285); add(new THREE.BoxGeometry(.27,.17,.012),cream,0,1.13,.287); var n=add(new THREE.BoxGeometry(.2,.13,.01),M(0xfff3c4),.02,1.38,.27); n.rotation.z=.12;
    add(new THREE.BoxGeometry(.02,.3,.03),gold,.25,1.32,.05); add(new THREE.BoxGeometry(.02,.1,.15),gold,.25,1.42,.12);
    g.position.set(MB.x,0,MB.z); g.rotation.y=MB.yaw; g.scale.setScalar(1.15); root.add(g); H.shadowDirty=3;
    try{ var O=H.occ&&H.occ.garden,cell=(GARDEN.x2-GARDEN.x1)/O.nx; for(var j=0;j<O.nz;j++) for(var i=0;i<O.nx;i++) if(Math.hypot(O.x0+(i+.5)*cell-MB.x,O.z0+(j+.5)*cell-MB.z)<.5) O.a[j*O.nx+i]=1; }catch(e){}
  }
  if(BW.root!==root){ BW.root=root; var bg=new THREE.Group(),bm=new THREE.Mesh(new THREE.CylinderGeometry(.2,.15,.1,28),new THREE.MeshStandardMaterial({color:0xe9e4d6,roughness:.4})),bi=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.02,28),new THREE.MeshStandardMaterial({color:0x5b6b76}));
    BW.food=new THREE.Mesh(new THREE.SphereGeometry(.165,20,8,0,6.3,0,1.57),new THREE.MeshStandardMaterial({color:0xa8703c,roughness:1})); BW.food.scale.y=.38; BW.food.position.y=.1; BW.food.visible=false; bm.position.y=.05; bi.position.y=.093; bm.castShadow=true; bg.add(bm,bi,BW.food); bg.position.set(BW.x,0,BW.z); bg.scale.setScalar(1.25); root.add(bg); }
  var dl=document.getElementById('doorLayer'); if(!dl) return;
  if(!BW.tag||!BW.tag.isConnected){ BW.tag=btn('고양이 밥 주기','door-label tg-wall',function(){ if(H.dragMoved||BW.busy) return; var cue=document.getElementById('sceneCue'); function say(t){ if(cue) cue.textContent=t; }
      if(!window.HELEN_CAT||!HELEN_CAT.feed) return; BW.busy=true; BW.food.visible=true; crunch(3); buzz([10,60,10]); say('밥그릇을 채웠어요. 헬렌의 고양이가 오고 있어요');
      HELEN_CAT.feed({x:BW.x,z:BW.z},{x:-13.7,z:1.5},function(){ crunch(10); say('냠냠, 고양이가 밥을 먹고 있어요'); ate('garden'); },function(){ BW.food.visible=false; BW.busy=false; say('고양이가 배부르게 먹었어요. 밥 준 일이 놀이 기록에 적혔어요'); }); }); BW.tag.style.display='none'; dl.appendChild(BW.tag); }
  var bd=Math.hypot(H.pos.x-BW.x,H.pos.z-BW.z); projectPoint(BW.x,.62,BW.z,BW.tag,!BW.busy&&H.zone==='garden'&&bd<9&&bd>.8&&!(H.garden.mode||H.garden.water));
  if(!MB.tag||!MB.tag.isConnected){ MB.tag=btn('우체통 · 방명록 남기기','door-label tg-wall',function(){ if(!H.dragMoved) openBook(S.steps.length?'write':'wall'); }); MB.tag.style.display='none'; dl.appendChild(MB.tag); }
  var d=Math.hypot(H.pos.x-MB.x,H.pos.z-MB.z); projectPoint(MB.x,2.05,MB.z,MB.tag,H.zone==='garden'&&d<14&&d>.8&&!(H.garden.mode||H.garden.water));
}
if(typeof projectLabels==='function'){ var _p=projectLabels; projectLabels=function(){ var r=_p.apply(this,arguments); if(!FT.bad) try{ steps3d(); mailbox3d(); }catch(e){ FT.bad=true; try{ console.warn('[guestbook]',e); }catch(x){} } return r; }; }

window.GUESTBOOK={walks:function(){ if(S.steps.length) keepLog(); return read(localStorage,LOGK,[]); },foot:FOOT,rooms:Z,open:openBook,close:closeBook,note:note,steps:function(){ return S.steps; },memo:memo};
drawPad(); setInterval(tick,400);
})();

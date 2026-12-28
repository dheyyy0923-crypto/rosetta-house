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
var PAPERS=['#f8f2e2','#f6e8e2','#e9f0e2','#e6edf2'];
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
'.gb-pad,.gb-book,.gb-ask{--pen:var(--serif);--ink2:#33402f;color:#33402f;line-height:1.45;-webkit-user-select:none;user-select:none}',
'.gb-pad{position:fixed;right:12px;bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:150;width:188px;font-family:var(--sans);animation:gbFade .8s ease both;transition:transform .45s cubic-bezier(.3,.7,.3,1),opacity .45s}',
'.gb-pad.out{transform:translateX(calc(100% + 24px));opacity:0;pointer-events:none}',
'.gb-pad .gb-sheet{cursor:pointer}',
'@keyframes gbFade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}',
'.gb-pad[hidden],.gb-book[hidden],.gb-ask[hidden]{display:none}',
'.gb-pad .gb-sheet{position:relative;background:linear-gradient(180deg,#fbf6e9,#f4ecd8);padding:14px 14px 12px;border:1px solid #d9c69a;border-radius:10px;box-shadow:0 10px 28px #0007}',
'.gb-pad .gb-sheet::before{content:"";position:absolute;left:14px;right:14px;top:40px;border-top:1px solid #d9c69a88}',
'.gb-pad h5{margin:0 0 10px;font:700 14px/1 var(--serif);letter-spacing:.14em;display:flex;align-items:baseline;gap:7px;color:#274434}',
'.gb-pad h5 small{font:400 11px var(--sans);letter-spacing:0;color:#9a8a68}',
'.gb-pad h5 small i{font-style:normal;animation:gbDot 1.5s infinite}.gb-pad h5 small i:nth-child(2){animation-delay:.3s}.gb-pad h5 small i:nth-child(3){animation-delay:.6s}',
'@keyframes gbDot{0%,60%{opacity:1}80%,100%{opacity:.15}}',
'.gb-pad ol{list-style:none;margin:0;padding:0;max-height:132px;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y}',
'.gb-pad li{font-size:13px;line-height:1.55;display:flex;gap:7px;word-break:keep-all;color:#42503f;padding:2px 0}',
'.gb-pad li svg{display:none}.gb-pad li::before{content:"";width:5px;height:5px;border-radius:50%;background:#c9a45c;flex:none;margin-top:7px}',
'.gb-pad li b{font-weight:400}',
'.gb-pad li.new{animation:gbWrite .9s ease-out}',
'@keyframes gbWrite{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}',
'.gb-pad button,.gb-ask button,.gb-book button{font-family:inherit;cursor:pointer}',
'.gb-pad .gb-send{display:block;width:100%;min-height:38px;margin-top:10px;border:1px solid #c9a45c;border-radius:999px;background:#16382b;color:#f0dfae;font:700 13px var(--sans);letter-spacing:.04em;transition:background .4s}.gb-pad .gb-send:hover{background:#1e4a38}',
'.gb-pad .gb-fold{position:absolute;right:4px;top:4px;width:36px;height:32px;border:0;background:none;color:#9a8a68;font-size:16px}',
'.gb-pad .gb-tab{display:none;border:1px solid #d9c69a;border-right:0;background:#f8f2e2;color:#274434;padding:12px 6px;width:38px;border-radius:10px 0 0 10px;box-shadow:0 8px 20px #0006;font:700 12.5px var(--serif);letter-spacing:.34em;writing-mode:vertical-rl;text-orientation:upright;min-height:104px}',
'.gb-pad .gb-tab svg{display:none}',
'.gb-pad .gb-tab.new svg{animation:gbStep .5s ease-out}',
'@keyframes gbStep{0%{transform:translateY(-12px) scale(1.7);opacity:0}100%{transform:none;opacity:1}}',
'.gb-pad.fold{width:auto;right:0}.gb-pad.fold .gb-sheet{display:none}.gb-pad.fold .gb-tab{display:block}',
'.gb-pad.play{bottom:auto!important;top:60%;transform:translateY(-50%)}',
'.gb-pad.play.out{transform:translate(calc(100% + 24px),-50%)}',
'@media (min-width:900px){.gb-pad.side{right:348px}}',
'@media (max-width:899px){body:has(.play-panel[data-play="emotion"]:not([hidden])) .gb-pad.play,body:has(.play-panel[data-play="concept"]:not([hidden])) .gb-pad.play,body:has(.play-panel[data-play="map"]:not([hidden])) .gb-pad.play{top:26%}}',
'@media (max-width:760px){.gb-pad{bottom:calc(150px + env(safe-area-inset-bottom,0px));width:196px}.gb-pad.fold{bottom:calc(168px + env(safe-area-inset-bottom,0px))}.gb-pad ol{max-height:130px}}',
/* 집 앞 우체통 */
'.hotspot.gb-post{left:60.5%;top:80%;width:9.5%;height:16.5%;overflow:visible}',
'.gb-post svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 5px 7px #000a)}',
'.gb-post .flag{transform-box:fill-box;transform-origin:0% 100%;transition:transform .4s}.gb-post:hover .flag,.gb-post.sent .flag{transform:rotate(-14deg)}',
'.hotspot.gb-post span{bottom:auto;top:-27px;background:#0e241bd9;color:#f0dfae}',
'.hotspot.gb-bowl{left:36%;top:88.5%;width:9%;height:5%;overflow:visible;z-index:2}.gb-bowl svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 4px 4px #000a)}.hotspot.gb-bowl span{bottom:auto;top:-30px;background:#5a3a22ee;color:#fff0d4}',
'.gb-bowl .kib{opacity:0;transition:opacity .5s}.gb-bowl.full .kib{opacity:1}.gb-bowl .fall circle{opacity:0}.gb-bowl.pour .fall circle{animation:gbFall .5s ease-in calc(var(--i)*70ms) both}@keyframes gbFall{0%{transform:translateY(-70px);opacity:0}20%{opacity:1}90%{opacity:1}100%{transform:none;opacity:0}}',
'.gb-cat{position:absolute;left:112%;top:79.5%;width:16.5%;aspect-ratio:1;pointer-events:none;background:url(assets/cat.webp) 0 0/400% 200%;transform:translateZ(62px) scaleX(calc(var(--f,1)*1.16)) scaleY(.93);transform-origin:50% 100%;transition:left linear;filter:drop-shadow(0 6px 5px #0007)}.gb-cat[hidden]{display:none}',
'.gb-cat.eat{animation:gbEat .55s ease-in-out infinite alternate;transform-origin:22% 92%}@keyframes gbEat{from{transform:translateZ(62px) scaleX(calc(var(--f,1)*1.16)) scaleY(.93) rotate(-9deg)}to{transform:translateZ(62px) scaleX(calc(var(--f,1)*1.16)) scaleY(.93) rotate(-14deg)}}',
'.gb-post.sent{animation:gbShake .6s}@keyframes gbShake{0%,100%{rotate:0deg}25%{rotate:-4deg}55%{rotate:4deg}80%{rotate:-2deg}}',
'.gb-ask{position:fixed;left:50%;bottom:calc(96px + env(safe-area-inset-bottom,0px));z-index:90;max-width:calc(100vw - 28px);transform:translateX(-50%);background:rgba(16,42,32,.92);backdrop-filter:blur(6px);border:1px solid #c9a45c66;padding:9px 10px 9px 16px;border-radius:999px;box-shadow:0 12px 32px #0009;font-family:var(--sans);font-size:13.5px;color:#f4ecd8;display:flex;align-items:center;gap:10px;animation:gbFade .8s ease both}',
'.gb-ask p{margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gb-ask div{display:flex;gap:4px;flex:none}',
'.gb-ask button{min-height:34px;border-radius:999px;border:0;background:none;color:#cdbd97;font:600 13px var(--sans);padding:4px 8px}.gb-ask button.main{border:1px solid #c9a45c;color:#f0dfae;padding:4px 13px}',
/* 방명록 */
'.gb-book{position:fixed;inset:0;z-index:210;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;font-family:var(--sans);background:#0e2a20;background-image:radial-gradient(1000px 620px at 50% -10%,#2a5a44aa,transparent 70%),linear-gradient(180deg,#123528,#0b2018);padding:calc(16px + env(safe-area-inset-top,0px)) 16px calc(40px + env(safe-area-inset-bottom,0px))}',
'.gb-in{max-width:1080px;margin:0 auto}',
'.gb-top{display:flex;align-items:flex-start;gap:12px;color:#f0e6cc}.gb-top h3{margin:0;font:700 29px/1.25 var(--serif);letter-spacing:.02em;color:#f4ecd8}.gb-top p{margin:7px 0 0;font-size:13.5px;line-height:1.65;color:#c9d4c2;word-break:keep-all}.gb-top button{margin-left:auto;flex:none}',
'.gb-book button{min-height:42px;border-radius:999px;border:1px solid #d9c69a;background:#f8f2e2;color:#274434;font-weight:700;font-size:13.5px;padding:8px 18px;transition:background .4s}',
'.gb-book button.main{background:#16382b;border-color:#c9a45c;color:#f0dfae}.gb-book button.main:hover{background:#1e4a38}',
'.gb-row{display:flex;flex-wrap:wrap;gap:9px;align-items:center;margin:14px 0}',
'.gb-say{background:rgba(248,242,226,.94);color:#3d4a3a;border-radius:10px;padding:12px 16px;font-size:13.5px;line-height:1.65;margin:14px 0;word-break:keep-all}',
'.gb-wall{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,226px),1fr));gap:26px 20px;align-items:start;margin:24px 4px}',
'.gb-memo{position:relative;margin:0}.gb-memo img{display:block;width:100%;height:auto;box-shadow:0 12px 30px #0007;border-radius:4px}',
'.gb-memo figcaption{display:flex;gap:6px;justify-content:flex-end;margin-top:7px;flex-wrap:wrap}.gb-memo figcaption button{min-height:40px;padding:4px 11px;font-size:12.5px;font-weight:600}',
'.gb-memo figcaption em{margin-right:auto;align-self:center;font-style:normal;font-size:12.5px;color:#e6d9b8}.gb-memo.off{opacity:.5}',
'.gb-write{display:grid;grid-template-columns:minmax(0,340px) minmax(0,1fr);gap:26px;align-items:start;margin-top:22px}@media (max-width:760px){.gb-write{grid-template-columns:minmax(0,1fr)}.gb-write .gb-memo{max-width:300px;margin:0 auto}}',
'.gb-form{position:relative;background:repeating-linear-gradient(#fbf6e9 0 35px,#e3d5b4 35px 36px);background-position:0 12px;background-color:#fbf6e9;color:#33402f;border:1px solid #d9c69a;border-radius:4px 12px 12px 4px;box-shadow:inset 18px 0 24px -18px #b39b6a99,0 14px 34px #0007;padding:22px 22px 20px 34px}.gb-form label{display:block;font:700 14px var(--serif);letter-spacing:.08em;color:#274434;margin-bottom:8px}',
'.gb-form textarea{width:100%;box-sizing:border-box;border:0;border-bottom:1px solid #c9b586;border-radius:0;background:transparent;color:#2e3a5c;padding:6px 2px;font:400 17px/1.7 var(--serif);resize:none;outline:none;-webkit-user-select:text;user-select:text}',
'@media (pointer:coarse){.gb-form textarea{font-size:17px!important}}',
'.gb-form .nk{font:700 16px/1 var(--serif);color:#274434}.gb-form .gb-swatch{width:44px;padding:0;border-radius:50%;border-width:2px}.gb-form .gb-swatch.on{border-color:#274434;box-shadow:0 0 0 2px #fbf6e9,0 0 0 4px #274434}',
'.gb-form small{display:block;font-size:12.5px;line-height:1.65;color:#7d7460;margin-top:12px;word-break:keep-all}',
'body.gb-open{overflow:hidden}body.gb-open .bgm-player{display:none}',
'@media (prefers-reduced-motion:reduce){.gb-pad *,.gb-post,.gb-post *{animation:none!important;transition:none!important}}'
].join('\n'); document.head.appendChild(css);

var FOOT='M6.900 7.200C3.900 7 2.700 9.300 3.300 12c.4 1.900 1.300 2.700 1.100 4.800-.3 3 .5 5.900 3 5.900 2.700 0 3.400-2.900 2.800-5.600-.4-1.800.3-2.900.7-4.600.7-2.900-.9-5.100-4-5.300zM1.800 6.900a1 1.200 0 1 0 2 0a1 1.200 0 1 0-2 0zM3.700 4.900a1 1.250 0 1 0 2 0a1 1.250 0 1 0-2 0zM6 3.800a1.050 1.350 0 1 0 2.100 0a1.050 1.350 0 1 0-2.100 0zM8.500 3.900a1.150 1.500 0 1 0 2.300 0a1.150 1.500 0 1 0-2.300 0zM10.900 5.600a1.500 1.900 0 1 0 3 0a1.500 1.900 0 1 0-3 0z';
function foot(c){ var s=el('span'); s.innerHTML='<svg viewBox="0 0 14 24" aria-hidden="true"><path fill="'+c+'" d="'+FOOT+'"/></svg>'; return s.firstChild; }
var pad=el('aside','gb-pad'); pad.hidden=true; pad.setAttribute('aria-label','놀이 기록 메모지');
var tab=btn('','gb-tab',function(){ fold(false); }), sh=el('div','gb-sheet'), h5=el('h5','','놀이 기록'), dots=el('small'), ol=el('ol');
dots.innerHTML='기록 중<i>.</i><i>.</i><i>.</i>'; h5.appendChild(dots); sh.appendChild(h5); sh.appendChild(ol);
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
function pen(q,px,w){ q.font=(w||400)+' '+px+'px "Noto Serif KR",serif'; }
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
function memo(o){
  /* 게스트하우스 방명록 책 한 페이지처럼: 크림 종이, 얇은 줄, 날짜와 한마디만 */
  var W=480,c=document.createElement('canvas'),q=c.getContext('2d'); c.width=W; c.height=10;
  var d=new Date(o.at), rows=[]; pen(q,21);
  o.steps.slice(-8).forEach(function(s){ lines(q,stepText(s),356).forEach(function(t,i){ rows.push({t:t,c:i?null:Z[s.z].c}); }); });
  if(o.steps.length>8) rows.unshift({t:'앞서 '+(o.steps.length-8)+'곳을 더 다녀왔고,',c:null});
  pen(q,25); var msg=o.line?lines(q,o.line,392):[];
  var yR=150, h=yR+rows.length*34+(msg.length?26+msg.length*38:0)+56;
  c.height=h; q=c.getContext('2d'); q.fillStyle=o.paper; q.fillRect(0,0,W,h);
  q.strokeStyle='rgba(150,128,90,.20)'; q.lineWidth=1;
  for(var y=118;y<h-18;y+=34){ q.beginPath(); q.moveTo(40,y); q.lineTo(440,y); q.stroke(); }
  q.strokeStyle='rgba(150,128,90,.35)'; q.beginPath(); q.moveTo(40,34); q.lineTo(440,34); q.stroke();
  q.textBaseline='alphabetic'; q.textAlign='left';
  q.fillStyle='#8a7a5c'; pen(q,17); q.fillText(d.getFullYear()+'. '+(d.getMonth()+1)+'. '+d.getDate()+'  '+'일월화수목금토'[d.getDay()]+'요일',44,62);
  q.fillStyle='#274434'; pen(q,31,700); q.fillText(o.nick,44,104);
  var nw=q.measureText(o.nick).width; q.fillStyle='#8a7a5c'; pen(q,19); q.fillText(' 다녀감',48+nw,104);
  q.textAlign='right'; q.fillStyle='#b39b6a'; pen(q,15); q.fillText('로제타의 집',436,62); q.textAlign='left';
  pen(q,21); rows.forEach(function(r,i){ var yy=yR+8+i*34;
    if(r.c){ q.fillStyle=r.c; q.beginPath(); q.arc(52,yy-7,3.4,0,7); q.fill(); }
    q.fillStyle='#3d4a3a'; q.fillText(r.t,66,yy); });
  var y2=yR+rows.length*34+(rows.length?16:0);
  if(msg.length){ pen(q,25); q.fillStyle='#2e3a5c'; msg.forEach(function(t,i){ q.fillText(t,44,y2+30+i*38); }); }
  if(fedIn(o.steps)){ q.fillStyle='#8a7a5c'; pen(q,16); q.textAlign='right'; q.fillText('고양이에게 밥을 주었어요',436,h-22); q.textAlign='left'; }
  return c;
}
function memoUrl(o){ var c=memo(o),k=.86,u=c.toDataURL('image/jpeg',k); while(u.length>100000&&k>.3){ k-=.1; u=c.toDataURL('image/jpeg',k); } return u; }
function fontReady(t){ if(!document.fonts||!document.fonts.load) return Promise.resolve(); return Promise.race([document.fonts.load('30px "Noto Serif KR"',t),new Promise(function(r){ setTimeout(r,2500); })]).catch(function(){}); }

/* ---------- 방명록 ---------- */
var book=el('section','gb-book'); book.hidden=true; book.setAttribute('role','dialog'); book.setAttribute('aria-modal','true'); book.setAttribute('aria-label','우체통 방명록'); document.body.appendChild(book);
var B={view:'',items:[],end:false,busy:false,conf:'',host:false,rep:{},msg:'',draft:'',paper:0,back:null,seq:0};
var LOCAL=read(localStorage,LKEY,[]); if(!Array.isArray(LOCAL)) LOCAL=[];
function saveLocal(){ write(localStorage,LKEY,LOCAL.slice(0,12)); }
function openBook(v){ if(book.hidden) B.back=document.activeElement; book.hidden=false; document.body.classList.add('gb-open'); hideAsk(); placePad(false); B.msg=''; if(v==='write') viewWrite(); else viewWall(true); book.scrollTop=0; var f=book.querySelector('button'); if(f) f.focus({preventScroll:true}); }
function closeBook(){ book.hidden=true; book.innerHTML=''; B.view=''; document.body.classList.remove('gb-open'); placePad(inHouse()); if(B.back&&B.back.focus) B.back.focus({preventScroll:true}); }
document.addEventListener('keydown',function(e){ if(book.hidden) return; e.stopPropagation(); if(e.key==='Escape') closeBook(); },true);
function top(t,s){ book.innerHTML=''; var i=el('div','gb-in'),h=el('div','gb-top'),d=el('div'); d.appendChild(el('h3','',t)); d.appendChild(el('p','',s)); h.appendChild(d); h.appendChild(btn('닫기','',closeBook)); i.appendChild(h); book.appendChild(i); return i; }

function viewWrite(){
  B.view='write'; var i=top('방명록에 한마디','오늘 다녀간 길이 책 한 페이지에 담겼어요. 만년필로 쓱싹, 한마디만 남겨 주세요.');
  var g=el('div','gb-write'),f=el('figure','gb-memo'),im=el('img'); f.appendChild(im); g.appendChild(f);
  var steps=S.steps.map(function(s){ return {z:s.z,p:s.p.slice()}; }), at=Date.now();
  function pack(){ return {nick:K.clean(T.nick(),12)||'누군가',steps:steps,line:K.clean(B.draft.replace(/\s+/g,' '),60),paper:PAPERS[B.paper],at:at}; }
  var tm=0,seq=0; function paint(){ var o=pack(),n=++seq; fontReady(o.nick+o.line+'왔다감로제타의집우체통앞서곳을더다녀왔고년월일요화수목금토들렀음'+steps.map(stepText).join('')).then(function(){ if(n!==seq||B.view!=='write') return; im.src=memo(o).toDataURL('image/png'); im.alt=o.nick+' 왔다 감. '+steps.map(stepText).join(', ')+(o.line?'. '+o.line:''); }); }
  var F=el('div','gb-form'),lb=el('label','','남기고 싶은 한마디'),ta=el('textarea'); ta.id='gbLine'; lb.htmlFor='gbLine'; ta.rows=2; ta.maxLength=60; ta.placeholder='오늘 놀이는 어땠나요?'; ta.value=B.draft;
  ta.oninput=function(){ B.draft=ta.value; clearTimeout(tm); tm=setTimeout(paint,180); }; F.appendChild(lb); F.appendChild(ta);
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
  bowl.innerHTML='<svg viewBox="0 0 100 46" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs><linearGradient id="gbBw" x1="0" x2="1"><stop offset="0" stop-color="#b9c8d4"/><stop offset=".4" stop-color="#f4f1e6"/><stop offset="1" stop-color="#8ba0b0"/></linearGradient></defs><path d="M8 14h84l-9 27c-1 3-3 4-6 4H23c-3 0-5-1-6-4z" fill="url(#gbBw)"/><path d="M12 26h76l-2 6H14z" fill="#4a7fa5"/><ellipse cx="50" cy="14" rx="42" ry="9" fill="#d9e1e6"/><ellipse cx="50" cy="15" rx="36" ry="6.500" fill="#5b6b76"/><g class="kib" fill="#a8703c"><ellipse cx="50" cy="13" rx="33" ry="7"/><g fill="#c98f4e"><circle cx="32" cy="12" r="4"/><circle cx="43" cy="9" r="4"/><circle cx="55" cy="10" r="4"/><circle cx="66" cy="12" r="4"/><circle cx="49" cy="14" r="4"/></g></g><g class="fall" fill="#c98f4e">'+[30,40,48,56,64,44,60,36,52].map(function(x,i){ return '<circle cx="'+x+'" cy="10" r="3.500" style="--i:'+i+'"/>'; }).join('')+'</g></svg><span>고양이 밥</span>';
  cat=el('i','gb-cat'); cat.hidden=true; cat.setAttribute('aria-hidden','true'); mz.appendChild(cat); mz.appendChild(bowl);
  bowl.onclick=function(){
    if(feeding) return; feeding=true; bowl.classList.remove('pour'); void bowl.offsetWidth; bowl.classList.add('pour','full'); crunch(3); buzz([10,60,10,60,10]); hideAsk();
    var fr=0,iv; cat.hidden=false; cat.style.setProperty('--f',1); cat.style.transitionDuration='0s'; cat.style.left='88%'; shot(0,0); void cat.offsetWidth;
    var walk=calm?200:3600; cat.style.transitionDuration=walk+'ms'; cat.style.left='42.5%'; iv=setInterval(function(){ shot(fr=(fr+1)%4,0); },190);
    setTimeout(function(){ clearInterval(iv); shot(0,0); cat.classList.add('eat'); crunch(10); buzz([8,300,8,300,8,300,8]); ate('front'); },walk);
    setTimeout(function(){ cat.classList.remove('eat'); bowl.classList.remove('full','pour'); shot(1,1); tone(330,.5,.02); feeding=false; if(!inHouse()&&book.hidden) slip('고양이가 밥을 먹었어요'); setTimeout(function(){ if(!feeding) shot(0,1); },1400); },walk+4300);
  };
}
function knock(){ [post2].forEach(function(p){ if(!p) return; p.classList.remove('sent'); void p.offsetWidth; p.classList.add('sent'); setTimeout(function(){ p.classList.remove('sent'); },900); }); }

/* 놀고 집을 나설 때 한 번만 묻는다 */
var ask=el('div','gb-ask'); ask.hidden=true; ask.setAttribute('role','status'); document.body.appendChild(ask);
function hideAsk(){ ask.hidden=true; }
function slip(t){ ask.innerHTML=''; ask.appendChild(el('p','',t)); var d=el('div'); d.appendChild(btn('방명록에 남기기','main',function(){ openBook('write'); })); d.appendChild(btn('닫기','',hideAsk)); ask.appendChild(d); ask.hidden=false; }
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

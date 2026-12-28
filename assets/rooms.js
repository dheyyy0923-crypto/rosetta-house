/* 로제타의 집 — 방의 콘셉트를 잇는 놀이
   감각방: 물모래 놀이 뒤 오감 메모 / 감정방: 그림일기 일기장 / 이해방: 찻자리 기록
   관념방: 감정을 관념으로 (모양·비유·때·알려 주는 것·이름 → 나만의 관념 사전)
   모두 로그인 없이 이 폰(브라우저)에만 남는다(localStorage).
   index.html 의 놀이판 뒤, playfx.js 뒤, phone.js 앞에서 불러온다. */
(function(){
var css=''+
'.play-panel[data-play="senses"]{background:radial-gradient(700px 480px at 50% 0%,#6a4a32,#2e1e12 72%);z-index:13}'+
'.play-panel[data-play="concept"]{background:radial-gradient(700px 480px at 50% 0%,#38506e,#141f2a 72%)}'+
'.senses-pad{position:absolute;inset:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:12px 12px 18px}'+
'.senses-paper{max-width:620px;margin:0 auto;background:linear-gradient(180deg,#fffdf6,#f6ead2);color:#3a2e28;border-radius:12px;box-shadow:0 14px 34px #0008;padding:14px 14px 10px;background-image:repeating-linear-gradient(180deg,transparent 0 31px,#d9c3a066 31px 32px),linear-gradient(180deg,#fffdf6,#f6ead2)}'+
'.senses-paper h5{margin:0 0 2px;font-family:var(--serif);font-size:16px;color:#7c5b3c}'+
'.senses-paper .sp-sub{margin:0 0 8px;font-size:12px;color:#8a6a4a;word-break:keep-all}'+
'.sense-row{display:grid;grid-template-columns:44px 1fr;gap:4px 10px;align-items:start;padding:8px 0;border-top:1px dashed #c9a87a88}'+
'.sense-ic{grid-row:1/3;width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:var(--serif);font-weight:900;font-size:15px;color:#fff;border:0;padding:0;box-shadow:inset 0 -3px 0 #0003}'+
'.sense-ic.best{outline:3px solid #e9b45f;outline-offset:2px}'+
'.sense-k{font-family:var(--serif);font-weight:800;font-size:14px;color:#4a3420;display:flex;gap:6px;align-items:center}'+
'.sense-k small{font-family:var(--sans);font-weight:700;font-size:11px;color:#a07a4a}'+
'.sense-chips{display:flex;flex-wrap:wrap;gap:5px;margin:2px 0 4px}'+
'.sense-chips button{border:1px solid #c9a87a;background:#fff8ea;color:#5a3e22;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:700;min-height:30px}'+
'.sense-chips button:active{transform:scale(.96)}'+
'.sense-in{grid-column:2;width:100%;border:1.5px solid #d6b98a;background:#fffefa;color:#2a2018;border-radius:10px;padding:8px 11px;font-size:14.5px;font-family:inherit;min-height:40px}'+
'.play-controls textarea.play-text{border-radius:16px;resize:none;line-height:1.5;min-height:74px;width:100%}'+
'.diary-book{gap:6px}.diary-book .bk-k{font-family:var(--serif);font-weight:700;font-size:12.5px;color:var(--amber2);min-width:52px}'+
'.play-controls .diary-book button{padding:6px 11px;min-height:34px;font-size:12px;background:#ffffff14}'+
'.bk-note{font-size:12.5px;color:#f0dcba;line-height:1.5;word-break:keep-all;width:100%}'+
'.diary-view{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;padding:12px;background:#1c1020ee;color:#ffe9c4;text-align:center}'+
'.diary-view[hidden]{display:none}'+
'.diary-view img{max-width:100%;max-height:calc(100% - 130px);border-radius:10px;box-shadow:0 12px 30px #000a}'+
'.diary-view p{margin:0;font-family:var(--serif);font-size:14.5px;line-height:1.55;max-width:520px;word-break:keep-all}'+
'.diary-view div{display:flex;gap:8px}'+
'.diary-view button{min-height:42px;padding:8px 16px;border-radius:999px;border:1.5px solid #e9b45f;background:#0e241bd9;color:#ffe9c4;font-weight:800;font-size:13.5px}'+
'.sand-head-btns .sand-memo-btn{border:1.5px solid #c9a06a;background:#fff8ea;color:#6a4a2a;border-radius:999px;padding:8px 13px;font-weight:800;font-size:13px;min-height:40px}'+
'.concept-stage canvas{cursor:default}';
var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);
})();

function rpEsc(t){ return String(t==null?'':t).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function rpLoad(key){ try{ var a=JSON.parse(localStorage.getItem(key)||'[]'); return Array.isArray(a)?a:[]; }catch(e){ return []; } }
function rpSave(key,list){ try{ localStorage.setItem(key,JSON.stringify(list)); return true; }catch(e){ return false; } }
function rpDate(t){ var d=new Date(t||Date.now()); return (d.getMonth()+1)+'.'+d.getDate(); }
function rpBatchim(w){ if(!w) return false; var c=w.charCodeAt(w.length-1); return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28!==0; }
function rpHead(title,sub){ return '<div class="play-head"><div><h4>'+title+'</h4><p>'+sub+'</p></div><button type="button" data-close-play>닫기</button></div>'; }

/* ==================== 감각방: 오감 메모 ==================== */
/* 고르는 낱말을 없애고 스스로 이름을 붙인다(12-28). 물음은 답을 주지 않고 떠올리게만 한다.
   이름을 붙인 뒤에는 마음숲 '표제어'처럼 내 말에 움직이는 말을 이어 한 줄 제목을 짓는다 */
var SENSES=[
 {id:'see',ic:'눈',k:'보았어요',c:'#c96f5e',qs:['눈을 감아도 남아 있는 모습은 무엇인가요?','그 빛깔을 처음 보는 사람에게 뭐라고 알려 줄까요?','모래에 남은 자국은 무엇을 닮았나요?']},
 {id:'hear',ic:'귀',k:'들었어요',c:'#b9782a',qs:['그 소리를 입으로 흉내 내면 어떤 말이 될까요?','모래가 말을 했다면 뭐라고 했을까요?','소리가 멈추었을 때는 어땠나요?']},
 {id:'touch',ic:'손',k:'만졌어요',c:'#558f47',qs:['손이 말을 할 수 있다면 뭐라고 했을까요?','그 느낌은 세상의 무엇과 닮았나요?','마른 모래와 젖은 모래는 어떻게 달랐나요?']},
 {id:'smell',ic:'코',k:'냄새 맡았어요',c:'#4a7fa5',qs:['어떤 곳의 냄새가 떠올랐나요?','그 냄새에 이름을 붙인다면요?','냄새가 데려간 기억이 있나요?']},
 {id:'taste',ic:'입',k:'맛보았어요',c:'#86649f',qs:['상상 속에서 맛본다면 어떤 맛일까요?','그 맛은 언제 먹어 본 것 같나요?','누구에게 나누어 주고 싶은 맛인가요?']}];
var SENSE_MOVE=['걷다','웃다','숨다','녹다','자라다','기다리다','헤엄치다','두드리다','잠들다','흩어지다','노래하다','돌아오다','스며들다','반짝이다','안기다','미끄러지다','쌓이다','속삭이다','굴러가다','피어나다'];
var SENSE_KEY='rosetta-house:sense-memo:v1';
var SENSE={cur:{},best:'touch',played:false,move:'',title:'',own:false,why:'',q:0};
(function(){ var st=document.createElement('style'); st.textContent=
'.sense-pick{display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 14px}.sense-pick .sense-ic{width:48px;height:48px;opacity:.55}.sense-pick .sense-ic.best{opacity:1}.sense-pick .sense-ic.has::after{content:"";position:absolute;margin:-36px 0 0 36px;width:11px;height:11px;border-radius:50%;background:#e9b45f;border:2px solid #fffdf6}'+
'.senses-paper{padding:18px 18px 20px}.senses-paper label,.senses-paper .sq{display:block;font-family:var(--serif);font-weight:800;font-size:15.5px;line-height:1.5;color:#4a3420;margin:0 0 6px;word-break:keep-all}'+
'.sq-row{display:flex;gap:10px;align-items:center;margin-bottom:8px}.sq-row .sq{flex:1;margin:0}.senses-paper .sp-btn{border:1.5px solid #c9a87a;background:#fff8ea;color:#5a3e22;border-radius:999px;padding:7px 14px;font-size:13px;font-weight:700;min-height:44px;flex:none}'+
'.senses-paper input.sense-word,.senses-paper input.sense-title{width:100%;box-sizing:border-box;border:0;border-bottom:2.5px solid #b98d5a;border-radius:0;background:#fffefa99;color:#2f4a7a;font:400 30px/1.3 "Nanum Pen Script",var(--serif);padding:6px 4px;min-height:52px}'+
'@media (pointer:coarse){.senses-paper input.sense-word,.senses-paper input.sense-title{font-size:30px!important}}'+
'.pyo{margin-top:22px;padding-top:16px;border-top:1px dashed #c9a87a}.pyo[hidden]{display:none}.pyo-cards{display:flex;align-items:center;gap:10px;margin:8px 0 14px;flex-wrap:wrap}.pyo-card{background:#fff3c4;box-shadow:0 5px 12px #0003;border-radius:3px;padding:12px 16px;font:400 27px/1.2 "Nanum Pen Script",var(--serif);color:#4a3524;transform:rotate(-1.5deg);min-height:32px;overflow-wrap:anywhere}.pyo-card.mv{background:#e2efdc;transform:rotate(1.4deg)}'+
'.sense-why{width:100%;box-sizing:border-box;border:1.5px solid #d6b98a;background:#fffefa;color:#2a2018;border-radius:10px;padding:10px 12px;font-size:15px;font-family:inherit;min-height:44px;margin-top:14px}';
document.head.appendChild(st); })();
function senseBy(id){ return SENSES.filter(function(s){ return s.id===id; })[0]||SENSES[2]; }
function sensesPanelHtml(){
  return '<div class="play-panel" data-play="senses" hidden role="dialog" aria-label="오감 메모">'+
   rpHead('오감 메모','몸이 느낀 것에 내 말로 이름을 붙여 보세요. 정해진 답은 없어요')+
   '<div class="play-stage"><div class="senses-pad"><div class="senses-paper">'+
    '<h5 id="sensesDate"></h5>'+
    '<div class="sense-pick" role="group" aria-label="이름 붙일 감각 고르기">'+SENSES.map(function(s){ return '<button type="button" class="sense-ic" style="background:'+s.c+'" data-sense-best="'+s.id+'" aria-label="'+s.k+'">'+s.ic+'</button>'; }).join('')+'</div>'+
    '<div class="sq-row"><p class="sq" id="senseQ"></p><button type="button" class="sp-btn" id="senseQNext">다른 물음</button></div>'+
    '<input class="sense-word" id="senseWord" type="text" maxlength="16" autocomplete="off" placeholder="내가 지은 이름" aria-label="이 느낌에 내가 붙인 이름">'+
    '<div class="pyo" id="pyo" hidden><p class="sq">움직이는 말을 만나면 표제어가 돼요</p>'+
     '<div class="pyo-cards"><span class="pyo-card" id="pyoWord"></span><span class="pyo-card mv" id="pyoMove"></span><button type="button" class="sp-btn" id="pyoMix">움직이는 말 섞기</button></div>'+
     '<label for="senseTitle">나의 표제어 <small style="font-weight:600">눌러서 마음대로 고쳐도 좋아요</small></label><input class="sense-title" id="senseTitle" type="text" maxlength="24" autocomplete="off">'+
     '<input class="sense-why" id="senseWhy" type="text" maxlength="60" autocomplete="off" placeholder="왜 이런 이름이 떠올랐나요? (쓰고 싶을 때만)" aria-label="이 이름이 떠오른 까닭"></div>'+
   '</div></div></div>'+
   '<div class="play-controls">'+
    '<div class="play-row"><span class="play-hint" id="sensesHint">가장 먼저 떠오르는 감각부터 골라 보세요</span></div>'+
    '<div class="play-row"><button type="button" id="sensesBack">모래로 돌아가기</button><button type="button" id="sensesNew">새 메모</button>'+
     '<button type="button" class="play-finish" id="sensesFinish">메모 남기기</button></div>'+
    '<div class="play-row diary-book" id="sensesBook"></div>'+
   '</div></div>';
}
function sensesHint(t){ var el=document.getElementById('sensesHint'); if(el) el.textContent=t; }
function senseMix(){ var n; do{ n=SENSE_MOVE[Math.floor(Math.random()*SENSE_MOVE.length)]; }while(n===SENSE.move); SENSE.move=n; }
function senseTitle(){ var w=(SENSE.cur[SENSE.best]||'').trim(); return w?w+(rpBatchim(w)?'이 ':'가 ')+SENSE.move:''; }
function sensesSync(keep){
  var s=senseBy(SENSE.best),w=(SENSE.cur[s.id]||'').trim(),g=function(i){ return document.getElementById(i); }; if(!g('senseWord')) return;
  if(!SENSE.move) senseMix(); if(!SENSE.own) SENSE.title=senseTitle();
  document.querySelectorAll('[data-sense-best]').forEach(function(b){ var on=b.dataset.senseBest===s.id; b.classList.toggle('best',on); b.classList.toggle('has',!!(SENSE.cur[b.dataset.senseBest]||'').trim()); b.setAttribute('aria-pressed',on?'true':'false'); });
  g('senseQ').textContent=s.qs[SENSE.q%s.qs.length]; if(keep!=='word') g('senseWord').value=SENSE.cur[s.id]||'';
  g('pyo').hidden=!w; g('pyoWord').textContent=w; g('pyoMove').textContent=SENSE.move; if(keep!=='title') g('senseTitle').value=SENSE.title; if(keep!=='why') g('senseWhy').value=SENSE.why;
  var n=new Date(); g('sensesDate').textContent=(n.getMonth()+1)+'월 '+n.getDate()+'일, 물모래 놀이 오감 메모';
}
function renderSensesBook(){
  var box=document.getElementById('sensesBook'); if(!box) return; var L=rpLoad(SENSE_KEY);
  if(!L.length){ box.innerHTML='<span class="bk-k">지난 메모</span><span class="play-count">아직 남긴 메모가 없어요</span>'; return; }
  box.innerHTML='<span class="bk-k">지난 메모 '+L.length+'</span>'+L.slice(-3).reverse().map(function(m){
    var parts=SENSES.filter(function(s){ return m[s.id]; }).map(function(s){ return s.ic+' '+rpEsc(m[s.id]); });
    return '<div class="bk-note">'+rpDate(m.d)+' · '+(m.t?'「'+rpEsc(m.t)+'」 ':'')+(parts.join(' · ')||'빈 메모')+(m.why?' — '+rpEsc(m.why):'')+'</div>';
  }).join('');
}
function senseBlank(){ SENSE.cur={}; SENSE.best='touch'; SENSE.move=''; SENSE.title=''; SENSE.own=false; SENSE.why=''; }
function bindSenses(){
  var fin=document.getElementById('sensesFinish'); if(!fin) return; var g=function(i){ return document.getElementById(i); };
  g('senseWord').addEventListener('input',function(){ SENSE.cur[SENSE.best]=this.value; SENSE.own=false; sensesSync('word'); });
  g('senseTitle').addEventListener('input',function(){ SENSE.title=this.value; SENSE.own=true; });
  g('senseWhy').addEventListener('input',function(){ SENSE.why=this.value; });
  g('senseQNext').onclick=function(){ SENSE.q++; sensesSync(); };
  g('pyoMix').onclick=function(){ senseMix(); SENSE.own=false; sensesSync(); sensesHint('마음이 멈추는 말이 나올 때까지 섞어 보세요'); };
  document.querySelectorAll('[data-sense-best]').forEach(function(b){ b.onclick=function(){ SENSE.best=b.dataset.senseBest; SENSE.q=0; SENSE.own=false; sensesSync(); sensesHint(senseBy(SENSE.best).ic+'(으)로 만난 느낌에 이름을 붙여 보세요'); }; });
  g('sensesNew').onclick=function(){ senseBlank(); sensesSync(); sensesHint('새 메모를 펼쳤어요'); };
  g('sensesBack').onclick=function(){ closePlay(); };
  sensesSync();
  fin.onclick=function(){
    var any=SENSES.some(function(s){ return (SENSE.cur[s.id]||'').trim(); });
    if(!any){ sensesHint('느낌 하나에만 이름을 붙여도 좋아요'); return; }
    if(!(SENSE.cur[SENSE.best]||'').trim()){ SENSE.best=SENSES.filter(function(s){ return (SENSE.cur[s.id]||'').trim(); })[0].id; if(!SENSE.own) SENSE.title=senseTitle(); }
    var m={d:Date.now(),best:SENSE.best,t:SENSE.title.trim(),why:SENSE.why.trim()}; SENSES.forEach(function(s){ m[s.id]=(SENSE.cur[s.id]||'').trim().slice(0,40); });
    var L=rpLoad(SENSE_KEY); L.push(m); if(L.length>40) L=L.slice(-40); var kept=rpSave(SENSE_KEY,L);
    var name=m.t||m[m.best], trace='오감 메모 · '+name.slice(0,16);
    /* 내가 지은 말이 놀이 기록 메모지에도 붙는다 */
    if(window.GUESTBOOK) GUESTBOOK.note('sense','「'+name+'」',name);
    senseBlank(); SENSE.played=false; sensesSync(); renderSensesBook();
    var sp=document.getElementById('sandPanel'); if(sp&&!sp.hidden) closeSand();
    finishPlay('sense',trace,'「'+name+'」 메모를 물모래 탁자 옆에 붙여 두었어요'+(kept?' (이 폰에 남겨 두었어요)':'')+'. 이 감각에 마음이 움직였다면 감정방 그림일기에 이야기로 담아 보세요');
  };
  /* 물모래 놀이 머리에 '오감 메모' 단추, 놀고 나서 '방으로'를 누르면 메모장을 펼친다 */
  var head=document.querySelector('#sandPanel .sand-head-btns'), close=document.getElementById('sandClose');
  if(head&&close&&!document.getElementById('sandMemo')){
    var mb=document.createElement('button'); mb.type='button'; mb.id='sandMemo'; mb.className='sand-memo-btn'; mb.textContent='오감 메모';
    head.insertBefore(mb,close); mb.onclick=function(){ openPlay('senses'); };
  }
  if(close){ close.onclick=function(){ var played=SENSE.played; closeSand(); if(played){ SENSE.played=false; openPlay('senses'); sensesHint('물모래 놀이, 어땠나요? 몸이 느낀 것에 이름을 붙여 보세요. 적지 않으려면 닫기를 눌러요'); } }; }
  var sc=document.getElementById('sandWrap'); if(sc&&!sc.dataset.memo){ sc.dataset.memo='1'; sc.addEventListener('pointerdown',function(){ SENSE.played=true; },true); }
  renderSensesBook();
}

/* ==================== 감정방: 일기장 ==================== */
var DIARY_BOOK_KEY='rosetta-house:diary-book:v1';
function saveDiaryPage(){
  var img='', c=document.getElementById('diaryCanvas');
  try{ if(c&&c.width){ var t=document.createElement('canvas'),k=360/c.width; t.width=360; t.height=Math.round(c.height*k); t.getContext('2d').drawImage(c,0,0,t.width,t.height); img=t.toDataURL('image/jpeg',0.7); } }catch(e){}
  var pg={d:DIARY.date||Date.now(),e:DIARY.emotion,t:DIARY.line,p:DIARY.place,me:DIARY.me||'',w:DIARY.who,ev:DIARY.event,c:window.DIARY2?DIARY2.ink():'',img:img};
  var L=rpLoad(DIARY_BOOK_KEY); L.push(pg); if(L.length>20) L=L.slice(-20);
  if(!rpSave(DIARY_BOOK_KEY,L)){ L.forEach(function(x,i){ if(i<L.length-1) x.img=''; }); if(!rpSave(DIARY_BOOK_KEY,L)){ pg.img=''; rpSave(DIARY_BOOK_KEY,L); } }
  renderDiaryBook();
}
function renderDiaryBook(){
  var box=document.getElementById('diaryBook'); if(!box) return; var L=rpLoad(DIARY_BOOK_KEY);
  if(!L.length){ box.innerHTML='<span class="bk-k">일기장</span><span class="play-count">남긴 이야기가 여기에 한 쪽씩 모여요</span>'; return; }
  box.innerHTML='<span class="bk-k">일기장 '+L.length+'쪽</span>'+L.map(function(p,i){ return {p:p,i:i}; }).slice(-6).reverse().map(function(o){
    return '<button type="button" data-diary-page="'+o.i+'">'+rpDate(o.p.d)+(o.p.e?' '+rpEsc(o.p.e):'')+'</button>'; }).join('');
  box.querySelectorAll('[data-diary-page]').forEach(function(b){ b.onclick=function(){ showDiaryPage(+b.dataset.diaryPage); }; });
}
function showDiaryPage(i){
  var L=rpLoad(DIARY_BOOK_KEY), p=L[i], v=document.getElementById('diaryView'); if(!p||!v) return;
  var d=new Date(p.d);
  v.innerHTML=(p.img?'<img alt="'+(d.getMonth()+1)+'월 '+d.getDate()+'일의 그림일기" src="'+p.img+'">':'')+
   '<p><b>'+(d.getMonth()+1)+'월 '+d.getDate()+'일'+(p.e?' · '+rpEsc(p.e):'')+'</b><br>'+rpEsc(p.t||'')+'</p>'+
   '<div><button type="button" id="dvClose">닫기</button><button type="button" id="dvDel">이 쪽 지우기</button></div>';
  v.hidden=false;
  document.getElementById('dvClose').onclick=function(){ v.hidden=true; };
  document.getElementById('dvDel').onclick=function(){ var L2=rpLoad(DIARY_BOOK_KEY); L2.splice(i,1); rpSave(DIARY_BOOK_KEY,L2); v.hidden=true; renderDiaryBook(); };
}

/* ==================== 이해방: 찻자리 기록 ==================== */
var TEA_BOOK_KEY='rosetta-house:tea-notes:v1';
function saveTeaNote(){
  var n={d:Date.now(),kind:TEA.kind,guest:TEA.guest||'',ask:TEA.card>=0?TEA_CARDS[TEA.card]:'',said:TEA.said||'',heard:TEA.heard||'',got:TEA.got||''};
  var L=rpLoad(TEA_BOOK_KEY); L.push(n); if(L.length>40) L=L.slice(-40); rpSave(TEA_BOOK_KEY,L); renderTeaBook();
}
function renderTeaBook(){
  var box=document.getElementById('teaBook'); if(!box) return; var L=rpLoad(TEA_BOOK_KEY);
  if(!L.length){ box.innerHTML='<span class="bk-k">찻자리</span><span class="play-count">함께 마신 차와 이해한 마음이 여기에 남아요</span>'; return; }
  box.innerHTML='<span class="bk-k">찻자리 '+L.length+'</span>'+L.slice(-3).reverse().map(function(n){
    var got=n.got?(/^그랬구나/.test(n.got)?n.got:'그랬구나, '+n.got):'';
    return '<div class="bk-note">'+rpDate(n.d)+' · '+rpEsc(n.guest||'손님')+(rpBatchim(n.guest||'손님')?'과 ':'와 ')+rpEsc(n.kind)+(got?' — '+rpEsc(got):n.heard?' — “'+rpEsc(n.heard)+'”':'')+'</div>';
  }).join('');
}

/* ==================== 관념방: 감정을 관념으로 ==================== */
var CONCEPT_KEY='rosetta-house:concepts:v1';
var CONCEPT={emo:'',shape:'',meta:'',when:'',tells:'',name:'',from:-1};
var CONCEPT_EMO=['기쁨','설렘','평온','서운함','슬픔','화남','부끄러움'];
var CONCEPT_COLOR={'기쁨':'#f2b632','설렘':'#ee7fa0','평온':'#5fae95','서운함':'#8d86ad','슬픔':'#4a86bd','화남':'#dd4b36','부끄러움':'#ef8f7c','':'#c9a06a'};
var CONCEPT_SHAPES=[['sphere','구','둥글게 굴러가요. 오래 머물지 않고 지나가요'],['cube','정육면체','단단하게 쌓여요. 오래 남아 있어요'],
  ['cylinder','원기둥','한쪽으로 굴러 흘러가요'],['prism','삼각기둥','뾰족한 모서리가 있어 콕 찔러요'],['plank','직육면체','길게 이어져 다른 마음과 다리를 놓아요']];
var CONCEPT_META={'기쁨':['햇살 한 줌','터지는 비눗방울','따뜻한 손난로'],'설렘':['뜯기 전의 선물','두근거리는 북소리','첫눈 오는 아침'],
  '평온':['잔잔한 호수','낮잠 자는 고양이','따뜻한 보리차'],'서운함':['비어 있는 의자','덜 채워진 찻잔','닫힌 문 앞'],
  '슬픔':['비 오는 창문','젖은 모래','멀리 떠나는 배'],'화남':['끓어 넘치는 주전자','뾰족한 가시','쾅 닫히는 문'],
  '부끄러움':['빨개진 사과','숨고 싶은 이불 속','껍질 속 달팽이']};
var CONCEPT_TELLS={'기쁨':['내가 좋아하는 것이 무엇인지','함께라서 좋다는 것'],'설렘':['기다리는 것이 있다는 것','새로운 것을 해 보고 싶다는 것'],
  '평온':['지금 쉬어도 괜찮다는 것','내가 편안한 곳에 있다는 것'],'서운함':['기대가 있었다는 것','그 사람이 나에게 소중하다는 것'],
  '슬픔':['소중한 것이 있었다는 것','위로가 필요하다는 것'],'화남':['지키고 싶은 것이 있다는 것','내 마음도 존중받고 싶다는 것'],
  '부끄러움':['잘하고 싶은 마음이 있다는 것','다른 사람의 눈이 나에게 중요하다는 것']};
var EVENT_WHEN={'같이 놀았어요':'같이 놀 때','다퉜어요':'다툴 때','칭찬을 들었어요':'칭찬을 들을 때','새로운 걸 해 봤어요':'새로운 걸 해 볼 때',
  '기다렸어요':'기다릴 때','넘어졌어요':'넘어졌을 때','헤어졌어요':'헤어질 때','선물을 받았어요':'선물을 받을 때'};
function conceptPanelHtml(){
  function chips(attr,list){ return list.map(function(w){ return '<button type="button" '+attr+'="'+w+'">'+w+'</button>'; }).join(''); }
  return '<div class="play-panel" data-play="concept" hidden role="dialog" aria-label="감정을 관념으로">'+
   rpHead('감정을 관념으로','느낀 감정에 가베 모양과 비유와 이름을 붙여, 나만의 관념으로 세워 보세요')+
   '<div class="play-stage concept-stage"><canvas id="conceptCanvas" aria-label="관념 사전 한 쪽. 고른 감정과 모양과 뜻이 적힙니다"></canvas></div>'+
   '<div class="play-controls">'+
    '<div class="play-row"><span class="play-hint" id="conceptHint">어떤 감정을 관념으로 세워 볼까요?</span></div>'+
    '<div class="play-row diary-story"><span class="story-k">① 감정</span>'+chips('data-c-emo',CONCEPT_EMO)+'<button type="button" id="cFromDiary">일기에서 가져오기</button></div>'+
    '<div class="play-row diary-story"><span class="story-k">② 모양</span>'+CONCEPT_SHAPES.map(function(o){ return '<button type="button" data-c-shape="'+o[0]+'">'+o[1]+'</button>'; }).join('')+'</div>'+
    '<div class="play-row diary-story"><span class="story-k">③ 비유</span><span id="cMetaChips" style="display:contents"></span>'+
     '<input class="play-input" id="cMeta" type="text" placeholder="이 마음은 … 같아요" aria-label="이 마음의 비유"></div>'+
    '<div class="play-row diary-story"><span class="story-k">④ 언제</span><input class="play-input" id="cWhen" type="text" placeholder="… 때 찾아와요" aria-label="이 마음이 찾아오는 때"></div>'+
    '<div class="play-row diary-story"><span class="story-k">⑤ 알려 줌</span><span id="cTellChips" style="display:contents"></span>'+
     '<input class="play-input" id="cTells" type="text" placeholder="이 마음이 나에게 알려 주는 것" aria-label="이 마음이 나에게 알려 주는 것"></div>'+
    '<div class="play-row diary-story"><span class="story-k">⑥ 이름</span><input class="play-input" id="cName" type="text" placeholder="내가 붙인 이름 (예: 빈 의자 마음)" aria-label="이 마음에 내가 붙인 이름"></div>'+
    '<div class="play-row"><button type="button" id="cNew">새 쪽</button><button type="button" id="cDel" hidden>사전에서 빼기</button>'+
     '<button type="button" class="play-finish" id="cFinish">관념 사전에 넣기</button></div>'+
    '<div class="play-row diary-book" id="conceptBook"></div>'+
   '</div></div>';
}
function conceptHint(t){ var el=document.getElementById('conceptHint'); if(el) el.textContent=t; }
function conceptWhenText(){ var w=(CONCEPT.when||'').trim(); if(!w) return ''; return /때$/.test(w)?w:w+' 때'; }
function conceptMetaText(){ return (CONCEPT.meta||'').trim().replace(/\s*(같아요|같은|같다|같이)$/,''); }
function conceptDefinition(){
  var w=conceptWhenText(), m=conceptMetaText();
  if(!w&&!m) return '';
  return (w?w+' 찾아오는':'')+(w&&m?', ':'')+(m?m+' 같은':'')+' 마음';
}
function conceptShape(){ for(var i=0;i<CONCEPT_SHAPES.length;i++) if(CONCEPT_SHAPES[i][0]===CONCEPT.shape) return CONCEPT_SHAPES[i]; return null; }
function conceptWrapChars(g,txt,maxW){ var out=[],cur=''; Array.from(String(txt)).forEach(function(ch){ var t=cur+ch; if(g.measureText(t).width>maxW&&cur){ out.push(cur); cur=ch.trim()?ch:''; } else cur=t; }); if(cur) out.push(cur); return out; }
function conceptWrapLong(g,txt,maxW){ var out=[]; conceptWrap(g,txt,maxW).forEach(function(r){ if(g.measureText(r).width>maxW) out=out.concat(conceptWrapChars(g,r,maxW)); else out.push(r); }); return out; }
function conceptWrap(g,txt,maxW){ var out=[],cur=''; String(txt).split(' ').forEach(function(wd){ var t=cur?cur+' '+wd:wd; if(g.measureText(t).width>maxW&&cur){ out.push(cur); cur=wd; } else cur=t; }); if(cur) out.push(cur); return out; }
function drawConcept(){
  var c=document.getElementById('conceptCanvas'); if(!c) return;
  var sz=playSize(c),g=c.getContext('2d'),w=sz.w,h=sz.h,d=sz.dpr,i;
  var bg=g.createLinearGradient(0,0,0,h); bg.addColorStop(0,'#2c4258'); bg.addColorStop(1,'#16222f'); g.fillStyle=bg; g.fillRect(0,0,w,h);
  var glow=g.createRadialGradient(w*0.82,h*0.1,4,w*0.82,h*0.1,Math.max(w,h)*0.6); glow.addColorStop(0,'rgba(246,208,138,.32)'); glow.addColorStop(1,'rgba(246,208,138,0)'); g.fillStyle=glow; g.fillRect(0,0,w,h);
  var pw=Math.min(w*0.9,560*d), ph=h*0.9, px=(w-pw)/2, py=h*0.05, m=20*d;
  g.save(); g.shadowColor='rgba(0,0,0,.5)'; g.shadowBlur=24*d; g.shadowOffsetY=8*d; g.fillStyle='#fbf5e6'; roundRectPath(g,px,py,pw,ph,10*d); g.fill(); g.restore();
  var pg=g.createLinearGradient(px,py,px,py+ph); pg.addColorStop(0,'#fffdf6'); pg.addColorStop(1,'#f3e6cc'); g.fillStyle=pg; roundRectPath(g,px,py,pw,ph,10*d); g.fill();
  g.strokeStyle='rgba(74,127,165,.45)'; g.lineWidth=1.4*d; roundRectPath(g,px+8*d,py+8*d,pw-16*d,ph-16*d,7*d); g.stroke();
  var col=CONCEPT_COLOR[CONCEPT.emo||''];
  var n=new Date(); g.textBaseline='middle'; g.textAlign='left'; g.fillStyle='#4a6b8c'; g.font='700 '+(12.5*d)+'px "Noto Sans KR",sans-serif';
  g.fillText('나의 관념 사전 · '+(n.getMonth()+1)+'월 '+n.getDate()+'일',px+m,py+26*d);
  /* 가베 모양 */
  var sh=conceptShape(), u=Math.min(pw,ph)*1.05, bx=px+pw-m-u*0.12, by=py+ph*0.2;
  if(sh&&typeof drawGabeBlock==='function'){
    g.save(); g.fillStyle='rgba(74,127,165,.12)'; g.beginPath(); g.arc(bx,by,u*0.13,0,7); g.fill(); g.restore();
    drawGabeBlock(g,{shape:sh[0],color:col,x:bx/w,y:by/h,rot:0},w,h,u*0.75);
  }
  /* 큰 이름 */
  var title=CONCEPT.name||CONCEPT.emo||'이름 없는 마음', ty=py+Math.max(ph*0.17,60*d), maxW=pw-m*2-(sh?u*0.28:0), fs=34*d;
  g.fillStyle=CONCEPT.emo||CONCEPT.name?shade(col,0.7):'rgba(90,80,70,.45)';
  do{ g.font='900 '+fs+'px "Noto Serif KR",serif'; fs-=1.5*d; }while(g.measureText('【'+title+'】').width>maxW&&fs>20*d);
  /* 긴 이름은 잘리지 않고 여러 줄로 */
  var tl=conceptWrapLong(g,'【'+title+'】',maxW).slice(0,4);
  tl.forEach(function(r,i){ g.fillText(r,px+m,ty+i*(fs+8*d)); });
  var y=ty+30*d+(tl.length-1)*(fs+8*d);
  g.font='700 '+(13*d)+'px "Noto Sans KR",sans-serif'; g.fillStyle='#7c5b3c';
  var sub=[]; if(CONCEPT.name&&CONCEPT.emo) sub.push('감정: '+CONCEPT.emo); if(sh) sub.push(sh[1]+'의 마음 — '+sh[2]);
  conceptWrap(g,sub.join(' · ')||'아래에서 감정과 모양을 골라 보세요',maxW).slice(0,3).forEach(function(r){ g.fillText(r,px+m,y); y+=19*d; });
  y=Math.max(y+10*d,py+ph*0.36);
  g.strokeStyle='rgba(150,110,60,.35)'; g.lineWidth=1*d; g.beginPath(); g.moveTo(px+m,y); g.lineTo(px+pw-m,y); g.stroke(); y+=22*d;
  function block(label,text,empty){
    g.font='800 '+(12.5*d)+'px "Noto Sans KR",sans-serif'; g.fillStyle='#4a7fa5'; g.fillText(label,px+m,y); y+=21*d;
    var f2=(text?16:13)*d; g.font='700 '+f2+'px "Noto Serif KR",serif'; g.fillStyle=text?'#2c2420':'rgba(110,90,70,.6)';
    conceptWrapLong(g,text||empty,pw-m*2).slice(0,5).forEach(function(r){ g.fillText(r,px+m,y); y+=f2*1.5; }); y+=10*d;
  }
  var def=conceptDefinition();
  block('뜻',def?(CONCEPT.name||CONCEPT.emo||'이 마음')+': '+def+'.':'','언제 찾아오는지, 무엇 같은지 적으면 뜻이 지어져요');
  block('이 마음이 알려 주는 것',CONCEPT.tells?CONCEPT.tells.replace(/\.$/,'')+'.':'','이 마음이 나에게 무엇을 알려 주는지 적어 보세요');
  if(y<py+ph-40*d){ g.font='700 '+(12*d)+'px "Noto Sans KR",sans-serif'; g.fillStyle='rgba(74,107,140,.75)'; g.textAlign='center';
    g.fillText('감정은 이름과 뜻을 얻을 때 생각이 됩니다',px+pw/2,py+ph-22*d); }
}
function conceptChips(){
  var mc=document.getElementById('cMetaChips'), tc=document.getElementById('cTellChips'); if(!mc) return;
  mc.innerHTML=(CONCEPT_META[CONCEPT.emo]||[]).map(function(w){ return '<button type="button" data-c-meta="'+w+'">'+w+'</button>'; }).join('');
  tc.innerHTML=(CONCEPT_TELLS[CONCEPT.emo]||[]).map(function(w){ return '<button type="button" data-c-tells="'+w+'">'+w+'</button>'; }).join('');
  mc.querySelectorAll('[data-c-meta]').forEach(function(b){ b.onclick=function(){ CONCEPT.meta=b.dataset.cMeta; conceptSync(); conceptHint('비유가 생겼어요. 이 마음은 언제 찾아오나요?'); }; });
  tc.querySelectorAll('[data-c-tells]').forEach(function(b){ b.onclick=function(){ CONCEPT.tells=b.dataset.cTells; conceptSync(); conceptHint('마지막으로 이 마음에 나만의 이름을 붙여 보세요. 비워 두어도 괜찮아요'); }; });
}
function conceptSync(){
  syncOn('[data-c-emo]','data-c-emo',CONCEPT.emo); syncOn('[data-c-shape]','data-c-shape',CONCEPT.shape);
  ['meta','when','tells','name'].forEach(function(k){ var el=document.getElementById('c'+k.charAt(0).toUpperCase()+k.slice(1)); if(el&&el.value!==CONCEPT[k]) el.value=CONCEPT[k]; });
  syncOn('[data-c-meta]','data-c-meta',CONCEPT.meta); syncOn('[data-c-tells]','data-c-tells',CONCEPT.tells);
  var del=document.getElementById('cDel'); if(del) del.hidden=CONCEPT.from<0;
  drawConcept();
}
function conceptFromDiary(quiet){
  if(!DIARY.emotion&&!DIARY.event){ if(!quiet) conceptHint('감정방 그림일기에 남긴 감정이 아직 없어요. 감정을 직접 골라 보세요'); return false; }
  if(DIARY.emotion){ CONCEPT.emo=DIARY.emotion; conceptChips(); }
  var ev=EVENT_WHEN[DIARY.event]; if(ev){ var w=DIARY.who; CONCEPT.when=(w&&w!=='나 혼자'?w+(rpBatchim(w)?'과 ':'와 '):'')+ev; }
  conceptSync();
  conceptHint('감정방 일기에서 '+(DIARY.emotion?'‘'+DIARY.emotion+'’':'그 일')+'을 가져왔어요. 이 마음은 어떤 모양일까요?');
  return true;
}
function renderConceptBook(){
  var box=document.getElementById('conceptBook'); if(!box) return; var L=rpLoad(CONCEPT_KEY);
  if(!L.length){ box.innerHTML='<span class="bk-k">관념 사전</span><span class="play-count">넣은 관념이 낱말처럼 모여요</span>'; return; }
  box.innerHTML='<span class="bk-k">관념 사전 '+L.length+'</span>'+L.map(function(c,i){ return {c:c,i:i}; }).slice(-8).reverse().map(function(o){
    return '<button type="button" data-c-page="'+o.i+'">'+rpEsc(o.c.name||o.c.emo||'이름 없는 마음')+'</button>'; }).join('');
  box.querySelectorAll('[data-c-page]').forEach(function(b){ b.onclick=function(){
    var c=rpLoad(CONCEPT_KEY)[+b.dataset.cPage]; if(!c) return;
    CONCEPT={emo:c.emo||'',shape:c.shape||'',meta:c.meta||'',when:c.when||'',tells:c.tells||'',name:c.name||'',from:+b.dataset.cPage};
    conceptChips(); conceptSync(); conceptHint('관념 사전의 한 쪽을 펼쳤어요. 고쳐서 다시 넣을 수도 있어요');
  }; });
}
function bindConcept(){
  var fin=document.getElementById('cFinish'); if(!fin) return;
  document.querySelectorAll('[data-c-emo]').forEach(function(b){ b.onclick=function(){
    var v=b.dataset.cEmo; if(CONCEPT.emo!==v){ CONCEPT.meta=CONCEPT.meta&&(CONCEPT_META[CONCEPT.emo]||[]).indexOf(CONCEPT.meta)>=0?'':CONCEPT.meta; CONCEPT.tells=CONCEPT.tells&&(CONCEPT_TELLS[CONCEPT.emo]||[]).indexOf(CONCEPT.tells)>=0?'':CONCEPT.tells; }
    CONCEPT.emo=v; conceptChips(); conceptSync(); conceptHint(v+'을(를) 골랐어요. 이 마음은 어떤 가베 모양과 닮았나요?'); }; });
  document.querySelectorAll('[data-c-shape]').forEach(function(b){ b.onclick=function(){ CONCEPT.shape=b.dataset.cShape; conceptSync(); var s=conceptShape(); conceptHint(s[1]+'의 마음이네요. '+s[2]+'. 이 마음은 무엇 같나요?'); try{ pxTone(420,0.12,0.05,'triangle'); }catch(e){} }; });
  ['meta','when','tells','name'].forEach(function(k){ var el=document.getElementById('c'+k.charAt(0).toUpperCase()+k.slice(1)); el.addEventListener('input',function(){ CONCEPT[k]=el.value.trim(); syncOn('[data-c-meta]','data-c-meta',CONCEPT.meta); syncOn('[data-c-tells]','data-c-tells',CONCEPT.tells); drawConcept(); }); });
  document.getElementById('cFromDiary').onclick=function(){ conceptFromDiary(false); };
  document.getElementById('cNew').onclick=function(){ CONCEPT={emo:'',shape:'',meta:'',when:'',tells:'',name:'',from:-1}; conceptChips(); conceptSync(); conceptHint('새 쪽을 펼쳤어요. 어떤 감정을 관념으로 세워 볼까요?'); };
  document.getElementById('cDel').onclick=function(){ if(CONCEPT.from<0) return; var L=rpLoad(CONCEPT_KEY); L.splice(CONCEPT.from,1); rpSave(CONCEPT_KEY,L); CONCEPT.from=-1; conceptSync(); renderConceptBook(); conceptHint('관념 사전에서 뺐어요'); };
  fin.onclick=function(){
    if(!CONCEPT.emo&&!CONCEPT.name){ conceptHint('먼저 감정을 고르거나 이름을 붙여 보세요'); return; }
    if(!conceptDefinition()&&!CONCEPT.tells){ conceptHint('비유나 찾아오는 때, 알려 주는 것 가운데 하나는 적어 보세요'); return; }
    var e={d:Date.now(),emo:CONCEPT.emo,shape:CONCEPT.shape,meta:CONCEPT.meta,when:CONCEPT.when,tells:CONCEPT.tells,name:CONCEPT.name};
    var L=rpLoad(CONCEPT_KEY); if(CONCEPT.from>=0&&L[CONCEPT.from]) L[CONCEPT.from]=e; else L.push(e); if(L.length>40) L=L.slice(-40);
    var kept=rpSave(CONCEPT_KEY,L), word=CONCEPT.name||CONCEPT.emo;
    CONCEPT.from=-1; renderConceptBook();
    finishPlay('idea','관념 · '+word,'‘'+word+'’이(가) 관념 사전에 들어갔어요'+(kept?' (이 폰에 남겨 두었어요)':'')+'. 느낀 마음이 이제 생각의 낱말이 되었어요');
  };
  conceptChips(); renderConceptBook();
}

/* ==================== 잇기 ==================== */
function roomsPlusHtml(){ return sensesPanelHtml()+conceptPanelHtml(); }
function openRoomsPlus(id){
  var panel=document.querySelector('.play-panel[data-play="'+id+'"]'); if(!panel) return;
  if(typeof toggleDrawer==='function') toggleDrawer(false); if(typeof resetZoom==='function') resetZoom();
  var sp=document.getElementById('sandPanel'), sandOn=sp&&!sp.hidden;
  if(id!=='senses'&&sandOn) closeSand();
  document.querySelectorAll('.play-panel').forEach(function(p){ p.hidden=(p!==panel); });
  panel.hidden=false;
  if(id==='senses'){ var bk=document.getElementById('sensesBack'); if(bk) bk.hidden=!sandOn; sensesSync(); renderSensesBook(); sensesHint(sandOn?'모래를 만지며 몸이 느낀 것을 적어 보세요':'물모래 놀이를 하며 몸이 느낀 것을 적어 보세요'); }
  if(id==='concept'){ if(!CONCEPT.emo&&!CONCEPT.name) conceptFromDiary(true); requestAnimationFrame(function(){ conceptSync(); }); }
  requestAnimationFrame(function(){ var cl=panel.querySelector('[data-close-play]'); if(cl) cl.focus({preventScroll:true}); });
}
(function(){
  var prev=bindPlayPanels;
  bindPlayPanels=function(){ prev.apply(this,arguments); bindSenses(); bindConcept(); document.querySelectorAll('.play-panel[data-play="senses"] [data-close-play],.play-panel[data-play="concept"] [data-close-play]').forEach(function(b){ b.onclick=closePlay; }); };
  window.addEventListener('resize',function(){ var p=document.querySelector('.play-panel[data-play="concept"]'); if(p&&!p.hidden) drawConcept(); });
})();

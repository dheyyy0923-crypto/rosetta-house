/* 로제타의 집 — 감정방 그림일기 (12-28 새로)
   감정은 서사 안에 담긴다: 공간과 인물(나·타인)과 사건이 서사를 만들고, 감정은 그 안에 담긴다.
   1. 색과 선: 이름을 붙이기 전에 먼저 손으로. 여섯 가지 도구와 누르는 힘으로 진하고 흐린 마음을 그린다
   2. 서사: 공간 · 인물(나, 타인) · 사건을 내 말로 적으면 그림 위에서 두 사람과 사건이 선으로 이어진다
   3. 감정의 수레바퀴: 플루칙(R. Plutchik, 1980)의 기본 감정 8가지와 세기, 이웃한 두 감정이 만나 생기는 파생 감정.
      '가까운 마음말'은 이 집에서 고른 우리말이라 언제든 바꿀 수 있다
   4. 한 장: 그림과 서사와 감정이 한 장에 모인다
   그림은 감정에 따라 움직인다(번지고, 흘러내리고, 떨린다). WebGL 이 안 되면 멈춘 그림으로 보인다.
   감정 이름과 이야기는 DIARY 에 그대로 담아 이해방·관념방·정원 벽이 이어 쓴다. */
(function(){
var BASE=[
 {n:'기쁨',lo:'평온',hi:'황홀',c:'#d8a531',near:['뿌듯함','반가움','후련함','설렘']},
 {n:'신뢰',lo:'수용',hi:'감탄',c:'#93a044',near:['고마움','든든함','다정함','편안함']},
 {n:'두려움',lo:'걱정',hi:'공포',c:'#3f7f5e',near:['불안함','조마조마함','막막함','부끄러움']},
 {n:'놀람',lo:'산만함',hi:'경악',c:'#3b8b96',near:['신기함','어리둥절함','얼떨떨함','당황스러움']},
 {n:'슬픔',lo:'수심',hi:'비탄',c:'#41689a',near:['서운함','그리움','외로움','허전함']},
 {n:'혐오',lo:'지루함',hi:'증오',c:'#7b5b93',near:['불편함','거북함','싫증','꺼림칙함']},
 {n:'분노',lo:'짜증',hi:'격노',c:'#b1432f',near:['억울함','답답함','분함','속상함']},
 {n:'기대',lo:'관심',hi:'경계',c:'#cf7532',near:['궁금함','두근거림','간절함','초조함']}];
var MIX=['사랑','순종','경외','실망','후회','경멸','공격성','낙관'];   /* i 와 i+1 사이 */
var COLORS=['#1f2430','#8f2f2a','#c4553f','#d98a4a','#dcb54c','#8a9a4b','#3f7a63','#3f8590','#3d5f91','#6b5590','#c08a95','#8b7a68'];
var TOOLS=[['ink','먹'],['wash','수채'],['charcoal','목탄'],['pencil','색연필'],['smudge','문지르기'],['scratch','긁어내기']];
var STEPS=['색과 선','서사','그때 마음','한 장'];
var calm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var SLOGAN='감정은 서사 안에 담긴다';
var D={step:0,tool:'ink',force:.55,layer:null,lg:null,undo:[],wet:[],rot:0,vr:0,sel:null,glow:0,intro:0,text:0,down:null,gl:null,mv:0,mix:0};
['me','own'].forEach(function(k){ if(DIARY[k]==null) DIARY[k]=''; });
DIARY.color=COLORS[8]; DIARY.stamps=[]; DIARY.strokes=[];
window.EMO={BASE:BASE,MIX:MIX,find:find};

/* 감정 이름 → 수레바퀴 자리. s: 0 여린 1 기본 2 센 3 파생 */
function find(n){
  if(!n) return null;
  for(var i=0;i<8;i++){ var b=BASE[i]; if(b.n===n) return {i:i,s:1}; if(b.lo===n) return {i:i,s:0}; if(b.hi===n) return {i:i,s:2}; if(MIX[i]===n) return {i:i,s:3}; if(b.near.indexOf(n)>=0) return {i:i,s:1}; }
  return {'설렘':{i:7,s:1},'화남':{i:6,s:1},'서운함':{i:4,s:0},'부끄러움':{i:2,s:0}}[n]||null;
}
function emoColor(){ var f=D.sel; return f?(f.s===3?mixc(BASE[f.i].c,BASE[(f.i+1)%8].c,.5):BASE[f.i].c):'#9a8468'; }
EMO.color=function(n){ var f=find(n); return f?(f.s===3?mixc(BASE[f.i].c,BASE[(f.i+1)%8].c,.5):BASE[f.i].c):'#9a8468'; };
function rgb(h){ var n=parseInt(h.slice(1),16); return [n>>16,n>>8&255,n&255]; }
function mixc(a,b,t){ a=rgb(a); b=rgb(b); return '#'+a.map(function(v,i){ return ('0'+Math.round(v+(b[i]-v)*t).toString(16)).slice(-2); }).join(''); }
function rgba(h,a){ var c=rgb(h); return 'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')'; }
function batchim(w){ var c=w.charCodeAt(w.length-1); return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28!==0; }
function $(i){ return document.getElementById(i); }
function hint(t){ var e=$('diaryHint'); if(e) e.textContent=t; }
function tone(f,d,v){ try{ pxTone(f,d,v||.03,'sine'); }catch(e){} }

/* ---------- 화면 ---------- */
var st=document.createElement('style'); st.textContent=
'.play-panel[data-play="emotion"]{background:radial-gradient(900px 600px at 30% 0%,#33303d,#17161c 75%)}'+
'.play-panel[data-play="emotion"] .play-head p{font-family:var(--serif);font-size:15px;letter-spacing:.02em;color:#f3e6cf}'+
'.dy{font-size:14.5px}.dy-steps{display:grid;grid-template-columns:repeat(4,1fr);gap:0;border-bottom:1px solid #ffffff2e}.play-controls .dy-steps button{border:0;border-radius:0;background:none;color:#ffffffa6;padding:8px 2px 10px;min-height:44px;font-size:13.5px;font-weight:700;border-bottom:2px solid transparent;margin-bottom:-1px}.play-controls .dy-steps button.on{background:none;color:#fff;border-bottom-color:#f3e6cf}'+
'.dy-pane{display:flex;flex-direction:column;gap:14px;padding-top:4px}.dy-pane[hidden]{display:none}'+
'.dy-tools{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}.play-controls .dy-tools button{border-radius:10px;border:1px solid #ffffff2e;background:#ffffff0d;color:#f6efe2;padding:7px 2px 6px;font-size:12px;font-weight:600;min-height:58px;line-height:1.3}.play-controls .dy-tools button.on{background:#f6efe2;color:#1f1d26;border-color:#f6efe2}.dy-tools svg{display:block;width:34px;height:18px;margin:0 auto 4px;overflow:visible}'+
'.dy-force{display:flex;align-items:center;gap:10px;color:#f6efe2;font-size:13.5px}.dy-force input{flex:1;accent-color:#f6efe2;height:34px;min-width:0}'+
'.dy-cols{display:grid;grid-template-columns:repeat(12,1fr);gap:6px}.play-controls .dy-cols button{border-radius:50%;padding:0;min-height:0;width:100%;max-width:38px;aspect-ratio:1;border:1px solid #ffffff55}.play-controls .dy-cols button.on{outline:2px solid #f6efe2;outline-offset:3px}'+
'@media (max-width:480px){.dy-cols{grid-template-columns:repeat(6,1fr);justify-items:center;row-gap:9px}.dy-tools{grid-template-columns:repeat(3,1fr)}.play-controls .dy-tools button{min-height:48px}.dy-tools svg{display:inline-block;vertical-align:middle;margin:0 6px 0 0;height:14px;width:26px}}'+
'@media (min-width:900px){.dy-tools{grid-template-columns:repeat(3,1fr)}.dy-cols{grid-template-columns:repeat(6,1fr);justify-items:center;row-gap:10px}}'+
'.dy-f{display:grid;grid-template-columns:78px 1fr;align-items:baseline;gap:4px 12px}.dy-f b{font-family:var(--serif);font-size:16px;color:#f6efe2}.dy-f b small{display:block;font:500 12.5px var(--sans);color:#ffffffa6}.dy-f input{width:100%;box-sizing:border-box;border:0;border-bottom:1px solid #ffffff66;background:transparent;color:#fff;font:500 16px var(--serif);padding:9px 2px;min-height:44px;border-radius:0}.dy-f input::placeholder,.dy textarea::placeholder{color:#ffffff80}.dy-f input:focus,.dy textarea:focus{outline:0;border-color:#f3c98a;box-shadow:0 1px 0 #f3c98a}'+
'.dy-emo{font-family:var(--serif);font-weight:900;font-size:30px;line-height:1.25;color:#fff}.dy-sub{color:#ffffffc4;font-size:14px;line-height:1.6;margin:0;word-break:keep-all}.dy-near{display:flex;flex-wrap:wrap;gap:7px}.play-controls .dy-near button{border-radius:8px;border:1px solid #ffffff3d;background:#ffffff0f;color:#f6efe2;font-weight:600}.play-controls .dy-near button.on{background:#f6efe2;color:#1f1d26}'+
'.dy textarea{width:100%;box-sizing:border-box;border:1px solid #ffffff4d;border-radius:10px;background:#ffffff0d;color:#fff;font:500 16px/1.7 var(--serif);padding:12px 14px;resize:vertical}'+
'.dy-go{display:flex;gap:8px;flex-wrap:wrap}.play-controls .dy-go button{border-radius:10px}.play-controls .dy-go .play-finish{border-radius:10px}.dy-go [data-dy-next]{margin-left:auto}.play-controls button.dy-main{background:#f6efe2;color:#1f1d26;border-color:#f6efe2}'+
'.dy-src{font-size:12px;color:#ffffff8c;margin:0;line-height:1.55}'+
'@media (max-width:899px){.play-panel[data-play="emotion"][data-step="2"] .play-controls{max-height:40%}.play-panel[data-play="emotion"][data-step="3"] .play-controls{max-height:44%}}';
document.head.appendChild(st);
var SW={ink:'<path d="M2 12C8 3 14 16 21 8s8-3 11 0" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/>',wash:'<path d="M3 9c4-7 9-4 14-4s13-1 14 5-9 7-15 6S0 15 3 9z" fill="currentColor" opacity=".45"/>',charcoal:'<path d="M3 12L31 6" stroke="currentColor" stroke-width="8" stroke-dasharray="1.500 1.200"/>',pencil:'<path d="M2 13l7-8 3 9 6-9 4 9 8-9" stroke="currentColor" stroke-width="1.400" fill="none"/>',smudge:'<path d="M2 6h22M6 10h24M3 14h18" stroke="currentColor" stroke-width="3" opacity=".4" stroke-linecap="round"/>',scratch:'<rect x="1" y="2" width="32" height="14" fill="currentColor" opacity=".55"/><path d="M5 14L13 4M14 14l8-10M23 14l7-10" stroke="#17161c" stroke-width="1.600"/>'};
window.diaryPanelHtml=function(){
  function field(id,t,s,ph,n){ return '<label class="dy-f"><b>'+t+'<small>'+s+'</small></b><input id="'+id+'" type="text" autocomplete="off" maxlength="'+n+'" placeholder="'+ph+'"></label>'; }
  function go(prev,next){ return '<div class="dy-go">'+(prev?'<button type="button" data-dy-next="-1" style="margin-left:0">이전</button>':'')+(next?'<button type="button" class="dy-main" data-dy-next="1">'+next+'</button>':'')+'</div>'; }
  return '<div class="play-panel" data-play="emotion" data-step="0" hidden role="dialog" aria-label="감정 그림일기">'+
   '<div class="play-head"><div><h4>감정 그림일기</h4><p>'+SLOGAN+'</p></div><button type="button" data-close-play>닫기</button></div>'+
   '<div class="play-stage"><canvas id="diaryCanvas" aria-label="그림일기 종이. 손가락이나 펜으로 그리고, 감정의 수레바퀴를 돌려 고릅니다"></canvas><div class="diary-view" id="diaryView" hidden role="dialog" aria-label="지난 일기 보기"></div></div>'+
   '<div class="play-controls dy">'+
    '<div class="dy-steps" role="tablist">'+STEPS.map(function(t,i){ return '<button type="button" role="tab" data-dy-step="'+i+'">'+t+'</button>'; }).join('')+'</div>'+
    '<span class="play-hint" id="diaryHint" aria-live="polite"></span>'+
    '<div class="dy-pane" data-dy-pane="0"><div class="dy-tools" role="group" aria-label="그리기 도구">'+TOOLS.map(function(t){ return '<button type="button" data-dy-tool="'+t[0]+'"><svg viewBox="0 0 34 18" aria-hidden="true">'+SW[t[0]]+'</svg>'+t[1]+'</button>'; }).join('')+'</div>'+
     '<label class="dy-force"><span>살며시</span><input type="range" id="dyForce" min="5" max="100" aria-label="누르는 힘"><span>꾹꾹</span></label>'+
     '<div class="dy-cols" role="group" aria-label="색">'+COLORS.map(function(c,i){ return '<button type="button" data-dy-color="'+c+'" style="background:'+c+'" aria-label="'+(i+1)+'번째 색"></button>'; }).join('')+'</div>'+
     '<div class="dy-go"><button type="button" id="diaryUndo">한 획 되돌리기</button><button type="button" id="diaryClear">새 종이</button><button type="button" class="dy-main" data-dy-next="1">서사 담기</button></div></div>'+
    '<div class="dy-pane" data-dy-pane="1" hidden>'+field('dyPlace','공간','어디에서','비 오는 버스 정류장',24)+field('dyMe','인물 · 나','그때의 나는','서두르던 나',24)+field('dyWho','인물 · 타인','누구와','오래된 친구',24)+field('dyEvent','사건','무슨 일이','인사를 못 하고 헤어졌다',44)+go(1,'그때 마음으로')+'</div>'+
    '<div class="dy-pane" data-dy-pane="2" hidden><div><div class="dy-emo" id="dyEmo"></div><p class="dy-sub" id="dyEmoSub"></p></div><div class="dy-near" id="dyNear"></div><label class="dy-f"><b>내 말로</b><input id="dyOwn" type="text" autocomplete="off" maxlength="12" placeholder="수레바퀴에 없는 마음이라면"></label>'+go(1,'한 장으로 모으기')+'<p class="dy-src">플루칙의 감정의 수레바퀴(기본 감정 8가지와 파생 감정)를 바탕으로 그렸어요.</p></div>'+
    '<div class="dy-pane" data-dy-pane="3" hidden><textarea id="diaryLine" rows="4" maxlength="120" aria-label="오늘의 서사" placeholder="오늘의 서사를 적어 보세요"></textarea><div class="dy-go"><button type="button" data-dy-next="-1" style="margin-left:0">이전</button><button type="button" class="play-finish" id="diaryFinish">일기장에 남기기</button></div><div class="play-row diary-book" id="diaryBook"></div></div>'+
   '</div></div>';
};
var HINT=['아직 이름 붙이지 않아도 괜찮아요. 손이 먼저 가는 색으로 시작해 보세요','공간과 인물과 사건이 서사를 만들어요','그때 마음이 어땠나요? 수레바퀴를 돌려 보세요','그림과 서사와 마음이 한 장에 모였어요'];
function show(n){
  n=Math.max(0,Math.min(3,n)); D.step=n; D.text=0; D.wt=0; var p=document.querySelector('.play-panel[data-play="emotion"]'); if(!p) return; p.dataset.step=n;
  p.querySelectorAll('[data-dy-step]').forEach(function(b){ var on=+b.dataset.dyStep===n; b.classList.toggle('on',on); b.setAttribute('aria-selected',on); });
  p.querySelectorAll('[data-dy-pane]').forEach(function(b){ b.hidden=+b.dataset.dyPane!==n; }); hint(HINT[n]); p.querySelector('.play-controls').scrollTop=0;
  if(n===3) compose(); tone([392,440,494,587][n],.5,.02); $('diaryCanvas').style.cursor=n===0?'crosshair':n===2?'grab':'default';
}
function compose(force){
  if(DIARY.line&&!DIARY.auto&&!force) return; var p=DIARY.place.trim(),me=DIARY.me.trim(),w=DIARY.who.trim(),e=DIARY.event.trim().replace(/[.。]+$/,''),m=DIARY.emotion,t='';
  if(p) t+=p+(/에서$|에$/.test(p)?', ':'에서, '); if(me) t+=me+(/나$|내가$|나는$/.test(me)?'':(batchim(me)?'은':'는'))+(w?'':'')+(w?', ':' '); if(w) t+=w+(batchim(w)?'과 ':'와 ')+(e?'':'함께 있었다'); if(e) t+=e; t=t.trim().replace(/[, ]+$/,''); if(t) t+='.';
  if(m) t+=(t?' ':'')+'그 안에 '+m+(batchim(m)?'이':'가')+' 담겨 있었다.'; DIARY.line=t.slice(0,120); DIARY.auto=true; var l=$('diaryLine'); if(l) l.value=DIARY.line;
}
function choose(n,quiet){ DIARY.emotion=n; D.sel=find(n)||D.sel; D.glow=0; if(!quiet){ compose(); emoUi(); tone([392,440,349,494,294,330,262,466][D.sel?D.sel.i:0],1.1,.05); if(navigator.vibrate) try{ navigator.vibrate(10); }catch(e){} } }
function emoUi(){
  var e=$('dyEmo'); if(!e) return; var f=D.sel,n=DIARY.emotion; e.textContent=n||'아직 고르지 않았어요'; e.style.color=n?mixc(emoColor(),'#ffffff',.45):'#ffffff8c'; e.style.fontSize=n?'':'19px';
  var s='',near=[]; if(f){ var b=BASE[f.i],b2=BASE[(f.i+1)%8]; near=f.s===3?b.near.slice(0,2).concat(b2.near.slice(0,2)):b.near;
    s=f.s===3?b.n+(batchim(b.n)?'과 ':'와 ')+b2.n+(batchim(b2.n)?'이':'가')+' 만나 생긴 파생 감정이에요.':n===b.n?'여덟 가지 기본 감정 가운데 하나예요.':f.s===2&&n===b.hi?b.n+'의 가장 센 자리예요.':f.s===0&&n===b.lo?b.n+'의 가장 여린 자리예요.':b.n+' 곁에 있는 마음이에요.'; }
  else s='안쪽일수록 세고 바깥쪽일수록 여려요. 바퀴 테에는 두 감정이 만난 파생 감정이 있어요.';
  $('dyEmoSub').textContent=s; var x=$('dyNear'); x.innerHTML=''; near.forEach(function(w){ var b=document.createElement('button'); b.type='button'; b.textContent=w; if(w===n) b.className='on'; b.onclick=function(){ choose(w); }; x.appendChild(b); });
  $('dyOwn').value=n&&!find(n)?n:'';
}
window.bindDiary=function(){
  if(!$('diaryCanvas')) return; D.layer||fresh(); D.sel=find(DIARY.emotion); D.intro=0;
  document.querySelectorAll('[data-dy-step]').forEach(function(b){ b.onclick=function(){ show(+b.dataset.dyStep); }; });
  document.querySelectorAll('[data-dy-next]').forEach(function(b){ b.onclick=function(){ show(D.step+(+b.dataset.dyNext)); }; });
  function sync(){ syncOn('[data-dy-tool]','data-dy-tool',D.tool); syncOn('[data-dy-color]','data-dy-color',DIARY.color); }
  document.querySelectorAll('[data-dy-tool]').forEach(function(b){ b.onclick=function(){ D.tool=b.dataset.dyTool; sync(); }; });
  document.querySelectorAll('[data-dy-color]').forEach(function(b){ b.onclick=function(){ DIARY.color=b.dataset.dyColor; if(D.tool==='smudge'||D.tool==='scratch') D.tool='ink'; sync(); }; }); sync();
  $('dyForce').value=Math.round(D.force*100); $('dyForce').oninput=function(){ D.force=this.value/100; };
  [['dyPlace','place'],['dyMe','me'],['dyWho','who'],['dyEvent','event']].forEach(function(o){ var i=$(o[0]); i.value=DIARY[o[1]]||''; i.oninput=function(){ DIARY[o[1]]=i.value; D.pluck=1; compose(); }; });
  $('dyOwn').oninput=function(){ var v=this.value.trim(); DIARY.emotion=v; if(find(v)) D.sel=find(v); compose(); $('dyEmo').textContent=v||'아직 고르지 않았어요'; };
  var l=$('diaryLine'); l.value=DIARY.line; l.oninput=function(){ DIARY.line=l.value.replace(/\s+/g,' ').trim(); DIARY.auto=!DIARY.line; };
  $('diaryUndo').onclick=function(){ var u=D.undo.pop(); if(!u){ hint('되돌릴 획이 없어요'); return; } D.lg.globalCompositeOperation='source-over'; D.lg.clearRect(0,0,D.layer.width,D.layer.height); D.lg.drawImage(u,0,0); DIARY.strokes.pop(); D.wet=[]; D.dirty=true; };
  $('diaryClear').onclick=function(){ fresh(); DIARY.emotion=''; DIARY.line=''; DIARY.place=DIARY.me=DIARY.who=DIARY.event=''; DIARY.auto=true; DIARY.date=null; D.sel=null; ['dyPlace','dyMe','dyWho','dyEvent','dyOwn','diaryLine'].forEach(function(k){ $(k).value=''; }); emoUi(); forgetDiary(); hint('새 종이를 펼쳤어요'); };
  $('diaryFinish').onclick=function(){
    if(!DIARY.emotion&&!DIARY.strokes.length&&!DIARY.line){ hint('그림이나 서사를 먼저 담아 주세요'); return; }
    var trace='오늘의 서사'+(DIARY.emotion?' · '+DIARY.emotion:''); DIARY.date=Date.now(); D.step=3; D.text=9; frame(.001,performance.now()/1000);
    var kept=saveDiary(trace); if(typeof saveDiaryPage==='function') saveDiaryPage();
    if(DIARY.emotion&&window.GUESTBOOK) GUESTBOOK.note('emotion','오늘의 마음 「'+DIARY.emotion+'」',DIARY.emotion);
    finishPlay('emotion',trace,'서사와 마음을 일기장에 남겼어요'+(kept?' (이 기기에만)':'')+(DIARY.emotion?'. 관념방에서 이 마음에 모양과 뜻을 붙여 볼 수 있어요':''));
  };
  emoUi(); show(0); if(typeof renderDiaryBook==='function') renderDiaryBook();
};

/* ---------- 이 기기에 남기기 ---------- */
saveDiary=function(trace){
  var img=''; try{ var t=document.createElement('canvas'),k=Math.min(1,640/Math.max(D.layer.width,D.layer.height)); t.width=D.layer.width*k; t.height=D.layer.height*k; t.getContext('2d').drawImage(D.layer,0,0,t.width,t.height); img=t.toDataURL('image/webp',.7); if(img.indexOf('image/webp')<0) img=t.toDataURL('image/png'); if(img.length>900000) img=''; }catch(e){}
  try{ localStorage.setItem(DIARY_KEY,JSON.stringify({v:2,emotion:DIARY.emotion,line:DIARY.line,auto:DIARY.auto,place:DIARY.place,me:DIARY.me,who:DIARY.who,event:DIARY.event,date:DIARY.date||Date.now(),trace:trace,paint:img,n:DIARY.strokes.length,ink:DIARY.color})); return true; }catch(e){ return false; }
};
(function(){ try{ var d=JSON.parse(localStorage.getItem(DIARY_KEY)||'null'); if(!d) return; ['emotion','line','place','me','who','event'].forEach(function(k){ DIARY[k]=typeof d[k]==='string'?d[k].slice(0,120):''; }); DIARY.auto=!!d.auto; DIARY.date=d.date||null; if(d.trace) PLAY_TRACE.emotion=d.trace; if(d.v===2){ if(COLORS.indexOf(d.ink)>=0) DIARY.color=d.ink; for(var i=0;i<(d.n||0)&&i<200;i++) DIARY.strokes.push({}); if(d.paint) D.back=d.paint; } }catch(e){} })();

/* ---------- 종이와 붓 ---------- */
function fresh(){
  var c=$('diaryCanvas'),r=c&&c.parentElement.getBoundingClientRect(),a=r&&r.height>50?Math.max(.62,Math.min(1.7,r.width/r.height)):.8,L=1150;
  D.layer=document.createElement('canvas'); D.layer.width=a>1?L:Math.round(L*a); D.layer.height=a>1?Math.round(L/a):L; D.lg=D.layer.getContext('2d',{willReadFrequently:false}); D.undo=[]; D.wet=[]; DIARY.strokes=D.back?DIARY.strokes:[]; D.dirty=true;
  if(D.back){ var im=new Image(),b=D.back; D.back=null; im.onload=function(){ D.lg.drawImage(im,0,0,D.layer.width,D.layer.height); D.dirty=true; }; im.src=b; }
}
function snap(){ var c=D.undo.length>=4?D.undo.shift():document.createElement('canvas'); c.width=D.layer.width; c.height=D.layer.height; c.getContext('2d').drawImage(D.layer,0,0); D.undo.push(c); }
function press(e){ if(e.pointerType==='pen'&&e.pressure>0) return Math.min(1,e.pressure*1.25)*(.45+D.force*.75); return D.force; }
function dab(x,y,dx,dy,len,f){
  var g=D.lg,u=Math.min(D.layer.width,D.layer.height)/100,c=DIARY.color,i,n,a,r; g.save(); var sp=Math.min(1,len/(u*9));
  if(D.tool==='ink'){ var w=u*(.7+f*4.6)*(1-.55*sp); D.w=D.w==null?w:D.w+(w-D.w)*.3; g.globalCompositeOperation='source-over'; g.strokeStyle=c; g.lineCap='round'; g.globalAlpha=.35+f*.65; g.lineWidth=D.w; g.beginPath(); g.moveTo(x-dx,y-dy); g.lineTo(x,y); g.stroke(); if(Math.random()<.10+f*.3) wet(x,y,D.w*.5,c,.16+f*.3,2.2); }
  else if(D.tool==='wash'){ r=u*(6+f*11); n=2; g.fillStyle=c; for(i=0;i<n;i++){ var X=x+(Math.random()-.5)*r*.6,Y=y+(Math.random()-.5)*r*.6,q=g.createRadialGradient(X,Y,0,X,Y,r); a=.018+f*.075; q.addColorStop(0,rgba(c,a*.7)); q.addColorStop(.72,rgba(c,a)); q.addColorStop(.9,rgba(c,a*1.5)); q.addColorStop(1,rgba(c,0)); g.fillStyle=q; g.beginPath(); for(var k=0;k<=18;k++){ var t=k/18*6.283,R=r*(.82+.18*Math.sin(t*3+x*.03)+.08*Math.sin(t*7+y*.05)); g.lineTo(X+Math.cos(t)*R,Y+Math.sin(t)*R); } g.fill(); } if(Math.random()<.5) wet(x+(Math.random()-.5)*r*1.4,y+(Math.random()-.5)*r*1.4,r*.16,c,.05+f*.1,3.4); }
  else if(D.tool==='charcoal'){ r=u*(2.2+f*5.5); n=Math.min(420,Math.round((50+f*190)*Math.max(.4,len/(u*1.6)))); g.fillStyle=c; var l=len||1,nx=-dy/l,ny=dx/l; for(i=0;i<n;i++){ var s=(Math.random()+Math.random()-1)*r,t2=Math.random(),px=x-dx*t2+nx*s,py=y-dy*t2+ny*s; if(Math.sin(px*1.9)+Math.sin(py*2.3+px*.7)>.35+f*.9&&Math.random()>f*.4) continue; g.globalAlpha=(.22+f*.6)*(.4+Math.random()*.6); var z=1+Math.random()*(1.8+f*2); g.fillRect(px,py,z,z); } }
  else if(D.tool==='pencil'){ g.strokeStyle=c; g.lineCap='round'; n=2+Math.round(f*3); for(i=0;i<n;i++){ var o=(i-(n-1)/2)*u*.34*(1+f); g.globalAlpha=(.16+f*.5)*(.6+Math.random()*.4); g.lineWidth=u*(.16+f*.24); g.setLineDash([u*(.5+Math.random()*2),u*Math.random()*(1-f)*.7]); g.beginPath(); g.moveTo(x-dx+o,y-dy+o*.5); g.lineTo(x+o+(Math.random()-.5)*u*.2,y+o*.5); g.stroke(); } }
  else if(D.tool==='smudge'){ r=Math.round(u*(5+f*7)); if(len>.5){ g.globalAlpha=.25+f*.45; g.beginPath(); g.arc(x,y,r,0,7); g.clip(); g.drawImage(D.layer,x-dx-r,y-dy-r,r*2,r*2,x-r,y-r,r*2,r*2); } }
  else { g.globalCompositeOperation='destination-out'; g.lineCap='round'; n=1+Math.round(f*4); for(i=0;i<n;i++){ var o2=(i-(n-1)/2)*u*.9; g.globalAlpha=.5+f*.5; g.lineWidth=u*(.16+Math.random()*.3); g.beginPath(); g.moveTo(x-dx+o2,y-dy-o2*.4); g.lineTo(x+o2,y-o2*.4); g.stroke(); } }
  g.restore(); D.dirty=true;
}
function wet(x,y,r,c,a,life){ if(D.wet.length<130) D.wet.push({x:x,y:y,r:Math.max(1,r),c:c,a:a,t:0,l:life*(.5+Math.random()),d:Math.random()*6.3}); }
function bleed(dt){ var g=D.lg,L=D.wet,i; if(!L.length) return; for(i=L.length-1;i>=0;i--){ var w=L[i]; w.t+=dt; if(w.t>w.l){ L.splice(i,1); continue; } w.d+=(Math.random()-.5)*1.5; var v=(1-w.t/w.l)*w.r*7*dt; w.x+=Math.cos(w.d)*v; w.y+=Math.sin(w.d)*v+v*.3; g.globalAlpha=w.a*(1-w.t/w.l); g.fillStyle=w.c; g.beginPath(); g.arc(w.x,w.y,w.r*(.35+.5*(1-w.t/w.l)),0,7); g.fill(); } g.globalAlpha=1; D.dirty=true; }

dxLayout=function(w,h){ var a=D.layer?D.layer.width/D.layer.height:w/h,m=Math.min(w,h)*.03,pw=w-m*2,ph=h-m*2; if(pw/ph>a) pw=ph*a; else ph=pw/a; return {px:(w-pw)/2,py:(h-ph)/2,pw:pw,ph:ph,cx:w/2,cy:h/2,r:Math.min(pw,ph)*.3}; };
function toLayer(p,c){ var L=dxLayout(c.width,c.height); return {x:(p.x*c.width-L.px)/L.pw*D.layer.width,y:(p.y*c.height-L.py)/L.ph*D.layer.height}; }
dxDown=function(p,e){ var c=$('diaryCanvas'); D.intro=9;
  if(D.step===2){ var W=wheelBox(c.width,c.height); D.down={a:Math.atan2(p.y*c.height-W.y,p.x*c.width-W.x),x:p.x*c.width,y:p.y*c.height,m:0,t:performance.now()}; D.vr=0; return; }
  if(D.step!==0) return; snap(); var q=toLayer(p,c); D.down={x:q.x,y:q.y}; D.w=null; DIARY.strokes.push({}); dab(q.x,q.y,.1,.1,.2,press(e)); };
dxMove=function(p,e){ var c=$('diaryCanvas'); D.px=p.x; D.py=p.y; if(!D.down) return;
  if(D.step===2){ var W=wheelBox(c.width,c.height),X=p.x*c.width,Y=p.y*c.height,a=Math.atan2(Y-W.y,X-W.x),d=a-D.down.a; if(d>Math.PI) d-=6.2832; if(d<-Math.PI) d+=6.2832; D.down.m=Math.max(D.down.m,Math.hypot(X-D.down.x,Y-D.down.y)); if(D.down.m>8*(W.d||1)){ D.rot+=d; D.vr=D.vr*.6+d*24; var tk=Math.floor(D.rot/(Math.PI/4)); if(tk!==D.tk){ D.tk=tk; tone(180,.05,.03); if(navigator.vibrate) try{ navigator.vibrate(4); }catch(x){} } } D.down.a=a; return; }
  if(D.step!==0) return; var q=toLayer(p,c),dx=q.x-D.down.x,dy=q.y-D.down.y,len=Math.hypot(dx,dy),u=Math.min(D.layer.width,D.layer.height)/100; if(len<u*.25) return; var n=Math.min(24,Math.max(1,Math.ceil(len/(u*1.6)))),f=press(e); for(var i=1;i<=n;i++) dab(D.down.x+dx*i/n,D.down.y+dy*i/n,dx/n,dy/n,len/n,f); D.down.x=q.x; D.down.y=q.y; D.mv=1; };
dxUp=function(p){ var c=$('diaryCanvas'),d=D.down; D.down=null; if(D.step===2&&d&&d.m<=8*(devicePixelRatio||1)){ var h=hit(d.x,d.y,c.width,c.height); if(h){ D.sel=h; choose(h.s===3?MIX[h.i]:h.s===2?BASE[h.i].hi:h.s===0?BASE[h.i].lo:BASE[h.i].n); } } };

/* ---------- 감정의 수레바퀴 ---------- */
var R0=.15,R1=.385,R2=.625,R3=.80;
function wheelBox(w,h){ var r=Math.min(w,h)*.475; return {x:w/2,y:h/2,r:r,d:Math.min(window.devicePixelRatio||1,2)}; }
function hit(x,y,w,h){ var W=wheelBox(w,h),q=Math.hypot(x-W.x,y-W.y)/W.r,a=Math.atan2(y-W.y,x-W.x)+Math.PI/2-D.rot,k=((a/(Math.PI/4))%8+8)%8; if(q<R0||q>1.02) return null; if(q>R3) return {i:Math.floor(k)%8,s:3}; return {i:Math.round(k)%8,s:q<R1?2:q<R2?1:0}; }
var WT={};
function wood(g,r){ var k='w'+Math.round(r); if(WT.k===k) return WT.c; WT.k=k; var s=Math.ceil(r*2.1),c=WT.c=document.createElement('canvas'); c.width=c.height=s; var q=c.getContext('2d'),i,m=s/2; q.translate(m,m);
  var b=q.createRadialGradient(0,0,r*R3,0,0,r); b.addColorStop(0,'#3a2415'); b.addColorStop(.12,'#7a5332'); b.addColorStop(.5,'#946a42'); b.addColorStop(.88,'#6d4829'); b.addColorStop(1,'#2e1c10'); q.fillStyle=b; q.beginPath(); q.arc(0,0,r,0,7); q.arc(0,0,r*R3,6.2832,0,true); q.fill('evenodd');
  q.save(); q.beginPath(); q.arc(0,0,r*.985,0,7); q.arc(0,0,r*(R3+.012),6.2832,0,true); q.clip('evenodd'); for(i=0;i<46;i++){ var rr=r*(R3+Math.random()*(1-R3)),a=Math.random()*6.3; q.strokeStyle=i%3?'rgba(40,20,8,.22)':'rgba(255,220,170,.13)'; q.lineWidth=r*(.002+Math.random()*.006); q.beginPath(); q.arc(Math.random()*3,Math.random()*3,rr,a,a+.5+Math.random()*1.6); q.stroke(); }
  for(i=0;i<8;i++){ q.save(); q.rotate(i*Math.PI/4); q.strokeStyle='rgba(28,14,6,.75)'; q.lineWidth=r*.008; q.beginPath(); q.moveTo(0,-r*R3); q.lineTo(0,-r); q.stroke(); [R3+.03,.97].forEach(function(z){ q.fillStyle='#2a2320'; q.beginPath(); q.arc(r*.028,-r*z,r*.0085,0,7); q.arc(-r*.028,-r*z,r*.0085,0,7); q.fill(); }); q.restore(); } q.restore();
  q.strokeStyle='#2b2725'; q.lineWidth=r*.022; q.beginPath(); q.arc(0,0,r*.992,0,7); q.stroke(); q.strokeStyle='rgba(255,240,220,.22)'; q.lineWidth=r*.004; q.beginPath(); q.arc(0,0,r*.985,0,7); q.stroke(); return c; }
function wheel(g,w,h,t,on){
  var W=wheelBox(w,h),r=W.r*(.9+.1*on),q=g,i,s,seg=Math.PI/4,sel=D.sel,F='"Noto Serif KR",serif'; g.save(); g.globalAlpha=on; g.translate(W.x,W.y);
  g.save(); g.shadowColor='rgba(0,0,0,.6)'; g.shadowBlur=r*.12; g.shadowOffsetY=r*.05; g.fillStyle='#efe4cf'; g.beginPath(); g.arc(0,0,r*.97,0,7); g.fill(); g.restore();
  g.save(); g.rotate(D.rot);
  for(i=0;i<8;i++){ var b=BASE[i],me=sel&&(sel.i===i||(sel.s===3&&(sel.i+1)%8===i)); g.save(); g.rotate(i*seg);
    [[R2,R3,0,.62],[R1,R2,1,.2],[R0,R1,2,-.24]].forEach(function(o){ var hot=me&&(sel.s===o[2]||sel.s===3&&o[2]===1),br=hot?.5+.5*Math.sin(t*2.4):0,p=o[3]>0?mixc(b.c,'#f8efdc',o[3]):mixc(b.c,'#1a1210',-o[3]); g.beginPath(); g.arc(0,0,r*o[1],-Math.PI/2-seg/2,-Math.PI/2+seg/2); g.arc(0,0,r*o[0],-Math.PI/2+seg/2,-Math.PI/2-seg/2,true); g.closePath();
      var gr=g.createRadialGradient(0,0,r*o[0],0,0,r*o[1]); gr.addColorStop(0,mixc(p,'#1a1210',.12)); gr.addColorStop(.35,p); gr.addColorStop(1,mixc(p,'#fff6e2',.10)); g.globalAlpha=on*(sel&&!me?.62:1); g.fillStyle=gr; g.fill(); if(hot){ g.globalAlpha=on; g.lineWidth=r*.012; g.strokeStyle='rgba(255,250,236,'+(.65+.35*br)+')'; g.stroke(); } });
    /* 물감 얼룩 */
    g.globalAlpha=on*.16; g.save(); g.beginPath(); g.arc(0,0,r*R3,-Math.PI/2-seg/2,-Math.PI/2+seg/2); g.lineTo(0,0); g.clip(); for(s=0;s<5;s++){ var bx=Math.sin(i*7+s*2.4)*r*.2,by=-r*(.3+.1*s),bw=r*(.05+.03*((i+s)%4)),bg=g.createRadialGradient(bx,by,0,bx,by,bw); bg.addColorStop(0,'rgba(255,248,230,0)'); bg.addColorStop(.8,'rgba(255,248,230,.9)'); bg.addColorStop(1,'rgba(255,248,230,0)'); g.fillStyle=bg; g.beginPath(); g.arc(bx,by,bw,0,7); g.fill(); } g.restore(); g.restore(); }
  /* 바퀴살 */
  for(i=0;i<8;i++){ g.save(); g.rotate(i*seg+seg/2); var sw=r*.026,l=g.createLinearGradient(-sw,0,sw,0); l.addColorStop(0,'#3f2817'); l.addColorStop(.35,'#b08556'); l.addColorStop(1,'#4a2f1b'); g.shadowColor='rgba(20,10,4,.5)'; g.shadowBlur=r*.02; g.fillStyle=l; g.beginPath(); g.moveTo(-sw*.62,-r*R0*.8); g.lineTo(-sw*.42,-r*(R3+.01)); g.lineTo(sw*.42,-r*(R3+.01)); g.lineTo(sw*.62,-r*R0*.8); g.fill(); g.restore(); }
  var wd=wood(g,r); g.drawImage(wd,-wd.width/2,-wd.height/2);
  /* 굴대 */
  var hb=g.createRadialGradient(-r*.04,-r*.05,0,0,0,r*R0); hb.addColorStop(0,'#b98f60'); hb.addColorStop(.6,'#7d5533'); hb.addColorStop(1,'#392314'); g.shadowColor='rgba(0,0,0,.55)'; g.shadowBlur=r*.04; g.fillStyle=hb; g.beginPath(); g.arc(0,0,r*R0,0,7); g.fill(); g.shadowBlur=0; g.strokeStyle='#2b2725'; g.lineWidth=r*.016; g.stroke(); g.fillStyle=sel?emoColor():'#2b2725'; g.beginPath(); g.arc(0,0,r*.06,0,7); g.fill(); g.strokeStyle='rgba(255,236,205,.5)'; g.lineWidth=r*.006; g.stroke();
  g.restore();
  /* 글자는 바퀴가 돌아도 바로 읽히게 */
  g.textAlign='center'; g.textBaseline='middle';
  function lab(tx,ang,rad,px,col,wt,a){ var x=Math.cos(ang)*rad*r,y=Math.sin(ang)*rad*r; g.globalAlpha=on*(a==null?1:a); g.font=wt+' '+px+'px '+F; g.fillStyle=col; g.fillText(tx,x,y); }
  for(i=0;i<8;i++){ var A=D.rot+i*seg-Math.PI/2,b3=BASE[i],me2=sel&&(sel.i===i||(sel.s===3&&(sel.i+1)%8===i)),k=sel&&!me2?.72:1; lab(b3.hi,A,.292,r*.056,'#fff8ea',700,k); lab(b3.n,A,.505,r*(b3.n.length>2?.07:.083),'#fffaf0',900,k); lab(b3.lo,A,.712,r*.056,mixc(b3.c,'#1a1210',.62),700,k);
    var M=A+seg/2,on3=sel&&sel.s===3&&sel.i===i; /* 테 위의 파생 감정 */
    var tw,px=r*.058; g.font='700 '+px+'px '+F; tw=g.measureText(MIX[i]).width; var mx=Math.cos(M)*r*.897,my=Math.sin(M)*r*.897; g.globalAlpha=on; g.fillStyle=on3?'#fff3cf':'rgba(34,20,10,.72)'; roundRectPath(g,mx-tw/2-px*.5,my-px*.8,tw+px,px*1.6,px*.8); g.fill(); g.fillStyle=on3?'#3a2415':'#fbe9c8'; g.fillText(MIX[i],mx,my+px*.03); }
  g.restore();
}
window.drawEmotionWheel=wheel;

/* ---------- 움직이는 종이 (WebGL) ---------- */
var FS=['precision highp float;varying vec2 v;uniform sampler2D p;uniform vec2 a;uniform float t,m,k,dim;uniform vec3 c,c2;',
'float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}',
'float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
'float fb(vec2 q){float s=0.,w=.5;for(int i=0;i<4;i++){s+=w*n(q);q=q*2.03+vec2(17.3,9.1);w*=.5;}return s;}',
'float is(float x){return 1.-step(.5,abs(m-x));}',
'void main(){vec2 u=v,q=(v-.5)*a,d=vec2(0.);float r=length(q);vec2 e=q/max(r,.001);',
' vec2 f=vec2(fb(q*2.4+t*.05),fb(q*2.4+vec2(5.2,1.3)-t*.045))-.5;d+=f*.012;',
' d+=k*is(1.)*(-e*(.022*sin(t*1.1-r*5.))+vec2(f.x*.03,-.018*sin(t*.9+q.x*4.)));',
' d+=k*is(2.)*(e*.016*sin(t*.55));',
' d+=k*is(3.)*(vec2(n(vec2(t*13.,q.y*40.))-.5,n(vec2(q.x*40.,t*12.))-.5)*.012+e*.02*(.6+.4*sin(t*2.3)));',
' d+=k*is(4.)*(e*.035*sin(r*22.-t*3.2)*exp(-r*2.2));',
' float dr=pow(n(vec2(q.x*16.,3.)),2.2);d+=k*is(5.)*vec2(f.x*.012,-(dr*.17)*(.62+.38*sin(t*.35+q.x*3.))*smoothstep(1.,.15,v.y));',
' float sw=.32*sin(t*.4)*exp(-r*2.);d+=k*is(6.)*(vec2(-q.y,q.x)*sw+f*.03);',
' float jt=n(vec2(floor(q.y*26.),floor(t*9.)))-.5;d+=k*is(7.)*(vec2(jt*.034,0.)+e*.012*sin(t*9.+r*30.));',
' d+=k*is(8.)*vec2(.016*sin(q.y*7.+t*1.3),.012*sin(q.x*6.-t*1.6));',
' vec4 s=texture2D(p,clamp(u+d/a,0.,1.));vec3 pa=vec3(.972,.948,.905);pa-=.035*(n(q*260.)-.5)+.03*(fb(q*7.)-.5);',
' vec2 w=q*1.35+f*1.3;float z=fb(w+vec2(t*.03,-t*.022)),z2=fb(w*1.4+vec2(8.-t*.026,3.));float ed=smoothstep(.40,.54,z)-.5*smoothstep(.54,.70,z);',
' pa=mix(pa,pa*mix(vec3(1.),c,.72),k*.62*ed);pa=mix(pa,pa*mix(vec3(1.),c2,.72),k*.42*smoothstep(.48,.66,z2));',
' vec3 ink=s.a>0.004?s.rgb/s.a:vec3(1.);vec3 o=mix(pa,pa*mix(vec3(1.),ink,.92)*.45+ink*.55,s.a);',
' o*=1.-.16*smoothstep(.35,.95,r);o=mix(o,vec3(.075,.07,.095),dim);gl_FragColor=vec4(o,1.);}'].join('\n');
function glUp(){
  if(D.gl||D.noGL) return D.gl; try{ var c=document.createElement('canvas'),g=c.getContext('webgl',{preserveDrawingBuffer:true,antialias:false,alpha:false}); if(!g) throw 0;
    var P=g.createProgram(); [[g.VERTEX_SHADER,'attribute vec2 q;varying vec2 v;void main(){v=vec2(q.x*.5+.5,.5-q.y*.5);gl_Position=vec4(q,0.,1.);}'],[g.FRAGMENT_SHADER,FS]].forEach(function(o){ var s=g.createShader(o[0]); g.shaderSource(s,o[1]); g.compileShader(s); if(!g.getShaderParameter(s,g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s)); g.attachShader(P,s); }); g.linkProgram(P); g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer()); g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW); var l=g.getAttribLocation(P,'q'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
    g.bindTexture(g.TEXTURE_2D,g.createTexture()); [[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]].forEach(function(o){ g.texParameteri(g.TEXTURE_2D,o[0],o[1]); }); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    var U={}; ['a','t','m','k','c','c2','dim'].forEach(function(n){ U[n]=g.getUniformLocation(P,n); }); D.gl={c:c,g:g,U:U}; D.dirty=true;
  }catch(e){ D.noGL=true; try{ console.info('[그림일기]',e.message||e); }catch(x){} } return D.gl;
}
function glDown(){ if(!D.gl) return; var x=D.gl.g.getExtension('WEBGL_lose_context'); if(x) x.loseContext(); D.gl=null; }
function paper(w,h,t,dim){
  var G=glUp(); if(G&&G.g.isContextLost()){ D.gl=null; G=null; }
  if(!G){ var c=D.flat||(D.flat=document.createElement('canvas')); c.width=w; c.height=h; var q=c.getContext('2d'); q.fillStyle='#f8f2e6'; q.fillRect(0,0,w,h); if(DIARY.emotion){ q.fillStyle=rgba(emoColor(),.16); q.fillRect(0,0,w,h); } q.drawImage(D.layer,0,0,w,h); q.fillStyle='rgba(19,18,24,'+dim+')'; q.fillRect(0,0,w,h); return c; }
  var g=G.g,U=G.U,s=Math.min(1,1000/Math.max(w,h)),W=Math.round(w*s),H2=Math.round(h*s); if(G.c.width!==W||G.c.height!==H2){ G.c.width=W; G.c.height=H2; g.viewport(0,0,W,H2); }
  if(D.dirty){ g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,D.layer); D.dirty=false; }
  var f=D.sel&&DIARY.emotion?D.sel:null,a=rgb(f?BASE[f.i].c:'#c9b48f'),b=rgb(f&&f.s===3?BASE[(f.i+1)%8].c:f?mixc(BASE[f.i].c,'#f6ead2',.4):'#c9b48f'),k=f?(f.s===2?1.35:f.s===0?.6:1)*D.glow*(calm?.25:1):0;
  g.uniform2f(U.a,W/Math.max(W,H2)*1.2,H2/Math.max(W,H2)*1.2); g.uniform1f(U.t,(calm?0:t)%900); g.uniform1f(U.m,f?f.i+1:0); g.uniform1f(U.k,k); g.uniform3f(U.c,a[0]/255,a[1]/255,a[2]/255); g.uniform3f(U.c2,b[0]/255,b[1]/255,b[2]/255); g.uniform1f(U.dim,dim); g.drawArrays(g.TRIANGLES,0,3); return G.c;
}
function ease(x){ x=Math.max(0,Math.min(1,x)); return 1-Math.pow(1-x,3); }
/* 글자가 한 자씩 떠오른다 */
function rise(g,s,x,y,px,wt,col,t,al,gap){ g.font=wt+' '+px+'px "Noto Serif KR",serif'; g.textBaseline='alphabetic'; var L=Array.from(s),w=L.map(function(c){ return g.measureText(c).width+(gap||0)*px; }),W=w.reduce(function(a,b){ return a+b; },0),X=x-(al==='center'?W/2:al==='right'?W:0),a0=g.globalAlpha; g.textAlign='left'; g.fillStyle=col; L.forEach(function(c,i){ var e=calm?1:ease((t-i*.055)/.8); g.globalAlpha=a0*e; g.fillText(c,X,y+(1-e)*px*.5); X+=w[i]; }); g.globalAlpha=a0; return W; }
function wrapT(g,s,W){ var o=[],c=''; String(s).split(' ').forEach(function(x){ var k=c?c+' '+x:x; if(g.measureText(k).width>W&&c){ o.push(c); c=x; } else c=k; while(g.measureText(c).width>W){ var i=c.length; while(i>1&&g.measureText(c.slice(0,i)).width>W) i--; o.push(c.slice(0,i)); c=c.slice(i); } }); if(c) o.push(c); return o; }
function scene(g,L,t,d,a){
  /* 나와 타인이 한 공간에 서고, 사건이 둘 사이의 줄을 울린다 */
  var pl=DIARY.place.trim(),me=DIARY.me.trim(),ot=DIARY.who.trim(),ev=DIARY.event.trim(),u=Math.min(L.pw,L.ph),y=L.py+L.ph*.60,x1=L.px+L.pw*.27,x2=L.px+L.pw*.73,ink='#262230',i; D.pluck=Math.max(0,(D.pluck||0)-.02); g.save(); g.globalAlpha=a;
  g.fillStyle='rgba(248,242,230,.72)'; g.fillRect(L.px,L.py,L.pw,L.ph);
  g.save(); g.globalAlpha=a*(pl?.94:.34); g.fillStyle=ink; g.textAlign='center'; var ps=u*.115; g.font='900 '+ps+'px "Noto Serif KR",serif'; while(g.measureText(pl||'공간').width>L.pw*.86&&ps>u*.045){ ps*=.93; g.font='900 '+ps+'px "Noto Serif KR",serif'; } g.fillText(pl||'공간',L.px+L.pw/2,L.py+L.ph*.25+Math.sin(t*.6)*u*.004); g.restore();
  g.strokeStyle='rgba(38,34,48,.28)'; g.lineWidth=d; g.beginPath(); for(i=0;i<=60;i++) g.lineTo(L.px+L.pw*(.06+.88*i/60),L.py+L.ph*.33+Math.sin(i*.35+t*.8)*u*.004); g.stroke();
  var col=emoColor(),am=u*(.012+.05*D.pluck)*(ev?1:.4); g.lineWidth=(ev?2:1)*d; g.strokeStyle=ev?ink:'rgba(38,34,48,.35)'; g.setLineDash(ev?[]:[4*d,6*d]); g.beginPath(); for(i=0;i<=50;i++){ var k=i/50; g.lineTo(x1+(x2-x1)*k,y+Math.sin(k*Math.PI)*(Math.sin(t*7+k*9)*am+u*.03)); } g.stroke(); g.setLineDash([]);
  [[x1,me,'나'],[x2,ot,'타인']].forEach(function(o,j){ var br=1+Math.sin(t*1.2+j*2)*.05,r=u*.055*br; g.beginPath(); g.arc(o[0],y,r,0,7); if(o[1]){ g.fillStyle=j?'#f8f2e6':ink; g.fill(); } g.lineWidth=1.8*d; g.strokeStyle=ink; g.stroke(); g.fillStyle=ink; g.textAlign='center'; g.font='700 '+u*.034+'px "Noto Serif KR",serif'; g.fillText(o[2],o[0],y-u*.085); g.font='500 '+u*.04+'px "Noto Serif KR",serif'; g.globalAlpha=a*(o[1]?1:.4); wrapT(g,o[1]||(j?'누구와':'그때의 나는'),L.pw*.36).slice(0,2).forEach(function(s,n){ g.fillText(s,o[0],y+u*(.125+n*.052)); }); g.globalAlpha=a; });
  g.font='700 '+u*.047+'px "Noto Serif KR",serif'; g.textAlign='center'; g.fillStyle=ink; g.globalAlpha=a*(ev?1:.4); wrapT(g,ev||'무슨 일이 있었나요',L.pw*.8).slice(0,2).forEach(function(s,n){ g.fillText(s,L.px+L.pw/2,L.py+L.ph*.86+n*u*.062); }); g.restore();
}
function final(g,L,t,d){
  var u=Math.min(L.pw,L.ph),m=u*.06,T=D.text,ink='#221e2a',wide=L.pw>L.ph*1.15,w=(wide?L.pw*.52:L.pw)-m*2,x=L.px+m,emo=DIARY.emotion; g.save(); g.font='500 '+u*.04+'px "Noto Serif KR",serif'; var rows=wrapT(g,DIARY.line||'',w).slice(0,5),meta=[['공간',DIARY.place],['인물',[DIARY.me,DIARY.who].filter(Boolean).join(' · ')],['사건',DIARY.event]].filter(function(o){ return o[1]&&o[1].trim(); });
  var h=u*(emo?.15:0)+rows.length*u*.062+u*.12,y=L.py+L.ph-m-h; var gr=g.createLinearGradient(0,y-u*.2,0,y+u*.06); gr.addColorStop(0,'rgba(249,243,231,0)'); gr.addColorStop(1,'rgba(249,243,231,.90)'); g.globalAlpha=ease(T/.9); g.fillStyle=gr; g.fillRect(L.px,y-u*.2,L.pw,L.py+L.ph-y+u*.2);
  g.globalAlpha=1; if(emo){ var es=u*.125; g.font='900 '+es+'px "Noto Serif KR",serif'; while(g.measureText(emo).width>w&&es>u*.05){ es*=.94; g.font='900 '+es+'px "Noto Serif KR",serif'; } rise(g,emo,x,y+u*.105,es,900,mixc(emoColor(),'#17131c',.3),T-.3); }
  rows.forEach(function(s,i){ rise(g,s,x,y+u*(emo?.185:.05)+i*u*.062,u*.04,500,ink,T-.8-i*.28); });
  g.globalAlpha=ease((T-1.8)/1); g.fillStyle=ink; g.textAlign='left'; g.font='700 '+u*.026+'px "Noto Serif KR",serif'; g.fillText(SLOGAN,x,L.py+L.ph-m*.72); var n=new Date(DIARY.date||Date.now()); g.textAlign='right'; g.font='500 '+u*.026+'px "Noto Serif KR",serif'; g.fillText(n.getFullYear()+'. '+(n.getMonth()+1)+'. '+n.getDate()+'.',L.px+L.pw-m,L.py+L.ph-m*.72);
  if(wide&&meta.length){ meta.forEach(function(o,i){ var yy=y+u*.1+i*u*.085,xx=L.px+L.pw*.64; g.globalAlpha=ease((T-1.2-i*.2)/.8)*.95; g.textAlign='left'; g.font='700 '+u*.026+'px "Noto Serif KR",serif'; g.fillStyle=mixc(emoColor(),'#17131c',.35); g.fillText(o[0],xx,yy); g.font='500 '+u*.034+'px "Noto Serif KR",serif'; g.fillStyle=ink; g.fillText(wrapT(g,o[1],L.pw*.26)[0],xx+u*.075,yy); }); }
  g.restore();
}
function frame(dt,t){
  var c=$('diaryCanvas'); if(!c) return; if(!D.layer) fresh(); var sz=playSize(c),g=c.getContext('2d'),w=sz.w,h=sz.h,d=sz.dpr,L=dxLayout(w,h); bleed(dt);
  D.intro+=dt; D.text+=dt; D.glow+=((DIARY.emotion?1:0)-D.glow)*Math.min(1,dt*1.3); D.wt=Math.max(0,Math.min(1,(D.wt||0)+dt*(D.step===2?1.8:-3)));
  if(!D.down){ D.rot+=D.vr*dt; D.vr*=Math.exp(-dt*1.9); }
  g.setTransform(1,0,0,1,0,0); g.globalAlpha=1; g.globalCompositeOperation='source-over'; var bg=g.createRadialGradient(w*.4,h*.2,0,w*.5,h*.5,Math.max(w,h)*.8); bg.addColorStop(0,'#38343f'); bg.addColorStop(1,'#17161c'); g.fillStyle=bg; g.fillRect(0,0,w,h);
  var P=paper(L.pw,L.ph,t,.62*ease(D.wt)); D.last=P; g.save(); g.shadowColor='rgba(0,0,0,.55)'; g.shadowBlur=26*d; g.shadowOffsetY=10*d; g.fillStyle='#f8f2e6'; g.fillRect(L.px,L.py,L.pw,L.ph); g.restore(); g.drawImage(P,L.px,L.py,L.pw,L.ph);
  if(D.step===1) scene(g,L,t,d,ease(D.text/.7)); if(D.step===3) final(g,L,t,d); if(D.wt>0) wheel(g,w,h,t,ease(D.wt));
  if(D.step===0&&!DIARY.strokes.length){ var q=D.intro<6?1:0; D.ia=(D.ia==null?1:D.ia)+(q-(D.ia==null?1:D.ia))*Math.min(1,dt*2); if(D.ia>.01){ g.save(); g.globalAlpha=D.ia; var fs=Math.min(L.pw*.082,L.ph*.12); rise(g,SLOGAN,L.px+L.pw/2,L.py+L.ph*.5,fs,900,'#262230',D.intro-.35,'center',.02); var lw=L.pw*.32*ease((D.intro-1.4)/1.2); g.globalAlpha=D.ia*.6; g.fillStyle='#262230'; g.fillRect(L.px+L.pw/2-lw/2,L.py+L.ph*.5+fs*.55,lw,1.2*d); g.restore(); } }
}
drawDiary=function(){ if(D.intro>8) D.intro=0; pxRun('emotion',frame); };
/* 닫으면 그래픽 메모리를 돌려준다 */
var _cp=closePlay; closePlay=function(){ var r=_cp.apply(this,arguments); setTimeout(function(){ if(!pxVisible('emotion')) glDown(); },50); return r; };
/* 정원 벽에는 글 없이 그림만 (글은 거르기를 거쳐 따로 간다) */
window.DIARY2={image:function(){ var s=D.step; var P=paper(D.layer.width,D.layer.height,performance.now()/1000,0),o=document.createElement('canvas'),k=360/P.width; o.width=360; o.height=Math.min(560,Math.round(P.height*k)); o.getContext('2d').drawImage(P,0,0,o.width,o.height); var q=.8,u=o.toDataURL('image/jpeg',q); while(u.length>100000&&q>.3){ q-=.1; u=o.toDataURL('image/jpeg',q); } return u; },color:emoColor,ink:function(){ return DIARY.strokes.length?DIARY.color:''; },show:show,D:D};
})();

/* 로제타의 집 — 감정방 그림일기 (12-28 새로)
   감정은 서사 안에 담긴다: 공간과 인물(나·타인)과 사건이 서사를 만들고, 감정은 그 안에 담긴다.
   1. 색과 선: 이름을 붙이기 전에 먼저 손으로. 여섯 가지 도구와 누르는 힘으로 진하고 흐린 마음을 그린다
   2. 서사: 공간 · 인물(나, 타인) · 사건을 내 말로 적으면 그림 위에서 두 사람과 사건이 선으로 이어진다
   3. 마음속 감정 수레바퀴: 가운데 기본 감정 여섯에서 바깥으로 갈수록 파생 감정으로 잘게 나뉜다.
      낱말은 이 집에서 고른 우리말이라 BASE 만 고치면 언제든 바뀐다
   4. 한 장: 그림과 서사와 감정이 한 장에 모인다
   그림은 감정에 따라 움직인다(번지고, 흘러내리고, 떨린다). WebGL 이 안 되면 멈춘 그림으로 보인다.
   감정 이름과 이야기는 DIARY 에 그대로 담아 이해방·관념방·정원 벽이 이어 쓴다. */
(function(){
var BASE=[
 {n:'기쁨',c:'#d8a531',m:1,sub:[['평온',['편안함','고마움']],['설렘',['기대','두근거림']],['뿌듯함',['자랑스러움','후련함']]]},
 {n:'놀람',c:'#3b8b96',m:4,sub:[['신기함',['호기심','감탄']],['당황',['어리둥절함','얼떨떨함']],['벅참',['감동','경이로움']]]},
 {n:'두려움',c:'#3f7f5e',m:3,sub:[['불안',['걱정','초조함']],['위축',['부끄러움','주눅']],['막막함',['무력함','겁']]]},
 {n:'슬픔',c:'#41689a',m:5,sub:[['외로움',['그리움','허전함']],['서운함',['실망','소외감']],['후회',['미안함','자책']]]},
 {n:'혐오',c:'#7b5b93',m:6,sub:[['싫증',['지루함','질림']],['불편함',['거북함','꺼림칙함']],['미움',['경멸','거부감']]]},
 {n:'분노',c:'#b1432f',m:7,sub:[['짜증',['답답함','성가심']],['억울함',['분함','배신감']],['시기',['질투','원망']]]}];
var N=BASE.length;
var COLORS=['#1f2430','#8f2f2a','#c4553f','#d98a4a','#dcb54c','#8a9a4b','#3f7a63','#3f8590','#3d5f91','#6b5590','#c08a95','#8b7a68'];
var TOOLS=[['ink','먹'],['wash','수채'],['charcoal','목탄'],['pencil','색연필'],['smudge','문지르기'],['scratch','긁어내기']];
var STEPS=['색과 선','서사','그때 마음','한 장'];
var calm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var SLOGAN='감정은 서사 안에 담긴다';
var D={step:0,tool:'ink',force:.55,layer:null,lg:null,undo:[],wet:[],rot:0,vr:0,sel:null,glow:0,intro:0,text:0,down:null,gl:null,mv:0,mix:0};
['me','own'].forEach(function(k){ if(DIARY[k]==null) DIARY[k]=''; });
DIARY.color=COLORS[8]; DIARY.stamps=[]; DIARY.strokes=[];
window.EMO={BASE:BASE,find:find};

/* 감정 이름 → 수레바퀴 자리. s: 1 기본, 2 파생(가운데 고리), 3 더 나뉜 파생(바깥 고리) */
function find(n){
  if(!n) return null; for(var i=0;i<N;i++){ var b=BASE[i]; if(b.n===n) return {i:i,s:1}; for(var j=0;j<b.sub.length;j++){ if(b.sub[j][0]===n) return {i:i,s:2,j:j}; var k=b.sub[j][1].indexOf(n); if(k>=0) return {i:i,s:3,j:j,k:k}; } }
  return {'화남':{i:5,s:1},'신뢰':{i:0,s:1}}[n]||null;
}
function word(f){ var b=BASE[f.i]; return f.s===1?b.n:f.s===2?b.sub[f.j][0]:b.sub[f.j][1][f.k]; }
function ofc(f){ return f?(f.s===1?BASE[f.i].c:mixc(BASE[f.i].c,f.j===0?'#e9d9b6':f.j===2?'#3a2b3c':BASE[f.i].c,f.j===1?0:.18)):'#9a8468'; }
function emoColor(){ return ofc(D.sel); }
EMO.color=function(n){ return ofc(find(n)); };
function rgb(h){ var n=parseInt(h.slice(1),16); return [n>>16,n>>8&255,n&255]; }
function mixc(a,b,t){ a=rgb(a); b=rgb(b); return '#'+a.map(function(v,i){ return ('0'+Math.round(v+(b[i]-v)*t).toString(16)).slice(-2); }).join(''); }
function rgba(h,a){ var c=rgb(h); return 'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')'; }
function batchim(w){ var c=w.charCodeAt(w.length-1); return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28!==0; }
function $(i){ return document.getElementById(i); }
function hint(t){ var e=$('diaryHint'); if(e) e.textContent=t; }
function tone(f,d,v){ try{ pxTone(f,d,v||.03,'sine'); }catch(e){} }
/* 도구마다 다른 질감 소리: 먹은 부드럽게, 목탄·색연필은 사각, 긁어내기는 서걱 */
var TS={ink:[420,.5],wash:[760,.35],charcoal:[2100,1],pencil:[3100,.8],smudge:[620,.45],scratch:[4300,1]};
var TH={ink:'먹이 종이에 스며들어요',wash:'물이 번지며 색이 퍼져요',charcoal:'목탄이 거칠게 갈려요',pencil:'색연필이 사각사각 그어져요',smudge:'손끝으로 문질러 번져요',scratch:'긁어내면 아래 종이가 드러나요'};
function toolSound(f,sp){ var now=performance.now(); if(now-(D.ts||0)<95||calm) return; D.ts=now; try{ var a=pxAudio(); if(!a||!PX.nb) return; var t=TS[D.tool]||TS.ink,src=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain(); src.buffer=PX.nb; src.loop=true; fl.type='bandpass'; fl.frequency.value=t[0]*(0.9+Math.random()*.25); fl.Q.value=D.tool==='wash'||D.tool==='ink'?1.2:2.6; var v=Math.min(.09,(.012+f*.05)*t[1]*(0.5+sp)); g.gain.setValueAtTime(0,a.currentTime); g.gain.linearRampToValueAtTime(v,a.currentTime+.025); g.gain.linearRampToValueAtTime(0,a.currentTime+.13); src.connect(fl); fl.connect(g); g.connect(a.destination); src.start(a.currentTime,Math.random()*.7); src.stop(a.currentTime+.16); }catch(e){} }
function pencilTick(){ if(calm) return; try{ var a=pxAudio(); if(!a||!PX.nb) return; var src=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain(); src.buffer=PX.nb; fl.type='bandpass'; fl.frequency.value=2600+Math.random()*700; fl.Q.value=3; g.gain.setValueAtTime(.028,a.currentTime); g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+.05); src.connect(fl); fl.connect(g); g.connect(a.destination); src.start(a.currentTime,Math.random()*.8); src.stop(a.currentTime+.07); }catch(e){} }

/* ---------- 화면 ---------- */
var st=document.createElement('style'); st.textContent=
'.play-panel[data-play="emotion"]{background:radial-gradient(900px 600px at 30% 0%,#33303d,#17161c 75%)}'+'#diaryCanvas{touch-action:none!important;overscroll-behavior:none}'+
'.play-panel[data-play="emotion"] .play-head p{font-family:var(--serif);font-size:15px;letter-spacing:.02em;color:#f3e6cf}'+
'.dy{font-size:14.5px}.dy-steps{display:grid;grid-template-columns:repeat(4,1fr);gap:0;border-bottom:1px solid #ffffff2e}.play-controls .dy-steps button{border:0;border-radius:0;background:none;color:#ffffffa6;padding:8px 2px 10px;min-height:44px;font-size:13.5px;font-weight:700;border-bottom:2px solid transparent;margin-bottom:-1px}.play-controls .dy-steps button.on{background:none;color:#fff;border-bottom-color:#f3e6cf}'+
'.dy-pane{display:flex;flex-direction:column;gap:14px;padding-top:4px}.dy-pane[hidden]{display:none}'+
'.dy-tools{display:grid;grid-template-columns:repeat(6,1fr);gap:7px;padding:10px;border-radius:12px;background:linear-gradient(165deg,#4a3421,#2e2013 60%,#241809);box-shadow:inset 0 1px 0 #e9c87a44,inset 0 0 24px #0009,0 8px 18px #0007;border:1px solid #8a6a3455}.play-controls .dy-tools button{border-radius:9px;border:1px solid #b98d3e66;background:radial-gradient(120% 130% at 50% 0%,#f4e8c422,transparent 60%),linear-gradient(170deg,#3a2c1c,#241a10);color:#f0dfae;padding:8px 2px 7px;font:700 12.5px var(--serif);letter-spacing:.08em;min-height:64px;line-height:1.3;box-shadow:inset 0 1px 0 #ffffff22,0 4px 9px #0008;transition:transform .3s,box-shadow .3s}.play-controls .dy-tools button.on{background:radial-gradient(120% 130% at 50% 0%,#fff3d0,#e8d5a8 70%);color:#4a2e16;border-color:#d9b96a;transform:translateY(-3px);box-shadow:0 0 0 1px #d9b96a,0 8px 16px #0009,0 0 18px #e9c87a55}.dy-tools svg{display:block;width:38px;height:26px;margin:0 auto 5px;overflow:visible;filter:drop-shadow(0 3px 3px #0009)}'+
'.dy-force{display:flex;align-items:center;gap:10px;color:#f6efe2;font-size:13.5px}.dy-force input{flex:1;accent-color:#f6efe2;height:34px;min-width:0}'+
'.dy-pal{position:relative;width:min(430px,100%);margin:2px auto 0;aspect-ratio:430/190}.dy-pal>svg{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 10px 18px #0008)}.play-controls .dy-pal button{position:absolute;width:11.5%;aspect-ratio:1.15;border-radius:58% 42% 55% 45%/52% 58% 42% 48%;padding:0;min-height:0;border:0;transform:translate(-50%,-50%) rotate(var(--r,0deg));box-shadow:inset -3px -5px 8px #0005,inset 3px 4px 6px #ffffff55,0 2px 5px #0007;transition:transform .35s}.play-controls .dy-pal button::after{content:"";position:absolute;left:22%;top:16%;width:34%;height:24%;border-radius:50%;background:#ffffff70;filter:blur(1px)}.play-controls .dy-pal button.on{transform:translate(-50%,-50%) rotate(var(--r,0deg)) scale(1.22);outline:2px solid #f6efe2;outline-offset:2px;z-index:2}'+
'@media (max-width:480px){.dy-tools{grid-template-columns:repeat(3,1fr)}.play-controls .dy-tools button{min-height:60px}}'+
'@media (min-width:900px){.dy-tools{grid-template-columns:repeat(3,1fr)}}'+
'.dy-f{display:grid;grid-template-columns:78px 1fr;align-items:baseline;gap:4px 12px}.dy-f b{font-family:var(--serif);font-size:16px;color:#f6efe2}.dy-f b small{display:block;font:500 12.5px var(--sans);color:#ffffffa6}.dy-f input{width:100%;box-sizing:border-box;border:0;border-bottom:1px solid #ffffff66;background:transparent;color:#fff;font:500 16px var(--serif);padding:9px 2px;min-height:44px;border-radius:0}.dy-f input::placeholder,.dy textarea::placeholder{color:#ffffff80}.dy-f input:focus,.dy textarea:focus{outline:0;border-color:#f3c98a;box-shadow:0 1px 0 #f3c98a}'+
'.dy-emo{font-family:var(--serif);font-weight:900;font-size:30px;line-height:1.25;color:#fff}.dy-sub{color:#ffffffc4;font-size:14px;line-height:1.6;margin:0;word-break:keep-all}.dy-near{display:flex;flex-wrap:wrap;gap:7px}.play-controls .dy-near button{border-radius:8px;border:1px solid #ffffff3d;background:#ffffff0f;color:#f6efe2;font-weight:600}.play-controls .dy-near button.on{background:#f6efe2;color:#1f1d26}'+
'.dy textarea{width:100%;box-sizing:border-box;border:1px solid #ffffff4d;border-radius:10px;background:#ffffff0d;color:#fff;font:500 16px/1.7 var(--serif);padding:12px 14px;resize:vertical}'+
'.dy-go{display:flex;gap:8px;flex-wrap:wrap}.play-controls .dy-go button{border-radius:10px}.play-controls .dy-go .play-finish{border-radius:10px}.dy-go [data-dy-next]{margin-left:auto}.play-controls button.dy-main{background:#f6efe2;color:#1f1d26;border-color:#f6efe2}'+
'.dy-src{font-size:12px;color:#ffffff8c;margin:0;line-height:1.55}'+
'@media (max-width:899px){.play-panel[data-play="emotion"][data-step="2"] .play-controls{max-height:40%}.play-panel[data-play="emotion"][data-step="3"] .play-controls{max-height:44%}}';
document.head.appendChild(st);
var SW={
ink:'<defs><linearGradient id="dyBr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a5a34"/><stop offset="1" stop-color="#4a2e16"/></linearGradient></defs><path d="M30 2 16 14l3 3L33 5z" fill="url(#dyBr)"/><path d="M16 14l3 3-4 4c-2 2-6 3-9 2 1-3 3-6 6-8z" fill="#2b2b33"/><path d="M12 17c-2 2-4 4-6 6 3-1 5-2 7-4z" fill="#17171e"/><ellipse cx="6" cy="23" rx="4" ry="1.6" fill="#2b2b33" opacity=".8"/>',
wash:'<defs><linearGradient id="dyWb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a87a48"/><stop offset="1" stop-color="#5d3f22"/></linearGradient></defs><path d="M31 1 18 12l3 3L34 4z" fill="url(#dyWb)"/><path d="M18 12l3 3-5 5c-3 2-7 3-10 1 2-3 5-6 8-8z" fill="#3d5f91"/><path d="M14 15c-3 2-5 4-8 6 4 0 7-1 9-3z" fill="#7fa8c9"/><path d="M8 20c2 3 2 5 0 6-2-1-2-3 0-6z" fill="#7fa8c9" opacity=".85"/>',
charcoal:'<path d="M4 20 26 6l4 5L9 24z" fill="#33302e"/><path d="M4 20l5 4-4 1z" fill="#17161c"/><path d="M10 17l14-8M13 20l13-8" stroke="#57534e" stroke-width="1.6"/><path d="M2 25h14" stroke="#33302e" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="1 3"/>',
pencil:'<path d="M28 2l4 4L14 24l-6 2 2-6z" fill="#b1432f"/><path d="M28 2l4 4-3 3-4-4z" fill="#e8c9a0"/><path d="M14 24l-6 2 2-6z" fill="#e8c9a0"/><path d="M10 22l-2 4 4-2z" fill="#8f2f2a"/><path d="M25 5l4 4M12 20l4 4" stroke="#00000033" stroke-width="1.4"/>',
smudge:'<path d="M14 24c-4 0-7-3-7-7V8c0-2 3-3 4-1l1 4V5c0-2 3-2 4 0v5V6c0-2 3-2 3 0v6l3-3c2-1 4 1 3 3l-4 8c-1 3-4 4-7 4z" fill="#e0b48f"/><path d="M4 24c6-3 14-3 22 0" stroke="#c08a95" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>',
scratch:'<path d="M6 24 24 6l3 3L10 26z" fill="#c9ccd4"/><path d="M24 6l6-4-2 7z" fill="#e8ecf2"/><path d="M2 22l8-2M4 26l9-2" stroke="#f6efe2" stroke-width="1.8" stroke-linecap="round"/>'};
window.diaryPanelHtml=function(){
  function field(id,t,s,ph,n){ return '<label class="dy-f"><b>'+t+'<small>'+s+'</small></b><input id="'+id+'" type="text" autocomplete="off" maxlength="'+n+'" placeholder="'+ph+'"></label>'; }
  function go(prev,next){ return '<div class="dy-go">'+(prev?'<button type="button" data-dy-next="-1" style="margin-left:0">이전</button>':'')+(next?'<button type="button" class="dy-main" data-dy-next="1">'+next+'</button>':'')+'</div>'; }
  return '<div class="play-panel" data-play="emotion" data-step="0" hidden role="dialog" aria-label="감정 그림일기">'+
   '<div class="play-head"><div><h4>감정 그림일기</h4><p>'+SLOGAN+'</p></div><button type="button" data-close-play>닫기</button></div>'+
   '<div class="play-stage"><canvas id="diaryCanvas" aria-label="그림일기 종이. 손가락이나 펜으로 그리고, 마음속 감정 수레바퀴를 돌려 고릅니다"></canvas><div class="diary-view" id="diaryView" hidden role="dialog" aria-label="지난 일기 보기"></div></div>'+
   '<div class="play-controls dy">'+
    '<div class="dy-steps" role="tablist">'+STEPS.map(function(t,i){ return '<button type="button" role="tab" data-dy-step="'+i+'">'+t+'</button>'; }).join('')+'</div>'+
    '<span class="play-hint" id="diaryHint" aria-live="polite"></span>'+
    '<div class="dy-pane" data-dy-pane="0"><div class="dy-tools" role="group" aria-label="그리기 도구">'+TOOLS.map(function(t){ return '<button type="button" data-dy-tool="'+t[0]+'"><svg viewBox="0 0 36 27" aria-hidden="true">'+SW[t[0]]+'</svg>'+t[1]+'</button>'; }).join('')+'</div>'+
     '<label class="dy-force"><span>살며시</span><input type="range" id="dyForce" min="5" max="100" aria-label="누르는 힘"><span>꾹꾹</span></label>'+
     '<div class="dy-pal" role="group" aria-label="팔레트에서 색 고르기"><svg viewBox="0 0 430 190" aria-hidden="true"><defs><radialGradient id="dyWood" cx="38%" cy="30%"><stop offset="0" stop-color="#c79a63"/><stop offset=".55" stop-color="#a87a48"/><stop offset="1" stop-color="#7d5630"/></radialGradient></defs><path d="M52 96C40 40 120 8 205 10c92 2 176 34 178 84 2 44-52 66-104 62-38-3-52-22-86-20-30 2-44 20-78 18C74 152 60 128 52 96z" fill="url(#dyWood)"/><path d="M70 88c30-44 96-62 150-58M84 132c44 12 84-16 128-12" stroke="#8a6238" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/><ellipse cx="118" cy="118" rx="25" ry="17" fill="#17161c" opacity=".88"/><ellipse cx="118" cy="118" rx="25" ry="17" fill="none" stroke="#e8cf9f" stroke-width="3" opacity=".5"/></svg>'+COLORS.map(function(c,i){ var P=[[13,30],[27,19],[42,15],[57,16],[72,21],[85,32],[90,52],[82,72],[68,82],[52,80],[37,72],[24,52]][i]; return '<button type="button" data-dy-color="'+c+'" style="background:'+c+';left:'+P[0]+'%;top:'+P[1]+'%;--r:'+((i*37)%50-25)+'deg" aria-label="'+(i+1)+'번째 색"></button>'; }).join('')+'</div>'+
     '<div class="dy-go"><button type="button" id="diaryUndo">한 획 되돌리기</button><button type="button" id="diaryClear">새 종이</button><button type="button" class="dy-main" data-dy-next="1">서사 담기</button></div></div>'+
    '<div class="dy-pane" data-dy-pane="1" hidden>'+field('dyPlace','공간','어디에서','비 오는 버스 정류장',24)+field('dyMe','인물 · 나','그때의 나는','서두르던 나',24)+field('dyWho','인물 · 타인','누구와','오래된 친구',24)+field('dyEvent','사건','무슨 일이','인사를 못 하고 헤어졌다',44)+go(1,'그때 마음으로')+'</div>'+
    '<div class="dy-pane" data-dy-pane="2" hidden><div><div class="dy-emo" id="dyEmo"></div><p class="dy-sub" id="dyEmoSub"></p></div><div class="dy-near" id="dyNear"></div><label class="dy-f"><b>내 말로</b><input id="dyOwn" type="text" autocomplete="off" maxlength="12" placeholder="마음속 감정 수레바퀴에 없는 마음이라면"></label>'+go(1,'한 장으로 모으기')+'<p class="dy-src">눌러서 고르고, 끌어서 돌릴 수 있어요.</p></div>'+
    '<div class="dy-pane" data-dy-pane="3" hidden><textarea id="diaryLine" rows="4" maxlength="120" aria-label="오늘의 서사" placeholder="오늘의 서사를 적어 보세요"></textarea><div class="dy-go"><button type="button" data-dy-next="-1" style="margin-left:0">이전</button><button type="button" class="play-finish" id="diaryFinish">일기장에 남기기</button></div><div class="play-row diary-book" id="diaryBook"></div></div>'+
   '</div></div>';
};
var HINT=['아직 이름 붙이지 않아도 괜찮아요. 손이 먼저 가는 색으로 시작해 보세요','공간과 인물과 사건이 서사를 만들어요','그때 마음이 어땠나요? 마음속 감정 수레바퀴를 돌려 보세요','그림과 서사와 마음이 한 장에 모였어요'];
function show(n){
  n=Math.max(0,Math.min(3,n)); D.step=n; D.text=0; D.skStep=0; D.wt=0; var p=document.querySelector('.play-panel[data-play="emotion"]'); if(!p) return; p.dataset.step=n;
  p.querySelectorAll('[data-dy-step]').forEach(function(b){ var on=+b.dataset.dyStep===n; b.classList.toggle('on',on); b.setAttribute('aria-selected',on); });
  p.querySelectorAll('[data-dy-pane]').forEach(function(b){ b.hidden=+b.dataset.dyPane!==n; }); hint(HINT[n]); p.querySelector('.play-controls').scrollTop=0;
  if(n===3) compose(); tone([392,440,494,587][n],.5,.02); $('diaryCanvas').style.cursor=n===0?'crosshair':n===2?'grab':'default';
}
function compose(force){
  if(DIARY.line&&!DIARY.auto&&!force) return; var p=DIARY.place.trim(),me=DIARY.me.trim(),w=DIARY.who.trim(),e=DIARY.event.trim().replace(/[.。]+$/,''),m=DIARY.emotion,t='';
  if(p) t+=p+(/에서$|에$/.test(p)?', ':'에서, '); if(me) t+=me+(/나$|내가$|나는$/.test(me)?'':(batchim(me)?'은':'는'))+(w?'':'')+(w?', ':' '); if(w) t+=w+(batchim(w)?'과 ':'와 ')+(e?'':'함께 있었다'); if(e) t+=e; t=t.trim().replace(/[, ]+$/,''); if(t) t+='.';
  if(m) t+=(t?' ':'')+'그 안에 '+m+(batchim(m)?'이':'가')+' 담겨 있었다.'; DIARY.line=t.slice(0,120); DIARY.auto=true; var l=$('diaryLine'); if(l) l.value=DIARY.line;
}
function choose(n,quiet){ DIARY.emotion=n; D.sel=find(n)||D.sel; D.glow=0; if(!quiet){ compose(); emoUi(); tone([392,494,349,294,330,262][D.sel?D.sel.i:0],1.1,.05); if(navigator.vibrate) try{ navigator.vibrate(10); }catch(e){} } }
function emoUi(){
  var e=$('dyEmo'); if(!e) return; var f=D.sel,n=DIARY.emotion; e.textContent=n||'아직 고르지 않았어요'; e.style.color=n?mixc(emoColor(),'#ffffff',.45):'#ffffff8c'; e.style.fontSize=n?'':'19px';
  var s='',near=[]; if(f){ var b=BASE[f.i]; near=f.s===1?b.sub.map(function(q){ return q[0]; }):[b.n,b.sub[f.j][0]].concat(b.sub[f.j][1]);
    s=n===b.n?'기본 감정이에요. 조금 더 들여다보면 어떤 마음에 가까운가요?':n===b.sub[f.j||0][0]?b.n+'에서 나온 파생 감정이에요. 더 잘게 나누어 볼 수도 있어요.':b.n+'에서 나와 '+b.sub[f.j||0][0]+' 곁에 있는 마음이에요.'; }
  else s='가운데가 기본 감정이고, 바깥으로 갈수록 파생 감정으로 잘게 나뉘어요.';
  $('dyEmoSub').textContent=s; var x=$('dyNear'); x.innerHTML=''; near.forEach(function(w){ var b=document.createElement('button'); b.type='button'; b.textContent=w; if(w===n) b.className='on'; b.onclick=function(){ choose(w); }; x.appendChild(b); });
  $('dyOwn').value=n&&!find(n)?n:'';
}
window.bindDiary=function(){
  if(!$('diaryCanvas')) return; D.layer||fresh(); D.sel=find(DIARY.emotion); D.intro=0;
  document.querySelectorAll('[data-dy-step]').forEach(function(b){ b.onclick=function(){ show(+b.dataset.dyStep); }; });
  document.querySelectorAll('[data-dy-next]').forEach(function(b){ b.onclick=function(){ show(D.step+(+b.dataset.dyNext)); }; });
  function sync(){ syncOn('[data-dy-tool]','data-dy-tool',D.tool); syncOn('[data-dy-color]','data-dy-color',DIARY.color); }
  document.querySelectorAll('[data-dy-tool]').forEach(function(b){ b.onclick=function(){ D.tool=b.dataset.dyTool; sync(); hint(TH[D.tool]); toolSound(.6,.6); }; });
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

/* 꾸덕한 물감: 두껍게 얹힌 물감 덩어리에 붓결 하이라이트와 그림자를 얹는다 */
function paint(g,x,y,dx,dy,w,c,f){
  var ang=Math.atan2(dy,dx), n=2, i;
  var light=mixc(c,'#ffffff',.38), dark=mixc(c,'#1a120a',.34);
  for(i=0;i<n;i++){
    var t=i/(n-1||1)-.5, px=x-dx*t*.7+(Math.random()-.5)*w*.14, py=y-dy*t*.7+(Math.random()-.5)*w*.14;
    var rw=w*(.58+Math.random()*.18), rh=w*(.40+Math.random()*.12);
    g.save(); g.translate(px,py); g.rotate(ang+(Math.random()-.5)*.35);
    g.globalAlpha=.22+f*.2; g.fillStyle=dark;
    g.beginPath(); g.ellipse(rw*.07,rh*.22,rw,rh,0,0,7); g.fill();
    g.fillStyle=c; g.beginPath(); g.ellipse(0,0,rw,rh,0,0,7); g.fill();
    g.globalAlpha=.28+f*.3; g.fillStyle=light;
    g.beginPath(); g.ellipse(-rw*.18,-rh*.34,rw*.62,rh*.4,-.25,0,7); g.fill();
    g.globalAlpha=.35; g.strokeStyle=light; g.lineWidth=Math.max(1,w*.045); g.lineCap='round';
    for(var k=0;k<2;k++){ var oy=(k-.5)*rh*.5; g.beginPath(); g.moveTo(-rw*.7,oy); g.quadraticCurveTo(0,oy-rh*.22,rw*.72,oy+rh*.1); g.stroke(); }
    g.restore();
  }
}
function dab(x,y,dx,dy,len,f){
  var g=D.lg,u=Math.min(D.layer.width,D.layer.height)/100,c=DIARY.color,i,n,a,r; g.save(); var sp=Math.min(1,len/(u*9));
  if(D.tool==='ink'){ var w=u*(1.6+f*5.2)*(1-.35*sp); D.w=D.w==null?w:D.w+(w-D.w)*.35; g.globalCompositeOperation='source-over'; paint(g,x,y,dx,dy,D.w,c,f); }
  else if(D.tool==='wash'){ r=u*(3.4+f*7); g.globalCompositeOperation='source-over'; paint(g,x,y,dx,dy,r,mixc(c,'#ffffff',.12),Math.min(1,f+.15)); g.globalAlpha=.16+f*.2; g.fillStyle=mixc(c,'#ffffff',.55); g.beginPath(); g.ellipse(x-r*.2,y-r*.3,r*.5,r*.24,-.4,0,7); g.fill(); if(Math.random()<.25) wet(x+(Math.random()-.5)*r*1.2,y+(Math.random()-.5)*r*1.2,r*.14,c,.04+f*.07,2.6); }
  else if(D.tool==='charcoal'){ r=u*(2.2+f*5.5); n=Math.min(420,Math.round((50+f*190)*Math.max(.4,len/(u*1.6)))); g.fillStyle=c; var l=len||1,nx=-dy/l,ny=dx/l; for(i=0;i<n;i++){ var s=(Math.random()+Math.random()-1)*r,t2=Math.random(),px=x-dx*t2+nx*s,py=y-dy*t2+ny*s; if(Math.sin(px*1.9)+Math.sin(py*2.3+px*.7)>.35+f*.9&&Math.random()>f*.4) continue; g.globalAlpha=(.22+f*.6)*(.4+Math.random()*.6); var z=1+Math.random()*(1.8+f*2); g.fillRect(px,py,z,z); } }
  else if(D.tool==='pencil'){ g.strokeStyle=c; g.lineCap='round'; n=2+Math.round(f*3); for(i=0;i<n;i++){ var o=(i-(n-1)/2)*u*.34*(1+f); g.globalAlpha=(.16+f*.5)*(.6+Math.random()*.4); g.lineWidth=u*(.3+f*.5); g.setLineDash([u*(.5+Math.random()*2),u*Math.random()*(1-f)*.7]); g.beginPath(); g.moveTo(x-dx+o,y-dy+o*.5); g.lineTo(x+o+(Math.random()-.5)*u*.2,y+o*.5); g.stroke(); } }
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
  if(D.step===2){ var W=wheelBox(c.width,c.height),X=p.x*c.width,Y=p.y*c.height,a=Math.atan2(Y-W.y,X-W.x),d=a-D.down.a; if(d>Math.PI) d-=6.2832; if(d<-Math.PI) d+=6.2832; D.down.m=Math.max(D.down.m,Math.hypot(X-D.down.x,Y-D.down.y)); if(D.down.m>8*(W.d||1)){ D.rot+=d; D.vr=D.vr*.6+d*24; var tk=Math.floor(D.rot/(Math.PI/9)); if(tk!==D.tk){ D.tk=tk; tone(180,.05,.03); if(navigator.vibrate) try{ navigator.vibrate(4); }catch(x){} } } D.down.a=a; return; }
  if(D.step!==0) return; var q=toLayer(p,c),dx=q.x-D.down.x,dy=q.y-D.down.y,len=Math.hypot(dx,dy),u=Math.min(D.layer.width,D.layer.height)/100; if(len<u*.25) return; var n=Math.min(24,Math.max(1,Math.ceil(len/(u*1.6)))),f=press(e); toolSound(f,Math.min(1,len/(u*14))); if(navigator.vibrate&&(D.tool==='charcoal'||D.tool==='scratch')) try{ navigator.vibrate(3); }catch(x){} for(var i=1;i<=n;i++) dab(D.down.x+dx*i/n,D.down.y+dy*i/n,dx/n,dy/n,len/n,f); D.down.x=q.x; D.down.y=q.y; D.mv=1; };
dxUp=function(p){ var c=$('diaryCanvas'),d=D.down; D.down=null; if(D.step===2&&d&&d.m<=8*(devicePixelRatio||1)){ var h=hit(d.x,d.y,c.width,c.height); if(h){ D.sel=h; choose(word(h)); } } };

/* ---------- 마음속 감정 수레바퀴 ---------- */
var R0=.13,R1=.37,R2=.615,R3=.885;
function wheelBox(w,h){ var r=Math.min(w,h)*.475; return {x:w/2,y:h/2,r:r,d:Math.min(window.devicePixelRatio||1,2)}; }
function hit(x,y,w,h){ var W=wheelBox(w,h),q=Math.hypot(x-W.x,y-W.y)/W.r,S=6.2832/N,a=((Math.atan2(y-W.y,x-W.x)+Math.PI/2-D.rot+S/2)%6.2832+6.2832*2)%6.2832,i=Math.floor(a/S)%N,u=(a/S)%1,j=Math.min(2,Math.floor(u*3)); if(q<R0||q>R3) return null; return q<R1?{i:i,s:1}:q<R2?{i:i,s:2,j:j}:{i:i,s:3,j:j,k:(u*3)%1<.5?0:1}; }
var WT={};
function wood(g,r){ var k='w'+Math.round(r); if(WT.k===k) return WT.c; WT.k=k; var s=Math.ceil(r*2.1),c=WT.c=document.createElement('canvas'); c.width=c.height=s; var q=c.getContext('2d'),i,m=s/2; q.translate(m,m);
  var b=q.createRadialGradient(0,0,r*R3,0,0,r); b.addColorStop(0,'#3a2415'); b.addColorStop(.12,'#7a5332'); b.addColorStop(.5,'#946a42'); b.addColorStop(.88,'#6d4829'); b.addColorStop(1,'#2e1c10'); q.fillStyle=b; q.beginPath(); q.arc(0,0,r,0,7); q.arc(0,0,r*R3,6.2832,0,true); q.fill('evenodd');
  q.save(); q.beginPath(); q.arc(0,0,r*.985,0,7); q.arc(0,0,r*(R3+.012),6.2832,0,true); q.clip('evenodd'); for(i=0;i<46;i++){ var rr=r*(R3+Math.random()*(1-R3)),a=Math.random()*6.3; q.strokeStyle=i%3?'rgba(40,20,8,.22)':'rgba(255,220,170,.13)'; q.lineWidth=r*(.002+Math.random()*.006); q.beginPath(); q.arc(Math.random()*3,Math.random()*3,rr,a,a+.5+Math.random()*1.6); q.stroke(); }
  for(i=0;i<N;i++){ q.save(); q.rotate((i+.5)*6.2832/N); q.strokeStyle='rgba(28,14,6,.75)'; q.lineWidth=r*.008; q.beginPath(); q.moveTo(0,-r*R3); q.lineTo(0,-r); q.stroke(); [R3+.028,.965].forEach(function(z){ q.fillStyle='#2a2320'; q.beginPath(); q.arc(r*.028,-r*z,r*.0085,0,7); q.arc(-r*.028,-r*z,r*.0085,0,7); q.fill(); }); q.restore(); } q.restore();
  q.strokeStyle='#2b2725'; q.lineWidth=r*.022; q.beginPath(); q.arc(0,0,r*.992,0,7); q.stroke(); q.strokeStyle='rgba(255,240,220,.22)'; q.lineWidth=r*.004; q.beginPath(); q.arc(0,0,r*.985,0,7); q.stroke(); return c; }
function wheel(g,w,h,t,on){
  var W=wheelBox(w,h),r=W.r*(.9+.1*on),i,j,k,seg=6.2832/N,sel=D.sel,F='"Noto Serif KR",serif'; g.save(); g.globalAlpha=on; g.translate(W.x,W.y);
  g.save(); g.shadowColor='rgba(0,0,0,.6)'; g.shadowBlur=r*.12; g.shadowOffsetY=r*.05; g.fillStyle='#efe4cf'; g.beginPath(); g.arc(0,0,r*.97,0,7); g.fill(); g.restore();
  function sec(a0,a1,q0,q1,col,al){ g.beginPath(); g.arc(0,0,r*q1,a0-Math.PI/2,a1-Math.PI/2); g.arc(0,0,r*q0,a1-Math.PI/2,a0-Math.PI/2,true); g.closePath(); var gr=g.createRadialGradient(0,0,r*q0,0,0,r*q1); gr.addColorStop(0,mixc(col,'#1a1210',.10)); gr.addColorStop(.3,col); gr.addColorStop(1,mixc(col,'#fff6e2',.08)); g.globalAlpha=on*al; g.fillStyle=gr; g.fill(); }
  function txt(s,a,q,px,wt,col,al,rad){ g.save(); g.globalAlpha=on*al; var x=Math.sin(a)*q*r,y=-Math.cos(a)*q*r; g.translate(x,y); if(rad){ var z=a-Math.PI/2; if(Math.sin(a)<0) z+=Math.PI; g.rotate(z); } g.font=wt+' '+px+'px '+F; g.textAlign='center'; g.textBaseline='middle'; var tw=g.measureText(s).width,mx=(R3-R2)*r*.9; if(rad&&tw>mx) g.scale(mx/tw,mx/tw); g.fillStyle=col; g.fillText(s,0,0); g.restore(); }
  var pulse=.6+.4*Math.sin(t*2.4);
  for(i=0;i<N;i++){ var b=BASE[i],A=D.rot+i*seg,me=sel&&sel.i===i,al=sel&&!me?.6:1; sec(A-seg/2,A+seg/2,R0,R1,mixc(b.c,'#1a1210',.06),al);
    for(j=0;j<3;j++){ var s0=A-seg/2+j*seg/3; sec(s0,s0+seg/3,R1,R2,mixc(b.c,'#f8efdc',.22+.07*j),al); for(k=0;k<2;k++){ var o0=s0+k*seg/6; sec(o0,o0+seg/6,R2,R3,mixc(b.c,'#f8efdc',.56+.05*((j+k)%3)),al); } }
    /* 얇은 결: 고리와 칸을 가르는 줄 */
    g.globalAlpha=on*.5; g.strokeStyle='rgba(255,250,236,.55)'; g.lineWidth=Math.max(.8,r*.003); for(j=1;j<6;j++){ var q5=A-seg/2+j*seg/6,q0=j%2?R2:R1; g.beginPath(); g.moveTo(Math.sin(q5)*q0*r,-Math.cos(q5)*q0*r); g.lineTo(Math.sin(q5)*R3*r,-Math.cos(q5)*R3*r); g.stroke(); } }
  g.globalAlpha=on; if(sel&&DIARY.emotion&&find(DIARY.emotion)){ var S0=D.rot+sel.i*seg-seg/2,a0=S0,a1=S0+seg,qa=R0,qb=R1; if(sel.s>1){ a0=S0+sel.j*seg/3; a1=a0+seg/3; qa=R1; qb=R2; } if(sel.s===3){ a0+=sel.k*seg/6; a1=a0+seg/6; qa=R2; qb=R3; } sec(a0,a1,qa,qb,mixc(BASE[sel.i].c,'#ffffff',.08),1); g.strokeStyle='rgba(255,250,236,'+pulse+')'; g.lineWidth=r*.012; g.stroke(); }
  g.save(); g.rotate(D.rot); for(i=0;i<N;i++){ g.save(); g.rotate(i*seg+seg/2); var sw=r*.022,l=g.createLinearGradient(-sw,0,sw,0); l.addColorStop(0,'#3f2817'); l.addColorStop(.35,'#b08556'); l.addColorStop(1,'#4a2f1b'); g.shadowColor='rgba(20,10,4,.5)'; g.shadowBlur=r*.02; g.fillStyle=l; g.beginPath(); g.moveTo(-sw*.7,-r*R0*.8); g.lineTo(-sw*.42,-r*(R3+.01)); g.lineTo(sw*.42,-r*(R3+.01)); g.lineTo(sw*.7,-r*R0*.8); g.fill(); g.restore(); }
  var wd=wood(g,r); g.drawImage(wd,-wd.width/2,-wd.height/2); var hb=g.createRadialGradient(-r*.04,-r*.05,0,0,0,r*R0); hb.addColorStop(0,'#b98f60'); hb.addColorStop(.6,'#7d5533'); hb.addColorStop(1,'#392314'); g.shadowColor='rgba(0,0,0,.55)'; g.shadowBlur=r*.04; g.fillStyle=hb; g.beginPath(); g.arc(0,0,r*R0,0,7); g.fill(); g.shadowBlur=0; g.strokeStyle='#2b2725'; g.lineWidth=r*.016; g.stroke(); g.fillStyle=sel?emoColor():'#2b2725'; g.beginPath(); g.arc(0,0,r*.055,0,7); g.fill(); g.strokeStyle='rgba(255,236,205,.5)'; g.lineWidth=r*.006; g.stroke(); g.restore();
  for(i=0;i<N;i++){ var b2=BASE[i],A2=D.rot+i*seg,m2=sel&&sel.i!==i?.7:1; txt(b2.n,A2,.262,r*(b2.n.length>2?.072:.084),900,'#fffaf0',m2); b2.sub.forEach(function(q,j){ var a3=A2-seg/2+(j+.5)*seg/3; txt(q[0],a3,.495,r*.056,900,mixc(b2.c,'#1a1210',.74),m2,true); q[1].forEach(function(z,k){ txt(z,a3+(k-.5)*seg/6,.75,r*.051,700,mixc(b2.c,'#1a1210',.66),m2,true); }); }); }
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
' vec2 f=vec2(fb(q*2.4+t*.05),fb(q*2.4+vec2(5.2,1.3)-t*.045))-.5;d+=f*.004*(1.-k);',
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
  var f=D.sel&&DIARY.emotion?D.sel:null,a=rgb(f?BASE[f.i].c:'#c9b48f'),b=rgb(f?mixc(ofc(f),'#f6ead2',.4):'#c9b48f'),k=(D.down||D.step===0)?0:(f?(f.s===1?1.2:1)*D.glow*(calm?.25:1):0),md=f?(f.i===0&&f.j===0&&f.s>1?2:f.i===0&&f.j===1?8:BASE[f.i].m):0;
  g.uniform2f(U.a,W/Math.max(W,H2)*1.2,H2/Math.max(W,H2)*1.2); g.uniform1f(U.t,(calm?0:t)%900); g.uniform1f(U.m,md); g.uniform1f(U.k,k); g.uniform3f(U.c,a[0]/255,a[1]/255,a[2]/255); g.uniform3f(U.c2,b[0]/255,b[1]/255,b[2]/255); g.uniform1f(U.dim,dim); g.drawArrays(g.TRIANGLES,0,3); return G.c;
}
function ease(x){ x=Math.max(0,Math.min(1,x)); return 1-Math.pow(1-x,3); }
/* 글자가 한 자씩 떠오른다 */
function rise(g,s,x,y,px,wt,col,t,al,gap){ g.font=wt+' '+px+'px "Noto Serif KR",serif'; g.textBaseline='alphabetic'; var L=Array.from(s),w=L.map(function(c){ return g.measureText(c).width+(gap||0)*px; }),W=w.reduce(function(a,b){ return a+b; },0),X=x-(al==='center'?W/2:al==='right'?W:0),a0=g.globalAlpha; g.textAlign='left'; g.fillStyle=col; L.forEach(function(c,i){ var e=calm?1:ease((t-i*.055)/.8); g.globalAlpha=a0*e; g.fillText(c,X,y+(1-e)*px*.5); X+=w[i]; }); g.globalAlpha=a0; return W; }
function wrapT(g,s,W){ var o=[],c=''; String(s).split(' ').forEach(function(x){ var k=c?c+' '+x:x; if(g.measureText(k).width>W&&c){ o.push(c); c=x; } else c=k; while(g.measureText(c).width>W){ var i=c.length; while(i>1&&g.measureText(c.slice(0,i)).width>W) i--; o.push(c.slice(0,i)); c=c.slice(i); } }); if(c) o.push(c); return o; }
/* ---------- 서사 자동 스케치: 적은 공간·인물을 연필로 탁탁탁 그려 준다 ---------- */
function hashT(t){ var h=2166136261; for(var i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
function rng(seed){ var x=seed||12345; return function(){ x=Math.imul(x^ (x<<13),1103515245); x^=x>>>17; return ((x>>>0)%10000)/10000; }; }
/* 획 목록: 각 획은 [x,y] 점들의 배열 (0~1 종이 좌표) */
function sketchStrokes(){
  var pl=DIARY.place.trim(),me=DIARY.me.trim(),ot=DIARY.who.trim(),ev=DIARY.event.trim();
  var key=pl+'|'+me+'|'+ot+'|'+ev;
  if(D.skKey===key) return D.sk; D.skKey=key;
  var R=rng(hashT(key)), S=[];
  function line(x1,y1,x2,y2,wob){ var n=Math.max(2,Math.round(Math.hypot(x2-x1,y2-y1)*26)),pts=[]; for(var i=0;i<=n;i++){ var t=i/n; pts.push([x1+(x2-x1)*t+(R()-.5)*(wob||.004),y1+(y2-y1)*t+(R()-.5)*(wob||.004)]); } S.push(pts); }
  function arc(cx,cy,rx,ry,a0,a1){ var pts=[],n=26; for(var i=0;i<=n;i++){ var a=a0+(a1-a0)*i/n; pts.push([cx+Math.cos(a)*rx+(R()-.5)*.003,cy+Math.sin(a)*ry+(R()-.5)*.003]); } S.push(pts); }
  function wave(x1,x2,y,amp,fq){ var pts=[],n=40; for(var i=0;i<=n;i++){ var t=i/n; pts.push([x1+(x2-x1)*t,y+Math.sin(t*fq*6.28)*amp]); } S.push(pts); }
  var rain=/비|장마|소나기/.test(pl), snow=/눈|겨울/.test(pl);
  /* 땅 */
  line(.07,.80,.93,.80,.003); line(.10,.835,.90,.835,.006);
  if(/정류장|버스|역|기차|전철/.test(pl)){
    line(.16,.34,.84,.34); line(.16,.34,.22,.28); line(.22,.28,.78,.28); line(.78,.28,.84,.34); /* 지붕 */
    line(.22,.34,.22,.80); line(.78,.34,.78,.80); line(.50,.34,.50,.80); /* 기둥 */
    line(.28,.66,.72,.66); line(.28,.72,.72,.72); line(.32,.72,.32,.80); line(.68,.72,.68,.80); /* 벤치 */
    line(.86,.30,.86,.80); arc(.86,.24,.045,.045,0,6.29); /* 표지판 */
    if(/기차|전철|역/.test(pl)){ line(.07,.88,.93,.88); for(var i=0;i<9;i++) line(.12+i*.095,.865,.10+i*.095,.895); }
  } else if(/카페|찻집|식당|빵집|가게/.test(pl)){
    wave(.18,.82,.36,.035,5); line(.18,.36,.18,.80); line(.82,.36,.82,.80); line(.18,.80,.82,.80); /* 차양과 벽 */
    arc(.38,.55,.09,.11,0,6.29); line(.38,.44,.38,.66); /* 창 */
    line(.58,.68,.78,.68); line(.68,.68,.68,.80); arc(.68,.63,.05,.028,0,3.15); /* 탁자와 찻잔 */
    wave(.65,.66,.58,.006,2); wave(.70,.71,.58,.006,2); /* 김 */
  } else if(/학교|교실|유치원/.test(pl)){
    line(.20,.42,.80,.42); line(.20,.42,.20,.80); line(.80,.42,.80,.80); line(.14,.42,.50,.26); line(.50,.26,.86,.42);
    [.30,.46,.62].forEach(function(x){ line(x,.52,x+.09,.52); line(x+.09,.52,x+.09,.64); line(x+.09,.64,x,.64); line(x,.64,x,.52); });
    line(.46,.80,.46,.66); line(.54,.66,.54,.80);
  } else if(/바다|해변|강|호수|배/.test(pl)){
    arc(.80,.24,.06,.06,0,6.29); wave(.08,.92,.56,.012,7); wave(.08,.92,.64,.014,6); wave(.08,.92,.72,.012,8);
    line(.34,.52,.66,.52); line(.40,.52,.46,.60); line(.46,.60,.56,.60); line(.56,.60,.62,.52); line(.50,.52,.50,.36); line(.50,.36,.62,.50); line(.50,.36,.40,.50);
  } else if(/집|방|마당|정원/.test(pl)){
    line(.24,.46,.50,.28); line(.50,.28,.76,.46); line(.30,.46,.30,.80); line(.70,.46,.70,.80);
    line(.45,.80,.45,.62); line(.55,.62,.55,.80); arc(.62,.56,.055,.065,0,6.29);
    line(.78,.80,.78,.60); arc(.78,.50,.075,.10,0,6.29); /* 나무 */
  } else if(/길|골목|거리|다리/.test(pl)){
    line(.08,.86,.42,.52); line(.92,.86,.58,.52); line(.42,.52,.58,.52);
    line(.20,.80,.20,.44); arc(.20,.40,.035,.035,0,6.29); line(.80,.80,.80,.44); arc(.80,.40,.035,.035,0,6.29);
    line(.30,.86,.34,.66); line(.70,.86,.66,.66);
  } else if(/공원|숲|산|나무/.test(pl)){
    [[.24,.62],[.50,.54],[.76,.62]].forEach(function(o){ line(o[0],.80,o[0],o[1]+.08); arc(o[0],o[1]-.06,.11,.13,0,6.29); });
    wave(.08,.92,.86,.01,9);
  } else if(pl){
    arc(.78,.26,.055,.055,0,6.29); /* 해 */
    wave(.06,.94,.62,.05,1.6); wave(.06,.94,.72,.04,2.2); /* 언덕 */
    line(.18,.80,.18,.64); arc(.18,.56,.06,.085,0,6.29);
  }
  if(rain){ for(var i=0;i<26;i++){ var x=.08+R()*.84,y=.10+R()*.55; line(x,y,x-.018,y+.07,.002); } arc(.30,.845,.07,.012,0,3.15); arc(.68,.85,.09,.014,0,3.15); }
  if(snow){ for(var j=0;j<22;j++){ var sx=.08+R()*.84,sy=.10+R()*.55; line(sx-.012,sy,sx+.012,sy,.001); line(sx,sy-.012,sx,sy+.012,.001); } }
  /* 인물: 나와 타인 */
  function person(cx,label,flip){
    var hy=.585; arc(cx,hy,.032,.038,0,6.29); /* 머리 */
    line(cx,hy+.04,cx+(flip?.012:-.012),.72); /* 몸 */
    line(cx,hy+.075,cx+(flip?.075:-.075),.665); line(cx,hy+.075,cx+(flip?-.055:.055),.68); /* 팔 */
    line(cx+(flip?.012:-.012),.72,cx-.04,.80); line(cx+(flip?.012:-.012),.72,cx+.045,.80); /* 다리 */
    if(rain) arc(cx,hy-.045,.085,.05,3.15,6.29); /* 우산 */
    if(rain) line(cx+(flip?.075:-.075),.665,cx,hy-.095);
  }
  if(me) person(.34,me,false);
  if(ot) person(.66,ot,true);
  if(me&&ot){ var pts=[],n=34; for(var k=0;k<=n;k++){ var t=k/n; pts.push([.40+.20*t,.655+Math.sin(t*Math.PI)*.028]); } S.push(pts); }
  D.sk=S; D.skLen=S.reduce(function(a,st){ var L=0; for(var i=1;i<st.length;i++) L+=Math.hypot(st[i][0]-st[i-1][0],st[i][1]-st[i-1][1]); return a+L; },0);
  return S;
}
function drawSketch(g,L,prog,alpha,d){
  var S=sketchStrokes(); if(!S.length) return;
  var total=D.skLen||1, budget=total*Math.max(0,Math.min(1,prog)), ink='rgba(46,42,58,';
  g.save(); g.lineCap='round'; g.lineJoin='round';
  for(var si=0;si<S.length&&budget>0;si++){ var st=S[si];
    for(var pass=0;pass<2;pass++){ var left=budget; g.strokeStyle=ink+(alpha*(pass?.28:.78))+')'; g.lineWidth=(pass?1.1:1.7)*d; g.beginPath(); var started=false;
      for(var i=1;i<st.length;i++){ var seg=Math.hypot(st[i][0]-st[i-1][0],st[i][1]-st[i-1][1]); if(left<=0) break; var t=Math.min(1,left/seg);
        var x1=L.px+st[i-1][0]*L.pw+(pass?1.4*d:0),y1=L.py+st[i-1][1]*L.ph+(pass?.8*d:0);
        var x2=L.px+(st[i-1][0]+(st[i][0]-st[i-1][0])*t)*L.pw+(pass?1.4*d:0),y2=L.py+(st[i-1][1]+(st[i][1]-st[i-1][1])*t)*L.ph+(pass?.8*d:0);
        if(!started){ g.moveTo(x1,y1); started=true; } g.lineTo(x2,y2); left-=seg; }
      g.stroke(); }
    for(var i2=1;i2<st.length;i2++) budget-=Math.hypot(st[i2][0]-st[i2-1][0],st[i2][1]-st[i2-1][1]);
  }
  g.restore();
}
function scene(g,L,t,d,a){
  /* 적은 공간과 인물을 연필 스케치로 탁탁탁 그려 준다 */
  var pl=DIARY.place.trim(),me=DIARY.me.trim(),ot=DIARY.who.trim(),ev=DIARY.event.trim(),u=Math.min(L.pw,L.ph),ink='#262230';
  D.pluck=Math.max(0,(D.pluck||0)-.02); g.save(); g.globalAlpha=a;
  g.fillStyle='rgba(248,242,230,.78)'; g.fillRect(L.px,L.py,L.pw,L.ph);
  var prog=calm?1:Math.min(1,D.text/3.4);
  var step=Math.floor(prog*42); if(step!==(D.skStep||0)&&prog<1){ D.skStep=step; pencilTick(); }
  drawSketch(g,L,Math.floor(prog*42)/42,.92,d);
  g.fillStyle=ink; g.textAlign='center';
  g.globalAlpha=a*(pl?.95:.4); var ps=u*.062; g.font='900 '+ps+'px "Noto Serif KR",serif';
  while(g.measureText(pl||'어디에서').width>L.pw*.86&&ps>u*.035){ ps*=.93; g.font='900 '+ps+'px "Noto Serif KR",serif'; }
  g.fillText(pl||'어디에서',L.px+L.pw/2,L.py+L.ph*.14);
  g.font='500 '+u*.036+'px "Noto Serif KR",serif';
  if(me){ g.globalAlpha=a; wrapT(g,me,L.pw*.3).slice(0,1).forEach(function(x){ g.fillText(x,L.px+L.pw*.34,L.py+L.ph*.875); }); }
  if(ot){ g.globalAlpha=a; wrapT(g,ot,L.pw*.3).slice(0,1).forEach(function(x){ g.fillText(x,L.px+L.pw*.66,L.py+L.ph*.875); }); }
  g.font='700 '+u*.042+'px "Noto Serif KR",serif'; g.globalAlpha=a*(ev?1:.4);
  wrapT(g,ev||'무슨 일이 있었나요',L.pw*.82).slice(0,2).forEach(function(x,n){ g.fillText(x,L.px+L.pw/2,L.py+L.ph*(.925+n*.05)); });
  g.restore();
}
function final(g,L,t,d){
  drawSketch(g,L,1,.34,d);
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

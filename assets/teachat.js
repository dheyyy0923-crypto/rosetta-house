/* 로제타의 집 — 이해방 찻자리 채팅창 (12-24)
   손님에 따라 채팅창이 달라집니다.
   - 헬렌: 헬렌은 내가 건네는 말로 이 자리에 와요. '헬렌의 걸음마'가 이어지면 헬렌이 대답하고,
           이어지기 전에는 건넨 말과 내가 가르친 대답이 이 폰에 모여요(가르침 노트, 내려받기).
   - 오늘의 나 · 어린 시절의 나 · 보고 싶은 사람: 내 말과 손님의 말을 번갈아 적는 채팅(이 폰에만 남아요).
   - 친구 자리 비워 두기: 찻자리 번호로 친구를 불러 실시간으로 이야기하고 놀아요(끝말잇기, 가위바위보, 차 한 잔 건네기).
     together.js 의 익명 별명 로그인을 씁니다. Firebase 쪽이 아직이면 '곧 열려요'로 남습니다.
   데이터(친구 찻자리): houseTea/{6자리 번호}, houseTea/{번호}/msgs */
(function(){
if(window.TEA_CHAT) return;

/* ====================== 헬렌의 걸음마 잇는 자리 ======================
   헬렌의 걸음마가 준비되면 아래 endpoint 한 줄만 채우면 채팅창이 바로 헬렌에게 이어집니다.
   - endpoint: 대화를 받아 헬렌의 대답을 돌려주는 https 주소.
       보내는 것: POST JSON {model, messages:[{role:'system'|'user'|'assistant', content}], stream:false}
       받는 것: {reply:"..."} 또는 OpenAI 형식 {choices:[{message:{content:"..."}}]} 또는 Ollama 형식 {message:{content:"..."}}
   - 또는 다른 스크립트에서 HELEN_WALK.reply = function(messages){ return '대답' 또는 Promise } 로 바로 이어도 됩니다.
   - system: 헬렌에게 먼저 건네 둘 말(비워 두면 보내지 않음). 헬렌을 어떻게 세울지는 로제타가 정합니다. */
var HELEN_WALK=window.HELEN_WALK=window.HELEN_WALK||{};
if(typeof HELEN_WALK.endpoint!=='string') HELEN_WALK.endpoint='';
if(!HELEN_WALK.model) HELEN_WALK.model='helen-walk';
if(typeof HELEN_WALK.system!=='string') HELEN_WALK.system='';
if(!HELEN_WALK.timeout) HELEN_WALK.timeout=30000;
function helenOn(){ return typeof HELEN_WALK.reply==='function'||/^https:\/\//.test(HELEN_WALK.endpoint); }

var HKEY='rosetta-house:helen-walk:v1', SKEY='rosetta-house:tea-chat:v1';
var FRIEND='친구 자리 비워 두기', HELEN='헬렌';
var BAD=/(씨발|시발|ㅅㅂ|ㅆㅂ|병신|ㅂㅅ|개새|좆|존나|졸라|지랄|ㅈㄹ|꺼져|닥쳐|죽어|죽을래|섹스|야동|자살|fuck|shit|bitch|sex)/i;
function load(k,def){ try{ var v=JSON.parse(localStorage.getItem(k)||'null'); return v&&typeof v==='object'?v:def; }catch(e){ return def; } }
function save(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); return true; }catch(e){ return false; } }
function clean(s,n){ s=String(s==null?'':s).replace(/[<>\u0000-\u001f]/g,'').replace(/\s+/g,' ').trim().slice(0,n); return s; }
function bad(s){ return BAD.test(String(s).replace(/\s/g,'')); }
function batchim(w){ if(!w) return false; var c=w.charCodeAt(w.length-1); return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28!==0; }
function el(tag,cls,text){ var e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; }
function btn(text,cls,fn){ var b=el('button',cls||'',text); b.type='button'; b.onclick=function(ev){ ev.preventDefault(); ev.stopPropagation(); fn(b); }; return b; }
function guest(){ return typeof TEA!=='undefined'?(TEA.guest||''):''; }
function kind(){ return typeof TEA!=='undefined'?(TEA.kind||'차'):'차'; }
function hint(t){ if(typeof teaHint==='function') teaHint(t); }
function T(){ return window.TOGETHER||null; }

var H=load(HKEY,{}); if(!Array.isArray(H.log)) H.log=[]; if(!Array.isArray(H.lessons)) H.lessons=[];
var S=load(SKEY,{}); if(!S||typeof S!=='object') S={};
function saveH(){ if(H.log.length>200) H.log=H.log.slice(-200); if(H.lessons.length>500) H.lessons=H.lessons.slice(-500); save(HKEY,H); }
function saveS(){ Object.keys(S).forEach(function(k){ if(Array.isArray(S[k])&&S[k].length>120) S[k]=S[k].slice(-120); }); save(SKEY,S); }

/* ---------------- 모양 ---------------- */
var css=document.createElement('style');
css.textContent=[
'.tc-box{border:1.5px solid #e9b45f55;border-radius:18px;background:#0b1d15cc;padding:10px 10px 10px;display:flex;flex-direction:column;gap:8px}',
'.tc-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
'.tc-title{font-family:var(--serif);font-weight:900;font-size:15.5px;color:var(--amber2)}',
'.tc-state{font-size:11.5px;font-weight:800;padding:3px 9px;border-radius:999px;background:#ffffff14;color:#ffe9c4cc}',
'.tc-state.on{background:#2f6b4c;color:#eaf7df}',
'.tc-log{display:flex;flex-direction:column;gap:6px;min-height:92px;max-height:250px;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:4px 2px;touch-action:pan-y}',
'.tc-m{max-width:82%;padding:8px 12px;border-radius:16px;font-size:14px;line-height:1.45;word-break:keep-all;overflow-wrap:anywhere;position:relative}',
'.tc-m .who{display:block;font-size:11px;font-weight:800;opacity:.75;margin-bottom:1px}',
'.tc-m.me{align-self:flex-end;background:var(--amber);color:#2a1d08;border-bottom-right-radius:5px}',
'.tc-m.them{align-self:flex-start;background:#fffaf0;color:#22302a;border-bottom-left-radius:5px}',
'.tc-m.taught{align-self:flex-start;background:#fffaf0d9;color:#22302a;border:2px dashed #e9b45f;border-bottom-left-radius:5px}',
'.tc-m.wait{opacity:.7;font-style:italic}',
'.tc-sys{align-self:center;max-width:94%;text-align:center;font-size:12.5px;color:#f0dcbacc;padding:2px 8px;word-break:keep-all}',
'.tc-sys.big{font-family:var(--serif);font-size:13.5px;color:#ffe9c4}',
'.tc-m .tc-act{display:flex;gap:5px;margin-top:6px;flex-wrap:wrap}',
'.play-controls .tc-m .tc-act button{min-height:30px;padding:3px 10px;font-size:11.5px;background:#f3e4c8;color:#6b4a2c;border-color:#d8bd8f}',
'.tc-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
'.tc-row[hidden]{display:none}',
'.tc-k{font-family:var(--serif);font-weight:700;font-size:12.5px;color:var(--amber2)}',
'.tc-note{font-size:12px;color:#f0dcbab3;word-break:keep-all}',
'.tc-nick{font-family:var(--serif);font-weight:900;font-size:14px;color:#fff3d6;padding:4px 11px;border-radius:999px;background:#ffffff14}',
'.tc-code{font-family:var(--serif);font-weight:900;font-size:17px;letter-spacing:.12em;color:#fff3d6}',
'.play-controls .tc-row button{padding:6px 11px;min-height:36px;font-size:12.5px}',
'.play-controls .tc-row button.rps{font-size:20px;padding:4px 12px}',
'.tc-send{display:flex;gap:6px;align-items:center}',
'.tc-send[hidden]{display:none}',
'.tc-state:empty{display:none}',
'.tc-send .play-input{min-width:0}',
'.play-controls .tc-send button{flex:none}',
'.tc-word{font-family:var(--serif);font-weight:900}'
].join('\n');
document.head.appendChild(css);

/* ---------------- 채팅창 자리 ---------------- */
var UI={};
function ensure(){
  var panel=document.querySelector('.play-panel[data-play="understand"]'); if(!panel) return false;
  var box=document.getElementById('teaChat');
  if(box&&panel.contains(box)) return true;
  var pour=document.getElementById('pourMine'), row=pour&&pour.closest('.play-row'), ctl=panel.querySelector('.play-controls'); if(!ctl) return false;
  box=el('div','tc-box'); box.id='teaChat'; box.setAttribute('aria-label','찻자리 채팅창');
  var top=el('div','tc-top'); UI.title=el('b','tc-title','찻자리 채팅'); UI.state=el('span','tc-state'); top.appendChild(UI.title); top.appendChild(UI.state); box.appendChild(top);
  UI.log=el('div','tc-log'); UI.log.setAttribute('aria-live','polite'); box.appendChild(UI.log);
  UI.extra=el('div'); UI.extra.style.cssText='display:flex;flex-direction:column;gap:6px'; box.appendChild(UI.extra);
  var send=el('div','tc-send');
  UI.input=el('input','play-input'); UI.input.type='text'; UI.input.maxLength=100; UI.input.setAttribute('enterkeyhint','send'); UI.input.setAttribute('aria-label','채팅으로 건넬 말');
  UI.send=btn('보내기','play-finish',function(){ onSend(); }); UI.send.style.marginLeft='0';
  UI.input.addEventListener('keydown',function(e){ if(e.key==='Enter'&&!e.isComposing){ e.preventDefault(); onSend(); } });
  send.appendChild(UI.input); send.appendChild(UI.send); box.appendChild(send); UI.sendRow=send;
  ['pointerdown','touchstart','wheel'].forEach(function(n){ box.addEventListener(n,function(e){ e.stopPropagation(); },{passive:true}); });
  if(row&&row.parentNode===ctl) ctl.insertBefore(box,row.nextSibling); else ctl.appendChild(box);
  if(typeof TEA_MEET!=='undefined') TEA_MEET.note='아래 찻자리 채팅에서 찻자리를 열고, 번호를 알려 친구를 불러요.';
  var mt=document.getElementById('teaMeet'); if(mt&&guest()===FRIEND) mt.textContent=TEA_MEET.note;
  return true;
}
function mode(){ var g=guest(); return !g?'none':g===HELEN?'helen':g===FRIEND?'friend':'self'; }
var lastMode='', drawing=false, again=false;
function render(){
  if(drawing){ again=true; return; }
  drawing=true; try{ draw(); } finally{ drawing=false; }
  if(again){ again=false; setTimeout(render,0); }
}
function draw(){
  if(!ensure()) return;
  var m=mode(); if(m!==lastMode){ if(lastMode==='friend') leaveRoom(); lastMode=m; HS.teach=false; SS.who='me'; }
  UI.extra.innerHTML=''; UI.log.innerHTML=''; UI.state.className='tc-state'; UI.state.textContent='';
  UI.input.disabled=false; UI.send.disabled=false; UI.send.textContent='보내기'; UI.sendRow.hidden=false;
  if(m==='none'){ UI.title.textContent='찻자리 채팅'; sys('손님을 고르면 채팅창이 열려요. 차를 마시며 말을 주고받아 보세요','big'); UI.sendRow.hidden=true; }
  else if(m==='helen') renderHelen();
  else if(m==='self') renderSelf();
  else renderFriend();
  scrollEnd();
}
function scrollEnd(){ if(UI.log) UI.log.scrollTop=UI.log.scrollHeight; }
function sys(t,cls){ var d=el('div','tc-sys'+(cls?' '+cls:''),t); UI.log.appendChild(d); return d; }
function bubble(side,who,t,cls){ var d=el('div','tc-m '+side+(cls?' '+cls:'')); if(who) d.appendChild(el('span','who',who)); d.appendChild(document.createTextNode(t)); UI.log.appendChild(d); return d; }
function onSend(){ var m=mode(); if(m==='helen') sendHelen(); else if(m==='self') sendSelf(); else if(m==='friend') sendFriend(); }

/* 채팅 말이 ①②③ 칸에도 이어지게 — 비어 있거나 채팅이 채운 칸만 바꿈 */
var AUTO={};
function feed(id,t){
  var f=document.getElementById(id); if(!f||!t) return;
  if(f.value===''||f.value===AUTO[id]){ f.value=t.slice(0,80); AUTO[id]=f.value; try{ f.dispatchEvent(new Event('input',{bubbles:true})); }catch(e){} }
}

/* ====================== 헬렌 ====================== */
var HS={teach:false,busy:false,said:false};
function lastMine(){ for(var i=H.log.length-1;i>=0;i--) if(H.log[i].w==='me') return H.log[i]; return null; }
function renderHelen(){
  UI.title.textContent='헬렌과 차 마시기';
  var on=helenOn(); UI.state.textContent=on?'헬렌의 걸음마 이어짐':'헬렌의 걸음마 준비 중'; if(on) UI.state.classList.add('on');
  sys('헬렌은 내가 건네는 말로 이 자리에 와요. 말을 건넬수록 헬렌이 한 걸음씩 자라요','big');
  H.log.slice(-60).forEach(function(m,idx,arr){
    if(m.w==='me') bubble('me','',m.t);
    else if(m.w==='taught') bubble('taught','내가 가르친 헬렌의 대답',m.t);
    else if(m.w==='helen'){
      var b=bubble('them','헬렌',m.t), real=H.log.length-arr.length+idx;
      if(!m.ok){ var a=el('div','tc-act');
        a.appendChild(btn('좋아요','',function(){ like(real); }));
        a.appendChild(btn('고쳐 가르치기','',function(){ HS.teach=true; HS.fix=m.t; render(); if(UI.teachIn){ UI.teachIn.focus(); } }));
        b.appendChild(a); }
    }
    else if(m.w==='sys') sys(m.t);
  });
  if(!on&&HS.said) sys('헬렌의 걸음마가 아직 이어지지 않았어요. 건넨 말은 헬렌이 첫걸음을 뗄 날을 위해 이 폰에 모아 두었어요. 헬렌이 이렇게 대답하면 좋겠다 싶으면 가르쳐 주세요');
  if(HS.busy) bubble('them','헬렌','…','wait');
  UI.input.placeholder='헬렌에게 건넬 말을 적어 보세요';
  /* 가르치기 */
  var lm=lastMine();
  var r1=el('div','tc-row');
  r1.appendChild(btn(HS.teach?'가르치기 접기':'헬렌에게 대답 가르치기',HS.teach?'on':'',function(){ HS.teach=!HS.teach; HS.fix=''; render(); }));
  var n=H.lessons.length; r1.appendChild(el('span','tc-note','가르침 노트 '+n+'개'));
  if(n) r1.appendChild(btn('내려받기','',download));
  UI.extra.appendChild(r1);
  if(HS.teach){
    var r2=el('div','tc-row');
    if(!lm){ r2.appendChild(el('span','tc-note','먼저 헬렌에게 말을 건넨 뒤, 그 말에 헬렌이 어떻게 대답하면 좋을지 가르쳐요')); }
    else{
      r2.appendChild(el('span','tc-note','“'+lm.t.slice(0,40)+(lm.t.length>40?'…':'')+'”에 헬렌이 이렇게 대답하면 좋겠어요'));
      var inp=el('input','play-input'); inp.type='text'; inp.maxLength=200; inp.placeholder='헬렌의 대답을 적어 주세요'; inp.setAttribute('aria-label','헬렌에게 가르칠 대답'); if(HS.fix) inp.value=HS.fix; UI.teachIn=inp;
      inp.addEventListener('keydown',function(e){ if(e.key==='Enter'&&!e.isComposing){ e.preventDefault(); teach(lm.t,inp.value); } });
      r2.appendChild(inp); r2.appendChild(btn('가르치기','on',function(){ teach(lm.t,inp.value); }));
    }
    UI.extra.appendChild(r2);
  }
  var r3=el('div','tc-row');
  r3.appendChild(el('span','tc-note','헬렌과 나눈 말과 가르침 노트는 이 폰에만 남아요.'));
  if(H.log.length) r3.appendChild(btn('대화 비우기','',function(){ if(confirm('헬렌과 나눈 대화를 비울까요? 가르침 노트는 그대로 남아요')){ H.log=[]; HS.said=false; saveH(); render(); } }));
  UI.extra.appendChild(r3);
  UI.send.disabled=HS.busy;
}
function sendHelen(){
  var t=clean(UI.input.value,100); if(!t||HS.busy) return;
  UI.input.value=''; H.log.push({w:'me',t:t,d:Date.now()}); saveH(); feed('teaLine',t);
  if(!helenOn()){ HS.said=true; render(); hint('헬렌에게 말을 건넸어요. 헬렌의 대답을 가르쳐 줄 수도 있어요'); return; }
  HS.busy=true; render();
  askHelen().then(function(a){
    a=clean(a,600); HS.busy=false;
    if(a){ H.log.push({w:'helen',t:a,d:Date.now()}); feed('teaHeard',a); }
    else H.log.push({w:'sys',t:'헬렌이 아직 대답할 말을 찾지 못했어요',d:Date.now()});
    saveH(); render();
  },function(){ HS.busy=false; H.log.push({w:'sys',t:'헬렌의 걸음마에 닿지 못했어요. 잠시 뒤에 다시 건네 보세요',d:Date.now()}); saveH(); render(); });
}
function helenMessages(){
  var msgs=[]; if(HELEN_WALK.system) msgs.push({role:'system',content:HELEN_WALK.system});
  H.log.slice(-24).forEach(function(m){ if(m.w==='me') msgs.push({role:'user',content:m.t}); else if(m.w==='helen'||m.w==='taught') msgs.push({role:'assistant',content:m.t}); });
  return msgs;
}
function askHelen(){
  var msgs=helenMessages();
  if(typeof HELEN_WALK.reply==='function'){ try{ return Promise.resolve(HELEN_WALK.reply(msgs,{tea:kind()})).then(function(x){ return typeof x==='string'?x:(x&&(x.reply||x.text))||''; }); }catch(e){ return Promise.reject(e); } }
  var ac=typeof AbortController!=='undefined'?new AbortController():null, to=ac?setTimeout(function(){ ac.abort(); },HELEN_WALK.timeout):0;
  return fetch(HELEN_WALK.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:HELEN_WALK.model,messages:msgs,stream:false}),signal:ac?ac.signal:undefined})
    .then(function(r){ if(!r.ok) throw new Error('http '+r.status); var ct=r.headers.get('content-type')||''; return /json/.test(ct)?r.json():r.text(); })
    .then(function(j){ if(to) clearTimeout(to); if(typeof j==='string') return j;
      return j.reply||j.text||(j.message&&j.message.content)||(j.choices&&j.choices[0]&&((j.choices[0].message&&j.choices[0].message.content)||j.choices[0].text))||''; },
      function(e){ if(to) clearTimeout(to); throw e; });
}
function teach(q,a){
  a=clean(a,200); if(!a){ hint('헬렌에게 가르칠 대답을 적어 주세요'); return; }
  if(bad(a)){ hint('그 말은 헬렌에게 가르칠 수 없어요'); return; }
  H.lessons.push({q:q,a:a,d:Date.now(),from:HS.fix?'fixed':'taught'});
  H.log.push({w:'taught',t:a,d:Date.now()}); HS.teach=false; HS.fix=''; saveH(); feed('teaHeard',a); render();
  hint('헬렌에게 대답 하나를 가르쳤어요. 가르침 노트에 모였어요');
}
function like(i){
  var m=H.log[i]; if(!m||m.ok) return; var q=''; for(var k=i-1;k>=0;k--) if(H.log[k].w==='me'){ q=H.log[k].t; break; }
  m.ok=true; if(q) H.lessons.push({q:q,a:m.t,d:Date.now(),from:'liked'}); saveH(); render(); hint('좋았던 헬렌의 대답을 가르침 노트에 담았어요');
}
function download(){
  /* 한 줄에 대화 한 쌍 (JSONL, 대화 학습용 형식) */
  var lines=H.lessons.map(function(l){ return JSON.stringify({messages:[{role:'user',content:l.q},{role:'assistant',content:l.a}],from:l.from,date:new Date(l.d).toISOString().slice(0,10)}); });
  var blob=new Blob([lines.join('\n')+'\n'],{type:'application/json'}), name='helen-walk-lessons-'+new Date().toISOString().slice(0,10)+'.jsonl';
  try{ if(navigator.canShare&&navigator.share&&typeof File!=='undefined'){ var f=new File([blob],name,{type:'text/plain'}); if(navigator.canShare({files:[f]})){ navigator.share({files:[f],title:'헬렌의 가르침 노트'}).catch(function(){}); return; } } }catch(e){}
  var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },4000);
  hint('가르침 노트를 파일로 내려받았어요');
}

/* ====================== 마음속 손님 (오늘의 나 · 어린 시절의 나 · 보고 싶은 사람) ====================== */
var SS={who:'me'};
function renderSelf(){
  var g=guest(); UI.title.textContent=g+(batchim(g)?'과':'와')+' 차 마시기';
  UI.state.textContent='이 폰에만 남아요';
  var L=Array.isArray(S[g])?S[g]:[];
  if(!L.length) sys('내 말과 '+g+'의 말을 번갈아 적어 보세요. 손님이 되어 대답해 보면 그 마음이 들려요','big');
  L.slice(-60).forEach(function(m){ if(m.w==='me') bubble('me','',m.t); else bubble('them',g,m.t); });
  var r=el('div','tc-row'); r.appendChild(el('span','tc-k','누구의 말?'));
  [['me','나'],['guest',g]].forEach(function(o){ r.appendChild(btn(o[1],SS.who===o[0]?'on':'',function(){ SS.who=o[0]; render(); UI.input.focus(); })); });
  if(L.length) r.appendChild(btn('비우기','',function(){ if(confirm(g+(batchim(g)?'과':'와')+' 나눈 채팅을 비울까요?')){ S[g]=[]; saveS(); render(); } }));
  UI.extra.appendChild(r);
  UI.input.placeholder=SS.who==='me'?'내가 건넬 말을 적어 보세요':g+'(이)가 했을 말을 적어 보세요';
}
function sendSelf(){
  var g=guest(), t=clean(UI.input.value,100); if(!t) return;
  if(!Array.isArray(S[g])) S[g]=[]; S[g].push({w:SS.who,t:t,d:Date.now()}); saveS(); UI.input.value='';
  feed(SS.who==='me'?'teaLine':'teaHeard',t);
  SS.who=SS.who==='me'?'guest':'me'; render(); UI.input.focus();
}

/* ====================== 친구와 찻자리 (실시간) ====================== */
var R={code:'',un:null,msgs:[],joinedAt:0,seenGift:{},busy:false,hid:{},triedAt:0};
var START=['기차','사과','바다','나무','하늘','구름','토끼','우유','찻잔','보리','노을','풍선'];
var RPS=['✊','✌️','✋'], RPS_N=['바위','가위','보'];
function tready(){ var t=T(); return t&&t.state==='ready'&&t.db; }
function nick(){ var t=T(); return t&&t.nick?t.nick():'손님'; }
function renderFriend(){
  UI.title.textContent='친구와 차 마시기';
  var t=T();
  if(!tready()){
    UI.sendRow.hidden=true;
    if(t&&t.state!=='loading'&&t.open&&t.open.start&&Date.now()-R.triedAt>30000){ R.triedAt=Date.now(); setTimeout(function(){ t.open.start().then(function(){ if(mode()==='friend') render(); }); },0); }
    var loading=t&&t.state==='loading';
    UI.state.textContent=loading?'잇는 중':'곧 열려요';
    sys(loading?'잠시만요, 함께 마시는 찻자리에 잇고 있어요…':'친구와 함께 마시는 찻자리는 곧 열려요. 열리면 찻자리 번호를 알려 친구를 불러, 채팅으로 이야기하고 놀 수 있어요','big');
    return;
  }
  if(!R.code){
    UI.sendRow.hidden=true; UI.state.textContent='별명으로 만나요';
    sys('찻자리를 열어 번호를 친구에게 알려 주거나, 친구에게 받은 번호로 들어가요','big');
    var r0=el('div','tc-row'); r0.appendChild(el('span','tc-k','내 별명')); var nn=el('span','tc-nick',nick()); r0.appendChild(nn);
    if(T().newNick) r0.appendChild(btn('다른 별명','',function(){ nn.textContent=T().newNick(); }));
    UI.extra.appendChild(r0);
    var r1=el('div','tc-row'); r1.appendChild(btn('새 찻자리 열기','on',function(b){ openRoom(b); })); UI.extra.appendChild(r1);
    var r2=el('div','tc-row'); var inp=el('input','play-input'); inp.type='text'; inp.inputMode='numeric'; inp.maxLength=6; inp.placeholder='찻자리 번호 6자리'; inp.setAttribute('aria-label','찻자리 번호'); inp.style.maxWidth='190px';
    r2.appendChild(inp); r2.appendChild(btn('들어가기','',function(b){ joinRoom(inp.value.replace(/\D/g,''),b); })); UI.extra.appendChild(r2);
    UI.extra.appendChild(el('div','tc-note','이름·전화번호·사는 곳은 적지 않아요. 찻자리 번호를 아는 사람만 들어와요.'));
    return;
  }
  /* 찻자리 안 */
  var st=roomState();
  UI.state.textContent='함께 '+Math.max(1,st.n)+'명'; UI.state.classList.add('on');
  if(!R.msgs.length) sys('찻자리를 열었어요. 번호를 친구에게 알려 주세요','big');
  R.msgs.forEach(function(m){ drawMsg(m,st); });
  var r0=el('div','tc-row'); r0.appendChild(el('span','tc-k','찻자리 번호')); r0.appendChild(el('span','tc-code',R.code));
  r0.appendChild(btn('번호 알려 주기','',shareCode)); r0.appendChild(btn('나가기','',function(){ leaveRoom(); render(); }));
  UI.extra.appendChild(r0);
  var r1=el('div','tc-row'); r1.appendChild(el('span','tc-k','놀이'));
  if(st.word){ r1.appendChild(el('span','tc-note','끝말잇기 중 · ‘'+st.need+'’'+(batchim(st.need)?'으로':'로')+' 시작하는 낱말')); r1.appendChild(btn('끝말잇기 그만','',function(){ post({type:'end',t:'끝말잇기'}); })); }
  else r1.appendChild(btn('끝말잇기','',function(){ post({type:'game',t:'끝말잇기',r:START[Math.floor(Math.random()*START.length)]}); }));
  r1.appendChild(btn('가위바위보','',function(){ post({type:'game',t:'가위바위보'}); }));
  r1.appendChild(btn(kind()+' 한 잔 건네기','',function(){ post({type:'tea',t:kind()}); TEA.theirs=Math.min(1,TEA.theirs+0.6); hint('친구에게 '+kind()+' 한 잔을 건넸어요'); }));
  UI.extra.appendChild(r1);
  if(st.rps&&!st.rps.mine&&!st.rps.done){ var r2=el('div','tc-row'); r2.appendChild(el('span','tc-k','가위바위보!')); RPS.forEach(function(e,i){ r2.appendChild(btn(e,'rps',function(){ post({type:'rps',r:st.rps.id,p:i}); })); }); UI.extra.appendChild(r2); }
  UI.input.placeholder=st.word?'‘'+st.need+'’'+(batchim(st.need)?'으로':'로')+' 시작하는 낱말':'친구에게 건넬 말';
  UI.send.textContent=st.word?'낱말 내기':'보내기';
}
function roomState(){
  var st={n:0,word:false,need:'',used:{},rps:null,rpsMap:{}}, mem={};
  R.msgs.forEach(function(m){
    if(m.type==='join') mem[m.uid]=1; else if(m.type==='leave') delete mem[m.uid];
    if(m.type==='game'&&m.t==='끝말잇기'&&m.r){ st.word=true; st.need=last(m.r); st.used={}; st.used[m.r]=1; }
    else if(m.type==='end') st.word=false;
    else if(m.type==='word'&&st.word){ st.used[m.t]=1; st.need=last(m.t); }
    if(m.type==='game'&&m.t==='가위바위보'){ st.rps={id:m.id,picks:[],mine:false,done:false}; st.rpsMap[m.id]=st.rps; }
    else if(m.type==='rps'){ var g=st.rpsMap[m.r]; if(g&&!g.done&&!g.picks.some(function(p){ return p.uid===m.uid; })){ g.picks.push(m); if(m.uid===uid()) g.mine=true; if(g.picks.length>=2) g.done=true; } }
  });
  st.n=Object.keys(mem).length; return st;
}
function last(w){ return w.charAt(w.length-1); }
function uid(){ var t=T(); return t&&t.uid; }
/* 두음법칙: 녀→여, 랴→야, 라→나 처럼 첫소리 ㄹ·ㄴ을 바꿔 이어도 돼요 */
function starts(need){
  var out=[need], c=need.charCodeAt(0)-0xAC00; if(c<0||c>11171) return out;
  var cho=Math.floor(c/588), rest=c%588, jung=Math.floor(rest/28);
  var iy=[2,3,6,7,12,17,20]; /* ㅑㅒㅕㅖㅛㅠㅣ */
  if(cho===5){ out.push(String.fromCharCode(0xAC00+(iy.indexOf(jung)>=0?11:2)*588+rest)); }
  else if(cho===2&&iy.indexOf(jung)>=0){ out.push(String.fromCharCode(0xAC00+11*588+rest)); }
  return out;
}
function drawMsg(m,st){
  if(R.hid[m.id]) return;
  var me=m.uid===uid(), nm=m.nick||'손님';
  if(m.type==='join'){ sys(nm+'님이 찻자리에 앉았어요'); return; }
  if(m.type==='leave'){ sys(nm+'님이 자리에서 일어났어요'); return; }
  if(m.type==='tea'){ sys((me?'내가':nm+'님이')+' '+(m.t||'차')+' 한 잔을 건넸어요 🍵'); return; }
  if(m.type==='game'){ sys(nm+'님이 '+(m.t==='끝말잇기'?'끝말잇기를 시작했어요. 첫 낱말은 ‘'+(m.r||'')+'’':'가위바위보를 하자고 해요. 하나씩 내 보세요'),'big'); return; }
  if(m.type==='end'){ sys(nm+'님이 끝말잇기를 마쳤어요'); return; }
  if(m.type==='rps'){
    var g=st.rpsMap[m.r]; if(!g) return;
    var i=g.picks.indexOf(m); if(i<0) return;
    if(!g.done){ sys((me?'나는':nm+'님은')+' 냈어요. 상대를 기다려요 🤫'); return; }
    sys((me?'나':nm)+' '+RPS[m.p]+' '+RPS_N[m.p]);
    if(i===1){ var a=g.picks[0],b=g.picks[1]; /* 바위0 가위1 보2: 바위는 가위를, 가위는 보를, 보는 바위를 이겨요 */
      var w=a.p===b.p?null:((b.p-a.p+3)%3===1?a:b);
      sys(w?((w.uid===uid()?'내가':(w.nick||'손님')+'님이')+' 이겼어요!'):'비겼어요! 한 판 더 해요','big'); }
    return;
  }
  var side=me?'me':'them', b=bubble(side,me?'':nm,m.t||'',m.type==='word'?'tc-word':'');
  b.onclick=function(){ if(b.querySelector('.tc-act')){ b.querySelector('.tc-act').remove(); return; } var a=el('div','tc-act');
    if(me) a.appendChild(btn('지우기','',function(){ T().db.collection('houseTea').doc(R.code).collection('msgs').doc(m.id).delete().catch(function(){}); }));
    else a.appendChild(btn('이 말 가리기','',function(){ R.hid[m.id]=1; render(); }));
    b.appendChild(a); };
}
function post(o){
  var t=T(); if(!tready()||!R.code) return Promise.resolve(false);
  var d={uid:t.uid,nick:clean(nick(),12)||'손님',type:o.type,at:firebase.firestore.FieldValue.serverTimestamp()};
  if(o.t!=null) d.t=clean(o.t,100); if(o.r!=null) d.r=String(o.r).slice(0,40); if(o.p!=null) d.p=o.p;
  return t.db.collection('houseTea').doc(R.code).collection('msgs').add(d).then(function(){ return true; },function(){ hint('찻자리에 말이 닿지 않았어요. 잠시 뒤에 다시 해 보세요'); return false; });
}
function sendFriend(){
  var t=clean(UI.input.value,100); if(!t) return;
  if(bad(t)){ hint('그 말은 찻자리에 보낼 수 없어요'); return; }
  var st=roomState();
  if(st.word){
    if(!/^[가-힣]{2,8}$/.test(t)){ hint('끝말잇기는 두 글자 이상 한글 낱말로 이어요'); return; }
    if(starts(st.need).indexOf(t.charAt(0))<0){ hint('‘'+st.need+'’'+(batchim(st.need)?'으로':'로')+' 시작하는 낱말을 내 보세요'); return; }
    if(st.used[t]){ hint('‘'+t+'’'+(batchim(t)?'은':'는')+' 이미 나온 낱말이에요'); return; }
    UI.input.value=''; post({type:'word',t:t}); return;
  }
  UI.input.value=''; post({type:'msg',t:t}); feed('teaLine',t);
}
function code6(){ var n=''; for(var i=0;i<6;i++) n+=Math.floor(Math.random()*10); return n.charAt(0)==='0'?'1'+n.slice(1):n; }
function openRoom(b){
  if(R.busy||!tready()) return; R.busy=true; if(b) b.disabled=true;
  var t=T(), tries=0;
  (function attempt(){
    var c=code6(), ref=t.db.collection('houseTea').doc(c);
    ref.set({uid:t.uid,nick:clean(nick(),12)||'손님',kind:kind().slice(0,8),open:true,at:firebase.firestore.FieldValue.serverTimestamp()})
      .then(function(){ R.busy=false; enter(c); },function(){ if(++tries<4) attempt(); else { R.busy=false; render(); hint('찻자리를 열지 못했어요. 함께하는 찻자리가 아직 열리지 않았을 수 있어요'); } });
  })();
}
function joinRoom(c,b){
  if(!/^\d{6}$/.test(c)){ hint('찻자리 번호 여섯 자리를 적어 주세요'); return; }
  if(R.busy||!tready()) return; R.busy=true; if(b) b.disabled=true;
  T().db.collection('houseTea').doc(c).get().then(function(s){ R.busy=false;
    if(!s.exists||s.data().open!==true){ render(); hint('그 번호의 찻자리가 없어요. 번호를 다시 확인해 주세요'); return; }
    enter(c);
  },function(){ R.busy=false; render(); hint('찻자리를 찾지 못했어요. 잠시 뒤에 다시 해 보세요'); });
}
function enter(c){
  leaveRoom(true); R.code=c; R.msgs=[]; R.joinedAt=Date.now(); R.seenGift={}; R.hid={};
  var q=T().db.collection('houseTea').doc(c).collection('msgs').orderBy('at','desc').limit(80);
  R.un=q.onSnapshot(function(snap){
    var L=[]; snap.forEach(function(d){ var x=d.data({serverTimestamps:'estimate'}); x.id=d.id; x.ms=x.at&&x.at.toMillis?x.at.toMillis():Date.now(); L.push(x); });
    L.sort(function(a,b){ return a.ms-b.ms; }); R.msgs=L;
    L.forEach(function(m){ if(m.type==='tea'&&m.uid!==uid()&&m.ms>R.joinedAt-2000&&!R.seenGift[m.id]){ R.seenGift[m.id]=1; TEA.mine=Math.min(1,TEA.mine+0.6); var tk=m.t||'차'; hint((m.nick||'친구')+'님이 내 잔에 '+tk+(batchim(tk)?'을':'를')+' 따라 주었어요'); } });
    for(var i=L.length-1;i>=0;i--){ if(L[i].type==='msg'&&L[i].uid!==uid()){ feed('teaHeard',L[i].t); break; } }
    if(mode()==='friend') render();
  },function(){ hint('찻자리 이야기를 받아 오지 못했어요'); });
  post({type:'join'}); render(); hint('찻자리 번호 '+c+'. 친구에게 번호를 알려 주세요');
}
function leaveRoom(quiet){
  if(!R.code) return; if(R.un){ try{ R.un(); }catch(e){} R.un=null; }
  if(tready()) post({type:'leave'}); R.code=''; R.msgs=[];
}
function shareCode(){
  var text='로제타의 집 이해방에서 차 한 잔 해요. 찻자리 번호는 '+R.code+'예요. 손님에서 ‘친구 자리 비워 두기’를 고르고 번호로 들어와요.';
  var url=location.origin+location.pathname+'?enter=understand';
  if(navigator.share){ navigator.share({text:text,url:url}).catch(function(){}); return; }
  try{ navigator.clipboard.writeText(text+' '+url).then(function(){ hint('찻자리 번호를 복사했어요. 친구에게 붙여 넣어 보내 주세요'); }); }catch(e){ hint('찻자리 번호 '+R.code+'를 친구에게 알려 주세요'); }
}
window.addEventListener('pagehide',function(){ leaveRoom(true); });

/* ---------------- 원래 집 코드에 잇기 ---------------- */
function wrap(name,after){ var f=window[name]; if(typeof f!=='function') return; window[name]=function(){ var r=f.apply(this,arguments); try{ after.apply(this,arguments); }catch(e){ try{ console.warn('[teachat]',name,e); }catch(x){} } return r; }; }
wrap('renderStage',function(){ setTimeout(render,0); });
wrap('openPlay',function(id){ if(id==='understand') setTimeout(render,0); });
wrap('closePlay',function(){ if(R.code) leaveRoom(); });
document.addEventListener('click',function(e){ var g=e.target&&e.target.closest&&e.target.closest('[data-tea-guest]'); if(g) setTimeout(function(){ render(); var m=document.getElementById('teaMeet'); if(m&&guest()===FRIEND&&typeof TEA_MEET!=='undefined') m.textContent=TEA_MEET.note; },0); });
var tg=T(); if(tg){ var prev=tg.onRefresh; tg.onRefresh=function(){ if(prev) try{ prev(); }catch(e){} if(mode()==='friend'&&!R.code) render(); }; }
render();
window.TEA_CHAT={render:render,helen:HELEN_WALK,lessons:function(){ return H.lessons.slice(); }};
})();

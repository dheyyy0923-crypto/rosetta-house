/* 로제타의 집 — 함께하기 (12-24)
   1. 별명으로 함께: 회원 가입·이름·이메일 없이 고른 별명만 보입니다 (Firebase 익명 로그인)
   2. 정원 그림일기 벽: 내가 고른 그림일기만 걸고, 내 그림은 내가 내리고, 이상한 그림은 '이상해요'로 숨깁니다
   3. 정원에서 만나기: 지금 정원에 있는 사람이 별명 이름표와 함께 보이고, 옆으로 걸어가 손을 흔듭니다
   Firebase 쪽 준비(익명 로그인 켜기, 규칙)가 아직이면 조용히 '곧 열려요'로 남고 다른 기능은 그대로입니다.
   데이터: houseExhibit(걸린 그림), houseReports(이상해요 알림), housePresence(정원에 있는 사람)
   다음 단계(차 함께 마시기, 물모래 함께 만지기)는 같은 T(로그인)와 P(정원에 있는 사람)를 써서 붙입니다. */
(function(){
if(window.TOGETHER) return;
var CFG={apiKey:"AIzaSyD6FCnYKvBg00BQR7mKfVRM0Kq4UIdNHtE",authDomain:"rosetta-life-apps.firebaseapp.com",projectId:"rosetta-life-apps",storageBucket:"rosetta-life-apps.firebasestorage.app",messagingSenderId:"777428986874",appId:"1:777428986874:web:389f74df31b10ca5a45243"};
var V='10.12.2',KEY='rosetta-house:together:v1';
var HOST_MODE=/(^|[?&#])host(=1)?($|[&#])/.test(location.search.slice(1)+'#'+location.hash.slice(1));
var IN_FRAME=false; try{ IN_FRAME=window.top!==window.self; }catch(e){ IN_FRAME=true; }
var IMG_RE=/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/;
var ADJ=['별빛','구름','햇살','바람','이슬','달빛','무지개','솔방울','꽃잎','새벽','노을','풀잎','눈송이','물방울'];
var ANI=['토끼','다람쥐','고슴도치','부엉이','여우','곰','고래','펭귄','사슴','오리','고양이','강아지','참새','거북이'];
var COLORS=[0xe98a7c,0xf2b05e,0x8cc27a,0x6fa8d6,0xa98bd0,0xf09ab9,0x5fb7a8,0xd9c25a];
var BAD=/(씨발|시발|ㅅㅂ|ㅆㅂ|병신|ㅂㅅ|개새|좆|존나|졸라|지랄|ㅈㄹ|꺼져|닥쳐|죽어|죽을래|섹스|야동|자살|fuck|shit|bitch|sex)/i;

/* ---------- 내 별명(이 폰에만) ---------- */
var ME=(function(){ try{ var d=JSON.parse(localStorage.getItem(KEY)||'{}'); return d&&typeof d==='object'?d:{}; }catch(e){ return {}; } })();
if(typeof ME.nick!=='string'||!ME.nick||ME.nick.length>12) ME.nick='';
if(typeof ME.color!=='number') ME.color=COLORS[Math.floor(Math.random()*COLORS.length)];
if(ME.walk==null) ME.walk=true;
if(!Array.isArray(ME.hid)) ME.hid=[];
function saveMe(){ try{ localStorage.setItem(KEY,JSON.stringify(ME)); }catch(e){} }
function randNick(){ var n; do{ n=ADJ[Math.floor(Math.random()*ADJ.length)]+' '+ANI[Math.floor(Math.random()*ANI.length)]; }while(n===ME.nick); return n; }
function myNick(){ if(!ME.nick){ ME.nick=randNick(); saveMe(); } return ME.nick; }
function clean(s,n){ s=String(s==null?'':s).replace(/[<>\u0000-\u001f]/g,'').trim().slice(0,n); return BAD.test(s.replace(/\s/g,''))?'':s; }

/* ---------- Firebase 잇기 ---------- */
var T={state:'idle',auth:null,db:null,uid:null,user:null,host:false,err:'',failAt:0};
window.TOGETHER=T;
function loadSdk(){
  if(T.sdkP) return T.sdkP;
  T.sdkP=new Promise(function(res,rej){
    if(window.firebase&&firebase.firestore&&firebase.auth) return res();
    var L=['app','auth','firestore'],i=0;
    (function next(){ if(i>=L.length) return res(); var s=document.createElement('script'); s.src='https://www.gstatic.com/firebasejs/'+V+'/firebase-'+L[i]+'-compat.js'; s.async=true; s.onload=function(){ i++; next(); }; s.onerror=function(){ T.sdkP=null; rej({code:'sdk-load'}); }; document.head.appendChild(s); })();
  });
  return T.sdkP;
}
function start(){
  if(T.state==='ready') return Promise.resolve(true);
  if(T.startP) return T.startP;
  if(T.state==='closed'&&Date.now()-T.failAt<30000) return Promise.resolve(false);
  T.state='loading'; refresh();
  T.startP=loadSdk().then(function(){
    if(!firebase.apps.length) firebase.initializeApp(CFG);
    T.auth=firebase.auth(); T.db=firebase.firestore();
    return new Promise(function(res){ var un=T.auth.onAuthStateChanged(function(u){ un(); res(u); }); });
  }).then(function(u){
    if(u) return u;
    return T.auth.signInAnonymously().then(function(c){ return c.user; });
  }).then(function(u){
    T.user=u; T.uid=u.uid;
    return T.db.collection('housePresence').limit(1).get();
  }).then(function(){
    T.state='ready'; T.err=''; T.startP=null;
    T.auth.onAuthStateChanged(function(u){ if(u&&u.uid!==T.uid){ leavePresence(); T.user=u; T.uid=u.uid; T.host=false; checkHost(); refresh(); } });
    checkHost(); refresh(); afterReady(); return true;
  }).catch(function(e){
    T.err=(e&&e.code)||'error'; T.state='closed'; T.failAt=Date.now(); T.startP=null;
    try{ console.info('[로제타의 집 함께하기] 아직 열리지 않았어요:',T.err); }catch(x){}
    refresh(); return false;
  });
  return T.startP;
}
function srvTime(){ return firebase.firestore.FieldValue.serverTimestamp(); }
function checkHost(){
  T.host=false; if(!T.user||T.user.isAnonymous||!T.db) return;
  T.db.collection('houseReports').limit(1).get().then(function(){ T.host=true; refresh(); if(W.open) listenWall(); }).catch(function(){});
}
function hostSignIn(){
  start().then(function(){
    if(!T.auth) return;
    var p=new firebase.auth.GoogleAuthProvider();
    T.auth.signInWithPopup(p).catch(function(e){
      var c=(e&&e.code)||'';
      if(/popup|operation-not-supported|web-storage/.test(c)&&!IN_FRAME) return T.auth.signInWithRedirect(p);
      say('집주인 로그인은 마음숲 틀 밖에서, 사이트 주소를 사파리로 바로 열어 해 주세요');
    });
  });
}

/* ---------- 화면 조각 ---------- */
var css=document.createElement('style');
css.textContent=[
'.tg-sheet{position:absolute;inset:0;z-index:40;display:flex;flex-direction:column;background:radial-gradient(760px 520px at 50% 0%,#24563ef2,#0d2017f7 72%);color:#ffeccb;line-height:1.5;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:14px 14px 28px}',
'.tg-sheet[hidden]{display:none}',
'.tg-head{display:flex;align-items:flex-start;gap:10px;margin-bottom:10px}',
'.tg-head h4{margin:0;font-family:var(--serif);font-size:19px;color:var(--amber2)}',
'.tg-head p{margin:2px 0 0;font-size:13px;color:#ffeccbcc}',
'.tg-head button{margin-left:auto}',
'.tg-sheet button{border:1px solid #e9b45f88;background:#0e241bd9;color:var(--amber2);border-radius:999px;padding:8px 14px;font-weight:800;font-size:13px;min-height:42px;cursor:pointer;font-family:inherit}',
'.tg-sheet button.main{background:var(--amber);color:#2a1d08;border-color:#e9b45f}',
'.tg-sheet button.soft{background:transparent;border-color:#ffeccb44;color:#ffeccbcc;font-weight:700}',
'.tg-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}',
'.tg-note{font-size:12.5px;color:#ffeccbaa;margin:10px 0 0}',
'.tg-msg{font-size:14px;margin:8px 0;padding:10px 12px;border-radius:14px;background:#ffffff12}',
'.tg-nick{font-family:var(--serif);font-weight:900;font-size:17px;color:#fff3d6;padding:6px 12px;border-radius:999px;background:#ffffff14}',
'.tg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:12px;margin-top:6px}',
'.tg-card{background:#fffaf0;color:#3a2e28;border-radius:14px;padding:7px 7px 9px;box-shadow:0 8px 20px #0006;display:flex;flex-direction:column;gap:5px}',
'.tg-card.off{opacity:.55;outline:2px dashed #c96f5e}',
'.tg-card img{width:100%;aspect-ratio:3/4;object-fit:contain;border-radius:9px;background:#f6e8ce;display:block}',
'.tg-card .who{font-weight:900;font-size:13px;color:#6b4a2c}',
'.tg-card .ln{font-size:12.5px;color:#3a2e28;word-break:keep-all}',
'.tg-card .dt{font-size:11px;color:#8a6a4a}',
'.tg-card .bt{display:flex;flex-wrap:wrap;gap:5px;margin-top:2px}',
'.tg-card .bt button{min-height:34px;padding:5px 10px;font-size:12px;background:#f3e4c8;color:#6b4a2c;border-color:#d8bd8f}',
'.tg-card .bt button.warn{background:#c96f5e;color:#fff;border-color:#c96f5e}',
'.tg-big{position:absolute;inset:0;z-index:2;background:#0d2017f2;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:18px;gap:12px}',
'.tg-big img{max-width:100%;max-height:72%;border-radius:14px;box-shadow:0 12px 30px #000a}',
'.tg-preview{width:150px;border-radius:12px;box-shadow:0 8px 22px #0007;display:block;margin:6px 0}',
'.tg-people{list-style:none;margin:8px 0;padding:0;display:flex;flex-direction:column;gap:8px}',
'.tg-people li{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:14px;background:#ffffff10}',
'.tg-people .dot{width:14px;height:14px;border-radius:50%;flex:none}',
'.tg-people .nm{font-weight:900}',
'.tg-people .far{font-size:12px;color:#ffeccbaa}',
'.tg-people button{margin-left:auto}',
'.door-label.tg-name{font-size:12px;padding:5px 11px;min-height:0;background:#fffaf0e6;color:#3a2e28;border-color:#fffaf0;font-family:var(--sans)}',
'.door-label.tg-name.hi::after{content:" 👋 안녕!"}',
'.door-label.tg-wall{background:#5a3a22e6;color:#ffe9c4;border-color:#e9b45f}',
'.play-controls button.tg-hang{background:#2f6b4c;color:#f3f8e8;border-color:#bfe0a8aa}'
].join('\n');
document.head.appendChild(css);
function el(tag,cls,text){ var e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; }
function btn(text,cls,fn){ var b=el('button',cls||'',text); b.type='button'; b.onclick=function(ev){ ev.stopPropagation(); fn(b); }; return b; }
function stage(){ return document.getElementById('stage'); }
function say(t){ var c=document.getElementById('sceneCue'); if(c) c.textContent=t; }
function sheet(id,label){
  var s=document.getElementById(id), st=stage(); if(!st) return null;
  if(!s){ s=el('div','tg-sheet'); s.id=id; s.setAttribute('role','dialog'); s.setAttribute('aria-label',label); s.hidden=true;
    ['pointerdown','pointermove','pointerup','touchstart','wheel'].forEach(function(n){ s.addEventListener(n,function(e){ e.stopPropagation(); },{passive:true}); });
    st.appendChild(s); }
  return s;
}
function closeSheets(){ document.querySelectorAll('.tg-sheet').forEach(function(s){ s.hidden=true; }); W.open=false; stopWallIfIdle(); }
function head(s,title,sub){ var h=el('div','tg-head'),t=el('div'); t.appendChild(el('h4','',title)); if(sub) t.appendChild(el('p','',sub)); h.appendChild(t); h.appendChild(btn('닫기','',function(){ closeSheets(); })); s.appendChild(h); }
function soonMsg(){ return T.state==='loading'?'잠시만요, 함께하는 정원에 잇고 있어요…':'여럿이 함께하는 정원은 곧 열려요. 조금만 기다려 주세요.'; }
function inGarden(){ return typeof H!=='undefined'&&H.zone==='garden'; }
function fmtDate(ts){ try{ var d=ts&&ts.toDate?ts.toDate():null; if(!d) return '방금'; return (d.getMonth()+1)+'월 '+d.getDate()+'일'; }catch(e){ return ''; } }
function nickRow(s,after){
  var r=el('div','tg-row'); r.appendChild(el('span','','내 별명')); var n=el('span','tg-nick',myNick()); r.appendChild(n);
  r.appendChild(btn('다른 별명','soft',function(){ ME.nick=randNick(); saveMe(); n.textContent=ME.nick; if(P.on) writePresence(true); if(after) after(); }));
  s.appendChild(r);
}

/* ---------- 그림일기 벽 ---------- */
var W={open:false,items:{},mine:{},all:{},reports:{},un:[],board:[],conf:null};
function wallList(){
  var m={};
  [W.items,W.mine,W.all].forEach(function(src){ Object.keys(src).forEach(function(k){ m[k]=src[k]; }); });
  return Object.keys(m).sort().map(function(k){ var d=m[k]; d.id=k; return d; }).filter(function(d){
    if(!d||typeof d.img!=='string'||!IMG_RE.test(d.img)) return false;
    if(String(d.emotion).indexOf('방명록')===0) return false; /* 우체통 방명록 메모는 guestbook.js 가 따로 보여 준다 */
    if(T.host) return true;
    if(d.uid===T.uid) return true;
    return d.hidden===false&&ME.hid.indexOf(d.id)<0;
  });
}
function listenWall(){
  stopWall(); if(T.state!=='ready') return;
  var col=T.db.collection('houseExhibit');
  function into(map){ return function(snap){ snap.docChanges().forEach(function(c){ if(c.type==='removed') delete map[c.doc.id]; else map[c.doc.id]=c.doc.data(); }); wallChanged(); }; }
  function bad(){ wallChanged(); }
  W.items={}; W.mine={}; W.all={}; W.reports={};
  W.un.push(col.where('hidden','==',false).limit(30).onSnapshot(into(W.items),bad));
  W.un.push(col.where('uid','==',T.uid).limit(12).onSnapshot(into(W.mine),bad));
  if(T.host){
    W.un.push(col.limit(80).onSnapshot(into(W.all),bad));
    W.un.push(T.db.collection('houseReports').limit(300).onSnapshot(function(snap){ W.reports={}; snap.forEach(function(d){ var it=d.data().item; W.reports[it]=(W.reports[it]||0)+1; }); wallChanged(); },bad));
  }
}
function stopWall(){ W.un.forEach(function(u){ try{ u(); }catch(e){} }); W.un=[]; }
function stopWallIfIdle(){ if(!W.open&&!inGarden()) stopWall(); }
function wallChanged(){ if(W.open) renderWall(); drawBoard(); }
function openWall(){
  var s=sheet('tgWall','정원 그림일기 벽'); if(!s) return;
  document.querySelectorAll('.tg-sheet').forEach(function(x){ x.hidden=x!==s; });
  s.hidden=false; W.open=true; renderWall();
  start().then(function(ok){ if(ok&&!W.un.length) listenWall(); renderWall(); });
}
function renderWall(){
  var s=document.getElementById('tgWall'); if(!s||s.hidden) return;
  var keep=s.scrollTop; s.innerHTML='';
  head(s,'정원 그림일기 벽','로제타의 집에 온 사람들이 걸어 둔 그림일기예요');
  if(T.state!=='ready'){ s.appendChild(el('p','tg-msg',soonMsg())); s.appendChild(el('p','tg-note','오늘 그린 그림일기는 감정방에서 이 폰에 그대로 남아 있어요.')); return; }
  if(T.host) s.appendChild(el('p','tg-msg','집주인으로 보고 있어요. 숨긴 그림과 이상해요 알림 수도 보여요.'));
  var list=wallList();
  if(!list.length){ s.appendChild(el('p','tg-msg','아직 걸린 그림이 없어요. 감정방 그림일기에서 \'정원 벽에도 걸기\'를 눌러 첫 그림을 걸어 보세요.')); }
  var g=el('div','tg-grid');
  list.forEach(function(d){
    var c=el('div','tg-card'+(d.hidden?' off':'')), im=el('img'); im.alt=(d.nick||'')+'의 그림일기'; im.src=d.img; im.loading='lazy';
    im.onclick=function(){ big(d); }; c.appendChild(im);
    c.appendChild(el('div','who',(d.nick||'누군가')+(d.emotion?' · '+d.emotion:'')+(d.uid===T.uid?' (내 그림)':'')));
    if(d.line) c.appendChild(el('div','ln',d.line));
    c.appendChild(el('div','dt',fmtDate(d.at)+(T.host&&W.reports[d.id]?' · 이상해요 '+W.reports[d.id]:'')+(d.hidden?' · 숨김':'')));
    var bt=el('div','bt');
    if(W.conf===d.id){
      bt.appendChild(btn('정말 내릴까요? 내리기','warn',function(){ W.conf=null; T.db.collection('houseExhibit').doc(d.id).delete().then(function(){ delete W.mine[d.id]; delete W.items[d.id]; delete W.all[d.id]; wallChanged(); }).catch(function(){ say('지금은 내리지 못했어요. 잠시 뒤 다시 해 주세요'); }); }));
      bt.appendChild(btn('그만두기','',function(){ W.conf=null; renderWall(); }));
    }else{
      if(d.uid===T.uid||T.host) bt.appendChild(btn(d.uid===T.uid?'내 그림 내리기':'지우기','',function(){ W.conf=d.id; renderWall(); }));
      if(T.host) bt.appendChild(btn(d.hidden?'다시 보이기':'숨기기','',function(){ T.db.collection('houseExhibit').doc(d.id).update({hidden:!d.hidden}).catch(function(){}); }));
      else if(d.uid!==T.uid) bt.appendChild(btn('이상해요','',function(){ report(d.id); }));
    }
    c.appendChild(bt); g.appendChild(c);
  });
  s.appendChild(g);
  s.appendChild(el('p','tg-note','\'이상해요\'를 누르면 그 그림이 내 화면에서 바로 사라지고 집주인에게 알려져요. 이름·전화번호·이메일은 받지 않고, 고른 별명만 보여요.'));
  if(HOST_MODE&&!T.host) s.appendChild(btn('집주인으로 들어가기 (구글)','soft',hostSignIn));
  s.scrollTop=keep;
}
function big(d){
  var s=document.getElementById('tgWall'); if(!s) return; var b=el('div','tg-big'),im=el('img'); im.src=d.img; im.alt=(d.nick||'')+'의 그림일기';
  b.appendChild(im); b.appendChild(el('div','tg-nick',(d.nick||'누군가')+(d.emotion?' · '+d.emotion:''))); if(d.line) b.appendChild(el('p','',d.line));
  b.appendChild(btn('돌아가기','main',function(){ b.remove(); })); b.style.top=s.scrollTop+'px'; s.appendChild(b);
}
function report(id){
  if(ME.hid.indexOf(id)<0){ ME.hid.push(id); if(ME.hid.length>200) ME.hid=ME.hid.slice(-200); saveMe(); }
  wallChanged(); say('그 그림을 숨기고 집주인에게 알렸어요');
  if(T.state==='ready') T.db.collection('houseReports').doc(id+'_'+T.uid).set({item:id,uid:T.uid,at:srvTime()}).catch(function(){});
}
function rid(){ var n=String(9e12-Date.now()); while(n.length<13) n='0'+n; return n+'-'+Math.random().toString(36).slice(2,8); }

/* 감정방 그림일기 종이를 작은 그림으로 */
function captureDiary(){
  if(window.DIARY2) try{ var im2=DIARY2.image(); return IMG_RE.test(im2)&&im2.length<=100000?im2:null; }catch(e){ return null; }
  var c=document.getElementById('diaryCanvas'); if(!c||!c.width) return null;
  var w=c.width,h=c.height,L=typeof dxLayout==='function'?dxLayout(w,h):{px:w*0.07,py:h*0.035,pw:w*0.86,ph:h*0.93},px=L.px,py=L.py,pw=L.pw,ph=L.ph,OW=360,OH=Math.round(OW*ph/pw);
  if(OH>560){ OH=560; }
  var o=document.createElement('canvas'); o.width=OW; o.height=OH; var g=o.getContext('2d');
  g.fillStyle='#f6e8ce'; g.fillRect(0,0,OW,OH); g.drawImage(c,px,py,pw,ph,0,0,OW,OH);
  var q=0.78,d=o.toDataURL('image/jpeg',q);
  while(d.length>100000&&q>0.35){ q-=0.1; d=o.toDataURL('image/jpeg',q); }
  return IMG_RE.test(d)&&d.length<=100000?d:null;
}
function diaryEmpty(){ return typeof DIARY==='undefined'||(!DIARY.emotion&&!DIARY.strokes.length&&!DIARY.stamps.length&&!DIARY.line); }
function addHangButton(){
  var fin=document.getElementById('diaryFinish'); if(!fin||document.getElementById('diaryHang')) return;
  var b=document.createElement('button'); b.type='button'; b.id='diaryHang'; b.className='tg-hang'; b.textContent='정원 벽에도 걸기';
  b.onclick=function(){
    if(diaryEmpty()){ fin.click(); return; }
    var img=captureDiary(), pack={img:img,emotion:clean(DIARY.emotion,8),line:clean(DIARY.line,120),rawLine:DIARY.line};
    fin.click();
    start();
    openHang(pack);
  };
  fin.parentNode.insertBefore(b,fin);
}
function openHang(pack){
  var s=sheet('tgHang','정원 벽에 걸기'); if(!s) return;
  document.querySelectorAll('.tg-sheet').forEach(function(x){ x.hidden=x!==s; }); s.hidden=false;
  var cur='ask';
  function draw(state){
    cur=state; s.innerHTML=''; head(s,'정원 벽에도 걸까요?','오늘 그림일기는 이 폰에 먼저 걸어 두었어요');
    if(pack.img){ var im=el('img','tg-preview'); im.src=pack.img; im.alt='오늘 그린 그림일기'; s.appendChild(im); }
    if(!pack.img){ s.appendChild(el('p','tg-msg','이 그림은 정원 벽에 옮기지 못했어요. 이 폰에는 잘 남아 있어요.')); return; }
    if(state==='done'){
      s.appendChild(el('p','tg-msg','정원 벽에 걸었어요. 정원의 그림일기 벽에서 다른 사람들의 그림과 함께 볼 수 있어요.'));
      var r=el('div','tg-row'); r.appendChild(btn('그림일기 벽 보기','main',function(){ openWall(); })); r.appendChild(btn('닫기','',closeSheets)); s.appendChild(r); return;
    }
    if(T.state!=='ready'&&T.state!=='loading'){ s.appendChild(el('p','tg-msg',soonMsg())); s.appendChild(el('p','tg-note','오늘 그림은 이 폰에 잘 남겨 두었어요. 벽이 열리면 다시 걸어 주세요.')); return; }
    s.appendChild(el('p','tg-msg','정원 벽에 걸면 로제타의 집에 온 다른 사람도 이 그림과 한 줄을 볼 수 있어요. 이름 대신 별명으로 보이고, 언제든 내릴 수 있어요.'));
    if(pack.rawLine&&!pack.line) s.appendChild(el('p','tg-note','한 줄 글은 벽에 옮기지 않았어요. 그림만 걸려요.'));
    nickRow(s);
    var r2=el('div','tg-row');
    r2.appendChild(btn(state==='sending'?'거는 중…':'정원 벽에 걸기','main',function(b){ if(state==='sending') return; send(); }));
    r2.appendChild(btn('이 폰에만 둘게요','',closeSheets)); s.appendChild(r2);
    if(state==='fail') s.appendChild(el('p','tg-msg','지금은 걸지 못했어요. 잠시 뒤 다시 눌러 주세요.'));
  }
  function send(){
    draw('sending');
    start().then(function(ok){
      if(!ok){ draw('closed'); return; }
      return T.db.collection('houseExhibit').doc(rid()).set({uid:T.uid,nick:clean(myNick(),12)||'누군가',emotion:pack.emotion,line:pack.line,img:pack.img,at:srvTime(),hidden:false})
        .then(function(){ draw('done'); }).catch(function(e){ T.err=(e&&e.code)||''; draw('fail'); });
    });
  }
  draw('ask');
  T.onRefresh=function(){ if(!s.hidden&&cur==='ask') draw('ask'); };
}

/* ---------- 정원에서 함께 ---------- */
var P={on:false,others:{},un:null,last:{x:1e9,z:1e9,yaw:0,t:0},hb:0,hi:0,pend:0,av:{},tags:{},scene:null,lastF:0};
var ME_REF=function(){ return T.db.collection('housePresence').doc(T.uid); };
function others(){ var o=P.others,now=Date.now(); return Object.keys(o).filter(function(k){ return now-o[k].seen<45000; }).map(function(k){ return o[k]; }); }
function listenPresence(){
  if(P.un||T.state!=='ready') return;
  P.un=T.db.collection('housePresence').limit(40).onSnapshot(function(snap){
    snap.docChanges().forEach(function(c){
      var id=c.doc.id; if(id===T.uid) return;
      if(c.type==='removed'){ delete P.others[id]; return; }
      var d=c.doc.data(); if(typeof d.x!=='number'||typeof d.z!=='number') return;
      if(!P.others[id]&&d.at&&d.at.toMillis&&Date.now()-d.at.toMillis()>60000) return;
      var o=P.others[id]||(P.others[id]={id:id,cx:d.x,cz:d.z,cy:d.yaw||0,hiAt:0,hi:d.hi||0});
      o.nick=clean(d.nick,12)||'누군가'; o.x=d.x; o.z=d.z; o.yaw=d.yaw||0; o.color=typeof d.color==='number'?d.color:0xe9b45f; o.seen=Date.now();
      if((d.hi||0)>o.hi){ o.hiAt=Date.now(); }
      o.hi=d.hi||0;
    });
    updBtn();
  },function(){ P.un=null; });
}
function stopPresenceListen(){ if(P.un){ try{ P.un(); }catch(e){} P.un=null; } P.others={}; }
function writePresence(force){
  if(!P.on||T.state!=='ready'||typeof H==='undefined'||!H.pos) return;
  var now=Date.now(),x=+H.pos.x.toFixed(2),z=+H.pos.z.toFixed(2),y=+((H.yaw||0)%(Math.PI*2)).toFixed(2);
  var moved=Math.hypot(x-P.last.x,z-P.last.z)>0.3||Math.abs(y-P.last.yaw)>0.5;
  if(!force&&!moved&&now-P.last.t<12000) return;
  if(!force&&now-P.last.t<1500){ if(!P.pend) P.pend=setTimeout(function(){ P.pend=0; writePresence(false); },1500-(now-P.last.t)); return; }
  P.last={x:x,z:z,yaw:y,t:now};
  ME_REF().set({nick:clean(myNick(),12)||'누군가',x:x,z:z,yaw:y,hi:P.hi,color:ME.color,at:srvTime()}).catch(function(){});
}
function joinPresence(){
  if(P.on||!ME.walk||T.state!=='ready'||!inGarden()||document.hidden) return;
  P.on=true; P.last.t=0; writePresence(true);
  clearInterval(P.hb); P.hb=setInterval(function(){ writePresence(false); },4000);
  if(!ME.told){ ME.told=1; saveMe(); say('정원에 함께 있는 사람에게 \''+myNick()+'\'(으)로 보여요. 함께 버튼에서 바꾸거나 끌 수 있어요'); }
}
function leavePresence(){
  if(!P.on) return; P.on=false; clearInterval(P.hb); clearTimeout(P.pend); P.pend=0;
  if(T.db&&T.uid) ME_REF().delete().catch(function(){});
}
function afterReady(){ if(inGarden()){ listenPresence(); joinPresence(); listenWall(); } if(W.open) listenWall(); }
function zoneChanged(){
  if(inGarden()){ start().then(function(ok){ if(ok){ listenPresence(); joinPresence(); if(!W.un.length) listenWall(); } }); }
  else { leavePresence(); stopPresenceListen(); stopWallIfIdle(); }
  refresh();
}
document.addEventListener('visibilitychange',function(){ if(document.hidden) leavePresence(); else if(inGarden()) joinPresence(); });
window.addEventListener('pagehide',leavePresence);
function wave(){ P.hi++; writePresence(true); say('손을 흔들었어요. 정원에 있는 사람들에게 \'안녕!\'이 보여요'); }
function goTo(o){
  if(typeof setPath!=='function'||typeof H==='undefined'||!H.gl){ say(o.nick+'에게 손을 흔들어 보세요'); return; }
  var dx=H.pos.x-o.cx,dz=H.pos.z-o.cz,l=Math.hypot(dx,dz)||1,tx=o.cx+dx/l*1.4,tz=o.cz+dz/l*1.4;
  if(typeof GARDEN!=='undefined'){ tx=Math.max(GARDEN.x1+0.6,Math.min(GARDEN.x2-0.4,tx)); tz=Math.max(GARDEN.z1+0.6,Math.min(GARDEN.z2-0.6,tz)); }
  closeSheets(); setPath([{x:tx,z:tz}],Math.atan2(o.cx-tx,o.cz-tz),-0.05); say(o.nick+'에게 걸어가고 있어요');
}
function openPeople(){
  var s=sheet('tgPeople','정원에서 함께'); if(!s) return;
  document.querySelectorAll('.tg-sheet').forEach(function(x){ x.hidden=x!==s; }); s.hidden=false;
  start().then(function(ok){ if(ok&&inGarden()){ listenPresence(); joinPresence(); } renderPeople(); });
  renderPeople();
}
function renderPeople(){
  var s=document.getElementById('tgPeople'); if(!s||s.hidden) return; s.innerHTML='';
  head(s,'정원에서 함께','지금 정원을 걷고 있는 사람들이에요');
  if(T.state!=='ready'){ s.appendChild(el('p','tg-msg',soonMsg())); var r0=el('div','tg-row'); r0.appendChild(btn('그림일기 벽 보기','',openWall)); s.appendChild(r0); return; }
  nickRow(s,renderPeople);
  var r=el('div','tg-row'); r.appendChild(el('span','',ME.walk?'다른 사람에게 나도 보여요':'지금은 나를 숨기고 있어요'));
  r.appendChild(btn(ME.walk?'나 숨기기':'나도 보이기','soft',function(){ ME.walk=!ME.walk; saveMe(); if(ME.walk) joinPresence(); else leavePresence(); renderPeople(); }));
  s.appendChild(r);
  var L=others(); var ul=el('ul','tg-people');
  if(!L.length) s.appendChild(el('p','tg-msg',inGarden()?'지금은 정원에 나 혼자예요. 누군가 들어오면 이름표가 보여요.':'정원에 나가면 함께 걷는 사람이 보여요.'));
  L.forEach(function(o){ var li=el('li'),dot=el('span','dot'); dot.style.background='#'+('000000'+o.color.toString(16)).slice(-6); li.appendChild(dot); li.appendChild(el('span','nm',o.nick));
    if(typeof H!=='undefined'&&H.pos) li.appendChild(el('span','far',Math.round(Math.hypot(H.pos.x-o.cx,H.pos.z-o.cz))+'걸음쯤'));
    if(inGarden()) li.appendChild(btn('옆으로 가기','',function(){ goTo(o); })); ul.appendChild(li); });
  if(L.length) s.appendChild(ul);
  var r2=el('div','tg-row'); if(inGarden()&&ME.walk) r2.appendChild(btn('손 흔들기','main',function(){ wave(); renderPeople(); })); r2.appendChild(btn('그림일기 벽 보기','',openWall)); s.appendChild(r2);
  s.appendChild(el('p','tg-note','이름·전화번호·이메일은 받지 않아요. 고른 별명과 정원 안에서 서 있는 자리만 함께 보여요. 정원을 나가면 바로 사라져요.'));
}

/* ---------- 정원 단추 ---------- */
function addGardenButtons(){
  var bar=document.getElementById('gardenBar'); if(!bar||document.getElementById('tgBtnPeople')) return;
  var IC={p:'<circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M3 20c0-4 2.5-6 5-6s5 2 5 6M13.5 19c.3-3 1.6-4.6 3.3-4.6 2 0 3.6 1.6 3.6 4.6"/>',w:'<rect x="4" y="4" width="16" height="13" rx="2"/><path d="M8 21l4-4 4 4M8 11l2.5-2.5L13 11l2-2 2 2"/>'};
  function mk(id,ic,label,fn){ var b=document.createElement('button'); b.type='button'; b.id=id; b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+ic+'</svg><span></span>'; b.querySelector('span').textContent=label; b.onclick=function(e){ e.stopPropagation(); if(typeof toggleDrawer==='function') toggleDrawer(false); fn(); }; bar.appendChild(b); return b; }
  mk('tgBtnPeople',IC.p,'함께 걷기',openPeople); mk('tgBtnWall',IC.w,'그림일기 벽',openWall);
  refresh();
}
function updBtn(){
  var b=document.getElementById('tgBtnPeople');
  if(b){ var n=others().length; b.querySelector('span').textContent=T.state==='ready'?(n?'함께 '+(n+1)+'명':'함께 걷기'):'함께 걷기'; b.classList.toggle('on',T.state==='ready'&&n>0); }
}
function refresh(){
  updBtn(); renderPeople(); if(W.open) renderWall();
  if(T.onRefresh) T.onRefresh();
}

/* ---------- 3D: 다른 사람 모습, 이름표, 그림일기 벽 ---------- */
var BOARD={x:-15.6,z:-2.4};
BOARD.yaw=Math.atan2(-13.6-BOARD.x,1.5-BOARD.z);
function scene(){ return typeof H!=='undefined'&&H.gl&&H.garden&&H.garden.g?H.garden.g:null; }
function makeAvatar(color){
  var g=new THREE.Group(),bm=new THREE.MeshStandardMaterial({color:color,roughness:0.7}),sk=new THREE.MeshStandardMaterial({color:0xf6dcc4,roughness:0.8});
  var body=THREE.CapsuleGeometry?new THREE.CapsuleGeometry(0.21,0.5,6,14):new THREE.CylinderGeometry(0.18,0.24,0.9,14);
  var b=new THREE.Mesh(body,bm); b.position.y=0.62; g.add(b);
  var hd=new THREE.Mesh(new THREE.SphereGeometry(0.17,18,14),sk); hd.position.y=1.18; g.add(hd);
  var em=new THREE.MeshBasicMaterial({color:0x2a1d14});
  [-0.06,0.06].forEach(function(x){ var e=new THREE.Mesh(new THREE.SphereGeometry(0.022,8,6),em); e.position.set(x,1.2,0.155); g.add(e); });
  var hat=new THREE.Mesh(new THREE.ConeGeometry(0.16,0.2,16),bm); hat.position.y=1.38; g.add(hat);
  var sh=new THREE.Mesh(new THREE.CircleGeometry(0.3,20),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.22,depthWrite:false})); sh.rotation.x=-Math.PI/2; sh.position.y=0.02; g.add(sh);
  return g;
}
var BT={c:null,tex:null,mesh:null,imgs:{},key:''};
function buildBoard(root){
  if(BT.root===root) return; BT.root=root; BT.key='';
  var c=document.createElement('canvas'); c.width=1024; c.height=704; BT.c=c;
  var t=new THREE.CanvasTexture(c); if('colorSpace' in t) t.colorSpace=THREE.SRGBColorSpace; BT.tex=t;
  var g=new THREE.Group(); g.position.set(BOARD.x,0,BOARD.z); g.rotation.y=BOARD.yaw;
  var wood=new THREE.MeshStandardMaterial({color:0x8a5f36,roughness:0.8});
  var face=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.79),new THREE.MeshStandardMaterial({map:t,roughness:0.9})); face.position.set(0,1.55,0.045); g.add(face);
  var back=new THREE.Mesh(new THREE.BoxGeometry(2.74,1.93,0.08),wood); back.position.set(0,1.55,0); back.castShadow=true; g.add(back);
  [-1.3,1.3].forEach(function(x){ var p=new THREE.Mesh(new THREE.BoxGeometry(0.11,2.6,0.11),wood); p.position.set(x,1.3,-0.02); p.castShadow=true; g.add(p); });
  var roof=new THREE.Mesh(new THREE.BoxGeometry(2.95,0.09,0.36),new THREE.MeshStandardMaterial({color:0xb75a44,roughness:0.8})); roof.position.set(0,2.62,0.06); roof.rotation.x=0.18; g.add(roof);
  root.add(g); BT.g=g; H.shadowDirty=3;
  /* 걸어서 통과하지 않게 */
  try{ var O=H.occ&&H.occ.garden; if(O&&!O.tgBoard){ O.tgBoard=1; var cs=Math.cos(BOARD.yaw),sn=Math.sin(BOARD.yaw),cell=(GARDEN.x2-GARDEN.x1)/O.nx;
    for(var j=0;j<O.nz;j++) for(var i=0;i<O.nx;i++){ var wx=O.x0+(i+0.5)*cell-BOARD.x,wz=O.z0+(j+0.5)*cell-BOARD.z,lx=wx*cs-wz*sn,lz=wx*sn+wz*cs; if(Math.abs(lx)<1.55&&Math.abs(lz)<0.38) O.a[j*O.nx+i]=1; } } }catch(e){}
  drawBoard(true);
}
function rr(q,x,y,w,h,r){ q.beginPath(); q.moveTo(x+r,y); q.arcTo(x+w,y,x+w,y+h,r); q.arcTo(x+w,y+h,x,y+h,r); q.arcTo(x,y+h,x,y,r); q.arcTo(x,y,x+w,y,r); q.closePath(); }
function drawBoard(force){
  if(!BT.c) return; var list=wallList().filter(function(d){ return d.hidden===false; }).slice(0,6);
  var key=T.state+'|'+list.map(function(d){ return d.id; }).join(','); if(!force&&key===BT.key) return; BT.key=key;
  var q=BT.c.getContext('2d'),w=BT.c.width,h=BT.c.height;
  q.fillStyle='#b9895a'; q.fillRect(0,0,w,h); for(var i=0;i<1400;i++){ q.fillStyle=i%2?'rgba(255,240,210,.10)':'rgba(90,50,20,.10)'; q.fillRect((i*137)%w,(i*271)%h,3+(i%4),2); }
  q.fillStyle='#fffaf0'; rr(q,312,18,400,62,30); q.fill(); q.fillStyle='#5a3a22'; q.textAlign='center'; q.textBaseline='middle'; q.font='900 34px "Noto Serif KR",serif'; q.fillText('함께 보는 그림일기 벽',512,50);
  if(!list.length){ q.fillStyle='#fffaf0'; q.font='700 34px "Noto Sans KR",sans-serif'; q.fillText(T.state==='ready'?'첫 그림일기를 걸어 주세요':'곧 함께 걸 수 있어요',512,380); q.font='600 24px "Noto Sans KR",sans-serif'; q.fillText('감정방 그림일기 → 정원 벽에도 걸기',512,436); }
  list.forEach(function(d,k){
    var col=k%3,row=Math.floor(k/3),cx=190+col*322,cy=250+row*300,pw=210,ph=262,a=((k*37)%7-3)*0.02;
    q.save(); q.translate(cx,cy); q.rotate(a); q.fillStyle='rgba(0,0,0,.28)'; q.fillRect(-pw/2+6,-ph/2+8,pw,ph); q.fillStyle='#fffaf0'; q.fillRect(-pw/2,-ph/2,pw,ph);
    var im=BT.imgs[d.id]; if(!im){ im=BT.imgs[d.id]=new Image(); im.onload=function(){ drawBoard(true); BT.tex.needsUpdate=true; }; im.src=d.img; }
    if(im.complete&&im.naturalWidth) q.drawImage(im,-pw/2+10,-ph/2+10,pw-20,ph-52);
    q.fillStyle='#5a3a22'; q.font='800 20px "Noto Sans KR",sans-serif'; q.fillText((d.nick||'').slice(0,10),0,ph/2-21);
    q.fillStyle='#c96f5e'; q.beginPath(); q.arc(0,-ph/2+4,9,0,7); q.fill(); q.restore();
  });
  BT.tex.needsUpdate=true;
}
function tagFor(map,id,cls,text,fn){
  var dl=document.getElementById('doorLayer'); if(!dl) return null; var e=map[id];
  if(!e||!e.isConnected){ e=document.createElement('button'); e.type='button'; e.className='door-label '+cls; e.style.display='none'; e.onclick=function(ev){ ev.stopPropagation(); if(!H.dragMoved) fn(); }; dl.appendChild(e); map[id]=e; }
  if(e.textContent!==text) e.textContent=text; return e;
}
function frame(){
  var now=performance.now(),dt=Math.min(0.1,(now-(P.lastF||now))/1000); P.lastF=now;
  var root=scene(), on=root&&inGarden();
  if(root) buildBoard(root);
  if(on) writePresence(false);
  var seen={};
  others().forEach(function(o){
    seen[o.id]=1;
    var k=Math.min(1,dt*3.2); o.cx+=(o.x-o.cx)*k; o.cz+=(o.z-o.cz)*k; var dy=((o.yaw-o.cy)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI; o.cy+=dy*Math.min(1,dt*4);
    if(!root) return;
    var a=P.av[o.id]; if(!a||a.root!==root){ if(a&&a.g.parent) a.g.parent.remove(a.g); a=P.av[o.id]={g:makeAvatar(o.color),root:root,ph:Math.random()*6}; root.add(a.g); }
    var mv=Math.hypot(o.x-o.cx,o.z-o.cz)>0.05,hi=Date.now()-o.hiAt<3000; a.ph+=dt*(mv?9:1.5);
    a.g.visible=!!on; a.g.position.set(o.cx,(mv?Math.abs(Math.sin(a.ph))*0.05:0)+(hi?Math.abs(Math.sin(a.ph*2.4))*0.16:0),o.cz); a.g.rotation.y=o.cy;
    var t=tagFor(P.tags,o.id,'tg-name',o.nick,function(){ goTo(o); });
    if(t){ t.classList.toggle('hi',hi); var d=Math.hypot(H.pos.x-o.cx,H.pos.z-o.cz); projectPoint(o.cx,1.78,o.cz,t,!!on&&d<26&&d>0.4); }
  });
  Object.keys(P.av).forEach(function(id){ if(!seen[id]){ var a=P.av[id]; if(a.g.parent) a.g.parent.remove(a.g); delete P.av[id]; } });
  Object.keys(P.tags).forEach(function(id){ if(!seen[id]){ var e=P.tags[id]; if(e&&e.parentNode) e.parentNode.removeChild(e); delete P.tags[id]; } });
  if(root&&typeof H!=='undefined'){ var wt=tagFor(W,'tagEl','tg-wall','그림일기 벽 · 모두의 그림 보기',openWall); if(wt){ var d2=Math.hypot(H.pos.x-BOARD.x,H.pos.z-BOARD.z); projectPoint(BOARD.x,2.95,BOARD.z,wt,!!on&&d2<14&&d2>1.0&&!(H.garden&&(H.garden.mode||H.garden.water))); } }
}
setInterval(function(){ if(others().length!==P.n){ P.n=others().length; refresh(); } },5000);

/* ---------- 원래 집 코드에 잇기 ---------- */
function wrap(name,after){ var f=window[name]; if(typeof f!=='function') return; window[name]=function(){ var r=f.apply(this,arguments); try{ after.apply(this,arguments); }catch(e){ try{ console.warn('[together]',name,e); }catch(x){} } return r; }; }
wrap('renderStage',function(){ addHangButton(); W.tagEl=null; P.tags={}; setTimeout(addGardenButtons,0); });
wrap('buildLabels',function(){ addGardenButtons(); W.tagEl=null; P.tags={}; });
wrap('projectLabels',frame);
var lastZone=null; wrap('updateZone',function(){ var z=typeof H!=='undefined'?H.zone:null; if((z==='garden')!==(lastZone==='garden')){ lastZone=z; zoneChanged(); } else lastZone=z; });
wrap('closeRoom',function(){ leavePresence(); stopPresenceListen(); closeSheets(); });
if(typeof renderGardenBody==='function'){ wrap('renderGardenBody',function(){ var body=document.getElementById('roomBody'); if(!body||document.getElementById('tgGardenLinks')) return; var r=el('div','tg-row'); r.id='tgGardenLinks'; r.style.margin='18px 0 4px';
  var b1=btn('함께 걷는 사람 보기','',openPeople), b2=btn('정원 그림일기 벽 보기','',openWall); [b1,b2].forEach(function(b){ b.className='item-chip'; r.appendChild(b); }); var h4=body.querySelector('h4'); if(h4) body.insertBefore(r,h4); else body.appendChild(r); }); }
if(document.getElementById('diaryFinish')) addHangButton();
if(document.getElementById('gardenBar')) addGardenButtons();
if(HOST_MODE) start();
T.open={wall:openWall,people:openPeople,start:start};
/* 우체통 방명록(guestbook.js)이 같은 별명·거르기·알림을 씁니다 */
T.kit={clean:clean,srvTime:srvTime,report:report,me:ME,hostMode:HOST_MODE,hostSignIn:hostSignIn,imgRe:IMG_RE};
/* 찻자리 채팅(teachat.js)이 같은 별명을 씁니다 */
T.nick=myNick; T.newNick=function(){ ME.nick=randNick(); saveMe(); if(P.on) writePresence(true); refresh(); return ME.nick; };
})();

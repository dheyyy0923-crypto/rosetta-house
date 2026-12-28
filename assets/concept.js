/* 로제타의 집 — 관념방: 나만의 감정과 마음 사전 (12-28)
   감각이 오래 머물면 감정이 되고, 감정이 추상되면 관념이 된다.
   1. 모으기: 감각방에서 지은 말과 감정방의 서사(공간·인물·사건·감정·색)를 가져온다
   2. 모양과 색: 가베 모양에 그 색을 입혀 겹치면 나만의 감정 모양이 된다
   3. 뜻: 낱말과 뜻을 내 말로 적는다   4. 마음 사전: 한 쪽씩 모여 내 책이 된다
   예전 '관념 사전'(CONCEPT_KEY)에 넣은 쪽도 그대로 펼쳐진다. */
(function(){
if(typeof CONCEPT_KEY==='undefined') return;
var SH=[['sphere','구','둥글게 굴러가요'],['cube','정육면체','단단히 머물러요'],['cylinder','원기둥','한쪽으로 흘러가요'],['prism','삼각기둥','콕 찌르는 모서리가 있어요'],['plank','직육면체','다른 마음에 다리를 놓아요']];
var PAL=['#1f2430','#b1432f','#cf7532','#d8a531','#93a044','#3f7f5e','#3b8b96','#41689a','#7b5b93','#c08a95'];
var E=blank(),page=0,step=0,C={drag:null,sel:-1,t:0,flip:0};
function blank(){ return {name:'',emo:'',word:'',when:'',meta:'',tells:'',scene:'',pieces:[],col:'#41689a',al:.75,from:-1}; }
function $(i){ return document.getElementById(i); }
function hint(t){ var e=$('cxHint'); if(e) e.textContent=t; }
function list(){ return rpLoad(CONCEPT_KEY); }
var css=document.createElement('style'); css.textContent=
'.play-panel[data-play="concept"]{background:radial-gradient(900px 600px at 30% 0,#2c3a4c,#14181f 75%)}.play-panel[data-play="concept"] .play-head p{font-family:var(--serif);font-size:15px}'+
'.cx-src{display:flex;flex-direction:column;gap:8px}.play-controls .cx-src button{border-radius:10px;border:1px solid #ffffff33;background:#ffffff0d;color:#f6efe2;text-align:left;font-weight:500;line-height:1.55;padding:10px 13px;display:grid;grid-template-columns:14px 1fr;gap:10px;align-items:start}.play-controls .cx-src button.on{background:#f6efe2;color:#1b1f27}.cx-src i{width:14px;height:14px;border-radius:50%;margin-top:4px}.cx-src b{font-family:var(--serif)}'+
'.cx-hsl{display:flex;flex-direction:column;gap:2px}.cx-hsl label{display:flex;align-items:center;gap:10px;color:#f6efe2;font-size:13px}.cx-hsl label span{flex:none;width:30px}.cx-hsl input{flex:1;min-width:0;height:30px;-webkit-appearance:none;appearance:none;background:none}.cx-hsl input::-webkit-slider-runnable-track{height:10px;border-radius:99px;background:var(--tr,#888)}.cx-hsl input::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;border-radius:50%;background:#f6efe2;border:2px solid #1b1f27;margin-top:-6px;box-shadow:0 2px 6px #0008}.cx-hsl input::-moz-range-track{height:10px;border-radius:99px;background:var(--tr,#888)}.cx-hsl input::-moz-range-thumb{width:18px;height:18px;border-radius:50%;background:#f6efe2;border:2px solid #1b1f27}'+
'.cx-shapes{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.play-controls .cx-shapes button{border-radius:10px;border:1px solid #ffffff2e;background:#ffffff0d;color:#f6efe2;padding:6px 1px;font-size:11.5px;font-weight:600;min-height:62px}.cx-shapes canvas{display:block;margin:0 auto 2px;width:34px;height:34px}';
document.head.appendChild(css);
conceptPanelHtml=function(){
  function f(id,t,s,ph,n){ return '<label class="dy-f"><b>'+t+'<small>'+s+'</small></b><input id="'+id+'" type="text" autocomplete="off" maxlength="'+n+'" placeholder="'+ph+'"></label>'; }
  return '<div class="play-panel" data-play="concept" hidden role="dialog" aria-label="나만의 감정과 마음 사전"><div class="play-head"><div><h4>나의 마음 사전</h4><p>감각은 감정이 되고, 감정은 관념이 된다</p></div><button type="button" data-close-play>닫기</button></div>'+
  '<div class="play-stage"><canvas id="conceptCanvas" aria-label="색과 가베 모양을 겹쳐 만드는 나만의 감정"></canvas></div><div class="play-controls dy"><div class="dy-steps" role="tablist">'+['모으기','모양과 색','뜻','사전'].map(function(t,i){ return '<button type="button" role="tab" data-cx-step="'+i+'">'+t+'</button>'; }).join('')+'</div><span class="play-hint" id="cxHint" aria-live="polite"></span>'+
  '<div class="dy-pane" data-cx-pane="0"><div class="cx-src" id="cxSrc"></div><div class="dy-go"><button type="button" class="dy-main" data-cx-go="1" style="margin-left:auto">모양 만들기</button></div></div>'+
  '<div class="dy-pane" data-cx-pane="1" hidden><div class="dy-pal" id="cxCols" role="group" aria-label="팔레트에서 색 고르기"></div><div class="cx-hsl">'+[['cxHue','색상',0,360],['cxSat','채도',0,100],['cxLit','명도',8,92]].map(function(r){ return '<label><span>'+r[1]+'</span><input type="range" id="'+r[0]+'" min="'+r[2]+'" max="'+r[3]+'" aria-label="'+r[1]+' 조절"></label>'; }).join('')+'</div><div class="cx-shapes">'+SH.map(function(s){ return '<button type="button" data-cx-shape="'+s[0]+'"><canvas width="68" height="68" data-cx-ic="'+s[0]+'"></canvas>'+s[1]+'</button>'; }).join('')+'</div><div class="dy-go"><button type="button" id="cxBig">크게</button><button type="button" id="cxSmall">작게</button><button type="button" id="cxTurn">돌리기</button><button type="button" id="cxDel">빼기</button><button type="button" class="dy-main" data-cx-go="2">뜻 붙이기</button></div></div>'+
  '<div class="dy-pane" data-cx-pane="2" hidden>'+f('cxName','낱말','이 마음의 이름','빈 의자 마음',16)+f('cxWhen','찾아오는 때','언제','늦은 버스를 기다릴 때',30)+f('cxMeta','닮은 것','무엇 같은가','식어 가는 찻잔',24)+'<div class="dy-go"><button type="button" data-cx-go="1" style="margin-left:0">이전</button><button type="button" class="play-finish" id="cFinish">사전에 넣기</button></div></div>'+
  '<div class="dy-pane" data-cx-pane="3" hidden><div class="dy-go"><button type="button" id="cxPrev">앞 쪽</button><button type="button" id="cxNext">다음 쪽</button><button type="button" id="cxEdit">고치기</button><button type="button" id="cxRm">빼기</button></div><div class="dy-go"><button type="button" id="cxBack">이 낱말이 시작된 방으로</button><button type="button" class="dy-main" id="cxNew">새 낱말</button></div></div></div></div>';
};
/* ---------- 가베 모양 ---------- */
function sc(h,f){ return shade(h,f); }
function piece(g,p,u,o){
  var s=u*.17*(p.s||1),c=p.c; g.save(); g.translate(p.x,p.y); g.rotate(p.r||0); g.globalAlpha=(p.a==null?.75:p.a)*(o||1); g.lineJoin='round'; var gr,k=.36;
  function poly(P,f){ g.fillStyle=f; g.beginPath(); P.forEach(function(q){ g.lineTo(q[0]*s,q[1]*s); }); g.closePath(); g.fill(); }
  function lin(a,b,x0,y0,x1,y1){ gr=g.createLinearGradient(x0*s,y0*s,x1*s,y1*s); gr.addColorStop(0,a); gr.addColorStop(1,b); return gr; }
  if(p.k==='sphere'){ gr=g.createRadialGradient(-s*.35,-s*.4,s*.05,0,0,s); gr.addColorStop(0,sc(c,1.55)); gr.addColorStop(.45,c); gr.addColorStop(1,sc(c,.58)); g.fillStyle=gr; g.beginPath(); g.arc(0,0,s,0,7); g.fill(); }
  else if(p.k==='cylinder'){ g.fillStyle=lin(sc(c,1.25),sc(c,.6),-.75,0,.75,0); g.beginPath(); g.ellipse(0,s*.8,s*.75,s*.26,0,0,Math.PI); g.lineTo(-s*.75,-s*.8); g.ellipse(0,-s*.8,s*.75,s*.26,0,Math.PI,0,true); g.closePath(); g.fill(); g.fillStyle=sc(c,1.35); g.beginPath(); g.ellipse(0,-s*.8,s*.75,s*.26,0,0,7); g.fill(); }
  else if(p.k==='prism'){ poly([[-.95,.75],[-.05,-.95],[.62,.75]],lin(sc(c,1.3),c,-.6,-.9,.2,.7)); poly([[-.05,-.95],[.42,-1.05],[1.12,.5],[.62,.75]],lin(sc(c,.78),sc(c,.55),0,-1,.8,.7)); }
  else { var W=p.k==='plank'?1.5:.85,H2=p.k==='plank'?.5:.85; poly([[-W,-H2+k*.5],[W-k,-H2+k*.5],[W-k,H2+k*.5],[-W,H2+k*.5]],lin(sc(c,1.18),sc(c,.92),-W,-H2,W,H2)); poly([[-W,-H2+k*.5],[-W+k,-H2-k*.5],[W,-H2-k*.5],[W-k,-H2+k*.5]],sc(c,1.42)); poly([[W-k,-H2+k*.5],[W,-H2-k*.5],[W,H2-k*.5],[W-k,H2+k*.5]],sc(c,.64)); }
  g.restore();
}
function group(g,P,cx,cy,u,t,o){ P.forEach(function(p,i){ g.save(); g.globalCompositeOperation='multiply'; var fl=reducedMotion?0:Math.sin(t*.8+i*1.7)*.006; piece(g,{k:p.k,c:p.c,a:p.a,s:p.s,r:p.r,x:cx+(p.x)*u,y:cy+(p.y+fl)*u},u,o); g.restore(); }); }
function paper(g,x,y,w,h,d){ g.save(); g.shadowColor='rgba(0,0,0,.5)'; g.shadowBlur=26*d; g.shadowOffsetY=10*d; g.fillStyle='#f7f1e4'; g.fillRect(x,y,w,h); g.restore(); var q=g.createLinearGradient(x,0,x+w,0); q.addColorStop(0,'rgba(120,95,60,.14)'); q.addColorStop(.06,'rgba(120,95,60,0)'); q.addColorStop(1,'rgba(120,95,60,.05)'); g.fillStyle=q; g.fillRect(x,y,w,h); }
function T(g,s,x,y,px,wt,col,al){ g.font=wt+' '+px+'px "Noto Serif KR",serif'; g.textAlign=al||'left'; g.textBaseline='alphabetic'; g.fillStyle=col; g.fillText(s,x,y); }
function entryPage(g,e,x,y,w,h,d,t,n){
  var u=Math.min(w,h),m=u*.08,ink='#221e2a',px=x+m,W=w-m*2,wide=w>h*1.15,yy; paper(g,x,y,w,h,d);
  var P=e.pieces&&e.pieces.length?e.pieces:e.shape?[{k:e.shape,c:EMO.color(e.emo),a:.85,s:1.25,x:0,y:0}]:[]; var gx=wide?x+w*.73:x+w/2,gy=wide?y+h*.46:y+h*.24,gu=wide?u*.95:u*.72; group(g,P,gx,gy,gu,t,1);
  if(wide) W=w*.48-m; yy=wide?y+h*.2:y+h*.50; var nm=e.name||e.emo||'이름 없는 마음',fs=u*.095; g.font='900 '+fs+'px "Noto Serif KR",serif'; while(g.measureText(nm).width>W&&fs>u*.05){ fs*=.94; g.font='900 '+fs+'px "Noto Serif KR",serif'; } T(g,nm,px,yy,fs,900,ink); var nw=g.measureText(nm).width; if(e.emo&&e.name&&nw+u*.2<W) T(g,e.emo,px+nw+u*.03,yy,u*.036,500,sc(EMO.color(e.emo),.75)); yy+=u*.05;
  g.strokeStyle='rgba(34,30,42,.35)'; g.lineWidth=d; g.beginPath(); g.moveTo(px,yy-u*.015); g.lineTo(px+W,yy-u*.015); g.stroke(); yy+=u*.045;
  function lines(s,f,max,col){ g.font='500 '+f+'px "Noto Serif KR",serif'; conceptWrapLong(g,s,W).slice(0,max).forEach(function(r){ T(g,r,px,yy,f,500,col||ink); yy+=f*1.6; }); yy+=u*.012; }
  var w1=(e.when||'').trim(),m1=(e.meta||'').trim().replace(/\s*(같아요|같은|같다)$/,''),def=(w1?w1.replace(/\s*때$/,'')+' 때 찾아오는':'')+(m1?(w1?', ':'')+m1+' 같은 마음':w1?' 마음':''); if(def) lines(def+'.',u*.043,3);
  if(e.scene) lines('“'+e.scene+'”',u*.034,3,'#6a5f52'); var f2=[e.word?'감각 「'+e.word+'」':'',e.emo?'감정 '+e.emo:'','관념 '+nm].filter(Boolean).join('  →  '); g.font='700 '+u*.027+'px "Noto Serif KR",serif'; T(g,conceptWrapLong(g,f2,w-m*2-u*.06)[0],px,y+h-m*.7,u*.027,700,'#6a5f52'); if(n) T(g,n,x+w-m,y+h-m*.7,u*.027,500,'#6a5f52','right');
}
function batch(w){ return rpBatchim(w.trim()); }
function box(w,h){ var a=step===3?(w>h*1.3?1.5:.78):Math.max(.8,Math.min(1.5,w/h)),m=Math.min(w,h)*.04,W=w-m*2,Hh=h-m*2; if(W/Hh>a) W=Hh*a; else Hh=W/a; return {x:(w-W)/2,y:(h-Hh)/2,w:W,h:Hh}; }
function frame(dt,t){
  var c=$('conceptCanvas'); if(!c) return; var sz=playSize(c),g=c.getContext('2d'),w=sz.w,h=sz.h,d=sz.dpr,B=box(w,h),u=Math.min(B.w,B.h); C.B=B; C.u=u; C.flip=Math.max(0,C.flip-dt*2.4);
  g.setTransform(1,0,0,1,0,0); g.globalAlpha=1; var bg=g.createLinearGradient(0,0,0,h); bg.addColorStop(0,'#2c3a4c'); bg.addColorStop(1,'#14181f'); g.fillStyle=bg; g.fillRect(0,0,w,h);
  if(step===3){ var L=list(); if(!L.length){ paper(g,B.x,B.y,B.w,B.h,d); T(g,'아직 비어 있는 사전',w/2,h/2,u*.06,900,'#221e2a','center'); T(g,'첫 낱말을 만들어 보세요',w/2,h/2+u*.075,u*.038,500,'#5b5260','center'); return; } page=Math.max(0,Math.min(L.length-1,page));
    for(var k=Math.min(3,L.length-1);k>0;k--){ g.fillStyle='#e6dcc8'; g.fillRect(B.x+k*4*d,B.y+k*3*d,B.w,B.h); } var fl=C.flip; g.save(); if(fl>0){ g.translate(B.x,0); g.scale(Math.max(.02,Math.cos(fl*Math.PI/2)),1); g.translate(-B.x,0); } entryPage(g,L[page],B.x,B.y,B.w,B.h,d,t,(page+1)+' / '+L.length); g.restore(); return; }
  if(step===2){ save2(); entryPage(g,E,B.x,B.y,B.w,B.h,d,t); return; }
  paper(g,B.x,B.y,B.w,B.h,d);
  if(!E.pieces.length){ /* 감각 → 감정 → 관념 이 점점 또렷한 모양이 되는 안내 */
    var X=[B.x+B.w*.2,B.x+B.w*.5,B.x+B.w*.8],cy=h/2-u*.03,r=u*.10; for(var i=0;i<46;i++){ var a=i*2.4+t*.12,q=r*1.2*Math.sqrt(i/46); g.fillStyle=E.word||step===0?'rgba(177,67,47,.55)':'rgba(120,100,80,.4)'; g.beginPath(); g.arc(X[0]+Math.cos(a)*q+Math.sin(t+i)*2*d,cy+Math.sin(a)*q,1.7*d,0,7); g.fill(); }
    g.fillStyle=E.emo?EMO.color(E.emo):'#9b86ab'; g.globalAlpha=.6; g.beginPath(); for(i=0;i<=40;i++){ a=i/40*6.283; q=r*(1+.16*Math.sin(a*3+t)+.08*Math.sin(a*5-t*1.3)); g.lineTo(X[1]+Math.cos(a)*q,cy+Math.sin(a)*q); } g.fill(); g.globalAlpha=1; piece(g,{k:'cube',c:'#41689a',a:.9,s:.62,x:X[2],y:cy},u,1);
    [['감각',E.word?'「'+E.word+'」':'몸에 닿은 것'],['감정',E.emo||'서사에 담긴 것'],['관념','모양과 뜻을 얻은 것']].forEach(function(o,j){ T(g,o[0],X[j],cy+u*.23,u*.048,900,'#221e2a','center'); g.font='500 '+u*.031+'px "Noto Serif KR",serif'; T(g,conceptWrapLong(g,o[1],B.w*.3)[0],X[j],cy+u*.285,u*.031,500,'#5b5260','center'); }); g.strokeStyle='rgba(34,30,42,.4)'; g.lineWidth=1.2*d; [0,1].forEach(function(j){ g.beginPath(); g.moveTo(X[j]+r*1.5,cy); g.lineTo(X[j+1]-r*1.5,cy); g.stroke(); });
    return; }
  group(g,E.pieces,w/2,h/2,u,t,1); if(step===1&&C.sel>=0&&E.pieces[C.sel]){ var p=E.pieces[C.sel]; g.strokeStyle='rgba(34,30,42,.45)'; g.setLineDash([4*d,5*d]); g.lineWidth=1.3*d; g.beginPath(); g.arc(w/2+p.x*u,h/2+p.y*u,u*.17*p.s*1.45,0,7); g.stroke(); g.setLineDash([]); }
}
drawConcept=function(){ pxRun('concept',frame); }; conceptSync=drawConcept; conceptChips=function(){}; renderConceptBook=function(){}; conceptFromDiary=function(){ return true; };
var ID={cxName:'name',cxWhen:'when',cxMeta:'meta'};
function save2(){ }
function show(n){ step=n; var p=document.querySelector('.play-panel[data-play="concept"]'); if(!p) return; p.querySelectorAll('[data-cx-step]').forEach(function(b){ var on=+b.dataset.cxStep===n; b.classList.toggle('on',on); b.setAttribute('aria-selected',on); }); p.querySelectorAll('[data-cx-pane]').forEach(function(b){ b.hidden=+b.dataset.cxPane!==n; }); hint(['앞의 방에서 남긴 것을 골라 오세요. 빈손으로 시작해도 괜찮아요','색을 고르고 모양을 눌러 겹쳐 보세요. 끌어서 옮길 수 있어요','낱말과 찾아오는 때, 닮은 것을 적어 보세요','내가 지은 낱말이 한 쪽씩 모여요'][n]); if(n===0) src(); if(n===1) cols(); if(n===2) Object.keys(ID).forEach(function(k){ $(k).value=E[ID[k]]||''; }); if(n===3){ var L=list().length; ['cxPrev','cxNext','cxEdit','cxRm','cxBack'].forEach(function(k){ $(k).disabled=!L; $(k).style.opacity=L?1:.4; }); } p.querySelector('.play-controls').scrollTop=0; }
function src(){
  var x=$('cxSrc'),S=rpLoad('rosetta-house:sense-memo:v1').slice(-3).reverse(),D=rpLoad(DIARY_BOOK_KEY).slice(-3).reverse(); x.innerHTML=''; if(DIARY.emotion&&!D.length) D=[{e:DIARY.emotion,t:DIARY.line,ev:DIARY.event,c:DIARY.color}];
  function add(col,h,on,f){ var b=document.createElement('button'); b.type='button'; b.className=on?'on':''; b.innerHTML='<i style="background:'+col+'"></i><span>'+h+'</span>'; b.onclick=function(){ f(); src(); try{ pxTone(440,.25,.03,'sine'); }catch(e){} }; x.appendChild(b); }
  S.forEach(function(m){ var s=SENSES.filter(function(q){ return m[q.id]; })[0]; var w=m.t||(s?m[s.id]:''); if(!w) return; var c=(SENSES.filter(function(q){ return q.id===m.best; })[0]||s||{c:'#b1432f'}).c; add(c,'<b>감각방</b> 「'+rpEsc(w)+'」',E.word===w,function(){ if(E.word===w){ E.word=''; return; } E.word=w; E.col=c; if(m.why&&!E.scene) E.scene=m.why; }); });
  D.forEach(function(p){ if(!p.e&&!p.t) return; var c=p.e?EMO.color(p.e):(p.c||'#41689a'); add(c,'<b>감정방</b> '+rpEsc(p.e||'')+(p.t?' · '+rpEsc(p.t.slice(0,44)):''),E.scene===p.t&&E.emo===(p.e||''),function(){ if(E.scene===p.t&&E.emo===p.e){ E.emo=E.scene=''; return; } E.emo=p.e||''; E.scene=(p.t||'').slice(0,120); E.col=p.c||c; E.col2=c; if(p.p&&!E.when) E.when=''; }); });
  if(!x.children.length){ var n=document.createElement('p'); n.className='dy-sub'; n.textContent='아직 앞의 방에서 가져올 것이 없어요. 물모래를 만지고 오감 메모를 남기거나, 그림일기를 쓰고 오면 여기에 모여요.'; x.appendChild(n); }
}
function hexHsl(h){ var n=parseInt(h.slice(1),16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn,hh=0,sat=d?(l>.5?d/(2-mx-mn):d/(mx+mn)):0;
  if(d){ if(mx===r) hh=((g-b)/d+(g<b?6:0))*60; else if(mx===g) hh=((b-r)/d+2)*60; else hh=((r-g)/d+4)*60; } return [Math.round(hh),Math.round(sat*100),Math.round(l*100)]; }
function hslHex(h,sat,l){ sat/=100; l/=100; var c=(1-Math.abs(2*l-1))*sat,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2,rgb=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];
  return '#'+rgb.map(function(v){ return ('0'+Math.round((v+m)*255).toString(16)).slice(-2); }).join(''); }
function syncHsl(){ var v=hexHsl(E.col),H=$('cxHue'),S=$('cxSat'),L=$('cxLit'); if(!H) return;
  H.value=v[0]; S.value=v[1]; L.value=v[2];
  H.style.setProperty('--tr','linear-gradient(90deg,#e33,#e93,#ed3,#3c3,#39c,#63c,#c3c,#e33)');
  S.style.setProperty('--tr','linear-gradient(90deg,'+hslHex(v[0],0,v[2])+','+hslHex(v[0],100,v[2])+')');
  L.style.setProperty('--tr','linear-gradient(90deg,'+hslHex(v[0],v[1],8)+','+hslHex(v[0],v[1],50)+','+hslHex(v[0],v[1],92)+')'); }
function paintCol(){ if(E.pieces[C.sel]) E.pieces[C.sel].c=E.col;
  document.querySelectorAll('#cxCols button').forEach(function(b){ b.classList.toggle('on',b.dataset.cxColor===E.col); });
  document.querySelectorAll('[data-cx-ic]').forEach(function(v){ var g=v.getContext('2d'); g.clearRect(0,0,68,68); piece(g,{k:v.dataset.cxIc,c:E.col==='#1f2430'?'#59617a':E.col,a:1,s:1,x:34,y:34},v.dataset.cxIc==='plank'?122:150); }); }
function cols(){ var x=$('cxCols'),L=[]; [E.col2,E.col].concat(PAL).forEach(function(c){ if(c&&L.indexOf(c)<0) L.push(c); }); L=L.slice(0,12);
  var P=[[13,30],[27,19],[42,15],[57,16],[72,21],[85,32],[90,52],[82,72],[68,82],[52,80],[37,72],[24,52]];
  x.innerHTML='<svg viewBox="0 0 430 190" aria-hidden="true"><defs><radialGradient id="cxWood" cx="38%" cy="30%"><stop offset="0" stop-color="#c79a63"/><stop offset=".55" stop-color="#a87a48"/><stop offset="1" stop-color="#7d5630"/></radialGradient></defs><path d="M52 96C40 40 120 8 205 10c92 2 176 34 178 84 2 44-52 66-104 62-38-3-52-22-86-20-30 2-44 20-78 18C74 152 60 128 52 96z" fill="url(#cxWood)"/><path d="M70 88c30-44 96-62 150-58M84 132c44 12 84-16 128-12" stroke="#8a6238" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/><ellipse cx="118" cy="118" rx="25" ry="17" fill="#17161c" opacity=".88"/><ellipse cx="118" cy="118" rx="25" ry="17" fill="none" stroke="#e8cf9f" stroke-width="3" opacity=".5"/></svg>'+
  L.map(function(c,i){ return '<button type="button" data-cx-color="'+c+'" class="'+(c===E.col?'on':'')+'" style="background:'+c+';left:'+P[i][0]+'%;top:'+P[i][1]+'%;--r:'+((i*37)%50-25)+'deg" aria-label="'+(i+1)+'번째 색"></button>'; }).join('');
  x.querySelectorAll('button').forEach(function(b){ b.onclick=function(){ E.col=b.dataset.cxColor; paintCol(); syncHsl(); }; });
  syncHsl(); paintCol(); }
bindConcept=function(){
  if(!$('cFinish')) return; document.querySelectorAll('[data-cx-step]').forEach(function(b){ b.onclick=function(){ show(+b.dataset.cxStep); }; }); document.querySelectorAll('[data-cx-go]').forEach(function(b){ b.onclick=function(){ show(+b.dataset.cxGo); }; });
  ['cxHue','cxSat','cxLit'].forEach(function(k){ $(k).oninput=function(){ E.col=hslHex(+$('cxHue').value,+$('cxSat').value,+$('cxLit').value); paintCol(); syncHsl(); }; });
  document.querySelectorAll('[data-cx-shape]').forEach(function(b){ b.onclick=function(){ if(E.pieces.length>=7){ hint('일곱 개까지 겹칠 수 있어요'); return; } var n=E.pieces.length; E.pieces.push({k:b.dataset.cxShape,c:E.col,a:E.al,s:1,r:0,x:+(Math.sin(n*2.2)*.14).toFixed(3),y:+(Math.cos(n*2.2)*.1-.02).toFixed(3)}); C.sel=n; hint(SH.filter(function(s){ return s[0]===b.dataset.cxShape; })[0][2]); try{ pxKnock(.5); }catch(e){} }; });
  function tw(f){ return function(){ var p=E.pieces[C.sel]; if(!p){ hint('먼저 모양을 눌러 골라 주세요'); return; } f(p); }; }
  $('cxBig').onclick=tw(function(p){ p.s=Math.min(2.2,p.s*1.18); }); $('cxSmall').onclick=tw(function(p){ p.s=Math.max(.4,p.s/1.18); }); $('cxTurn').onclick=tw(function(p){ p.r+=Math.PI/8; }); $('cxDel').onclick=tw(function(){ E.pieces.splice(C.sel,1); C.sel=E.pieces.length-1; });
  Object.keys(ID).forEach(function(k){ $(k).oninput=function(){ E[ID[k]]=this.value.trim(); }; });
  $('cFinish').onclick=function(){ if(!E.name&&!E.emo){ hint('이 마음의 낱말을 적어 주세요'); $('cxName').focus(); return; } var L=list(),o={d:Date.now(),name:E.name,emo:E.emo,word:E.word,when:E.when,meta:E.meta,scene:E.scene,shape:E.pieces[0]?E.pieces[0].k:'',pieces:E.pieces.map(function(p){ return {k:p.k,c:p.c,a:p.a,s:+p.s.toFixed(2),r:+(p.r||0).toFixed(2),x:p.x,y:p.y}; })}; if(E.from>=0&&L[E.from]) L[E.from]=o; else L.push(o); L=L.slice(-60); rpSave(CONCEPT_KEY,L); page=E.from>=0?E.from:L.length-1; var nm=o.name||o.emo; if(window.GUESTBOOK) GUESTBOOK.note('idea','마음 사전 「'+nm+'」',nm); PLAY_TRACE.idea='마음 사전 · '+nm; buildLabels(); E=blank(); C.sel=-1; C.flip=1; show(3); hint('「'+nm+'」이(가) 마음 사전에 들어갔어요. 이 기기에만 남아요'); try{ [392,494,587].forEach(function(f,i){ setTimeout(function(){ pxTone(f,.6,.03,'sine'); },i*110); }); }catch(e){} };
  function go(n){ return function(){ var L=list().length; if(!L) return; page=(page+n+L)%L; C.flip=1; try{ pxTone(260,.06,.03,'triangle'); }catch(e){} }; } $('cxPrev').onclick=go(-1); $('cxNext').onclick=go(1);
  $('cxNew').onclick=function(){ E=blank(); C.sel=-1; show(0); }; $('cxEdit').onclick=function(){ var e=list()[page]; if(!e) return; E=blank(); Object.keys(e).forEach(function(k){ if(k in E) E[k]=e[k]; }); E.pieces=(e.pieces||(e.shape?[{k:e.shape,c:EMO.color(e.emo),a:.85,s:1.25,r:0,x:0,y:0}]:[])).map(function(p){ return Object.assign({},p); }); E.from=page; show(2); };
  var rm=0; $('cxRm').onclick=function(){ var b=this,L=list(); if(!L.length) return; if(Date.now()-rm>4000){ rm=Date.now(); b.textContent='정말 뺄까요?'; setTimeout(function(){ b.textContent='빼기'; },4000); return; } rm=0; b.textContent='빼기'; L.splice(page,1); rpSave(CONCEPT_KEY,L); C.flip=1; show(3); };
  $('cxBack').onclick=function(){ var e=list()[page]; if(!e) return; closePlay(); goToRoom(roomIdxById(e.word?'sense':'emotion')); };
  pxBind('conceptCanvas',function(p){ if(step===3){ C.sw=p.x; return; } if(step!==1||!C.B) return; var c=$('conceptCanvas'),x=(p.x*c.width-c.width/2)/C.u,y=(p.y*c.height-c.height/2)/C.u; C.sel=-1; for(var i=E.pieces.length-1;i>=0;i--){ var q=E.pieces[i]; if(Math.hypot(q.x-x,q.y-y)<.17*q.s*1.15){ C.sel=i; C.drag={dx:q.x-x,dy:q.y-y}; E.al=q.a; E.col=q.c; cols(); break; } } },function(p){ if(!C.drag||!E.pieces[C.sel]) return; var c=$('conceptCanvas'),q=E.pieces[C.sel]; q.x=+Math.max(-.5,Math.min(.5,(p.x*c.width-c.width/2)/C.u+C.drag.dx)).toFixed(3); q.y=+Math.max(-.42,Math.min(.42,(p.y*c.height-c.height/2)/C.u+C.drag.dy)).toFixed(3); },function(p){ C.drag=null; if(step===3&&C.sw!=null&&Math.abs(p.x-C.sw)>.08) go(p.x<C.sw?1:-1)(); C.sw=null; });
  show(0); document.querySelectorAll('[data-play-jump="concept"]').forEach(function(b){ b.textContent='나만의 감정과 마음 사전 →'; });
};
PLAYS.idea.extra={id:'concept',name:'나의 마음 사전'};
window.CONCEPTX={show:show};
})();

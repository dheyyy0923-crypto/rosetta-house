/* 물모래 놀이 — 모래 높이, 젖은 정도, 고인 물을 칸마다 실제로 계산한다.
   index.html 보다 먼저 불러오고, 방 화면(renderStage)이 sandPanelHtml()과 bindSandCanvas()를 부른다. */
var SAND_TOOLS=[
 {id:'finger',n:'손가락',h:'꾹 누를수록 깊고 넓게 파여요. 바닥까지 파면 파란 바닥이 보여요'},
 {id:'stick',n:'나무 막대',h:'막대 끝으로 가늘게 그어 보세요. 오래 누르면 더 깊이 박혀요'},
 {id:'water',n:'물 뿌리기',h:'물을 머금은 모래는 색이 짙어지고, 많이 뿌리면 물이 고여요'},
 {id:'pour',n:'모래 붓기',h:'한곳에 부으면 모래가 산처럼 쌓였다가 스르르 흘러내려요'},
 {id:'mold',n:'모래 틀',h:'틀에 촉촉한 모래를 채워 꾹 찍어요. 모양이 볼록하게 서요'},
 {id:'stamp',n:'도장',h:'나무 도장을 꾹 찍어 보세요. 젖은 모래에 더 또렷해요'},
 {id:'palm',n:'손바닥',h:'손바닥으로 쓸면 모래가 부드럽게 펴져요'}];
var SAND_SHAPES={mold:[['star','별'],['heart','하트'],['flower','꽃'],['castle','성']],
  stamp:[['paw','발바닥'],['leaf','잎'],['sun','해']]};
var SAND_TONES=[
 {id:'gold',n:'햇살 모래',a:[0.80,0.60,0.37],css:'#e0b67c'},
 {id:'shell',n:'조개 모래',a:[0.84,0.76,0.62],css:'#ebdfc8'},
 {id:'rose',n:'노을 모래',a:[0.80,0.50,0.39],css:'#e0a48c'},
 {id:'moon',n:'달빛 모래',a:[0.42,0.46,0.54],css:'#9aa3b3'}];
var SAND={tool:'finger',shape:'star',tone:'gold',sound:true,open:false,ready:false,
  d:null,v:null,gw:0,gh:0,cell:3,frame:18,base:9,pt:{},drops:[],grains:[],rings:[],dust:[],vig:0,feelT:0,
  act:null,raf:0,last:0,tick:0,dirty:true,sweep:null,press:null,hover:null,
  stick:{x:0,y:0,lift:1,ang:-0.95},busy:0};
(function(){ try{
  var s=JSON.parse(localStorage.getItem('rosetta-sand')||'{}');
  if(s.tone&&SAND_TONES.some(function(t){return t.id===s.tone;})) SAND.tone=s.tone;
  if(s.sound===false) SAND.sound=false;
}catch(e){} })();
function sandSave(){ try{ localStorage.setItem('rosetta-sand',JSON.stringify({tone:SAND.tone,sound:SAND.sound})); }catch(e){} }
function sandIcon(id){
  var p={
   finger:'<path d="M9 11V5.2a1.7 1.7 0 0 1 3.4 0V10l4.6 1.1c1.4.4 2.2 1.6 2 3l-.7 4.1A3.6 3.6 0 0 1 14.700 21h-2.500c-1.100 0-2.100-.5-2.800-1.400L5.800 15a1.600 1.600 0 0 1 2.400-2.100z"/>',
   stick:'<path d="M4.500 20.500 16.500 6.500M16.500 6.500l3-3M13.500 10l4.500.300"/><path d="M3.500 21.300h5"/>',
   water:'<path d="M7 10h8v7.500a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2zM15 12.500l4.500-4M18.300 7.200l2.600 2.900M7 12H5.200A1.700 1.700 0 0 0 3.500 13.700v1.600A1.700 1.700 0 0 0 5.200 17H7M9 10V7.500h4V10"/>',
   pour:'<path d="M4 6.500h11l-2 6H6zM15 7.500l5-3"/><path d="M8.500 15.500v.01M11 16.500v.01M9.500 19v.01M12.500 19.500v.01M7 19.800v.01" stroke-width="2.600"/>',
   mold:'<path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>',
   stamp:'<path d="M9.500 13.500c.6-2-1.300-3.300-1.300-5.600a3.800 3.800 0 0 1 7.600 0c0 2.300-1.900 3.600-1.300 5.600M5.500 13.500h13v3.500h-13zM5.500 20.300h13"/>',
   palm:'<path d="M7.500 12V6.700a1.400 1.400 0 0 1 2.800 0V11 4.900a1.400 1.400 0 0 1 2.800 0V11 5.700a1.400 1.400 0 0 1 2.800 0V12.500 8.700a1.400 1.400 0 0 1 2.800 0v6A6.300 6.300 0 0 1 12.400 21c-2.500 0-4.200-1-5.400-3l-2.600-4.300a1.450 1.450 0 0 1 2.400-1.600z"/>',
   sweep:'<path d="M4 8h16v4H4zM7 15.500h10M8.500 19h7M12 8V3.500"/>',
   on:'<path d="M4.500 9.500v5h3.500l4.500 4v-13l-4.500 4zM16 9a4.200 4.200 0 0 1 0 6M18.500 6.500a7.700 7.700 0 0 1 0 11"/>',
   off:'<path d="M4.500 9.500v5h3.500l4.500 4v-13l-4.500 4zM16.500 9.500l5 5M21.500 9.500l-5 5"/>'}[id];
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
}
function sandPanelHtml(){
  return '<div class="sand-panel" id="sandPanel" hidden role="dialog" aria-label="물모래 놀이">'+
   '<div class="sand-head"><div class="sand-ttl"><h4>물모래 놀이</h4><p id="sandHint" aria-live="polite"></p></div>'+
   '<div class="sand-head-btns"><button type="button" id="sandSound" class="sand-round"></button>'+
   '<button type="button" id="sandClose">방으로</button></div></div>'+
   '<div class="sand-canvas-wrap" id="sandWrap"><canvas id="sandCanvas" aria-label="물모래판. 누르고 문질러 자국을 남기고 물을 뿌릴 수 있습니다"></canvas>'+
   '<canvas id="sandOver" aria-hidden="true"></canvas></div>'+
   '<div class="sand-opts" id="sandOpts"></div>'+
   '<div class="sand-tools" id="sandTools" role="group" aria-label="모래 놀이 도구">'+
   SAND_TOOLS.map(function(t){return '<button type="button" data-tool="'+t.id+'" aria-pressed="false">'+sandIcon(t.id)+'<span>'+t.n+'</span></button>';}).join('')+
   '<button type="button" id="sandClear">'+sandIcon('sweep')+'<span>고르기</span></button></div></div>';
}
function sandHint(t){ var el=document.getElementById('sandHint'); if(el) el.textContent=t; }
function setSandTool(tool){
  SAND.tool=tool; SAND.press=null;
  document.querySelectorAll('#sandTools [data-tool]').forEach(function(b){
    var on=b.dataset.tool===tool; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on?'true':'false');
  });
  SAND_TOOLS.forEach(function(t){ if(t.id===tool) sandHint(t.h); });
  if(SAND_SHAPES[tool]&&!SAND_SHAPES[tool].some(function(o){return o[0]===SAND.shape;})) SAND.shape=SAND_SHAPES[tool][0][0];
  renderSandOpts();
}
function renderSandOpts(){
  var box=document.getElementById('sandOpts'); if(!box) return;
  var shapes=SAND_SHAPES[SAND.tool], html='';
  if(shapes) html+='<div class="sand-shapes" role="group" aria-label="모양">'+shapes.map(function(o){
    return '<button type="button" data-shape="'+o[0]+'" class="'+(SAND.shape===o[0]?'on':'')+'">'+o[1]+'</button>';}).join('')+'</div>';
  html+='<div class="sand-tones" role="group" aria-label="모래 색"><span>모래 색</span>'+SAND_TONES.map(function(t){
    return '<button type="button" data-tone="'+t.id+'" class="'+(SAND.tone===t.id?'on':'')+'" style="--c:'+t.css+'" aria-label="'+t.n+'" title="'+t.n+'"></button>';}).join('')+'</div>';
  box.innerHTML=html;
  box.querySelectorAll('[data-shape]').forEach(function(b){ b.onclick=function(){ SAND.shape=b.dataset.shape; renderSandOpts(); }; });
  box.querySelectorAll('[data-tone]').forEach(function(b){ b.onclick=function(){ SAND.tone=b.dataset.tone; SAND.dirty=true; sandSave(); renderSandOpts(); }; });
}

/* ---- 모래판 칸 만들기 ---- */
function sandNoise(){ return (Math.random()+Math.random()-1); }
function sandReset(d,n,base){
  for(var i=0;i<n;i++){ d[i*4]=base+sandNoise()*0.22; d[i*4+1]=0; d[i*4+2]=0; d[i*4+3]=0; }
}
function sandAlloc(w,h){
  var S=SAND; S.frame=w<700?15:24;
  var iw=Math.max(40,w-S.frame*2), ih=Math.max(40,h-S.frame*2);
  var cell=Math.min(4.2,Math.max(2,Math.sqrt(iw*ih/70000)));
  var gw=Math.round(iw/cell), gh=Math.round(ih/cell);
  if(S.d&&gw===S.gw&&gh===S.gh){ S.w=w; S.h=h; S.cell=iw/gw; return; }
  var od=S.d, ow=S.gw, oh=S.gh;
  var d=new Float32Array(gw*gh*4);
  if(od){
    for(var y=0;y<gh;y++) for(var x=0;x<gw;x++){
      var sx=Math.min(ow-1,Math.floor(x/gw*ow)), sy=Math.min(oh-1,Math.floor(y/gh*oh));
      for(var k=0;k<3;k++) d[(y*gw+x)*4+k]=od[(sy*ow+sx)*4+k];
    }
  }else{
    sandReset(d,gw*gh,S.base);
    /* 처음엔 바람이 지나간 듯 잔잔한 결 */
    for(var y2=0;y2<gh;y2++) for(var x2=0;x2<gw;x2++){
      var u=x2*iw/gw, v=y2*ih/gh;
      d[(y2*gw+x2)*4]+=Math.sin(v*0.105+Math.sin(u*0.012)*2.2+Math.sin(u*0.031+v*0.01)*0.5)*0.42+Math.sin(u*0.013+v*0.017)*0.5;
    }
  }
  S.d=d; S.v=new Float32Array(gw*gh); S.gw=gw; S.gh=gh; S.w=w; S.h=h; S.cell=iw/gw;
  S.rn=new Float32Array(gw*gh);
  for(var i=0;i<gw*gh;i++) S.rn[i]=0.8+Math.random()*0.42;
  S.tw=Math.ceil(gw/12); S.th=Math.ceil(gh/12); S.act=new Uint8Array(S.tw*S.th).fill(30);
  S.texNew=true; S.dirty=true;
}
function sandWake(x,y,r,n){
  var S=SAND, x0=Math.max(0,Math.floor((x-r)/12)), x1=Math.min(S.tw-1,Math.floor((x+r)/12));
  var y0=Math.max(0,Math.floor((y-r)/12)), y1=Math.min(S.th-1,Math.floor((y+r)/12));
  for(var j=y0;j<=y1;j++) for(var i=x0;i<=x1;i++) if(S.act[j*S.tw+i]<n) S.act[j*S.tw+i]=n;
  S.dirty=true;
}
function sandAround(x,y,r){
  var S=SAND,s=0,n=0;
  for(var i=0;i<14;i++){
    var a=i/14*6.283, px=Math.round(x+Math.cos(a)*r), py=Math.round(y+Math.sin(a)*r);
    if(px<0||py<0||px>=S.gw||py>=S.gh) continue; s+=S.d[(py*S.gw+px)*4]; n++;
  }
  return n?s/n:S.base;
}
/* 손가락·막대가 모래를 밀어낸다. 밀려난 만큼 가장자리에 그대로 쌓인다 */
function sandCarve(x,y,r,ref,depth,dx,dy,soft){
  var S=SAND,d=S.d,gw=S.gw,gh=S.gh, R=r*1.85, moved=0, wetSum=0, cnt=0;
  var x0=Math.max(0,Math.floor(x-R)),x1=Math.min(gw-1,Math.ceil(x+R)),y0=Math.max(0,Math.floor(y-R)),y1=Math.min(gh-1,Math.ceil(y+R));
  var i,j,k,ox,oy,q;
  for(j=y0;j<=y1;j++) for(i=x0;i<=x1;i++){
    ox=i-x; oy=j-y; q=(ox*ox+oy*oy)/(r*r); if(q>=1) continue;
    k=(j*gw+i)*4;
    var tip=Math.max(0.05+S.rn[j*gw+i]*0.12,ref-depth+depth*Math.pow(q,soft||1.5));
    if(d[k]>tip){ var m=(d[k]-tip); d[k]=tip; moved+=m; wetSum+=d[k+1]*m; }
    if(d[k+2]>0.1) S.v[j*gw+i]-=0.10*(1-q);
  }
  if(moved>0.0001){
    var wAvg=wetSum/moved, total=0, wt, dist, dl=Math.sqrt(dx*dx+dy*dy)||1, mv=(dx||dy)?1:0;
    var list=S._l||(S._l=[]); list.length=0;
    for(j=y0;j<=y1;j++) for(i=x0;i<=x1;i++){
      ox=i-x; oy=j-y; dist=Math.sqrt(ox*ox+oy*oy); if(dist<r*0.93||dist>R) continue;
      wt=1-Math.abs((dist/r-1.18)/0.67); if(wt<=0) continue;
      if(mv) wt*=Math.max(0.05,1+0.75*(ox*dx+oy*dy)/(dist*dl));
      wt*=0.45+Math.random()*1.1;
      list.push((j*gw+i)*4,wt); total+=wt;
    }
    for(i=0;i<list.length;i+=2){
      k=list[i]; var add=moved*list[i+1]/total;
      d[k+1]+=(wAvg-d[k+1])*Math.min(1,add/(1.5+add)); d[k]=Math.min(24,d[k]+add);
    }
  }
  sandWake(x,y,R+3,26);
  return moved;
}
function sandShapePath(g,shape,r){
  var i,a;
  g.beginPath();
  if(shape==='star'){
    for(i=0;i<10;i++){ a=-Math.PI/2+i*Math.PI/5; var rr=(i%2===0)?r:r*0.5; g[i?'lineTo':'moveTo'](Math.cos(a)*rr,Math.sin(a)*rr); }
    g.closePath();
  }else if(shape==='heart'){
    g.moveTo(0,r*0.88); g.bezierCurveTo(-r*1.3,r*0.05,-r*0.78,-r*0.98,0,-r*0.36);
    g.bezierCurveTo(r*0.78,-r*0.98,r*1.3,r*0.05,0,r*0.88); g.closePath();
  }else if(shape==='flower'){
    for(i=0;i<5;i++){ a=-Math.PI/2+i*Math.PI*2/5; g.moveTo(Math.cos(a)*r*0.55+r*0.42,Math.sin(a)*r*0.55); g.arc(Math.cos(a)*r*0.55,Math.sin(a)*r*0.55,r*0.42,0,7); }
    g.moveTo(r*0.4,0); g.arc(0,0,r*0.4,0,7);
  }else if(shape==='castle'){
    var b=r*0.86; g.moveTo(-b,b);
    [[-b,-b*0.45],[-b,-b],[-b*0.62,-b],[-b*0.62,-b*0.62],[-b*0.2,-b*0.62],[-b*0.2,-b],[b*0.2,-b],[b*0.2,-b*0.62],[b*0.62,-b*0.62],[b*0.62,-b],[b,-b],[b,b]].forEach(function(p){g.lineTo(p[0],p[1]);});
    g.lineTo(b*0.26,b); g.lineTo(b*0.26,b*0.45); g.arc(0,b*0.45,b*0.26,0,Math.PI,true); g.lineTo(-b*0.26,b); g.closePath();
  }else if(shape==='leaf'){
    g.moveTo(0,-r); g.bezierCurveTo(r*0.95,-r*0.35,r*0.6,r*0.7,0,r*0.82); g.bezierCurveTo(-r*0.6,r*0.7,-r*0.95,-r*0.35,0,-r); g.closePath();
  }else if(shape==='sun'){
    g.moveTo(r*0.5,0); g.arc(0,0,r*0.5,0,7);
  }else if(shape==='paw'){
    g.ellipse(0,r*0.32,r*0.5,r*0.42,0,0,7);
    [[-0.62,-0.2,0.2],[-0.24,-0.56,0.22],[0.24,-0.56,0.22],[0.62,-0.2,0.2]].forEach(function(t){
      g.moveTo(t[0]*r+t[2]*r,t[1]*r); g.ellipse(t[0]*r,t[1]*r,t[2]*r,t[2]*r*1.3,0,0,7); });
  }
}
function sandShapeFill(g,shape,r){
  sandShapePath(g,shape,r); g.fill();
  if(shape==='sun'){ g.lineWidth=r*0.17; g.lineCap='round'; for(var i=0;i<8;i++){ var a=i*Math.PI/4;
    g.beginPath(); g.moveTo(Math.cos(a)*r*0.7,Math.sin(a)*r*0.7); g.lineTo(Math.cos(a)*r*0.95,Math.sin(a)*r*0.95); g.stroke(); } }
}
var SAND_MASK={};
function sandMask(shape,rc){
  var key=shape+Math.round(rc*4); if(SAND_MASK[key]) return SAND_MASK[key];
  var n=Math.ceil(rc)*2+9, c=document.createElement('canvas'); c.width=n; c.height=n;
  var g=c.getContext('2d'); g.translate(n/2,n/2); g.fillStyle='#fff'; g.strokeStyle='#fff'; sandShapeFill(g,shape,rc);
  if(shape==='leaf'){ g.globalCompositeOperation='destination-out'; g.lineWidth=1.3; g.beginPath(); g.moveTo(0,-rc*0.8); g.lineTo(0,rc*0.7);
    [-0.35,0,0.35].forEach(function(t){ g.moveTo(0,rc*(t+0.18)); g.lineTo(rc*0.36,rc*(t-0.08)); g.moveTo(0,rc*(t+0.18)); g.lineTo(-rc*0.36,rc*(t-0.08)); }); g.stroke(); }
  var px=g.getImageData(0,0,n,n).data, a=new Float32Array(n*n), b=new Float32Array(n*n),i,x,y;
  for(i=0;i<n*n;i++) a[i]=px[i*4+3]/255;
  for(y=1;y<n-1;y++) for(x=1;x<n-1;x++){ i=y*n+x; b[i]=(a[i]*4+(a[i-1]+a[i+1]+a[i-n]+a[i+n])*2+a[i-n-1]+a[i-n+1]+a[i+n-1]+a[i+n+1])/16; }
  return SAND_MASK[key]={n:n,a:b};
}
function sandImprint(cx,cy,shape,kind){
  var S=SAND,d=S.d,rc=54/S.cell, M=sandMask(shape,rc), n=M.n, ref=sandAround(cx,cy,rc*1.25), i,j,k,x,y,m,moved=0,rim=0,wet=0,wn=0;
  for(j=0;j<n;j++) for(i=0;i<n;i++){
    x=Math.round(cx)-(n>>1)+i; y=Math.round(cy)-(n>>1)+j; if(x<1||y<1||x>=S.gw-1||y>=S.gh-1) continue;
    k=(y*S.gw+x)*4; m=M.a[j*n+i];
    if(m>0.02){ wet+=d[k+1]*m; wn+=m; }
    if(kind==='mold'){
      if(m>0.02){ var top=Math.max(d[k],ref+0.4+6.2*Math.min(1,m*1.15)); d[k]+=(top-d[k])*Math.min(1,m*1.6); d[k+2]*=1-m; d[k+1]=Math.max(d[k+1],0.68*Math.min(1,m*1.5)); }
    }else if(m>0.02){
      var t=Math.max(0.1,ref-4.0*m); if(d[k]>t){ moved+=d[k]-t; d[k]=t; } S.v[y*S.gw+x]-=0.2*m; d[k+1]=Math.max(d[k+1],0.55*Math.min(1,m*1.4));
    }
  }
  if(moved>0){
    var R=rc*1.35, cells=[];
    for(j=-Math.ceil(R);j<=R;j++) for(i=-Math.ceil(R);i<=R;i++){
      x=Math.round(cx)+i; y=Math.round(cy)+j; if(x<1||y<1||x>=S.gw-1||y>=S.gh-1) continue;
      var mi=i+(n>>1), mj=j+(n>>1), mm=(mi>=0&&mj>=0&&mi<n&&mj<n)?M.a[mj*n+mi]:0;
      if(mm>0.02||i*i+j*j>R*R) continue; cells.push((y*S.gw+x)*4); rim++;
    }
    cells.forEach(function(c){ d[c]+=moved/rim*(0.3+Math.random()*1.4)*0.9; });
  }
  sandWake(cx,cy,rc*1.5,60);
  return wn?wet/wn:0;
}

/* ---- 한 걸음 계산: 무너짐, 물 흐름, 스며듦, 잔물결 ---- */
function sandStep(){
  var S=SAND,d=S.d,V=S.v,gw=S.gw,gh=S.gh,rn=S.rn,tw=S.tw,th=S.th,act=S.act,any=false;
  S.tick++;
  var tx,ty,x,y,k,b,kb,q,dh,t,m,f,sa,sb,wa,busy;
  var off=[1,gw,gw+1,gw-1], len=[1,1,1.414,1.414], rate=[0.24,0.24,0.13,0.13];
  for(ty=0;ty<th;ty++) for(tx=0;tx<tw;tx++){
    var ti=ty*tw+tx; if(!act[ti]) continue; any=true; busy=0;
    var X0=tx*12,X1=Math.min(gw,X0+12),Y0=ty*12,Y1=Math.min(gh,Y0+12);
    for(var it=0;it<3;it++) for(y=Y0;y<Y1;y++) for(x=X0;x<X1;x++){
      k=y*gw+x; var kk=k*4;
      for(q=0;q<4;q++){
        if((q!==1&&q!==3&&x===gw-1)||(q>0&&y===gh-1)||(q===3&&x===0)) continue;
        b=k+off[q]; kb=b*4; dh=d[kk]-d[kb]; var ad=dh<0?-dh:dh;
        if(ad<0.5) continue;
        var hi=dh>0?kk:kb, w=d[hi+1];
        t=(d[hi+2]>0.35?0.36:0.6+w*w*(3-2*w)*2.6)*len[q]*rn[k];
        if(ad>t){
          m=(ad-t)*rate[q]; var lo=dh>0?kb:kk;
          if(m>d[hi]) m=d[hi];
          d[hi]-=m; d[lo]+=m; d[lo+1]+=(w-d[lo+1])*Math.min(1,m/(2+m));
          if(m>0.012) busy++;
        }
      }
    }
    var watery=false;
    for(y=Y0;y<Y1;y++) for(x=X0;x<X1;x++){
      k=y*gw+x; kk=k*4; wa=d[kk+2];
      if(wa>0.004){
        watery=true;
        var room=1-d[kk+1];
        if(d[kk]>0.45&&room>0.004){ f=Math.min(wa,0.012+room*0.10); d[kk+2]=wa-=f; d[kk+1]=Math.min(1,d[kk+1]+f*0.62); busy++; }
        else if(d[kk]>0.45) d[kk+2]=wa=Math.max(0,wa-0.0011);
        else d[kk+2]=wa=Math.max(0,wa-0.00025);
      }
      for(q=0;q<2;q++){
        if((q===0&&x===gw-1)||(q===1&&y===gh-1)) continue;
        kb=(k+off[q])*4;
        if(wa>0.004||d[kb+2]>0.004){
          sa=d[kk]+d[kk+2]; sb=d[kb]+d[kb+2];
          if(sa>sb){ f=Math.min((sa-sb)*0.23,d[kk+2]*0.24); } else f=-Math.min((sb-sa)*0.23,d[kb+2]*0.24);
          if(f>0.0005||f<-0.0005){ d[kk+2]-=f; d[kb+2]+=f; if(f>0.006||f<-0.006) busy++; }
        }
        /* 물기는 천천히 번진다 */
        dh=d[kk+1]-d[kb+1];
        if(dh>0.05&&d[kk+1]>0.42){ d[kk+1]-=dh*0.012; d[kb+1]+=dh*0.018; if(dh>0.16) busy++; }
        else if(dh<-0.05&&d[kb+1]>0.42){ d[kb+1]+=dh*0.012; d[kk+1]-=dh*0.018; if(dh<-0.16) busy++; }
      }
    }
    if(watery){
      for(y=Math.max(1,Y0);y<Math.min(gh-1,Y1);y++) for(x=Math.max(1,X0);x<Math.min(gw-1,X1);x++){
        k=y*gw+x; kk=k*4; if(d[kk+2]<0.12){ d[kk+3]=0; V[k]=0; continue; }
        var c=d[kk+3], L=0,n; 
        n=kk-4; L+=(d[n+2]>0.12?d[n+3]:c); n=kk+4; L+=(d[n+2]>0.12?d[n+3]:c);
        n=kk-gw*4; L+=(d[n+2]>0.12?d[n+3]:c); n=kk+gw*4; L+=(d[n+2]>0.12?d[n+3]:c);
        V[k]=(V[k]+(L-4*c)*0.21)*0.982; if(V[k]>1.2)V[k]=1.2; if(V[k]<-1.2)V[k]=-1.2;
      }
      for(y=Math.max(1,Y0);y<Math.min(gh-1,Y1);y++) for(x=Math.max(1,X0);x<Math.min(gw-1,X1);x++){
        k=y*gw+x; if(d[k*4+2]>=0.12){ d[k*4+3]=(d[k*4+3]+V[k])*0.996; if(d[k*4+3]>0.03||d[k*4+3]<-0.03) busy++; }
      }
    }
    if(busy>1){
      act[ti]=Math.max(act[ti],14);
      if(tx>0&&act[ti-1]<5) act[ti-1]=5; if(tx<tw-1&&act[ti+1]<5) act[ti+1]=5;
      if(ty>0&&act[ti-tw]<5) act[ti-tw]=5; if(ty<th-1&&act[ti+tw]<5) act[ti+tw]=5;
    }else act[ti]--;
  }
  /* 젖은 모래는 천천히 마른다 */
  if(S.tick%40===0){
    var wetLeft=false;
    for(k=0;k<gw*gh*4;k+=4) if(d[k+1]>0){ if(d[k+2]<0.05) d[k+1]=Math.max(0,d[k+1]-0.0028); else if(d[k]>0.45) d[k+2]=Math.max(0,d[k+2]-0.012); wetLeft=true; }
    if(wetLeft) S.dirty=true;
  }
  if(any) S.dirty=true;
  return any;
}

/* ---- 그리기 (WebGL2) ---- */
var SAND_FRAG=[
'#version 300 es','precision highp float;','uniform sampler2D uD;uniform vec2 uGrid,uRes;uniform float uF,uDpr,uT,uCell;',
'uniform vec3 uTone,uKey,uAmb,uL;out vec4 o;',
'float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}',
'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}',
'vec4 D(vec2 g){return texture(uD,g/uGrid);}',
'vec3 wood(vec2 p,vec2 r){float d=min(min(p.x,p.y),min(r.x-p.x,r.y-p.y));bool hz=min(p.y,r.y-p.y)<min(p.x,r.x-p.x);',
' vec2 q=hz?p:p.yx;float across=hz?p.y:p.x;float g=vn(vec2(q.x/90.,q.y/1.7))*.55+vn(vec2(q.x/34.,q.y/.8+7.))*.3+vn(q/vec2(6.,.6))*.15;',
' vec3 c=mix(vec3(.36,.19,.085),vec3(.66,.42,.215),g);float e=d/uF;',
' bool lit=(hz?(p.y<r.y*.5):(p.x<r.x*.5));float bev=smoothstep(.0,.16,e)*(1.-smoothstep(.80,1.,e));',
' float sh=lit?mix(1.35,1.,smoothstep(0.,.25,e))*mix(.62,1.,1.-smoothstep(.78,1.,e)):mix(.6,.95,smoothstep(0.,.3,e))*mix(1.35,1.,1.-smoothstep(.75,1.,e));',
' float m=abs(min(p.x,r.x-p.x)-min(p.y,r.y-p.y));c*=1.-.35*(1.-smoothstep(0.,1.2,m));',
' return pow(c,vec3(1.12))*sh*(uAmb*.62+uKey*.5);}',
'void main(){vec2 p=vec2(gl_FragCoord.x,uRes.y*uDpr-gl_FragCoord.y)/uDpr;vec3 col;vec2 q=p-uF,ir=uRes-2.*uF;',
' if(q.x<0.||q.y<0.||q.x>ir.x||q.y>ir.y){col=wood(p,uRes);}else{',
' vec2 g=q/uCell;vec4 c0=D(g);float wm=smoothstep(.05,.55,c0.b);',
' vec2 wg=vec2(D(g+vec2(1,0)).a-D(g-vec2(1,0)).a,D(g+vec2(0,1)).a-D(g-vec2(0,1)).a);',
' float t1=vn(p/9.+vec2(uT*.35,uT*.2)),t2=vn(p/9.+vec2(.9,0.)+vec2(uT*.35,uT*.2)),t3=vn(p/9.+vec2(0.,.9)+vec2(uT*.35,uT*.2));',
' vec2 rp=(wg*.75+vec2(t2-t1,t3-t1)*.16)*wm;vec2 g2=g-rp*min(c0.b,4.)*1.6;vec2 pp=p-rp*min(c0.b,4.)*5.;',
' vec4 c=D(g2);float h=c.r;float w=smoothstep(.02,.85,c.g);w=max(w,wm);',
' float hx=D(g2+vec2(1.,0)).r-D(g2-vec2(1.,0)).r,hy=D(g2+vec2(0,1.)).r-D(g2-vec2(0,1.)).r;',
' float n0=vn(pp/1.25),nx=vn((pp+vec2(.8,0))/1.25),ny=vn((pp+vec2(0,.8))/1.25);',
' float k0=vn(pp/4.3),kx=vn((pp+vec2(1.6,0))/4.3),ky=vn((pp+vec2(0,1.6))/4.3);',
' float gr=mix(1.,.5,w);vec2 sl=vec2(hx,hy)*.5+vec2(nx-n0,ny-n0)*.95*gr+vec2(kx-k0,ky-k0)*.32*gr;',
' float bare=h+(vn(pp/1.5)-.5)*1.0+(vn(pp/7.)-.5)*.5;float b=1.-smoothstep(.32,.95,bare);sl*=1.-b;',
' vec3 N=normalize(vec3(-sl,1.));float df=max(dot(N,uL),0.);',
' vec2 ld=normalize(uL.xy);float te=uL.z/length(uL.xy);float oc=0.;float hs0=h+n0*.25*gr;',
' for(int i=1;i<=15;i++){float t=float(i)*.95;float hh=D(g2+ld*t).r;oc=max(oc,(hh-hs0-t*te)/(.35+t*.13));}',
' float sd=min(q.x,q.y);oc=max(oc,1.-smoothstep(2.,uF*.62,sd+(n0-.5)*2.));float sh=1.-smoothstep(0.,1.,oc)*.86;',
' float ao=0.;for(int i=0;i<8;i++){float a=float(i)*.7854;vec2 e=vec2(cos(a),sin(a));ao+=max(0.,D(g2+e*3.2).r-h)*.6+max(0.,D(g2+e*8.).r-h)*.4;}ao=1./(1.+ao*.13);',
' float r1=hs(floor(pp/1.08)),r2=hs(floor(pp/1.08)+71.),r3=hs(floor(pp/1.55)+19.);',
' vec3 al=uTone*(.80+.34*r1)*(.94+.13*vn(p/60.));al=mix(al,uTone*vec3(.52,.42,.36),step(.925,r2)*.8);',
' al=mix(al,min(vec3(1.),uTone*1.32+.10),step(r2,.09)*.85);al=mix(al,uTone*vec3(1.05,.82,.62),step(.86,r3)*.45);',
' vec3 wc=al*al*vec3(.30,.34,.40)+al*vec3(.30,.275,.25);al=mix(al,wc,w);',
' vec3 bl=mix(vec3(.10,.335,.47),vec3(.13,.40,.54),vn(pp/40.))*(.96+.08*r1);al=mix(al,bl,b);',
' col=al*(uKey*df*sh*(.45+.55*ao)*1.42+uAmb*ao*(.72+.28*N.z));',
' vec3 Hv=normalize(uL+vec3(0,0,1));float s=max(dot(N,Hv),0.);',
' col+=uKey*sh*w*(1.-b*.4)*(pow(s,34.)*.20+pow(s,7.)*.035);',
' float sp=hs(floor(pp/1.08)+floor(vec2(uL.x*90.)));col+=uKey*sh*(1.-w)*(1.-b)*step(.9965,sp)*.55*df;',
' if(wm>0.){float dp=c0.b;vec3 ab=exp(-dp*vec3(.150,.045,.032));vec3 wt=vec3(.045,.20,.235)*(uKey*.55+uAmb*.6);',
'  float ca=vn(pp/7.+uT*.55)+vn(pp/5.2-uT*.42+9.);ca=pow(1.-abs(ca-1.),7.);',
'  vec3 u=(col+uKey*ca*.13*sh*smoothstep(.4,2.5,dp))*ab+wt*(1.-exp(-dp*.24));',
'  vec3 W=normalize(vec3(-rp*1.35,1.));vec2 R=2.*W.z*W.xy+(p/uRes-vec2(.36,.30))*.9;',
'  float win=smoothstep(.20,.13,abs(R.x))*smoothstep(.26,.18,abs(R.y))*(1.-.75*smoothstep(.022,.01,abs(R.x)))*(1.-.75*smoothstep(.022,.01,abs(R.y)));',
'  u+=uKey*win*.30+uAmb*.055;float gl=max(dot(W,normalize(uL+vec3(0,0,.55))),0.);u+=uKey*pow(gl,60.)*.9;',
'  float edge=smoothstep(.05,.2,dp)*(1.-smoothstep(.2,.75,dp));u+=uKey*edge*.045;',
'  col=mix(col,u,wm);}',
' col*=1.-.10*smoothstep(.35,.95,length((p/uRes-.5)*1.25));}',
' col=col/(1.+col*.16);col=pow(clamp(col,0.,1.),vec3(1./2.2));col+=(hs(gl_FragCoord.xy)-.5)*.008;o=vec4(col,1.);}'
].join('\n');
/* 메모리가 모자라면 브라우저가 그림판을 꺼 버린다. 꺼진 그림판은 다시 쓸 수 없으니 새것으로 바꿔 끼운다.
   만들던 모래(S.d)는 그대로 있어 이어서 놀 수 있다 */
function sandNewCanvas(){
  var c=document.getElementById('sandCanvas'); if(!c) return null; var n=c.cloneNode(false); delete n.dataset.bound; n.width=c.width; n.height=c.height;
  c.parentNode.replaceChild(n,c); SAND.pt={}; SAND.gl=null; SAND.glc=null;
  var cl=document.getElementById('sandClose'),keep=cl&&cl.onclick; bindSandCanvas(); if(keep) cl.onclick=keep; SAND.dirty=true; return n;
}
function sandDropGL(){ var gl=SAND.gl; SAND.gl=null; SAND.glc=null; if(gl) try{ var x=gl.getExtension('WEBGL_lose_context'); if(x) x.loseContext(); }catch(e){} }
function sandGL(){
  var c=document.getElementById('sandCanvas'); if(!c||SAND.soft) return null;
  if(SAND.gl&&SAND.glc===c&&!SAND.gl.isContextLost()) return SAND.gl;
  if(SAND.gl&&SAND.glc!==c) sandDropGL();
  if(SAND.gl){ SAND.lost=(SAND.lost||0)+1; c=sandNewCanvas(); }
  var gl=null;
  if((SAND.lost||0)<3) for(var i=0;i<2&&!gl;i++){
    try{ gl=sandMakeGL(c,i?'default':'high-performance'); }catch(e){ gl=null; }
    if(!gl){ if(typeof pxFree==='function') pxFree(); c=sandNewCanvas(); }
  }
  if(!gl){ SAND.soft=true; if(SAND.lost>=3) c=sandNewCanvas(); SAND.dirty=true; }
  return gl;
}
/* 가벼운 그림 방식: 그래픽 장치 없이도 모래 높이로 빛과 그늘을 칠한다 */
function sandDraw2D(){
  var S=SAND,c=document.getElementById('sandCanvas'); if(!c||!S.d) return; var g=c.getContext('2d'); if(!g) return;
  var gw=S.gw,gh=S.gh,d=S.d,b=S._b; if(!b||b.width!==gw||b.height!==gh){ b=S._b=document.createElement('canvas'); b.width=gw; b.height=gh; S._bg=b.getContext('2d'); S._bi=S._bg.createImageData(gw,gh); S._gr=new Float32Array(gw*gh); for(var q=0;q<gw*gh;q++) S._gr[q]=0.93+Math.random()*0.14; }
  var p=S._bi.data,tone=SAND_TONES[0]; SAND_TONES.forEach(function(t){ if(t.id===S.tone) tone=t; });
  var L=SAND_LIGHT[typeof currentPhase==='function'?currentPhase():'낮']||SAND_LIGHT['낮'],lm=(L.k[0]+L.k[1]+L.k[2])/3.5,hx=parseInt(tone.css.slice(1),16),R=(hx>>16)*0.95,G=(hx>>8&255)*0.95,B=(hx&255)*0.95,kr=1+(L.k[0]/L.k[1]-1)*0.2,kb=1+(L.k[2]/L.k[1]-1)*0.2;
  for(var y=0;y<gh;y++) for(var x=0;x<gw;x++){
    var i=y*gw+x,k=i*4,h=d[k],wet=Math.min(1,d[k+1]),wa=d[k+2],l=x?d[k-4]:h,u=y?d[k-gw*4]:h,r=x<gw-1?d[k+4]:h,dn=y<gh-1?d[k+gw*4]:h;
    var s=1.06+((r-l)*-0.62+(dn-u)*-0.55)*-0.17; s=(s<0.42?0.42:s>1.55?1.55:s)*S._gr[i]*(1-0.42*wet)*(0.86+Math.min(0.22,h*0.016))*(0.62+0.38*lm);
    var cr=R*s*kr,cg=G*s,cb=B*s*kb,f=h<1.1?1-h/1.1:0; if(f>0){ cr+=(74*lm-cr)*f; cg+=(140*lm-cg)*f; cb+=(182*lm-cb)*f; }
    if(wa>0.05){ var a=Math.min(0.72,wa*0.34),hi=Math.max(0,(wa-(x?d[k-2]:wa))*40); cr+=(96*lm+hi-cr)*a; cg+=(158*lm+hi-cg)*a; cb+=(186*lm+hi-cb)*a; }
    p[k]=cr; p[k+1]=cg; p[k+2]=cb; p[k+3]=255; }
  S._bg.putImageData(S._bi,0,0);
  var W=c.width,H2=c.height,F=S.frame*S.dpr,wd=g.createLinearGradient(0,0,0,H2); wd.addColorStop(0,'#a97c50'); wd.addColorStop(0.5,'#966a40'); wd.addColorStop(1,'#84592f'); g.fillStyle=wd; g.fillRect(0,0,W,H2);
  g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high'; g.drawImage(b,F,F,W-F*2,H2-F*2);
  var sh=g.createLinearGradient(0,F,0,F+14*S.dpr); sh.addColorStop(0,'rgba(50,28,10,.42)'); sh.addColorStop(1,'rgba(50,28,10,0)'); g.fillStyle=sh; g.fillRect(F,F,W-F*2,14*S.dpr);
  sh=g.createLinearGradient(F,0,F+14*S.dpr,0); sh.addColorStop(0,'rgba(50,28,10,.42)'); sh.addColorStop(1,'rgba(50,28,10,0)'); g.fillStyle=sh; g.fillRect(F,F,14*S.dpr,H2-F*2);
}
/* 방에 들어가기 전에 모래판을 미리 준비해 두면 누르자마자 열린다 */
function sandPrewarm(){ var c=document.getElementById('sandCanvas'); if(!c||SAND.soft||SAND.open||(SAND.gl&&SAND.glc===c)||(SAND.pre&&SAND.pre.c===c)) return; if(SAND.gl) sandDropGL(); try{ var q=sandStartGL(c,'high-performance'); if(q) SAND.pre=q; }catch(e){} }
function sandStartGL(c,pw){
  var gl=c.getContext('webgl2',{antialias:false,alpha:false,powerPreference:pw});
  if(!gl||gl.isContextLost()) return null;
  c.addEventListener('webglcontextlost',function(e){ e.preventDefault(); if(SAND.glc===c) SAND.dirty=true; });
  function sh(t,src){ var s=gl.createShader(t); gl.shaderSource(s,src); gl.compileShader(s); return s; }
  var p=gl.createProgram();
  gl.attachShader(p,sh(gl.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}'));
  gl.attachShader(p,sh(gl.FRAGMENT_SHADER,SAND_FRAG)); gl.linkProgram(p);
  return {c:c,gl:gl,p:p};
}
function sandMakeGL(c,pw){
  var q=SAND.pre&&SAND.pre.c===c&&!SAND.pre.gl.isContextLost()?SAND.pre:sandStartGL(c,pw); SAND.pre=null; if(!q) return null; var gl=q.gl,p=q.p;
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)){ console.error(gl.getProgramInfoLog(p)); return null; }
  gl.useProgram(p); gl.bindVertexArray(gl.createVertexArray());
  var u={}; ['uD','uGrid','uRes','uF','uDpr','uT','uCell','uTone','uKey','uAmb','uL'].forEach(function(n){u[n]=gl.getUniformLocation(p,n);});
  var tex=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.uniform1i(u.uD,0); SAND.gl=gl; SAND.glc=c; SAND.u=u; SAND.texNew=true; return gl;
}
var SAND_LIGHT={
 '새벽':{k:[0.92,0.86,0.92],a:[0.40,0.44,0.54]},'아침':{k:[1.22,1.10,0.92],a:[0.52,0.52,0.52]},
 '낮':{k:[1.26,1.20,1.08],a:[0.56,0.57,0.58]},'저녁':{k:[1.16,0.86,0.62],a:[0.44,0.38,0.40]},'밤':{k:[1.04,0.80,0.54],a:[0.33,0.31,0.34]}};
function sandDraw(){
  var S=SAND; if(!S.d) return; var gl=sandGL(); if(!gl){ sandDraw2D(); return; }
  var c=S.glc,u=S.u;
  if(S.texNew){ gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,S.gw,S.gh,0,gl.RGBA,gl.FLOAT,S.d); S.texNew=false; }
  else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,S.gw,S.gh,gl.RGBA,gl.FLOAT,S.d);
  gl.viewport(0,0,c.width,c.height);
  var L=SAND_LIGHT[typeof currentPhase==='function'?currentPhase():'낮']||SAND_LIGHT['낮'], tone=SAND_TONES[0];
  SAND_TONES.forEach(function(t){ if(t.id===S.tone) tone=t; });
  gl.uniform2f(u.uGrid,S.gw,S.gh); gl.uniform2f(u.uRes,S.w,S.h); gl.uniform1f(u.uF,S.frame); gl.uniform1f(u.uDpr,S.dpr);
  gl.uniform1f(u.uT,(performance.now()/1000)%600); gl.uniform1f(u.uCell,S.cell);
  gl.uniform3f(u.uTone,Math.pow(tone.a[0],1.6),Math.pow(tone.a[1],1.6),Math.pow(tone.a[2],1.6));
  gl.uniform3fv(u.uKey,L.k); gl.uniform3fv(u.uAmb,L.a);
  var l=Math.hypot(-0.62,-0.55,0.58); gl.uniform3f(u.uL,-0.62/l,-0.55/l,0.58/l);
  gl.drawArrays(gl.TRIANGLES,0,3);
}

/* ---- 도구 그림: 나무 막대, 물뿌리개, 모래 국자, 틀, 도장 ---- */
function sandDrawStick(g,x,y,lift,ang){
  var L=230, dx=Math.cos(ang), dy=Math.sin(ang), nx=-dy, ny=dx, i;
  function pt(t,o){ var bend=Math.sin(t*3.1)*7; return [x+dx*L*t+nx*(o+bend),y-lift*13+dy*L*t+ny*(o+bend)]; }
  g.save(); g.lineCap='round'; g.lineJoin='round';
  /* 그림자 — 끝은 모래에 닿고 위로 갈수록 멀어진다 */
  g.save(); g.filter='blur('+(2+lift*2)+'px)'; g.strokeStyle='rgba(50,28,10,.38)'; g.beginPath();
  for(i=0;i<=12;i++){ var t=i/12,p=pt(t,0),o=lift*15+t*46; g.lineWidth=7; g[i?'lineTo':'moveTo'](p[0]+o*0.95,p[1]+lift*13+o*0.82); } g.stroke(); g.restore();
  function side(s,w0,w1){ var a=[]; for(var j=0;j<=16;j++){ var t2=j/16; a.push(pt(t2,s*(w0+(w1-w0)*Math.pow(t2,0.6))+Math.sin(j*2.3+s)*0.5)); } return a; }
  var A=side(-1,1.9,5.6),B=side(1,1.9,5.6);
  g.beginPath(); A.forEach(function(p2,j){g[j?'lineTo':'moveTo'](p2[0],p2[1]);}); B.reverse().forEach(function(p2){g.lineTo(p2[0],p2[1]);}); g.closePath();
  var m=pt(0.5,0), gr=g.createLinearGradient(m[0]-nx*6,m[1]-ny*6,m[0]+nx*6,m[1]+ny*6);
  gr.addColorStop(0,'#5a3a20'); gr.addColorStop(0.35,'#8d6038'); gr.addColorStop(0.68,'#b98a58'); gr.addColorStop(1,'#77502d');
  if(ny>0){ gr=g.createLinearGradient(m[0]+nx*6,m[1]+ny*6,m[0]-nx*6,m[1]-ny*6); gr.addColorStop(0,'#5a3a20'); gr.addColorStop(0.35,'#8d6038'); gr.addColorStop(0.68,'#b98a58'); gr.addColorStop(1,'#77502d'); }
  g.fillStyle=gr; g.fill(); g.save(); g.clip();
  g.strokeStyle='rgba(56,32,14,.45)'; g.lineWidth=0.8;
  for(i=0;i<5;i++){ g.beginPath(); for(var j2=0;j2<=14;j2++){ var q=pt(j2/14,(i-2)*2.2+Math.sin(j2*0.9+i*2)*0.8); g[j2?'lineTo':'moveTo'](q[0],q[1]); } g.stroke(); }
  [0.36,0.71].forEach(function(t3){ var k=pt(t3,1); g.fillStyle='rgba(60,34,15,.7)'; g.beginPath(); g.ellipse(k[0],k[1],3.6,2.3,ang,0,7); g.fill(); });
  g.restore();
  /* 곁가지와 잎 하나 */
  var s0=pt(0.7,-4), s1=[s0[0]-nx*19+dx*22,s0[1]-ny*19+dy*22];
  g.strokeStyle='#8a5e36'; g.lineWidth=3.6; g.beginPath(); g.moveTo(s0[0],s0[1]); g.quadraticCurveTo(s0[0]-nx*12+dx*6,s0[1]-ny*12+dy*6,s1[0],s1[1]); g.stroke();
  g.save(); g.translate(s1[0],s1[1]); g.rotate(ang-0.5); var lg=g.createLinearGradient(0,-7,0,7); lg.addColorStop(0,'#8fbf72'); lg.addColorStop(1,'#4d8a4d');
  g.fillStyle=lg; g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(12,-11,27,0); g.quadraticCurveTo(12,10,0,0); g.fill();
  g.strokeStyle='rgba(30,70,36,.5)'; g.lineWidth=0.9; g.beginPath(); g.moveTo(2,0); g.lineTo(24,0); g.stroke(); g.restore();
  g.restore();
}
function sandDrawCan(g,x,y,pouring){
  g.save(); g.translate(x+66,y-104); g.rotate(pouring?-0.34:-0.06);
  g.save(); g.filter='blur(9px)'; g.fillStyle='rgba(40,28,12,.26)'; g.beginPath(); g.ellipse(48,92,50,24,0.2,0,7); g.fill(); g.restore();
  var gr=g.createLinearGradient(-6,0,66,0); gr.addColorStop(0,'#2c6d50'); gr.addColorStop(0.3,'#57a27c'); gr.addColorStop(0.62,'#377d5d'); gr.addColorStop(1,'#1f5440');
  g.lineCap='round'; g.lineJoin='round';
  g.strokeStyle='#c99a4a'; g.lineWidth=6; g.beginPath(); g.moveTo(58,8); g.bezierCurveTo(98,2,98,52,62,50); g.stroke();
  g.strokeStyle='#f0cd84'; g.lineWidth=1.8; g.beginPath(); g.moveTo(60,6); g.bezierCurveTo(95,2,95,49,64,48); g.stroke();
  g.strokeStyle='#2f7357'; g.lineWidth=10; g.beginPath(); g.moveTo(4,44); g.quadraticCurveTo(-26,34,-46,6); g.stroke();
  g.strokeStyle='rgba(180,230,200,.45)'; g.lineWidth=2.4; g.beginPath(); g.moveTo(2,40); g.quadraticCurveTo(-24,31,-44,4); g.stroke();
  g.fillStyle=gr; g.beginPath(); g.moveTo(0,2); g.lineTo(60,2); g.lineTo(66,58); g.quadraticCurveTo(32,68,-6,58); g.closePath(); g.fill();
  g.fillStyle='#16402f'; g.beginPath(); g.ellipse(30,2,30,7.5,0,0,7); g.fill(); g.fillStyle='#7cc3d6'; g.beginPath(); g.ellipse(30,4,25,5,0,0,7); g.fill();
  g.strokeStyle='#e4b968'; g.lineWidth=3; g.beginPath(); g.ellipse(30,2,30,7.5,0,0,7); g.stroke(); g.beginPath(); g.moveTo(-4,46); g.quadraticCurveTo(30,56,64,46); g.stroke();
  g.save(); g.translate(-50,2); g.rotate(-0.75); g.fillStyle='#d4a452'; g.beginPath(); g.ellipse(0,0,15,6,0,0,7); g.fill(); g.fillStyle='#8a6426';
  for(var i=-2;i<=2;i++){ g.beginPath(); g.arc(i*5,Math.abs(i)%2*1.5-0.5,1.2,0,7); g.fill(); } g.restore(); g.restore();
}
function sandDrawScoop(g,x,y,css){
  g.save(); g.translate(x+20,y-86); g.rotate(-0.42);
  g.save(); g.filter='blur(8px)'; g.fillStyle='rgba(40,28,12,.26)'; g.beginPath(); g.ellipse(46,82,44,16,0,0,7); g.fill(); g.restore();
  g.strokeStyle='#8c5f36'; g.lineCap='round'; g.lineWidth=11; g.beginPath(); g.moveTo(40,2); g.lineTo(108,-6); g.stroke();
  g.strokeStyle='#c69a68'; g.lineWidth=3; g.beginPath(); g.moveTo(42,-1); g.lineTo(106,-9); g.stroke();
  g.fillStyle='#6f4826'; g.beginPath(); g.ellipse(12,4,34,20,0,0,7); g.fill(); g.fillStyle='#b98550'; g.beginPath(); g.ellipse(12,1,32,17,0,0,7); g.fill();
  g.fillStyle=css; g.beginPath(); g.ellipse(9,1,27,12.500,0,0,7); g.fill(); g.fillStyle='rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(3,-3,15,5,0,0,7); g.fill(); g.restore();
}
function sandDrawMold(g,x,y,shape,kind,z){
  /* z: 1 떠 있음 → 0 눌림 */
  var s=1+z*0.10; g.save(); g.translate(x,y-z*22);
  g.save(); g.translate(z*24+6,z*36+7); g.filter='blur('+(3+z*7)+'px)'; g.fillStyle='rgba(44,26,10,.42)'; g.scale(s,s);
  if(kind==='mold') sandShapeFill(g,shape,60); else { g.beginPath(); g.arc(0,0,62,0,7); g.fill(); } g.restore();
  g.scale(s,s);
  if(kind==='mold'){
    var c={star:['#f2c14e','#c98a1f'],heart:['#e88a7c','#b9503f'],flower:['#b796d8','#7a5a9c'],castle:['#7fb4d6','#3f7599']}[shape]||['#f2c14e','#c98a1f'];
    g.lineJoin='round'; g.strokeStyle=c[1]; g.fillStyle=c[1]; g.lineWidth=9; sandShapePath(g,shape,60); g.stroke(); sandShapeFill(g,shape,60);
    g.translate(-2,-5); var gr=g.createLinearGradient(-50,-60,50,60); gr.addColorStop(0,'#fff'); gr.addColorStop(0.18,c[0]); gr.addColorStop(1,c[1]);
    g.fillStyle=gr; sandShapeFill(g,shape,58); g.strokeStyle='rgba(255,255,255,.55)'; g.lineWidth=2.2; sandShapePath(g,shape,48); g.stroke();
  }else{
    var w=g.createRadialGradient(-22,-26,6,0,0,66); w.addColorStop(0,'#d9a873'); w.addColorStop(0.6,'#a8743f'); w.addColorStop(1,'#744a24');
    g.fillStyle='#5d3a1b'; g.beginPath(); g.arc(3,5,62,0,7); g.fill(); g.fillStyle=w; g.beginPath(); g.arc(0,0,61,0,7); g.fill();
    g.strokeStyle='rgba(74,44,18,.32)'; g.lineWidth=1.3; for(var i=1;i<6;i++){ g.beginPath(); g.ellipse(3,2,i*10.5,i*9.6,0.3,0,7); g.stroke(); }
    var k=g.createRadialGradient(-8,-10,2,0,0,28); k.addColorStop(0,'#f0cb9a'); k.addColorStop(1,'#8f5f33');
    g.fillStyle='rgba(50,28,10,.35)'; g.beginPath(); g.arc(5,7,27,0,7); g.fill(); g.fillStyle=k; g.beginPath(); g.arc(0,0,25,0,7); g.fill();
  }
  g.restore();
}
function sandOverlay(dt){
  var S=SAND,c=document.getElementById('sandOver'); if(!c) return;
  var g=c.getContext('2d'), i; g.setTransform(S.dpr,0,0,S.dpr,0,0); g.clearRect(0,0,S.w,S.h);
  var ids=Object.keys(S.pt), down=ids.length>0, P=down?S.pt[ids[0]]:null, H0=P||S.hover;
  S.stick.lift+=((down&&S.tool==='stick'?0:1)-S.stick.lift)*Math.min(1,dt*13);
  if(S.tool==='stick'){
    if(H0){ S.stick.x=H0.x; S.stick.y=H0.y; }
    if(P&&(P.sx||P.sy)){ var want=Math.atan2(-Math.abs(P.sy)-26-Math.min(20,Math.abs(P.sx)),22-P.sx*1.5); S.stick.ang+=(clampNum(want,-2.0,-0.62)-S.stick.ang)*Math.min(1,dt*5); }
    sandDrawStick(g,S.stick.x,S.stick.y,S.stick.lift,S.stick.ang);
    if(P&&S.stick.lift<0.3){ g.save(); var tone=SAND_TONES[0]; SAND_TONES.forEach(function(t){if(t.id===S.tone) tone=t;}); g.restore(); }
  }
  /* 물방울 */
  for(i=S.drops.length-1;i>=0;i--){ var d=S.drops[i]; d.t+=dt/d.dur;
    if(d.t>=1){ sandDropLand(d); S.drops.splice(i,1); continue; }
    if(d.t<0) continue;
    var u=d.t, x=d.x0+(d.x1-d.x0)*u, y=d.y0+(d.y1-d.y0)*u*u*0.6+(d.y1-d.y0)*u*0.4;
    g.strokeStyle='rgba(214,240,250,.92)'; g.lineWidth=d.r; g.lineCap='round'; g.beginPath(); g.moveTo(x,y); g.lineTo(x-(d.x1-d.x0)*0.05,y-7-8*u); g.stroke();
    g.fillStyle='rgba(120,185,214,.55)'; g.beginPath(); g.arc(x,y,d.r*0.7,0,7); g.fill(); }
  for(i=S.rings.length-1;i>=0;i--){ var r=S.rings[i]; r.t+=dt*3.4; if(r.t>=1){S.rings.splice(i,1);continue;}
    g.strokeStyle='rgba(235,250,255,'+(0.55*(1-r.t))+')'; g.lineWidth=1.1; g.beginPath(); g.ellipse(r.x,r.y,2+r.t*r.s,1.6+r.t*r.s*0.8,0,0,7); g.stroke(); }
  var css='#e0b67c'; SAND_TONES.forEach(function(t){ if(t.id===S.tone) css=t.css; });
  for(i=S.grains.length-1;i>=0;i--){ var a=S.grains[i]; a.t+=dt/a.dur; if(a.t>=1){S.grains.splice(i,1);continue;}
    g.globalAlpha=0.9; g.fillStyle=a.c||css; var gx=a.x0+(a.x1-a.x0)*a.t, gy=a.y0+(a.y1-a.y0)*a.t-(a.arc||0)*4*a.t*(1-a.t); g.fillRect(gx,gy,a.r,a.r*(a.arc?1:1.9)); g.globalAlpha=1; }
  sandDust(g,dt,css);
  if(S.tool==='water'&&H0) sandDrawCan(g,H0.x,H0.y,down);
  if(S.tool==='pour'&&H0) sandDrawScoop(g,H0.x,H0.y,css);
  if((S.tool==='mold'||S.tool==='stamp')){
    if(S.press){ S.press.t+=dt; var pt=S.press.t,z=pt<0.16?1-pt/0.16:pt<0.34?0:Math.min(1,(pt-0.34)/0.2);
      if(!S.press.done&&pt>=0.2){ S.press.done=true; var wet=sandImprint(S.press.gx,S.press.gy,S.press.shape,S.tool); sandSfx('press',0.8); if(navigator.vibrate) try{navigator.vibrate(12);}catch(e){}
        if(S.tool==='mold') sandHint(wet>0.45?'젖은 모래라 모양이 더 단단하게 섰어요':'촉촉한 모래를 꼭꼭 채워 찍었어요. 손가락으로 허물어도 좋아요'); }
      g.globalAlpha=pt>0.42?Math.max(0,1-(pt-0.42)/0.16):1; sandDrawMold(g,S.press.x,S.press.y,S.press.shape,S.tool,z); g.globalAlpha=1; if(pt>0.6) S.press=null;
    }else if(S.hover&&S.hover.mouse){ g.globalAlpha=0.5; sandDrawMold(g,S.hover.x,S.hover.y,S.shape,S.tool,1); g.globalAlpha=1; }
  }
  if((S.tool==='finger'||S.tool==='palm')&&S.hover&&S.hover.mouse&&!down){ var hr=S.tool==='palm'?38:13;
    g.save(); g.filter='blur(3px)'; g.fillStyle='rgba(60,36,14,.20)'; g.beginPath(); g.ellipse(S.hover.x+3,S.hover.y+4,hr,hr*0.94,0,0,7); g.fill(); g.restore();
    g.strokeStyle='rgba(255,250,235,.75)'; g.lineWidth=1.5; g.beginPath(); g.arc(S.hover.x,S.hover.y,hr,0,7); g.stroke(); }
  if(S.sweep){ var sx=S.frame+S.sweep.p*(S.w-S.frame*2), wg=g.createLinearGradient(sx-9,0,sx+13,0);
    wg.addColorStop(0,'#c99a63'); wg.addColorStop(0.5,'#a8743f'); wg.addColorStop(1,'#7a5028');
    g.save(); g.filter='blur(6px)'; g.fillStyle='rgba(50,30,10,.35)'; g.fillRect(sx+4,S.frame+4,24,S.h-S.frame*2-4); g.restore();
    g.fillStyle=wg; g.fillRect(sx-9,S.frame+1,22,S.h-S.frame*2-2); g.fillStyle='rgba(255,235,200,.4)'; g.fillRect(sx-8,S.frame+1,2,S.h-S.frame*2-2); }
}
function clampNum(v,a,b){ return v<a?a:v>b?b:v; }
function sandDropLand(d){
  var S=SAND,x=(d.x1-S.frame)/S.cell,y=(d.y1-S.frame)/S.cell; if(x<1||y<1||x>S.gw-2||y>S.gh-2) return;
  var R=d.r>2?2.1:1.5, X=Math.round(x),Y=Math.round(y), pool=S.d[(Y*S.gw+X)*4+2]>0.25;
  for(var j=-3;j<=3;j++) for(var i=-3;i<=3;i++){ var xx=X+i,yy=Y+j; if(xx<0||yy<0||xx>=S.gw||yy>=S.gh) continue; var q=(i*i+j*j)/(R*R); if(q>1.6) continue; var k=(yy*S.gw+xx)*4, w=Math.max(0,1-q/1.6);
    S.d[k+2]+=1.15*w; if(pool) S.v[yy*S.gw+xx]-=0.34*w; else if(S.d[k+1]<0.5) S.d[k]=Math.max(0.1,S.d[k]-0.16*w); }
  sandWake(x,y,4,40); if(pool||Math.random()<0.3) S.rings.push({x:d.x1,y:d.y1,t:0,s:pool?11:5});
  if(Math.random()<0.35) sandSfx(pool?'plip':'drop',0.5);
}

/* ---- 소리: 사각사각, 톡톡 ---- */
function sandAudio(){
  var S=SAND; if(!S.sound) return null;
  if(!S.ac){ var A=window.AudioContext||window.webkitAudioContext; if(!A) return null; try{ S.ac=new A(); }catch(e){ return null; }
    var n=S.ac.sampleRate*2,b=S.ac.createBuffer(1,n,S.ac.sampleRate),d=b.getChannelData(0); for(var i=0;i<n;i++) d[i]=(Math.random()*2-1)*(Math.random()<0.25?1:0.35); S.nb=b;
    var src=S.ac.createBufferSource(); src.buffer=b; src.loop=true; S.bp=S.ac.createBiquadFilter(); S.bp.type='bandpass'; S.bp.frequency.value=2300; S.bp.Q.value=0.5;
    S.sg=S.ac.createGain(); S.sg.gain.value=0; src.connect(S.bp); S.bp.connect(S.sg); S.sg.connect(S.ac.destination); src.start(); }
  if(S.ac.state==='suspended') S.ac.resume(); return S.ac;
}
function sandSfx(kind,vol){
  var S=SAND; if(!S.sound||!S.ac||S.ac.state!=='running') return; var t=S.ac.currentTime,g=S.ac.createGain(); g.connect(S.ac.destination);
  if(kind==='press'){ var s=S.ac.createBufferSource(); s.buffer=S.nb; var f=S.ac.createBiquadFilter(); f.type='lowpass'; f.frequency.value=900; s.connect(f); f.connect(g); g.gain.setValueAtTime(0.22*vol,t); g.gain.exponentialRampToValueAtTime(0.0008,t+0.2); s.start(t,Math.random()); s.stop(t+0.22); return; }
  /* 젖은 모래가 손에 붙었다 떨어지는 소리 */
  if(kind==='squish'){ var q=S.ac.createBufferSource(),w=S.ac.createBiquadFilter(),D=0.10+Math.random()*0.07; q.buffer=S.nb; w.type='bandpass'; w.Q.value=5; var f0=360+Math.random()*180; w.frequency.setValueAtTime(f0,t); w.frequency.exponentialRampToValueAtTime(f0*(2+Math.random()*1.4),t+D); q.connect(w); w.connect(g);
    g.gain.setValueAtTime(0.0008,t); g.gain.exponentialRampToValueAtTime(0.42*vol,t+D*0.45); g.gain.exponentialRampToValueAtTime(0.0008,t+D); q.start(t,Math.random()); q.stop(t+D+0.02); return; }
  var o=S.ac.createOscillator(); o.type='sine'; var b=kind==='plip'?760+Math.random()*700:300+Math.random()*160; o.frequency.setValueAtTime(b,t); o.frequency.exponentialRampToValueAtTime(b*(kind==='plip'?1.7:0.6),t+0.06);
  g.gain.setValueAtTime((kind==='plip'?0.035:0.02)*vol,t); g.gain.exponentialRampToValueAtTime(0.0005,t+0.09); o.connect(g); o.start(t); o.stop(t+0.1);
}

/* ---- 매 화면: 손과 도구를 모래에 적용 ---- */
function sandApply(dt){
  var S=SAND, scr=0, wettish=0;
  Object.keys(S.pt).forEach(function(id){
    var p=S.pt[id], Q=p.q&&p.q.length?p.q.splice(0):[[p.x,p.y]];
    for(var qi=0;qi<Q.length;qi++) one(p,Q[qi][0],Q[qi][1],dt/Q.length);
    if(p.up) delete S.pt[id];
  });
  function one(p,PX,PY,dt){
    var gx=(PX-S.frame)/S.cell, gy=(PY-S.frame)/S.cell, lx=p.gx, ly=p.gy;
    var dx=gx-lx, dy=gy-ly, dist=Math.sqrt(dx*dx+dy*dy), speed=dist*S.cell/Math.max(dt,0.004);
    p.sx=(p.sx||0)*0.8+dx*S.cell*0.2*3; p.sy=(p.sy||0)*0.8+dy*S.cell*0.2*3;
    if(speed<30) p.t+=dt; else p.t+=(0.22-p.t)*Math.min(1,dt*4.5);
    if(S.tool==='finger'||S.tool==='stick'){
      var stick=S.tool==='stick', e=1-Math.exp(-p.t/(stick?0.8:1.15));
      var r=(stick?3.6+2.6*e:p.r*(0.92+0.6*e+1.25*(1-Math.exp(-p.t/3))))/S.cell, dep=stick?3.0+6*e:3.3+(S.base+2)*e*(p.press?0.7+p.press*0.6:1);
      r=Math.max(r,1.5);
      var n=Math.max(1,Math.ceil(dist/Math.max(0.8,r*0.38)));
      for(var i=1;i<=n;i++){
        var x=lx+dx*i/n, y=ly+dy*i/n; p.ref+=(sandAround(x,y,r*2.7)-p.ref)*Math.min(1,0.10+0.05*n);
        p.ref=clampNum(p.ref,1.2,16);
        var mv=sandCarve(x,y,r,p.ref,Math.min(dep,p.ref+(stick?0:5)),dist>0.2?dx:0,dist>0.2?dy:0,stick?1.2:1.7+1.6*e);
        if(dist>0.4&&Math.random()<0.5&&mv>0.4&&sandWetAt(x,y)<0.35) sandFling(x,y,dx/dist,dy/dist,r);
      }
      scr=Math.max(scr,Math.min(1,speed/700)*(stick?0.7:1)+(speed<30&&p.t<1.6?0.10:0)); wettish=sandWetAt(gx,gy);
    }else if(S.tool==='palm'){
      var R=38/S.cell, nn=Math.max(1,Math.ceil(dist/(R*0.4)));
      for(var a=1;a<=nn;a++) sandPalm(lx+dx*a/nn,ly+dy*a/nn,R); scr=Math.max(scr,Math.min(1,speed/900)*0.8); wettish=sandWetAt(gx,gy);
    }else if(S.tool==='water'){
      p.acc=(p.acc||0)+dt*190; while(p.acc>1){ p.acc--; var an=Math.random()*6.283, rr=Math.pow(Math.random(),0.6)*(22+Math.min(16,p.t*7)), ex=p.x+Math.cos(an)*rr, ey=p.y+Math.sin(an)*rr*0.86;
        S.drops.push({x0:p.x+13+Math.cos(an)*9,y0:p.y-88+Math.sin(an)*5,x1:ex,y1:ey,t:-Math.random()*0.2,dur:0.30+Math.random()*0.08,r:1.3+Math.random()*1.3}); }
    }else if(S.tool==='pour'){
      sandPour(gx,gy,dt); for(var z=0;z<5;z++) S.grains.push({x0:p.x+2+Math.random()*9,y0:p.y-74,x1:p.x+(Math.random()-0.5)*8,y1:p.y+(Math.random()-0.5)*5,t:-0,dur:0.2+Math.random()*0.08,r:1.1+Math.random()*0.8}); scr=Math.max(scr,0.22);
    }
    if(S.tool==='finger'||S.tool==='stick'||S.tool==='palm') sandStir(PX,PY,dx,dy,dist,speed,sandWetAt(gx,gy),dt);
    p.gx=gx; p.gy=gy;
  }
  S.vig*=Math.exp(-dt*1.5);
  if(S.ac&&S.sg){ var tg=S.sound?scr*0.13*(1-Math.min(1,wettish)*0.72):0; S.sg.gain.setTargetAtTime(tg,S.ac.currentTime,0.035); S.bp.frequency.setTargetAtTime(S.tool==='stick'?3300:(1500+scr*1500)*(1-wettish*0.45),S.ac.currentTime,0.05); }
}
/* 마른 모래와 젖은 모래가 손에 다르게 닿는다: 마르면 사각사각 잘게, 젖으면 찔꺽하고 묵직하게.
   마른 모래를 마구 휘저으면 힘(vig)이 쌓여 고운 모래가 바람에 실리듯 휘날린다 */
function sandStir(px,py,dx,dy,dist,speed,wet,dt){
  var S=SAND,now=performance.now(); if(dist<0.25) return; var damp=wet>0.35;
  if(now>S.feelT&&speed>70){ S.feelT=now+(damp?170+Math.random()*90:75);
    if(damp) sandSfx('squish',Math.min(1,0.45+speed/1400));
    if(navigator.vibrate) try{ navigator.vibrate(damp?16:4); }catch(e){} }
  if(damp) return;
  S.vig=Math.min(1.6,S.vig+Math.max(0,speed-420)/1000*dt*2.2);
  if(S.vig<0.22||speed<380) return;
  var calm=typeof reducedMotion!=='undefined'&&reducedMotion, n=calm?0:Math.min(14,S.vig*dt*420+Math.random()), ux=dx/dist,uy=dy/dist,R=S.tool==='palm'?34:12;
  for(var i=1;i<=n&&S.dust.length<260;i++){ var puff=Math.random()<0.14,sp=Math.min(260,speed*0.16)*(0.35+Math.random()),an=(Math.random()-0.5)*1.5,c=Math.cos(an),s=Math.sin(an);
    S.dust.push({x:px+(Math.random()-0.5)*R*2,y:py+(Math.random()-0.5)*R*1.4,vx:(ux*c-uy*s)*sp,vy:(ux*s+uy*c)*sp-24-Math.random()*42,t:0,dur:(puff?0.9:0.55)+Math.random()*0.7,r:puff?12+Math.random()*18:1+Math.random()*1.5,p:puff,w:Math.random()*6.3}); }
}
function sandDust(g,dt,css){
  var S=SAND,L=S.dust,i; if(!L.length) return; g.save(); g.fillStyle=css;
  for(i=L.length-1;i>=0;i--){ var d=L[i]; d.t+=dt/d.dur; if(d.t>=1){ L.splice(i,1); continue; }
    var k=Math.exp(-dt*(d.p?2.6:1.9)); d.vx=d.vx*k+(16+Math.sin(d.w+d.t*7)*20)*dt*(d.p?1:2.6); d.vy=d.vy*k+(d.p?-7:26*d.t)*dt; d.x+=d.vx*dt; d.y+=d.vy*dt;
    var a=Math.min(1,d.t*9)*(1-d.t);
    if(d.p){ var r=d.r*(1+d.t*1.7),q=g.createRadialGradient(d.x,d.y,0,d.x,d.y,r); q.addColorStop(0,css+'66'); q.addColorStop(1,css+'00'); g.globalAlpha=a*1.1; g.fillStyle=q; g.fillRect(d.x-r,d.y-r,r*2,r*2); g.fillStyle=css; }
    else { g.globalAlpha=a*0.32; g.fillStyle='#5a3a1a'; g.fillRect(d.x+2.5,d.y+4+d.t*7,d.r,d.r); g.globalAlpha=Math.min(1,a*1.3); g.fillStyle=i%3?css:'#fff4dc'; g.fillRect(d.x,d.y,d.r+0.5,d.r+0.5); } }
  g.restore();
}
function sandWetAt(x,y){ var S=SAND; x=clampNum(Math.round(x),0,S.gw-1); y=clampNum(Math.round(y),0,S.gh-1); return S.d[(y*S.gw+x)*4+1]; }
function sandFling(x,y,ux,uy,r){
  var S=SAND,s=Math.random()<0.5?-1:1,d=(r*1.3+Math.random()*7),gx=x+(-uy*s)*d+ux*Math.random()*5,gy=y+(ux*s)*d+uy*Math.random()*5,X=Math.round(gx),Y=Math.round(gy);
  if(X<1||Y<1||X>=S.gw-1||Y>=S.gh-1) return; S.d[(Y*S.gw+X)*4]+=0.45; 
  if(S.grains.length<120) S.grains.push({x0:x*S.cell+S.frame,y0:y*S.cell+S.frame,x1:gx*S.cell+S.frame,y1:gy*S.cell+S.frame,t:0,dur:0.16+Math.random()*0.12,r:1.4,arc:5});
}
function sandPalm(x,y,R){
  var S=SAND,d=S.d,ref=0,n=0,i,j,k,q; var x0=Math.max(0,Math.floor(x-R)),x1=Math.min(S.gw-1,Math.ceil(x+R)),y0=Math.max(0,Math.floor(y-R)),y1=Math.min(S.gh-1,Math.ceil(y+R));
  for(j=y0;j<=y1;j++) for(i=x0;i<=x1;i++){ q=((i-x)*(i-x)+(j-y)*(j-y))/(R*R); if(q<1){ ref+=d[(j*S.gw+i)*4]; n++; } } ref/=n||1;
  for(j=y0;j<=y1;j++) for(i=x0;i<=x1;i++){ q=((i-x)*(i-x)+(j-y)*(j-y))/(R*R); if(q<1){ k=(j*S.gw+i)*4; d[k]+=(ref+(S.rn[j*S.gw+i]-1)*0.25-d[k])*0.24*(1-q*q); if(d[k+2]>0.1) S.v[j*S.gw+i]-=0.05*(1-q); } }
  sandWake(x,y,R+2,20);
}
function sandPour(x,y,dt){
  var S=SAND,R=3.1,add=70*dt; for(var i=0;i<26;i++){ var a=Math.random()*6.283,r=Math.sqrt(Math.random())*R,X=Math.round(x+Math.cos(a)*r),Y=Math.round(y+Math.sin(a)*r); if(X<0||Y<0||X>=S.gw||Y>=S.gh) continue; var k=(Y*S.gw+X)*4; if(S.d[k]<21){ S.d[k]+=add/26*2.4; S.d[k+1]*=0.9; } }
  sandWake(x,y,R+4,34);
}
function sandSweepStep(dt){
  var S=SAND,s=S.sweep; if(!s) return; var a=Math.floor(s.p*S.gw); s.p=Math.min(1,s.p+dt/0.85); var b=Math.min(S.gw,Math.ceil(s.p*S.gw)+1);
  for(var y=0;y<S.gh;y++) for(var x=a;x<b;x++){ var k=(y*S.gw+x)*4; S.d[k]=S.base+sandNoise()*0.2+Math.sin(y*1.7)*0.10; S.d[k+1]*=0.12; S.d[k+2]=0; S.d[k+3]=0; S.v[y*S.gw+x]=0; }
  S.dirty=true; if(S.sg) S.sg.gain.setTargetAtTime(S.sound?0.09:0,S.ac.currentTime,0.03);
  if(s.p>=1){ S.sweep=null; if(S.sg) S.sg.gain.setTargetAtTime(0,S.ac.currentTime,0.05); }
}
function sandFrame(now){
  var S=SAND; if(!S.open) return; S.raf=requestAnimationFrame(sandFrame);
  var dt=Math.min(0.05,(now-S.last)/1000||0.016); S.last=now; if(!S.d) return;
  sandApply(dt); sandSweepStep(dt); sandStep();
  var watery=false; if(S.tick%20===0){ for(var k=2;k<S.d.length;k+=68) if(S.d[k]>0.1){watery=true;break;} S.watery=watery; }
  if(S.dirty||S.texNew||S.watery||(S.gl&&S.gl.isContextLost())){ sandDraw(); S.dirty=false; }
  sandOverlay(dt);
}
function sizeSandCanvas(){
  var wrap=document.getElementById('sandWrap'),c=document.getElementById('sandCanvas'),o=document.getElementById('sandOver'); if(!wrap||!c) return;
  var w=wrap.clientWidth,h=wrap.clientHeight; if(w<40||h<40) return; var S=SAND; S.dpr=Math.min(window.devicePixelRatio||1,2,Math.max(1,Math.sqrt(3000000/(w*h)))); if(S.soft) S.dpr=1;
  [c,o].forEach(function(e){ var W=Math.round(w*S.dpr),Hh=Math.round(h*S.dpr); if(e.width!==W||e.height!==Hh){ e.width=W; e.height=Hh; } });
  var first=!S.stick.x; sandAlloc(w,h); if(first||S.stick.x>w||S.stick.y>h){ S.stick.x=w*0.56; S.stick.y=h*0.66; } S.dirty=true;
}
function openSand(){
  var panel=document.getElementById('sandPanel'); if(!panel) return;
  toggleDrawer(false); resetZoom(); panel.hidden=false; SAND.open=true; document.body.classList.add('sanding'); SAND.pt={}; SAND.hover=null; SAND.drops=[]; SAND.grains=[]; SAND.rings=[]; SAND.dust=[]; SAND.vig=0;
  setSandTool(SAND.tool); sizeSandCanvas(); SAND.texNew=true; SAND.last=performance.now(); cancelAnimationFrame(SAND.raf);
  /* 모래 놀이를 하는 동안 집 화면과 다른 놀이가 쓰던 메모리를 돌려준다. 방으로 돌아가면 저절로 다시 만든다 */
  if(typeof pxFree==='function') pxFree(); if(typeof H!=='undefined'&&H.gl&&!H.lost) try{ if(H.paintRT) H.paintRT.dispose(); }catch(e){}
  SAND.raf=requestAnimationFrame(sandFrame);
}
function closeSand(){
  var panel=document.getElementById('sandPanel'); if(panel) panel.hidden=true;
  if(SAND.open&&SAND.d){ sandDraw(); sandToTable(); }
  SAND.open=false; document.body.classList.remove('sanding'); cancelAnimationFrame(SAND.raf); if(SAND.sg) SAND.sg.gain.setTargetAtTime(0,SAND.ac.currentTime,0.02);
}
/* 내가 만든 모래가 방 안 물모래 탁자에도 그대로 놓인다 */
function sandToTable(){
  var c=document.getElementById('sandCanvas'); if(!c||!c.width) return; var t=SAND.table||(SAND.table=document.createElement('canvas')); t.width=1024; t.height=624;
  var g=t.getContext('2d'), f=SAND.frame*SAND.dpr, w=c.width-f*2,h=c.height-f*2, tall=h>w; g.save();
  if(tall){ g.translate(512,312); g.rotate(-Math.PI/2); var s=Math.max(1024/h,624/w); g.drawImage(c,f,f,w,h,-w*s/2,-h*s/2,w*s,h*s); }
  else { var s2=Math.max(1024/w,624/h); g.drawImage(c,f,f,w,h,512-w*s2/2,312-h*s2/2,w*s2,h*s2); }
  g.restore(); if(SAND.onTable) SAND.onTable(t);
}
function bindSandCanvas(){
  var c=document.getElementById('sandCanvas'); if(!c||c.dataset.bound) return; c.dataset.bound='1';
  document.getElementById('sandClose').onclick=closeSand;
  document.getElementById('sandClear').onclick=function(){ SAND.sweep={p:0}; sandAudio(); sandHint('모래를 고르게 폈어요. 다시 시작해 볼까요'); };
  var sb=document.getElementById('sandSound');
  function paint(){ sb.innerHTML=sandIcon(SAND.sound?'on':'off'); sb.setAttribute('aria-label',SAND.sound?'모래 소리 끄기':'모래 소리 켜기'); }
  sb.onclick=function(){ SAND.sound=!SAND.sound; if(SAND.sound) sandAudio(); paint(); sandSave(); }; paint();
  document.querySelectorAll('#sandTools [data-tool]').forEach(function(b){ b.onclick=function(){ setSandTool(b.dataset.tool); }; });
  function pos(e){ var r=c.getBoundingClientRect(); return {x:e.clientX-r.left,y:e.clientY-r.top}; }
  c.addEventListener('pointerdown',function(e){
    e.preventDefault(); e.stopPropagation(); try{c.setPointerCapture(e.pointerId);}catch(err){} sandAudio(); if(!SAND.d||SAND.sweep) return;
    var q=pos(e),S=SAND,gx=(q.x-S.frame)/S.cell,gy=(q.y-S.frame)/S.cell; S.hover={x:q.x,y:q.y,mouse:e.pointerType==='mouse'};
    if(S.tool==='mold'||S.tool==='stamp'){ if(!S.press) S.press={x:q.x,y:q.y,gx:gx,gy:gy,shape:S.shape,t:0}; return; }
    var cr=e.pointerType==='touch'&&Math.max(e.width||0,e.height||0)>6?clampNum(Math.max(e.width,e.height)*0.42,10,24):13;
    S.pt[e.pointerId]={x:q.x,y:q.y,q:[],gx:gx,gy:gy,t:0,r:cr,ref:sandAround(gx,gy,cr/S.cell*1.8),press:e.pointerType==='pen'?e.pressure:0};
    if(navigator.vibrate&&S.tool!=='water') try{navigator.vibrate(5);}catch(er){}
  });
  c.addEventListener('pointermove',function(e){ var q=pos(e),p=SAND.pt[e.pointerId]; if(p){ e.preventDefault(); p.x=q.x; p.y=q.y; var co=e.getCoalescedEvents?e.getCoalescedEvents():null; if(co&&co.length>1) co.forEach(function(v){var z=pos(v);p.q.push([z.x,z.y]);}); else p.q.push([q.x,q.y]); if(p.q.length>40) p.q=p.q.filter(function(_,i){return i%2;});
      if(e.pointerType==='touch'&&Math.max(e.width||0,e.height||0)>6) p.r+=(clampNum(Math.max(e.width,e.height)*0.42,10,24)-p.r)*0.2; if(e.pointerType==='pen') p.press=e.pressure; }
    SAND.hover={x:q.x,y:q.y,mouse:e.pointerType==='mouse'}; });
  function end(e){ var p=SAND.pt[e.pointerId]; if(!p) return; if(p.q.length) p.up=true; else delete SAND.pt[e.pointerId]; }
  c.addEventListener('pointerup',end); c.addEventListener('pointercancel',end);
  c.addEventListener('pointerleave',function(e){ if(e.pointerType==='mouse'&&!SAND.pt[e.pointerId]) SAND.hover=null; });
}
window.addEventListener('resize',function(){ if(SAND.open) sizeSandCanvas(); });

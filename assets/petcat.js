/* 로제타의 집 — 헬렌의 고양이 쓰다듬기
   위에서 내려다본, 식빵 자세로 엎드린 치즈 고양이. 털 한 올 한 올을 그려
   손가락으로 쓸면 그 방향으로 털결이 눕고, 거꾸로 쓸면 털이 일어서고,
   꼬리를 바깥으로 쓸면 쭉 늘어난다. 쓰다듬는 동안 골골 소리가 커진다.
   집 안에서 고양이를 누르거나, 주소 끝에 ?pet=1 을 붙이면 열린다. */
(function(){
var PAL={cream:[242,203,148],ginger:[226,160,98],stripe:[176,102,46],white:[250,240,224],pink:[236,168,160],dark:[120,70,36]};
var LIGHT={x:-0.42,y:-0.55,z:0.72};
var panel=null,cv=null,g=null,W=0,Hh=0,DPR=1,S=1,OX=0,OY=0,raf=0,open=false;
var fr=0,strands=[],tail=[],stretch=1,stretchV=0,last=0,stroke=0,purrG=null,AC=null,eyesOpen=1,touchT=99,ptr=null,breath=0;

function rnd(seed){ var s=seed||1; return function(){ s=(s*16807)%2147483647; return (s&0xffffff)/0xffffff; }; }
function clamp(v,a,b){ return v<a?a:v>b?b:v; }
function smooth(a,b,x){ var t=clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); }
/* 값 노이즈 */
function hash(x,y){ var h=Math.sin(x*127.1+y*311.7)*43758.5453; return h-Math.floor(h); }
function noise(x,y){ var ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy; fx=fx*fx*(3-2*fx); fy=fy*fy*(3-2*fy);
  var a=hash(ix,iy),b=hash(ix+1,iy),c=hash(ix,iy+1),d=hash(ix+1,iy+1); return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy; }

/* ---------- 고양이 모양(위에서 본 모습, 머리가 위) ---------- */
var BODY={cy:36,ry:124,rx:62}, HEAD={cx:0,cy:-112,rx:50,ry:45};
function bodyRx(y){ return BODY.rx*(1+0.1*clamp((y-BODY.cy)/BODY.ry,-1,1)); }
function inBody(x,y){ var rx=bodyRx(y), t=(y-BODY.cy)/BODY.ry; return (x*x)/(rx*rx)+t*t<1; }
function inHead(x,y){ var rx=HEAD.rx*(y>HEAD.cy?1.06:1), dx=(x-HEAD.cx)/rx, dy=(y-HEAD.cy)/HEAD.ry; return dx*dx+dy*dy<1; }
var EARS=[[[-46,-132],[-38,-178],[-12,-152]],[[46,-132],[38,-178],[12,-152]]];
function triIn(p,a,b,c){ function s(p1,p2,p3){ return (p1[0]-p3[0])*(p2[1]-p3[1])-(p2[0]-p3[0])*(p1[1]-p3[1]); } var d1=s(p,a,b),d2=s(p,b,c),d3=s(p,c,a); return !((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0)); }
function inEar(x,y){ for(var i=0;i<2;i++){ var e=EARS[i]; if(triIn([x,y],e[0],e[1],e[2])) return i; } return -1; }
/* 꼬리: 엉덩이에서 오른쪽으로 감아 올라가는 길. stretch만큼 길어진다 */
var TAILP=[[0,148],[26,168],[58,166],[80,142],[86,104],[80,66],[70,38]];
function tailPts(k){ var out=[TAILP[0].slice()]; for(var i=1;i<TAILP.length;i++){ var f=i>=2?k:1, p=out[i-1]; out.push([p[0]+(TAILP[i][0]-TAILP[i-1][0])*f,p[1]+(TAILP[i][1]-TAILP[i-1][1])*f]); } return out; }
function tailAt(P,t){ var n=P.length-1, f=t*n, i=Math.min(n-1,Math.floor(f)), u=f-i, a=P[i], b=P[i+1];
  return {x:a[0]+(b[0]-a[0])*u,y:a[1]+(b[1]-a[1])*u,tx:b[0]-a[0],ty:b[1]-a[1]}; }
function tailR(t){ return 12-4*t; }

/* ---------- 무늬와 털 색 ---------- */
function coat(x,y,part){
  var n=noise(x*0.06,y*0.06), c=PAL.cream, k=0.22+0.34*n, s=0, w=0;
  if(part==='body'){
    var band=Math.sin((y+Math.abs(x)*0.55)*0.115+n*2.4);
    s=smooth(0.45,0.85,band)*smooth(-0.95,-0.35,-Math.abs(x)/bodyRx(y))*0.9;
    s=Math.max(s,smooth(14,4,Math.abs(x+(n-0.5)*6))*smooth(BODY.cy+BODY.ry-10,BODY.cy-BODY.ry+30,y)*0.7);
  } else if(part==='head'){
    var m=Math.sin(x*0.42+n*1.5); s=smooth(0.5,0.9,m)*smooth(-120,-150,y)*smooth(30,10,Math.abs(x));
    s=Math.max(s,smooth(0.6,0.95,Math.sin((y-HEAD.cy)*0.25+n))*smooth(36,50,Math.abs(x))*0.7);
    w=smooth(-134,-154,y)*smooth(26,10,Math.abs(x))*0.9;   /* 코끝 하얀 털 */
  } else if(part==='tail'){
    s=smooth(0.4,0.8,Math.sin(y*0.0+x*0+n*0)+0); /* 고리 무늬는 tail에서 따로 */
  }
  var r=lerp3(c,PAL.ginger,k); r=lerp3(r,PAL.stripe,clamp(s,0,1)*0.85); r=lerp3(r,PAL.white,clamp(w,0,1));
  return r;
}
/* 색을 몇 갈래로 묶어야 한 번에 많이 그릴 수 있다 */
function q8(c){ return [Math.round(c[0]/12)*12,Math.round(c[1]/12)*12,Math.round(c[2]/12)*12]; }
function lerp3(a,b,t){ return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]; }

/* ---------- 털 한 올씩 만들기 ---------- */
function build(){
  strands=[]; tail=[]; var R=rnd(9), sp=1.7;
  for(var y=-185;y<170;y+=sp){
    for(var x=-80;x<80;x+=sp){
      var px=x+(R()-0.5)*sp*0.9, py=y+(R()-0.5)*sp*0.9, part=null, dx=0, dy=1, len=9, nz=0;
      var ear=inEar(px,py);
      if(ear>=0){ part='ear'; var e=EARS[ear]; dx=e[1][0]-px; dy=e[1][1]-py; len=4.5; }
      else if(inHead(px,py)){ part='head'; var nx=px, ny=py+160; dx=nx; dy=ny; len=5.2+2*smooth(-130,-80,py); var ex=(px-HEAD.cx)/HEAD.rx, ey=(py-HEAD.cy)/HEAD.ry; nz=Math.sqrt(Math.max(0,1-ex*ex-ey*ey)); }
      else if(inBody(px,py)){ part='body'; var rx=bodyRx(py), side=px/rx; dx=side*0.55; dy=1; len=8+2*noise(px*0.05,py*0.05); var tt=(py-BODY.cy)/BODY.ry; nz=Math.sqrt(Math.max(0,1-side*side-tt*tt*0.85)); }
      else continue;
      var l=Math.hypot(dx,dy)||1; dx/=l; dy/=l;
      var col=coat(px,py,part==='ear'?'head':part);
      if(part==='ear'&&R()<0.5) col=lerp3(col,PAL.stripe,0.4);
      col=q8(col);
      var nxv=part==='body'?px/bodyRx(py):(px-HEAD.cx)/HEAD.rx, nyv=part==='body'?(py-BODY.cy)/BODY.ry:(py-HEAD.cy)/HEAD.ry;
      strands.push({x:px,y:py,rx:dx,ry:dy,cx:dx,cy:dy,len:len*(0.8+R()*0.4),c:col,nx:nxv,ny:nyv,nz:nz||0.3,ruf:0,jit:R()*6.28,part:part,press:0});
    }
  }
  /* 꼬리 털: 꼬리 길 위의 (t, 옆 위치)로 기억한다 */
  for(var i=0;i<1400;i++){
    var t=R(), o=(R()*2-1);
    var ring=smooth(0.35,0.8,Math.sin(t*26+0.4)), col=lerp3(lerp3(PAL.cream,PAL.ginger,0.55+0.3*R()),PAL.stripe,ring*0.8);
    col=q8(col); tail.push({t:t,o:o,len:7.5+R()*4,c:col,jit:R()*6.28,ruf:0,bend:0});
  }
}

/* ---------- 그리기 ---------- */
var BUCK=14;
function shadeOf(s,lx,ly){
  /* 몸의 둥근 부피(부드러운 빛) + 털 방향에 따른 윤기 */
  var lam=clamp(s.nx*LIGHT.x+s.ny*LIGHT.y+s.nz*LIGHT.z,0,1), sh=0.7+0.42*lam;
  var al=Math.abs(lx*LIGHT.x+ly*LIGHT.y); sh+=Math.pow(1-al,6)*0.12;
  sh*=1-0.2*smooth(0.6,1.0,Math.hypot(s.nx,s.ny));
  return sh;
}
function fillUnder(P){
  /* 초록 방석 */
  g.save(); g.translate(OX+4*S,OY+20*S);
  var cg=g.createRadialGradient(-40*S,-60*S,20*S,0,0,190*S); cg.addColorStop(0,'#8fb07a'); cg.addColorStop(0.7,'#5f8a55'); cg.addColorStop(1,'#3f6640');
  g.fillStyle=cg; g.beginPath(); g.ellipse(0,0,128*S,186*S,0,0,7); g.fill();
  g.strokeStyle='rgba(255,250,230,.35)'; g.lineWidth=2*S; g.setLineDash([5*S,6*S]); g.beginPath(); g.ellipse(0,0,116*S,174*S,0,0,7); g.stroke(); g.setLineDash([]);
  g.restore();
  /* 그림자 */
  g.save(); g.translate(OX+8*S,OY+(BODY.cy+10)*S); g.scale(1,(BODY.ry+34)/(BODY.rx+34));
  var sg=g.createRadialGradient(0,0,(BODY.rx-20)*S,0,0,(BODY.rx+40)*S); sg.addColorStop(0,'rgba(70,40,20,.32)'); sg.addColorStop(1,'rgba(70,40,20,0)');
  g.fillStyle=sg; g.beginPath(); g.arc(0,0,(BODY.rx+40)*S,0,7); g.fill(); g.restore();
  var grd=g.createRadialGradient(OX-30*S,OY-10*S,10*S,OX,OY+20*S,190*S); grd.addColorStop(0,'rgb(226,172,112)'); grd.addColorStop(1,'rgb(170,110,60)');
  g.fillStyle=grd; g.beginPath();
  for(var a=0;a<=64;a++){ var t=-1+2*a/64, y=BODY.cy+t*BODY.ry, rx=bodyRx(y)*Math.sqrt(Math.max(0,1-t*t)); if(a===0) g.moveTo(OX+rx*S,OY+y*S); else g.lineTo(OX+rx*S,OY+y*S); }
  for(a=64;a>=0;a--){ t=-1+2*a/64; y=BODY.cy+t*BODY.ry; rx=bodyRx(y)*Math.sqrt(Math.max(0,1-t*t)); g.lineTo(OX-rx*S,OY+y*S); }
  g.fill();
  g.beginPath(); g.ellipse(OX+HEAD.cx*S,OY+HEAD.cy*S,HEAD.rx*S,HEAD.ry*S,0,0,7); g.fill();
  EARS.forEach(function(e){ g.beginPath(); g.moveTo(OX+e[0][0]*S,OY+e[0][1]*S); g.lineTo(OX+e[1][0]*S,OY+e[1][1]*S); g.lineTo(OX+e[2][0]*S,OY+e[2][1]*S); g.fill(); });
  /* 꼬리 바탕 */
  g.strokeStyle='rgb(186,124,70)'; g.lineCap='round'; g.lineJoin='round';
  for(var i=0;i<P.length-1;i++){ g.lineWidth=tailR(i/(P.length-1))*2*S; g.beginPath(); g.moveTo(OX+P[i][0]*S,OY+P[i][1]*S); g.lineTo(OX+P[i+1][0]*S,OY+P[i+1][1]*S); g.stroke(); }
}
function draw(t){
  g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,cv.width,cv.height);
  var br=1+Math.sin(t*1.7)*0.006; breath=br;
  var P=tailPts(stretch);
  fillUnder(P);
  /* 같은 색끼리 묶어서 한 번에 긋는다 */
  var paths={}, order=[];
  function put(key,col,sh,x0,y0,x1,y1){
    var p=paths[key]; if(!p){ var wm=Math.max(0,1-sh); p=paths[key]={col:'rgb('+(clamp(col[0]*sh+wm*46,0,255)|0)+','+(clamp(col[1]*sh+wm*14,0,255)|0)+','+(clamp(col[2]*sh-wm*8,0,255)|0)+')',d:new Path2D()}; order.push(key); }
    p.d.moveTo(x0,y0); p.d.lineTo(x1,y1);
  }
  var tipx,tipy,mx,my;
  for(var i=0;i<strands.length;i++){
    var s=strands[i], up=1-0.55*s.ruf, L=s.len*(1+0.35*s.ruf)*(1-0.45*s.press);
    var ang=Math.atan2(s.cy,s.cx)+Math.sin(s.jit)*0.25*s.ruf, dx=Math.cos(ang), dy=Math.sin(ang);
    var x=OX+s.x*br*S, y=OY+s.y*br*S;
    mx=x+dx*L*0.5*up*S; my=y+dy*L*0.5*up*S; tipx=x+dx*L*up*S; tipy=y+dy*L*up*S;
    var sh=shadeOf(s,dx,dy)*(1+0.18*s.ruf);
    var ci=(s.c[0]|0)+','+(s.c[1]|0)+','+(s.c[2]|0);
    var q1=Math.round(sh*0.8*BUCK), q2=Math.round(sh*1.1*BUCK);
    put(ci+'r'+q1,s.c,q1/BUCK,x,y,mx,my);
    put(ci+'t'+q2,s.c,q2/BUCK,mx,my,tipx,tipy);
  }
  /* 꼬리 털 */
  for(i=0;i<tail.length;i++){
    var q=tail[i], a=tailAt(P,q.t), tl=Math.hypot(a.tx,a.ty)||1, txn=a.tx/tl, tyn=a.ty/tl, r=tailR(q.t)*0.95;
    var bx=a.x+(-tyn)*q.o*r, by=a.y+txn*q.o*r, ang2=Math.atan2(tyn,txn)+q.o*0.5+Math.sin(q.jit)*0.3*q.ruf;
    var ddx=Math.cos(ang2), ddy=Math.sin(ang2), L2=q.len*(1+0.3*q.ruf);
    var X=OX+bx*S, Y=OY+by*S, MX=X+ddx*L2*0.5*S, MY=Y+ddy*L2*0.5*S, TX=X+ddx*L2*S, TY=Y+ddy*L2*S;
    var sh2=0.62+0.5*clamp(-q.o*0.5+0.6,0,1)*0.9;
    var ci2=(q.c[0]|0)+','+(q.c[1]|0)+','+(q.c[2]|0), r1=Math.round(sh2*0.8*BUCK), r2=Math.round(sh2*1.08*BUCK);
    put(ci2+'r'+r1,q.c,r1/BUCK,X,Y,MX,MY); put(ci2+'t'+r2,q.c,r2/BUCK,MX,MY,TX,TY);
  }
  g.lineCap='round'; g.lineWidth=0.95*S;
  for(i=0;i<order.length;i++){ var pp=paths[order[i]]; g.strokeStyle=pp.col; g.stroke(pp.d); }
  face(t);
}
function face(t){
  /* 귀 속 분홍, 눈, 코, 수염 */
  g.save(); g.translate(OX,OY); g.scale(S*breath,S*breath);
  EARS.forEach(function(e,i){ var c=[(e[0][0]+e[1][0]+e[2][0])/3,(e[0][1]+e[1][1]+e[2][1])/3];
    g.fillStyle='rgba(236,160,152,.75)'; g.beginPath();
    for(var k=0;k<3;k++){ var p=[c[0]+(e[k][0]-c[0])*0.55,c[1]+(e[k][1]-c[1])*0.55+3]; if(k===0) g.moveTo(p[0],p[1]); else g.lineTo(p[0],p[1]); } g.fill(); });
  var open=eyesOpen;
  [-1,1].forEach(function(sd){
    var ex=sd*19, ey=-134;
    if(open>0.15){
      g.fillStyle='#4a3020'; g.beginPath(); g.ellipse(ex,ey,9.5,6.2*open,0,0,7); g.fill();
      var eg=g.createRadialGradient(ex-2,ey-2,1,ex,ey,8); eg.addColorStop(0,'#c4e68a'); eg.addColorStop(0.6,'#6aa64a'); eg.addColorStop(1,'#2e5a28');
      g.fillStyle=eg; g.beginPath(); g.ellipse(ex,ey,8.2,5.2*open,0,0,7); g.fill();
      g.fillStyle='#16201a'; g.beginPath(); g.ellipse(ex,ey,1.8,4.6*open,0,0,7); g.fill();
      g.fillStyle='rgba(255,255,255,.9)'; g.beginPath(); g.arc(ex+2.6,ey-1.8*open,1.4,0,7); g.fill();
    } else {
      g.strokeStyle='#5a3a24'; g.lineWidth=1.8; g.lineCap='round'; g.beginPath(); g.moveTo(ex-8,ey-1); g.quadraticCurveTo(ex,ey+4,ex+8,ey-1); g.stroke();
    }
  });
  g.fillStyle='#e58f86'; g.beginPath(); g.moveTo(-4.5,-152); g.lineTo(4.5,-152); g.lineTo(0,-146.5); g.closePath(); g.fill();
  g.strokeStyle='rgba(255,250,240,.85)'; g.lineWidth=0.8;
  [-1,1].forEach(function(sd){ for(var k=0;k<3;k++){ g.beginPath(); g.moveTo(sd*10,-146+k*3); g.quadraticCurveTo(sd*36,-156+k*5+Math.sin(t*2+k)*1.5,sd*60,-162+k*9); g.stroke(); } });
  g.restore();
}

/* ---------- 쓰다듬기 ---------- */
function toCat(cx,cy){ var r=cv.getBoundingClientRect(); return {x:((cx-r.left)*DPR-OX)/S,y:((cy-r.top)*DPR-OY)/S}; }
function brush(p,vx,vy,dt){
  var sp=Math.hypot(vx,vy), R=30, R2=R*R; if(sp<1e-3) return;
  var ux=vx/sp, uy=vy/sp, power=clamp(sp/260,0.15,1);
  for(var i=0;i<strands.length;i++){
    var s=strands[i], dx=s.x-p.x; if(dx>R||dx<-R) continue; var dy=s.y-p.y; if(dy>R||dy<-R) continue; var d2=dx*dx+dy*dy; if(d2>R2) continue;
    var w=(1-Math.sqrt(d2)/R); w*=w;
    var against=ux*s.rx+uy*s.ry;
    if(against<-0.25){ s.ruf=Math.min(1,s.ruf+w*power*0.9); s.cx+=(-uy*(s.jit>3?1:-1)-s.cx)*w*0.3; s.cy+=(ux*(s.jit>3?1:-1)-s.cy)*w*0.3; }
    else { s.cx+=(ux-s.cx)*w*0.55*power; s.cy+=(uy-s.cy)*w*0.55*power; s.ruf=Math.max(0,s.ruf-w*0.4); }
    var l=Math.hypot(s.cx,s.cy)||1; s.cx/=l; s.cy/=l; s.press=Math.max(s.press,w*0.9);
  }
  /* 꼬리: 꼬리를 따라 바깥쪽으로 쓸면 쭉 늘어난다 */
  var P=tailPts(stretch);
  for(var j=0;j<tail.length;j+=1){ var q=tail[j], a=tailAt(P,q.t), ddx=a.x-p.x, ddy=a.y-p.y; if(ddx*ddx+ddy*ddy<R2){ var tl=Math.hypot(a.tx,a.ty)||1, along=(vx*a.tx+vy*a.ty)/tl; if(along<0) q.ruf=Math.min(1,q.ruf+0.08); else q.ruf=Math.max(0,q.ruf-0.05); } }
  var near=null,best=1e9; for(var k=0;k<=20;k++){ var aa=tailAt(P,k/20), dd=Math.hypot(aa.x-p.x,aa.y-p.y); if(dd<best){ best=dd; near=aa; } }
  if(near&&best<26){ var tl2=Math.hypot(near.tx,near.ty)||1, al=(vx*near.tx+vy*near.ty)/tl2; if(al>40) stretchV+=al*0.0006*dt*60; }
  stroke=Math.min(1,stroke+power*0.12); touchT=0;
}
function onDown(e){ if(!open) return; e.preventDefault(); ac(); try{ cv.setPointerCapture(e.pointerId); }catch(x){} ptr={id:e.pointerId,p:toCat(e.clientX,e.clientY),t:performance.now()}; }
function onMove(e){ if(!ptr||e.pointerId!==ptr.id) return; e.preventDefault(); var now=performance.now(), p=toCat(e.clientX,e.clientY), dt=Math.max(0.008,(now-ptr.t)/1000);
  var vx=(p.x-ptr.p.x)/dt, vy=(p.y-ptr.p.y)/dt, steps=Math.max(1,Math.ceil(Math.hypot(p.x-ptr.p.x,p.y-ptr.p.y)/8));
  for(var i=1;i<=steps;i++) brush({x:ptr.p.x+(p.x-ptr.p.x)*i/steps,y:ptr.p.y+(p.y-ptr.p.y)*i/steps},vx,vy,dt/steps);
  ptr.p=p; ptr.t=now; }
function onUp(e){ if(ptr&&e.pointerId===ptr.id) ptr=null; }

/* ---------- 골골 소리 ---------- */
function ac(){ if(!AC){ var A=window.AudioContext||window.webkitAudioContext; if(!A) return; try{ AC=new A(); }catch(e){ return; } } if(AC.state!=='running') try{ AC.resume(); }catch(e){}
  if(!purrG&&AC){ var d=2, b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate), x=b.getChannelData(0);
    for(var i=0;i<x.length;i++){ var s=i/AC.sampleRate, am=Math.pow(0.5+0.5*Math.sin(2*Math.PI*25*s),2.4)*(0.75+0.25*Math.sin(2*Math.PI*0.5*s)); x[i]=(Math.random()*2-1)*am; }
    var src=AC.createBufferSource(); src.buffer=b; src.loop=true; var lp=AC.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=240; purrG=AC.createGain(); purrG.gain.value=0;
    src.connect(lp); lp.connect(purrG); purrG.connect(AC.destination); src.start(); } }

/* ---------- 매 장면 ---------- */
function loop(now){
  if(!open) return; raf=requestAnimationFrame(loop);
  var t=now/1000, dt=Math.min(0.05,(now-(last||now))/1000)||0.016; last=now;
  /* 천천히 제자리로: 쓰다듬은 결은 한동안 남는다 */
  var rel=1-Math.exp(-dt*0.35), rr=Math.exp(-dt*0.3), pr=Math.exp(-dt*3);
  for(var i=0;i<strands.length;i++){ var s=strands[i]; s.cx+=(s.rx-s.cx)*rel; s.cy+=(s.ry-s.cy)*rel; s.ruf*=rr; s.press*=pr; if(ptr&&s.press<0.02) s.press=0; }
  for(i=0;i<tail.length;i++) tail[i].ruf*=rr;
  stretch+=stretchV*dt; stretchV*=Math.exp(-dt*6); stretch+=(1-stretch)*(1-Math.exp(-dt*0.25)); stretch=clamp(stretch,1,1.6);
  stroke*=Math.exp(-dt*0.6); touchT+=dt;
  var wantOpen=touchT>4?1:0; eyesOpen+=(wantOpen-eyesOpen)*(1-Math.exp(-dt*(wantOpen?1.5:6)));
  if(purrG&&AC) purrG.gain.setTargetAtTime(0.2*smooth(0.05,0.6,stroke),AC.currentTime,0.25);
  /* 손을 대지 않을 때는 조금 쉬엄쉬엄 그려서 휴대폰이 뜨거워지지 않게 */
  fr++; if(fr<4||ptr||touchT<1.5||fr%3===0) draw(t);
}
function size(){
  var box=cv.parentElement.getBoundingClientRect(); DPR=Math.min(window.devicePixelRatio||1,1.6);
  W=Math.max(200,box.width); Hh=Math.max(240,box.height); cv.width=W*DPR; cv.height=Hh*DPR; cv.style.width=W+'px'; cv.style.height=Hh+'px';
  S=Math.min(W/230,Hh/400)*DPR; OX=cv.width*0.47; OY=cv.height*0.5;
}

/* ---------- 화면 ---------- */
function make(){
  panel=document.createElement('div'); panel.className='pet-panel'; panel.hidden=true; panel.setAttribute('role','dialog'); panel.setAttribute('aria-label','헬렌의 고양이 쓰다듬기');
  panel.innerHTML='<div class="pet-head"><b>헬렌의 고양이</b><button type="button" class="pet-close">집으로 돌아가기</button></div>'+
    '<div class="pet-stage"><canvas aria-label="위에서 내려다본 치즈 고양이. 손가락으로 쓰다듬을 수 있어요"></canvas></div>'+
    '<p class="pet-hint">손가락으로 머리와 등을 쓰다듬어 보세요. 거꾸로 쓸면 털이 일어서고, 꼬리를 바깥으로 쓸면 쭉 늘어나요.</p>';
  document.body.appendChild(panel);
  var st=document.createElement('style'); st.textContent=
    '.pet-panel{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;background:radial-gradient(120% 90% at 40% 35%,#efe2c9,#d9c2a0 60%,#b99a74);touch-action:none;-webkit-user-select:none;user-select:none}'+
    '.pet-panel[hidden]{display:none}'+
    '.pet-head{display:flex;align-items:center;justify-content:space-between;padding:calc(12px + env(safe-area-inset-top,0px)) 16px 8px;color:#3a2a1a;font:600 17px/1.3 "Noto Serif KR",serif}'+
    '.pet-close{border:1.5px solid #6b5236;background:#fff8ecdd;color:#3a2a1a;border-radius:999px;padding:8px 14px;font:600 14px/1 inherit;font-family:inherit}'+
    '.pet-stage{flex:1;position:relative;min-height:0;background:repeating-linear-gradient(90deg,rgba(255,255,255,.05) 0 3px,rgba(0,0,0,.03) 3px 6px)}'+
    '.pet-stage canvas{position:absolute;inset:0;display:block;touch-action:none}'+
    '.pet-hint{margin:0;padding:10px 18px calc(16px + env(safe-area-inset-bottom,0px));color:#4a3828;font:14px/1.5 system-ui,sans-serif;text-align:center}';
  document.head.appendChild(st);
  cv=panel.querySelector('canvas'); g=cv.getContext('2d');
  cv.addEventListener('pointerdown',onDown,{passive:false}); cv.addEventListener('pointermove',onMove,{passive:false});
  cv.addEventListener('pointerup',onUp); cv.addEventListener('pointercancel',onUp);
  panel.querySelector('.pet-close').onclick=closePet;
  window.addEventListener('resize',function(){ if(open) size(); });
}
function openPet(){
  if(!panel) make(); if(!strands.length) build();
  panel.hidden=false; open=true; fr=0; window.__petOpen=true; size(); last=0; eyesOpen=1; touchT=99; stroke=0;
  if(window.__bgmDuck) try{ window.__bgmDuck(true); }catch(e){}
  cancelAnimationFrame(raf); raf=requestAnimationFrame(loop);
}
function closePet(){
  open=false; window.__petOpen=false; cancelAnimationFrame(raf); if(panel) panel.hidden=true; ptr=null;
  if(purrG&&AC) purrG.gain.setTargetAtTime(0,AC.currentTime,0.1);
  if(window.__bgmDuck) try{ window.__bgmDuck(false); }catch(e){}
}
window.openPetCat=openPet; window.closePetCat=closePet;
window.addEventListener('popstate',function(){ if(open) closePet(); });
if(/[?&]pet=1/.test(location.search)) setTimeout(openPet,300);
})();

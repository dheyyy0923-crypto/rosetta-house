/* 로제타의 집 — 헬렌의 고양이 쓰다듬기
   위에서 내려다본, 식빵 자세로 엎드린 하얀 고양이.
   털은 세 겹으로 그린다: 부드럽게 번지는 털 바탕(무늬와 빛), 그 위의 아주 가는 털결,
   몸 가장자리에서 살짝 삐져나온 솜털. 그래서 선이 아니라 보송한 털 뭉치처럼 보인다.
   손가락으로 쓸면 그 길을 따라 털결이 눕고 윤기가 남고, 거꾸로 쓸면 털이 일어서
   안쪽의 밝은 속털이 보이고, 꼬리를 바깥으로 쓸면 쭉 늘어난다. 쓰다듬는 동안 골골 소리가 커진다.
   집 안에서 고양이를 누르거나, 주소 끝에 ?pet=1 을 붙이면 열린다. */
(function(){
/* 하얀 고양이: 무늬 없이 눈처럼 하얀 털, 그늘만 아주 옅은 따뜻한 회색 */
var PAL={cream:[252,250,246],ginger:[240,236,230],stripe:[232,227,220],deep:[222,216,208],white:[255,255,254],under:[255,253,249]};
var LIGHT={x:-0.42,y:-0.55,z:0.72};
var panel=null,cv=null,g=null,W=0,Hh=0,DPR=1,S=1,OX=0,OY=0,raf=0,open=false;
var fr=0,last=0,stroke=0,purrG=null,AC=null,eyesOpen=1,touchT=99,ptr=null,breath=1,stretch=1,stretchV=0,built=false;

function rnd(seed){ var s=seed||1; return function(){ s=(s*16807)%2147483647; return (s&0xffffff)/0xffffff; }; }
function clamp(v,a,b){ return v<a?a:v>b?b:v; }
function smooth(a,b,x){ var t=clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); }
function hash(x,y){ var h=Math.sin(x*127.1+y*311.7)*43758.5453; return h-Math.floor(h); }
function noise(x,y){ var ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy; fx=fx*fx*(3-2*fx); fy=fy*fy*(3-2*fy);
  var a=hash(ix,iy),b=hash(ix+1,iy),c=hash(ix,iy+1),d=hash(ix+1,iy+1); return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy; }
function lerp3(a,b,t){ return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]; }
function smin(a,b,k){ var h=clamp(0.5+0.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h); }

/* ---------- 고양이 모양(위에서 본 모습, 머리가 위) ---------- */
var BODY={cy:36,ry:124,rx:62}, HEAD={cx:0,cy:-112,rx:50,ry:45};
function bodyRx(y){ return BODY.rx*(1+0.1*clamp((y-BODY.cy)/BODY.ry,-1,1)); }
var EARS=[[[-46,-132],[-38,-178],[-12,-152]],[[46,-132],[38,-178],[12,-152]]];
function sdEll(dx,dy,rx,ry){ var f=dx*dx/(rx*rx)+dy*dy/(ry*ry)-1, gx=2*dx/(rx*rx), gy=2*dy/(ry*ry); return f/Math.max(0.004,Math.hypot(gx,gy)); }
function sdBody(x,y){ return sdEll(x,y-BODY.cy,bodyRx(y),BODY.ry); }
function sdHead(x,y){ return sdEll(x-HEAD.cx,y-HEAD.cy,HEAD.rx*(y>HEAD.cy?1.06:1),HEAD.ry); }
function sdTri(px,py,A,B,C){
  var e0x=B[0]-A[0],e0y=B[1]-A[1],e1x=C[0]-B[0],e1y=C[1]-B[1],e2x=A[0]-C[0],e2y=A[1]-C[1];
  var v0x=px-A[0],v0y=py-A[1],v1x=px-B[0],v1y=py-B[1],v2x=px-C[0],v2y=py-C[1];
  function seg(vx,vy,ex,ey){ var h=clamp((vx*ex+vy*ey)/(ex*ex+ey*ey),0,1), qx=vx-ex*h, qy=vy-ey*h; return qx*qx+qy*qy; }
  var s=(e0x*e2y-e0y*e2x)>0?1:-1;
  var d=Math.min(seg(v0x,v0y,e0x,e0y),seg(v1x,v1y,e1x,e1y),seg(v2x,v2y,e2x,e2y));
  var c0=s*(v0x*e0y-v0y*e0x),c1=s*(v1x*e1y-v1y*e1x),c2=s*(v2x*e2y-v2y*e2x);
  var inside=(c0<0&&c1<0&&c2<0)||(c0>0&&c1>0&&c2>0);
  return (inside?-1:1)*Math.sqrt(d);
}
function sdEars(x,y){ return Math.min(sdTri(x,y,EARS[0][0],EARS[0][1],EARS[0][2]),sdTri(x,y,EARS[1][0],EARS[1][1],EARS[1][2]))-1.2; }
/* 꼬리: 엉덩이에서 오른쪽으로 감아 올라가는 길. stretch만큼 길어진다 */
var TAILP=[[0,148],[26,168],[58,166],[80,142],[86,104],[80,66],[70,38]];
function tailPts(k){ var out=[TAILP[0].slice()]; for(var i=1;i<TAILP.length;i++){ var f=i>=2?k:1, p=out[i-1]; out.push([p[0]+(TAILP[i][0]-TAILP[i-1][0])*f,p[1]+(TAILP[i][1]-TAILP[i-1][1])*f]); } return out; }
function tailAt(P,t){ var n=P.length-1, f=t*n, i=Math.min(n-1,Math.floor(f)), u=f-i, a=P[i], b=P[i+1];
  return {x:a[0]+(b[0]-a[0])*u,y:a[1]+(b[1]-a[1])*u,tx:b[0]-a[0],ty:b[1]-a[1]}; }
function tailR(t){ return 13-4.5*t; }
function tailCol(t){
  var ring=smooth(0.15,0.85,Math.sin(t*25+0.4))*0.7, c=lerp3(lerp3(PAL.cream,PAL.ginger,0.62),PAL.stripe,ring);
  return lerp3(c,PAL.deep,smooth(0.86,1,t)*0.55);
}

/* ---------- 털 바탕을 담는 격자 ---------- */
var CELL=1.5, GX0=-102, GY0=-196, GW=166, GH=264, NC=GW*GH;
var mA,dist,cR,cG,cB,vol,rX,rY,fX,fY,ruf,slk,prs,sgn,tA,tR,tG,tB,tV,tailK=-1,base=null,bctx=null,img=null;
function cellOf(x,y){ var i=Math.floor((x-GX0)/CELL), j=Math.floor((y-GY0)/CELL); if(i<0||j<0||i>=GW||j>=GH) return -1; return j*GW+i; }
function mkCanvas(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }

function coatBody(x,y){
  var rx=bodyRx(y), side=Math.abs(x)/rx, n=noise(x*0.05,y*0.05);
  var k=0.26+0.3*n+0.24*smooth(34,0,Math.abs(x));
  var band=Math.sin((y+Math.abs(x)*0.6)*0.11+n*2.2);
  var s=smooth(-0.15,0.95,band)*(1-smooth(0.5,1.02,side))*0.58;
  s=Math.max(s,smooth(11,2,Math.abs(x+(n-0.5)*7))*smooth(BODY.cy+BODY.ry-6,BODY.cy-BODY.ry+40,y)*0.5);
  var c=lerp3(PAL.cream,PAL.ginger,k); c=lerp3(c,PAL.stripe,s); c=lerp3(c,PAL.cream,smooth(0.78,1.02,side)*0.35);
  return c;
}
function coatHead(x,y){
  var n=noise(x*0.06,y*0.06), k=0.3+0.3*n, ax=Math.abs(x);
  var s=smooth(0.3,0.95,Math.sin(x*0.45+n*1.4))*smooth(-124,-100,y)*(1-smooth(18,32,ax))*0.55;
  s=Math.max(s,smooth(0.45,0.95,Math.sin((y-HEAD.cy)*0.24+n))*smooth(30,47,ax)*0.5);
  var c=lerp3(PAL.cream,PAL.ginger,k); c=lerp3(c,PAL.stripe,s);
  var w=smooth(16,5,Math.hypot(x,(y+146)*1.25))*0.85; w=Math.max(w,smooth(9,3,Math.hypot(ax-19,(y+128)*1.6))*0.35);
  return lerp3(c,PAL.white,w);
}
function volEll(nx,ny){ var nz=Math.sqrt(Math.max(0,1-nx*nx-ny*ny*0.85)); var lam=clamp(nx*LIGHT.x+ny*LIGHT.y+nz*LIGHT.z,0,1);
  return (0.74+0.38*lam)*(1-0.16*smooth(0.62,1.02,Math.hypot(nx,ny))); }

function build(){
  mA=new Float32Array(NC); dist=new Float32Array(NC); cR=new Float32Array(NC); cG=new Float32Array(NC); cB=new Float32Array(NC); vol=new Float32Array(NC);
  rX=new Float32Array(NC); rY=new Float32Array(NC); fX=new Float32Array(NC); fY=new Float32Array(NC); ruf=new Float32Array(NC); slk=new Float32Array(NC); prs=new Float32Array(NC); sgn=new Float32Array(NC);
  tA=new Float32Array(NC); tR=new Float32Array(NC); tG=new Float32Array(NC); tB=new Float32Array(NC); tV=new Float32Array(NC);
  for(var j=0;j<GH;j++) for(var i=0;i<GW;i++){
    var k=j*GW+i, x=GX0+(i+0.5)*CELL, y=GY0+(j+0.5)*CELL;
    var dB=sdBody(x,y), dH=sdHead(x,y), dE=sdEars(x,y), dHE=smin(dH,dE,4), d=smin(dB,dHE,10);
    var fz=(noise(x*0.55,y*0.55)-0.5)*1.8+(noise(x*1.6+3,y*1.6)-0.5)*0.9;
    dist[k]=d; mA[k]=smooth(1.3,-1.5,d+fz); sgn[k]=hash(x*0.7,y*0.3)>0.5?1:-1;
    rX[k]=fX[k]=0; rY[k]=fY[k]=1;
    if(d>8) continue;
    var wH=smooth(-6,6,dB-dHE), wE=smooth(2.5,-2.5,dE-dH)*wH;
    /* 털이 누운 방향: 몸은 꼬리 쪽으로, 머리는 코끝에서 퍼지게, 귀는 끝으로 */
    var rx=bodyRx(y), side=x/rx, bx=side*0.55, by=1, bl=Math.hypot(bx,by); bx/=bl; by/=bl;
    var hx=x, hy=y+160, hl=Math.hypot(hx,hy)||1; hx/=hl; hy/=hl;
    var E=EARS[x<0?0:1], ex=E[1][0]-x, ey=E[1][1]-y, el=Math.hypot(ex,ey)||1; ex/=el; ey/=el;
    var dx=bx+(hx-bx)*wH, dy=by+(hy-by)*wH; dx+=(ex-dx)*wE; dy+=(ey-dy)*wE; var dl=Math.hypot(dx,dy)||1; dx/=dl; dy/=dl;
    rX[k]=fX[k]=dx; rY[k]=fY[k]=dy;
    /* 색과 둥근 부피 */
    var cb=coatBody(x,y), ch=coatHead(x,y);
    if(wE>0) ch=lerp3(ch,lerp3(PAL.ginger,PAL.stripe,0.25+0.4*smooth(-150,-176,y)),wE);
    var c=lerp3(cb,ch,wH);
    var vb=volEll(side,(y-BODY.cy)/BODY.ry), vh=volEll((x-HEAD.cx)/HEAD.rx,(y-HEAD.cy)/HEAD.ry);
    var v=vb+(vh-vb)*wH;
    if(wE>0) v=v+(0.9+0.2*smooth(-140,-170,y)-v)*wE;
    if(wH<0.5) v*=1-0.2*smooth(9,0,dHE)*(1-wH*2);   /* 턱 밑 그늘 */
    /* 털결 따라 가늘게 이어지는 결 */
    var across=x*dy-y*dx, along=x*dx+y*dy, st=noise(across*0.55,along*0.07)*0.7+noise(across*1.3+9,along*0.15)*0.3;
    v*=0.92+0.16*st;
    cR[k]=c[0]; cG[k]=c[1]; cB[k]=c[2]; vol[k]=v;
  }
  base=mkCanvas(GW,GH); bctx=base.getContext('2d'); img=bctx.createImageData(GW,GH);
  buildStrands(); built=true;
}

/* ---------- 가는 털결, 가장자리 솜털 ---------- */
var strands=[], fuzz=[], tailS=[], fuzzBatch=[];
function rgbStr(c,v){ return 'rgb('+(clamp(c[0]*v,0,255)|0)+','+(clamp(c[1]*v,0,255)|0)+','+(clamp(c[2]*v,0,255)|0)+')'; }
function buildStrands(){
  var R=rnd(9), sp=1.25, x, y, k;
  strands=[];
  for(y=GY0+2;y<GY0+GH*CELL-2;y+=sp) for(x=GX0+2;x<GX0+GW*CELL-2;x+=sp){
    var px=x+(R()-0.5)*sp, py=y+(R()-0.5)*sp; k=cellOf(px,py); if(k<0||mA[k]<0.55) continue;
    var ear=sdEars(px,py)<0&&sdHead(px,py)>-2;
    strands.push({x:px,y:py,k:k,len:(ear?2.4:3.4)+R()*(ear?1.2:2.6),jit:R()*6.283,tone:R()<0.56?0:1});
  }
  /* 가장자리 솜털: 몸 바깥으로 살짝 삐져나온 가는 털 */
  var map={}; fuzz=[]; fuzzBatch=[];
  for(k=0;k<NC;k++){
    if(dist[k]>0.4||dist[k]<-2.4||mA[k]<0.15) continue;
    var i=k%GW, j=(k/GW)|0; if(i<1||j<1||i>=GW-1||j>=GH-1) continue;
    var nx=dist[k+1]-dist[k-1], ny=dist[k+GW]-dist[k-GW], nl=Math.hypot(nx,ny)||1; nx/=nl; ny/=nl;
    var cnt=R()<0.55?2:1;
    for(var q=0;q<cnt;q++){
      var px2=GX0+(i+R())*CELL, py2=GY0+(j+R())*CELL;
      var key=Math.round(cR[k]*vol[k]/10)+','+Math.round(cG[k]*vol[k]/10)+','+Math.round(cB[k]*vol[k]/10);
      if(map[key]===undefined){ map[key]=fuzzBatch.length; fuzzBatch.push({col:rgbStr([cR[k],cG[k],cB[k]],vol[k]*0.98),d:null}); }
      var earF=sdEars(px2,py2)<1.5&&sdHead(px2,py2)>0?0.55:1;
      fuzz.push({x:px2,y:py2,k:k,nx:nx,ny:ny,len:(2.4+R()*3.6)*earF,jit:R()*6.283,b:map[key]});
    }
  }
  /* 꼬리 털: 꼬리 길 위의 (t, 옆 위치)로 기억한다 */
  tailS=[]; var tmap={};
  for(var n=0;n<2600;n++){
    var t=Math.pow(R(),0.92), o=R()*2.2-1.1, edge=Math.abs(o)>0.82, c=tailCol(t), sh=0.78+0.34*clamp(0.5-o*0.5,0,1);
    var e={t:t,o:o,len:(edge?3:3.2)+R()*(edge?3.6:2.4),jit:R()*6.283,tone:R()<0.56?0:1,edge:edge,b:-1};
    if(edge){ var key2='t'+Math.round(c[0]*sh/10)+','+Math.round(c[1]*sh/10)+','+Math.round(c[2]*sh/10);
      if(tmap[key2]===undefined){ tmap[key2]=fuzzBatch.length; fuzzBatch.push({col:rgbStr(c,sh),d:null}); } e.b=tmap[key2]; }
    tailS.push(e);
  }
}

/* 꼬리가 놓인 칸을 다시 계산(꼬리가 늘어날 때만) */
function buildTail(P){
  var minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9,i,j,k,s;
  for(i=0;i<P.length;i++){ minx=Math.min(minx,P[i][0]); maxx=Math.max(maxx,P[i][0]); miny=Math.min(miny,P[i][1]); maxy=Math.max(maxy,P[i][1]); }
  tA.fill(0);
  var i0=Math.max(0,Math.floor((minx-18-GX0)/CELL)), i1=Math.min(GW-1,Math.ceil((maxx+18-GX0)/CELL)), j0=Math.max(0,Math.floor((miny-18-GY0)/CELL)), j1=Math.min(GH-1,Math.ceil((maxy+18-GY0)/CELL));
  var n=P.length-1, segL=[]; for(s=0;s<n;s++) segL.push(Math.hypot(P[s+1][0]-P[s][0],P[s+1][1]-P[s][1]));
  for(j=j0;j<=j1;j++) for(i=i0;i<=i1;i++){
    var x=GX0+(i+0.5)*CELL, y=GY0+(j+0.5)*CELL, best=1e9, bt=0, bs=0, bsx=0, bsy=1;
    for(s=0;s<n;s++){ var ax=P[s][0],ay=P[s][1],ex=P[s+1][0]-ax,ey=P[s+1][1]-ay,h=clamp(((x-ax)*ex+(y-ay)*ey)/(ex*ex+ey*ey),0,1),qx=x-ax-ex*h,qy=y-ay-ey*h,dd=qx*qx+qy*qy;
      if(dd<best){ best=dd; bt=(s+h)/n; bsx=ex/segL[s]; bsy=ey/segL[s]; bs=(qx*(-bsy)+qy*bsx); } }
    var r=tailR(bt), dd2=Math.sqrt(best)-r+(noise(x*0.6,y*0.6)-0.5)*1.8;
    k=j*GW+i; var a=smooth(1.3,-1.5,dd2); if(a<=0) continue;
    a*=1-smooth(-1,-7,dist[k])*(1-smooth(0.06,0.22,bt));   /* 엉덩이에서 꼬리가 자연스럽게 나오게 */
    var o=clamp(bs/r,-1,1), c=tailCol(bt), nz=Math.sqrt(Math.max(0,1-o*o)), nx=-bsy*o, ny=bsx*o;
    var lam=clamp(nx*LIGHT.x+ny*LIGHT.y+nz*LIGHT.z,0,1), v=(0.72+0.42*lam)*(1-0.14*smooth(0.7,1,Math.abs(o)));
    v*=0.93+0.14*noise(bs*0.8,bt*60);
    tA[k]=a; tR[k]=c[0]; tG[k]=c[1]; tB[k]=c[2]; tV[k]=v;
    if(mA[k]<0.5){ var rx=bsx-bsy*o*0.35, ry=bsy+bsx*o*0.35, rl=Math.hypot(rx,ry)||1; rx/=rl; ry/=rl;
      if(ruf[k]<0.01&&slk[k]<0.01){ fX[k]=rx; fY[k]=ry; } rX[k]=rx; rY[k]=ry; }
  }
}

/* ---------- 그리기 ---------- */
var QX=0.3, QY=0.954;
function paintBase(){
  var D=img.data, a, b, c0, c1, c2;
  for(var k=0;k<NC;k++){
    var am=mA[k], at=tA[k], p=k*4; a=at+am*(1-at);
    if(a<=0.003){ D[p+3]=0; continue; }
    if(at>0){ var wt=at/a, wm=1-wt; c0=tR[k]*wt+cR[k]*wm; c1=tG[k]*wt+cG[k]*wm; c2=tB[k]*wt+cB[k]*wm; b=tV[k]*wt+vol[k]*wm; }
    else { c0=cR[k]; c1=cG[k]; c2=cB[k]; b=vol[k]; }
    var r=ruf[k];
    /* 털이 누운 방향이 바뀌면 빛이 다르게 비친다: 쓰다듬은 길이 은은하게 남는다 */
    b*=1+0.12*((fX[k]-rX[k])*QX+(fY[k]-rY[k])*QY)+0.1*slk[k]-0.08*prs[k];
    if(r>0.01){ var u=0.42*r; c0+=(PAL.under[0]-c0)*u; c1+=(PAL.under[1]-c1)*u; c2+=(PAL.under[2]-c2)*u; b*=1-0.1*r; }
    D[p]=clamp(c0*b,0,255); D[p+1]=clamp(c1*b,0,255); D[p+2]=clamp(c2*b,0,255); D[p+3]=a*255;
  }
  bctx.putImageData(img,0,0);
}
function fillUnder(P){
  /* 초록 방석 */
  g.save(); g.translate(OX+4*S,OY+20*S);
  var cg=g.createRadialGradient(-40*S,-60*S,20*S,0,0,190*S); cg.addColorStop(0,'#8fb07a'); cg.addColorStop(0.7,'#5f8a55'); cg.addColorStop(1,'#3f6640');
  g.fillStyle=cg; g.beginPath(); g.ellipse(0,0,128*S,186*S,0,0,7); g.fill();
  g.strokeStyle='rgba(255,250,230,.35)'; g.lineWidth=2*S; g.setLineDash([5*S,6*S]); g.beginPath(); g.ellipse(0,0,116*S,174*S,0,0,7); g.stroke(); g.setLineDash([]);
  g.restore();
  /* 부드러운 그림자 */
  g.save(); g.translate(OX+9*S,OY+(BODY.cy+12)*S); g.scale(1,(BODY.ry+30)/(BODY.rx+30));
  var sg=g.createRadialGradient(0,0,(BODY.rx-30)*S,0,0,(BODY.rx+30)*S); sg.addColorStop(0,'rgba(40,50,20,.34)'); sg.addColorStop(1,'rgba(40,50,20,0)');
  g.fillStyle=sg; g.beginPath(); g.arc(0,0,(BODY.rx+30)*S,0,7); g.fill(); g.restore();
  g.save(); g.translate(OX+7*S,OY+(HEAD.cy+8)*S);
  var hg=g.createRadialGradient(0,0,20*S,0,0,(HEAD.rx+18)*S); hg.addColorStop(0,'rgba(40,50,20,.26)'); hg.addColorStop(1,'rgba(40,50,20,0)');
  g.fillStyle=hg; g.beginPath(); g.arc(0,0,(HEAD.rx+18)*S,0,7); g.fill(); g.restore();
  g.strokeStyle='rgba(40,50,20,.12)'; g.lineCap='round'; g.lineJoin='round';
  [26,18,11].forEach(function(w){ g.lineWidth=w*S; g.beginPath(); for(var i=0;i<P.length;i++){ var X=OX+(P[i][0]+5)*S, Y=OY+(P[i][1]+6)*S; if(i===0) g.moveTo(X,Y); else g.lineTo(X,Y); } g.stroke(); });
}
var DARK_A=[0.22,0.34,0.38,0.42,0.46], LIGHT_A=[0.08,0.13,0.18,0.23,0.28], B8=[], NB=5;
function addStrand(k,x,y,len,jit,bi){
  var r=ruf[k], ang=Math.atan2(fY[k],fX[k])+Math.sin(jit)*(0.1+0.45*r)+(r>0.05?sgn[k]*0.2*r:0);
  var L=len*(1-0.45*r)*(1-0.25*prs[k])*(1+0.12*slk[k])*S, dx=Math.cos(ang)*L, dy=Math.sin(ang)*L;
  var X=OX+x*S, Y=OY+y*S; B8[bi].moveTo(X-dx*0.15,Y-dy*0.15); B8[bi].lineTo(X+dx,Y+dy);
}
function draw(t){
  g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,cv.width,cv.height);
  var br=1+Math.sin(t*1.7)*0.006; breath=br;
  var P=tailPts(stretch), sk=Math.round(stretch*400), i, k, c, x, y, L;
  if(sk!==tailK){ buildTail(P); tailK=sk; }
  fillUnder(P);
  g.setTransform(br,0,0,br,OX*(1-br),OY*(1-br));
  /* 1) 털 바탕 */
  paintBase();
  g.imageSmoothingEnabled=true; try{ g.imageSmoothingQuality='high'; }catch(e){}
  g.drawImage(base,0,0,GW,GH,OX+GX0*S,OY+GY0*S,GW*CELL*S,GH*CELL*S);
  /* 2) 가는 털결: 짙은 결과 밝은 결을 몇 묶음으로 */
  for(i=0;i<NB*2;i++) B8[i]=new Path2D();
  for(i=0;i<strands.length;i++){
    var s=strands[i]; k=s.k; c=clamp(Math.round(1+3*ruf[k]-1.2*slk[k]+0.6*prs[k]),0,NB-1);
    addStrand(k,s.x,s.y,s.len,s.jit,s.tone*NB+c);
  }
  /* 꼬리 위의 털결 */
  var tailF=[];
  for(i=0;i<tailS.length;i++){
    var q=tailS[i], p=tailAt(P,q.t), tl=Math.hypot(p.tx,p.ty)||1, txn=p.tx/tl, tyn=p.ty/tl, r0=tailR(q.t);
    x=p.x+(-tyn)*q.o*r0; y=p.y+txn*q.o*r0; k=cellOf(x,y); if(k<0) continue;
    if(q.edge){ if(mA[k]<0.4&&q.t>0.04) tailF.push(q,x,y,k,txn,tyn); continue; }
    if(tA[k]<0.5) continue;
    c=clamp(Math.round(1+3*ruf[k]-1.2*slk[k]+0.6*prs[k]),0,NB-1);
    addStrand(k,x,y,q.len,q.jit,q.tone*NB+c);
  }
  g.lineCap='round'; g.lineWidth=Math.max(0.75,0.3*S);
  g.globalCompositeOperation='multiply'; g.strokeStyle='rgb(206,200,196)';
  for(i=0;i<NB;i++){ g.globalAlpha=DARK_A[i]; g.stroke(B8[i]); }
  g.globalCompositeOperation='source-over'; g.strokeStyle='rgb(255,255,253)';
  for(i=0;i<NB;i++){ g.globalAlpha=LIGHT_A[i]; g.stroke(B8[NB+i]); }
  g.globalAlpha=1;
  /* 3) 가장자리 솜털 */
  for(i=0;i<fuzzBatch.length;i++) fuzzBatch[i].d=new Path2D();
  for(i=0;i<fuzz.length;i++){
    var f=fuzz[i]; k=f.k; var r=ruf[k], ox=fX[k]*0.6+f.nx*(0.85+0.6*r), oy=fY[k]*0.6+f.ny*(0.85+0.6*r);
    var ang=Math.atan2(oy,ox)+Math.sin(f.jit)*(0.25+0.5*r); L=f.len*(1+0.45*r)*S;
    x=OX+f.x*S; y=OY+f.y*S; var pd=fuzzBatch[f.b].d; pd.moveTo(x,y); pd.lineTo(x+Math.cos(ang)*L,y+Math.sin(ang)*L);
  }
  for(i=0;i<tailF.length;i+=6){
    var e=tailF[i], ex=tailF[i+1], ey=tailF[i+2], ek=tailF[i+3], tx=tailF[i+4], ty=tailF[i+5], sd=e.o>0?1:-1, rr=ruf[ek];
    var nx2=-ty*sd, ny2=tx*sd, ax=tx*0.7+nx2*(0.9+0.6*rr), ay=ty*0.7+ny2*(0.9+0.6*rr), ang2=Math.atan2(ay,ax)+Math.sin(e.jit)*(0.25+0.5*rr), L2=e.len*(1+0.45*rr)*S;
    var X=OX+ex*S, Y=OY+ey*S, pd2=fuzzBatch[e.b].d; pd2.moveTo(X,Y); pd2.lineTo(X+Math.cos(ang2)*L2,Y+Math.sin(ang2)*L2);
  }
  g.lineWidth=Math.max(0.7,0.26*S); g.globalAlpha=0.62;
  for(i=0;i<fuzzBatch.length;i++){ g.strokeStyle=fuzzBatch[i].col; g.stroke(fuzzBatch[i].d); }
  g.globalAlpha=1;
  g.setTransform(1,0,0,1,0,0);
  face(t);
}
function face(t){
  /* 귀 속 분홍, 눈, 코, 수염 */
  g.save(); g.translate(OX,OY); g.scale(S*breath,S*breath);
  EARS.forEach(function(e){ var c=[(e[0][0]+e[1][0]+e[2][0])/3,(e[0][1]+e[1][1]+e[2][1])/3], k;
    var eg=g.createRadialGradient(c[0],c[1]+4,1,c[0],c[1],16); eg.addColorStop(0,'rgba(240,170,162,.85)'); eg.addColorStop(1,'rgba(240,170,162,.15)');
    g.fillStyle=eg; g.beginPath();
    for(k=0;k<3;k++){ var p=[c[0]+(e[k][0]-c[0])*0.55,c[1]+(e[k][1]-c[1])*0.55+3]; if(k===0) g.moveTo(p[0],p[1]); else g.lineTo(p[0],p[1]); } g.closePath(); g.fill();
    /* 귀 속 하얀 솜털 */
    g.strokeStyle='rgba(255,246,230,.32)'; g.lineWidth=0.45; g.beginPath();
    for(k=0;k<7;k++){ var u=k/6, bx=c[0]+(e[0][0]-c[0])*0.45+(e[2][0]-e[0][0])*0.45*u, by=c[1]+3+(e[0][1]-c[1])*0.45+(e[2][1]-e[0][1])*0.45*u; g.moveTo(bx,by); g.lineTo(bx+(e[1][0]-bx)*0.32,by+(e[1][1]-by)*0.32); } g.stroke(); });
  var op=eyesOpen;
  [-1,1].forEach(function(sd){
    var ex=sd*19, ey=-134;
    if(op>0.15){
      /* 순한 동그란 눈: 짙은 갈색 눈동자에 반짝이 두 개(세로로 찢어진 동공 없이) */
      var r=7.2;
      g.fillStyle='#3a2c27'; g.beginPath(); g.ellipse(ex,ey,r,r*op,0,0,7); g.fill();
      var eg=g.createRadialGradient(ex,ey+r*0.4*op,0.5,ex,ey,r); eg.addColorStop(0,'rgba(120,86,66,.55)'); eg.addColorStop(1,'rgba(120,86,66,0)');
      g.fillStyle=eg; g.beginPath(); g.ellipse(ex,ey,r,r*op,0,0,7); g.fill();
      g.fillStyle='rgba(255,255,255,.95)'; g.beginPath(); g.arc(ex+2.4,ey-2.4*op,2.3*Math.max(op,0.4),0,7); g.fill();
      g.fillStyle='rgba(255,255,255,.75)'; g.beginPath(); g.arc(ex-2.2,ey+2.6*op,1*Math.max(op,0.4),0,7); g.fill();
    } else {
      g.strokeStyle='#7a6a62'; g.lineWidth=1.6; g.lineCap='round'; g.beginPath(); g.moveTo(ex-7,ey-1); g.quadraticCurveTo(ex,ey+4,ex+7,ey-1); g.stroke();
    }
  });
  g.fillStyle='#e58f86'; g.beginPath(); g.moveTo(-4.5,-152); g.lineTo(4.5,-152); g.lineTo(0,-146.5); g.closePath(); g.fill();
  g.strokeStyle='rgba(150,140,132,.55)'; g.lineWidth=0.6;
  [-1,1].forEach(function(sd){ for(var k=0;k<3;k++){ g.beginPath(); g.moveTo(sd*10,-146+k*3); g.quadraticCurveTo(sd*36,-156+k*5+Math.sin(t*2+k)*1.5,sd*60,-162+k*9); g.stroke(); } });
  g.restore();
}

/* ---------- 쓰다듬기 ---------- */
function toCat(cx,cy){ var r=cv.getBoundingClientRect(); return {x:((cx-r.left)*DPR-OX)/S,y:((cy-r.top)*DPR-OY)/S}; }
function brush(p,vx,vy,dt){
  var sp=Math.hypot(vx,vy), R=28; if(sp<1e-3) return;
  var ux=vx/sp, uy=vy/sp, power=clamp(sp/260,0.15,1);
  var i0=Math.max(0,Math.floor((p.x-R-GX0)/CELL)), i1=Math.min(GW-1,Math.ceil((p.x+R-GX0)/CELL)), j0=Math.max(0,Math.floor((p.y-R-GY0)/CELL)), j1=Math.min(GH-1,Math.ceil((p.y+R-GY0)/CELL));
  for(var j=j0;j<=j1;j++) for(var i=i0;i<=i1;i++){
    var k=j*GW+i; if(mA[k]<0.05&&tA[k]<0.05) continue;
    var x=GX0+(i+0.5)*CELL, y=GY0+(j+0.5)*CELL, d=Math.hypot(x-p.x,y-p.y); if(d>R) continue;
    var w=1-d/R; w*=w;
    var against=ux*rX[k]+uy*rY[k];
    if(against<-0.25){ ruf[k]=Math.min(1,ruf[k]+w*power*0.9); fX[k]+=(-uy*sgn[k]-fX[k])*w*0.3; fY[k]+=(ux*sgn[k]-fY[k])*w*0.3; slk[k]=Math.max(0,slk[k]-w*0.5); }
    else { fX[k]+=(ux-fX[k])*w*0.55*power; fY[k]+=(uy-fY[k])*w*0.55*power; ruf[k]=Math.max(0,ruf[k]-w*0.45); slk[k]=Math.min(1,slk[k]+w*power*0.5); }
    var l=Math.hypot(fX[k],fY[k])||1; fX[k]/=l; fY[k]/=l; prs[k]=Math.max(prs[k],w*0.9);
  }
  /* 꼬리: 꼬리를 따라 바깥쪽으로 쓸면 쭉 늘어난다 */
  var P=tailPts(stretch), near=null, best=1e9;
  for(var n=0;n<=20;n++){ var aa=tailAt(P,n/20), dd=Math.hypot(aa.x-p.x,aa.y-p.y); if(dd<best){ best=dd; near=aa; } }
  if(near&&best<26){ var tl2=Math.hypot(near.tx,near.ty)||1, al=(vx*near.tx+vy*near.ty)/tl2; if(al>40) stretchV+=al*0.0006*dt*60; }
  stroke=Math.min(1,stroke+power*0.12); touchT=0;
}
function onDown(e){ if(!open) return; e.preventDefault(); ac(); try{ cv.setPointerCapture(e.pointerId); }catch(x){} ptr={id:e.pointerId,p:toCat(e.clientX,e.clientY),t:performance.now()}; }
function onMove(e){ if(!ptr||e.pointerId!==ptr.id) return; e.preventDefault(); var now=performance.now(), p=toCat(e.clientX,e.clientY), dt=Math.max(0.008,(now-ptr.t)/1000);
  var vx=(p.x-ptr.p.x)/dt, vy=(p.y-ptr.p.y)/dt, steps=Math.max(1,Math.ceil(Math.hypot(p.x-ptr.p.x,p.y-ptr.p.y)/6));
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
function relax(dt){
  /* 천천히 제자리로: 쓰다듬은 결과 윤기는 한동안 남는다 */
  var rel=1-Math.exp(-dt*0.35), rr=Math.exp(-dt*0.3), sr=Math.exp(-dt*0.18), pr=Math.exp(-dt*3);
  for(var k=0;k<NC;k++){ if(mA[k]<0.01&&tA[k]<0.01) continue; fX[k]+=(rX[k]-fX[k])*rel; fY[k]+=(rY[k]-fY[k])*rel; ruf[k]*=rr; slk[k]*=sr; prs[k]*=pr; }
}
function loop(now){
  if(!open) return; raf=requestAnimationFrame(loop);
  var t=now/1000, dt=Math.min(0.05,(now-(last||now))/1000)||0.016; last=now;
  relax(dt);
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
    '<div class="pet-stage"><canvas aria-label="위에서 내려다본 하얀 고양이. 손가락으로 쓰다듬을 수 있어요"></canvas></div>'+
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
  if(!panel) make(); if(!built) build();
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

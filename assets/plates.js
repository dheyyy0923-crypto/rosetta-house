/* 로제타의 집 — 관념방: 감정판 가베 놀이
   엄마 감정판 · 헬렌 감정판 · 친구 감정판. 가베는 판 위에서만 쌓이고,
   남의 판에는 초대받아야 올라간다. 엄마가 자기 세계만 고집하면 엄마 판 위로 층이 쌓인다.
   사람마다 가베 종류가 다르다: 엄마는 네모난 것, 헬렌은 둥근 것, 친구는 모난 것.
   playfx.js, rooms.js 뒤에서 불러온다. 이 폰에만 남는다(localStorage). */
(function(){
var css=''+
'.play-panel[data-play="plates"]{background:radial-gradient(700px 480px at 50% 0%,#46506e,#161c2f 72%)}'+
'.play-panel[data-play="plates"] .play-controls button.on{background:#e9b45f;color:#2a1a08;border-color:#e9b45f}'+
'.plates-who button[data-pl-who]{font-weight:800}'+
'.plates-who button[data-pl-who="mom"].on{background:#d98a78;border-color:#d98a78;color:#2a120c}'+
'.plates-who button[data-pl-who="helen"].on{background:#79c2b4;border-color:#79c2b4;color:#0c2a24}'+
'.plates-who button[data-pl-who="friend"].on{background:#efc677;border-color:#efc677;color:#2a1c06}'+
'.plates-note{font-size:12.5px;color:#f0dcba;line-height:1.55;word-break:keep-all;width:100%}';
var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);
})();

var PL_KEY='rosetta-house:plates:v1';
var PL_CELL=1.0, PL_SIZE=3.3, PL_TOP=0.22, PL_LAYER=0.3;
var PL_WHO={
  mom:{name:'엄마',plate:'엄마 감정판',color:'#c96f5e',board:'#efd2c4',ink:'#8e4436',kind:'네모난 가베',shapes:['slab','cube']},
  helen:{name:'헬렌',plate:'헬렌 감정판',color:'#4fa595',board:'#cfe8de',ink:'#2f6e62',kind:'둥근 가베',shapes:['cyl','bit','ball']},
  friend:{name:'친구',plate:'친구 감정판',color:'#e2a948',board:'#f5e6c2',ink:'#8a6420',kind:'모난 가베',shapes:['tri','hex']}
};
/* 모양: 이름, 높이, 위가 평평한지 */
var PL_SHAPE={
  slab:{n:'넓적 판',h:0.42,flat:true}, cube:{n:'네모',h:0.9,flat:true},
  cyl:{n:'원기둥',h:0.82,flat:true}, bit:{n:'작은 네모',h:0.62,flat:true}, ball:{n:'구슬',h:0.74,flat:false},
  tri:{n:'세모',h:0.8,flat:false}, hex:{n:'육각 기둥',h:0.7,flat:true},
  layer:{n:'엄마 층',h:PL_LAYER,flat:true}
};
var PL_HOME={mom:[0,-2.7],helen:[-2.25,1.45],friend:[2.25,1.45]};
var PL_JOIN={mom:[0,-2.7],helen:[-1.66,1.45],friend:[1.66,1.45]};
var PL={who:'helen',shape:{mom:'slab',helen:'cyl',friend:'tri'},stubborn:false,joined:false,stubT:0,said:{},
  P:{mom:{has:true,open:false},helen:{has:true,open:false},friend:{has:true,open:false}},
  pieces:[],seq:0,yaw:0.0,pit:0.72,zoom:1,g:null,pts:null};

function plHint(t,auto){ var now=performance.now(); if(auto&&now-(PL.userT||0)<3200) return; if(!auto) PL.userT=now; var el=document.getElementById('platesHint'); if(el) el.textContent=t; }
function plOwnerName(id){ return PL_WHO[id].name; }
function plJosa(w,a,b){ var c=w.charCodeAt(w.length-1); return w+((c>=0xac00&&c<=0xd7a3&&(c-0xac00)%28)?a:b); }

function platesPanelHtml(){
  function chip(attr,v,t){ return '<button type="button" '+attr+'="'+v+'">'+t+'</button>'; }
  return '<div class="play-panel" data-play="plates" hidden role="dialog" aria-label="감정판 가베 놀이">'+
   rpHead('감정판 가베 놀이','엄마 · 헬렌 · 친구, 세 감정판 위에 가베를 쌓아 보세요. 판이 있어야 쌓을 수 있고, 남의 판에는 초대받아야 올라가요')+
   '<div class="play-stage"><canvas id="platesCanvas" aria-label="엄마 감정판, 헬렌 감정판, 친구 감정판이 놓인 탁자. 판을 누르면 가베가 놓입니다"></canvas></div>'+
   '<div class="play-controls">'+
    '<div class="play-row"><span class="play-hint" id="platesHint">누가 가베를 놓을지 고르고, 판 위를 눌러 보세요</span>'+
     '<span class="play-count" id="platesCount"></span></div>'+
    '<div class="play-row diary-story plates-who"><span class="story-k">놓는 사람</span>'+
     chip('data-pl-who','helen','헬렌')+chip('data-pl-who','mom','엄마')+chip('data-pl-who','friend','친구')+
     '<span id="plShapeChips" style="display:contents"></span></div>'+
    '<div class="play-row diary-story"><span class="story-k">이야기</span>'+
     chip('data-pl-scene','stubborn','엄마가 고집할 때')+chip('data-pl-scene','noplate','헬렌에게 판이 없을 때')+
     chip('data-pl-scene','invite','엄마 판에 초대받기')+chip('data-pl-scene','guest','헬렌이 엄마를 초대하기')+
     chip('data-pl-scene','friends','친구와 판 맞대기')+'</div>'+
    '<div class="play-row diary-story"><span class="story-k">판 바꾸기</span>'+
     '<button type="button" id="plOpenMom"></button><button type="button" id="plOpenHelen"></button><button type="button" id="plOpenFriend"></button>'+
     '<button type="button" id="plStubborn"></button><button type="button" id="plHelenPlate"></button><button type="button" id="plJoin"></button></div>'+
    '<div class="play-row"><span class="plates-note" id="platesNote"></span></div>'+
    '<div class="play-row"><button type="button" id="plUndo">하나 빼기</button><button type="button" id="plReset">처음부터</button>'+
     '<button type="button" class="play-finish" id="plFinish">감정판 남기기</button></div>'+
    '<div class="play-row"><button type="button" data-play-jump="idea">← 가베 놀이로</button><button type="button" data-play-jump="concept">감정을 관념으로 만들기 →</button></div>'+
   '</div></div>';
}

/* ---------- 3D 장면 ---------- */
function plGeo(s){
  PL.geo=PL.geo||{}; if(PL.geo[s]) return PL.geo[s]; var g;
  if(s==='slab') g=roundBox(0.94,0.42,0.94,0.05,3);
  else if(s==='cube') g=roundBox(0.9,0.9,0.9,0.055,3);
  else if(s==='bit') g=roundBox(0.62,0.62,0.62,0.05,3);
  else if(s==='cyl') g=new THREE.CylinderGeometry(0.4,0.4,0.82,44);
  else if(s==='ball') g=new THREE.SphereGeometry(0.37,36,24);
  else if(s==='hex') g=new THREE.CylinderGeometry(0.44,0.44,0.7,6);
  else if(s==='tri'){ var sh=new THREE.Shape(); sh.moveTo(-0.44,-0.4); sh.lineTo(0.44,-0.4); sh.lineTo(0,0.4); sh.closePath(); g=new THREE.ExtrudeGeometry(sh,{depth:0.74,bevelEnabled:true,bevelThickness:0.035,bevelSize:0.035,bevelSegments:3}); g.translate(0,0,-0.37); g.computeVertexNormals(); }
  else if(s==='layer') g=roundBox(PL_SIZE-0.14,PL_LAYER,PL_SIZE-0.14,0.06,3);
  return PL.geo[s]=g;
}
function plPieceColor(p){
  var c=PL_WHO[p.owner].color;
  if(p.shape==='layer') c=(p.n%2)?'#b9604f':'#d88a72';
  return p.buried?shade(c,0.5):c;
}
function plBoardTex(id){
  var W=PL_WHO[id];
  return pxTex(660,660,function(g,w,h){
    var R=pxRnd(id.length*7+3),i;
    g.fillStyle=W.board; g.fillRect(0,0,w,h);
    for(i=0;i<9000;i++){ g.fillStyle=R()<0.5?'rgba(255,255,255,.06)':'rgba(60,40,20,.05)'; g.fillRect(R()*w,R()*h,3,1.5); }
    g.strokeStyle=W.ink; g.globalAlpha=0.28; g.lineWidth=2; g.setLineDash([10,8]);
    for(i=1;i<3;i++){ g.beginPath(); g.moveTo(40+(w-80)*i/3,40); g.lineTo(40+(w-80)*i/3,h-40); g.stroke(); g.beginPath(); g.moveTo(40,40+(h-80)*i/3); g.lineTo(w-40,40+(h-80)*i/3); g.stroke(); }
    g.setLineDash([]); g.globalAlpha=0.55; g.lineWidth=5; roundRectPath(g,18,18,w-36,h-36,26); g.stroke(); g.globalAlpha=1;
    g.fillStyle=W.ink; g.globalAlpha=0.7; g.font='900 46px "Noto Serif KR",serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(W.plate,w/2,h-62); g.globalAlpha=1;
  });
}
function plBuild(){
  window.__platesEnv=function(){ if(PL.s) PL.s.environment=pxEnv(); };
  var S=PL.s=new THREE.Scene(); S.environment=pxEnv(); S.environmentIntensity=0.72;
  PL.cam=new THREE.PerspectiveCamera(36,1,0.1,80); var bg=pxLin('#d6d9e6'); S.background=bg; S.fog=new THREE.Fog(bg,16,34);
  var L=new THREE.DirectionalLight(pxLin('#fff3dc'),3.0); L.position.set(-5,10,5); L.castShadow=true; L.shadow.mapSize.set(1536,1536); L.shadow.radius=4; L.shadow.normalBias=0.03; var c=L.shadow.camera; c.left=c.bottom=-8; c.right=c.top=8; c.far=28; S.add(L);
  var fl=new THREE.Mesh(new THREE.PlaneGeometry(70,46),new THREE.MeshStandardMaterial({map:pxWood('#c4935d','#7a4a22',23,5,3.4),roughness:0.55})); fl.rotation.x=-Math.PI/2; fl.receiveShadow=true; S.add(fl);
  PL.grp={}; PL.board={}; PL.rim={}; PL.empty=null;
  ['mom','helen','friend'].forEach(function(id){
    var G=new THREE.Group(), h=PL_HOME[id]; G.position.set(h[0],0,h[1]); S.add(G); PL.grp[id]=G;
    var bm=new THREE.MeshStandardMaterial({color:pxLin(PL_WHO[id].board),roughness:0.8}),
      tm=new THREE.MeshStandardMaterial({map:plBoardTex(id),roughness:0.85});
    var b=new THREE.Mesh(roundBox(PL_SIZE,PL_TOP,PL_SIZE,0.07,3),[bm,bm,tm,bm,bm,bm]);
    b.position.y=PL_TOP/2; b.castShadow=b.receiveShadow=true; b.userData.plate=id; G.add(b); PL.board[id]=b;
    var rim=new THREE.Mesh(new THREE.PlaneGeometry(PL_SIZE+0.5,PL_SIZE+0.5),new THREE.MeshBasicMaterial({map:pxSoftSquare(),color:pxLin('#ffd98a'),transparent:true,opacity:0,depthWrite:false,toneMapped:false}));
    rim.rotation.x=-Math.PI/2; rim.position.y=0.012; G.add(rim); PL.rim[id]=rim;
  });
  /* 헬렌 판이 없을 때 보이는 빈자리 */
  var e=new THREE.Mesh(new THREE.PlaneGeometry(PL_SIZE,PL_SIZE),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,map:pxTex(400,400,function(g,w,h){ g.clearRect(0,0,w,h); g.setLineDash([22,14]); g.strokeStyle='rgba(60,40,24,.7)'; g.lineWidth=7; roundRectPath(g,12,12,w-24,h-24,24); g.stroke(); g.setLineDash([]); g.fillStyle='rgba(60,40,24,.55)'; g.font='900 40px "Noto Serif KR",serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('판이 없어요',w/2,h/2); })}));
  e.rotation.x=-Math.PI/2; e.position.y=0.006; PL.grp.helen.add(e); PL.empty=e;
  PL.pool=pxPool(S,50); PL.ray=new THREE.Raycaster();
  plLoad();
}
function pxSoftSquare(){
  if(PL.softSq) return PL.softSq;
  return PL.softSq=pxTex(256,256,function(g,w,h){ g.clearRect(0,0,w,h); for(var i=0;i<14;i++){ g.strokeStyle='rgba(255,255,255,'+(0.07+i*0.05)+')'; g.lineWidth=2.4; roundRectPath(g,6+i*1.9,6+i*1.9,w-12-i*3.8,h-12-i*3.8,26-i); g.stroke(); } });
}
function plMesh(p){
  var m=new THREE.Mesh(plGeo(p.shape),gxMat(plPieceColor(p))); m.castShadow=m.receiveShadow=true; m.userData.pc=p; return m;
}
function plAddPiece(o){
  var p={id:++PL.seq,plate:o.plate,cell:o.cell,owner:o.owner,shape:o.shape,y:o.y,buried:!!o.buried,buriedBy:o.buriedBy||0,n:o.n||0,
    st:o.st||'rest',t:0,vy:0,sq:0,dir:o.dir||null,fade:1,born:o.born||0,rot:o.rot||0};
  p.m=plMesh(p); PL.grp[p.plate].add(p.m); PL.pieces.push(p); plPose(p); return p;
}
function plCellXZ(cell){ if(cell<0) return [0,0]; return [((cell%3)-1)*PL_CELL,(Math.floor(cell/3)-1)*PL_CELL]; }
function plPose(p){
  var xz=plCellXZ(p.cell),h=PL_SHAPE[p.shape].h,m=p.m;
  if(p.st==='roll'||p.st==='away'){ m.position.copy(p.pos); m.rotation.set(p.rx||0,p.rot,p.rz||0); }
  else { m.position.set(xz[0]+(p.off?p.off[0]:0),p.y+h/2,xz[1]+(p.off?p.off[1]:0)); m.rotation.set(0,p.rot,0); }
  var k=1-p.sq*0.14; m.scale.set(1+p.sq*0.06,k,1+p.sq*0.06);
  if(p.born) m.scale.multiplyScalar(1-p.born*0.6);
  if(p.fade<1){ if(!m.material.transparent){ m.material=m.material.clone(); m.material.transparent=true; } m.material.opacity=Math.max(0,p.fade); }
}
function plRecolor(p){ p.m.material=gxMat(plPieceColor(p)); }

/* ---------- 쌓기 규칙 ---------- */
function plY(p){ return p.st==='drop'?p.ty:p.y; }
function plBase(id){ var b=PL_TOP; PL.pieces.forEach(function(p){ if(p.plate===id&&p.shape==='layer'&&(p.st==='rest'||p.st==='drop')) b=Math.max(b,plY(p)+PL_LAYER); }); return b; }
function plStack(id,cell){ return PL.pieces.filter(function(p){ return p.plate===id&&p.cell===cell&&!p.buried&&p.shape!=='layer'&&!p.thenRoll&&(p.st==='rest'||p.st==='drop'); }).sort(function(a,b){ return plY(a)-plY(b); }); }
function plTopOf(id,cell){ var s=plStack(id,cell),t=plBase(id),top=null; s.forEach(function(p){ var y=plY(p)+PL_SHAPE[p.shape].h; if(y>=t-0.001){ t=y; top=p; } }); return {y:t,top:top,stack:s}; }
function plPlateTop(id){ var t=plBase(id); for(var c=0;c<9;c++) t=Math.max(t,plTopOf(id,c).y); return t; }
function plCanEnter(actor,id){
  if(actor===id) return {ok:true};
  var P=PL.P[id];
  if(id==='mom'&&PL.stubborn) return {ok:false,why:'stubborn'};
  if(PL.joined&&((actor==='helen'&&id==='friend')||(actor==='friend'&&id==='helen'))) return {ok:true,why:'joined'};
  if(P.open) return {ok:true,why:'invited'};
  return {ok:false,why:'closed'};
}
function plPlace(id,cell){
  var actor=PL.who, shape=PL.shape[actor], S=PL_SHAPE[shape], A=PL_WHO[actor], O=PL_WHO[id];
  var can=plCanEnter(actor,id), at=plTopOf(id,cell);
  if(!can.ok){
    plBounce(id,cell,actor,shape,at.y);
    if(can.why==='stubborn') plHint(actor==='helen'?'엄마가 자기 세계만 고집하고 있어요. 초대를 받았어도 엄마 판에는 헬렌 가베가 들어갈 틈이 없어요':
      '엄마가 자기 세계만 고집하고 있어요. 엄마 판에는 엄마 가베만 올라가요');
    else if(actor==='mom'&&id==='helen') plHint('헬렌 감정판이에요. 헬렌이 문을 열어 주어야 엄마도 들어갈 수 있어요. 헬렌의 판에도 지켜 줄 경계가 있어요');
    else plHint(O.plate+'이에요. '+plJosa(O.name,'이','가')+' 초대해 주어야 '+A.name+' 가베를 올릴 수 있어요');
    pxTone(196,0.22,0.05,'triangle'); return;
  }
  if(at.y-plBase(id)>5.2){ plBounce(id,cell,actor,shape,at.y); plHint('여기는 더 올라갈 자리가 없어요. 다른 칸에 놓아 보세요'); return; }
  if(at.top&&!PL_SHAPE[at.top.shape].flat){
    plRollOff(id,cell,actor,shape,at.y);
    plHint(PL_SHAPE[at.top.shape].n+' 위는 '+(at.top.shape==='ball'?'둥글어서':'뾰족해서')+' 쌓을 수 없어요. '+A.name+' 가베가 미끄러져 내려갔어요');
    return;
  }
  var p=plAddPiece({plate:id,cell:cell,owner:actor,shape:shape,y:at.y+2.4,st:'drop',born:1,rot:PL.turn||0});
  p.ty=at.y; p.vy=0;
  /* 놓은 자리에 따라 한 줄 이야기 */
  var below=at.top, owners={}; at.stack.concat([p]).forEach(function(q){ owners[q.owner]=1; });
  var msg;
  if(Object.keys(owners).length===3) msg='엄마와 헬렌과 친구의 가베가 한 탑에 모였어요. 서로의 마음 위에 마음이 포개졌어요';
  else if(actor==='helen'&&id==='mom'&&below&&below.owner==='mom') msg='엄마 판에 초대받아 엄마 가베 위에 헬렌 가베를 쌓았어요. 엄마 세계 위에서 헬렌의 탑이 자라요'+(PL.P.helen.has?'':'. 헬렌 판은 없지만, 초대받은 자리에서는 쌓을 수 있어요');
  else if(actor==='helen'&&id==='mom'&&below) msg='엄마 판 위 헬렌의 탑이 '+(at.stack.filter(function(q){ return q.owner==='helen'; }).length+1)+'칸이 되었어요';
  else if(actor==='helen'&&id==='mom'&&plBase('mom')>PL_TOP+0.01) msg='엄마가 쌓은 층 위에 헬렌 가베를 놓았어요. 엄마 세계가 높아진 만큼 헬렌 가베도 높은 곳에 놓여요';
  else if(actor==='helen'&&id==='mom') msg='엄마 판 빈자리에 헬렌 가베를 놓았어요. 엄마 가베 위에 올리면 탑이 돼요';
  else if(actor==='mom'&&id==='helen') msg='헬렌이 문을 열어 주어 엄마 가베가 헬렌 판에 들어왔어요. 초대받은 손님처럼 살며시요';
  else if(can.why==='joined') msg='판을 맞댄 친구 사이라 서로의 판에 마음껏 놓을 수 있어요. '+A.name+' 가베가 '+O.plate+'에 섰어요';
  else if(actor!==id) msg=O.name+'의 초대를 받아 '+A.name+' 가베를 '+O.plate+'에 놓았어요';
  else if(actor==='mom'&&PL.stubborn) msg='엄마가 엄마 판에 엄마 가베를 또 올렸어요';
  else { var n=at.stack.filter(function(q){ return q.owner===actor; }).length+1;
    msg=O.plate+'에 '+plJosa(S.n,'을','를')+' 놓았어요. '+(n>1?'내 판 위에서 '+n+'칸 탑이 되었어요':'내 판 위에서는 마음대로 쌓을 수 있어요'); }
  plHint(msg); pxTone(actor==='mom'?262:actor==='helen'?392:330,0.1,0.04,'triangle');
}
function plBounce(id,cell,actor,shape,y){
  var p=plAddPiece({plate:id,cell:cell,owner:actor,shape:shape,y:y+0.9,st:'bounce',born:0.6,rot:PL.turn||0}); p.vy=3.2;
}
function plRollOff(id,cell,actor,shape,y){
  var p=plAddPiece({plate:id,cell:cell,owner:actor,shape:shape,y:y+1.6,st:'drop',born:0.5,rot:PL.turn||0}); p.ty=y; p.vy=0; p.thenRoll=true;
}
function plStartRoll(p,dir){
  var G=PL.grp[p.plate]; p.pos=p.m.position.clone(); p.st='roll'; p.t=0; p.rx=0; p.rz=0;
  var a=dir!==undefined?dir:Math.random()*6.28; p.vel=new THREE.Vector3(Math.cos(a)*1.9,0.6,Math.sin(a)*1.9); p.vy=p.vel.y; p.fade=1;
}
function plDust(id,x,y,z,n){ var G=PL.grp[id]; for(var i=0;i<n;i++) PL.pool.emit(new THREE.Vector3(G.position.x+x+(Math.random()-0.5)*0.8,y+0.04,G.position.z+z+(Math.random()-0.5)*0.8),'#fff4dd',{life:0.7,size:0.3,grow:1.6,sp:1.6,up:0.3,a:0.32}); }

/* 엄마가 고집하면 엄마 판 위로 층이 쌓인다 */
function plLayer(){
  var layers=PL.pieces.filter(function(p){ return p.shape==='layer'&&p.st!=='away'; }).length;
  if(layers>=12){ PL.stubborn=false; plSync(); plHint('엄마 판이 열두 층이 되었어요. 너무 높아서 이제 아무도 들어갈 수 없어요. 고집을 멈추었어요'); return; }
  var top=plPlateTop('mom'), p=plAddPiece({plate:'mom',cell:-1,owner:'mom',shape:'layer',y:top+2.6,st:'drop',born:0.4,n:layers}); p.ty=top; p.vy=0; p.isLayer=true;
  pxTone(150,0.2,0.06,'triangle');
}
function plLayerLanded(L){
  var covered={};
  PL.pieces.forEach(function(p){ if(p!==L&&p.plate==='mom'&&p.st==='drop'&&p.ty<L.y+PL_LAYER-0.01) p.ty=L.y+PL_LAYER; });
  PL.pieces.forEach(function(p){ if(p!==L&&p.plate==='mom'&&!p.buried&&p.shape!=='layer'&&p.st==='rest'&&p.y<L.y){ p.buried=true; p.buriedBy=L.id; plRecolor(p); covered[p.owner]=1; } });
  var n=PL.pieces.filter(function(p){ return p.shape==='layer'&&p.st==='rest'; }).length;
  if(covered.helen){ PL.userT=0; plHint('엄마 층이 헬렌의 탑을 덮어 버렸어요. 초대받아 쌓은 것도 엄마 세계 아래로 사라졌어요'); }
  else if(covered.friend) plHint('엄마 층이 친구 가베까지 덮었어요',true);
  else if(n===5&&!PL.said.shade){ PL.said.shade=1; plHint('엄마 판이 다섯 층이 되었어요. 엄마 세계가 높아질수록 헬렌 판에 그늘이 져요',true); }
  else plHint('엄마가 자기 세계만 고집하니 엄마 판 위로 층이 또 쌓였어요. 지금 '+n+'층이에요',true);
  plDust('mom',0,L.y,0,7); PL.shake=0.12;
}

/* ---------- 움직임 ---------- */
function plStepPieces(dt){
  for(var i=PL.pieces.length-1;i>=0;i--){ var p=PL.pieces[i];
    if(p.born) p.born=Math.max(0,p.born-dt*4);
    p.sq*=Math.pow(0.002,dt);
    if(p.st==='drop'){ p.vy-=17*dt; p.y+=p.vy*dt; if(p.y<=p.ty){ p.y=p.ty; var sp=-p.vy; p.sq=Math.min(1,sp/10); pxKnock(Math.min(1,sp/8)); var xz=plCellXZ(p.cell); plDust(p.plate,xz[0],p.y,xz[1],p.isLayer?0:2);
        if(p.thenRoll){ p.st='rest'; plPose(p); plStartRoll(p,Math.random()*6.28); continue; }
        if(sp>4&&!p.isLayer){ p.vy=sp*0.18; p.ty=p.y; } else { p.vy=0; p.st='rest'; if(p.isLayer) plLayerLanded(p); plSave(); } } }
    else if(p.st==='bounce'){ p.t+=dt; p.vy-=9*dt; p.y+=p.vy*dt; p.rot+=dt*3; p.fade=Math.max(0,1-p.t/0.75); if(p.t>0.8){ plRemove(p); continue; } }
    else if(p.st==='roll'||p.st==='away'){ p.t+=dt; p.vel.y-=12*dt; p.pos.addScaledVector(p.vel,dt); var floor=PL_SHAPE[p.shape].h/2;
      if(p.pos.y<floor){ p.pos.y=floor; if(p.vel.y<-1.2) pxKnock(Math.min(1,-p.vel.y/9)); p.vel.y=p.vel.y<-1.2?-p.vel.y*0.3:0; p.vel.x*=1-1.4*dt; p.vel.z*=1-1.4*dt; }
      p.rz-=p.vel.x*dt*2.4; p.rx+=p.vel.z*dt*2.4; if(p.t>1.0) p.fade=Math.max(0,1-(p.t-1.0)/0.8); if(p.t>1.85){ plRemove(p); continue; } }
    plPose(p);
  }
}
function plRemove(p){ var i=PL.pieces.indexOf(p); if(i>=0) PL.pieces.splice(i,1); if(p.m.parent) p.m.parent.remove(p.m); if(p.m.material&&p.m.material.transparent) p.m.material.dispose(); }
function plScatter(id){
  var n=0; PL.pieces.slice().forEach(function(p){ if(p.plate===id&&p.st==='rest'){ p.st='rest'; plPose(p); plStartRoll(p); p.vel.multiplyScalar(0.8+Math.random()*0.6); p.vel.y=1+Math.random(); n++; } }); return n;
}

/* ---------- 그리기 ---------- */
function plStep(dt,t){
  var c=document.getElementById('platesCanvas'); if(!c) return; var sz=playSize(c),w=sz.w,h=sz.h,d=sz.dpr,r=pxRenderer(w,h); if(!PL.s) plBuild();
  /* 판 자리 */
  var T=PL.joined?PL_JOIN:PL_HOME;
  ['mom','helen','friend'].forEach(function(id){ var G=PL.grp[id],k=Math.min(1,6*dt); G.position.x+=(T[id][0]-G.position.x)*k; G.position.z+=(T[id][1]-G.position.z)*k;
    var b=PL.board[id],has=PL.P[id].has,s=b.scale.x+((has?1:0.001)-b.scale.x)*Math.min(1,9*dt); b.scale.set(s,s,s); b.visible=s>0.01;
    var rm=PL.rim[id].material, want=(id==='mom'&&PL.stubborn)?0:(PL.P[id].open&&has?0.75+0.2*Math.sin(t*3):0);
    if(PL.joined&&id!=='mom'&&has) want=Math.max(want,0.55);
    rm.opacity+=(want-rm.opacity)*Math.min(1,6*dt); });
  PL.empty.material.opacity+=((PL.P.helen.has?0:0.85)-PL.empty.material.opacity)*Math.min(1,6*dt);
  /* 엄마 층이 높아지면 헬렌 판에 그늘 */
  var layers=PL.pieces.filter(function(p){ return p.shape==='layer'&&p.st==='rest'; }).length, dim=Math.max(0.42,1-Math.max(0,layers-3)*0.08);
  PL.board.helen.material.forEach(function(m){ m.color.setScalar(dim); if(m.map) return; m.color.copy(pxLin(PL_WHO.helen.board)).multiplyScalar(dim); });
  /* 고집: 층이 계속 쌓인다 */
  if(PL.stubborn){ PL.stubT-=dt; if(PL.stubT<=0){ PL.stubT=1.6; plLayer(); } }
  plStepPieces(dt);
  var hi=0; ['mom','helen','friend'].forEach(function(id){ hi=Math.max(hi,plPlateTop(id)); });
  PL.hi=(PL.hi||1.5)+((Math.max(1.5,hi))-(PL.hi||1.5))*Math.min(1,2*dt); PL.shake=(PL.shake||0)*Math.pow(0.02,dt);
  var dist=(12.2+Math.max(0,PL.hi-1.5)*0.9)*PL.zoom, ty=0.7+(PL.hi-1.5)*0.45, cx=0, cz=-0.3;
  PL.cam.position.set(cx+Math.sin(PL.yaw)*Math.cos(PL.pit)*dist+(Math.random()-0.5)*PL.shake,ty+Math.sin(PL.pit)*dist,cz+Math.cos(PL.yaw)*Math.cos(PL.pit)*dist); PL.cam.lookAt(cx,ty,cz); pxView(PL.cam,w,h,36,4.6,dist);
  PL.pool.step(dt); r.render(PL.s,PL.cam);
  var g=c.getContext('2d'); g.drawImage(r.domElement,0,0,w,h);
  /* 판 이름표 */
  ['mom','helen','friend'].forEach(function(id){ var G=PL.grp[id],v=new THREE.Vector3(G.position.x,0.1,G.position.z+PL_SIZE/2+0.35).project(PL.cam); if(v.z>1) return;
    var x=(v.x+1)/2*w,y=(1-v.y)/2*h; pxPill(g,plLabel(id),x,Math.min(h-16*d,y+10*d),d,false); });
  var A=PL_WHO[PL.who]; pxPill(g,'지금 놓는 사람 · '+A.name+' ('+PL_SHAPE[PL.shape[PL.who]].n+')',w/2,24*d,d,true);
}
function plLabel(id){
  var W=PL_WHO[id],P=PL.P[id],s=[W.plate];
  if(!P.has) return W.plate+' · 판 없음';
  if(id==='mom'){ var n=PL.pieces.filter(function(p){ return p.shape==='layer'&&p.st==='rest'; }).length; if(PL.stubborn) s.push('고집 중'); if(n) s.push(n+'층'); }
  if(P.open&&!(id==='mom'&&PL.stubborn)) s.push('초대 중');
  if(PL.joined&&id!=='mom') s.push('맞댐');
  return s.join(' · ');
}
function plCount(){
  var el=document.getElementById('platesCount'); if(!el) return; var parts=[];
  ['mom','helen','friend'].forEach(function(id){ var n=PL.pieces.filter(function(p){ return p.plate===id&&p.st==='rest'&&p.shape!=='layer'&&!p.buried; }).length; parts.push(PL_WHO[id].name+' 판 '+(PL.P[id].has?n:'없음')); });
  el.textContent=parts.join(' · ');
}

/* ---------- 손가락 ---------- */
function plPick(p){
  PL.s.updateMatrixWorld(); PL.cam.updateMatrixWorld();
  PL.ray.setFromCamera(new THREE.Vector2(p.x*2-1,1-p.y*2),PL.cam);
  var objs=[]; ['mom','helen','friend'].forEach(function(id){ if(PL.board[id].visible) objs.push(PL.board[id]); });
  PL.pieces.forEach(function(q){ if(q.st==='rest') objs.push(q.m); });
  var hits=PL.ray.intersectObjects(objs,true);
  for(var i=0;i<hits.length;i++){ var o=hits[i].object,pc=o.userData.pc,id=pc?pc.plate:(o.userData.plate||(o.parent&&o.parent.userData.plate));
    if(!id) continue; var G=PL.grp[id],lx=hits[i].point.x-G.position.x,lz=hits[i].point.z-G.position.z;
    var cell=pc&&pc.cell>=0?pc.cell:(Math.max(0,Math.min(2,Math.round(lx/PL_CELL)+1))+3*Math.max(0,Math.min(2,Math.round(lz/PL_CELL)+1)));
    return {plate:id,cell:cell}; }
  var g=new THREE.Vector3(); if(PL.ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-0.1),g)){
    var H=PL.grp.helen.position; if(!PL.P.helen.has&&Math.abs(g.x-H.x)<PL_SIZE/2+0.2&&Math.abs(g.z-H.z)<PL_SIZE/2+0.2) return {noplate:'helen',x:g.x-H.x,z:g.z-H.z}; }
  return null;
}
function plNoPlate(x,z){
  var actor=PL.who,shape=PL.shape[actor];
  var p=plAddPiece({plate:'helen',cell:-1,owner:actor,shape:shape,y:2.2,st:'rest',born:0.5,rot:PL.turn||0}); p.off=[x,z]; plPose(p); plStartRoll(p,Math.atan2(z,x)); p.vel.y=-1; p.pos.y=2.2;
  if(actor==='helen') plHint('헬렌에게는 판이 없어요. 가베를 놓아도 받쳐 줄 곳이 없어서 굴러가 버려요. 판이 있어야 쌓을 수 있어요');
  else plHint('헬렌 판이 없어서 '+PL_WHO[actor].name+'도 여기에는 놓을 수 없어요');
  pxTone(220,0.25,0.05,'triangle');
}
function plDown(p,e){ PL.pts=PL.pts||{}; PL.pts[e.pointerId]=p; if(Object.keys(PL.pts).length>1){ PL.g={pinch:true}; return; } PL.g={p:p,l:p,mv:0}; }
function plMove(p,e){ var G=PL.g; if(!G) return;
  if(G.pinch){ if(!PL.pts[e.pointerId]) return; var k=Object.keys(PL.pts),a=PL.pts[k[0]],b=PL.pts[k[1]],d0=a&&b?Math.hypot(a.x-b.x,a.y-b.y):0; PL.pts[e.pointerId]=p; a=PL.pts[k[0]]; b=PL.pts[k[1]]; if(a&&b&&d0) PL.zoom=clamp(PL.zoom*d0/Math.max(0.02,Math.hypot(a.x-b.x,a.y-b.y)),0.6,1.5); return; }
  var dx=p.x-G.l.x,dy=p.y-G.l.y; G.l=p; G.mv+=Math.hypot(dx,dy); if(G.mv<0.018) return; PL.yaw-=dx*2.6; PL.pit=clamp(PL.pit+dy*1.7,0.2,1.3); }
function plUp(p,e){ if(PL.pts) delete PL.pts[e.pointerId]; var G=PL.g; if(!G) return; if(G.pinch){ if(!Object.keys(PL.pts).length) PL.g=null; return; } PL.g=null;
  if(G.mv>=0.018||e.type==='pointercancel'||!PL.s) return;
  var h=plPick(G.p); if(!h){ plHint('판 위를 눌러 가베를 놓아 보세요'); return; }
  if(h.noplate){ plNoPlate(h.x,h.z); return; }
  plPlace(h.plate,h.cell); plCount(); }

/* ---------- 버튼 ---------- */
function plShapeChips(){
  var box=document.getElementById('plShapeChips'); if(!box) return;
  box.innerHTML=PL_WHO[PL.who].shapes.map(function(s){ return '<button type="button" data-pl-shape="'+s+'">'+PL_SHAPE[s].n+'</button>'; }).join('');
  box.querySelectorAll('[data-pl-shape]').forEach(function(b){ b.onclick=function(){ PL.shape[PL.who]=b.dataset.plShape; plSync(); plHint(PL_WHO[PL.who].name+'의 '+PL_SHAPE[PL.shape[PL.who]].n+'을(를) 골랐어요. 판 위를 눌러 놓아 보세요'); }; });
}
function plSync(){
  syncOn('[data-pl-who]','data-pl-who',PL.who); syncOn('[data-pl-shape]','data-pl-shape',PL.shape[PL.who]);
  function set(id,on,a,b){ var el=document.getElementById(id); if(!el) return; el.textContent=on?b:a; el.classList.toggle('on',!!on); }
  set('plOpenMom',PL.P.mom.open,'엄마 판 문 열기','엄마 판 문 닫기');
  set('plOpenHelen',PL.P.helen.open,'헬렌 판 문 열기','헬렌 판 문 닫기');
  set('plOpenFriend',PL.P.friend.open,'친구 판 문 열기','친구 판 문 닫기');
  set('plStubborn',PL.stubborn,'엄마 고집 시작','엄마 고집 멈추기');
  var hp=document.getElementById('plHelenPlate'); if(hp){ hp.textContent=PL.P.helen.has?'헬렌 판 치우기':'헬렌 판 만들기'; hp.classList.toggle('on',!PL.P.helen.has); }
  set('plJoin',PL.joined,'친구와 판 맞대기','판 떼어 놓기');
  var note=document.getElementById('platesNote'); if(note){
    var A=PL_WHO[PL.who]; note.textContent=A.name+'의 가베는 '+A.kind+'예요. 엄마는 네모난 가베, 헬렌은 둥근 가베, 친구는 모난 가베를 가지고 있어서 누구의 마음이 어디에 쌓였는지 보여요.'; }
  plShapeChipsSyncOnly(); plCount();
}
function plShapeChipsSyncOnly(){ syncOn('[data-pl-shape]','data-pl-shape',PL.shape[PL.who]); }
function plEnsureMom(){
  var any=PL.pieces.some(function(p){ return p.plate==='mom'&&p.owner==='mom'&&p.st==='rest'&&!p.buried&&p.shape!=='layer'; });
  if(any) return; [4,3,5].forEach(function(cell,i){ var at=plTopOf('mom',cell),p=plAddPiece({plate:'mom',cell:cell,owner:'mom',shape:i?'slab':'cube',y:at.y+2.4+i*0.6,st:'drop',born:1}); p.ty=at.y; p.vy=0; });
}
function plScene(k){
  if(k==='stubborn'){ PL.who='helen'; PL.stubborn=true; PL.stubT=0.2; plHint('엄마가 자기 세계만 고집하기 시작했어요. 엄마 판 위로 층이 계속 쌓여요. 헬렌이 엄마 판을 눌러 보세요'); }
  else if(k==='noplate'){ PL.who='helen'; if(PL.P.helen.has){ PL.P.helen.has=false; var n=plScatter('helen'); }
    plHint('헬렌에게 판이 없어요. 판이 없으면 헬렌은 가베를 쌓지 못해요. 빈자리를 눌러 보세요'); }
  else if(k==='invite'){ PL.who='helen'; PL.stubborn=false; PL.P.mom.open=true; plEnsureMom(); plHint('엄마가 헬렌을 엄마 판에 초대했어요. 엄마 가베 위를 눌러 헬렌 가베로 탑을 쌓아 보세요'); }
  else if(k==='guest'){ PL.who='mom'; if(!PL.P.helen.has){ PL.P.helen.has=true; } PL.P.helen.open=true; plHint('헬렌이 문을 열고 엄마를 초대했어요. 이번엔 엄마가 헬렌 판에 엄마 가베를 놓아 보세요'); }
  else if(k==='friends'){ PL.who='helen'; if(!PL.P.helen.has) PL.P.helen.has=true; PL.joined=true; plHint('헬렌과 친구가 판을 맞댔어요. 친구 판과 헬렌 판을 오가며 서로의 가베를 나란히 쌓아 보세요'); }
  pxTone(520,0.1,0.04,'triangle'); plShapeChips(); plSync(); plSave();
}
function plReset(){
  PL.pieces.slice().forEach(plRemove); PL.stubborn=false; PL.joined=false; PL.said={};
  ['mom','helen','friend'].forEach(function(id){ PL.P[id].has=true; PL.P[id].open=false; });
  plSeed(); plSync(); plSave(); plHint('처음으로 돌아왔어요. 세 사람 모두 자기 감정판을 가지고 있어요');
}
function plSeed(){
  [['mom',4,'cube'],['mom',1,'slab'],['helen',4,'cyl'],['helen',4,'bit'],['friend',4,'hex'],['friend',4,'tri']].forEach(function(s){ var at=plTopOf(s[0],s[1]); plAddPiece({plate:s[0],cell:s[1],owner:s[0],shape:s[2],y:at.y}); });
}
function plUndo(){
  var L=PL.pieces.filter(function(p){ return p.st==='rest'; }).sort(function(a,b){ return b.id-a.id; })[0];
  if(!L){ plHint('뺄 가베가 없어요'); return; }
  if(L.shape==='layer'){ PL.pieces.forEach(function(p){ if(p.buriedBy===L.id){ p.buried=false; p.buriedBy=0; plRecolor(p); } }); plHint('엄마 층 하나를 걷어 냈어요. 아래에 덮였던 가베가 다시 보여요'); }
  else plHint(PL_WHO[L.owner].name+'의 '+PL_SHAPE[L.shape].n+' 하나를 상자에 도로 넣었어요');
  /* 위에 얹힌 것이 있으면 함께 내려온다 */
  var xz=plCellXZ(L.cell); plDust(L.plate,xz[0],L.y,xz[1],5); plRemove(L);
  if(L.shape!=='layer'){ var t=plBase(L.plate); PL.pieces.forEach(function(p){ if(p.plate===L.plate&&p.cell===L.cell&&!p.buried&&p.shape!=='layer'&&p.st==='rest'&&p.y<L.y) t=Math.max(t,p.y+PL_SHAPE[p.shape].h); });
    PL.pieces.filter(function(p){ return p.plate===L.plate&&p.cell===L.cell&&!p.buried&&p.st==='rest'&&p.y>L.y; }).sort(function(a,b){ return a.y-b.y; })
      .forEach(function(p){ p.st='drop'; p.ty=t; p.vy=0; t+=PL_SHAPE[p.shape].h; }); }
  else { PL.pieces.filter(function(p){ return p.plate==='mom'&&p.st==='rest'&&p.y>L.y; }).forEach(function(p){ p.st='drop'; p.vy=0; p.ty=p.y-PL_LAYER; p.isLayer=false; }); }
  pxTone(520,0.16,0.05); plCount(); setTimeout(plSave,900);
}

/* ---------- 남기기 ---------- */
function plSave(){
  try{ localStorage.setItem(PL_KEY,JSON.stringify({v:1,P:PL.P,joined:PL.joined,who:PL.who,shape:PL.shape,
    pieces:PL.pieces.filter(function(p){ return p.st==='rest'&&p.cell!==-1||p.st==='rest'&&p.shape==='layer'; }).slice(0,120).map(function(p){ return [p.plate,p.cell,p.owner,p.shape,Math.round(p.y*1000)/1000,p.buried?1:0,p.buriedBy,p.n,p.id]; })})); }catch(e){}
}
function plLoad(){
  var s=null; try{ s=JSON.parse(localStorage.getItem(PL_KEY)); }catch(e){}
  if(!s||!Array.isArray(s.pieces)){ plSeed(); return; }
  ['mom','helen','friend'].forEach(function(id){ if(s.P&&s.P[id]){ PL.P[id].has=s.P[id].has!==false; PL.P[id].open=!!s.P[id].open; } });
  PL.joined=!!s.joined; if(PL_WHO[s.who]) PL.who=s.who; if(s.shape) ['mom','helen','friend'].forEach(function(id){ if(PL_WHO[id].shapes.indexOf(s.shape[id])>=0) PL.shape[id]=s.shape[id]; });
  var idMap={};
  s.pieces.forEach(function(a){ if(!PL_WHO[a[0]]||!PL_WHO[a[2]]||!PL_SHAPE[a[3]]) return; var cell=+a[1]; if(!(cell>=-1&&cell<9)) return; if(a[3]==='layer'&&a[0]!=='mom') return;
    var p=plAddPiece({plate:a[0],cell:cell,owner:a[2],shape:a[3],y:+a[4]||PL_TOP,buried:!!a[5],n:+a[7]||0}); idMap[a[8]]=p; p._bb=a[6]; if(a[3]==='layer') p.isLayer=true; });
  PL.pieces.forEach(function(p){ if(p._bb&&idMap[p._bb]) p.buriedBy=idMap[p._bb].id; delete p._bb; });
}
function plSummary(){
  var layers=PL.pieces.filter(function(p){ return p.shape==='layer'&&p.st==='rest'; }).length, s=[];
  if(layers) s.push('엄마 판 '+layers+'층');
  var mix=0; for(var c=0;c<9;c++){ var st=plStack('mom',c); if(st.some(function(p){ return p.owner==='helen'; })&&st.some(function(p){ return p.owner==='mom'; })) mix++; }
  if(mix) s.push('엄마 가베 위 헬렌 탑 '+mix+'개');
  if(!PL.P.helen.has) s.push('헬렌 판 없음');
  if(PL.joined) s.push('헬렌·친구 판 맞댐');
  return s.join(', ')||'세 감정판';
}

/* ---------- 잇기 ---------- */
function openPlates(){
  var panel=document.querySelector('.play-panel[data-play="plates"]'); if(!panel) return;
  if(typeof toggleDrawer==='function') toggleDrawer(false); if(typeof resetZoom==='function') resetZoom(); if(typeof closeSand==='function'){ var sp=document.getElementById('sandPanel'); if(sp&&!sp.hidden) closeSand(); }
  document.querySelectorAll('.play-panel').forEach(function(p){ p.hidden=(p!==panel); });
  panel.hidden=false; plShapeChips(); plSync();
  requestAnimationFrame(function(){ pxRun('plates',plStep); var cl=panel.querySelector('[data-close-play]'); if(cl) cl.focus({preventScroll:true}); });
}
function bindPlates(){
  var c=document.getElementById('platesCanvas'); if(!c) return;
  pxBind('platesCanvas',plDown,plMove,plUp);
  c.addEventListener('wheel',function(e){ e.preventDefault(); e.stopPropagation(); PL.zoom=clamp(PL.zoom*(1+e.deltaY*0.001),0.6,1.5); },{passive:false});
  document.querySelectorAll('[data-pl-who]').forEach(function(b){ b.onclick=function(){ PL.who=b.dataset.plWho; plShapeChips(); plSync(); var A=PL_WHO[PL.who];
    plHint('이제 '+plJosa(A.name,'이','가')+' 놓아요. '+A.name+'의 가베는 '+A.kind+'예요. 어느 판에 놓아 볼까요?'); }; });
  document.querySelectorAll('[data-pl-scene]').forEach(function(b){ b.onclick=function(){ plScene(b.dataset.plScene); }; });
  function tog(id,fn){ var el=document.getElementById(id); if(el) el.onclick=function(){ fn(); pxTone(480,0.08,0.04,'triangle'); plSync(); plSave(); }; }
  tog('plOpenMom',function(){ PL.P.mom.open=!PL.P.mom.open; plHint(PL.P.mom.open?(PL.stubborn?'엄마가 문을 열었지만, 고집하는 동안에는 아무도 들어갈 수 없어요':'엄마가 판의 문을 열었어요. 헬렌과 친구를 엄마 판에 초대했어요'):'엄마 판의 문을 닫았어요. 이제 엄마 가베만 올라가요'); });
  tog('plOpenHelen',function(){ PL.P.helen.open=!PL.P.helen.open; plHint(PL.P.helen.open?'헬렌이 자기 판의 문을 열었어요. 엄마와 친구도 헬렌 판에 놓을 수 있어요':'헬렌이 판의 문을 닫았어요. 내 판을 지키는 것도 괜찮아요'); });
  tog('plOpenFriend',function(){ PL.P.friend.open=!PL.P.friend.open; plHint(PL.P.friend.open?'친구가 판의 문을 열었어요. 헬렌을 친구 판에 초대했어요':'친구가 판의 문을 닫았어요'); });
  tog('plStubborn',function(){ PL.stubborn=!PL.stubborn; PL.stubT=0.2; plHint(PL.stubborn?'엄마가 자기 세계만 고집하기 시작했어요. 엄마 판 위로 층이 계속 쌓여요':'엄마가 고집을 내려놓았어요. 쌓인 층은 그대로지만, 이제 그 위로 다시 초대할 수 있어요'); });
  tog('plHelenPlate',function(){ var H=PL.P.helen; H.has=!H.has; if(!H.has){ var n=plScatter('helen'); plHint(n?'헬렌 판이 사라지니 쌓아 둔 가베도 흩어졌어요. 판이 없으면 헬렌은 쌓지 못해요':'헬렌 판을 치웠어요. 판이 없으면 헬렌은 가베를 쌓지 못해요'); if(PL.joined) PL.joined=false; }
    else plHint('헬렌에게 판이 생겼어요. 이제 헬렌도 내 가베를 마음대로 쌓을 수 있어요'); });
  tog('plJoin',function(){ if(!PL.P.helen.has){ PL.P.helen.has=true; } PL.joined=!PL.joined; plHint(PL.joined?'헬렌과 친구가 판을 맞댔어요. 서로 초대하지 않아도 두 판을 오가며 쌓을 수 있어요':'두 판을 다시 떼어 놓았어요. 이제는 문이 열려 있어야 건너갈 수 있어요'); });
  document.getElementById('plUndo').onclick=plUndo;
  document.getElementById('plReset').onclick=plReset;
  document.getElementById('plFinish').onclick=function(){ var n=PL.pieces.filter(function(p){ return p.st==='rest'; }).length; if(n<3){ plHint('가베를 세 개 이상 놓아 보세요'); return; } plSave();
    finishPlay('idea','감정판 가베 · '+plSummary(),'세 감정판 위에 쌓은 모양을 남겨 두었어요 (이 폰에 남겨 두었어요). 누구의 판 위에 누가 쌓았는지가 마음 사이를 보여 줘요'); };
  document.querySelectorAll('.play-panel[data-play="plates"] [data-close-play]').forEach(function(b){ b.onclick=closePlay; });
  document.querySelectorAll('.play-panel[data-play="plates"] [data-play-jump]').forEach(function(b){ b.onclick=function(){ openPlay(b.dataset.playJump); }; });
  /* 원래 가베 놀이에서 넘어오는 길 */
  var jump=document.querySelector('.play-panel[data-play="idea"] [data-play-jump="concept"]');
  if(jump&&!document.getElementById('gabeToPlates')){ var nb=document.createElement('button'); nb.type='button'; nb.id='gabeToPlates'; nb.textContent='감정판 가베 놀이 →'; nb.onclick=function(){ openPlay('plates'); }; jump.parentNode.insertBefore(nb,jump); }
}
(function(){
  var prevHtml=roomsPlusHtml; roomsPlusHtml=function(){ return prevHtml.apply(this,arguments)+platesPanelHtml(); };
  var prevBind=bindPlayPanels; bindPlayPanels=function(){ prevBind.apply(this,arguments); bindPlates(); };
  var prevOpen=openPlay; openPlay=function(id){ if(id==='plates'){ if(typeof stopItemLoop==='function') stopItemLoop(); openPlates(); return; } return prevOpen.apply(this,arguments); };
})();

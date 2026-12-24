# 로제타의 집 (로제타 서사분석실 사이트 원본)

이 저장소는 로제타(심리서사분석가, 유아교육전문가)의 사이트 원본입니다.
GitHub Pages로 공개되고, 마음숲 서사분석실(https://mindnarrative.kr/lab/rosetta)에 이어져 보입니다.

## 고칠 때 지킬 것
- 로제타에게는 늘 한국어로, 쉬운 말로 답합니다.
- 지금 디자인(색, 글꼴, 저택 그림, 움직임)을 유지합니다. 부탁받은 곳만 고칩니다.
- 첫 화면은 index.html, 예전 분석실 화면은 old.html, 그림은 assets/ 에 있습니다. vs*.js, vp*.js 는 영상·그림 자료이니 함부로 고치지 않습니다.
- 주소는 상대 경로(assets/...)로 씁니다. "/"로 시작하는 주소를 쓰지 않습니다.
- 잠긴(열쇠) 놀이는 로제타가 말하기 전에는 열지 않습니다.
- 그림 속 아이 이름(하늘이, 별이)은 가명입니다. 실제 아이나 회원을 알아볼 수 있는 내용은 넣지 않습니다.
- 회원 가입, 개인정보 입력칸, 결제, 계좌번호를 넣지 않습니다. 치료·진단·효과를 약속하는 문장을 쓰지 않습니다.
- 마음숲의 회원 글, 제작 참고용 아카이브 카드 내용은 이 저장소에 넣지 않습니다.
- 마음숲 규칙 전문: https://mindnarrative.kr/kit/starter/CLAUDE.md

## 반영
- 고친 뒤 main 에 커밋하면 1~2분 뒤 GitHub Pages에 반영됩니다. 무엇을 바꿨는지 한두 줄로 로제타에게 알려 줍니다.

## 함께하기 (assets/together.js, 2026-12-24)
- 여럿이 함께: 정원 그림일기 벽, 정원에서 서로 만나기(별명 이름표, 옆으로 가기, 손 흔들기).
- 생활 앱과 같은 Firebase 프로젝트(rosetta-life-apps)를 씁니다. 로그인은 익명(별명만), 이름·이메일·전화번호는 받지 않습니다. 별명은 정해진 낱말 조합에서만 고릅니다.
- Firestore: houseExhibit(걸린 그림, 360px JPEG 100KB 이하), houseReports(이상해요), housePresence(정원에 있는 사람). 규칙 원본은 firebase/firestore.rules (집주인 주소 칸은 비워 둠).
- Firebase 쪽(익명 로그인 켜기, 규칙 게시)이 안 되어 있으면 '곧 열려요'로 조용히 남습니다.
- 집주인 관리: 사이트 주소 뒤에 ?host=1 을 붙여 틀 밖에서 열고 구글로 들어가면 숨기기·지우기·이상해요 수가 보입니다.
- 다음 단계(차 함께 마시기, 물모래 함께)는 window.TOGETHER(로그인)와 housePresence를 이어서 붙입니다.

## 찻자리 채팅창 (assets/teachat.js, 2026-12-24)
- 이해방 '함께 차 마시기' 안, 따르기 단추 아래에 채팅창이 있습니다. 손님에 따라 달라집니다.
- 헬렌: '헬렌의 걸음마'를 잇는 자리. teachat.js 맨 위 HELEN_WALK.endpoint 에 https 주소를 넣으면 이어집니다
  (POST {model, messages, stream:false} → {reply} 또는 OpenAI/Ollama 형식 대답). 또는 HELEN_WALK.reply=function(messages){...}.
  이어지기 전에는 건넨 말과 '내가 가르친 대답'이 이 폰에 모이고(가르침 노트), JSONL 파일로 내려받을 수 있습니다.
- 오늘의 나 · 어린 시절의 나 · 보고 싶은 사람: 나와 손님의 말을 번갈아 적는 채팅(이 폰에만).
- 친구 자리 비워 두기: 6자리 찻자리 번호로 친구와 실시간 채팅, 끝말잇기·가위바위보·차 한 잔 건네기.
  together.js 별명 로그인을 쓰고, Firestore houseTea/{번호}, houseTea/{번호}/msgs 에 남습니다. 규칙은 firebase/firestore.rules.

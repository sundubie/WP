# 저장소 안내 (Claude용)

이 저장소의 주 작업은 **㈜펜테크(pentech.kr) 웹사이트 리뉴얼**(상명대 웹프로그래밍 기말, 안 A)이다. 결과물은 `site/`, 원고와 빌드는 `site-src/`에 있다.

**작업 전에 `docs/handoff.md`를 끝까지 읽는다.** 현재 상태, 사용자가 내린 최신 결정, 디자인·개발 규칙, 남은 일이 모두 거기 있다. 기획 근거는 `docs/plan-v1.md`(리서치·디자인 시스템), `docs/plan-v2.md`(구조·기능)에 있다.

## 절대 규칙

1. pentech.kr에 공개된 수치·문구만 쓴다. 없는 정보를 만들지 않는다(`docs/plan-v1.md` 3장의 "확인되지 않는 정보" 표 참고).
2. 로고(`site/img/logo.webp`)는 색·형태를 바꾸지 않는다. filter·opacity 금지, 흰 바탕에만 둔다.
3. 문의 폼은 화면만 만든다. 서버로 보내는 코드(fetch, form action, 외부 폼 서비스)를 넣지 않는다.
4. 현 사이트와 경쟁사(netformrnd.com)를 베끼지 않는다.
5. 둥근 알약 버튼, 그라데이션, 자동 슬라이드, 무한 반복 장식 애니메이션을 쓰지 않는다. 사용자는 "단순하게, 싹하고 빡"을 원한다. 스크롤해서 화면에 들어올 때 한 번 부드럽게 나타나는 움직임은 사용자 요청으로 허용(2026-12-07). 예외: 메인 사진 위 번호(RF·외벽·1F·B1)의 맥동 테두리는 사용자가 「계속 맥동」을 골라 무한 반복을 허용(2026-12-11, 점검 스크립트도 `pt-pulse`만 예외). 그라데이션 예외: 메인 첫 화면 사진 위 검은 덮개(`.vh__photo::after`, 위 밝게 → 아래 어둡게)와 같은 사진 위 흰 덮개(`.vh__photo::before`, 스크롤하면 실루엣이 사진에 묻히지 않게 나타남)만 사용자 요청으로 허용(2026-12-17).
6. `site/*.html`은 빌드 결과물이다. 본문은 `site-src/ko|en/*.html`을 고치고 `python3 site-src/build.py`를 실행한다.
7. 고친 뒤에는 Playwright로 18쪽(국문·영문 9쪽씩) × 1440/1280/390/360px에서 콘솔 오류와 가로 넘침이 없는지 확인한다(`node .claude/skills/pentech-pro-qa/scripts/audit.js http://localhost:8765/ qa-out`).

## 건드리지 않는 것

저장소 루트의 `REPORT.md`, `index.html`, `doc*.html`, `style.css`, `E*.png`, `assets/`, `images/`, `obsidian/`은 이 프로젝트와 별개인 팀 파일이다.

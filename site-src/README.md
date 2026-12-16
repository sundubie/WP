# 펜테크 리뉴얼 사이트 — 작업 안내

> 이어서 작업한다면 먼저 `docs/handoff.md`(인수인계서)를 읽는다.

완성된 사이트는 `site/`에 있다. 서버 없이 `site/index.html`을 브라우저로 열면 된다.

## 폴더

```
site/                 배포하는 결과물 (정적 HTML)
  index.html …        국문 8쪽: index, technology, cases, about, partner, partner-inquiry, contact, faq (시방서·자료는 faq의 탭)
  en/                 영문 8쪽 (같은 이름)
  css/tokens.css      디자인 토큰 (색·글자·간격·모서리). 값은 여기서만 바꾼다
  css/style.css       컴포넌트 스타일
  js/data.js          영상 45편, 시공 사례 30건, 협력기업 89곳, FAQ (pentech.kr·옥상남TV에서 수집)
  js/main.js          띠 배너, 메가메뉴, 모바일 메뉴, 검색, 글자 크기 3단계, 탭·목차, 영상 창, 시즌 사이드 팝업
  js/cases.js         시공 사례 사이드 필터(공법·건물·영상 유형)
  js/faq.js           자주 묻는 질문 쪽(탭·검색·용어 풀이·시방서·자료) + 시공 문의 쪽 질문 5가지
  js/forms.js         시공 문의 4단계 신청서, 협약 문의서 (서버로 보내지 않음)
  js/partner.js       협력기업 지도(Leaflet, 핀 89개) + 목록 표
  files/              루프가드 시방서 PDF
  img/                pentech.kr 공개 사진
site-src/
  build.py            공통 부분(띠 배너·헤더·메가메뉴·검색·푸터)을 본문과 합쳐 site/*.html 을 만든다
  ko/*.html, en/*.html  각 페이지 본문
```

## 고치는 방법

- **헤더·메뉴·푸터·띠 배너 문구**: `site-src/build.py`의 `L` 사전을 고친 뒤 `python3 site-src/build.py`.
- **페이지 본문**: `site-src/ko/페이지.html` 또는 `site-src/en/페이지.html`을 고친 뒤 같은 명령.
- **CSS·JS·데이터**: `site/` 안의 파일을 바로 고친다 (조립 대상이 아님).
- `site/*.html`을 직접 고치면 다음 조립 때 덮어써진다.

## 지켜야 할 것

- 로고(`img/logo.webp`)는 원본 그대로 흰 바탕에만 쓴다. filter·opacity 금지.
- 숫자·문구는 pentech.kr에 있는 것만. 화면에 「출처:」 줄은 적지 않는다(2026-12-16 사용자 요청). 출처는 주석·문서에 남긴다.
- 문의 양식은 `preventDefault()`로 막혀 있다. 실제 전송 코드를 넣지 않는다.

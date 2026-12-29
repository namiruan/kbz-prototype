# 마케팅 추적 이름표 (`data-track`)

랜딩 페이지의 버튼 · 링크 · 섹션에는 **생김새와 상관없는 추적용 속성**을 붙인다.
클래스(`btn-fill`, `fd-btn is-white` …)는 디자인이 바뀌면 같이 바뀌므로 추적 기준으로 쓰지 않는다.
GTM 같은 도구에서는 `[data-track]` 클릭과 `[data-track-section]` 노출만 보면 된다.

## 속성

| 속성 | 붙이는 곳 | 값 |
|---|---|---|
| `data-track` | 누를 수 있는 요소 | 행동 이름 (아래 표) |
| `data-track-pos` | 같은 요소 | 놓인 자리: `hero` · 섹션 이름 · `footer` · `float` · `modal` |
| `data-track-label` | 같은 행동이 여럿일 때 | 구분값: 단말기 모델(`W400`), 질문 번호(`1`), 방식(`app`) 등 |
| `data-track-section` | `<section>` · `<footer>` | 섹션 이름 (스크롤 도달 추적) |

## 행동 이름

여러 페이지에서 **같은 행동은 같은 이름**을 쓴다. 새 행동이 생기면 이 표에 먼저 더한다.

| 이름 | 행동 |
|---|---|
| `cta_quote` | 견적받기 · 견적신청 |
| `cta_brochure` | 소개서 다운로드 |
| `cta_consult` | 상담 예약 |
| `cta_call` | 대표번호 전화 |
| `cta_diagnose` | 우리 현장 단말기 찾기로 이동 |
| `link_detail` | 다른 페이지의 자세히 보기 |
| `form_diagnose` | 단말기 찾기 질문 폼 |
| `tab_device` · `tab_way` · `tab_cycle` | 화면 안에서 고르는 탭 · 항목 |
| `tile_combo` | 추천 조합 타일 |
| `faq_toggle` | 자주 묻는 질문 열기 |
| `close_float` · `close_modal` | 떠 있는 안내 · 창 닫기 |

## 섹션 이름

같은 역할의 섹션은 페이지가 달라도 같은 이름을 쓴다:
`hero` · `compare`(수기 vs 김반장) · `ways`(출퇴근 방식) · `settle`(기록 → 정산) · `price` · `faq` · `call`(마무리 띠).
그 페이지에만 있는 섹션은 내용을 나타내는 짧은 영어 이름을 붙인다(`diagnose`, `penalty`, `gate` …).

## 새 버튼 · 섹션을 만들 때

- 누를 수 있는 것을 만들면 `data-track`과 `data-track-pos`를 같이 단다.
- 확인: `grep -c 'data-track=' 파일.html` 로 빠진 곳이 없는지 본다.

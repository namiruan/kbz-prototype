# .claude/agents

Claude Code 가 이 레포를 열면 쓸 수 있는 서브에이전트. 세션에서
「<에이전트 이름> 에이전트로 ~ 만들어줘」라고 부른다.

| 에이전트 | 만드는 것 | 그림·형태를 만드는 도구 | 필요한 연결 |
|---|---|---|---|
| kbz-motion-illustrator | 2D 모션 일러스트 (손·소품 클로즈업, 연기하는 애니메이션) | 장면 한 장 이미지 생성(Nano Banana Pro) → 벡터 변환 → Figma에서 부품 분리 → (손보기) → GSAP | Figma MCP. 이미지 생성은 `GEMINI_API_KEY` 가 있으면 자동, 없으면 Flow 로 만든 PNG 를 넣어 준다 |
| kbz-visual-director | 사람·캐릭터가 나오는 고품질 일러스트와 반복 영상 | Nano Banana Pro · Veo | `GEMINI_API_KEY` + 이미지·영상 생성 스킬 |
| kbz-3d-artist | 마우스로 돌리는 인터랙티브 3D 오브젝트 | Three.js 직접 모델링, 곡면 제품은 Meshy | (Meshy 쓸 때) `MESHY_API_KEY` + meshy 스킬 |
| kbz-naver-gfa-ad | 네이버 성과광고(GFA) 이미지 배너 소재안 — 5개 규격 이미지 + 복붙용 소재 등록값(소재 이름 · UTM 랜딩 · 광고안내문구 · 행동 유도 문구) | Figma 템플릿 섹션 `성과광고 템플릿 · 이미지 배너 (전 규격)` 의 컴포넌트 | Figma MCP |

네 에이전트 모두 계정 스킬 `kbz-brand` 를 먼저 읽는다.

3D 부품 그림을 코드로 조립해 움직이는 장면(card-reader 히어로 같은 것)은 에이전트를 따로 두지 않고
[`docs/visual/iso-scene-guide.md`](../../docs/visual/iso-scene-guide.md) 를 기준으로 만든다. `kbz-visual-director` 도 그 경우 이 문서를 따른다.

## 레퍼런스 두는 곳

- `images/ref/style/` — 스타일 참고 이미지
- `images/ref/motion/` — 움직임 참고 영상 (스톡이면 움직임 분석에만 쓴다)
- `images/ref/<오브젝트명>/` — 3D 로 만들 물건의 실물 사진

## 키·네트워크

API 키는 클라우드 환경 설정의 환경 변수에만 넣는다. 레포 파일에 적지 않는다.
클라우드 세션에서 쓰려면 환경 설정의 Allowed domains 에 해당 API 주소를 더한다.
Figma MCP 는 `/mcp` 에서 브라우저 로그인으로 연결한다.
kbz-motion-illustrator 는 `GEMINI_API_KEY` 가 없으면 Flow 용 프롬프트를 써 두고 멈춘다. 만든 PNG 를 `docs/motion/<이름>/source/` 에 넣고 「이어서 해줘」라고 한다.
Figma 에 그림을 정리한 뒤에도 한 번 멈춘다. Figma 에서 손본 뒤 「이어서 해줘」라고 하면 애니메이션으로 넘어간다. 멈추지 않으려면 요청에 「자동으로」를 넣는다.

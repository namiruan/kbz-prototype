# .claude/agents

Claude Code 가 이 레포를 열면 쓸 수 있는 서브에이전트. 세션에서
「<에이전트 이름> 에이전트로 ~ 만들어줘」라고 부른다.

| 에이전트 | 만드는 것 | 그림·형태를 만드는 도구 | 필요한 연결 |
|---|---|---|---|
| kbz-motion-illustrator | 2D 모션 일러스트 (손·소품 클로즈업, 연기하는 애니메이션) | Recraft 벡터 생성 → GSAP | Recraft MCP 또는 `RECRAFT_API_TOKEN` |
| kbz-visual-director | 사람·캐릭터가 나오는 고품질 일러스트와 반복 영상 | Nano Banana Pro · Veo | `GEMINI_API_KEY` + 이미지·영상 생성 스킬 |
| kbz-3d-artist | 마우스로 돌리는 인터랙티브 3D 오브젝트 | Three.js 직접 모델링, 곡면 제품은 Meshy | (Meshy 쓸 때) `MESHY_API_KEY` + meshy 스킬 |

세 에이전트 모두 계정 스킬 `kbz-brand` 를 먼저 읽는다.

## 레퍼런스 두는 곳

- `images/ref/style/` — 스타일 참고 이미지
- `images/ref/motion/` — 움직임 참고 영상 (스톡이면 움직임 분석에만 쓴다)
- `images/ref/<오브젝트명>/` — 3D 로 만들 물건의 실물 사진

## 키·네트워크

API 키는 클라우드 환경 설정의 환경 변수에만 넣는다. 레포 파일에 적지 않는다.
클라우드 세션에서 쓰려면 환경 설정의 Allowed domains 에 해당 API 주소를 더한다.
Recraft MCP 는 브라우저 로그인이 필요해 로컬 세션에서 연결한다.

# preinstall-zero-fine — 생성 검토

Figma: <https://www.figma.com/design/77ErLLunAuMFZWUevmzsKk> → 페이지 `preinstall-zero-fine`

## v2 (현재) — 레퍼런스 영상 스타일, 브랜드 컬러
### 생성 (6회 / 한도 6회, Figma AI 크레딧 사용)
| # | 무엇 | 노드 |
|---|---|---|
| 1 | 배경 후보 A — Ice 벽 + Cobalt 격자 책상 + 빈 브래킷 | `8:2` |
| 2 | 배경 후보 B — 벽에 밝은 판 + 격자 책상 + 빈 브래킷 | `8:22` |
| 3 | 가리키는 손 (검지) | `8:42` |
| 4 | 잡는 손 (엄지·검지로 집음) | `8:65` |
| 5 | 벽걸이 단말기 | `8:90` |
| 6 | 탁상 달력 + 고지서 (한 번에 생성해 나눔) | `8:110` |

![후보](img/preinstall-zero-fine-candidates.png)

### 배경 선택: **A**
| 기준 | A | B |
|---|---|---|
| 사물을 한눈에 알아보나 | 벽·책상·브래킷이 바로 읽힘 | 벽의 밝은 판이 무엇인지 애매함 |
| 그린 그림처럼 보이나 | 격자 원근이 깊이를 줌 | 같음 |
| 브랜드 색·무드 | Ice/Cobalt 두 면이 레퍼런스의 대비를 그대로 살림 | 판 때문에 면이 셋이 되어 흐려짐 |
| 부품을 올리기 좋은가 | 고지서를 오른쪽 위 어디에 꽂아도 됨 | 판과 고지서가 겹쳐 종이 위 종이가 됨 |

### 정리
- `scene/final` 배경 A. 브래킷 레이어 `bracket`
- 부품 프레임 1200×1200, 장면과 같은 좌표: `part/cal` · `part/reader` · `part/notice` · `part/hand-hold` · `part/hand-point`
- 각 프레임에 숨긴 `pivot` 점. 좌표는 기획서 부품 표
- 레이어 이름: `cal-page` · `reader-screen` · `reader-button` · `notice-sheet`
- `scene/preview…` 두 장은 합성 확인용. 내보내지 않는다

| 잡는 손 자세 | 가리키는 손 자세 |
|---|---|
| ![](img/preinstall-zero-fine-preview-hold.png) | ![](img/preinstall-zero-fine-preview-point.png) |

### 손보시면 좋은 곳
1. 가리키는 손 검지가 꽤 길고 가늘다. 버튼을 누르는 힘이 약해 보이면 검지를 조금 짧고 굵게
2. 잡는 손의 집은 자리가 단말기 오른쪽 모서리 가운데다. 더 위를 집게 하려면 `part/hand-hold` 안에서 손을 위로 옮기되 단말기와 닿는 자리를 맞춰 주시면 된다
3. 달력은 책상 왼쪽 앞에 크게 두었다. 너무 눈에 띄면 0.8배 정도로
4. 고지서 금액 「300만 원 → 0원」과 달력 「D-2 / D-1 · 착공 전날」은 SVG text 로 넣는다. 그림에 글자를 넣지 않는다

## v1 (폐기) — 펼친 손 + 피부색 + 골함석 벽
사용자가 스타일을 바꾸기로 해서 폐기. Figma 페이지 `preinstall-zero-fine (v1 평면 — 폐기)`, 이미지 `img/preinstall-zero-fine-v1-*.png`. 생성 6회 사용.

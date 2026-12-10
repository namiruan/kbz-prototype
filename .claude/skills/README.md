# .claude/skills

Claude Code(로컬·클라우드 세션 모두)가 이 레포를 열면 자동으로 읽는 스킬.
브랜드 홈페이지 디자인 작업에 쓰는 것만 모았다. 지금은 정적 HTML 프로토타입이지만
실제 사이트를 React·Next.js 로 옮길 때 쓸 스킬도 함께 둔다.

| 분류 | 스킬 | 출처 | 라이선스 |
|---|---|---|---|
| 디자인 | ui-ux-pro-max | nextlevelbuilder/ui-ux-pro-max-skill | MIT |
| 디자인 | design · brand · design-system · banner-design | 〃 | MIT |
| 디자인 | ui-styling | 〃 | Apache-2.0 (폰트 OFL) |
| 기획 | product-marketing · cro · marketing-psychology · customer-research · offers | coreyhaines31/marketingskills | MIT |
| 검토 | web-design-guidelines | vercel-labs/agent-skills | MIT |
| 영상 | hyperframes · hyperframes-cli · hyperframes-registry · remotion-to-hyperframes · slideshow | heygen-com/hyperframes | Apache-2.0 |
| React | vercel-react-best-practices · vercel-composition-patterns · vercel-react-view-transitions | vercel-labs/agent-skills | MIT |
| 모션 | gsap-framer-scroll-animation | github/awesome-copilot | MIT |
| 3D | threejs-fundamentals · animation · geometry · materials · lighting · textures · shaders · interaction · loaders · postprocessing · performance · asset-pipeline · react-three-fiber | cloudai-x/threejs-skills | MIT |
| 카피 | korean-humanizer | NomaDamas/k-skill | MIT |

각 폴더에 원본 LICENSE 를 함께 넣었다.

원본에서 복사한 사본이라 자동으로 갱신되지 않는다. 새 버전을 받으려면
원본에서 다시 복사해 덮어쓴다.

- korean-humanizer 는 쓸 때 `npx @nomadamas/k-skill` 로 최신 지침을 받아온다(네트워크 필요).
- HyperFrames 의 media-use · style-sampling · figma · reverse-any-video 는 보안 검사(Snyk) HIGH/CRITICAL 이라 넣지 않았다.
- 영상 렌더(MP4)에는 Node.js 22.19+ 와 FFmpeg 가 필요하다. 클라우드 환경에 없으면 환경 설정 스크립트로 설치한다.
- Spline 플러그인(splinetool/spline-skills)은 Spline 계정 연결이 필요해 여기 넣지 않았다. 로컬에서 claude-setup 으로 설치해 쓴다.
- ui-ux-pro-max · design 계열 스크립트는 Python 3 가 필요하다.

## 레포에 두지 않는 스킬

아래는 claude.ai 계정 플러그인으로 모든 클라우드 세션에 이미 들어오므로 여기 두지 않는다(두 곳에 두면 목록에 두 번 뜬다).

- frontend-design
- copywriting-kit: landing-page-copy · copy-edit · copy-diagnose · copy-proof-check · brand-voice
- kbz-brand · flow-image-prompts · flow-video-prompts (계정 스킬)

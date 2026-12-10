/* 퇴직공제 전자카드 단말기 — 히어로 3D 오브젝트
   ─────────────────────────────────────────────────────────
   휴대형 전자카드 단말기 하나를 three.js 로 직접 빚는다. 그 위로 전자카드
   한 장이 떠 있고, 옆에 파란 원 안 흰 체크 배지가 하나 있다.

   질감은 김반장 3D 일러스트를 따른다(DESIGN.md 4 ① — 04 소개서의
   돈주머니·체크, 13 이벤트 배너의 흰 제품컷):
   - 몸체·배지: 광택 코발트 클레이(MeshPhysical, clearcoat 1)
   - 앞판·체크: 흰 플라스틱 #F4F7FB
   - 카드: 연한 하늘색 반투명 유리(transmission)
   - 태그 테두리·옆 버튼·칩: 크롬
   모서리는 모두 둥글다 — 날 선 상자는 하나도 쓰지 않는다.

   빛은 RoomEnvironment 스튜디오 반사 하나와 부드러운 그림자 하나뿐이고,
   배경은 투명하다 — 페이지의 하늘색 그라데이션 위에 얹힌다.

   천천히 둥실 떠오르며 좌우 ±15° 안에서 돈다. 마우스를 따라 살짝
   기운다. 화면 밖·숨은 탭에서는 그리지 않고, 움직임을 줄인 기기에서는
   멈춘 한 장면만 그린다. WebGL 이 없거나 three.js 를 못 불러오면 그 자리의
   정지 이미지(.hx-still)가 그대로 남는다. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const hero = document.querySelector('.hero');
const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

function webgl() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch (e) { return false; }
}
if (hero && webgl()) {
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(start);
}

function start() {
  const FONT = '"Pretendard Variable","Pretendard",-apple-system,sans-serif';
  const DEG = Math.PI / 180;

  /* ── 무대 ─────────────────────────────────────────── */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .78;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const cv = renderer.domElement;
  cv.className = 'hx-3d';
  cv.setAttribute('aria-hidden', 'true');
  hero.insertBefore(cv, hero.firstChild);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  room.dispose(); pmrem.dispose();
  scene.environmentIntensity = 1.15;

  const camera = new THREE.PerspectiveCamera(27, 1, .1, 100);

  /* 그림자를 드리우는 빛은 이것 하나 */
  const key = new THREE.DirectionalLight('#ffffff', 2.2);
  key.position.set(-.6, 10, 1.6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 14;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = .02;
  key.shadow.intensity = .55;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 });
  scene.add(key);

  /* ── 재질 ─────────────────────────────────────────── */
  const M = {
    blue: new THREE.MeshPhysicalMaterial({ color: '#0B47BA', roughness: .25, metalness: 0, clearcoat: 1, clearcoatRoughness: .1 }),
    blueDeep: new THREE.MeshPhysicalMaterial({ color: '#0B3FA8', roughness: .25, metalness: 0, clearcoat: 1, clearcoatRoughness: .1 }),
    white: new THREE.MeshPhysicalMaterial({ color: '#F4F7FB', roughness: .35, metalness: 0, clearcoat: .4, clearcoatRoughness: .2 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#CFE7FB', roughness: .15, metalness: 0, transmission: 1, thickness: .5, ior: 1.45, clearcoat: 1, clearcoatRoughness: .05, attenuationColor: new THREE.Color('#8CC2EE'), attenuationDistance: .45, specularIntensity: 1 }),
    chrome: new THREE.MeshPhysicalMaterial({ color: '#E8EDF3', roughness: .2, metalness: 1 })
  };

  /* ── 모양 도구 ─────────────────────────────────────── */
  function rr(w, h, r) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  /* 납작한 판을 둥근 모서리로 — 앞면이 +z 를 보고, 뒷면이 z=0 에 놓인다 */
  function slab(shape, depth, bevel, seg) {
    const g = new THREE.ExtrudeGeometry(shape, {
      depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: seg || 10, curveSegments: 32
    });
    g.translate(0, 0, bevel);
    return g;
  }
  const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };

  /* ── 단말기 ───────────────────────────────────────── */
  const dev = new THREE.Group();
  const BW = 1.5, BH = 3.0, BD = .3, BB = .16;           /* 몸체 폭·높이·두께·둥글기 */
  const body = mesh(slab(rr(BW, BH, .5), BD, BB, 14), M.blue);
  body.position.z = -(BD + BB * 2) / 2;
  dev.add(body);
  const FZ = (BD + BB * 2) / 2;                           /* 몸체 앞면의 z */

  /* 앞판 — 흰 플라스틱 */
  const face = mesh(slab(rr(1.3, 2.72, .36), .02, .04, 8), M.white);
  face.position.z = FZ - .035; dev.add(face);
  const PZ = FZ - .035 + .1;                              /* 앞판 겉면의 z */

  /* 화면 — 짙은 파랑 유리판 위에 화면 그림 */
  const uiTex = screenTexture();
  const screenM = new THREE.MeshPhysicalMaterial({
    color: '#0A2A78', roughness: .12, clearcoat: 1, clearcoatRoughness: .04,
    emissive: '#ffffff', emissiveMap: uiTex, emissiveIntensity: 1
  });
  const scr = mesh(slab(rr(1.06, 1.42, .12), .005, .018, 6), screenM);
  scr.position.set(0, .5, PZ - .03); dev.add(scr);
  fitUV(scr.geometry, 1.06 + .036, 1.42 + .036);

  /* 카드 태그 부분 — 크롬 테두리 안에 흰 판, 비접촉 물결 셋 */
  const tag = new THREE.Group(); tag.position.set(0, -.78, PZ); dev.add(tag);
  const ring = mesh(new THREE.TorusGeometry(.36, .035, 20, 64), M.chrome); tag.add(ring);
  const pad = mesh(new THREE.CylinderGeometry(.33, .33, .04, 64), M.white);
  pad.rotation.x = Math.PI / 2; pad.position.z = -.015; tag.add(pad);
  [.09, .16, .23].forEach(r => {
    const a = mesh(new THREE.TorusGeometry(r, .022, 12, 40, 76 * DEG), M.blue);
    a.rotation.z = -38 * DEG; a.position.set(-.1, 0, .02); tag.add(a);
  });
  const dot = mesh(new THREE.SphereGeometry(.035, 20, 14), M.blue); dot.position.set(-.1, 0, .02); tag.add(dot);

  /* 옆 버튼과 위쪽 띠 — 크롬 */
  const side = mesh(new THREE.CapsuleGeometry(.04, .42, 8, 16), M.chrome);
  side.position.set(BW / 2 + BB - .02, .55, 0); dev.add(side);
  const side2 = mesh(new THREE.CapsuleGeometry(.04, .18, 8, 16), M.chrome);
  side2.position.set(BW / 2 + BB - .02, .05, 0); dev.add(side2);
  const lens = mesh(new THREE.CapsuleGeometry(.03, .26, 8, 16), M.chrome);
  lens.rotation.z = Math.PI / 2; lens.position.set(0, 1.3, PZ - .02); dev.add(lens);

  /* ── 전자카드 — 단말기 위로 떠 있다 ───────────────── */
  const card = new THREE.Group();
  card.add(mesh(new RoundedBoxGeometry(1.4, .88, .07, 6, .032), M.glass));
  const chip = mesh(new RoundedBoxGeometry(.24, .19, .03, 4, .012), M.chrome);
  chip.position.set(-.42, .08, .03); card.add(chip);
  const stripe = mesh(new RoundedBoxGeometry(.62, .06, .02, 4, .009), M.blue);
  stripe.position.set(.25, -.24, .03); card.add(stripe);
  const stripe2 = mesh(new RoundedBoxGeometry(.38, .06, .02, 4, .009), M.white);
  stripe2.position.set(.13, -.34, .03); card.add(stripe2);
  scene.add(card);

  /* ── 체크 배지 — 파란 원 안 흰 체크 ───────────────── */
  const badge = new THREE.Group();
  /* 원판은 선반으로 깎는다 — 앞면이 살짝 볼록해 빛이 둥글게 흐른다 */
  const prof = [];
  for (let i = 0; i <= 10; i++) { const a = i / 10; prof.push(new THREE.Vector2(.001 + .36 * a, .2 - .07 * a * a)); }
  for (let i = 1; i <= 16; i++) { const a = Math.PI / 2 - i / 16 * Math.PI; prof.push(new THREE.Vector2(.36 + .1 * Math.cos(a), .03 + .1 * Math.sin(a) + (a > 0 ? .0 : 0))); }
  prof.push(new THREE.Vector2(.001, -.07));
  const disc = mesh(new THREE.LatheGeometry(prof, 72), M.blueDeep);
  disc.rotation.x = Math.PI / 2; disc.position.z = -.12; badge.add(disc);
  /* 체크는 굵은 캡슐 둘을 꺾어 이은 것 — 끝과 꺾임이 다 둥글다 */
  const ck = new THREE.Group(); ck.position.set(-.02, -.02, .13); badge.add(ck);
  const CR = .085, P1 = new THREE.Vector3(-.2, .03, 0), P2 = new THREE.Vector3(-.06, -.13, 0), P3 = new THREE.Vector3(.23, .18, 0);
  [[P1, P2], [P2, P3]].forEach(([a, b]) => {
    const len = a.distanceTo(b), m = mesh(new THREE.CapsuleGeometry(CR, len, 10, 24), M.white);
    m.position.copy(a).add(b).multiplyScalar(.5);
    m.rotation.z = Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2;
    ck.add(m);
  });
  scene.add(badge);

  scene.add(dev);
  /* 떠 있는 카드와 배지는 바닥에 그림자를 드리우지 않는다 — 그림자는
     본체 아래 하나만(참고 이미지와 같이) */
  [card, badge].forEach(g => g.traverse(o => { o.castShadow = false; }));

  /* ── 바닥 그림자 — 옅게 번지는 것 둘 ─────────────── */
  const floorY = -2.35;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ color: '#07357A', opacity: .14 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = floorY; floor.receiveShadow = true;
  scene.add(floor);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.2), new THREE.MeshBasicMaterial({ map: blobTexture(), transparent: true, depthWrite: false, toneMapped: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = floorY + .002;
  scene.add(blob);

  /* ── 그림 도구 ────────────────────────────────────── */
  function fitUV(g, w, h) {
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
    uv.needsUpdate = true;
  }
  function screenTexture() {
    const W = 424, H = 568, c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = W * 2; c.height = H * 2; g.scale(2, 2);
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);           /* 검정 = 빛 없음, 바탕 유리가 비친다 */
    const box = (x, y, w, h, r, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    box(26, 30, W - 52, 150, 22, 'rgba(255,255,255,.95)');
    g.fillStyle = '#1A52C4'; g.font = `700 24px ${FONT}`; g.textAlign = 'center';
    g.fillText('전자카드 출퇴근', W / 2, 78);
    g.fillStyle = '#0A2A78'; g.font = `800 62px ${FONT}`;
    g.fillText('08:27', W / 2, 150);
    box(26, 206, (W - 66) / 2, 170, 22, 'rgba(83,151,205,.95)');
    box(26 + (W - 66) / 2 + 14, 206, (W - 66) / 2, 170, 22, 'rgba(255,255,255,.28)');
    g.fillStyle = '#fff'; g.font = `800 40px ${FONT}`;
    g.fillText('출근', 26 + (W - 66) / 4, 306);
    g.globalAlpha = .85; g.fillText('퇴근', 26 + (W - 66) * .75 + 14, 306); g.globalAlpha = 1;
    g.font = `600 26px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.9)';
    g.fillText('카드를 대 주세요', W / 2, 452);
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 5; g.lineCap = 'round';
    [14, 26, 38].forEach(r => { g.beginPath(); g.arc(W / 2 - 18, 512, r, -.75, .75); g.stroke(); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }
  function blobTexture() {
    const s = 256, c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = c.height = s;
    const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gr.addColorStop(0, 'rgba(7,53,122,.32)'); gr.addColorStop(.45, 'rgba(7,53,122,.12)'); gr.addColorStop(1, 'rgba(7,53,122,0)');
    g.fillStyle = gr; g.fillRect(0, 0, s, s);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }

  /* ── 자리와 카메라 ────────────────────────────────── */
  const CARD0 = new THREE.Vector3(1.35, 2.55, 1.15), BADGE0 = new THREE.Vector3(-1.45, 1.25, .7);
  const look = new THREE.Vector3(0, .5, 0), VIEW = new THREE.Vector3(4.2, 3.4, 10.5).normalize();

  let W = 0, H = 0, narrow = false;
  function layout() {
    const r = hero.getBoundingClientRect();
    W = r.width; H = r.height;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    narrow = W < 621;
    /* 넓은 폭은 오른쪽으로, 좁은 폭은 아래로 민다 — 글을 비켜 선다 */
    const dist = narrow ? 27 : clamp(18.5 - W / 260, 12.5, 15.5);
    camera.position.copy(look).addScaledVector(VIEW, dist);
    camera.lookAt(look);
    if (narrow) camera.setViewOffset(W, H, W * .03, -H * .27, W, H);
    else camera.setViewOffset(W, H, -W * .26, 0, W, H);
    camera.updateProjectionMatrix();
  }

  /* ── 마우스 기울기 ─────────────────────────────────── */
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = hero.getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom) { tilt.tx = tilt.ty = 0; return; }
    tilt.ty = clamp((e.clientX - r.left) / r.width - .5, -.5, .5) * .22;
    tilt.tx = clamp((e.clientY - r.top) / r.height - .5, -.5, .5) * .14;
  }, { passive: true });

  /* ── 움직임 ───────────────────────────────────────── */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BASE_Y = -12 * DEG, LIM = 15 * DEG;
  function pose(t) {
    const s = t / 1000;
    tilt.x += (tilt.tx - tilt.x) * .06; tilt.y += (tilt.ty - tilt.y) * .06;
    const fy = reduce ? 0 : Math.sin(s * .9) * .12;
    dev.position.y = fy;
    /* 정면에서 좌우 ±15° 안 */
    dev.rotation.y = BASE_Y + clamp((reduce ? 0 : Math.sin(s * .45) * 10 * DEG) + tilt.y, -LIM, LIM);
    dev.rotation.x = -4 * DEG + tilt.x;
    dev.rotation.z = 3 * DEG;
    card.position.copy(CARD0); card.position.y += reduce ? 0 : Math.sin(s * 1.1 + 1) * .16;
    card.rotation.set(-28 * DEG + tilt.x, -8 * DEG + (reduce ? 0 : Math.sin(s * .6 + .5) * 8 * DEG) + tilt.y, 14 * DEG);
    badge.position.copy(BADGE0); badge.position.y += reduce ? 0 : Math.sin(s * 1.0 + 2.2) * .12;
    badge.rotation.set(-6 * DEG + tilt.x, 22 * DEG + (reduce ? 0 : Math.sin(s * .7 + 1.4) * 9 * DEG) + tilt.y, -6 * DEG);
    /* 떠오를수록 그림자는 옅고 넓게 */
    blob.scale.set(1 + fy * .5, 1 + fy * .5, 1); blob.material.opacity = clamp(1 - fy * 1.2, .6, 1);
  }
  function render(t) { pose(t); renderer.render(scene, camera); }

  let running = false, visible = true;
  function frame(t) { if (!running) return; render(t); requestAnimationFrame(frame); }
  function play() { if (running || reduce || !visible || document.hidden) return; running = true; requestAnimationFrame(frame); }
  function stop() { running = false; }

  layout();
  render(0);
  hero.classList.add('is-3d');
  if (!reduce) play();

  /* 정지 이미지를 만들 때 쓰는 손잡이 — 한 장면을 그려 PNG 로 돌려준다 */
  window.__hxSnap = () => { render(0); return cv.toDataURL('image/png'); };

  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { layout(); render(performance.now()); }, 120); });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; visible ? play() : stop(); }).observe(hero);
  document.addEventListener('visibilitychange', () => { document.hidden ? stop() : play(); });
}

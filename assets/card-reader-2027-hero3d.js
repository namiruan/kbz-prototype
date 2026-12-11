/* 퇴직공제 전자카드 단말기 — 히어로 3D 애니메이션
   ─────────────────────────────────────────────────────────
   한 현장 출입구에서 벌어지는 일을 네 장면으로 보여 준다. 한 바퀴는
   11.6초이고, 끝나면 처음부터 다시 돈다.

     ① 단말기 없이 착공     0.0–2.4  작업자 셋이 빈 기둥 옆으로 출입구를 지난다
     ② 적발될 때마다 과태료 2.4–5.0  남색 과태료 판이 떨어지고 100→200→300만 원
     ③ 착공 전날 단말기 설치 5.0–7.6  판이 사라지고 단말기가 기둥에 내려앉는다
     ④ 과태료 0원          7.6–11.6 작업자가 카드를 대고 들어간다, 체크 배지가 뜬다

   장면 번호는 .hx-steps 의 네 칸과 맞물린다 — 지금 장면의 칸에 .on 이 붙는다.

   질감은 김반장 3D 일러스트를 따른다(kbz-brand 3d.md): 광택 코발트 클레이,
   푸른 흰 플라스틱, 하늘색 유리, 크롬 포인트. 모서리는 모두 둥글다.
   과태료 판만 남색이다 — 빨강을 쓰지 않는다.

   시간 s 하나로 모든 자리가 정해진다(at(s)) — 같은 s 면 언제나 같은 그림이다.
   화면 밖·숨은 탭에서는 그리지 않고, 움직임을 줄인 기기에서는 ④의 한
   장면만 멈춰 그린다. WebGL 이 없거나 three.js 를 못 불러오면 그 자리의
   정지 이미지(.hx-still)가 남는다. */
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
  const LOOP = 11.6;
  const SCENES = [0, 2.4, 5.0, 7.6];                     /* 각 장면이 시작하는 초 */

  /* ── 무대 ─────────────────────────────────────────── */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .8;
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
  scene.environmentIntensity = 1.1;

  const camera = new THREE.PerspectiveCamera(27, 1, .1, 100);

  /* 그림자를 드리우는 빛은 왼쪽 위 하나 */
  const key = new THREE.DirectionalLight('#ffffff', 2.1);
  key.position.set(-3, 9, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 10;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = .02;
  key.shadow.intensity = .5;
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 24 });
  scene.add(key);

  /* ── 재질 ─────────────────────────────────────────── */
  const phys = o => new THREE.MeshPhysicalMaterial(Object.assign({ metalness: 0 }, o));
  const M = {
    blue: phys({ color: '#1F5FD1', roughness: .25, clearcoat: 1, clearcoatRoughness: .1 }),
    blueDeep: phys({ color: '#0B3FA8', roughness: .28, clearcoat: 1, clearcoatRoughness: .12 }),
    navy: phys({ color: '#07357A', roughness: .3, clearcoat: 1, clearcoatRoughness: .12 }),
    white: phys({ color: '#F4F7FB', roughness: .35, clearcoat: .5, clearcoatRoughness: .2 }),
    ice: phys({ color: '#CFE2F4', roughness: .45, clearcoat: .3, clearcoatRoughness: .3 }),
    ground: phys({ color: '#DDEAF6', roughness: .5, clearcoat: .2, clearcoatRoughness: .4 }),
    glass: phys({ color: '#CFE6FF', roughness: .15, transmission: 1, thickness: .5, ior: 1.4, clearcoat: 1, clearcoatRoughness: .05, attenuationColor: new THREE.Color('#7FB2F0'), attenuationDistance: 1.5 }),
    chrome: phys({ color: '#E2E7EE', roughness: .2, metalness: 1 })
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
  function slab(shape, depth, bevel, seg) {
    const g = new THREE.ExtrudeGeometry(shape, {
      depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: seg || 10, curveSegments: 32
    });
    g.translate(0, 0, bevel);
    return g;
  }
  const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
  const box = (w, h, d, r, m) => mesh(new RoundedBoxGeometry(w, h, d, 5, r), m);
  function fitUV(g, w, h) {
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
    uv.needsUpdate = true;
  }
  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = w * 2; c.height = h * 2; g.scale(2, 2);
    draw(g, w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }
  const pill = (g, x, y, w, h, r, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };

  /* ── 땅 — 둥근 흰 판 하나가 현장이다 ─────────────────── */
  const stage = new THREE.Group(); scene.add(stage);
  const base = box(6.8, .4, 3.5, .2, M.ground); base.position.set(-.1, -.2, .45); stage.add(base);
  const path = box(6.4, .03, 1.0, .015, M.ice); path.position.set(-.1, .01, .45); stage.add(path);

  /* 출입구 — 흰 기둥 둘, 파란 보 하나 */
  const GX = .7;
  const gate = new THREE.Group(); gate.position.x = GX; stage.add(gate);
  [-.45, 1.4].forEach(z => { const p = box(.3, 1.75, .3, .12, M.white); p.position.set(0, .875, z); gate.add(p); });
  const beam = box(.42, .38, 2.25, .15, M.blue); beam.position.set(0, 1.84, .475); gate.add(beam);

  /* 뒤에 올라가는 건물 — 유리 두 층에 흰 판 */
  const bld = new THREE.Group(); bld.position.set(2.45, 0, -1.1); stage.add(bld);
  [0, 1].forEach(i => {
    const fl = box(1.9, .7, 1.4, .12, M.glass); fl.position.y = .4 + i * .82; bld.add(fl);
    const sl = box(2.05, .12, 1.55, .06, M.white); sl.position.y = .82 + i * .82; bld.add(sl);
  });
  const sl0 = box(2.05, .12, 1.55, .06, M.white); sl0.position.y = .02; bld.add(sl0);

  /* 단말기 기둥 — 처음엔 비어 있다 */
  const POST = new THREE.Vector3(.3, 0, 1.12);
  const post = box(.14, .78, .14, .06, M.white); post.position.set(POST.x, .39, POST.z); stage.add(post);
  const cap = box(.3, .06, .2, .025, M.chrome); cap.position.set(POST.x, .8, POST.z); stage.add(cap);

  /* ── 단말기 (앞 버전의 휴대형 단말기를 줄여 쓴다) ─────── */
  const dev = new THREE.Group();
  const BW = 1.5, BH = 3.0, BD = .3, BB = .16;
  const body = mesh(slab(rr(BW, BH, .5), BD, BB, 12), M.blue);
  body.position.z = -(BD + BB * 2) / 2; dev.add(body);
  const FZ = (BD + BB * 2) / 2;
  const face = mesh(slab(rr(1.3, 2.72, .36), .02, .04, 6), M.white);
  face.position.z = FZ - .035; dev.add(face);
  const PZ = FZ - .035 + .1;
  const scrIdle = canvasTex(424, 568, (g, W, H) => screen(g, W, H, false));
  const scrDone = canvasTex(424, 568, (g, W, H) => screen(g, W, H, true));
  const screenM = phys({ color: '#0A2A78', roughness: .12, clearcoat: 1, clearcoatRoughness: .04, emissive: '#ffffff', emissiveMap: scrIdle, emissiveIntensity: 1 });
  const scr = mesh(slab(rr(1.06, 1.42, .12), .005, .018, 4), screenM);
  scr.position.set(0, .5, PZ - .03); dev.add(scr);
  fitUV(scr.geometry, 1.06 + .036, 1.42 + .036);
  const tag = new THREE.Group(); tag.position.set(0, -.78, PZ); dev.add(tag);
  tag.add(mesh(new THREE.TorusGeometry(.36, .035, 16, 56), M.chrome));
  const pad = mesh(new THREE.CylinderGeometry(.33, .33, .04, 56), M.white);
  pad.rotation.x = Math.PI / 2; pad.position.z = -.015; tag.add(pad);
  [.09, .16, .23].forEach(r => {
    const a = mesh(new THREE.TorusGeometry(r, .022, 10, 32, 76 * DEG), M.blue);
    a.rotation.z = -38 * DEG; a.position.set(-.1, 0, .02); tag.add(a);
  });
  /* 카드를 대면 태그 둘레로 퍼지는 물결 */
  const rippleM = new THREE.MeshBasicMaterial({ color: '#5397CD', transparent: true, opacity: 0, depthWrite: false });
  const ripple = new THREE.Mesh(new THREE.TorusGeometry(.42, .03, 10, 56), rippleM);
  ripple.position.z = .03; tag.add(ripple);
  const DS = .36;                                          /* 단말기 크기 */
  dev.scale.setScalar(DS);
  dev.rotation.y = -40 * DEG;
  stage.add(dev);
  const DEV_Y = .83 + BH * DS / 2;

  function screen(g, W, H, done) {
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    g.textAlign = 'center';
    if (!done) {
      pill(g, 26, 30, W - 52, 150, 22, 'rgba(255,255,255,.95)');
      g.fillStyle = '#1A52C4'; g.font = `700 24px ${FONT}`; g.fillText('전자카드 출퇴근', W / 2, 78);
      g.fillStyle = '#0A2A78'; g.font = `800 62px ${FONT}`; g.fillText('07:52', W / 2, 150);
      g.font = `600 30px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.92)'; g.fillText('카드를 대 주세요', W / 2, 300);
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 6; g.lineCap = 'round';
      [18, 34, 50].forEach(r => { g.beginPath(); g.arc(W / 2 - 24, 420, r, -.75, .75); g.stroke(); });
    } else {
      g.fillStyle = 'rgba(255,255,255,.96)'; g.beginPath(); g.arc(W / 2, 200, 96, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#1A52C4'; g.lineWidth = 22; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(W / 2 - 44, 202); g.lineTo(W / 2 - 10, 236); g.lineTo(W / 2 + 46, 168); g.stroke();
      g.fillStyle = '#fff'; g.font = `800 52px ${FONT}`; g.fillText('출근 완료', W / 2, 380);
      g.font = `600 26px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText('퇴직공제 자동 신고', W / 2, 432);
    }
  }

  /* ── 작업자 셋 — 파란 조끼 캡슐, 흰 안전모 ─────────── */
  function worker() {
    const w = new THREE.Group(), inner = new THREE.Group(); w.add(inner);
    const bodyW = mesh(new THREE.CapsuleGeometry(.15, .26, 8, 20), M.blue); bodyW.position.y = .3; inner.add(bodyW);
    const head = mesh(new THREE.SphereGeometry(.12, 24, 16), M.ice); head.position.y = .64; inner.add(head);
    const hp = [];
    for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI / 2; hp.push(new THREE.Vector2(Math.sin(a) * .14 + .001, Math.cos(a) * .12)); }
    hp.push(new THREE.Vector2(.158, .0), new THREE.Vector2(.155, -.025), new THREE.Vector2(.001, -.025));
    const hat = mesh(new THREE.LatheGeometry(hp, 40), M.white); hat.position.y = .68; inner.add(hat);
    /* 손에 든 전자카드 */
    const cardW = box(.2, .13, .02, .008, M.glass); cardW.position.set(.16, .34, .1); cardW.rotation.y = -.4; inner.add(cardW);
    w.userData = { inner, cardW };
    return w;
  }
  const crew = [worker(), worker(), worker()];
  crew.forEach(w => stage.add(w));

  /* ── 과태료 판 — 남색 클레이에 흰 글씨 ───────────────── */
  const fine = new THREE.Group(); stage.add(fine);
  const fineIn = new THREE.Group(); fine.add(fineIn);
  const plate = mesh(slab(rr(1.5, 1.0, .22), .1, .07, 8), M.navy); plate.position.z = -.12; fineIn.add(plate);
  const fineTex = [100, 200, 300].map((n, i) => canvasTex(600, 400, (g, W) => {
    g.textAlign = 'center';
    g.fillStyle = 'rgba(255,255,255,.75)'; g.font = `700 50px ${FONT}`; g.fillText(`과태료 ${i + 1}차`, W / 2, 112);
    g.fillStyle = '#fff'; g.font = `900 132px ${FONT}`; g.fillText(`${n}`, W / 2 - 70, 262);
    g.font = `700 66px ${FONT}`; g.fillText('만 원', W / 2 + 150, 262);
    pill(g, 120, 300, 360, 10, 5, 'rgba(255,255,255,.22)');
    pill(g, 120, 300, 120 * (i + 1), 10, 5, 'rgba(146,193,225,1)');
  }));
  const fineLabel = new THREE.Mesh(new THREE.PlaneGeometry(1.42, .95), new THREE.MeshBasicMaterial({ map: fineTex[0], transparent: true, toneMapped: false, depthWrite: false }));
  fineLabel.position.z = .135; fineIn.add(fineLabel);
  /* 판 받침 — 짧은 크롬 다리 둘 */
  [-.4, .4].forEach(x => { const l = mesh(new THREE.CapsuleGeometry(.035, .3, 6, 12), M.chrome); l.position.set(x, -.65, -.06); fineIn.add(l); });
  const FINE = new THREE.Vector3(-.9, .82, 1.75);
  fine.position.copy(FINE);
  fine.rotation.y = -38 * DEG;                            /* 판이 카메라를 본다 */

  /* ── 체크 배지와 「과태료 0원」 ───────────────────────── */
  const badge = new THREE.Group(); stage.add(badge);
  const badgeIn = new THREE.Group(); badge.add(badgeIn);
  const prof = [];
  for (let i = 0; i <= 10; i++) { const a = i / 10; prof.push(new THREE.Vector2(.001 + .36 * a, .2 - .07 * a * a)); }
  for (let i = 1; i <= 16; i++) { const a = Math.PI / 2 - i / 16 * Math.PI; prof.push(new THREE.Vector2(.36 + .1 * Math.cos(a), .03 + .1 * Math.sin(a))); }
  prof.push(new THREE.Vector2(.001, -.07));
  const disc = mesh(new THREE.LatheGeometry(prof, 64), M.blueDeep);
  disc.rotation.x = Math.PI / 2; disc.position.z = -.12; badgeIn.add(disc);
  const ck = new THREE.Group(); ck.position.set(-.02, -.02, .13); badgeIn.add(ck);
  const CR = .085, P1 = new THREE.Vector3(-.2, .03, 0), P2 = new THREE.Vector3(-.06, -.13, 0), P3 = new THREE.Vector3(.23, .18, 0);
  [[P1, P2], [P2, P3]].forEach(([a, b]) => {
    const len = a.distanceTo(b), m = mesh(new THREE.CapsuleGeometry(CR, len, 8, 20), M.white);
    m.position.copy(a).add(b).multiplyScalar(.5);
    m.rotation.z = Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2;
    ck.add(m);
  });
  const zeroTex = canvasTex(520, 150, (g, W, H) => {
    pill(g, 6, 10, W - 12, H - 20, (H - 20) / 2, '#ffffff');
    g.textAlign = 'center'; g.fillStyle = '#0B3FA8'; g.font = `600 52px ${FONT}`;
    g.fillText('과태료', W / 2 - 92, 96);
    g.font = `900 70px ${FONT}`; g.fillText('0원', W / 2 + 110, 100);
  });
  const zero = new THREE.Sprite(new THREE.SpriteMaterial({ map: zeroTex, transparent: true, toneMapped: false, depthWrite: false }));
  zero.scale.set(1.3, .375, 1); zero.position.set(0, -.62, 0); badge.add(zero);
  const BADGE = new THREE.Vector3(GX, 2.75, .5);
  badge.position.copy(BADGE);
  badge.traverse(o => { o.castShadow = false; });

  /* 바닥 아래로 옅게 번지는 그림자 */
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(11, 7), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (g, s) => {
    const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gr.addColorStop(0, 'rgba(7,53,122,.22)'); gr.addColorStop(.55, 'rgba(7,53,122,.08)'); gr.addColorStop(1, 'rgba(7,53,122,0)');
    g.fillStyle = gr; g.fillRect(0, 0, s, s);
  }), transparent: true, depthWrite: false, toneMapped: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = -.42; stage.add(blob);

  /* ── 시간표 ───────────────────────────────────────── */
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lin = (s, a, b) => clamp((s - a) / (b - a), 0, 1);
  const easeOut = x => 1 - Math.pow(1 - x, 3);
  const easeInOut = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const back = x => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  /* 떨어져 한 번 통 튀고 앉는다 */
  const drop = x => { if (x <= 0) return 0; if (x < .6) { const u = x / .6; return u * u; } const u = (x - .6) / .4; return 1 - Math.sin(u * Math.PI) * .12; };

  const PATH_Z = .45, X0 = -3.2, X1 = 3.0, STOP = -.05, V = 1.9;
  /* ①: 셋이 이어서 걸어 지나간다 */
  const walkA = (i, s) => X0 + V * (s - .2 - i * .5);
  /* ④: 셋이 다시 와서 기둥 앞에 서서 카드를 대고 지나간다 */
  const ENTER = [6.3, 7.05, 7.8], TAP = .45;
  const tapAt = i => ENTER[i] + (STOP - X0) / V;          /* i 번째가 카드를 대는 때 */
  function walkD(i, s) {
    const e = ENTER[i], arrive = tapAt(i);
    if (s < arrive) return { x: X0 + V * (s - e), tap: 0, walking: true };
    if (s < arrive + TAP) return { x: STOP, tap: (s - arrive) / TAP, walking: false };
    return { x: STOP + V * (s - arrive - TAP), tap: 0, walking: true };
  }

  function placeWorker(w, x, walking, s, i, tap) {
    const sc = Math.min(easeOut(lin(x, X0, X0 + .5)), 1 - lin(x, X1 - .5, X1));
    w.visible = sc > .01;
    w.scale.setScalar(Math.max(sc, .001) * 1.25);
    w.position.set(x, 0, PATH_Z);
    const ph = s * 9 + i * 1.7;
    w.userData.inner.position.y = walking ? Math.abs(Math.sin(ph)) * .05 : 0;
    w.userData.inner.rotation.z = walking ? Math.sin(ph) * .06 : 0;
    /* 걷는 쪽(+x)을 보다가, 카드를 댈 때는 단말기 쪽으로 돈다 */
    const turn = tap > 0 ? Math.sin(Math.min(tap, 1) * Math.PI) : 0;
    w.rotation.y = Math.PI / 2 - turn * 1.0;
    w.userData.cardW.position.set(.16 + turn * .12, .34 + turn * .12, .1 + turn * .06);
  }

  /* 장면 칸(.hx-steps) — 마크업이 없으면 그냥 넘어간다 */
  const steps = Array.from(hero.querySelectorAll('.hx-steps li'));
  let stepNow = -1, fineIdx = -1, scrState = '';

  function at(s) {
    /* 작업자 */
    crew.forEach((w, i) => {
      if (s < 5.2) placeWorker(w, walkA(i, s), true, s, i, 0);
      else if (s < ENTER[i]) placeWorker(w, X0 - 1, false, s, i, 0);
      else { const d = walkD(i, s); placeWorker(w, d.x, d.walking, s, i, d.tap); }
    });

    /* 과태료 판: 2.4 에 떨어지고 100→200→300, 5.0 에 줄어 사라진다 */
    const fIn = drop(lin(s, 2.4, 3.0)), fOut = easeInOut(lin(s, 5.0, 5.4));
    fine.visible = s > 2.4 && s < 5.4;
    fine.position.set(FINE.x, FINE.y + (1 - fIn) * 3.2, FINE.z);
    const bump = Math.max(0, 1 - Math.abs(s - 3.5) / .15) + Math.max(0, 1 - Math.abs(s - 4.25) / .15);
    fineIn.scale.setScalar(Math.max(1 - fOut, .001) * (1 + bump * .06));   /* 숫자가 바뀔 때 살짝 부푼다 */
    const k = s < 3.5 ? 0 : s < 4.25 ? 1 : 2;
    if (k !== fineIdx) { fineIdx = k; fineLabel.material.map = fineTex[k]; fineLabel.material.needsUpdate = true; }

    /* 단말기: 5.3 에 위에서 내려와 기둥에 앉고, 11.0 에 줄어 사라진다 */
    const dIn = drop(lin(s, 5.3, 6.0)), dOut = easeInOut(lin(s, 11.0, 11.4));
    dev.visible = s > 5.3 && s < 11.4;
    dev.position.set(POST.x, DEV_Y + (1 - dIn) * 3, POST.z);
    dev.scale.setScalar(DS * Math.max(1 - dOut, .001));

    /* 카드를 댈 때: 화면이 「출근 완료」, 태그 둘레로 물결 */
    let tapping = false, rp = -1;
    crew.forEach((_, i) => {
      const a = tapAt(i);
      if (s >= a + .12 && s < a + TAP + .5) tapping = true;
      const u = (s - a - .12) / .6; if (u >= 0 && u < 1) rp = u;
    });
    const want = tapping ? 'done' : 'idle';
    if (want !== scrState) { scrState = want; screenM.emissiveMap = tapping ? scrDone : scrIdle; screenM.needsUpdate = true; }
    ripple.visible = rp >= 0;
    if (rp >= 0) { ripple.scale.setScalar(1 + rp * .9); rippleM.opacity = (1 - rp) * .8; }

    /* 체크 배지: 첫 사람이 카드를 대면 떠오르고, 11.0 에 사라진다 */
    const bIn = back(lin(s, tapAt(0) + .15, tapAt(0) + .7)), bOut = easeInOut(lin(s, 11.0, 11.4));
    const bs = Math.max(bIn * (1 - bOut), .001);
    badge.visible = bs > .01;
    badge.scale.setScalar(bs);
    badge.position.set(BADGE.x, BADGE.y + Math.sin(s * 1.6) * .05, BADGE.z);
    badgeIn.rotation.y = -38 * DEG + Math.sin(s * 1.1) * 6 * DEG;

    /* 장면 칸 */
    let n = 0; SCENES.forEach((t0, i) => { if (s >= t0) n = i; });
    if (n !== stepNow) { stepNow = n; steps.forEach((li, i) => li.classList.toggle('on', i === n)); }
  }

  /* ── 자리와 카메라 ────────────────────────────────── */
  const look = new THREE.Vector3(.35, 1.15, .5);
  const VIEW = new THREE.Vector3(-.8, .78, 1).normalize();
  const UP = new THREE.Vector3(0, 1, 0);
  let W = 0, H = 0, narrow = false, dist = 16;
  function layout() {
    const r = hero.getBoundingClientRect();
    W = r.width; H = r.height;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    narrow = W < 621;
    dist = narrow ? 36 : clamp(28 - W / 110, 16, 19);
    if (narrow) camera.setViewOffset(W, H, W * .02, -H * .25, W, H);
    else camera.setViewOffset(W, H, -W * .26, H * .01, W, H);
    camera.updateProjectionMatrix();
  }
  /* 마우스를 따라 무대가 살짝 돈다 (최대 6°) */
  const tilt = { y: 0, ty: 0 };
  window.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = hero.getBoundingClientRect();
    tilt.ty = (e.clientY < r.top || e.clientY > r.bottom) ? 0 : clamp((e.clientX - r.left) / r.width - .5, -.5, .5) * 12 * DEG;
  }, { passive: true });

  function render(s, now) {
    at(s);
    tilt.y += (tilt.ty - tilt.y) * .06;
    const drift = reduce ? 0 : Math.sin(now / 1000 * .25) * 4 * DEG;
    camera.position.copy(look).addScaledVector(VIEW.clone().applyAxisAngle(UP, drift + tilt.y), dist);
    camera.lookAt(look);
    renderer.render(scene, camera);
  }

  let running = false, visible = true, t0 = 0, paused = 0;
  function frame(now) {
    if (!running) return;
    render(((now - t0) / 1000) % LOOP, now);
    requestAnimationFrame(frame);
  }
  function play() {
    if (running || reduce || !visible || document.hidden) return;
    running = true; t0 = performance.now() - paused * 1000; requestAnimationFrame(frame);
  }
  function stop() { if (running) paused = ((performance.now() - t0) / 1000) % LOOP; running = false; }

  const STILL = 9.0;                                      /* 멈춘 그림은 ④ 장면 */
  layout();
  render(reduce ? STILL : 0, 0);
  hero.classList.add('is-3d');
  if (!reduce) play();

  /* 정지 이미지·장면 캡처용 손잡이 — s 초의 장면을 멈춰 그린다 */
  window.__hxAt = s => { stop(); paused = s; render(s, 0); return cv.toDataURL('image/png'); };

  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { layout(); if (!running) render(reduce ? STILL : paused, 0); }, 120); });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; visible ? play() : stop(); }).observe(hero);
  document.addEventListener('visibilitychange', () => { document.hidden ? stop() : play(); });
}

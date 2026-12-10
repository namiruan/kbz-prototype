/* 퇴직공제 전자카드 단말기 — 히어로 배경 · 3D 두 현장
   ─────────────────────────────────────────────────────────
   이야기는 하나다: 단말기 없는 현장엔 과태료가 쌓이고, 단말기 단 현장은
   0원이다. 두 현장을 나란히 세운다(DESIGN.md 5 의 VS 비교 — 회색 대
   파랑).

   - 왼쪽(회색): 출입구에 단말기 자리가 비어 있다. 옆으로 100만·200만·
     300만 원 블록이 차례로 떨어져 쌓인다(입법예고안의 1~3차 금액).
   - 오른쪽(파랑): 출입구에 단말기가 서 있고 작업자들이 찍고 들어간다.

   재질은 김반장 3D 일러스트를 따른다(DESIGN.md 4 ①·②) — 광택 있는
   코발트 클레이, 반투명 유리 건물에 흰 층판, 둥근 모서리, 격자 없는
   하늘색 바닥과 부드러운 스튜디오 빛.

   한 바퀴 9초쯤, 쌓인 블록이 꺼지고 다시 시작한다. 카메라는 두 현장
   둘레를 천천히 흔들릴 뿐이다.

   three.js 를 못 불러오거나 WebGL 이 없으면 아무것도 하지 않는다 —
   히어로는 글만으로 선다. 움직임을 줄인 기기에서는 블록이 다 쌓인 한
   장면을 멈춰 그린다. 화면 밖·숨은 탭에서는 멈춘다. */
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
  const COL = {
    ground: '#DCEDF9', fog: '#DCEDF9', plot: '#F4FAFE',
    gSlab: '#E6E8EC', gCore: '#7E8592', gray: '#5B6170',
    bSlab: '#FFFFFF', glass: '#8FC0EA', clay: '#1D4FD0',
    sky: '#5397CD', royal: '#2064B9', cobalt: '#004299', navy: '#07357A'
  };
  const FONT = '"Pretendard Variable","Pretendard",-apple-system,sans-serif';
  const LOOP = 9000;                       /* 한 바퀴(ms) */
  const DROPS = [                          /* 블록이 떨어지는 때와 금액 */
    { at: 900, won: 100, h: .9 },
    { at: 2500, won: 200, h: 1.5 },
    { at: 4100, won: 300, h: 2.1 }
  ];
  const SINK = 7900;                       /* 쌓인 블록이 꺼지기 시작 */

  /* ── 무대 ─────────────────────────────────────────── */
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  const cv = renderer.domElement;
  cv.className = 'hx-3d';
  cv.setAttribute('aria-hidden', 'true');
  hero.insertBefore(cv, hero.firstChild);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COL.fog);
  scene.fog = new THREE.Fog(COL.fog, 45, 95);
  /* 스튜디오 반사 — 클레이의 광택과 유리의 비침이 여기서 나온다 */
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .6;
  const camera = new THREE.PerspectiveCamera(26, 1, 1, 300);

  scene.add(new THREE.HemisphereLight('#ffffff', '#cfe6f5', .7));
  const sun = new THREE.DirectionalLight('#ffffff', 2.3);
  sun.position.set(-14, 26, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 10; sun.shadow.bias = -0.0006;
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 70 });
  scene.add(sun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({ color: COL.ground, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  const shadowy = m => { m.castShadow = true; m.receiveShadow = true; return m; };
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  /* 광택 클레이 — 겉에 맑은 코팅을 한 겹 더 입힌다 */
  const mat = (color, o) => new THREE.MeshPhysicalMaterial(Object.assign({ color, roughness: .32, clearcoat: 1, clearcoatRoughness: .18 }, o || {}));
  const rbox = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001));

  /* 글 꼬리표 — 캔버스에 그려 늘 카메라를 보는 판으로 띄운다 */
  function tag(text, sub, bg, fg, big) {
    const s = 2, c = document.createElement('canvas'), g = c.getContext('2d');
    const fs = (big ? 34 : 26) * s, ss = 20 * s;
    g.font = `800 ${fs}px ${FONT}`; const tw = g.measureText(text).width;
    g.font = `700 ${ss}px ${FONT}`; const sw = sub ? g.measureText(sub).width + 10 * s : 0;
    const w = Math.ceil(tw + sw + 40 * s), h = (big ? 64 : 52) * s, tail = 10 * s, pad = 10 * s;
    c.width = w + pad * 2; c.height = h + tail + pad * 2;
    g.translate(pad, pad);
    g.shadowColor = 'rgba(7,53,122,.22)'; g.shadowBlur = 12 * s; g.shadowOffsetY = 3 * s;
    g.fillStyle = bg; g.beginPath(); g.roundRect ? g.roundRect(0, 0, w, h, 16 * s) : g.rect(0, 0, w, h); g.fill();
    g.shadowColor = 'transparent';
    g.beginPath(); g.moveTo(w / 2 - tail, h); g.lineTo(w / 2, h + tail); g.lineTo(w / 2 + tail, h); g.fill();
    g.textBaseline = 'middle'; g.fillStyle = fg;
    let x = 20 * s;
    if (sub) { g.globalAlpha = .72; g.font = `700 ${ss}px ${FONT}`; g.fillText(sub, x, h / 2 + 1); g.globalAlpha = 1; x += sw; }
    g.font = `800 ${fs}px ${FONT}`; g.fillText(text, x, h / 2 + 1);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
    sp.renderOrder = 10; sp.center.set(.5, 0);
    sp.userData.aspect = c.width / c.height;
    return sp;
  }
  function sizeTag(sp, h) { sp.scale.set(h * sp.userData.aspect, h, 1); }

  /* ── 현장 한 곳 ────────────────────────────────────── */
  /* 층판 사이를 채우는 몸통이 왼쪽은 무광 회색, 오른쪽은 반투명 유리다 */
  function site(x, slabM, coreM, floors, beamC) {
    const g = new THREE.Group(); g.position.x = x; scene.add(g);
    const plot = shadowy(new THREE.Mesh(rbox(7, .3, 7, .14), mat(COL.plot, { roughness: .6, clearcoat: .3 })));
    plot.position.y = .05; g.add(plot);
    const core = new THREE.Mesh(rbox(3.3, floors * .7, 3.3, .1), coreM);
    core.castShadow = !coreM.transparent; core.receiveShadow = true;
    core.position.set(0, .2 + floors * .35, -1); g.add(core);
    for (let k = 0; k < floors; k++) {
      const f = shadowy(new THREE.Mesh(rbox(3.7, .3, 3.7, .12), slabM));
      f.position.set(0, .2 + .15 + (k + 1) * .7 - .15, -1); g.add(f);
    }
    /* 출입구 — 기둥 둘과 들보 */
    const gm = mat('#FFFFFF');
    const gate = new THREE.Group(); gate.position.set(0, .2, 2.6); g.add(gate);
    [-1.2, 1.2].forEach(px => { const p = shadowy(new THREE.Mesh(rbox(.28, 2, .28, .1), gm)); p.position.set(px, 1, 0); gate.add(p); });
    const beam = shadowy(new THREE.Mesh(rbox(2.8, .34, .34, .14), mat(beamC))); beam.position.y = 2.1; gate.add(beam);
    return { g, gate };
  }

  const L = site(-5, mat(COL.gSlab, { roughness: .7, clearcoat: .2 }), mat(COL.gCore, { roughness: .8, clearcoat: 0 }), 5, '#B7BCC6');
  const R = site(5, mat(COL.bSlab, { roughness: .25 }),
    new THREE.MeshPhysicalMaterial({ color: COL.glass, roughness: .12, metalness: 0, transparent: true, opacity: .72, clearcoat: 1, clearcoatRoughness: .05, depthWrite: false }),
    6, COL.clay);

  /* 왼쪽 — 단말기 자리가 비어 있다(점선 대신 바닥의 빈 틀) */
  const empty = new THREE.Mesh(new THREE.RingGeometry(.34, .44, 4, 1), new THREE.MeshBasicMaterial({ color: COL.gray, transparent: true, opacity: .55 }));
  empty.rotation.x = -Math.PI / 2; empty.rotation.z = Math.PI / 4; empty.position.set(1.75, .22, 2.6); L.g.add(empty);

  /* 오른쪽 — 단말기 */
  const term = new THREE.Group(); term.position.set(1.75, .2, 2.6); R.g.add(term);
  term.add(at(shadowy(new THREE.Mesh(rbox(.56, 1.3, .4, .12), mat(COL.clay))), 0, .65, 0));
  const screenM = new THREE.MeshBasicMaterial({ color: '#BFE3FA' });
  const screen = new THREE.Mesh(rbox(.36, .42, .04, .05), screenM);
  screen.position.set(0, .88, .2); term.add(screen);
  const scrIdle = new THREE.Color('#BFE3FA'), scrHit = new THREE.Color('#FFFFFF');

  /* 작업자 — 오른쪽에서 걸어와 단말기를 찍고 건물로 들어간다 */
  const workers = [];
  const bodyG = new THREE.CapsuleGeometry(.2, .5, 4, 10), headG = new THREE.SphereGeometry(.2, 14, 10);
  const vestM = mat(COL.clay), helmM = mat('#FFFFFF', { roughness: .2 });
  for (let i = 0; i < 4; i++) {
    const w = new THREE.Group();
    w.add(at(shadowy(new THREE.Mesh(bodyG, vestM)), 0, .45, 0));
    w.add(at(shadowy(new THREE.Mesh(headG, helmM)), 0, 1.02, 0));
    w.userData.off = i / 4;
    R.g.add(w); workers.push(w);
  }
  /* 걷는 길: 앞에서 출입구까지 와서 → 단말기 앞에 잠깐 → 안으로 */
  const PATH = [new THREE.Vector3(1.2, .2, 7.5), new THREE.Vector3(.7, .2, 3.4), new THREE.Vector3(0, .2, 2.6), new THREE.Vector3(0, .2, 1)];
  function walk(t) {
    /* 0~.45 다가옴 · .45~.6 찍음 · .6~.9 들어감 · .9~1 사라짐 */
    let p, show = 1;
    if (t < .45) p = PATH[0].clone().lerp(PATH[1], t / .45);
    else if (t < .6) p = PATH[1].clone().lerp(PATH[2], Math.min(1, (t - .45) / .08));
    else if (t < .9) p = PATH[2].clone().lerp(PATH[3], (t - .6) / .3);
    else { p = PATH[3].clone(); show = 0; }
    if (t < .06) show = t / .06;
    if (t > .8 && t < .9) show = 1 - (t - .8) / .1;
    return { p, show, tap: t > .5 && t < .6 };
  }

  /* 꼬리표 */
  const tL = tag('단말기 없음', '', COL.gray, '#FFFFFF');
  const tR = tag('과태료 0원', '✓ 단말기 설치', COL.cobalt, '#FFFFFF', true);
  tL.position.set(0, .2 + 5 * .7 + .7, -1); L.g.add(tL);
  tR.position.set(0, .2 + 6 * .7 + .7, -1); R.g.add(tR);

  /* 과태료 블록 — 왼쪽 현장 앞마당에 쌓인다 */
  const stack = new THREE.Group(); stack.position.set(-2.5, .2, 2.2); L.g.add(stack);
  const blockM = mat(COL.navy, { roughness: .28 });
  let y = 0;
  const blocks = DROPS.map((d, i) => {
    const m = shadowy(new THREE.Mesh(rbox(2.4 - i * .3, d.h * .7 - .05, 2.4 - i * .3, .18), blockM));
    const base = y + d.h * .35; y += d.h * .7;
    const lb = tag(d.won + '만 원', (i + 1) + '차', COL.navy, '#FFFFFF');
    stack.add(m); stack.add(lb);
    return { m, lb, base, d, top: y };
  });
  const rings = [];
  const ringG = new THREE.RingGeometry(1.3, 1.5, 4, 1); ringG.rotateX(-Math.PI / 2); ringG.rotateY(Math.PI / 4);
  function ring(now) {
    const m = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: COL.navy, transparent: true, opacity: .55, depthWrite: false }));
    m.position.set(-7.5, .23, 2.2); scene.add(m); rings.push({ m, t: now });
  }

  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  /* 떨어져 한 번 통 튀었다 선다 */
  const drop = t => { if (t >= 1) return 0; const b = 1 - easeOut(Math.min(1, t / .6)); return t < .6 ? b : Math.sin((t - .6) / .4 * Math.PI) * .08; };

  let lastPhase = 0;
  function pose(t, now) {
    /* 블록 */
    const sink = clamp((t - SINK) / 700, 0, 1);
    blocks.forEach((b, i) => {
      const k = (t - b.d.at) / 700;
      const on = k > 0;
      b.m.visible = on && sink < 1;
      b.lb.visible = on && sink < .6;
      if (!on) return;
      const yy = b.base + drop(k) * 7 - sink * (b.top + 1);
      b.m.position.y = yy;
      b.m.scale.setScalar(1 - sink * .4);
      b.lb.position.set(0, b.top - sink * (b.top + 1) + drop(k) * 7 + .25, 0);
      /* 꼬리표는 맨 위 블록 것 하나만 — 쌓일 때마다 1차→2차→3차로 바뀐다 */
      const topmost = blocks.filter(o => t > o.d.at).length - 1 === i;
      if (!topmost) b.lb.visible = false;
      sizeTag(b.lb, 1.5 * (narrow ? 1.3 : 1));
    });
    /* 블록이 땅에 닿는 순간 물결 하나 */
    DROPS.forEach((d, i) => { if (lastPhase < d.at + 420 && t >= d.at + 420) ring(now); });
    lastPhase = t;
    /* 작업자 */
    let tapping = false;
    workers.forEach(w => {
      const s = walk(((now / 1000) / 6 + w.userData.off) % 1);
      w.position.copy(s.p); w.visible = s.show > 0.02; w.scale.setScalar(.6 + .4 * s.show);
      if (s.tap) tapping = true;
    });
    screenM.color.lerp(tapping ? scrHit : scrIdle, .25);
    /* 오른쪽 꼬리표는 살짝 떠 있다 */
    sizeTag(tL, narrow ? 1.9 : 1.45); sizeTag(tR, narrow ? 2.4 : 1.85);
    tR.position.y = .2 + 6 * .7 + .7 + (reduce ? 0 : Math.sin(now / 700) * .08);
    rings.splice(0, rings.length, ...rings.filter(r => {
      const k = (now - r.t) / 1100;
      if (k >= 1) { scene.remove(r.m); r.m.material.dispose(); return false; }
      r.m.scale.setScalar(1 + k * 1.6); r.m.material.opacity = .55 * (1 - k); return true;
    }));
  }

  /* ── 카메라 ───────────────────────────────────────── */
  let W = 0, H = 0, Rad = 40, narrow = false;
  const target = new THREE.Vector3(0, 1.6, 0);
  function place(now) {
    const az = Math.PI / 2 - .5 + (reduce ? 0 : Math.sin(now / 5200) * .16);
    const pol = 1.08;
    camera.position.set(target.x + Rad * Math.sin(pol) * Math.cos(az), target.y + Rad * Math.cos(pol), target.z + Rad * Math.sin(pol) * Math.sin(az));
    camera.lookAt(target);
  }
  function layout() {
    const r = hero.getBoundingClientRect();
    W = r.width; H = r.height;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    narrow = W < 621;
    /* 넓은 폭은 오른쪽으로, 좁은 폭은 아래로 민다 — 글을 비켜 선다 */
    if (narrow) { Rad = 100; camera.setViewOffset(W, H, -W * .01, -H * .25, W, H); }
    else { Rad = Math.max(44, 60 - W / 90); camera.setViewOffset(W, H, -W * .27, -H * .04, W, H); }
    /* 안개는 카메라 거리를 따라간다 — 멀리 선 폰 카메라에서 모형이 안개에 묻히지 않게 */
    scene.fog.near = Rad * 1.1; scene.fog.far = Rad * 2.2;
    camera.updateProjectionMatrix();
  }

  /* ── 돌리기 ───────────────────────────────────────── */
  let running = false, visible = true, t0 = 0;
  function render(now, t) { pose(t, now); place(now); renderer.render(scene, camera); }
  function frame(now) {
    if (!running) return;
    if (!t0) t0 = now;
    render(now, (now - t0) % LOOP);
    requestAnimationFrame(frame);
  }
  function play() { if (running || reduce || !visible || document.hidden) return; running = true; requestAnimationFrame(frame); }
  function stop() { running = false; }
  function still() { lastPhase = 1e9; render(0, SINK - 100); }

  layout();
  hero.classList.add('is-3d');
  if (reduce) still(); else play();

  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { layout(); if (reduce) still(); }, 120); });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; visible ? play() : stop(); }).observe(hero);
  document.addEventListener('visibilitychange', () => { document.hidden ? stop() : play(); });
}

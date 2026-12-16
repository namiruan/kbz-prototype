/* 순환 섹션 오른쪽 — 김반장 3D(블루 모노톤 광택 클레이)로 그린 단계 오브젝트
 *
 * 히어로와 같은 질감 언어: 코발트 파랑 · 푸른 흰 플라스틱 · 하늘색 반투명 유리, 두툼하게 둥근 덩어리,
 * 왼쪽 위 주 조명 하나와 옅고 넓게 번지는 바닥 그림자. (kbz-brand 3d.md 의 재질 · 조명 시작값)
 *   출역 집계: 흰 받침 위 파란 막대 셋이 차례로 차오른다
 *   신고 대행: 파란 종이비행기가 둥실 날고, 흰 바람 줄이 뒤로 스친다
 *   고지서 검증: 유리 서류에 줄이 차례로 써지고, 파란 체크 배지가 톡 튀어나온다
 * 단계(cyc:step)가 바뀌면 앞 오브젝트가 쏙 들어가고 새 오브젝트가 통통 튀어나온다.
 * 평소엔 천천히 떠오르고(그림자도 따라 옅어진다) 좌우로 조금 흔들리며, 마우스를 따라 살짝 기운다.
 * three.js 를 못 불러오면 그리지 않는다. 움직임 줄이기면 지금 단계 오브젝트를 멈춘 한 장면으로 그린다.
 */
const host = document.getElementById('cycSym');
const cyc = document.getElementById('cycle');
if (host && cyc) init().catch(() => {});

async function init() {
  const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  cam.position.set(2.5, 2.1, 4.7);
  cam.lookAt(0, 0.55, 0);

  /* 환경광 — 흰 방 안에 밝은 판 몇 개(외부 HDR 없이). 광택 코팅이 반사할 거리 */
  {
    const pm = new THREE.PMREMGenerator(renderer), room = new THREE.Scene();
    room.add(new THREE.Mesh(new THREE.BoxGeometry(10, 10, 10), new THREE.MeshBasicMaterial({ color: 0x8fa7c4, side: THREE.BackSide })));
    [[-3, 4, 2, 4, 1, 3, 3.2], [3.5, 2, 3, 1, 3, 3, 1.6], [0, -4.5, 0, 6, .2, 6, .9], [-4, 0, -3, 1, 3, 3, 1.2]].forEach(([x, y, z, w, h, d, k]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k * 1.02) }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
    });
    scene.environment = pm.fromScene(room, 0.04).texture;
    pm.dispose();
  }
  const key = new THREE.DirectionalLight(0xffffff, 1.3);       // 주 조명 — 왼쪽 위
  key.position.set(-2.5, 4, 3);
  scene.add(key);

  /* 재질 */
  const M = {
    blue: new THREE.MeshPhysicalMaterial({ color: '#1F5FD1', roughness: .25, metalness: 0, clearcoat: 1, clearcoatRoughness: .1 }),
    dark: new THREE.MeshPhysicalMaterial({ color: '#0B3FA8', roughness: .3, clearcoat: 1, clearcoatRoughness: .12 }),
    light: new THREE.MeshPhysicalMaterial({ color: '#4F8EEB', roughness: .25, clearcoat: 1, clearcoatRoughness: .1 }),
    white: new THREE.MeshPhysicalMaterial({ color: '#F4F7FB', roughness: .35, clearcoat: .5 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#CFE6FF', transmission: 1, thickness: .5, roughness: .15, ior: 1.4, attenuationColor: '#7FB2F0', attenuationDistance: 1.5 })
  };

  /* 형태 도우미 — 모서리를 두툼하게 굴린 판 · 기둥 */
  function rrect(w, h, r) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  // 가로 w · 세로 h · 두께 d 의 둥근 판(앞면이 +z). 가운데가 원점
  function slab(w, h, d, r) {
    const b = Math.min(d * .4, r * .9);
    const g = new THREE.ExtrudeGeometry(rrect(w - 2 * b, h - 2 * b, Math.max(.01, r - b)), { depth: Math.max(.001, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 8, curveSegments: 12 });
    g.translate(0, 0, -(d - 2 * b) / 2); g.computeVertexNormals();
    return g;
  }
  // 바닥이 y=0 인 둥근 기둥(가로 w · 깊이 d · 높이 h)
  function pillar(w, d, h, r) {
    const g = slab(w, d, h, r); g.rotateX(-Math.PI / 2); g.translate(0, h / 2, 0);
    return g;
  }
  const mesh = (g, m) => new THREE.Mesh(g, m);

  /* 바닥 그림자 — 옅고 넓게 번지는 원 */
  const shTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.55, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, opacity: .35, depthWrite: false, color: 0x000814 }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -.02; shadow.scale.set(2.1, 1.3, 1);
  scene.add(shadow);

  const FACE = Math.atan2(cam.position.x, cam.position.z) * .55;   // 앞면이 카메라 쪽으로 반쯤 돈다
  const stage = new THREE.Group();                                  // 떠오름 · 흔들림 · 기울기
  scene.add(stage);

  // 출역 집계 — 흰 받침 위 파란 막대 셋
  const bars = new THREE.Group(), barM = [];
  bars.add(mesh(pillar(1.7, .78, .16, .1), M.white));
  [[.62, M.dark], [.95, M.blue], [1.3, M.light]].forEach(([h, m], i) => {
    const b = mesh(pillar(.36, .36, h, .1), m);
    b.position.set((i - 1) * .48, .16, 0); bars.add(b); barM.push(b);
  });

  // 신고 대행 — 두툼한 파란 종이비행기와 흰 바람 줄
  const plane = new THREE.Group(), fly = new THREE.Group(), streaks = [];
  {
    const wing = new THREE.Shape();
    wing.moveTo(.78, 0); wing.lineTo(-.6, .58); wing.lineTo(-.42, 0); wing.lineTo(.78, 0);
    const wg = new THREE.ExtrudeGeometry(wing, { depth: .03, bevelEnabled: true, bevelThickness: .025, bevelSize: .025, bevelSegments: 4 });
    wg.computeVertexNormals();
    const L = mesh(wg, M.blue); L.rotation.x = -Math.PI / 2 + .42;           // 왼 날개 — 살짝 위로 접힌 V
    const R = mesh(wg, M.light); R.scale.y = -1; R.rotation.x = -Math.PI / 2 - .42;
    const keel = new THREE.Shape();
    keel.moveTo(.78, 0); keel.lineTo(-.46, 0); keel.lineTo(-.5, -.2); keel.lineTo(.78, 0);
    const kg = new THREE.ExtrudeGeometry(keel, { depth: .02, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 3 });
    kg.translate(0, 0, -.01); kg.computeVertexNormals();
    const body = new THREE.Group(); body.add(L, R, mesh(kg, M.dark));
    fly.add(body); fly.userData.body = body;
    for (let i = 0; i < 3; i++) {
      const sg = new THREE.CapsuleGeometry(.035, .5, 4, 10); sg.rotateZ(Math.PI / 2);
      const s = mesh(sg, M.white); s.userData = { y: [.1, -.06, .18][i], z: [.22, -.18, -.05][i], o: i / 3 };
      fly.add(s); streaks.push(s);
    }
    fly.position.y = .62; fly.scale.setScalar(1.1); plane.add(fly);
  }

  // 고지서 검증 — 유리 서류 · 써지는 줄 · 파란 체크 배지
  const doc = new THREE.Group(), lines = [];
  let badge;
  {
    const pg = new THREE.Group();
    pg.add(mesh(slab(1.0, 1.24, .14, .14), M.glass));
    const row = (w, y, bullet) => {
      const g = new THREE.Group();
      if (bullet) { const b = mesh(slab(.11, .11, .07, .03), M.blue); b.position.x = .055; g.add(b); }
      const lg = new THREE.CapsuleGeometry(.04, Math.max(.01, w - .08), 4, 10); lg.rotateZ(Math.PI / 2); lg.translate(w / 2, 0, 0);
      const l = mesh(lg, M.blue); l.position.x = bullet ? .17 : 0; g.add(l);
      g.position.set(-.36, y, .09); pg.add(g); lines.push(l);
    };
    row(.72, .42, false); row(.48, .18, true); row(.48, -.04, true); row(.48, -.26, true);
    badge = new THREE.Group();
    const bp = [new THREE.Vector2(0, -.06), new THREE.Vector2(.2, -.06), new THREE.Vector2(.245, -.03), new THREE.Vector2(.255, 0), new THREE.Vector2(.245, .03), new THREE.Vector2(.2, .06), new THREE.Vector2(0, .06)];
    const disc = new THREE.LatheGeometry(bp, 48); disc.rotateX(Math.PI / 2);
    badge.add(mesh(disc, M.blue));
    const c1 = new THREE.CapsuleGeometry(.032, .09, 4, 10), c2 = new THREE.CapsuleGeometry(.032, .2, 4, 10);
    const k1 = mesh(c1, M.white), k2 = mesh(c2, M.white);
    k1.position.set(-.055, -.005, .075); k1.rotation.z = Math.PI / 4;
    k2.position.set(.045, .035, .075); k2.rotation.z = -Math.PI / 5.2;
    badge.add(k1, k2);
    badge.position.set(.34, -.5, .14);
    pg.add(badge);
    pg.position.y = .7;
    doc.add(pg);
  }

  const SHAPES = [bars, plane, doc];
  SHAPES.forEach((g) => { g.rotation.y = FACE; g.scale.setScalar(0); g.visible = false; stage.add(g); });

  /* ── 움직임 ─────────────────────────────────────── */
  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  const eout = (x) => 1 - Math.pow(1 - clamp01(x), 3);
  const back = (x) => { x = clamp01(x); const c = 1.9, q = x - 1; return 1 + (c + 1) * q * q * q + c * q * q; };
  const onRow = () => Math.max(0, [...document.querySelectorAll('.cyc-row')].findIndex((r) => r.classList.contains('is-on')));
  let cur = onRow(), prev = -1, shownAt = performance.now(), hideAt = 0;
  let live = false, raf = 0, seen = false;
  const t0 = performance.now();
  let rx = 0, ry = 0, rxT = 0, ryT = 0;

  function show(i) {
    if (i === cur) return;
    prev = cur; hideAt = performance.now(); cur = i; shownAt = hideAt + 220;
  }
  function animShape(i, t) {
    if (i === 0) {
      barM.forEach((m, k) => { m.scale.y = Math.max(.03, back((t - .2 - k * .2) / .7)); });
    } else if (i === 1) {
      const body = fly.userData.body;
      fly.position.set(.16 + Math.sin(t * 1.1) * .1, .62 + Math.sin(t * 2.2) * .06, 0);
      body.rotation.set(.62 + Math.cos(t * 1.1) * .16, 0, Math.sin(t * 2.2) * .07 + .12);   // 윗면이 보이게 화면 쪽으로 기울여 난다
      streaks.forEach((s) => {
        const u = s.userData, ph = (t * .9 + u.o) % 1;
        s.position.set(-.42 - ph * .7, u.y, u.z);
        s.scale.set(Math.max(.01, Math.sin(ph * Math.PI)), 1, 1);
      });
    } else {
      lines.forEach((l, k) => { l.scale.x = Math.max(.01, eout((t - .25 - k * .28) / .45)); });
      const b = back((t - 1.45) / .6);
      badge.scale.setScalar(Math.max(.001, b));
      badge.rotation.y = (1 - eout((t - 1.45) / .6)) * Math.PI * 1.5;
    }
  }

  function render(now) {
    const t = (now - t0) / 1000;
    SHAPES.forEach((g, i) => {
      let s = 0;
      if (i === cur) { s = reduce ? 1 : (now < shownAt ? 0 : back((now - shownAt) / 600)); }
      else if (i === prev) { s = 1 - eout((now - hideAt) / 220); }
      g.visible = s > .002; g.scale.setScalar(Math.max(.001, s));
    });
    animShape(cur, reduce ? 9 : Math.max(0, (now - shownAt) / 1000));
    rx += (rxT - rx) * .08; ry += (ryT - ry) * .08;
    const lift = reduce ? 0 : Math.sin(t * 2 * Math.PI / 5) * .04;
    stage.position.y = lift;
    stage.rotation.set(rx, ry + (reduce ? 0 : Math.sin(t * .35) * .18), 0);
    const k = 1 - lift * 2.5;                           // 떠오르면 그림자가 작고 옅어진다
    shadow.scale.set(2.1 * k, 1.3 * k, 1); shadow.material.opacity = .32 * k;
    renderer.render(scene, cam);
  }
  function frame(now) { render(now); if (live && !reduce) raf = requestAnimationFrame(frame); }

  function size() {
    const w = host.clientWidth || 1;
    renderer.setSize(w, w, false);
    cam.aspect = 1; cam.updateProjectionMatrix();
    if (!live || reduce) render(performance.now());
  }

  cyc.addEventListener('cyc:step', (e) => { show(e.detail); if (reduce) render(performance.now()); });
  if (!reduce) {
    cyc.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = host.getBoundingClientRect();
      ryT = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 300)) * .17;   // 최대 10도
      rxT = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / 260)) * .12;
    });
    cyc.addEventListener('pointerleave', () => { rxT = ryT = 0; });
  }

  new IntersectionObserver((es) => {
    live = es[0].isIntersecting;
    if (live && !seen) { seen = true; shownAt = performance.now(); }   // 처음 보일 때 지금 단계 오브젝트가 튀어나온다
    cancelAnimationFrame(raf);
    if (live && !reduce) raf = requestAnimationFrame(frame);
  }).observe(host);

  size();
  new ResizeObserver(size).observe(host);
  host.classList.add('is-3d');
}

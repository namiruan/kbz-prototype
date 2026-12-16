/* 순환 원 가운데 김반장 심볼 — 3D
 *
 * 심볼(images/card-reader/kbz-symbol.svg, kbz.co.kr 헤더의 것)은 아이소메트릭으로 그린
 * 평면 그림이라 돌릴 수 없다. 그래서 같은 구성을 three.js 로 세운다.
 *   · 바닥 판 — 모서리가 둥근 정사각 판. 위에서 비스듬히 보면 마름모로 보인다
 *   · 흰 「)」 띠와 노란 「C」 띠 — 판을 꿰뚫고 서 있는 두께 있는 곡선 띠
 * 띠는 (y · −z) 세로 면에 그리고 x 쪽으로 두께를 준다 — 카메라가 (+x,+y,+z) 에서 보면
 * −z 는 화면 오른쪽 위, x 는 오른쪽 아래로 누워, 원본 심볼과 같은 방향으로 읽힌다.
 *
 * 움직임: 천천히 흔들리며 떠 있고, 마우스를 따라 기울고, 끌면 돈다. card-reader-2027.js 의
 * 순환이 보내는 cyc:step(지금 단계 쪽으로 고개) · cyc:lap(한 바퀴마다 한 번 돈다)을 받는다.
 * three.js 를 못 불러오면 평면 심볼(img)이 그대로 남는다.
 */
const host = document.getElementById('cycSym');
const cyc = document.getElementById('cycle');
if (host && cyc) init().catch(() => {});

async function init() {
  const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);
  cam.position.set(5, 4.2, 5);
  cam.lookAt(0, 0.38, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 1.55));
  const sun = new THREE.DirectionalLight(0xffffff, 1.9);
  sun.position.set(3, 4, 1.2);
  scene.add(sun);

  const lambert = (hex, extra) => new THREE.MeshLambertMaterial(Object.assign({ color: hex }, extra));
  const sym = new THREE.Group();
  scene.add(sym);

  /* 바닥 판 — 위쪽 면에 원본처럼 남색 → 하늘색 그라데이션 */
  const S = 1.3, R = 0.1, T = 0.07;
  const sq = new THREE.Shape();
  sq.moveTo(-S / 2 + R, -S / 2);
  sq.lineTo(S / 2 - R, -S / 2); sq.quadraticCurveTo(S / 2, -S / 2, S / 2, -S / 2 + R);
  sq.lineTo(S / 2, S / 2 - R); sq.quadraticCurveTo(S / 2, S / 2, S / 2 - R, S / 2);
  sq.lineTo(-S / 2 + R, S / 2); sq.quadraticCurveTo(-S / 2, S / 2, -S / 2, S / 2 - R);
  sq.lineTo(-S / 2, -S / 2 + R); sq.quadraticCurveTo(-S / 2, -S / 2, -S / 2 + R, -S / 2);
  const plateG = new THREE.ExtrudeGeometry(sq, { depth: T, bevelEnabled: false, curveSegments: 8 });
  plateG.rotateX(-Math.PI / 2);            // 눕혀서 xz 면에, 두께는 위로
  plateG.translate(0, -T, 0);              // 윗면이 y = 0
  const a = new THREE.Color('#0E4C98'), b = new THREE.Color('#22A3DD'), col = [];
  const pos = plateG.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = THREE.MathUtils.clamp((pos.getX(i) - pos.getZ(i)) / (S * 2) + 0.5, 0, 1);
    const c = a.clone().lerp(b, u);
    col.push(c.r, c.g, c.b);
  }
  plateG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  sym.add(new THREE.Mesh(plateG, [lambert('#ffffff', { vertexColors: true }), lambert('#183E78')]));

  /* 곡선 띠 — (u, v) 평면의 초승달을 그려 x 쪽으로 두께를 준다 */
  function band(cx, cy, ro, ri, a0, a1, depth, cap, side) {
    const sh = new THREE.Shape();
    sh.absarc(cx, cy, ro, a0, a1, false);
    sh.absarc(cx, cy, ri, a1, a0, true);
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 48 });
    g.translate(0, 0, -depth / 2);
    g.rotateY(Math.PI / 2);                // 그린 면의 u → −z, 두께 → +x
    return new THREE.Mesh(g, [lambert(cap), lambert(side)]);
  }
  const d2r = Math.PI / 180;
  // 띠는 판 앞쪽(카메라 쪽)에 판 위로 올라서 있다 — 원본에서도 띠가 판에 가리지 않는다
  const arcs = new THREE.Group();
  arcs.add(band(0.28, 0, 0.56, 0.42, 52 * d2r, 308 * d2r, 0.13, '#F5D824', '#DB6A1F'));   // 노란 C
  arcs.add(band(-0.95, -0.02, 0.66, 0.57, -46 * d2r, 46 * d2r, 0.09, '#FFFFFF', '#A7B1BE'));  // 흰 )
  arcs.position.set(0.22, 0.5, 0);
  sym.add(arcs);

  /* 크기 */
  function size() {
    const w = host.clientWidth || 1;
    renderer.setSize(w, w, false);
    const h = 0.92;
    cam.left = -h; cam.right = h; cam.top = h; cam.bottom = -h;
    cam.updateProjectionMatrix();
  }
  size();
  new ResizeObserver(size).observe(host);

  /* 움직임 상태 */
  const LEAN = [0.18, 0, -0.18];          // 단계별 고개 — 오른쪽(2) · 앞(3) · 왼쪽(4)
  let lean = 0, leanT = 0, spin = 0, spinT = 0, hx = 0, hy = 0, hxT = 0, hyT = 0;
  let drag = null, t0 = performance.now(), live = false, raf = 0;

  function frame(now) {
    const t = (now - t0) / 1000;
    lean += (leanT - lean) * 0.06;
    spin += (spinT - spin) * 0.055;
    hx += (hxT - hx) * 0.12; hy += (hyT - hy) * 0.12;
    const idle = reduce ? 0 : Math.sin(t * 0.7) * 0.1;
    sym.rotation.set(hx, spin + lean + idle + hy, 0);
    sym.position.y = reduce ? 0 : Math.sin(t * 1.3) * 0.03;
    renderer.render(scene, cam);
    if (live && !reduce) raf = requestAnimationFrame(frame);
  }
  function kick() { if (reduce) requestAnimationFrame(frame); }

  cyc.addEventListener('cyc:step', (e) => { leanT = LEAN[e.detail] || 0; kick(); });
  cyc.addEventListener('cyc:lap', () => { if (!reduce) spinT += Math.PI * 2; });

  if (!reduce) {
    cyc.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || drag) return;
      const r = host.getBoundingClientRect();
      hyT = THREE.MathUtils.clamp((e.clientX - (r.left + r.width / 2)) / 280, -1, 1) * 0.32;
      hxT = THREE.MathUtils.clamp((e.clientY - (r.top + r.height / 2)) / 220, -1, 1) * 0.16;
    });
    cyc.addEventListener('pointerleave', () => { hxT = hyT = 0; });
    host.addEventListener('pointerdown', (e) => {
      drag = { x: e.clientX, s: spinT, moved: false };
      host.setPointerCapture(e.pointerId);
    });
    host.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 4) drag.moved = true;
      spinT = drag.s + dx * 0.012; spin = spinT;
    });
    const end = () => {
      if (!drag) return;
      if (!drag.moved) spinT += Math.PI * 2;      // 누르기만 하면 한 바퀴
      drag = null;
    };
    host.addEventListener('pointerup', end);
    host.addEventListener('pointercancel', end);
  }

  new IntersectionObserver((es) => {
    live = es[0].isIntersecting;
    cancelAnimationFrame(raf);
    if (live || reduce) raf = requestAnimationFrame(frame);
  }).observe(host);

  renderer.render(scene, cam);
  host.classList.add('is-3d');
}

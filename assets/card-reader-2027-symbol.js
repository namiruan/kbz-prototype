/* 순환 원 가운데 김반장 심볼 — 빛 알갱이가 모여 이루는 3D
 *
 * 심볼(images/card-reader/kbz-symbol.svg, kbz.co.kr 헤더의 것)과 같은 구성을 3D 로 세우고,
 * 그 겉면에 빛 알갱이 수천 개를 흩뿌린다.
 *   · 바닥 판 — 모서리가 둥근 정사각 판(위에서 비스듬히 보면 마름모)
 *   · 흰 「)」 띠와 노란 「C」 띠 — 판 앞쪽에 선 둥근 관
 * 띠는 (y · −z) 세로 면에 그린다 — 카메라가 (+x,+y,+z) 에서 보면 원본 심볼과 같은 방향으로 읽힌다.
 *
 * 움직임
 *   · 알갱이는 저마다 물결을 타고 흐른다(유동). 모일수록 물결이 잦아들어 심볼이 또렷해지고,
 *     풀릴수록 커다란 소용돌이로 흩어진다
 *   · 화면에 들어오면 흩어진 알갱이가 모여 심볼이 되고, 순환이 한 바퀴 돌 때마다(cyc:lap)
 *     살짝 풀렸다가 다시 모인다. 누르거나 탭해도 같다. 번잡하지 않게 알갱이는 작고 느리다
 *   · 마우스 가까이의 알갱이는 물처럼 밀려났다 돌아온다. 좌우로 끌면 돌아간다
 *   · 지금 단계(cyc:step) 쪽으로 살짝 고개를 돌린다
 * three.js 를 못 불러오면 평면 심볼(img)이 그대로 남는다. 움직임 줄이기면 모인 채 멈춘다.
 */
const host = document.getElementById('cycSym');
const cyc = document.getElementById('cycle');
if (host && cyc) init().catch(() => {});

async function init() {
  const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width:900px)').matches;

  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true });
  const dpr = Math.min(devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(20, 1, 0.1, 50);
  cam.position.set(4.1, 3.2, 4.1);
  cam.lookAt(0, 0.34, 0);

  /* ── 알갱이 자리 뽑기 ───────────────────────────── */
  const N = small ? 3000 : 4800;
  const tgt = new Float32Array(N * 3), seed = new Float32Array(N * 4), col = new Float32Array(N * 3);
  const C = (h) => new THREE.Color(h);
  const PAL = {
    plateA: C('#2C78C8'), plateB: C('#86C8F0'),
    white: C('#EEF7FF'), whiteB: C('#9FCBEA'),
    gold: C('#F5D824'), goldB: C('#F2A33A')
  };
  const tmp = new THREE.Color();
  let n = 0;
  function put(x, y, z, a, b, mix) {
    if (n >= N) return;
    tgt.set([x, y, z], n * 3);
    seed.set([Math.random(), Math.random(), Math.random(), Math.random()], n * 4);
    tmp.copy(a).lerp(b, mix);
    col.set([tmp.r, tmp.g, tmp.b], n * 3);
    n++;
  }

  // 바닥 판 — 윗면 고르게, 테두리는 진하게
  const S = 1.2, R = 0.14;
  function inPlate(x, z) {
    const qx = Math.max(Math.abs(x) - (S / 2 - R), 0), qz = Math.max(Math.abs(z) - (S / 2 - R), 0);
    return qx * qx + qz * qz <= R * R;
  }
  const NP = Math.round(N * 0.42);
  for (let i = 0; i < NP; i++) {
    let x, z;
    if (i % 3 === 0) {                        // 테두리 — 둘레를 따라
      const t = Math.random() * 4, s = (t % 1) - 0.5, side = Math.floor(t);
      x = side === 0 ? s * S : side === 1 ? S / 2 : side === 2 ? -s * S : -S / 2;
      z = side === 0 ? -S / 2 : side === 1 ? s * S : side === 2 ? S / 2 : -s * S;
      if (!inPlate(x, z)) { const k = 0.93; x *= k; z *= k; }
    } else {
      do { x = (Math.random() - 0.5) * S; z = (Math.random() - 0.5) * S; } while (!inPlate(x, z));
    }
    const u = THREE.MathUtils.clamp((x - z) / (S * 2) + 0.5, 0, 1);
    put(x, -Math.random() * 0.05, z, PAL.plateA, PAL.plateB, u);
  }

  // 곡선 띠 — 호를 따라 둥근 관 겉면. 양 끝은 오므린다
  function band(cx, cy, r, w, a0, a1, count, a, b) {
    const T = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), B = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      const t = Math.random(), ang = a0 + (a1 - a0) * t;
      const u = cx + r * Math.cos(ang), v = cy + r * Math.sin(ang);
      T.set(0, Math.cos(ang), Math.sin(ang));      // 접선: d(v)/da = r·cos, d(−u)/da = r·sin
      B.crossVectors(T, X).normalize();
      const e = Math.min(t, 1 - t) / 0.07, k = e >= 1 ? 1 : Math.sqrt(Math.max(0, 1 - (1 - e) * (1 - e)));
      const th = Math.random() * Math.PI * 2, rr = w * k * (0.75 + 0.25 * Math.random());
      put(0.22 + rr * Math.cos(th), v + 0.5 + B.y * rr * Math.sin(th), -u + B.z * rr * Math.sin(th), a, b, Math.random() * 0.6);
    }
  }
  const d2r = Math.PI / 180;
  band(0.28, 0, 0.49, 0.075, 52 * d2r, 308 * d2r, Math.round(N * 0.38), PAL.gold, PAL.goldB);       // 노란 C
  band(-0.95, -0.02, 0.615, 0.05, -46 * d2r, 46 * d2r, N - n, PAL.white, PAL.whiteB);               // 흰 )

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(tgt, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  geo.setAttribute('aCol', new THREE.BufferAttribute(col, 3));

  /* ── 알갱이 재질 ───────────────────────────────── */
  const U = {
    uTime: { value: 0 }, uGather: { value: reduce ? 1 : 0 }, uSize: { value: (small ? 2.2 : 2.0) * dpr },
    uMouse: { value: new THREE.Vector2(9, 9) }, uPush: { value: 0 }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float uTime, uGather, uSize, uPush; uniform vec2 uMouse;
      attribute vec4 aSeed; attribute vec3 aCol;
      varying vec3 vCol; varying float vA;
      void main() {
        vec3 p = position;
        float t = uTime * (.2 + aSeed.w * .15), loose = 1. - uGather;
        // 물결 — 알갱이마다 다른 위상으로 흐른다. 모이면 잦아든다
        vec3 flow = vec3(
          sin(t * 1.3 + aSeed.x * 6.283 + p.y * 3.1),
          sin(t * 1.1 + aSeed.y * 6.283 + p.z * 2.7),
          sin(t * 1.5 + aSeed.z * 6.283 + p.x * 2.9));
        p += flow * (.006 + .32 * loose * loose);
        // 소용돌이 — 풀릴수록 크게 돌며 퍼진다
        float sw = loose * loose * (2.2 + aSeed.x * 2.);   // 살짝 풀릴 때는 거의 돌지 않는다
        float c = cos(sw), s = sin(sw);
        p.xz = mat2(c, -s, s, c) * p.xz;
        p *= 1. + loose * (.25 + aSeed.y * .45);
        p.y += loose * (aSeed.z - .5) * .7;
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        // 마우스 — 가까운 알갱이를 물처럼 밀어낸다
        vec4 cp = projectionMatrix * mv;
        vec2 d = cp.xy / cp.w - uMouse;
        float k = exp(-dot(d, d) * 26.) * uPush;
        mv.xy += normalize(d + 1e-4) * k * .18;
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * (.7 + aSeed.w * .5) * (6.5 / -mv.z);
        vCol = aCol;
        vA = (.8 + .2 * sin(uTime * .8 + aSeed.x * 40.)) * (.45 + .55 * uGather) * .85;
      }`,
    fragmentShader: `
      varying vec3 vCol; varying float vA;
      void main() {
        float d = length(gl_PointCoord - .5);
        float a = smoothstep(.5, .0, d);
        a *= a * vA;
        gl_FragColor = vec4(vCol, a);
      }`
  });
  const sym = new THREE.Points(geo, mat);
  scene.add(sym);

  /* 크기 */
  function size() {
    const w = host.clientWidth || 1;
    renderer.setSize(w, w, false);
    cam.aspect = 1; cam.updateProjectionMatrix();
  }
  size();
  new ResizeObserver(size).observe(host);

  /* ── 움직임 ─────────────────────────────────────── */
  const FACE = -0.6;                      // 띠가 가장 잘 읽히는 방향 — 여기를 가운데로 흔들린다
  const LEAN = [0.15, 0, -0.15];             // 단계별 고개 — 오른쪽(2) · 앞(3) · 왼쪽(4)
  let lean = 0, leanT = 0, spin = 0, spinT = 0, push = 0, pushT = 0;
  let gather = U.uGather.value, scatterUntil = 0;
  let drag = null, t0 = performance.now(), live = false, raf = 0, seen = false;

  function scatter() {                     // 한 번 풀렸다가 다시 모인다
    if (reduce) return;
    scatterUntil = performance.now() + 450;
  }
  function frame(now) {
    const t = (now - t0) / 1000;
    const goal = now < scatterUntil ? 0.55 : 1;      // 한 바퀴마다는 살짝만 풀린다
    gather += (goal - gather) * (goal < gather ? 0.05 : 0.022);
    lean += (leanT - lean) * 0.05;
    spin += (spinT - spin) * 0.06;
    push += (pushT - push) * 0.1;
    U.uTime.value = t; U.uGather.value = gather; U.uPush.value = push;
    const sway = reduce ? 0 : Math.sin(t * 0.3) * 0.16;
    sym.rotation.y = FACE + spin + lean + sway;
    sym.position.y = reduce ? 0 : Math.sin(t * 0.7) * 0.015;
    renderer.render(scene, cam);
    if (live && !reduce) raf = requestAnimationFrame(frame);
  }
  function kick() { if (reduce) requestAnimationFrame(frame); }

  cyc.addEventListener('cyc:step', (e) => { leanT = LEAN[e.detail] || 0; kick(); });
  cyc.addEventListener('cyc:lap', scatter);

  if (!reduce) {
    cyc.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = renderer.domElement.getBoundingClientRect();
      U.uMouse.value.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
      pushT = 1;
    });
    cyc.addEventListener('pointerleave', () => { pushT = 0; });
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
      if (!drag.moved) scatter();          // 누르기만 하면 한 번 풀렸다 모인다
      drag = null;
    };
    host.addEventListener('pointerup', end);
    host.addEventListener('pointercancel', end);
  }

  new IntersectionObserver((es) => {
    live = es[0].isIntersecting;
    if (live && !seen) { seen = true; t0 = performance.now(); }     // 처음 보일 때 흩어진 데서 모인다
    cancelAnimationFrame(raf);
    if (live || reduce) raf = requestAnimationFrame(frame);
  }).observe(host);

  renderer.render(scene, cam);
  host.classList.add('is-3d');
}

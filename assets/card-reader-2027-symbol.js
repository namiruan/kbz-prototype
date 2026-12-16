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
 *   · 화면에 들어오면 흩어진 알갱이가 모여 심볼이 된다. 그 뒤로는 순환의 지금 단계(cyc:step)마다
 *     그 일의 모양 — 막대그래프(출역 집계) · 종이비행기(신고 대행) · 체크한 문서(고지서 검증) — 으로
 *     다시 모이고, 한 바퀴를 새로 돌 때(cyc:lap)마다 먼저 심볼로 돌아온다
 *   · 마우스 가까이의 알갱이는 물처럼 밀려났다 돌아온다. 좌우로 끌면 돌아가고, 누르면 살짝 풀렸다 모인다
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

  /* ── 단계 모양 — 2D 캔버스에 그린 아이콘을 알갱이 자리로 뽑는다 ─────────────
     심볼이 가장 잘 읽히는 방향(FACE)에서 카메라를 정면으로 보도록 세우고, 앞뒤로 얇은 두께를 준다 */
  const FACE = -0.6;                      // 심볼이 가장 잘 읽히는 방향 — 여기를 가운데로 흔들린다
  const camDir = cam.position.clone().sub(new THREE.Vector3(0, 0.34, 0)).normalize()
    .applyAxisAngle(new THREE.Vector3(0, 1, 0), -FACE);
  const axR = new THREE.Vector3(0, 1, 0).cross(camDir).normalize(), axU = camDir.clone().cross(axR).normalize();
  function icon(draw) {
    const W = 200, cv = document.createElement('canvas'); cv.width = cv.height = W;
    const g = cv.getContext('2d'); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round';
    draw(g);
    const px = g.getImageData(0, 0, W, W).data, on = [];
    for (let y = 0; y < W; y += 1) for (let x = 0; x < W; x += 1) if (px[(y * W + x) * 4 + 3] > 128) on.push(x, y);
    const out = new Float32Array(N * 3), v = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      const j = (Math.random() * (on.length / 2) | 0) * 2;
      const x = ((on[j] + Math.random()) / W - 0.5) * 1.35, y = (0.5 - (on[j + 1] + Math.random()) / W) * 1.35;
      v.set(0, 0.34, 0).addScaledVector(axR, x).addScaledVector(axU, y).addScaledVector(camDir, (Math.random() - 0.5) * 0.1);
      out.set([v.x, v.y, v.z], i * 3);
    }
    return out;
  }
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const SHAPES = [
    tgt,                                                   // 0 김반장 심볼
    icon((g) => {                                          // 1 출역 집계 — 막대그래프
      rr(g, 30, 112, 34, 60, 8); g.fill(); rr(g, 83, 78, 34, 94, 8); g.fill(); rr(g, 136, 40, 34, 132, 8); g.fill();
      rr(g, 18, 180, 164, 9, 4.5); g.fill();
    }),
    icon((g) => {                                          // 2 신고 대행 — 종이비행기
      g.beginPath(); g.moveTo(18, 100); g.lineTo(184, 28); g.lineTo(128, 176); g.lineTo(98, 120); g.closePath(); g.fill();
      g.globalCompositeOperation = 'destination-out'; g.lineWidth = 7;
      g.beginPath(); g.moveTo(98, 120); g.lineTo(184, 28); g.stroke();
    }),
    icon((g) => {                                          // 3 고지서 검증 — 문서와 체크
      g.lineWidth = 11; rr(g, 34, 16, 108, 150, 14); g.stroke();
      g.lineWidth = 9; [52, 78, 104].forEach((y, i) => { g.beginPath(); g.moveTo(58, y); g.lineTo(i === 2 ? 98 : 118, y); g.stroke(); });
      g.beginPath(); g.arc(138, 146, 40, 0, Math.PI * 2); g.fill();
      g.globalCompositeOperation = 'destination-out'; g.lineWidth = 11;
      g.beginPath(); g.moveTo(119, 147); g.lineTo(133, 161); g.lineTo(158, 132); g.stroke();
    })
  ];

  const geo = new THREE.BufferGeometry();
  const from = new THREE.BufferAttribute(tgt.slice(), 3), to = new THREE.BufferAttribute(tgt.slice(), 3);
  geo.setAttribute('position', from);
  geo.setAttribute('aTo', to);
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  geo.setAttribute('aCol', new THREE.BufferAttribute(col, 3));

  /* ── 알갱이 재질 ───────────────────────────────── */
  const U = {
    uTime: { value: 0 }, uGather: { value: reduce ? 1 : 0 }, uSize: { value: (small ? 2.4 : 2.5) * dpr },
    uMouse: { value: new THREE.Vector2(9, 9) }, uPush: { value: 0 }, uMorph: { value: 1 }, uIcon: { value: 0 }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float uTime, uGather, uSize, uPush, uMorph, uIcon; uniform vec2 uMouse;
      attribute vec4 aSeed; attribute vec3 aCol; attribute vec3 aTo;
      varying vec3 vCol; varying float vA;
      void main() {
        // 모양 바꾸기 — 앞 모양에서 다음 모양으로, 가운데쯤에서 살짝 풀렸다 모인다
        float m = smoothstep(0., 1., clamp(uMorph * 1.15 - aSeed.w * .15, 0., 1.));
        vec3 p = mix(position, aTo, m);
        float t = uTime * (.2 + aSeed.w * .15), loose = 1. - uGather + sin(3.1416 * m) * .32;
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
        vCol = mix(aCol, vec3(.78, .9, .99), uIcon * .55);   // 일 모양일 때는 하늘빛으로 고르게
        vA = (.8 + .2 * sin(uTime * .8 + aSeed.x * 40.)) * (.45 + .55 * uGather);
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
  let spin = 0, spinT = 0, push = 0, pushT = 0, icn = 0;
  let gather = U.uGather.value, scatterUntil = 0, morph = 1, last = performance.now();
  let drag = null, t0 = performance.now(), live = false, raf = 0, seen = false;
  // 모양 차례 — 0 심볼, 1·2·3 은 단계 2·3·4. want 를 at 이 되면 옮겨 간다
  let cur = 0, want = 0, at = 0, step = 0;

  function morphTo(i) {
    if (i === cur) return;
    from.array.set(SHAPES[cur]); to.array.set(SHAPES[i]);
    from.needsUpdate = to.needsUpdate = true;
    cur = i; morph = reduce ? 1 : 0;
  }
  function scatter() {                     // 누르면 한 번 풀렸다가 다시 모인다
    if (reduce) return;
    scatterUntil = performance.now() + 450;
  }
  function frame(now) {
    const t = (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (now >= at && want !== cur) morphTo(want);
    morph = Math.min(1, morph + dt / 1.2);
    icn += ((cur ? 1 : 0) - icn) * 0.05;
    const goal = now < scatterUntil ? 0.55 : 1;
    gather += (goal - gather) * (goal < gather ? 0.05 : 0.022);
    spin += (spinT - spin) * 0.06;
    push += (pushT - push) * 0.1;
    U.uTime.value = t; U.uGather.value = gather; U.uPush.value = push; U.uMorph.value = morph; U.uIcon.value = icn;
    const sway = reduce ? 0 : Math.sin(t * 0.3) * 0.16;
    sym.rotation.y = FACE + spin + sway;
    sym.position.y = reduce ? 0 : Math.sin(t * 0.7) * 0.015;
    renderer.render(scene, cam);
    if ((live && !reduce) || (reduce && want !== cur)) raf = requestAnimationFrame(frame);
  }
  function kick() { if (reduce) requestAnimationFrame(frame); }

  // 한 바퀴를 새로 돌면 먼저 심볼로 모였다가, 잠시 뒤 그 단계 모양으로. 처음 보일 때도 심볼부터
  cyc.addEventListener('cyc:lap', () => { want = 0; at = 0; step = 0; lapHold = performance.now() + 1700; });
  let lapHold = 0;
  cyc.addEventListener('cyc:step', (e) => {
    step = e.detail;
    const now = performance.now();
    want = step + 1; at = Math.max(now, lapHold);
    kick();
  });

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
    if (live && !seen) {                   // 처음 보일 때 흩어진 데서 심볼로 모이고, 잠시 뒤 지금 단계 모양으로
      seen = true; t0 = performance.now(); want = 0; morphTo(0); lapHold = t0 + 2400; want = step + 1; at = lapHold;
    }
    cancelAnimationFrame(raf);
    if (live || reduce) raf = requestAnimationFrame(frame);
  }).observe(host);

  renderer.render(scene, cam);
  host.classList.add('is-3d');
}

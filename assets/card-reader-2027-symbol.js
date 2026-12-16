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
 *     그 일의 입체 모양 — 막대 셋(출역 집계) · 종이비행기(신고 대행) · 체크 동전 붙은 문서(고지서 검증) — 으로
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

  /* ── 단계 모양 — 입체 도형의 겉면에서 알갱이 자리를 뽑는다 ─────────────────
     도형은 아이콘 좌표(x 오른쪽 · y 위 · z 앞)로 짓고, 비스듬히 돌려 옆면이 보이게 한 뒤,
     심볼이 가장 잘 읽히는 방향(FACE)에서 카메라를 마주 보도록 세운다 */
  const FACE = -0.6;                      // 심볼이 가장 잘 읽히는 방향 — 여기를 가운데로 흔들린다
  const camDir = cam.position.clone().sub(new THREE.Vector3(0, 0.34, 0)).normalize()
    .applyAxisAngle(new THREE.Vector3(0, 1, 0), -FACE);
  const axR = new THREE.Vector3(0, 1, 0).cross(camDir).normalize(), axU = camDir.clone().cross(axR).normalize();
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // 도형 조각 — 넓이(a)와 겉면 한 점 뽑기(at)
  function box(cx, cy, cz, w, h, d) {
    const F = [[w * h, 'z', d], [w * h, 'z', -d], [w * d, 'y', h], [w * d, 'y', -h], [h * d, 'x', w], [h * d, 'x', -w]];
    const a = 2 * (w * h + w * d + h * d);
    return { a, el: 4 * (w + h + d), edge(o) {                 // 열두 모서리
      const r = Math.random() * (w + h + d), sx = Math.random() < 0.5 ? -0.5 : 0.5, sy = Math.random() < 0.5 ? -0.5 : 0.5, u = Math.random() - 0.5;
      if (r < w) o.set(cx + u * w, cy + sx * h, cz + sy * d);
      else if (r < w + h) o.set(cx + sx * w, cy + u * h, cz + sy * d);
      else o.set(cx + sx * w, cy + sy * h, cz + u * d);
    }, at(o) {
      let r = Math.random() * a / 2, f = F[0];
      for (const q of F) { if ((r -= q[0]) <= 0) { f = q; break; } }
      if (Math.random() < 0.5) f = F[F.indexOf(f) ^ 1] || f;
      const u = Math.random() - 0.5, v = Math.random() - 0.5;
      if (f[1] === 'z') o.set(cx + u * w, cy + v * h, cz + f[2] / 2);
      else if (f[1] === 'y') o.set(cx + u * w, cy + f[2] / 2, cz + v * d);
      else o.set(cx + f[2] / 2, cy + u * h, cz + v * d);
    } };
  }
  function tri(A, B, C) {
    const a = B.clone().sub(A).cross(C.clone().sub(A)).length() / 2;
    const E = [[A, B], [B, C], [C, A]], L = E.map(([p, q]) => p.distanceTo(q));
    return { a, el: L[0] + L[1] + L[2], edge(o) {
      let r = Math.random() * (L[0] + L[1] + L[2]), k = 0;
      while (k < 2 && (r -= L[k]) > 0) k++;
      o.copy(E[k][0]).lerp(E[k][1], Math.random());
    }, at(o) {
      let u = Math.random(), v = Math.random(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
      o.copy(A).addScaledVector(B.clone().sub(A), u).addScaledVector(C.clone().sub(A), v);
    } };
  }
  function coin(cx, cy, cz, r, t) {               // z 축 원기둥 — 앞뒤 면과 옆면
    const fa = Math.PI * r * r, sa = 2 * Math.PI * r * t;
    return { a: 2 * fa + sa, el: 4 * Math.PI * r, edge(o) {
      const th = Math.random() * Math.PI * 2;
      o.set(cx + r * Math.cos(th), cy + r * Math.sin(th), cz + (Math.random() < 0.5 ? t / 2 : -t / 2));
    }, at(o) {
      const th = Math.random() * Math.PI * 2;
      if (Math.random() * (2 * fa + sa) < 2 * fa) {
        const rr = r * Math.sqrt(Math.random());
        o.set(cx + rr * Math.cos(th), cy + rr * Math.sin(th), cz + (Math.random() < 0.5 ? t / 2 : -t / 2));
      } else o.set(cx + r * Math.cos(th), cy + r * Math.sin(th), cz + (Math.random() - 0.5) * t);
    } };
  }
  function rod(A, B, r) {                          // 두 점을 잇는 둥근 막대
    const L = A.distanceTo(B), D = B.clone().sub(A).normalize();
    const n1 = Math.abs(D.z) < 0.9 ? V(0, 0, 1).cross(D).normalize() : V(1, 0, 0).cross(D).normalize(), n2 = D.clone().cross(n1);
    const S = { a: 2 * Math.PI * r * L, el: L * 2, at(o) {
      const th = Math.random() * Math.PI * 2;
      o.copy(A).addScaledVector(D, Math.random() * L).addScaledVector(n1, r * Math.cos(th)).addScaledVector(n2, r * Math.sin(th));
    } };
    S.edge = S.at; return S;
  }
  // 조각마다 움직임 표시를 달 수 있다 — anim(o, 겉면 점) 이 { k: 종류, d: 늦춤, c: 모이는 자리 | v: 방향 } 을 준다
  //   k 1 자라기(그래프 막대 · 문서 줄 · 체크 획 — c 에서 제자리로 뻗는다)  k 2 동전 튀어나오기(c 에서 부풀며 넘친다)
  //   k 3 비행기 몸(v 방향으로 앞뒤로 내달린다)  k 4 비행기 꼬리 물결(v 반대로 흘러가며 사라진다)
  function solid(parts, yaw, pitch, ep = 0.55) {
    // 알갱이 절반은 모서리에 — 입체의 윤곽이 빛나는 선으로 또렷해진다. 나머지는 면에 옅게
    const tot = parts.reduce((t, q) => t + q.a, 0), etot = parts.reduce((t, q) => t + q.el, 0);
    const out = new Float32Array(N * 3), meta = new Float32Array(N * 4), off = new Float32Array(N * 3);
    const o = new THREE.Vector3(), w = new THREE.Vector3(), c = new THREE.Vector3();
    const rot = new THREE.Euler(pitch, yaw, 0, 'YXZ');
    const toW = (v, out3) => out3.set(0, 0.34, 0).addScaledVector(axR, v.x).addScaledVector(axU, v.y).addScaledVector(camDir, v.z);
    const dirW = (v) => new THREE.Vector3().addScaledVector(axR, v.x).addScaledVector(axU, v.y).addScaledVector(camDir, v.z);
    for (let i = 0; i < N; i++) {
      const onEdge = Math.random() < ep;
      let r = Math.random() * (onEdge ? etot : tot), q = parts[0];
      for (const p of parts) { if ((r -= onEdge ? p.el : p.a) <= 0) { q = p; break; } }
      if (onEdge && q.el) q.edge(o); else q.at(o);
      const an = q.anim ? q.anim(o) : null;
      const ow = o.clone().applyEuler(rot); toW(ow, w);
      out.set([w.x, w.y, w.z], i * 3);
      if (an) {
        meta.set([an.k, an.d || 0, 0, 0], i * 4);
        if (an.c) { toW(an.c.clone().applyEuler(rot), c); off.set([c.x - w.x, c.y - w.y, c.z - w.z], i * 3); }
        if (an.v) { const d = dirW(an.v.clone().applyEuler(rot)).normalize(); off.set([d.x, d.y, d.z], i * 3); }
      }
    }
    return { pos: out, meta, off };
  }
  const tag = (part, anim) => Object.assign(part, { anim });
  const grow = (d, f) => (o) => ({ k: 1, d, c: f(o) });
  function trail(pts, a, v) {               // 꼬리 물결 — 날개 끝과 꼬리에서 흘러나가는 알갱이(모서리 몫은 없다)
    return { a, el: 0, at(o) { o.copy(pts[(Math.random() * pts.length) | 0]).add(V((Math.random() - .5) * .04, (Math.random() - .5) * .04, (Math.random() - .5) * .04)); },
      anim: () => ({ k: 4, v }) };
  }
  const FLY = V(1, -0.13, 0);                      // 종이비행기가 나아가는 쪽(코 방향)
  const bar = (x, h, d) => tag(box(x, -0.4 + h / 2, 0, 0.24, h, 0.24), grow(d, (o) => V(o.x, -0.4, o.z)));
  const line = (x, y, w, d) => tag(box(x, y, 0.05, w, 0.045, 0.02), grow(d, (o) => V(x - w / 2, o.y, o.z)));
  const SOL = [
    null,                                                  // 0 김반장 심볼
    solid([                                                // 1 출역 집계 — 받침 위에 선 막대 셋이 차례로 차오른다
      box(0, -0.43, 0, 1.08, 0.06, 0.46),
      bar(-0.36, 0.4, 0), bar(0, 0.6, 0.18), bar(0.36, 0.85, 0.36)
    ], 0.55, 0.32),
    solid([                                                // 2 신고 대행 — 접힌 종이비행기가 내달리고 꼬리로 바람이 흐른다
      tag(tri(V(0.62, 0.12, 0), V(-0.48, 0.26, 0.52), V(-0.38, -0.02, 0)), () => ({ k: 3, v: FLY })),
      tag(tri(V(0.62, 0.12, 0), V(-0.48, 0.26, -0.52), V(-0.38, -0.02, 0)), () => ({ k: 3, v: FLY })),
      tag(tri(V(0.62, 0.12, 0), V(-0.38, -0.02, 0), V(-0.44, -0.3, 0)), () => ({ k: 3, v: FLY })),
      trail([V(-0.48, 0.26, 0.52), V(-0.48, 0.26, -0.52), V(-0.44, -0.3, 0), V(-0.38, -0.02, 0)], 0.09, FLY)
    ], 0.55, 0.42, 0.32),                                 // 세 조각이 접는 선을 나눠 가져 모서리 몫을 줄인다
    solid([                                                // 3 고지서 검증 — 문서 줄이 써지고, 동전이 튀어나와 체크가 그어진다
      box(-0.06, 0.06, 0, 0.74, 0.96, 0.08),
      line(-0.12, 0.34, 0.44, 0), line(-0.12, 0.2, 0.44, 0.15), line(-0.2, 0.06, 0.28, 0.3),
      tag(coin(0.26, -0.3, 0.12, 0.24, 0.08), () => ({ k: 2, d: 0.5, c: V(0.26, -0.3, 0.12) })),
      tag(rod(V(0.15, -0.3, 0.17), V(0.23, -0.38, 0.17), 0.028), grow(0.85, () => V(0.15, -0.3, 0.17))),
      tag(rod(V(0.23, -0.38, 0.17), V(0.38, -0.2, 0.17), 0.028), grow(1.05, () => V(0.23, -0.38, 0.17)))
    ], 0.5, 0.18)
  ];
  const ZM = new Float32Array(N * 4), ZO = new Float32Array(N * 3);
  const SHAPES = SOL.map((x) => (x ? x.pos : tgt)), META = SOL.map((x) => (x ? x.meta : ZM)), OFF = SOL.map((x) => (x ? x.off : ZO));

  const geo = new THREE.BufferGeometry();
  const from = new THREE.BufferAttribute(tgt.slice(), 3), to = new THREE.BufferAttribute(tgt.slice(), 3);
  geo.setAttribute('position', from);
  geo.setAttribute('aTo', to);
  const toMeta = new THREE.BufferAttribute(ZM.slice(), 4), toOff = new THREE.BufferAttribute(ZO.slice(), 3);
  geo.setAttribute('aMeta', toMeta);
  geo.setAttribute('aOff', toOff);
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  geo.setAttribute('aCol', new THREE.BufferAttribute(col, 3));

  /* ── 알갱이 재질 ───────────────────────────────── */
  const U = {
    uTime: { value: 0 }, uGather: { value: reduce ? 1 : 0 }, uSize: { value: (small ? 2.4 : 2.5) * dpr },
    uMouse: { value: new THREE.Vector2(9, 9) }, uPush: { value: 0 }, uMorph: { value: 1 }, uIcon: { value: 0 }, uAnim: { value: 0 }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float uTime, uGather, uSize, uPush, uMorph, uIcon, uAnim; uniform vec2 uMouse;
      attribute vec4 aSeed; attribute vec3 aCol; attribute vec3 aTo; attribute vec4 aMeta; attribute vec3 aOff;
      varying vec3 vCol; varying float vA;
      void main() {
        // 모양 바꾸기 — 앞 모양에서 다음 모양으로, 가운데쯤에서 살짝 풀렸다 모인다
        float m = smoothstep(0., 1., clamp(uMorph * 1.15 - aSeed.w * .15, 0., 1.));
        vec3 p = mix(position, aTo, m);
        // 모양 안의 움직임 — 모인 모양(aTo)에만, 모이는 만큼(m) 건다
        float kind = aMeta.x, fade = 1.;
        if (kind > .5 && kind < 2.5) {
          float g = clamp((uAnim - aMeta.y) / .75, 0., 1.);
          float q = g - 1.;                                                     // pow 는 음수 밑을 못 받는다 — 곱으로 쓴다
          g = kind < 1.5 ? 1. + q * q * q : 1. + 2.7 * q * q * q + 1.7 * q * q;   // 자라기 · 넘치며 튀기
          p += aOff * (1. - g) * m;
        } else if (kind > 2.5 && kind < 3.5) {
          p += aOff * (sin(uAnim * 3.) * .05 + .03) * m;                          // 앞으로 내달렸다 물러서기
          p.y += sin(uAnim * 3. + 1.2) * .018 * m;
        } else if (kind > 3.5) {
          float s = fract(aSeed.x + uAnim * 1.5);                                  // 꼬리 바람 — 뒤로 흘러가며 옅어진다
          p -= aOff * s * .85 * m;
          p += vec3(sin(aSeed.y * 40.), cos(aSeed.z * 40.), sin(aSeed.w * 40.)) * s * .05;
          fade = (1. - s) * .9;
        }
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
        vA = (.8 + .2 * sin(uTime * .8 + aSeed.x * 40.)) * (.45 + .55 * uGather) * mix(1., fade, m);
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
  let cur = 0, want = 0, at = 0, step = 0, animAt = 0;

  function morphTo(i) {
    if (i === cur) return;
    from.array.set(SHAPES[cur]); to.array.set(SHAPES[i]); toMeta.array.set(META[i]); toOff.array.set(OFF[i]);
    from.needsUpdate = to.needsUpdate = toMeta.needsUpdate = toOff.needsUpdate = true;
    cur = i; morph = reduce ? 1 : 0; animAt = performance.now() + (reduce ? -9e3 : 700);   // 다 모일 즈음부터 움직인다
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
    U.uTime.value = t; U.uGather.value = gather; U.uPush.value = push; U.uMorph.value = morph; U.uIcon.value = icn; U.uAnim.value = (now - animAt) / 1000;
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

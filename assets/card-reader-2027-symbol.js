/* 순환 원 가운데 김반장 심볼 — 3D
 *
 * 심볼(images/card-reader/kbz-symbol.svg, kbz.co.kr 헤더의 것)은 아이소메트릭으로 그린
 * 평면 그림이라 돌릴 수 없다. 그래서 같은 구성을 three.js 로 세운다.
 *   · 바닥 판 — 모서리가 둥근 정사각 판. 위에서 비스듬히 보면 마름모로 보인다
 *   · 재질은 비치는 유리 — 가장자리만 무지갯빛으로 빛나고 몸은 천천히 비틀린다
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
  const cam = new THREE.PerspectiveCamera(20, 1, 0.1, 50);
  cam.position.set(4.1, 3.2, 4.1);
  cam.lookAt(0, 0.34, 0);

  /* 유리 재질 — 빛을 받는 대신 가장자리가 빛난다(프레넬). 가장자리 색은 하늘색 · 라벤더 · 청록 사이를
     천천히 오가 무지갯빛이 돌고, 몸은 거의 비친다. 더하기 섞기라 남색 바탕 위에서 스스로 빛나 보인다.
     정점은 높이에 따라 천천히 비틀리고 숨 쉬듯 부풀어, 단단한 판이 아니라 살아 움직이는 덩어리로 읽힌다 */
  const U = { uTime: { value: 0 }, uTwist: { value: reduce ? 0 : 0.32 } };
  function glass(rim, body) {
    return new THREE.ShaderMaterial({
      uniforms: { uTime: U.uTime, uTwist: U.uTwist, uRim: { value: new THREE.Color(rim) }, uBody: { value: new THREE.Color(body) } },
      vertexShader: `
        uniform float uTime, uTwist;
        varying vec3 vN, vV; varying float vY;
        void main() {
          vec3 p = position, n = normal;
          float a = uTwist * sin(uTime * .8 + p.y * 2.4) * (p.y - .25);
          mat2 r = mat2(cos(a), -sin(a), sin(a), cos(a));
          p.xz = r * p.xz; n.xz = r * n.xz;
          p += n * .014 * sin(uTime * 1.7 + p.x * 5. + p.y * 4.);
          vec4 mv = modelViewMatrix * vec4(p, 1.);
          vN = normalize(normalMatrix * n); vV = normalize(-mv.xyz); vY = p.y;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform vec3 uRim, uBody; uniform float uTime;
        varying vec3 vN, vV; varying float vY;
        void main() {
          vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
          float f = pow(1. - abs(dot(N, vV)), 1.7);
          float h = dot(N, vec3(.6, .3, .7)) * 1.6 + uTime * .22 + vY * 1.3;
          vec3 iri = mix(vec3(.57, .76, .88), vec3(.74, .69, .96), .5 + .5 * sin(h * 6.283));
          iri = mix(iri, vec3(.5, .9, .95), .5 + .5 * cos(h * 4.1 + 1.3));
          vec3 rim = mix(uRim, iri, .45);
          vec3 col = uBody * .3 + rim * f * 2.1 + vec3(pow(f, 6.) * .9);
          float al = .14 + f * .86;
          gl_FragColor = vec4(col, al);
        }`,
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending
    });
  }

  const sym = new THREE.Group();
  scene.add(sym);

  /* 바닥 판 — 모서리가 둥근 정사각 판 */
  const S = 1.2, R = 0.14, T = 0.03;
  const sq = new THREE.Shape();
  sq.moveTo(-S / 2 + R, -S / 2);
  sq.lineTo(S / 2 - R, -S / 2); sq.quadraticCurveTo(S / 2, -S / 2, S / 2, -S / 2 + R);
  sq.lineTo(S / 2, S / 2 - R); sq.quadraticCurveTo(S / 2, S / 2, S / 2 - R, S / 2);
  sq.lineTo(-S / 2 + R, S / 2); sq.quadraticCurveTo(-S / 2, S / 2, -S / 2, S / 2 - R);
  sq.lineTo(-S / 2, -S / 2 + R); sq.quadraticCurveTo(-S / 2, -S / 2, -S / 2 + R, -S / 2);
  const plateG = new THREE.ExtrudeGeometry(sq, { depth: T, bevelEnabled: true, bevelThickness: .07, bevelSize: .07, bevelSegments: 10, curveSegments: 14 });
  plateG.rotateX(-Math.PI / 2);
  plateG.translate(0, -T, 0);
  plateG.computeVertexNormals();
  sym.add(new THREE.Mesh(plateG, glass('#4A9BE0', '#0A3A7A')));

  /* 곡선 띠 — 단면이 둥근 관. (u, v) 평면의 호를 따라 세우고 양 끝은 둥글게 오므린다. 판 앞쪽에 올라서 있다 */
  class Arc extends THREE.Curve {
    constructor(cx, cy, r, a0, a1) { super(); Object.assign(this, { cx, cy, r, a0, a1 }); }
    getPoint(t, out = new THREE.Vector3()) {
      const a = this.a0 + (this.a1 - this.a0) * t;
      const u = this.cx + this.r * Math.cos(a), v = this.cy + this.r * Math.sin(a);
      return out.set(0.22, v + 0.5, -u);
    }
  }
  function band(cx, cy, r, w, a0, a1, rim, body) {
    const c = new Arc(cx, cy, r, a0, a1), TS = 120, RS = 28;
    const geo = new THREE.TubeGeometry(c, TS, w, RS, false);
    // 양 끝을 둥글게 오므린다 — 관 끝이 뚫린 고리로 보이지 않게
    const p = geo.attributes.position, ctr = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i <= TS; i++) {
      const t = i / TS, e = Math.min(t, 1 - t) / 0.07;
      const k = e >= 1 ? 1 : Math.sqrt(Math.max(0, 1 - (1 - e) * (1 - e)));
      c.getPoint(t, ctr);
      for (let j = 0; j <= RS; j++) {
        const n = i * (RS + 1) + j;
        v.fromBufferAttribute(p, n).sub(ctr).multiplyScalar(k).add(ctr);
        p.setXYZ(n, v.x, v.y, v.z);
      }
    }
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, glass(rim, body));
  }
  const d2r = Math.PI / 180;
  sym.add(band(0.28, 0, 0.49, 0.075, 52 * d2r, 308 * d2r, '#F5D824', '#6B5A10'));     // 노란 C — 가장자리가 금빛
  sym.add(band(-0.95, -0.02, 0.615, 0.05, -46 * d2r, 46 * d2r, '#FFFFFF', '#5A6E86'));  // 흰 )

  /* 크기 */
  function size() {
    const w = host.clientWidth || 1;
    renderer.setSize(w, w, false);
    cam.aspect = 1; cam.updateProjectionMatrix();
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
    U.uTime.value = t;
    const idle = reduce ? 0 : t * 0.28;               // 쉬지 않고 천천히 돈다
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

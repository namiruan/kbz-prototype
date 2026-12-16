/* 순환 섹션 오른쪽 — 김반장 심볼, 디지털 화면 속 유리 덩어리
 *
 * 심볼(images/card-reader/kbz-symbol.svg, kbz.co.kr 헤더의 것)과 같은 구성을 3D 로 세운다.
 *   · 바닥 판 — 모서리가 둥근 도톰한 정사각 판(위에서 비스듬히 보면 마름모)
 *   · 흰 「)」 띠와 노란 「C」 띠 — 판 앞쪽에 선, 끝이 둥근 관
 * 띠는 (y · −z) 세로 면에 그린다 — 카메라가 (+x,+y,+z) 에서 보면 원본 심볼과 같은 방향으로 읽힌다.
 *
 * 보이는 법(두 번 그린다)
 *   1) 유리 — 몸은 비치고 가장자리만 빛난다(프레넬). 가장자리 빛은 하늘색 · 청록 · 라벤더를 오가고,
 *      겉면은 느린 물결로 일렁여 단단한 판이 아니라 살아 있는 덩어리로 읽힌다. 작은 화면에 먼저 그린다
 *   2) 점 화면 — 그 그림을 칸마다 둥근 점 하나로 다시 찍고(LED 같은 점 격자), 더 작게 흐린 사본을
 *      얹어 빛 번짐을 낸다. 한 바퀴마다 점 화면 위로 둥근 빛 고리가 퍼져 지나간다
 *
 * 움직임: 천천히 흔들리며 일렁이고, 단계가 바뀌면(cyc:step) 한 번 비틀리듯 출렁이며, 한 바퀴(cyc:lap)마다
 * 빛 고리가 퍼진다. 마우스를 따라 살짝 기울고, 좌우로 끌면 돌고, 누르면 빛 고리가 퍼진다.
 * three.js 를 못 불러오면 평면 심볼(img)이 남는다. 움직임 줄이기면 멈춘 한 장면만 그린다.
 */
const host = document.getElementById('cycSym');
const cyc = document.getElementById('cycle');
if (host && cyc) init().catch(() => {});

async function init() {
  const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, premultipliedAlpha: true });
  const dpr = Math.min(devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  host.appendChild(renderer.domElement);

  /* ── 1) 유리 심볼 ─────────────────────────────── */
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(25, 1, 0.1, 50);
  cam.position.set(4.1, 3.2, 4.1);
  cam.lookAt(0, 0.5, 0);

  const U = { uTime: { value: 0 }, uWob: { value: reduce ? 0 : 1 }, uPulse: { value: 0 } };
  function glass(rim, body) {
    return new THREE.ShaderMaterial({
      uniforms: { uTime: U.uTime, uWob: U.uWob, uPulse: U.uPulse, uRim: { value: new THREE.Color(rim) }, uBody: { value: new THREE.Color(body) } },
      vertexShader: `
        uniform float uTime, uWob, uPulse;
        varying vec3 vN, vV; varying float vY;
        float wave(vec3 p, float t) {
          return sin(p.x * 3.1 + t * .9) * sin(p.y * 2.6 - t * .7) * sin(p.z * 2.9 + t * .6);
        }
        void main() {
          vec3 p = position, n = normal;
          float t = uTime;
          // 일렁임 — 겉면이 느린 물결로 부풀었다 꺼진다. 단계가 바뀌면(uPulse) 한 번 크게
          p += n * (wave(p, t) * .035 + wave(p * 1.7, t * 1.3) * .015) * uWob * (1. + uPulse * 2.2);
          // 비틀림 — 높이에 따라 살짝, 출렁일 때 더
          float a = (sin(t * .6 + p.y * 2.) * .12 + uPulse * .55 * sin(p.y * 3.)) * uWob;
          mat2 r = mat2(cos(a), -sin(a), sin(a), cos(a));
          p.xz = r * p.xz; n.xz = r * n.xz;
          vec4 mv = modelViewMatrix * vec4(p, 1.);
          vN = normalize(normalMatrix * n); vV = normalize(-mv.xyz); vY = p.y;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform vec3 uRim, uBody; uniform float uTime;
        varying vec3 vN, vV; varying float vY;
        void main() {
          vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
          float f = pow(1. - abs(dot(N, vV)), 1.8);
          float h = dot(N, vec3(.6, .3, .7)) * 1.4 + uTime * .18 + vY * 1.2;
          vec3 iri = mix(vec3(.45, .82, .98), vec3(.42, .95, .9), .5 + .5 * sin(h * 6.283));      // 하늘색 ↔ 청록
          iri = mix(iri, vec3(.76, .66, 1.), pow(.5 + .5 * cos(h * 4.3 + 1.1), 3.) * .6);         // 가끔 라벤더 테
          vec3 rim = mix(uRim, iri, .55);
          vec3 col = uBody * .22 + rim * f * 2.1 + vec3(pow(f, 5.) * .8);
          gl_FragColor = vec4(col, .2 + f * .8);
        }`,
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending
    });
  }
  const sym = new THREE.Group();
  scene.add(sym);

  const S = 1.2, R = 0.16, T = 0.04;
  const sq = new THREE.Shape();
  sq.moveTo(-S / 2 + R, -S / 2);
  sq.lineTo(S / 2 - R, -S / 2); sq.quadraticCurveTo(S / 2, -S / 2, S / 2, -S / 2 + R);
  sq.lineTo(S / 2, S / 2 - R); sq.quadraticCurveTo(S / 2, S / 2, S / 2 - R, S / 2);
  sq.lineTo(-S / 2 + R, S / 2); sq.quadraticCurveTo(-S / 2, S / 2, -S / 2, S / 2 - R);
  sq.lineTo(-S / 2, -S / 2 + R); sq.quadraticCurveTo(-S / 2, -S / 2, -S / 2 + R, -S / 2);
  const plateG = new THREE.ExtrudeGeometry(sq, { depth: T, bevelEnabled: true, bevelThickness: .09, bevelSize: .09, bevelSegments: 12, curveSegments: 18 });
  plateG.rotateX(-Math.PI / 2);
  plateG.translate(0, -T, 0);
  plateG.computeVertexNormals();
  sym.add(new THREE.Mesh(plateG, glass('#5FB4EE', '#0B3B7C')));

  class Arc extends THREE.Curve {
    constructor(cx, cy, r, a0, a1) { super(); Object.assign(this, { cx, cy, r, a0, a1 }); }
    getPoint(t, out = new THREE.Vector3()) {
      const a = this.a0 + (this.a1 - this.a0) * t;
      return out.set(0.22, this.cy + this.r * Math.sin(a) + 0.5, -(this.cx + this.r * Math.cos(a)));
    }
  }
  function band(cx, cy, r, w, a0, a1, rim, body) {
    const c = new Arc(cx, cy, r, a0, a1), TS = 140, RS = 32;
    const geo = new THREE.TubeGeometry(c, TS, w, RS, false);
    const p = geo.attributes.position, ctr = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i <= TS; i++) {                 // 양 끝을 둥글게 오므린다
      const t = i / TS, e = Math.min(t, 1 - t) / 0.08;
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
  sym.add(band(0.28, 0, 0.49, 0.095, 52 * d2r, 308 * d2r, '#F5D824', '#5A4A0C'));    // 노란 C — 테가 금빛
  sym.add(band(-0.95, -0.02, 0.615, 0.065, -46 * d2r, 46 * d2r, '#FFFFFF', '#3E5878')); // 흰 )

  /* ── 2) 점 화면 ───────────────────────────────── */
  const rtOpt = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true };
  const rtA = new THREE.WebGLRenderTarget(8, 8, rtOpt);         // 점 하나 = 이 화면의 한 칸
  const rtB = new THREE.WebGLRenderTarget(8, 8, rtOpt);         // 빛 번짐용 — 더 작게
  const P = {
    tA: { value: rtA.texture }, tB: { value: rtB.texture }, uCells: { value: new THREE.Vector2(1, 1) },
    uRing: { value: -1 }, uTime: U.uTime
  };
  const post = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: P, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `
      uniform sampler2D tA, tB; uniform vec2 uCells; uniform float uRing, uTime;
      varying vec2 vUv;
      void main() {
        vec2 g = vUv * uCells, id = floor(g) + .5, f = fract(g) - .5;
        vec3 c = texture2D(tA, id / uCells).rgb;
        float dt = smoothstep(.5, .28, length(f));                    // 칸마다 둥근 점
        vec3 col = c * dt * 1.25 + c * .08;                           // 점 사이도 아주 옅게
        col += texture2D(tB, vUv).rgb * .55;                          // 빛 번짐
        // 빛 고리 — 가운데에서 바깥으로 퍼지며 점들을 잠깐 밝힌다
        if (uRing >= 0.) {
          float d = length(vUv - .5) * 2., r = uRing * 1.6;
          float bd = exp(-pow((d - r) * 9., 2.)) * (1. - uRing);
          col += vec3(.55, .88, 1.) * bd * dt * .9;
        }
        float a = clamp(max(col.r, max(col.g, col.b)), 0., 1.);
        gl_FragColor = vec4(col, a);
      }`
  }));
  const postScene = new THREE.Scene(), postCam = new THREE.Camera();
  postScene.add(post);

  function size() {
    const w = host.clientWidth || 1;
    renderer.setSize(w, w, false);
    cam.aspect = 1; cam.updateProjectionMatrix();
    const cells = Math.max(60, Math.round(w / 3.2));             // 점 지름 ≈ 3.2 CSS px
    rtA.setSize(cells, cells);
    rtB.setSize(Math.round(cells / 4), Math.round(cells / 4));
    P.uCells.value.set(cells, cells);
  }
  size();
  new ResizeObserver(size).observe(host);

  /* ── 움직임 ─────────────────────────────────────── */
  const FACE = -0.6;                       // 심볼이 가장 잘 읽히는 방향 — 여기를 가운데로 흔들린다
  let spin = 0, spinT = 0, hx = 0, hy = 0, hxT = 0, hyT = 0, pulse = 0, ringAt = -9e9;
  let drag = null, t0 = performance.now(), live = false, raf = 0;

  function ring() { if (!reduce) ringAt = performance.now(); }
  function render(now) {
    const t = (now - t0) / 1000;
    pulse *= 0.955;
    spin += (spinT - spin) * 0.06;
    hx += (hxT - hx) * 0.08; hy += (hyT - hy) * 0.08;
    U.uTime.value = t; U.uPulse.value = pulse;
    const rt = (now - ringAt) / 1400;
    P.uRing.value = rt >= 0 && rt <= 1 ? rt : -1;
    const sway = reduce ? 0 : Math.sin(t * 0.3) * 0.18;
    sym.rotation.set(hx, FACE + spin + sway + hy, 0);
    sym.position.y = reduce ? 0 : Math.sin(t * 0.7) * 0.02;
    renderer.setRenderTarget(rtA); renderer.clear(); renderer.render(scene, cam);
    renderer.setRenderTarget(rtB); renderer.clear(); renderer.render(scene, cam);
    renderer.setRenderTarget(null); renderer.clear(); renderer.render(postScene, postCam);
  }
  function frame(now) { render(now); if (live && !reduce) raf = requestAnimationFrame(frame); }

  cyc.addEventListener('cyc:step', () => { if (!reduce) pulse = 1; });
  cyc.addEventListener('cyc:lap', ring);

  if (!reduce) {
    cyc.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || drag) return;
      const r = host.getBoundingClientRect();
      hyT = THREE.MathUtils.clamp((e.clientX - (r.left + r.width / 2)) / 300, -1, 1) * 0.3;
      hxT = THREE.MathUtils.clamp((e.clientY - (r.top + r.height / 2)) / 240, -1, 1) * 0.14;
    });
    cyc.addEventListener('pointerleave', () => { hxT = hyT = 0; });
    host.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, s: spinT, moved: false }; host.setPointerCapture(e.pointerId); });
    host.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 4) drag.moved = true;
      spinT = drag.s + dx * 0.012; spin = spinT;
    });
    const end = () => { if (!drag) return; if (!drag.moved) { ring(); pulse = 1; } drag = null; };
    host.addEventListener('pointerup', end);
    host.addEventListener('pointercancel', end);
  }

  let seen = false;
  new IntersectionObserver((es) => {
    live = es[0].isIntersecting;
    if (live && !seen) { seen = true; ring(); }          // 처음 보일 때 빛 고리 한 번
    cancelAnimationFrame(raf);
    if (live && !reduce) raf = requestAnimationFrame(frame);
  }).observe(host);

  render(performance.now());
  host.classList.add('is-3d');
}

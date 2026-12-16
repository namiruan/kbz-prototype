/* 순환 섹션 오른쪽 — 히어로 지도와 같은 분위기의 단계 오브젝트
 *
 * 히어로 부품처럼: 흰색 · 옅은 하늘색 새틴 클레이, 강조만 파랑. 위에서 내려다보는 아이소메트릭(직교 카메라),
 * 밝고 부드러운 빛과 옅게 번지는 푸른 바닥 그림자. 하늘빛 물결이 흐르는 바탕(아래 wave) 위에 놓인다.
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

/* 바탕 — 섹션 전체에 푸른 물결이 흐르고, 물결 결을 따라 전류 같은 빛줄이 지나간다(WebGL 셰이더 한 장, three.js 와 따로).
 * 겹친 물결이 서로 밀어 휘어진 결을 만든다. 왼쪽 글이 읽히도록 왼쪽은 더 옅다.
 * 화면 크기의 절반 해상도로 그려 늘린다(매끈한 그라데이션이라 티가 나지 않는다). 움직임 줄이기면 멈춘 한 장면 */
const waveSec = host && host.closest('.cyc-sec');
if (waveSec) { try { wave(waveSec); } catch (e) { /* CSS 바탕이 남는다 */ } }
function wave(sec) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas');
  cv.className = 'cyc-wave'; cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false });
  if (!gl) return;
  const sh = (k, src) => { const o = gl.createShader(k); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }'));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `
precision mediump float;
uniform vec2 uRes; uniform float uT; uniform vec2 uM; uniform float uS;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= .5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes, q = uv; q.x *= uRes.x / uRes.y;
  float t = uT * .06;
  vec2 w = q;
  for (int i = 1; i < 5; i++) {
    float k = float(i);
    w.x += .32 / k * sin(k * 2.1 * w.y + t * (1.3 + k * .4) + k * 1.7 + uM.x * .6);
    w.y += .26 / k * cos(k * 1.7 * w.x - t * (1.1 + k * .3) + k * .9 + uM.y * .6);
  }
  vec3 col;
  if (uS < 1.5) {
    // 1 물속 빛무늬 — 짙은 파랑 물 밑으로 일렁이는 빛 그물(코스틱)이 흐른다
    vec2 p = mod(q * 3.8 + uM * .3, 6.2831853) - 250.;
    vec2 i = p; float c = 1., inten = .005, T = uT * .35 + 23.;
    for (int n = 0; n < 5; n++) {
      float tt = T * (1. - (3.5 / float(n + 1)));
      i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
      c += 1. / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
    }
    c /= 5.; c = 1.17 - pow(c, 1.4);
    float lit = clamp(pow(abs(c), 8.), 0., 1.);
    vec3 a = mix(vec3(.20, .43, .80), vec3(.36, .62, .93), uv.y * .5 + fbm(q * 1.5 + t) * .5);
    col = a + vec3(.78, .94, 1.) * lit * .8;
  } else if (uS < 2.5) {
    // 2 빛의 결 — 짙은 파랑 위로 가는 빛 실 다발이 물결처럼 휘며 흐르고, 실을 따라 신호가 지나간다
    vec3 a = mix(vec3(.10, .26, .62), vec3(.22, .48, .86), smoothstep(0., 1., uv.x * .7 + uv.y * .4));
    float y = q.y + .18 * sin(q.x * 2.2 + t * 2.) + .1 * sin(q.x * 4.7 - t * 3.1) + uM.y * .05;
    float lines = 0.;
    for (int i = 0; i < 14; i++) {
      float k = float(i), off = (k - 7.) * .045 + .07 * sin(k * 1.7 + t);
      float d = abs(y - .55 - off - .06 * sin(q.x * (3. + k * .2) + t * 2.5 + k));
      float g = exp(-d * d * 22000.) * .7 + exp(-d * d * 900.) * .12;
      float sig = pow(.5 + .5 * sin(q.x * 6. - t * (14. + k) + k * 3.), 30.);
      lines += g * (.45 + 2.2 * sig);
    }
    col = a + vec3(.70, .92, 1.) * lines;
  } else {
    // 3 오로라 리본 — 넓고 투명한 파란 띠 몇 겹이 천천히 흐르고, 띠 가장자리만 밝게 빛난다
    col = mix(vec3(.62, .78, .95), vec3(.30, .55, .90), smoothstep(.1, 1., uv.x));
    for (int i = 0; i < 4; i++) {
      float k = float(i);
      float c0 = .25 + k * .17 + .12 * sin(q.x * (1.6 + k * .3) + t * (2. + k * .5) + k * 2.) + .05 * fbm(q * 3. + k + t);
      float d = q.y - c0;
      float body = smoothstep(.09, 0., abs(d));
      float edge = exp(-pow((abs(d) - .09) * 60., 2.));
      col = mix(col, mix(vec3(.55, .76, .97), vec3(.20, .45, .88), k / 3.), body * .35);
      col += vec3(.80, .95, 1.) * edge * (.35 + .4 * sin(q.x * 3. - t * 6. + k));
    }
  }
  // 왼쪽(글 자리)은 옅게 덮어 글이 읽히게
  float side = smoothstep(.0, .85, uv.x);
  col = mix(vec3(.890, .941, .988), col, .22 + .78 * side);
  gl_FragColor = vec4(clamp(col, 0., 1.), 1.);
}`));
  gl.bindAttribLocation(p, 0, 'a');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const uRes = gl.getUniformLocation(p, 'uRes'), uT = gl.getUniformLocation(p, 'uT'), uM = gl.getUniformLocation(p, 'uM');
  const STYLE = +(new URLSearchParams(location.search).get('wave') || 2);   // 바탕 시안 고르기(임시): ?wave=1 · 2 · 3
  gl.uniform1f(gl.getUniformLocation(p, 'uS'), STYLE);
  sec.prepend(cv);
  const t0 = performance.now();
  let live = false, raf = 0, mx = 0, my = 0, mxT = 0, myT = 0;
  function draw(now) {
    mx += (mxT - mx) * .03; my += (myT - my) * .03;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(uRes, cv.width, cv.height);
    gl.uniform1f(uT, reduce ? 20 : (now - t0) / 1000 + 20);
    gl.uniform2f(uM, mx, my);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function frame(now) { draw(now); if (live && !reduce) raf = requestAnimationFrame(frame); }
  function size() {
    cv.width = Math.max(2, Math.round(sec.clientWidth / 2)); cv.height = Math.max(2, Math.round(sec.clientHeight / 2));
    draw(performance.now());
  }
  if (!reduce) sec.addEventListener('pointermove', (e) => {           // 마우스 쪽으로 물결이 살짝 밀린다
    const r = sec.getBoundingClientRect();
    mxT = (e.clientX - r.left) / r.width - .5; myT = (e.clientY - r.top) / r.height - .5;
  });
  new IntersectionObserver((es) => {
    live = es[0].isIntersecting; cancelAnimationFrame(raf);
    if (live && !reduce) raf = requestAnimationFrame(frame);
  }).observe(sec);
  size();
  new ResizeObserver(size).observe(sec);
}

async function init() {
  const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  // 히어로 지도와 같은 아이소메트릭 — 45° 돌려 30° 위에서 내려다보는 직교 카메라
  const VIEW = 1.22;
  const cam = new THREE.OrthographicCamera(-VIEW, VIEW, VIEW, -VIEW, 0.1, 60);
  cam.position.set(7, 5.7, 7);
  cam.lookAt(0, 0.6, 0);

  /* 환경광 — 흰 방 안에 밝은 판 몇 개(외부 HDR 없이). 광택 코팅이 반사할 거리 */
  {
    const pm = new THREE.PMREMGenerator(renderer), room = new THREE.Scene();
    room.add(new THREE.Mesh(new THREE.BoxGeometry(10, 10, 10), new THREE.MeshBasicMaterial({ color: 0xc9d9ea, side: THREE.BackSide })));
    [[-3, 4, 2, 4, 1, 3, 3.2], [3.5, 2, 3, 1, 3, 3, 1.6], [0, -4.5, 0, 6, .2, 6, .9], [-4, 0, -3, 1, 3, 3, 1.2]].forEach(([x, y, z, w, h, d, k]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k * 1.02) }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
    });
    scene.environment = pm.fromScene(room, 0.04).texture;
    pm.dispose();
  }
  const key = new THREE.DirectionalLight(0xffffff, 1.1);       // 주 조명 — 왼쪽 위, 부드럽게
  key.position.set(-3, 6, 2);
  scene.add(key, new THREE.HemisphereLight(0xffffff, 0xcfe0f2, .55));

  /* 재질 */
  const sat = (color, extra) => new THREE.MeshPhysicalMaterial(Object.assign({ color, roughness: .5, metalness: 0, clearcoat: .35, clearcoatRoughness: .35 }, extra));
  const M = {
    white: sat('#F6F9FC'),
    pale: sat('#D7E8F7'),
    sky: sat('#9EC8EE'),
    blue: sat('#4C8FE0', { roughness: .4, clearcoat: .6 }),
    accent: sat('#2565C8', { roughness: .35, clearcoat: .7 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#E3F0FB', transmission: .85, thickness: .4, roughness: .25, ior: 1.35, attenuationColor: '#B9D7F3', attenuationDistance: 2 })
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
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, opacity: .2, depthWrite: false, color: 0x2a5f9e }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -.02; shadow.scale.set(2.1, 1.3, 1);
  scene.add(shadow);

  const stage = new THREE.Group();                                  // 떠오름 · 흔들림 · 기울기
  scene.add(stage);

  // 출역 집계 — 흰 받침 위 파란 막대 셋
  const bars = new THREE.Group(), barM = [];
  bars.add(mesh(pillar(1.7, .78, .16, .1), M.white));
  [[.62, M.pale], [.95, M.sky], [1.3, M.blue]].forEach(([h, m], i) => {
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
    const L = mesh(wg, M.pale); L.rotation.x = -Math.PI / 2 + .42;           // 왼 날개 — 살짝 위로 접힌 V
    const R = mesh(wg, M.sky); R.scale.y = -1; R.rotation.x = -Math.PI / 2 - .42;
    const keel = new THREE.Shape();
    keel.moveTo(.78, 0); keel.lineTo(-.46, 0); keel.lineTo(-.5, -.2); keel.lineTo(.78, 0);
    const kg = new THREE.ExtrudeGeometry(keel, { depth: .02, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 3 });
    kg.translate(0, 0, -.01); kg.computeVertexNormals();
    const body = new THREE.Group(); body.add(L, R, mesh(kg, M.blue));
    fly.add(body); fly.userData.body = body;
    for (let i = 0; i < 3; i++) {
      const sg = new THREE.CapsuleGeometry(.035, .5, 4, 10); sg.rotateZ(Math.PI / 2);
      const s = mesh(sg, M.sky); s.userData = { y: [.1, -.06, .18][i], z: [.22, -.18, -.05][i], o: i / 3 };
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
      if (bullet) { const b = mesh(slab(.11, .11, .07, .03), M.sky); b.position.x = .055; g.add(b); }
      const lg = new THREE.CapsuleGeometry(.04, Math.max(.01, w - .08), 4, 10); lg.rotateZ(Math.PI / 2); lg.translate(w / 2, 0, 0);
      const l = mesh(lg, M.sky); l.position.x = bullet ? .17 : 0; g.add(l);
      g.position.set(-.36, y, .09); pg.add(g); lines.push(l);
    };
    row(.72, .42, false); row(.48, .18, true); row(.48, -.04, true); row(.48, -.26, true);
    badge = new THREE.Group();
    const bp = [new THREE.Vector2(0, -.06), new THREE.Vector2(.2, -.06), new THREE.Vector2(.245, -.03), new THREE.Vector2(.255, 0), new THREE.Vector2(.245, .03), new THREE.Vector2(.2, .06), new THREE.Vector2(0, .06)];
    const disc = new THREE.LatheGeometry(bp, 48); disc.rotateX(Math.PI / 2);
    badge.add(mesh(disc, M.accent));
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
  const FACE = [0, Math.PI / 4, Math.PI / 4 * .7];     // 막대는 지도 축대로, 비행기는 화면 오른쪽으로, 서류는 앞쪽으로 조금 돈다
  SHAPES.forEach((g, i) => { g.rotation.y = FACE[i]; g.scale.setScalar(0); g.visible = false; stage.add(g); });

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
    shadow.scale.set(2.3 * k, 2.3 * k, 1); shadow.material.opacity = .2 * k;
    renderer.render(scene, cam);
  }
  function frame(now) { render(now); if (live && !reduce) raf = requestAnimationFrame(frame); }

  function size() {
    const w = host.clientWidth || 1;
    renderer.setSize(w, w, false);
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

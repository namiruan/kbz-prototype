/* 순환 섹션 오른쪽 — 김반장 소개서 3D(광택 클레이)와 같은 말투의 단계 오브젝트
 *
 * 푸른 흰색 · 옅은 하늘색 클레이에 강조만 브랜드 파랑. 모서리는 모두 두툼하게 굴리고(베벨 압출),
 * 살짝 위 · 오른쪽에서 보는 좁은 화각 3/4, 왼쪽 위 주 조명, 옅게 번지는 푸른 바닥 그림자.
 *   출역 집계: 흰 받침 위로 하늘색 → 파랑 막대 셋이 차례로 차오르고, 다 차면 숨 쉬듯 조금씩
 *   신고 대행: 내역서가 봉투에 쏙 들어가고, 덮개가 닫히고, 파란 보내기 배지가 붙은 뒤 앞으로 둥실
 *   고지서 검증: 하늘색 서류에 파란 줄이 차례로 튀어나오고, 파란 체크 배지가 톡 붙는다
 * 단계(cyc:step)가 바뀌면 앞 오브젝트가 쏙 들어가고 새 오브젝트가 통통 튀어나온다.
 * 평소엔 5초 주기로 천천히 떠오르고(그림자도 따라 옅어진다) 좌우로 조금 흔들리며, 마우스를 따라 살짝 기운다.
 * three.js 를 못 불러오면 그리지 않는다. 움직임 줄이기면 지금 단계 오브젝트를 멈춘 한 장면으로 그린다.
 */
const host = document.getElementById('cycSym');
const cyc = document.getElementById('cycle');
if (host && cyc) init().catch(() => {});

/* 바탕 — 메시 그라데이션. 파란 색 덩어리 다섯이 천천히 떠돌며 서로 밀고 섞이고,
   공간 자체가 크고 느리게 휘어서 색 경계의 모양이 계속 바뀐다. 왼쪽 위(글 자리)는 옅게 덮고,
   위에서 비스듬히 빛이 스친다. 섹션이 보일 때만 그린다. 셰이더를 못 쓰면 CSS 그라데이션이 그대로 보인다. */
const sec = document.querySelector('.cyc-sec');
if (sec) try { mesh(sec); } catch (e) {}

function mesh(sec) {
  const cv = document.createElement('canvas');
  cv.className = 'cyc-mesh';
  cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false });
  if (!gl) return;
  const vs = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const fs = `precision mediump float;
uniform vec2 uRes; uniform float uT; uniform vec2 uM;
vec3 W0 = vec3(1.), W1 = vec3(.945,.976,.996),
     S1 = vec3(.835,.925,.988), S2 = vec3(.706,.859,.973), S3 = vec3(.561,.792,.953), S4 = vec3(.459,.733,.937);
float w(vec2 p, vec2 c, float k){ vec2 d = p - c; return exp(-dot(d, d) * k); }
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * asp, uv.y);
  float t = uT * .16;
  // 크고 느린 휘어짐 두 겹 — 색 덩어리 경계의 모양이 계속 바뀐다
  p += .30 * vec2(sin(p.y * 1.6 + t * 1.7 + uM.y), cos(p.x * 1.3 - t * 1.3 + uM.x));
  p += .14 * vec2(sin(p.y * 2.7 - t * 2.1), cos(p.x * 2.3 + t * 1.9));
  vec2 a0 = vec2(asp * (.14 + .12 * sin(t * 1.1)),       .80 + .12 * cos(t * .9));
  vec2 a1 = vec2(asp * (.40 + .20 * sin(t * .8 + 1.)),   .45 + .25 * sin(t * 1.3));
  vec2 b1 = vec2(asp * (.62 + .18 * cos(t * .9 + 2.)),   .85 + .12 * sin(t * 1.1));
  vec2 b2 = vec2(asp * (.86 + .12 * cos(t * .7)),        .62 + .20 * sin(t * 1.0 + 2.));
  vec2 b3 = vec2(asp * (.70 + .20 * sin(t * .9 + 3.)),   .22 + .18 * cos(t * .8));
  vec2 b4 = vec2(asp * (.95 + .08 * cos(t * 1.2 + 1.)),  .08 + .14 * sin(t * .7 + 1.));
  float k = 3.4 / (asp * .55 + .45);
  float w0 = w(p, a0, k) * 1.3, w1 = w(p, a1, k), w2 = w(p, b1, k), w3 = w(p, b2, k), w4 = w(p, b3, k * 1.1), w5 = w(p, b4, k * 1.3);
  float ws = w0 + w1 + w2 + w3 + w4 + w5 + .03;
  vec3 col = (W0 * (w0 + .03) + W1 * w1 + S1 * w2 + S2 * w3 + S3 * w4 + S4 * w5) / ws;
  // 빛받은 느낌 — 휘어진 공간을 따라 넓은 흰 빛 띠가 천천히 지나간다
  float band = sin((p.x * .55 + p.y) * 2.2 - t * 2.4);
  col = mix(col, vec3(1.), smoothstep(.6, 1., band) * .35);
  // 글 자리(왼쪽 위)는 더 희게
  float txt = smoothstep(.6, .08, uv.x) * smoothstep(.05, .55, uv.y);
  col = mix(col, vec3(.97, .985, 1.), txt * .45);
  col += (h(gl_FragCoord.xy + fract(uT)) - .5) / 255.;
  gl_FragColor = vec4(col, 1.);
}`;
  function sh(type, src) { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uRes = gl.getUniformLocation(pr, 'uRes'), uT = gl.getUniformLocation(pr, 'uT'), uM = gl.getUniformLocation(pr, 'uM');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  sec.prepend(cv);
  sec.classList.add('has-mesh');
  const m = { x: 0, y: 0, tx: 0, ty: 0 };
  sec.addEventListener('pointermove', (e) => { const r = sec.getBoundingClientRect(); m.tx = ((e.clientX - r.left) / r.width - .5) * .6; m.ty = ((e.clientY - r.top) / r.height - .5) * .6; });
  function size() {
    const r = sec.getBoundingClientRect(), q = .5;
    cv.width = Math.max(2, Math.round(r.width * q)); cv.height = Math.max(2, Math.round(r.height * q));
    gl.viewport(0, 0, cv.width, cv.height);
    draw(performance.now());
  }
  const t0 = performance.now() - 20000;
  function draw(now) {
    m.x += (m.tx - m.x) * .04; m.y += (m.ty - m.y) * .04;
    gl.uniform2f(uRes, cv.width, cv.height);
    gl.uniform1f(uT, reduce ? 20 : (now - t0) / 1000);
    gl.uniform2f(uM, m.x, m.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  let live = false, raf = 0;
  function loop(now) { draw(now); if (live) raf = requestAnimationFrame(loop); }
  new IntersectionObserver((es) => {
    live = es[0].isIntersecting && !reduce;
    cancelAnimationFrame(raf);
    if (live) raf = requestAnimationFrame(loop); else draw(performance.now());
  }).observe(sec);
  new ResizeObserver(size).observe(sec);
  size();
}


async function init() {
  const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 3));   // 폰(3배 화면)에서도 제 해상도로 — 2배로 그려 늘리면 윤곽이 깨져 보인다
  renderer.setClearColor(0xcfe5f8, 0);   // 가장자리 반투명 픽셀이 검정이 아니라 바탕 하늘색과 섞이게
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  // 살짝 위 · 오른쪽에서 내려다보는 3/4 — 좁은 화각이라 일그러지지 않는다
  const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 60);
  cam.position.set(1.8, 2.2, 6.3);
  cam.lookAt(0, .78, 0);

  /* 환경광 — 흰 방 안에 밝은 판 몇 개(외부 HDR 없이). 광택 코팅에 맺히는 하이라이트의 출처 */
  {
    const pm = new THREE.PMREMGenerator(renderer), room = new THREE.Scene();
    room.add(new THREE.Mesh(new THREE.BoxGeometry(12, 12, 12), new THREE.MeshBasicMaterial({ color: 0xdcebf9, side: THREE.BackSide })));
    [[-3.5, 4.5, 3, 5, .3, 4, 4.2], [4, 2.5, 3, .3, 3, 3, 1.8], [0, -5, 0, 8, .2, 8, 1.0], [-4.5, 1, -2, .3, 3, 4, 1.4], [1, 3, 5, 3, 2, .3, 1.6]].forEach(([x, y, z, w, h, d, k]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k * 1.03) }));
      m.position.set(x, y, z); room.add(m);
    });
    // 둘레 벽은 바탕과 같은 밝은 하늘색 — 광택 가장자리가 비추는 색이라, 어두우면 윤곽에 회색 선이 생긴다
    scene.environment = pm.fromScene(room, 0.08).texture;
    pm.dispose();
  }
  const key = new THREE.DirectionalLight(0xffffff, 1.5);        // 주 조명 — 왼쪽 위
  key.position.set(-3.2, 6, 3.4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 6;
  key.shadow.bias = -.0006;
  key.shadow.normalBias = .02;
  Object.assign(key.shadow.camera, { left: -2.2, right: 2.2, top: 2.2, bottom: -2.2, near: 1, far: 16 });
  scene.add(key, new THREE.HemisphereLight(0xffffff, 0xc4dbf2, .7));

  /* 재질 — 푸른 흰색 · 옅은 하늘색 · 브랜드 파랑. 모두 코팅된 광택 클레이 */
  // 윤곽에서 옆으로 누운 면은 법선이 화면 반대쪽으로 넘어가 까맣게 칠해진다(윤곽의 회색 · 들쭉날쭉한 선).
  // 법선이 늘 화면 쪽을 조금은 보도록 세워 둔다 — 코팅 법선도 같이.
  const faceViewer = (sh) => {
    const fix = (n) => `{ vec3 vd = normalize(vViewPosition); float nv = dot(${n}, vd); if (nv < .25) ${n} = normalize(${n} + vd * (.25 - nv)); }`;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + fix('normal'))
      .replace('#include <clearcoat_normal_fragment_maps>', '#include <clearcoat_normal_fragment_maps>\n' + fix('clearcoatNormal'));
  };
  const clay = (color, extra) => { const m = new THREE.MeshPhysicalMaterial(Object.assign({ color, roughness: .34, metalness: 0, clearcoat: .7, clearcoatRoughness: .14 }, extra)); m.onBeforeCompile = faceViewer; return m; };
  const M = {
    white: clay('#F3F7FC'),
    pale: clay('#D3E6F8', { roughness: .28, clearcoat: .9, clearcoatRoughness: .1 }),
    sky: clay('#7DB6EC', { roughness: .26, clearcoat: 1, clearcoatRoughness: .1 }),
    blue: clay('#2B6FD6', { roughness: .24, clearcoat: 1, clearcoatRoughness: .08 }),
    deep: clay('#1D58B8', { roughness: .26, clearcoat: 1, clearcoatRoughness: .1 })
  };

  /* 형태 도우미 */
  function rrect(w, h, r) {                                         // 진짜 원호로 굴린 사각형
    r = Math.min(r, w / 2, h / 2);
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    // 원호만 이어 그린다(곧은 변은 원호 사이를 잇는 선) — 길이 0 인 마디가 생기지 않아 옆면 음영이 매끈하다
    s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
    s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
    return s;
  }
  function rpoly(pts, r) {                                          // 꼭짓점마다 r 만큼 굴린 다각형
    const s = new THREE.Shape(), n = pts.length, V = (p) => new THREE.Vector2(p[0], p[1]);
    for (let i = 0; i < n; i++) {
      const p = V(pts[i]), a = V(pts[(i + n - 1) % n]), b = V(pts[(i + 1) % n]);
      const da = a.clone().sub(p), db = b.clone().sub(p);
      const k = Math.min(r, da.length() * .45, db.length() * .45);
      const p1 = p.clone().add(da.normalize().multiplyScalar(k)), p2 = p.clone().add(db.normalize().multiplyScalar(k));
      if (i === 0) s.moveTo(p1.x, p1.y); else s.lineTo(p1.x, p1.y);
      s.quadraticCurveTo(p.x, p.y, p2.x, p2.y);
    }
    s.closePath();
    return s;
  }
  // 모양 s 를 두께 d 로 뽑고 테두리를 b 만큼 두툼하게 굴린다(앞면이 +z, 두께 가운데가 z=0)
  // (s 는 이미 b 만큼 안으로 줄인 모양 — 굴린 뒤 원래 크기가 된다)
  function puff(s, d, b) {
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 10, curveSegments: 28 });
    g.translate(0, 0, -(d - 2 * b) / 2);
    return smooth(g);
  }
  // 같은 자리의 꼭짓점 법선을 평균 — 곧은 면과 원호가 만나는 곳에 줄이 서지 않게
  function smooth(g) {
    const p = g.attributes.position, n = g.attributes.normal, acc = new Map(), key = (i) => `${Math.round(p.getX(i) * 1e4)},${Math.round(p.getY(i) * 1e4)},${Math.round(p.getZ(i) * 1e4)}`;
    for (let i = 0; i < p.count; i++) { const k = key(i), a = acc.get(k) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); acc.set(k, a); }
    for (let i = 0; i < p.count; i++) { const a = acc.get(key(i)), L = Math.hypot(a[0], a[1], a[2]) || 1; n.setXYZ(i, a[0] / L, a[1] / L, a[2] / L); }
    return g;
  }
  function slab(w, h, d, r, b) { b = b == null ? Math.min(d * .45, r * .9) : b; return puff(rrect(w - 2 * b, h - 2 * b, Math.max(.005, r - b)), d, b); }
  // 꼭짓점을 b 만큼 안으로 당긴 다각형을 뽑아 굴린다(볼록한 모양 전용)
  function ppoly(pts, r, d, b) {
    const c = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]);
    const q = pts.map(([x, y]) => { const dx = x - c[0], dy = y - c[1], L = Math.hypot(dx, dy) || 1; return [x - dx / L * b * 1.4, y - dy / L * b * 1.4]; });
    return puff(rpoly(q, Math.max(.005, r - b)), d, b);
  }
  // 바닥이 y=0 인 둥근 기둥(가로 w · 깊이 dp · 높이 h)
  function pillar(w, dp, h, r, b) { const g = slab(w, dp, h, r, b); g.rotateX(-Math.PI / 2); g.translate(0, h / 2, 0); return g; }
  function mesh(g, m) { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; }
  // 둥근 두툼한 원판(앞면이 +z) — 배지
  function disc(r, d) {
    const e = d / 2, pts = [new THREE.Vector2(0, -e)];
    for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + Math.PI * i / 12; pts.push(new THREE.Vector2(r - e + Math.cos(a) * e, Math.sin(a) * e)); }
    pts.push(new THREE.Vector2(0, e));
    const g = new THREE.LatheGeometry(pts, 64); g.rotateX(Math.PI / 2);
    return g;
  }
  // 굵은 관을 꺾은선으로 이어 만든 기호(체크 · 화살표). 끝과 꺾인 곳은 구로 메운다
  function stroke(pts, r, m) {
    const g = new THREE.Group(), V = pts.map(([x, y]) => new THREE.Vector3(x, y, 0));
    for (let i = 0; i < V.length - 1; i++) g.add(mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V[i], V[i + 1]), 2, r, 20, false), m));
    V.forEach((v) => { const s = mesh(new THREE.SphereGeometry(r, 20, 14), m); s.position.copy(v); g.add(s); });
    return g;
  }

  /* 바닥 그림자 — 옅고 넓게 번지는 푸른 원 */
  const shTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    // 흰 그러데이션에 재질 색(파랑)을 곱해 푸른 그림자가 된다 — 검정으로 그리면 색을 곱해도 회색 · 검정이 된다
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.55)'); gr.addColorStop(.7, 'rgba(255,255,255,.15)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, opacity: .3, depthWrite: false, color: 0x2f6fbf }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -.02;
  scene.add(shadow);

  const stage = new THREE.Group();                                  // 떠오름 · 흔들림 · 기울기
  scene.add(stage);

  /* 출역 집계 — 두툼한 흰 받침 위로 하늘색 → 파랑 막대 셋이 차례로 차오른다 */
  const bars = new THREE.Group(), barM = [];
  {
    const base = mesh(pillar(1.86, 1.0, .26, .3, .1), M.white);
    bars.add(base);
    [[.62, M.pale], [.98, M.sky], [1.36, M.blue]].forEach(([h, m], i) => {
      const b = mesh(pillar(.44, .44, h, .19, .13), m);
      b.position.set((i - 1) * .56, .26, 0); bars.add(b); barM.push(b);
    });
    bars.position.y = .12;
  }

  /* 신고 대행 — 내역서가 봉투에 쏙 들어가고, 덮개가 닫히고, 파란 보내기 배지가 붙은 뒤 앞으로 둥실 떠나간다 */
  const env = new THREE.Group(), envFly = new THREE.Group();
  let paper, flapPivot, seal;
  {
    const W = 1.6, H = 1.08, Z0 = -.07, Z1 = .07;
    const back = mesh(slab(W - .05, H - .05, .1, .12, .04), M.pale); back.position.z = Z0;
    paper = new THREE.Group();
    paper.add(mesh(slab(1.22, .94, .06, .08, .025), M.white));
    [[-.26, .3, .5], [-.12, .14, .78], [-.12, -.02, .78]].forEach(([x, y, w]) => {
      const l = mesh(slab(w, .085, .04, .042, .018), M.sky); l.position.set(x + w / 2 - .26, y, .035); paper.add(l);
    });
    const pb = .04, pocket = mesh(puff(rpoly([[-W / 2 + pb, -H / 2 + pb], [W / 2 - pb, -H / 2 + pb], [W / 2 - pb, H / 2 - .02 - pb], [0, -.02 - pb * 1.4], [-W / 2 + pb, H / 2 - .02 - pb]], .1), .1, pb), M.white);
    pocket.position.z = Z1;
    flapPivot = new THREE.Group(); flapPivot.position.set(0, H / 2 - .03, Z1);
    const flap = mesh(ppoly([[-W / 2, 0], [W / 2, 0], [0, -.66]], .14, .08, .035), M.white);
    flapPivot.add(flap);
    seal = new THREE.Group();
    seal.add(mesh(disc(.26, .14), M.blue));
    const arr = mesh(puff(rpoly([[-.1, -.105], [.135, 0], [-.1, .105], [-.025, 0]], .022), .06, .016), M.white);   // 종이비행기 기호
    arr.position.set(.014, -.004, .08); arr.rotation.z = .5; arr.scale.set(1.25, 1.25, 1); seal.add(arr);
    seal.position.set(0, -.08, Z1 + .1);
    envFly.add(back, paper, pocket, flapPivot, seal);
    envFly.position.y = .82;
    env.add(envFly);
  }

  /* 고지서 검증 — 옅은 하늘색 서류에 파란 줄이 차례로 써지고, 파란 체크 배지가 톡 튀어나온다(doc 아이콘의 짜임) */
  const doc = new THREE.Group(), rows = [];
  let badge;
  {
    const pg = new THREE.Group();
    pg.add(mesh(slab(1.18, 1.46, .2, .17, .07), M.pale));
    const line = (x, y, w) => { const g = slab(w, .13, .08, .065, .03); g.translate(w / 2, 0, 0); const o = mesh(g, M.blue); o.position.set(x, y, .12); pg.add(o); return o; };
    const dot = (x, y) => { const o = mesh(slab(.15, .15, .08, .06, .03), M.blue); o.position.set(x + .075, y, .12); pg.add(o); return o; };
    rows.push([null, line(-.42, .46, .84)]);
    [.2, -.03, -.26].forEach((y, i) => rows.push([dot(-.42, y), line(-.18, y, [.5, .4, .32][i])]));
    badge = new THREE.Group();
    badge.add(mesh(disc(.3, .17), M.blue));
    const ck = stroke([[-.12, .0], [-.035, -.085], [.13, .085]], .036, M.white);
    ck.position.z = .085; ck.scale.z = .7; badge.add(ck);
    badge.position.set(.4, -.56, .2);
    pg.add(badge);
    pg.position.y = .86;
    doc.add(pg);
  }

  const SHAPES = [bars, env, doc];
  const FACE = [-.32, -.12, -.16];
  SHAPES.forEach((g, i) => { g.rotation.y = FACE[i]; g.scale.setScalar(.001); g.visible = false; stage.add(g); });

  /* ── 움직임 ─────────────────────────────────────── */
  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  const eio = (x) => { x = clamp01(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const eout = (x) => 1 - Math.pow(1 - clamp01(x), 3);
  const back = (x, c = 1.7) => { x = clamp01(x); const q = x - 1; return 1 + (c + 1) * q * q * q + c * q * q; };
  const onRow = () => Math.max(0, [...document.querySelectorAll('.cyc-row')].findIndex((r) => r.classList.contains('is-on')));
  let cur = onRow(), prev = -1, shownAt = performance.now(), hideAt = 0;
  let live = false, raf = 0, seen = false;
  const t0 = performance.now();
  let rx = 0, ry = 0, rxT = 0, ryT = 0;

  function show(i) {
    if (i === cur) return;
    prev = cur; hideAt = performance.now(); cur = i; shownAt = hideAt + 260;
  }
  function animShape(i, t) {
    if (i === 0) {
      barM.forEach((m, k) => { m.scale.y = Math.max(.02, back((t - .25 - k * .22) / .8, 1.3)) * (1 + .03 * Math.sin((t - 1.5) * 1.3 - k * .9) * clamp01(t - 1.5)); });   // 다 차오른 뒤엔 숨 쉬듯 조금씩
    } else if (i === 1) {
      const p = eio((t - .15) / .8);                                 // 내역서가 위에서 봉투 안으로
      paper.position.set(0, .66 * (1 - p) - .09, 0);
      const f = eio((t - 1.0) / .6);                                 // 덮개가 앞으로 넘어와 닫힌다
      flapPivot.rotation.x = Math.PI * (1 - f);
      flapPivot.position.z = -.1 + .17 * f + (f > 0 && f < 1 ? Math.sin(f * Math.PI) * .25 : 0);
      const s = back((t - 1.55) / .5, 2);                            // 보내기 배지
      seal.scale.setScalar(Math.max(.001, s)); seal.visible = s > .002;
      const go = eio((t - 2.1) / 1.1);                               // 앞으로 둥실 — 보낸다
      envFly.position.set(.1 * go, .82 + .1 * go, .12 * go);
      envFly.rotation.set(-.06 * go, 0, .1 * Math.sin(go * Math.PI) * .6 + .05 * go);
    } else {
      rows.forEach(([d, l], k) => {
        const s = t - .2 - k * .26;
        if (d) d.scale.setScalar(Math.max(.001, back(s / .4)));
        l.scale.setScalar(Math.max(.001, back((s - .08) / .45, 1.2)));
      });
      const b = back((t - 1.4) / .6, 2);
      badge.scale.setScalar(Math.max(.001, b));
      badge.rotation.y = (1 - eout((t - 1.4) / .7)) * -1.2;
    }
  }

  function render(now) {
    const t = (now - t0) / 1000;
    SHAPES.forEach((g, i) => {
      let s = 0;
      if (i === cur) s = reduce ? 1 : (now < shownAt ? 0 : back((now - shownAt) / 650, 1.4));
      else if (i === prev && !reduce) s = 1 - eio((now - hideAt) / 260);
      g.visible = s > .002; g.scale.setScalar(Math.max(.001, s));
    });
    animShape(cur, reduce ? 9 : Math.max(0, (now - shownAt) / 1000));
    rx += (rxT - rx) * .08; ry += (ryT - ry) * .08;
    const lift = reduce ? 0 : Math.sin(t * 2 * Math.PI / 5) * .05;   // 5초에 한 번 둥실
    stage.position.y = lift;
    stage.rotation.set(rx, ry + (reduce ? 0 : Math.sin(t * 2 * Math.PI / 9) * .14), 0);
    const k = 1 - lift * 2;                                          // 떠오르면 그림자가 작고 옅어진다
    shadow.scale.set(2.0 * k, 1.5 * k, 1); shadow.material.opacity = .3 * k;
    renderer.render(scene, cam);
  }
  function frame() { render(performance.now()); if (live && !reduce) raf = requestAnimationFrame(frame); }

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

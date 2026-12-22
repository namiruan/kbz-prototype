/* 순환 섹션 오른쪽 — 단계 오브젝트(Blender 렌더 프레임)를 차례로 재생한다
 *
 * 안면인식 히어로(face-attendance-2027-hero.js)의 오브젝트와 같은 재질 키트 · 조명으로 렌더했다 — 모두 무광 클레이.
 * 모델 · 움직임: docs/visual/blender/cyc_bars.py · cyc_env.py · cyc_doc.py 와 anim_obj.py(OBJ=cyc_*)
 *   출역 집계: 흰 받침의 홈에서 막대 셋이 차례로 솟아 살짝 넘쳤다가 자리를 잡는다
 *   신고 대행: 내역서가 봉투에 들어가고, 뒷면에서 이어진 뚜껑이 위 가장자리에서 접혀 덮이고, 보내기 배지가 붙는다
 *   고지서 검증: 서류 줄이 왼쪽부터 써지고, 파란 체크 배지가 돌며 붙는다
 * 프레임은 67장(30fps · 2.2초)을 10×7칸 판 한 장으로 묶었다. 다 돌면 같은 마지막 모습의 큰 정지 그림으로 바꿔 또렷하게 선다.
 * 단계(cyc:step)가 바뀌면 앞 오브젝트가 살짝 가라앉으며 사라지고, 새 오브젝트가 처음부터 재생된다.
 * 움직임 줄이기면 지금 단계의 정지 그림만 선다. 그림을 못 불러오면 아무것도 그리지 않는다.
 * ?cyt=초 를 붙이면 재생 중 그 시각에 멈춘다(검수용).
 */
const host = document.getElementById('cycSym');
const cyc = document.getElementById('cycle');
if (host && cyc) init();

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


function init() {
  const DIR = 'images/card-reader/cycle/', V = '?v=1';
  const SPR = { cols: 10, rows: 7, n: 67, fps: 30 };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const q = /[?&]cyt=([\d.]+)/.exec(location.search), fixT = q ? parseFloat(q[1]) : null;
  // 한 단계 = 판(움직이는 동안) + 정지 그림(다 돈 뒤). 같은 자리에 겹쳐 둔다
  const shots = ['bars', 'env', 'doc'].map((n) => {
    const box = document.createElement('div'); box.className = 'cyc-shot';
    const spr = document.createElement('div'); spr.className = 'cyc-spr';
    spr.style.backgroundImage = 'url(' + DIR + n + '-sheet.webp' + V + ')';
    const img = new Image(); img.className = 'cyc-still'; img.alt = ''; img.src = DIR + n + '.webp' + V;
    box.append(spr, img); host.appendChild(box);
    // 판을 미리 풀어 둔다 — 처음 재생 때 비어 보이지 않게
    const pre = new Image(); pre.src = DIR + n + '-sheet.webp' + V;
    return { box, spr, ready: pre.decode ? pre.decode().catch(() => {}) : Promise.resolve() };
  });

  const onRow = () => Math.max(0, [...document.querySelectorAll('.cyc-row')].findIndex((r) => r.classList.contains('is-on')));
  let cur = -1, t0 = 0, raf = 0, live = false;

  function frame(s, t) {
    const f = Math.min(SPR.n - 1, Math.max(0, Math.floor(t * SPR.fps)));
    s.spr.style.backgroundPosition = (f % SPR.cols / (SPR.cols - 1) * 100).toFixed(3) + '% ' + (Math.floor(f / SPR.cols) / (SPR.rows - 1) * 100).toFixed(3) + '%';
    s.box.classList.toggle('is-done', f === SPR.n - 1);   // 다 돌면 정지 그림으로
    return f === SPR.n - 1;
  }
  function tick(now) {
    raf = 0;
    if (cur < 0) return;
    const done = frame(shots[cur], fixT != null ? fixT : (now - t0) / 1000);
    if (!done && fixT == null) raf = requestAnimationFrame(tick);
  }
  function show(i) {
    if (i === cur) return;
    shots.forEach((s, k) => { s.box.classList.toggle('is-off', k === cur); s.box.classList.toggle('is-on', k === i); });
    cur = i;
    const s = shots[i];
    cancelAnimationFrame(raf); raf = 0;
    if (reduce) { frame(s, 99); return; }
    frame(s, 0);
    s.ready.then(() => { if (cur === i) { t0 = performance.now(); raf = requestAnimationFrame(tick); } });
  }

  cyc.addEventListener('cyc:step', (e) => { if (live) show(e.detail); });
  // 처음 보일 때 지금 단계부터 재생한다
  new IntersectionObserver((es) => {
    live = es[0].isIntersecting;
    if (live && cur < 0) show(onRow());
  }).observe(host);
  host.classList.add('is-3d');
}

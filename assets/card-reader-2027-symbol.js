/* 순환 섹션 오른쪽 — 단계 오브젝트(Blender 렌더 프레임)를 차례로 재생한다
 *
 * 안면인식 히어로(face-attendance-2027-hero.js)의 오브젝트와 같은 재질 키트 · 조명으로 렌더했다 — 모두 무광 클레이.
 * 모델 · 움직임: docs/visual/blender/cyc_bars.py · cyc_env.py · cyc_doc.py 와 anim_obj.py(OBJ=cyc_*)
 *   출역 집계: 흰 받침의 홈에서 막대 셋이 차례로 솟아 살짝 넘쳤다가 자리를 잡는다
 *   신고 대행: 내역서가 봉투에 들어가고, 뒷면에서 이어진 뚜껑이 위 가장자리에서 접혀 덮이고, 보내기 배지가 붙는다
 *   고지서 검증: 서류 줄이 왼쪽부터 써지고, 파란 체크 배지가 돌며 붙는다
 * 영상(1024px · 30fps · 2.2초)은 한 화면 위에 색(알파를 곱해 둔 색), 아래에 알파를 담은 H.264 다(docs/visual/blender/pack_cycle.py).
 * 투명 영상을 모든 브라우저에서 틀 수 있는 길이 이것뿐이라, WebGL 로 둘을 합쳐 캔버스 한 장에 그린다.
 * 영상을 못 틀면(아이폰 저전력 모드 · WebGL 없음) 같은 마지막 모습의 정지 그림(1280px)으로 바꿔 선다.
 * 다 돈 뒤에도 멈추지 않고 렌더 끝의 카메라 속도를 이어받아 천천히 계속 다가간다.
 * 단계(cyc:step)가 바뀌면 앞 오브젝트는 그 움직임을 이어 가며 사라지고, 새 오브젝트가 겹쳐 처음부터 재생된다.
 * 움직임 줄이기면 지금 단계의 정지 그림만 선다. 그림을 못 불러오면 아무것도 그리지 않는다.
 * ?cyt=초 를 붙이면 영상을 그 시각에 멈춘다(검수용).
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
  const DIR = 'images/card-reader/cycle/', V = '?v=4';
  const NAMES = ['bars', 'env', 'doc'];
  // 렌더는 카메라가 다가가는 속도를 다 죽이지 않고 끝난다(anim_obj.py TAIL=.15 → 끝 속도 .38 × .15 / 2.2 ≈ 2.6%/초).
  // 다 돈 뒤에는 그 속도를 이어받아 천천히 계속 다가간다 — 점점 느려지되 멈추지 않는다(TAU 초 시상수)
  const DRIFT = .026, TAU = 2.6, FADE_IN = .4, FADE_OUT = .55;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const q = /[?&]cyt=([\d.]+)/.exec(location.search), fixT = q ? parseFloat(q[1]) : null;
  const onRow = () => Math.max(0, [...document.querySelectorAll('.cyc-row')].findIndex((r) => r.classList.contains('is-on')));
  let cur = -1;

  /* 정지 그림 — 움직임 줄이기 · 영상을 못 틀 때. 바뀔 때 앞 그림은 서서히 사라지고 새 그림이 겹쳐 선다 */
  let stills = null;
  function stillMode() {
    if (stills) return;
    stills = NAMES.map((n) => {
      const img = new Image(); img.className = 'cyc-still'; img.alt = ''; img.src = DIR + n + '.webp' + V;
      host.appendChild(img); return img;
    });
    if (gl) gl.canvas.remove();
    if (cur >= 0) stills[cur].classList.add('is-on');
  }
  function showStill(i) { stills.forEach((im, k) => { im.classList.toggle('is-off', k === cur && k !== i); im.classList.toggle('is-on', k === i); }); }

  /* 영상 — WebGL 로 위(색) · 아래(알파)를 합친다 */
  const cv = document.createElement('canvas'); cv.className = 'cyc-gl';
  const gl = reduce ? null : cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
  let prog, uS, uO, uT;
  if (gl) try {
    const vs = 'attribute vec2 p;uniform float uS;varying vec2 uv;void main(){gl_Position=vec4(p,0.,1.);uv=vec2(p.x*.5,-p.y*.5)/uS+.5;}';
    const fs = 'precision mediump float;varying vec2 uv;uniform sampler2D uT;uniform float uO;' +
      'void main(){if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)discard;' +
      'vec3 c=texture2D(uT,vec2(uv.x,uv.y*.5)).rgb;float a=texture2D(uT,vec2(uv.x,.5+uv.y*.5)).r;' +
      'gl_FragColor=vec4(min(c,vec3(a)),a)*uO;}';                       // 알파를 곱해 둔 색 — 압축으로 a 를 넘는 값만 자른다
    const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw 0; return o; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw 0;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    uS = gl.getUniformLocation(prog, 'uS'); uO = gl.getUniformLocation(prog, 'uO'); uT = gl.getUniformLocation(prog, 'uT');
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  } catch (e) { prog = null; }
  if (!prog) { stillMode(); }

  const shots = prog ? NAMES.map((n) => {
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.preload = 'auto';
    v.className = 'cyc-vid'; v.src = DIR + n + '.mp4' + V; host.appendChild(v);
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, val]) => gl.texParameteri(gl.TEXTURE_2D, k, val));
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    return { v, tex, has: false, on: false, o: 0, endAt: 0, offAt: 0 };
  }) : [];
  if (prog) host.appendChild(cv);

  function upload(s) {
    if (s.v.readyState < 2) return;
    gl.bindTexture(gl.TEXTURE_2D, s.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s.v);
    s.has = true;
  }
  let raf = 0, live = false, last = 0;
  function draw(now) {
    raf = 0;
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    const w = Math.round(host.clientWidth * Math.min(devicePixelRatio || 1, 2.5));
    if (w && cv.width !== w) { cv.width = cv.height = w; gl.viewport(0, 0, w, w); }
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    // 사라지는 것부터, 지금 단계를 맨 위에
    shots.map((s, k) => k).sort((a, b) => (a === cur) - (b === cur)).forEach((k) => {
      const s = shots[k], v = s.v;
      if (!s.on && s.o <= 0) return;
      const ended = v.ended || (v.duration && v.currentTime >= v.duration - .02);
      if (!v.paused || !s.has || fixT != null) upload(s);
      if (ended && !s.endAt) s.endAt = now;
      if (s.on) { if (s.has) s.o = Math.min(1, s.o + dt / FADE_IN); } else s.o = Math.max(0, s.o - dt / FADE_OUT);
      const d = s.endAt ? (now - s.endAt) / 1000 : 0;               // 다 돈 뒤 지난 시간 — 그만큼 천천히 더 다가간다
      gl.bindTexture(gl.TEXTURE_2D, s.tex);
      gl.uniform1f(uS, 1 + DRIFT * TAU * (1 - Math.exp(-d / TAU)));
      gl.uniform1f(uO, s.o < 1 && s.on ? 1 - Math.pow(1 - s.o, 3) : s.o);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
    if (live) raf = requestAnimationFrame(draw);
  }
  function loop() { if (!raf && live && prog && !stills) { last = 0; raf = requestAnimationFrame(draw); } }

  function show(i) {
    if (i === cur) return;
    if (stills) { showStill(i); cur = i; return; }
    if (cur >= 0) shots[cur].on = false;            // 앞 단계는 움직임을 이어 가며 사라진다
    cur = i;
    const s = shots[i];
    s.on = true; s.o = 0; s.endAt = 0; s.has = false;
    const v = s.v;
    if (fixT != null) { v.currentTime = fixT; v.addEventListener('seeked', () => { s.has = false; }, { once: true }); return loop(); }
    try { v.currentTime = 0; } catch (e) {}
    const p = v.play();
    if (p && p.catch) p.catch(() => { stillMode(); showStill(cur); });   // 자동재생이 막혔다(저전력 모드 등)
    loop();
  }

  cyc.addEventListener('cyc:step', (e) => show(e.detail));
  // 보일 때만 그린다. 처음 보일 때 지금 단계부터 재생한다
  new IntersectionObserver((es) => {
    live = es[0].isIntersecting;
    if (live && cur < 0) show(onRow());
    if (live) loop();
  }).observe(host);
  host.classList.add('is-3d');
}

/* 안면인식 단말기 장 · 한 흐름 왼쪽 — 지금 묶음의 오브젝트(Blender 렌더 영상)를 재생한다
 *
 * 퇴직공제 장(card-reader-2027-symbol.js)의 순환 오브젝트와 같은 재질 키트 · 조명 · 재생 방식이고, 오브젝트만 이 장의 것이다.
 * 모델 · 움직임: docs/visual/blender/cyc_face.py · cyc_crew.py · cyc_slip.py 와 anim_obj.py(OBJ=cyc_*)
 *   현장에서: 얼굴형이 다른 안전모 근로자 셋(동그라미 · 네모 · 달걀형)이 차례로 스캔 모서리에 잡혀 체크 배지가 붙는다
 *   관리자는: 받침 위 근로자 셋이 솟고 위 반원 게이지가 왼쪽부터 찬다(업무 · 휴게 칸 색 구분)
 *   김반장 3.0에서: 명세서 줄이 써지고 동전이 떨어져 튕긴 뒤, 명세서가 종이비행기로 날아간다
 * 셋 모두 3.6초(anim_obj.py DUR).
 * 영상은 위(알파를 곱해 둔 색) · 아래(알파) H.264 (docs/visual/blender/pack_cycle.py, OBJS · OUTDIR) — WebGL 로 합쳐 캔버스 한 장에 그린다.
 * 묶음(fd:step, face-attendance-day.js)이 바뀌면 앞 오브젝트는 사라지고 새 오브젝트가 처음부터 재생된다.
 * 영상을 못 틀면 마지막 모습의 정지 그림, 움직임 줄이기면 정지 그림만.
 */
const host = document.getElementById('fdSym');
if (host) init();

function init() {
  const DIR = 'images/face-attendance/flow/', V = '?v=2';
  const NAMES = ['face', 'crew', 'slip'];
  // 렌더는 카메라가 다가가는 속도를 다 죽이지 않고 끝난다(anim_obj.py TAIL=.15 → 끝 속도 .38 × .15 / 2.2 ≈ 2.6%/초).
  // 다 돈 뒤에는 그 속도를 이어받아 천천히 계속 다가간다 — 점점 느려지되 멈추지 않는다(TAU 초 시상수)
  const DRIFT = .026, TAU = 2.6, FADE_IN = .4, FADE_OUT = .55;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const q = /[?&]cyt=([\d.]+)/.exec(location.search), fixT = q ? parseFloat(q[1]) : null;
  const onRow = () => Math.max(0, [...document.querySelectorAll('#fdDay > .fd-dy')].findIndex((r) => r.classList.contains('is-cur')));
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
    if (cur >= 0 && shots[cur]) { shots[cur].on = false; shots[cur].wait = false; }   // 앞 단계는 움직임을 이어 가며 사라진다
    cur = i;
    const s = shots[i];
    s.on = true; s.o = 0; s.endAt = 0; s.has = false;
    const v = s.v;
    if (!live && fixT == null) { s.wait = true; return; }   // 아직 화면 밖 — 보이는 순간 처음부터 튼다(미리 다 돌아 멈춘 채로 보이지 않게)
    s.wait = false;
    if (fixT != null) { v.currentTime = fixT; v.addEventListener('seeked', () => { s.has = false; }, { once: true }); return loop(); }
    try { v.currentTime = 0; } catch (e) {}
    const p = v.play();
    if (p && p.catch) p.catch(() => { stillMode(); showStill(cur); });   // 자동재생이 막혔다(저전력 모드 등)
    loop();
  }

  host.addEventListener('fd:step', (e) => show(e.detail));
  // 보일 때만 그린다. 처음 보일 때 지금 단계부터 재생한다
  new IntersectionObserver((es) => {
    live = es[0].isIntersecting;
    if (live && cur < 0) show(onRow());
    else if (live && cur >= 0 && shots[cur] && shots[cur].wait) { const k = cur; cur = -1; show(k); }
    if (live) loop();
  }).observe(host);
  host.classList.add('is-3d');
}

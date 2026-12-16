/* 순환 섹션 — 디지털 점 화면 속 액체 유리
 *
 * three.js 없이 WebGL 셰이더 하나로 그린다. 모양은 메시가 아니라 거리장(SDF)이라,
 * 한 모양에서 다음 모양으로 바뀔 때 두 거리장을 섞어 녹아내리듯 이어진다.
 *   한 바퀴 시작: 김반장 심볼(바닥 판 · 흰 「)」 · 노란 「C」 — images/card-reader/kbz-symbol.svg 와 같은 구성)
 *   출역 집계: 받침 위 막대 셋이 차례로 차오른다
 *   신고 대행: 종이비행기가 흔들리며 날고 바람 줄이 뒤로 스친다
 *   고지서 검증: 문서에 줄이 차례로 써지고 체크 동전이 튀어나온다
 *
 * 그리는 법(두 번)
 *   1) 칸 화면 — 점 하나 크기(3.2 CSS px)의 칸마다 광선을 하나 쏘아 액체 유리를 찾는다.
 *      몸은 비치고 가장자리만 하늘색 · 청록 · 라벤더로 빛난다(프레넬)
 *   2) 점 화면 — 칸마다 둥근 점 하나로 다시 찍고, 흐린 사본으로 빛 번짐을 얹는다.
 *      한 바퀴마다 · 처음 보일 때 · 누를 때 심볼 자리에서 점 빛 고리가 섹션 끝까지 퍼진다.
 * 캔버스는 섹션 전체를 덮는 바탕(.cyc-gl)이고, 모양은 #cycSym 자리에 맞춰 그린다.
 * WebGL 이 없으면 평면 심볼(img)이 남는다. 움직임 줄이기면 심볼 한 장면만 그린다.
 */
const host = document.getElementById('cycSym');
const cyc = document.getElementById('cycle');
const sec = host && host.closest('.cyc-sec');
if (host && cyc && sec) { try { init(); } catch (e) { /* 평면 심볼이 남는다 */ } }

function init() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas');
  cv.className = 'cyc-gl'; cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return;

  const VS = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }';

  /* ── 1) 칸 화면: 액체 유리 ───────────────────────── */
  const MARCH = `
precision highp float;
uniform float uCell;        // 칸 하나 = CSS px
uniform vec3 uStage;        // 모양 자리: 가운데 x, y(아래에서), 한 변(CSS px)
uniform float uTime, uPulse, uMix;
uniform float uA, uB, uTA, uTB;   // 앞 · 뒤 모양 번호와 각자 나온 뒤 흐른 시간
uniform vec2 uRot;          // 기울기(위아래) · 돌림(좌우)

const float PI = 3.14159265;
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float sdRBox(vec3 p, vec3 b, float r){ vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
float sdCap(vec3 p, vec3 a, vec3 b, float r){ vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.); return length(pa - ba * h) - r; }
float sdCylZ(vec3 p, float r, float h){ vec2 d = abs(vec2(length(p.xy), p.z)) - vec2(r, h); return min(max(d.x, d.y), 0.) + length(max(d, 0.)) - .015; }
float dot2(vec3 v){ return dot(v, v); }
float udTri(vec3 p, vec3 a, vec3 b, vec3 c){
  vec3 ba = b - a, pa = p - a, cb = c - b, pb = p - b, ac = a - c, pc = p - c, nor = cross(ba, ac);
  return sqrt((sign(dot(cross(ba, nor), pa)) + sign(dot(cross(cb, nor), pb)) + sign(dot(cross(ac, nor), pc)) < 2.)
    ? min(min(dot2(ba * clamp(dot(ba, pa) / dot2(ba), 0., 1.) - pa), dot2(cb * clamp(dot(cb, pb) / dot2(cb), 0., 1.) - pb)), dot2(ac * clamp(dot(ac, pc) / dot2(ac), 0., 1.) - pc))
    : dot(nor, pa) * dot(nor, pa) / dot2(nor));
}
float back(float x){ x = clamp(x, 0., 1.); float c = 2.2, q = x - 1.; return 1. + (c + 1.) * q * q * q + c * q * q; }
float eout(float x){ x = clamp(x, 0., 1.); float q = 1. - x; return 1. - q * q * q; }

// 원호 관 — (−z, y) 면에 그린 호. x = .22 에 선다. 반지름 r, 굵기 w, 각 a0..a1
float arc(vec3 p, float cx, float cy, float r, float w, float a0, float a1){
  vec2 q = vec2(-p.z - cx, p.y - .5 - cy);
  float am = .5 * (a0 + a1), hw = .5 * (a1 - a0);
  float da = mod(atan(q.y, q.x) - am + PI, 2. * PI) - PI;
  if (abs(da) <= hw) return length(vec2(length(q) - r, p.x - .22)) - w;
  float ae = da > 0. ? a1 : a0;
  return length(p - vec3(.22, cy + r * sin(ae) + .5, -(cx + r * cos(ae)))) - w;
}

// 모양마다 거리와 재질(0 하늘 · 1 흰 · 2 금)
vec2 symbol(vec3 p){
  p.xz = rot(.6) * p.xz;
  vec2 r = vec2(sdRBox(p - vec3(0., -.02, 0.), vec3(.6, .07, .6), .12), 0.);
  float y = arc(p, .28, 0., .49, .095, 52. * PI / 180., 308. * PI / 180.);
  if (y < r.x) r = vec2(y, 2.);
  float w = arc(p, -.95, -.02, .615, .065, -46. * PI / 180., 46. * PI / 180.);
  if (w < r.x) r = vec2(w, 1.);
  return r;
}
vec2 bars(vec3 p, float t){
  p.xz = rot(-PI / 4.) * p.xz;          // 막대가 화면 가로로 늘어선다
  vec2 r = vec2(sdRBox(p - vec3(0., .05, 0.), vec3(.75, .05, .31), .05), 0.);
  for (int i = 0; i < 3; i++) {
    float k = float(i), H = .5 + k * .29;
    float h = max(.04, back((t - .15 - k * .22) / .7)) * H * (1. + sin(t * 2. + k) * .03);
    float d = sdRBox(p - vec3((k - 1.) * .42, .1 + h * .5, 0.), vec3(.15, h * .5, .15), .06);
    if (d < r.x) r = vec2(d, i == 2 ? 1. : 0.);
  }
  return r;
}
vec2 plane(vec3 p, float t){
  p.xz = rot(-PI / 4.) * p.xz;          // 화면 오른쪽으로 난다
  vec3 f = vec3(sin(t * 1.3) * .14, .5 + sin(t * 2.6) * .07, sin(t * .9) * .08);
  vec3 q = (p - f) / 1.4;
  float ds = 1e3;
  for (int i = 0; i < 6; i++) {          // 바람 줄 — 뒤로 스치며 늘었다 준다
    float k = float(i), ph = fract(t * 1.9 + k / 6.);
    vec3 c = vec3(.1 - ph * 1.5, (mod(k, 3.) - 1.) * .14 + (k > 2.5 ? .05 : -.04), (mod(k, 2.) > .5 ? 1. : -1.) * (.12 + mod(k, 3.) * .1));
    float L = sin(ph * PI) * .33 + .001;
    ds = min(ds, sdCap(q, c - vec3(L, 0., 0.), c + vec3(L, 0., 0.), .012));
  }
  vec2 r = vec2(ds * 1.4, 0.);
  q.yz = rot(-(cos(t * 1.3) * .32)) * q.yz;
  q.xy = rot(-(sin(t * 2.6) * .12 + .06)) * q.xy;
  vec3 N = vec3(.62, 0., 0.), L = vec3(-.5, .06, .46), R = vec3(-.5, .06, -.46), C = vec3(-.4, 0., 0.), K = vec3(-.46, -.2, 0.);
  float d = (min(min(udTri(q, N, L, C), udTri(q, N, C, R)), udTri(q, N, C, K)) - .022) * 1.4;
  if (d < r.x) r = vec2(d, 1.);
  return r;
}
vec2 docu(vec3 p, float t){
  p.xz = rot(-PI / 4.) * p.xz;          // 앞면이 화면을 본다
  p -= vec3(0., .6, 0.);
  p.yz = rot(.12) * p.yz;
  vec2 r = vec2(sdRBox(p, vec3(.42, .54, .045), .06), 0.);
  for (int i = 0; i < 3; i++) {
    float k = float(i), W = k == 1. ? .44 : (k == 0. ? .56 : .5);
    float s = max(.01, eout((t - .3 - k * .35) / .45)) * W;
    float d = sdRBox(p - vec3(-.3 + s * .5, .33 - k * .17, .07), vec3(s * .5, .028, .02), .02);
    if (d < r.x) r = vec2(d, 1.);
  }
  float c = max(.01, back((t - 1.55) / .55));
  vec3 cp = (p - vec3(.3, -.42, .11)) / c;
  cp.xz = rot((1. - clamp((t - 1.55) / .55, 0., 1.)) * 3.2) * cp.xz;
  float dc = sdCylZ(cp, .19, .035) * c;
  if (dc < r.x) r = vec2(dc, 2.);
  float dk = min(sdCap(cp, vec3(-.085, 0., .06), vec3(-.025, -.06, .06), .022), sdCap(cp, vec3(-.025, -.06, .06), vec3(.095, .075, .06), .022)) * c;
  if (dk < r.x) r = vec2(dk, 1.);
  return r;
}
vec2 shape(vec3 p, float id, float t){
  if (id < .5) return symbol(p);
  if (id < 1.5) return bars(p, t);
  if (id < 2.5) return plane(p, t);
  return docu(p, t);
}
float wave(vec3 p, float t){ return sin(p.x * 3.1 + t * .9) * sin(p.y * 2.6 - t * .7) * sin(p.z * 2.9 + t * .6); }
vec2 map(vec3 p){
  p -= vec3(0., .45, 0.);
  p.yz = rot(-uRot.x) * p.yz; p.xz = rot(-uRot.y) * p.xz;
  p += vec3(0., .45, 0.);
  // 출렁임 — 겉면이 느린 물결로 일렁이고, 바뀔 때 크게
  float wob = wave(p, uTime) * .03 + wave(p * 1.7, uTime * 1.3) * .012;
  wob *= 1. + uPulse * 3. + sin(uMix * PI) * 4.;
  vec2 a = shape(p, uA, uTA);
  if (uMix <= 0.) return vec2(a.x + wob, a.y);
  vec2 b = shape(p, uB, uTB);
  float m = uMix * uMix * (3. - 2. * uMix);
  return vec2(mix(a.x, b.x, m) + wob - sin(uMix * PI) * .05, m < .5 ? a.y : b.y);
}
vec3 nrm(vec3 p){ vec2 e = vec2(.004, 0.); return normalize(vec3(map(p + e.xyy).x - map(p - e.xyy).x, map(p + e.yxy).x - map(p - e.yxy).x, map(p + e.yyx).x - map(p - e.yyx).x)); }

void main(){
  vec2 px = gl_FragCoord.xy * uCell;                // CSS px(아래에서)
  vec2 uv = (px - uStage.xy) / (uStage.z * .5);
  if (abs(uv.x) > 1.2 || abs(uv.y) > 1.2) { gl_FragColor = vec4(0.); return; }
  vec3 ta = vec3(0., .5, 0.), ro = ta + normalize(vec3(4.1, 3.2, 4.1)) * 6.62;
  vec3 fw = normalize(ta - ro), rt = normalize(cross(fw, vec3(0., 1., 0.))), up = cross(rt, fw);
  vec3 rd = normalize(fw + (uv.x * rt + uv.y * up) * tan(radians(12.5)));
  // 둘레 공 밖이면 건너뛴다
  vec3 oc = ro - ta; float bq = dot(oc, rd), hq = bq * bq - dot(oc, oc) + 1.7 * 1.7;
  if (hq < 0.) { gl_FragColor = vec4(0.); return; }
  float t = max(0., -bq - sqrt(hq)), tmax = -bq + sqrt(hq);
  vec2 h = vec2(1.); bool hit = false;
  for (int i = 0; i < 80; i++) {
    h = map(ro + rd * t);
    if (h.x < .002) { hit = true; break; }
    t += h.x * .9;
    if (t > tmax) break;
  }
  vec3 col = vec3(0.);
  if (hit) {
    vec3 p = ro + rd * t, n = nrm(p);
    float f = pow(1. - abs(dot(n, -rd)), 1.7);
    float hh = dot(n, vec3(.6, .3, .7)) * 1.4 + uTime * .18 + p.y * 1.2;
    vec3 iri = mix(vec3(.45, .82, .98), vec3(.42, .95, .9), .5 + .5 * sin(hh * 6.283));
    iri = mix(iri, vec3(.76, .66, 1.), pow(.5 + .5 * cos(hh * 4.3 + 1.1), 3.) * .6);
    vec3 tint = h.y > 1.5 ? vec3(1., .82, .2) : (h.y > .5 ? vec3(1.) : vec3(.37, .7, .93));
    vec3 body = h.y > 1.5 ? vec3(.35, .28, .05) : vec3(.04, .2, .45);
    vec3 rim = mix(tint, iri, h.y > 1.5 ? .25 : .55);
    float sp = pow(max(dot(reflect(rd, n), normalize(vec3(.3, 1., .5))), 0.), 24.);
    col = body * .55 + rim * f * 1.9 + vec3(pow(f, 5.) * .7 + sp * .5);
  }
  gl_FragColor = vec4(col, 1.);
}`;

  /* ── 2) 점 화면 ───────────────────────────────── */
  const DOTS = `
precision highp float;
uniform sampler2D tC; uniform vec2 uCells; uniform float uCell, uDpr;
uniform vec3 uRing;          // 가운데 x, y(아래에서, CSS px), 진행 0..1(없으면 −1)
uniform float uFar;
void main(){
  vec2 px = gl_FragCoord.xy / uDpr;
  vec2 g = px / uCell, id = floor(g) + .5, f = fract(g) - .5;
  vec3 c = texture2D(tC, id / uCells).rgb;
  float dt = smoothstep(.5, .26, length(f));
  vec3 col = c * dt * 1.3 + c * .06;
  vec2 u = g / uCells, o = 2.5 / uCells;      // 빛 번짐
  vec3 bl = texture2D(tC, u + vec2(o.x, 0.)).rgb + texture2D(tC, u - vec2(o.x, 0.)).rgb + texture2D(tC, u + vec2(0., o.y)).rgb + texture2D(tC, u - vec2(0., o.y)).rgb;
  bl += .6 * (texture2D(tC, u + o * 2.).rgb + texture2D(tC, u - o * 2.).rgb + texture2D(tC, u + vec2(o.x, -o.y) * 2.).rgb + texture2D(tC, u + vec2(-o.x, o.y) * 2.).rgb);
  col += bl * .09;
  if (uRing.z >= 0.) {                          // 빛 고리 — 섹션 끝까지 점을 밝히며 퍼진다
    float e = 1. - pow(1. - uRing.z, 2.2), r = e * uFar * 1.05;
    float q = (length(id * uCell - uRing.xy) - r) / 60.;
    float b = exp(-q * q * 1.4) * pow(1. - uRing.z, 1.2) * (q > 0. ? 1. : .5);
    col += vec3(.5, .85, 1.) * b * dt * .75;
  }
  float a = clamp(max(col.r, max(col.g, col.b)), 0., 1.);
  gl_FragColor = vec4(min(col, vec3(1.)), a);
}`;

  function prog(fs) {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]].forEach(([k, src]) => {
      const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    });
    gl.bindAttribLocation(p, 0, 'a');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); }
    return { p, u };
  }
  const PM = prog(MARCH), PD = prog(DOTS);       // 실패하면 init 이 멈추고 평면 심볼이 남는다
  sec.prepend(cv);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture(), fb = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));

  const CELL = 3.2;
  let W = 1, H = 1, dpr = 1, cw = 1, ch = 1;

  /* ── 움직임 ─────────────────────────────────────── */
  let live = false, raf = 0, t0 = performance.now(), ringAt = -9e9, pulse = 0;
  let A = 0, B = 0, aAt = t0, bAt = t0, mixAt = -9e9, want = 0, wantAt = 0, lapUntil = 0;
  let rx = 0, ry = 0, rxT = 0, ryT = 0, spin = 0, spinT = 0, drag = null;
  const MIX = 900;
  function go(i, delay) { want = i; wantAt = performance.now() + (delay || 0); }
  function ring() { if (!reduce) ringAt = performance.now(); }

  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = sec.clientWidth; H = sec.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cw = Math.ceil(W / CELL); ch = Math.ceil(H / CELL);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cw, ch, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    if (!live) draw(performance.now());
  }

  function draw(now) {
    const t = (now - t0) / 1000;
    // 다음 모양으로 녹아 넘어간다
    let m = mixAt > 0 ? (now - mixAt) / MIX : -1;
    if (m >= 1) { A = B; aAt = bAt; mixAt = -9e9; m = -1; }
    if (m < 0 && want !== A && now >= wantAt) { B = want; bAt = now; mixAt = now; m = 0; }
    pulse *= .95;
    rx += (rxT - rx) * .08; ry += (ryT - ry) * .08; spin += (spinT - spin) * .06;
    const sway = reduce ? 0 : Math.sin(t * .3) * .18;
    const sr = sec.getBoundingClientRect(), hr = host.getBoundingClientRect();
    const sx = hr.left + hr.width / 2 - sr.left, sy = H - (hr.top + hr.height / 2 - sr.top), side = hr.width;

    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.viewport(0, 0, cw, ch);
    gl.useProgram(PM.p);
    const u = PM.u;
    gl.uniform1f(u.uCell, CELL);
    gl.uniform3f(u.uStage, sx, sy, side);
    gl.uniform1f(u.uTime, reduce ? 0 : t); gl.uniform1f(u.uPulse, pulse);
    gl.uniform1f(u.uMix, m < 0 ? 0 : m);
    gl.uniform1f(u.uA, A); gl.uniform1f(u.uB, B);
    gl.uniform1f(u.uTA, reduce ? 9 : (now - aAt) / 1000); gl.uniform1f(u.uTB, (now - bAt) / 1000);
    gl.uniform2f(u.uRot, rx, ry + spin + sway);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(PD.p);
    const d = PD.u;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(d.tC, 0);
    gl.uniform2f(d.uCells, cw, ch);
    gl.uniform1f(d.uCell, CELL); gl.uniform1f(d.uDpr, dpr);
    const rt = (now - ringAt) / 1900;
    gl.uniform3f(d.uRing, sx, sy, rt >= 0 && rt <= 1 ? rt : -1);
    gl.uniform1f(d.uFar, Math.hypot(Math.max(sx, W - sx), Math.max(sy, H - sy)));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function frame(now) { draw(now); if (live && !reduce) raf = requestAnimationFrame(frame); }

  // 단계 n(0 출역 집계 · 1 신고 대행 · 2 고지서 검증) → 모양 n+1. 한 바퀴를 새로 돌면 심볼로 돌아와 잠시 머문다
  let pend = 0;
  cyc.addEventListener('cyc:lap', () => { ring(); if (reduce) return; go(0); lapUntil = performance.now() + 1700; });
  cyc.addEventListener('cyc:step', (e) => {
    if (reduce) return;
    const now = performance.now(), n = e.detail;
    clearTimeout(pend);
    if (now < lapUntil) pend = setTimeout(() => go(n + 1), lapUntil - now);
    else go(n + 1);
  });

  if (!reduce) {
    cyc.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || drag) return;
      const r = host.getBoundingClientRect();
      ryT = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 300)) * .3;
      rxT = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / 240)) * .12;
    });
    cyc.addEventListener('pointerleave', () => { rxT = ryT = 0; });
    host.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, s: spinT, moved: false }; host.setPointerCapture(e.pointerId); });
    host.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 4) drag.moved = true;
      spinT = drag.s + dx * .012; spin = spinT;
    });
    const end = () => { if (!drag) return; if (!drag.moved) { ring(); pulse = 1; } drag = null; };
    host.addEventListener('pointerup', end);
    host.addEventListener('pointercancel', end);
  }

  let seen = false;
  new IntersectionObserver((es) => {
    live = es[0].isIntersecting;
    if (live && !seen) {                     // 처음엔 심볼로 시작해, 지금 단계의 모양으로 넘어간다
      seen = true; ring();
      if (!reduce) {
        const rows = [...document.querySelectorAll('.cyc-row')];
        const k = Math.max(0, rows.findIndex((r) => r.classList.contains('is-on')));
        lapUntil = performance.now() + 2200;
        clearTimeout(pend); pend = setTimeout(() => go(k + 1), 2200);
      }
    }
    cancelAnimationFrame(raf);
    if (live && !reduce) raf = requestAnimationFrame(frame);
  }, { threshold: 0.05 }).observe(sec);

  size();
  new ResizeObserver(size).observe(sec);
  draw(performance.now());
  host.classList.add('is-3d');
}

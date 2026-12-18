/* 안면인식 출퇴근관리 히어로 — 3D 오브젝트 일곱 개 (초안)
 *
 * 김반장 소개서 3D(블루 광택 클레이)와 같은 말투. 형태 도우미 · 재질 · 조명은
 * card-reader-2027-symbol.js 에서 옮겨 왔다. 오브젝트마다 제 부품이 따로 움직인다.
 *   phone  유리 휴대폰 — 꺾쇠가 조여들고, 스캔선이 훑고, ✓ 배지
 *   clock  둥근 시계 — 06:53 → 07:00 딸깍, 출근 칩 / 17:00 으로 돌고 퇴근 칩
 *   tokens 얼굴 · 휴대폰 · GPS 핀 — 차례로 떨어져 누운 판 위 한 줄로
 *   blocks 공수 블록 — 1.0 은 다섯 칸, 0.8 은 네 칸까지 쌓인다
 *   shield 네 조각 방패 — 사방에서 날아와 맞물리고 ✓
 *   sign   계약서와 펜 — 펜이 서명을 그리고 카카오 노랑 점
 *   pay    급여봉투 — 덮개가 열리고 명세서가 올라오고 ₩ 동전이 튄다
 * 쓰는 법: <div class="fh3d" data-obj="phone"></div>. 칸마다 캔버스를 하나씩 단다.
 * 움직임 줄이기면 동작이 끝난 한 장면을 멈춰 그린다. 화면 밖이면 그리지 않는다.
 */
const hosts = [...document.querySelectorAll('.fh3d[data-obj]')];
if (hosts.length) init().catch((e) => console.error(e));

async function init() {
  const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 재질 ── */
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
    deep: clay('#1D58B8', { roughness: .26, clearcoat: 1, clearcoatRoughness: .1 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#CFE6FF', transmission: 1, thickness: .5, roughness: .12, ior: 1.4, attenuationColor: '#7FB2F0', attenuationDistance: 1.6, clearcoat: 1, clearcoatRoughness: .08 }),
    chrome: new THREE.MeshPhysicalMaterial({ color: '#D9DDE6', metalness: 1, roughness: .2, clearcoat: .6 }),
    kakao: clay('#FEE500', { roughness: .3, clearcoat: 1 })   // 카카오 요소에만 노랑
  };

  /* ── 형태 도우미 ── */
  function rrect(w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
    s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
    return s;
  }
  function rpoly(pts, r) {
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
  function smooth(g) {
    const p = g.attributes.position, n = g.attributes.normal, acc = new Map(), key = (i) => `${Math.round(p.getX(i) * 1e4)},${Math.round(p.getY(i) * 1e4)},${Math.round(p.getZ(i) * 1e4)}`;
    for (let i = 0; i < p.count; i++) { const k = key(i), a = acc.get(k) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); acc.set(k, a); }
    for (let i = 0; i < p.count; i++) { const a = acc.get(key(i)), L = Math.hypot(a[0], a[1], a[2]) || 1; n.setXYZ(i, a[0] / L, a[1] / L, a[2] / L); }
    return g;
  }
  function puff(s, d, b) {
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 8, curveSegments: 24 });
    g.translate(0, 0, -(d - 2 * b) / 2);
    return smooth(g);
  }
  function slab(w, h, d, r, b) { b = b == null ? Math.min(d * .45, r * .9) : b; return puff(rrect(w - 2 * b, h - 2 * b, Math.max(.005, r - b)), d, b); }
  function ppoly(pts, r, d, b) {
    const c = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]);
    const q = pts.map(([x, y]) => { const dx = x - c[0], dy = y - c[1], L = Math.hypot(dx, dy) || 1; return [x - dx / L * b * 1.4, y - dy / L * b * 1.4]; });
    return puff(rpoly(q, Math.max(.005, r - b)), d, b);
  }
  function pillar(w, dp, h, r, b) { const g = slab(w, dp, h, r, b); g.rotateX(-Math.PI / 2); g.translate(0, h / 2, 0); return g; }
  function mesh(g, m) { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; }
  function disc(r, d) {
    const e = d / 2, pts = [new THREE.Vector2(0, -e)];
    for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + Math.PI * i / 12; pts.push(new THREE.Vector2(r - e + Math.cos(a) * e, Math.sin(a) * e)); }
    pts.push(new THREE.Vector2(0, e));
    const g = new THREE.LatheGeometry(pts, 64); g.rotateX(Math.PI / 2);
    return g;
  }
  function stroke(pts, r, m) {
    const g = new THREE.Group(), V = pts.map(([x, y]) => new THREE.Vector3(x, y, 0));
    for (let i = 0; i < V.length - 1; i++) g.add(mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V[i], V[i + 1]), 2, r, 16, false), m));
    V.forEach((v) => { const s = mesh(new THREE.SphereGeometry(r, 16, 12), m); s.position.copy(v); g.add(s); });
    return g;
  }
  // 글자 판 — 앞면에 얹는 투명 평면. 글자는 캔버스로 그린다
  function label(text, w, h, color, px) {
    const c = document.createElement('canvas'), k = 512 / w; c.width = 512; c.height = Math.round(h * k);
    const x = c.getContext('2d');
    x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = `800 ${Math.round(px * k)}px "Pretendard Variable", Pretendard, "Apple SD Gothic Neo", sans-serif`;
    x.fillText(text, 256, c.height / 2 + 2);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  }
  function chip(text, w) {
    const g = new THREE.Group();
    g.add(mesh(slab(w, .34, .14, .17, .06), M.blue));
    const l = label(text, w - .1, .3, '#ffffff', .17); l.position.z = .075; g.add(l);
    return g;
  }
  function check(m, s = 1) { return stroke([[-.12 * s, 0], [-.035 * s, -.085 * s], [.13 * s, .085 * s]], .036 * s, m); }
  function badge(r) {                                                  // 파란 원판 + 흰 ✓
    const g = new THREE.Group();
    g.add(mesh(disc(r, r * .55), M.blue));
    const c = check(M.white, r / .3); c.position.z = r * .28; c.scale.z = .7; g.add(c);
    return g;
  }
  function face() {                                                    // 안전모 쓴 얼굴 토큰(앞면 +z)
    const g = new THREE.Group();
    g.add(mesh(disc(.3, .14), M.white));
    const hat = mesh(new THREE.SphereGeometry(.27, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), M.blue);
    hat.position.set(0, .06, 0); hat.scale.set(1, .82, .62); g.add(hat);
    const brim = mesh(slab(.66, .08, .2, .04, .03), M.blue); brim.position.set(0, .06, .02); g.add(brim);
    [-.1, .1].forEach((x) => { const e = mesh(new THREE.SphereGeometry(.032, 14, 10), M.deep); e.position.set(x, -.07, .075); e.scale.z = .5; g.add(e); });
    const sm = mesh(new THREE.TorusGeometry(.07, .015, 8, 24, Math.PI), M.deep); sm.position.set(0, -.15, .072); sm.rotation.z = Math.PI; g.add(sm);
    return g;
  }

  /* ── 움직임 도우미 ── */
  const c01 = (x) => Math.min(1, Math.max(0, x));
  const eio = (x) => { x = c01(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const eout = (x) => 1 - Math.pow(1 - c01(x), 3);
  const back = (x, c = 1.7) => { x = c01(x); const q = x - 1; return 1 + (c + 1) * q * q * q + c * q * q; };
  const bounce = (x) => { x = c01(x); const n = 7.5625, d = 2.75;
    if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375; return n * (x -= 2.625 / d) * x + .984375; };
  const sc = (o, s) => { o.scale.setScalar(Math.max(.001, s)); o.visible = s > .002; };

  /* ── 오브젝트 일곱 ── 각각 { g, L(주기 초), hold(멈춤 장면의 시각), run(t) } */
  const BUILD = {
    phone() {
      const g = new THREE.Group();
      g.add(mesh(slab(1.15, 1.95, .2, .24, .08), M.glass));
      const scr = mesh(slab(.95, 1.62, .06, .14, .025), M.white); scr.position.z = .08; g.add(scr);
      const notch = mesh(slab(.3, .06, .04, .03, .015), M.pale); notch.position.set(0, .86, .1); g.add(notch);
      const f = face(); f.position.set(0, .2, .14); f.scale.setScalar(.95); g.add(f);
      const br = new THREE.Group(); br.position.set(0, .2, .16);
      [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([sx, sy]) => {
        const s = stroke([[.37 * sx, .2 * sy], [.37 * sx, .37 * sy], [.2 * sx, .37 * sy]], .03, M.blue); br.add(s);
      });
      g.add(br);
      const scan = mesh(slab(.74, .045, .03, .02, .01), M.sky); scan.position.z = .26; g.add(scan);
      const bar = mesh(slab(.62, .14, .05, .07, .02), M.pale); bar.position.set(0, -.5, .12); g.add(bar);
      const bd = badge(.2); bd.position.set(.38, -.12, .28); g.add(bd);
      g.position.y = 1.0; g.rotation.y = -.28;
      return { g, L: 4.6, hold: 3, run(t) {
        const close = eout(t / .6);
        br.scale.setScalar(1.45 - .45 * close);
        const s = c01((t - .6) / 1.0), sweep = Math.sin(s * Math.PI);    // 위 → 아래 → 위
        scan.visible = s > 0 && s < 1; scan.position.y = .55 - .72 * sweep;
        sc(bd, back((t - 1.65) / .5, 2) * (1 - eio((t - 4.2) / .3)));
        bar.material = t > 1.65 && t < 4.3 ? M.sky : M.pale;
      } };
    },

    clock() {
      const g = new THREE.Group();
      const rim = mesh(disc(.86, .3), M.blue); rim.position.z = -.06; g.add(rim);
      g.add(mesh(disc(.76, .26), M.white));
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2, big = i % 3 === 0;
        const d = mesh(slab(big ? .07 : .05, big ? .16 : .08, .05, .025, .015), big ? M.blue : M.pale);
        d.position.set(Math.sin(a) * .6, Math.cos(a) * .6, .14); d.rotation.z = -a; g.add(d);
      }
      const hg = slab(.1, .4, .05, .05, .018); hg.translate(0, .16, 0);
      const mg = slab(.07, .58, .05, .035, .015); mg.translate(0, .24, 0);
      const hh = mesh(hg, M.deep), mh = mesh(mg, M.blue); hh.position.z = .17; mh.position.z = .21; g.add(hh, mh);
      const cap = mesh(disc(.07, .08), M.deep); cap.position.z = .25; g.add(cap);
      [-1, 1].forEach((s) => {
        const b = mesh(new THREE.SphereGeometry(.2, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), M.blue);
        b.position.set(.52 * s, .72, -.04); b.rotation.z = -.55 * s; g.add(b);
        const ft = mesh(new THREE.SphereGeometry(.09, 18, 12), M.sky); ft.position.set(.48 * s, -.8, -.04); g.add(ft);
      });
      const cIn = chip('07:00 출근', 1.05), cOut = chip('17:00 퇴근', 1.05);
      [cIn, cOut].forEach((c) => { c.position.set(.62, -.55, .42); c.rotation.y = -.1; g.add(c); });
      g.position.y = 1.0; g.rotation.y = -.22;
      const setT = (min) => { mh.rotation.z = -min / 60 * Math.PI * 2; hh.rotation.z = -((min / 60) % 12) / 12 * Math.PI * 2; };
      return { g, L: 6.4, hold: 2.4, run(t) {
        let m = 413;                                                    // 06:53
        if (t > .7) m = 413 + 7 * back((t - .7) / .45, 2.4);            // 07:00 딸깍
        if (t > 3.0) m = 420 + 600 * eio((t - 3.0) / 1.1);              // 17:00 으로
        if (t > 5.7) m = 1020 - 607 * eio((t - 5.7) / .6);              // 다음 바퀴를 위해 되돌린다
        setT(m);
        sc(cIn, back((t - 1.1) / .45, 2) * (1 - eio((t - 2.8) / .25)));
        sc(cOut, back((t - 4.15) / .45, 2) * (1 - eio((t - 5.6) / .25)));
      } };
    },

    tokens() {
      const g = new THREE.Group();
      const board = mesh(pillar(2.3, 1.1, .14, .22, .06), M.white); g.add(board);
      const row = mesh(pillar(2.0, .42, .05, .2, .02), M.sky); row.position.y = .13; g.add(row);
      const pin = new THREE.Group();
      { const top = mesh(new THREE.SphereGeometry(.24, 32, 20), M.blue); top.position.y = .58; pin.add(top);
        const tip = mesh(new THREE.ConeGeometry(.2, .38, 32), M.blue); tip.rotation.x = Math.PI; tip.position.y = .33; pin.add(tip);
        const hole = mesh(disc(.09, .06), M.white); hole.position.set(0, .6, .22); pin.add(hole); }
      const ph = new THREE.Group();
      { const b = mesh(slab(.4, .7, .12, .09, .04), M.blue); b.position.y = .39; ph.add(b);
        const s = mesh(slab(.32, .54, .04, .06, .015), M.white); s.position.set(0, .4, .06); ph.add(s); }
      const fc = new THREE.Group();
      { const f = face(); f.position.y = .42; f.scale.setScalar(1.05); fc.add(f); }
      const T = [fc, ph, pin];
      T.forEach((o, i) => { o.position.x = (i - 1) * .7; o.position.z = .05; g.add(o); });
      g.position.y = .15; g.rotation.y = -.18;
      return { g, L: 5, hold: 2.6, run(t) {
        T.forEach((o, i) => {
          const s = t - .2 - i * .32;
          o.position.y = .13 + 2.4 * (1 - bounce(s / .75));
          o.visible = s > 0 && t < 4.55;
          const out = eio((t - 4.2) / .35); o.scale.setScalar(Math.max(.001, 1 - out));
        });
        const rs = eout((t - 1.75) / .5) * (1 - eio((t - 4.3) / .3)); row.scale.set(Math.max(.001, rs), 1, 1); row.visible = rs > .01;
      } };
    },

    blocks() {
      const g = new THREE.Group();
      g.add(mesh(pillar(1.9, 1.0, .2, .26, .08), M.white));
      const cols = [[-.42, [M.pale, M.sky, M.sky, M.blue, M.blue]], [.42, [M.pale, M.sky, M.sky, M.blue]]];
      const B = [];
      cols.forEach(([x, ms], ci) => ms.forEach((m, k) => {
        const b = mesh(pillar(.5, .5, .2, .1, .06), m); b.userData = { x, y: .2 + k * .22, k, ci }; g.add(b); B.push(b);
      }));
      B.sort((a, b) => a.userData.k - b.userData.k || a.userData.ci - b.userData.ci);
      const bd = badge(.17); bd.position.set(-.42, 1.62, .1); g.add(bd);
      g.position.y = .1; g.rotation.y = -.35;
      return { g, L: 5.6, hold: 3.6, run(t) {
        B.forEach((b, i) => {
          const s = t - .2 - i * .2, u = b.userData;
          b.position.set(u.x, u.y + 1.1 * (1 - bounce(s / .6)), 0);
          b.visible = s > 0;
          b.scale.setScalar(Math.max(.001, 1 - eio((t - 5.0) / .35)));
        });
        sc(bd, back((t - 2.3) / .45, 2) * (1 - eio((t - 4.9) / .3)));
      } };
    },

    shield() {
      const g = new THREE.Group(), gap = .035;
      const Q = [
        [[-.8, .92], [-gap, .92], [-gap, .1], [-.8, .1]],
        [[gap, .92], [.8, .92], [.8, .1], [gap, .1]],
        [[-.8, .1 - 2 * gap], [-gap, .1 - 2 * gap], [-gap, -.9], [-.42, -.6], [-.74, -.22]],
        [[gap, .1 - 2 * gap], [.8, .1 - 2 * gap], [.74, -.22], [.42, -.6], [gap, -.9]]
      ];
      const ms = [M.blue, M.sky, M.deep, M.blue], from = [[-1.2, 1, .4], [1.2, 1, .4], [-1.2, -.9, .4], [1.2, -.9, .4]];
      const P = Q.map((pts, i) => { const o = mesh(ppoly(pts, .12, .3, .07), ms[i]); g.add(o); return o; });
      const ck = stroke([[-.32, .06], [-.08, -.2], [.36, .3]], .075, M.white); ck.position.z = .2; ck.scale.z = .6; g.add(ck);
      g.position.y = 1.05; g.rotation.y = -.25;
      return { g, L: 5, hold: 3, run(t) {
        P.forEach((o, i) => {
          const s = back((t - .2 - i * .18) / .55, 1.3), out = eio((t - 4.4) / .4);
          o.position.set(from[i][0] * (1 - s) + from[i][0] * out, from[i][1] * (1 - s) + from[i][1] * out, from[i][2] * (1 - s));
          o.rotation.z = (1 - s) * (i % 2 ? -.6 : .6);
          o.scale.setScalar(Math.max(.001, Math.min(1, s * 1.2) * (1 - out)));
        });
        // 다 맞물리면 한 번 눌렸다 편다
        const k = Math.sin(c01((t - 1.05) / .25) * Math.PI) * .05; g.scale.set(1 + k, 1 - k, 1);
        sc(ck, back((t - 1.4) / .45, 2) * (1 - eio((t - 4.2) / .25)));
      } };
    },

    sign() {
      const g = new THREE.Group(), paper = new THREE.Group();
      paper.add(mesh(slab(1.3, 1.65, .08, .1, .03), M.white));
      [[.55, .62], [.4, .9], [.25, .9], [.1, .7]].forEach(([y, w]) => { const l = mesh(slab(w, .07, .04, .035, .015), M.sky); l.position.set(-.48 + w / 2, y, .045); paper.add(l); });
      const tl = mesh(slab(.5, .1, .04, .05, .015), M.blue); tl.position.set(-.23, .72, .045); paper.add(tl);
      const line = mesh(slab(.9, .02, .02, .01, .005), M.pale); line.position.set(0, -.5, .045); paper.add(line);
      const curve = new THREE.CatmullRomCurve3([[-.42, -.38], [-.3, -.18], [-.22, -.42], [-.1, -.2], [0, -.44], [.08, -.26], [.12, -.4], [.24, -.32], [.38, -.36]].map(([x, y]) => new THREE.Vector3(x, y, .06)));
      const tube = new THREE.TubeGeometry(curve, 160, .022, 10, false);
      const sig = mesh(tube, M.deep); paper.add(sig);
      const per = 10 * 6, total = tube.index.count;
      const dot = mesh(new THREE.SphereGeometry(.07, 24, 16), M.kakao); dot.position.set(.5, -.36, .08); paper.add(dot);
      const pen = new THREE.Group();
      { const body = mesh(new THREE.CylinderGeometry(.06, .06, .8, 28), M.blue); body.position.y = .5; pen.add(body);
        const capm = mesh(new THREE.CylinderGeometry(.065, .065, .22, 28), M.white); capm.position.y = .86; pen.add(capm);
        const end = mesh(new THREE.SphereGeometry(.065, 20, 12), M.white); end.position.y = .97; pen.add(end);
        const cone = mesh(new THREE.ConeGeometry(.06, .16, 28), M.chrome); cone.rotation.x = Math.PI; cone.position.y = .02; pen.add(cone);
        pen.rotation.set(.35, 0, -.5); }
      paper.add(pen);
      paper.rotation.x = -1.05; paper.position.y = .35; g.add(paper);
      g.rotation.y = -.25;
      const tip = new THREE.Vector3();
      return { g, L: 5.4, hold: 3.4, run(t) {
        const p = eio((t - .5) / 1.7), out = eio((t - 4.6) / .4);
        tube.setDrawRange(0, Math.floor(total * p / per) * per * (out > 0 ? 0 : 1));
        curve.getPoint(Math.max(.001, p), tip);
        const lift = t < .5 ? (1 - eout(t / .5)) * .5 : (t > 2.2 ? eout((t - 2.2) / .5) * .5 : 0);
        pen.position.set(tip.x, tip.y, tip.z + lift);
        if (t > 2.2) pen.position.x = tip.x + eout((t - 2.2) / .5) * .3;
        sc(dot, back((t - 2.4) / .4, 2.2) * (1 - out));
      } };
    },

    pay() {
      const g = new THREE.Group(), env = new THREE.Group();
      const W = 1.6, H = 1.08, Z0 = -.07, Z1 = .07;
      const backp = mesh(slab(W - .05, H - .05, .1, .12, .04), M.pale); backp.position.z = Z0;
      const slip = new THREE.Group();
      slip.add(mesh(slab(1.22, 1.0, .06, .08, .025), M.white));
      [[.28, .5], [.12, .8], [-.04, .8], [-.2, .6]].forEach(([y, w]) => { const l = mesh(slab(w, .075, .04, .037, .016), M.sky); l.position.set(-.46 + w / 2, y, .035); slip.add(l); });
      const won = new THREE.Group(); won.add(mesh(disc(.15, .08), M.blue)); const wl = label('₩', .22, .22, '#ffffff', .19); wl.position.z = .045; won.add(wl);
      won.position.set(.38, .26, .05); slip.add(won);
      const pb = .04, pocket = mesh(puff(rpoly([[-W / 2 + pb, -H / 2 + pb], [W / 2 - pb, -H / 2 + pb], [W / 2 - pb, H / 2 - .02 - pb], [0, -.02 - pb * 1.4], [-W / 2 + pb, H / 2 - .02 - pb]], .1), .1, pb), M.white);
      pocket.position.z = Z1;
      const flapPivot = new THREE.Group(); flapPivot.position.set(0, H / 2 - .03, Z1);
      flapPivot.add(mesh(ppoly([[-W / 2, 0], [W / 2, 0], [0, -.66]], .14, .08, .035), M.blue));
      const coin = new THREE.Group();
      coin.add(mesh(disc(.25, .1), M.chrome));
      [1, -1].forEach((s) => { const l = label('₩', .3, .3, '#2B6FD6', .26); l.position.z = .05 * s; if (s < 0) l.rotation.y = Math.PI; coin.add(l); });
      env.add(backp, slip, pocket, flapPivot, coin);
      env.position.y = .75; g.add(env); g.rotation.y = -.2;
      return { g, L: 6.2, hold: 3.2, run(t) {
        const open = eio((t - .3) / .5) * (1 - eio((t - 5.3) / .5));
        flapPivot.rotation.x = Math.PI * .92 * open;
        flapPivot.position.z = Z1 - .13 * open;
        const up = eio((t - .8) / .8) * (1 - eio((t - 4.8) / .6));
        slip.position.set(0, -.12 + .78 * up, 0);
        const c = c01((t - 1.7) / .9);
        coin.position.set(.55 + .45 * eout(c), .3 + .75 * Math.sin(c * Math.PI * .85), .3);
        coin.rotation.y = c * Math.PI * 2;
        sc(coin, (c > 0 ? 1 : 0) * (1 - eio((t - 4.6) / .3)));
      } };
    }
  };

  /* ── 바닥 그림자 텍스처 ── */
  const shImg = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.55)'); gr.addColorStop(.7, 'rgba(255,255,255,.15)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return c;
  })();

  let frozen = null;                                                  // 검수 캡처용 — 시각을 멈춰 그린다
  /* ── 칸마다 무대 하나 ── */
  const views = hosts.map((host) => {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setClearColor(0xcfe5f8, 0);
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(24, 1, .1, 60);
    cam.position.set(1.8, 2.4, 6.6); cam.lookAt(0, .92, 0);
    {
      const pm = new THREE.PMREMGenerator(renderer), room = new THREE.Scene();
      room.add(new THREE.Mesh(new THREE.BoxGeometry(12, 12, 12), new THREE.MeshBasicMaterial({ color: 0xdcebf9, side: THREE.BackSide })));
      [[-3.5, 4.5, 3, 5, .3, 4, 4.2], [4, 2.5, 3, .3, 3, 3, 1.8], [0, -5, 0, 8, .2, 8, 1.0], [-4.5, 1, -2, .3, 3, 4, 1.4], [1, 3, 5, 3, 2, .3, 1.6]].forEach(([x, y, z, w, h, d, k]) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k * 1.03) }));
        m.position.set(x, y, z); room.add(m);
      });
      scene.environment = pm.fromScene(room, .08).texture; pm.dispose();
    }
    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(-3.2, 6, 3.4); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6;
    key.shadow.bias = -.0006; key.shadow.normalBias = .02;
    Object.assign(key.shadow.camera, { left: -2.4, right: 2.4, top: 2.6, bottom: -2.4, near: 1, far: 16 });
    scene.add(key, new THREE.HemisphereLight(0xffffff, 0xc4dbf2, .7));
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shImg), transparent: true, opacity: .3, depthWrite: false, color: 0x2f6fbf }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -.02; scene.add(shadow);
    const stage = new THREE.Group(); scene.add(stage);
    const obj = BUILD[host.dataset.obj](); stage.add(obj.g);
    const v = { host, renderer, scene, cam, stage, shadow, obj, live: false, t0: performance.now(), rx: 0, ry: 0, rxT: 0, ryT: 0 };
    const size = () => { const w = host.clientWidth || 1, h = host.clientHeight || w; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); draw(v, performance.now()); };
    new ResizeObserver(size).observe(host); size();
    new IntersectionObserver((es) => { v.live = es[0].isIntersecting; }).observe(host);
    if (!reduce) {
      host.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const r = host.getBoundingClientRect();
        v.ryT = ((e.clientX - r.left) / r.width - .5) * .34; v.rxT = ((e.clientY - r.top) / r.height - .5) * .2; });
      host.addEventListener('pointerleave', () => { v.rxT = v.ryT = 0; });
    }
    host.classList.add('is-3d');
    return v;
  });

  function draw(v, now) {
    const T = frozen != null ? frozen : (now - v.t0) / 1000, o = v.obj;
    o.run(reduce ? o.hold : T % o.L);
    v.rx += (v.rxT - v.rx) * .08; v.ry += (v.ryT - v.ry) * .08;
    const lift = reduce ? 0 : Math.sin(T * 2 * Math.PI / 5) * .05;
    v.stage.position.y = lift;
    v.stage.rotation.set(v.rx, v.ry + (reduce ? 0 : Math.sin(T * 2 * Math.PI / 9) * .1), 0);
    const k = 1 - lift * 2;
    v.shadow.scale.set(2.3 * k, 1.6 * k, 1); v.shadow.material.opacity = .3 * k;
    v.renderer.render(v.scene, v.cam);
  }
  // 바깥에서 시각을 정해 그릴 수 있게(검수 캡처용)
  window.__fh3d = { at(sec) { frozen = sec; views.forEach((v) => draw(v, 0)); }, play() { frozen = null; } };
  if (reduce) return;
  (function loop(now) { views.forEach((v) => { if (v.live) draw(v, now); }); requestAnimationFrame(loop); })(performance.now());
}

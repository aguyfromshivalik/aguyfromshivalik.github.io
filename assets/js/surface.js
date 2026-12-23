/*
 * From three atoms to a surface to a collision: _includes/surface_player.liquid on the Research page.
 *
 * THE SURFACE is a model of HeLiH+ with the atoms on a line, He - Li - H. It is not the published fitted surface.
 * V = V(LiHe+) + V(LiH+) + V(HeH) + V(dipoles), zero when all three atoms are far apart.
 *   - Pairs: Morse curves (well depth, bond length and width from Table 4.5 of the PhD thesis, assets/pdf/thesis.pdf).
 *     For the two ions they pass smoothly into the long-range formula of Eq. 4.9 with the values of Table 4.3. The switch
 *     has the form of Eq. 4.8, but sits closer in, because a Morse curve dies off too soon.
 *     Table 4.5 lists the widths as LiHe+ 0.7716 and LiH+ 1.10856. They are used the other way round here: only then do
 *     the zero-point energy and the turning points of LiH+ in the same table come out.
 *   - Dipoles: Li+ induces a dipole in He and one in H. On a line they repel each other: 2 a(He) a(H) / (r1^2 r2^2 (r1+r2)^3).
 * Nothing is adjusted to three-atom results. Check against the thesis (this model / thesis):
 *   deepest point       -0.2048 / -0.2038 eV at 3.648, 4.204 / 3.636, 4.192 bohr  (Table 4.11)
 *   zero-point energy of LiH+         0.0246 / 0.0253 eV                          (Table 4.5)
 *   turning points of LiH+            3.72, 4.93 / 3.73, 4.91 bohr                (Table 4.5)
 *   He + LiH+ -> LiHe+ + H costs      0.0485 / 0.0475 eV                          (Section 4.3.3)
 *   He + LiH+ can break up from       0.1080 / 0.1072 eV                          (Figure 4.20)
 *
 * THE POINTS are the 23 x 23 geometries of the short-range grid in Table 4.1 (180 degrees), with energies from the model.
 * THE FIT is a real one, made here: linear least squares with Aguado-Paniagua terms, for orders 1 to 6.
 * THE MOTION is classical: Hamilton's equations for the two distances, with the masses of Table 4.5, solved with the
 * velocity Verlet method in steps of 10 atomic units (0.24 fs). The total energy stays constant within about 0.1 meV. The bond starts
 * with its zero-point energy at a chosen moment of its vibration, the atom starts 18 bohr away.
 *
 * Atomic units inside, eV and femtoseconds on the screen.
 */
(function () {
  "use strict";
  const root = document.querySelector("[data-surface]");
  if (!root) return;

  /* ---------- Physics ---------- */
  const EV = 27.211386;
  const FS = 0.02418884;
  const ME = 1822.888486;
  const HE = 4.00150609431 * ME;
  const LI = 7.01435769687 * ME;
  const H = 1.00727645232 * ME;
  const MU1 = (HE * LI) / (HE + LI);
  const MU2 = (H * LI) / (H + LI);

  // A pair: depth, bond length, width, long-range terms [power, coefficient, ...], centre and half-width of the switch.
  // Leaves the energy in pv and the slope in pd.
  let pv = 0;
  let pd = 0;
  function bond(D, re, a, far, R0, w) {
    return function (R) {
      const x = Math.exp(-a * (R - re));
      pv = D * (x * x - 2 * x);
      pd = 2 * D * a * (x - x * x);
      if (R <= R0 - w) return;
      let L = 0;
      let dL = 0;
      for (let i = 0; i < far.length; i += 2) {
        const t = far[i + 1] / Math.pow(R, far[i]);
        L -= t;
        dL += (far[i] * t) / R;
      }
      if (R >= R0 + w) {
        pv = L;
        pd = dL;
        return;
      }
      const u = (Math.PI * (R - R0)) / (2 * w);
      const s = 0.5 + 0.5 * Math.sin(u);
      pd = (1 - s) * pd + s * dL + ((0.25 * Math.PI) / w) * Math.cos(u) * (L - pv);
      pv = (1 - s) * pv + s * L;
    };
  }
  const D1 = 2.754888299740748e-3;
  const D2 = 4.871482473865499e-3;
  const RE1 = 3.6339267853;
  const RE2 = 4.1884376875;
  const lihe = bond(D1, RE1, 1.10856, [4, 1.384 / 2, 6, 2.275 / 2, 7, 20.41 / 6, 8, 10.62 / 2 + 37.56 / 24], 6.5, 2.5);
  const lih = bond(D2, RE2, 0.7716, [4, 4.5 / 2, 6, 15 / 2, 7, 159.75 / 6, 8, 131.25 / 2 + 1333.125 / 24], 8, 3);
  const heh = bond(2.070375889575279e-5, 6.6837367473, 0.904839, [], Infinity, 1);

  // Energy in V, slopes along r1 = Li-He and r2 = Li-H in V1 and V2.
  let V = 0;
  let V1 = 0;
  let V2 = 0;
  function potential(r1, r2) {
    lihe(r1);
    V = pv;
    V1 = pd;
    lih(r2);
    V += pv;
    V2 = pd;
    const s = r1 + r2;
    heh(s);
    const t = (2 * 1.384 * 4.5) / (r1 * r1 * r2 * r2 * s * s * s);
    V += pv + t;
    V1 += pd - t * (2 / r1 + 3 / s);
    V2 += pd - t * (2 / r2 + 3 / s);
  }
  function energyAt(r1, r2) {
    potential(r1, r2);
    return V * EV;
  }

  // The two reagent bonds: zero-point energies solved from the pair curves, and the classical period at that energy.
  const BONDS = [
    { pair: lih, mu: MU2, re: RE2, D: D2, zero: 0.0009039134, period: 3664, atom: HE, end: H },
    { pair: lihe, mu: MU1, re: RE1, D: D1, zero: 0.0005700011, period: 5860, atom: H, end: HE },
  ];
  const FAR = 18;
  const DT = 10;
  const KEEP = 4; // keep one step in four for drawing: about 1 fs

  // direction 0: He + LiH+, 1: H + LiHe+. phase: 0 to 1, the moment in the vibration.
  function collide(direction, energy, phase) {
    const b = BONDS[direction];
    const level = b.zero - b.D;
    let lo = b.re - 1.5;
    let hi = b.re;
    for (let i = 0; i < 45; i++) {
      const c = (lo + hi) / 2;
      b.pair(c);
      if (pv > level) lo = c;
      else hi = c;
    }
    let r = hi;
    let p = 0;
    for (let i = Math.round((phase * b.period) / 5); i > 0; i--) {
      b.pair(r);
      p -= 2.5 * pd;
      r += (5 * p) / b.mu;
      b.pair(r);
      p -= 2.5 * pd;
    }
    // The atom flies towards the centre of mass of the bond.
    const mass = (b.atom * (LI + b.end)) / (b.atom + LI + b.end);
    const vr = p / b.mu;
    const vx = -Math.sqrt((2 * energy) / EV / mass) - (b.end / (LI + b.end)) * vr;
    let r1 = direction ? r : FAR;
    let r2 = direction ? FAR : r;
    const u1 = direction ? vr : vx;
    const u2 = direction ? vx : vr;
    const det = 1 / (MU1 * MU2) - 1 / (LI * LI);
    let p1 = (u1 / MU2 + u2 / LI) / det;
    let p2 = (u2 / MU1 + u1 / LI) / det;
    const kinetic = () => (p1 * p1) / 2 / MU1 + (p2 * p2) / 2 / MU2 - (p1 * p2) / LI;
    potential(r1, r2);
    const total = kinetic() + V;
    let drift = 0;
    let path = []; // r1, r2, V in eV, from the first to the last moment on the map, trips off its edge included
    let start = -1;
    let last = 0;
    let finished = false;
    for (let i = 1; i < 100000; i++) {
      p1 -= (DT / 2) * V1;
      p2 -= (DT / 2) * V2;
      r1 += DT * (p1 / MU1 - p2 / LI);
      r2 += DT * (p2 / MU2 - p1 / LI);
      potential(r1, r2);
      p1 -= (DT / 2) * V1;
      p2 -= (DT / 2) * V2;
      if (i % KEEP === 0) {
        drift = Math.max(drift, Math.abs(kinetic() + V - total));
        const here = r1 <= MAX1 && r2 <= MAX2;
        if (here && start < 0) start = i / KEEP;
        if (start >= 0) path.push(r1, r2, V * EV);
        if (here) last = path.length;
      }
      if ((r1 > FAR && (r2 < FAR - 6 || r2 > FAR)) || (r2 > FAR && r1 < FAR - 6)) {
        finished = true;
        break;
      }
    }
    path = path.slice(0, last);
    // What is left of the energy inside each bond decides what came out.
    const w1 = p1 / MU1 - p2 / LI;
    const w2 = p2 / MU2 - p1 / LI;
    lihe(r1);
    const e1 = 0.5 * MU1 * w1 * w1 + pv;
    lih(r2);
    const e2 = 0.5 * MU2 * w2 * w2 + pv;
    const product = r1 > r2 ? (e2 < 0 ? 0 : 2) : e1 < 0 ? 1 : 2; // 0: LiH+, 1: LiHe+, 2: three pieces
    return {
      path: path,
      start: start, // both in kept steps
      count: path.length / 3,
      total: total * EV,
      drift: drift * EV,
      result: !finished ? "open" : product === 2 ? "apart" : product === direction ? "back" : "reacts",
    };
  }

  /* ---------- The grid of points and the fits ---------- */
  const MIN1 = 2.2;
  const MAX1 = 11;
  const MIN2 = 2;
  const MAX2 = 10.8;
  const CAP = 0.25; // eV, where the drawing is cut off
  const FLOOR = -0.52;
  const ORDERS = 6;

  const all = [];
  for (let j = 0; j < 23; j++)
    for (let i = 0; i < 23; i++) {
      const r1 = MIN1 + 0.4 * i;
      const r2 = MIN2 + 0.4 * j;
      all.push([r1, r2, energyAt(r1, r2)]);
    }

  // Aguado-Paniagua variables, r exp(-b r), scaled so that their largest value is 1.
  const rho = (r, b) => b * r * Math.exp(1 - b * r);
  const B1 = 0.9;
  const B2 = 0.65;

  function fit(order) {
    const terms = [];
    for (let i = 0; i <= order; i++) for (let j = 0; i + j <= order; j++) terms.push([i, j]);
    const used = all.filter((p) => p[2] < 1); // the hard wall above 1 eV is left out
    const weight = used.map((p) => (p[2] < 0.1 ? 1 : 0.1 / p[2]));
    const Q = [];
    const R = terms.map(() => new Float64Array(terms.length));
    // Least squares by Gram-Schmidt, done twice for accuracy.
    terms.forEach((term, j) => {
      const q = Float64Array.from(used, (p, n) => weight[n] * Math.pow(rho(p[0], B1), term[0]) * Math.pow(rho(p[1], B2), term[1]));
      for (let pass = 0; pass < 2; pass++)
        for (let i = 0; i < j; i++) {
          let s = 0;
          for (let n = 0; n < q.length; n++) s += Q[i][n] * q[n];
          R[i][j] += s;
          for (let n = 0; n < q.length; n++) q[n] -= s * Q[i][n];
        }
      R[j][j] = Math.hypot(...q);
      Q.push(q.map((v) => v / R[j][j]));
    });
    const c = new Float64Array(terms.length);
    for (let j = terms.length - 1; j >= 0; j--) {
      let s = 0;
      for (let n = 0; n < used.length; n++) s += Q[j][n] * weight[n] * used[n][2];
      for (let i = j + 1; i < terms.length; i++) s -= R[j][i] * c[i];
      c[j] = s / R[j][j];
    }
    const at = function (r1, r2) {
      const x = rho(r1, B1);
      const y = rho(r2, B2);
      let s = 0;
      for (let k = 0; k < terms.length; k++) s += c[k] * Math.pow(x, terms[k][0]) * Math.pow(y, terms[k][1]);
      return s;
    };
    const values = points.map((p) => at(p[0], p[1]));
    const rms = Math.sqrt(points.reduce((s, p, n) => s + (values[n] - p[2]) ** 2, 0) / points.length);
    return { at: at, terms: terms.length, values: values, rms: rms * 1000 };
  }
  const points = all.filter((p) => p[2] <= CAP);

  /* ---------- Page elements ---------- */
  const find = (name) => root.querySelector("[data-" + name + "]");
  const stage = find("stage");
  const glCanvas = find("gl");
  const over = find("over");
  const controls = find("controls");
  const steps = Array.from(find("steps").querySelectorAll("button"));
  const button = controls.querySelector("button");
  const slider = find("position");
  const track = find("track");
  const words = find("words");
  const options = find("options");
  const viewButton = find("view");
  const energyInput = find("energy-input");
  const energyOutput = find("energy");
  const manyButton = find("many");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pen = over.getContext("2d");
  let gl = null;

  function missing() {
    root.classList.add("is-missing");
    find("missing").hidden = false;
    controls.hidden = find("foot").hidden = find("tools").hidden = true;
  }

  /* ---------- State ---------- */
  let step = 0;
  let at = 0; // 0 to 1 within the step
  let playing = false;
  let started = false;
  let visible = false;
  let last = 0;
  let frame = 0;
  let rest = 0; // pause between steps, in ms
  let width = 0;
  let height = 0;
  let dense = 1;
  const colour = {};

  let fits = [];
  let one = null; // the collision on show
  let many = null; // one hundred collisions: { runs, next, ... }, see crowd()
  let speed = 1;
  let zoom = 1;
  let phase = 0.3;
  const VIEW3D = [0.86, 0.5]; // around, up
  const TOP = [-Math.PI / 2, Math.PI / 2 - 0.0001];
  let turn = VIEW3D.slice();
  let shown = VIEW3D.slice();
  let map = 0; // 0: landscape, 1: map
  let mapGoal = 0;

  const ease = (x) => {
    x = Math.min(1, Math.max(0, x));
    return x * x * (3 - 2 * x);
  };
  const minus = (x, digits) => x.toFixed(digits).replace("-", "\u2212");

  /* ---------- WebGL ---------- */
  const programs = {};
  const buffers = {};
  let meshCount = 0;
  let meshR = null;
  let meshPair = "";
  const levels = [];
  const N = 200;

  function program(name, vertex, fragment) {
    const p = gl.createProgram();
    [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ].forEach(([type, source]) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, "#version 300 es\nprecision highp float;\n" + source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    });
    gl.linkProgram(p);
    const u = {};
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) {
      const n = gl.getActiveUniform(p, i).name;
      u[n] = gl.getUniformLocation(p, n);
    }
    programs[name] = { p: p, u: u };
  }

  // World: r1 and r2 to about -1..1, energy upwards.
  const LIFT = 2.3; // height of 1 eV
  const LONG = 1.4; // the Li-He axis is drawn longer, only to fill a wide frame
  const wx = (r1) => ((r1 - 6.6) / 4.4) * LONG;
  const wy = (r2) => (r2 - 6.4) / 4.4;

  function setUp() {
    program(
      "mesh",
      `layout(location=0) in vec2 r; layout(location=1) in vec3 a; layout(location=2) in vec3 b;
      uniform mat4 m; uniform float t, flatten; out float e; out vec2 g, at;
      void main(){ vec3 v = mix(a, b, t); e = v.x; g = v.yz; at = r;
        gl_Position = m * vec4((r.x - 6.6) / 4.4 * ${LONG}, (r.y - 6.4) / 4.4, (flatten > 0.5 ? float(${FLOOR}) : min(e, 1.5)) * ${LIFT}, 1.0); }`,
      `in float e; in vec2 g, at; out vec4 o; uniform vec3 ramp[6], line; uniform float alpha, flatten;
      void main(){ if (e > ${CAP}) discard;
        vec3 n = normalize(vec3(-g.x * ${((LIFT * 4.4) / LONG).toFixed(3)}, -g.y * ${(LIFT * 4.4).toFixed(3)}, 1.0));
        float light = flatten > 0.5 ? 1.0 : 0.74 + 0.34 * max(0.0, dot(n, normalize(vec3(0.45, 0.75, 0.9))));
        float h = pow(clamp((e + 0.205) / 0.455, 0.0, 1.0), 0.72) * 5.0;
        int k = int(min(h, 4.0));
        vec3 c = mix(ramp[k], ramp[k + 1], h - float(k)) * light;
        vec2 grid = at / 0.2, gw = fwidth(grid), gd = abs(fract(grid - 0.5) - 0.5) / max(gw, vec2(1e-5));
        c = mix(c, line, 0.12 * (1.0 - flatten) * (1.0 - smoothstep(0.2, 1.1, min(gd.x, gd.y))) * (1.0 - smoothstep(0.2, 0.45, max(gw.x, gw.y))));
        float s = e / 0.025, w = fwidth(s);
        float d = abs(fract(s - 0.5) - 0.5) / max(w, 1e-5);
        c = mix(c, line, 0.26 * (1.0 - smoothstep(0.4, 1.3, d)) * (1.0 - smoothstep(0.25, 0.6, w)));
        c = mix(c, line, 0.7 * (1.0 - smoothstep(0.6, 1.8, (${CAP} - e) / max(fwidth(e), 1e-6))));
        o = vec4(c * alpha, alpha); }`
    );
    // Lines of any width: each piece is a small rectangle facing the reader.
    program(
      "line",
      `layout(location=0) in vec2 corner; layout(location=1) in vec3 p; layout(location=2) in vec3 q;
      uniform mat4 m; uniform vec2 size; uniform float wide, near, flatten; out float across; out vec2 place;
      void main(){ float z = float(${FLOOR}) * ${LIFT}; place = corner.x < 0.5 ? p.xy : q.xy;
        vec4 a = m * vec4(p.xy, flatten > 0.5 ? z : p.z, 1.0), b = m * vec4(q.xy, flatten > 0.5 ? z : q.z, 1.0);
        vec2 d = (b.xy / b.w - a.xy / a.w) * size; float l = length(d); d = l > 1e-4 ? d / l : vec2(1.0, 0.0);
        vec4 c = corner.x < 0.5 ? a : b; across = corner.y * (wide + 1.0);
        vec2 off = (vec2(-d.y, d.x) * corner.y + d * (corner.x * 2.0 - 1.0) * 0.5) * (wide + 1.0);
        gl_Position = c + vec4(off / size * c.w, -near * c.w, 0.0); }`,
      `in float across; in vec2 place; out vec4 o; uniform vec3 ink; uniform float alpha, wide;
      void main(){ if (max(place.x / ${LONG}, place.y) > 1.001) discard;
        float a = alpha * clamp((wide + 1.0 - abs(across)) * 0.5 + 0.0, 0.0, 1.0); o = vec4(ink * a, a); }`
    );
    program(
      "dot",
      `layout(location=0) in vec4 p; uniform mat4 m; uniform float size, near; out float mark;
      void main(){ gl_Position = m * vec4(p.xyz, 1.0); gl_Position.z -= near * gl_Position.w; gl_PointSize = size; mark = p.w; }`,
      `in float mark; out vec4 o; uniform vec3 ink, warm, rim; uniform float alpha, size, ring;
      void main(){ float d = length(gl_PointCoord - 0.5) * size, r = size * 0.5 - 0.5;
        float a = alpha * clamp(r - d + 0.5, 0.0, 1.0);
        vec3 c = mix(mix(ink, warm, mark), rim, ring > 0.0 ? clamp(d - (r - ring) + 0.5, 0.0, 1.0) : 0.0);
        o = vec4(c * a, a); }`
    );
    ["mesh", "a", "b", "index", "corner", "path", "crowd", "sticks", "dots"].forEach((n) => (buffers[n] = gl.createBuffer()));

    // Finer near the walls, where the energy climbs fast.
    const r1 = [];
    const r2 = [];
    for (let i = 0; i < N; i++) {
      const s = Math.pow(i / (N - 1), 1.7);
      r1.push(MIN1 - 0.1 + (MAX1 - MIN1 + 0.1) * s);
      r2.push(MIN2 - 0.1 + (MAX2 - MIN2 + 0.1) * s);
    }
    meshR = [r1, r2];
    const flat = new Float32Array(N * N * 2);
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        flat[2 * (i * N + j)] = r1[i];
        flat[2 * (i * N + j) + 1] = r2[j];
      }
    const index = new Uint32Array((N - 1) * (N - 1) * 6);
    let k = 0;
    for (let i = 0; i < N - 1; i++)
      for (let j = 0; j < N - 1; j++) {
        const a = i * N + j;
        index.set([a, a + 1, a + N, a + 1, a + N + 1, a + N], k);
        k += 6;
      }
    meshCount = k;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers.mesh);
    gl.bufferData(gl.ARRAY_BUFFER, flat, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.index);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers.corner);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 0, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    meshPair = "";
  }

  // Level 0 is flat, 1 to 6 are the fits, 7 is the model itself. Energy and both slopes for every corner of the mesh.
  function level(n) {
    if (levels[n]) return levels[n];
    const out = new Float32Array(N * N * 3);
    const value = n === 0 ? () => -0.05 : n > ORDERS ? energyAt : fits[n - 1].at;
    const d = 0.004;
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        const o = 3 * (i * N + j);
        const r1 = meshR[0][i];
        const r2 = meshR[1][j];
        const e = value(r1, r2);
        out[o] = e;
        if (n > ORDERS) {
          out[o + 1] = V1 * EV;
          out[o + 2] = V2 * EV;
        } else if (n) {
          out[o + 1] = (value(r1 + d, r2) - e) / d;
          out[o + 2] = (value(r1, r2 + d) - e) / d;
        }
      }
    return (levels[n] = out);
  }

  function attribute(place, buffer, size, stride, offset, each) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, size, gl.FLOAT, false, stride, offset);
    gl.vertexAttribDivisor(place, each ? 1 : 0);
  }

  // With its map on the floor below.
  function drawMesh(m, from, to, t) {
    const pair = from + "-" + to;
    if (pair !== meshPair) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers.a);
      gl.bufferData(gl.ARRAY_BUFFER, level(from), gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers.b);
      gl.bufferData(gl.ARRAY_BUFFER, level(to), gl.DYNAMIC_DRAW);
      meshPair = pair;
    }
    const { p, u } = programs.mesh;
    gl.useProgram(p);
    gl.uniformMatrix4fv(u.m, false, m);
    gl.uniform1f(u.t, t);
    gl.uniform3fv(u["ramp[0]"], colour.ramp);
    gl.uniform3fv(u.line, colour.lineRGB);
    attribute(0, buffers.mesh, 2, 0, 0);
    attribute(1, buffers.a, 3, 0, 0);
    attribute(2, buffers.b, 3, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.index);
    [1, 0].forEach((flat) => {
      gl.uniform1f(u.flatten, flat);
      gl.uniform1f(u.alpha, flat ? 0.5 : 1);
      if (!flat || map < 0.5) gl.drawElements(gl.TRIANGLES, meshCount, gl.UNSIGNED_INT, 0);
    });
  }

  // Twice: in full where it is in front of the surface, faint where the surface hides it.
  function twice(alpha, hidden, draw) {
    gl.depthMask(false);
    gl.depthFunc(gl.LEQUAL);
    draw(alpha);
    if (hidden) {
      gl.depthFunc(gl.GREATER);
      draw(alpha * hidden);
      gl.depthFunc(gl.LEQUAL);
    }
    gl.depthMask(true);
  }

  // joined: corners of one long line; otherwise pairs of ends.
  function drawLines(m, buffer, first, count, joined, ink, wide, alpha, hidden, flat) {
    if (count <= 0) return;
    const { p, u } = programs.line;
    gl.useProgram(p);
    gl.uniformMatrix4fv(u.m, false, m);
    gl.uniform2f(u.size, glCanvas.width / 2, glCanvas.height / 2);
    gl.uniform1f(u.wide, (wide * dense) / 2);
    gl.uniform1f(u.near, 0.004);
    gl.uniform1f(u.flatten, flat ? 1 : 0);
    gl.uniform3fv(u.ink, ink);
    attribute(0, buffers.corner, 2, 0, 0);
    const stride = joined ? 12 : 24;
    attribute(1, buffer, 3, stride, first * stride, true);
    attribute(2, buffer, 3, stride, first * stride + 12, true);
    twice(alpha, hidden, (a) => {
      gl.uniform1f(u.alpha, a);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    });
  }

  function drawDots(m, data, size, ring, alpha, hidden, ink, rim) {
    if (!data.length) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers.dots);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW);
    const { p, u } = programs.dot;
    gl.useProgram(p);
    gl.uniformMatrix4fv(u.m, false, m);
    gl.uniform1f(u.size, size * dense);
    gl.uniform1f(u.ring, ring * dense);
    gl.uniform1f(u.near, 0.006);
    gl.uniform3fv(u.ink, ink || colour.pointRGB);
    gl.uniform3fv(u.warm, colour.pathRGB);
    gl.uniform3fv(u.rim, rim || colour.creamRGB);
    attribute(0, buffers.dots, 4, 0, 0);
    gl.disableVertexAttribArray(1);
    gl.disableVertexAttribArray(2);
    twice(alpha, hidden, (a) => {
      gl.uniform1f(u.alpha, a);
      gl.drawArrays(gl.POINTS, 0, data.length / 4);
    });
  }

  function fill(buffer, data) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
  }

  function pathData(run) {
    const out = new Float32Array(run.path.length);
    for (let i = 0; i < out.length; i += 3) {
      out[i] = wx(run.path[i]);
      out[i + 1] = wy(run.path[i + 1]);
      out[i + 2] = run.path[i + 2] * LIFT;
    }
    return out;
  }

  /* ---------- Camera: turns around the middle, then is scaled to fit the frame ---------- */
  // On a wide screen the three atoms sit beside the landscape, otherwise above it.
  const roomy = () => width >= 820;
  let matrix = new Float32Array(16);
  function look() {
    const [az, el] = shown;
    const ca = Math.cos(az);
    const sa = Math.sin(az);
    const ce = Math.cos(el);
    const se = Math.sin(el);
    const right = [-sa, ca, 0];
    const up = [-se * ca, -se * sa, ce];
    const back = [ce * ca, ce * sa, se];
    const m = ease(map);
    const far = 7.5 / (1 - 0.985 * m); // from far away the map has no perspective
    const row = (v, w) => [v[0], v[1], v[2], w];
    const X = row(right, 0);
    const Y = row(up, 0);
    const W = row([-back[0], -back[1], -back[2]], far);
    // Fit the box to the frame, with room for the numbers on the axes.
    const corners = [
      [-1, -1, FLOOR], [1, -1, FLOOR], [-1, 1, FLOOR], [1, 1, FLOOR], [-1, -1, CAP], [1, -1, CAP], [-1, 1, CAP],
    ].map((c) => [c[0] * LONG, c[1], c[2] * LIFT, 1]);
    const dot = (r, c) => r[0] * c[0] + r[1] * c[1] + r[2] * c[2] + r[3] * c[3];
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    corners.forEach((c) => {
      const w = dot(W, c);
      x0 = Math.min(x0, dot(X, c) / w);
      x1 = Math.max(x1, dot(X, c) / w);
      y0 = Math.min(y0, dot(Y, c) / w);
      y1 = Math.max(y1, dot(Y, c) / w);
    });
    const small = width < 560;
    const side = small ? 30 : 64;
    const bottom = small ? 40 : 44;
    const top = roomy() ? 18 : 70;
    // On a wide screen the map leaves the left side to the atoms and the graph, and a corner to the button.
    const left = side + (roomy() ? m * 285 : 0);
    const wide = width - left - side - (roomy() ? m * 60 : 0);
    const tall = height - top - bottom;
    const scale = Math.min(wide / (x1 - x0), tall / (y1 - y0)) * (1 + (zoom - 1) * (1 - m));
    const cx = left + wide / 2;
    const cy = top + tall / 2;
    const kx = (2 * scale) / width;
    const ky = (2 * scale) / height;
    const ox = (2 * cx) / width - 1 - (kx * (x0 + x1)) / 2;
    const oy = 1 - (2 * cy) / height - (ky * (y0 + y1)) / 2;
    const near = far - 3;
    const end = far + 3.5;
    const za = (end + near) / (end - near);
    const zb = (-2 * end * near) / (end - near);
    for (let c = 0; c < 4; c++) {
      matrix[4 * c] = kx * X[c] + ox * W[c];
      matrix[4 * c + 1] = ky * Y[c] + oy * W[c];
      matrix[4 * c + 2] = za * W[c] + (c === 3 ? zb : 0);
      matrix[4 * c + 3] = W[c];
    }
  }
  function project(r1, r2, e) {
    const x = wx(r1);
    const y = wy(r2);
    const z = e * LIFT;
    const m = matrix;
    const w = m[3] * x + m[7] * y + m[11] * z + m[15];
    return [
      ((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * 0.5 + 0.5) * width,
      (0.5 - ((m[1] * x + m[5] * y + m[9] * z + m[13]) / w) * 0.5) * height,
    ];
  }

  /* ---------- Axes, words on the landscape and the three atoms ---------- */
  function text(string, x, y, align, ink, weight, halo) {
    pen.font = (weight || 400) + " " + (width < 560 ? 12 : 13) + "px " + colour.font;
    pen.textAlign = align;
    pen.textBaseline = "middle";
    if (halo) {
      pen.lineWidth = 4;
      pen.lineJoin = "round";
      pen.strokeStyle = colour.paper;
      pen.strokeText(string, x, y);
    }
    pen.fillStyle = ink;
    pen.fillText(string, x, y);
  }
  function stroke(points, ink, wide, dash) {
    pen.beginPath();
    points.forEach((p, i) => (i ? pen.lineTo(p[0], p[1]) : pen.moveTo(p[0], p[1])));
    pen.strokeStyle = ink;
    pen.lineWidth = wide;
    pen.setLineDash(dash || []);
    pen.stroke();
    pen.setLineDash([]);
  }

  function axes() {
    const flat = map > 0.5;
    const fade = Math.abs(map - 0.5) * 2;
    pen.globalAlpha = fade * fade;
    const e = FLOOR;
    const near1 = flat ? MIN1 : Math.cos(shown[0]) > 0 ? MAX1 : MIN1;
    const near2 = flat ? MIN2 : Math.sin(shown[0]) > 0 ? MAX2 : MIN2;
    // Along the two edges nearest the reader, or at the left and below on the map.
    const middle = project(6.6, 6.4, e);
    function ruler(place, name) {
      const ends = [place(2.2), place(10.8)];
      let nx = ends[1][1] - ends[0][1];
      let ny = ends[0][0] - ends[1][0];
      const l = Math.hypot(nx, ny) || 1;
      nx /= l;
      ny /= l;
      const mid = place(6.6);
      if ((mid[0] - middle[0]) * nx + (mid[1] - middle[1]) * ny < 0) {
        nx = -nx;
        ny = -ny;
      }
      for (let r = 4; r <= 10; r += 2) {
        const p = place(r);
        stroke([p, [p[0] + 5 * nx, p[1] + 5 * ny]], colour.soft, 1);
        text(String(r), p[0] + 14 * nx, p[1] + 14 * ny, "center", colour.soft);
      }
      const angle = Math.atan2(ends[1][1] - ends[0][1], ends[1][0] - ends[0][0]);
      pen.save();
      pen.translate(mid[0] + 31 * nx, mid[1] + 31 * ny);
      pen.rotate(Math.abs(angle) > Math.PI / 2 ? angle + Math.PI : angle);
      text(name, 0, 0, "center", colour.ink);
      pen.restore();
    }
    ruler((r) => project(r, near2, e), "Li\u2013He distance (a\u2080)");
    ruler((r) => project(near1, r, e), "Li\u2013H distance (a\u2080)");
    if (!flat) {
      const left = [[MIN1, MIN2], [MAX1, MIN2], [MAX1, MAX2], [MIN1, MAX2]].reduce((p, q) => (project(q[0], q[1], FLOOR)[0] < project(p[0], p[1], FLOOR)[0] ? q : p));
      const small = width < 560;
      stroke([project(left[0], left[1], FLOOR), project(left[0], left[1], CAP)], colour.rule, 1);
      [-0.2, -0.1, 0, 0.1, 0.2].forEach((v) => {
        const p = project(left[0], left[1], v);
        stroke([p, [p[0] - 5, p[1]]], colour.soft, 1);
        text(minus(v, v ? 1 : 0), p[0] - 8, p[1], "right", colour.soft);
      });
      const top = project(left[0], left[1], CAP);
      text(small ? "eV" : "Energy (eV)", top[0] + (small ? -8 : 6), top[1] - 13, small ? "right" : "center", colour.ink);
    }
    pen.globalAlpha = 1;
  }

  function names() {
    const flat = map > 0.5;
    pen.globalAlpha = (Math.abs(map - 0.5) * 2) ** 2;
    const put = (string, r1, r2, e, dy) => {
      const p = project(r1, r2, e);
      text(string, p[0], p[1] + dy, "center", colour.ink, 600, true);
    };
    // In 3D just in front of the open end of each valley, so that the path stays clear.
    const ends = [
      ["He + LiH\u207a", flat ? 9.4 : MAX1, flat ? 3 : 4.4, flat ? 0 : -0.135],
      ["H + LiHe\u207a", flat ? 5.4 : 3.9, flat ? 10.2 : MAX2, flat ? 0 : -0.075],
    ];
    ends.forEach(([formula, r1, r2, e], k) => {
      if (step === 3 && !flat) {
        put(k === direction() ? "Reactants" : "Products", r1, r2, e, 22);
        put(formula, r1, r2, e, 39);
      } else put(formula, r1, r2, e, flat ? 0 : 22);
    });
    put("He + Li\u207a + H", 9, 9, 0, 0);
    pen.globalAlpha = 1;
  }

  function atoms(r1, r2) {
    const unit = Math.min(roomy() ? 12 : 15, (width - 40) / 26);
    const x = roomy() ? 12 + 11 * unit : width / 2;
    const y = 27;
    const he = x - r1 * unit;
    const h = x + r2 * unit;
    const bound = (r) => Math.max(0, Math.min(1, (8 - r) / 3));
    r1 = Math.min(r1, 12);
    r2 = Math.min(r2, 12);
    [[he, bound(r1)], [h, bound(r2)]].forEach(([end, near]) => {
      stroke([[x, y], [end, y]], colour.rule, 1.5, [2, 4]);
      if (near) {
        pen.globalAlpha = near;
        stroke([[x, y], [end, y]], colour.ink, 3);
        pen.globalAlpha = 1;
      }
    });
    [
      [he, 10, colour.second, "He"],
      [x, 13, colour.ink, "Li\u207a"],
      [h, 8, colour.accent, "H"],
    ].forEach(([px, r, ink, name]) => {
      pen.beginPath();
      pen.arc(px, y, r, 0, 2 * Math.PI);
      pen.fillStyle = ink;
      pen.fill();
      pen.lineWidth = 2;
      pen.strokeStyle = colour.paper;
      pen.stroke();
      text(name, px, y + 24, "center", colour.ink, 600);
    });
    const gap = (left, right, r) => {
      if (right - left > 62) text(r.toFixed(1) + " a\u2080", (left + right) / 2, y - 11, "center", colour.soft, 400, true);
    };
    gap(he, x, r1);
    gap(x, h, r2);
  }

  /* ---------- The four steps ---------- */
  // Steps 1 and 2 visit the geometries in a mixed order, the same on every visit.
  const order = points.map((p, i) => [(i * 0.6180339887) % 1, p]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const lowest = [];
  order.forEach((p, i) => lowest.push(Math.min(p[2], i ? lowest[i - 1] : Infinity)));

  const REAGENTS = ["He + LiH\u207a", "H + LiHe\u207a"];
  const RESULTS = ["LiHe\u207a + H", "LiH\u207a + He"].map((products, k) => ({
    reacts: "Reactive: " + products + ".",
    back: "Non-reactive: " + REAGENTS[k] + ".",
    apart: "Dissociation: He + Li\u207a + H.",
    open: "Still bound after 24 ps.",
  }));
  const FRAME = KEEP * DT * FS; // fs between two kept steps
  const direction = () => +options.querySelector("input[type=radio]:checked").value;
  const energy = () => +energyInput.value;

  function runOne() {
    one = collide(direction(), energy(), phase);
    one.data = pathData(one);
    one.duration = Math.min(12000, Math.max(4000, one.count * FRAME * 9));
    if (gl) fill(buffers.path, one.data);
  }

  // The empty floor of the first two steps.
  function floor() {
    const data = [];
    const add = (a, b, c, d) => data.push(wx(a), wy(b), FLOOR * LIFT, wx(c), wy(d), FLOOR * LIFT);
    [MIN1, 4, 6, 8, 10, MAX1].forEach((v) => add(v, MIN2, v, MAX2));
    [MIN2, 4, 6, 8, 10, MAX2].forEach((v) => add(MIN1, v, MAX1, v));
    fill(buffers.sticks, new Float32Array(data));
    drawLines(matrix, buffers.sticks, 0, data.length / 6, false, colour.ruleRGB, 1, 1, 0);
  }

  const TRACKS = [
    {
      time: 3000,
      words: "Geometries sampled on a grid of the Li\u2013He and Li\u2013H distances, with a spacing of 0.4 a\u2080.",
      curve: () => [0, 1],
      show(t) {
        const n = Math.max(1, Math.round(t * order.length));
        const dots = [];
        for (let i = 0; i < n; i++) dots.push(wx(order[i][0]), wy(order[i][1]), FLOOR * LIFT, 0);
        const p = order[n - 1];
        floor();
        drawDots(matrix, dots, width < 560 ? 5.5 : 7, 0, 1, 0);
        drawDots(matrix, [wx(p[0]), wy(p[1]), FLOOR * LIFT, 1], 15, 2, 1, 0);
        return { r1: p[0], r2: p[1], read: n + "" };
      },
    },
    {
      time: 3800,
      words: "Potential energy at each geometry, relative to He + Li\u207a + H.",
      curve: () => lowest.map((e) => lift(e)),
      show(t) {
        const n = t * (order.length + 60);
        const dots = [];
        const sticks = [];
        order.forEach((p, i) => {
          const up = ease((n - i) / 60);
          const z = (FLOOR + (p[2] - FLOOR) * up) * LIFT;
          dots.push(wx(p[0]), wy(p[1]), z, 0);
          if (up > 0) sticks.push(wx(p[0]), wy(p[1]), FLOOR * LIFT, wx(p[0]), wy(p[1]), z);
        });
        const k = Math.max(0, Math.min(order.length - 1, Math.floor(n)));
        floor();
        fill(buffers.sticks, new Float32Array(sticks));
        drawLines(matrix, buffers.sticks, 0, sticks.length / 6, false, colour.pathRGB, 1, 0.4 * (1 - ease((t - 0.85) / 0.15)), 0);
        drawDots(matrix, dots, width < 560 ? 5.5 : 7, 0, 1, 0);
        return { r1: order[k][0], r2: order[k][1], read: minus(lowest[k], 3) + " eV" };
      },
    },
    {
      time: 8500,
      key: "RMS error (log scale)",
      curve: null,
      show(t) {
        const x = Math.min(ORDERS - 1e-6, t * ORDERS);
        const order = Math.floor(x) + 1;
        const f = fits[order - 1];
        const mix = t === 0 ? 0 : ease((x - order + 1) / 0.4);
        drawMesh(matrix, order - 1, order, mix);
        const before = order > 1 ? fits[order - 2].values : null;
        const dots = [];
        const sticks = [];
        points.forEach((p, i) => {
          const e = (before ? before[i] : -0.05) * (1 - mix) + f.values[i] * mix;
          const X = wx(p[0]);
          const Y = wy(p[1]);
          const off = Math.abs(e - p[2]);
          dots.push(X, Y, p[2] * LIFT, Math.min(1, off / 0.02));
          if (off > 0.002) sticks.push(X, Y, p[2] * LIFT, X, Y, Math.min(CAP, e) * LIFT);
        });
        fill(buffers.sticks, new Float32Array(sticks));
        drawLines(matrix, buffers.sticks, 0, sticks.length / 6, false, colour.pathRGB, 1.5, 0.9, 0.35);
        drawDots(matrix, dots, width < 560 ? 4.5 : 5.5, 0, 1, 0.3);
        const rms = f.rms < 9.95 ? f.rms.toFixed(1) : f.rms.toFixed(0);
        return {
          read: rms + " meV",
          words:
            "Least-squares fit in Aguado\u2013Paniagua functions: order " + order + ", " + f.terms + " terms, RMS error " + rms + " meV.",
          names: order >= 3,
        };
      },
    },
    {
      key: "Potential energy (dashed: total)",
      curve: () => {
        if (many) return many.ready ? many.curve : [0, 0];
        const out = [];
        if (one.count < 2) return [0, 0];
        const jump = Math.max(1, Math.floor(one.count / 900));
        for (let i = 0; i < one.count; i += jump) out.push(along(one.path[3 * i + 2]));
        return out;
      },
      show(t) {
        drawMesh(matrix, ORDERS + 1, ORDERS + 1, 0);
        if (many) return showCrowd(t);
        const x = t * (one.count - 1);
        const n = Math.floor(x);
        const f = x - n;
        const m = Math.min(one.count - 1, n + 1);
        const p = [0, 1, 2].map((k) => one.path[3 * n + k] * (1 - f) + one.path[3 * m + k] * f);
        if (map < 0.5) drawLines(matrix, buffers.path, 0, n, true, colour.pointRGB, 1.25, 0.7, 0, true);
        // A pale edge keeps the path clear of every colour below it.
        drawLines(matrix, buffers.path, 0, n, true, colour.creamRGB, 4.5, 0.75, 0);
        drawLines(matrix, buffers.path, 0, n, true, colour.pathRGB, 2.5, 1, 0.25);
        drawDots(matrix, [wx(p[0]), wy(p[1]), p[2] * LIFT, 1], 17, 2, 1, 0.4);
        return {
          r1: p[0],
          r2: p[1],
          names: true,
          read: Math.round(x * FRAME) + " fs",
          words:
            "Classical trajectory for " + REAGENTS[direction()] + " (v = 0) at a collision energy of " + energy().toFixed(2) + " eV. " + (t < 1 ? "" : RESULTS[direction()][one.result]),
        };
      },
    },
  ];
  // Heights on the curve under the landscape: for step 1, and for step 4, where the total energy is near the top.
  const lift = (e) => Math.min(1, (e + 0.21) / 0.42);
  const along = (e) => (e + 0.21) / (one.total + 0.23);
  // Error of a fit on the curve of step 3: 0.3 to 100 meV, logarithmic.
  const errorLift = (rms) => Math.log10(rms / 0.3) / Math.log10(100 / 0.3);

  /* ---------- One hundred collisions at once ---------- */
  // The same energy each time, evenly spread over one vibration of the bond. Computed first, a little in each frame so
  // that the page stays quick, then set in motion together on one clock.
  const KINDS = [
    ["reacts", "react"],
    ["back", "bounce off"],
    ["apart", "break apart"],
    ["open", "still together after 24 ps"],
  ];
  const TRAIL = 45; // kept steps, about 45 fs
  function startCrowd() {
    many = { runs: [], next: 0, ready: false, shift: Math.random(), again: playing || !calm.matches };
    playing = false;
    started = true;
    at = 0;
    if (step !== 3) go(3, 0);
    root.classList.add("is-crowd");
    label();
    wake();
  }
  function endCrowd() {
    many = null;
    root.classList.remove("is-crowd");
  }
  function compute() {
    const until = performance.now() + 14;
    do {
      many.runs.push(collide(direction(), energy(), (many.next++ + many.shift) / 100));
    } while (many.next < 100 && performance.now() < until);
    if (many.next < 100) return;
    const joined = new Float32Array(many.runs.reduce((n, r) => n + r.path.length, 0));
    let o = 0;
    const first = Math.min(...many.runs.map((r) => r.start));
    many.runs.forEach((r) => {
      r.first = o / 3;
      r.start -= first;
      r.end = r.start + r.count;
      joined.set(pathData(r), o);
      o += r.path.length;
    });
    many.data = joined;
    fill(buffers.crowd, joined);
    const ends = many.runs.map((r) => r.end).sort((a, b) => a - b);
    // A few collisions can last ten times longer than the rest: after the ninetieth has ended, the clock runs faster.
    many.long = ends[99];
    many.most = ends[99] > 1.6 * ends[89] ? ends[89] : 0;
    many.duration = Math.min(9000, Math.max(4500, (many.most || many.long) * FRAME * 9)) * (many.most ? 1.35 : 1);
    many.curve = [];
    for (let i = 0; i <= 300; i++) {
      const now = clock(i / 300);
      many.curve.push(ends.filter((e) => e <= now + 1e-6).length / 100);
    }
    many.ready = true;
    setCurve();
    at = many.again ? 0 : 1;
    playing = many.again;
    label();
  }
  const clock = (t) => (!many.most ? t * many.long : t < 0.74 ? (t / 0.74) * many.most : many.most + ((t - 0.74) / 0.26) * (many.long - many.most));

  function showCrowd(t) {
    if (!many.ready) return { names: true, read: many.next + "", words: "Computing 100 trajectories\u2026" };
    const now = clock(t);
    const tally = { reacts: 0, back: 0, apart: 0, open: 0 };
    const dots = { reacts: [], back: [], apart: [], open: [] };
    const ink = { reacts: colour.pathRGB, back: colour.creamRGB, apart: colour.apartRGB, open: colour.softRGB };
    ["back", "open", "apart", "reacts"].forEach((kind) =>
      many.runs.forEach((r) => {
        if (r.result !== kind) return;
        const n = Math.min(r.count - 1, Math.floor(now - r.start));
        const ended = now >= r.end - 1e-6;
        if (ended) tally[kind]++;
        if (n < 0) return;
        // Whole path, faint; the last stretch, clear; and the dot itself.
        drawLines(matrix, buffers.crowd, r.first, n, true, ink[kind], 1, kind === "back" ? 0.1 : 0.3, 0);
        if (ended) return;
        const from = Math.max(0, n - TRAIL);
        drawLines(matrix, buffers.crowd, r.first + from, n - from, true, ink[kind], 1.75, 0.65, 0);
        const p = 3 * n;
        if (r.path[p] <= MAX1 && r.path[p + 1] <= MAX2) dots[kind].push(wx(r.path[p]), wy(r.path[p + 1]), r.path[p + 2] * LIFT, 0);
      })
    );
    KINDS.forEach(([kind]) => drawDots(matrix, dots[kind], width < 560 ? 9 : 11, 1.5, 1, 0.3, ink[kind], kind === "back" ? colour.lineRGB : colour.creamRGB));
    const left = 100 - tally.reacts - tally.back - tally.apart - tally.open;
    return {
      names: true,
      read: Math.round(now * FRAME) + " fs",
      tally: tally,
      left: left,
      words:
        "100 trajectories for " + REAGENTS[direction()] + " (v = 0) at " + energy().toFixed(2) + " eV, evenly spaced in vibrational phase and coloured by outcome.",
    };
  }
  function showTally(now) {
    const box = find("tally");
    box.hidden = !many;
    if (!now.tally) {
      if (many) box.querySelectorAll("i, b").forEach((x) => (x.tagName === "I" ? (x.style.width = "0") : (x.textContent = "0")));
      return;
    }
    KINDS.forEach(([kind]) => {
      box.querySelector("i.is-" + kind).style.width = now.tally[kind] + "%";
      const item = box.querySelector("li.is-" + kind);
      item.querySelector("b").textContent = now.tally[kind];
      if (kind === "open") item.hidden = !now.tally.open;
    });
    box.querySelector("li.is-left b").textContent = now.left;
  }

  // The small graph beside the landscape: the error of the fit, the energy along a trajectory, or how many have ended.
  let curveNow = null;
  function setCurve() {
    curveNow = step === 3 ? TRACKS[3].curve() : null;
  }
  function graph(now) {
    if (!roomy() || step < 2 || (many && !many.ready)) return;
    const w = 210;
    const h = 58;
    const flat = map > 0.5;
    const x = flat ? 4 : width - w - 4;
    const y = flat ? 96 : 12;
    const line = (list, ink, wide) => stroke(list.map((p) => [x + p[0] * w, y + h - p[1] * (h - 6)]), ink, wide);
    let all;
    if (step === 2) all = fits.flatMap((f, k) => [[k / ORDERS, errorLift(f.rms)], [(k + 1) / ORDERS, errorLift(f.rms)]]);
    else all = curveNow.map((v, i) => [i / (curveNow.length - 1), v]);
    stroke([[x, y + h], [x + w, y + h]], colour.rule, 1);
    if (step === 3 && !many) {
      const e = y + h - along(one.total) * (h - 6);
      stroke([[x, e], [x + w, e]], colour.soft, 1, [4, 4]);
    }
    line(all, colour.rule, 1.5);
    const done = all.filter((p) => p[0] <= at);
    const end = done.length ? [at, step === 2 ? errorLift(fits[Math.min(ORDERS - 1, Math.floor(at * ORDERS))].rms) : done[done.length - 1][1]] : [0, all[0][1]];
    line(done.concat([end]), colour.path, 2);
    pen.beginPath();
    pen.arc(x + end[0] * w, y + h - end[1] * (h - 6), 4, 0, 2 * Math.PI);
    pen.fillStyle = colour.path;
    pen.fill();
    text(many ? "Completed" : TRACKS[step].key, x, y + h + 14, "left", colour.soft);
    if (step === 3) text(now.read, x + w, y + h + (many ? 14 : 31), "right", colour.ink, 600);
  }

  /* ---------- Drawing ---------- */
  const STEPS = steps.map((b) => b.getAttribute("aria-label"));
  function draw() {
    if (!gl || !width || gl.isContextLost()) return;
    const m = ease(map);
    shown = [turn[0] + (TOP[0] - turn[0]) * m, turn[1] + (TOP[1] - turn[1]) * m];
    look();
    gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    const now = TRACKS[step].show(at);
    pen.setTransform(dense, 0, 0, dense, 0, 0);
    pen.clearRect(0, 0, width, height);
    axes();
    if (now.names) names();
    if (now.r1) atoms(now.r1, now.r2);
    const said = now.words || TRACKS[step].words;
    if (words.textContent !== said) words.textContent = said;
    showTally(now);
    graph(now);
    slider.value = Math.round((step + at) * 1000);
    slider.setAttribute("aria-valuetext", STEPS[step] + ", " + now.read);
    track.style.setProperty("--done", (step + at) / 4);
  }

  function label() {
    const end = at >= 1 && step === 3;
    button.setAttribute("aria-label", playing ? "Pause" : end ? "Play again" : "Play");
    button.classList.toggle("is-playing", playing);
  }

  function tick(now) {
    frame = 0;
    const gone = Math.max(0, Math.min(60, now - last));
    last = now;
    let more = false;
    if (map !== mapGoal) {
      map = calm.matches ? mapGoal : mapGoal > map ? Math.min(1, map + gone / 900) : Math.max(0, map - gone / 900);
      more = map !== mapGoal;
    }
    if (many && !many.ready) {
      compute();
      more = more || !many.ready;
    }
    if (playing) {
      if (at >= 1) {
        rest -= gone;
        if (rest <= 0) go(step + 1, 0);
      } else {
        at = Math.min(1, at + (speed * gone) / (step === 3 ? (many || one).duration : TRACKS[step].time));
        if (at >= 1) {
          if (step === 3) playing = false;
          else rest = 600;
        }
      }
      label();
    }
    draw();
    if ((playing || more) && visible) frame = requestAnimationFrame(tick);
  }
  function wake() {
    if (!frame && gl && visible) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function go(to, t) {
    if (to !== 3) endCrowd();
    step = to;
    at = t;
    steps.forEach((b, i) => (i === step ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")));
    root.classList.toggle("is-colliding", step === 3);
    options.inert = step !== 3;
    if (step === 3 && !one) runOne();
    setCurve();
    label();
  }
  function play() {
    if (many && !many.ready) return;
    if (at >= 1 && step === 3) at = 0;
    else if (at >= 1) go(step + 1, 0);
    playing = true;
    started = true;
    label();
    wake();
  }
  function pause() {
    playing = false;
    started = true;
    label();
  }

  function restart(random) {
    if (random) phase = Math.random();
    endCrowd();
    runOne();
    setCurve();
    at = 0;
    if (calm.matches) {
      at = 1;
      pause();
      wake();
    } else play();
  }

  /* ---------- Colours and size ---------- */
  function rgb(value) {
    const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    c.fillStyle = value;
    c.fillRect(0, 0, 1, 1);
    return Array.from(c.getImageData(0, 0, 1, 1).data.slice(0, 3), (v) => v / 255);
  }
  function paint() {
    const style = getComputedStyle(root);
    ["accent", "second", "ink", "soft", "rule"].forEach((name) => (colour[name] = style.getPropertyValue("--" + name).trim()));
    colour.paper = style.getPropertyValue("--map-high").trim();
    colour.font = style.fontFamily;
    colour.softRGB = rgb(colour.soft);
    colour.ruleRGB = rgb(colour.rule);
    colour.path = style.getPropertyValue("--path").trim();
    ["path", "cream", "point", "apart"].forEach((name) => (colour[name + "RGB"] = rgb(style.getPropertyValue("--" + name).trim())));
    colour.ramp = new Float32Array([1, 2, 3, 4, 5, 6].flatMap((k) => rgb(style.getPropertyValue("--height-" + k).trim())));
    colour.lineRGB = rgb(style.getPropertyValue("--contour").trim());
    wake();
  }
  function measure() {
    dense = Math.min(2.5, window.devicePixelRatio || 1);
    width = stage.clientWidth;
    height = stage.clientHeight;
    [glCanvas, over].forEach((c) => {
      c.width = Math.round(width * dense);
      c.height = Math.round(height * dense);
    });
    draw();
  }

  /* ---------- Start, once the figure is near the screen ---------- */
  function begin() {
    gl = glCanvas.getContext("webgl2", { antialias: true, premultipliedAlpha: true });
    if (!gl) return missing();
    try {
      setUp();
    } catch (error) {
      gl = null;
      console.error(error);
      return missing();
    }
    for (let k = 1; k <= ORDERS; k++) fits.push(fit(k));
    controls.hidden = find("foot").hidden = find("tools").hidden = false;
    energyOutput.textContent = energy().toFixed(2) + " eV";
    paint();
    if (calm.matches) go(3, 1);
    else go(0, 0);
    new ResizeObserver(measure).observe(stage);
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    if (document.fonts) document.fonts.ready.then(wake);
    glCanvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
    glCanvas.addEventListener("webglcontextrestored", () => {
      setUp();
      if (one) fill(buffers.path, one.data);
      if (many && many.ready) fill(buffers.crowd, many.data);
      wake();
    });
    // Plays once by itself when it comes into view, unless the visitor prefers less motion.
    new IntersectionObserver(
      (entries) => {
        visible = entries[entries.length - 1].isIntersecting;
        if (visible && !started && !calm.matches && entries[entries.length - 1].intersectionRatio >= 0.5) play();
        else if (visible) wake();
      },
      { threshold: [0, 0.5] }
    ).observe(stage);
  }
  new IntersectionObserver(
    (entries, watcher) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      watcher.disconnect();
      begin();
    },
    { rootMargin: "400px" }
  ).observe(root);

  /* ---------- Controls ---------- */
  steps.forEach((b, i) =>
    b.addEventListener("click", () => {
      endCrowd();
      if (calm.matches) {
        go(i, 1);
        pause();
        wake();
      } else {
        go(i, 0);
        play();
      }
    })
  );
  button.addEventListener("click", () => (playing ? pause() : play()));
  slider.addEventListener("input", () => {
    if (many && !many.ready) endCrowd();
    const to = Math.min(3, Math.floor(slider.value / 1000));
    const t = slider.value / 1000 - to;
    if (to !== step) go(to, t);
    else at = t;
    pause();
    wake();
  });
  viewButton.addEventListener("click", () => {
    mapGoal = mapGoal ? 0 : 1;
    viewButton.setAttribute("aria-pressed", String(!!mapGoal));
    viewButton.textContent = mapGoal ? "3D view" : "Map view";
    root.classList.toggle("is-map", !!mapGoal);
    wake();
  });
  options.querySelectorAll("input[type=radio]").forEach((input) => input.addEventListener("change", () => (many ? startCrowd() : restart(false))));
  energyInput.addEventListener("input", () => {
    energyOutput.textContent = energy().toFixed(2) + " eV";
    if (many) return; // the hundred start again when the slider is let go
    runOne();
    setCurve();
    at = 1;
    pause();
    wake();
  });
  energyInput.addEventListener("change", () => (many ? startCrowd() : restart(false)));
  find("again").addEventListener("click", () => restart(true));
  manyButton.addEventListener("click", startCrowd);
  find("speed").addEventListener("input", (e) => {
    speed = +e.target.value;
    e.target.setAttribute("aria-valuetext", speed + " times");
  });
  const closer = (by) => {
    zoom = Math.min(2.5, Math.max(0.8, zoom * by));
    wake();
  };
  // Plain scrolling belongs to the page, so zoom only with Ctrl, or a pinch on a trackpad, which sends the same thing.
  over.addEventListener(
    "wheel",
    (e) => {
      if ((!e.ctrlKey && !e.metaKey) || mapGoal) return;
      e.preventDefault();
      closer(Math.exp(-e.deltaY * 0.003));
    },
    { passive: false }
  );

  // Turning the landscape. A finger moving up or down still scrolls the page.
  const clamp = () => {
    // All the way round, kept within half a turn of the map's own direction.
    if (turn[0] > Math.PI / 2) turn[0] -= 2 * Math.PI;
    if (turn[0] < (-3 * Math.PI) / 2) turn[0] += 2 * Math.PI;
    turn[1] = Math.min(1.35, Math.max(0.3, turn[1]));
  };
  let grip = null;
  over.addEventListener("pointerdown", (e) => {
    if (mapGoal || e.button) return;
    grip = [e.clientX, e.clientY];
    over.setPointerCapture(e.pointerId);
  });
  over.addEventListener("pointermove", (e) => {
    if (!grip) return;
    turn[0] -= (e.clientX - grip[0]) * 0.006;
    if (e.pointerType === "mouse") turn[1] += (e.clientY - grip[1]) * 0.005;
    grip = [e.clientX, e.clientY];
    clamp();
    wake();
  });
  ["pointerup", "pointercancel"].forEach((n) => over.addEventListener(n, () => (grip = null)));
  over.addEventListener("keydown", (e) => {
    if (!mapGoal && (e.key === "+" || e.key === "=" || e.key === "-") && !e.ctrlKey && !e.metaKey) closer(e.key === "-" ? 1 / 1.15 : 1.15);
    const move = { ArrowLeft: [0.08, 0], ArrowRight: [-0.08, 0] }[e.key];
    if (!move || mapGoal) return;
    e.preventDefault();
    turn[0] += move[0];
    clamp();
    wake();
  });
})();

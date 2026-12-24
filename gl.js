/* The graphics: the reel of projects, the gallery, the dust and the tunnel of letters.
   One canvas, plain WebGL 2. Positions are in screen pixels from the centre, with y up and z towards the viewer. */
const Scene = (() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t), step = (a, b, v) => ease(clamp((v - a) / (b - a)));
  const mod = (v, n) => ((v % n) + n) % n;
  const DEPTH = 1450;                                   // how far the viewer is from the screen
  const GAP = 1240, DEEP = 4800;                        // Approach: how far apart the lines are, and how far you can see
  let canvas, gl, W = 1, H = 1, D = 1, programs, grid, buffers = {}, frame, atlas;

  // Everything the rest of the site can set or read.
  const S = {
    page: "home", items: [], pos: 0, target: 0, speed: 0, shown: 0, gallery: 0, galleryTo: 0, info: 0, infoTo: 0, panX: 0, panY: 0, toX: 0, toY: 0,
    dark: true, mouse: [0, 0], at: null, tilt: [0, 0], lean: [0, 0], drag: 0, hover: -1, active: 0, travel: 0, travelTo: 0, push: 0, flow: 0, onFrame() {},
  };

  /* ---------- Shaders ---------- */
  const HEAD = "#version 300 es\nprecision highp float;\n";
  const PLACE = `uniform vec2 uView; const float P = ${DEPTH}.;
    vec4 place(vec3 p){ float w = max((P - p.z) / P, .02); return vec4(p.xy / (uView * .5), 0., w); }
    vec3 tilt(vec3 p, vec2 a){ p.z += 400.; float c = cos(a.x), s = sin(a.x); p = vec3(p.x, c*p.y - s*p.z, s*p.y + c*p.z); c = cos(a.y); s = sin(a.y); p = vec3(c*p.x + s*p.z, p.y, c*p.z - s*p.x); p.z -= 400.; return p; }`;
  const SHADERS = {
    // A picture bent around the drum (uMix 0) or laid in the gallery (uMix 1).
    card: [`${HEAD}in vec2 aUv; out vec2 vUv; ${PLACE}
      uniform vec2 uSize, uBig, uAt, uTilt, uLean; uniform float uAngle, uRadius, uSide, uMix, uBow, uLift, uCloth, uTime, uSwing; out float vFold;
      float fold(vec2 q){ return sin(q.x * 5. + uTime * 2.6 + q.y * 2.) * .6 + sin(q.y * 4. - uTime * 3.4 + q.x * 2.5) * .4; }       // hangs like cloth, held at the top edge
      void main(){ vUv = aUv; vec2 q = aUv - .5;
        float along = mix(q.y * uSize.y, q.x * uSize.x, uSide), a = uAngle + along / uRadius;
        vec3 ring = uSide > .5 ? vec3(uRadius * sin(a), -q.y * uSize.y, uRadius * cos(a) - uRadius) : vec3(q.x * uSize.x, -uRadius * sin(a), uRadius * cos(a) - uRadius);
        float c = uCloth * uSize.x / 300., loose = pow(aUv.y, 1.25), h = fold(aUv) * 12., low = loose * loose * c;
        ring.z += ((h + q.x * uLean.x * 28.) * loose + uSwing * 45. * loose * sin(3.14159 * aUv.x)) * c;
        ring.x += uLean.x * 12. * low; ring.y -= (uLean.y * 8. - uSwing * 33.) * low;
        vFold = clamp((((fold(aUv + vec2(.03, 0.)) * 12. - h) * .9 - (fold(aUv + vec2(0., .03)) * 12. - h) * .6) * .16 * loose + uLean.x * q.x * .16) * uCloth * 2.05, -.3, .3) * (1. - uMix);
        ring = tilt(ring, uTilt);
        vec2 f = uAt + vec2(q.x, -q.y) * uBig; vec3 flat_ = tilt(vec3(f, -dot(f, f) * uBow), uTilt * .35);
        gl_Position = place(mix(ring, flat_, uMix)); gl_Position.y += uLift * (1. - uMix) / (uView.y * .5) * gl_Position.w; }`,
    `${HEAD}in vec2 vUv; in float vFold; out vec4 o; uniform sampler2D uTex; uniform float uAlpha, uGrey, uShade, uBlur; uniform vec2 uFit, uSlip, uSplit;
      void main(){ vec2 uv = (vUv - .5 - uSlip) * uFit + .5, d = uSplit * uFit; vec3 c = vec3(0.);
        if (uBlur > 0.) { for (int i = 0; i < 9; i++) c += textureLod(uTex, uv + vec2(i % 3 - 1, i / 3 - 1) * .012, uBlur).rgb; c /= 9.; } else c = vec3(texture(uTex, uv + d * .5).r, texture(uTex, uv + d * .25).g, texture(uTex, uv - d * .35).b);
        c = mix(c, vec3(dot(c, vec3(.3, .59, .11))), uGrey) * uShade * (1. + vFold);
        vec2 e = min(vUv, 1. - vUv) / fwidth(vUv); float a = uAlpha * clamp(min(e.x, e.y), 0., 1.); o = vec4(c * a, a); }`],
    // The huge names, on the inside of a cylinder.
    word: [`${HEAD}in vec2 aUv; out vec2 vUv; out float vX; ${PLACE} uniform vec2 uSize, uTilt; uniform float uX, uRadius;
      void main(){ vUv = aUv; float a = clamp((uX + aUv.x * uSize.x) / uRadius, -1.45, 1.45); vec3 p = vec3(uRadius * sin(a), (.5 - aUv.y) * uSize.y, uRadius * (1. - cos(a)) - 60.); vX = p.x / uView.x;
        gl_Position = place(tilt(p, uTilt * .5)); }`,
    `${HEAD}in vec2 vUv; in float vX; out vec4 o; uniform sampler2D uTex; uniform vec3 uInk; uniform float uAlpha, uOn;
      void main(){ float far = smoothstep(.2, .55, abs(vX)) * mix(2.6, .7, uOn), a = 0.; for (int i = -2; i <= 2; i++) a += textureLod(uTex, vUv + vec2(float(i) * .0035 * far, 0.), far).a; a *= uAlpha / 5.; o = vec4(uInk * a, a); }`],
    dust: [`${HEAD}in vec4 aSeed; out float vSoft; out float vA; ${PLACE} uniform float uTime, uDpr, uFlow; uniform vec2 uMouse;
      void main(){ vec2 span = uView * 1.3; vec3 p = vec3(mod(aSeed.x * span.x + sin(uTime * .1 + aSeed.w * 6.) * 30., span.x) - span.x * .5, mod(aSeed.y * span.y + uTime * (4. + aSeed.w * 9.) + uFlow * (.3 + aSeed.z), span.y) - span.y * .5, aSeed.z * 700. - 300.);
        p.xy += uMouse * p.z * .05; gl_Position = place(p); vSoft = step(.86, aSeed.w); gl_PointSize = uDpr * (vSoft > .5 ? 14. + aSeed.z * 12. : 1.6 + aSeed.w * aSeed.z * 6.); vA = vSoft > .5 ? .5 : .45 + aSeed.z * .5; }`,
    `${HEAD}in float vSoft; in float vA; out vec4 o; uniform float uAlpha; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = (vSoft > .5 ? pow(max(1. - d, 0.), 1.4) : smoothstep(1., .7, d)) * vA * uAlpha; o = vec4(vec3(a), a); }`],
    // Letters: they form the portrait (uForm 1), or hang in deep space (uForm 0). Each first falls straight back from its place
    // in the portrait; once the viewer has flown past it, it returns far ahead at a new place.
    glyph: [`${HEAD}in vec2 aUv; in vec4 aCell; in vec4 aSeed; out vec2 vUv; out vec2 vAt; out float vA, vF, vLod; ${PLACE} uniform vec2 uCell, uTilt, uLean, uPan; uniform float uForm, uFly, uShow, uSize;
      float lod(float ahead){ return log2(1. + clamp(abs(ahead - P) / P * 2.6, 0., 5.) * 2.2); }
      void main(){ float f = clamp(uForm * 1.5 - aSeed.w * .5, 0., 1.); f = f * f * (3. - 2. * f); vF = f; vAt = aUv;
        float z0 = (aCell.z - .5) * 110.; vec3 home = vec3((aCell.xy - .5) * uView * 1.06 * (P - z0) / P, z0);
        float start = P * 1.04 + aSeed.z * ${DEEP}., ahead = start - uFly, size = uSize * start / P, seen = 1.; vec2 side = (aCell.xy - .5) * uView * 1.06 * start / P;
        if (ahead < 0.) { ahead = mod(ahead, ${DEEP}.); side = (aSeed.xy - .5) * uView * ${DEEP}. / P * 1.1; size = uSize * mix(1.5, 3.4, aSeed.w); seen = 1.5 * smoothstep(${DEEP}., ${DEEP}. * .8, ahead); }
        vec3 p = mix(vec3(side - uPan, P - ahead), home, f); size = mix(size, uCell.y, f); vLod = lod(ahead) * (1. - f);
        float tone = max(.1 + .9 * pow(aCell.z, 1.15), aSeed.w * .5) * mix(1., .1, step(fract(aSeed.w * 7.13), .3));
        vA = uShow * mix(tone * .62 * seen * clamp((ahead - 40.) / 230., 0., 1.) * mix(1., .6, vLod / 3.6), .06 + aCell.z * .94, f);
        p = tilt(p, uTilt * .6 * f); p.xy += vec2(uLean.x, -uLean.y) * 18. * mix(clamp(P / ahead, .3, 2.5), .6 + .2 * aSeed.w, f) * (P - p.z) / P;       // leans towards the cursor
        p.xy += (aUv - .5) * vec2(size * .62, -size); gl_Position = place(p);
        float c = aCell.w; vUv = (vec2(mod(c, 16.), floor(c / 16.)) + vec2(mix(.2, .8, aUv.x), aUv.y)) / vec2(16., 8.); }`,
    `${HEAD}in vec2 vUv, vAt; in float vA, vF, vLod; out vec4 o; uniform sampler2D uTex; uniform vec3 uInk;
      void main(){ float a = texture(uTex, vUv).a;
        if (vLod > .3) { vec2 e = exp2(vLod) * .7 / vec2(1024., 512.); a = (textureLod(uTex, vUv + e, vLod).a + textureLod(uTex, vUv - e, vLod).a + textureLod(uTex, vUv + vec2(e.x, -e.y), vLod).a + textureLod(uTex, vUv - vec2(e.x, -e.y), vLod).a) * .25;      // out of focus, and soft towards the edges of its square
          vec2 b = smoothstep(0., .3, min(vAt, 1. - vAt)); a *= mix(1., b.x * b.y * 1.3, min(vLod - .3, 1.)); }
        a = min(1., a * (1. + vF * .9) + vF * .16) * vA; o = vec4(uInk * a, a); }`],
    // The lens: the cursor's trail drags everything with it and splits its colours, fringes grow towards the edges,
    // fast moves leave streaks, and film grain covers it all.
    lens: [`${HEAD}in vec2 aUv; out vec2 vUv; void main(){ vUv = aUv; gl_Position = vec4(aUv * 2. - 1., 0., 1.); }`,
    `${HEAD}in vec2 vUv; out vec4 o; uniform sampler2D uTex, uTrail; uniform vec2 uView, uScreen, uShift; uniform float uTime, uFringe, uStreak, uGrain;
      float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uTime) * 43758.5453); }
      vec3 at(vec2 uv, vec2 d){ return vec3(texture(uTex, uv + d).r, texture(uTex, uv).g, texture(uTex, uv - d).b); }
      void main(){ vec2 d = vUv - .5; float r2 = dot(d, d); vec2 pull = (texture(uTrail, vec2(vUv.x, 1. - vUv.y)).rg * 255. - 128.) / 127. * vec2(1., -1.) / uScreen;
        vec2 uv = .5 + d * (1. + r2 * .035) / 1.012 - pull * 26., split = d * r2 * uFringe + uShift + pull * 10.8; vec3 c;
        if (uStreak > .001) { c = vec3(0.); float j = rnd(vUv * uView) * .1; for (int i = 0; i < 10; i++) c += at(uv - d * (float(i) * .1 + j) * uStreak * smoothstep(.0, .3, r2 + .05), split); c /= 10.; } else c = at(uv, split);
        c += (rnd(floor(vUv * uView)) - .5) * uGrain; o = vec4(c, 1.); }`],
  };

  function build([vs, fs]) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    ["aUv", "aCell", "aSeed"].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const { name, type } = gl.getActiveUniform(p, i); u[name] = [gl.getUniformLocation(p, name), type]; }
    return { p, u };
  }
  function use(name, values) {
    const { p, u } = programs[name];
    gl.useProgram(p); set(u, { uView: [W, H], ...values }); return u;
  }
  function set(u, values) {
    for (const k in values) {
      if (!u[k]) continue;
      const [at, type] = u[k], v = values[k];
      if (type === gl.FLOAT) gl.uniform1f(at, v); else if (type === gl.FLOAT_VEC2) gl.uniform2fv(at, v); else if (type === gl.FLOAT_VEC3) gl.uniform3fv(at, v); else gl.uniform1i(at, v);
    }
  }
  const buffer = data => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };
  // Vertex array from [attribute, buffer, size, once per letter?] rows.
  function layout(rows) {
    const v = gl.createVertexArray(); gl.bindVertexArray(v);
    for (const [i, b, n, each] of rows) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 0, 0); if (each) gl.vertexAttribDivisor(i, 1); }
    gl.bindVertexArray(null); return v;
  }
  function texture(source, mips = true) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (source) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); if (mips) { gl.generateMipmap(gl.TEXTURE_2D); const e = gl.getExtension("EXT_texture_filter_anisotropic"); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 4); } }
    return t;
  }

  /* ---------- Pictures and words ---------- */
  const pictures = new Map();
  function picture(url) {
    if (!pictures.has(url)) {
      const p = { tex: null, shown: 0 }; pictures.set(url, p);
      const img = new Image(); img.src = url;
      p.done = img.decode().then(() => { p.tex = texture(img); p.ratio = img.width / img.height; }).catch(() => {});
    }
    return pictures.get(url);
  }
  let words = [], wordsWide = 1, slash;
  const FACE = '"Helvetica Neue", Helvetica, Arimo, Arial, sans-serif';
  function drawWords() {
    words.concat(slash || []).forEach(w => gl.deleteTexture(w.tex));
    const size = Math.min(H * .187, W * .117), k = Math.min(2, 220 / size * 1.0), c = document.createElement("canvas"), x = c.getContext("2d");
    const make = text => {
      const font = `500 ${size * k}px ${FACE}`; x.font = font; if ("letterSpacing" in x) x.letterSpacing = `${-.05 * size * k}px`;
      const w = x.measureText(text).width, pad = size * k * .12;
      c.width = Math.ceil(w + pad * 2); c.height = Math.ceil(size * k * 1.2); x.font = font; if ("letterSpacing" in x) x.letterSpacing = `${-.05 * size * k}px`;
      x.textBaseline = "middle"; x.fillStyle = "#fff"; x.fillText(text, pad, c.height * .52);
      return { tex: texture(c), w: c.width / k, h: c.height / k, step: w / k };
    };
    words = S.items.map(i => make(i.title.toUpperCase())); slash = make("/");
    let at = 0; const gap = size * .24;
    words.forEach(w => { w.at = at; at += w.step + gap * 2 + slash.step; w.slash = w.at + w.step + gap; }); wordsWide = at;
  }

  /* ---------- Letters ---------- */
  const CHARS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,:;+-’'₹/&()%#abcdefghijklmnopqrstuvwxyz";
  function drawAtlas() {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const x = c.getContext("2d");
    x.font = '400 50px "IBM Plex Mono", ui-monospace, Menlo, monospace'; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff";
    [...CHARS].forEach((ch, i) => x.fillText(ch, (i % 16) * 64 + 32, Math.floor(i / 16) * 64 + 34));
    atlas = texture(c);
  }
  const code = ch => Math.max(0, CHARS.indexOf(ch));
  let face = null, lines = [];
  function portrait(img, crop, text) {
    const size = clamp(W / 190, 5, 11), cell = [size, size * 1.22], cols = Math.ceil(W * 1.06 / cell[0]), rows = Math.ceil(H * 1.06 / cell[1]);
    const c = document.createElement("canvas"); c.width = cols; c.height = rows; const x = c.getContext("2d", { willReadFrequently: true });
    let w = crop[2] * img.width, h = w * H / W; if (h > img.height * .98) { h = img.height * .98; w = h * W / H; }
    const left = clamp((crop[0] + crop[2] / 2) * img.width - w / 2, 0, img.width - w);
    x.drawImage(img, left, Math.min(crop[1] * img.height, img.height - h), w, h, 0, 0, cols, rows);
    const px = x.getImageData(0, 0, cols, rows).data, n = cols * rows, cells = new Float32Array(n * 4), seeds = new Float32Array(n * 4), say = text.toUpperCase().replace(/\s+/g, "");
    for (let i = 0; i < n; i++) {
      const l = (px[i * 4] * .3 + px[i * 4 + 1] * .59 + px[i * 4 + 2] * .11) / 255, tone = S.dark ? l : 1 - l;         // the ink is dark when the lights are on
      cells.set([(i % cols + .5) / cols, 1 - (Math.floor(i / cols) + .5) / rows, tone, code(say[i % say.length])], i * 4);
      seeds.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
    }
    // Stretch the tones, so the darkest part of the photo is black and the lightest is white.
    const tones = Array.from({ length: n }, (_, i) => cells[i * 4 + 2]).sort((p, q) => p - q), lo = tones[Math.floor(n * .08)], hi = tones[Math.floor(n * .97)];
    for (let i = 2; i < n * 4; i += 4) cells[i] = clamp((cells[i] - lo) / (hi - lo)) ** .85;
    if (face) { gl.deleteBuffer(face.a); gl.deleteBuffer(face.b); gl.deleteVertexArray(face.vao); }
    const a = buffer(cells), b = buffer(seeds); face = { a, b, n, cell, vao: layout([[0, buffers.quad, 2], [1, a, 4, 1], [2, b, 4, 1]]) };
  }
  const lineSize = () => clamp(W * .03, 20, 52);
  // The sentences are placed letter by letter, so each can come apart on its own.
  function setLines(texts) {
    const wrap = Math.floor((W * .84) / (lineSize() * .47));
    lines = texts.map((t, i) => {
      const rows = [""]; for (const w of t.toUpperCase().split(" ")) { const r = rows.at(-1); if (r && (r + " " + w).length > wrap) rows.push(w); else rows[rows.length - 1] = r ? r + " " + w : w; }
      const letters = []; rows.forEach((r, y) => [...r].forEach((ch, x) => ch !== " " && letters.push({ x: x - (r.length - 1) / 2, y: (rows.length - 1) / 2 - y, c: code(ch), a: Math.random() * 6.283, d: .35 + Math.random(), z: Math.random(), w: Math.random() })));
      return { letters, at: [((i * .618 + .5) % 1 - .5) * .5, ((i * .37 + .5) % 1 - .5) * .55] };
    });
  }
  // The viewer moves sideways too, so that each line in turn is straight ahead.
  function pan(cycle) {
    const t = mod(S.travel, cycle), k = ease(mod(t, 1)), at = i => lines[mod(i, cycle) - 1]?.at || [0, 0], a = at(Math.floor(t)), b = at(Math.floor(t) + 1);
    return [mix(a[0], b[0], k) * W, mix(a[1], b[1], k) * H];
  }
  // A line waits in the distance as loose letters, gathers as the viewer arrives, then flies past and comes apart.
  function drawLines(cycle, shown) {
    const size = lineSize(), data = [], view = pan(cycle), t = mod(S.travel, cycle);
    lines.forEach((l, i) => {
      let d = t - (i + 1); if (d > cycle - 3.2) d -= cycle;
      if (d < -3.2 || d > 1.2) return;
      const near = 1 - step(.12, .95, Math.abs(d)), loose = i ? step(1.15, 1.9, t) : 1, seen = step(-3.2, -2.4, d) * shown;
      for (const g of l.letters) {
        const met = ease(clamp((near - g.w * .3) / .7)), out = (1 - met) * loose, far = (96 + g.z * 288) * clamp(W / 1440, .4, 1.3) * out;
        const z = d * GAP + (g.d - .85) * 1080 * out, ahead = DEPTH - z; if (ahead < 60) continue;
        data.push(l.at[0] * W - view[0] + g.x * size * .47 + Math.cos(g.a) * far, l.at[1] * H - view[1] + g.y * size * 1.15 + Math.sin(g.a) * far * .7, z, g.c, size, seen * mix(.4, 1, met) * clamp((ahead - 60) / 230));
      }
    });
    if (!data.length) return;
    gl.useProgram(programs.line.p); set(programs.line.u, { uView: [W, H], uLean: S.lean, uTex: 0, uInk: ink() });
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers.lines); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW);
    gl.bindVertexArray(buffers.lineLayout); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, data.length / 6);
  }
  SHADERS.line = [`${HEAD}in vec2 aUv; in vec4 aCell; in vec4 aSeed; out vec2 vUv; out vec2 vAt; out float vA, vF, vLod; ${PLACE} uniform vec2 uLean;
    void main(){ vF = 0.; vAt = aUv; vec3 p = aCell.xyz; float ahead = P - p.z; vLod = log2(1. + max(abs(ahead - P) / P * 2.6 - .35, 0.) * 1.6); vA = aSeed.y * mix(1., .6, min(vLod / 3.6, 1.));
      p.xy += vec2(uLean.x, -uLean.y) * 18. * clamp(P / ahead, .3, 2.5) * ahead / P + (aUv - .5) * vec2(aSeed.x * .62, -aSeed.x); gl_Position = place(p);
      float c = aCell.w; vUv = (vec2(mod(c, 16.), floor(c / 16.)) + vec2(mix(.2, .8, aUv.x), aUv.y)) / vec2(16., 8.); }`, SHADERS.glyph[1]];

  /* ---------- The cursor's trail ---------- */
  // A small grid over the screen that remembers which way the cursor moved, and forgets it again within a second.
  const TW = 96, TH = 60, trail = new Float32Array(TW * TH * 2), dots = new Uint8Array(TW * TH * 4).fill(128);
  let cursor = null, trailTex;
  function follow(dt) {
    const at = still.matches ? null : S.at, fade = .94 ** (dt * 60), quiet = S.drag === 0;
    let vx = 0, vy = 0; if (at && cursor) { vx = clamp((at[0] - cursor[0]) / (dt * 2400), -1, 1); vy = clamp((at[1] - cursor[1]) / (dt * 2400), -1, 1); }
    cursor = at && [...at]; const moving = Math.abs(vx) + Math.abs(vy) > .01;
    if (quiet && !moving) return;
    const cx = moving ? at[0] / W * TW : 0, cy = moving ? at[1] / H * TH : 0, r = TW * .12, take = 1 - .45 ** (dt * 60); let most = 0;
    for (let y = 0, i = 0; y < TH; y++) for (let x = 0; x < TW; x++, i += 2) {
      let a = trail[i] * fade, b = trail[i + 1] * fade;
      if (moving) { const k = Math.max(0, 1 - Math.hypot(x + .5 - cx, y + .5 - cy) / r) * take; a += (vx - a) * k; b += (vy - b) * k; }
      trail[i] = a; trail[i + 1] = b; most = Math.max(most, Math.abs(a), Math.abs(b));
      dots[i * 2] = 128 + Math.round(a * 127); dots[i * 2 + 1] = 128 + Math.round(b * 127);
    }
    if (most < .004) { trail.fill(0); dots.fill(128); most = 0; }
    S.drag = most; gl.bindTexture(gl.TEXTURE_2D, trailTex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, TW, TH, 0, gl.RGBA, gl.UNSIGNED_BYTE, dots);
  }
  // How a tile on the reel hangs: it ripples, leans towards the cursor and swings when the reel turns.
  const hang = (z, front) => still.matches ? { uCloth: 0, uSlip: [0, 0], uSplit: [0, 0] } : {
    uCloth: front ? 1 : .75, uTime: performance.now() / 1000 % 1000, uLean: S.lean, uSwing: clamp(S.speed * .35, -1, 1),
    uSlip: front ? S.lean.map(v => v * .01) : [0, 0], uSplit: front ? [S.lean[0] * 4.7 / z.w, S.lean[1] * 4.7 / z.h] : [0, 0],
  };

  /* ---------- Sizes ---------- */
  const narrow = () => W <= 900;
  function sizes() {
    const side = narrow(), m = Math.max(16, W * .0278), col = (W - 2 * m - 11 * 24) / 12;
    let w = side ? W * .76 : Math.min(5 * col + 4 * 24, H * .56 * 1.6) * .92, h = w / 1.6;
    if (side && h > H * .3) { h = H * .3; w = h * 1.6; }
    const gap = side ? w * .1 : h * .17, count = Math.max(1, S.items.length) * 2, each = (side ? w : h) + gap;
    const big = side ? Math.min(W * .84, H * .6) : Math.min(W * .62, H * .78 * 1.6);
    const small = side ? W * .5 : Math.min(W * .3, H * .4 * 1.6);
    return { side, w, h, each, count, radius: each * count / (Math.PI * 2), lift: side ? H * .5 - H * .13 - h / 2 - 20 : 0, big, small };
  }
  function galleryAt() {
    const z = sizes(), w = mix(z.big, z.small, S.info), h = w / 1.6;
    return { w, h, stepX: w + 14, stepY: h + 14, lift: z.side ? mix(0, H * .24, S.info) : 0 };
  }

  // Which picture of the open gallery is at a point on the screen.
  function pictureAt(x, y) {
    const g = galleryAt(), item = S.items[S.active], cx = Math.round((x - W / 2 + S.panX) / g.stepX), cy = Math.round((y - H / 2 + S.panY + g.lift) / g.stepY);
    return S.info > .5 && cx !== Math.round(S.panX / g.stepX) ? "" : item.images[mod(cx * 2 + cy, item.images.length)];
  }

  /* ---------- Drawing ---------- */
  const ink = () => S.dark ? [.925, .925, .91] : [.05, .05, .05];
  const ghost = () => S.dark ? [.173, .176, .169] : [.6, .6, .592];
  const paper = () => S.dark ? [.043, .043, .043] : [.725, .725, .725];
  const sheet = () => { gl.bindVertexArray(buffers.grid); gl.drawArrays(gl.TRIANGLES, 0, grid); };
  const fit = (r, want = 1.6) => r > want ? [want / r, 1] : [1, r / want];
  let clip = { tex: null, video: null, url: "" };

  function card(item, z, extra, front) {
    const live = front && clip.fresh && clip.url === item.clip, p = picture(item.images[0]); if (!p.tex) return;
    gl.bindTexture(gl.TEXTURE_2D, live ? clip.tex : p.tex);
    use("card", { uTex: 0, uSize: [z.w, z.h], uBig: [1, 1], uAt: [0, 0], uTilt: S.tilt, uRadius: z.radius, uSide: z.side ? 1 : 0, uMix: 0, uBow: 0, uLift: z.lift, ...hang(z, front), uFit: fit(live ? clip.video.videoWidth / clip.video.videoHeight : p.ratio), uBlur: 0, ...extra });
    sheet();
  }
  function reel() {
    const z = sizes(), n = S.items.length, turn = Math.PI * 2 / z.count, out = 1 - S.gallery, cards = [];
    for (let i = 0; i < z.count; i++) {
      let d = mod(i - S.pos + z.count / 2, z.count) - z.count / 2;
      cards.push({ item: S.items[i % n], index: i % n, d, a: d * turn });
    }
    cards.sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
    // The far side of the drum shows through the gaps, small and out of focus.
    for (const c of cards) if (Math.cos(c.a) < -.3) card(c.item, z, { uAngle: c.a, uGrey: 1, uShade: S.dark ? .55 : .8, uBlur: 3, uAlpha: S.shown * out * .85 });
    if (!z.side) names(out);
    for (const c of cards) {
      if (Math.cos(c.a) < .25) continue;
      const near = clamp(1 - Math.abs(c.d) * 1.6), lit = Math.max(near, S.hover === c.index && Math.abs(c.d) < 2 ? 1 : 0), front = Math.abs(c.d) < .5;
      if (front && S.gallery > 0) continue;                         // the gallery draws this one as it grows
      card(c.item, z, { uAngle: c.a, uGrey: 1 - lit, uShade: mix(.8, 1, lit), uAlpha: S.shown * out }, front);
    }
  }
  function names(out) {
    if (!words.length) return;
    const n = words.length, a = Math.floor(mod(S.pos, n)), b = (a + 1) % n, t = ease(clamp((mod(S.pos, 1) - .1) / .8));
    const from = words[a].at, to = b ? words[b].at : wordsWide, shift = mix(from, to, t), left = -W * .46, r = W * .78;
    words.forEach((w, i) => {
      const x = mod(w.at - shift + left + wordsWide * .5, wordsWide) - wordsWide * .5, on = Math.max(i === a ? 1 - t : 0, i === b ? t : 0), I = ink(), G = ghost();
      const show = S.shown * out;
      for (const at of [x, x + wordsWide]) {
        if (at < W && at + w.w > -W) { gl.bindTexture(gl.TEXTURE_2D, w.tex); use("word", { uTex: 0, uSize: [w.w, w.h], uX: at, uRadius: r, uTilt: S.tilt, uInk: I.map((v, k) => mix(G[k], v, on)), uOn: on, uAlpha: show }); sheet(); }
        const s = at + w.slash - w.at; if (s < W && s > -W) { gl.bindTexture(gl.TEXTURE_2D, slash.tex); use("word", { uTex: 0, uSize: [slash.w, slash.h], uX: s, uRadius: r, uTilt: S.tilt, uInk: G, uOn: 0, uAlpha: show }); sheet(); }
      }
    });
  }
  function gallery() {
    const item = S.items[S.active], z = sizes(), g = galleryAt(), k = item.images.length, open = ease(S.gallery), across = Math.ceil(W / g.stepX / 2) + 1, down = Math.ceil(H / g.stepY / 2) + 1;
    const cx = Math.round(S.panX / g.stepX), cy = Math.round(S.panY / g.stepY), all = [];
    for (let x = cx - across; x <= cx + across; x++) for (let y = cy - down; y <= cy + down; y++) all.push([x, y]);
    all.sort((a, b) => (a[0] || a[1] ? 0 : 1) - (b[0] || b[1] ? 0 : 1));       // the first picture grows out of the reel, so it goes on top
    for (const [x, y] of all) {
      const home = !x && !y, side = x !== cx ? 1 - S.info : 1, p = picture(item.images[mod(x * 2 + y, k)]); if (!p.tex) continue;
      p.shown = Math.min(1, p.shown + .06);
      const alpha = home ? 1 : clamp(open * 1.6 - .6) * side * p.shown; if (alpha < .01) continue;
      gl.bindTexture(gl.TEXTURE_2D, p.tex);
      use("card", { uTex: 0, uSize: [z.w, z.h], uBig: [g.w, g.h], uAt: [x * g.stepX - S.panX, S.panY - y * g.stepY + g.lift], uTilt: S.tilt, ...hang(z, true), ...(home ? {} : { uSlip: [0, 0], uSplit: [0, 0] }), uAngle: 0, uRadius: z.radius, uSide: z.side ? 1 : 0, uMix: home ? open : 1, uBow: .00042 * 1440 / Math.max(W, 700), uLift: z.lift, uFit: fit(p.ratio), uBlur: 0, uGrey: 0, uShade: 1, uAlpha: alpha });
      sheet();
    }
  }
  function dust(time, alpha) {
    gl.blendFunc(gl.ONE_MINUS_DST_COLOR, gl.ONE_MINUS_SRC_COLOR);                // dark specks on light, light on dark
    use("dust", { uTime: still.matches ? 0 : time, uDpr: D, uFlow: S.flow, uMouse: S.tilt.map(v => v * 20), uAlpha: alpha });
    gl.bindVertexArray(buffers.dust); gl.drawArrays(gl.POINTS, 0, narrow() ? 70 : 130);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  /* ---------- The loop ---------- */
  let last = 0, on = false, timer = 0, slow = 0, quality = 1;
  function loop(now) {
    timer = requestAnimationFrame(loop);
    const took = now - last, dt = Math.min(.05, took / 1000 || .016); last = now;
    // Slow computers get a softer picture instead of a jerky one. 45 ms leaves room for battery savers, which hold browsers to 33.
    slow = took > 45 ? slow + 1 : Math.max(0, slow - .5);
    if (slow > 14 && quality > .5) { slow = 0; quality -= .25; resize(); }
    const near = (a, b, speed) => still.matches ? b : a + (b - a) * (1 - Math.exp(-dt * speed));
    const was = S.pos; S.pos = near(S.pos, S.target, 6.5);
    S.speed = near(S.speed, (S.pos - was) / dt, 12); S.flow = S.flow + (S.pos - was) * 160;
    // Opening and closing run at a steady pace, so they always take the same time.
    const go = (v, to, secs) => still.matches ? to : v + clamp(to - v, -dt / secs, dt / secs);
    S.gallery = go(S.gallery, S.galleryTo, .85); S.info = near(S.info, S.infoTo, 5);
    S.panX = near(S.panX, S.toX, 8); S.panY = near(S.panY, S.toY, 8);
    const before = S.travel; S.travel = near(S.travel, S.travelTo, 3.2); S.push = near(S.push, (S.travel - before) / dt, 10);
    S.tilt = still.matches ? [0, 0] : [near(S.tilt[0], S.mouse[1] * .035, 4), near(S.tilt[1], S.mouse[0] * .05, 4)];
    const idle = !S.at || narrow(), goal = idle ? [Math.sin(now / 2300) * .55, Math.sin(now / 3100 + 1) * .4] : S.mouse;      // sways by itself where there is no cursor
    S.lean = still.matches ? [0, 0] : S.lean.map((v, i) => near(v, goal[i], 5)); follow(dt);
    if (clip.video && !clip.video.paused && clip.video.readyState > 1 && S.page === "home" && S.gallery < .01) { gl.bindTexture(gl.TEXTURE_2D, clip.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, clip.video); clip.fresh = true; }
    S.onFrame(dt); draw(now / 1000);
  }
  function draw(time) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame.fbo); gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(...paper(), 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.activeTexture(gl.TEXTURE0);
    if (S.page === "home" && S.items.length) {
      if (S.gallery < 1) reel();
      if (S.gallery > 0) gallery();
    } else if (S.page === "approach") {
      const cycle = lines.length + 1;
      if (face) {
        const d = Math.abs(mod(S.travel + cycle / 2, cycle) - cycle / 2);
        gl.bindTexture(gl.TEXTURE_2D, atlas);
        const form = 1 - step(.08, .62, d);
        use("glyph", { uTex: 0, uCell: face.cell, uTilt: S.tilt, uLean: S.lean, uPan: pan(cycle), uForm: form, uFly: mod(S.travel, cycle) * GAP, uSize: clamp(W * .0095, 10, 17), uInk: ink(), uShow: S.shown });
        gl.bindVertexArray(face.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, face.n);
        drawLines(cycle, S.shown * (1 - form));
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, trailTex); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, frame.tex);
    const v = clamp(S.speed * .0022, -.006, .006), tunnel = S.page === "approach";
    use("lens", { uTex: 0, uTrail: 1, uScreen: [W, H], uView: [canvas.width, canvas.height], uTime: still.matches ? 1 : time % 10, uFringe: tunnel ? .005 : mix(.045, .012, S.gallery) + Math.min(.03, Math.abs(S.speed) * .01), uShift: narrow() ? [v, 0] : [0, v], uStreak: tunnel ? clamp(.004 + Math.abs(S.push) * .025, 0, .05) : 0, uGrain: S.dark ? .035 : .05 });
    gl.bindVertexArray(buffers.full); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!tunnel) { gl.enable(gl.BLEND); dust(time, S.page === "home" ? S.shown * (1 - S.gallery) : 1); }      // after the lens, so the specks stay clean
  }

  /* ---------- Starting up ---------- */
  function resize() {
    W = innerWidth; H = innerHeight; D = Math.min(devicePixelRatio || 1, W > 1800 ? 1.25 : 1.6) * quality;
    canvas.width = Math.round(W * D); canvas.height = Math.round(H * D);
    if (!gl) return;
    if (frame) { gl.deleteFramebuffer(frame.fbo); gl.deleteTexture(frame.tex); }
    const tex = texture(null, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, canvas.width, canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); frame = { fbo, tex };
    if (S.items.length) drawWords(); if (S.tunnel) S.tunnel();
  }
  function start(el) {
    canvas = el; gl = el.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl) { W = innerWidth; H = innerHeight; return false; }
    programs = Object.fromEntries(Object.entries(SHADERS).map(([k, v]) => [k, build(v)]));
    const N = 20, v = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) v.push((x + a) / N, (y + b) / N);
    grid = v.length / 2;
    buffers.quad = buffer(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])); buffers.full = layout([[0, buffers.quad, 2]]); buffers.grid = layout([[0, buffer(new Float32Array(v)), 2]]);
    buffers.dust = layout([[2, buffer(Float32Array.from({ length: 130 * 4 }, Math.random)), 4]]);
    buffers.lines = gl.createBuffer(); buffers.lineLayout = gl.createVertexArray(); gl.bindVertexArray(buffers.lineLayout);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers.quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers.lines);
    [[1, 4, 0], [2, 2, 16]].forEach(([i, n, at]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 24, at); gl.vertexAttribDivisor(i, 1); });
    gl.bindVertexArray(null);
    trailTex = texture(null, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, TW, TH, 0, gl.RGBA, gl.UNSIGNED_BYTE, dots);
    addEventListener("resize", resize); resize();
    document.addEventListener("visibilitychange", () => run(!document.hidden && !document.querySelector("dialog[open]")));
    el.addEventListener("webglcontextlost", e => { e.preventDefault(); run(false); });
    el.addEventListener("webglcontextrestored", () => location.reload());
    run(!document.hidden); return true;
  }
  function run(yes) { if (!gl || yes === on) return; on = yes; if (yes) { last = performance.now(); timer = requestAnimationFrame(loop); } else cancelAnimationFrame(timer); }
  // Plays a project's clip on its card. Only one plays at a time.
  function play(url) {
    if (clip.url === (url || "")) return;
    if (clip.video) clip.video.pause();
    clip = { url: url || "", video: null, tex: clip.tex, fresh: false };
    if (!url || !gl || still.matches) return;
    clip.tex ||= texture(null, false);
    const v = clip.video = document.createElement("video"); Object.assign(v, { muted: true, loop: true, playsInline: true, src: url }); v.play().catch(() => {});
  }
  return { S, start, run, picture, sizes, galleryAt, pictureAt, portrait, setLines, drawAtlas, drawWords, play, still, clamp, mix, mod, ease, get size() { return [W, H]; } };
})();

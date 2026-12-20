/* The cursor trail's "ink": a small fluid field on an 8px grid, drawn through a 4x4 ordered dither.
   TRAIL holds the tuning, fitted to a recorded trail at slow, medium and fast speeds. */
const TRAIL = { r: 1.3964, ink: 1.2, push: 1.3528, dFade: .99981, vFade: .97744, lag: .7373, lo: .08085, gain: .80768, big: .4, iter: 8, curve: .64339, thin: 1.23395, cut: .0068512, base: .03991 };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
class TrailField {
  constructor(w, h, p = TRAIL) {
    this.w = w; this.h = h; this.p = p; const n = w * h, F = () => new Float32Array(n);
    this.d = F(); this.u = F(); this.v = F(); this.d2 = F(); this.u2 = F(); this.v2 = F(); this.q = F(); this.q2 = F(); this.g = F();
    this.box = null; this.pos = null;
  }
  /* x, y in cells. One step is 1/60 s */
  step(target) {
    const { w, h, p } = this;
    if (target) {
      if (!this.pos) this.pos = { x: target.x, y: target.y };
      const o = this.pos, nx = o.x + (target.x - o.x) * p.lag, ny = o.y + (target.y - o.y) * p.lag, dx = nx - o.x, dy = ny - o.y, len = Math.hypot(dx, dy);
      if (len > .004) this.splat(o.x, o.y, nx, ny, dx, dy);
      o.x = nx; o.y = ny;
    }
    if (!this.box) return false;
    const P = 7, b = this.box, x0 = Math.max(1, b[0] - P), y0 = Math.max(1, b[1] - P), x1 = Math.min(w - 2, b[2] + P), y1 = Math.min(h - 2, b[3] + P);
    const { d, u, v, d2, u2, v2, g } = this; let { q, q2 } = this;
    for (let y = y0; y <= y1; y++) for (let x = x0, i = y * w + x; x <= x1; x++, i++) { g[i] = (u[i + 1] - u[i - 1] + v[i + w] - v[i - w]) * .5; q[i] = q2[i] = 0; }
    for (let k = 0; k < p.iter; k++) { for (let y = y0; y <= y1; y++) for (let x = x0, i = y * w + x; x <= x1; x++, i++) q2[i] = (q[i - 1] + q[i + 1] + q[i - w] + q[i + w] - g[i]) * .25; const t = q; q = q2; q2 = t; }
    for (let y = y0; y <= y1; y++) for (let x = x0, i = y * w + x; x <= x1; x++, i++) { u[i] -= (q[i + 1] - q[i - 1]) * .5; v[i] -= (q[i + w] - q[i - w]) * .5; }
    let a = w, c = h, e = -1, f = -1;
    for (let y = y0; y <= y1; y++) for (let x = x0, i = y * w + x; x <= x1; x++, i++) {
      const sx = Math.max(0, Math.min(w - 1.001, x - u[i])), sy = Math.max(0, Math.min(h - 1.001, y - v[i])), ix = sx | 0, iy = sy | 0, fx = sx - ix, fy = sy - iy, j = iy * w + ix;
      const A = (1 - fx) * (1 - fy), B = fx * (1 - fy), C = (1 - fx) * fy, D = fx * fy;
      d2[i] = (d[j] * A + d[j + 1] * B + d[j + w] * C + d[j + w + 1] * D) * p.dFade - p.cut; if (d2[i] < 0) d2[i] = 0;
      u2[i] = (u[j] * A + u[j + 1] * B + u[j + w] * C + u[j + w + 1] * D) * p.vFade;
      v2[i] = (v[j] * A + v[j + 1] * B + v[j + w] * C + v[j + w + 1] * D) * p.vFade;
      if (d2[i] > p.lo * .5) { if (x < a) a = x; if (x > e) e = x; if (y < c) c = y; if (y > f) f = y; }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0, i = y * w + x; x <= x1; x++, i++) { d[i] = d2[i]; u[i] = u2[i]; v[i] = v2[i]; q[i] = q2[i] = 0; }
    if (e < 0) { d.fill(0); u.fill(0); v.fill(0); this.box = null; return false; }
    this.box = [a, c, e, f]; return true;
  }
  splat(ax, ay, bx, by, dx, dy) {
    const { w, h, p, d, u, v } = this, R = p.r * 2.6, L = dx * dx + dy * dy || 1e-9, b = this.box ??= [w, h, -1, -1];
    const x0 = Math.max(1, Math.floor(Math.min(ax, bx) - R)), x1 = Math.min(w - 2, Math.ceil(Math.max(ax, bx) + R)), y0 = Math.max(1, Math.floor(Math.min(ay, by) - R)), y1 = Math.min(h - 2, Math.ceil(Math.max(ay, by) + R));
    const len = Math.sqrt(L), ink = p.ink * Math.min(1, p.base + len ** p.thin), push = p.push * len ** (p.curve - 1);
    for (let y = y0; y <= y1; y++) for (let x = x0, i = y * w + x; x <= x1; x++, i++) {
      const cx = x + .5, cy = y + .5, t = Math.max(0, Math.min(1, ((cx - ax) * dx + (cy - ay) * dy) / L)), ex = cx - ax - dx * t, ey = cy - ay - dy * t, k = Math.exp(-(ex * ex + ey * ey) / (p.r * p.r));
      d[i] = Math.min(1, d[i] + ink * k); u[i] += (dx * push - u[i]) * k * .6; v[i] += (dy * push - v[i]) * k * .6;
    }
    if (x0 < b[0]) b[0] = x0; if (y0 < b[1]) b[1] = y0; if (x1 > b[2]) b[2] = x1; if (y1 > b[3]) b[3] = y1;
  }
  /* calls put(x, y, size) for every lit cell */
  each(put) {
    if (!this.box) return; const { w, d, p, box: b } = this;
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) {
      const k = d[y * w + x], t = p.lo + BAYER[(y & 3) * 4 + (x & 3)] / 16 * p.gain; if (k > t) put(x, y, k > p.big ? 6 : k > p.big * .6 ? 5 : 4);
    }
  }
}
if (typeof module !== "undefined") module.exports = { TrailField, TRAIL };

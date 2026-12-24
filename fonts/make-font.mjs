// Draws the display alphabet used for the big headings and writes it as a font.
// Run:  bun fonts/make-font.mjs   (or node)  ->  fonts/shivam-display.ttf
// Units: 1000 to the em. Capitals are 700 tall, baseline at 0.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const H = 700, STEM = 60, THIN = 25;

/* ---------- drawing ---------- */
const area = p => p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y; }, 0) / 2;
const solid = p => area(p) > 0 ? p.slice().reverse() : p;       // filled shapes run clockwise
const hole = p => area(p) < 0 ? p.slice().reverse() : p;

// Upright stroke that spreads softly at the ends marked in `f` ("b" bottom, "t" top)
function stem(x, y0 = 0, y1 = H, w = STEM, f = "bt", spread = 21, reach = 78) {
  const L = [], R = [], n = 60;
  for (let i = 0; i <= n; i++) {
    const y = y0 + (y1 - y0) * i / n;
    const d = Math.min(f.includes("b") ? y - y0 : 1e9, f.includes("t") ? y1 - y : 1e9);
    const h = w / 2 + (d < reach ? spread * (1 - d / reach) ** 2.4 : 0);
    L.push([x - h, y]); R.push([x + h, y]);
  }
  return solid([...L, ...R.reverse()]);
}
// Pen stroke along points: heavy when it travels upright, light when it travels flat.
// `flat` levels off the start ("a") or end ("b") so it sits square on the line.
function pen(pts, { thick = STEM, thin = THIN, a = 0, b = 0, reach = 70, pow = 1.7, flat = "" } = {}) {
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const T = len.at(-1), L = [], R = [];
  pts.forEach(([x, y], i) => {
    const p = pts[Math.max(0, i - 1)], q = pts[Math.min(pts.length - 1, i + 1)];
    const m = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, tx = (q[0] - p[0]) / m, ty = (q[1] - p[1]) / m;
    let h = (thin + (thick - thin) * Math.abs(ty) ** pow) / 2;
    if (a && len[i] < reach) h += a * (1 - len[i] / reach) ** 2;
    if (b && T - len[i] < reach) h += b * (1 - (T - len[i]) / reach) ** 2;
    let nx = -ty, ny = tx;
    const k = Math.max(flat.includes("a") ? 1 - len[i] / 60 : 0, flat.includes("b") ? 1 - (T - len[i]) / 60 : 0);
    if (k > 0) { nx += (Math.sign(nx) - nx) * k; ny *= 1 - k; }
    L.push([x + nx * h, y + ny * h]); R.push([x - nx * h, y - ny * h]);
  });
  return solid([...L, ...R.reverse()]);
}
const curve = (a, b, c, d, n = 44) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, u = 1 - t;
  return [0, 1].map(k => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k]);
});
const line = (a, b, n = 30) => Array.from({ length: n + 1 }, (_, i) => [0, 1].map(k => a[k] + (b[k] - a[k]) * i / n));
const arc = (cx, cy, rx, ry, d0, d1, n = 90) => Array.from({ length: n + 1 }, (_, i) => {
  const t = (d0 + (d1 - d0) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)];
});
const ring = (cx, cy, rx, ry) => [solid(arc(cx, cy, rx, ry, 0, 360, 140).slice(0, -1)), hole(arc(cx, cy, rx - STEM, ry - THIN, 0, 360, 140).slice(0, -1))];
const dot = (x, y, r = 40) => solid(arc(x, y, r, r, 0, 360, 40).slice(0, -1));
const T2 = THIN / 2;

/* ---------- letters: [advance width, shapes] ---------- */
const bar = (x0, x1, y, o = {}) => pen(line([x0, y], [x1, y]), o);
const G = {
  A: [560, () => [stem(462), pen(curve([62, 0], [70, 400], [190, H - T2], [462, H - T2]), { a: 20, flat: "a" }), pen(arc(272, 232, 190, 116, 176, 0))]],
  B: [500, () => [stem(92), pen([...line([92, H - T2], [200, H - T2], 8), ...arc(200, 536, 150, 151, 88, -90)]), pen([...line([92, 385], [215, 385], 8), ...arc(215, 199, 196, 186, 88, -90), ...line([210, 13], [92, 13], 8)])]],
  C: [610, () => [pen(arc(350, 350, 288, 348, 47, 313), { a: 13, b: 13 })]],
  D: [650, () => [stem(92), pen([...line([92, H - T2], [230, H - T2], 8), ...arc(230, 350, 350, 337.5, 89, -89), ...line([230, T2], [92, T2], 8)])]],
  E: [560, () => [pen(arc(340, 350, 278, 348, 50, 310), { a: 13, b: 13 }), bar(80, 455, 362, { b: 24, reach: 60 })]],
  F: [460, () => [stem(92), pen(curve([92, H - T2], [230, H - T2], [360, H - T2], [432, H - 34]), { b: 26 }), bar(92, 350, 372, { b: 24, reach: 60 })]],
  G: [660, () => [pen(arc(350, 350, 288, 348, 47, 300), { a: 13 }), stem(560, 0, 318), pen(curve([490, 48], [522, 70], [545, 100], [560, 150]))]],
  H: [620, () => [stem(92), stem(528), pen(arc(310, 262, 218, 150, 180, 0))]],
  I: [184, () => [stem(92)]],
  J: [330, () => [stem(238, 120, H, STEM, "t"), pen(curve([238, 150], [238, 30], [170, -40], [40, -60]), { b: 14 })]],
  K: [570, () => [stem(92), pen(curve([500, H], [430, 520], [320, 352], [104, 345]), { a: 20, thick: 46, flat: "a" }), pen(curve([180, 362], [370, 350], [420, 190], [530, 0]), { b: 20, flat: "b" })]],
  L: [450, () => [stem(92), pen(curve([92, T2], [240, T2], [350, T2], [426, 36]), { b: 26 })]],
  M: [770, () => [stem(92), stem(678), pen(curve([92, H - T2], [290, H - T2], [385, 560], [385, 262]), { b: 9 }), pen(curve([678, H - T2], [480, H - T2], [385, 560], [385, 262]), { b: 9 })]],
  N: [630, () => [stem(92), stem(538), pen(curve([92, H - T2], [420, H - T2], [210, T2], [538, T2]), { thick: 66 })]],
  O: [720, () => ring(360, 350, 306, 360)],
  P: [500, () => [stem(92), pen([...line([92, H - T2], [230, H - T2], 8), ...arc(230, 490, 208, 197, 88, -90), ...line([225, 293], [92, 293], 6)])]],
  Q: [720, () => [...ring(360, 350, 306, 360), pen(curve([380, 150], [470, 40], [560, -60], [700, -70]), { b: 14, thick: 90 })]],
  R: [560, () => [stem(92), pen([...line([92, H - T2], [225, H - T2], 8), ...arc(225, 520, 180, 167, 88, -90), ...line([222, 353], [92, 353], 6)]), pen(curve([215, 353], [400, 340], [390, 150], [518, 0]), { b: 20, flat: "b" })]],
  S: [470, () => [pen([...arc(238, 522, 168, 165, 38, 180, 50), ...curve([70, 522], [70, 370], [408, 372], [408, 186], 60).slice(1), ...arc(233, 186, 175, 173, 0, -142, 50).slice(1)], { a: 12, b: 12, pow: 1.3 })]],
  T: [560, () => [stem(280, 0, H - 6, STEM, "b"), pen(curve([32, H - 62], [90, H - T2], [170, H - T2], [282, H - T2]), { a: 26 }), pen(curve([528, H - 62], [470, H - T2], [390, H - T2], [278, H - T2]), { a: 26 })]],
  U: [620, () => [stem(92, 240, H, STEM, "t"), stem(528, 240, H, STEM, "t"), pen(arc(310, 250, 218, 248, 180, 360))]],
  V: [560, () => [pen(curve([48, H], [120, 520], [220, 260], [288, 0]), { a: 20, thick: 66, flat: "ab" }), pen(curve([288, 0], [350, 250], [440, 520], [512, H]), { b: 20, thick: 32, flat: "ab" })]],
  W: [840, () => [pen(curve([48, H], [105, 500], [190, 250], [238, 0]), { a: 20, thick: 66, flat: "ab" }), pen(curve([238, 0], [290, 240], [370, 480], [420, 640]), { thick: 32, flat: "ab" }), pen(curve([420, 640], [470, 450], [560, 220], [602, 0]), { thick: 66, flat: "ab" }), pen(curve([602, 0], [650, 250], [735, 500], [792, H]), { b: 20, thick: 32, flat: "ab" })]],
  X: [560, () => [pen(curve([48, H], [200, 480], [360, 220], [512, 0]), { a: 20, b: 20, thick: 72, flat: "ab" }), pen(curve([500, H], [380, 440], [180, 260], [60, 0]), { a: 18, b: 18, thick: 34, flat: "ab" })]],
  Y: [540, () => [stem(270, 0, 330, STEM, "b"), pen(curve([44, H], [100, 500], [230, 470], [270, 300]), { a: 20, flat: "a" }), pen(curve([496, H], [440, 500], [310, 470], [270, 300]), { a: 20, thick: 36, flat: "a" })]],
  Z: [540, () => [pen(curve([50, H - 50], [90, H - T2], [250, H - T2], [482, H - T2]), { a: 22 }), pen(line([478, H - T2], [58, T2]), { thick: 74 }), pen(curve([58, T2], [290, T2], [440, T2], [496, 52]), { b: 22 })]],
  "&": [620, () => [pen([...arc(262, 530, 140, 158, 20, 268, 60)], { a: 18 }), pen([...arc(262, 190, 196, 178, 92, 372, 80)], { b: 6 }), pen(line([240, 370], [330, 370], 10)), stem(458, 180, 452, 46, "t"), bar(360, 566, 366, { a: 12, b: 14 })]],
  "'": [170, () => [pen(curve([100, H + 10], [96, 640], [84, 600], [66, 545]), { a: 12, thick: 44 })]],
  "-": [360, () => [bar(56, 304, 330, { a: 9, b: 9 })]],
  ".": [190, () => [dot(95, 40)]],
  ",": [190, () => [dot(95, 40), pen(curve([118, 40], [118, -30], [90, -80], [50, -110]), { thick: 30, thin: 14 })]],
  " ": [250, () => []],
};
const kern = { AV: -30, VA: -70, KU: -14, TA: -60, RT: -20, LT: -60, LY: -70, YO: -40, FR: -8, "R ": -10, TH: -12, NK: 0, RV: -26, LO: -20, PA: -60, PR: -4, OA: -34, RO: -14, WO: -20, CT: -8, TO: -30, AC: 0, RK: -8 };

/* ---------- font file ---------- */
const u16 = n => [n >> 8 & 255, n & 255], u32 = n => [...u16(n >>> 16), ...u16(n & 65535)], pad = a => { while (a.length % 4) a.push(0); return a; };
const chars = Object.keys(G), order = [null, ...chars];
const glyphs = order.map(c => {
  if (c === null) return { adv: 500, shapes: [stem(120, 0, H, 20, ""), stem(380, 0, H, 20, "")] };
  const [adv, draw] = G[c]; return { adv, shapes: draw() };
}).map(g => ({ ...g, shapes: g.shapes.map(s => s.map(p => p.map(Math.round)).filter((p, i, a) => { const q = a[(i + a.length - 1) % a.length]; return p[0] !== q[0] || p[1] !== q[1]; })) }));
let glyf = [], loca = [0], maxPts = 0, maxC = 0;
for (const g of glyphs) {
  if (g.shapes.length) {
    const pts = g.shapes.flat(), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    g.box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    maxPts = Math.max(maxPts, pts.length); maxC = Math.max(maxC, g.shapes.length);
    let e = -1; const b = [...u16(g.shapes.length), ...g.box.flatMap(u16), ...g.shapes.flatMap(s => u16(e += s.length)), 0, 0];
    pts.forEach((_, i) => b.push(i ? 1 : 0x41));                 // 0x40: shapes may overlap
    let q = 0; for (const x of xs) { b.push(...u16(x - q)); q = x; }
    q = 0; for (const y of ys) { b.push(...u16(y - q)); q = y; }
    glyf.push(...pad(b));
  } else g.box = [0, 0, 0, 0];
  loca.push(glyf.length);
}
const map = new Map(chars.map((c, i) => [c.charCodeAt(0), i + 1]));
for (let i = 65; i <= 90; i++) map.set(i + 32, map.get(i));       // small letters use the capitals
map.set(0x2019, map.get(39)); map.set(0xA0, map.get(32)); map.set(0x2010, map.get(45));
const codes = [...map.keys()].sort((a, b) => a - b), segs = [...codes.map(c => [c, c, map.get(c) - c & 65535]), [65535, 65535, 1]];
const n = segs.length, lg = Math.floor(Math.log2(n)), sr = 2 * 2 ** lg;
const sub = [...u16(4), ...u16(16 + n * 8), 0, 0, ...u16(n * 2), ...u16(sr), ...u16(lg), ...u16(n * 2 - sr), ...segs.flatMap(s => u16(s[1])), 0, 0, ...segs.flatMap(s => u16(s[0])), ...segs.flatMap(s => u16(s[2])), ...segs.flatMap(() => [0, 0])];
const pairs = Object.entries(kern).filter(k => k[1]).map(([p, v]) => [order.indexOf(p[0]), order.indexOf(p[1]), v]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
const kl = Math.floor(Math.log2(pairs.length)), ks = 6 * 2 ** kl;
const boxes = glyphs.map(g => g.box), lo = k => Math.min(...boxes.map(b => b[k])), hi = k => Math.max(...boxes.map(b => b[k]));
const names = [[1, "Shivam Display"], [2, "Regular"], [3, "Shivam Display 1.0"], [4, "Shivam Display"], [5, "Version 1.0"], [6, "ShivamDisplay-Regular"]];
let off = 0; const recs = [], strs = [];
for (const [id, s] of names) { const b = [...s].flatMap(c => u16(c.charCodeAt(0))); recs.push(...u16(3), ...u16(1), ...u16(0x409), ...u16(id), ...u16(b.length), ...u16(off)); strs.push(...b); off += b.length; }
const ASC = 860, DESC = -200, lsb = glyphs.map(g => g.box[0]);
const tables = {
  "OS/2": [...u16(4), ...u16(500), ...u16(400), ...u16(5), 0, 0, ...Array(10).fill([...u16(300)]).flat(), 0, 0, ...Array(10).fill(0), ...u32(1), ...Array(12).fill(0), 83, 72, 73, 86, ...u16(64), ...u16(32), ...u16(0x2019), ...u16(ASC), ...u16(DESC), 0, 0, ...u16(ASC), ...u16(-DESC), ...u32(1), ...u32(0), ...u16(H), ...u16(H), 0, 0, ...u16(32), ...u16(2)],
  cmap: [0, 0, ...u16(1), ...u16(3), ...u16(1), ...u32(12), ...sub],
  glyf,
  head: [...u32(0x10000), ...u32(0x10000), ...u32(0), ...u32(0x5F0F3CF5), ...u16(3), ...u16(1000), ...Array(16).fill(0), ...u16(lo(0)), ...u16(lo(1)), ...u16(hi(2)), ...u16(hi(3)), 0, 0, ...u16(8), ...u16(2), ...u16(1), 0, 0],
  hhea: [...u32(0x10000), ...u16(ASC), ...u16(DESC), 0, 0, ...u16(Math.max(...glyphs.map(g => g.adv))), ...u16(Math.min(...lsb)), 0, 0, ...u16(hi(2)), ...u16(1), ...Array(14).fill(0), ...u16(glyphs.length)],
  hmtx: glyphs.flatMap((g, i) => [...u16(g.adv), ...u16(lsb[i])]),
  kern: [0, 0, ...u16(1), 0, 0, ...u16(14 + pairs.length * 6), ...u16(1), ...u16(pairs.length), ...u16(ks), ...u16(kl), ...u16(pairs.length * 6 - ks), ...pairs.flatMap(p => p.flatMap(u16))],
  loca: loca.flatMap(u32),
  maxp: [...u32(0x10000), ...u16(glyphs.length), ...u16(maxPts), ...u16(maxC), 0, 0, 0, 0, ...u16(2), ...Array(16).fill(0)],
  name: [0, 0, ...u16(names.length), ...u16(6 + recs.length), ...recs, ...strs],
  post: [...u32(0x30000), ...Array(28).fill(0)],
};
const sum = a => { let s = 0; for (let i = 0; i < a.length; i += 4) s = s + ((a[i] << 24 | a[i + 1] << 16 | a[i + 2] << 8 | a[i + 3]) >>> 0) >>> 0; return s; };
const tags = Object.keys(tables), tn = tags.length, tl = Math.floor(Math.log2(tn)), ts = 16 * 2 ** tl;
let at = 12 + 16 * tn; const dir = [...u32(0x10000), ...u16(tn), ...u16(ts), ...u16(tl), ...u16(tn * 16 - ts)], body = [];
let headAt = 0;
for (const t of tags) { const len = tables[t].length, d = pad([...tables[t]]); if (t === "head") headAt = at; dir.push(...[...t].map(c => c.charCodeAt(0)), ...u32(sum(d)), ...u32(at), ...u32(len)); for (const x of d) body.push(x); at += d.length; }
const file = Uint8Array.from([...dir, ...body].map(x => x & 255));
new DataView(file.buffer).setUint32(headAt + 8, 0xB1B0AFBA - sum(file) >>> 0);
const out = join(dirname(fileURLToPath(import.meta.url)), "shivam-display.ttf");
writeFileSync(out, file); console.log(out, file.length, "bytes,", chars.length, "characters");

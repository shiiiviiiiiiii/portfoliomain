{
const $ = s => document.querySelector(s), C = CONTENT;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pic = (o, set, key) => o.image && !bad.has(o.image) ? `<img src="${esc(o.image)}" alt="${esc(o.caption || o.title)}" data-set="${key}" data-name="${esc(o[key])}">` : set[o[key]]();
/* a wrong file name shows the drawing again instead of a broken picture */
const bad = new Set();
document.addEventListener("error", e => { const i = e.target; if (i.tagName !== "IMG" || !i.dataset.set) return; const src = i.getAttribute("src"); bad.add(src); console.warn("Image not found, check content.js:", src); i.outerHTML = (i.dataset.set === "scene" ? SCENES : ART)[i.dataset.name](); }, true);
/* image, YouTube, Vimeo or video file */
const media = (u, title, play) => {
  const y = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/), v = u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  const src = y ? `https://www.youtube-nocookie.com/embed/${y[1]}?rel=0${play ? "&autoplay=1" : ""}` : v ? `https://player.vimeo.com/video/${v[1]}${play ? "?autoplay=1" : ""}` : "";
  if (src) return `<iframe src="${esc(src)}" title="${esc(title)}" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  return /\.(mp4|webm|mov)$/i.test(u) ? `<video src="${esc(u)}" controls playsinline preload="metadata"${play ? " autoplay" : ""}></video>` : `<img src="${esc(u)}" alt="${esc(title)}" loading="lazy">`;
};
const photo = p => `<div class="pic">${pic(p, SCENES, "scene")}${p.date ? `<span class="stamp">${esc(p.date)}</span>` : ""}</div><figcaption>${esc(p.caption)}</figcaption>`;

/* header */
$("#city").textContent = C.city;
const tick = () => { const o = { hour: "2-digit", minute: "2-digit", hour12: false }; if (C.timeZone) o.timeZone = C.timeZone; $("#clock").textContent = new Date().toLocaleTimeString("en-GB", o); };
tick(); setInterval(tick, 10000);

/* ---------- big titles: a touched letter flickers through the colours, then settles ---------- */
const flick = ["#f2492f", "#ffc233", "#1b7a5c", "#1f4fa3", "#f9a8c9", "#8fcdf5"], running = new Map();
const flicker = el => {
  clearInterval(running.get(el)); let n = 0, was = -1;
  const turn = () => { if (n++ === 8) { clearInterval(running.get(el)); running.delete(el); el.style.color = ""; return; } let c; do c = Math.random() * flick.length | 0; while (c === was); was = c; el.style.color = flick[c]; };
  running.set(el, setInterval(turn, 82)); turn();
};
for (const title of document.querySelectorAll(".view h1, .view h2:not(.sr)")) {
  const words = title.textContent, split = node => { for (const n of [...node.childNodes]) { if (n.nodeType === 1) split(n); else n.replaceWith(...[...n.data].map(ch => { if (!ch.trim()) return ch; const s = document.createElement("span"); s.className = "ch"; s.textContent = ch; return s; })); } };
  split(title); const look = document.createElement("span"), say = document.createElement("span");
  look.ariaHidden = "true"; look.append(...title.childNodes); say.className = "sr"; say.textContent = words; title.append(say, look);
}
if (!calm) document.addEventListener("pointerover", e => e.target.classList?.contains("ch") && flicker(e.target));

/* ---------- hero: photographs on a string ---------- */
const hero = $("#home"), N = 48;
const camera = `<button class="cam" aria-label="Take a photo"><svg viewBox="0 0 200 190"><path d="M100 0L38 62M100 0l62 62" stroke="#111" stroke-width="4" fill="none"/>
  <rect class="btn" x="140" y="44" width="28" height="18" rx="3" fill="#111"/><path d="M62 60l10-20h56l10 20z" fill="#b92d17"/><rect x="10" y="56" width="180" height="122" rx="14" fill="#f2492f"/><path d="M10 138H190v26a14 14 0 0 1-14 14H24a14 14 0 0 1-14-14Z" fill="#ffc233"/><rect x="26" y="70" width="32" height="20" rx="4" fill="#fffdf7"/><circle cx="172" cy="78" r="6" fill="#ffc233"/>
  <circle cx="104" cy="114" r="47" fill="#111"/><circle cx="104" cy="114" r="36" fill="#fffdf7"/><g id="pupil"><circle cx="104" cy="114" r="20" fill="#1f4fa3"/><circle cx="104" cy="114" r="12" fill="#111"/><circle cx="111" cy="106" r="5.500" fill="#fff"/></g><path id="lid" d="M68 114a36 36 0 0 1 72 0Z" fill="#b92d17" opacity="0"/>
  <path d="M86 166q16 9 34 0" stroke="#111" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="46" cy="152" r="8" fill="#f9a8c9"/><circle cx="162" cy="152" r="8" fill="#f9a8c9"/></svg></button>`;
const pegs = ["#1b7a5c", "#ffc233", "#f2492f", "#1f4fa3"];
const items = [0, 1, "cam", 2, 3].map((k, i) => {
  const el = document.createElement("div"); el.className = "item";
  const p = C.album[k];
  el.innerHTML = k === "cam" ? camera : `<span class="peg" style="--c:${pegs[k % 4]}"></span><figure class="photo">${p ? photo(p) : ""}</figure>`;
  if (k === "cam" || p) $("#hang").append(el);
  return { el, k, a: [.05, -.06, .02, .07, -.05][i], av: 0, node: 0, size: 100 };
}).filter(o => o.el.isConnected);
let pts = [], rest = 0, drag = null, raf = 0, visible = true, small = false;

function layout() {
  const w = hero.clientWidth, h = hero.clientHeight; small = w <= 760;
  const y = small ? $(".intro").offsetTop + $(".intro").offsetHeight + 18 : 104;
  const room = h - y - (small ? w * .46 : w * .155) - 30;
  const size = small ? Math.min(w * .39, room / 1.5) : Math.min(w * .138, room / 1.5);
  const top = small ? y + Math.max(0, room - size * 1.45) * .42 : y;
  const ts = small ? { 0: .2, cam: .52, 1: .83 } : { 0: .36, 1: .505, cam: .645, 2: .785, 3: .92 };
  rest = w * 1.004 / N;
  pts = Array.from({ length: N + 1 }, (_, i) => ({ x: w * i / N, y: top, px: w * i / N, py: top, m: 1 }));
  pts[0].m = pts[N].m = 0;
  for (const o of items) {
    o.on = o.k in ts; o.el.style.display = o.on ? "" : "none"; if (!o.on) continue;
    o.node = Math.round(ts[o.k] * N); o.size = size * (o.k === "cam" ? .92 : [1, .9, 1.05, .96][o.k]);
    o.el.style.width = o.size + "px"; pts[o.node].m = .35;
  }
  for (let i = 0; i < 500; i++) step();
  paint();
}
function step() {
  for (const p of pts) if (p.m) { const vx = (p.x - p.px) * .965, vy = (p.y - p.py) * .965; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + (p.m < 1 ? .16 : .05); }
  if (drag) { const p = pts[drag.o.node]; p.x += (drag.x - p.x) * .5; p.y += (drag.y - p.y) * .5; }
  for (let k = 0; k < 40; k++) for (let i = 0; i < N; i++) {
    const a = pts[i], b = pts[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
    const ma = drag && i === drag.o.node ? 0 : a.m, mb = drag && i + 1 === drag.o.node ? 0 : b.m, s = ma + mb; if (!s || d < rest) continue;
    const f = (d - rest) / d / s; a.x += dx * f * ma; a.y += dy * f * ma; b.x -= dx * f * mb; b.y -= dy * f * mb;
  }
  for (const o of items) if (o.on) {
    const p = pts[o.node], vx = p.x - p.px;
    o.av += -.012 * Math.sin(o.a) + clamp((vx - (o.vx || 0)) * .0035, -.03, .03); o.vx = vx;
    o.av *= .978; o.a = clamp(o.a + o.av, -1.1, 1.1);
  }
}
function paint() {
  $("#rope").setAttribute("d", "M" + pts.map(p => p.x.toFixed(1) + " " + p.y.toFixed(1)).join("L"));
  for (const o of items) if (o.on) { const p = pts[o.node]; o.el.style.transform = `translate(${p.x - o.size / 2}px,${p.y}px) rotate(${o.a}rad)`; }
}
let last = 0, debt = 0;
function loop(t) {
  raf = 0; debt = Math.min(debt + (t - last) / 16.7, 4); last = t;
  while (debt >= 1) { step(); debt--; }
  paint();
  const moving = drag || items.some(o => o.on && (Math.abs(o.av) > .0002 || Math.abs(o.a) > .004));
  if (visible && moving) raf = requestAnimationFrame(loop);
}
const wake = () => { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(loop); } };

let lastX = 0;
hero.addEventListener("pointermove", e => {
  const r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, dx = x - lastX; lastX = x;
  const cam = items.find(o => o.k === "cam"), b = cam.el.getBoundingClientRect(), ax = e.clientX - b.left - b.width / 2, ay = e.clientY - b.top - b.height * .6, d = Math.hypot(ax, ay) || 1, m = Math.min(d / 14, 14);
  $("#pupil").setAttribute("transform", `translate(${ax / d * m} ${ay / d * m})`);
  if (drag) { const s = drag.start; drag.x = s.nx + clamp(x - s.x, -170, 170); drag.y = s.ny + clamp(y - s.y, -70, 170); if (Math.hypot(x - s.x, y - s.y) > 6) drag.moved = true; wake(); return; }
  if (calm) return;
  const over = items.find(o => o.el.contains(e.target));
  if (over) { over.av += clamp(-dx * .0009, -.025, .025); wake(); }
});
let suppress = false;
for (const o of items) o.el.addEventListener("pointerdown", e => {
  if (e.button) return; suppress = false;
  const r = hero.getBoundingClientRect(), p = pts[o.node];
  drag = { o, x: p.x, y: p.y, start: { x: e.clientX - r.left, y: e.clientY - r.top, nx: p.x, ny: p.y } };
  if (e.pointerType !== "touch") e.preventDefault(); wake();
});
const drop = () => { if (drag) { suppress = !!drag.moved; drag = null; if (calm) { for (let i = 0; i < 400; i++) step(); paint(); } else wake(); } };
addEventListener("pointerup", drop); addEventListener("pointercancel", drop);

let next = 4, slot = 0;
$(".cam").addEventListener("click", e => {
  if (suppress && e.detail) { suppress = false; return; }
  const f = $("#flash"); f.classList.remove("go"); void f.offsetWidth; f.classList.add("go");
  $("#lid").setAttribute("opacity", 1); setTimeout(() => $("#lid").setAttribute("opacity", 0), 220);
  const hung = items.filter(o => o.on && o.k !== "cam"); if (!hung.length) return;
  const o = hung[slot++ % hung.length], fig = o.el.querySelector(".photo");
  /* skip pictures already on the string */
  const shown = hung.map(h => h.cur ?? h.k); for (let i = 0; i < C.album.length && shown.includes(next % C.album.length); i++) next++;
  o.cur = next++ % C.album.length; fig.innerHTML = photo(C.album[o.cur]);
  fig.classList.remove("develop"); void fig.offsetWidth; fig.classList.add("develop");
  $("#hint").textContent = "got it. one more?";
  if (!calm) { o.av += .05; items.find(i => i.k === "cam").av -= .03; wake(); }
});
document.addEventListener("page", e => {
  visible = e.detail === "home";
  if (visible && !calm) { items.forEach((o, i) => { if (o.on) { o.av += (i % 2 ? .03 : -.03); pts[o.node].py += 9; } }); wake(); }
  if (e.detail !== "reel") tune();                 // stops a playing video
});
let lw = 0, lh = 0;
const size = () => { if (hero.clientWidth !== lw || Math.abs(hero.clientHeight - lh) > 90) { lw = hero.clientWidth; lh = hero.clientHeight; layout(); if (!calm) { items.forEach((o, i) => o.av += i % 2 ? .012 : -.012); wake(); } } };
size(); new ResizeObserver(size).observe(hero); document.fonts?.ready.then(() => { lw = 0; size(); });

/* ---------- work ---------- */
const facts = p => [p.role, p.type, p.year].filter(Boolean).join(", ");
$("#sample").hidden = !C.showSampleNote;
$("#projects").innerHTML = C.projects.map((p, i) => `<li><button data-i="${i}"><span class="in">${pic(p, ART, "art")}</span>${esc(p.title)}<small>${esc(facts(p))}</small></button></li>`).join("");
const rows = [...document.querySelectorAll("#projects button")]; let cur = -1;
const pick = i => { if (i === cur) return; cur = i; const p = C.projects[i]; rows.forEach((b, j) => b.classList.toggle("on", j === i)); $("#stage").innerHTML = pic(p, ART, "art"); $("#meta").textContent = facts(p); Pages.colour("work", p.colour); const s = $("#stage"); s.classList.remove("swap"); void s.offsetWidth; s.classList.add("swap"); };
let openI = 0;
const openP = i => { openI = i = (i + C.projects.length) % C.projects.length; const p = C.projects[i], g = p.gallery || []; $("#d-art").classList.toggle("many", g.length > 0); $("#d-art").innerHTML = pic(p, ART, "art") + g.map((u, n) => media(u, `${p.title}, ${n + 1}`)).join(""); $("#d-title").textContent = p.title; $("#d-meta").textContent = facts(p); $("#d-about").textContent = p.about; $("#d-did").innerHTML = p.did.map(d => `<li>${esc(d)}</li>`).join(""); $("#d-link").hidden = !p.link; if (p.link) $("#d-link").href = p.link; $("#dialog").scrollTop = 0; if (!$("#dialog").open) $("#dialog").showModal(); };
$("#prev").onclick = () => openP(openI - 1); $("#next").onclick = () => openP(openI + 1);
$("#dialog").addEventListener("close", () => { $("#d-art").innerHTML = ""; pick(openI); rows[openI].focus({ preventScroll: true }); });
rows.forEach((b, i) => { b.onpointerenter = b.onfocus = () => pick(i); b.onclick = () => openP(i); });
if (rows.length) pick(0);
$("#stage").onclick = () => openP(cur);
/* the wheel flips through projects, one per gesture */
let wheelAt = 0;
$("#work").addEventListener("wheel", e => { const now = performance.now(), rest = now - wheelAt; if (Math.abs(e.deltaY) < 8 || rest < 380) return; wheelAt = now; pick((cur + (e.deltaY > 0 ? 1 : -1) + rows.length) % rows.length); rows[cur].scrollIntoView({ block: "nearest" }); }, { passive: true });
$("#close").onclick = () => $("#dialog").close();
$("#dialog").onclick = e => e.target === $("#dialog") && $("#dialog").close();

/* ---------- showreel ---------- */
const bars = ["#fffdf7", "#ffc233", "#8fcdf5", "#1b7a5c", "#f9a8c9", "#f2492f", "#1f4fa3"];
const testCard = msg => `<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${msg}">${bars.map((c, i) => `<rect x="${i * 46}" width="46.500" height="126" fill="${c}"/><rect x="${i * 46}" y="126" width="46.500" height="14" fill="${bars[6 - i]}"/>`).join("")}<rect y="140" width="322" height="40" fill="#111"/><circle cx="160" cy="76" r="54" fill="#111"/><circle cx="160" cy="76" r="47" fill="#fffdf7"/><path d="M146 52l40 24-40 24z" fill="#f2492f"/><text x="160" y="166" text-anchor="middle" font-size="15" font-weight="600" fill="#fffdf7">${msg}</text></svg>`;
const channels = C.reels.length ? C.reels : [{ title: "Showreel coming soon" }]; let chan = 0, turns = 0;
const tune = () => {
  const { title, video, poster } = channels[chan];
  $("#ch").textContent = chan + 1; $("#now").textContent = video ? `Now showing: ${title}${/[.!?]$/.test(title) ? "" : "."}` : "";
  const still = poster ? `<img src="${esc(poster)}" alt="A frame from ${esc(title)}">` : testCard(esc(title));
  $("#tube").innerHTML = video ? `<button class="tune" aria-label="Play ${esc(title)}">${still}</button>` : still;
  if (video) $("#tube button").onclick = () => { $("#tube").innerHTML = media(video, title, true); $("#tube").firstElementChild.focus({ preventScroll: true }); };
};
tune();
$("#channel").onclick = () => { chan = (chan + 1) % channels.length; $("#channel").style.transform = `rotate(${++turns * 60}deg)`; const s = $("#snow"); s.classList.remove("go"); void s.offsetWidth; s.classList.add("go"); tune(); };

/* ---------- what I do: one panel open at a time ---------- */
const panels = [...document.querySelectorAll(".toys article")];
const unfold = a => panels.forEach(p => { const on = p === a; p.classList.toggle("on", on); p.querySelector(".tab").setAttribute("aria-expanded", on); p.querySelector(".body").inert = !on; });
panels.forEach(p => p.onclick = () => p.classList.contains("on") || unfold(p)); unfold(panels[0]);

/* ---------- toys ---------- */
/* graphic design: one frame, a new poster on every press */
let design = 0;
const poster = () => {
  const d = C.designs[design], next = C.designs[(design + 1) % C.designs.length], at = esc(d.focus || "50% 50%");
  $("#poster").innerHTML = `<i><img src="${esc(d.image)}" alt="${esc(d.title)}" style="object-position:${at};transform-origin:${at};scale:${+d.zoom || 1}"></i><span>${esc(d.title)}</span>`;
  new Image().src = next.image;       // have the next one ready
};
/* the pictures only load once someone opens this page */
const firstPoster = e => { if (e.detail !== "skills") return; document.removeEventListener("page", firstPoster); if (C.designs.length) poster(); };
document.addEventListener("page", firstPoster);
$("#poster").onclick = () => { design = (design + 1) % C.designs.length; poster(); };

const mix = (a, b, t) => "rgb(" + [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * t)) + ")";
const scrub = () => { const t = $("#scrub").value / 100; $("#head").style.left = `calc(${t * 100}% - ${t * 3}px)`;
  const sky = t < .5 ? mix([143, 205, 245], [247, 150, 90], t * 2) : mix([247, 150, 90], [24, 32, 74], t * 2 - 1);
  $("#frame").innerHTML = `<svg viewBox="0 0 320 180" role="img" aria-label="A bicycle crossing a hill as the sun sets"><rect width="320" height="180" fill="${sky}"/><circle cx="${230 - t * 60}" cy="${36 + t * 130}" r="24" fill="#fff2c4"/>${t > .7 ? `<path d="M40 30h3M96 52h3M160 24h3M270 40h3M296 84h3M210 60h3" stroke="#fff" stroke-width="3"/>` : ""}<path d="M0 128Q80 84 170 116T320 100V180H0Z" fill="${mix([111, 174, 124], [38, 52, 84], t)}"/><path d="M0 154H320V180H0Z" fill="${mix([47, 110, 80], [16, 22, 46], t)}"/><g transform="translate(${-30 + t * 350} 136)" fill="none" stroke="#111" stroke-width="3"><circle cx="-17" cy="8" r="11"/><circle cx="17" cy="8" r="11"/><path d="M-17 8L-6-8H11L0 8Z M11-8L17 8M9-14h8"/><path d="M-7-12L0-32L14-14" stroke="#f2492f" stroke-width="7" stroke-linejoin="round"/><circle cx="3" cy="-42" r="7" fill="#111" stroke="none"/></g></svg>`; };
$("#scrub").oninput = scrub; scrub();
$("#width").oninput = e => $("#mini").style.width = e.target.value + "%";
$("#play").onclick = e => { const on = $("#player").classList.toggle("playing"); e.target.setAttribute("aria-pressed", on); e.target.textContent = on ? "Pause" : "Play"; };
const speed = () => $("#player").style.setProperty("--sp", 10 / $("#speed").value + "s"); $("#speed").oninput = speed; speed();

/* ---------- album ---------- */
const tilt = [-2, 1.2, 2.4, -1.4, 1.6, -1, 2, -2.2];
const narrow = matchMedia("(max-width:760px)"); let cards = [], sheet = 0;
const perPage = () => narrow.matches ? 4 : 8, sheets = () => Math.max(1, Math.ceil(C.album.length / perPage()));
const place = c => { const off = Math.hypot(c.x, c.y) > 20; c.el.style.transform = off ? `translate(${c.x}px,${c.y}px) rotate(${clamp(c.x / 18, -14, 14)}deg)` : ""; c.el.classList.toggle("off", off); c.el.setAttribute("aria-pressed", off); $("#restore").hidden = !cards.some(k => k.el.classList.contains("off")); };
const lift = c => { if (c.x || c.y) c.x = c.y = 0; else { const r = c.el.parentNode.getBoundingClientRect(); c.x = (r.left + r.width / 2 > innerWidth / 2 ? -1 : 1) * r.width * .84; c.y = r.height * (r.top > innerHeight / 2 ? -.2 : .2); } place(c); };
const grab = c => {
  let s = null;
  c.el.onpointerdown = e => { if (e.button) return; s = { x: e.clientX, y: e.clientY, ox: c.x, oy: c.y, far: 0 }; c.el.setPointerCapture(e.pointerId); };
  c.el.onpointermove = e => { if (!s) return; const dx = e.clientX - s.x, dy = e.clientY - s.y; s.far = Math.max(s.far, Math.hypot(dx, dy)); if (s.far > 6) { c.el.classList.add("drag"); c.x = s.ox + dx; c.y = s.oy + dy; place(c); } };
  c.el.onpointerup = () => { if (!s) return; const tap = s.far <= 6; s = null; c.el.classList.remove("drag"); if (tap) lift(c); else { if (Math.hypot(c.x, c.y) < 45) c.x = c.y = 0; place(c); } };
  c.el.onpointercancel = () => { s = null; c.el.classList.remove("drag"); };
  c.el.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); lift(c); } };
};
const lay = () => {
  sheet %= sheets(); const n = perPage(), from = sheet * n;
  $("#prints").innerHTML = C.album.slice(from, from + n).map((p, i) => `<li style="--r:${tilt[(from + i) % 8]}deg"><p class="note hand">${esc(p.note)}</p><figure class="photo" tabindex="0" role="button" aria-pressed="false" aria-label="${esc(p.caption)}. Lift the photo to read the note">${photo(p)}</figure></li>`).join("");
  cards = [...document.querySelectorAll("#prints .photo")].map(el => ({ el, x: 0, y: 0 })); cards.forEach(grab);
  $("#restore").hidden = true; $("#turn").hidden = sheets() < 2;
};
lay(); narrow.addEventListener("change", lay);
$("#turn").onclick = () => { sheet++; lay(); const p = $("#prints"); p.classList.remove("flip"); void p.offsetWidth; p.classList.add("flip"); };
$("#restore").onclick = () => { cards.forEach(c => { c.x = c.y = 0; place(c); }); cards[0].el.focus({ preventScroll: true }); };

/* ---------- about ---------- */
$("#about-city").textContent = C.city;
$("#sides").innerHTML = C.about.sides.map(s => `<article class="side"><h3>${esc(s.name)} <small>${esc(s.label)}</small></h3><ol>${s.tracks.map(t => `<li><h4>${esc(t.title)}</h4><time>${esc(t.when)}</time><p><b>${esc(t.role)}.</b> ${esc(t.text)}</p></li>`).join("")}</ol></article>`).join("");
$("#tools").innerHTML = `<b>Played on</b> ${C.about.tools.map(esc).join(", ")}`;

/* ---------- contact ---------- */
$("#mail").textContent = C.email; $("#mail").href = "mailto:" + C.email;
$("#nav-mail").textContent = C.email; $("#nav-mail").href = "mailto:" + C.email;
$("#socials").innerHTML = C.socials.map(s => `<a href="${esc(s.url)}"${s.url === "#" ? "" : ' target="_blank" rel="noopener"'}>${esc(s.name)}</a>`).join("");
$("#year").textContent = new Date().getFullYear();
Pages.start();
}

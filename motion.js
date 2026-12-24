/* Everything that moves: dark mode, scrolling effects, the turning laptops, the project change and the opening. */
const Motion = (() => {
  const root = document.documentElement, still = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = n => Math.max(0, Math.min(1, n)), mix = (a, b, t) => a + (b - a) * t, smooth = t => t * t * (3 - 2 * t);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const store = (box, key, value) => { try { return value === undefined ? box().getItem(key) : box().setItem(key, value); } catch { return null; } };

  /* Dark mode. This file loads before the page is drawn, so the right colours are there from the start. */
  const paint = dark => {
    root.dataset.theme = dark ? "dark" : "light";
    document.querySelector("meta[name=theme-color]")?.setAttribute("content", dark ? "#5f160d" : "#b5c6ab");
  };
  paint(store(() => localStorage, "theme") === "dark");
  function theme(button) {
    const dark = root.dataset.theme !== "dark", r = button.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    store(() => localStorage, "theme", dark ? "dark" : "light");
    if (!document.startViewTransition || still.matches) return paint(dark);
    root.classList.add("theming");
    const v = document.startViewTransition(() => paint(dark));
    v.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)`] },
      { duration: 700, easing: "cubic-bezier(.65,0,.35,1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
    v.finished.finally(() => root.classList.remove("theming"));
  }

  /* Scrolling: nothing here changes how the page scrolls. Positions are read together, then written together, once a frame. */
  let jobs = [], queued = 0, last = 0;
  const run = () => {
    queued = 0;
    const h = innerHeight, reads = jobs.map(j => j.at.getBoundingClientRect());
    jobs.forEach((j, i) => { if (reads[i].bottom > -h && reads[i].top < 2 * h) j.fn(reads[i], h); });
    if (near.size) pick();
  };
  const ask = () => { queued ||= requestAnimationFrame(run); };
  addEventListener("scroll", () => {
    const y = scrollY, d = y - last;
    if (y < 80 || d < -4) root.classList.remove("down"); else if (d > 4) root.classList.add("down");
    if (y < 80 || Math.abs(d) > 4) last = y;
    ask();
  }, { passive: true });
  addEventListener("resize", ask);
  const onScroll = (at, fn) => jobs.push({ at, fn });

  /* Things that wait until they are on screen. */
  let seen = [];
  function whenSeen(el, fn, margin = "0px 0px -12% 0px", once = true) {
    const o = new IntersectionObserver(es => es.forEach(e => { fn(e.isIntersecting); if (once && e.isIntersecting) o.disconnect(); }), { rootMargin: margin });
    o.observe(el); seen.push(o);
  }

  /* A laptop: `open` runs from 0 (shut) to 1, `turn` is in degrees. */
  function pose(lap, open, turn, tilt = -20) {
    lap.firstElementChild.style.transform = `rotateX(${tilt}deg) rotateY(${turn.toFixed(2)}deg)`;
    lap.querySelector(".lid").style.transform = `translateZ(calc(var(--w) * -.33)) rotateX(${(-89.5 + 101.5 * open).toFixed(2)}deg)`;
  }

  /* One film plays at a time, the one nearest the middle of the screen. Two at once halve the frame rate. */
  let near = new Set(), playing = null;
  function pick() {
    let best = null, gap = Infinity;
    for (const v of near) {
      if (v.closest(".slide:not(.on)")) continue;
      const r = v.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - innerHeight / 2);
      if (d < gap) { gap = d; best = v; }
    }
    if (best === playing) return;
    playing?.pause(); playing = best;
    if (best) { best.src ||= best.dataset.src; best.play().catch(() => {}); }
  }
  function films(el) {
    if (still.matches) return;
    whenSeen(el, on => { if (on) near.add(el); else near.delete(el); pick(); }, "10% 0px", false);
  }

  /* The sheet that covers the page: twelve columns, used by the opening and when a project opens. */
  const OUT = "cubic-bezier(.16,1,.3,1)", EVEN = "cubic-bezier(.33,0,.67,1)", SOFT = "ease-in-out";
  const SHUT = "inset(0 0 100% 0)", FULL = "inset(0 0 0 0)", GONE = "inset(100% 0 0 0)";
  const COLUMNS = Array.from({ length: 12 }, (_, i) => `<i style="left:${(i / 12 * 100).toFixed(4)}%"></i>`).join("");
  const sheet = () => document.querySelector(".wipe");
  const go = (el, frames, duration, delay = 0, easing = OUT) => el.animate(frames, { duration, delay, easing, fill: "both" });
  const clip = (el, from, to, ms, delay) => go(el, { clipPath: [from, to] }, ms, delay);
  let sheets = 0;
  function raise(kind, inside) {                                    // puts the sheet up; returns a check that it is still the current one
    const w = sheet(), mine = ++sheets;
    w.className = `wipe on ${kind}`; w.innerHTML = COLUMNS + inside; root.classList.add("held");
    return { w, cols: [...w.querySelectorAll(":scope > i")], live: () => mine === sheets };
  }
  function drop() { sheets++; const w = sheet(); w.className = "wipe"; w.innerHTML = ""; root.classList.remove("held"); }

  /* The opening on the home page: a room of grid lines, a count to 100, then the picture lands in the page. */
  async function room(word, photo, landing) {
    if (still.matches) return;
    const { w, cols, live } = raise("room", `<div class="theatre"><div class="cube"><u class="floor"></u><u class="roof"></u><u class="west"></u><u class="east"></u>
      <div class="back"><u></u><div class="lot"><b></b><div class="meter"><s></s><em>000</em></div></div><p><img alt=""></p></div></div></div>`);
    const $ = q => w.querySelector(q), cube = $(".cube"), back = $(".back"), lot = $(".lot"), card = $(".back p"), walls = [...w.querySelectorAll(".cube > u")];
    $("b").textContent = word; $("img").src = photo;
    const near = "translateZ(150px) rotateY(-4deg) rotateX(1deg)", flat = "translateZ(0px) rotateY(0deg) rotateX(0deg)";
    go(cube, { transform: ["translateZ(-260px) rotateY(7deg) rotateX(-3deg)", near] }, 2400, 0, EVEN);
    walls.forEach(u => go(u, { opacity: [0, 1] }, 750, 0, SOFT));
    go($("b"), { opacity: [0, 1] }, 700, 500); go(card, { opacity: [0, 1] }, 700, 500);
    const count = go($("s"), { transform: ["scaleX(0)", "scaleX(1)"] }, 2400), n = $("em");
    (function tick() { if (!live()) return; const t = count.effect.getComputedTiming().progress ?? 1; n.textContent = String(Math.round(t * 100)).padStart(3, "0"); if (t < 1) requestAnimationFrame(tick); })();
    await wait(1900); if (!live()) return;
    walls.forEach(u => go(u, { opacity: [1, 0] }, 750, 0, SOFT));
    await wait(500); if (!live()) return;
    n.textContent = "100";
    go(cube, { transform: [near, flat] }, 850); go(back, { transform: ["translateZ(-1100px)", "translateZ(0px)"] }, 850);
    await wait(850); if (!live()) return;
    const r = landing().getBoundingClientRect(), at = getComputedStyle(card), px = v => `${v}px`;
    clip($(".back > u"), FULL, GONE, 902); go(lot, { opacity: [1, 0] }, 600, 0, SOFT);
    go(card, { left: [at.left, px(r.left)], top: [at.top, px(r.top)], width: [at.width, px(r.width)], height: [at.height, px(r.height)] }, 750);
    await wait(250); if (!live()) return;
    cols.forEach((c, i) => clip(c, FULL, GONE, 520, i * 12));
    await wait(652); if (live()) drop();
  }

  /* The opening on any other page: the wordmark appears, then the columns lift. */
  async function wordmark(word) {
    if (still.matches) return;
    const { w, cols, live } = raise("sign", "<b></b>"), b = w.querySelector("b"); b.textContent = word;
    clip(b, SHUT, FULL, 480, 100);
    await wait(1146); if (!live()) return;
    clip(b, FULL, GONE, 440, 0); cols.forEach((c, i) => clip(c, FULL, GONE, 440, i * 26));
    await wait(726); if (live()) drop();
  }

  /* Opening a project: the columns drop, its title rises, then the title travels to its place on the page. */
  async function cover(word) {
    const { w, cols, live } = raise("trip", "<b></b>"), b = w.querySelector("b"); b.textContent = word;
    cols.forEach((c, i) => clip(c, SHUT, FULL, 460, i * 26));
    go(b, { opacity: [0, 1], transform: ["translateY(28px)", "translateY(0px)"] }, 550, 546);
    await wait(966); return live();
  }
  async function lift(target) {
    const w = sheet(), b = w.querySelector("b"), mine = sheets; if (!b) return;
    const d = target.getBoundingClientRect().top - b.getBoundingClientRect().top;
    go(b, { transform: ["translateY(0px)", `translateY(${d}px)`] }, 820);
    w.querySelectorAll(":scope > i").forEach((c, i) => clip(c, FULL, GONE, 460, i * 26));
    await wait(820); if (mine === sheets) drop();
  }

  /* Runs every frame while `el` is on screen. */
  let page = 0;
  function loop(el, fn) {
    const mine = page; let on = false;
    const step = () => { if (!on || mine !== page) return; fn(performance.now() / 1000); requestAnimationFrame(step); };
    whenSeen(el, v => { const was = on; on = v; if (v && !was) step(); }, "10% 0px", false);
  }

  return {
    still, clamp, mix, bar: () => parseFloat(getComputedStyle(root).getPropertyValue("--bar")), smooth, wait, theme, onScroll, whenSeen, pose, films, loop, room, wordmark, cover, lift, drop,
    clear() { page++; near = new Set(); playing = null; seen.forEach(o => o.disconnect()); seen = []; jobs = []; root.classList.remove("down"); last = 0; },
    refresh: ask,
  };
})();

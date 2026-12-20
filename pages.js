/* Full-screen pages, the menu, the pixel page change and the pixel cursor trail */
const Pages = (() => {
  const $ = s => document.querySelector(s), body = document.body;
  const calm = matchMedia("(prefers-reduced-motion:reduce)");
  const names = { home: "Home", work: "Work", reel: "Reel", skills: "What I do", album: "Album", about: "About", contact: "Contact" };
  const bg = { home: "#f2f2ee", work: "#f9a8c9", reel: "#1f4fa3", skills: "#f2f2ee", album: "#191716", about: "#8fcdf5", contact: "#f2492f" };
  const inks = ["#f2492f", "#ffc233", "#1b7a5c", "#1f4fa3", "#f9a8c9", "#8fcdf5"];
  const any = a => a[Math.random() * a.length | 0];
  let current = "", busy = false, queued = null, open = false, point = null;

  /* ---- menu ---- */
  const menu = $("#nav"), button = $("#menu");
  const setMenu = on => {
    open = on; body.classList.toggle("open", on); button.textContent = on ? "Close" : "Menu";
    button.setAttribute("aria-expanded", on); menu.inert = !on; $("main").inert = on;
    if (on) menu.querySelector("[aria-current]")?.focus({ preventScroll: true });
  };
  button.onclick = () => setMenu(!open);
  addEventListener("keydown", e => { if (e.key === "Escape" && open) { setMenu(false); button.focus(); } });

  /* ---- swap which page is showing ---- */
  const show = id => {
    for (const v of document.querySelectorAll(".view")) { const on = v.id === id; v.classList.toggle("active", on); v.classList.toggle("enter", on); v.inert = !on; v.scrollTop = 0; }
    current = id; body.dataset.view = id; body.classList.remove("tint"); body.style.backgroundColor = bg[id];
    $("#page").textContent = names[id];
    document.title = id === "home" ? "Shivam Kumar, designer, editor and developer" : `${names[id]}, Shivam Kumar`;
    menu.querySelectorAll("a").forEach(a => a.hash === "#" + id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    if (open) setMenu(false);
    document.dispatchEvent(new CustomEvent("page", { detail: id }));
  };

  /* ---- pixel page change ---- */
  const wipe = $("#wipe"), wx = wipe.getContext("2d");
  const run = (cells, size, ms, grow) => new Promise(done => {
    let over = false; const t0 = performance.now();
    const end = () => { if (!over) { over = true; clearTimeout(safety); done(); } };
    const safety = setTimeout(end, ms + 250);           // background tabs don't get frames
    const frame = now => {
      if (over) return; const t = now - t0; wx.clearRect(0, 0, wipe.width, wipe.height);
      for (const c of cells) {
        let k = Math.max(0, Math.min(1, (t - c.d * (ms - 240)) / 240)); k = 1 - (1 - k) ** 3; if (!grow) k = 1 - k;
        if (k <= 0) continue; const s = k > .97 ? size + 1 : Math.ceil(size * k), o = (size - s) / 2;
        wx.fillStyle = k > .97 ? c.to : c.c; wx.fillRect(Math.floor(c.x + o), Math.floor(c.y + o), s, s);
      }
      t >= ms ? end() : requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  const grid = (to, from) => {
    const w = wipe.width = innerWidth, h = wipe.height = innerHeight, size = Math.ceil(Math.max(w, h) / (w < 760 ? 16 : 26)), cells = [];
    const far = Math.hypot(Math.max(from.x, w - from.x), Math.max(from.y, h - from.y));
    for (let y = 0; y < h; y += size) for (let x = 0; x < w; x += size)
      cells.push({ x, y, to, c: Math.random() < .45 ? any(inks) : to, d: Math.min(1, Math.hypot(x - from.x, y - from.y) / far * .72 + Math.random() * .28) });
    return [cells, size];
  };
  async function go(id, push = true) {
    if (!names[id]) id = "home";
    if (busy) { queued = [id, push]; return; }
    if (id === current) { if (open) setMenu(false); return; }
    if (push) history.pushState(null, "", "#" + id);
    const from = point || { x: innerWidth / 2, y: innerHeight / 2 }; point = null;
    if (calm.matches) { show(id); heading(); return; }
    busy = true; wipe.style.display = "block";
    const [cells, size] = grid(bg[id], from);
    await run(cells, size, 680, true); show(id); heading();
    await run(cells, size, 640, false);
    wipe.style.display = "none"; busy = false;
    if (queued) { const q = queued; queued = null; go(...q); }
  }
  const heading = () => $(`#${current} h1, #${current} h2`)?.focus({ preventScroll: true });
  document.addEventListener("click", e => {
    const a = e.target.closest?.('a[href^="#"]'); if (!a) return; e.preventDefault();
    const id = a.hash.slice(1); if (!names[id]) return;
    point = e.detail ? { x: e.clientX, y: e.clientY } : null; go(id);
  });
  addEventListener("popstate", () => go(location.hash.slice(1) || "home", false));

  /* ---- pixel cursor trail: the ink itself lives in trail.js ---- */
  const trail = $("#trail"), tx = trail.getContext("2d"), G = 8, STEP = 1000 / 60;
  let field, tint, raf = 0, aim = null, then = 0, owed = 0;
  const fit = () => {
    const r = Math.min(devicePixelRatio || 1, 2); trail.width = innerWidth * r; trail.height = innerHeight * r;
    trail.style.width = innerWidth + "px"; trail.style.height = innerHeight + "px";   // without this, sharp screens show it at double size, away from the cursor
    tx.setTransform(r, 0, 0, r, 0, 0);
    field = new TrailField(Math.ceil(innerWidth / G) + 1, Math.ceil(innerHeight / G) + 1); mixInks();
  };
  /* every cell keeps one colour for as long as it is lit */
  const mixInks = () => { tint = Uint8Array.from({ length: field.w * field.h }, () => Math.random() * inks.length); };
  const frame = now => {
    raf = 0; owed = Math.min(owed + Math.max(0, now - then), STEP * 4); then = now;
    let lit = !!field.box; while (owed >= STEP) { lit = field.step(aim); owed -= STEP; }
    tx.clearRect(0, 0, innerWidth, innerHeight);
    const lots = inks.map(() => []); field.each((x, y, s) => lots[tint[y * field.w + x]].push(x * G + (G - s) / 2, y * G + (G - s) / 2, s));
    lots.forEach((l, i) => { tx.fillStyle = inks[i]; for (let k = 0; k < l.length; k += 3) tx.fillRect(l[k], l[k + 1], l[k + 2], l[k + 2]); });
    const still = !aim || field.pos && Math.hypot(aim.x - field.pos.x, aim.y - field.pos.y) < .01;
    if (lit || !still) raf = requestAnimationFrame(frame); else mixInks();
  };
  fit(); addEventListener("resize", fit);
  addEventListener("pointermove", e => {
    if (calm.matches) return; aim = { x: e.clientX / G, y: e.clientY / G };
    if (!raf) { then = performance.now(); owed = STEP; raf = requestAnimationFrame(frame); }
  }, { passive: true });
  /* coming back into the window, or a new touch, must not draw a line from the old spot */
  const lift = () => { aim = null; field.pos = null; };
  document.documentElement.addEventListener("pointerleave", lift); addEventListener("pointerdown", e => e.pointerType === "touch" && lift(), true);

  return {
    go, get current() { return current; },
    colour(id, c) { bg[id] = c; if (current === id) { body.classList.add("tint"); body.style.backgroundColor = c; } },
    start() { menu.inert = true; const id = location.hash.slice(1); show(names[id] ? id : "home"); },
  };
})();

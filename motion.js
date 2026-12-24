/* Movement: paper grain, ring cursor, ink reveal, soft scrolling and drifting pictures. */
const Motion = (() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const wide = matchMedia("(min-width: 1024px)");
  const ease3 = t => 1 - (1 - t) ** 3;

  /* Grain: a tile of specks. A few change on every tick, so the paper seems alive. */
  const cv = document.getElementById("grain"), g = cv.getContext("2d");
  const SIZE = 512, tile = Object.assign(document.createElement("canvas"), { width: SIZE, height: SIZE });
  const tg = tile.getContext("2d"), px = tg.createImageData(SIZE, SIZE);
  const speck = n => { const a = 255 * (wide.matches ? .1 : .07); for (; n--;) px.data[(Math.random() * SIZE * SIZE | 0) * 4 + 3] = Math.random() * a; };
  const paint = () => {
    tg.putImageData(px, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    g.fillStyle = g.createPattern(tile, "repeat"); g.fillRect(0, 0, cv.width, cv.height);
  };
  const size = () => { cv.width = innerWidth; cv.height = innerHeight; paint(); };
  speck(SIZE * SIZE * 2); size(); addEventListener("resize", size);
  setInterval(() => { if (!document.hidden && !still.matches) { speck(SIZE * SIZE * .03 | 0); paint(); } }, wide.matches ? 66 : 120);

  /* Ring cursor: follows with a soft delay, centred on the real cursor. */
  const ring = document.querySelector(".pointer"); let mx = 0, my = 0, rx, ry, run = 0;
  function follow() {
    rx += (mx - rx) * .1; ry += (my - ry) * .1;
    ring.style.transform = `translate(${rx.toFixed(2)}px,${ry.toFixed(2)}px)`;
    run = Math.abs(mx - rx) + Math.abs(my - ry) > .1 ? requestAnimationFrame(follow) : 0;
  }
  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    mx = e.clientX; my = e.clientY; if (rx === undefined) { rx = mx; ry = my; }
    ring.classList.add("on"); ring.classList.toggle("light", !!e.target.closest?.(".approach,.film,.ticker"));
    if (!run) run = requestAnimationFrame(follow);
  });
  document.documentElement.addEventListener("mouseleave", () => ring.classList.remove("on"));

  /* Ink: text starts as a blurred, warped stain and settles into letters. */
  let count = 0;
  function ink(els, dur = 1800) {
    els = [...els]; if (!els.length) return;
    const show = () => els.forEach(e => { e.classList.remove("inked"); e.style.filter = ""; });
    if (still.matches) return show();
    const id = "ink" + ++count, box = document.getElementById("inks");
    box.insertAdjacentHTML("beforeend", `<filter id="${id}" x="-25%" y="-50%" width="150%" height="200%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="4" seed="${count}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="70" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="10"/></filter>`);
    const f = document.getElementById(id), d = f.children[1], b = f.children[2];
    els.forEach(e => { e.style.filter = `url(#${id})`; e.classList.remove("inked"); e.animate({ opacity: [0, getComputedStyle(e).opacity] }, { duration: 200, easing: "ease-out" }); });
    const t0 = performance.now(); let done = false;
    const end = () => { if (!done) { done = true; show(); f.remove(); } };
    (function step() {
      if (done) return;
      const k = 1 - ease3(Math.min(1, (performance.now() - t0) / dur));
      d.setAttribute("scale", 70 * k); b.setAttribute("stdDeviation", 10 * k);
      k > 0 ? requestAnimationFrame(step) : end();
    })();
    setTimeout(end, dur + 400);                                    // text is never left blurred, even in a background tab
  }

  /* Soft scrolling with a mouse wheel or trackpad. Keyboard and touch stay native. */
  let from = 0, to = 0, t0 = 0, at = -1, going = 0;
  const stopScroll = () => { cancelAnimationFrame(going); going = 0; };
  addEventListener("wheel", e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented || still.matches || !wide.matches || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const max = document.documentElement.scrollHeight - innerHeight; if (max <= 0) return;
    e.preventDefault();
    if (!going) to = scrollY;
    to = Math.max(0, Math.min(max, to + e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1)));
    from = scrollY; t0 = performance.now(); at = -1;
    if (!going) going = requestAnimationFrame(glide);
  }, { passive: false });
  function glide(now) {
    if (at >= 0 && Math.abs(scrollY - at) > 3) return stopScroll();  // something else moved the page
    const t = Math.min(1, Math.max(0, now - t0) / 1500), y = from + (to - from) * Math.min(1, 1.001 - 2 ** (-10 * t));
    scrollTo({ top: y, behavior: "instant" }); at = scrollY;
    going = t < 1 ? requestAnimationFrame(glide) : 0;
  }
  addEventListener("keydown", stopScroll); addEventListener("pointerdown", stopScroll);

  /* Pictures drift slowly inside their frames. */
  let pics = [], queued = 0;
  const drift = () => {
    queued = 0;
    for (const [box, img] of pics) {
      const r = box.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) continue;
      const p = Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight + r.height)));
      img.style.transform = still.matches ? "" : `translateY(${(-16.6 * p).toFixed(2)}%)`;
    }
  };
  const ask = () => { queued ||= requestAnimationFrame(drift); };
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask);

  /* Things that wait until they are on screen. */
  let seen = [];
  function whenSeen(el, fn, margin = "0px 0px -20% 0px", once = true) {
    const o = new IntersectionObserver(es => es.forEach(e => { fn(e.isIntersecting, e); if (once && e.isIntersecting) o.disconnect(); }), { rootMargin: margin });
    o.observe(el); seen.push(o);
  }
  return {
    still, ink, whenSeen, stopScroll,
    enter(root) { seen.forEach(o => o.disconnect()); seen = []; pics = [...root.querySelectorAll(".par")].map(b => [b, b.querySelector("img")]); drift(); },
  };
})();

/* Movement: paper grain, ring cursor, ink reveal and drifting pictures. Scrolling is left to the browser. */
const Motion = (() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const wide = matchMedia("(min-width: 1024px)");
  const ease3 = t => 1 - (1 - t) ** 3;

  /* Grain: drawn once, then left alone. A second, sparser layer shifts about so the paper seems alive.
     Moving a layer costs almost nothing; redrawing the whole screen would not. */
  const SIZE = 512;
  const tile = n => {
    const cv = Object.assign(document.createElement("canvas"), { width: SIZE, height: SIZE }), g = cv.getContext("2d"), px = g.createImageData(SIZE, SIZE);
    const a = 255 * (wide.matches ? .1 : .07);
    for (let i = 0; i < n; i++) px.data[(Math.random() * SIZE * SIZE | 0) * 4 + 3] = Math.random() * a;
    g.putImageData(px, 0, 0); return `url(${cv.toDataURL()})`;
  };
  const [base, lively] = document.getElementById("grain").children;
  base.style.backgroundImage = tile(SIZE * SIZE * 1.6); lively.style.backgroundImage = tile(SIZE * SIZE * .25);
  setInterval(() => {
    if (!document.hidden && !still.matches) lively.style.transform = `translate3d(${-(Math.random() * SIZE | 0)}px,${-(Math.random() * SIZE | 0)}px,0)`;
  }, 110);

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
  function ink(els, dur = 1400) {
    els = [...els]; if (!els.length) return;
    const show = () => els.forEach(e => { e.classList.remove("inked"); e.style.filter = ""; });
    if (still.matches) return show();
    const small = els.filter(e => !e.matches(".t6,.t7"));            // warping is costly, so small text just comes into focus
    small.forEach(e => { e.classList.remove("inked"); e.animate({ opacity: [0, getComputedStyle(e).opacity], filter: ["blur(6px)", "blur(0px)"] }, { duration: 900, easing: "cubic-bezier(.2,.7,.2,1)" }); });
    els = els.filter(e => !small.includes(e)); if (!els.length) return;
    const id = "ink" + ++count, box = document.getElementById("inks");
    box.insertAdjacentHTML("beforeend", `<filter id="${id}" x="-25%" y="-50%" width="150%" height="200%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="${count}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="70" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="10"/></filter>`);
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
    setTimeout(end, dur + 300);                                    // text is never left blurred, even in a background tab
  }

  /* Pictures drift slowly inside their frames. Where the browser can tie this to scrolling by itself, style.css does it. */
  let pics = [], queued = 0;
  const byCss = CSS.supports("animation-timeline: view()");
  const drift = () => {
    queued = 0;
    for (const [box, img] of pics) {
      const r = box.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) continue;
      const p = Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight + r.height)));
      img.style.transform = still.matches ? "" : `translate3d(0,${(-16.6 * p).toFixed(2)}%,0)`;
    }
  };
  const ask = () => { queued ||= requestAnimationFrame(drift); };
  if (!byCss) { addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); }

  /* Things that wait until they are on screen. */
  let seen = [];
  function whenSeen(el, fn, margin = "0px 0px -20% 0px", once = true) {
    const o = new IntersectionObserver(es => es.forEach(e => { fn(e.isIntersecting, e); if (once && e.isIntersecting) o.disconnect(); }), { rootMargin: margin });
    o.observe(el); seen.push(o);
  }
  return {
    still, ink, whenSeen,
    enter(root) { seen.forEach(o => o.disconnect()); seen = []; if (byCss) return; pics = [...root.querySelectorAll(".par")].map(b => [b, b.querySelector("img")]); drift(); },
  };
})();

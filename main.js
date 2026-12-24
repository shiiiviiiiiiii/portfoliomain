/* Builds the pages, and joins the text on them to the graphics. */
(() => {
  const C = CONTENT, S = Scene.S, { flicker, bars, words, sound } = Text, { clamp, mod, ease } = Scene;
  const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const root = document.documentElement, body = document.body, main = $("#main"), head = $(".head"), menu = $("#menu"), veil = $(".veil"), film = $(".film"), still = Scene.still;
  const wait = ms => new Promise(r => setTimeout(r, still.matches ? 0 : ms)), pad = n => String(n).padStart(3, "0"), n = C.work.length;
  const out = l => `<a class="hl" href="${esc(l.url)}" target="_blank" rel="noopener"><span class="fx">${esc(l.name || l.text)}</span></a>`;
  const drawn = Scene.start($("#gl"));
  S.items = C.work;

  /* ---------- The parts that stay on every page ---------- */
  head.innerHTML = `<div class="h1"><a class="hl" href="#home"><span class="fx logo">${esc(C.name)}</span></a><span class="fx role dim">${esc(C.role)}</span></div>
    <div class="h2"><span class="fx">${esc(C.place)}</span><time>--:--:--</time></div>
    <div class="h3"><button type="button" class="hl lights"><span class="fx"></span></button><button type="button" class="hl snd"><span class="fx"></span><span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></button></div>
    <nav class="h4" aria-label="Pages"><a class="hl" href="#contact"><span class="fx">Contacts</span></a><a class="hl" href="#approach"><span class="fx">Approach</span></a><button type="button" class="snd snd2"><span class="fx"></span></button><button type="button" class="open" aria-expanded="false" aria-controls="menu"><span class="fx">Menu</span></button></nav>`;
  menu.innerHTML = `<span class="lab dim">Menu</span><nav><a href="#home">Homepage</a><a href="#approach">Approach</a><a href="#contact">Contacts</a></nav><div class="out lab">${C.socials.map(out).join("")}</div><button type="button" class="lab lights"><span class="fx"></span></button>`;
  setInterval(() => { $(".h2 time").textContent = `${new Date().toLocaleTimeString("en-GB", { timeZone: C.timeZone })} ${C.zone}`; }, 1000);

  // Hovering shuffles the letters and closes the bars.
  const dress = el => $$(".hl", el).forEach(h => { bars(h); h.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") { $$(".fx", h).forEach(f => flicker(f)); sound.tick(2200, .1); } }); });

  function lights(dark) {
    S.dark = dark; root.dataset.theme = dark ? "dark" : "light"; $("meta[name=theme-color]").content = dark ? "#0b0b0b" : "#b9b9b9";
    $$(".lights").forEach(b => { flicker($(".fx", b), dark ? "Lights on" : "Lights off"); });
    if (S.tunnel) S.tunnel();
  }
  let dark = true; try { dark = localStorage.getItem("lights") !== "on"; } catch { /* private mode */ }
  $$(".lights").forEach(b => b.addEventListener("click", () => { lights(!S.dark); try { localStorage.setItem("lights", S.dark ? "off" : "on"); } catch { /* private mode */ } }));
  const heard = () => { body.classList.toggle("loud", sound.on); $$(".snd").forEach(b => { b.setAttribute("aria-pressed", sound.on); flicker($(".fx", b), sound.on ? "Sound on" : "Sound off"); }); };
  $$(".snd").forEach(b => b.addEventListener("click", () => { sound.toggle(); heard(); }));
  lights(dark); heard(); dress(head); dress(menu);

  const opener = $(".open");
  function toggleMenu(open) {
    body.classList.toggle("menuOpen", open); menu.inert = !open; opener.setAttribute("aria-expanded", open); flicker($(".fx", opener), open ? "Close" : "Menu");
    if (open) $("nav a", menu).focus({ preventScroll: true }); else if (menu.contains(document.activeElement)) opener.focus();
  }
  opener.addEventListener("click", () => toggleMenu(menu.inert));
  menu.addEventListener("click", e => e.target.closest("nav a") && toggleMenu(false));

  /* ---------- Pages ---------- */
  const views = {
    home: () => `<h1 class="real">${esc(C.name)}, ${esc(C.role.toLowerCase())}: selected work</h1><section class="home" aria-label="Selected work">
      <span class="side l lab ui"></span><span class="side r lab ui"></span>
      ${["a", "b", "c", "d"].map(k => `<i class="br ${k}" aria-hidden="true"></i>`).join("")}${[0, 1, 2, 3].map(() => `<span class="corner lab ui"></span>`).join("")}
      <ol class="list lab ui">${C.work.map(w => `<li><a href="#work/${w.slug}"><span><span class="hl"><span class="fx">${esc(w.title)}</span></span></span><span><span class="hl"><span class="fx">${esc(w.kind)}</span></span></span></a></li>`).join("")}</ol>
      <div class="desc ui"><p class="say"></p><p class="more lab"></p></div>
      <div class="gal lab" role="region" aria-label="Project gallery" tabindex="-1" inert><span class="tl"></span><span class="tr"></span><span class="bl"></span><span class="bc">(Drag to navigate)</span>
        <div class="info"></div><button type="button" class="hl x"><span class="fx">Close</span></button><button type="button" class="hl btn" aria-expanded="false"><span class="fx">Project info</span></button></div></section>`,
    approach: () => `<section class="approach"><h1 class="real">About ${esc(C.name)}: how I work</h1><p class="real">${C.approach.lines.map(esc).join(" ")}</p></section>`,
    contact: () => {
      const w = s => s.split(" ").map(x => `<span class="w">${esc(x)}</span>`).join(" "), blank = (id, hint, type, fill) => `<label class="w blank"><span>${hint}</span><input name="${id}" type="${type}" placeholder="${hint}" aria-label="${hint}" autocomplete="${fill}" required></label>`;
      const pick = id => `<button type="button" class="w pick" data-list="${id}"></button>`;
      return `<section class="contact"><div class="in"><aside class="lab"><span class="hi fx">Let’s talk</span><div>${C.socials.map(out).join("")}</div>
        <div><a class="hl" href="mailto:${esc(C.email)}"><span class="fx">${esc(C.email)}</span></a>${C.phone ? `<a class="hl" href="tel:${C.phone.replace(/\s/g, "")}"><span class="fx">${esc(C.phone)}</span></a>` : ""}</div></aside>
        <form novalidate aria-labelledby="hi"><h1 id="hi" style="font:inherit">${w(`Hi ${C.name.split(" ")[0]},`)}</h1>
        ${w("I’m")} ${blank("name", "your name", "text", "name")} <br class="bm">${w("from")} ${blank("company", "company", "text", "organization")}<span class="w">.</span><br>
        ${w("I’d like to talk about")} <br class="bm">${pick("topics")}<span class="w">,</span><sup></sup><br>${w("ideally")} <br class="bm">${pick("times")}<span class="w">.</span><sup></sup><br>
        ${w("You can reach me at")}<br>${blank("email", "your email", "email", "email")}<span class="w">.</span>
        <button class="send w"><i aria-hidden="true">↳</i>Send</button><p class="note lab" role="status">Send opens your email app with this letter written</p></form></div></section>`;
    },
  };

  /* ---------- Home: the reel ---------- */
  let current = -1, idle = 0, held = false, still4 = 0, ui = {};
  function select(i, first) {
    if (i === current && !first) return;
    current = i; const w = C.work[i]; if (!ui.say) return;
    flicker(ui.l, `${pad(i + 1)} / ${pad(n)}`); flicker(ui.r, w.date.match(/^\d/) ? `©${w.date}` : w.date);
    ui.corners.forEach((c, k) => flicker(c, w.tags[k] || ""));
    $$("li", ui.list).forEach((li, k) => { li.classList.toggle("on", k === i); $$(".hl", li).forEach(h => h.classList.toggle("on", k === i)); });
    words(ui.say, w.line); flicker(ui.more, w.role); sound.tick();
    Scene.play(w.clip); w.images.slice(0, 2).forEach(Scene.picture);
  }
  function frame(dt) {
    if (S.page !== "home" || !ui.say) return;
    if (!body.classList.contains("wait")) {
      if (Math.abs(S.speed) < 6) select(mod(Math.round(S.pos), n));
      still4 += dt; idle += dt;
      if (still4 > .16 && !drag) S.target = Math.round(S.target);                 // settle on the nearest project
      if (idle > 5.5 && !held && !S.galleryTo && !still.matches && menu.inert) { S.target = Math.round(S.target) + 1; idle = 0; }
    }
    if (S.info > .3 && !drag && !still.matches) S.toY += dt * 26;                  // the strip drifts while the project is read
    // The corner marks sit around the front picture, and move out with it as the gallery opens.
    const [W, H] = Scene.size, z = Scene.sizes(), g = Scene.galleryAt(), t = ease(S.gallery), o = opening, w = Scene.mix(z.w + 26, g.w - 34, t) * o.w, h = Scene.mix(z.h + 26, g.h - 34, t) * o.h;
    const x = W / 2, y = H / 2 - Scene.mix(z.lift, 0, t), l = x - w / 2, r = x + w / 2, a = y - h / 2, b = y + h / 2;
    [[l, a], [r - 14, a], [l, b - 14], [r - 14, b - 14]].forEach(([p, q], k) => { ui.br[k].style.transform = `translate(${p}px,${q}px)`; ui.br[k].style.opacity = o.a * (1 - S.info); });
    [[l - 12, a, -100], [r + 12, a, 0], [l - 12, b - 16, -100], [r + 12, b - 16, 0]].forEach(([p, q, s], k) => { ui.corners[k].style.transform = `translate(${p}px,${q}px) translateX(${s}%)`; });
  }
  S.onFrame = frame;
  const opening = { w: 1, h: 1, a: 1 };
  function goTo(i) { S.target = Math.round(S.target) + mod(i - Math.round(S.target) + Math.floor(n / 2), n) - Math.floor(n / 2); idle = still4 = 0; }

  function openGallery(i) {
    const w = C.work[i], gal = $(".gal"); goTo(i); S.active = i; S.panX = S.panY = S.toX = S.toY = 0; S.galleryTo = 1; S.infoTo = 0; w.images.forEach(Scene.picture);
    if (still.matches) S.pos = S.target;
    select(i); body.classList.add("deep"); body.classList.remove("reading"); gal.inert = false; ui.list.inert = true; head.inert = true;
    flicker($(".tl", gal), w.title); flicker($(".tr", gal), w.date.match(/^\d/) ? `©${w.date}` : w.date); $(".bc", gal).textContent = w.films?.some(f => w.images.includes(f.poster)) ? innerWidth < 900 ? "(Tap to play)" : "(Drag to navigate, tap a still to play)" : "(Drag to navigate)"; $(".bl", gal).innerHTML = w.tags.slice(0, 2).map(esc).join("<br>");
    const next = C.work[(i + 1) % n];
    $(".info", gal).innerHTML = `<div class="in"><h2>${esc(w.title)}<small class="lab">${pad(i + 1)} / ${pad(n)}</small></h2><div class="body"><p>${esc(w.line)}</p>${w.about.map(p => `<p>${esc(p)}</p>`).join("")}
      <dl><dt>Role</dt><dd>${esc(w.role)}</dd>${w.stack ? `<dt>Stack</dt><dd>${esc(w.stack)}</dd>` : ""}<dt>${w.date.match(/^\d/) ? "Year" : "Where"}</dt><dd>${esc(w.date)}</dd></dl>
      <div class="acts">${(w.films || []).map((f, k) => `<button type="button" class="hl" data-film="${k}"><span class="fx">Play ${esc(f.title)}</span></button>`).join("")}${(w.links || []).map(out).join("")}</div>
      <p class="nextp lab"><span class="dim">Next</span>&nbsp; <a class="hl" href="#work/${next.slug}"><span class="fx">${esc(next.title)}</span></a></p></div></div>`;
    $(".info", gal).inert = true; $(".btn", gal).setAttribute("aria-expanded", false); flicker($(".btn .fx", gal), "Project info"); dress($(".info", gal));
    gal.focus({ preventScroll: true });
  }
  function read(yes) {
    S.infoTo = yes ? 1 : 0; S.toX = Math.round(S.toX / Scene.galleryAt().stepX) * Scene.galleryAt().stepX; if (yes) { S.toX = 0; S.toY = 0; }
    body.classList.toggle("reading", yes); const b = $(".gal .btn"); b.setAttribute("aria-expanded", yes); $(".gal .info").inert = !yes; flicker($(".fx", b), yes ? "Close info" : "Project info");
    if (yes) { flicker($(".info small")); $(".info").scrollTop = 0; } sound.tick(900);
  }
  function closeGallery() {
    if (!S.galleryTo) return;
    S.galleryTo = 0; S.infoTo = 0; S.toX = S.toY = 0; body.classList.remove("deep", "reading"); head.inert = false; idle = 0;
    const gal = $(".gal"); if (gal) { const back = gal.contains(document.activeElement); gal.inert = true; ui.list.inert = false; if (back) $$("a", ui.list)[current]?.focus({ preventScroll: true }); }
  }
  function setUpHome() {
    ui = { l: $(".side.l"), r: $(".side.r"), br: $$(".br"), corners: $$(".corner"), list: $(".list"), say: $(".say"), more: $(".more") };
    $$(".list li a").forEach(bars); held = false; idle = 0;
    $$(".list a").forEach((a, i) => { a.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") { held = true; goTo(i); } }); a.addEventListener("pointerleave", () => { held = false; idle = 0; }); a.addEventListener("focus", () => goTo(i)); });
    $(".gal .btn").addEventListener("click", () => read(!S.infoTo)); $(".gal .x").addEventListener("click", () => { location.hash = "home"; });
    $(".info").addEventListener("click", e => {
      const f = e.target.closest("[data-film]");
      if (f) watch(C.work[S.active].films[f.dataset.film]);
      else if (!e.target.closest("a,button,p,h2,dl")) read(false);
    });
    current = -1;
  }
  function watch(v) {
    film.innerHTML = `<p class="lab">${esc(v.title)}</p><button type="button" class="lab">Close</button><video src="${esc(v.video)}" poster="${esc(v.poster)}" controls autoplay playsinline></video>`; $("button", film).onclick = () => film.close(); film.showModal(); Scene.run(false); $("video", film).play().catch(() => {});
  }
  const filmAt = (x, y) => { const url = Scene.pictureAt(x, y); return C.work[S.active].films?.find(f => f.poster === url); };
  film.addEventListener("close", () => { film.innerHTML = ""; Scene.run(!document.hidden); });

  /* ---------- Approach: the tunnel ---------- */
  S.tunnel = null;
  async function setUpApproach() {
    const A = C.approach, [night, day] = [A.portrait, A.portraitLight].map(src => Object.assign(new Image(), { src }));
    await Promise.all([night.decode(), day.decode(), document.fonts.load('50px "IBM Plex Mono"')]).catch(() => {});
    if (!drawn || S.page !== "approach") return;
    Scene.drawAtlas(); const all = [A.hint, ...A.lines];
    S.tunnel = () => { Scene.portrait(S.dark ? night : day, A.crop, A.lines.join(" ")); Scene.setLines(all); }; S.tunnel();
    S.travel = S.travelTo = 0; S.shown = 1;
    const at = S.travelTo; await wait(1300); if (S.travelTo === at) S.travelTo = 1;      // the portrait comes apart by itself
  }

  /* ---------- Contact: the letter ---------- */
  function setUpContact() {
    const form = $("form"), picked = { topics: 0, times: 0 }, fields = $$("input", form), note = $(".note"), says = note.textContent;
    $$(".pick", form).forEach(b => {
      const id = b.dataset.list, list = C.letter[id], count = b.nextElementSibling.nextElementSibling, show = () => { flicker(b, list[picked[id]]); count.textContent = `${picked[id] + 1}/${list.length}`; };
      b.addEventListener("click", () => { picked[id] = (picked[id] + 1) % list.length; show(); sound.tick(1200); }); show();
    });
    const good = f => f.value.trim() && f.checkValidity();
    fields.forEach(f => f.addEventListener("input", () => { f.previousElementSibling.textContent = f.value || f.placeholder; form.classList.toggle("ready", fields.every(good)); note.textContent = says; note.classList.remove("bad"); }));
    form.addEventListener("submit", e => {
      e.preventDefault(); const bad = fields.find(f => !good(f));
      if (bad) { note.textContent = bad.value ? "That email address doesn’t look right" : `Add ${bad.placeholder} first`; note.classList.add("bad"); bad.focus(); return; }
      const v = Object.fromEntries(fields.map(f => [f.name, f.value.trim()])), topic = C.letter.topics[picked.topics];
      const text = `Hi ${C.name.split(" ")[0]},\n\nI’m ${v.name} from ${v.company}. I’d like to talk about ${topic}, ideally ${C.letter.times[picked.times]}.\n\nYou can reach me at ${v.email}.`;
      note.textContent = `Your email app should be open. If not, write to ${C.email}`;
      location.href = `mailto:${C.email}?subject=${encodeURIComponent(`About ${topic}`)}&body=${encodeURIComponent(text)}`;
    });
    $$(".w", form).forEach((w, i) => setTimeout(() => w.classList.add("on"), still.matches ? 0 : 150 + i * 45));
  }

  /* ---------- Moving between pages ---------- */
  const old = { about: "approach", skills: "approach", service: "approach", album: "approach", work: "home", reel: "home" };
  const titles = { home: `${C.name} | ${C.role}`, approach: `Approach | ${C.name}`, contact: `Contact | ${C.name}` };
  function where() {
    let id = decodeURIComponent(location.hash.slice(1)) || "home"; const slug = id.startsWith("work/") ? id.slice(5) : "", i = C.work.findIndex(w => w.slug === slug);
    if (slug) return { page: "home", project: i };
    id = old[id] || id; return { page: views[id] ? id : "home", project: -1 };
  }
  let page = "", turn = 0;
  function build(id) {
    page = S.page = id; ui = {}; S.tunnel = null; S.gallery = S.galleryTo = S.info = S.infoTo = 0; body.classList.remove("deep", "reading"); head.inert = false; Scene.play("");
    main.innerHTML = views[id](); dress(main); body.dataset.page = id; S.shown = id === "home" ? 1 : 0;
    flicker($(".logo"), id === "home" ? C.name : "Back to home"); $(".role").hidden = id !== "home";
    $$(".head nav a, .menu nav a").forEach(a => { const on = a.hash === `#${id}`; if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    $$(".head nav a").forEach(a => a.classList.toggle("on", a.hash === (id === "contact" ? "#approach" : "#contact")));
    if (id === "home") setUpHome(); else if (id === "approach") setUpApproach(); else setUpContact();
  }
  async function route(first) {
    const { page: id, project } = where(), mine = ++turn;
    if (id !== page) {
      if (!first) { flicker($("span", veil), project >= 0 ? C.work[project].title : { home: "Homepage", approach: "Approach", contact: "Contacts" }[id]); veil.classList.add("on"); await wait(420); if (mine !== turn) return; }
      build(id); if (!first) { main.focus({ preventScroll: true }); if (id === "home") select(mod(Math.round(S.pos), n), true); }
      await wait(60); veil.classList.remove("on");
    }
    document.title = project >= 0 ? `${C.work[project].title} | ${C.name}` : titles[id];
    if (first) await intro(); if (mine !== turn) return;
    if (project >= 0) openGallery(project); else closeGallery();
  }
  addEventListener("hashchange", () => { if (!menu.inert) toggleMenu(false); route(false); });

  // The opening: a count to 100 while the names flicker and the corner marks open out, then the reel spins in.
  const tween = (ms, f) => new Promise(done => { if (still.matches) { f(1); return done(); } const t0 = performance.now(); const go = t => { const k = clamp((t - t0) / ms); f(k); if (k < 1) requestAnimationFrame(go); else done(); }; requestAnimationFrame(go); });
  async function intro() {
    const count = $(".load .count"), which = $(".load .which"), home = page === "home";
    const ready = Promise.race([Promise.all([...(home && drawn ? C.work.map(w => Scene.picture(w.images[0]).done) : []), document.fonts.ready]), new Promise(r => setTimeout(r, 6000))]);
    if (home) {
      S.shown = 0; Object.assign(opening, { w: 0, h: 0, a: 0 }); const z = Scene.sizes(), least = [28 / (z.w + 26), 28 / (z.h + 26)]; let name = -1;
      const progress = tween(1900, k => {
        flickerCount(count, Math.round(ease(k) * 100)); const i = Math.min(n - 1, Math.floor(k * n)); if (i !== name) { name = i; flicker(which, C.work[i].title); }
        opening.a = clamp(k * 8); opening.w = Math.max(least[0], ease(clamp((k - .15) / .5))); opening.h = Math.max(least[1], ease(clamp((k - .5) / .5)));
      });
      await progress; await ready; if (drawn) Scene.drawWords();
      S.pos = still.matches ? 0 : -n * .55; S.target = 0; Object.assign(opening, { w: 1, h: 1, a: 1 });
    } else await ready;
    body.classList.remove("wait");
    $$(".head .fx").forEach((f, i) => f.offsetParent && flicker(f, undefined, { type: true, wait: 60 + i * 40 }));
    if (home) {
      $$(".list .fx").forEach((f, i) => flicker(f, undefined, { type: true, wait: 160 + i * 35 })); select(0, true);
      tween(260, k => { S.shown = k; });
      if (!drawn) { S.shown = 1; }
    }
  }
  const flickerCount = (el, v) => { el.textContent = `${pad(v)} / 100`; };

  /* ---------- Pointer, wheel, touch and keys ---------- */
  const cursor = $(".cursor"), tag = $(".tag"); bars(tag); const label = document.createElement("span"); tag.append(label);
  let drag = null, says = "", px = 0, py = 0, tx = 0, ty = 0;
  function say(t) { if (t === says) return; says = t; tag.classList.toggle("on", !!t); if (t) flicker(label, t); }
  const overFront = (x, y) => { const [W, H] = Scene.size, z = Scene.sizes(); return Math.abs(x - W / 2) < z.w / 2 + 6 ? (y - H / 2 + z.lift) / z.each : NaN; };
  function hit(x, y) {
    if (!Scene.sizes().side) { const d = Math.round(overFront(x, y)); return Number.isNaN(d) || Math.abs(d) > 1 ? null : d; }
    const [W, H] = Scene.size, z = Scene.sizes(); return Math.abs(y - H / 2 + z.lift) < z.h / 2 ? Math.round((x - W / 2) / z.each) : null;
  }
  addEventListener("pointermove", e => {
    const [W, H] = Scene.size; if (e.pointerType === "mouse") { body.classList.add("pointer"); S.mouse = [e.clientX / W * 2 - 1, e.clientY / H * 2 - 1]; S.at = [e.clientX, e.clientY]; }
    px = e.clientX; py = e.clientY; cursor.style.transform = `translate(${px}px,${py}px)`;
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 6) drag.moved = true;
      if (S.page === "approach") S.travelTo = drag.t - dy * .0032;
      else if (S.galleryTo) { if (!S.infoTo) S.toX = drag.px - dx * 1.4; S.toY = drag.py - dy * 1.4; }
      else if (S.page === "home") { const z = Scene.sizes(); S.target = drag.t - (z.side ? dx : dy) / z.each; idle = 0; }
      return;
    }
    let t = "", over = -1; const bare = e.target.id === "gl" || e.target === main;
    if (bare && S.page === "home") {
      if (S.galleryTo) t = filmAt(px, py) ? `Play ${filmAt(px, py).title}` : S.infoTo ? "" : px < W * .2 ? "Prev" : px > W * .8 ? "Next" : "Click to close";
      else { const d = hit(px, py); if (d !== null) { over = mod(Math.round(S.pos) + d, n); t = d ? "" : "Open project"; } }
    }
    S.hover = over; held = over >= 0 || !!e.target.closest?.(".list"); say(e.pointerType === "mouse" ? t : "");
  });
  (function follow() { tx += (px + 14 - tx) * .22; ty += (py + 12 - ty) * .22; tag.style.transform = `translate(${Math.min(tx, innerWidth - tag.offsetWidth - 8)}px,${ty}px)`; requestAnimationFrame(follow); })();
  document.addEventListener("pointerleave", () => { S.at = null; S.hover = -1; held = false; say(""); });
  $("#gl").addEventListener("pointerdown", e => { if (body.classList.contains("wait") || e.button) return; drag = { x: e.clientX, y: e.clientY, t: S.page === "approach" ? S.travelTo : S.target, px: S.toX, py: S.toY, moved: false }; e.target.setPointerCapture(e.pointerId); });
  const drop = e => {
    if (!drag) return; const d = drag; drag = null; still4 = 0; idle = 0; if (d.moved || e.type === "pointercancel" || S.page !== "home") return;
    if (S.galleryTo) { const v = filmAt(e.clientX, e.clientY); if (v) return watch(v); if (S.infoTo) return read(false); const x = e.clientX / innerWidth; if (x < .2) near(-1); else if (x > .8) near(1); else location.hash = "home"; return; }
    const at = hit(e.clientX, e.clientY); if (at === 0) location.hash = `work/${C.work[mod(Math.round(S.target), n)].slug}`; else if (at !== null) S.target = Math.round(S.target) + at;
  };
  $("#gl").addEventListener("pointerup", drop); $("#gl").addEventListener("pointercancel", drop);
  const near = by => { location.hash = `work/${C.work[mod(S.active + by, n)].slug}`; };
  addEventListener("wheel", e => {
    if (!menu.inert || film.open || S.page === "contact" || body.classList.contains("wait") || e.target.closest?.(".info")) return;
    const k = e.deltaMode === 1 ? 24 : 1, dy = clamp(e.deltaY * k, -240, 240), dx = clamp(e.deltaX * k, -240, 240);
    if (S.page === "approach") S.travelTo += dy * .0008; else if (S.galleryTo) { S.toX += dx; S.toY += dy; } else { S.target += (Math.abs(dy) > Math.abs(dx) ? dy : dx) * .0028; still4 = idle = 0; }
  }, { passive: true });
  addEventListener("keydown", e => {
    if (film.open || e.target.matches?.("input")) return; const k = e.key;
    if (k === "Escape") { if (!menu.inert) toggleMenu(false); else if (S.infoTo) read(false); else if (S.galleryTo) location.hash = "home"; return; }
    const by = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[k]; if (!by || !menu.inert || body.classList.contains("wait")) return;
    if (S.page === "approach") S.travelTo = Math.round(S.travelTo) + by; else if (S.galleryTo && !S.infoTo) near(by); else if (S.page === "home" && !S.galleryTo) { S.target = Math.round(S.target) + by; still4 = idle = 0; }
  });

  if (!drawn) { body.classList.add("flat"); }
  route(true);
})();

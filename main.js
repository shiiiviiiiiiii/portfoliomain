/* Builds the pages from content.js and switches between them. */
(() => {
  const C = CONTENT, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const main = $("#main"), header = $(".header"), footer = $(".footer");
  const PAGES = [["home", "Top"], ["about", "About"], ["skills", "Skills"], ["work", "Work"], ["contact", "Contact"]];
  const OLD = { reel: "work", album: "about", service: "skills" };           // addresses from the first version
  const out = `target="_blank" rel="noopener noreferrer"`;
  const socials = C.socials.map(s => `<li><a class="t1 inked" href="${esc(s.url)}" ${out}>${esc(s.name)}</a></li>`).join("");
  const plain = html => html.replace(/ inked/g, "");

  const top = id => { const p = C.pages[id]; return `<div class="top wrap">
    <p class="t7 inked" lang="hi" aria-hidden="true" style="opacity:var(--o,.75)">${esc(p.script)}</p>
    <h1 class="t6 inked">${esc(p.title)}</h1><p class="label t2 inked">${esc(p.label)}</p>
    <div class="scroll t0 inked" aria-hidden="true"><span>Scroll</span><span>Scroll</span></div><div class="rule"></div></div>`; };
  const go = (text, attrs, tag = "a") => `<${tag} class="go t1" ${attrs}><i></i><span>${esc(text)}</span></${tag}>`;

  const media = (w, i) => w.films ? `<div class="film"><video playsinline preload="none"></video><button type="button" aria-label="Play film"><i></i></button></div>`
    : w.designs ? `<button type="button" class="set" aria-label="Show the next design"><span class="poster"></span></button>`
    : `<div class="par" style="height:100%"><img src="${esc(w.image)}" alt="${esc(w.alt || "")}" ${i ? 'loading="lazy"' : ""}></div>`;

  const views = {
    home: () => `<section class="home wrap">
      <div class="ticker" aria-hidden="true">${`<div>${`<span class="t0">${esc(C.ticker)}</span>`.repeat(6)}</div>`.repeat(2)}</div>
      <div class="home-main"><div><h1 class="t6 inked">${esc(C.name)}</h1>
        <p class="sub t2 inked"><b>${esc(C.headline)}</b><br>Based in ${esc(C.city.split(",")[0])}</p>
        <p class="desc t1 inked">${esc(C.intro)}</p></div>
        <ul class="home-social">${socials}</ul>
        <div class="home-foot">
          <p class="inked"><span class="tx">Version</span><span class="t1">${esc(C.version)}</span></p>
          <p class="inked"><span class="tx">Local time</span><span class="t1">${esc(C.city)} <span id="clock"></span></span></p>
          <nav class="menu t1" aria-label="Pages"><p class="t0 inked">[Menu]</p><ul>${PAGES.slice(1).map(([id, n], i) => `<li class="inked"><span>0${i + 1}</span><a href="#${id}">${n}</a></li>`).join("")}</ul></nav>
          <div class="inked" style="align-self:center">${go("Next page", 'href="#about"')}</div>
        </div></div></section>`,
    about: () => { const a = C.about; return `${top("about")}
      <section class="info wrap"><div class="par"><img src="${esc(a.image)}" alt="${esc(a.alt)}"></div>
        <p class="figure"><span class="t0">[${esc(a.figure.label)}]</span><b>${esc(a.figure.number)}</b></p>
        <div class="profile"><h2 class="d3">profile</h2><div class="lead t2">${a.profile.map(p => `<p>${esc(p)}</p>`).join("")}</div>
          <dl class="stack">${a.stack.map(s => `<div><dt class="t0">[${esc(s.label)}]</dt><dd class="t1">${esc(s.text)}</dd></div>`).join("")}</dl></div></section>
      <section class="record wrap">${a.record.map(g => `<div class="group"><h2 class="d3">${esc(g.title)}</h2>${g.rows.map(x => `<article class="row">
        <p class="when t1">${esc(x.when)}</p><div class="what"><h3 class="t4">${esc(x.role)}</h3><p class="t1">${esc(x.where)}</p></div>
        ${x.points.length ? `<ul class="points t1">${x.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}</article>`).join("")}</div>`).join("")}</section>
      <section class="approach"><div class="par"><img src="${esc(a.approach.image)}" alt="" loading="lazy"></div><div class="wrap">
        <div class="head"><h2 class="t6">approach</h2><p class="t2" style="margin-top:8px">${esc(a.approach.label)}</p></div>
        <ul>${a.approach.items.map(x => `<li><h3 class="t3">${esc(x.title)}</h3><p class="t1">${esc(x.text)}</p></li>`).join("")}</ul></div></section>`; },
    skills: () => `${top("skills")}<section class="wrap">${C.skills.map((s, i) => `<article class="skill">
        <p class="num t3" aria-hidden="true">[0${i + 1}]</p><h2 class="t3">${esc(s.title)}</h2>
        <div class="body"><img src="${esc(s.image)}" alt="${esc(s.alt)}" ${i ? 'loading="lazy"' : ""}><p class="t1">${esc(s.text)}</p><p class="tools t1"><span class="t0">[Tools]</span>${esc(s.tools)}</p></div>
        <p class="t7 later inked" lang="hi" aria-hidden="true" style="opacity:var(--o,.85)">${esc(s.script)}</p></article>`).join("")}</section>`,
    work: () => `${top("work")}<section class="wrap">${C.work.map((w, i) => `${w.also && !C.work[i - 1]?.also ? '<h2 class="also d3">outside of code</h2>' : ""}<article class="item" data-i="${i}">
        <div class="about"><h2 class="t3">${esc(w.title)}</h2><p class="text t1">${esc(w.text)}</p>${w.points ? `<ul class="points t1">${w.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
          <dl>${[["Year", w.year], ["Stack", w.stack], ["Role", w.role]].filter(x => x[1]).map(([k, v]) => `<div><dt class="tx">${k}</dt><dd class="t1">${esc(v)}</dd></div>`).join("")}</dl>
          <div class="acts">${w.designs ? go("Next design", 'type="button" data-next', "button") : ""}${w.films ? go("Play film", 'type="button" data-play', "button") : ""}${w.films?.length > 1 ? go("Next film", 'type="button" data-next', "button") : ""}${(w.links || []).map(l => go(l.text, `href="${esc(l.url)}" ${out}`)).join("")}</div></div>
        <div class="media">${media(w, i)}${w.films?.length > 1 || w.designs ? '<p class="now t0" aria-live="polite"></p>' : ""}</div></article>`).join("")}</section>`,
    contact: () => { const c = C.contact; return `${top("contact")}
      <section class="contact wrap"><figure><img src="${esc(c.image)}" alt="${esc(c.alt)}"></figure>
        <div class="info2"><p class="text t1">${esc(c.text)}</p><dl>
          <div><dt class="t0">[Mail]</dt><dd><a class="t1" href="mailto:${esc(C.email)}">${esc(C.email)}</a></dd></div>
          ${C.phone ? `<div><dt class="t0">[Phone]</dt><dd><a class="t1" href="tel:${esc(C.phone.replace(/[^+\d]/g, ""))}">${esc(C.phone)}</a></dd></div>` : ""}
          <div><dt class="t0">[Social]</dt><dd><ul>${plain(socials)}</ul></dd></div></dl></div></section>`; },
  };

  /* Shared header and footer */
  header.innerHTML = `<a class="logo" href="#home"><b>${esc(C.name)}</b><span class="tx">${esc(C.tagline)}</span></a>
    <nav class="nav t1" aria-label="Main"><ul>${PAGES.map(([id, n]) => `<li><a href="#${id}">${n}</a></li>`).join("")}</ul></nav>`;
  footer.innerHTML = `<div class="grid wrap">
      <nav aria-label="Footer"><p class="t0">[Menu]</p><ul class="t1">${PAGES.map(([id, n]) => `<li><a href="#${id}">${n}</a></li>`).join("")}</ul></nav>
      <div><p class="t0">[Social]</p><ul>${plain(socials)}</ul></div>
      <div class="mail"><p class="t0">[Mail]</p><a class="t1" href="mailto:${esc(C.email)}">${esc(C.email)}</a></div></div>
    <p class="thanks" aria-label="Thank you">${[..."thank you"].map((c, i) => `<span aria-hidden="true" style="--i:${i}">${c}</span>`).join("")}</p>`;
  const thanks = $(".thanks");

  /* Work page: posters to flip through, and films */
  function setUpWork() {
    $$(".item").forEach(el => {
      const w = C.work[el.dataset.i], now = $(".now", el), next = $("[data-next]", el); let n = 0;
      if (w.designs) {
        const box = $(".poster", el);
        const pic = d => { const i = new Image(); i.src = d.image; i.alt = d.title; i.style.cssText = `object-position:${d.focus || "50% 50%"};transform-origin:${d.focus || "50% 50%"};scale:${d.zoom || 1}`; return i; };
        const show = async () => {
          const at = n, d = w.designs[n], img = pic(d); now.textContent = d.title;
          await img.decode().catch(() => {}); if (at !== n) return;
          while (box.children.length > 1) box.firstChild.remove();
          box.append(img); new Image().src = w.designs[(n + 1) % w.designs.length].image;
        };
        const step = () => { n = (n + 1) % w.designs.length; show(); };
        next.onclick = step; $(".set", el).onclick = step; show();
      }
      if (w.films) {
        const v = $("video", el), cover = $(".film button", el), play = $("[data-play]", el);
        const load = () => { const f = w.films[n]; v.pause(); v.src = f.video; v.poster = f.poster; v.controls = false; cover.hidden = false; if (now) now.textContent = f.title; };
        const toggle = () => { if (v.paused) { $$("video").forEach(o => o !== v && o.pause()); v.play().catch(() => {}); } else v.pause(); };
        cover.onclick = toggle; play.onclick = toggle;
        v.onplay = () => { cover.hidden = true; v.controls = true; $("span", play).textContent = "Pause film"; };
        v.onpause = () => { $("span", play).textContent = "Play film"; };
        v.onended = load;
        if (next) next.onclick = () => { n = (n + 1) % w.films.length; load(); };
        load();
      }
    });
  }

  function clock() {
    const el = $("#clock"); if (!el) return;
    const [h, m] = new Intl.DateTimeFormat("en-GB", { timeZone: C.timeZone, hour: "2-digit", minute: "2-digit" }).format().split(":");
    if (el.dataset.t !== h + m) { el.dataset.t = h + m; el.innerHTML = `${h}<span class="blink">:</span>${m}`; }
  }
  setInterval(clock, 1000);

  /* Switching pages */
  let page = "", clicked = false, turn = 0; const spots = {};
  const wanted = () => { const h = location.hash.slice(1); return views[h] ? h : OLD[h] || "home"; };
  addEventListener("click", e => { if (e.target.closest?.('a[href^="#"]')) clicked = true; }, true);
  history.scrollRestoration = "manual";
  addEventListener("scroll", () => { if (page && !document.documentElement.classList.contains("leaving")) spots[page] = scrollY; }, { passive: true });

  async function open() {
    const id = wanted(), first = !page, link = clicked, mine = ++turn; clicked = false;
    if (location.hash === "#main") { main.focus(); return; }
    if (id === page) { if (link) scrollTo({ top: 0, behavior: Motion.still.matches ? "instant" : "smooth" }); return; }
    Motion.stopScroll();
    if (!first && !Motion.still.matches) { document.documentElement.classList.add("leaving"); await new Promise(r => setTimeout(r, 220)); if (mine !== turn) return; }
    $$("video", main).forEach(v => { v.pause(); v.removeAttribute("src"); v.load(); });
    page = id;
    main.innerHTML = `<div class="view">${views[id]()}</div>`;
    header.hidden = footer.hidden = id === "home";
    document.title = id === "home" ? `${C.name} | Software developer` : `${PAGES.find(p => p[0] === id)[1]} | Shivam Kumar`;
    $$(".nav a").forEach(a => a.hash === "#" + id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    if (id === "work") setUpWork();
    clock();
    scrollTo({ top: link || first ? 0 : spots[id] || 0, behavior: "instant" });
    document.documentElement.classList.remove("leaving");
    if (!first) main.focus({ preventScroll: true });
    if (first) await Promise.race([Promise.all([document.fonts.load('80px "Shivam Display"'), document.fonts.load("500 16px Inter")]), new Promise(r => setTimeout(r, 1200))]).catch(() => {});
    if (mine !== turn) return;
    Motion.enter(main);
    Motion.ink($$(".inked:not(.later)", main));
    $$(".later", main).forEach(el => Motion.whenSeen(el, on => on && Motion.ink([el])));
    if (id !== "home") { thanks.classList.add("js-wait"); Motion.whenSeen(thanks, on => thanks.classList.toggle("js-wait", !on), "0px 0px -8% 0px", false); }
  }
  addEventListener("hashchange", open); open();
})();

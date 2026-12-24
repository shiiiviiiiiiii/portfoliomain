/* Builds the pages from content.js and switches between them. */
(() => {
  const C = CONTENT, M = Motion, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const main = $("#main"), bar = $(".bar"), drawer = $(".drawer"), foot = $(".foot");
  const out = `target="_blank" rel="noopener noreferrer"`;
  const PAGES = [["about", "About"], ["work", "Work"], ["contact", "Contact"]];
  const OLD = { reel: "work", album: "about", service: "about", skills: "about" };      // addresses from earlier versions
  const featured = C.work.filter(w => !w.also);
  const tel = C.phone.replace(/[^+\d]/g, "");

  /* Small pieces */
  const letters = text => `<span aria-hidden="true">${[...text].map((c, i) => c === "\n" ? "<br>" : c === " " ? " " : `<i style="--i:${i}">${esc(c)}</i>`).join("")}</span>`;
  const big = (text, tag = "h1", cls = "huge") => `<${tag} class="${cls} rise" aria-label="${esc(text.replace(/\n/g, " "))}">${letters(text)}</${tag}>`;
  const swap = text => `<span>${esc(text)}</span><span aria-hidden="true">${esc(text)}</span>`;
  const roll = text => `<span class="roll"><span>${esc(text)}</span><span aria-hidden="true">${esc(text)}</span></span>`;       // rolls over on hover
  const more = text => `<span class="more">${roll(text)} <b>&gt;</b></span>`;
  const strip = list => `<div class="strip" style="--n:${list.length}"><div>${[0, 1].map(k => `<ul${k ? ' aria-hidden="true"' : ""}>${list.map(x => `<li><img src="${esc(x.image)}" alt="${k ? "" : esc(x.alt || x.title)}" loading="lazy" draggable="false"></li>`).join("")}</ul>`).join("")}</div></div>`;
  const photo = x => `<img src="${esc(x.image)}" alt="${esc(x.alt)}">`;
  const cutout = () => `<div class="open me"><div class="disc" aria-hidden="true">${disc()}</div><div class="rose">${photo(C.photos.disc)}</div></div>`;
  const top = (small, text, box) => `<section class="hero page"><div class="headline">${small ? `<p class="eyebrow up">${esc(small)}</p>` : ""}<h1 class="huge heave">${esc(text).replace("\n", "<br>")}</h1></div>${box}</section>`;
  const button = (text, href, more = "") => `<a class="btn" href="${esc(href)}" ${more}>${swap(text)}</a>`;
  const tags = list => `<ul class="tags">${list.map(t => `<li>${esc(t)}</li>`).join("")}</ul>`;
  const film = (src, poster, alt) => `<video muted loop playsinline preload="none" poster="${esc(poster)}" data-src="${esc(src)}" aria-label="${esc(alt)}"></video>`;
  const laptop = (w, cls = "", moving = true) => `<div class="lap ${cls}" aria-hidden="true"><div>
    <div class="base"><u></u><s></s></div><div class="under"></div><div class="front"></div><div class="side l"></div><div class="side r"></div>
    <div class="lid"><div class="screen">${moving && (w.screen || w.films) ? film(w.screen || w.films[0].video, w.poster || w.films[0].poster, "") : `<img src="${esc(w.poster || w.films?.[0].poster || w.designs[0].image)}" alt="">`}</div><div class="shell"></div></div></div></div>`;
  const title = (small, text) => `<div class="title"><p class="eyebrow">${esc(small)}</p>${big(text, "h2", "large")}</div>`;
  const row = (label, text, href, more = out) => `<li><span class="eyebrow">${esc(label)}</span><a href="${esc(href)}" ${more}>${roll(text)}</a></li>`;
  const chat = () => `<section class="inset chat">${title("Want to", "chat?")}
    <div class="cells"><div class="copy"><p class="body">${esc(C.contact.text)}</p>${button("Contact me", "#contact")}</div>
    <div class="now inv"><p class="eyebrow">My time in ${esc(C.city.split(",")[0])}</p><p class="time" data-zone="${esc(C.timeZone)}" data-short></p><p class="eyebrow" data-mood></p></div></div></section>`;

  const views = {
    home: () => `<section class="hero">
        <div class="stage"><div class="open wide">${film(C.hero.video, C.hero.poster, C.hero.alt)}</div>
          <div class="open mono">${photo(C.photos.side)}</div></div>
        <div class="name">${big(C.wordmark, "h1", "huge").replace(/aria-label="[^"]*"/, `aria-label="${esc(C.name)}"`)}
          <ul class="roles">${C.roles.map((r, i) => `<li class="up" style="--i:${i}">${esc(r)}</li>`).join("")}</ul>
          <div class="spin up" style="--i:1.5" aria-hidden="true">${laptop(featured[0], "tiny", false)}</div></div></section>
      <section class="inset grow">${title("The", "developer.")}
        <div class="span"><div class="cells"><div class="copy"><p class="body">${esc(C.intro)}</p>${button("Learn more", "#about")}</div><div class="from"></div></div>
        <div class="to"></div><div class="mover">${photo(C.photos.grow)}</div></div></section>
      <section class="inset works">${title("Selected", "works.")}
        <div class="deck" aria-label="Selected projects"><div class="thumbs">${featured.map((w, i) => `<button type="button" data-i="${i}" aria-label="Show ${esc(w.title)}"><img src="${esc(w.poster)}" alt="" loading="lazy"></button>`).join("")}</div>
          <div class="card">${featured.map((w, i) => `<a class="slide" href="#work/${w.slug}" data-i="${i}"><div class="about inv"><h3>${esc(w.title)}</h3><p class="eyebrow">${esc(w.kind)}</p><p class="body">${esc(w.text)}</p>${tags(w.stack.split(", ").slice(0, 4))}${more("Learn more")}</div><div class="shot">${film(w.screen, w.poster, `${w.title} on screen`)}</div></a>`).join("")}</div>
          <div class="keys"><button type="button" data-step="-1" aria-label="Previous project">←</button><button type="button" data-step="1" aria-label="Next project">→</button></div>
          <div class="stand"><img src="${esc(C.photos.cutout.image)}" alt="" loading="lazy"></div></div></section>
      <a class="belt" href="#work" aria-label="View all work"><div aria-hidden="true">${`<p>${"<span>View all work</span><span>/</span>".repeat(8)}</p>`.repeat(2)}</div></a>
      <section class="skills"><div class="inset">${title("My", "skills.")}</div>${C.skills.map((s, i) => `<article class="skill"><p class="eyebrow">0${i + 1}</p><div><h3>${esc(s.title.toLowerCase())}</h3><p class="body">${esc(s.text)}</p></div>
        <ul class="eyebrow">${s.tools.slice(0, 7).map(t => `<li>${esc(t)}</li>`).join("")}</ul><div class="pic"><img src="${esc(s.image)}" alt="${esc(s.alt)}" loading="lazy"></div></article>`).join("")}</section>${chat()}`,

    about: () => { const a = C.about; return `${top("The", "developer.", `<div class="open"><div class="rose">${photo(C.photos.about)}</div></div>`)}
      <section class="split"><div class="left"><div class="stick"><p class="eyebrow">Hi, I’m Shivam</p><h2 class="mid">This is me.</h2><div class="shown">${photo(C.photos.me)}</div><p class="eyebrow faint">${esc(C.photos.me.caption)}</p></div></div>
        <div class="right"><p class="fill" aria-label="${esc(a.statement)}">${a.statement.split(" ").map(w => `<span aria-hidden="true">${esc(w)}</span>`).join(" ")}</p>
          <div class="pad">${a.profile.map((p, i) => `<p class="body shown" style="--d:${i * 120}ms">${esc(p)}</p>`).join("")}${button("Get in touch", "#contact")}</div>
          <div class="pad kit"><p class="eyebrow">What I work in</p><h2 class="mid">Toolkit</h2>${a.stack.map((s, i) => `<div class="shown" style="--d:${i * 90}ms"><h3><span>0${i + 1}</span> ${esc(s.label.toLowerCase())}</h3>${tags(s.text.split(", "))}</div>`).join("")}</div></div></section>
      <section class="numbers inv">${a.numbers.map(n => `<div><b data-count>${esc(n.number)}</b><p>${esc(n.label)}</p></div>`).join("")}</section>
      ${strip(C.photos.strip)}
      <section class="record">${a.record.map(g => `<div class="inset">${title("My", g.title + ".")}</div>${g.rows.map((x, i) => `<article class="line shown" style="--d:${i * 90}ms"><p class="eyebrow">${esc(x.when)}</p><div><h3>${esc(x.role)}</h3><p>${esc(x.where)}</p></div>
        <ul>${x.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul></article>`).join("")}`).join("")}</section>
      <section class="inset">${title("How I", "work.")}<div class="three">${a.approach.items.map((x, i) => `<div><p class="eyebrow">0${i + 1}</p><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></div>`).join("")}</div></section>${chat()}`; },

    work: () => `${top("Things I’ve built", "works.", cutout())}
      <section class="featured"><div class="inset">${title("Start here", "featured.")}</div>${featured.slice(0, 3).map(w => `<article class="feat"><a class="see" href="#work/${w.slug}" tabindex="-1" aria-hidden="true">${laptop(w)}</a>
        <div class="tell"><h3><a href="#work/${w.slug}">${esc(w.title)}</a></h3><p class="body">${esc(w.text)}</p><p class="eyebrow">${esc(w.kind)}</p>${tags(w.stack.split(", "))}<a href="#work/${w.slug}" aria-label="Learn more about ${esc(w.title)}">${more("Learn more")}</a></div></article>`).join("")}</section>
      <section class="inset index">${title("Everything", "the rest.")}
        <div class="sift"><label><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20 15.2 15.2"/></svg><input type="search" placeholder="Search works" aria-label="Search works"></label>
          <div role="group" aria-label="Filter works">${["All", ...new Set(C.work.flatMap(w => w.tags))].map((t, i) => `<button type="button" data-tag="${i ? esc(t) : ""}" aria-pressed="${!i}">${esc(t)}</button>`).join("")}</div></div>
        <div class="tiles" aria-live="polite"></div></section>${chat()}`,

    project: w => { const next = C.work[(C.work.indexOf(w) + 1) % C.work.length]; return `<section class="show"><div class="track" aria-hidden="true"><div class="hold"><div class="frame"><p class="pair"><b>${esc(w.title)}</b><span class="eyebrow">${esc(w.kind)}</span></p><p class="pair eyebrow faint"><span>${w.screen || w.films ? "Showreel" : "Cover"}</span><span>Scroll to turn</span></p></div>${laptop(w)}</div></div>
        <div class="lead"><div><p class="eyebrow">${esc(w.kind)}${w.year ? `, ${esc(w.year)}` : ""}</p><h1 class="tall">${esc(w.title)}</h1>${tags(w.stack ? w.stack.split(", ") : [w.role])}</div></div>
        <div class="right"><div class="pad"><p class="eyebrow">The work</p><p class="say">${esc(w.text)}</p></div>
          ${w.points ? `<div class="pad"><h2 class="mid">the details.</h2><ol class="points">${w.points.map((p, i) => `<li><span class="eyebrow">0${i + 1}</span>${esc(p)}</li>`).join("")}</ol></div>` : ""}
          ${w.films ? `<div class="pad"><h2 class="mid">${w.films.length > 1 ? "the films." : "the film."}</h2>${w.films.map(f => `<figure class="film"><video playsinline preload="none" poster="${esc(f.poster)}" src="${esc(f.video)}" aria-label="${esc(f.title)}"></video><figcaption class="pair"><span>${esc(f.title)}</span><button type="button" data-play>Play film</button></figcaption></figure>`).join("")}</div>` : ""}
          ${w.designs ? `<div class="pad"><h2 class="mid">the designs.</h2><div class="gallery">${w.designs.map(d => `<figure><div><img src="${esc(d.image)}" alt="${esc(d.title)}" loading="lazy" style="object-position:${esc(d.focus)};transform-origin:${esc(d.focus)};scale:${+d.zoom || 1}"></div><figcaption class="eyebrow">${esc(d.title)}</figcaption></figure>`).join("")}</div></div>` : ""}
          ${w.links ? `<div class="pad links"><h2 class="mid">related links.</h2><ul class="rows">${w.links.map(l => row(l.text, l.url.replace(/^https:\/\/(www\.)?|\/$/g, ""), l.url)).join("")}</ul></div>` : ""}</div></section>
      ${w.designs ? strip(w.designs) : ""}
      <a class="next inv" href="#work/${next.slug}"><p class="eyebrow">Next project</p><span class="large">${esc(next.title)}</span></a>`; },

    contact: () => `${top("Don’t be shy", "contact\nme.", `<div class="open"><div class="rose">${photo(C.contact)}</div></div>`)}
      <section class="inset hello"><div class="cells"><div class="copy"><h2 class="large">say hello.</h2><p class="body">${esc(C.contact.text)}</p>
          <p class="eyebrow">${esc(C.city)} <span class="time" data-zone="${esc(C.timeZone)}"></span></p></div>
        <ul class="rows"><li><span class="eyebrow">Email</span><a href="mailto:${esc(C.email)}">${esc(C.email)}</a><button type="button" class="btn" data-copy>${swap("Copy")}</button></li>
          ${C.phone ? row("Phone", C.phone, `tel:${tel}`, "") : ""}${C.socials.map(s => row(s.name, s.url.replace(/^https:\/\/(www\.)?|\/$/g, ""), s.url)).join("")}</ul></div></section>`,
  };
  function disc() { return `<svg viewBox="0 0 200 200"><defs><path id="ring" d="M100 100m-80 0a80 80 0 1 1 160 0a80 80 0 1 1-160 0"/></defs><circle cx="100" cy="100" r="99"/>${[66, 58, 50, 42].map(r => `<circle class="g" cx="100" cy="100" r="${r}"/>`).join("")}<text textLength="496"><textPath href="#ring">BUILD IT · CHECK IT · FIX IT · BUILD IT · CHECK IT · FIX IT · </textPath></text></svg>`; }

  /* The frame around every page */
  const socials = C.socials.map(s => `<li><a href="${esc(s.url)}" ${out}>${roll(s.name)}</a></li>`).join("");
  const clocks = C.clocks.map(([city, zone], i) => `<li${i ? "" : ' class="inv"'}>${esc(city)} <span class="time" data-zone="${esc(zone)}"></span></li>`).join("<li>/</li>") + "<li>/</li>";
  bar.innerHTML = `<a class="logo" href="#home" aria-label="${esc(C.name)}, home">${esc(C.wordmark)}</a>
    <div class="clocks" aria-hidden="true"><div><ul>${clocks}</ul><ul>${clocks}</ul></div></div>
    <button type="button" class="theme" aria-label="Dark mode"><span class="roll"><span></span><span aria-hidden="true"></span></span><i></i></button>`;
  const peeks = [C.hero.poster, C.photos.about.image, C.work[0].poster, C.contact.image];
  drawer.innerHTML = `<button type="button" class="shade" tabindex="-1" aria-hidden="true"></button><div class="peek" aria-hidden="true">${peeks.map(src => `<img alt="" data-src="${esc(src)}">`).join("")}</div>
    <div class="panel" role="dialog" aria-modal="true" aria-label="Menu"><div class="shut"></div>
    <nav aria-label="Pages"><ul>${[["home", "Home"], ...PAGES].map(([id, n], i) => `<li style="--i:${i}"><a href="#${id}"><small>0${i + 1}</small>${roll(n.toLowerCase())}</a></li>`).join("")}</ul></nav><ul class="eyebrow">${socials}</ul></div>`;
  foot.innerHTML = `${strip([...C.work.find(w => w.designs).designs, C.photos.grow].map(x => ({ ...x, alt: "" })))}<nav class="thirds" aria-label="Footer">${PAGES.map(([id, n]) => `<a href="#${id}">${roll(n)}</a>`).join("")}</nav>
    <div class="ends"><div><p class="eyebrow">Elsewhere</p><ul>${C.socials.map(s => `<li><a href="${esc(s.url)}" ${out}>${roll(s.name)} <b>→</b></a></li>`).join("")}</ul></div>
      <div><p class="eyebrow">Write to me</p><p><a href="mailto:${esc(C.email)}">${esc(C.email)}</a></p><p class="eyebrow faint">© 2026 ${esc(C.name)}</p></div></div>
    <p class="mark rise" aria-hidden="true">${letters(C.wordmark)}</p>`;

  const toggle = $(".theme"), label = () => { const d = document.documentElement.dataset.theme === "dark"; toggle.setAttribute("aria-pressed", d); $$(".roll span", toggle).forEach(e => { e.textContent = d ? "Dark" : "Light"; }); };
  toggle.onclick = () => { M.theme(toggle); setTimeout(label, 30); }; label();
  const burger = $(".burger");
  const looks = $$(".peek img", drawer), items = $$("nav li", drawer); let level = 1, seen = -1;
  function peek(i) {                                                // the picture beside the menu follows the item you point at
    if (i === seen || !looks[i]) return; const e = looks[i]; seen = i;
    e.src ||= e.dataset.src; e.style.zIndex = ++level;
    if (!M.still.matches) e.animate({ clipPath: ["inset(0 0 100% 0)", "inset(0 0 0 0)"] }, { duration: 650, easing: "cubic-bezier(.22,1,.36,1)" });
  }
  const resting = () => Math.max(0, items.findIndex(li => $("a", li).hasAttribute("aria-current")));
  items.forEach((li, i) => { li.onpointerenter = () => peek(i); li.onpointerleave = () => peek(resting()); li.onfocusin = () => peek(i); });
  let opened = false;
  function menu(open) {
    if (open === opened) return; opened = open;
    document.documentElement.classList.toggle("menu", open); burger.setAttribute("aria-expanded", open); burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    drawer.inert = !open; main.inert = foot.inert = bar.inert = open;
    if (open) { seen = -1; peek(resting()); }
    burger.focus({ preventScroll: true });
  }
  burger.onclick = () => menu(!opened); $(".shade", drawer).onclick = () => menu(false);
  addEventListener("keydown", e => { if (e.key === "Escape") menu(false); });
  drawer.addEventListener("click", e => { if (e.target.closest("nav a")) menu(false); });
  addEventListener("keydown", e => {
    if (e.key !== "Tab" || !opened) return;                         // Tab stays inside the open menu
    const all = [burger, ...$$(".panel a", drawer)], end = e.shiftKey ? all[0] : all.at(-1);
    if (document.activeElement === end) { e.preventDefault(); (e.shiftKey ? all.at(-1) : all[0]).focus(); }
  });

  /* Clocks */
  const zones = {};
  const read = (zone, short) => (zones[zone + !!short] ||= new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", ...(short ? {} : { second: "2-digit" }), hourCycle: "h23", timeZone: zone })).format();
  function clock() {
    if (document.hidden) return;
    const now = {}; $$(".time").forEach(e => { const z = e.dataset.zone, k = z + ("short" in e.dataset); const t = now[k] ||= read(z, "short" in e.dataset); if (e.textContent !== t) e.textContent = t; });
    const h = +read(C.timeZone, true).slice(0, 2), mood = $("[data-mood]");
    if (mood) mood.textContent = h < 7 ? "Probably asleep. Write anyway." : h < 10 ? "Coffee first, then email." : h < 19 ? "At my desk, building something." : "Off work. Still reading email.";
  }
  setInterval(clock, 1000); document.addEventListener("visibilitychange", clock);

  /* Pictures and rows wipe up from their lower edge the first time you reach them. */
  function reveal(box) {
    const all = $$(".shown:not(.in)", box); all.forEach(e => M.whenSeen(e, () => e.classList.add("in")));
    setTimeout(() => all.forEach(e => e.classList.add("in")), 3500);
  }

  /* What each page does as you scroll */
  let deckTimer = 0;
  function setUp(id) {
    $$("video[data-src]", main).forEach(M.films);
    const quiet = M.still.matches;

    $$(".tiny", main).forEach(l => { M.pose(l, 1, -28, -18); if (!quiet) l.classList.add("idle"); });
    $$(".feat .lap", main).forEach(l => { M.pose(l, 1, 19.5, -11); if (!quiet) l.classList.add("float"); });

    const mover = $(".mover", main);
    if (mover) {                                                     // the photo that grows from the small cell into the large one
      const box = mover.parentNode, from = $(".from", main), to = $(".to", main);
      const place = (r, h) => {
        const p = quiet ? 1 : M.smooth(M.clamp(((h - r.top) / h - .5) * 2)), f = from.getBoundingClientRect(), t = to.getBoundingClientRect();
        const s = { top: M.mix(f.top, t.top, p) - r.top, left: M.mix(f.left, t.left, p) - r.left, width: M.mix(f.width, t.width, p), height: M.mix(f.height, t.height, p) };
        for (const k in s) mover.style[k] = s[k].toFixed(1) + "px";
      };
      M.onScroll(box, place); place(box.getBoundingClientRect(), innerHeight);
    }

    const show = $(".show", main);
    if (show) {                                                      // the project laptop: large under the title, then small on the left, turning as you read
      const hold = $(".hold", show), lap = $(".lap", show), lead = $(".lead > div", show), frame = $(".frame", show); let now;
      const draw = t => {
        const r = show.getBoundingClientRect(), W = hold.clientWidth, H = hold.clientHeight, vh = innerHeight, phone = W < 760;
        const s = Math.max(0, M.bar() - r.top), T = .55 * vh, T2 = T + .35 * vh, L = Math.max(1, r.height - vh - T2), n = 1 - (1 - M.clamp(s / T)) ** 3;
        const e = Math.max(.46, (lead.offsetTop + lead.offsetHeight) / H + .05), w0 = Math.min(W * (phone ? .84 : .5), H * Math.max(.12, .94 - e) / .78), w1 = W * (phone ? .7 : .3);
        const to = { x: W / 2 - (phone ? 0 : W * .25 * n), y: M.mix(e * H + w0 * .69, H / 2 + w1 * .33, n), w: M.mix(w0, w1, n), turn: -25.8 * n + (quiet ? 0 : 360 * Math.max(1, Math.round(L / 1800)) * M.clamp((s - T2) / L)), tilt: 8 + 6 * n };
        if (!now || quiet) now = to; else for (const k in to) now[k] += (to[k] - now[k]) * .2;
        lap.style.transform = `translate3d(${now.x.toFixed(1)}px,${(now.y - (quiet ? 0 : .0094 * H * Math.sin(.6 * t))).toFixed(1)}px,0) scale(${(now.w / 600).toFixed(4)})`;
        M.pose(lap, 1, now.turn, -now.tilt);
        if (phone) return;
        lead.style.opacity = 1 - M.clamp(s / (.45 * T)); lead.style.transform = `translateY(${(-120 * M.clamp(s / (.8 * T))).toFixed(1)}px)`;
        frame.style.opacity = M.clamp((s - .25 * T) / (.75 * T));
      };
      if (quiet) { M.onScroll(show, () => draw(0)); draw(0); } else M.loop(show, draw);
    }
    const fill = $(".fill", main), words = fill ? $$("span", fill) : [];
    if (fill && !quiet) M.onScroll(fill, (r, h) => { const p = M.clamp((h * .85 - r.top) / (h * .35 + r.height)), n = words.length; words.forEach((w, i) => { w.style.opacity = M.mix(.16, 1, M.clamp((p * n - i) / Math.min(1.4, n - i))).toFixed(2); }); });

    $$("[data-count]", main).forEach(b => { if (quiet) return; const text = b.textContent, goal = +text.replace(/\D/g, ""); M.whenSeen(b, () => { const t0 = performance.now(); (function step() { const t = M.clamp((performance.now() - t0) / 1100); b.textContent = t < 1 ? text.replace(/[\d,]+/, Math.round(goal * (1 - (1 - t) ** 4)).toLocaleString("en-US")) : text; if (t < 1) requestAnimationFrame(step); })(); }); });

    clearInterval(deckTimer);
    const deck = $(".deck", main);
    if (deck) {
      let now = -1, held = false, inView = false, since = 0, stop = false; const n = featured.length, slides = $$(".slide", deck);
      const push = (e, a, b) => e.animate({ transform: [`translateX(${a}%)`, `translateX(${b}%)`] }, { duration: 750, easing: "cubic-bezier(.65,0,.35,1)" }).finished.catch(() => {});
      const show = (i, way) => {
        i = (i + n) % n; if (i === now) return; const old = slides[now], next = slides[i]; way ||= i > now ? 1 : -1; now = i; since = 0;
        slides.forEach((s, k) => { s.classList.toggle("on", k === i); s.classList.remove("off"); s.inert = k !== i; });
        M.refresh();
        if (old && !quiet) { old.classList.add("off"); push(next, 100 * way, 0); push(old, 0, -100 * way).then(() => { if (slides[now] !== old) old.classList.remove("off"); }); }
        $$(".thumbs button", deck).forEach((b, k) => b.setAttribute("aria-current", k === i));
      };
      deck.addEventListener("click", e => { const b = e.target.closest("button"); if (b) { stop = true; if ("i" in b.dataset) show(+b.dataset.i); else show(now + +b.dataset.step, +b.dataset.step); } });
      let x0 = 0; const card = $(".card", deck);
      card.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
      card.addEventListener("touchend", e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 45) { stop = true; show(now - Math.sign(d), -Math.sign(d)); } }, { passive: true });
      for (const [on, off] of [["pointerenter", "pointerleave"], ["focusin", "focusout"]]) { deck.addEventListener(on, e => { if (e.pointerType !== "touch") held = true; }); deck.addEventListener(off, () => { held = false; }); }
      show(0);
      if (!quiet) { M.whenSeen(deck, on => { inView = on; }, "0px", false); deckTimer = setInterval(() => { if (stop || held || !inView || document.hidden) return; since += 250; if (since >= 5000) show(now + 1, 1); }, 250); }
    }

    const tiles = $(".tiles", main);
    if (tiles) {                                                     // the grid of every project, with search and filters
      const shapes = [[3, "3/4"], [3, "1"], [4, "16/9"], [6, "2/1"], [4, "4/5"], [5, "3/2"], [5, "1"]], find = $(".sift input", main), chips = $$(".sift button", main); let tag = "", wait = 0;
      const fillIn = () => {
        const q = find.value.trim().toLowerCase(), list = C.work.filter(w => (!tag || w.tags.includes(tag)) && (!q || [w.title, w.text, w.kind, w.stack, w.role, ...w.tags, ...(w.points || [])].join(" ").toLowerCase().includes(q)));
        const left = list.reduce((sum, _, i) => sum + shapes[i % 7][0], 0) % 10;
        tiles.innerHTML = list.map((w, i) => { const [span, shape] = shapes[i % 7], video = w.screen || w.films?.[0].video;
          return `<a href="#work/${w.slug}" style="--s:${span};--a:${shape}"><div class="pic shown" style="--d:${i % 3 * 90}ms;--t:.8s"><img src="${esc(w.poster || w.films?.[0].poster || w.designs[1].image)}" alt="">${video ? `<video muted loop playsinline preload="none" data-play-on-hover="${esc(video)}"></video>` : ""}</div><div><h3>${esc(w.title)}</h3><p class="eyebrow faint">${esc(w.kind)}</p></div></a>`; }).join("")
          + (list.length ? left ? `<div class="rest" style="--s:${10 - left}"></div>` : "" : `<p class="eyebrow none">No works match that search</p>`);
        $$("a", tiles).forEach(a => {
          const v = $("video", a); if (!v || quiet) return;
          const on = () => { v.src ||= v.dataset.playOnHover; a.classList.add("live"); v.play().catch(() => {}); }, off = () => { a.classList.remove("live"); v.pause(); if (v.readyState) v.currentTime = 0; };
          a.onfocus = on; a.onblur = off;
          if (matchMedia("(hover:none)").matches) M.whenSeen(a, x => x ? on() : off(), "-25% 0px -25% 0px", false); else { a.onpointerenter = on; a.onpointerleave = off; }
        });
        reveal(tiles);
      };
      find.oninput = () => { clearTimeout(wait); wait = setTimeout(fillIn, 350); };
      chips.forEach(c => { c.onclick = () => { tag = c.dataset.tag === tag ? "" : c.dataset.tag; chips.forEach(x => x.setAttribute("aria-pressed", x.dataset.tag === tag)); fillIn(); }; });
      fillIn();
    }

    $$(".film", main).forEach(f => {
      const v = $("video", f), b = $("[data-play]", f), say = () => { b.textContent = v.paused ? "Play film" : "Pause film"; };
      const go = () => { if (v.paused) { $$(".film video", main).forEach(o => o !== v && o.pause()); v.play().catch(say); } else v.pause(); };
      b.onclick = v.onclick = go; v.onplay = v.onpause = say;
    });
    const copy = $("[data-copy]", main);
    if (copy) copy.onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(C.email); } catch { ok = false; } copy.innerHTML = swap(ok ? "Copied" : "Press Cmd+C"); setTimeout(() => { copy.innerHTML = swap("Copy"); }, 1800); };
    reveal(main);
    $$(".rise, .up, .open, .heave", id === "home" ? main : document).forEach(e => { if (e.matches(".stage .open.in")) return; e.classList.remove("in"); M.whenSeen(e, () => e.classList.add("in"), "0px 0px -6% 0px"); });
    if (id === "home") { const m = $(".mark"); m.classList.remove("in"); M.whenSeen(m, () => m.classList.add("in"), "0px"); }
  }

  /* Pages */
  const spots = {}; let turn = 0, here = "", link = false;
  document.addEventListener("click", e => { if (e.target.closest?.('a[href^="#"]')) link = true; });
  history.scrollRestoration = "manual";
  addEventListener("scroll", () => { if (here && !document.querySelector(".wipe.on")) spots[here] = scrollY; }, { passive: true });
  function find() {
    let [id, slug] = location.hash.slice(1).split("/"); id = OLD[id] || id;
    const w = id === "work" && slug && C.work.find(x => x.slug === slug);
    return w ? { key: `work/${slug}`, id: "project", w, name: w.title } : id in views && id !== "project" ? { key: id, id, name: PAGES.find(p => p[0] === id)?.[1] } : { key: "home", id: "home" };
  }
  async function open() {
    if (location.hash === "#main") return;
    const mine = ++turn, first = !here, p = find(), top = link, quiet = M.still.matches; link = false; menu(false);
    if (p.key === here) { if (top) scrollTo({ top: 0, behavior: quiet ? "instant" : "smooth" }); return; }
    if (!first) M.drop();
    const trip = !first && top && p.w && !quiet;                    // only a click on a project gets the columns, as on every other page the header opens itself
    if (trip) { await M.cover(p.name); if (mine !== turn) return; }
    const land = () => { $$(".stage .open", main).forEach(e => e.classList.add("in")); return $(".stage .wide", main); };
    const opening = first && (p.id === "home" ? M.room(C.wordmark, C.hero.poster, land) : M.wordmark(C.wordmark));
    M.clear(); $$("video", main).forEach(v => { v.pause(); v.removeAttribute("src"); v.load(); });
    here = p.key; main.className = p.id; if (trip) main.classList.add("arriving"); main.innerHTML = views[p.id](p.w);
    if (first && p.id === "home") $(".stage .wide").classList.add("landed");
    document.title = p.name ? `${p.name} | ${C.name}` : `${C.name} | Software developer`;
    $$("nav a").forEach(a => a.hash === "#" + (p.id === "project" ? "work" : p.key) ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    clock(); scrollTo({ top: first || top ? 0 : spots[p.key] || 0, behavior: "instant" });
    if (!first) main.focus({ preventScroll: true });
    await opening; if (mine !== turn) return;
    setUp(p.id); M.refresh();
    if (trip) { await M.lift($("h1", main)); main.classList.remove("arriving"); }
  }
  addEventListener("hashchange", open); open();
})();

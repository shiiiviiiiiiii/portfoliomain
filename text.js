/* The text effects: letters that shuffle into place, highlights made of bars, words that rise, and the sounds. */
const Text = (() => {
  const still = Scene.still, runs = new WeakMap();
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Mixes up the letters of each word, apart from the first `kept`, which have settled.
  function mixed(text, kept) {
    let at = 0;
    return text.split(/(\s+)/).map(w => { const from = Math.max(0, kept - at); at += w.length; return /\s/.test(w) ? w : w.slice(0, from) + shuffle([...w.slice(from)]).join(""); }).join("");
  }
  // Screen readers get the real text at once. What's seen flickers from its own shuffled letters, settling from the left.
  function paint(el, text) {
    let seen = el.querySelector(":scope > .seen");
    if (!seen) { el.textContent = ""; const real = document.createElement("span"); real.className = "real"; seen = document.createElement("span"); seen.className = "seen"; seen.setAttribute("aria-hidden", "true"); el.append(real, seen); }
    el.firstChild.textContent = text; return seen;
  }
  function flicker(el, text = el.dataset.text ?? el.textContent, { wait = 0, type = false } = {}) {
    el.dataset.text = text; clearTimeout(runs.get(el));
    const seen = paint(el, text);
    if (still.matches) { seen.textContent = text; return; }
    const steps = type ? Math.min(12, 4 + Math.ceil(text.length / 3)) : Math.min(6, 3 + Math.ceil(text.length / 8)); let i = 0;
    if (type) seen.textContent = "";
    const tick = () => {
      const kept = Math.floor(text.length * (i / steps) ** 1.2);
      if (i >= steps) { seen.textContent = text; return; }
      seen.textContent = type ? text.slice(0, kept) + mixed(text.slice(kept, kept + 4), 0) + (kept + 4 < text.length ? "..." : "") : mixed(text, kept);
      i++; runs.set(el, setTimeout(tick, type ? 45 : 70));
    };
    runs.set(el, setTimeout(tick, wait));
  }
  // A highlight that closes from thin bars, like a barcode.
  function bars(el) {
    if (el.querySelector(":scope > .bars")) return;
    const b = document.createElement("span"); b.className = "bars"; b.setAttribute("aria-hidden", "true");
    let x = 0; while (x < 100) { const w = Math.min(100 - x, 1.5 + Math.random() * 6), i = document.createElement("i"); i.style.cssText = `left:${x}%;width:${w + .3}%;--d:${Math.round(x * 1.6 + Math.random() * 130)}ms;--rest:${(.25 + Math.random() * .7).toFixed(2)}`; b.append(i); x += w; }
    el.prepend(b);
  }
  // Paragraphs swap word by word: the old one blurs away, the new one rises.
  function words(el, text) {
    if (el.dataset.text === text) return;
    el.dataset.text = text;
    el.querySelectorAll(".old").forEach(o => o.remove());
    const old = el.querySelector(".new"), real = document.createElement("span"), now = document.createElement("span");
    real.className = "real"; real.textContent = text; now.className = "new"; now.setAttribute("aria-hidden", "true");
    text.split(" ").forEach((w, i) => { const a = document.createElement("span"), b = document.createElement("span"); b.textContent = w; b.style.setProperty("--d", `${120 + i * 16}ms`); a.append(b); now.append(a, " "); });
    el.querySelector(".real")?.remove(); el.prepend(real);
    if (old) { old.className = "old"; setTimeout(() => old.remove(), 420); }
    el.append(now);
  }

  /* Sound is off until it's switched on. Everything is made in the browser: a low hum and short ticks. */
  let audio, out, hum = null;
  const sound = {
    on: false,
    toggle() {
      sound.on = !sound.on;
      if (sound.on && !audio) {
        audio = new AudioContext(); out = audio.createGain(); out.gain.value = 0; out.connect(audio.destination);
        const f = audio.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 260; f.connect(out);
        hum = [55, 82.4, 110.3].map((hz, i) => { const o = audio.createOscillator(), g = audio.createGain(); o.type = i ? "triangle" : "sawtooth"; o.frequency.value = hz; g.gain.value = [.16, .1, .06][i]; o.connect(g).connect(f); o.start(); return o; });
      }
      if (sound.on) audio.resume();
      out?.gain.setTargetAtTime(sound.on ? .35 : 0, audio.currentTime, .25);
      if (!sound.on) setTimeout(() => sound.on || audio?.suspend(), 1200);
      return sound.on;
    },
    tick(hz = 1500, loud = .25) {
      if (!sound.on || !hum) return;
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
      o.type = "square"; o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(hz / 3, t + .03);
      g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); o.connect(g).connect(out); o.start(t); o.stop(t + .06);
    },
  };
  return { flicker, bars, words, sound };
})();

/* Drawn placeholders. Nothing to edit here: real images replace these via content.js */
let uid = 0;
const svg = (inner, label) => `<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}">${inner}</svg>`;
const grad = (a, b, c) => { const id = "g" + (++uid); return [`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="${c ? .6 : 1}" stop-color="${b}"/>${c ? `<stop offset="1" stop-color="${c}"/>` : ""}</linearGradient>`, `url(#${id})`]; };
const full = (a, b, c) => { const [d, u] = grad(a, b, c); return `<defs>${d}</defs><rect width="400" height="400" fill="${u}"/>`; };

/* one friend. back=true: seen from behind */
function pal(x, y, s, shirt, { back, up, skin = "#b97a50", hair = "#2a1c18", long } = {}) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${long ? `<path d="M-25-70Q-32-20-24 4H24Q32-20 25-70Z" fill="${hair}"/>` : ""}
    ${up ? `<path d="M-32 18Q-58-30-50-84M32 18Q60-26 54-90" stroke="${shirt}" stroke-width="21" fill="none" stroke-linecap="round"/><circle cx="-50" cy="-92" r="11" fill="${skin}"/><circle cx="54" cy="-98" r="11" fill="${skin}"/>` : ""}
    <rect x="-10" y="-24" width="20" height="30" fill="${skin}"/>
    <path d="M-48 130V36Q-48 0-14-4Q0 6 14-4Q48 0 48 36V130Z" fill="${shirt}"/>
    <path d="M20-3Q48 2 48 36V130H22Q34 60 20-3Z" fill="#000" opacity=".13"/>
    <ellipse cy="-46" rx="24" ry="28" fill="${skin}"/>
    ${back ? `<path d="M-26-42Q-30-80 0-80Q30-80 26-42Q24-20 0-20Q-24-20-26-42Z" fill="${hair}"/>`
      : `<path d="M-26-46Q-32-82 2-82Q32-80 26-46Q20-62 4-64Q-14-62-26-46Z" fill="${hair}"/>
         <path d="M-13-44q4-5 8 0M6-44q4-5 8 0" stroke="#2a1c18" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M-10-33Q0-20 11-33Z" fill="#fff"/>`}
    ${back && long ? `<path d="M-25-50Q-30-10-20 14H20Q30-10 25-50Z" fill="${hair}"/>` : ""}
  </g>`;
}
const T = "#e2543a", M = "#f5b22e", G = "#2f7d62", B = "#3f7fc4", P = "#f0a3bd", W = "#f4ecdc";

const SCENES = {
  terrace: () => svg(full("#f58f6c", "#fbc66b", "#fde2a0") + `<circle cx="262" cy="196" r="46" fill="#fff3c9"/>
    <path d="M0 236h44v-32h52v22h34v-52h46v60h52v-26h62v34h44v-58h66V400H0Z" fill="#c9705f"/>
    <path d="M0 276h30v-26h60v34h76v-22h48v30h66v-46h44v34h76V400H0Z" fill="#8d4453"/>
    <path d="M146 178h14v-18h-26v18zM336 178h20v-18h-30v18z" fill="#c9705f"/><path d="M280 246V196M268 206h24M272 216h16" stroke="#8d4453" stroke-width="3"/>
    ${pal(82, 304, .86, T, { back: 1 })}${pal(160, 310, .82, M, { back: 1, long: 1 })}${pal(244, 300, .9, B, { back: 1 })}${pal(324, 310, .8, W, { back: 1 })}
    <rect y="356" width="400" height="44" fill="#4a2636"/><rect y="356" width="400" height="7" fill="#75404a"/>`, "Placeholder: four friends on a terrace at sunset"),
  group: () => svg(full("#79c0d8", "#cfe6d8") + `<path d="M0 210Q90 150 190 200T400 180V400H0Z" fill="#6fae7c"/><path d="M0 270Q140 226 400 262V400H0Z" fill="#4a8c64"/>
    <path d="M336 250V110" stroke="#6b4632" stroke-width="13"/><circle cx="338" cy="92" r="66" fill="#3c7a58"/><circle cx="316" cy="76" r="38" fill="#4f9169"/>
    ${pal(64, 270, 1.02, M, { up: 1 })}${pal(332, 274, 1, T, { hair: "#1d1615" })}${pal(152, 264, 1.08, P, { long: 1, skin: "#cd9065" })}${pal(246, 260, 1.12, B, { skin: "#9c6240" })}`, "Placeholder: a group photo of four friends"),
  beach: () => svg(full("#8fd0e8", "#e6f2df") + `<circle cx="96" cy="92" r="34" fill="#fff6d2"/><rect y="190" width="400" height="104" fill="#2f92ab"/><path d="M0 220q50-10 100 0t100 0 100 0 100 0v74H0Z" fill="#43a9b8"/>
    <path d="M0 290q60-22 130-6t140-4 130-2V400H0Z" fill="#f6fbf4"/><path d="M0 304q70-20 140-4t130-4 130-4V400H0Z" fill="#ecc98a"/>
    <path d="M300 178l26-54 8 54z" fill="${T}"/><path d="M290 182h54l-10 12h-34z" fill="#6b3b33"/>
    ${pal(104, 278, .74, M, { back: 1, up: 1 })}${pal(200, 284, .78, T, { back: 1, long: 1 })}${pal(292, 280, .72, W, { back: 1, up: 1 })}
    <path d="M60 378h92M160 384h92M252 378h84" stroke="#c79f61" stroke-width="7" stroke-linecap="round"/>`, "Placeholder: three friends at the sea"),
  scooter: () => svg(`<rect width="400" height="400" fill="#f2b53c"/><path d="M0 0H400V70L0 190Z" fill="#fbcb62"/><rect y="306" width="400" height="94" fill="#8a6a5c"/><rect y="300" width="400" height="12" fill="#d7c3a5"/>
    <rect x="30" y="66" width="86" height="126" fill="#2c7a70"/><path d="M73 66V192M30 128h86" stroke="#1d5b54" stroke-width="5"/><rect x="22" y="192" width="102" height="10" fill="#e9dcc2"/>
    <ellipse cx="218" cy="358" rx="132" ry="9" fill="#5f463d"/>
    ${pal(176, 190, .84, B)}${pal(240, 186, .88, T, { skin: "#9c6240" })}
    <path d="M110 286Q108 236 160 236H262L276 290H304L286 176H312" stroke="#6fc3b2" stroke-width="20" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M100 306Q96 240 168 240H252L274 306Z" fill="#6fc3b2"/><path d="M100 306Q98 284 110 266H258L274 306Z" fill="#4aa593"/><rect x="140" y="226" width="126" height="16" rx="8" fill="#3b2723"/>
    <circle cx="136" cy="324" r="34" fill="#241d1c"/><circle cx="136" cy="324" r="14" fill="#e9dcc2"/><circle cx="310" cy="324" r="34" fill="#241d1c"/><circle cx="310" cy="324" r="14" fill="#e9dcc2"/><circle cx="322" cy="184" r="13" fill="#fff6d2"/>`, "Placeholder: two friends on a scooter"),
  chai: () => { const c = (x, y, r) => `<ellipse cx="${x + 12}" cy="${y + 14}" rx="${r}" ry="${r}" fill="#173f45"/><circle cx="${x}" cy="${y}" r="${r}" fill="#dfeeea"/><circle cx="${x}" cy="${y}" r="${r - 7}" fill="#b5713b"/><path d="M${x - r + 14} ${y - 6}A${r - 14} ${r - 14} 0 0 1 ${x + 4} ${y - r + 14}" stroke="#e2aa6c" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    return svg(`<rect width="400" height="400" fill="#2b6f78"/><path d="M0 0H400V60L60 400H0Z" fill="#35828a"/>
    <g transform="rotate(-14 200 200)"><rect x="70" y="60" width="250" height="280" fill="#e9e2d0"/><rect x="92" y="82" width="206" height="28" fill="#4a4641"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M92 ${136 + i * 22}h94M204 ${136 + i * 22}h94" stroke="#b5ad9b" stroke-width="5"/>`).join("")}</g>
    ${c(118, 126, 50)}${c(284, 110, 46)}${c(302, 268, 52)}${c(136, 296, 47)}
    <g transform="rotate(24 210 196)"><rect x="166" y="178" width="82" height="46" rx="6" fill="#d99a4e"/><rect x="172" y="184" width="70" height="34" rx="3" fill="#e9b468"/><path d="M182 194h50M182 206h50" stroke="#c08138" stroke-width="3" stroke-dasharray="3 8"/></g>`, "Placeholder: four glasses of tea on a newspaper"); },
  train: () => { const [d, u] = grad("#f7b48b", "#fbe3b4"); return svg(`<defs>${d}</defs><rect width="400" height="400" fill="#3d6d8c"/><rect x="46" y="40" width="308" height="250" rx="26" fill="#27495f"/><svg x="60" y="54" width="280" height="222" viewBox="0 0 280 222"><rect width="280" height="222" fill="${u}"/><circle cx="196" cy="74" r="26" fill="#fff6d2"/><path d="M0 128L66 70L118 120L172 82L280 138V222H0Z" fill="#b87f8e"/><path d="M0 150Q80 122 160 146T280 138V222H0Z" fill="#7da56c"/><path d="M0 182Q120 152 280 178V222H0Z" fill="#4c8156"/><path d="M48 176V130M232 178V118" stroke="#3c3b34" stroke-width="5"/><circle cx="48" cy="122" r="17" fill="#376a48"/><path d="M0 108Q140 130 280 100" stroke="#3c3b34" stroke-width="2" fill="none"/></svg>
    <path d="M46 110H354M46 166H354M46 222H354" stroke="#c9d3d0" stroke-width="7"/><rect y="300" width="400" height="14" fill="#5b8ba8"/>
    ${pal(304, 292, 1.16, T, { back: 1 })}<path d="M60 330h106v70H60z" fill="#d99a4e"/><path d="M92 330v-18h42v18" stroke="#8a5a2c" stroke-width="7" fill="none"/>`, "Placeholder: the view from a train window"); },
  kites: () => { const k = (x, y, s, a, b, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0-50L42 0L0 50L-42 0Z" fill="${a}"/><path d="M0-50L42 0L0 50Z" fill="${b}"/><path d="M-12 50h24L0 70Z" fill="${a}"/></g>`;
    return svg(full("#4aa5d8", "#bfe3ea") + `<path d="M40 120q18-26 46-12 18-28 50-8 34-2 34 20ZM258 196q14-18 34-8 16-20 40-4 24 0 24 12Z" fill="#eef8f6"/>
    <path d="M292 96Q280 220 186 290M96 196Q110 260 176 292" stroke="#fff" stroke-width="1.8" fill="none"/>
    ${k(292, 92, 1.15, T, "#b93a28", 18)}${k(96, 190, .8, M, "#d8931a", -20)}${k(206, 62, .42, P, "#d77f9d", 8)}${k(350, 200, .36, G, "#1f5d48", -10)}
    <path d="M0 372h70v-26h60v26H400v28H0Z" fill="#8d5a4b"/>${pal(206, 344, .8, W, { back: 1, up: 1 })}${pal(292, 360, .66, G, { back: 1 })}`, "Placeholder: flying kites from a rooftop"); },
  tv: () => svg(`<rect width="400" height="400" fill="#54385e"/><path d="M60 280L130 60H270L340 280Z" fill="#69486f"/><rect x="50" y="248" width="300" height="20" fill="#a5623f"/><rect x="66" y="268" width="268" height="46" fill="#7c4630"/>
    <path d="M196 72L158 22M204 72L250 18" stroke="#c8c1b4" stroke-width="4"/><rect x="104" y="70" width="192" height="180" rx="16" fill="#4b3128"/><rect x="104" y="70" width="192" height="14" rx="7" fill="#6d493b"/>
    <rect x="120" y="92" width="130" height="122" rx="18" fill="#8fe0d0"/><path d="M120 168h130v28a18 18 0 0 1-18 18h-94a18 18 0 0 1-18-18Z" fill="#3a9a6b"/><rect x="142" y="144" width="20" height="24" fill="${T}"/><rect x="202" y="134" width="30" height="34" fill="${M}"/><path d="M134 112h26M212 108h20" stroke="#fff" stroke-width="7"/>
    <circle cx="273" cy="112" r="10" fill="#d9cdb8"/><circle cx="273" cy="142" r="10" fill="#d9cdb8"/><path d="M262 172h22M262 182h22M262 192h22" stroke="#2c1c17" stroke-width="3"/>
    ${pal(122, 322, 1.02, M, { back: 1 })}${pal(280, 326, 1, B, { back: 1, hair: "#1d1615" })}`, "Placeholder: two friends playing a video game on an old TV"),
};

const ART = {
  sleeve: () => svg(`<rect width="400" height="400" fill="#1f4fa3"/>${[170, 136, 102, 68, 34].map((r, i) => `<path d="M${200 - r} 250a${r} ${r} 0 0 1 ${r * 2} 0Z" fill="${["#f9a8c9", "#f2492f", "#ffc233", "#f4f1ea", "#1f4fa3"][i]}"/>`).join("")}<path d="${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `M${46 + i * 38} 270l-14 ${44 + (i % 3) * 22}`).join("")}" stroke="#f4f1ea" stroke-width="7" stroke-linecap="round"/><text x="30" y="56" font-size="30" font-weight="600" fill="#f4f1ea">Monsoon</text><text x="370" y="56" text-anchor="end" font-size="30" font-weight="600" fill="#f4f1ea">33⅓</text>`, "Sample artwork: record sleeve"),
  film: () => svg(full("#16325c", "#3b6f9e", "#f2a56b") + `<circle cx="292" cy="104" r="24" fill="#f7efd6"/><path d="M0 216h60v-40h40v26h70v-50h36v60h194v90H0Z" fill="#122643"/><rect y="290" width="400" height="60" fill="#0c1a30"/><path d="M20 320h60M120 320h60M220 320h60M320 320h60" stroke="#f7efd6" stroke-width="4"/>
    <path d="M104 300V196q0-14 14-14H318q18 0 22 18l10 56v44Z" fill="#f2492f"/><path d="M104 254H350v46H104Z" fill="#bf3220"/>${[122, 172, 222].map(x => `<rect x="${x}" y="200" width="40" height="38" fill="#ffe7a3"/>`).join("")}<path d="M276 200h44l10 50h-54z" fill="#ffe7a3"/><circle cx="192" cy="220" r="11" fill="#122643"/><path d="M176 238q16-20 32 0" fill="#122643"/><circle cx="152" cy="302" r="21" fill="#0a1120"/><circle cx="304" cy="302" r="21" fill="#0a1120"/><path d="M350 270l50-10v46z" fill="#ffe7a3" opacity=".7"/>
    <path d="M0 0H400V44H0ZM0 356H400V400H0Z" fill="#0a0a0a"/>`, "Sample artwork: film still of a night bus"),
  site: () => svg(`<rect width="400" height="400" fill="#f2492f"/><rect x="44" y="72" width="324" height="274" rx="10" fill="#a92d1b"/><rect x="32" y="60" width="324" height="274" rx="10" fill="#fffdf7"/><path d="M32 70a10 10 0 0 1 10-10H346a10 10 0 0 1 10 10v18H32Z" fill="#111"/><circle cx="48" cy="74" r="4" fill="#ffc233"/><circle cx="62" cy="74" r="4" fill="#f9a8c9"/><circle cx="76" cy="74" r="4" fill="#8fcdf5"/>
    <text x="50" y="146" font-size="46" font-weight="600" letter-spacing="-2">Open late.</text><rect x="50" y="166" width="90" height="26" rx="13" fill="#111"/>
    <rect x="50" y="212" width="90" height="104" fill="#8fcdf5"/><rect x="150" y="212" width="90" height="104" fill="#ffc233"/><rect x="250" y="212" width="90" height="104" fill="#f9a8c9"/><path d="M80 296v-40q0-8 8-10v-14h14v14q8 2 8 10v40Z" fill="#1f4fa3"/><path d="M172 296v-46h46v46z" fill="#f2492f"/><circle cx="195" cy="273" r="13" fill="#fffdf7"/><circle cx="295" cy="270" r="27" fill="#1b7a5c"/><path d="M295 243q2-14 14-16" stroke="#111" stroke-width="4" fill="none"/>`, "Sample artwork: shop website"),
  app: () => svg(`<rect width="400" height="400" fill="#1b7a5c"/><circle cx="60" cy="350" r="130" fill="#23936f"/><g transform="rotate(8 200 200)"><rect x="124" y="28" width="180" height="356" rx="30" fill="#0d4a37"/><rect x="112" y="20" width="180" height="356" rx="30" fill="#111"/><rect x="121" y="29" width="162" height="338" rx="22" fill="#fffdf7"/><text x="136" y="78" font-size="22" font-weight="600">Today</text>
    <rect x="134" y="94" width="136" height="96" rx="14" fill="#ffc233"/><circle cx="168" cy="142" r="20" fill="#111"/><circle cx="196" cy="142" r="20" fill="#f2492f"/><circle cx="224" cy="142" r="20" fill="#fffdf7"/>
    ${[0, 1, 2].map(i => `<rect x="134" y="${204 + i * 42}" width="136" height="34" rx="10" fill="#e9e6de"/><circle cx="152" cy="${221 + i * 42}" r="9" fill="${["#8fcdf5", "#f9a8c9", "#1b7a5c"][i]}"/><path d="M170 ${221 + i * 42}h${[66, 46, 58][i]}" stroke="#111" stroke-width="5" stroke-linecap="round"/>`).join("")}<circle cx="202" cy="346" r="15" fill="#f2492f"/><path d="M195 346h14M202 339v14" stroke="#fff" stroke-width="3"/></g>`, "Sample artwork: mobile app"),
  tin: () => svg(`<rect width="400" height="400" fill="#ffc233"/><path d="M0 312H400V400H0Z" fill="#e8a410"/><path d="M262 344H400V296L270 130Z" fill="#e8a410"/><rect x="118" y="100" width="164" height="246" rx="8" fill="#f2492f"/><path d="M232 100h42a8 8 0 0 1 8 8v230a8 8 0 0 1-8 8h-42Z" fill="#c8351f"/><rect x="110" y="72" width="180" height="40" rx="7" fill="#fffdf7"/><path d="M232 72h51a7 7 0 0 1 7 7v26a7 7 0 0 1-7 7h-51Z" fill="#ddd6c6"/><circle cx="200" cy="208" r="60" fill="#fffdf7"/><path d="M164 192h66v22a33 33 0 0 1-66 0Z" fill="#1f4fa3"/><path d="M230 198q20 0 16 17-4 13-20 12" stroke="#1f4fa3" stroke-width="7" fill="none"/><path d="M184 180q-8-10 0-20M208 180q-8-10 0-20" stroke="#f2492f" stroke-width="5" fill="none" stroke-linecap="round"/><text x="200" y="312" text-anchor="middle" font-size="27" font-weight="600" fill="#fffdf7">Chai &amp; Co.</text>`, "Sample artwork: tea tin"),
  titles: () => svg(`<rect width="400" height="400" fill="#111"/>${["#f2492f", "#ffc233", "#1b7a5c", "#8fcdf5", "#f9a8c9"].map((c, i) => `<path d="M0 ${94 + i * 20}H190Q250 ${94 + i * 20} 250 ${154 + i * 20}V${400}" stroke="${c}" stroke-width="20" fill="none" transform="translate(${-i * 20} ${0})"/>`).join("")}<text x="24" y="72" font-size="68" font-weight="600" letter-spacing="-4" fill="#fffdf7">1998</text><path d="M316 46l40 24-40 24zM276 46l40 24-40 24z" transform="rotate(180 316 70)" fill="#fffdf7"/>`, "Sample artwork: title sequence"),
};

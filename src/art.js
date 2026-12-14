/* ================================================================
   Grafiken (SVG): Figuren, Symbole, Szenen, Karte
   ================================================================ */
const CAST = {
  tiro:{name:"Tiro", col:"#e6c36a", role:"dein Coach"},
  caesar:{name:"Caesar", col:"#d9a441"},
  sulla:{name:"Sulla", col:"#e07a6a"},
  pirat:{name:"Kapitän Polyxenos", col:"#6ac0d9"},
  waechter:{name:"Tempelwächter", col:"#c9b27c"},
  cato:{name:"Cato", col:"#b9c4d0"},
  vercingetorix:{name:"Vercingetorix", col:"#8fd18a"},
  pompeius:{name:"Pompeius", col:"#9fb3ff"},
  casca:{name:"Casca", col:"#d6a0a0"},
  cassius:{name:"Cassius", col:"#c99adb"},
  brutus:{name:"Brutus", col:"#ff8a7a"},
  player:{name:"Du", col:"#f2d27a"},
};
const LOOK = {
  tiro:{skin:"#e9c39d", hair:"#d8d4cc", style:"short", beard:"short", bcol:"#d8d4cc", cloth:"tunic", ccol:"#7a5a3a", expr:"smile", acc:"stylus", age:1},
  caesar:{skin:"#e6bc93", hair:"#5a4632", style:"thin", beard:"none", cloth:"toga", ccol:"#f1ece2", stripe:"#7a1630", expr:"proud", head:"laurel"},
  sulla:{skin:"#e8b49b", hair:"#c9a26a", style:"short", beard:"none", cloth:"toga", ccol:"#ece6da", stripe:"#7a1630", expr:"angry", blotch:1, age:1},
  pirat:{skin:"#c99267", hair:"#2c2018", style:"long", beard:"full", bcol:"#2c2018", cloth:"tunic", ccol:"#2f5f7a", expr:"grin", head:"bandana", hcol:"#b3261e", acc:"earring"},
  waechter:{skin:"#d8a77e", hair:"#3a2a1c", style:"short", beard:"full", bcol:"#3a2a1c", cloth:"armor", ccol:"#b08a3c", expr:"stern", head:"greek"},
  cato:{skin:"#e2b994", hair:"#4a3a2c", style:"short", beard:"stubble", cloth:"toga", ccol:"#ddd6c8", stripe:"#5a2a2a", expr:"stern"},
  vercingetorix:{skin:"#e5bb94", hair:"#c27a2e", style:"long", beard:"moustache", bcol:"#c27a2e", cloth:"cloak", ccol:"#2f6a3a", expr:"angry", head:"winged", acc:"torc"},
  pompeius:{skin:"#e8c09a", hair:"#6b4a2a", style:"curl", beard:"none", cloth:"armor", ccol:"#9a8a5a", expr:"proud", cape:"#8a1a1a"},
  casca:{skin:"#ddb08a", hair:"#2e2a26", style:"short", beard:"stubble", cloth:"toga", ccol:"#e8e2d6", stripe:"#7a1630", expr:"grin", acc:"dagger"},
  cassius:{skin:"#d9ac86", hair:"#1f1b18", style:"short", beard:"none", cloth:"toga", ccol:"#e8e2d6", stripe:"#7a1630", expr:"stern", acc:"dagger", thin:1},
  brutus:{skin:"#e3b68e", hair:"#2a1f17", style:"short", beard:"short", bcol:"#2a1f17", cloth:"toga", ccol:"#efe9dd", stripe:"#7a1630", expr:"stern", acc:"dagger"},
  player:{skin:"#ecc29c", hair:"#4a3020", style:"tousled", beard:"none", cloth:"tunic", ccol:"#8e1b1b", expr:"smile", acc:"tablet", young:1},
};

/* ---------- Büste / Porträt ---------- */
function bustSVG(id, opts = {}){
  const L = Object.assign({}, LOOK[id] || LOOK.player, opts.look || {});
  const sk = L.skin, dk = shade(sk, -.18), hr = L.hair || "#333";
  const W = L.thin ? 41 : 45;
  let s = `<svg viewBox="0 0 200 220" class="bust" aria-hidden="true">`;
  // Kleidung
  if(L.cape) s += `<path d="M14 220 Q20 150 100 146 Q180 150 186 220Z" fill="${L.cape}"/>`;
  if(L.cloth === "toga") s += `<path d="M22 220 Q28 158 100 150 Q172 158 178 220Z" fill="${L.ccol}"/><path d="M58 166 Q96 196 150 220 L132 220 Q92 198 52 172Z" fill="${shade(L.ccol, -.12)}"/><path d="M56 170 Q98 202 140 220 L128 220 Q92 204 52 176Z" fill="${L.stripe}"/>`;
  else if(L.cloth === "armor") s += `<path d="M24 220 Q30 158 100 150 Q170 158 176 220Z" fill="${L.ccol}"/><path d="M60 176 Q100 166 140 176 L140 220 L60 220Z" fill="${shade(L.ccol, .15)}" stroke="${shade(L.ccol, -.3)}" stroke-width="3"/><path d="M78 188h44M74 202h52" stroke="${shade(L.ccol, -.3)}" stroke-width="3"/>`;
  else if(L.cloth === "cloak") s += `<path d="M20 220 Q26 156 100 150 Q174 156 180 220Z" fill="${L.ccol}"/><path d="M40 220 L60 168 M160 220 L140 168" stroke="${shade(L.ccol, -.25)}" stroke-width="4"/><circle cx="100" cy="172" r="7" fill="#d4a63a"/>`;
  else s += `<path d="M24 220 Q30 160 100 152 Q170 160 176 220Z" fill="${L.ccol}"/><path d="M80 156 Q100 176 120 156" fill="none" stroke="${shade(L.ccol, -.3)}" stroke-width="4"/>`;
  // Hals
  s += `<path d="M84 128 L84 158 Q100 168 116 158 L116 128Z" fill="${dk}"/>`;
  if(L.acc === "torc") s += `<path d="M78 156 Q100 172 122 156" fill="none" stroke="#e0b445" stroke-width="7" stroke-linecap="round"/>`;
  // Haare hinten
  if(L.style === "long") s += `<path d="M52 80 Q48 150 64 160 L136 160 Q152 150 148 80Z" fill="${hr}"/>`;
  // Ohren + Kopf
  s += `<ellipse cx="${100 - W}" cy="98" rx="8" ry="12" fill="${dk}"/><ellipse cx="${100 + W}" cy="98" rx="8" ry="12" fill="${dk}"/>`;
  if(L.acc === "earring") s += `<circle cx="${100 + W + 1}" cy="112" r="4" fill="none" stroke="#e0b445" stroke-width="2.5"/>`;
  s += `<ellipse cx="100" cy="92" rx="${W}" ry="${L.young ? 50 : 53}" fill="${sk}"/>`;
  if(L.blotch) s += `<circle cx="78" cy="104" r="7" fill="#d98b7b" opacity=".55"/><circle cx="124" cy="110" r="6" fill="#d98b7b" opacity=".5"/><circle cx="106" cy="70" r="5" fill="#d98b7b" opacity=".45"/>`;
  if(L.age) s += `<path d="M78 66 q22 -6 44 0 M80 74 q20 -5 40 0" stroke="${dk}" stroke-width="1.6" fill="none" opacity=".6"/>`;
  // Haare vorne
  const hs = {
    short:`<path d="M${100 - W} 84 Q${100 - W} 36 100 36 Q${100 + W} 36 ${100 + W} 84 Q${100 + W - 4} 58 100 54 Q${100 - W + 4} 58 ${100 - W} 84Z" fill="${hr}"/>`,
    thin:`<path d="M${100 - W} 86 Q${100 - W - 1} 46 92 40 Q${100 + W} 36 ${100 + W} 86 Q${100 + W - 6} 60 118 52 Q96 46 74 56 Q${100 - W + 4} 66 ${100 - W} 86Z" fill="${hr}"/><path d="M74 56 Q86 50 100 54 Q112 50 122 54" stroke="${shade(hr,-.2)}" stroke-width="2" fill="none"/>`,
    long:`<path d="M${100 - W - 4} 100 Q${100 - W - 6} 30 100 32 Q${100 + W + 6} 30 ${100 + W + 4} 100 Q${100 + W - 2} 60 100 52 Q${100 - W + 2} 60 ${100 - W - 4} 100Z" fill="${hr}"/>`,
    curl:`<path d="M${100 - W} 84 Q${100 - W} 36 100 36 Q${100 + W} 36 ${100 + W} 84 Q${100 + W - 4} 60 100 56 Q${100 - W + 4} 60 ${100 - W} 84Z" fill="${hr}"/><path d="M90 50 q8 -14 18 -4 q-6 2 -6 10" fill="${hr}" stroke="${shade(hr,-.25)}" stroke-width="2"/>`,
    tousled:`<path d="M${100 - W} 86 Q${100 - W - 2} 34 100 34 Q${100 + W + 2} 34 ${100 + W} 86 L${100 + W - 6} 66 L128 58 L116 66 L104 54 L92 66 L80 56 L74 68 Q${100 - W + 4} 70 ${100 - W} 86Z" fill="${hr}"/>`,
  };
  s += hs[L.style] || hs.short;
  // Augen + Brauen
  const ex = L.expr;
  const brow = ex === "angry" ? ["M70 70 L92 78","M130 70 L108 78"] : ex === "stern" ? ["M70 74 L92 76","M130 74 L108 76"] : ex === "proud" ? ["M70 72 Q81 66 92 72","M108 72 Q119 66 130 72"] : ["M70 74 Q81 68 92 74","M108 74 Q119 68 130 74"];
  s += `<path d="${brow[0]} ${brow[1]}" stroke="${shade(hr, -.2)}" stroke-width="4.5" stroke-linecap="round" fill="none"/>`;
  s += `<ellipse cx="81" cy="88" rx="7" ry="${ex === "proud" ? 4.5 : 6}" fill="#fff"/><ellipse cx="119" cy="88" rx="7" ry="${ex === "proud" ? 4.5 : 6}" fill="#fff"/><circle cx="82" cy="89" r="3.6" fill="#2a1d14"/><circle cx="120" cy="89" r="3.6" fill="#2a1d14"/>`;
  // Nase
  s += `<path d="M100 88 Q96 108 94 112 Q100 116 106 112" fill="none" stroke="${dk}" stroke-width="3" stroke-linecap="round"/>`;
  // Bart
  const bc = L.bcol || hr;
  if(L.beard === "full") s += `<path d="M${100 - W + 4} 100 Q${100 - W + 6} 152 100 156 Q${100 + W - 6} 152 ${100 + W - 4} 100 Q${100 + W - 10} 130 100 128 Q${100 - W + 10} 130 ${100 - W + 4} 100Z" fill="${bc}"/>`;
  if(L.beard === "short") s += `<path d="M${100 - W + 8} 108 Q${100 - W + 12} 146 100 148 Q${100 + W - 12} 146 ${100 + W - 8} 108 Q${100 + W - 14} 132 100 130 Q${100 - W + 14} 132 ${100 - W + 8} 108Z" fill="${bc}" opacity=".9"/>`;
  if(L.beard === "stubble") s += `<path d="M${100 - W + 8} 108 Q${100 - W + 12} 144 100 146 Q${100 + W - 12} 144 ${100 + W - 8} 108 Q${100 + W - 14} 130 100 130 Q${100 - W + 14} 130 ${100 - W + 8} 108Z" fill="${bc}" opacity=".25"/>`;
  if(L.beard === "moustache") s += `<path d="M76 124 Q100 110 124 124 Q130 140 136 146 Q120 128 100 124 Q80 128 64 146 Q70 140 76 124Z" fill="${bc}"/>`;
  // Mund
  const mouth = ex === "smile" ? "M86 124 Q100 134 114 124" : ex === "grin" ? "M84 122 Q100 138 116 122 Q100 128 84 122Z" : ex === "angry" ? "M88 128 Q100 120 112 128" : ex === "proud" ? "M88 125 Q100 129 112 124" : "M88 126 L112 126";
  s += `<path d="${mouth}" stroke="#7a3b2e" stroke-width="3.5" fill="${ex === "grin" ? "#fff" : "none"}" stroke-linecap="round"/>`;
  // Kopfbedeckung
  if(L.head === "laurel") s += laurelHead(W);
  if(L.head === "bandana") s += `<path d="M${100 - W - 2} 70 Q100 26 ${100 + W + 2} 70 Q100 52 ${100 - W - 2} 70Z" fill="${L.hcol}"/><path d="M${100 + W - 2} 66 l18 10 l-6 12 l-14 -16Z" fill="${shade(L.hcol, -.2)}"/><circle cx="84" cy="50" r="3" fill="#fff" opacity=".8"/><circle cx="112" cy="46" r="3" fill="#fff" opacity=".8"/>`;
  if(L.head === "winged") s += `<path d="M${100 - W - 2} 74 Q100 16 ${100 + W + 2} 74 Z" fill="#9aa4ad" stroke="#5c656e" stroke-width="3"/><path d="M${100 - W} 60 q-26 -30 -14 -46 q8 18 22 30Z M${100 + W} 60 q26 -30 14 -46 q-8 18 -22 30Z" fill="#eef0f2" stroke="#9aa4ad" stroke-width="2"/>`;
  if(L.head === "greek") s += `<path d="M${100 - W - 4} 92 Q${100 - W - 6} 22 100 22 Q${100 + W + 6} 22 ${100 + W + 4} 92 L${100 + W - 8} 92 L${100 + W - 8} 70 L${100 - W + 8} 70 L${100 - W + 8} 92Z" fill="#c9a14a" stroke="#7a5a1c" stroke-width="3"/><path d="M100 22 Q60 -4 40 30 Q80 10 100 30 Q120 10 160 30 Q140 -4 100 22Z" fill="#b3261e"/>`;
  // Accessoires vorn
  if(L.acc === "dagger") s += `<g transform="translate(150 150) rotate(20)"><rect x="-3" y="-44" width="6" height="40" fill="#d8dde2" stroke="#7a8590" stroke-width="1.5"/><rect x="-10" y="-6" width="20" height="6" rx="2" fill="#7a5a1c"/><rect x="-3" y="0" width="6" height="16" fill="#4a2f17"/></g>`;
  if(L.acc === "tablet") s += `<g transform="translate(142 172) rotate(-10)"><rect x="-20" y="-16" width="40" height="34" rx="3" fill="#8a5a2b" stroke="#5a3a1a" stroke-width="2"/><rect x="-15" y="-11" width="30" height="24" fill="#3a2a1a"/><path d="M-11 -4 h20 M-11 3 h14" stroke="#d6b77a" stroke-width="2"/></g>`;
  if(L.acc === "stylus") s += `<g transform="translate(150 168) rotate(-30)"><rect x="-2" y="-30" width="4" height="40" fill="#c9a14a"/><path d="M-2 10 L0 18 L2 10Z" fill="#7a5a1c"/></g>`;
  return s + `</svg>`;
}
function laurelHead(W){
  let s = "";
  for(let i = 0; i < 7; i++){
    const t = i / 6, x1 = 100 - W - 2 + t * (W - 6), y1 = 74 - Math.sin(t * Math.PI / 2) * 30;
    s += `<ellipse cx="${x1}" cy="${y1}" rx="9" ry="4.5" transform="rotate(${-50 + t * 40} ${x1} ${y1})" fill="#5f8f3a" stroke="#2f5a1c" stroke-width="1.2"/>`;
    const x2 = 100 + W + 2 - t * (W - 6);
    s += `<ellipse cx="${x2}" cy="${y1}" rx="9" ry="4.5" transform="rotate(${50 - t * 40} ${x2} ${y1})" fill="#5f8f3a" stroke="#2f5a1c" stroke-width="1.2"/>`;
  }
  return s;
}
function shade(hex, p){
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = c => Math.max(0, Math.min(255, Math.round(p < 0 ? c * (1 + p) : c + (255 - c) * p)));
  return "#" + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
}
function portraitKey(id){ if(id === "caesar" && typeof S !== "undefined" && S.st && (S.st.gallien || {}).done && IMG("p-caesar2")) return "p-caesar2"; return "p-" + id; }
/* Caesars Ausrüstung wächst mit: 0–1 Station Tunika, 2–3 Toga, 4–5 Rüstung, 6 Feldherrnmantel + Lorbeer */
const GEAR = [
  {min:0, name:"Tunika des Schreibers", look:{}},
  {min:2, name:"Toga des jungen Römers", look:{cloth:"toga", ccol:"#efe9dd", stripe:"#7a1630"}},
  {min:4, name:"Rüstung des Legaten", look:{cloth:"armor", ccol:"#b08a3c", cape:"#8e1b1b", acc:"none"}},
  {min:6, name:"Feldherrnmantel und Lorbeer", look:{cloth:"armor", ccol:"#c9a24a", cape:"#7a1630", head:"laurel", expr:"proud", acc:"none"}},
];
function eagles(){ return typeof S !== "undefined" && S.st ? STATIONS.filter(st => (S.st[st.id] || {}).done).length : 0; }
function gearOf(n = eagles()){ let g = GEAR[0]; GEAR.forEach(x => { if(n >= x.min) g = x; }); return g; }
function portrait(id, cls = ""){
  if(id === "player"){ const g = gearOf(), src = IMG("p-player" + GEAR.indexOf(g));
    return src ? `<div class="portrait img ${cls}" style="--pc:#8e1b1b"><img src="${src}" alt="${g.name}"></div>` : `<div class="portrait ${cls}" style="--pc:#8e1b1b">${bustSVG("player", {look:g.look})}</div>`; }
  const src = IMG(portraitKey(id));
  if(src) return `<div class="portrait img ${cls}" style="--pc:${(CAST[id] || {}).col || "#999"}"><img src="${src}" alt="${(CAST[id] || {}).name || ""}"></div>`;
  return `<div class="portrait ${cls}" style="--pc:${(CAST[id] || {}).col || "#999"}">${bustSVG(id)}</div>`;
}

/* ---------- Symbole ---------- */
const ICONS = {
  adler:'<path d="M24 31v15" stroke="#7a5a1a" stroke-width="3"/><rect x="15" y="29" width="18" height="4" rx="1.5" fill="#d4a63a" stroke="#5a3e10" stroke-width="1.5"/><path d="M21 19C17 15 11 8 3 4c2 4 2 6 5 8-2 0-3 1-4 1 3 2 5 3 8 3-2 1-3 2-4 3 4 1 8 1 12 1zM27 19c4-4 10-11 18-15-2 4-2 6-5 8 2 0 3 1 4 1-3 2-5 3-8 3 2 1 3 2 4 3-4 1-8 1-12 1z" fill="#e8bd4a" stroke="#5a3e10" stroke-width="1.5" stroke-linejoin="round"/><path d="M20 18c0-5 2-8 4-8s4 3 4 8l-1 9h-6z" fill="#d4a63a" stroke="#5a3e10" stroke-width="1.5"/><circle cx="24" cy="9" r="3.6" fill="#e8bd4a" stroke="#5a3e10" stroke-width="1.5"/><path d="M27 8.5l3 1.5-3 1" fill="#c0392b" stroke="#5a3e10" stroke-width="1"/><path d="M21 27l-2 2M27 27l2 2" stroke="#5a3e10" stroke-width="1.5"/>',
  methode:'<path d="M14 6h22l8 8v28H14Z" fill="#f3e6c8" stroke="currentColor" stroke-width="2.5"/><path d="M36 6v8h8" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M20 22h18M20 29h18M20 36h12" stroke="currentColor" stroke-width="2.5"/><circle cx="16" cy="40" r="6" fill="#d4a63a" stroke="currentColor" stroke-width="2"/>',
  kw:'<path d="M24 6v38" stroke="currentColor" stroke-width="3"/><path d="M24 10h16l5 5-5 5H24Z" fill="#d4a63a" stroke="currentColor" stroke-width="2.5"/><path d="M24 24H9l-5 5 5 5h15Z" fill="#c0392b" stroke="currentColor" stroke-width="2.5"/>',
  tempora:'<path d="M14 6h20M14 42h20M16 6q0 14 8 18q-8 4 -8 18M32 6q0 14 -8 18q8 4 8 18" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M19 14h10l-5 8Z M18 40q6 -9 12 0Z" fill="#d4a63a"/>',
  haus:'<path d="M6 20 L24 6 L42 20Z" fill="#d4a63a" stroke="currentColor" stroke-width="2.5"/><rect x="9" y="20" width="30" height="20" fill="#f3e6c8" stroke="currentColor" stroke-width="2.5"/><path d="M16 22v16M24 22v16M32 22v16M6 42h36" stroke="currentColor" stroke-width="2.5"/>',
  pron:'<circle cx="17" cy="15" r="6" fill="#d4a63a" stroke="currentColor" stroke-width="2.5"/><path d="M7 40q0 -14 10 -14q10 0 10 14" fill="#f3e6c8" stroke="currentColor" stroke-width="2.5"/><path d="M28 20h14m-5 -5l5 5l-5 5" fill="none" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/>',
  pc:'<path d="M16 8q-8 16 0 32M32 8q8 16 0 32" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><circle cx="24" cy="24" r="6" fill="#d4a63a" stroke="currentColor" stroke-width="2.5"/>',
  rsa:'<rect x="4" y="16" width="14" height="16" rx="3" fill="#f3e6c8" stroke="currentColor" stroke-width="2.5"/><rect x="30" y="16" width="14" height="16" rx="3" fill="#d4a63a" stroke="currentColor" stroke-width="2.5"/><path d="M18 24h12" stroke="#c0392b" stroke-width="3.5"/><circle cx="11" cy="24" r="2.5" fill="currentColor"/>',
  vok:'<rect x="6" y="12" width="26" height="30" rx="3" fill="#f3e6c8" stroke="currentColor" stroke-width="2.5" transform="rotate(-8 19 27)"/><rect x="16" y="8" width="26" height="30" rx="3" fill="#d4a63a" stroke="currentColor" stroke-width="2.5"/><path d="M22 18h14M22 25h10" stroke="currentColor" stroke-width="2.5"/>',
  caesar:'<path d="M24 42 Q6 34 8 12 M24 42 Q42 34 40 12" fill="none" stroke="#5f8f3a" stroke-width="3"/><g fill="#5f8f3a" stroke="#2f5a1c" stroke-width="1"><ellipse cx="9" cy="16" rx="5" ry="2.5" transform="rotate(-70 9 16)"/><ellipse cx="10" cy="26" rx="5" ry="2.5" transform="rotate(-40 10 26)"/><ellipse cx="15" cy="35" rx="5" ry="2.5" transform="rotate(-20 15 35)"/><ellipse cx="39" cy="16" rx="5" ry="2.5" transform="rotate(70 39 16)"/><ellipse cx="38" cy="26" rx="5" ry="2.5" transform="rotate(40 38 26)"/><ellipse cx="33" cy="35" rx="5" ry="2.5" transform="rotate(20 33 35)"/></g>',
  karte:'<path d="M4 10l13-4 14 4 13-4v32l-13 4-14-4-13 4Z" fill="#f3e6c8" stroke="currentColor" stroke-width="2.5"/><path d="M17 6v32M31 10v32" stroke="currentColor" stroke-width="2"/><path d="M8 28q8 -8 14 -2t16 -8" fill="none" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="3 3"/>',
  plan:'<rect x="6" y="10" width="36" height="32" rx="4" fill="#f3e6c8" stroke="currentColor" stroke-width="2.5"/><path d="M6 18h36M15 6v8M33 6v8" stroke="currentColor" stroke-width="2.5"/><path d="M14 30l5 5 10 -10" fill="none" stroke="#2e8b57" stroke-width="3.5" stroke-linecap="round"/>',
  helfer:'<path d="M8 8h26a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H8Z" fill="#f3e6c8" stroke="currentColor" stroke-width="2.5"/><text x="21" y="33" text-anchor="middle" font-size="24" font-weight="700" fill="#8e1b1b" font-family="Georgia,serif">?</text>',
  eltern:'<circle cx="16" cy="15" r="6" fill="#d4a63a" stroke="currentColor" stroke-width="2.5"/><circle cx="33" cy="19" r="5" fill="#f3e6c8" stroke="currentColor" stroke-width="2.5"/><path d="M5 40q0 -14 11 -14q11 0 11 14M25 40q0 -12 8 -12q9 0 9 12" fill="none" stroke="currentColor" stroke-width="2.5"/>',
  set:'<circle cx="24" cy="24" r="8" fill="#d4a63a" stroke="currentColor" stroke-width="2.5"/><path d="M24 4v8M24 36v8M4 24h8M36 24h8M10 10l6 6M32 32l6 6M38 10l-6 6M16 32l-6 6" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>',
  ton:'<path d="M8 18h8l10-8v28l-10-8H8Z" fill="#d4a63a" stroke="currentColor" stroke-width="2.5"/><path d="M32 16q6 8 0 16M37 11q10 13 0 26" fill="none" stroke="currentColor" stroke-width="2.5"/>',
  tonaus:'<path d="M8 18h8l10-8v28l-10-8H8Z" fill="#888" stroke="currentColor" stroke-width="2.5"/><path d="M32 18l10 12M42 18L32 30" stroke="#c0392b" stroke-width="3"/>',
  start:'<path d="M6 22L24 8l18 14" fill="none" stroke="currentColor" stroke-width="3"/><rect x="12" y="22" width="24" height="18" fill="#f3e6c8" stroke="currentColor" stroke-width="2.5"/><rect x="21" y="29" width="7" height="11" fill="#d4a63a"/>',
  labor:'<path d="M18 6h12M20 6v12L9 38a3 3 0 0 0 3 4h24a3 3 0 0 0 3-4L28 18V6" fill="#f3e6c8" stroke="currentColor" stroke-width="2.5"/><path d="M13 32h22l3 6H10Z" fill="#c0392b" opacity=".75"/>',
  papier:'<path d="M10 6h20l8 8v28H10Z" fill="#f3e6c8" stroke="currentColor" stroke-width="2.5"/><path d="M40 4L20 30l-2 6 6-3L44 8Z" fill="#d4a63a" stroke="currentColor" stroke-width="2"/>',
  probe:'<rect x="8" y="6" width="32" height="36" rx="3" fill="#f3e6c8" stroke="currentColor" stroke-width="2.5"/><path d="M14 16h20M14 23h20M14 30h12" stroke="currentColor" stroke-width="2.5"/><circle cx="35" cy="35" r="8" fill="#c0392b"/><path d="M31 35l3 3 5-6" stroke="#fff" stroke-width="2.5" fill="none"/>',
  schwert:'<path d="M38 6L16 28l4 4L42 10l1-5Z" fill="#dfe4ea" stroke="currentColor" stroke-width="2.5"/><path d="M12 26l10 10M14 34l-6 6" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>',
  herz:'<path d="M24 40S6 29 6 17a9 9 0 0 1 18-3a9 9 0 0 1 18 3c0 12-18 23-18 23Z" fill="#c0392b" stroke="currentColor" stroke-width="2.5"/>',
  schloss:'<rect x="11" y="21" width="26" height="20" rx="3" fill="#888" stroke="currentColor" stroke-width="2.5"/><path d="M16 21v-6a8 8 0 0 1 16 0v6" fill="none" stroke="currentColor" stroke-width="3"/>',
  done:'<circle cx="24" cy="24" r="18" fill="#2e8b57" stroke="currentColor" stroke-width="2.5"/><path d="M15 24l6 6 12 -13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
  stern:'<path d="M24 4l6 13 14 1-11 9 4 14-13-8-13 8 4-14L4 18l14-1Z" fill="#f1c24b" stroke="currentColor" stroke-width="2"/>',
  zelt:'<path d="M4 40L24 8l20 32Z" fill="#c99a5a" stroke="currentColor" stroke-width="2.5"/><path d="M24 8v32M18 40l6-14 6 14" fill="#7a4a1a" stroke="currentColor" stroke-width="2"/>',
  dolch:'<path d="M24 4l4 24h-8Z" fill="#dfe4ea" stroke="currentColor" stroke-width="2"/><rect x="15" y="28" width="18" height="4" rx="2" fill="#d4a63a" stroke="currentColor" stroke-width="1.5"/><rect x="21" y="32" width="6" height="12" fill="#5a3a1a"/>',
  mail:'<rect x="6" y="12" width="36" height="24" rx="3" fill="#f3e6c8" stroke="currentColor" stroke-width="2.5"/><path d="M6 14l18 12 18-12" fill="none" stroke="currentColor" stroke-width="2.5"/>',
};
const BADGE = {methode:"#f2d58a", kw:"#f6b98a", tempora:"#a9d4e6", haus:"#f0a98f", pron:"#c9b6ea", pc:"#b9a2e0", rsa:"#a8dcc0", vok:"#f2d58a", caesar:"#cfe3a8", karte:"#a9d4e6", plan:"#a8dcc0", helfer:"#f2d58a", eltern:"#f6c7c0", set:"#d6d0c4", start:"#f6b98a", labor:"#a8dcc0", papier:"#f2e4c4", probe:"#f0a98f", schwert:"#d6d0c4", herz:"#f6c7c0", stern:"#f2d58a", zelt:"#f6b98a", dolch:"#e9a0a0", mail:"#c9b6ea", ton:"#a9d4e6", tonaus:"#d6d0c4", adler:"#f2d58a"};
function icon(name, cls = ""){
  const g = ICONS[name] || ICONS.methode;
  if(/plain|lock/.test(cls) || name === "done" || name === "schloss") return `<svg viewBox="0 0 48 48" class="ic ${cls}" aria-hidden="true">${g}</svg>`;
  const id = "bd" + (icon.n = (icon.n || 0) + 1), c = BADGE[name] || "#f2d58a";
  return `<svg viewBox="0 0 48 48" class="ic badge ${cls}" aria-hidden="true"><defs><radialGradient id="${id}" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fffaf0"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -.32)}"/></radialGradient></defs>
    <circle cx="24" cy="25" r="22.5" fill="#2b1a10" opacity=".35"/><circle cx="24" cy="24" r="22.5" fill="#7a1616"/><circle cx="24" cy="24" r="20.5" fill="#c99a2e"/><circle cx="24" cy="24" r="18.6" fill="url(#${id})"/>
    <path d="M10 17 A16 16 0 0 1 30 8" fill="none" stroke="#fff" stroke-width="2" opacity=".55" stroke-linecap="round"/>
    <g transform="translate(24 24.5) scale(.62) translate(-24 -24)" style="color:#2b1a10">${g}</g></svg>`;
}

/* ---------- Szenen-Hintergründe ---------- */
function sky(c1, c2, id){ return `<defs><linearGradient id="sk${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="800" height="300" fill="url(#sk${id})"/>`; }
function columns(x, y, n, w, h, col){ let s = ""; for(let i = 0; i < n; i++){ const cx = x + i * w; s += `<rect x="${cx}" y="${y}" width="${w * .45}" height="${h}" fill="${col}"/>`; } return s; }
function temple(x, y, w, h, col){ return `<path d="M${x - 8} ${y} L${x + w / 2} ${y - h * .28} L${x + w + 8} ${y}Z" fill="${col}"/><rect x="${x - 6}" y="${y}" width="${w + 12}" height="8" fill="${col}"/>${columns(x, y + 8, 6, w / 5.6, h * .62, col)}<rect x="${x - 10}" y="${y + 8 + h * .62}" width="${w + 20}" height="10" fill="${col}"/>`; }
function hills(y, col, amp = 30, seed = 1){ let d = `M0 300 L0 ${y}`; for(let x = 0; x <= 800; x += 50){ d += ` Q${x + 25} ${y - amp * Math.abs(Math.sin(x * .013 * seed + seed))} ${x + 50} ${y - amp * .3 * Math.abs(Math.cos(x * .02 * seed))}`; } return `<path d="${d} L800 300Z" fill="${col}"/>`; }
function waves(y, col){ let s = ""; for(let k = 0; k < 3; k++){ let d = `M0 ${y + k * 18}`; for(let x = 0; x <= 800; x += 40) d += ` q10 -6 20 0 q10 6 20 0`; s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="2" opacity="${.5 - k * .12}"/>`; } return s; }
function ship(x, y, s, col, sail){ return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-60 0 Q0 26 60 0 L52 -6 L-52 -6Z" fill="${col}"/><rect x="-2" y="-80" width="4" height="76" fill="${col}"/><path d="M-36 -74 Q0 -60 36 -74 L32 -18 Q0 -8 -32 -18Z" fill="${sail}"/><path d="M-60 0 q-10 -14 -4 -24" fill="none" stroke="${col}" stroke-width="5"/></g>`; }
function sceneSVG(id){
  const src = IMG(id); if(src) return `<img class="scenesvg sceneimg" src="${src}" alt="">`;
  let s = `<svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice" class="scenesvg" aria-hidden="true">`;
  switch(id){
    case "sulla": s += sky("#f4b26a", "#7a3d4a", 1) + `<circle cx="620" cy="110" r="46" fill="#ffd89a" opacity=".85"/>` + hills(230, "#5a3346", 40, 1.3) + temple(140, 150, 150, 120, "#3a2030") + `<rect x="330" y="170" width="90" height="70" fill="#3a2030"/><rect x="340" y="150" width="70" height="20" fill="#3a2030"/>` + temple(470, 175, 110, 90, "#2e1826") + hills(270, "#24121e", 18, 2); break;
    case "piraten": s += sky("#6fb6d9", "#cfe9f2", 2) + `<path d="M520 190 Q600 120 690 150 Q760 170 800 190Z" fill="#6f8f4a"/><path d="M540 190 Q600 150 660 165 L700 190Z" fill="#4f6f34"/><rect y="188" width="800" height="112" fill="#2a7ba8"/>` + waves(205, "#cfeaf6") + ship(260, 210, 1.15, "#3a2416", "#e8e0cf") + `<path d="M240 140 l14 0 l-7 10Z" fill="#111"/>` + ship(470, 205, .7, "#4a2f1e", "#b3261e") + `<circle cx="140" cy="70" r="30" fill="#fff6cf" opacity=".9"/>`; break;
    case "gades": s += sky("#ffd2a0", "#f3a86a", 3) + `<rect y="210" width="800" height="90" fill="#3f8fb0"/>` + waves(225, "#ffe6c4") + hills(212, "#c98a52", 20, 1.7) + temple(260, 110, 240, 150, "#7a4a2a") + `<rect x="368" y="150" width="24" height="60" fill="#e9d9b9"/><circle cx="380" cy="142" r="11" fill="#e9d9b9"/>`; break;
    case "forum": s += sky("#9cc6e8", "#f4dfb9", 4) + hills(200, "#b9a37a", 25, 1.1) + temple(60, 120, 170, 140, "#e7dcc4") + temple(560, 130, 160, 130, "#ddd0b4") + `<path d="M310 260 L310 150 Q380 100 450 150 L450 260 L420 260 L420 165 Q380 140 340 165 L340 260Z" fill="#cfc2a5"/>` + `<g fill="#7a3a2a" opacity=".85">${Array.from({length:22}, (_, i) => `<circle cx="${30 + i * 36}" cy="${282 - (i % 3) * 5}" r="${9 + (i % 2) * 2}"/>`).join("")}</g>`; break;
    case "gallien": s += sky("#8fb2c9", "#d9e3d6", 5) + hills(180, "#5d7d4a", 50, .9) + hills(230, "#3f5f33", 30, 1.6) + `<g fill="#6b4a2a">${Array.from({length:40}, (_, i) => `<rect x="${200 + i * 10}" y="${158 + (i % 3) * 3}" width="7" height="40" rx="2"/>`).join("")}</g><g fill="#2f4a27">${Array.from({length:14}, (_, i) => `<path d="M${i * 60} 300 l26 -90 l26 90Z"/>`).join("")}</g>`; break;
    case "rubikon": s += sky("#3d4f73", "#b9c2d6", 6) + hills(170, "#5a6a5a", 30, 1.2) + `<path d="M0 225 Q200 200 400 228 T800 220 L800 262 Q600 250 400 268 T0 258Z" fill="#6f9bb8"/>` + waves(236, "#dbe8f2") + `<g fill="#2a2a34">${Array.from({length:12}, (_, i) => `<g transform="translate(${70 + i * 22} ${206 - (i % 2) * 4})"><rect x="-3" y="-22" width="6" height="22"/><circle cy="-27" r="5"/><rect x="5" y="-46" width="2" height="46"/></g>`).join("")}<rect x="300" y="132" width="4" height="80"/><path d="M304 136h26l-6 10 6 10h-26Z" fill="#b3261e"/></g>`; break;
    case "iden": s += sky("#3a1418", "#8a2a24", 7) + `<g fill="#1e0a0c">${columns(40, 60, 13, 60, 220, "#1e0a0c")}</g><rect x="330" y="120" width="140" height="10" fill="#c9a14a" opacity=".5"/><rect x="380" y="130" width="40" height="110" fill="#d9cfc0" opacity=".25"/><rect y="270" width="800" height="30" fill="#140607"/>`; break;
    case "camp": s += sky("#e9c48a", "#8a5a3a", 8) + hills(210, "#7a5a3a", 30, 1.4) + `<g>${[[120,230,1],[260,240,1.3],[420,228,1],[560,240,1.2],[690,232,.9]].map(([x,y,k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-40 0 L0 -50 L40 0Z" fill="#c99a5a"/><path d="M0 -50 L0 0 M-10 0 L0 -24 L10 0Z" fill="#6a3a1a"/></g>`).join("")}</g><g transform="translate(360 120)"><rect x="-3" y="0" width="6" height="130" fill="#5a3a1a"/><path d="M-26 6h52v40h-52Z" fill="#8e1b1b"/><text y="32" text-anchor="middle" font-size="16" fill="#f1c24b" font-family="Georgia,serif" font-weight="700">SPQR</text><circle cy="-8" r="10" fill="#d4a63a"/></g>`; break;
    default: s += sky("#2a2340", "#5a3a5a", 9) + hills(240, "#1e1830", 30, 1);
  }
  return s + `</svg>`;
}

/* ---------- Titelemblem ---------- */
function emblemSVG(){
  const gid = "eg" + (emblemSVG.n = (emblemSVG.n || 0) + 1);
  let s = `<svg viewBox="0 0 300 250" class="emblem" aria-hidden="true"><defs>
    <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".45" stop-color="#e6b54c"/><stop offset="1" stop-color="#9a6a14"/></linearGradient>
    <linearGradient id="${gid}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9b94e"/><stop offset="1" stop-color="#8a5c12"/></linearGradient>
    <linearGradient id="${gid}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d23a2c"/><stop offset="1" stop-color="#7a1414"/></linearGradient></defs>`;
  const cx = 150, cy = 118, R = 90, rad = d => d * Math.PI / 180;
  const pt = (t, r = R) => [cx + r * Math.cos(rad(t)), cy + r * Math.sin(rad(t))];
  const leaf = (t, tilt, L, back) => {
    const [x, y] = pt(t), w = L * .3;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(t + 180 + tilt).toFixed(1)})"><path d="M0 0C${w} ${-L * .28} ${w * .85} ${-L * .74} 0 ${-L}C${-w * .85} ${-L * .74} ${-w} ${-L * .28} 0 0Z" fill="url(#${back ? gid + "d" : gid})" stroke="#5e3d0c" stroke-width="1.3" stroke-linejoin="round"/><path d="M0 -2L0 ${-L * .86}" stroke="#7a5212" stroke-width="1" opacity=".7"/></g>`;
  };
  const branch = () => {
    let b = `<path d="M${pt(98).map(v => v.toFixed(1)).join(" ")}A${R} ${R} 0 0 1 ${pt(250).map(v => v.toFixed(1)).join(" ")}" fill="none" stroke="#6e4a10" stroke-width="3.2" stroke-linecap="round"/>`;
    const N = 12; let back = "", front = "";
    for(let k = 0; k < N; k++){
      const t = 104 + k * 12.6, L = 34 - k * 1.2;
      back += leaf(t + 4, -40, L * .92, true);
      front += leaf(t, 38, L, false);
      if(k % 3 === 1){ const [bx, by] = pt(t + 6, R + 7); front += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="3.6" fill="#7a4a8a" stroke="#3a1e40" stroke-width="1"/>`; }
    }
    return back + b + front + leaf(252, 6, 22, false);
  };
  s += `<g>${branch()}</g><g transform="translate(300 0) scale(-1 1)">${branch()}</g>`;
  // Schleife
  s += `<g stroke="#4a0c0c" stroke-width="1.6" stroke-linejoin="round">
    <path d="M150 208 L128 238 L136 236 L140 246 L156 214Z" fill="url(#${gid}r)"/><path d="M150 208 L172 238 L164 236 L160 246 L144 214Z" fill="url(#${gid}r)"/>
    <path d="M150 208 C130 190 108 196 112 210 C116 224 138 218 150 208Z" fill="url(#${gid}r)"/><path d="M150 208 C170 190 192 196 188 210 C184 224 162 218 150 208Z" fill="url(#${gid}r)"/>
    <ellipse cx="150" cy="208" rx="9" ry="8" fill="#b3261e"/></g>`;
  s += `<text x="150" y="137" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-size="50" font-weight="700" fill="url(#${gid})" stroke="#5a1010" stroke-width="1.4" letter-spacing="3">VVV</text>`;
  return s + `</svg>`;
}

/* ---------- Karte des Mittelmeers ---------- */
function mapSVG(stations){
  const W = MAP.w, H = MAP.h;
  let s = `<svg viewBox="0 0 ${W} ${H}" class="mapsvg" role="img" aria-label="Karte: Caesars Weg durch das Römische Reich"><defs>
    <radialGradient id="sea" cx=".5" cy=".55" r=".75"><stop offset="0" stop-color="#3b7fa3"/><stop offset="1" stop-color="#1d4a66"/></radialGradient>
    <linearGradient id="land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8d7ae"/><stop offset="1" stop-color="#d6bd86"/></linearGradient>
    <filter id="sh" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#0b2233" flood-opacity=".55"/></filter></defs>
    <rect width="${W}" height="${H}" fill="url(#sea)"/>
    <g opacity=".18" stroke="#cfe7f5" stroke-width="1">${Array.from({length:9}, (_, i) => `<path d="M0 ${70 + i * 70} H${W}"/>`).join("")}${Array.from({length:14}, (_, i) => `<path d="M${i * 75} 0 V${H}"/>`).join("")}</g>
    <path d="${MAP.land}" fill="url(#land)" stroke="#8a6a3a" stroke-width="1.6" filter="url(#sh)"/>
    <path d="${MAP.rivers}" fill="none" stroke="#5a9cc0" stroke-width="1.8" opacity=".8"/>`;
  const lab = (x, y, t, sz = 15, op = .55) => `<text x="${x}" y="${y}" class="maplab" font-size="${sz}" opacity="${op}">${t}</text>`;
  s += lab(250, 250, "GALLIA") + lab(95, 420, "HISPANIA") + lab(560, 330, "ITALIA", 13) + lab(745, 440, "GRAECIA", 13) + lab(880, 440, "ASIA", 14) + lab(780, 640, "AEGYPTUS", 14) + lab(330, 610, "AFRICA") + lab(470, 520, "MARE NOSTRUM", 18, .35) + lab(380, 120, "GERMANIA", 14, .4);
  // Route
  const pts = stations.map(st => { const p = MAP.pl[st.pl]; return [p[0] + (st.off ? st.off[0] : 0), p[1] + (st.off ? st.off[1] : 0)]; });
  s += `<path d="M${pts.map(p => p.join(",")).join(" L")}" fill="none" stroke="#7a1a1a" stroke-width="3.5" stroke-dasharray="9 7" opacity=".8"/>`;
  // Rom-Markierung
  const R = MAP.pl.roma; s += stations.filter(st => st.off && (st.off[0] || st.off[1])).map(st => { const b = MAP.pl[st.pl]; return `<line x1="${b[0]}" y1="${b[1]}" x2="${b[0] + st.off[0]}" y2="${b[1] + st.off[1]}" stroke="#5a1414" stroke-width="2.5" stroke-dasharray="3 4"/>`; }).join("") + `<circle cx="${R[0]}" cy="${R[1]}" r="6" fill="#7a1a1a"/>`;
  return {svg:s, pts};
}

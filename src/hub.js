/* ================================================================
   Start, Karte, Menü, Lateinhelfer, Fahrplan, Elternbereich
   ================================================================ */

/* ---------- Schwebende Knöpfe ---------- */
function addFabs(){
  const m = el("button", "fab fab-menu noprint", "☰"); m.setAttribute("aria-label", "Menü");
  m.onclick = () => { sfx("click"); openMenu(); };
  const h = el("button", "fab fab-help noprint", `${icon("helfer")}<span>Hilfe</span>`); h.setAttribute("aria-label", "Lateinhelfer");
  h.onclick = () => { sfx("click"); openHelper(screen.help); };
  APP().append(m, h);
}
function isApp(){ return navigator.standalone === true || (window.matchMedia && matchMedia("(display-mode: standalone)").matches); }
function saveCode(){ return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
function importSave(code){
  try{ const o = JSON.parse(decodeURIComponent(escape(atob(String(code).replace(/\s+/g, ""))))); if(!o || !o.v) throw 0; S = Object.assign(fresh(), o); S.started = true; save(); toast("Spielstand geladen!"); setTimeout(() => mapScreen(), 900); }
  catch(e){ toast("Der Code passt nicht."); }
}
function openMenu(){
  const fighting = screen.cur === "duel" && D && !D.ended;
  const m = modal(`<h2>☰ Menü</h2>${fighting ? `<p class="small warnline">Das laufende Wortgefecht wird abgebrochen.</p>` : ""}<div class="menu-list"></div>`, [["Zurück zum Spiel", "gold"]]);
  const list = m.querySelector(".menu-list");
  const go = fn => () => { m.remove(); if(D) D.ended = true; fn(); };
  const item = (ic, tx, sub, fn) => { const b = el("button", "mitem", `${icon(ic)}<span><b>${tx}</b><small>${sub}</small></span>`); b.onclick = () => { sfx("click"); fn(); }; list.append(b); };
  item("karte", "Karte", "Caesars Weg und alle Stationen", go(() => mapScreen()));
  item("zelt", "Übersetzungs-Camp", "So übersetzt du richtig", go(campScreen));
  item("stern", "Übungsplatz", "Schwächentraining, Vokabeln, Satz-Labor", go(trainingMenu));
  item("plan", "Mein Fahrplan", "Was ist heute dran?", go(planScreen));
  item("helfer", "Lateinhelfer", "Regeln, Tabellen, Caesar-Zeitleiste", () => { m.remove(); openHelper(screen.help); });
  item("eltern", "Elternbereich", "Überblick, Verlauf, Fehler", go(() => parentScreen("over")));
  item("set", "Einstellungen", "Name, Datum, Modus, Ton, Spielstand", go(() => parentScreen("set")));
  item("schloss", "Code eingeben", "Station freischalten (z. B. auf neuem Gerät)", () => { m.remove(); codeModal(); });
  const snd = el("button", "mitem", ""); const upd = () => snd.innerHTML = `${icon(S.sound ? "ton" : "tonaus")}<span><b>Töne ${S.sound ? "an" : "aus"}</b><small>Antippen zum Umschalten</small></span>`; upd();
  snd.onclick = () => { S.sound = !S.sound; save(); if(!S.sound) AMB.stop(); upd(); }; list.append(snd);
  item("start", "Startbildschirm", "Titel", go(startScreen));
}
function codeModal(){
  const m = modal(`<h2>Code eingeben</h2><p>Am Ende jeder Station bekommst du einen Code. Damit schaltest du die nächste Station frei, zum Beispiel auf einem anderen Gerät.</p><input class="codeinp" placeholder="CODE" autocapitalize="characters">`, [["Abbrechen", "ghost"], ["Freischalten", "gold", () => {
    const v = m.querySelector(".codeinp").value.trim().toUpperCase().replace(/U/g, "V");
    const i = STATIONS.findIndex(st => st.code.replace(/U/g, "V") === v);
    if(i < 0){ toast("Diesen Code kenne ich nicht."); return; }
    const nx = STATIONS[i + 1] ? STATIONS[i + 1].id : "iden";
    S.unlocked = uniq((S.unlocked || []).concat([nx])); save(); toast(`🔓 ${nx === "iden" ? "Der Endkampf" : "Station " + (i + 2)} ist frei!`); mapScreen(nx);
  }]]);
}

/* ---------- Lateinhelfer ---------- */
const HELP_TABS = [["methode","5 Schritte"],["kw","Kleine Wörter"],["tempora","Tempora"],["haus","Haus der Substantive"],["pron","Pronomen"],["pc","PC"],["rsa","Satzanschluss"],["caesar","Caesar"],["tipps","Tiros Tipps"]];
function helperContent(t){
  if(t === "caesar") return `<h3>Caesars Leben (Checkliste Nr. 7)</h3><div class="timeline">${TIMELINE.map(([y, x]) => `<div class="tl"><b>${y}</b><span>${x}</span></div>`).join("")}</div>`;
  if(t === "tipps") return `<h3>Tiros Tipps</h3><ul class="tips">${TIPS.map(x => `<li>${x}</li>`).join("")}</ul>`;
  if(t === "pron") return CAMP.find(m => m.id === "pron").pages.map(renderPage).join("") + `<h3>ille, illa, illud</h3>${pronTable("ille")}<h3>hic, haec, hoc</h3>${pronTable("hic")}<h3>quī, quae, quod</h3>${pronTable("quī")}`;
  const m = CAMP.find(x => x.id === t) || CAMP[0];
  return m.pages.map(renderPage).join("");
}
function openHelper(topic){
  topic = HELP_TABS.some(x => x[0] === topic) ? topic : "methode";
  document.querySelectorAll(".helper").forEach(x => x.remove());
  const h = el("div", "helper");
  const p = el("div", "helper-in");
  p.innerHTML = `<div class="helper-head">${portrait("tiro", "xs")}<div><b>Lateinhelfer</b><small>Alles Wichtige zum Nachschlagen</small></div><button class="x" aria-label="Schließen">✕</button></div>`;
  const tabs = el("div", "htabs"); p.append(tabs);
  const body = el("div", "helper-body"); p.append(body);
  const show = t => { tabs.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.t === t)); body.innerHTML = helperContent(t); body.scrollTop = 0; };
  HELP_TABS.forEach(([k, n]) => { const b = el("button", "", n); b.dataset.t = k; b.onclick = () => { sfx("page"); show(k); }; tabs.append(b); });
  h.append(p); document.body.append(h);
  const close = () => { h.classList.add("out"); setTimeout(() => h.remove(), 250); };
  p.querySelector(".x").onclick = close; h.addEventListener("click", e => { if(e.target === h) close(); });
  show(topic);
  const on = tabs.querySelector("button.on"); on && on.scrollIntoView({inline:"center", block:"nearest"});
}

/* ---------- Start ---------- */
function startScreen(){
  const s = screen("start");
  if(IMG("titel")) s.classList.add("titelimg");
  s.append(el("div", "scenebg", sceneSVG(IMG("titel") ? "titel" : "forum")));
  const c = el("div", "title-card");
  c.innerHTML = `${emblemSVG()}<h1>VENI · VIDI · VERTI</h1><p class="subt">Ich kam, ich sah, ich übersetzte.</p><p class="tagline">Auf Caesars Spuren zur Latein-Kursarbeit</p>`;
  const r = el("div", "col");
  if(S.started){
    r.append(btn(`Weiterspielen, ${esc(pname())} ▸`, "gold big", () => mapScreen()));
    c.append(el("p", "small", `Kursarbeit: ${countdownText()} · Rang: ${rankOf().name}`));
  } else {
    r.append(btn("Neues Spiel ▸", "gold big", onboarding));
  }
  c.append(r);
  if(isApp() || !S.started){
    const d = el("details", "imp"); d.innerHTML = `<summary>Spielstand von einem anderen Gerät laden</summary>`;
    const ta = el("textarea", "savecode"); ta.rows = 2; ta.placeholder = "Sicherungscode einfügen …"; d.append(ta, btn("Laden", "ghost sm", () => importSave(ta.value))); c.append(d);
  }
  s.append(c);
}
function onboarding(){
  const s = screen("onboard");
  s.append(el("div", "scenebg dim", sceneSVG("camp")));
  const c = el("div", "card onb");
  c.innerHTML = `<div class="row tiro-line">${portrait("tiro", "md")}<div><h2>Salvē! Ich bin Tiro.</h2><p>Ich war Schreiber und Sekretär in Rom und habe sogar eine eigene Kurzschrift erfunden. Ab heute bin ich dein <b>Coach</b> für die Latein-Kursarbeit.</p></div></div>
    <label class="lbl">Wie heißt du?</label><input class="nameinp" maxlength="20" placeholder="Dein Vorname">
    <label class="lbl">Wann schreibst du die Kursarbeit?</label>
    <div class="row"><input type="date" class="dateinp"><label class="cb"><input type="checkbox" class="dunk"> Weiß ich noch nicht</label></div>
    <p class="small">Mit dem Datum plane ich für dich jeden Tag, was dran ist. Du kannst es später im Menü unter „Einstellungen“ ändern.</p>`;
  const di = c.querySelector(".dateinp"), dk = c.querySelector(".dunk");
  const d0 = new Date(); d0.setDate(d0.getDate() + TEST_DEFAULT_DAYS); di.value = isoDate(d0); di.min = today();
  dk.onchange = () => { di.disabled = dk.checked; };
  const r = el("div", "row center");
  r.append(btn("Los geht's ▸", "gold big", () => {
    const n = c.querySelector(".nameinp").value.trim();
    if(!n){ toast("Verrätst du mir noch deinen Namen?"); return; }
    S.name = n; S.testDate = dk.checked ? null : (di.value || null); S.started = true; S.created = Date.now(); save();
    ac();
    dialog([
      ["tiro", `Freut mich, {name}! In deiner Kursarbeit geht es um Caesar. Also reisen wir mit ihm: von Rom über die Piratenküste bis nach Gallien und zum Rubikon.`],
      ["caesar", "Venī, vīdī, vīcī! Ich kam, sah und siegte. Und du?"],
      ["tiro", "Bei uns heißt es: Venī, vīdī, VERTĪ. Ich kam, sah und übersetzte! An jeder Station lernst du ein Thema der Checkliste, knackst einen Text und besiegst einen Gegner."],
      ["tiro", "Bevor es losgeht, gehen wir ins Übersetzungs-Camp. Dort zeige ich dir eine Methode, mit der du jeden Satz knackst. Und falls du mal nicht weiterweißt: Unten rechts ist immer der Hilfe-Knopf, der Lateinhelfer."],
    ], () => mapScreen("sulla"), "forum");
  }));
  c.append(r); s.append(c);
}

/* ---------- Tagesbefehl & Fahrplan ---------- */
function lastDays(k){ const out = []; const d = new Date(today() + "T12:00:00"); for(let i = k - 1; i >= 0; i--){ const x = new Date(d); x.setDate(d.getDate() - i); out.push(isoDate(x)); } return out; }
function nextTarget(){
  const st = STATIONS.find(x => !(S.st[x.id] || {}).done);
  if(st) return {st, step:nextStep(st)};
  if(!S.boss.won) return {boss:true};
  return null;
}
function planDays(){
  const days = [], end = new Date(testDate() + "T12:00:00");
  for(let d = new Date(today() + "T12:00:00"); d < end; d.setDate(d.getDate() + 1)) days.push(isoDate(d));
  const n = days.length; if(!n) return [];
  const open = STATIONS.filter(st => !(S.st[st.id] || {}).done || (S.st[st.id] || {}).date === today()).map(st => ({st}));
  if(!S.boss.won || S.boss.date === today()) open.push({boss:true});
  const examIdx = n >= 3 ? n - 2 : n - 1;
  const workDays = Math.max(1, n >= 3 ? n - 2 : n);
  let per = 1;
  const weak = weakSkills(2), weakTxt = weak.length ? weak.map(k => SKILLS[k].short).join(" + ") : "Schwächen-Mix";
  const plan = days.map(d => ({d, items:[]}));
  // heute Geschafftes steht beim heutigen Tag
  open.filter(o => o.boss ? S.boss.won : (S.st[o.st.id] || {}).done).forEach(o => {
    if(o.boss) plan[0].items.push({ic:"dolch", t:"Endkampf: Die Iden des März", sub:"Casca, Cassius und Brutus", done:true, go:bossMenu});
    else plan[0].items.push({ic:"karte", t:`Station ${o.st.n}: ${o.st.title}`, sub:o.st.focus, done:true, go:() => stationMenu(o.st)});
  });
  const todo = open.filter(o => !(o.boss ? S.boss.won : (S.st[o.st.id] || {}).done));
  open.length = 0; todo.forEach(o => open.push(o)); per = Math.max(1, Math.ceil(open.length / workDays));
  let oi = 0;
  for(let i = 0; i < workDays && oi < open.length; i++){
    for(let k = 0; k < per && oi < open.length; k++){
      const o = open[oi++];
      if(o.boss) plan[i].items.push({ic:"dolch", t:"Endkampf: Die Iden des März", sub:"Casca, Cassius und Brutus", done:S.boss.won && S.boss.date === plan[i].d, go:bossMenu});
      else { const r = S.st[o.st.id] || {}; plan[i].items.push({ic:"karte", t:`Station ${o.st.n}: ${o.st.title}`, sub:o.st.focus, done:r.done && r.date === plan[i].d, go:() => stationMenu(o.st)}); }
    }
  }
  plan.forEach((p, i) => {
    if(i === examIdx && n >= 2) p.items.push({ic:"probe", t:"Probe-Kursarbeit", sub:"ca. 60 Minuten, ehrlich wie in der echten Arbeit", done:!!(S.exam && S.exam.date === p.d), go:examStart, big:true});
    if(i === n - 1 && n >= 2) p.items.push({ic:"helfer", t:"Ruhig wiederholen", sub:"Lateinhelfer durchblättern, Fehler aus der Probe-Kursarbeit ansehen, früh schlafen!", done:false, go:() => openHelper("tipps")});
    if(i < examIdx || n < 3) p.items.push({ic:"stern", t:"10 Min. Schwächentraining", sub:weakTxt, done:(S.trainDays || []).includes(p.d), go:trainingMenu});
    if(i < examIdx && i % 2 === 1) p.items.push({ic:"papier", t:"Einen Text auf Papier übersetzen", sub:"wie in der Kursarbeit, danach Selbstcheck", done:(S.paperHist || []).some(h => h.date === p.d), go:paperMenu});
    p.items.push({ic:"vok", t:"Vokabeln aus dem Karteikasten", sub:"5 Minuten, fällige Wörter", done:false, go:vocabMenu});
  });
  return plan;
}
function todayOrders(){
  const out = [], nt = nextTarget();
  if(nt && nt.st){ const x = nt.step; out.push({ic:x ? x.ic : "karte", t:x ? (x.camp ? x.t : `${x.t}: Station ${nt.st.n}`) : `Station ${nt.st.n}`, sub:`${nt.st.place} · ${nt.st.year}`, go:() => stationMenu(nt.st), main:true}); }
  else if(nt && nt.boss) out.push({ic:"dolch", t:"Endkampf: Die Iden des März", sub:"Alle Stationen geschafft. Jetzt gilt's!", go:bossMenu, main:true});
  const due = vocabDue().length; if(due) out.push({ic:"vok", t:`${due} Vokabeln sind fällig`, sub:"Karteikasten", go:vocabMenu});
  const weak = weakSkills(1);
  if(weak.length && mastery(weak[0]) < .7) out.push({ic:SKILLS[weak[0]].icon, t:`Schwäche: ${SKILLS[weak[0]].short}`, sub:"10 Fragen auf dem Übungsplatz", go:trainingMenu});
  else if(S.revenge.length >= 3) out.push({ic:"schwert", t:`${S.revenge.length} Rache-Aufgaben`, sub:"Übungsplatz", go:trainingMenu});
  const dl = daysLeft();
  if(dl >= 0 && dl <= 2 && !(S.exam && S.exam.date === today())) out.unshift({ic:"probe", t:"Probe-Kursarbeit", sub:"Kurz vor der Arbeit: einmal komplett durch", go:examStart});
  if(!nt) out.push({ic:"labor", t:"Satz-Labor", sub:"In Übung bleiben", go:labMenu});
  return out.slice(0, 3);
}
function planScreen(){
  const s = screen("plan", {help:"tipps"});
  topbar(s, "Mein Fahrplan", () => mapScreen());
  const c = el("div", "card"); s.append(c);
  const done = STATIONS.filter(st => (S.st[st.id] || {}).done).length;
  const ms = Object.keys(SKILLS).filter(k => mastery(k) != null), strong = ms.filter(k => mastery(k) >= .8), weak = ms.filter(k => mastery(k) < .6).sort((a, b) => mastery(a) - mastery(b));
  c.append(el("p", "countdown", `⏳ Kursarbeit ${countdownText()} · ${S.testDate ? fmtDay(testDate(), true) : `Datum noch unbekannt (ich plane bis ${fmtDay(testDate(), true)})`}`));
  c.append(el("div", "stand", `<div class="ring" style="--p:${Math.round(done / 7 * 100)}"><b>${done + (S.boss.won ? 1 : 0)}/7</b><small>Etappen</small></div><div>
    <p>${done === 0 ? "Deine Reise beginnt gerade: Auf ins Camp und zur ersten Station!" : done < 6 ? `Du hast <b>${done} von 6</b> Stationen geschafft.` : S.boss.won ? "Caesars Weg ist vollendet! 🏆" : "Alle Stationen geschafft, jetzt fehlt der Endkampf."}${S.exam ? ` Letzte Probe-Kursarbeit: <b>${S.exam.pts} / ${S.exam.max}</b>.` : ""}</p>
    ${strong.length ? `<p>💪 <b>Sitzt schon:</b> ${strong.map(k => SKILLS[k].short).join(", ")}</p>` : ""}
    ${weak.length ? `<p>🎯 <b>Da lohnt sich Training:</b> ${weak.map(k => SKILLS[k].short).join(", ")}</p>` : ""}</div>`));
  const plan = planDays();
  if(!plan.length) c.append(el("p", "", daysLeft() === 0 ? "Heute ist Kursarbeit. Kurz den Lateinhelfer durchblättern, tief durchatmen: Du bist vorbereitet! 🍀" : "Die Kursarbeit ist vorbei. Trag im Menü unter Einstellungen den nächsten Termin ein, dann plane ich neu."));
  plan.forEach(p => {
    const isT = p.d === today(), box = el("div", "pday" + (isT ? " today" : ""));
    box.append(el("div", "pd", `${isT ? "Heute · " : ""}${fmtDay(p.d)}`));
    p.items.forEach(it => { const b = el("button", "pitem" + (it.done ? " done" : "") + (it.big ? " big" : ""), `${icon(it.done ? "done" : it.ic)}<span><b>${it.t}</b><small>${it.sub}</small></span>`); if(isT && !it.done) b.onclick = () => { sfx("click"); it.go(); }; else b.disabled = !isT; box.append(b); });
    c.append(box);
  });
  c.append(el("p", "small", "Der Plan passt sich an: Geschafftes wird abgehakt, schwache Bereiche rücken nach vorn. Nur die Aufgaben von heute kannst du antippen."));
}

/* ---------- Karte ---------- */
function mapScreen(focus){
  const s = screen("map", {help:"methode"});
  const r = rankOf(), pct = r.next ? Math.round((S.gloria - r.base) / (r.next - r.base) * 100) : 100;
  s.append(el("div", "maphead", `<div class="mh-l">${emblemSVG()}<div><h1>VENI · VIDI · VERTI</h1><small>${esc(pname())} · ${r.name}</small></div></div>
    <div class="mh-r"><div class="rankbar" title="Gloria"><span>${S.gloria} Gloria</span><i style="width:${pct}%"></i></div><small>${r.next ? `nächster Rang: ${r.nextName} (${r.next})` : "höchster Rang!"}</small><div class="cd">⏳ Kursarbeit ${countdownText()}</div></div>`));
  s.append(eagleBar());
  // Tagesbefehl
  const ord = todayOrders();
  const tb = el("div", "card orders", `<div class="tiro-line row">${portrait("tiro", "sm")}<div><b>Tiros Tagesbefehl</b><small>${fmtDay(today(), true)}</small></div></div>`);
  const ol = el("div", "orderlist"); tb.append(ol);
  ord.forEach(o => { const b = el("button", "order" + (o.main ? " main" : ""), `${icon(o.ic)}<span><b>${o.t}</b><small>${o.sub}</small></span><span class="go">▸</span>`); b.onclick = () => { sfx("click"); o.go(); }; ol.append(b); });
  s.append(tb);
  // Karte
  const all = STATIONS.concat([BOSS]);
  const m = mapSVG(all);
  let svg = m.svg;
  all.forEach((st, i) => {
    const [x, y] = m.pts[i], isBoss = st === BOSS;
    const rr = S.st[st.id] || {}, open = isBoss ? bossUnlocked() : stationUnlocked(st), done = isBoss ? S.boss.won : rr.done;
    const nt = nextTarget(), isNext = nt && (isBoss ? nt.boss : nt.st === st);
    const cls = "mk" + (done ? " done" : "") + (open ? " open" : " locked") + (isNext ? " next" : "") + (isBoss ? " boss" : "");
    svg += `<g class="${cls}" data-id="${st.id}" transform="translate(${x} ${y})">${isNext ? `<circle r="30" class="ring"/>` : ""}<circle r="${isBoss ? 22 : 19}" class="dot"/>
      <text y="7" text-anchor="middle" class="num">${isBoss ? "†" : done ? "✓" : st.n}</text>
      ${!isBoss && done ? `<text y="-26" text-anchor="middle" class="mstars">${"★".repeat(rr.stars || 1)}</text>` : ""}
      <text ${isBoss ? `x="-27" y="-6" text-anchor="end"` : `y="36" text-anchor="middle"`} class="mname">${isBoss ? "Iden des März" : st.n === 4 ? "Forum Romanum" : st.n === 1 ? "Rom" : st.place.replace(" und die Sabinerberge", "").replace("Insel ", "").replace(" in Hispanien", "").replace(" in Gallien", "")}</text></g>`;
  });
  svg += `</svg>`;
  const mw = el("div", "mapwrap", svg); s.append(mw);
  mw.querySelectorAll(".mk").forEach(g => g.addEventListener("click", () => {
    const id = g.dataset.id; sfx("click");
    if(id === "iden"){ bossUnlocked() ? bossMenu() : toast("🔒 Der Endkampf öffnet sich, wenn alle 6 Stationen geschafft sind."); return; }
    const st = STATIONS.find(x => x.id === id);
    stationUnlocked(st) ? stationMenu(st) : toast(`🔒 Erst Station ${st.n - 1} schaffen (oder Code eingeben).`);
  }));
  // Schnellzugriff
  const tiles = el("div", "tiles quick");
  const tile = (ic, t, sub, fn) => { const b = el("button", "tile", `${icon(ic)}<b>${t}</b><small>${sub}</small>`); b.onclick = () => { sfx("click"); fn(); }; tiles.append(b); };
  tile("zelt", "Camp", `${Object.keys(S.camp).length} / ${CAMP.length} Module`, campScreen);
  tile("stern", "Übungsplatz", "Schwächentraining", trainingMenu);
  tile("vok", "Vokabeln", `${vocabKnown(LESSONS)} / ${VOCAB.length} sicher`, vocabMenu);
  tile("probe", "Probe-Kursarbeit", S.exam ? `${S.exam.pts} / ${S.exam.max} P.` : "noch offen", examStart);
  tile("plan", "Fahrplan", countdownText(), planScreen);
  tile("eltern", "Eltern", "Überblick", () => parentScreen("over"));
  s.append(tiles);
  if(typeof focus === "string"){ const g = mw.querySelector(`[data-id="${focus}"]`); if(g) g.classList.add("hl"); }
  if(!S.seenMapTip){ S.seenMapTip = true; save(); later(() => modal(`${portrait("tiro", "md")}<h2>Das ist Caesars Weg</h2><p>Jede Station auf der Karte ist ein Abschnitt aus Caesars Leben und ein Thema deiner Checkliste. Oben steht immer <b>Tiros Tagesbefehl</b>: Tipp einfach auf den ersten Auftrag.</p><p>Station 1 beginnt mit dem <b>Übersetzungs-Camp</b>.</p>`, [["Los! ▸", "gold", () => stationMenu(STATIONS[0])]]), 500); }
}

function eagleBar(){
  const n = eagles(), g = gearOf(n), nx = GEAR.find(x => x.min > n);
  const b = el("button", "eaglebar", `<span class="eagles">${STATIONS.map((st, i) => `<i class="${i < n ? "got" : ""}" title="${st.place}">${ICONS.adler ? `<svg viewBox="0 0 48 48">${ICONS.adler}</svg>` : "🦅"}</i>`).join("")}</span>
    <span class="eb-t"><b>Legionsadler ${n} / 6</b><small>${esc(g.name)}${nx ? ` · nächste Ausrüstung ab ${nx.min} Adlern` : " · volle Ausrüstung!"}</small></span>${portrait("player", "xs")}`);
  b.onclick = () => { sfx("click"); gearModal(); };
  return b;
}
function gearModal(){
  const n = eagles();
  modal(`<h2>Deine Ausrüstung</h2><p>Für jede geschaffte Station bekommst du einen <b>Legionsadler</b>. Mit den Adlern wächst deine Ausrüstung, bis du nach den Iden des März im Triumphzug durch Rom ziehst.</p>
    <div class="gearrow">${GEAR.map(g => `<div class="gear ${n >= g.min ? "have" : "lock"}">${IMG("p-player" + GEAR.indexOf(g)) ? `<div class="portrait img sm" style="--pc:#8e1b1b"><img src="${IMG("p-player" + GEAR.indexOf(g))}" alt=""></div>` : `<div class="portrait sm" style="--pc:#8e1b1b">${bustSVG("player", {look:g.look})}</div>`}<b>${g.name}</b><small>${g.min ? `ab ${g.min} Adlern` : "Start"}</small></div>`).join("")}</div>`, [["Schließen", "gold", null]]);
}

/* ---------- Elternbereich ---------- */
function parentFazit(){
  const d7 = lastDays(7).map(d => (S.days || {})[d]).filter(Boolean);
  const act = d7.filter(x => x.s >= 120 || x.a >= 10).length, mins = minutes(d7.reduce((a, x) => a + x.s, 0));
  const tot = Object.values(S.skill).reduce((a, s) => a + s.ok + s.bad, 0), ok = Object.values(S.skill).reduce((a, s) => a + s.ok, 0);
  const ms = Object.keys(SKILLS).filter(k => mastery(k) != null), strong = ms.filter(k => mastery(k) >= .8), weak = ms.filter(k => mastery(k) < .6);
  const done = STATIONS.filter(st => (S.st[st.id] || {}).done).length, n = Math.max(0, daysLeft()), open = 6 - done + (S.boss.won ? 0 : 1);
  const L = [];
  L.push(`In den letzten 7 Tagen hat ${esc(pname())} an <b>${act} Tag${act === 1 ? "" : "en"}</b> geübt, zusammen etwa <b>${mins} Minuten</b>.`);
  if(tot) L.push(`Von <b>${tot}</b> Aufgaben waren <b>${Math.round(ok / tot * 100)} %</b> richtig.`);
  if(strong.length) L.push(`Sicher: ${strong.map(k => SKILLS[k].name).join(", ")}.`);
  if(weak.length) L.push(`Noch unsicher: <b>${weak.map(k => SKILLS[k].name).join(", ")}</b>. Dafür ist das Schwächentraining auf dem Übungsplatz da.`);
  const ph = S.paperHist || [];
  L.push(ph.length ? `Übersetzungen auf Papier: <b>${ph.length}</b> (zuletzt ${ph[ph.length - 1].pts} / ${ph[ph.length - 1].max} im Selbstcheck).` : "Noch keine Übersetzung auf Papier. Gerade das freie Übersetzen ist in der Kursarbeit entscheidend, ein guter Anstoß von außen.");
  if(n > 0){
    if(open === 0) L.push(S.exam ? `Alle Etappen sind geschafft, Probe-Kursarbeit: ${S.exam.pts} / ${S.exam.max} Punkte.` : "Alle Etappen sind geschafft. Als Nächstes: die <b>Probe-Kursarbeit</b>.");
    else if(open > Math.max(1, n - 2) * 2) L.push(`⚠️ Noch ${open} Etappen bei ${n} Tagen bis zur Kursarbeit. Etwas mehr Tempo wäre gut.`);
    else L.push(`Noch ${open} Etappe${open === 1 ? "" : "n"} bei ${n} Tagen bis zur Kursarbeit. Das liegt im Plan.`);
  }
  return L.map(l => `<p>${l}</p>`).join("");
}
function parentScreen(tab = "over"){
  const s = screen("parent");
  topbar(s, "Elternbereich", () => mapScreen());
  const c = el("div", "card"); s.append(c);
  const bar = el("div", "tabsbar"); c.append(bar);
  [["over","Überblick"],["skills","Bereiche"],["hist","Verlauf"],["err","Fehler"],["set","Einstellungen"]].forEach(([k, n]) => { const b = el("button", k === tab ? "on" : "", n); b.onclick = () => parentScreen(k); bar.append(b); });
  const body = el("div"); c.append(body);
  const tot = Object.values(S.skill).reduce((a, s) => a + s.ok + s.bad, 0), ok = Object.values(S.skill).reduce((a, s) => a + s.ok, 0);
  const allSecs = Object.values(S.days || {}).reduce((a, x) => a + x.s, 0);
  if(tab === "over"){
    const kpi = (v, l) => `<div class="kpi"><b>${v}</b><span>${l}</span></div>`;
    body.append(el("div", "kpis", kpi(`${minutes(allSecs)} min`, "Lernzeit gesamt") + kpi(`${minutes(dayRec().s)} min`, "heute") + kpi(tot ? Math.round(ok / tot * 100) + " %" : "–", `richtig (${tot} Aufg.)`)
      + kpi(`${STATIONS.filter(st => (S.st[st.id] || {}).done).length}/6`, "Stationen") + kpi(`${Object.keys(S.camp).length}/${CAMP.length}`, "Camp-Module") + kpi(S.exam ? `${S.exam.pts}/${S.exam.max}` : "–", "Probe-Kursarbeit")
      + kpi(`${vocabKnown(LESSONS)}/${VOCAB.length}`, "Vokabeln sicher") + kpi(Math.max(0, daysLeft()), S.testDate ? "Tage bis zur Arbeit" : "Tage (Datum offen)")));
    body.append(el("h3", "", "Fazit"), el("div", "fazit", parentFazit()));
    const r = el("div", "row"); r.append(btn(`${icon("plan")} Fahrplan ansehen`, "gold sm", planScreen)); body.append(r);
    body.append(el("h3", "", "Was im Spiel steckt"), el("p", "small", "Grundlage ist die Checkliste zur 2. Kursarbeit (Pontes, Lektionen 3–6, 11–14, 16–18): Vokabeln, Haus der Substantive, Tempora mit esse/posse/īre, Participium coniunctum mit Sinnrichtungen, relativer Satzanschluss, Pronomen is/quī/ille, kleine Wörter und Caesars Leben. Die lateinischen Übungstexte zu Caesar sind für das Spiel geschrieben und nutzen nur Grammatik bis Lektion 18."));
  }
  if(tab === "skills"){
    body.append(el("p", "small", "Sicherheit je Bereich aus den letzten 12 Antworten; dahinter alle Antworten insgesamt."));
    Object.keys(SKILLS).forEach(k => { const st = S.skill[k] || {ok:0, bad:0}; body.append(el("div", "skillrow", `${icon(SKILLS[k].icon)}<span class="sn">${SKILLS[k].name}</span>${skillBar(k)}<span class="small">${st.ok + st.bad ? `${st.ok}/${st.ok + st.bad}` : ""}</span>`)); });
    body.append(el("h3", "", "Vokabeln je Lektion"));
    body.append(el("div", "", LESSONS.map(l => { const p = vocabPool([l]).length, k = vocabKnown([l]); return `<div class="skillbar"><span>L${l}</span><span class="track"><i style="width:${Math.round(k / p * 100)}%;background:#3bb273"></i></span><span class="lab">${k}/${p}</span></div>`; }).join("")));
  }
  if(tab === "hist"){
    const ds = lastDays(14), max = Math.max(10, ...ds.map(d => minutes(((S.days || {})[d] || {s:0}).s)));
    body.append(el("h3", "", "Lernzeit der letzten 14 Tage"));
    body.append(el("div", "acts", ds.map(d => { const x = (S.days || {})[d] || {s:0, a:0}, mn = minutes(x.s); return `<div class="act${d === today() ? " today" : ""}"><i style="height:${Math.round(mn / max * 100)}%"></i><b>${mn || ""}</b><span>${+d.slice(8)}.${+d.slice(5, 7)}.</span><small>${x.a ? x.a + " A." : ""}</small></div>`; }).join("")));
    body.append(el("p", "small", "Minuten aktive Spielzeit und beantwortete Aufgaben (A.). Pausen ohne Antippen zählen nicht."));
    body.append(el("h3", "", "Stationen"));
    body.append(el("div", "tblwrap", `<table class="tbl"><tr><th>Station</th><th>Sterne</th><th>Werkstatt-Fehler</th><th>Datum</th><th>Modus</th></tr>${STATIONS.map(st => { const r = S.st[st.id] || {}; return `<tr><td>${st.n}. ${st.title}</td><td>${r.done ? "★".repeat(r.stars) + "☆".repeat(3 - r.stars) : "–"}</td><td>${r.wsDone ? r.wsBest : "–"}</td><td>${r.date ? fmtDay(r.date) : "–"}</td><td>${r.done ? (r.gold ? "Profi" : "Lehrling") : "–"}</td></tr>`; }).join("")}<tr><td>Endkampf</td><td colspan="4">${S.boss.won ? "geschafft " + fmtDay(S.boss.date) : `Runde ${S.boss.phase || 0} / 3`}</td></tr></table>`));
    body.append(el("h3", "", "Probe-Kursarbeiten"));
    body.append(el("p", "", (S.examHist || []).length ? S.examHist.map(h => `${fmtDay(h.date)}: <b>${h.pts} / ${h.max}</b> (Übersetzung ${h.a}, Aufgaben ${h.b})`).join("<br>") : "Noch keine gemacht."));
    body.append(el("h3", "", "Übersetzungen auf Papier"));
    body.append(el("p", "", (S.paperHist || []).length ? S.paperHist.slice().reverse().map(h => `${fmtDay(h.date)}: „${h.title}“ <b>${h.pts} / ${h.max}</b>, ${h.mins} Min.`).join("<br>") : "Noch keine."));
  }
  if(tab === "err"){
    body.append(el("p", "small", "Die letzten Fehler. Falsche Aufgaben kommen als Rache-Aufgaben zurück, bis sie zweimal richtig waren."));
    if(!S.errors.length) body.append(el("p", "", "Noch keine Fehler gespeichert. 👍"));
    const groups = {}; S.errors.slice(0, 60).forEach(e => (groups[e.sk] = groups[e.sk] || []).push(e));
    Object.keys(groups).sort((a, b) => groups[b].length - groups[a].length).forEach(k => {
      body.append(el("h3", "", `${(SKILLS[k] || {name:k}).name} (${groups[k].length})`));
      body.append(el("ul", "errlist", groups[k].slice(0, 8).map(e => `<li>${e.txt}</li>`).join("")));
    });
    body.append(el("p", "small", `Offene Rache-Aufgaben: ${S.revenge.length}`));
  }
  if(tab === "set"){
    body.append(el("h3", "", "Name"));
    const rn = el("div", "row"); const ni = el("input", "nameinp"); ni.value = S.name || ""; ni.maxLength = 20; ni.onchange = () => { S.name = ni.value.trim(); save(); toast("Gespeichert"); }; rn.append(ni); body.append(rn);
    body.append(el("h3", "", "Termin der Kursarbeit"));
    const r4 = el("div", "row"); const inp = el("input", "dateinp"); inp.type = "date"; inp.value = testDate();
    inp.onchange = () => { if(inp.value){ S.testDate = inp.value; save(); toast("Gespeichert: " + fmtDay(inp.value, true)); } };
    r4.append(inp, btn("Datum unbekannt", "ghost sm", () => { S.testDate = null; save(); parentScreen("set"); })); body.append(r4);
    body.append(el("p", "small", S.testDate ? "Countdown und Fahrplan richten sich nach diesem Datum." : `Noch kein Datum: Der Fahrplan rechnet mit ${TEST_DEFAULT_DAYS} Tagen ab Spielbeginn.`));
    body.append(el("h3", "", "Standard-Modus"));
    const r = el("div", "row");
    [["lehrling","Lehrling (Auswahl, viele Hilfen)"],["profi","Profi (selbst schreiben, eintippen)"]].forEach(([m, n]) => r.append(btn(n, S.mode === m ? "gold sm" : "ghost sm", () => { S.mode = m; save(); parentScreen("set"); })));
    body.append(r, el("p", "small", "Vor jeder Station kann der Modus auch direkt gewählt werden. Profi gilt außerdem für Übungsplatz und Endkampf. In den letzten Tagen vor der Arbeit ist Profi die bessere Vorbereitung."));
    body.append(el("h3", "", "Ton"));
    const r2 = el("div", "row");
    r2.append(btn(S.sound ? "🔊 Töne an" : "🔇 Töne aus", "ghost sm", () => { S.sound = !S.sound; save(); if(!S.sound) AMB.stop(); parentScreen("set"); }),
      btn(S.amb !== false ? "Hintergrundklang an" : "Hintergrundklang aus", "ghost sm", () => { S.amb = S.amb === false; save(); parentScreen("set"); }));
    body.append(r2);
    body.append(el("h3", "", "Als App auf dem iPad"));
    body.append(el("p", "small", isApp() ? "✅ Das Spiel läuft gerade als App vom Home-Bildschirm." : "Die Seite in <b>Safari</b> öffnen, auf das <b>Teilen-Symbol</b> tippen, dann <b>„Zum Home-Bildschirm“</b>. Wichtig: Die App hat einen eigenen Speicher. Vorher unten den Sicherungscode erzeugen und in der App auf dem Startbildschirm einfügen."));
    body.append(el("h3", "", "Spielstand"));
    body.append(el("p", "small", "Der Spielstand liegt nur in diesem Browser. Zum Umziehen: Sicherungscode erzeugen und auf dem anderen Gerät einfügen."));
    const ta = el("textarea", "savecode"); ta.rows = 3; ta.placeholder = "Sicherungscode hier einfügen …";
    const r5 = el("div", "row");
    r5.append(btn("Sicherungscode erzeugen", "ghost sm", () => { ta.value = saveCode(); ta.select(); try{ navigator.clipboard.writeText(ta.value).then(() => toast("Code kopiert!"), () => {}); }catch(e){} }), btn("Code laden", "ghost sm", () => importSave(ta.value)));
    body.append(ta, r5);
    const rb = btn("Spielstand löschen", "ghost sm danger"); confirm2(rb, "Wirklich alles löschen? Nochmal tippen", () => { localStorage.removeItem(KEY); S = fresh(); startScreen(); });
    body.append(el("div", "spacer"), rb);
  }
}

/* ---------- Start ---------- */
function boot(){
  load(); initActivity();
  const r = document.documentElement.style;
  if(IMG("pergament")) r.setProperty("--perg", `url(${IMG("pergament")})`);
  if(IMG("tafel")) r.setProperty("--tafel", `url(${IMG("tafel")})`);
  if(S.started) mapScreen(); else startScreen();
}

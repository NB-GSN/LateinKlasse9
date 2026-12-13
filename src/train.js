/* ================================================================
   Übungsplatz (Schwächentraining), Vokabeltrainer, Satz-Labor,
   Auf Papier übersetzen, Probe-Kursarbeit
   ================================================================ */
const LESSONS = [3,4,5,6,11,12,13,14,16,17,18];
function rating(m){ return m == null ? ["noch offen", "#8a8f9c"] : m >= .8 ? ["sicher", "#3bb273"] : m >= .6 ? ["wackelig", "#e0b13a"] : ["Baustelle", "#e05252"]; }
function skillBar(k){
  const m = mastery(k), [lab, col] = rating(m);
  return `<div class="skillbar"><span>${SKILLS[k].short}</span><span class="track"><i style="width:${m == null ? 0 : Math.round(m * 100)}%;background:${col}"></i></span><span class="lab" style="color:${col}">${m == null ? lab : Math.round(m * 100) + " %"}</span></div>`;
}
function trainDone(){ S.trainDays = S.trainDays || []; if(!S.trainDays.includes(today())) S.trainDays.push(today()); save(); }

function trainingMenu(){
  const s = screen("train", {help:"methode"});
  topbar(s, "Übungsplatz", mapScreen);
  const weak = weakSkills(3);
  const top = el("div", "card");
  top.innerHTML = `<div class="row tiro-line">${portrait("tiro", "sm")}<p>${weak.length ? `Ich habe mir deine Antworten angesehen. Am meisten bringt dir gerade: <b>${weak.map(k => SKILLS[k].short).join(", ")}</b>.` : "Spiel ein paar Runden, dann sehe ich, wo du noch üben solltest."}${S.revenge.length ? ` Außerdem warten <b>${S.revenge.length} Rache-Aufgaben</b>: Fragen, die du schon einmal falsch hattest.` : ""}</p></div>`;
  const r = el("div", "row center");
  r.append(btn(`${icon("stern")} Schwächen-Mix (10 Fragen)`, "gold big", () => {
    const sk = weak.length ? weak : ["tempus","pron","pc","kw"];
    quizScreen({title:"Schwächen-Mix", n:10, gen:mixGen(sk, LESSONS, .15), back:trainingMenu, profi:S.mode === "profi", glory:3, help:skillTopic(sk[0]), onDone:res => { trainDone(); trainResult(res, "Schwächen-Mix"); }});
  }));
  if(S.revenge.length) r.append(btn(`${icon("schwert")} Rache-Runde (${Math.min(10, S.revenge.length)})`, "red", () => {
    const n = Math.min(10, S.revenge.length);
    quizScreen({title:"Rache-Runde", n, gen:() => revengeQ() || genQ("kw"), back:trainingMenu, glory:4, onDone:res => { trainDone(); trainResult(res, "Rache-Runde", "Jede Rache-Aufgabe verschwindet, wenn du sie zweimal richtig hattest."); }});
  }));
  top.append(r); s.append(top);

  s.append(el("h3", "sect", "Gezielt üben"));
  const grid = el("div", "tiles"); s.append(grid);
  DRILL_SKILLS.forEach(k => {
    const t = el("button", "tile", `${icon(SKILLS[k].icon)}<b>${SKILLS[k].short}</b>${skillBar(k)}`);
    t.onclick = () => { sfx("click"); quizScreen({title:SKILLS[k].name, n:8, gen:mixGen([k], null, 0), back:trainingMenu, profi:S.mode === "profi", glory:3, help:skillTopic(k), onDone:res => { trainDone(); trainResult(res, SKILLS[k].short); }}); };
    grid.append(t);
  });
  s.append(el("h3", "sect", "Übersetzen und Vokabeln"));
  const g2 = el("div", "tiles big"); s.append(g2);
  const tile = (ic, t, sub, fn) => { const b = el("button", "tile", `${icon(ic)}<b>${t}</b><small>${sub}</small>`); b.onclick = () => { sfx("click"); fn(); }; g2.append(b); };
  tile("labor", "Satz-Labor", `Sätze Schritt für Schritt knacken (${BANK.length} Extra-Sätze)`, labMenu);
  tile("papier", "Auf Papier übersetzen", "Wie in der Kursarbeit: erst schreiben, dann Selbstcheck", paperMenu);
  tile("vok", "Vokabeltrainer", `Karteikasten, ${vocabDue().length} Wörter fällig`, vocabMenu);
  tile("kw", "Kleine-Wörter-Sprint", `60 Sekunden, Rekord: ${S.kwBest || 0}`, kwSprint);
  tile("probe", "Probe-Kursarbeit", S.exam ? `zuletzt ${S.exam.pts} / ${S.exam.max} Punkte` : "Übersetzung + Aufgaben, ca. 60 Min.", examStart);
  tile("caesar", "Caesar-Quiz", "Hintergrundwissen (Checkliste Nr. 7)", () => quizScreen({title:"Caesar-Quiz", list:shuffle(CAESAR_Q).slice(0, 8).map(q => Object.assign({sk:"caesar", ex:`Richtig: <b>${q.o[q.a]}</b>`}, q)), back:trainingMenu, help:"caesar", onDone:res => { trainDone(); trainResult(res, "Caesar-Quiz"); }}));
}
function trainResult(res, name, extra = ""){
  const s = screen("result");
  resultCard(s, {title:`${name}: ${res.ok} / ${res.n}`, stars:res.ok >= res.n * .9 ? 3 : res.ok >= res.n * .6 ? 2 : 1, text:`<p>${res.ok >= res.n * .9 ? "Stark! Das sitzt." : res.ok >= res.n * .6 ? "Gut! Noch eine Runde, dann sitzt es." : "Dranbleiben: Falsche Aufgaben kommen als Rache-Aufgaben wieder."}</p>${extra ? `<p class="small">${extra}</p>` : ""}`,
    buttons:[["Übungsplatz", "gold", trainingMenu], ["Karte", "ghost", () => mapScreen()]]});
}

/* ---------- Vokabeltrainer ---------- */
function vocabMenu(){
  const s = screen("train", {help:"methode"});
  topbar(s, "Vokabeltrainer", trainingMenu);
  const due = vocabDue(), c = el("div", "card");
  c.innerHTML = `<p>Der Karteikasten merkt sich jedes Wort: Richtig → es wandert ein Fach weiter und kommt erst nach ein paar Tagen wieder. Falsch → zurück ins erste Fach.</p>`;
  const r = el("div", "row center");
  r.append(btn(`Fällige Wörter (${due.length})`, due.length ? "gold big" : "ghost big", () => vocabRun(due.length ? shuffle(due).slice(0, 15) : null, "Fällige Wörter")));
  r.append(btn("Alle Lektionen gemischt (12)", "ghost", () => vocabRun(null, "Gemischt")));
  c.append(r); s.append(c);
  const grid = el("div", "tiles"); s.append(grid);
  LESSONS.forEach(l => {
    const pool = vocabPool([l]), known = vocabKnown([l]);
    const t = el("div", "tile lesson-t", `<b>Lektion ${l}</b><span class="track"><i style="width:${Math.round(known / pool.length * 100)}%"></i></span><small>${known} von ${pool.length} sicher</small>`);
    const rr = el("div", "row"); rr.append(btn("Üben", "sm gold", () => vocabRun(null, `Lektion ${l}`, [l])), btn("Liste", "sm ghost", () => vocabList(l)));
    t.append(rr); grid.append(t);
  });
}
function vocabRun(words, name, lessons){
  const list = words ? words.map(w => vocabQ(w, Math.random() < .25 ? "de" : "la")) : null;
  quizScreen({title:`Vokabeln: ${name}`, n:12, list, gen:() => genQ("vok", {lessons:lessons || LESSONS}), back:vocabMenu, profi:false, help:"methode", onDone:res => { trainDone(); trainResult(res, `Vokabeln ${name}`); }});
}
function vocabList(l){
  const s = screen("train");
  topbar(s, `Vokabeln Lektion ${l}`, vocabMenu);
  const c = el("div", "card vlist"); s.append(c);
  c.innerHTML = `<table class="tbl vtab">${vocabPool([l]).map(w => { const b = vb(w.id).b; return `<tr><td class="la">${w.la}${w.info ? `<small>${w.info}</small>` : ""}</td><td>${w.de}</td><td class="box">${"●".repeat(b)}${"○".repeat(5 - b)}</td></tr>`; }).join("")}</table><p class="small">Punkte = Fach im Karteikasten (5 = sicher).</p>`;
}

/* ---------- Kleine-Wörter-Sprint ---------- */
function kwSprint(){
  const s = screen("quiz", {help:"kw"});
  topbar(s, "Kleine-Wörter-Sprint", trainingMenu);
  const hud = el("div", "sprint", `<span class="t">60</span><span class="p">0 Punkte</span>`); s.append(hud);
  const box = el("div", "qbox"); s.append(box);
  let pts = 0, left = 60, over = false;
  const tick = setInterval(() => { if(!document.body.contains(hud)){ clearInterval(tick); return; } left--; hud.querySelector(".t").textContent = left; if(left <= 10) hud.classList.add("hurry"); if(left <= 0){ clearInterval(tick); end(); } }, 1000);
  const end = () => { over = true; const best = S.kwBest || 0; if(pts > best) S.kwBest = pts; trainDone(); addGloria(pts * 2);
    const s2 = screen("result"); resultCard(s2, {title:`${pts} Punkte!`, stars:pts >= 15 ? 3 : pts >= 9 ? 2 : 1, glory:pts * 2, text:`<p>${pts > best ? "🏆 Neuer Rekord!" : `Rekord: ${best}`}</p>`, buttons:[["Nochmal", "gold", kwSprint], ["Übungsplatz", "ghost", trainingMenu]]}); };
  const next = () => { if(over) return; const q = genQ("kw");
    box.innerHTML = ""; const c = el("div", "qcard"); c.append(el("div", "qq", q.q)); const o = el("div", "opts" + (q.laOpts ? " la" : "")); c.append(o); box.append(c);
    q.o.forEach((x, k) => o.append(btn(x, "opt", () => { const ok = k === q.a; rec("kw", ok); sfx(ok ? "ok" : "bad"); if(ok){ pts++; } else { logError("kw", q.q.replace(/<[^>]+>/g, "") + " → " + q.o[q.a]); left = Math.max(1, left - 3); }
      hud.querySelector(".p").textContent = pts + " Punkte"; o.children[k].classList.add(ok ? "right" : "wrong"); if(!ok) o.children[q.a].classList.add("right"); later(next, ok ? 250 : 900); }))); };
  next();
}

/* ---------- Satz-Labor ---------- */
const LAB_TOPICS = [["mix","Gemischt"],["pc","Partizip (PC)"],["rsa","Satzanschluss"],["rel","Relativsätze"],["pron","Pronomen"],["tempus","Tempora"],["kw","Kleine Wörter"]];
function labPool(top){
  const st = STATIONS.filter(x => (S.st[x.id] || {}).done).flatMap(x => x.text.map(t => Object.assign({top:"stat"}, t)));
  const all = BANK.concat(st);
  if(top === "mix") return all;
  const has = (t, tag) => parseSent(t.t).some(k => k.has(tag));
  return all.filter(t => t.top === top || (top === "pc" && has(t, "PC")) || (top === "rsa" && has(t, "RS")) || (top === "rel" && has(t, "R")) || (top === "pron" && has(t, "D")));
}
function labMenu(){
  const s = screen("train", {help:"methode"});
  topbar(s, "Satz-Labor", trainingMenu);
  s.append(el("div", "card", `<div class="row tiro-line">${portrait("tiro", "sm")}<p>Im Labor knackst du Sätze mit der 5-Schritte-Methode, so oft du willst. Wähle ein Thema. Sätze aus Stationen, die du geschafft hast, kommen auch dazu.</p></div>`));
  const grid = el("div", "tiles"); s.append(grid);
  LAB_TOPICS.forEach(([k, n]) => {
    const pool = labPool(k);
    const b = el("button", "tile", `${icon(k === "mix" ? "labor" : SKILLS[k] ? SKILLS[k].icon : "methode")}<b>${n}</b><small>${pool.length} Sätze</small>`);
    b.onclick = () => { sfx("click"); const pick5 = shuffle(pool).slice(0, 5); werkstattRun(pick5, {title:`Satz-Labor: ${n}`, back:labMenu, profi:S.mode === "profi", noText:false, onDone:err => { S.labDone = (S.labDone || 0) + pick5.length; trainDone(); const s2 = screen("result"); resultCard(s2, {title:"Labor-Runde fertig!", stars:err <= 2 ? 3 : err <= 6 ? 2 : 1, text:`<p>5 Sätze geknackt, ${err} Fehler unterwegs.</p>`, buttons:[["Noch 5 Sätze", "gold", labMenu], ["Übungsplatz", "ghost", trainingMenu]]}); }}); };
    grid.append(b);
  });
}

/* ---------- Auf Papier übersetzen ---------- */
function paperTexts(){
  return STATIONS.map(st => ({id:st.id, title:st.title, sents:st.text, open:stationUnlocked(st)}));
}
function paperMenu(){
  const s = screen("train", {help:"methode"});
  topbar(s, "Auf Papier übersetzen", trainingMenu);
  s.append(el("div", "card", `<div class="row tiro-line">${portrait("tiro", "sm")}<p>In der Kursarbeit gibt es keine Auswahl-Antworten. Deshalb: <b>Heft und Stift raus!</b> Übersetze den ganzen Text auf Papier. Danach vergleichst du Satz für Satz mit der Musterlösung und hakst ehrlich ab, was stimmt.</p></div>`));
  const list = el("div", "steps"); s.append(list);
  paperTexts().forEach((t, i) => {
    const h = (S.paperHist || []).filter(x => x.id === t.id).pop();
    const b = el("button", "step" + (t.open ? "" : " locked"), `<span class="num">${i + 1}</span>${icon("papier")}<span class="st-t"><b>${t.title}</b><small>${t.sents.length} Sätze${h ? ` · zuletzt ${h.pts} / ${h.max}` : ""}</small></span>${t.open ? `<span class="go">Los ▸</span>` : icon("schloss", "lock")}`);
    if(t.open) b.onclick = () => { sfx("click"); paperRun(t); };
    list.append(b);
  });
  s.append(el("p", "small center", "Texte der späteren Stationen werden frei, sobald du dort angekommen bist."));
}
function paperRun(t){
  const t0 = Date.now();
  const s = screen("paper", {help:"methode"});
  topbar(s, `Auf Papier: ${t.title}`, paperMenu);
  const c = el("div", "card paper");
  c.innerHTML = `<h3>Übersetze auf Papier</h3><div class="ptext la">${t.sents.map((x, i) => `<p><sup>${i + 1}</sup> ${plainSent(x.t)}</p>`).join("")}</div>`;
  const gl = {}; t.sents.forEach(x => Object.assign(gl, x.gl || {}));
  if(Object.keys(gl).length) c.append(el("div", "gloss-box", `<b>Hilfen:</b> ${Object.keys(gl).map(k => `<span class="la">${k}</span>: ${gl[k]}`).join(" · ")}`));
  c.append(el("p", "small", "Tipp: Wende bei jedem Satz die 5 Schritte an (kleine Wörter, Prädikat, Subjekt, Ergänzungen, Übersetzung). Die Vokabelhilfe im Spiel ist hier aus, wie in der Kursarbeit."));
  s.append(c);
  const r = el("div", "row center"); r.append(btn("Ich bin fertig: vergleichen ▸", "gold", () => check())); s.append(r);
  const check = () => {
    const mins = Math.max(1, Math.round((Date.now() - t0) / 60000));
    const s2 = screen("paper", {help:"methode"});
    topbar(s2, `Selbstcheck: ${t.title}`, paperMenu);
    const c2 = el("div", "card"); s2.append(c2);
    c2.append(el("p", "", "Vergleiche ehrlich. Hake pro Satz ab, was bei dir stimmt."));
    const crit = ["Prädikat und Tempus richtig", "Subjekt richtig", "Sinn des Satzes getroffen"];
    t.sents.forEach((x, i) => {
      const b = el("div", "chk", `<p class="la"><sup>${i + 1}</sup> ${plainSent(x.t)}</p><p class="model">${x.de}</p>`);
      crit.forEach(cr => { const l = el("label", "cb", `<input type="checkbox"> ${cr}`); b.append(l); });
      c2.append(b);
    });
    const r2 = el("div", "row center");
    r2.append(btn("Auswerten ▸", "gold", () => {
      const pts = c2.querySelectorAll("input:checked").length, max = t.sents.length * crit.length;
      S.paperHist = S.paperHist || []; S.paperHist.push({id:t.id, title:t.title, pts, max, mins, date:today()}); rec("satz", pts >= max * .7); trainDone(); addGloria(Math.round(pts * 1.5));
      const s3 = screen("result");
      resultCard(s3, {title:`${pts} / ${max} Punkte`, stars:pts >= max * .85 ? 3 : pts >= max * .6 ? 2 : 1, glory:Math.round(pts * 1.5), text:`<p>${mins} Minuten.</p><p>${pts >= max * .85 ? "Sehr stark übersetzt!" : pts >= max * .6 ? "Ordentlich! Schau dir die Sätze mit Lücken im Satz-Labor an." : "Nicht schlimm: Genau dafür übt man. Knack die schwierigen Sätze noch einmal in der Werkstatt."}</p>`, buttons:[["Weiter", "gold", paperMenu]]});
    }));
    s2.append(r2);
  };
}

/* ---------- Probe-Kursarbeit ---------- */
function examStart(){
  const s = screen("exam", {help:"methode"});
  topbar(s, EXAM.title, trainingMenu);
  const max = EXAM.text.reduce((a, x) => a + x.chk.length, 0) + EXAM.tasks.reduce((a, x) => a + x.p, 0);
  s.append(el("div", "card", `<h2>${icon("probe")} ${EXAM.title}</h2><p>So läuft es ab, ganz wie in der echten Kursarbeit:</p><ol><li><b>Teil A, Übersetzung</b> (auf Papier, ca. 40 Min.): ein neuer Text über Caesar in Ägypten. Danach Selbstcheck mit Musterlösung.</li><li><b>Teil B, Aufgaben</b> (ca. 15 Min.): Formen, PC, Satzanschluss, Pronomen, kleine Wörter, Hintergrund.</li></ol><p>Insgesamt <b>${max} Punkte</b>. Keine Tipps, kein Lateinhelfer. Leg dir Heft und Stift bereit.</p>${S.examHist && S.examHist.length ? `<p class="small">Bisher: ${S.examHist.map(h => `${fmtDay(h.date)}: ${h.pts}/${h.max}`).join(" · ")}</p>` : ""}`));
  const r = el("div", "row center"); r.append(btn("Teil A starten ▸", "gold big", () => examA(max))); s.append(r);
}
function examA(max){
  const t0 = Date.now();
  const s = screen("exam");
  topbar(s, "Teil A: Übersetzung", examStart, `<span class="clock">0 min</span>`);
  const clk = s.querySelector(".clock"); const iv = setInterval(() => { if(!document.body.contains(clk)) return clearInterval(iv); clk.textContent = Math.round((Date.now() - t0) / 60000) + " min"; }, 15000);
  s.append(el("div", "card paper", `<p class="small"><i>${EXAM.intro}</i></p><div class="ptext la">${EXAM.text.map((x, i) => `<p><sup>${i + 1}</sup> ${x.la}</p>`).join("")}</div><div class="gloss-box"><b>Hilfen:</b> ${Object.keys(EXAM.gl).map(k => `<span class="la">${k}</span>: ${EXAM.gl[k]}`).join(" · ")}</div>`));
  const r = el("div", "row center"); r.append(btn("Fertig übersetzt: Selbstcheck ▸", "gold", () => {
    const mins = Math.round((Date.now() - t0) / 60000);
    const s2 = screen("exam"); topbar(s2, "Teil A: Selbstcheck", examStart);
    const c = el("div", "card"); s2.append(c);
    c.append(el("p", "", "Vergleiche deine Übersetzung mit der Musterlösung. Ein Haken pro Punkt, der bei dir stimmt. Sei ehrlich zu dir selbst, nur dann hilft es."));
    EXAM.text.forEach((x, i) => { const b = el("div", "chk", `<p class="la"><sup>${i + 1}</sup> ${x.la}</p><p class="model">${x.de}</p>`); x.chk.forEach(cr => b.append(el("label", "cb", `<input type="checkbox"> ${cr}`))); c.append(b); });
    const r2 = el("div", "row center"); r2.append(btn("Weiter zu Teil B ▸", "gold", () => { const a = c.querySelectorAll("input:checked").length; examB(max, a, mins); })); s2.append(r2);
  })); s.append(r);
}
function examB(max, ptsA, mins){
  let i = 0, ptsB = 0; const wrong = [];
  const tasks = EXAM.tasks;
  const step = () => {
    if(i >= tasks.length) return examEnd(max, ptsA, ptsB, mins, wrong);
    const s = screen("exam"); topbar(s, `Teil B: Aufgabe ${i + 1} / ${tasks.length}`, examStart);
    const t = tasks[i], o = shuffle(t.o), a = o.indexOf(t.o[t.a]);
    const c = el("div", "qcard"); c.append(el("div", "qq", t.q)); const op = el("div", "opts"); c.append(op); s.append(c);
    o.forEach((x, k) => op.append(btn(x, "opt", () => { op.querySelectorAll("button").forEach(b => b.disabled = true); op.children[k].classList.add("chosen"); if(k === a) ptsB += t.p; else wrong.push(`${t.q.replace(/<[^>]+>/g, "")} → ${t.o[t.a]}`); later(() => { i++; step(); }, 350); })));
  };
  step();
}
function examEnd(max, ptsA, ptsB, mins, wrong){
  const pts = ptsA + ptsB;
  S.exam = {date:today(), pts, max, a:ptsA, b:ptsB, mins}; S.examHist = (S.examHist || []).concat([S.exam]); wrong.forEach(w => logError("satz", w)); trainDone(); addGloria(pts * 2); save();
  const pct = pts / max, note = pct >= .87 ? "sehr gut" : pct >= .73 ? "gut" : pct >= .59 ? "befriedigend" : pct >= .45 ? "ausreichend" : "noch nicht ausreichend";
  const s = screen("result");
  resultCard(s, {title:`${pts} / ${max} Punkte`, stars:pct >= .85 ? 3 : pct >= .6 ? 2 : 1, glory:pts * 2,
    text:`<p>Teil A (Übersetzung): <b>${ptsA}</b> · Teil B (Aufgaben): <b>${ptsB}</b>${mins ? ` · ${mins} Min. übersetzt` : ""}</p><p>Grobe Einschätzung: <b>${note}</b> (nur ein Anhaltspunkt, deine Lehrkraft bewertet anders).</p>${wrong.length ? `<h3>Das solltest du dir nochmal ansehen</h3><ul class="errlist">${wrong.map(w => `<li>${w}</li>`).join("")}</ul>` : "<p>Teil B fehlerfrei! 🎉</p>"}`,
    buttons:[["Zum Übungsplatz", "gold", trainingMenu], ["Karte", "ghost", () => mapScreen()]]});
}

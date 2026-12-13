/* ================================================================
   Spielablauf: Fragen, Dialoge, Duelle, Stationen, Camp, Endkampf
   ================================================================ */

/* ---------- Eine Frage stellen (mit gestufter Hilfe) ---------- */
function askQuestion(box, q, opt = {}){
  const profi = opt.profi, typed = profi && q.type2 === "type";
  askQuestion.cur = q;
  let hintLvl = 0, answered = false;
  box.innerHTML = "";
  const card = el("div", "qcard");
  card.append(el("div", "qq", q.q));
  const opts = el("div", "opts" + (q.laOpts ? " la" : "")); card.append(opts);
  const fbBox = el("div", ""); card.append(fbBox);
  const tools = el("div", "row qtools"); card.append(tools);
  box.append(card);

  function done(ok, given){
    if(answered) return; answered = true;
    rec(q.sk, ok && hintLvl < 2);
    if(q.wid != null) vocabResult(q.wid, ok);
    revengeHit(q, ok);
    if(!ok){ logError(q.sk, `${q.q.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()} → ${q.o[q.a]}`); if(!q._rev) addRevenge(q); }
    save();
    sfx(ok ? "ok" : "bad");
    tools.innerHTML = "";
    const fb = el("div", "fb " + (ok ? "good" : "bad"), ok ? `✓ ${pick(["Richtig!","Sehr gut!","Optime!","Bene!","Genau!"])}${q.ex && hintLvl ? " " + q.ex : ""}` : `✗ Richtig ist: <b>${q.o[q.a]}</b>${given ? ` (du: ${esc(given)})` : ""}<br>${q.ex || ""}`);
    fbBox.append(fb);
    let went = false;
    const go = () => { if(went) return; went = true; opt.onResult && opt.onResult(ok, hintLvl); };
    if(ok && !opt.waitOnRight){ later(go, 750); }
    else { const r = el("div", "row center"); r.append(btn("Weiter ▸", "gold", go)); fbBox.append(r); fb.scrollIntoView({block:"nearest", behavior:"smooth"}); }
  }
  if(typed){
    const inp = el("input", "typein la"); inp.setAttribute("autocapitalize", "off"); inp.setAttribute("autocomplete", "off"); inp.setAttribute("spellcheck", "false"); inp.placeholder = "Form eintippen (Längen ā ē … darfst du weglassen)";
    opts.append(inp);
    const r = el("div", "row"); r.append(btn("Prüfen", "gold", () => { if(!inp.value.trim()) return; const ok = (q.ans || [q.o[q.a]]).map(plain).includes(plain(inp.value)); inp.disabled = true; inp.classList.add(ok ? "right" : "wrong"); done(ok, ok ? null : inp.value); }),
      btn("Auswahl zeigen", "ghost", () => { hintLvl = Math.max(hintLvl, 1); inp.remove(); r.remove(); showOpts(); }));
    opts.append(r);
    inp.addEventListener("keydown", e => { if(e.key === "Enter") r.firstChild.click(); });
    later(() => inp.focus(), 150);
  } else showOpts();
  function showOpts(){
    q.o.forEach((o, k) => {
      const b = btn(o, "opt", () => {
        if(answered) return;
        opts.querySelectorAll("button").forEach(x => x.disabled = true);
        b.classList.add(k === q.a ? "right" : "wrong");
        if(k !== q.a) opts.children[q.a] && opts.children[q.a].classList.add("right");
        done(k === q.a, null);
      });
      opts.append(b);
    });
  }
  // gestufte Hilfe: 1. Tipp, 2. zwei falsche Antworten weg
  if(!opt.noHelp){
    const hb = btn("💡 Tipp", "ghost sm", () => {
      if(answered) return;
      hintLvl++;
      if(hintLvl === 1){ fbBox.innerHTML = `<div class="hint">💡 ${q.hint || tenseOrGeneralHint(q)}</div>`; hb.innerHTML = "💡 Noch ein Tipp (50:50)"; }
      else { const wrong = [...opts.querySelectorAll("button.opt")].filter((x, k) => k !== q.a && !x.disabled); shuffle(wrong).slice(0, Math.max(0, wrong.length - 1)).forEach(x => { x.disabled = true; x.classList.add("gone"); }); hb.remove(); }
    });
    tools.append(hb);
    if(q.sk && q.sk !== "vok") tools.append(btn(icon("helfer") + " Lateinhelfer", "ghost sm", () => openHelper(skillTopic(q.sk))));
  }
}
function tenseOrGeneralHint(q){
  return {vok:"Denk an die Lektion, in der das Wort vorkam. Schau dir die Endung an: Verb, Nomen oder kleines Wort?", kw:"Kleine Wörter muss man einfach können: Lern sie im Lateinhelfer unter „Kleine Wörter“.", tempus:"Suche das Tempuszeichen: -ba- Imperfekt, -bi-/-e- Futur, Perfektstamm + -it/-ērunt Perfekt, -era- Plusquamperfekt.", dekl:"Welche Deklination? Der Genitiv im Vokabelverzeichnis verrät sie.", caesar:"Schau in die Caesar-Zeitleiste im Lateinhelfer."}[q.sk] || "Lies die Frage noch einmal genau. Der Lateinhelfer hilft dir.";
}
function skillTopic(sk){ return {kw:"kw", tempus:"tempora", dekl:"haus", kng:"haus", pron:"pron", rel:"pron", rsa:"rsa", pc:"pc", caesar:"caesar", satz:"methode"}[sk] || "methode"; }

/* Fragen-Mischer: Schwächen, Rache-Gegner, Vokabeln */
function mixGen(skills, lessons, vocShare = .25){
  return () => {
    const r = Math.random();
    if(r < .15){ const rq = revengeQ(skills); if(rq) return rq; }
    if(lessons && lessons.length && r < .15 + vocShare) return genQ("vok", {lessons});
    // schwächere Bereiche öfter
    const w = skills.map(k => { const m = mastery(k); return m == null ? 1 : 1.6 - m; });
    let x = Math.random() * w.reduce((a, b) => a + b, 0), k = 0;
    while(k < skills.length - 1 && (x -= w[k]) > 0) k++;
    return genQ(skills[k]);
  };
}

/* ---------- Fortschrittsleiste oben ---------- */
function topbar(s, title, back, extra = ""){
  const t = el("div", "topbar", `<button class="tb-back" aria-label="Zurück">◀</button><div class="tb-t">${title}</div><div class="tb-x">${extra}</div>`);
  t.querySelector(".tb-back").onclick = () => { sfx("click"); back(); };
  s.append(t); return t;
}

/* ---------- Fragen-Serie (Training, Vokabel-Runde, Mini-Check) ---------- */
function quizScreen({title, n, gen, list, back, onDone, help, sub, profi, glory = 2}){
  const s = screen("quiz", {help});
  topbar(s, title, back);
  const prog = el("div", "prog"); s.append(prog);
  if(sub) s.append(el("p", "sub center", sub));
  const box = el("div", "qbox"); s.append(box);
  let i = 0, ok = 0; const total = list ? list.length : n;
  const step = () => {
    if(i >= total){ addGloria(ok * glory); return onDone({ok, n:total}); }
    prog.innerHTML = `<i style="width:${Math.round(i / total * 100)}%"></i><span>${i + 1} / ${total}</span>`;
    const q = list ? Object.assign({}, list[i]) : gen(i);
    if(list && q.o && q.type !== "mc"){ const o = shuffle(q.o); q.a = o.indexOf(q.o[q.a]); q.o = o; q.sk = q.sk || "caesar"; }
    askQuestion(box, q, {profi, onResult:r => { if(r) ok++; i++; step(); }});
  };
  step();
}
function resultCard(s, {title, text, stars, buttons, glory}){
  const c = el("div", "card result pop");
  c.append(el("h2", "", title));
  if(stars != null) c.append(el("div", "stars", [0,1,2].map(k => `<span class="${k < stars ? "on" : ""}">★</span>`).join("")));
  if(text) c.append(el("div", "", text));
  if(glory) c.append(el("p", "glory", `+${glory} Gloria`));
  const r = el("div", "row center"); buttons.forEach(([l, cls, fn]) => r.append(btn(l, cls, fn))); c.append(r);
  s.append(c); sfx("win");
}

/* ---------- Dialog mit Figuren ---------- */
function dialog(lines, onDone, sceneId){
  const s = screen("talk", {keepAmb:true});
  if(sceneId) s.append(el("div", "scenebg", sceneSVG(sceneId)));
  const stage = el("div", "talkstage"); s.append(stage);
  let i = 0;
  const show = () => {
    if(i >= lines.length) return onDone();
    const [who, txt] = lines[i];
    const c = CAST[who] || CAST.tiro;
    stage.innerHTML = "";
    const left = who === "tiro" || who === "caesar" || who === "player";
    const row = el("div", "talkrow " + (left ? "l" : "r"));
    row.append(el("div", "talkfig", portrait(who, "lg")));
    const b = el("div", "talkbub", `<b style="color:${c.col}">${c.name}</b><p>${txt.replace(/\{name\}/g, esc(pname()))}</p><span class="tapcont">Weiter ▸</span>`);
    row.append(b); stage.append(row);
    row.onclick = () => { sfx("page"); i++; show(); };
  };
  show();
  const skip = btn("Überspringen ⏭", "ghost sm skip", () => onDone()); s.append(skip);
}

/* ---------- Duell ---------- */
let D = null;
function duel(cfg){
  const s = screen("duel", {help:cfg.help});
  if(S.amb !== false && cfg.amb) AMB.start(cfg.amb);
  D = {php:100, fhp:cfg.hp || 100, combo:0, err:0, n:0, ended:false};
  topbar(s, cfg.title, () => { D.ended = true; cfg.back(); }, cfg.profi ? `<span class="goldtag">Profi</span>` : "");
  const arena = el("div", "arena");
  arena.innerHTML = `<div class="scenebg">${sceneSVG(cfg.scene)}</div>
    <div class="duo"><div class="who me">${portrait("player")}<span class="fname">${esc(pname())}</span></div>
      <div class="mid">Wortgefecht<div class="combo"></div></div>
      <div class="who foe">${portrait(cfg.foe)}<span class="fname">${cfg.foeName || CAST[cfg.foe].name}</span></div></div>
    <div class="waage"><span class="zeiger"></span></div><div class="waage-lab"><span>deine Argumente</span><span>${cfg.foeName || CAST[cfg.foe].name}</span></div>
    <div class="ruf me"></div><div class="ruf foe"></div>`;
  s.append(arena);
  if(cfg.sub) s.append(el("p", "sub center", cfg.sub));
  const box = el("div", "qbox"); s.append(box);
  const waage = arena.querySelector(".waage"), comboEl = arena.querySelector(".combo");
  const draw = () => { const v = Math.max(4, Math.min(96, 50 + (1 - Math.max(0, D.fhp) / (cfg.hp || 100)) * 46 - (100 - D.php) * .46)); waage.style.setProperty("--v", v + "%"); comboEl.innerHTML = D.combo >= 2 ? `Serie ×${D.combo}` : ""; };
  const RUF_ME = ["Rēctē!","Ita est!","Certē!","Optimē!","Sīc est!","Bene dīxistī!"], RUF_FOE = ["Errās!","Minimē!","Falsum!","Nōn ita!","Ha!"];
  const pop = (txt, side) => { const r = arena.querySelector(".ruf." + side); r.textContent = txt; r.classList.add("on"); later(() => r.classList.remove("on"), 900); };
  draw();
  const next = () => {
    if(D.ended) return;
    D.n++;
    askQuestion(box, cfg.gen(), {profi:cfg.profi, onResult:(ok, hint) => {
      if(D.ended) return;
      if(ok){
        D.combo++; const dmg = Math.min(26, 12 + D.combo * 3 - (hint ? 4 : 0));
        D.fhp -= dmg; sfx(D.combo >= 3 ? "combo" : "hit");
        arena.querySelector(".who.foe").classList.add("hit"); later(() => arena.querySelector(".who.foe").classList.remove("hit"), 400);
        pop(pick(RUF_ME), "me"); addGloria(cfg.profi ? 4 : 2);
      } else {
        D.combo = 0; D.err++; const dmg = cfg.profi ? 20 : 15; D.php = Math.max(0, D.php - dmg); sfx("hurt");
        arena.querySelector(".who.me").classList.add("hit"); later(() => arena.querySelector(".who.me").classList.remove("hit"), 400);
        pop(pick(RUF_FOE), "foe");
      }
      draw();
      if(D.fhp <= 0){ D.ended = true; sfx("ko"); arena.querySelector(".who.foe").classList.add("ko"); later(() => cfg.onWin({err:D.err, hp:D.php, n:D.n}), 1100); return; }
      if(D.php <= 0){ D.ended = true; arena.querySelector(".who.me").classList.add("ko");
        later(() => modal(`<h2>Rückzug!</h2>${portrait("tiro", "md")}<p>Tiro nimmt dich zur Seite: Diesmal hatte der Gegner die besseren Argumente. Kein Problem: Wer verliert, lernt am meisten! Die Fehler kommen als <b>Rache-Aufgaben</b> zurück.</p>`,
          [["Nochmal antreten", "gold", () => duel(cfg)], ["Zurück", "ghost", cfg.back]], {sticky:true}), 900); return; }
      next();
    }});
  };
  next();
}

/* ---------- Stationen ---------- */
function stRec(id){ return S.st[id] || (S.st[id] = {steps:{}, ws:0, wsErr:0, done:false, stars:0}); }
function stationIndex(id){ return STATIONS.findIndex(x => x.id === id); }
function stationUnlocked(st){ const i = stationIndex(st.id); return i === 0 || (S.st[STATIONS[i - 1].id] || {}).done || (S.unlocked || []).includes(st.id); }
function bossUnlocked(){ return STATIONS.every(st => (S.st[st.id] || {}).done) || (S.unlocked || []).includes("iden"); }
function stationSteps(st){
  const steps = [];
  st.camp.forEach(c => { const m = CAMP.find(x => x.id === c); steps.push({k:"camp:" + c, ic:"zelt", t:`Camp: ${m.title}`, sub:m.short, camp:true}); });
  steps.push({k:"brief", ic:"caesar", t:"Briefing", sub:`${st.year}: ${st.title}`});
  steps.push({k:"vok", ic:"vok", t:"Vokabel-Runde", sub:`Lektion ${st.lessons.join(" + ")} · 10 Wörter`});
  steps.push({k:"train", ic:SKILLS[st.skills[0]].icon, t:"Training", sub:st.focus});
  steps.push({k:"werk", ic:"methode", t:"Übersetzungs-Werkstatt", sub:`${st.text.length} Sätze, Schritt für Schritt`});
  steps.push({k:"duell", ic:"schwert", t:`Wortgefecht mit ${CAST[st.foe].name}`, sub:"Alles aus dieser Station"});
  return steps;
}
function stepDone(st, k){ if(k.startsWith("camp:")) return !!S.camp[k.slice(5)]; return !!stRec(st.id).steps[k]; }
function nextStep(st){ return stationSteps(st).find(x => !stepDone(st, x.k)); }

function stationMenu(st){
  const r = stRec(st.id), profi = (r.mode || S.mode) === "profi";
  const s = screen("station", {help:skillTopic(st.skills[0])});
  topbar(s, `Station ${st.n}: ${st.place}`, mapScreen);
  const hero = el("div", "hero", `<div class="scenebg">${sceneSVG(st.id)}</div><div class="hero-in"><div class="yr">${st.year}</div><h2>${st.title}</h2><p>Schwerpunkt: <b>${st.focus}</b></p></div><div class="hero-foe">${portrait(st.foe, "md")}</div>`);
  s.append(hero);
  const mode = el("div", "modesel");
  mode.append(el("span", "", "Modus:"));
  [["lehrling","Lehrling","Antworten auswählen, viele Hilfen"],["profi","Profi","selbst schreiben und eintippen, doppelte Gloria, goldener Lorbeer"]].forEach(([m, n, d]) => {
    const rec = m === "profi" && st.n >= 3 && !profi;
    const b = btn(`<b>${n}${rec ? ` <span class="rectag">empfohlen</span>` : ""}</b><small>${d}</small>`, "mode " + ((r.mode || S.mode) === m ? "on" : ""), () => { r.mode = m; if(m === "profi") S.mode = "profi"; save(); stationMenu(st); }); mode.append(b);
  });
  s.append(mode);
  const list = el("div", "steps"); s.append(list);
  const ns = nextStep(st);
  stationSteps(st).forEach((x, i) => {
    const d = stepDone(st, x.k), isNext = ns && ns.k === x.k, locked = !d && !isNext;
    const b = el("button", "step" + (d ? " done" : "") + (isNext ? " next" : "") + (locked ? " locked" : ""), `<span class="num">${d ? icon("done") : i + 1}</span>${icon(x.ic)}<span class="st-t"><b>${x.t}</b><small>${x.sub}</small></span>${isNext ? `<span class="go">Los ▸</span>` : d ? `<span class="again">nochmal</span>` : icon("schloss", "lock")}`);
    if(!locked) b.onclick = () => { sfx("click"); runStep(st, x.k); };
    list.append(b);
  });
  if(st.n >= 3 && !profi && !r.done && !r.profiAsked){
    later(() => { r.profiAsked = true; save(); modal(`${portrait("tiro", "md")}<h2>Zeit für den Profi-Modus!</h2><p>Die Satz-Knacker-Methode hast du jetzt zweimal durchgezogen. In der Kursarbeit musst du die Übersetzung <b>selbst aufschreiben</b>, ohne Auswahl. Genau das trainiert der Profi-Modus: Du tippst Formen und Übersetzungen selbst ein und vergleichst mit der Musterlösung.</p><p class="small">Dafür gibt es doppelte Gloria und den goldenen Lorbeer. Zurückschalten kannst du jederzeit oben bei „Modus“.</p>`,
      [["Profi-Modus ▸", "gold", () => { r.mode = "profi"; S.mode = "profi"; save(); stationMenu(st); }], ["Noch Lehrling", "ghost", null]], {sticky:true}); }, 350);
  }
  if(r.done){
    s.append(el("div", "card donebox", `<p>✅ Station geschafft ${"★".repeat(r.stars)}${"☆".repeat(3 - r.stars)} ${r.gold ? `<span class="goldtag">goldener Lorbeer</span>` : ""}</p><p class="small">Code für diese Station: <b class="code">${st.code}</b></p>`));
  }
}
function runStep(st, k){
  const r = stRec(st.id), profi = (r.mode || S.mode) === "profi", back = () => stationMenu(st);
  const finish = (glory) => { r.steps[k] = true; save(); if(glory) addGloria(glory); stationMenu(st); };
  if(k.startsWith("camp:")) return campLesson(CAMP.find(x => x.id === k.slice(5)), () => stationMenu(st), st);
  if(k === "brief") return briefing(st, () => finish(10));
  if(k === "vok") return quizScreen({title:`Vokabel-Runde · Lektion ${st.lessons.join(" + ")}`, n:10, gen:() => genQ("vok", {lessons:st.lessons}), back, profi, help:"methode",
    onDone:res => { const s = screen("quiz"); resultCard(s, {title:"Vokabel-Runde geschafft!", stars:res.ok >= 9 ? 3 : res.ok >= 7 ? 2 : 1, text:`<p>${res.ok} von ${res.n} richtig. Falsche Wörter kommen bald im Vokabeltrainer wieder.</p>`, buttons:[["Weiter ▸", "gold", () => finish(0)]]}); }});
  if(k === "train") return quizScreen({title:`Training: ${st.focus}`, n:8, gen:mixGen(st.skills, null, 0), back, profi, help:skillTopic(st.skills[0]), glory:3,
    onDone:res => { const s = screen("quiz"); resultCard(s, {title:"Training beendet!", stars:res.ok >= 7 ? 3 : res.ok >= 5 ? 2 : 1, text:`<p>${res.ok} von ${res.n} richtig.${res.ok < 6 ? " Schau dir das Thema noch einmal im Lateinhelfer an, bevor du in die Werkstatt gehst." : ""}</p>`, buttons:[["Weiter ▸", "gold", () => finish(0)]]}); }});
  if(k === "werk"){ if(r.wsDone || !r.ws){ r.ws = 0; r.wsErr = 0; r.wsDone = false; } }
  if(k === "werk") return werkstattRun(st.text, {title:`Werkstatt: ${st.title}`, back, profi, start:r.ws, save:(i, e) => { r.ws = i; r.wsErr = (r.wsErr || 0) + e; save(); },
    onDone:() => { r.wsDone = true; r.wsBest = r.wsErr; r.ws = 0; finish(0); }});
  if(k === "duell") return duel({title:`Wortgefecht: ${CAST[st.foe].name}`, foe:st.foe, scene:st.id, amb:st.id, profi, help:skillTopic(st.skills[0]), back, sub:`Jede richtige Antwort ist ein Argument für dich. Bring die Waage ganz auf deine Seite!`,
    gen:mixGen(st.skills.concat(["kw"]).filter((x, i, a) => a.indexOf(x) === i), st.lessons, .3),
    onWin:res => stationWon(st, res)});
}
function stationWon(st, res){
  const r = stRec(st.id), profi = (r.mode || S.mode) === "profi", first = !r.done;
  const stars = 1 + ((r.wsBest || 0) <= st.text.length ? 1 : 0) + (res.hp >= 60 ? 1 : 0);
  r.steps.duell = true; r.done = true; r.stars = Math.max(r.stars || 0, stars); r.date = today(); r.duelErr = res.err;
  if(profi) r.gold = true;
  const glory = (first ? 60 : 20) * (profi ? 2 : 1); addGloria(glory); save();
  const s = screen("result");
  s.append(el("div", "scenebg dim", sceneSVG(st.id)));
  const nx = STATIONS[stationIndex(st.id) + 1];
  resultCard(s, {title:`${CAST[st.foe].name} gibt sich geschlagen!`, stars, glory,
    text:`<p>Station ${st.n} geschafft: <b>${st.title}</b>.</p>${first ? `<div class="eaglewin"><svg viewBox="0 0 48 48">${ICONS.adler}</svg><span><b>Legionsadler erobert!</b> (${eagles()} / 6)${gearOf(eagles()) !== gearOf(eagles() - 1) ? `<br>Neue Ausrüstung: <b>${gearOf().name}</b>` : ""}</span>${gearOf(eagles()) !== gearOf(eagles() - 1) ? portrait("player", "sm") : ""}</div>` : ""}${profi ? `<p><span class="goldtag">goldener Lorbeer</span> im Profi-Modus!</p>` : ""}<p class="small">Dein Code: <b class="code">${st.code}</b> (damit kannst du die nächste Station auch auf einem anderen Gerät freischalten)</p>
      <p class="small">★ fürs Schaffen · ★ wenn die Werkstatt mit höchstens ${st.text.length} Fehlern lief · ★ wenn du das Wortgefecht mit wenigen Fehlern gewonnen hast</p>`,
    buttons:[["Zur Karte ▸", "gold", () => mapScreen(nx ? nx.id : "iden")]]});
}

/* ---------- Briefing ---------- */
function briefing(st, onDone){
  const s = screen("brief", {help:"caesar"});
  topbar(s, `Briefing: ${st.year}`, () => stationMenu(st));
  s.append(el("div", "hero small", `<div class="scenebg">${sceneSVG(st.id)}</div><div class="hero-in"><div class="yr">${st.place} · ${st.year}</div><h2>${st.title}</h2></div>`));
  const c = el("div", "card fact", `<h3>${icon("caesar")} Was damals geschah</h3>${st.fact}`); s.append(c);
  const r = el("div", "row center"); r.append(btn("Weiter zur Geschichte ▸", "gold", () => dialog(st.intro, () => {
    quizScreen({title:"Hast du aufgepasst?", list:st.quiz.map(q => Object.assign({sk:"caesar", ex:`Richtig: <b>${q.o[q.a]}</b>`}, q)), back:() => stationMenu(st), help:"caesar",
      onDone:() => onDone()});
  }, st.id))); s.append(r);
}

/* ---------- Werkstatt-Serie ---------- */
function werkstattRun(sents, cfg){
  let i = cfg.start || 0, err = 0;
  const step = () => {
    if(i >= sents.length) return showText();
    const s = screen("werk", {help:"methode"});
    topbar(s, cfg.title, cfg.back, cfg.profi ? `<span class="goldtag">Profi</span>` : "");
    s.append(el("div", "prog", `<i style="width:${Math.round(i / sents.length * 100)}%"></i><span>Satz ${i + 1} / ${sents.length}</span>`));
    const box = el("div", "wsbox"); s.append(box);
    workshop(box, sents[i], {mode:cfg.profi ? "profi" : "lehrling", onDone:res => {
      err += res.err; addGloria(res.err === 0 ? 6 : 2);
      const r = el("div", "row center wsnext");
      r.append(btn(i + 1 < sents.length ? "Nächster Satz ▸" : "Fertig ▸", "gold", () => { r.remove(); i++; cfg.save && cfg.save(i < sents.length ? i : 0, res.err); step(); }));
      box.append(r); r.scrollIntoView({block:"nearest", behavior:"smooth"});
    }});
  };
  const showText = () => {
    if(cfg.noText) return cfg.onDone(err);
    const s = screen("werk");
    topbar(s, cfg.title, cfg.back);
    const c = el("div", "card textdone");
    c.append(el("h2", "", "Dein übersetzter Text"));
    c.append(el("p", "small", "So sieht der ganze Text aus, den du gerade Satz für Satz geknackt hast. Lies ihn einmal laut auf Latein und dann auf Deutsch."));
    sents.forEach(x => c.append(el("div", "pair", `<p class="la">${plainSent(x.t)}</p><p>${x.de}</p>`)));
    s.append(c);
    const r = el("div", "row center"); r.append(btn("Weiter ▸", "gold", () => cfg.onDone(err))); s.append(r);
    sfx("win");
  };
  step();
}

/* ---------- Übersetzungs-Camp ---------- */
function renderPage(p){
  if(p === "@KWTABLE") return `<h3>Die 25 kleinen Wörter der Checkliste</h3>${kwTable()}`;
  if(p === "@HAUS") return `<h3>Das Haus der Substantive</h3>${hausTable()}`;
  if(p === "@PRONTAB") return `<h3>is, ea, id</h3>${pronTable("is")}`;
  return p;
}
function kwTable(){
  const groups = {}; KW.forEach(k => (groups[k.g] = groups[k.g] || []).push(k));
  return `<div class="kwgrid">${Object.keys(groups).map(g => `<div class="kwg"><h4>${g}</h4>${groups[g].map(k => `<div><span class="la">${k.la}</span> <span>${k.de}</span></div>`).join("")}</div>`).join("")}</div>`;
}
function hausTable(){
  const cols = [["a-Dekl.","a","amīca, -ae f."],["o-Dekl. (m.)","om","dominus, -ī m."],["o-Dekl. (n.)","on","dōnum, -ī n."],["3. Dekl. (m./f.)","k","rēx, rēgis m."],["3. Dekl. (n.)","kn","tempus, -oris n."]];
  const row = (num, ci) => `<tr><th>${CASES[ci]}</th>${cols.map(c => `<td>-${END[c[1]][num][ci] || "(Nom.)"}</td>`).join("")}</tr>`;
  return `<div class="haus"><div class="roof">Haus der Substantive</div><table class="tbl haus-t"><tr><th></th>${cols.map(c => `<th>${c[0]}<small>${c[2]}</small></th>`).join("")}</tr>
    <tr class="fl"><td colspan="6">Singular</td></tr>${[0,1,2,3,4].map(ci => row("Sg", ci)).join("")}
    <tr class="fl"><td colspan="6">Plural</td></tr>${[0,1,2,3,4].map(ci => row("Pl", ci)).join("")}</table></div>
    <p class="tip">💡 3. Dekl. mit i-Stamm (z. B. urbs, nāvis, mare): Gen. Pl. auf <b>-ium</b>, Neutra auf -e/-al/-ar mit Abl. Sg. <b>-ī</b> und Nom./Akk. Pl. <b>-ia</b>.</p>`;
}
function pronTable(pr){
  const P = PRON[pr];
  return `<table class="tbl small"><tr><th></th><th>m.</th><th>f.</th><th>n.</th></tr>${["Sg","Pl"].map(nm => `<tr class="fl"><td colspan="4">${nm === "Sg" ? "Singular" : "Plural"}</td></tr>` + [0,1,2,3,4].map(ci => `<tr><th>${CASES[ci]}</th>${["m","f","n"].map(g => `<td class="la">${P[g][nm][ci]}</td>`).join("")}</tr>`).join("")).join("")}</table>`;
}
function campLesson(m, onDone, st){
  let p = 0;
  const pages = () => {
    const s = screen("camp", {help:m.id});
    topbar(s, `Camp: ${m.title}`, onDone);
    s.append(el("div", "pagedots", m.pages.map((x, k) => `<i class="${k === p ? "on" : k < p ? "done" : ""}"></i>`).join("") + `<i class="q"></i>`));
    const c = el("div", "card lesson", renderPage(m.pages[p]));
    c.prepend(el("div", "lesson-tiro", portrait("tiro", "sm")));
    s.append(c);
    const r = el("div", "row center");
    if(p > 0) r.append(btn("◀ Zurück", "ghost", () => { p--; pages(); }));
    r.append(btn(p < m.pages.length - 1 ? "Weiter ▸" : "Zum Mini-Check ▸", "gold", () => { if(p < m.pages.length - 1){ p++; sfx("page"); pages(); } else check(); }));
    s.append(r);
  };
  const check = () => {
    const done = res => {
      const finish = () => { S.camp[m.id] = {date:today(), ok:res.ok, n:res.n}; save(); addGloria(15);
        const s = screen("camp"); resultCard(s, {title:`Camp-Modul geschafft!`, stars:res.ok >= res.n - 1 ? 3 : res.ok >= res.n * .6 ? 2 : 1, glory:15, text:`<p><b>${m.title}</b>: ${res.ok} von ${res.n} richtig.</p><p class="small">Alles aus diesem Modul findest du jederzeit im <b>Lateinhelfer</b> (Knopf unten rechts).</p>`, buttons:[["Weiter ▸", "gold", onDone]]}); };
      if(m.sent && m.sent.length) werkstattRun(m.sent, {title:`Camp: Probe in der Werkstatt`, back:onDone, noText:true, onDone:finish});
      else finish();
    };
    if(m.quiz) quizScreen({title:`Mini-Check: ${m.title}`, list:m.quiz.map(q => Object.assign({sk:m.quizGen || skillOfCamp(m.id)}, q)), back:onDone, help:m.id, onDone:done});
    else quizScreen({title:`Mini-Check: ${m.title}`, n:m.quizN || 6, gen:() => genQ(m.quizGen), back:onDone, help:m.id, onDone:done});
  };
  pages();
}
function skillOfCamp(id){ return {methode:"satz", kw:"kw", tempora:"tempus", haus:"dekl", pron:"pron", pc:"pc", rsa:"rsa"}[id] || "satz"; }
function campScreen(){
  const s = screen("campmenu", {help:"methode"});
  topbar(s, "Übersetzungs-Camp", mapScreen);
  s.append(el("div", "hero small", `<div class="scenebg">${sceneSVG("camp")}</div><div class="hero-in"><h2>Übersetzungs-Camp</h2><p>Hier zeigt dir Tiro, wie man lateinische Sätze sicher knackt. Jedes Modul: kurz erklärt, ein Mini-Check, fertig.</p></div>`));
  const list = el("div", "steps"); s.append(list);
  CAMP.forEach((m, i) => {
    const d = S.camp[m.id];
    const b = el("button", "step" + (d ? " done" : ""), `<span class="num">${d ? icon("done") : i + 1}</span>${icon(m.icon)}<span class="st-t"><b>${m.title}</b><small>${m.short}</small></span><span class="${d ? "again" : "go"}">${d ? "nochmal" : "Los ▸"}</span>`);
    b.onclick = () => { sfx("click"); campLesson(m, campScreen); };
    list.append(b);
  });
}

/* ---------- Endkampf: Die Iden des März ---------- */
function bossMenu(){
  const s = screen("station", {help:"methode"});
  topbar(s, "Endkampf: Die Iden des März", mapScreen);
  s.append(el("div", "hero", `<div class="scenebg">${sceneSVG("iden")}</div><div class="hero-in"><div class="yr">${BOSS.year}</div><h2>${BOSS.title}</h2><p>${BOSS.place}</p></div><div class="hero-foe">${portrait("brutus", "md")}</div>`));
  s.append(el("div", "card fact", BOSS.fact));
  const list = el("div", "steps"); s.append(list);
  const ph = S.boss.phase || 0;
  BOSS.phases.forEach((p, i) => {
    const d = i < ph || S.boss.won, isNext = i === ph && !S.boss.won;
    const b = el("button", "step" + (d ? " done" : "") + (isNext ? " next" : "") + (!d && !isNext ? " locked" : ""), `<span class="num">${d ? icon("done") : i + 1}</span>${portrait(p.foe, "xs")}<span class="st-t"><b>Runde ${i + 1}: ${p.name}</b><small>${p.sub}</small></span>${isNext ? `<span class="go">Kampf ▸</span>` : d ? `<span class="again">nochmal</span>` : icon("schloss", "lock")}`);
    if(d || isNext) b.onclick = () => { sfx("click"); (i === 0 && ph === 0 && !S.boss.won) ? dialog(BOSS.intro, () => bossPhase(i), "iden") : bossPhase(i); };
    list.append(b);
  });
  if(S.boss.won){ const r = el("div", "row center"); r.append(btn("🏅 Urkunde ansehen", "gold", certificate)); s.append(r); }
}
function bossPhase(i){
  const p = BOSS.phases[i], profi = S.mode === "profi";
  const won = () => { if((S.boss.phase || 0) <= i) S.boss.phase = i + 1; save(); addGloria(40);
    if(i < 2){ const s = screen("result"); s.append(el("div", "scenebg dim", sceneSVG("iden"))); resultCard(s, {title:`${p.name} weicht zurück!`, stars:3, glory:40, text:`<p>Runde ${i + 1} von 3 gewonnen.</p>`, buttons:[[`Runde ${i + 2}: ${BOSS.phases[i + 1].name} ▸`, "gold", () => bossPhase(i + 1)], ["Pause", "ghost", bossMenu]]}); }
    else { S.boss.won = true; S.boss.date = today(); save(); addGloria(150); dialog(BOSS.outro, certificate, "iden"); } };
  if(p.kind === "forms") return duel({title:`Runde 1: ${p.name}`, foe:p.foe, scene:"iden", amb:"iden", hp:120, profi, back:bossMenu, sub:p.sub, gen:mixGen(["tempus","pron","dekl","kng","kw"], [3,4,5,6,11,12,13,14,16,17,18], .2), onWin:won});
  if(p.kind === "analysis") return duel({title:`Runde 2: ${p.name}`, foe:p.foe, scene:"iden", amb:"iden", hp:120, profi, back:bossMenu, sub:p.sub, gen:mixGen(["pc","rel","rsa","pron"], null, 0), onWin:won});
  // Runde 3: Brief übersetzen
  let k = 0, bhp = 100;
  const step = () => {
    if(k >= BOSS.letter.length) return won();
    const s = screen("werk duel3", {help:"methode", keepAmb:true});
    if(S.amb !== false) AMB.start("iden");
    topbar(s, `Runde 3: ${p.name}`, bossMenu);
    s.append(el("div", "bossbar", `${portrait("brutus", "xs")}<div><b>Brutus</b><div class="hp"><i style="width:${bhp}%"></i></div></div><span class="small">Übersetze die Warnung, Satz ${k + 1} von ${BOSS.letter.length}</span>`));
    const box = el("div", "wsbox"); s.append(box);
    workshop(box, BOSS.letter[k], {mode:profi ? "profi" : "lehrling", onDone:res => {
      bhp = Math.max(0, bhp - 25); s.querySelector(".bossbar .hp i").style.width = bhp + "%"; sfx(bhp ? "hit" : "ko"); addGloria(10);
      const r = el("div", "row center wsnext"); r.append(btn(k + 1 < BOSS.letter.length ? "Nächster Satz ▸" : "Brutus besiegen ▸", "gold", () => { k++; step(); })); box.append(r); r.scrollIntoView({block:"nearest", behavior:"smooth"});
    }});
  };
  step();
}
function certificate(){
  const s = screen("certscreen");
  if(sceneSVG("triumph")) s.append(el("div", "scenebg", sceneSVG("triumph")));
  const stars = STATIONS.reduce((a, st) => a + ((S.st[st.id] || {}).stars || 0), 0), golds = STATIONS.filter(st => (S.st[st.id] || {}).gold).length;
  s.append(el("div", "card cert pop", `${emblemSVG()}<div class="cert-h">SENATUS POPULUSQUE ROMANUS</div><h1>Urkunde</h1>
    <p>Hiermit wird bezeugt, dass</p><p class="cert-name">${esc(pname())}</p><p>Caesars Weg von Rom bis zu den Iden des März vollendet,<br>alle Gegner besiegt und die Warnung an Caesar übersetzt hat.</p>
    <p class="cert-t">Rang: <b>${rankOf().name}</b> · ${stars} von 18 Sternen · ${golds} goldene Lorbeeren · ${S.gloria} Gloria</p>
    <p class="cert-q la">„Venī, vīdī, vertī.“</p><p class="small">Ich kam, ich sah, ich übersetzte. · ${fmtDay(S.boss.date || today(), true)}</p>`));
  const r = el("div", "row center noprint"); r.append(btn("Zur Karte ▸", "gold", () => mapScreen()), btn("🖨️ Drucken", "ghost", () => window.print())); s.append(r);
  sfx("win");
}

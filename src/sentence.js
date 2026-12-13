/* ================================================================
   Übersetzungs-Werkstatt: Sätze Schritt für Schritt knacken
   (Überblick → Prädikat → Subjekt → Ergänzungen → Übersetzung)
   ================================================================ */
const TAGRX = /^((?:PC|P\.(?:praes|impf|fut|perf|plqpf|imp)|RS|S|p|K|B|R|D)(?:,(?:PC|P\.(?:praes|impf|fut|perf|plqpf|imp)|RS|S|p|K|B|R|D))*)(.*)$/;

function parseSent(t){
  return t.split(/\s+/).filter(Boolean).map((raw, i) => {
    let body = raw, tags = [], post = "";
    const bar = raw.indexOf("|");
    if(bar >= 0){ body = raw.slice(0, bar); const m = raw.slice(bar + 1).match(TAGRX); if(m){ tags = m[1].split(","); post = m[2]; } }
    const m2 = body.match(/^([„“"(]*)(.*?)([.,;:!?“”")]*)$/);
    const pre = m2[1], w = m2[2]; post = m2[3] + post;
    const tok = {i, pre, w, post, tags, tense:null};
    tags.forEach(tg => { if(tg.startsWith("P.")) tok.tense = tg.slice(2); });
    tok.has = x => tok.tags.some(tg => tg === x || tg.startsWith(x + "."));
    return tok;
  });
}
function plainSent(t){ return parseSent(t).map(k => k.pre + k.w + k.post).join(" "); }

// Gruppen von Prädikats-Wörtern (līberātus est = ein Prädikat)
function predGroups(toks){
  const g = []; let cur = null;
  toks.forEach((k, i) => {
    if(k.has("P")){ if(cur && cur.end === i - 1 && !toks[i - 1].post.match(/[,;:.]/)){ cur.end = i; cur.idx.push(i); } else { cur = {start:i, end:i, idx:[i], tense:k.tense}; g.push(cur); } }
  });
  return g;
}
// Partizip-Gruppe zwischen den Kommas
function pcGroup(toks, pi){
  let s = pi; while(s > 0 && !toks[s - 1].post.includes(",")) s--;
  return {start:s, end:pi};
}
// Vokabelhilfe zu einem Wort
function glossFor(sent, w){
  const p = plain(w);
  if(sent.gl){ const k = Object.keys(sent.gl).find(x => plain(x) === p); if(k) return sent.gl[k]; }
  const km = kwMeaning(w); if(km) return km;
  const v = VOCAB.find(x => plain(x.la.split(/[,\s]/)[0]) === p);
  return v ? v.de : null;
}

const SINN_OPTS = [["temporal","temporal: nachdem / als … worden war"],["kausal","kausal: weil … worden war"],["konzessiv","konzessiv: obwohl … worden war"]];
const STEP_NAMES = ["Überblick","Prädikat","Subjekt","Ergänzungen","Übersetzen"];

/* Baut die Schrittfolge für einen Satz */
function buildSteps(sent, toks){
  const st = [];
  const ks = toks.filter(k => k.has("K"));
  if(ks.length){ const k = ks[Math.min(sent.kq || 0, ks.length - 1)]; st.push({ph:0, kind:"kw", tok:k}); }
  toks.filter(k => k.has("RS")).slice(0, 1).forEach(k => st.push({ph:0, kind:"rs", tok:k}));
  predGroups(toks).slice(0, 2).forEach(g => st.push({ph:1, kind:"pred", g}));
  st.push({ph:2, kind:"subj"});
  const pcs = toks.filter(k => k.has("PC"));
  if(pcs.length) st.push({ph:3, kind:"pc", tok:pcs[0]});
  if(sent.d){ const dt = toks.find(k => k.has("D") || k.has("R")); st.push({ph:3, kind:"d", tok:dt}); }
  st.push({ph:4, kind:"trans"});
  return st;
}

/* ------------------------------------------------------------
   workshop(container, sent, {mode, onDone(res)})
   res = {err, steps, ok}
   ------------------------------------------------------------ */
function workshop(box, sent, opt = {}){
  const toks = parseSent(sent.t), steps = buildSteps(sent, toks), profi = opt.mode === "profi";
  let si = 0, err = 0, glossOn = false;
  box.innerHTML = "";
  const wrap = el("div", "ws");
  if(sent.ctx) wrap.append(el("div", "ws-ctx", `Davor im Text: <span class="la">${sent.ctx}</span>`));
  const sentEl = el("div", "ws-sent la");
  toks.forEach((k, i) => {
    const s = el("span", "tw");
    s.append(document.createTextNode(k.pre));
    const w = el("span", "tok", k.w); w.dataset.i = i; s.append(w);
    if(k.post) s.append(el("span", "pp", k.post));
    const g = el("span", "gloss", ""); s.append(g);
    sentEl.append(s, document.createTextNode(" "));
  });
  const tokEl = i => sentEl.querySelector(`.tok[data-i="${i}"]`);
  const tools = el("div", "ws-tools");
  const bGloss = btn(icon("vok") + " Vokabelhilfe", "sm ghost", () => {
    glossOn = !glossOn; bGloss.classList.toggle("on", glossOn);
    toks.forEach((k, i) => { const g = tokEl(i).parentNode.querySelector(".gloss"); const m = glossOn ? glossFor(sent, k.w) : null; g.textContent = m || ""; g.style.display = m ? "" : "none"; });
  });
  tools.append(bGloss, btn(icon("helfer") + " Lateinhelfer", "sm ghost", () => openHelper(helperTopicFor(steps[si]))));
  const dots = el("div", "ws-dots");
  STEP_NAMES.forEach((n, i) => dots.append(el("span", "d", `<b>${i + 1}</b> ${n}`)));
  const task = el("div", "ws-task");
  wrap.append(sentEl, tools, dots, task); box.append(wrap);

  const setDots = ph => dots.querySelectorAll(".d").forEach((d, i) => { d.classList.toggle("on", i === ph); d.classList.toggle("done", i < ph); });
  const mark = (idx, cls) => idx.forEach(i => { tokEl(i).classList.remove("pulse"); tokEl(i).classList.add(cls); });
  let tapFn = null;
  sentEl.addEventListener("click", e => { const t = e.target.closest(".tok"); if(t && tapFn) tapFn(+t.dataset.i, t); });

  function say(html, cls = ""){ task.innerHTML = `<div class="tiro-says ${cls}">${portrait("tiro", "xs")}<div class="bub">${html}</div></div>`; }
  function addRow(){ const r = el("div", "row wrap"); task.append(r); return r; }

  // Tippen auf das richtige Wort, mit gestufter Hilfe
  function askTap(prompt, isT, hint, after, extraBtn){
    let tries = 0;
    const anyT = toks.some((k, j) => isT(j));
    const render = extra => {
      say(prompt + (extra || `<div class="tap-note">👆 Tippe im Satz auf das Wort.</div>`));
      if(extraBtn){ const r = addRow(); r.append(btn(extraBtn.label, "ghost", () => { tapFn = null; extraBtn.fn(tries); })); }
    };
    render(); workshop.dbg = {tap:isT};
    tapFn = (i, t) => {
      if(isT(i)){ tapFn = null; sfx("ok"); after(i, tries === 0); return; }
      tries++; sfx("bad"); t.classList.add("shake"); setTimeout(() => t.classList.remove("shake"), 450);
      if(tries === 1 || !anyT) render(`<div class="hint">💡 ${hint}</div>`);
      else { toks.forEach((k, j) => { if(isT(j)) tokEl(j).classList.add("pulse"); }); render(`<div class="hint">💡 ${hint}<br>Ich habe es dir markiert. Tippe es an.</div>`); }
    };
  }
  // Auswahl mit Erklärung
  function askMC(prompt, options, okIdx, explain, after, cls = ""){
    say(prompt);
    const r = el("div", "opts " + cls); task.append(r);
    const okSet = Array.isArray(okIdx) ? okIdx : [okIdx];
    workshop.dbg = {mc:okSet};
    options.forEach((o, k) => {
      const b = btn(o, "opt", () => {
        r.querySelectorAll("button").forEach(x => x.disabled = true);
        const ok = okSet.includes(k);
        b.classList.add(ok ? "right" : "wrong");
        if(!ok) r.querySelectorAll("button").forEach((x, j) => { if(okSet[0] === j) x.classList.add("right"); });
        sfx(ok ? "ok" : "bad");
        const ex = typeof explain === "function" ? explain(k, ok) : explain;
        if(ok && !ex){ later(() => after(true), 650); return; }
        const fb = el("div", "fb " + (ok ? "good" : "bad"), (ok ? "✓ Richtig! " : "✗ Nicht ganz. ") + (ex || ""));
        task.append(fb);
        const row = addRow(); row.append(btn("Weiter ▸", "gold", () => { row.remove(); after(ok); }));
        fb.scrollIntoView({block:"nearest", behavior:"smooth"});
      });
      r.append(b);
    });
  }
  const fail = (sk, txt) => { err++; rec(sk, false); logError(sk, txt); };
  const pass = sk => rec(sk, true);

  function next(){ si++; run(); }
  function run(){
    const s = steps[si]; if(!s) return;
    setDots(s.ph);
    if(s.kind === "kw"){
      const k = s.tok, nonIam = plain(k.w) === "iam" && toks[k.i - 1] && plain(toks[k.i - 1].w) === "non";
      const kText = nonIam ? "nōn iam" : k.w;
      askTap(`<b>Schritt 1: Überblick.</b> In diesem Satz steckt ein <b>kleines Wort</b> (Signalwort). Finde es!`, i => i === k.i || (nonIam && i === k.i - 1),
        "Kleine Wörter sind kurze, unveränderliche Wörter wie sed, tum, itaque, nam, tamen, ubī, iam …", (i, first) => {
          mark(nonIam ? [k.i - 1, k.i] : [k.i], "mk-k");
          const right = nonIam ? "nicht mehr" : (kwMeaning(k.w) || glossFor(sent, k.w) || "?");
          const ds = sample(KW.map(x => x.de).filter(d => d !== right && !right.includes(d.split(",")[0])), 3);
          const o = shuffle([right, ...ds]);
          askMC(`Was bedeutet <span class="la">${kText}</span>?`, o, o.indexOf(right), (j, ok) => ok ? (nonIam ? "nōn iam = nicht mehr (nicht: „nicht schon“)." : "") : `<b>${kText}</b> = ${right}.`, ok => {
            ok && first ? pass("kw") : fail("kw", `${kText} = ${right}`); next();
          });
        });
    }
    else if(s.kind === "rs"){
      const k = s.tok;
      askTap(`<b>Überblick:</b> Der Satz beginnt mit einer Form von <i>quī, quae, quod</i>. Tippe sie an.`, i => i === k.i, "Schau auf den Satzanfang.", () => {
        mark([k.i], "mk-r");
        askMC(`<span class="la">${k.w}</span> steht nach einem Punkt am Satzanfang. Wie übersetzt du es?`, sent.rs.o, sent.rs.a,
          (j, ok) => ok ? "Das ist ein <b>relativer Satzanschluss</b>: wie ein Demonstrativpronomen übersetzen." : `Neuer Satz + Form von quī = <b>relativer Satzanschluss</b>. Richtig ist: <b>${sent.rs.o[sent.rs.a]}</b>.`,
          ok => { ok ? pass("rsa") : fail("rsa", `${k.w} am Satzanfang = ${sent.rs.o[sent.rs.a]}`); next(); });
      });
    }
    else if(s.kind === "pred"){
      const g = s.g, multi = steps.filter(x => x.kind === "pred").length > 1, first = steps.find(x => x.kind === "pred") === s;
      askTap(`<b>Schritt 2: Prädikat.</b> ${first ? "Suche das Prädikat" : "Es gibt noch ein Prädikat"}: das Verb mit Personalendung${multi && first ? " (es gibt hier zwei, fang mit einem an)" : ""}.`, i => g.idx.includes(i),
        "Das Prädikat hat eine Personalendung wie -t, -nt, -mus, -it, -ērunt und steht oft am Satzende.", (i, firstTry) => {
          mark(g.idx, "mk-p");
          const f = g.idx.map(j => toks[j].w).join(" ");
          if(g.tense === "imp"){ firstTry ? pass("tempus") : fail("tempus", `Prädikat finden: ${f}`); return askMC(`<span class="la">${f}</span> ist ein …`, ["Imperativ (Befehl)","Präsens","Perfekt","Futur"], 0, "Ein Befehl: Imperativ! (nōlī + Infinitiv = Verbot: „Tu das nicht!“)", ok => { ok ? pass("tempus") : fail("tempus", `${f} = Imperativ`); next(); }); }
          const passive = g.idx.length > 1;
          const o = ["praes","impf","fut","perf","plqpf"].map(x => TENSE[x]);
          askMC(`Welches Tempus hat <span class="la">${f}</span>?`, o, o.indexOf(TENSE[g.tense]),
            (j, ok) => (passive ? "PPP + Form von esse (est, sunt) = Perfekt Passiv: „wurde … / ist … worden“. " : "") + (ok ? "" : tenseHint(g.tense) || ""),
            ok => { ok && firstTry ? pass("tempus") : fail("tempus", `${f}: ${TENSE[g.tense]}`); next(); });
        });
    }
    else if(s.kind === "subj"){
      const sIdx = toks.filter(k => k.has("S")).map(k => k.i);
      const pr = `<b>Schritt 3: Subjekt.</b> Wer oder was tut etwas? Suche einen Nominativ, der zum Prädikat passt.`;
      const done = ok => { ok ? pass("satz") : (err++, 0); next(); };
      if(sIdx.length){
        askTap(pr, i => sIdx.includes(i), "Das Subjekt steht im Nominativ und passt im Numerus zum Prädikat (Singular oder Plural).",
          (i, firstTry) => { mark(sIdx, "mk-s"); say(`Genau: <span class="la">${sIdx.map(j => toks[j].w).join(" ")}</span> ist das Subjekt.`); later(() => done(firstTry), 900); },
          {label:"Steckt im Prädikat", fn:() => { sfx("bad"); toks.forEach((k, j) => { if(sIdx.includes(j)) tokEl(j).classList.add("pulse"); }); say(`Diesmal nicht: Es gibt einen Nominativ als Subjekt. Ich habe ihn markiert, tippe ihn an.`); tapFn = (i, t) => { if(sIdx.includes(i)){ tapFn = null; mark(sIdx, "mk-s"); err++; later(() => next(), 500); } }; }});
      } else {
        askTap(pr + `<br>Findest du keinen, tippe auf „Steckt im Prädikat“.`, () => false, "Hier gibt es keinen passenden Nominativ. Dann steckt das Subjekt in der Personalendung des Prädikats.", () => {},
          {label:"Steckt im Prädikat", fn:tries => { sfx("ok"); say(`Richtig! Das Subjekt ist <b>${sent.subj || "im Prädikat enthalten"}</b>.`); later(() => done(tries === 0), 1100); }});
      }
    }
    else if(s.kind === "pc"){
      const k = s.tok, grp = pcGroup(toks, k.i), bIdx = toks.filter(x => x.has("B")).map(x => x.i);
      askTap(`<b>Schritt 4: Ergänzungen.</b> In diesem Satz steckt ein <b>Partizip (PPP)</b>. Finde es!`, i => i === k.i, "Ein PPP endet auf -tus, -sus, -xus (-a, -um, -ī …) und steht oft zwischen zwei Kommas.", (i, f1) => {
        mark([k.i], "mk-pc");
        askTap(`Super: <span class="la">${k.w}</span> ist das PPP. Mit welchem Wort ist es nach <b>KNG</b> verbunden (Bezugswort)?`, i2 => bIdx.includes(i2), "Suche ein Nomen im gleichen Kasus, Numerus und Genus, oft direkt vor dem ersten Komma.", (i2, f2) => {
          mark(bIdx, "mk-b");
          for(let j = grp.start; j <= grp.end; j++) tokEl(j).classList.add("pcg");
          tokEl(grp.start).classList.add("pcg-a"); tokEl(grp.end).classList.add("pcg-z");
          const okIdx = SINN_OPTS.map((x, j) => (sent.sinn || []).includes(x[0]) ? j : -1).filter(j => j >= 0);
          const pref = (sent.sinn || ["temporal"])[0];
          askMC(`Ich habe die PC-Gruppe eingeklammert. Welche <b>Sinnrichtung</b> passt am besten?`, SINN_OPTS.map(x => x[1]), okIdx.sort((a, b) => SINN_OPTS[a][0] === pref ? -1 : 1),
            (j, ok) => (sent.sinn.length > 1 ? `Hier passen <b>${sent.sinn.join(" und ")}</b>. ` : "") + (ok ? (sent.sinn.includes("konzessiv") ? "Das <i>tamen</i> im Hauptsatz verrät den Gegensatz." : "") : `Am besten passt <b>${pref}</b>: ${SINN[pref].de}`),
            ok => { ok && f1 && f2 ? pass("pc") : fail("pc", `PC: ${toks.slice(grp.start, grp.end + 1).map(x => x.w).join(" ")} → ${pref}`); next(); });
        });
      });
    }
    else if(s.kind === "d"){
      const k = s.tok, isRel = k && k.has("R");
      const go = () => askMC(sent.d.q, sent.d.o, sent.d.a, (j, ok) => ok ? "" : `Richtig ist: <b>${sent.d.o[sent.d.a]}</b>.`, ok => { ok ? pass(isRel ? "rel" : "pron") : fail(isRel ? "rel" : "pron", `${k ? k.w : ""}: ${sent.d.o[sent.d.a]}`); next(); });
      if(!k) return go();
      askTap(isRel ? `<b>Schritt 4: Ergänzungen.</b> Hier beginnt ein <b>Relativsatz</b>. Tippe das Relativpronomen an.` : `<b>Schritt 4: Ergänzungen.</b> Tippe das <b>Pronomen</b> an (is, ea, id / ille / hic …).`,
        i => i === k.i, isRel ? "Relativpronomen: quī, quae, quod, cuius, cui, quem, quam, quibus …" : "Formen von is: is, ea, id, eius, eī, eum, eam, eōs, eīs …; von ille: ille, illī …", () => { mark([k.i], isRel ? "mk-r" : "mk-d"); go(); });
    }
    else if(s.kind === "trans"){
      setDots(4);
      if(profi){
        say(`<b>Schritt 5: Übersetzen.</b> Schreib deine Übersetzung (erst wörtlich denken, dann gutes Deutsch).`);
        const ta = el("textarea", "tr-in"); ta.rows = 3; ta.placeholder = "Deine Übersetzung …"; task.append(ta);
        const r = addRow();
        r.append(btn("Vergleichen", "gold", () => {
          r.remove(); const mine = ta.value.trim();
          say(`Musterübersetzung:<div class="model">${sent.de}</div>${mine ? `Deine: <div class="mine">${esc(mine)}</div>` : ""}Hast du den Sinn getroffen (Prädikat, Subjekt, Tempus, Sinnrichtung)?`);
          const r2 = addRow();
          r2.append(btn("✓ Ja, im Kern richtig", "good", () => { r2.remove(); finish(true); }), btn("✗ Nein, noch nicht", "ghost", () => { r2.remove(); fail("satz", plainSent(sent.t)); finish(false); }));
        }));
        later(() => ta.focus(), 100);
        return;
      }
      const opts = shuffle([sent.de, ...(sent.alt || [])]);
      askMC(`<b>Schritt 5: Übersetzen.</b> Welche Übersetzung ist richtig?`, opts, opts.indexOf(sent.de), (j, ok) => {
        if(ok) return `<div class="model">${sent.de}</div>`;
        const ai = (sent.alt || []).indexOf(opts[j]);
        return `${(sent.why && sent.why[ai]) || ""}<div class="model">${sent.de}</div>`;
      }, ok => { if(!ok) fail("satz", plainSent(sent.t)); finish(ok); }, "trans");
    }
  }
  let finished = false;
  function finish(ok){
    if(finished) return; finished = true; tapFn = null;
    setDots(5);
    if(ok && err === 0) rec("satz", true);
    opt.onDone && opt.onDone({err, ok, steps:steps.length});
  }
  run();
  return {toks};
}
function helperTopicFor(s){
  if(!s) return "methode";
  return {kw:"kw", rs:"rsa", pred:"tempora", subj:"methode", pc:"pc", d:"pron", trans:"methode"}[s.kind] || "methode";
}

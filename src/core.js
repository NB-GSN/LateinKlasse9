/* ================================================================
   Spielstand, Lernstand, Töne, Bausteine für die Oberfläche
   ================================================================ */
const KEY = "veni-vidi-verti-v1";
const fresh = () => ({
  v:1, started:false, name:"", testDate:null, mode:"lehrling", gloria:0,
  camp:{}, st:{}, boss:{phase:0, won:false}, skill:{}, errors:[], revenge:[], vbox:{},
  days:{}, exam:null, examHist:[], paperHist:[], labDone:0, sound:true, amb:true, created:Date.now(),
});
let S = fresh();
function load(){ try{ const raw = localStorage.getItem(KEY); if(raw) S = Object.assign(fresh(), JSON.parse(raw)); }catch(e){} }
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }

/* ---------- Datum ---------- */
function isoDate(d){ return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
const today = () => isoDate(new Date());
function testDate(){ if(S.testDate) return S.testDate; const d = new Date(S.created || Date.now()); d.setDate(d.getDate() + TEST_DEFAULT_DAYS); return isoDate(d); }
function daysLeft(){ return Math.round((new Date(testDate() + "T12:00:00") - new Date(today() + "T12:00:00")) / 864e5); }
function fmtDay(iso, long){ const d = new Date(iso + "T12:00:00"); return d.toLocaleDateString("de-DE", long ? {weekday:"long", day:"numeric", month:"long"} : {weekday:"short", day:"numeric", month:"numeric"}); }
function countdownText(){ const n = daysLeft(); return n > 1 ? `noch ${n} Tage` : n === 1 ? "morgen!" : n === 0 ? "heute!" : "vorbei"; }
function dayRec(d = today()){ S.days = S.days || {}; return S.days[d] || (S.days[d] = {s:0, a:0, ok:0}); }

/* ---------- Ränge (cursus honōrum) ---------- */
const RANKS = [[0,"Bürger"],[120,"Quästor"],[300,"Ädil"],[550,"Prätor"],[850,"Konsul"],[1200,"Prokonsul"],[1600,"Diktator"],[2200,"Pater patriae"]];
function rankOf(g = S.gloria){ let r = RANKS[0], i = 0; RANKS.forEach((x, k) => { if(g >= x[0]){ r = x; i = k; } }); const nx = RANKS[i + 1]; return {name:r[1], i, next:nx ? nx[0] : null, nextName:nx ? nx[1] : null, base:r[0]}; }
function addGloria(n){
  const before = rankOf().i; S.gloria = Math.max(0, (S.gloria || 0) + n); save();
  const r = rankOf(); if(r.i > before) setTimeout(() => { sfx("win"); toast(`🏛️ Neuer Rang: <b>${r.name}</b>!`); }, 300);
}

/* ---------- Lernstand ---------- */
function rec(sk, ok){
  const s = S.skill[sk] || (S.skill[sk] = {ok:0, bad:0, hist:""});
  ok ? s.ok++ : s.bad++; s.hist = (s.hist + (ok ? "1" : "0")).slice(-12);
  const dr = dayRec(); dr.a++; if(ok) dr.ok++;
}
function mastery(sk){ const s = S.skill[sk]; if(!s || !s.hist) return null; return s.hist.split("").filter(c => c === "1").length / s.hist.length; }
function weakSkills(n = 3){ return DRILL_SKILLS.concat(["vok","satz"]).filter(k => mastery(k) != null).sort((a, b) => mastery(a) - mastery(b)).slice(0, n); }
function logError(sk, txt){ S.errors.unshift({sk, txt, t:Date.now()}); S.errors = S.errors.slice(0, 100); }
function addRevenge(q){
  if(!q || q.sk === "vok" || q.sk === "satz") return;
  const k = q.q + "|" + q.o[q.a];
  const ex = S.revenge.find(r => r.k === k);
  if(ex) ex.need = 2; else S.revenge.push({k, q:{sk:q.sk, q:q.q, o:q.o, a:q.a, ex:q.ex, hint:q.hint, laOpts:q.laOpts}, need:2});
  S.revenge = S.revenge.slice(-40);
}
function revengeHit(q, ok){
  if(!q || !q._rev) return; const r = S.revenge.find(x => x.k === q._rev); if(!r) return;
  if(ok){ r.need--; if(r.need <= 0) S.revenge = S.revenge.filter(x => x !== r); } else r.need = 2;
}
function revengeQ(skills){
  const pool = S.revenge.filter(r => !skills || skills.includes(r.q.sk)); if(!pool.length) return null;
  const r = pick(pool); const o = shuffle(r.q.o); const q = Object.assign({}, r.q, {type:"mc", o, a:o.indexOf(r.q.o[r.q.a]), _rev:r.k}); return q;
}

/* ---------- Vokabeln: Karteikasten (Leitner) ---------- */
const BOX_DAYS = [0, 1, 2, 4, 7, 14];
function vb(id){ return S.vbox[id] || {b:0, due:null, bad:0}; }
function vocabResult(id, ok){
  const x = Object.assign({}, vb(id));
  if(ok){ x.b = Math.min(5, x.b + 1); } else { x.b = 1; x.bad = (x.bad || 0) + 1; }
  const d = new Date(today() + "T12:00:00"); d.setDate(d.getDate() + BOX_DAYS[x.b]); x.due = isoDate(d);
  S.vbox[id] = x;
}
function vocabDue(lessons){ const t = today(); return vocabPool(lessons).filter(w => { const x = S.vbox[w.id]; return x && x.due && x.due <= t && x.b < 5; }); }
function vocabNew(lessons){ return vocabPool(lessons).filter(w => !S.vbox[w.id]); }
function vocabKnown(lessons){ return vocabPool(lessons).filter(w => vb(w.id).b >= 3).length; }
function pickWord(lessons){
  const due = vocabDue(lessons), weak = vocabPool(lessons).filter(w => (S.vbox[w.id] || {}).b === 1);
  const r = Math.random();
  if(weak.length && r < .35) return pick(weak);
  if(due.length && r < .7) return pick(due);
  const nw = vocabNew(lessons); if(nw.length && r < .9) return pick(nw);
  return pick(vocabPool(lessons));
}

/* ---------- Töne (Web Audio, ohne Dateien) ---------- */
let AC = null;
function ac(){ if(!AC){ try{ AC = new (window.AudioContext || window.webkitAudioContext)(); }catch(e){} } if(AC && AC.state === "suspended") AC.resume(); return AC; }
function tone(freq, dur, type = "square", vol = .08, when = 0, slide = 0){
  const a = ac(); if(!a || !S.sound) return;
  const t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + .02);
}
function noise(dur, vol = .2, when = 0, hp = 800){
  const a = ac(); if(!a || !S.sound) return;
  const t = a.currentTime + when, len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for(let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  src.buffer = buf; f.type = "highpass"; f.frequency.value = hp; g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(a.destination); src.start(t);
}
const SFX = {
  click(){ tone(520, .04, "triangle", .05); },
  ok(){ tone(784, .08, "triangle", .07); tone(1175, .14, "triangle", .06, .07); },
  bad(){ tone(196, .25, "sawtooth", .06, 0, -60); },
  hit(){ noise(.16, .3, 0, 400); tone(150, .18, "sawtooth", .1, 0, -80); },
  big(){ noise(.35, .4, 0, 200); tone(110, .4, "sawtooth", .14, 0, -60); tone(660, .25, "triangle", .06, .05, -400); },
  hurt(){ noise(.2, .25, 0, 900); tone(240, .2, "square", .05, 0, -120); },
  combo(){ [523, 659, 784, 1046].forEach((f, i) => tone(f, .08, "triangle", .06, i * .05)); },
  win(){ [392, 523, 659, 784, 659, 1046].forEach((f, i) => tone(f, i > 3 ? .35 : .14, "triangle", .07, i * .13)); },
  horn(){ tone(196, .5, "sawtooth", .05); tone(294, .6, "sawtooth", .04, .15); tone(392, .8, "sawtooth", .04, .35); },
  ko(){ tone(200, .9, "sawtooth", .1, 0, -150); noise(.8, .18, .05, 200); },
  page(){ noise(.12, .06, 0, 2500); },
  coin(){ tone(988, .06, "square", .04); tone(1319, .14, "square", .04, .06); },
};
function sfx(n){ try{ SFX[n] && SFX[n](); }catch(e){} }

/* ---------- leiser Hintergrundklang ---------- */
const AMB = {
  cur:null, nodes:[], timers:[], master:null,
  start(id){
    if(!S.sound || S.amb === false){ this.stop(); return; }
    if(this.cur === id) return; this.stop();
    const a = ac(); if(!a) return; this.cur = id;
    this.master = a.createGain(); this.master.gain.setValueAtTime(0, a.currentTime); this.master.gain.linearRampToValueAtTime(1, a.currentTime + 2); this.master.connect(a.destination);
    const drone = (freqs, vol) => freqs.forEach(fr => { const o = a.createOscillator(), g = a.createGain(), l = a.createOscillator(), lg = a.createGain();
      o.type = "sine"; o.frequency.value = fr; g.gain.value = vol; l.frequency.value = .08 + Math.random() * .1; lg.gain.value = vol * .5; l.connect(lg); lg.connect(g.gain); l.start();
      o.connect(g); g.connect(this.master); o.start(); this.nodes.push(o, l); });
    const wave = (vol) => { const len = a.sampleRate * 3, b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0); let last = 0;
      for(let i = 0; i < len; i++){ const w = Math.random() * 2 - 1; last = (last + .02 * w) / 1.02; d[i] = last * 3; }
      const s = a.createBufferSource(); s.buffer = b; s.loop = true; const f = a.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 500; const g = a.createGain(); g.gain.value = vol;
      const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = .09; lg.gain.value = vol * .8; l.connect(lg); lg.connect(g.gain); l.start();
      s.connect(f); f.connect(g); g.connect(this.master); s.start(); this.nodes.push(s, l); };
    switch(id){
      case "piraten": wave(.05); drone([110, 165], .006); break;
      case "gades": wave(.03); drone([146.8, 220], .006); break;
      case "gallien": drone([73.4, 110, 146.8], .008); break;
      case "rubikon": wave(.035); drone([98, 147], .007); break;
      case "iden": drone([65.4, 98, 155.6], .009); break;
      default: drone([130.8, 196, 261.6], .005);
    }
  },
  stop(){
    this.timers.forEach(clearInterval); this.timers = [];
    const m = this.master, nodes = this.nodes; this.nodes = []; this.master = null; this.cur = null;
    if(m && AC){ try{ m.gain.cancelScheduledValues(AC.currentTime); m.gain.setValueAtTime(m.gain.value, AC.currentTime); m.gain.linearRampToValueAtTime(0, AC.currentTime + .5); }catch(e){} }
    setTimeout(() => { nodes.forEach(n => { try{ n.stop(); }catch(e){} }); try{ m && m.disconnect(); }catch(e){} }, 600);
  },
};

/* ---------- Oberfläche ---------- */
const APP = () => document.getElementById("app");
function el(tag, cls, html){ const e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
function btn(label, cls, fn){ const b = el("button", "btn " + (cls || ""), label); b.onclick = e => { sfx("click"); fn && fn(e); }; return b; }
let timers = [];
function later(fn, ms){ const t = setTimeout(fn, ms); timers.push(t); return t; }
function clearTimers(){ timers.forEach(clearTimeout); timers = []; }
function screen(cls, opts = {}){
  clearTimers(); if(!opts.keepAmb) AMB.stop();
  screen.cur = cls || ""; screen.help = opts.help || null;
  document.querySelectorAll(".modal").forEach(m => m.remove());
  const a = APP(); a.innerHTML = ""; window.scrollTo(0, 0);
  const s = el("div", "screen " + (cls || "")); a.append(s);
  if(cls !== "start" && cls !== "onboard") addFabs();
  return s;
}
function modal(html, buttons = [["OK", "gold"]], opts = {}){
  const m = el("div", "modal"), c = el("div", "card " + (opts.cls || ""));
  c.innerHTML = html; const row = el("div", "row center"); row.style.marginTop = "14px";
  buttons.forEach(([lab, cls, fn]) => row.append(btn(lab, cls, () => { m.remove(); fn && fn(); })));
  if(buttons.length) c.append(row); m.append(c); document.body.append(m);
  if(!opts.sticky) m.addEventListener("click", e => { if(e.target === m) m.remove(); });
  return m;
}
function toast(txt){
  const t = el("div", "toast", txt); document.body.append(t);
  setTimeout(() => t.classList.add("out"), 1700); setTimeout(() => t.remove(), 2200);
}
function confirm2(b, label, fn){
  let armed = false; const orig = b.innerHTML;
  b.onclick = () => { if(!armed){ armed = true; b.innerHTML = label; setTimeout(() => { armed = false; b.innerHTML = orig; }, 3500); } else fn(); };
}
function pname(){ return S.name || "Scriba"; }
let lastInput = 0;
function initActivity(){
  ["pointerdown", "keydown"].forEach(e => document.addEventListener(e, () => { lastInput = Date.now(); }, {passive:true}));
  setInterval(() => { if(S.started && document.visibilityState === "visible" && Date.now() - lastInput < 90000){ dayRec().s += 15; save(); } }, 15000);
}
function minutes(s){ return Math.round(s / 60); }
function esc(s){ return String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }

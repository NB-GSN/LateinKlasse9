/* ================================================================
   Formen-Maschine: Substantive, Adjektive, Verben, Pronomen
   und Aufgaben-Generatoren für alle Trainingsbereiche
   ================================================================ */

const SKILLS = {
  vok:{name:"Vokabeln (L3–6, 11–14, 16–18)", short:"Vokabeln", icon:"vok"},
  kw:{name:"Kleine Wörter", short:"Kleine Wörter", icon:"kw"},
  tempus:{name:"Tempora (auch esse, posse, īre)", short:"Tempora", icon:"tempora"},
  dekl:{name:"Haus der Substantive (Deklinationen)", short:"Deklinationen", icon:"haus"},
  kng:{name:"KNG-Kongruenz (Adjektiv + Substantiv)", short:"KNG", icon:"haus"},
  pron:{name:"Pronomen is, ille, hic", short:"Pronomen", icon:"pron"},
  rel:{name:"Relativpronomen quī, quae, quod", short:"Relativpronomen", icon:"pron"},
  rsa:{name:"Relativer Satzanschluss", short:"Satzanschluss", icon:"rsa"},
  pc:{name:"Participium coniunctum", short:"PC", icon:"pc"},
  satz:{name:"Sätze übersetzen (Werkstatt)", short:"Übersetzen", icon:"methode"},
  caesar:{name:"Hintergrund: Caesars Leben", short:"Caesar-Wissen", icon:"caesar"},
};
const DRILL_SKILLS = ["kw","tempus","dekl","kng","pron","rel","rsa","pc","caesar"];

/* ---------- Hilfsfunktionen ---------- */
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
function shuffle(a){ a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function uniq(a){ return [...new Set(a)]; }
// macht aus richtiger Antwort + Ablenkern eine Auswahlfrage
function mc(sk, q, correct, distract, extra = {}){
  const ds = uniq(distract.filter(d => d && d !== correct)).slice(0, extra.n || 3);
  const o = shuffle([correct, ...ds]);
  return Object.assign({sk, type:"mc", q, o, a:o.indexOf(correct)}, extra);
}
function sample(a, k){ return shuffle(a).slice(0, k); }

/* ---------- Substantive ---------- */
const CASES = ["Nom.","Gen.","Dat.","Akk.","Abl."];
const CASEN = {"Nom.":"Nominativ","Gen.":"Genitiv","Dat.":"Dativ","Akk.":"Akkusativ","Abl.":"Ablativ"};
const NUMS = ["Sg.","Pl."];
// [Nominativ, Stamm, Deklination, Genus, Bedeutung, i-Stamm]
const NOUNS = [
  ["cēna","cēn","a","f","die Mahlzeit"],["villa","vill","a","f","das Landgut"],["statua","statu","a","f","die Statue"],["porta","port","a","f","das Tor"],
  ["flamma","flamm","a","f","die Flamme"],["terra","terr","a","f","die Erde, das Land"],["patria","patri","a","f","die Heimat"],["prōvincia","prōvinci","a","f","die Provinz"],
  ["lacrima","lacrim","a","f","die Träne"],["pecūnia","pecūni","a","f","das Geld"],["pīrāta","pīrāt","a","m","der Pirat"],["amīca","amīc","a","f","die Freundin"],
  ["amīcus","amīc","o","m","der Freund"],["equus","equ","o","m","das Pferd"],["hortus","hort","o","m","der Garten"],["oculus","ocul","o","m","das Auge"],
  ["annus","ann","o","m","das Jahr"],["socius","soci","o","m","der Gefährte"],["captīvus","captīv","o","m","der Gefangene"],["mūrus","mūr","o","m","die Mauer"],
  ["nūntius","nūnti","o","m","der Bote"],["magister","magistr","o","m","der Lehrer"],["discipulus","discipul","o","m","der Schüler"],
  ["dōnum","dōn","o","n","das Geschenk"],["verbum","verb","o","n","das Wort"],["signum","sign","o","n","das Zeichen"],["perīculum","perīcul","o","n","die Gefahr"],
  ["cōnsilium","cōnsili","o","n","der Plan, der Rat"],["bellum","bell","o","n","der Krieg"],["rēgnum","rēgn","o","n","das Königreich"],["tēctum","tēct","o","n","das Haus, das Dach"],
  ["supplicium","supplici","o","n","die Todesstrafe"],["monumentum","monument","o","n","das Denkmal"],
  ["rēx","rēg","3","m","der König"],["dux","duc","3","m","der Anführer"],["comes","comit","3","m","der Begleiter"],["homō","homin","3","m","der Mensch"],
  ["uxor","uxōr","3","f","die Ehefrau"],["victor","victōr","3","m","der Sieger"],["timor","timōr","3","m","die Furcht"],["honor","honōr","3","m","die Ehre"],
  ["voluntās","voluntāt","3","f","der Wille"],["lībertās","lībertāt","3","f","die Freiheit"],["virtūs","virtūt","3","f","die Tapferkeit"],["laus","laud","3","f","das Lob"],
  ["mōs","mōr","3","m","die Sitte"],["pāstor","pāstōr","3","m","der Hirte"],["fūr","fūr","3","m","der Dieb"],["carcer","carcer","3","m","das Gefängnis"],
  ["urbs","urb","3","f","die Stadt",1],["hostis","host","3","m","der Feind",1],["nāvis","nāv","3","f","das Schiff",1],["fīnis","fīn","3","m","das Ende",1],["mors","mort","3","f","der Tod",1],
  ["nōmen","nōmin","3","n","der Name"],["tempus","tempor","3","n","die Zeit"],["lītus","lītor","3","n","die Küste"],["iter","itiner","3","n","der Weg"],["flūmen","flūmin","3","n","der Fluss"],
  ["vulnus","vulner","3","n","die Wunde"],["foedus","foeder","3","n","das Bündnis"],["facinus","facinor","3","n","die Tat"],["carmen","carmin","3","n","das Gedicht"],
].map(([nom, st, d, g, de, i]) => ({nom, st, d, g, de, i:!!i}));
const END = {
  a:{Sg:["a","ae","ae","am","ā"], Pl:["ae","ārum","īs","ās","īs"]},
  om:{Sg:["us","ī","ō","um","ō"], Pl:["ī","ōrum","īs","ōs","īs"]},
  on:{Sg:["um","ī","ō","um","ō"], Pl:["a","ōrum","īs","a","īs"]},
  k:{Sg:["","is","ī","em","e"], Pl:["ēs","um","ibus","ēs","ibus"]},
  kn:{Sg:["","is","ī","","e"], Pl:["a","um","ibus","a","ibus"]},
};
function nounForm(n, ci, num){
  let t;
  if(n.d === "a") t = END.a; else if(n.d === "o") t = n.g === "n" ? END.on : END.om; else t = n.g === "n" ? END.kn : END.k;
  const e = t[num][ci];
  if(n.d === "3" && num === "Sg" && (ci === 0 || (n.g === "n" && ci === 3))) return n.nom;
  if(n.d === "o" && num === "Sg" && ci === 0) return n.nom; // magister
  if(n.d === "3" && n.i && num === "Pl" && ci === 1) return n.st + "ium";
  return n.st + e;
}
function nounReadings(n, form){
  const r = [];
  ["Sg","Pl"].forEach(num => CASES.forEach((c, ci) => { if(nounForm(n, ci, num) === form) r.push(c + " " + num + "."); }));
  return r;
}
function nounLex(n){
  const gen = nounForm(n, 1, "Sg");
  const dek = n.d === "a" ? "a-Dekl." : n.d === "o" ? "o-Dekl." : "3. Dekl.";
  return `${n.nom}, ${gen} ${n.g}. (${dek}): ${n.de}`;
}
const ALL_LABELS = []; ["Sg","Pl"].forEach(num => CASES.forEach(c => ALL_LABELS.push(c + " " + num + ".")));

/* ---------- Adjektive ---------- */
// [Nom. m, Stamm, Typ, Bedeutung, Nom. f, Nom. n]
const ADJS = [
  ["magnus","magn","o","groß"],["parvus","parv","o","klein"],["bonus","bon","o","gut"],["malus","mal","o","schlecht"],["novus","nov","o","neu"],
  ["praeclārus","praeclār","o","berühmt"],["īrātus","īrāt","o","zornig"],["vērus","vēr","o","wahr"],["scelestus","scelest","o","verbrecherisch"],
  ["pulcher","pulchr","o","schön"],["miser","miser","o","unglücklich"],["nūllus","nūll","o","keiner"],
  ["omnis","omn","i","jeder, ganz; Pl.: alle"],["gravis","grav","i","schwer, ernst"],["brevis","brev","i","kurz"],["nōbilis","nōbil","i","adlig"],["illūstris","illūstr","i","berühmt"],
  ["fēlīx","fēlīc","i1","glücklich"],["ingēns","ingent","i1","ungeheuer groß"],["audāx","audāc","i1","wagemutig"],["ācer","ācr","i3","heftig","ācris","ācre"],["celer","celer","i3","schnell","celeris","celere"],
].map(([nom, st, t, de, nf, nn]) => ({nom, st, t, de, nf, nn}));
function adjForm(a, ci, num, g){
  if(a.t === "o"){
    if(ci === 0 && num === "Sg" && g === "m") return a.nom;
    if(a.nom === "nūllus" && num === "Sg" && ci === 1) return "nūllīus";
    if(a.nom === "nūllus" && num === "Sg" && ci === 2) return "nūllī";
    const t = g === "f" ? END.a : g === "n" ? END.on : END.om; return a.st + t[num][ci];
  }
  // i-Deklination
  if(num === "Sg"){
    if(ci === 0 || (ci === 3 && g === "n")){
      if(a.t === "i") return g === "n" ? a.st + "e" : a.nom;
      if(a.t === "i1") return a.nom;
      if(a.t === "i3") return g === "m" ? a.nom : g === "f" ? a.nf : a.nn;
    }
    return a.st + ["","is","ī","em","ī"][ci];
  }
  if(g === "n") return a.st + ["ia","ium","ibus","ia","ibus"][ci];
  return a.st + ["ēs","ium","ibus","ēs","ibus"][ci];
}
function adjLex(a){
  if(a.t === "o") return `${a.nom}, ${adjForm(a,0,"Sg","f")}, ${adjForm(a,0,"Sg","n")}: ${a.de}`;
  if(a.t === "i") return `${a.nom}, ${a.st}e: ${a.de}`;
  if(a.t === "i1") return `${a.nom}, Gen. ${a.st}is: ${a.de}`;
  return `${a.nom}, ${a.nf}, ${a.nn}: ${a.de}`;
}

/* ---------- Verben ---------- */
// [Infinitiv, Konjugation, Präsensstamm, Perfektstamm, Bedeutung]
const VERBS = [
  ["vocāre","a","voc","vocāv","rufen"],["laudāre","a","laud","laudāv","loben"],["nāvigāre","a","nāvig","nāvigāv","segeln"],["spectāre","a","spect","spectāv","anschauen"],
  ["parāre","a","par","parāv","vorbereiten"],["servāre","a","serv","servāv","retten"],["portāre","a","port","portāv","tragen"],["occupāre","a","occup","occupāv","besetzen"],
  ["monēre","e","mon","monu","ermahnen"],["tenēre","e","ten","tenu","halten"],["timēre","e","tim","timu","fürchten"],["habēre","e","hab","habu","haben"],
  ["terrēre","e","terr","terru","erschrecken"],["dēlēre","e","dēl","dēlēv","zerstören"],["iubēre","e","iub","iuss","befehlen"],["respondēre","e","respond","respond","antworten"],
  ["mittere","k","mitt","mīs","schicken"],["dūcere","k","dūc","dūx","führen"],["regere","k","reg","rēx","lenken, herrschen"],["scrībere","k","scrīb","scrīps","schreiben"],
  ["relinquere","k","relinqu","relīqu","verlassen"],["vincere","k","vinc","vīc","besiegen"],["condere","k","cond","condid","gründen"],["trādere","k","trād","trādid","übergeben"],
  ["petere","k","pet","petīv","angreifen, bitten"],["cēdere","k","cēd","cess","weichen"],["colligere","k","collig","collēg","sammeln"],["pōnere","k","pōn","posu","stellen"],["currere","k","curr","cucurr","laufen"],
  ["invenīre","i","inven","invēn","finden"],["aperīre","i","aper","aperu","öffnen"],["pūnīre","i","pūn","pūnīv","bestrafen"],["dormīre","i","dorm","dormīv","schlafen"],["audīre","i","aud","audīv","hören"],
  ["capere","m","cap","cēp","fangen"],["facere","m","fac","fēc","machen"],["cupere","m","cup","cupīv","wollen"],["fugere","m","fug","fūg","fliehen"],
].map(([inf, c, st, pf, de]) => ({inf, c, st, pf, de}));
const IRR = {
  esse:{de:"sein", praes:["sum","es","est","sumus","estis","sunt"], impf:["eram","erās","erat","erāmus","erātis","erant"], fut:["erō","eris","erit","erimus","eritis","erunt"], perf:["fuī","fuistī","fuit","fuimus","fuistis","fuērunt"], plqpf:["fueram","fuerās","fuerat","fuerāmus","fuerātis","fuerant"]},
  posse:{de:"können", praes:["possum","potes","potest","possumus","potestis","possunt"], impf:["poteram","poterās","poterat","poterāmus","poterātis","poterant"], fut:["poterō","poteris","poterit","poterimus","poteritis","poterunt"], perf:["potuī","potuistī","potuit","potuimus","potuistis","potuērunt"], plqpf:["potueram","potuerās","potuerat","potuerāmus","potuerātis","potuerant"]},
  īre:{de:"gehen", praes:["eō","īs","it","īmus","ītis","eunt"], impf:["ībam","ībās","ībat","ībāmus","ībātis","ībant"], fut:["ībō","ībis","ībit","ībimus","ībitis","ībunt"], perf:["iī","īstī","iit","iimus","īstis","iērunt"], plqpf:["ieram","ierās","ierat","ierāmus","ierātis","ierant"]},
  redīre:{de:"zurückkehren", praes:["redeō","redīs","redit","redīmus","redītis","redeunt"], impf:["redībam","redībās","redībat","redībāmus","redībātis","redībant"], fut:["redībō","redībis","redībit","redībimus","redībitis","redībunt"], perf:["rediī","redīstī","rediit","rediimus","redīstis","rediērunt"], plqpf:["redieram","redierās","redierat","redierāmus","redierātis","redierant"]},
};
const TENSES = ["praes","impf","fut","perf","plqpf"];
const PERS = ["1. Pers. Sg.","2. Pers. Sg.","3. Pers. Sg.","1. Pers. Pl.","2. Pers. Pl.","3. Pers. Pl."];
function verbForm(v, t, p){
  if(v.irr) return IRR[v.inf][t][p];
  const s = v.st, c = v.c;
  if(t === "perf") return v.pf + ["ī","istī","it","imus","istis","ērunt"][p];
  if(t === "plqpf") return v.pf + ["eram","erās","erat","erāmus","erātis","erant"][p];
  if(t === "praes"){
    if(c === "a") return s + ["ō","ās","at","āmus","ātis","ant"][p];
    if(c === "e") return s + ["eō","ēs","et","ēmus","ētis","ent"][p];
    if(c === "k") return s + ["ō","is","it","imus","itis","unt"][p];
    if(c === "i") return s + ["iō","īs","it","īmus","ītis","iunt"][p];
    return s + ["iō","is","it","imus","itis","iunt"][p];
  }
  const ba = ["bam","bās","bat","bāmus","bātis","bant"], bo = ["bō","bis","bit","bimus","bitis","bunt"];
  const vow = c === "a" ? "ā" : c === "e" ? "ē" : c === "k" ? "ē" : "iē";
  if(t === "impf") return s + vow + ba[p];
  if(c === "a" || c === "e") return s + vow + bo[p];
  const pre = c === "k" ? "" : "i";
  return s + pre + ["am","ēs","et","ēmus","ētis","ent"][p];
}
const ALLVERBS = VERBS.concat(Object.keys(IRR).map(k => ({inf:k, irr:true, de:IRR[k].de})));
function verbReadings(v, form){
  const r = []; TENSES.forEach(t => PERS.forEach((pp, p) => { if(verbForm(v, t, p) === form) r.push([t, p]); })); return r;
}

/* ---------- Pronomen ---------- */
// Tabelle: [Genus][Numerus] = 5 Kasus
const PRON = {
  is:{de:"er, sie, es; dieser", m:{Sg:["is","eius","eī","eum","eō"], Pl:["eī","eōrum","eīs","eōs","eīs"]}, f:{Sg:["ea","eius","eī","eam","eā"], Pl:["eae","eārum","eīs","eās","eīs"]}, n:{Sg:["id","eius","eī","id","eō"], Pl:["ea","eōrum","eīs","ea","eīs"]}},
  ille:{de:"jener", m:{Sg:["ille","illīus","illī","illum","illō"], Pl:["illī","illōrum","illīs","illōs","illīs"]}, f:{Sg:["illa","illīus","illī","illam","illā"], Pl:["illae","illārum","illīs","illās","illīs"]}, n:{Sg:["illud","illīus","illī","illud","illō"], Pl:["illa","illōrum","illīs","illa","illīs"]}},
  hic:{de:"dieser", m:{Sg:["hic","huius","huic","hunc","hōc"], Pl:["hī","hōrum","hīs","hōs","hīs"]}, f:{Sg:["haec","huius","huic","hanc","hāc"], Pl:["hae","hārum","hīs","hās","hīs"]}, n:{Sg:["hoc","huius","huic","hoc","hōc"], Pl:["haec","hōrum","hīs","haec","hīs"]}},
  quī:{de:"der, die, das (Relativpronomen)", m:{Sg:["quī","cuius","cui","quem","quō"], Pl:["quī","quōrum","quibus","quōs","quibus"]}, f:{Sg:["quae","cuius","cui","quam","quā"], Pl:["quae","quārum","quibus","quās","quibus"]}, n:{Sg:["quod","cuius","cui","quod","quō"], Pl:["quae","quōrum","quibus","quae","quibus"]}},
};
const GEN = {m:"m.", f:"f.", n:"n."};
function pronReadings(pr, form){
  const r = []; ["m","f","n"].forEach(g => ["Sg","Pl"].forEach(num => PRON[pr][g][num].forEach((f, ci) => { if(f === form) r.push(`${CASES[ci]} ${num}. ${GEN[g]}`); }))); return r;
}
const PRON_LABELS = []; ["m","f","n"].forEach(g => ["Sg","Pl"].forEach(num => CASES.forEach(c => PRON_LABELS.push(`${c} ${num}. ${GEN[g]}`))));

/* ---------- PPP ---------- */
const PPPS = [
  ["vocāre","vocātus","gerufen"],["laudāre","laudātus","gelobt"],["capere","captus","gefangen (genommen)"],["mittere","missus","geschickt"],["dūcere","ductus","geführt"],
  ["vincere","victus","besiegt"],["dēlēre","dēlētus","zerstört"],["terrēre","territus","erschreckt"],["monēre","monitus","ermahnt"],["trādere","trāditus","übergeben"],
  ["relinquere","relictus","zurückgelassen"],["occīdere","occīsus","getötet"],["incitāre","incitātus","angefeuert"],["pūnīre","pūnītus","bestraft"],["audīre","audītus","gehört"],
  ["facere","factus","gemacht"],["cōgnōscere","cōgnitus","erkannt"],["colligere","collēctus","gesammelt"],["pōnere","positus","gestellt"],["dīvidere","dīvīsus","geteilt"],
  ["inclūdere","inclūsus","eingeschlossen"],["occupāre","occupātus","besetzt"],["servāre","servātus","gerettet"],["iactāre","iactātus","geworfen"],["recipere","receptus","aufgenommen"],
];
const PPP_END = ["us","a","um","ī","ae","a","um","am","ōs","ās","ō","īs"];

/* ================================================================
   Aufgaben-Generatoren
   ================================================================ */
const GEN_Q = {
  kw(){
    const k = pick(KW);
    if(Math.random() < .6) return mc("kw", `Was bedeutet <span class="la">${k.la}</span>?`, k.de, sample(KW.filter(x => x !== k).map(x => x.de), 3), {hint:`Gruppe: ${k.g}`, ex:`<b>${k.la}</b> = ${k.de}`});
    return mc("kw", `Welches kleine Wort bedeutet „${k.de}“?`, k.la, sample(KW.filter(x => x !== k).map(x => x.la), 3), {hint:`Gruppe: ${k.g}`, ex:`<b>${k.la}</b> = ${k.de}`, laOpts:true});
  },
  tempus(opt = {}){
    const v = Math.random() < .3 ? pick(ALLVERBS.filter(x => x.irr)) : pick(VERBS);
    const t = pick(TENSES), p = rnd(6), f = verbForm(v, t, p);
    const lex = v.irr ? `${v.inf}: ${v.de}` : `${v.inf}, ${verbForm(v,"praes",0)}, ${verbForm(v,"perf",0)}: ${v.de}`;
    const mode = opt.mode || pick(["t","t","p","b"]);
    if(mode === "b"){
      const ds = shuffle(TENSES.flatMap(tt => [p, (p + 3) % 6].map(pp => verbForm(v, tt, pp)))).filter(x => x !== f);
      return mc("tempus", `Bilde: <b>${PERS[p]} ${TENSE[t]}</b> von <span class="la">${v.inf}</span>`, f, ds, {hint:lex, ex:`Richtig ist <b>${f}</b>.`, laOpts:true, type2:"type", ans:[f]});
    }
    if(mode === "p"){
      const ok = verbReadings(v, f).map(([tt, pp]) => PERS[pp]);
      return mc("tempus", `Person und Numerus von <span class="la big">${f}</span>?`, PERS[p], PERS.filter(x => !ok.includes(x)), {hint:lex, ex:`<b>${f}</b>: ${PERS[p]} ${TENSE[t]} von ${v.inf}`});
    }
    const ok = verbReadings(v, f).map(([tt]) => TENSE[tt]);
    return mc("tempus", `Welches Tempus ist <span class="la big">${f}</span>?`, TENSE[t], TENSES.map(x => TENSE[x]).filter(x => !ok.includes(x)), {n:4, hint:lex, ex:`<b>${f}</b>: ${PERS[p]} ${TENSE[t]} von ${v.inf}. ${tenseHint(t)}`});
  },
  dekl(){
    const n = pick(NOUNS), num = Math.random() < .5 ? "Sg" : "Pl", ci = rnd(5), f = nounForm(n, ci, num);
    if(Math.random() < .15){
      const dk = n.d === "a" ? "a-Deklination" : n.d === "o" ? "o-Deklination" : "3. Deklination (konsonantisch / i)";
      return mc("dekl", `In welchem Zimmer des Hauses wohnt <span class="la">${n.nom}, ${nounForm(n,1,"Sg")}</span>?`, dk, ["a-Deklination","o-Deklination","3. Deklination (konsonantisch / i)"], {ex:"Der Genitiv Singular zeigt die Deklination: -ae = a-Dekl., -ī = o-Dekl., -is = 3. Dekl."});
    }
    const ok = nounReadings(n, f), right = CASES[ci] + " " + num + ".";
    return mc("dekl", `Bestimme <span class="la big">${f}</span>`, right, sample(ALL_LABELS.filter(x => !ok.includes(x)), 3), {hint:nounLex(n), ex:`<b>${f}</b> kann sein: ${ok.join(" / ")}. (${nounLex(n)})`});
  },
  kng(){
    const n = pick(NOUNS), a = pick(ADJS.filter(x => x.nom !== "nūllus" || true)), num = Math.random() < .5 ? "Sg" : "Pl", ci = rnd(5), f = nounForm(n, ci, num);
    const reads = nounReadings(n, f).map(r => r.split(" ")), okForms = uniq(reads.map(([c, nm]) => adjForm(a, CASES.indexOf(c), nm.replace(".",""), n.g)));
    const right = adjForm(a, ci, num, n.g);
    const pool = []; ["m","f","n"].forEach(g => ["Sg","Pl"].forEach(nm => CASES.forEach((c, i) => pool.push(adjForm(a, i, nm, g)))));
    return mc("kng", `Welche Form von <span class="la">${a.nom}</span> passt zu <span class="la big">${f}</span>?`, right, shuffle(uniq(pool)).filter(x => !okForms.includes(x)), {laOpts:true, hint:`${nounLex(n)} · ${adjLex(a)}`, ex:`<b>${f}</b> ist ${nounReadings(n, f).join(" / ")} ${n.g}. → <b>${right} ${f}</b>. Gleiche Endung ist nicht nötig, KNG schon!`});
  },
  pron(){
    const r = Math.random();
    if(r < .45){
      const pr = pick(["is","is","ille","hic"]), g = pick(["m","f","n"]), num = pick(["Sg","Pl"]), ci = rnd(5), f = PRON[pr][g][num][ci];
      const ok = pronReadings(pr, f), right = `${CASES[ci]} ${num}. ${GEN[g]}`;
      return mc("pron", `Bestimme <span class="la big">${f}</span> (Form von <i>${pr}</i>)`, right, sample(PRON_LABELS.filter(x => !ok.includes(x)), 3), {hint:`${pr}: ${PRON[pr].de}`, ex:`<b>${f}</b> kann sein: ${ok.join(" / ")}`});
    }
    if(r < .8){
      const n = pick(NOUNS), pr = pick(["is","ille","hic"]), num = pick(["Sg","Pl"]), ci = rnd(5), f = nounForm(n, ci, num);
      const ok = uniq(nounReadings(n, f).map(x => x.split(" ")).map(([c, nm]) => PRON[pr][n.g][nm.replace(".","")][CASES.indexOf(c)]));
      const right = PRON[pr][n.g][num][ci];
      const pool = uniq(["m","f","n"].flatMap(g => ["Sg","Pl"].flatMap(nm => PRON[pr][g][nm])));
      return mc("pron", `Welche Form von <i>${pr}</i> passt zu <span class="la big">${f}</span>?`, right, shuffle(pool).filter(x => !ok.includes(x)), {laOpts:true, hint:nounLex(n), ex:`${f} ist ${nounReadings(n, f).join(" / ")} ${n.g}. → <b>${right} ${f}</b>`});
    }
    const items = [
      ["eius","sein / ihr (dessen, deren)",["ihm","sie (Akk.)","diese (Pl.)"]],["eōrum","ihr / deren (Pl.)",["ihnen","sie (Akk. Pl.)","dessen Freund"]],["eīs","ihnen",["ihr / deren","sie (Akk. Pl.)","ihm"]],
      ["eum","ihn",["ihm","er","sein"]],["eam","sie (Akk. Sg.)",["ihr (Dat.)","ihre","diese (Nom. Pl.)"]],["illī (Nom. Pl.)","jene",["jenem","diese hier","sie (Akk.)"]],
      ["hōc (Abl.)","durch dies(en) / mit diesem",["hier","dieser","jenem"]],["eōs, quī …","diejenigen, die …",["ihn, der …","sie, die (Sg.) …","das, was …"]],["ea, quae …","das, was …",["sie, die (Sg.) …","diejenigen, die (m.) …","ihn, den …"]],
      ["is, quī …","derjenige, der …",["sie, die …","das, was …","dieser, den …"]],
    ];
    const [la, de, ds] = pick(items);
    return mc("pron", `Wie übersetzt du <span class="la big">${la}</span>?`, de, ds, {ex:`<b>${la}</b> = ${de}`});
  },
  rel(){
    const it = pick(REL_ITEMS);
    return mc("rel", `Setze die richtige Form von <i>quī, quae, quod</i> ein:<br><span class="la">${it.s.replace("___", "<span class='gap'>___</span>")}</span>`, it.a, it.o, {laOpts:true, hint:"Genus und Numerus vom Bezugswort, Kasus aus dem Relativsatz.", ex:it.ex});
  },
  rsa(){
    const it = pick(RSA_ITEMS);
    return mc("rsa", `<span class="la">${it.s}</span><br>${it.q}`, it.o[it.a], it.o, {hint:"Neuer Satz nach Punkt + Form von quī = Satzanschluss (dieser, diese, dies).", ex:it.ex});
  },
  pc(){
    const r = Math.random();
    if(r < .3){
      const it = pick(PC_ITEMS);
      return mc("pc", `Welche Sinnrichtung passt?<br><span class="la">${it.s}</span>`, it.a, ["temporal","kausal","konzessiv"], {n:2, hint:"tamen → konzessiv. Grund → kausal. Reihenfolge → temporal.", ex:it.ex});
    }
    const [inf, ppp, de] = pick(PPPS), st = ppp.slice(0, -2), v = VERBS.find(x => x.inf === inf);
    if(r < .55){
      const f = st + pick(PPP_END);
      const others = shuffle(VERBS).slice(0, 6).flatMap(x => [verbForm(x, "perf", 2), verbForm(x, "praes", 5), verbForm(x, "impf", 2)]);
      return mc("pc", "Welche Form ist ein <b>PPP</b>?", f, others, {laOpts:true, hint:"PPP: Stamm der 4. Stammform + -us, -a, -um (wie ein o-/a-Adjektiv).", ex:`<b>${f}</b> ist PPP von ${inf} (${ppp}: ${de}).`});
    }
    if(r < .8){
      const ds = v ? [verbForm(v,"perf",2), verbForm(v,"praes",2), verbForm(v,"plqpf",2)] : [st + "it", inf.slice(0,-3) + "it", st + "ere"];
      return mc("pc", `Wie lautet das PPP von <span class="la">${inf}</span>?`, ppp, ds, {laOpts:true, ex:`PPP von ${inf}: <b>${ppp}, -a, -um</b> (${de})`});
    }
    return mc("pc", `Was bedeutet das PPP <span class="la big">${ppp}</span>?`, `${de} (worden)`, sample(PPPS.filter(x => x[1] !== ppp), 3).map(x => `${x[2]} (worden)`), {ex:`Das PPP ist <b>passiv</b> und <b>vorzeitig</b>: ${ppp} (von ${inf}) = ${de} (worden).`});
  },
  caesar(){ const it = pick(CAESAR_Q); return mc("caesar", it.q, it.o[it.a], it.o, {ex:`Richtig: <b>${it.o[it.a]}</b>`}); },
};
function tenseHint(t){
  return {praes:"Kein Tempuszeichen: Präsens.", impf:"Kennzeichen -ba-: Imperfekt.", fut:"Kennzeichen -bi-/-bu- (a/e-Konj.) oder -a-/-e- (kons./i-Konj.): Futur.", perf:"Perfektstamm + Perfektendung: Perfekt.", plqpf:"Perfektstamm + -era-: Plusquamperfekt."}[t];
}

/* ---------- Vokabel-Fragen ---------- */
function vocabPool(lessons){ return lessons && lessons.length ? VOCAB.filter(v => lessons.includes(v.l)) : VOCAB; }
function vocabQ(w, dir = "la"){
  const pool = VOCAB.filter(v => v.id !== w.id && plain(v.de) !== plain(w.de));
  const near = pool.filter(v => v.l === w.l);
  const ds = sample(near.length >= 6 ? near : pool, 3);
  const info = w.info ? ` <small class="info">${w.info}</small>` : "";
  if(dir === "de") return Object.assign(mc("vok", `Was heißt „${w.de}“ auf Latein?`, w.la, ds.map(v => v.la), {laOpts:true, ex:`<b>${w.la}</b>${info}: ${w.de}`}), {wid:w.id});
  return Object.assign(mc("vok", `<span class="la big">${w.la}</span>${info}`, w.de, ds.map(v => v.de), {ex:`<b>${w.la}</b>: ${w.de} (Lektion ${w.l})`}), {wid:w.id});
}
// Gewichtete Auswahl: Schwächen kommen häufiger dran
function genQ(sk, opt = {}){
  if(sk === "vok"){ const w = opt.word || pickWord(opt.lessons); return vocabQ(w, opt.dir || (Math.random() < .25 ? "de" : "la")); }
  return GEN_Q[sk](opt);
}

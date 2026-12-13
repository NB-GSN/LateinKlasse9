/* ================================================================
   Inhalte: kleine Wörter, Übersetzungs-Camp, Stationen auf Caesars Weg,
   Endkampf, Satz-Labor, Probe-Kursarbeit, Caesar-Wissen
   Markierung in lateinischen Sätzen:  Wort|Tag
     S = Subjekt   P.tempus = Prädikat (praes, impf, fut, perf, plqpf, imp)
     K = kleines Wort / Signalwort   PC = Partizip (PPP)   B = Bezugswort
     R = Relativpronomen (Relativsatz)   RS = relativer Satzanschluss   D = Pronomen mit Frage
   ================================================================ */

const TEST_DEFAULT_DAYS = 21; // falls das Datum noch unbekannt ist

/* ---------- Kleine Wörter (Checkliste Nr. 8) ---------- */
const KW = [
  {la:"sed", de:"aber, sondern", g:"Gegensatz"},
  {la:"etiam", de:"auch, sogar", g:"Verbindung"},
  {la:"nam", de:"denn, nämlich", g:"Grund"},
  {la:"nunc", de:"jetzt, nun", g:"Zeit"},
  {la:"iam", de:"schon, gleich, jetzt", g:"Zeit"},
  {la:"nōn iam", de:"nicht mehr", g:"Zeit"},
  {la:"tum", de:"da, dann, damals", g:"Zeit"},
  {la:"itaque", de:"deshalb, daher", g:"Folge"},
  {la:"posteā", de:"danach, später", g:"Zeit"},
  {la:"semper", de:"immer", g:"Zeit"},
  {la:"prīmō", de:"zuerst", g:"Zeit"},
  {la:"hodiē", de:"heute", g:"Zeit"},
  {la:"diū", de:"lange", g:"Zeit"},
  {la:"deinde", de:"hierauf, dann", g:"Zeit"},
  {la:"statim", de:"sofort", g:"Zeit"},
  {la:"tandem", de:"schließlich, endlich", g:"Zeit"},
  {la:"et … et", de:"sowohl … als auch", g:"Verbindung"},
  {la:"neque … neque", de:"weder … noch", g:"Verbindung"},
  {la:"sī", de:"wenn, falls", g:"Bedingung"},
  {la:"ita", de:"so", g:"Art und Weise"},
  {la:"neque", de:"und nicht, aber nicht", g:"Verbindung"},
  {la:"quamquam", de:"obwohl", g:"Gegensatz"},
  {la:"dum", de:"während, solange", g:"Zeit"},
  {la:"at", de:"aber, dagegen", g:"Gegensatz"},
  {la:"quia / quod", de:"weil", g:"Grund"},
];
// weitere Signalwörter aus den Texten (für die Werkstatt)
const KX = {
  autem:"aber", enim:"nämlich", tamen:"dennoch, trotzdem", ibi:"dort", ubi:"sobald, als", intereā:"inzwischen",
  mox:"bald", anteā:"vorher, früher", crās:"morgen", saepe:"oft", igitur:"also", ergō:"deshalb, also", aliter:"sonst, andernfalls",
  quondam:"einst", cum:"als, (jedes Mal) wenn",
};
function plain(s){ return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim(); }
function kwMeaning(w){
  const p = plain(w);
  const k = KW.find(x => plain(x.la) === p) || KW.find(x => plain(x.la).split(" / ").includes(p));
  if(k) return k.de;
  const x = Object.keys(KX).find(k2 => plain(k2) === p);
  return x ? KX[x] : null;
}

/* ---------- Sinnrichtungen beim PC ---------- */
const SINN = {
  temporal:{name:"temporal", de:"nachdem … (worden war) / als …", sig:"zeitliche Abfolge"},
  kausal:{name:"kausal", de:"weil … (worden war)", sig:"Grund"},
  konzessiv:{name:"konzessiv", de:"obwohl … (worden war)", sig:"Gegensatz, oft mit tamen"},
};
const TENSE = {praes:"Präsens", impf:"Imperfekt", fut:"Futur", perf:"Perfekt", plqpf:"Plusquamperfekt", imp:"Imperativ (Befehl)"};

/* ---------- Übersetzungs-Camp ---------- */
const CAMP = [
  {id:"methode", icon:"methode", title:"Die Satz-Knacker-Methode", short:"So gehst du jeden Satz an",
   pages:[
    `<h3>Warum eine Methode?</h3><p>Wer einen lateinischen Satz einfach von links nach rechts „runterübersetzt“, rät. Lateinische Sätze haben eine andere Wortstellung: Das Prädikat steht oft am Ende, das Subjekt kann fehlen, und Wörter, die zusammengehören, stehen manchmal weit auseinander.</p><p>Mit fünf festen Schritten knackst du jeden Satz, auch in der Kursarbeit, wenn du nervös bist.</p>`,
    `<h3>Die fünf Schritte</h3><ol class="steps">
      <li><b>Überblick:</b> Satzzeichen und <b>kleine Wörter</b> ansehen. Wo beginnt ein Nebensatz (<i>ubī, cum, quod, quia, quamquam, sī, dum</i>, Relativpronomen)? Wo steht ein Komma?</li>
      <li><b>Prädikat</b> suchen: das Verb mit Personalendung. Person, Numerus und Tempus bestimmen.</li>
      <li><b>Subjekt</b> suchen: ein Nominativ, der im Numerus zum Prädikat passt. Gibt es keinen, steckt das Subjekt im Prädikat (er/sie/es …).</li>
      <li><b>Ergänzungen</b>: Akkusativ-Objekt, Dativ, Ablativ, Präpositionen, Genitiv. Wörter mit gleicher Endung nach KNG zu Paaren verbinden.</li>
      <li><b>Erst wörtlich, dann gutes Deutsch.</b> Lateinisches Perfekt im Erzähltext meist mit Präteritum übersetzen („er rief“).</li></ol>`,
    `<h3>Beispiel</h3><p class="la big">Tum Caesar pīrātās nōn timuit.</p><ol class="steps"><li><b>tum</b> = da, damals: ein Signalwort für die Zeit.</li><li>Prädikat: <b>timuit</b> (3. Pers. Sg. Perfekt von timēre)</li><li>Subjekt: <b>Caesar</b> (Nominativ, Singular passt)</li><li>Ergänzung: <b>pīrātās</b> (Akk. Pl.): Objekt. <b>nōn</b> gehört zum Prädikat.</li><li>„Damals fürchtete Caesar die Piraten nicht.“</li></ol>`,
   ],
   quiz:[
    {q:"Was suchst du nach dem Überblick zuerst?", o:["das Prädikat","das erste Wort","alle Vokabeln, die ich nicht kenne","das Subjekt"], a:0, ex:"Erst das Prädikat: Es verrät Person, Numerus und Tempus und damit auch, welches Subjekt passt."},
    {q:"Im Satz steht kein Nominativ, der zum Prädikat passt. Was heißt das?", o:["Das Subjekt steckt im Prädikat (er, sie, es, …).","Der Satz hat einen Fehler.","Das Akkusativ-Objekt ist das Subjekt.","Man übersetzt das Prädikat im Infinitiv."], a:0, ex:"Im Lateinischen ist das Subjekt oft schon in der Personalendung enthalten: vocat = er/sie/es ruft."},
    {q:"Woran erkennst du oft einen Nebensatz?", o:["an einer Subjunktion wie ubī, quod, quamquam oder an einem Relativpronomen","am Prädikat am Satzende","an einem Akkusativ","an einem Eigennamen"], a:0, ex:"Subjunktionen (ubī, cum, quod, quia, quamquam, sī, dum) und Relativpronomen (quī, quae, quod) leiten Nebensätze ein."},
    {q:"Wie übersetzt du ein lateinisches Perfekt in einer Erzählung meistens?", o:["mit dem Präteritum: „er rief“","mit dem Präsens: „er ruft“","mit dem Futur: „er wird rufen“","mit dem Plusquamperfekt: „er hatte gerufen“"], a:0, ex:"In Erzähltexten klingt das deutsche Präteritum am besten (vgl. Pontes T6)."},
   ],
   sent:[
    {t:"Caesar|S amīcōs suōs saepe|K adiuvābat|P.impf.", de:"Caesar unterstützte seine Freunde oft.", alt:["Die Freunde unterstützten Caesar oft.","Caesar unterstützt seine Freunde oft."], why:["Caesar ist Nominativ (Subjekt), amīcōs ist Akkusativ (Objekt).","adiuvābat: -ba- zeigt das Imperfekt."]},
    {t:"Deinde|K ad villam properāvit|P.perf.", de:"Dann eilte er zum Landgut.", subj:"er (steckt in properāvit)", alt:["Dann eilte das Landgut zu ihm.","Dann wird er zum Landgut eilen."], why:["villam ist Akkusativ nach ad: zum Landgut. Das Subjekt steckt im Prädikat.","properāvit ist Perfekt (-v-), kein Futur."]},
   ]},
  {id:"kw", icon:"kw", title:"Kleine Wörter, große Wirkung", short:"Signalwörter von der Checkliste",
   pages:[
    `<h3>Warum kleine Wörter so wichtig sind</h3><p>Kleine Wörter (Adverbien und Konjunktionen) sind die <b>Wegweiser</b> im Text. Sie sagen dir, wie Sätze zusammenhängen: Folgt etwas daraus (<i>itaque</i>)? Gibt es einen Gegensatz (<i>sed, at, quamquam</i>)? Wird etwas begründet (<i>nam, quia, quod</i>)? Wann passiert es (<i>tum, deinde, statim, tandem</i>)?</p><p>Deine Lehrerin hat 25 davon auf die Checkliste gesetzt. Die musst du <b>sofort</b> erkennen.</p>`,
    "@KWTABLE",
    `<h3>Fallen</h3><ul><li><b>iam</b> = schon, aber <b>nōn iam</b> = nicht mehr.</li><li><b>neque</b> = und nicht; <b>neque … neque</b> = weder … noch.</li><li><b>et … et</b> = sowohl … als auch.</li><li><b>quod</b> kann „weil“ heißen, aber auch Relativpronomen sein („das“) oder ein Satzanschluss („dies“). Achte auf den Zusammenhang!</li><li><b>tum</b> (da, damals) ≠ <b>tamen</b> (dennoch).</li></ul>`,
   ],
   quizGen:"kw", quizN:8},
  {id:"tempora", icon:"tempora", title:"Tempora erkennen", short:"Präsens, Imperfekt, Futur, Perfekt + esse, posse, īre",
   pages:[
    `<h3>Die Tempus-Kennzeichen</h3><table class="tbl"><tr><th>Tempus</th><th>Kennzeichen</th><th>Beispiel</th></tr>
      <tr><td>Präsens</td><td>Präsensstamm + Endung</td><td>voca<b>t</b>, mitti<b>t</b></td></tr>
      <tr><td>Imperfekt</td><td><b>-ba-</b></td><td>vocā<b>ba</b>t, mittē<b>ba</b>t</td></tr>
      <tr><td>Futur (a-/e-Konj.)</td><td><b>-b-</b> (-bō, -bis, -bit …)</td><td>vocā<b>bi</b>t, monē<b>bu</b>nt</td></tr>
      <tr><td>Futur (kons./i-/gem. Konj.)</td><td><b>-a-</b> (1. Sg.), sonst <b>-e-</b></td><td>mitt<b>a</b>m, mitt<b>e</b>t, capi<b>e</b>nt</td></tr>
      <tr><td>Perfekt</td><td>Perfektstamm + -ī, -istī, -it, -imus, -istis, -ērunt</td><td>vocāv<b>it</b>, mīs<b>it</b>, dūx<b>ērunt</b></td></tr>
      <tr><td>Plusquamperfekt</td><td>Perfektstamm + <b>-era-</b></td><td>vocāv<b>era</b>t, mīs<b>era</b>nt</td></tr></table>
      <p class="tip">💡 Falle: <i>mittet</i> (er wird schicken) sieht aus wie Präsens! Bei der kons. Konjugation ist <b>-e-</b> das Futur-Zeichen.</p>`,
    `<h3>Perfektstämme erkennen</h3><ul><li><b>-v-</b>: vocāvit, audīvit, dēlēvit</li><li><b>-u-</b>: monuit, timuit, habuit, potuit</li><li><b>-s-</b> (oft als x = c+s): mīsit, dūxit, rēxit, iussit</li><li><b>Dehnung</b>: vēnit (venit!), fūgit, cēpit, fēcit, lēgit</li><li><b>Reduplikation</b>: dedit, cucurrit, poposcit, cecīdit</li><li><b>ohne Veränderung</b>: dēfendit, respondit, ascendit</li></ul><p class="tip">💡 Präsens <i>venit</i> (er kommt) und Perfekt <i>vēnit</i> (er kam) unterscheiden sich nur in der Länge des e. Im Zweifel hilft der Zusammenhang.</p>`,
    `<h3>esse, posse, īre</h3><table class="tbl small"><tr><th></th><th>esse</th><th>posse</th><th>īre</th></tr>
      <tr><td>Präsens</td><td>sum, es, est, sumus, estis, sunt</td><td>possum, potes, potest, possumus, potestis, possunt</td><td>eō, īs, it, īmus, ītis, eunt</td></tr>
      <tr><td>Imperfekt</td><td>eram, erās, erat …</td><td>poteram, poterās …</td><td>ībam, ībās …</td></tr>
      <tr><td>Futur</td><td>erō, eris, erit … erunt</td><td>poterō, poteris … poterunt</td><td>ībō, ībis, ībit … ībunt</td></tr>
      <tr><td>Perfekt</td><td>fuī, fuistī, fuit …</td><td>potuī, potuistī …</td><td>iī, īstī, iit … iērunt</td></tr></table>
      <p class="tip">💡 Komposita von īre funktionieren genauso: <i>abiit</i> (er ging weg), <i>rediit</i> (er kehrte zurück), <i>perībis</i> (du wirst umkommen).</p>`,
   ],
   quizGen:"tempus", quizN:8},
  {id:"haus", icon:"haus", title:"Haus der Substantive", short:"Deklinationen und KNG",
   pages:[
    `<h3>Das Haus der Substantive</h3><p>Stell dir ein Haus vor: Jede <b>Deklination</b> wohnt in einem eigenen Zimmer, die <b>Kasus</b> sind die Stockwerke. Wenn du ein Wort bestimmst, fragst du: In welchem Zimmer wohnt es (Genitiv im Vokabelverzeichnis!) und in welchem Stockwerk steht diese Endung?</p>`,
    "@HAUS",
    `<h3>Die drei wichtigsten Regeln</h3><ul><li><b>Neutrum-Regel:</b> Nominativ = Akkusativ, und im Plural enden beide auf <b>-a</b> (dōna, tempora, rēgna).</li><li><b>Genitiv lernen:</b> Nur der Genitiv zeigt die Deklination: <i>rēx, rēgis</i> → 3. Dekl., Stamm rēg-.</li><li><b>KNG-Kongruenz:</b> Ein Adjektiv richtet sich in Kasus, Numerus und Genus nach seinem Substantiv, aber nicht unbedingt in der Endung: <i>nūllum facinus</i>, <i>rēx magnus</i>, <i>urbem pulchram</i>.</li></ul>`,
   ],
   quizGen:"dekl", quizN:8},
  {id:"pron", icon:"pron", title:"Pronomen is, ille, hic, quī", short:"Wer ist gemeint?",
   pages:[
    `<h3>is, ea, id</h3><p>Übersetzung: <b>er, sie, es</b> oder <b>dieser, diese, dieses</b>. Die Genitive <i>eius</i> (sein/ihr) und <i>eōrum, eārum</i> (ihr, deren) verwendest du wie Possessivpronomen.</p><p><b>is, quī</b> = derjenige, der … / der, der … (<i>eōs, quī …</i> = diejenigen, die …)</p>`,
    "@PRONTAB",
    `<h3>ille und hic</h3><p><b>ille, illa, illud</b> = jener, jene, jenes (der dort), oft auch „jener berühmte“.<br><b>hic, haec, hoc</b> = dieser, diese, dieses (hier).</p><p class="tip">💡 Wer ist gemeint? Suche die letzte Person (oder Sache), die im Genus und Numerus passt.</p>`,
    `<h3>Relativpronomen quī, quae, quod</h3><p>Das Relativpronomen leitet einen Relativsatz ein und bezieht sich auf ein <b>Bezugswort</b>:</p><ul><li><b>Genus und Numerus</b> nimmt es vom Bezugswort.</li><li><b>Kasus</b> richtet sich nach seiner Aufgabe im Relativsatz.</li></ul><p class="la">Pīrātae, <b>quōs</b> Caesar cēpit, …</p><p>quōs: m. Pl. wie pīrātae, Akkusativ, weil es im Relativsatz Objekt ist → „Die Piraten, <b>die</b> Caesar fing, …“</p>`,
   ],
   quizGen:"pron", quizN:8},
  {id:"pc", icon:"pc", title:"Participium coniunctum", short:"PPP erkennen, einklammern, Sinnrichtung wählen",
   pages:[
    `<h3>Was ist ein PC?</h3><p>Ein <b>Participium coniunctum</b> (verbundenes Partizip) ist ein Partizip, das wie ein Adjektiv nach <b>KNG</b> mit einem Bezugswort verbunden ist und meist eigene Ergänzungen hat.</p><p class="la big">Caesar, <span class="mk-b">ā pīrātīs captus</span>, rīsit.</p><p>Das <b>PPP</b> (Partizip Perfekt Passiv) erkennst du am Stamm des Supinums: <i>captus, missus, vocātus, ductus, victus</i> … (4. Stammform: capiō, cēpī, <b>captum</b>).</p>`,
    `<h3>In 5 Schritten zum PC</h3><ol class="steps">
      <li><b>PPP finden</b>: Endung -tus/-sus/-xus, -a, -um.</li>
      <li><b>Bezugswort finden</b>: Welches Nomen passt in KNG? (captus → Caesar: Nom. Sg. m.)</li>
      <li><b>Klammer setzen</b>: Bezugswort [PC-Gruppe] Rest: <i>Caesar [ā pīrātīs captus] rīsit</i>.</li>
      <li><b>Wörtlich übersetzen</b>: „Caesar, von den Piraten gefangen genommen, lachte.“</li>
      <li><b>Sinnrichtung wählen</b> und als Nebensatz auflösen.</li></ol>
      <p class="tip">💡 Das PPP ist <b>passiv</b> und <b>vorzeitig</b>: Es ist vorher passiert. Deshalb heißt es im Nebensatz meist „… <b>worden war</b>“.</p>`,
    `<h3>Die drei Sinnrichtungen</h3><table class="tbl"><tr><th>Sinnrichtung</th><th>Subjunktion</th><th>Beispiel</th></tr>
      <tr><td><b>temporal</b></td><td>nachdem, als</td><td>Nachdem Caesar von den Piraten gefangen genommen worden war, lachte er.</td></tr>
      <tr><td><b>kausal</b></td><td>weil, da</td><td>Weil die Gallier eingeschlossen worden waren, hatten sie keine Nahrung.</td></tr>
      <tr><td><b>konzessiv</b></td><td>obwohl</td><td>Obwohl die Gallier oft besiegt worden waren, gaben sie nicht auf.</td></tr></table>
      <p class="tip">💡 Signal: Steht im Hauptsatz <b>tamen</b> (dennoch), ist die Sinnrichtung fast immer <b>konzessiv</b>. Probiere sonst aus, welche Sinnrichtung am logischsten klingt.</p>`,
   ],
   quizGen:"pc", quizN:7,
   sent:[
    {t:"Caesar|S,B, ā pīrātīs captus|PC, tamen|K nōn timuit|P.perf.", de:"Obwohl Caesar von den Piraten gefangen genommen worden war, fürchtete er sich dennoch nicht.", sinn:["konzessiv"], alt:["Caesar nahm die Piraten gefangen und fürchtete sich nicht.","Weil Caesar von den Piraten gefangen genommen worden war, fürchtete er sich nicht."], why:["captus ist PPP, also passiv: Caesar wurde gefangen genommen (ā pīrātīs = von den Piraten).","tamen (dennoch) zeigt einen Gegensatz: konzessiv (obwohl)."]},
   ]},
  {id:"rsa", icon:"rsa", title:"Relativer Satzanschluss", short:"Wenn ein Satz mit quī, quae, quod beginnt",
   pages:[
    `<h3>Erkennen</h3><p>Ein <b>relativer Satzanschluss</b> liegt vor, wenn ein <b>neuer Satz</b> (nach Punkt, Semikolon oder Doppelpunkt) mit einer Form von <i>quī, quae, quod</i> beginnt. Es gibt keinen Hauptsatz, an den ein Relativsatz angehängt wäre.</p><p class="la">Caesar pīrātās cēpit. <b>Quōs</b> statim pūnīvit.</p>`,
    `<h3>Übersetzen</h3><p>Du übersetzt die Form von quī wie ein <b>Demonstrativpronomen</b>: <b>dieser, diese, dieses</b> (oder er, sie, es).</p><table class="tbl"><tr><th>Latein</th><th>Übersetzung</th></tr>
      <tr><td>Quī …</td><td>Dieser … / Diese … (Pl.)</td></tr><tr><td>Quae …</td><td>Diese … / Dies(es) …</td></tr>
      <tr><td>Quod …</td><td>Dies … / Dieses …</td></tr><tr><td>Cuius …</td><td>Dessen … / Deren …</td></tr>
      <tr><td>Quem / Quam / Quōs / Quās</td><td>Diesen / Diese / Diese</td></tr><tr><td>Quibus …</td><td>Diesen … (Dativ) / mit diesen …</td></tr></table>
      <p class="la">Quōs statim pūnīvit. → „<b>Diese</b> bestrafte er sofort.“</p>`,
    `<h3>Fallen</h3><ul><li><b>Quod</b> am Satzanfang: „dies“ (Satzanschluss) oder „weil“ (Subjunktion)? Wenn das Verb ein Objekt braucht und keins hat, ist <i>Quod</i> meist „dies“: <i>Quod Caesar facere nōluit.</i> = Dies wollte Caesar nicht tun.</li><li>Steht die Form vor einem Substantiv, gehört sie dazu: <i>Quod flūmen</i> = dieser Fluss.</li><li>Oft folgt ein Nebensatz: <i>Cuius audāciam ubī Pompēius cōgnōvit, …</i> = Sobald Pompeius <b>dessen</b> Wagemut erkannte, …</li><li>Kein Fragezeichen am Ende? Dann ist <i>Quī</i> keine Frage („Wer?“).</li></ul>`,
   ],
   quizGen:"rsa", quizN:6},
];

/* ---------- Stationen auf Caesars Weg ---------- */
const STATIONS = [
  {id:"sulla", n:1, place:"Rom und die Sabinerberge", year:"82 v. Chr.", title:"Ein junger Mann trotzt Sulla", pl:"roma", off:[-62, 44],
   foe:"sulla", camp:["methode","tempora"], focus:"Tempora + esse, posse, īre", skills:["tempus","kw"], lessons:[3,4], code:"IVLIA",
   fact:`<p>Gaius Iulius Caesar wird am <b>13. Juli 100 v. Chr.</b> in Rom geboren. Seine Familie, die <b>Julier</b>, ist adlig und behauptet, von <b>Aeneas</b> und der Göttin <b>Venus</b> abzustammen (du kennst Aeneas aus Lektion 12 und 13!).</p><p>Als junger Mann heiratet Caesar <b>Cornelia</b>, die Tochter eines Gegners des Diktators <b>Sulla</b>. Sulla verlangt die Scheidung, doch Caesar weigert sich, flieht und versteckt sich. Erst auf Bitten von Freunden begnadigt ihn Sulla, mit einer düsteren Warnung.</p>`,
   intro:[["tiro","Salvē! Unsere erste Reise führt nach Rom, ins Jahr 82 vor Christus. Der Diktator Sulla herrscht mit eiserner Faust."],["tiro","Hier lernst du, Tempora blitzschnell zu erkennen: Präsens, Imperfekt, Futur und Perfekt, auch bei esse, posse und īre."],["sulla","Ein junger Julier, der mir nicht gehorcht? Wir werden sehen, wie lange er durchhält!"]],
   text:[
    {t:"Caesar|S iuvenis Rōmae vīvēbat|P.impf; uxor eius|D Cornēlia erat.", de:"Caesar lebte als junger Mann in Rom; seine Ehefrau war Cornelia.", d:{q:"Wessen Ehefrau ist gemeint (eius)?", o:["Caesars","Sullas","Cornelias"], a:0}, alt:["Caesar lebt als junger Mann in Rom; seine Ehefrau ist Cornelia.","Caesar wird als junger Mann in Rom leben; ihre Ehefrau war Cornelia."], why:["vīvēbat ist Imperfekt (-ba-), nicht Präsens.","vīvēbat ist Imperfekt, kein Futur, und eius bedeutet hier „seine“ (Caesars)."], gl:{iuvenis:"(als) junger Mann", rōmae:"in Rom", vīvēbat:"vīvere: leben", cornēlia:"Cornelia (Tochter eines Gegners Sullas)"}},
    {t:"Tum|K Sulla|S, vir crūdēlis, rem pūblicam regēbat|P.impf.", de:"Damals beherrschte Sulla, ein grausamer Mann, den Staat.", alt:["Damals beherrschte der Staat Sulla, einen grausamen Mann.","Damals wird Sulla, ein grausamer Mann, den Staat beherrschen."], why:["Subjekt ist Sulla (Nominativ). rem pūblicam ist Akkusativ, also Objekt.","regēbat: -ba- = Imperfekt, nicht Futur."], gl:{sulla:"Sulla: Diktator in Rom", crūdēlis:"grausam", rem:"rem pūblicam: den Staat", pūblicam:"rem pūblicam: den Staat"}},
    {t:"Is|S,D Caesarem monuit|P.perf: „Uxōrem tuam relinque!“", de:"Dieser ermahnte Caesar: „Verlass deine Frau!“", d:{q:"Wen meint Is?", o:["Sulla","Caesar","Cornelia"], a:0}, alt:["Caesar ermahnte ihn: „Verlass deine Frau!“","Dieser ermahnte Caesar: „Du hast deine Frau verlassen!“"], why:["Caesarem ist Akkusativ (Objekt); Subjekt ist Is = dieser (Sulla).","relinque ist ein Imperativ (Befehl): Verlass!"]},
    {t:"Sed|K Caesar|S respondit|P.perf: „Uxōrem meam nōn relinquam.“", de:"Aber Caesar antwortete: „Ich werde meine Frau nicht verlassen.“", alt:["Aber Caesar antwortet: „Meine Frau wird mich nicht verlassen.“","Aber Caesar antwortete: „Ich verließ meine Frau nicht.“"], why:["respondit ist Perfekt (Präsens wäre respondet). Und das Subjekt von relinquam ist „ich“.","relinquam ist Futur (kons. Konjugation, 1. Sg. auf -am): ich werde verlassen."]},
    {t:"Itaque|K ex urbe abiit|P.perf et diū in montibus latēbat.", de:"Deshalb ging er aus der Stadt weg und versteckte sich lange in den Bergen.", subj:"er (Caesar, steckt in abiit)", alt:["Deshalb wird er aus der Stadt weggehen und sich lange in den Bergen verstecken.","Trotzdem ging er aus der Stadt weg und versteckte sich lange in den Bergen."], why:["abiit ist Perfekt von abīre (wie iit von īre), kein Futur.","itaque heißt „deshalb, daher“, nicht „trotzdem“."], gl:{abiit:"abīre, abeō, abiī: weggehen", montibus:"mōns, montis m.: der Berg", latēbat:"latēre: sich verstecken"}},
    {t:"Tandem|K amīcī|S Sullae dīxērunt|P.perf: „Caesar adhūc iuvenis est; nōn iam perīculōsus erit.“", de:"Schließlich sagten Freunde Sullas: „Caesar ist noch jung; er wird nicht mehr gefährlich sein.“", alt:["Schließlich sagte Sulla den Freunden: „Caesar ist noch jung; er wird nicht mehr gefährlich sein.“","Schließlich sagten Freunde Sullas: „Caesar ist noch jung; er ist schon gefährlich.“"], why:["Sullae ist hier Genitiv (Freunde Sullas); Subjekt ist amīcī.","nōn iam = nicht mehr; erit ist Futur von esse: er wird sein."], gl:{adhūc:"noch", perīculōsus:"gefährlich", iuvenis:"jung, junger Mann"}},
    {t:"Sulla|S autem|K respondit|P.perf: „In hōc puerō multōs Mariōs videō!“", de:"Sulla aber antwortete: „In diesem Jungen sehe ich viele Mariusse!“", alt:["Sulla aber antwortete: „In jenem Jungen sah ich viele Mariusse!“","Sulla antwortete deshalb: „Viele Mariusse sehen diesen Jungen!“"], why:["hōc ist eine Form von hic = dieser; videō ist Präsens.","autem = aber; videō = ich sehe (1. Pers. Sg.), multōs Mariōs ist Akkusativ."], gl:{mariōs:"Marius: Sullas Todfeind. „Viele Mariusse“ = viele gefährliche Gegner"}},
    {t:"Tamen|K Caesar|S post mortem Sullae Rōmam redīre potuit|P.perf.", de:"Dennoch konnte Caesar nach Sullas Tod nach Rom zurückkehren.", alt:["Dennoch kann Caesar nach Sullas Tod nach Rom zurückkehren.","Dennoch konnte Sulla nach Caesars Tod nach Rom zurückkehren."], why:["potuit ist Perfekt von posse (Perfektstamm potu-).","Subjekt ist Caesar; Sullae ist Genitiv zu mortem (Sullas Tod)."], gl:{tamen:"dennoch", rōmam:"nach Rom"}},
   ],
   quiz:[{q:"Von wem behaupteten die Julier abzustammen?", o:["von Aeneas und der Göttin Venus","von Romulus und Remus","von Herkules","von Alexander dem Großen"], a:0},{q:"Was verlangte Sulla von Caesar?", o:["Er sollte sich von Cornelia trennen.","Er sollte Konsul werden.","Er sollte nach Gallien gehen.","Er sollte Piraten jagen."], a:0}]},

  {id:"piraten", n:2, place:"Insel Pharmacussa", year:"75 v. Chr.", title:"Gefangen bei den Piraten", pl:"pharmacussa", off:[0, 0],
   foe:"pirat", camp:["pron"], focus:"Pronomen is, ille, hic", skills:["pron","kw"], lessons:[18], code:"TALENTVM",
   fact:`<p>Auf dem Weg zur Insel <b>Rhodos</b>, wo er bei einem berühmten Redelehrer lernen will, wird Caesar von <b>Piraten</b> gefangen genommen. Sie fordern <b>20 Talente</b> Lösegeld. Caesar lacht sie aus: Er sei mindestens <b>50</b> wert!</p><p>Etwa 38 Tage lebt er bei ihnen, benimmt sich wie ihr Herr, liest ihnen seine Gedichte vor und droht, sie hinrichten zu lassen. Die Piraten halten das für einen Scherz. Nach seiner Freilassung kehrt er mit Schiffen zurück, fängt sie und hält sein Wort. (Diese Geschichte erzählt auch dein Lektionstext 18.)</p>`,
   intro:[["tiro","Wir segeln ins Jahr 75 vor Christus. Caesar ist auf dem Weg nach Rhodos, aber das Meer ist voller Piraten …"],["tiro","Bei diesem Abenteuer trainierst du die Pronomen is, ille und hic: Wer ist eigentlich gemeint, wenn da eum, eī oder illī steht?"],["pirat","Ein reicher Römer an Bord? Dafür gibt es Lösegeld! Mal sehen, ob du mir entkommst."]],
   text:[
    {t:"Caesar|S ad īnsulam Rhodum nāvigābat|P.impf; ibi enim|K ā magistrō praeclārō discere cupiēbat.", de:"Caesar segelte zur Insel Rhodos; dort wollte er nämlich bei einem berühmten Lehrer lernen.", alt:["Caesar segelte zur Insel Rhodos; dort wollte nämlich ein berühmter Lehrer lernen.","Caesar wird zur Insel Rhodos segeln; dort wollte er nämlich bei einem berühmten Lehrer lernen."], why:["Das Subjekt von cupiēbat ist weiterhin Caesar (er); ā magistrō = von / bei einem Lehrer.","nāvigābat: -ba- = Imperfekt, kein Futur."], gl:{īnsulam:"īnsula: die Insel", rhodum:"Rhodus: Rhodos (Insel)", ibi:"dort"}},
    {t:"Prope īnsulam Pharmacūssam pīrātae|S eum|D cēpērunt|P.perf.", de:"In der Nähe der Insel Pharmakussa nahmen Piraten ihn gefangen.", d:{q:"Wen meint eum?", o:["Caesar","den Lehrer","die Insel"], a:0}, alt:["In der Nähe der Insel Pharmakussa nahm er die Piraten gefangen.","In der Nähe der Insel Pharmakussa fangen Piraten ihn."], why:["pīrātae ist Nominativ Plural (Subjekt), eum ist Akkusativ (ihn).","cēpērunt ist Perfekt (-ērunt): nahmen gefangen."], gl:{īnsulam:"īnsula: die Insel", pharmacūssam:"Pharmacūssa: kleine Insel vor Kleinasien"}},
    {t:"Eī|S,D vīgintī talenta poposcērunt|P.perf; sed|K Caesar rīsit: „Quīnquāgintā vōbīs dabō!“", de:"Diese forderten zwanzig Talente; aber Caesar lachte: „Fünfzig werde ich euch geben!“", d:{q:"Was ist Eī hier?", o:["Nominativ Plural: diese / sie (die Piraten)","Dativ Singular: ihm","Genitiv Singular: dessen"], a:0}, alt:["Sie forderten zwanzig Talente; aber Caesar lachte: „Fünfzig habe ich euch gegeben!“","Sie gaben zwanzig Talente; aber Caesar lachte: „Fünfzig werde ich euch geben!“"], why:["dabō ist Futur von dare (-bō): ich werde geben.","poposcērunt kommt von poscere = fordern (Perfekt mit Reduplikation: poposcī)."], gl:{talenta:"talentum: Talent (sehr große Geldsumme)", rīsit:"rīdēre, rīdeō, rīsī: lachen"}},
    {t:"Deinde|K sociōs suōs in urbēs propinquās mīsit|P.perf; illī|D pecūniam collēgērunt.", de:"Dann schickte er seine Gefährten in benachbarte Städte; jene sammelten das Geld.", subj:"er (Caesar, steckt in mīsit)", d:{q:"Wer sind illī?", o:["Caesars Gefährten","die Piraten","die Städte"], a:0}, alt:["Dann schickten ihn seine Gefährten in benachbarte Städte; jene sammelten das Geld.","Dann schickte er seine Gefährten in benachbarte Städte; diese sammeln das Geld."], why:["sociōs ist Akkusativ (Objekt); das Subjekt (er = Caesar) steckt in mīsit.","collēgērunt ist Perfekt (-ērunt) von colligere: sie sammelten."]},
    {t:"Intereā|K Caesar|S cum pīrātīs vīvēbat|P.impf; cum dormīre cupiēbat, eōs|D tacēre iubēbat.", de:"Inzwischen lebte Caesar bei den Piraten; jedes Mal, wenn er schlafen wollte, befahl er ihnen zu schweigen.", d:{q:"Wen meint eōs?", o:["die Piraten","die Gefährten","die Gedichte"], a:0}, alt:["Inzwischen lebte Caesar bei den Piraten; als er schlafen wollte, befahlen sie ihm zu schweigen.","Inzwischen lebte Caesar mit den Piraten; weil er schlafen wollte, schwieg er."], why:["iubēbat ist 3. Pers. Sg. (er befahl); eōs = sie (Akk. Pl.) = die Piraten.","cum + Imperfekt = (jedes Mal) wenn; eōs tacēre iubēbat = er befahl ihnen zu schweigen."], gl:{vīvēbat:"vīvere: leben"}},
    {t:"Saepe|K eīs carmina sua recitābat|P.impf; eōs|D, quī ea nōn laudābant, barbarōs appellābat.", de:"Oft las er ihnen seine Gedichte vor; diejenigen, die sie nicht lobten, nannte er Barbaren.", subj:"er (Caesar, steckt in recitābat)", d:{q:"eōs, quī … bedeutet:", o:["diejenigen, die …","ihn, der …","jene Gedichte, die …"], a:0}, alt:["Oft lasen sie ihm ihre Gedichte vor; diejenigen, die sie nicht lobten, nannte er Barbaren.","Oft las er ihnen seine Gedichte vor; die Barbaren, die sie nicht lobten, nannten ihn so."], why:["recitābat ist 3. Pers. Sg.: er las vor; eīs = ihnen (Dat. Pl.).","barbarōs ist Akkusativ: jemanden etwas nennen (appellāre). Subjekt ist er (Caesar)."], gl:{saepe:"oft", barbarōs:"barbarus: der Barbar (Ungebildeter)"}},
    {t:"Ubī|K pecūnia solūta est, Caesar|S līberātus|P.perf est|P.perf.", de:"Sobald das Geld bezahlt worden war, wurde Caesar freigelassen.", alt:["Sobald das Geld bezahlt worden war, befreite Caesar die Piraten.","Weil das Geld bezahlt wird, wird Caesar befreit."], why:["līberātus est ist Passiv: Caesar wurde befreit, nicht er befreite.","ubī + Perfekt = sobald / als; solūta est und līberātus est sind Perfekt Passiv."], gl:{līberātus:"līberāre: befreien, freilassen", solūta:"solvere, solvō, solvī, solūtum: (be)zahlen"}},
    {t:"Brevī tempore ille|S,D nāvēs parāvit|P.perf, pīrātās cēpit eōsque suppliciō affēcit.", de:"In kurzer Zeit verschaffte sich jener Schiffe, fing die Piraten und ließ sie hinrichten.", d:{q:"Wen meint ille?", o:["Caesar","den Anführer der Piraten","Sulla"], a:0}, alt:["In kurzer Zeit verschafften sich die Piraten Schiffe und fingen jenen.","In kurzer Zeit verschaffte sich jener Schiffe, fing die Piraten und lobte sie."], why:["ille ist Nominativ Singular (Subjekt, = Caesar); pīrātās ist Akkusativ.","suppliciō afficere = mit der Todesstrafe versehen, also hinrichten."], gl:{brevī:"brevī tempore: in kurzer Zeit", eōsque:"eōs + -que: und sie"}},
   ],
   quiz:[{q:"Wie viel Lösegeld forderten die Piraten zuerst?", o:["20 Talente","50 Talente","100 Talente","nichts"], a:0},{q:"Was tat Caesar nach seiner Freilassung?", o:["Er fing die Piraten und ließ sie hinrichten.","Er wurde selbst Pirat.","Er segelte nach Gallien.","Er schenkte den Piraten Geld."], a:0}]},

  {id:"gades", n:3, place:"Gades in Hispanien", year:"69 v. Chr.", title:"Tränen vor Alexander", pl:"gades", off:[0, 0],
   foe:"waechter", camp:["haus"], focus:"Haus der Substantive + KNG", skills:["dekl","kng"], lessons:[5,6], code:"ALEXANDER",
   fact:`<p>Caesar beginnt die Ämterlaufbahn (<b>cursus honōrum</b>). Als <b>Quästor</b> (Finanzbeamter) arbeitet er in der Provinz <b>Hispania</b>, dem heutigen Spanien.</p><p>In der Stadt <b>Gades</b> (heute Cádiz) sieht er im Tempel des Herkules eine Statue <b>Alexanders des Großen</b>. Er seufzt: Alexander hatte in seinem Alter schon die Welt erobert, und er selbst noch nichts Großes vollbracht. Bald danach kehrt er nach Rom zurück, entschlossen, Geschichte zu schreiben.</p>`,
   intro:[["tiro","Jetzt geht es ans Ende der Welt: nach Gades in Hispanien. Caesar ist hier Quästor."],["tiro","In diesem Abschnitt räumst du das Haus der Substantive auf: Deklinationen bestimmen und Adjektive nach KNG zuordnen."],["waechter","Halt! Nur wer die Endungen beherrscht, betritt den Tempel des Herkules!"]],
   text:[
    {t:"Caesar|S quaestor in Hispāniam iit|P.perf.", de:"Caesar ging als Quästor nach Hispanien.", alt:["Caesar geht als Quästor nach Hispanien.","Der Quästor ging mit Caesar nach Hispanien."], why:["iit ist Perfekt von īre (eō, iī): er ging.","quaestor gehört als Beifügung zu Caesar (beide Nominativ): als Quästor."], gl:{quaestor:"Quästor (Beamter für die Staatskasse)", hispāniam:"Hispānia: Hispanien (Spanien)"}},
    {t:"In urbe Gādibus templum|S magnum Herculis erat|P.impf.", de:"In der Stadt Gades gab es einen großen Tempel des Herkules.", alt:["In der großen Stadt Gades war der Tempel des Herkules.","In der Stadt Gades war der große Herkules im Tempel."], why:["magnum passt nach KNG zu templum (n. Sg.), nicht zu urbe (Abl. Sg. f.).","Herculis ist Genitiv (des Herkules); Subjekt ist templum."], gl:{gādibus:"Gādēs, Gādium f. Pl.: Gades (heute Cádiz)", herculis:"Herculēs, Herculis m.: Herkules", templum:"templum: der Tempel"}},
    {t:"Ibi|K Caesar|S statuam pulchram Alexandrī Magnī cōnspexit|P.perf.", de:"Dort erblickte Caesar eine schöne Statue Alexanders des Großen.", alt:["Dort erblickte die schöne Statue Alexanders des Großen Caesar.","Dort erblickte Caesar Alexander den Großen und eine schöne Statue."], why:["statuam ist Akkusativ (Objekt); Subjekt ist Caesar.","Alexandrī Magnī ist Genitiv: die Statue Alexanders des Großen."], gl:{ibi:"dort", alexandrī:"Alexander Magnus: Alexander der Große (König, 4. Jh. v. Chr.)", magnī:"Alexander Magnus: Alexander der Große", cōnspexit:"cōnspicere, cōnspiciō, cōnspexī: erblicken"}},
    {t:"Ille|D rēx|S iam|K iuvenis multās terrās et magna rēgna vīcerat|P.plqpf.", de:"Jener König hatte schon als junger Mann viele Länder und große Königreiche besiegt.", d:{q:"Ille rēx meint …", o:["Alexander den Großen","Caesar","Herkules"], a:0}, alt:["Jener König besiegte schon als junger Mann viele Länder und große Königreiche.","Viele Länder und große Königreiche hatten jenen jungen König schon besiegt."], why:["vīcerat: Perfektstamm vīc- + -era- = Plusquamperfekt (hatte besiegt).","Ille rēx ist Nominativ (Subjekt); terrās und rēgna sind Akkusativ Plural (rēgna: Neutrum!)."], gl:{iuvenis:"(als) junger Mann", vīcerat:"vincere, vincō, vīcī: siegen, besiegen"}},
    {t:"Tum|K Caesar|S lacrimās nōn tenuit|P.perf: „Ego in hāc aetāte nūllum facinus praeclārum fēcī!“", de:"Da hielt Caesar die Tränen nicht zurück: „Ich habe in diesem Alter keine berühmte Tat vollbracht!“", alt:["Da hielt Caesar die Tränen nicht zurück: „Ich werde in diesem Alter keine berühmte Tat vollbringen!“","Da hielt Caesar die Tränen nicht zurück: „In diesem Alter hat keine berühmte Tat mich gemacht!“"], why:["fēcī ist Perfekt (Endung -ī): ich habe gemacht. Futur wäre faciam.","fēcī ist 1. Pers. Sg. (ich); nūllum facinus praeclārum ist Akkusativ (Neutrum: Nom. = Akk.)."], gl:{tenuit:"lacrimās tenēre: die Tränen zurückhalten", aetāte:"aetās, aetātis f.: das Alter", hāc:"hic, haec, hoc: dieser"}},
    {t:"Mox|K Rōmam rediit|P.perf, nam|K maiōra facinora facere cupiēbat.", kq:1, de:"Bald kehrte er nach Rom zurück, denn er wollte größere Taten vollbringen.", subj:"er (Caesar, steckt in rediit)", alt:["Bald kehrte er nach Rom zurück, obwohl er größere Taten vollbringen wollte.","Bald kehrt er nach Rom zurück, denn er will größere Taten vollbringen."], why:["nam = denn, nämlich (eine Begründung), nicht „obwohl“.","rediit ist Perfekt von redīre; cupiēbat ist Imperfekt."], gl:{maiōra:"größere (n. Pl.)", rōmam:"nach Rom", rediit:"redīre, redeō, rediī: zurückkehren"}},
   ],
   quiz:[{q:"Welches Amt hatte Caesar in Hispanien?", o:["Quästor","Konsul","Diktator","Kaiser"], a:0},{q:"Warum weinte Caesar vor der Statue?", o:["Alexander hatte in seinem Alter schon die Welt erobert.","Er vermisste Rom.","Die Statue war zerstört.","Er hatte eine Schlacht verloren."], a:0}]},

  {id:"forum", n:4, place:"Forum Romanum", year:"65–59 v. Chr.", title:"Spiele, Macht und ein strenger Gegner", pl:"roma", off:[66, 42],
   foe:"cato", camp:["pron"], focus:"Relativpronomen quī, quae, quod", skills:["rel","pron"], lessons:[16,17], code:"CONSVL",
   fact:`<p>Zurück in Rom veranstaltet Caesar prächtige <b>Spiele</b> und macht dafür riesige Schulden. Das Volk liebt ihn. 63 v. Chr. wird er <b>Pontifex maximus</b> (oberster Priester), 59 v. Chr. <b>Konsul</b>, das höchste Amt der Republik.</p><p>Mit den mächtigen Männern <b>Pompeius</b> (berühmter Feldherr) und <b>Crassus</b> (reichster Mann Roms) schließt er ein geheimes Bündnis, das „erste Triumvirat“. Sein schärfster Gegner im Senat ist der strenge <b>Cato</b> (du kennst ihn aus Lektion 17).</p>`,
   intro:[["tiro","Wir sind zurück in Rom, auf dem Forum Romanum. Caesar will nach oben, und er weiß, wie man das Volk begeistert."],["tiro","Hier geht es um Relativsätze: Auf welches Wort bezieht sich quī, quae, quod, und in welchem Kasus steht es?"],["cato","Ein Mann, der das Volk mit Spielen kauft, ist eine Gefahr für die Republik! Beweise mir, dass du sauber übersetzt!"]],
   text:[
    {t:"Caesar|S, quī|R glōriam cupiēbat, populō multa dōna dabat|P.impf.", de:"Caesar, der nach Ruhm strebte, gab dem Volk viele Geschenke.", d:{q:"Worauf bezieht sich quī?", o:["auf Caesar","auf populō","auf dōna"], a:0}, alt:["Caesar gab dem Volk, das nach Ruhm strebte, viele Geschenke.","Caesar, den der Ruhm begehrte, gab dem Volk viele Geschenke."], why:["quī ist maskulin Singular und bezieht sich auf Caesar, nicht auf populō.","quī ist Nominativ: der (Subjekt im Relativsatz); glōriam ist Akkusativ."], gl:{glōriam:"glōria: der Ruhm", populō:"populus: das Volk"}},
    {t:"Spectācula|S, quae|R is īnstituit, omnēs hominēs dēlectābant|P.impf.", de:"Die Spiele, die dieser veranstaltete, erfreuten alle Menschen.", d:{q:"quae bezieht sich auf …", o:["spectācula (n. Pl.)","hominēs (m. Pl.)","is (m. Sg.)"], a:0}, alt:["Die Spiele, die alle Menschen veranstalteten, erfreuten ihn.","Die Spiele, die dieser veranstaltet, werden alle Menschen erfreuen."], why:["is ist das Subjekt im Relativsatz (dieser = Caesar); omnēs hominēs ist Objekt zu dēlectābant.","īnstituit ist Perfekt, dēlectābant ist Imperfekt."], gl:{spectācula:"spectāculum: das Schauspiel; Pl.: die Spiele"}},
    {t:"Itaque|K populus|S eum, cuius|R audācia magna erat, cōnsulem fēcit|P.perf.", de:"Deshalb machte das Volk ihn, dessen Wagemut groß war, zum Konsul.", d:{q:"cuius heißt hier …", o:["dessen","welchem","den"], a:0}, alt:["Deshalb machte der Konsul das Volk, dessen Wagemut groß war, …","Trotzdem machte das Volk ihn, dessen Wagemut groß war, zum Konsul."], why:["populus ist Nominativ (Subjekt); eum (ihn) ist Objekt; cōnsulem heißt hier: zum Konsul.","itaque = deshalb (eine Folge), nicht trotzdem."], gl:{populus:"das Volk", cōnsulem:"cōnsul: der Konsul (höchstes Amt der Republik)"}},
    {t:"Caesar|S cum Pompēiō et Crassō, quibus|R magna potentia erat, foedus fēcit|P.perf.", de:"Caesar schloss mit Pompeius und Crassus, die große Macht besaßen, ein Bündnis.", d:{q:"quibus … erat bedeutet:", o:["die … besaßen (wörtlich: denen … war)","welche … waren","durch welche … war"], a:0}, alt:["Caesar schloss mit Pompeius und Crassus, denen er große Macht gab, ein Bündnis.","Caesar führte mit Pompeius und Crassus, die große Macht besaßen, einen Krieg."], why:["quibus magna potentia erat: Dativ des Besitzers, also: die große Macht hatten.","foedus facere = ein Bündnis (einen Vertrag) schließen."], gl:{pompēiō:"Pompēius: Pompeius (berühmter Feldherr)", crassō:"Crassus: Crassus (reichster Mann Roms)", potentia:"die Macht"}},
    {t:"Catō|S autem|K, vir gravis, quem|R nēmō terrēre poterat, Caesarem saepe reprehendēbat|P.impf.", de:"Cato aber, ein charakterfester Mann, den niemand erschrecken konnte, tadelte Caesar oft.", d:{q:"quem ist …", o:["Akkusativ und meint Cato: den","Nominativ: der","Akkusativ und meint Caesar"], a:0}, alt:["Cato aber, ein charakterfester Mann, der niemanden erschrecken konnte, tadelte Caesar oft.","Caesar aber tadelte Cato, einen charakterfesten Mann, oft."], why:["quem ist Akkusativ (den); das Subjekt im Relativsatz ist nēmō (niemand).","Catō ist Nominativ (Subjekt); Caesarem ist Akkusativ (Objekt)."], gl:{catō:"Catō: Cato (strenger Politiker, Gegner Caesars)", nēmō:"niemand", saepe:"oft"}},
    {t:"Sed|K ea|S, quae|R Catō dīcēbat, Caesarem nōn perturbābant|P.impf.", de:"Aber das, was Cato sagte, brachte Caesar nicht aus der Ruhe.", d:{q:"ea, quae … bedeutet:", o:["das, was …","sie, die …","diese Frau, die …"], a:0}, alt:["Aber Cato sagte das, was Caesar nicht verwirrte.","Aber das, was Cato sagte, verwirrte Caesar sehr."], why:["Das Prädikat des Hauptsatzes ist perturbābant; ea (das) ist sein Subjekt.","nōn = nicht. Genau lesen!"]},
   ],
   quiz:[{q:"Mit wem schloss Caesar das Bündnis (Triumvirat)?", o:["mit Pompeius und Crassus","mit Cato und Cicero","mit Brutus und Cassius","mit Sulla und Marius"], a:0},{q:"Welches Amt bekam Caesar 59 v. Chr.?", o:["Konsul","Quästor","Kaiser","König"], a:0}]},

  {id:"gallien", n:5, place:"Alesia in Gallien", year:"58–52 v. Chr.", title:"Krieg in Gallien", pl:"alesia", off:[0, 0],
   foe:"vercingetorix", camp:["pc"], focus:"Participium coniunctum", skills:["pc"], lessons:[11,12], code:"ALESIA",
   fact:`<p>Nach seinem Konsulat wird Caesar Statthalter in <b>Gallien</b>. Acht Jahre lang (58–51 v. Chr.) führt er Krieg und erobert ganz Gallien, das heutige Frankreich und Belgien. Darüber schreibt er selbst ein berühmtes Buch: <b>„Dē bellō Gallicō“</b>.</p><p>52 v. Chr. vereint der Gallier <b>Vercingetorix</b> viele Stämme zum Aufstand. Caesar schließt ihn in der Festung <b>Alesia</b> mit gewaltigen Belagerungsmauern ein. Vom Hunger besiegt, ergibt sich Vercingetorix. Er wird nach Rom gebracht und Jahre später hingerichtet.</p>`,
   intro:[["tiro","Gallien! Hier wird Caesar zum großen Feldherrn. Und hier lauert das schwierigste Thema der Kursarbeit: das Participium coniunctum."],["tiro","Keine Sorge: PPP finden, Bezugswort suchen, einklammern, Sinnrichtung wählen. Wir machen das Schritt für Schritt."],["vercingetorix","Die Gallier sind frei! Kein Römer wird uns besiegen, schon gar nicht einer, der Partizipien nicht erkennt!"]],
   text:[
    {t:"Caesar|S,B, ā senātū in Galliam missus|PC, multōs annōs bellum gessit|P.perf.", sinn:["temporal"], de:"Nachdem Caesar vom Senat nach Gallien geschickt worden war, führte er viele Jahre lang Krieg.", alt:["Caesar schickte den Senat nach Gallien und führte viele Jahre lang Krieg.","Nachdem Caesar vom Senat nach Gallien geschickt worden war, wird er viele Jahre lang Krieg führen."], why:["missus ist PPP, also passiv: Caesar wurde geschickt (ā senātū = vom Senat).","gessit ist Perfekt (gerō, gessī): er führte."], gl:{senātū:"senātus: der Senat (hier Abl.)", galliam:"Gallia: Gallien", gessit:"bellum gerere, gerō, gessī: Krieg führen", bellum:"bellum gerere: Krieg führen"}},
    {t:"Gallī|S,B, ā Rōmānīs saepe victī|PC, tamen|K nōn dēspērābant|P.impf.", sinn:["konzessiv"], de:"Obwohl die Gallier von den Römern oft besiegt worden waren, gaben sie dennoch die Hoffnung nicht auf.", alt:["Weil die Gallier die Römer oft besiegt hatten, gaben sie die Hoffnung nicht auf.","Nachdem die Gallier von den Römern oft besiegt worden waren, gaben sie die Hoffnung auf."], why:["victī ist PPP (passiv): Die Gallier waren besiegt worden. tamen (dennoch) zeigt: konzessiv, also obwohl.","nōn dēspērābant = sie gaben die Hoffnung nicht auf; tamen weist auf „obwohl“."], gl:{gallī:"Gallus: der Gallier", tamen:"dennoch", victī:"vincere, vincō, vīcī, victum: besiegen"}},
    {t:"Gallī|S,B, ā Vercingetorīge ad lībertātem incitātī|PC, arma cēpērunt|P.perf.", sinn:["temporal","kausal"], de:"Nachdem die Gallier von Vercingetorix zur Freiheit angefeuert worden waren, griffen sie zu den Waffen.", alt:["Die Gallier feuerten Vercingetorix zur Freiheit an und griffen zu den Waffen.","Obwohl die Gallier von Vercingetorix zur Freiheit angefeuert worden waren, griffen sie zu den Waffen."], why:["incitātī ist PPP (passiv): Die Gallier wurden angefeuert, von (ā) Vercingetorix.","Hier gibt es keinen Gegensatz: nicht konzessiv, sondern temporal oder kausal."], gl:{vercingetorīge:"Vercingetorīx, -īgis: Anführer der Gallier", arma:"arma capere: zu den Waffen greifen"}},
    {t:"Gallī|S,B, in oppidō Alesiā ā Caesare inclūsī|PC, cibum nōn iam|K habēbant|P.impf.", kq:0, sinn:["kausal","temporal"], de:"Weil die Gallier in der Stadt Alesia von Caesar eingeschlossen worden waren, hatten sie keine Nahrung mehr.", alt:["Weil die Gallier Caesar in der Stadt Alesia eingeschlossen hatten, hatten sie keine Nahrung mehr.","Weil die Gallier in der Stadt Alesia von Caesar eingeschlossen worden waren, hatten sie noch Nahrung."], why:["inclūsī ist Passiv: Die Gallier wurden eingeschlossen (ā Caesare = von Caesar).","nōn iam = nicht mehr!"], gl:{oppidō:"oppidum: die (befestigte) Stadt", alesiā:"Alesia: Festung in Gallien", inclūsī:"inclūdere, inclūdō, inclūsī, inclūsum: einschließen", cibum:"cibus: die Nahrung"}},
    {t:"Tandem|K Vercingetorīx|S,B, fame victus|PC, sē Caesarī trādidit|P.perf.", sinn:["kausal"], de:"Weil Vercingetorix vom Hunger besiegt worden war, ergab er sich schließlich Caesar.", alt:["Schließlich besiegte Vercingetorix den Hunger und ergab sich Caesar.","Obwohl Vercingetorix vom Hunger besiegt worden war, ergab er sich schließlich Caesar."], why:["victus ist PPP (passiv): Er war besiegt worden, und zwar vom Hunger (fame = Ablativ).","Der Hunger ist hier der Grund: kausal (weil), nicht konzessiv."], gl:{fame:"famēs, famis f.: der Hunger", trādidit:"sē trādere: sich ergeben"}},
    {t:"Vercingetorīx|S,B, Rōmam ductus|PC, multōs annōs in carcere manēbat|P.impf.", sinn:["temporal"], de:"Nachdem Vercingetorix nach Rom gebracht worden war, blieb er viele Jahre im Gefängnis.", alt:["Vercingetorix führte Caesar nach Rom und blieb viele Jahre im Gefängnis.","Obwohl Vercingetorix nach Rom gebracht worden war, blieb er viele Jahre im Gefängnis."], why:["ductus ist PPP (passiv): Er wurde geführt / gebracht.","Kein Gegensatz: Die Reihenfolge der Ereignisse spricht für temporal (nachdem)."], gl:{rōmam:"nach Rom", ductus:"dūcere, dūcō, dūxī, ductum: führen, bringen"}},
   ],
   quiz:[{q:"Wie heißt Caesars Buch über den Krieg in Gallien?", o:["Dē bellō Gallicō","Aeneis","Ab urbe conditā","Metamorphosen"], a:0},{q:"Wo ergab sich Vercingetorix?", o:["in Alesia","in Rom","in Gades","auf Rhodos"], a:0}]},

  {id:"rubikon", n:6, place:"Am Rubikon", year:"49 v. Chr.", title:"Der Würfel ist gefallen", pl:"rubico", off:[0, 0],
   foe:"pompeius", camp:["rsa","kw"], focus:"Relativer Satzanschluss + kleine Wörter", skills:["rsa","kw"], lessons:[13,14], code:"ALEA",
   fact:`<p>Caesars Erfolge machen dem Senat Angst. Auch sein früherer Partner <b>Pompeius</b> wendet sich gegen ihn. Der Senat befiehlt Caesar, sein Heer zu entlassen.</p><p>Im Januar 49 v. Chr. steht Caesar mit seinen Soldaten am <b>Rubikon</b>, dem Grenzfluss zwischen seiner Provinz und Italien. Mit Soldaten darf niemand ihn überschreiten. Caesar zögert, dann sagt er: <b>„Ālea iacta est“</b>, „Der Würfel ist geworfen“. Damit beginnt der <b>Bürgerkrieg</b>. Pompeius flieht aus Rom und wird 48 v. Chr. bei <b>Pharsalos</b> besiegt.</p>`,
   intro:[["tiro","Januar 49 vor Christus. Am Ufer eines kleinen Flusses fällt eine riesige Entscheidung."],["tiro","Hier trainierst du den relativen Satzanschluss und die kleinen Wörter. Wenn ein Satz mit Quod, Quī oder Cuius beginnt, denkst du ab jetzt an: dieser, diese, dies!"],["pompeius","Caesar, der Senat steht hinter mir! Wenn du den Fluss überschreitest, ist das Krieg!"]],
   text:[
    {t:"Senātus|S Caesarem mīlitēs suōs dīmittere iussit|P.perf.", de:"Der Senat befahl Caesar, seine Soldaten zu entlassen.", alt:["Caesar befahl dem Senat, seine Soldaten zu entlassen.","Der Senat befiehlt Caesar, seine Soldaten zu entlassen."], why:["Senātus ist Nominativ (Subjekt); Caesarem ist Akkusativ.","iussit ist Perfekt von iubēre (iussī)."], gl:{senātus:"der Senat", mīlitēs:"mīles, mīlitis m.: der Soldat", dīmittere:"entlassen"}},
    {t:"Quod|RS Caesar|S facere nōluit|P.perf.", rs:{o:["Dies","Weil","Welches?"], a:0}, de:"Dies wollte Caesar nicht tun.", alt:["Weil Caesar es nicht tun wollte.","Das, was Caesar tat, wollte er nicht."], why:["Quod am Satzanfang nach einem Punkt, ohne Hauptsatz und als Objekt zu facere: relativer Satzanschluss = Dies.","Quod … facere nōluit: Dies wollte er nicht tun. Es gibt hier nur ein Prädikat."], gl:{nōluit:"nōlle, nōlō, nōluī: nicht wollen"}},
    {t:"Itaque|K cum mīlitibus ad flūmen Rubicōnem accessit|P.perf.", de:"Deshalb rückte er mit den Soldaten an den Fluss Rubikon heran.", subj:"er (Caesar, steckt in accessit)", alt:["Trotzdem rückte er mit den Soldaten an den Fluss Rubikon heran.","Deshalb wichen die Soldaten mit ihm vom Fluss Rubikon zurück."], why:["itaque = deshalb, daher.","accessit kommt von accēdere = sich nähern, herankommen. Subjekt ist er (Caesar)."], gl:{mīlitibus:"mīles, mīlitis m.: der Soldat", rubicōnem:"Rubicō, -ōnis m.: Rubikon, Grenzfluss zwischen Gallien und Italien"}},
    {t:"Quod|RS flūmen|S fīnis prōvinciae erat|P.impf; nam|K lēge nēmō cum mīlitibus id trānsīre dēbēbat.", rs:{o:["Dieser (Fluss)","Weil (der Fluss)","Welcher (Fluss)?"], a:0}, kq:0, de:"Dieser Fluss war die Grenze der Provinz; denn nach dem Gesetz durfte niemand ihn mit Soldaten überschreiten.", alt:["Weil der Fluss die Grenze der Provinz war, durfte niemand ihn mit Soldaten überschreiten.","Dieser Fluss war die Grenze der Provinz; denn nach dem Gesetz musste jeder ihn mit Soldaten überschreiten."], why:["Quod flūmen: Quod ist eine Form von quī und gehört zu flūmen, also „dieser Fluss“ (Satzanschluss), nicht „weil“.","nēmō … dēbēbat = niemand durfte (nōn dēbēre = nicht dürfen)."], gl:{lēge:"lēx, lēgis f.: das Gesetz; lēge: nach dem Gesetz", trānsīre:"überschreiten", nēmō:"niemand", fīnis:"das Ende, hier: die Grenze", mīlitibus:"mīles: der Soldat"}},
    {t:"Diū|K Caesar|S dubitābat|P.impf; tum dīxit: „Ālea iacta est!“ et flūmen trānsiit.", de:"Lange zögerte Caesar; dann sagte er: „Der Würfel ist geworfen!“ und überschritt den Fluss.", alt:["Lange zögerte Caesar nicht; dann sagte er: „Der Würfel ist geworfen!“ und überschritt den Fluss.","Bald zögerte Caesar; dann sagte er: „Der Würfel wird geworfen!“ und überschritt den Fluss."], why:["Im Satz steht kein nōn: dubitābat = er zögerte.","diū = lange; iacta est ist Perfekt Passiv: ist geworfen (worden)."], gl:{ālea:"der Würfel", iacta:"iacere, iaciō, iēcī, iactum: werfen", trānsiit:"trānsīre, trānseō, trānsiī: überschreiten"}},
    {t:"Cuius|RS audāciam ubī|K Pompēius|S cōgnōvit, statim ex urbe fūgit|P.perf.", rs:{o:["dessen (= Caesars)","Wessen?","weil"], a:0}, de:"Sobald Pompeius dessen Wagemut erkannte, floh er sofort aus der Stadt.", alt:["Pompeius, dessen Wagemut Caesar erkannte, floh sofort aus der Stadt.","Sobald Pompeius dessen Wagemut erkannte, floh er langsam in die Stadt."], why:["Cuius am Satzanfang ist ein relativer Satzanschluss: dessen (= Caesars). Subjekt von cōgnōvit ist Pompeius.","statim = sofort; ex urbe = aus der Stadt."], gl:{pompēius:"Pompeius: jetzt Caesars Gegner", fūgit:"fugere, fugiō, fūgī: fliehen", statim:"sofort", ubī:"sobald"}},
    {t:"Quī|RS,S mox sine proeliō Rōmam intrāvit|P.perf.", rs:{o:["Dieser (= Caesar)","Welcher?","Wer?"], a:0}, de:"Dieser zog bald ohne Kampf in Rom ein.", alt:["Wer zog bald ohne Kampf in Rom ein?","Dieser zog bald mit einem Kampf in Rom ein."], why:["Vor Quī steht ein Punkt und am Ende kein Fragezeichen: Satzanschluss = Dieser.","sine + Abl. = ohne."], gl:{proeliō:"proelium: der Kampf, die Schlacht", intrāvit:"intrāre: betreten, (in etwas) einziehen", rōmam:"nach Rom"}},
   ],
   quiz:[{q:"Was sagte Caesar am Rubikon?", o:["Ālea iacta est.","Venī, vīdī, vīcī.","Et tū, Brūte?","Carpe diem."], a:0},{q:"Was begann mit dem Überschreiten des Rubikon?", o:["der Bürgerkrieg gegen Pompeius","der Krieg in Gallien","die Piratenjagd","die Gründung Roms"], a:0}]},
];

/* ---------- Endkampf: Die Iden des März ---------- */
const BOSS = {id:"iden", n:7, place:"Rom, Curia des Pompeius", year:"15. März 44 v. Chr.", title:"Die Iden des März", pl:"roma", off:[0, 0], code:"IDVS",
  fact:`<p>Nach dem Sieg im Bürgerkrieg (und einem Abstecher zu <b>Kleopatra</b> nach Ägypten) ist Caesar der mächtigste Mann der Welt. Über einen schnellen Sieg meldet er nach Rom: <b>„Venī, vīdī, vīcī.“</b> Er reformiert den Kalender (der Monat <b>Juli</b> trägt seinen Namen) und wird 44 v. Chr. <b>Diktator auf Lebenszeit</b>.</p><p>Viele Senatoren fürchten, dass er König werden will. Am <b>15. März 44 v. Chr.</b>, den <b>Iden des März</b>, wird Caesar in der Curia des Pompeius von Verschwörern um <b>Brutus</b> und <b>Cassius</b> mit 23 Dolchstichen ermordet. Sein Name lebt weiter: Aus „Caesar“ werden die Wörter <b>Kaiser</b> und <b>Zar</b>.</p>`,
  intro:[["tiro","15. März 44 vor Christus. Ein Grieche hat uns einen Brief zugesteckt: eine Warnung an Caesar! Aber vor der Curia stehen die Verschwörer."],["tiro","Drei Gegner, drei Runden: Casca prüft deine Formen, Cassius deine Satzanalyse, und Brutus … Brutus willst du nur mit einer perfekten Übersetzung schlagen."],["brutus","Du willst Caesar warnen? Dann musst du an uns vorbei. Und wir sind sehr gut in Latein."]],
  phases:[{foe:"casca", name:"Casca", kind:"forms", hp:100, sub:"Wortgefecht um Formen: Tempora, Pronomen, Endungen"},{foe:"cassius", name:"Cassius", kind:"analysis", hp:100, sub:"Satzanalyse: PC, Relativsätze, Satzanschluss"},{foe:"brutus", name:"Brutus", kind:"letter", hp:100, sub:"Übersetze die Warnung an Caesar"}],
  letter:[
    {t:"Caesar, cavē|P.imp Brūtum, cavē Cassium!", subj:"du (Caesar wird angesprochen)", de:"Caesar, hüte dich vor Brutus, hüte dich vor Cassius!", alt:["Caesar hütet sich vor Brutus und Cassius.","Brutus, hüte dich vor Caesar und Cassius!"], why:["cavē ist ein Imperativ (Befehl): Hüte dich!","Caesar ist hier angesprochen (Vokativ); Brūtum ist Akkusativ."], gl:{cavē:"cavēre (+ Akk.): sich hüten vor", brūtum:"Brūtus: Brutus", cassium:"Cassius"}},
    {t:"Hī|S virī, quōs|R amīcōs tuōs putās, tē occīdere cupiunt|P.praes.", d:{q:"quōs bezieht sich auf …", o:["virī (die Männer)","amīcōs","tē (dich)"], a:0}, de:"Diese Männer, die du für deine Freunde hältst, wollen dich töten.", alt:["Diese Männer, die dich für ihren Freund halten, willst du töten.","Diese Männer, die du für deine Freunde hieltest, wollten dich töten."], why:["Subjekt ist Hī virī; cupiunt ist 3. Pers. Pl.; tē ist Akkusativ (dich).","putās und cupiunt sind Präsens."], gl:{putās:"putāre: halten für, glauben", virī:"vir: der Mann"}},
    {t:"Quī|RS,S gladiōs sub togīs occultātōs in cūriam portābunt|P.fut.", rs:{o:["Diese","Welche?","Weil"], a:0}, de:"Diese werden Schwerter, unter den Togen versteckt, in die Curia tragen.", alt:["Diese trugen Schwerter, unter den Togen versteckt, in die Curia.","Welche Schwerter werden sie unter den Togen verstecken?"], why:["portābunt: -bu- = Futur (sie werden tragen).","Quī am Satzanfang nach einem Punkt: Satzanschluss (Diese); es gibt kein Fragezeichen."], gl:{gladiōs:"gladius: das Schwert", togīs:"toga: die Toga", cūriam:"cūria: das Senatsgebäude"}},
    {t:"Nōlī|P.imp hodiē|K in senātum īre, aliter perībis!", subj:"du (Caesar)", de:"Geh heute nicht in den Senat, sonst wirst du umkommen!", alt:["Du gehst heute nicht in den Senat, sonst kommst du um!","Geh heute in den Senat, sonst wirst du umkommen!"], why:["nōlī + Infinitiv = Verbot: Geh nicht!","nōlī īre = geh nicht!; perībis ist Futur von perīre."], gl:{hodiē:"heute", senātum:"senātus: der Senat", aliter:"sonst", perībis:"perīre, pereō, periī: umkommen"}},
  ],
  outro:[["tiro","Geschafft! Du hast die Warnung übersetzt und Brutus besiegt!"],["caesar","Ein Brief? Ich lese ihn später. Jetzt ruft der Senat."],["tiro","Tja. Genau so war es wirklich: Caesar hat die Warnung nie gelesen. Die Geschichte kannst du nicht ändern."],["tiro","Aber deine Kursarbeit schon! Du hast alles geschafft, was auf der Checkliste steht. Venī, vīdī, vertī: Ich kam, ich sah, ich übersetzte!"]],
};

/* ---------- Satz-Labor: zusätzliche Übungssätze ---------- */
const BANK = [
  {t:"Pīrātae|S,B, ā Caesare captī|PC, in carcerem ductī|P.perf sunt|P.perf.", sinn:["temporal"], de:"Nachdem die Piraten von Caesar gefangen genommen worden waren, wurden sie ins Gefängnis gebracht.", alt:["Die Piraten nahmen Caesar gefangen und brachten ihn ins Gefängnis.","Obwohl die Piraten von Caesar gefangen genommen worden waren, wurden sie ins Gefängnis gebracht."], why:["captī ist PPP (passiv); ā Caesare = von Caesar.","Hier gibt es keinen Gegensatz: nicht konzessiv, sondern temporal."], top:"pc"},
  {t:"Mīlitēs|S,B, ab hostibus terrītī|PC, tamen|K nōn fūgērunt|P.perf.", sinn:["konzessiv"], de:"Obwohl die Soldaten von den Feinden erschreckt worden waren, flohen sie dennoch nicht.", alt:["Weil die Soldaten von den Feinden erschreckt worden waren, flohen sie nicht.","Die Soldaten erschreckten die Feinde und flohen dennoch nicht."], why:["tamen (dennoch) zeigt den Gegensatz: konzessiv (obwohl).","terrītī ist PPP (passiv): Sie wurden erschreckt."], gl:{mīlitēs:"mīles, mīlitis m.: der Soldat", hostibus:"hostis: der Feind"}, top:"pc"},
  {t:"Puella|S,B, ā mātre vocāta|PC, statim|K domum properāvit|P.perf.", sinn:["temporal"], de:"Nachdem das Mädchen von der Mutter gerufen worden war, eilte es sofort nach Hause.", alt:["Das Mädchen rief die Mutter und eilte sofort nach Hause.","Obwohl das Mädchen von der Mutter gerufen worden war, eilte es sofort nach Hause."], why:["vocāta ist PPP (passiv): Sie wurde gerufen.","Hier gibt es keinen Gegensatz: temporal."], gl:{puella:"das Mädchen", mātre:"māter, mātris f.: die Mutter"}, top:"pc"},
  {t:"Rōmānī|S urbem|B, ab hostibus dēlētam|PC, iterum aedificāvērunt|P.perf.", sinn:["temporal"], de:"Die Römer bauten die Stadt, nachdem sie von den Feinden zerstört worden war, wieder auf.", alt:["Die Römer zerstörten die Stadt der Feinde und bauten sie wieder auf.","Die Feinde bauten die Stadt, die von den Römern zerstört worden war, wieder auf."], why:["dēlētam ist PPP (passiv) und gehört nach KNG zu urbem: die Stadt war zerstört worden.","Subjekt ist Rōmānī; ab hostibus = von den Feinden."], gl:{iterum:"wieder", aedificāvērunt:"aedificāre: bauen", hostibus:"hostis: der Feind"}, top:"pc"},
  {t:"Aenēās|S,B, ā deīs monitus|PC, Trōiam relīquit|P.perf.", sinn:["kausal","temporal"], de:"Weil Aeneas von den Göttern ermahnt worden war, verließ er Troja.", alt:["Aeneas ermahnte die Götter und verließ Troja.","Obwohl Aeneas von den Göttern ermahnt worden war, verließ er Troja."], why:["monitus ist PPP (passiv): Aeneas wurde ermahnt, von (ā) den Göttern.","Kein Gegensatz: kausal oder temporal."], gl:{deīs:"deus: der Gott"}, top:"pc"},
  {ctx:"Caesar pīrātās cēpit.", t:"Quōs|RS statim|K suppliciō affēcit|P.perf.", rs:{o:["Diese (die Piraten)","Welche?","Weil"], a:0}, subj:"er (Caesar)", de:"Diese ließ er sofort hinrichten.", alt:["Welche ließ er sofort hinrichten?","Diese ließen ihn sofort hinrichten."], why:["Satzanschluss nach einem Punkt, kein Fragesatz: Quōs = Diese.","Quōs ist Akkusativ (Objekt); Subjekt ist er (Caesar)."], top:"rsa"},
  {ctx:"In forō statua magna stābat.", t:"Quam|RS multī hominēs|S spectābant|P.impf.", rs:{o:["Diese (Statue)","Wie!","Welche?"], a:0}, de:"Diese betrachteten viele Menschen.", alt:["Diese betrachtete viele Menschen.","Wie viele Menschen betrachteten sie!"], why:["Quam ist Akkusativ (Objekt); Subjekt ist multī hominēs (Plural!).","Quam bezieht sich auf statua: diese (Statue)."], gl:{stābat:"stāre: stehen"}, top:"rsa"},
  {ctx:"Vercingetorīx dux Gallōrum erat.", t:"Cuius|RS virtūtem etiam|K Rōmānī|S laudābant|P.impf.", rs:{o:["Dessen","Wessen?","Weil"], a:0}, de:"Dessen Tapferkeit lobten sogar die Römer.", alt:["Wessen Tapferkeit lobten auch die Römer?","Seine Tapferkeit lobte die Römer."], why:["Satzanschluss (kein Fragezeichen): Cuius = dessen.","Rōmānī ist Nominativ Plural (Subjekt): die Römer lobten."], top:"rsa"},
  {ctx:"Cornēlia epistulam scrīpsit.", t:"Quae|RS ubī|K in urbe lēcta est, omnēs|S rīsērunt|P.perf.", rs:{o:["dieser (Brief)","diese (Cornelia)","welche?"], a:0}, de:"Sobald dieser Brief in der Stadt gelesen worden war, lachten alle.", alt:["Sobald diese (Cornelia) in der Stadt las, lachten alle.","Sobald dieser Brief in der Stadt gelesen worden war, lachte niemand."], why:["lēcta est ist Passiv (wurde gelesen), also meint Quae den Brief (epistula, f.), nicht Cornelia.","omnēs = alle."], gl:{epistulam:"epistula: der Brief", lēcta:"legere, legō, lēgī, lēctum: lesen", rīsērunt:"rīdēre, rīdeō, rīsī: lachen"}, top:"rsa"},
  {t:"Pīrātae|S, quī|R Caesarem cēperant, pecūniam poscēbant|P.impf.", d:{q:"quī bezieht sich auf …", o:["pīrātae","Caesarem","pecūniam"], a:0}, de:"Die Piraten, die Caesar gefangen genommen hatten, forderten Geld.", alt:["Die Piraten, die Caesar gefangen genommen hatte, forderten Geld.","Die Piraten, die Caesar gefangen nehmen, forderten Geld."], why:["quī ist Nominativ Plural (die Piraten sind Subjekt im Relativsatz); Caesarem ist Akkusativ.","cēperant: Plusquamperfekt (-era-): hatten gefangen genommen."], top:"rel"},
  {t:"Caesar|S amīcōs vocāvit|P.perf et eīs|D pecūniam dedit|P.perf.", d:{q:"Was ist eīs hier?", o:["Dativ Plural: ihnen (den Freunden)","Nominativ Plural: diese","Dativ Singular: ihm"], a:0}, de:"Caesar rief die Freunde und gab ihnen Geld.", alt:["Caesar rief die Freunde, und sie gaben ihm Geld.","Caesar rief die Freunde und gab ihr Geld aus."], why:["dedit ist 3. Pers. Sg.: er gab; eīs = ihnen.","eīs = ihnen (Dativ Plural), kein Possessivpronomen."], top:"pron"},
  {t:"Illa|D nāvis|S celeris erat|P.impf, haec tarda.", d:{q:"haec meint …", o:["ein anderes Schiff (nāvis)","Caesar","die Piraten"], a:0}, de:"Jenes Schiff war schnell, dieses langsam.", alt:["Jenes Schiff war schnell, dieses auch.","Dieses Schiff war schnell, jenes langsam."], why:["haec tarda: dieses (war) langsam.","illa = jene(s), haec = diese(s)."], gl:{tarda:"tardus: langsam"}, top:"pron"},
  {t:"Caesar|S ipse ad pīrātās nāvigāvit|P.perf; nam|K eōs|D pūnīre cupiēbat.", d:{q:"Wen meint eōs?", o:["die Piraten","Caesar","die Schiffe"], a:0}, de:"Caesar selbst segelte zu den Piraten; denn er wollte sie bestrafen.", alt:["Caesar selbst segelte zu den Piraten; denn sie wollten ihn bestrafen.","Caesar selbst segelte zu den Piraten; deshalb wollte er sie bestrafen."], why:["cupiēbat ist 3. Pers. Sg. (er wollte); eōs = sie (Akk.).","nam = denn (eine Begründung), nicht deshalb."], top:"pron"},
  {t:"Ubī|K Caesar Rōmam vēnit, populus|S eum laetus salūtāvit|P.perf.", de:"Sobald Caesar nach Rom kam, begrüßte ihn das Volk fröhlich.", alt:["Sobald Caesar nach Rom kommt, begrüßt ihn das Volk fröhlich.","Sobald Caesar nach Rom kam, begrüßte er das Volk fröhlich."], why:["vēnit (langes ē) und salūtāvit sind Perfekt.","populus ist Nominativ (Subjekt), eum ist Akkusativ (ihn)."], gl:{laetus:"froh, fröhlich", populus:"das Volk", rōmam:"nach Rom"}, top:"tempus"},
  {t:"Crās|K Caesar|S cum mīlitibus ex urbe ībit|P.fut.", de:"Morgen wird Caesar mit den Soldaten aus der Stadt gehen.", alt:["Morgen ging Caesar mit den Soldaten aus der Stadt.","Gestern ging Caesar mit den Soldaten aus der Stadt."], why:["ībit ist Futur von īre (-bi-).","crās = morgen; ībit = er wird gehen."], gl:{crās:"morgen", mīlitibus:"mīles: der Soldat"}, top:"tempus"},
  {t:"Anteā|K Caesar|S pecūniam nōn habuerat|P.plqpf; nunc dīves erat.", de:"Vorher hatte Caesar kein Geld gehabt; jetzt war er reich.", alt:["Vorher hat Caesar kein Geld; jetzt war er reich.","Vorher hatte Caesar viel Geld gehabt; jetzt war er reich."], why:["habuerat: Perfektstamm habu- + -era- = Plusquamperfekt.","nōn = nicht / kein."], top:"tempus"},
  {t:"Pīrātae|S Caesarem nōn terrēre potuērunt|P.perf.", de:"Die Piraten konnten Caesar nicht erschrecken.", alt:["Caesar konnte die Piraten nicht erschrecken.","Die Piraten können Caesar nicht erschrecken."], why:["Pīrātae ist Nominativ Plural: Subjekt.","potuērunt ist Perfekt von posse."], top:"tempus"},
  {t:"Tum|K Caesar|S neque|K pīrātās neque mortem timēbat|P.impf.", de:"Damals fürchtete Caesar weder die Piraten noch den Tod.", alt:["Damals fürchtete Caesar die Piraten und nicht den Tod.","Damals fürchteten die Piraten weder Caesar noch den Tod."], why:["neque … neque = weder … noch.","Caesar ist Nominativ (Subjekt); timēbat ist 3. Pers. Sg."], top:"kw"},
  {t:"Dum|K Caesar|S dormiēbat|P.impf, pīrātae tacēbant.", de:"Während Caesar schlief, schwiegen die Piraten.", alt:["Weil Caesar schlief, schwiegen die Piraten.","Während Caesar schläft, schwiegen die Piraten."], why:["dum = während, solange.","dormiēbat: -ba- = Imperfekt."], top:"kw"},
];

/* ---------- Probe-Kursarbeit ---------- */
const EXAM = {
  title:"Probe-Kursarbeit: Caesar in Ägypten",
  intro:"Nach dem Sieg bei Pharsalos verfolgt Caesar seinen Gegner Pompeius bis nach Ägypten. Dort herrschen der junge König Ptolemaios und seine Schwester Kleopatra.",
  text:[
    {la:"Pompēius, ā Caesare victus, in Aegyptum fūgit.", de:"Nachdem Pompeius von Caesar besiegt worden war, floh er nach Ägypten.", chk:["victus als PC aufgelöst (nachdem / weil … besiegt worden war)","ā Caesare = von Caesar","fūgit im Präteritum: floh"]},
    {la:"Ibi autem ā mīlitibus rēgis Ptolemaeī occīsus est.", de:"Dort aber wurde er von den Soldaten des Königs Ptolemaios getötet.", chk:["occīsus est als Passiv: wurde getötet","rēgis Ptolemaeī als Genitiv: des Königs Ptolemaios"]},
    {la:"Cuius caput Caesarī, quī paulō post Alexandrīam vēnit, mōnstrātum est.", de:"Dessen Kopf wurde Caesar, der wenig später nach Alexandria kam, gezeigt.", chk:["Cuius als Satzanschluss: dessen","Relativsatz quī … vēnit: der … kam","mōnstrātum est als Passiv: wurde gezeigt"]},
    {la:"Quod ubī Caesar vīdit, lacrimās nōn tenuit; nam Pompēius quondam amīcus eius fuerat.", de:"Sobald Caesar dies sah, hielt er die Tränen nicht zurück; denn Pompeius war einst sein Freund gewesen.", chk:["Quod als Satzanschluss: dies","ubī = sobald, als","fuerat als Plusquamperfekt: war gewesen","eius = sein"]},
    {la:"Deinde Caesar Cleopatram, sorōrem rēgis, cōgnōvit.", de:"Dann lernte Caesar Kleopatra, die Schwester des Königs, kennen.", chk:["deinde = dann, hierauf","sorōrem rēgis als Beifügung zu Kleopatra","cōgnōvit: lernte kennen / erfuhr"]},
    {la:"Quae, fēmina pulchra et audāx, Caesarī placuit.", de:"Diese, eine schöne und wagemutige Frau, gefiel Caesar.", chk:["Quae als Satzanschluss: diese","Caesarī als Dativ: gefiel Caesar (nicht: Caesar gefiel)"]},
    {la:"Itaque Caesar, amōre captus, Cleopatram rēgīnam Aegyptī fēcit.", de:"Deshalb machte Caesar, weil er von Liebe ergriffen worden war, Kleopatra zur Königin Ägyptens.", chk:["itaque = deshalb","captus als PC aufgelöst (weil … ergriffen worden war)","rēgīnam … fēcit: zur Königin machen"]},
  ],
  gl:{"Aegyptus, -ī f.":"Ägypten","Ptolemaeus":"Ptolemaios (König von Ägypten)","caput, capitis n.":"der Kopf","Alexandrīa":"Alexandria (Hauptstadt Ägyptens)","soror, sorōris f.":"die Schwester","fēmina":"die Frau","placēre, placeō (+ Dat.)":"gefallen","rēgīna":"die Königin","mōnstrāre":"zeigen"},
  tasks:[
    {q:"Bestimme das Tempus von <b>fuerat</b> (Satz 4).", o:["Plusquamperfekt","Perfekt","Imperfekt","Futur"], a:0, p:1},
    {q:"Bestimme das Tempus von <b>vēnit</b> (Satz 3).", o:["Perfekt","Präsens","Imperfekt","Futur"], a:0, p:1},
    {q:"<b>occīsus est</b> (Satz 2) ist …", o:["Perfekt Passiv: er wurde getötet","Präsens Aktiv: er tötet","Plusquamperfekt: er hatte getötet","Futur: er wird getötet"], a:0, p:1},
    {q:"Satz 7: Auf welches Wort bezieht sich das PPP <b>captus</b>?", o:["Caesar","amōre","Cleopatram","rēgīnam"], a:0, p:1},
    {q:"Satz 7: Welche Sinnrichtung passt am besten zu <b>amōre captus</b>?", o:["kausal: weil er von Liebe ergriffen worden war","konzessiv: obwohl er von Liebe ergriffen worden war","temporal: während er liebte"], a:0, p:1},
    {q:"Satz 1: Welche Sinnrichtung passt zu <b>ā Caesare victus</b>?", o:["temporal oder kausal: nachdem / weil er besiegt worden war","konzessiv: obwohl er besiegt worden war","Er besiegte Caesar."], a:0, p:1},
    {q:"Wie übersetzt du <b>Cuius</b> am Anfang von Satz 3?", o:["Dessen (Pompeius' Kopf)","Wessen?","Weil","Welcher"], a:0, p:1},
    {q:"<b>Quae</b> in Satz 6 ist …", o:["ein relativer Satzanschluss: Diese (Kleopatra)","ein Fragewort: Welche?","eine Subjunktion: weil","ein Relativpronomen zu rēgis"], a:0, p:1},
    {q:"Worauf bezieht sich <b>eius</b> in Satz 4?", o:["auf Caesar (sein Freund)","auf Pompeius","auf den König","auf Kleopatra"], a:0, p:1},
    {q:"Was bedeutet <b>nam</b>?", o:["denn, nämlich","deshalb","obwohl","danach"], a:0, p:1},
    {q:"Was bedeutet <b>itaque</b>?", o:["deshalb, daher","dennoch","inzwischen","sogar"], a:0, p:1},
    {q:"Hintergrund: Was sagte Caesar am Rubikon?", o:["Ālea iacta est.","Venī, vīdī, vīcī.","Et tū, Brūte?","Rōma aeterna"], a:0, p:1},
    {q:"Hintergrund: An welchem Tag wurde Caesar ermordet?", o:["an den Iden des März 44 v. Chr.","am 1. Januar 49 v. Chr.","am 13. Juli 100 v. Chr.","im Jahr 52 v. Chr. in Alesia"], a:0, p:1},
    {q:"Hintergrund: Welches Amt hatte Caesar zuletzt?", o:["Diktator auf Lebenszeit","König","Quästor","Kaiser von Ägypten"], a:0, p:1},
  ],
};

/* ---------- Caesar-Wissen (Hintergrund, Checkliste Nr. 7) ---------- */
const TIMELINE = [
  ["100 v. Chr.","Geburt in Rom (13. Juli); Familie der Julier, angeblich Nachkommen von Aeneas und Venus"],
  ["82 v. Chr.","Streit mit dem Diktator Sulla: Caesar trennt sich nicht von Cornelia und flieht"],
  ["75 v. Chr.","Von Piraten gefangen; er lässt sie später hinrichten"],
  ["69 v. Chr.","Quästor in Hispanien; Tränen vor der Statue Alexanders des Großen"],
  ["63 v. Chr.","Pontifex maximus (oberster Priester)"],
  ["60 v. Chr.","Bündnis mit Pompeius und Crassus (erstes Triumvirat)"],
  ["59 v. Chr.","Konsul"],
  ["58–51 v. Chr.","Eroberung Galliens; Buch „Dē bellō Gallicō“; 52: Sieg über Vercingetorix bei Alesia"],
  ["49 v. Chr.","Überschreitung des Rubikon („Ālea iacta est“), Beginn des Bürgerkriegs"],
  ["48 v. Chr.","Sieg über Pompeius bei Pharsalos; Pompeius wird in Ägypten getötet; Kleopatra"],
  ["47 v. Chr.","Blitzsieg in Kleinasien: „Venī, vīdī, vīcī“"],
  ["46/45 v. Chr.","Kalenderreform (Julianischer Kalender, Monat Juli)"],
  ["44 v. Chr.","Diktator auf Lebenszeit; an den Iden des März (15. März) von Brutus, Cassius und anderen ermordet"],
];
const CAESAR_Q = [
  {q:"In welchem Jahr wurde Caesar geboren?", o:["100 v. Chr.","44 v. Chr.","753 v. Chr.","1 n. Chr."], a:0},
  {q:"Von wem behauptete Caesars Familie abzustammen?", o:["von Aeneas und Venus","von Romulus und Remus","von Herkules","von Alexander dem Großen"], a:0},
  {q:"Wer nahm den jungen Caesar gefangen?", o:["Piraten","Gallier","Germanen","Ägypter"], a:0},
  {q:"Welches Amt hatte Caesar in Hispanien?", o:["Quästor","Konsul","Diktator","Pontifex maximus"], a:0},
  {q:"Mit wem schloss Caesar 60 v. Chr. ein Bündnis?", o:["mit Pompeius und Crassus","mit Brutus und Cassius","mit Cato und Cicero","mit Sulla und Marius"], a:0},
  {q:"Wann war Caesar Konsul?", o:["59 v. Chr.","100 v. Chr.","44 n. Chr.","75 v. Chr."], a:0},
  {q:"Welches Gebiet eroberte Caesar 58–51 v. Chr.?", o:["Gallien","Germanien","Ägypten","Britannien vollständig"], a:0},
  {q:"Wer war der Anführer der Gallier bei Alesia?", o:["Vercingetorix","Asterix","Arminius","Hannibal"], a:0},
  {q:"Was bedeutet „Ālea iacta est“?", o:["Der Würfel ist geworfen.","Ich kam, sah und siegte.","Auch du, Brutus?","Nutze den Tag."], a:0},
  {q:"Welcher Fluss war die Grenze, die Caesar 49 v. Chr. überschritt?", o:["der Rubikon","der Tiber","der Rhein","der Nil"], a:0},
  {q:"Was meldete Caesar nach einem schnellen Sieg 47 v. Chr.?", o:["Venī, vīdī, vīcī.","Ālea iacta est.","Carpe diem.","Senātus populusque Rōmānus"], a:0},
  {q:"Welche ägyptische Königin war mit Caesar verbunden?", o:["Kleopatra","Nofretete","Hatschepsut","Dido"], a:0},
  {q:"Welcher Monat ist nach Caesar benannt?", o:["Juli","August","März","Januar"], a:0},
  {q:"Wann wurde Caesar ermordet?", o:["an den Iden des März 44 v. Chr.","am 13. Juli 100 v. Chr.","49 v. Chr. am Rubikon","52 v. Chr. in Alesia"], a:0},
  {q:"Wer gehörte zu den Anführern der Verschwörung?", o:["Brutus und Cassius","Pompeius und Crassus","Cato und Sulla","Vercingetorix und Kleopatra"], a:0},
  {q:"Welche Wörter stammen von „Caesar“ ab?", o:["Kaiser und Zar","König und Prinz","Konsul und Senator","Diktator und Tyrann"], a:0},
  {q:"Welches Amt hatte Caesar am Ende seines Lebens?", o:["Diktator auf Lebenszeit","König von Rom","Quästor","Volkstribun"], a:0},
  {q:"Wie heißt Caesars Buch über den Gallischen Krieg?", o:["Dē bellō Gallicō","Ab urbe conditā","Aeneis","Dē rē pūblicā"], a:0},
];

/* ---------- Relativpronomen (Lückensätze) ---------- */
const REL_ITEMS = [
  {s:"Caesar, ___ pīrātae cēperant, rīsit.", a:"quem", o:["quem","quī","cuius","quod"], ex:"Bezugswort Caesar: m. Sg.; im Relativsatz ist es Objekt (die Piraten hatten ihn gefangen): Akkusativ, also quem."},
  {s:"Pīrātae, ___ Caesarem cēperant, rīdēbant.", a:"quī", o:["quī","quōs","quae","quibus"], ex:"Bezugswort pīrātae: m. Pl.; im Relativsatz Subjekt: Nominativ, also quī."},
  {s:"Urbs, ___ Caesar intrāvit, Rōma erat.", a:"quam", o:["quam","quae","quem","quod"], ex:"Bezugswort urbs: f. Sg.; im Relativsatz Objekt (Caesar betrat sie): Akkusativ, also quam."},
  {s:"Dōna, ___ Caesar dabat, populum dēlectābant.", a:"quae", o:["quae","quōs","quās","quod"], ex:"Bezugswort dōna: n. Pl.; Objekt im Relativsatz: Akkusativ n. Pl., also quae (Neutrum-Regel!)."},
  {s:"Catō, ___ verba gravia erant, Caesarem reprehendēbat.", a:"cuius", o:["cuius","quī","quem","cui"], ex:"Bezugswort Catō: m. Sg.; die Worte gehören ihm: Genitiv, also cuius (dessen)."},
  {s:"Amīcī, ___ Caesar pecūniam dedit, gaudēbant.", a:"quibus", o:["quibus","quōrum","quōs","quī"], ex:"Bezugswort amīcī: m. Pl.; Caesar gab ihnen Geld: Dativ Pl., also quibus."},
  {s:"Flūmen, ___ Caesar trānsiit, Rubicō appellābātur.", a:"quod", o:["quod","quem","quae","quī"], ex:"Bezugswort flūmen: n. Sg.; Objekt im Relativsatz: Akkusativ n. Sg., also quod."},
  {s:"Fēmina, ___ Caesar amābat, Cleopatra erat.", a:"quam", o:["quam","quae","cuius","quem"], ex:"Bezugswort fēmina: f. Sg.; Objekt im Relativsatz: Akkusativ, also quam."},
  {s:"Mīlitēs, ___ dux Caesar erat, fortiter pugnābant.", a:"quōrum", o:["quōrum","quī","quōs","quibus"], ex:"Bezugswort mīlitēs: m. Pl.; Caesar war ihr Anführer: Genitiv Pl., also quōrum (deren)."},
  {s:"Gallī, ___ Caesar vīcit, lībertātem āmīsērunt.", a:"quōs", o:["quōs","quī","quās","quōrum"], ex:"Bezugswort Gallī: m. Pl.; Objekt im Relativsatz: Akkusativ Pl., also quōs."},
  {s:"Statua, ___ in templō erat, Alexandrum mōnstrābat.", a:"quae", o:["quae","quam","quod","cuius"], ex:"Bezugswort statua: f. Sg.; im Relativsatz Subjekt: Nominativ, also quae."},
  {s:"Nāvēs, ___ pīrātae habēbant, celerēs erant.", a:"quās", o:["quās","quae","quōs","quibus"], ex:"Bezugswort nāvēs: f. Pl.; Objekt im Relativsatz: Akkusativ f. Pl., also quās."},
];

/* ---------- Satzanschluss oder Relativsatz? ---------- */
const RSA_ITEMS = [
  {s:"Caesar pīrātās cēpit. <b>Quōs</b> statim pūnīvit.", q:"Wie übersetzt du Quōs?", o:["Diese","Welche?","die (Relativsatz)","Weil"], a:0, ex:"Neuer Satz nach dem Punkt, beginnt mit einer Form von quī: Satzanschluss, also „Diese“."},
  {s:"Caesar pīrātās, <b>quōs</b> cēperat, pūnīvit.", q:"Was ist quōs hier?", o:["Relativpronomen: die","Satzanschluss: Diese","Fragewort: Welche?","Subjunktion: weil"], a:0, ex:"quōs hängt an pīrātās im selben Satz: ein ganz normaler Relativsatz."},
  {s:"Senātus Caesarem exercitum dīmittere iussit. <b>Quod</b> Caesar nōn fēcit.", q:"Wie übersetzt du Quod?", o:["Dies","Weil","Das (Relativsatz)","Welches?"], a:0, ex:"Quod ist Objekt zu fēcit und beginnt einen neuen Satz: Satzanschluss, also „Dies“."},
  {s:"Caesar gaudēbat, <b>quod</b> pīrātās cēperat.", q:"Was bedeutet quod hier?", o:["weil","dies","das","welches"], a:0, ex:"quod leitet hier einen Nebensatz mit eigenem Subjekt und Objekt ein und begründet: „weil“."},
  {s:"Pompēius in Aegyptum fūgit. <b>Cuius</b> caput Caesarī mōnstrātum est.", q:"Wie übersetzt du Cuius?", o:["Dessen","Wessen?","Weil","Welcher"], a:0, ex:"Satzanschluss im Genitiv: Dessen (Pompeius') Kopf …"},
  {s:"Cleopatra rēgīna erat. <b>Quae</b> Caesarī placuit.", q:"Wie übersetzt du Quae?", o:["Diese","Welche?","die (Relativsatz)","Weil"], a:0, ex:"Satzanschluss (Nom. Sg. f.): Diese gefiel Caesar."},
  {s:"Mīlitēs ad flūmen vēnērunt. <b>Quibus</b> Caesar signum dedit.", q:"Wie übersetzt du Quibus?", o:["Diesen","Mit welchen?","Weil","Denen (Relativsatz)"], a:0, ex:"Satzanschluss im Dativ Plural: Diesen gab Caesar das Zeichen."},
  {s:"Vīdistīne virum, <b>quem</b> Caesar laudāvit?", q:"Was ist quem hier?", o:["Relativpronomen: den","Satzanschluss: Diesen","Fragewort: Wen?","Subjunktion"], a:0, ex:"quem hängt an virum im selben Satz: Relativsatz („den Caesar lobte“)."},
  {s:"Brūtus Caesarem occīdit. <b>Quod</b> facinus omnēs terruit.", q:"Wie übersetzt du Quod facinus?", o:["Diese Tat","Weil die Tat","Welche Tat?","Die Tat, die"], a:0, ex:"Quod steht vor einem Substantiv (facinus, n.) und gehört dazu: „diese Tat“."},
  {s:"Gallī in oppidō erant. <b>Quī</b> cibum nōn iam habēbant.", q:"Wie übersetzt du Quī?", o:["Diese","Wer?","Welcher?","die (Relativsatz)"], a:0, ex:"Satzanschluss im Nominativ Plural: Diese hatten keine Nahrung mehr."},
];

/* ---------- PC: Sinnrichtung in kurzen Sätzen ---------- */
const PC_ITEMS = [
  {s:"Caesar, ā pīrātīs captus, tamen rīdēbat.", a:"konzessiv", ex:"tamen (dennoch) zeigt den Gegensatz: Obwohl Caesar gefangen genommen worden war, lachte er dennoch."},
  {s:"Gallī, ā Caesare inclūsī, cibum nōn habēbant.", a:"kausal", ex:"Die Einschließung ist der Grund: Weil die Gallier eingeschlossen worden waren, …"},
  {s:"Caesar, Rōmam reductus, ā populō salūtātus est.", a:"temporal", ex:"Zeitliche Abfolge: Nachdem Caesar nach Rom zurückgeführt worden war, wurde er begrüßt."},
  {s:"Mīlitēs, ab hostibus terrītī, fūgērunt.", a:"kausal", ex:"Der Schrecken ist der Grund für die Flucht: Weil sie erschreckt worden waren, flohen sie."},
  {s:"Puer, ā magistrō monitus, tamen nōn tacuit.", a:"konzessiv", ex:"tamen: Obwohl der Junge ermahnt worden war, schwieg er dennoch nicht."},
  {s:"Vercingetorīx, Rōmam ductus, in carcere manēbat.", a:"temporal", ex:"Erst wurde er nach Rom gebracht, dann blieb er im Gefängnis: temporal (nachdem)."},
  {s:"Pīrātae, ā Caesare victī, suppliciō affectī sunt.", a:"temporal", ex:"Zeitliche Abfolge: Nachdem die Piraten besiegt worden waren, wurden sie hingerichtet."},
  {s:"Cleopatra, ā frātre expulsa, Caesarem adiit.", a:"kausal", ex:"Die Vertreibung ist der Grund: Weil Kleopatra von ihrem Bruder vertrieben worden war, wandte sie sich an Caesar. (expellere: vertreiben)"},
  {s:"Aenēās, ā Graecīs victus, tamen nōn dēspērāvit.", a:"konzessiv", ex:"tamen zeigt den Gegensatz: Obwohl Aeneas besiegt worden war, verzweifelte er dennoch nicht."},
  {s:"Urbs, ā Rōmānīs dēlēta, nōn iam erat.", a:"kausal", ex:"Weil die Stadt zerstört worden war, gab es sie nicht mehr."},
];

/* ---------- Tiros Tipps (für Ladebildschirme und den Helfer) ---------- */
const TIPS = [
  "Prädikat zuerst! Es verrät dir Person, Numerus und Tempus.",
  "-ba- = Imperfekt, -era- = Plusquamperfekt. Diese beiden Kennzeichen sitzen in der Mitte des Wortes.",
  "Futur bei mittere: mittam, mittēs, mittet. Das -e- ist hier kein Präsens!",
  "Ein PPP ist passiv und vorzeitig: „… worden war“.",
  "tamen im Hauptsatz? Dann ist das PC fast sicher konzessiv (obwohl).",
  "Satz beginnt nach einem Punkt mit Quī, Quae, Quod? Satzanschluss: dieser, diese, dies.",
  "nōn iam = nicht mehr. iam allein = schon.",
  "Neutrum-Regel: Nominativ = Akkusativ, Plural auf -a.",
  "eius = sein / ihr (nicht reflexiv), suus = sein / ihr (reflexiv, zurück zum Subjekt).",
  "Lateinisches Perfekt in einer Erzählung: deutsches Präteritum.",
];

# VENI · VIDI · VERTI

**Ich kam, ich sah, ich übersetzte.** Ein Latein-Lernspiel für die 2. Kursarbeit in Klasse 9 (Lehrwerk *Pontes*, Lektionen 3–6, 11–14, 16–18). Gebaut fürs iPad (Safari), läuft aber in jedem Browser.

**Spielen:** https://nb-gsn.github.io/LateinKlasse9/ (sobald GitHub Pages eingeschaltet ist, siehe unten)

![QR-Code zum Spiel](qr-veni-vidi-verti.jpg)

## Worum es geht

Der Spieler reist mit seinem Coach **Tiro** (Ciceros Schreiber) durch Caesars Leben. Jede Station ist ein Thema der Checkliste:

| Station | Ereignis | Schwerpunkt | Vokabeln |
|---|---|---|---|
| 1 Rom, 82 v. Chr. | Caesar trotzt Sulla | Tempora + esse, posse, īre | L3, L4 |
| 2 Pharmacussa, 75 v. Chr. | Gefangen bei den Piraten | Pronomen is, ille, hic | L18 |
| 3 Gades, 69 v. Chr. | Tränen vor Alexander | Haus der Substantive, KNG | L5, L6 |
| 4 Forum Romanum, 65–59 v. Chr. | Spiele, Macht, Cato | Relativpronomen quī, quae, quod | L16, L17 |
| 5 Alesia, 58–52 v. Chr. | Krieg in Gallien | Participium coniunctum + Sinnrichtungen | L11, L12 |
| 6 Rubikon, 49 v. Chr. | Ālea iacta est | Relativer Satzanschluss + kleine Wörter | L13, L14 |
| Endkampf | Iden des März 44 v. Chr. | Casca (Formen), Cassius (Satzanalyse), Brutus (Brief übersetzen) | alle |

Jede Station: **Camp-Lektion** (falls noch nicht gemacht) → **Briefing** zu Caesars Leben → **Vokabel-Runde** → **Training** → **Übersetzungs-Werkstatt** (ganzer lateinischer Text, Satz für Satz) → **Wortgefecht** gegen den Gegner der Station (richtige Antworten bringen die Waage auf deine Seite). Für jede Station gibt es einen **Legionsadler**, mit den Adlern wächst die Ausrüstung der Spielfigur bis zum Triumphzug. Wählbar sind die Modi *Lehrling* (Auswahl, viele Hilfen) und *Profi* (selbst übersetzen, Formen eintippen, goldener Lorbeer).

## Bausteine

- **Übersetzungs-Camp:** sieben kurze Module (Satz-Knacker-Methode in 5 Schritten, kleine Wörter, Tempora, Haus der Substantive, Pronomen, PC, Satzanschluss) mit Mini-Check.
- **Übersetzungs-Werkstatt:** Jeder Satz wird geführt geknackt: Signalwort antippen und übersetzen → Prädikat antippen, Tempus bestimmen → Subjekt finden (oder „steckt im Prädikat“) → PPP und Bezugswort antippen, Klammer, Sinnrichtung wählen → Pronomen/Relativpronomen zuordnen → Übersetzung wählen bzw. im Profi-Modus selbst schreiben. Mit gestufter Hilfe und Vokabelhilfe.
- **Lateinhelfer** (Knopf „Hilfe“ unten rechts, überall): Methode, kleine Wörter, Tempus-Kennzeichen, Haus der Substantive, Pronomen-Tabellen, PC-Rezept, Satzanschluss, Caesar-Zeitleiste, Tipps. Öffnet sich passend zur aktuellen Aufgabe.
- **Übungsplatz (Schwächentraining):** Schwächen-Mix nach dem eigenen Lernstand, Rache-Runde (falsch beantwortete Aufgaben kommen zurück, bis sie zweimal richtig waren), Training pro Bereich, Satz-Labor, Auf Papier übersetzen mit Selbstcheck, Vokabeltrainer (Karteikasten), Kleine-Wörter-Sprint, Caesar-Quiz.
- **Probe-Kursarbeit:** neuer Text (Caesar in Ägypten) auf Papier übersetzen, Selbstcheck mit Musterlösung, dazu 14 Aufgaben, 34 Punkte.
- **Fahrplan mit Coach:** Kursarbeitstermin beim Start eintragen (oder „weiß ich noch nicht“). Tiro verteilt Stationen, Training, Papier-Übersetzungen und die Probe-Kursarbeit auf die Tage und gibt jeden Tag einen **Tagesbefehl**.
- **Elternbereich:** Lernzeit, Trefferquote, Bereiche (sicher / wackelig / Baustelle), Stationen, Fehlerliste, Fazit. Einstellungen für Name, Termin, Modus, Ton, Sicherungscode.

Alle 371 Vokabeln der relevanten Lektionen sind im Spiel. Die lateinischen Übungstexte zu Caesar wurden für das Spiel geschrieben und nutzen nur Grammatik bis Lektion 18 (kein Konjunktiv, kein PPA, kein Ablativus absolutus).

## GitHub Pages einschalten

Im Repository: **Settings → Pages → Source: „Deploy from a branch“**, Branch auswählen (den Branch mit der `index.html`), Ordner `/ (root)`, **Save**. Nach ein bis zwei Minuten ist das Spiel unter der Adresse oben erreichbar.

## Auf dem iPad als App

Seite in Safari öffnen → Teilen-Symbol → **„Zum Home-Bildschirm“**. Achtung: Die Home-Bildschirm-App hat einen eigenen Speicher. Vorher im Menü unter *Einstellungen* den Sicherungscode erzeugen und in der App auf dem Startbildschirm einfügen.

## Spielstand

Der Spielstand liegt nur im Browser (localStorage, Schlüssel `veni-vidi-verti-v1`). Es gibt kein Konto, keine Anmeldung und keine Datenübertragung. Zum Gerätewechsel dient der Sicherungscode; außerdem bekommt man nach jeder Station einen Freischalt-Code.

## Aufbau

```
index.html          fertiges Spiel (eine Datei, wird gebaut)
src/                Quelltext
  vocab.js          Vokabeln L3–6, 11–14, 16–18
  mapdata.js        Karte (Küstenlinien und Flüsse: Natural Earth, gemeinfrei)
  content.js        Camp, Stationen, Texte, Endkampf, Satz-Labor, Probe-Kursarbeit
  grammar.js        Formen-Maschine und Aufgaben-Generatoren
  core.js           Spielstand, Lernstand, Töne, Oberflächen-Bausteine
  art.js            Figuren, Symbole, Szenen, Karte (SVG; Bilder aus img/ haben Vorrang)
  sentence.js       Übersetzungs-Werkstatt
  play.js           Fragen, Dialoge, Wortgefechte, Stationen, Camp, Endkampf
  train.js          Übungsplatz, Vokabeltrainer, Satz-Labor, Papier, Probe-Kursarbeit
  hub.js            Start, Karte, Menü, Lateinhelfer, Fahrplan, Elternbereich
  style.css, head.html, build.js
img/                Bilder im Graphic-Novel-Stil (WebP: p-*.webp Porträts, p-player0–3 Spielfigur, Hintergründe,
                    pergament, tafel). build.js bettet sie ein; fehlt ein Bild, bleibt die SVG-Szene.
data/vocab.txt      Vokabelliste als Text (Lektion | Latein | Angaben | Deutsch)
icons/, manifest.webmanifest   App-Symbol fürs iPad
qr-veni-vidi-verti.jpg         QR-Poster zum Ausdrucken
```

Bauen: `node src/build.js` (erzeugt `index.html`).

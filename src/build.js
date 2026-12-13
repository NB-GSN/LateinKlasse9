// Baut das Spiel als eine einzige HTML-Datei aus den Quelldateien in src/.
// Aufruf: node src/build.js   ->   index.html (für GitHub Pages und zum Offline-Spielen)
const fs = require("fs");
const path = require("path");
const src = p => fs.readFileSync(path.join(__dirname, p), "utf8");
const FILES = ["vocab.js", "mapdata.js", "content.js", "grammar.js", "core.js", "art.js", "sentence.js", "play.js", "train.js", "hub.js"];
const html = '<!doctype html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n' +
  '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' +
  src("head.html").replace("</style>", src("style.css") + "</style>") +
  '\n</head>\n<body>\n<main id="app" lang="de"></main>\n<script>\n"use strict";\n' +
  FILES.map(f => "/* ===== " + f + " ===== */\n" + src(f)).join("\n") +
  "\nboot();\n</script>\n</body>\n</html>\n";
fs.writeFileSync(path.join(__dirname, "..", "index.html"), html);
console.log("gebaut: index.html (" + Math.round(html.length / 1024) + " KB)");

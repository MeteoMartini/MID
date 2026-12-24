# Hotfix: Ortsleiste verdeckt Zeithorizonte

Basis v0.9.85.665 (`1022008a`). Auszug aus #1331, eigenständig veröffentlichbar. Keine Fachlogik, Warnkriterien, Datenautoritäten, Workflows, Budgets oder CI-Planer geändert.

| Fehler in .665 | Ursache | Lösung |
|---|---|---|
| Ortsleiste verdeckt „Ab jetzt / 7 T / 14 T / 46 T / Saison“ | Zwei getrennte Leisten; die Reiter laufen unter die fixierte Ortsleiste | Eine gemeinsame Leiste mit Ort und Reitern |
| Inhalt scheint über der Leiste durch | Fläche erst unterhalb der Statusleiste | Deckende Fläche von Rand zu Rand bis unter die Statusleiste |
| Sprungziele enden hinter der Leiste | Feste Abstände ohne Bezug zur Leistenhöhe | Gemessene Höhe `--mid-context-bar` in den vorhandenen Abständen |
| Suche und Knöpfe fehlen im Handy-Browser ohne installierte App | Kopf-Raster ohne Favoritenzeile | Favoritenzeile ergänzt |

`src/design-recoding/ContextBar.module.css` ist alleiniger Stil-Eigentümer; 55 frühere CSS-Regeln sind entfernt. Die Overflow-Regel für das Fixieren und der seitliche Safe-Area-Abstand bleiben erhalten.

Prüfung: `scripts/verify-context-bar-browser.mjs` (40 Fälle, 320 bis 1440 px, hell/dunkel, beide Designs, mit/ohne Statusleiste). Im Draft-Lauf wird nur der Quelltext geprüft. Echte Geräte, VoiceOver, WidgetKit und native Builds: n/a.

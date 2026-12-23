# Kopfleiste und Ortskontext

Stand 23.12.2026. Folgepaket zu #1329, darauf gestapelt. Keine Fachlogik, Schwellen, Warnkriterien, Datenautoritäten, Workflows, Budgets oder CI-Planer geändert.

## Behobene Fehler (in v0.9.85.661 nachgestellt)

| Fehler | Ursache | Lösung |
|---|---|---|
| Ortsleiste verdeckt die Zeithorizonte | Zwei getrennt fixierte Leisten: Ort bei 0 px, Reiter bei 12 px und darunter liegend | Eine Leiste, die beides enthält |
| Inhalt scheint über der Leiste durch | Fixiert erst unterhalb der Statusleiste, Bereich darüber offen | Deckende Fläche von Rand zu Rand bis unter die Statusleiste |
| Warnlage überdeckt den Ortsnamen | Rund 100 konkurrierende Regeln in 14 Dateien | Ein Stil-Eigentümer mit Umbruch statt fester Spalten |
| Suche und Knöpfe fehlen auf dem Handy im Browser | Kopf-Raster ohne installierte App hatte keine Favoritenzeile; Ersatzspalten schrumpften auf 0 px | Favoritenzeile ergänzt |
| Aktiver Favorit links abgeschnitten | Zentriert, obwohl breiter als der Platz | Beginnt am Anfang |

## Aufbau

- `SelectedPlaceBar` enthält Ort und, im Prognosebereich, die Zeithorizonte. Die Höhe ändert sich beim Fixieren nicht.
- Die gemessene Höhe steht als `--mid-context-bar` bereit. `scroll-padding-top` am Dokument ersetzt 27 einzelne Sprungabstände; Fokus und Sprungziele landen immer unter der Leiste (WCAG 2.2, 2.4.11). Weitere fixierte Umschalter und der Offline-Hinweis setzen darunter an.
- Ab 700 px Breite stehen Ort und Horizonte in einer Zeile. Die Beschriftung lautet „46 Tage“ statt „46 T“; unter 360 px bleibt die Kurzform sichtbar, der Vorlesename ist vollständig.
- Der Ortsname stand bis zu dreimal untereinander. Ist die Leiste sichtbar, bleibt die Überschrift nur für Vorleseprogramme erhalten.

## Abbau

252 CSS-Regeln (rund 32 KB) und eine dauerhaft ausgeblendete zweite Fassung der Niederschlags-, Gewitter- und Starkregenkarten im Ortskopf entfernt. Mehrere Tests bewachten nur diese unsichtbare Fassung und prüfen jetzt die sichtbaren Karten.

## Prüfung

`scripts/verify-context-bar-browser.mjs`: 40 Fälle (320 bis 1440 px, hoch und quer, hell und dunkel, beide Designs, mit und ohne Statusleisten-Bereich). Der volle CI-Lauf führt sie über `test-modern-forecast-horizon-viewport` aus. Der Draft-Lauf setzt `GITHUB_ACTIONS=false` und prüft dort nur den Quelltext; die 40 Fälle sind bisher lokal belegt. Echte Geräte, VoiceOver, WidgetKit und native Builds sind nicht geprüft.

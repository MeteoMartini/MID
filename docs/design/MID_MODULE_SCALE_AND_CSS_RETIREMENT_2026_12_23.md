# Gemeinsame Skala für R3–R11 und Abbau unerreichbarer Styles

Stand 23.12.2026. Aufbau auf Stable v0.9.85.661 (`1a8f81887b015f5d399fc46e2cc618f71b98bbc4`, enthält #1316). Keine Fachlogik, Schwellen, Warnkriterien, Datenautoritäten, Workflows, Budgets oder CI-Planer geändert.

## Gemessener Ausgangszustand

Echte App im Browser mit kontrollierten Beispieldaten, 390 px, Touch, Profi-Ansicht. „Klein“ sind Texte unter 11 px.

| Bereich | klein vorher | klein nachher | Schriftstile vorher | nachher |
|---|---:|---:|---:|---:|
| Warnungen | 4 | 0 | 14 | 6 |
| Extremwetter-Ausblick | 10 | 0 | 22 | 9 |
| 46-Tage-Trend | 16 | 0 | 17 | 13 |
| Bergwetter | 336 | 0 | 33 | 10 |
| Wassersport | 5 | 0 | 15 | 4 |
| Reiseplaner | 2 | 0 | 13 | 7 |
| Eventplaner | 6 | 0 | 11 | 5 |
| Prognosegüte | 40 | 0 | 16 | 5 |
| Meine Orte | 29 | 0 | 8 | 7 |

Im Widget-Bereich betreffen die verbliebenen kleinen Texte die Exportvorschau; deren Geometrie bleibt unverändert.
Im Klima-Jahresverlauf nutzen die Beschriftungen auf dem Smartphone rund 10 px statt 4 px.

## Änderungen

- **Skala:** 0,75 / 0,875 / 1 / 1,25 rem an den vorhandenen CSS-Eigentümern. Keine neue Schicht. App-weite Mikro-Tokens auf 12 px angehoben, bewusst in px: Eine Umstellung auf rem ließ bei 200 % Text das Ensemble-Popover überlaufen.
- **R3:** Spurnamen und Achsenwerte im 24-h-Diagramm 10 px, ohne Überdeckung. Prozentachse nicht mehr abgeschnitten. Warnschwelle in Textfarbe; die Linie trägt weiter die Warnfarbe.
- **R6:** Amtliche Warnkarte linksbündig, graue Fläche entfernt, die amtliche Stufenfarbe trägt seit der gemeinsamen Warnkarte (Folgepaket) die Kartenkante. Doppelter Rahmen und Titel im Extremwetter-Ausblick entfernt.
- **R7:** Monatsauswahl über die volle Breite. Monatswerte auf dem Smartphone als Text unter dem Diagramm.
- **R8:** Messwert größer als seine Erläuterung. Doppelte Titel entfernt.
- **R9:** Datum und Uhrzeiten überlappen auf dem Smartphone nicht mehr. Reisedaten im gemeinsamen Eingabestil.
- **R10/R11:** Schriftskala, 44-px-Ziele im Widget-Editor, gestapelte Beschriftung.

## Unerreichbare Styles

Eine Klasse gilt als unerreichbar, wenn sie weder im App-Quelltext noch in `index.html` oder `public/` vorkommt und zu keinem dynamisch gebildeten Klassennamen passt. Klassen aus MapLibre, Recharts und Lucide sind ausgenommen. Bei `:is()` muss jeder Zweig unerreichbar sein.

Entfernt: 2821 Regeln, rund 375 KB Quelltext, vor allem die abgelöste 7-/14-Tage-Kartenansicht und der frühere Kopfbereich (`.hero.current-compact`). Zwölf Ansichten waren vor und nach dem Abbau pixelidentisch.

| Start-CSS | v0.9.85.660 | v0.9.85.661 (#1316) | hier |
|---|---:|---:|---:|
| roh | 1 749 894 | 1 734 324 | 1 373 152 |
| gzip | 248 526 | 247 018 | 200 401 |

`test-module-css-consolidation-0985170` rekonstruiert die Vorgängerquellen weiter exakt: Die Umkehrung liegt digest-gebunden in `scripts/fixtures/unreachable-css-retirement-20261223.json.gz.base64`.

## Regressionen

Sechs Tests entfallen, weil sie nur die entfernte 7-/14-Tage-Kartenansicht festschrieben:
`fourteen-day-confidence-no-clipping-097879`, `fourteen-day-orientation-layout-09642`, `fourteen-day-replit-fluid-grid-098593`, `mid-18-2-5-14d-confidence-layout-098587`, `seven-day-landscape-density-09632`, `seven-day-orientation-layout-09640`.
Rund 80 weitere Tests verlieren nur Textvergleiche zu entfernten Regeln; ihre übrigen Prüfungen bleiben. Die Auswahl hält die festen Tauschpaare des CI-Planers gültig, der Planer ist unverändert (1098 statt 1104 Regressionen).

Neu: `tests/unit/module-type-scale.test.ts` hält die Untergrenze von 12 px.

## Offen

Die Bereiche R6–R11 folgen jetzt einer Skala. Warnkarte, Modulkopf und Bereichsreiter liefert das Folgepaket `MID_SHARED_WARNING_CARD_AND_MODULE_HEAD_2026_12_23.md`. Periodenrenderer, Profil- und Eingabebausteine sowie das Evidenzlayout sind noch nicht gebaut.
Nicht geprüft: physische Geräte, VoiceOver, WidgetKit, native Builds.

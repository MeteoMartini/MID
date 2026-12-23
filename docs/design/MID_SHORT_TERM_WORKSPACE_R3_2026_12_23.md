# R3 · „Ab jetzt“ auf der gemeinsamen Schrift- und Abstandsskala

Basis der Vorbereitung: Stable .659 `4d22b72d66e27c9d2171ae86fb4231c41444062a`, danach auf die promovierte .660 übertragen.

## Befund auf .659 (390 px, echte Komponenten, Produktions-CSS)

| Element | „Ab jetzt“ .659 | 7/14 Tage |
|---|---|---|
| Bereichstitel | 20 px | 26 px |
| Abschnittstitel | 12, 17 und 15 px, Stärke 700–800 | 16 px, 650 |
| Nebentexte | 8–11 px, Stärke bis 900 | 12 px, 400 |
| Kartenabstand innen | 7, 8, 9 und 13 px | 16 px |
| Abstand unter dem Profil | 72 px leer | gleichmäßig |

## Umsetzung

- `WeatherWorkspace` (Layout `shortTerm`) übernimmt Kopf, Radius, Rand und Abstandsmaß des 7/14-Tage-Bereichs.
- `ShortTermWorkspace.module.css` besitzt Abschnittskopf, Stundenliste und Höchst-/Tiefstwerte. Die früheren Stunden-, Spotlight- und 90-min-Kopfregeln sind entfernt, nicht überlagert.
- 90 Minuten: alle sechs Zeitschritte sind auf Smartphones ohne Scrollen sichtbar; bei vergrößerter Schrift scrollt nur dieser Streifen.
- „Weitere Stunden“ zeigt auf allen Geräten zuerst sechs Stunden, der Rest folgt über „mehr anzeigen“. Der Modellstand steht wie bei 7/14 Tagen am Ende.
- Das Diagramm behält auf Smartphone und Tablet die volle Kartenbreite, damit die Stunden-Trefferflächen nicht schrumpfen.
- „Niederschlagsrisiko jetzt“ auf der Aktuell-Seite nutzt dieselben Größen wie die übrigen Aktuell-Werte; die Info-Taste hat 44 × 44 px.
- Werte, Zeitbezug, Wahrscheinlichkeiten, Quellen und Modellstand sind unverändert.
- `tests/unit/short-term-workspace-consistency.test.ts` vergleicht die Skala direkt mit dem 7/14-Tage-Bereich.

## Angepasste Prüfungen

Fünf Regressionen fragten entfernte Selektoren ab und prüfen dieselbe Absicht jetzt am neuen Owner. Die Desktop-Spaltenprüfung misst ab der Inhaltskante, weil der Abschnitt jetzt einen Innenabstand hat. Die historische CSS-Prüfung rekonstruiert die .659-Quellen exakt aus `scripts/fixtures/short-term-workspace-css-retirement-20261223.json`.

## Offen in R3

- Beschriftungen innerhalb des 24-h-Diagramms bleiben 6–9 px groß und überlagern sich teils links („Wolken/Gesamt“, „Luftdruck“). Das braucht eine eigene Änderung der Diagrammgeometrie.
- Physische Geräte, VoiceOver und WidgetKit: nicht geprüft.

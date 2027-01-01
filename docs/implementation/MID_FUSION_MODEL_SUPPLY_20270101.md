# Modellversorgung der Fusion (01.01.2027)

Bezug: Issue #422. Baut auf #1624 auf.

## Behobene Ursachen

1. Ein 429 im Sammelabruf löste einen Abruf je Modell aus und leerte das nächste Kontingentfenster. Das lückenhafte Ergebnis galt 35 min als frisch.
2. Modellboxen reichten über die Rechengebiete hinaus. In München belegten KNMI NL und ČHMÚ CZ zwei der sieben Regionalplätze ohne Daten.
3. Nur die ersten zwölf Modelle erhielten eine Laufprüfung; AIFS, AIGFS und weitere liefen mit dem Ersatzfaktor 0,94.
4. AROME (Météo-France) lieferte in der Fusion nie: Die 15-Minuten-Kennung hat keine Tageswerte, und der Rückfall auf die nächste Kennung griff nicht.
5. `metno_nordic_pp` ist keine Abrufkennung; der regionale Hintergrund in Skandinavien fehlte.

## Messung

Gebiete: 224 Kombinationen aus Modell und Ort gegen die API, 222 stimmen überein (vorher zahlreiche HTTP 400). Offen: HRDPS in Anchorage, RDPS in Honolulu.

Echte Abrufe alt/neu, 01.01.2027, je ein Lauf und Ort, nacheinander (nicht zeitgleich):

| Ort | Prognoseabrufe | liefernde Modelle | Modelle ohne Lauf (ohne Best Match) |
|---|---|---|---|
| Niederkassel | 3 → 2 | 17/20 → 18/20 | 3 → 0 |
| Paris | 4 → 2 | 16/19 → 17/19 | 3 → 0 |
| Stuttgart | 4 → 1 | 17/20 → 18/20 | 3 → 0 |
| Warschau | 4 → 2 | 15/16 → 15/15 | 2 → 0 |

Unterabrufe je Fusion höchstens 30. Die Tageswerte in Niederkassel unterscheiden sich, weil zwischen den Aufnahmen ein neuer KNMI-NL-Lauf eintraf (Best Match und KNMI NL gleichermaßen 11,0 → 6,1 mm).

## Grenzen

Ein Gütegewinn durch AROME ist nicht nachgewiesen. Gewichtskoeffizienten sind unverändert.

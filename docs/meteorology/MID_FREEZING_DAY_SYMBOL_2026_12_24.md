# Glatteis im Tages- und Nachtsymbol (24.12.2026, #1045)

**Befund:** Tagescode, Tagessymbol, Nachtsymbol, Kurzform, Event- und Bergsymbol wählten nach Menge und Dauer. Kurzer gefrierender Regen verlor gegen Schnee, Regen oder Schauer. Die 7-Tage-Kurzform hieß selbst bei durchgehend gefrierendem Regen „Regen“.

**Regel:** Gefrierender Niederschlag (WMO 56, 57, 66, 67) bestimmt das Symbol, sobald eine Stunde mindestens 0,01 mm oder 30 % Wahrscheinlichkeit hat. Nur Gewitter geht vor. `freezingPrecipitationSamples` ist die gemeinsame Regel; `precipitationParts` schließt warme Fehlcodes vorher aus. Der übrige Tag steht in der zweiten Zeile („Sonst Schnee“).

**Kriterien vorab:** kein Signal fällt weg (außer bei Gewitter); Tage ohne Signal bleiben unverändert; warme Fehlcodes lösen nichts aus.

**Messung:** ICON-EU 24.12.2026 12 UTC (DWD Open Data, native Zellen), 25.12.2026 in UTC: 62.757 Landzellen (alle 17.720 mit Gefriercode, von den übrigen jede zehnte).

| Anzeige | Zellen mit Signal | vorher sichtbar | nachher |
|---|---|---|---|
| Tagessymbol | 4.484 | 1.396 (31 %) | 4.484 |
| Nachtsymbol | 10.715 | 7.435 (69 %) | 10.715 |
| Tagescode | 10.894 | 6.579 (60 %) | 10.894 |

Zellen ohne Signal: keine Änderung. Bei 25 statt 70 % angenommener Wahrscheinlichkeit gleiches Ergebnis nachher, Tagessymbol vorher 18 %.

**Grenzen:** Das prüft die Weitergabe des Modellsignals, nicht dessen Trefferquote; eine bessere Prognose ist nicht nachgewiesen. ICON-EU liefert keine Wahrscheinlichkeit, sie wurde fest angenommen. Ein Lauf, ein Kalendertag. Kein amtlicher Warnhinweis; Warnlogik unverändert.

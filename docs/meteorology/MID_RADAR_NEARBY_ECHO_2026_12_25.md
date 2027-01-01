# Regenechos im Umfeld: geprüft, nicht zugeschaltet (25.12.2026)

Refs #1045. Reine Bewertung, keine Codeänderung.

## Befund

Im üblichen DWD-Datenweg (`brightSkyRvFrames`) wertet MID nur den Standort aus; `nearby` ist dort fest 0. Zugeschaltet würde die vorhandene Umfeldregel greifen: 18 bis 42 % Radarwahrscheinlichkeit mit Gewicht 0,72.

## Messung

DWD RV gegen 1.352 DWD-Regenmesser, 96 Radarstände (:15 und :35) vom 22.12. (23:35 UTC) bis 24.12.2026. Standort laut Radar im gesamten Zeitraum trocken, Echo ab 0,09 mm/h im Umfeld. „Regen“ heißt mindestens 0,1 mm am Regenmesser.

| Nächstes Echo | Fälle (60 min) | Regen in 60 min | Fälle (120 min) | Regen in 120 min |
|---|---|---|---|---|
| bis 2 km | 1.977 | 8,0 % | 2.051 | 13,0 % |
| 2 bis 4 km | 3.500 | 7,6 % | 3.372 | 13,5 % |
| 4 bis 7 km | 5.241 | 6,6 % | 4.653 | 12,2 % |
| 7 bis 12 km | 7.590 | 5,6 % | 6.594 | 11,1 % |
| keines bis 12 km | 49.316 | 2,9 % | 38.591 | 5,4 % |
| zum Vergleich: Standorttreffer | 61.958 | 55,8 % | 74.249 | 61,8 % |

## Entscheidung

Nicht zuschalten. Die Zugbahn steckt schon im DWD-Nowcast; ein Echo in der Nähe erhöht das Risiko am Standort nur wenig. Die Umfeldregel würde es deutlich überschätzen.

Grenzen: zwei Wintertage, abhängige Fälle, keine Schauerlage im Sommer. Für OPERA und den WMS-Ersatzweg, in denen die Umfeldregel weiter gilt, ist nichts gemessen.

# Regenende in der laufenden Stunde (25.12.2026)

Refs #1045. Betrifft die Karte „Niederschlagsrisiko jetzt“.

## Befund

Am 25.12.2026 um 00:15 Uhr stand dort „85 %, Aktuell Regen; voraussichtlich bis 01:00 Uhr“ ohne Nowcast-Diagramm, obwohl das DWD-Radar vorlag. Der Fall ist mit echten Radarwerten nachvollzogen (Bonn, Echo bis 00:10 Uhr, danach trocken). Welcher Ort auf dem Bildschirmfoto zu sehen war, ist nicht bekannt.

- Das Radar galt nur als trocken, wenn die ganze Modellstunde trocken war. Schon gefallener Regen blockierte den Abgleich bis zur nächsten vollen Stunde.
- Das Diagramm zeigt 60 Minuten Rückblick, wurde aber nur bei einem Echo ab 10 Minuten vor jetzt eingeblendet.

## Regel

1. Ist die ganze Modellstunde nicht trocken, zählt der Rest ab Radarstand. Er braucht lückenlose trockene 5-Minuten-Werte. Gewichtung und Schwellen bleiben unverändert.
2. Das Diagramm erscheint, sobald der gezeigte Zeitraum ein Echo enthält oder ab 30 % Niederschlagsrisiko. Veraltetes oder fehlendes Radar wird nie als trocken gezeigt.
3. Fehlt der lückenlose Beleg, bleibt die Modellaussage stehen und nennt den Radarbefund dazu.

## Prüfung an Messwerten

DWD RV gegen 1.352 DWD-Regenmesser, 22.12. (23:35 UTC) bis 24.12.2026, je Stunde ein Radarstand um :15 und :35. „Danach Regen“ heißt mindestens 0,1 mm ab dem ersten vollen 10-Minuten-Intervall nach dem Radarstand bis zur vollen Stunde.

| Lage laut Radar | Rest 45 min: Fälle | danach Regen | Rest 25 min: Fälle | danach Regen |
|---|---|---|---|---|
| vorher nass, jetzt und Rest trocken | 1.439 | 5,8 % | 4.928 | 2,2 % |
| ganze Stunde trocken (bisher schon genutzt) | 33.537 | 2,5 % | 33.205 | 1,2 % |
| jetzt nass | 16.832 | 66,7 % | 17.175 | 54,6 % |

Im neuen Fall zeigt die Karte rund 10 % statt 85 %. Das liegt nahe an der gemessenen Häufigkeit.

Grenzen: ein Zeitraum von zwei Tagen im Winter, Fälle räumlich und zeitlich abhängig. Sprühregen kann dem Radar entgehen: Meldete der Regenmesser vorher selbst Regen, folgte bei 45 Minuten Rest in 22 % der Fälle weiterer (171 Fälle).

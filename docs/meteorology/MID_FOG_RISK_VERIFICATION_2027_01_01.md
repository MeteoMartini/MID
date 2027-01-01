# Nebelrisiko im 24-h-Ausblick: Prüfung an DWD-Messungen

Basis: Stable 2027.1.1.10. Daten: DWD CDC, stündliche Sicht, Temperatur, Feuchte, Taupunkt, Wind, Gesamtbewölkung, 60 Stationen, 2016–2025 (4,8 Mio. Stationsstunden). Nicht zum Tuning genutzter Test: 30 andere Stationen, 2021–2025.

Ereignis: Sicht unter 1000 m. Bewertet werden nur Stunden mit Sicht über 8 km vor dem ersten Nebel der Nacht, weil eine Station im Nebel selbst „bedeckt“ meldet.

## Befund und Änderung
| Regel | Test, Nebel binnen 3 h (gering / erhöht / hoch) | Brier-Gewinn je Nacht, Orte unter 600 m (95 %) |
|---|---|---|
| bisher | 5,8 / 10,4 / 16,7 % | – |
| **neu: fast gesättigt und windstill unter Wolken = erhöht statt gering** | 4,9 / 11,1 / 16,7 % | **+0,55 % (0,37 bis 0,71)** |
| ohne Sommerabschlag | 5,6 / 8,9 / 16,7 % | −0,12 % (−0,18 bis −0,07), verworfen |

- Die hochgestuften Nächte (n = 1092, unter 600 m) brachten zu 29 % Nebel, „gering“ bisher 16 %.
- Der Sommerabschlag ist belegt, galt aber auch auf der Südhalbkugel von Mai bis September. Er gilt dort jetzt von November bis März. Das folgt aus der Nachtlänge; Messungen von dort wurden nicht geprüft.
- Verworfen: „hoch“ erst ab drei Stunden Dauer (Gewinn nicht gesichert, 95 %: −0,16 bis +0,81 %, noch mit der unbereinigten Nachtauswertung gerechnet).

## Grenzen
- Geprüft ist die Regel mit gemessenen Eingangswerten, nicht die Prognose der App. Güte mit Modelldaten n/a.
- Die Stufen sind Rangstufen, keine Wahrscheinlichkeiten: Auch bei „hoch“ blieb die Mehrzahl der Nächte nebelfrei.
- Nur Gesamtbewölkung; der Einfluss tiefer Wolken allein ist nicht geprüft. Keine amtliche Warnung.

Quelle: https://opendata.dwd.de/climate_environment/CDC/observations_germany/climate/hourly/

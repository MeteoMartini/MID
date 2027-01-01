# Niederschlagsart als Muster im DWD-Radar und im Nowcast

Auftrag des Projekteigentümers vom 01.01.2027. Basis: Stable 2027.1.1.12.

## Ergebnis
Im DWD-Radar zeigt der Schalter „Niederschlagsart“ jetzt ein Muster über dem Echo: Linien = Übergang Regen/Schnee, Punkte = überwiegend Schnee, Kreuzschraffur = gefrierender Regen, Dreiecke = Graupel/Hagel, „?“ = nicht bestimmt, ohne Muster = Regen. Die Radarfarbe zeigt weiter allein die Stärke. Das gilt für die Messung und bis +120 min.

## Quelle
DWD HymecNG (Open Data, 1 km, alle 5 min, rund 65 kB): polarimetrisches Radar mit interpolierter 2-m-Feuchttemperatur der Stationen. Klassen laut Legende in der Datei. Der Abruf bestand im Worker bereits.

## Verfahren
1. Mittelung auf 2-km-Zellen über 10 km: Schneeanteil ab 2/3 Schnee, über 1/3 Übergang, sonst Regen; gefrierend ab 1/3.
2. Vorhersage: Die Art bleibt am Ort, denn sie hängt an Temperatur und Gelände. Nur das Echo aus DWD-RV zieht.
3. Neue Echos übernehmen die Art aus höchstens 20 km; Regen gilt bis 50 km weiter, wenn dort weder Schnee noch Übergang liegt. Sonst „nicht bestimmt“.
4. Graupel und Hagel nur als Messung, nie fortgeschrieben.

## Prüfung an Originaldaten
576 HymecNG-Dateien, 30.12.2026 12:55 bis 01.01.2027 12:50 UTC; gemessen mit dem ausgelieferten Modul gegen die spätere Messung, zweite Hälfte des Zeitraums:

| Vorlauf | Schneezone: Schnee / Misch / Regen | Regenzone: Schnee | nicht bestimmt |
|---|---|---|---|
| 0 min | 89 / 10 / 1 % | 0,1 % | 0 % |
| +60 min | 83 / 13 / 5 % | 1,1 % | 4 % |
| +120 min | 79 / 14 / 7 % | 1,6 % | 12 % |

Die Parameter wurden vor der Trennung in Hälften festgelegt; es ist eine Wetterlage. Ein mit dem Vorlauf wachsendes Übergangsband war in allen Zeitschritten gleich gut oder schlechter und entfällt.

Gegen stündliche Stationsmeldungen (DWD POI, rund 24 h, Orte mit gemeldetem Niederschlag): Regenzone 847 von 863 Regen; Schneezone 121 von 187 Schnee, 43 Regen, 23 gefrierender Regen.

## Grenzen
- **Gefrierender Regen:** 63 Stationsmeldungen, HymecNG erkannte keine. Die Anzeige sagt das und verweist auf amtliche Glatteiswarnungen. Symbole für gefrierenden Niederschlag aus dem Regionalmodell bleiben zusätzlich sichtbar.
- Mischphase ist die unsicherste Klasse, auch laut DWD-Veröffentlichung (Trefferquote 0,23, Steinert u. a. 2021). Darum heißt sie „Übergang“.
- Frontdurchgänge mit rascher Temperaturänderung, Sommerlagen und der Gebirgsrand sind nicht geprüft. Keine amtliche Warnung.

## Frühere Entscheidung
HymecNG wurde mit 0.9.39.5 aus der Karte genommen, um nur einen Weg zu haben; eine fachliche Ablehnung ist dort nicht genannt. Der Grundsatz bleibt: je Radarquelle genau eine Flächendarstellung. OPERA nutzt weiter Echo und Regionalmodell.

## Nebenbefund
ICON-D2 mit Wettercode für gefrierenden Regen und Frost erschien in der Modellphase als „Regen“, weil die Regenmenge zuerst geprüft wurde. Behoben, Test `tests/unit/radar-phase-freezing-d2.test.ts`.

Quellen: https://opendata.dwd.de/weather/radar/composite/hymecng/ · https://journals.ametsoc.org/view/journals/wefo/36/5/WAF-D-20-0232.1.xml · https://doi.org/10.1002/qj.4121

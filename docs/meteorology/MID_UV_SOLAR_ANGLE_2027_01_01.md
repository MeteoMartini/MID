# UV-Index der Vorhersage: Sonnenstandsfehler der GFS-Strahlung

Stand 01.01.2027, Basis Stable v2027.1.1.14 (`6ccb541c457d9c507229c1b74dd4781079da2e39`).

## Befund

Der stündliche und tägliche UV-Index der Vorhersage stammt bei Open-Meteo allein aus dem GFS-Feld `DUVB`
(Quellcode Open-Meteo `cb8253f6`, `GfsVariableDownloadable.swift`, Faktor 18,9 × 0,025). Dieses Feld hängt zu
schwach vom Sonnenstand ab: Bei tiefer Sonne ist es etwa doppelt so hoch wie gemessen, bei hoher Sonne zu niedrig.
MID hat es bisher nur mit dem Höhenzuschlag versehen.

Gemessen an 7 SURFRAD-Stationen (NOAA, 98–1689 m), klare Stunden, 38 Tage 10.01.–09.12.2026:

| Sinus der Sonnenhöhe | n | Messung | GFS | Messung/GFS |
|---|---|---|---|---|
| 0,2–0,4 | 51 | 0,9 | 2,0 | 0,47 |
| 0,4–0,6 | 180 | 2,1 | 3,4 | 0,64 |
| 0,6–0,7 | 88 | 3,9 | 4,9 | 0,81 |
| 0,7–0,8 | 108 | 5,3 | 5,9 | 0,90 |
| 0,8–0,9 | 112 | 7,1 | 7,1 | 1,02 |
| 0,9–1,0 | 59 | 9,2 | 8,2 | 1,14 |

## Korrektur

`UVI = GFS × Höhenfaktor × 1,15 · sin(h)^0,92`, Sonnenhöhe h zur Mitte der vorangegangenen Stunde, unterhalb
von sin(h) = 0,15 konstant (dort nicht geprüft). Die zwei Zahlen wurden nur an klaren Stunden der
**ungeraden** Stichtage angepasst. Das Tagesmaximum ist das Maximum der korrigierten Stunden; fehlen Stunden,
wird das Anbietermaximum mit dem Mittagsstand korrigiert. Fehlende Werte bleiben fehlend.

## Unabhängige Prüfung

Mittlerer absoluter Fehler (UVI), bisher → neu:

| Prüfung | n | bisher | neu |
|---|---|---|---|
| SURFRAD, nicht angepasste Tage, klar | 334 | 1,02 | 0,35 |
| SURFRAD, nicht angepasste Tage, alle Wetterlagen | 1052 | 1,09 | 0,55 |
| – davon gemessen 0–3 / 3–6 / ab 6 | 618 / 252 / 182 | 1,15 / 1,21 / 0,73 | 0,46 / 0,71 / 0,62 |
| TEMIS wolkenfreier Mittag, Europa | 4020 | 0,98 | 0,41 |
| TEMIS wolkenfreier Mittag, übrige Orte | 3450 | 1,61 | 0,96 |

- 95-%-Bereich der Änderung für alle Wetterlagen (Bootstrap über Tage): −0,64 bis −0,45.
- Jede Station wurde einmal ausgelassen: Alle sieben werden besser (bisher 0,79–1,23, neu 0,26–0,51).
- WHO-Stufe in Europa richtig: 66 % → 85 %; zu hoch 31 % → 12 %; zu niedrig unverändert 3 %.
- TEMIS (KNMI) ist ein Satelliten-/Modellprodukt, keine Messung, und ging nicht in die Anpassung ein.

## Höhenzuschlag

Der bestehende Zuschlag (10 % je 1000 m ab 500 m, höchstens 35 %) bleibt. Messungen in den Alpen ergeben
10,7 % je 1000 m (Schmucki & Philipona 2002, DOI 10.1117/1.1516820); GFS selbst enthält etwa 3,3 %. Ohne oder
mit halbem Zuschlag wird Europa zwischen 1500 und 2500 m etwas besser (0,46/0,51 statt 0,67), Orte über 2500 m
in den Anden und anderswo deutlich schlechter (2,83/1,62 statt 0,97). Die Daten tragen keine Änderung.

## Gefühlte Temperatur

UTCI nutzt den UV-Index nur als Ersatz für die Sonnenstrahlung. Dort bleibt der bisherige Wert (`thermalUv`), weil
eine Verbesserung nicht belegt ist. Dieser Ersatz selbst verdient eine eigene Prüfung gegen gemessene Strahlung.

## Grenzen

- Keine Messstation in Europa geprüft; dort nur der Vergleich mit TEMIS bei wolkenlosem Himmel.
- Geprüft ist der erste Vorhersagetag des 00-UTC-Laufs. Der Strahlungsfehler ist eine Eigenschaft des Modells,
  der Wolkenfehler wächst mit dem Horizont und wird nicht korrigiert.
- Bei sehr hoher Sonne (Tropen) bleibt der Wert gegenüber TEMIS zu niedrig (10,0 statt 11,6).
- Ändert NOAA das UV-Schema, muss neu geprüft werden. Der UV-Index ist keine amtliche UV-Warnung.

Quellen: NOAA GFS `sfluxgrb` (AWS Open Data), NOAA GML SURFRAD, KNMI/TEMIS UV v2.0 Stationsdateien.
